/* Request bookkeeping kept out of the DOM code so it can be tested.

   Both external reviews of the v3.10.0 snapshot found the same class of bug:
   an await or .then writing to shared state after the user had moved on — a
   Celsius reply landing after the Fahrenheit one, an old compare request
   overwriting a newer model selection. And both found that nothing on screen
   said how old the numbers were. */

/* "Latest request wins". begin(key) issues a token for a new request on that
   key; the token answers true only while no newer request has been issued.
   Every async write asks its token first. */
function makeLatest(){
  const gen = new Map();
  return {
    begin(key){
      const n = (gen.get(key) || 0) + 1;
      gen.set(key, n);
      return () => gen.get(key) === n;
    }
  };
}

/* How old a payload is and what that should mean on screen.

   refresh  — older than half an hour: fetch again when the app is looked at
   stale    — older than three hours: grey it out and say so
   otherDay — fetched on an earlier local date: "today" and the "now" marker
              on it are no longer today's

   A missing stamp counts as old: numbers of unknown age must not pass for
   current ones. `offsetMin` is the local zone's offset from UTC, passed in by
   the tests and read from the device otherwise. */
const REFRESH_MIN = 30, STALE_H = 3;
function freshness(at, now, offsetMin){
  if(typeof at !== 'number' || !isFinite(at)) return {refresh:true, stale:true, otherDay:true, hours:null};
  const off = typeof offsetMin === 'number' ? offsetMin : -new Date(now).getTimezoneOffset();
  const day = t => Math.floor((t + off * 60e3) / 86400e3);
  const age = Math.max(0, now - at);
  return {
    refresh:age > REFRESH_MIN * 60e3,
    stale:age > STALE_H * 3600e3,
    otherDay:day(at) !== day(now),
    hours:Math.floor(age / 3600e3)
  };
}

/* What a plot card needs from a forecast reply, kept on the phone so the next
   launch draws every card at once instead of a page of grey placeholders
   waiting on the network — and an offline launch shows the last figures,
   greyed with their age, instead of "no connection" on every card.

   Only the card's part is kept: the current conditions and the first two
   days, with their hours and chances of rain. A detail-page reply holds ten days of hourly data and would fill the
   storage for nothing. `sig` is the model and units the reply was asked in;
   one asked in other units is never drawn. */
const CARD_DAYS = 2;
function cardSnapshot(d, sig){
  if(!d || typeof d !== 'object' || !d.current || typeof d.current !== 'object') return null;
  if(typeof d._at !== 'number' || !isFinite(d._at)) return null;
  const out = {current:d.current, _at:d._at, _sig:sig};
  if(d._model) out._model = d._model;
  if(typeof d.timezone === 'string') out.timezone = d.timezone;
  if(typeof d.utc_offset_seconds === 'number') out.utc_offset_seconds = d.utc_offset_seconds;
  /* the hours of the same days, for the card's "rain later today" */
  if(d.hourly && typeof d.hourly === 'object'){
    out.hourly = {};
    for(const k of Object.keys(d.hourly)){
      const v = d.hourly[k];
      out.hourly[k] = Array.isArray(v) ? v.slice(0, CARD_DAYS * 24) : v;
    }
  }
  if(d._prob && typeof d._prob === 'object' && !Array.isArray(d._prob)){
    const keep = out.hourly && Array.isArray(out.hourly.time) ? out.hourly.time : null;
    out._prob = {};
    for(const k of Object.keys(d._prob))
      if(!keep || keep.indexOf(k) >= 0) out._prob[k] = d._prob[k];
  }
  if(d.daily && typeof d.daily === 'object'){
    out.daily = {};
    for(const k of Object.keys(d.daily)){
      const v = d.daily[k];
      out.daily[k] = Array.isArray(v) ? v.slice(0, CARD_DAYS) : v;
    }
  }
  return out;
}
/* The saved snapshots worth drawing: of a plot still in the list, asked in
   the model and units now in use, and fetched today — yesterday's "rain
   today" is not today's. `sigFor(id)` gives the current signature of a plot,
   or nothing for a plot that is gone. */
function usableSnapshots(saved, sigFor, now, offsetMin){
  const out = {};
  if(!saved || typeof saved !== 'object' || Array.isArray(saved)) return out;
  for(const id of Object.keys(saved)){
    const d = saved[id];
    if(!d || typeof d !== 'object' || !d.current || typeof d.current !== 'object') continue;
    const sig = sigFor(id);
    if(!sig || d._sig !== sig) continue;
    if(freshness(d._at, now, offsetMin).otherDay) continue;
    out[id] = d;
  }
  return out;
}

if(typeof module !== 'undefined') module.exports = {makeLatest, freshness, REFRESH_MIN, STALE_H, cardSnapshot, usableSnapshots, CARD_DAYS};
