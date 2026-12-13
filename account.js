/* Sign in with Google, and the saved places kept in step across phones.

   Firebase Authentication signs people in (CompareCast's own project,
   comparecast-988, since v3.46.3; before that it borrowed the English app's
   english-988, so everyone signs in once more after the switch). Each
   person's places are one Firestore document, comparecast/{uid}, that only
   they can read and write (firestore.rules). Signing in is optional: the app works the
   same without it, and places always live on this phone first, so sync
   catches up whenever the phone is online.

   Besides the places (each with its own reminder ticks), these settings
   follow the account since v3.47.0, the newer change winning
   (placesync.js psMergeSettings): the place page's card layout, the
   reminder times and rules, and the units, default model and models
   compared; the language since v3.51.0. Whether reminders are on and the
   map style stay per phone. */

const ACCT_CONFIG = {
  apiKey:'AIzaSyABJimuzamrz9QsIXr14rQQZtID0bwEodY',
  authDomain:'comparecast-988.firebaseapp.com',
  projectId:'comparecast-988',
  storageBucket:'comparecast-988.firebasestorage.app',
  messagingSenderId:'242664756873',
  appId:'1:242664756873:web:06a847d6d95866bb61d858'
};
const ACCT_COLLECTION = 'comparecast';
const ACCT_SDK = './vendor/firebase/firebase.mjs';
const ACCT_PROFILE = 'cc-account-v1';   // {uid, name, email, picture}
const ACCT_META = 'cc-sync-v1';         // {uid, syncedAt, dirty, sig}
const ACCT_DEL = 'cc-deleted-v1';       // {placeId: ms deleted}
const ACCT_REDIRECT = 'cc-auth-redirect';
const ACCT_LAST = 'cc-last-sync';      // ms of the last sync that went through, shown in Settings
const ACCT_SET = 'cc-settings-v1';      // {group:{sig, at}}: when each synced setting last changed here

function acctRead(k){ try{ return JSON.parse(localStorage.getItem(k)) || null; }catch(e){ return null; } }
function acctWrite(k, v){ try{ if(v) localStorage.setItem(k, JSON.stringify(v)); else localStorage.removeItem(k); }catch(e){} }
function acctUser(){ const u = acctRead(ACCT_PROFILE); return u && u.uid ? u : null; }
const acctMeta = () => acctRead(ACCT_META) || {};
const acctOnline = () => navigator.onLine !== false;
function acctLastSync(){ try{ return +localStorage.getItem(ACCT_LAST) || 0; }catch(e){ return 0; } }

/* idle | syncing | synced | offline | error | denied */
let acctState = 'idle';
const acctSubs = new Set();
function acctListen(fn){ acctSubs.add(fn); }
function acctEmit(kind){ acctSubs.forEach(fn => { try{ fn(kind); }catch(e){} }); }
function acctSetState(s){ acctState = s; acctEmit('status'); }

/* ---- Firebase, loaded only when someone signs in ---- */
let acctFbP = null, acctFb = null, acctAuth = null, acctDb = null;
function acctFirebase(){
  if(!acctFbP) acctFbP = import(ACCT_SDK).then(m => {
    acctFb = m;
    const app = m.initializeApp(ACCT_CONFIG);
    acctAuth = m.initializeAuth(app, {
      persistence:[m.indexedDBLocalPersistence, m.browserLocalPersistence],
      popupRedirectResolver:m.browserPopupRedirectResolver
    });
    acctDb = m.getFirestore(app);
    m.onAuthStateChanged(acctAuth, acctOnAuth);
    let back = false;
    try{ back = !!sessionStorage.getItem(ACCT_REDIRECT); sessionStorage.removeItem(ACCT_REDIRECT); }catch(e){}
    if(back) m.getRedirectResult(acctAuth).catch(e => console.warn('Sign-in:', e.code || e));
    return m;
  }).catch(e => { acctFbP = null; throw e; });
  return acctFbP;
}

function acctOnAuth(u){
  const had = acctUser();
  if(u){
    const p = {uid:u.uid, name:u.displayName || u.email || '', email:u.email || '', picture:u.photoURL || ''};
    acctWrite(ACCT_PROFILE, p);
    if(!had || had.uid !== p.uid || had.name !== p.name || had.picture !== p.picture) acctEmit(had && had.uid === p.uid ? 'user' : 'signedin');
    acctSync();
  }else if(had){
    /* signed out, here or on Google's side: the places stay on this phone */
    acctWrite(ACCT_PROFILE, null);
    acctWrite(ACCT_META, null);
    try{ localStorage.removeItem(ACCT_LAST); }catch(e){}
    acctSetState('idle');
    acctEmit('user');
  }
}

/* A promise that gives up after ms, with an error code the screen can show. */
function acctTimed(p, ms, code){
  let tm;
  return Promise.race([p, new Promise((_, no) => { tm = setTimeout(() => no(Object.assign(new Error(code), {code})), ms); })])
    .finally(() => clearTimeout(tm));
}
/* Opened from the home screen, an iPhone shows Google's page in a separate
   sheet that cannot hand the result back to the app. */
const acctStandalone = () => !!(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches));
/* Load Firebase before the tap (as the Bible app does when Settings opens):
   the Google window has to open inside the tap itself, and loading Firebase
   first can take long enough that the phone blocks the window. */
function acctWarm(){
  if(!acctUser() && acctOnline()) acctFirebase().catch(() => {});
}
async function acctSignIn(){
  const m = acctFb && acctAuth ? acctFb : await acctTimed(acctFirebase(), 15000, 'auth/load-timeout');
  const provider = new m.GoogleAuthProvider();
  provider.setCustomParameters({prompt:'select_account'});
  try{
    await m.signInWithPopup(acctAuth, provider);
    return true;
  }catch(e){
    const code = e && e.code;
    if(code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return false;
    /* the old fallback, going to Google's page in place of a window, left a
       home-screen app waiting for good on "Opening Google…"; Firebase is
       loaded by now, so a second tap opens the window */
    if(code === 'auth/popup-blocked' && acctStandalone()) throw e;
    if(code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment'){
      try{ sessionStorage.setItem(ACCT_REDIRECT, '1'); }catch(e2){}
      await m.signInWithRedirect(acctAuth, provider);
      return false;
    }
    throw e;
  }
}

async function acctSignOut(){
  if(acctAuth && acctAuth.currentUser && acctMeta().dirty){
    try{ await Promise.race([acctSync(), new Promise(r => setTimeout(r, 4000))]); }catch(e){}
  }
  try{ if(acctAuth) await acctFb.signOut(acctAuth); }catch(e){}
  if(acctUser()) acctOnAuth(null);
}

/* ---- the settings that sync ----
   Their current values, by group (placesync.js PS_SET_GROUPS). */
function acctSetValues(){
  if(typeof S === 'undefined') return null;
  let rem = null;
  if(S.notify && typeof S.notify === 'object'){ rem = Object.assign({}, S.notify); delete rem.enabled; }
  return {layout:S.layout || null, reminders:rem, prefs:{units:S.units, compare:S.compare, defaultModel:S.defaultModel, radarKm:S.radarKm, skyAnim:S.skyAnim}, lang:S.lang || null};
}
const acctSetSig = v => { try{ return JSON.stringify(v === undefined ? null : v); }catch(e){ return ''; } };
/* This phone's side, {group:{v, at}}, with a group that changed since the
   last look timed now. A group seen for the first time counts as unchanged
   (at 0), so a phone that has only its old settings takes the account's. */
function acctSetLocal(){
  const vals = acctSetValues();
  if(!vals) return {local:{}, changed:false};
  const rec = acctRead(ACCT_SET) || {}, next = {}, local = {};
  let changed = false;
  PS_SET_GROUPS.forEach(g => {
    const sig = acctSetSig(vals[g]), was = rec[g];
    let at = 0;
    if(was && was.sig !== sig){ at = Date.now(); changed = true; }
    else if(was) at = +was.at || 0;
    next[g] = {sig, at};
    local[g] = {v:vals[g], at};
  });
  acctWrite(ACCT_SET, next);
  return {local, changed};
}

/* ---- noticing changes ----
   save() calls this after every change to the app's state; a change to the
   places list or to a setting that syncs counts. */
let acctPrevIds = null, acctRev = 0, acctTimer = null;
function acctNoteSave(){
  if(typeof S === 'undefined' || !Array.isArray(S.locations)) return;
  const ids = S.locations.map(l => l.id);
  if(acctPrevIds){
    const gone = psGone(acctPrevIds, S.locations);
    if(gone.length){
      const d = acctRead(ACCT_DEL) || {};
      gone.forEach(id => { d[id] = Date.now(); });
      acctWrite(ACCT_DEL, psMergeDel(d, null, Date.now()));
    }
  }
  acctPrevIds = ids;
  const setChanged = acctSetLocal().changed;
  const sig = psSig(S.locations), m = acctMeta();
  if(sig === m.sig && !setChanged) return;
  acctRev++;
  acctWrite(ACCT_META, Object.assign({}, m, {sig, dirty:true}));
  if(acctAuth && acctAuth.currentUser){ clearTimeout(acctTimer); acctTimer = setTimeout(acctSync, 3000); }
}

/* ---- sync ---- */
let acctBusy = null, acctAgain = false;
function acctSync(){
  if(!acctAuth || !acctAuth.currentUser) return Promise.resolve();
  if(!acctOnline()){ acctSetState('offline'); return Promise.resolve(); }
  if(acctBusy){ acctAgain = true; return acctBusy; }
  acctBusy = acctRun().finally(() => { acctBusy = null; if(acctAgain){ acctAgain = false; acctSync(); } });
  return acctBusy;
}

function acctParse(s, fallback){ try{ const v = JSON.parse(s); return v && typeof v === 'object' ? v : fallback; }catch(e){ return fallback; } }

/* One sync is one Firestore transaction: read the account, merge it with
   this phone, write the result. If another phone writes the account between
   the read and the write, Firestore runs the merge again on the newer copy
   instead of letting this write cover the other phone's change. The merge
   inside may run more than once, so it only works things out; this phone's
   own list and settings change once, after the write has gone through. */
async function acctRun(){
  const uid = acctAuth.currentUser.uid;
  const ref = acctFb.doc(acctDb, ACCT_COLLECTION, uid);
  acctSetState('syncing');
  try{
    const m = acctMeta();
    const fresh = m.uid !== uid;     // the first sync of this account on this phone
    const del0 = acctRead(ACCT_DEL) || {};
    const dirty = fresh ? (S.locations.length > 0 || Object.keys(del0).length > 0) : !!m.dirty;
    const set0 = acctSetLocal().local;
    const mine = acctRev;
    const plan = await acctFb.runTransaction(acctDb, async tx => {
      const snap = await tx.get(ref);
      let send = dirty, at = +m.syncedAt || 0, del = del0, list = S.locations, set = set0, take = null, placesIn = false;
      if(snap.exists()){
        const r = snap.data();
        /* the settings are in the same document, so they are merged on every
           sync; an account written before v3.47.0 has none and gets this phone's */
        const sm = psMergeSettings(set0, acctParse(r.settings || 'null', null));
        if(Object.keys(sm.take).length) take = sm.take;
        if(sm.send) send = true;
        set = sm.merged;
        const rAt = +r.updatedAt || 0;
        if(fresh || rAt > at){
          const rp = acctParse(r.places, []), remote = Array.isArray(rp) ? rp : [];
          del = psMergeDel(del0, acctParse(r.del, {}), Date.now());
          const theirs = cleanLocations(remote.filter(l => l && !(l.id in del)));
          list = cleanLocations(dirty ? psMergePlaces(S.locations, theirs, del, !fresh) : theirs);
          placesIn = true;
          if(psSig(list) !== psSig(theirs)) send = true;
          at = rAt;
        }
      }else{
        send = true;
      }
      let stamp = at;
      if(send){
        stamp = Math.max(Date.now(), at + 1);
        tx.set(ref, {places:JSON.stringify(list), del:JSON.stringify(del),
                     settings:JSON.stringify(set), updatedAt:stamp, app:'comparecast'});
      }
      return {send, stamp, del, list, set, take, placesIn};
    });
    /* a change made on this phone while the sync ran still needs sending;
       taking the account's own list and settings below is not such a change */
    const changedHere = acctRev !== mine;
    /* the write is in: now this phone takes what came from the account */
    if(plan.take) acctApplySet(plan.take, plan.set);
    if(plan.placesIn){
      acctWrite(ACCT_DEL, plan.del);
      if(psSig(plan.list) !== psSig(S.locations)) acctApply(plan.list);
    }
    acctWrite(ACCT_META, {uid, syncedAt:plan.stamp, dirty:changedHere, sig:psSig(S.locations)});
    try{ localStorage.setItem(ACCT_LAST, String(Date.now())); }catch(e){}
    acctSetState('synced');
  }catch(e){
    console.warn('Sync:', e && (e.code || e));
    acctSetState(e && e.code === 'permission-denied' ? 'denied' : acctOnline() ? 'error' : 'offline');
  }
}

/* The account's places replace this phone's list. The sync record is set
   first, so the save that follows is not taken for a new change here. */
function acctApply(list){
  acctPrevIds = list.map(l => l.id);
  acctWrite(ACCT_META, Object.assign({}, acctMeta(), {sig:psSig(list)}));
  if(typeof acctApplyPlaces === 'function') acctApplyPlaces(list);
  else S.locations = list;
  acctEmit('places');
}

/* The account's newer settings replace this phone's. They are recorded as
   seen, at the account's times, so applying them is not taken for a change
   made here. */
function acctApplySet(take, merged){
  if(typeof acctApplySettings === 'function') acctApplySettings(take);
  const vals = acctSetValues(), rec = acctRead(ACCT_SET) || {};
  if(vals) Object.keys(take).forEach(g => { rec[g] = {sig:acctSetSig(vals[g]), at:merged[g].at}; });
  acctWrite(ACCT_SET, rec);
  acctEmit('settings');
}

/* ---- start-up ---- */
function acctStart(){
  acctPrevIds = (typeof S !== 'undefined' && Array.isArray(S.locations)) ? S.locations.map(l => l.id) : [];
  acctSetLocal();
  let back = false;
  try{ back = !!sessionStorage.getItem(ACCT_REDIRECT); }catch(e){}
  /* signed in before, or back from Google's sign-in page */
  if((acctUser() || back) && acctOnline()) acctFirebase().catch(() => acctSetState(acctOnline() ? 'error' : 'offline'));
  if(acctUser() && !acctOnline()) acctSetState('offline');
  addEventListener('online', () => { if(acctUser()) acctFirebase().then(() => acctSync()).catch(() => {}); });
  addEventListener('offline', () => { if(acctUser()) acctSetState('offline'); });
  document.addEventListener('visibilitychange', () => {
    if(!acctUser() || !acctAuth) return;
    if(document.hidden){ if(acctMeta().dirty){ clearTimeout(acctTimer); acctSync(); } }
    else acctSync();
  });
}
