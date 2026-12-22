/* MYForecast · service worker
   Shell is cached so the app opens offline.
   Weather data is NEVER cached — forecasts must always be fresh. */
/* No release number here. A new build reaches phones because every request
   is revalidated with the server (network first, 'no-cache'), and the page
   notices a new revision from index.html's Last-Modified — so this file
   changes only when the worker's own logic does, and no release has to
   remember to bump it. */
const SHELL = 'pw-shell';
/* Frozen, never to be changed. Pages from 3.21.x decide whether a newer build
   is live by reading this line; this value moves them, once, onto the
   revision check. Nothing else reads it. */
const VERSION = 'pw-v3.22.0';
const SHELL_FILES = [
  './', './index.html', './swpolicy.js', './daylogic.js', './maplogic.js', './listlogic.js', './notifylogic.js', './inbox.js', './overlaylogic.js', './forecastlogic.js', './metlogic.js', './sharelogic.js', './summary.js', './placesync.js', './account.js', './layout.js', './reqlogic.js', './updatelogic.js', './app.js', './releases-old.js', './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png', './qr.svg',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'
];
/* Unguarded, a failed import takes the whole worker down — and with it
   offline support AND push notifications, silently. The policy file is in the
   shell so this only bites on a cold install over a bad connection; falling
   back to not intercepting keeps the app working online-only until the next
   launch repairs the worker. */
try{ importScripts('./swpolicy.js'); }catch(e){}
/* the notification inbox (inbox.js); guarded the same way, and without it a
   push is still shown, just not filed */
try{ importScripts('./inbox.js'); }catch(e){}
const strategyFor = (typeof cacheStrategy === 'function') ? cacheStrategy : (() => 'never');
/* one entry per file, whatever revision asked for it (swpolicy.js) */
const keyFor = (typeof cacheKey === 'function') ? cacheKey : (u => u);

/* How long to wait for the network before falling back to cache. Long enough
   for a slow mobile connection to win, short enough that a dead one does not
   leave the user staring at nothing. */
const NET_TIMEOUT_MS = 2500;
/* Once a launch has given up on the network for the page itself, its scripts
   do not wait the same 2.5 s again: until this moment, files that are in the
   cache are served at once and refreshed behind. It also keeps them the same
   age as the page. A page that does arrive from the network ends it. */
const SLOW_NET_MS = 15000;
let slowUntil = 0;

/* Our own files must all be cached or the install is abandoned. Tolerating a
   failure here used to let a half-cached build activate on a weak signal and
   delete the previous, complete cache — and the next launch without signal,
   out in the field, found no app.js. Refusing the install keeps the old worker
   and its whole cache serving until a later attempt gets everything.

   'reload' skips the HTTP cache: GitHub Pages allows ten minutes of it, long
   enough to install a new worker around the old build's files.

   Third-party files stay best-effort — the map is the only thing that needs
   them, and it can load them from the network later. */
/* where a tapped reminder waits for the window the tap is opening */
const NOTICE_CACHE = 'pw-notice', NOTICE_KEY = './__notice';

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    const remote = u => /^https?:/.test(u);
    await c.addAll(SHELL_FILES.filter(u => !remote(u)).map(u => new Request(u, {cache:'reload'})));
    await Promise.all(SHELL_FILES.filter(remote).map(u => c.add(u).catch(() => {})));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    /* the versioned caches of earlier builds ('pw-v3.x-shell') go */
    /* only our own: every app on bryanwoo988.github.io shares this origin's
       Cache Storage, and the others' offline copies must survive */
    await Promise.all(keys.filter(k => k.startsWith('pw-') && k !== SHELL && k !== NOTICE_CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if(req.method !== 'GET') return;
  const how = strategyFor(req.url, self.location.origin);
  if(how === 'never') return;

  if(how === 'immutable'){
    /* version-pinned third party: cache wins, refreshed quietly behind it */
    e.respondWith((async () => {
      const cached = await caches.match(req);
      /* only a response whose status can be read and is a success replaces
         the cached copy. Opaque ones used to be stored too — and an opaque
         CDN error cannot be told from a good file, so one bad reply could
         overwrite a working Leaflet. The page asks with crossorigin, so the
         real status is always there to check. */
      const net = fetch(req).then(res => {
        if(res && res.ok)
          caches.open(SHELL).then(c => c.put(req, res.clone())).catch(() => {});
        return res;
      }).catch(() => null);
      if(cached) return cached;
      return (await net) || new Response('Offline', {status:503});
    })());
    return;
  }

  /* our own files: network first.

     This used to be cache-first, which meant an update needed two launches —
     the first quietly refreshed the cache and the second finally showed it.
     People opened the app once, saw nothing new, and stayed on an old build
     for weeks. Now the first launch gets the new code, and the cache is the
     fallback rather than the default. */
  e.respondWith((async () => {
    /* scripts arrive as app.js?r=<revision>; the cache holds one copy of each
       file, the newest fetched, so an offline start finds it whatever
       revision the page it opens happens to be */
    const cached = await caches.match(keyFor(req.url));
    let timer;
    const timeout = new Promise(r => { timer = setTimeout(() => r(null), NET_TIMEOUT_MS); });
    /* 'no-cache' asks the server every time (a 304 when nothing changed, so it
       stays cheap). GitHub Pages marks every file max-age=600, and a plain
       fetch was allowed to answer from the browser's HTTP cache for those ten
       minutes — "network first" that still served the old build. A navigation
       request cannot be re-made with options, so it is fetched by URL. */
    const net = (req.mode === 'navigate'
        ? fetch(req.url, {cache:'no-cache', credentials:'same-origin'})
        : fetch(req, {cache:'no-cache'})).then(res => {
      if(res && res.ok) caches.open(SHELL).then(c => c.put(keyFor(req.url), res.clone())).catch(() => {});
      return res && res.ok ? res : null;
    }).catch(() => null);

    if(cached && req.mode !== 'navigate' && Date.now() < slowUntil){
      clearTimeout(timer);
      e.waitUntil(net);
      return cached;
    }
    const fresh = await Promise.race([net, timeout]);
    clearTimeout(timer);
    if(req.mode === 'navigate') slowUntil = !fresh && cached ? Date.now() + SLOW_NET_MS : 0;
    if(fresh) return fresh;
    if(cached) return cached;
    /* nothing cached and nothing on the wire: let a slow network finish
       rather than failing at the timeout */
    const late = await net;
    if(late) return late;
    if(req.mode === 'navigate'){
      const fallback = await caches.match('./index.html');
      if(fallback) return fallback;
    }
    return new Response('Offline', {status:503, statusText:'Offline'});
  })());
});

/* ---- push ----
   The worker sends {title, body}; anything unparseable still shows something
   rather than nothing, because a push event that resolves without showing a
   notification makes the browser display its own "site updated in background"
   message, which is worse than a vague one of ours. */
self.addEventListener('push', e => {
  let d = {};
  try{ d = e.data ? e.data.json() : {}; }catch(err){ d = {}; }
  /* A push can reach the phone late (one warning arrived six and a half
     hours after it was sent). One that has already run out says so rather
     than reading as current; it is still shown, as iOS expects every push
     to be. */
  if(typeof d.until === 'number' && Date.now() > d.until && typeof d.title === 'string')
    d.title = (typeof d.ended === 'string' && d.ended ? d.ended : 'Ended') + ' · ' + d.title;
  const title = d.title || 'MYForecast';
  /* a copy for the app's Alerts tab: iOS will not let the app read back
     notifications already shown */
  const entry = typeof inboxEntry === 'function' ? inboxEntry(d, Date.now()) : null;
  const filed = entry ? inboxAdd(entry).then(async () => {
    const all = await self.clients.matchAll({type:'window', includeUncontrolled:true});
    all.forEach(c => c.postMessage({type:'inbox'}));
  }).catch(() => {}) : Promise.resolve();
  e.waitUntil(Promise.all([filed, self.registration.showNotification(title, {
    body: d.body || '',
    icon: './icon-192.png',
    badge: './icon-192.png',
    /* No shared fallback. Every reminder used to land on 'pw-reminder', so each
       replaced the one before it without a sound and only the last survived.
       The worker now tags each reminder itself; without one, stand alone. */
    tag: d.tag || '',
    renotify: false,
    /* a reminder about one plot carries its id, so tapping it opens that plot;
       one about several carries every plot's full line for the app to show */
    data: {loc: typeof d.loc === 'string' ? d.loc : '',
           detail: Array.isArray(d.detail) ? d.detail : null,
           more: typeof d.more === 'number' ? d.more : 0,
           at: Date.now(),
           kind: typeof d.kind === 'string' ? d.kind : '',
           inbox: entry ? entry.id : ''}
  })]));
});

/* ---- a push subscription the phone replaced ----
   A browser can end a push subscription by itself and start a new one (a
   renewed key, a reset of the push service). The worker on the server kept
   only the old address, so reminders stopped until the app was next opened
   and registered again. The page keeps a copy of its last registration in
   IndexedDB (app.js syncPush); here the new address goes to the server in
   its place, right away. It is the page's own body, so the plots, times and
   language stay as they were. */
const PUSH_DB = 'myforecast-push', PUSH_STORE = 'reg', PUSH_KEY = 'last';
function pushRegGet(){
  return new Promise(res => {
    try{
      const o = indexedDB.open(PUSH_DB, 1);
      o.onupgradeneeded = () => o.result.createObjectStore(PUSH_STORE);
      o.onerror = () => res(null);
      o.onsuccess = () => {
        try{
          const db = o.result, q = db.transaction(PUSH_STORE).objectStore(PUSH_STORE).get(PUSH_KEY);
          q.onsuccess = () => { db.close(); res(q.result || null); };
          q.onerror = () => { db.close(); res(null); };
        }catch(e){ res(null); }
      };
    }catch(e){ res(null); }
  });
}
function pushRegPut(v){
  return new Promise(res => {
    try{
      const o = indexedDB.open(PUSH_DB, 1);
      o.onupgradeneeded = () => o.result.createObjectStore(PUSH_STORE);
      o.onerror = () => res(false);
      o.onsuccess = () => {
        try{
          const db = o.result, tx = db.transaction(PUSH_STORE, 'readwrite');
          tx.objectStore(PUSH_STORE).put(v, PUSH_KEY);
          tx.oncomplete = () => { db.close(); res(true); };
          tx.onerror = () => { db.close(); res(false); };
        }catch(e){ res(false); }
      };
    }catch(e){ res(false); }
  });
}
const swB64ToBytes = b64 => {
  const pad = '='.repeat((4 - b64.length % 4) % 4);
  const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, c => c.charCodeAt(0));
};
async function pushResubscribe(e){
  const rec = await pushRegGet();
  /* no copy: reminders are off here, or the page has not registered since
     this version; the next registration from the page carries the new one */
  if(!rec || !rec.body || !rec.api || !rec.vapid) return;
  let sub = e && e.newSubscription;
  if(!sub) sub = await self.registration.pushManager.getSubscription();
  if(!sub) sub = await self.registration.pushManager.subscribe(
    {userVisibleOnly:true, applicationServerKey:swB64ToBytes(rec.vapid)});
  const keys = (sub.toJSON && sub.toJSON().keys) || {};
  if(rec.body.sub && rec.body.sub.endpoint === sub.endpoint) return;
  const body = Object.assign({}, rec.body, {sub:{endpoint:sub.endpoint, keys:{p256dh:keys.p256dh, auth:keys.auth}}});
  const res = await fetch(rec.api + '/sub', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)});
  if(res.ok) await pushRegPut(Object.assign({}, rec, {body}));
}
self.addEventListener('pushsubscriptionchange', e => {
  e.waitUntil(pushResubscribe(e).catch(() => {}));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const data = e.notification.data || {}, loc = data.loc || '';
  /* tapped is read */
  if(data.inbox && typeof inboxMarkRead === 'function') e.waitUntil(inboxMarkRead(data.inbox).catch(() => {}));
  /* A new-version notice just opens the app: opening it is what updates
     it, and the app then shows what changed itself. */
  const appOnly = data.kind === 'app';
  /* a new InfoBanjir notice opens the notice board */
  const board = data.kind === 'board';
  /* A reminder about several plots opens a page listing all of them in full:
     the banner only ever shows its first few lines, whatever the phone. */
  const notice = (loc || appOnly || board) ? null : {title:e.notification.title, body:e.notification.body,
                               detail:data.detail || null, more:data.more || 0, at:data.at || Date.now()};
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({type:'window', includeUncontrolled:true});
    for(const c of all){
      if(!('focus' in c)) continue;
      await c.focus();
      if(board) c.postMessage({type:'open-board'});
      else if(loc) c.postMessage({type:'open-loc', loc});
      else if(notice) c.postMessage({type:'open-notice', notice});
      return;
    }
    if(!self.clients.openWindow) return;
    if(loc) return self.clients.openWindow('./?loc=' + encodeURIComponent(loc));
    if(appOnly) return self.clients.openWindow('./');
    if(board) return self.clients.openWindow('./?board=1');
    /* too long for a URL: parked where the opening window picks it up */
    try{
      const c = await caches.open(NOTICE_CACHE);
      await c.put(NOTICE_KEY, new Response(JSON.stringify(notice), {headers:{'Content-Type':'application/json'}}));
    }catch(err){}
    return self.clients.openWindow('./?notice=1');
  })());
});
