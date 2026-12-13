/* Saved places across phones: the pure part of the sync, so it can be
   tested here. account.js does the signing in and the network.

   Each person's places are one Firestore document, comparecast/{uid}:
   the list as the app keeps it, and the ids of places deleted (with when),
   so a place removed on one phone does not come back from another. */

/* deleted ids are kept this long, and at most this many */
const PS_DEL_DAYS = 180, PS_DEL_MAX = 300;
/* two places this close are the same place added on two phones */
const PS_SAME_M = 11;

function psSig(list){
  try{ return JSON.stringify(Array.isArray(list) ? list : []); }catch(e){ return ''; }
}

function psDistM(lat1, lon1, lat2, lon2){
  const r = Math.PI / 180, a = Math.sin((lat2 - lat1) * r / 2), b = Math.sin((lon2 - lon1) * r / 2);
  const h = a * a + Math.cos(lat1 * r) * Math.cos(lat2 * r) * b * b;
  return 2 * 6371000 * Math.asin(Math.min(1, Math.sqrt(h)));
}

/* Both phones' lists of deleted ids, the later time for each, old and
   surplus ones dropped. */
function psMergeDel(a, b, nowMs){
  const out = {};
  [a, b].forEach(d => {
    if(!d || typeof d !== 'object') return;
    Object.keys(d).forEach(id => {
      const t = +d[id];
      if(isFinite(t) && t > 0 && (!(id in out) || t > out[id])) out[id] = t;
    });
  });
  const now = isFinite(nowMs) ? nowMs : Date.now();
  const keep = Object.keys(out).filter(id => now - out[id] < PS_DEL_DAYS * 864e5)
    .sort((x, y) => out[y] - out[x]).slice(0, PS_DEL_MAX);
  const res = {};
  keep.forEach(id => { res[id] = out[id]; });
  return res;
}

/* Ids in `before` that are gone from `after`. */
function psGone(before, after){
  const now = new Set((after || []).map(l => l && l.id));
  return (before || []).filter(id => id && !now.has(id));
}

/* One list from this phone's and the account's, losing neither.
   - a place deleted on either side stays deleted
   - a place on both sides (same id) keeps this phone's copy, the one just
     edited
   - a place on one side only is added, unless the other side has one in the
     same spot (the same place, added separately on two phones)
   localFirst: this phone's order first (it was just reordered here), else
   the account's order first and this phone's new places after it, as on a
   first sign-in. */
function psMergePlaces(local, remote, del, localFirst){
  const gone = del && typeof del === 'object' ? del : {};
  const ok = l => l && typeof l === 'object' && typeof l.id === 'string' && !(l.id in gone);
  const L = (Array.isArray(local) ? local : []).filter(ok);
  const R = (Array.isArray(remote) ? remote : []).filter(ok);
  const byL = new Map(L.map(l => [l.id, l]));
  const byR = new Map(R.map(l => [l.id, l]));
  const near = (l, list) => list.some(o => o.id !== l.id && isFinite(+o.lat) && isFinite(+o.lon)
    && psDistM(+l.lat, +l.lon, +o.lat, +o.lon) <= PS_SAME_M);
  const out = [];
  const add = l => { if(!out.some(o => o.id === l.id) && !near(l, out)) out.push(l); };
  if(localFirst){
    L.forEach(add);
    R.forEach(r => { if(!byL.has(r.id)) add(r); });
  }else{
    R.forEach(r => add(byL.get(r.id) || r));
    L.forEach(l => { if(!byR.has(l.id)) add(l); });
  }
  return out;
}

/* Settings that follow the account, besides the places. Each group wins or
   loses as a whole, by when it was last changed on any phone:
   - layout: the place page's cards, their order and which are hidden
   - reminders: the reminder times (morning, afternoon, evening, night) and
     their rules; whether reminders are switched on stays per phone, since
     each phone needs its own permission to show them
   - prefs: units, the default model and the models compared
   - lang: the app's language, its own group so that changing it on one
     phone does not carry that phone's units or models along with it
   Each side is {group:{v, at}}, at being ms of the last change (0 for a
   value set before changes were timed). The newer side wins, and the
   account wins a tie, so phones that never changed a setting since this
   began take whatever the first phone to sync put in the account, instead of
   each writing its own over the others. */
const PS_SET_GROUPS = ['layout', 'reminders', 'prefs', 'lang'];

function psMergeSettings(local, remote){
  const L = local && typeof local === 'object' ? local : {};
  const R = remote && typeof remote === 'object' ? remote : {};
  const has = (o, g) => o[g] && typeof o[g] === 'object' && 'v' in o[g];
  const sig = v => { try{ return JSON.stringify(v === undefined ? null : v); }catch(e){ return ''; } };
  const merged = {}, take = {};
  let send = false;
  PS_SET_GROUPS.forEach(g => {
    const l = has(L, g) ? L[g] : null, r = has(R, g) ? R[g] : null;
    const lat = l ? +l.at || 0 : -1, rat = r ? +r.at || 0 : -1;
    if(r && rat >= lat){
      merged[g] = {v:r.v, at:rat};
      if(!l || sig(l.v) !== sig(r.v)) take[g] = r.v;
    }else if(l){
      merged[g] = {v:l.v, at:lat};
      if(!r || rat !== lat || sig(r.v) !== sig(l.v)) send = true;
    }
  });
  /* groups this version does not know (added by a newer version) are kept
     as the account has them, so an older phone's write does not drop them */
  Object.keys(R).forEach(g => { if(!PS_SET_GROUPS.includes(g) && has(R, g)) merged[g] = R[g]; });
  return {merged, take, send};
}

if(typeof module !== 'undefined') module.exports = {psSig, psDistM, psMergeDel, psGone, psMergePlaces, psMergeSettings, PS_SET_GROUPS, PS_DEL_DAYS, PS_DEL_MAX};
