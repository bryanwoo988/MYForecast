/* Pure decision logic for weather reminders.

   Kept free of the DOM on purpose: the push backend (sub-project B) has to make
   exactly the same judgement server-side. If the phone and the server disagreed,
   the app would promise reminders that never arrive. */

const HHMM = /^([01]\d|2[0-3]):([0-5]\d)$/;

/* 'HH:MM' as minutes past midnight; -1 for anything that is not a valid time.
   The time inputs hand back '' when cleared, so this is the gate on that. */
function minutesOf(hhmm){
  const m = HHMM.exec(String(hhmm == null ? '' : hhmm));
  return m ? (+m[1]) * 60 + (+m[2]) : -1;
}

/* Start inclusive, end exclusive. `to <= from` means the window wraps past
   midnight — the 00:00-06:00 slot is one of the four the app ships with, so
   the naive from<=m<to test would leave it permanently empty. */
function inWindow(win, minutes){
  const from = minutesOf(win && win.from), to = minutesOf(win && win.to);
  if(from < 0 || to < 0 || minutes < 0) return false;
  return to > from ? (minutes >= from && minutes < to)
                   : (minutes >= from || minutes < to);
}

/* The run of hourly samples on `dayISO` that fall inside the window. Times are
   Open-Meteo's local wall-clock strings, compared as text for the date and by
   minutes for the hour. */
function windowSlice(times, dayISO, win){
  const none = {start:-1, n:0};
  if(!times || !times.length || !dayISO) return none;
  let start = -1, n = 0;
  for(let i = 0; i < times.length; i++){
    const s = String(times[i]);
    if(s.slice(0, 10) !== dayISO) continue;
    if(!inWindow(win, minutesOf(s.slice(11, 16)))) continue;
    if(start < 0) start = i;
    n++;
  }
  return start < 0 ? none : {start, n};
}

/* Which enabled rules the window's aggregates break. tMin is a floor warning,
   so it triggers going down while every other rule triggers going up. */
function breaches(rules, stats){
  const out = [];
  if(!rules || !stats) return out;
  Object.keys(rules).forEach(key => {
    const r = rules[key];
    if(!r || !r.on) return;
    const v = stats[key];
    if(typeof v !== 'number' || !Number.isFinite(v)) return;
    if(key === 'tMin' ? v <= r.v : v >= r.v) out.push(key);
  });
  return out;
}

/* Which windows come due in the quarter hour that just passed.

   The interval is half-open — (now - span, now] — so a notify time landing
   exactly on a boundary fires in one run and one run only. Closing both ends
   would send the same reminder twice. */
function dueWindows(windows, nowMin, spanMin){
  if(!Array.isArray(windows)) return [];
  return windows.filter(w => {
    if(!w || !w.on) return false;
    const at = minutesOf(w.at);
    if(at < 0) return false;
    let age = nowMin - at;
    if(age < 0) age += 1440;      /* the run just after midnight still owes the late-night slots */
    return age >= 0 && age < spanMin;
  });
}

/* 'YYYY-MM-DD' moved by n days on the calendar alone. Noon UTC keeps the
   arithmetic clear of any daylight-saving edge; the result is only a date. */
function addDays(dayISO, n){
  const d = new Date(dayISO + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/* The dates a window touches. A wrapping window runs into the next day, and
   an hourly slice taken for one date alone would silently lose that half. */
function spanDays(win, dayISO){
  const from = minutesOf(win && win.from), to = minutesOf(win && win.to);
  if(from < 0 || to < 0 || to > from) return [dayISO];
  return [dayISO, addDays(dayISO, 1)];
}

/* The hours of one instance of a window, as explicit indices into `times`.

   The window is one dated interval: from `from` on dayISO to `to` on the
   same day, or on the next when it crosses midnight (an equal start and end
   is a full day). windowSlice's start-and-count could only describe
   consecutive matches, and a window crossing midnight never is on one date —
   the cron read 00:00-03:00 twice and missed the evening entirely. Times are
   Open-Meteo's local wall-clock strings, so they compare as text. */
function windowIndices(times, dayISO, win){
  const from = minutesOf(win && win.from), to = minutesOf(win && win.to);
  if(from < 0 || to < 0 || !dayISO || !Array.isArray(times)) return [];
  const hhmm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const start = `${dayISO}T${hhmm(from)}`;
  const end = `${to > from ? dayISO : addDays(dayISO, 1)}T${hhmm(to)}`;
  const out = [];
  times.forEach((t, i) => { const s = String(t).slice(0, 16); if(s >= start && s < end) out.push(i); });
  return out;
}

/* Which instance of a window a reminder is about, from the local date and
   minute a run sees.

   atDay  — the date the notify time fell on. A run just after midnight can
            still be delivering a 23:50 reminder, and that belongs to the day
            before. Every retry of one reminder must agree on it, because it
            keys the de-duplication.
   day    — the date that instance of the window starts on. A reminder is
            about what is still ahead: once the window has ended by the notify
            time it means the next one. This used to be missing, so a 21:00
            reminder for the 06:00-12:00 slot summarised the morning that had
            already gone — the one case, planning tomorrow's spraying the night
            before, that an evening reminder exists for.
   cutoff — hours before the notify time's own hour are over and are left
            out, the rule the in-app sentence follows too. */
function occurrence(win, nowMin, dayISO){
  const from = minutesOf(win && win.from), to = minutesOf(win && win.to), at = minutesOf(win && win.at);
  if(from < 0 || to < 0 || at < 0 || !(nowMin >= 0) || !dayISO) return null;
  const atDay = at <= nowMin ? dayISO : addDays(dayISO, -1);
  const day = to > from
    ? (at >= to ? addDays(atDay, 1) : atDay)
    /* wrapping: before `to` the instance that began last night is running */
    : (at < to ? addDays(atDay, -1) : atDay);
  const hh = String(Math.floor(at / 60)).padStart(2, '0');
  return {atDay, day, cutoff:`${atDay}T${hh}:00`};
}

/* Aggregates for the hours named by `idx`. A series with nothing usable in it
   reports null rather than 0 — "no data" and "zero rain" are different claims
   and only one of them should be allowed to trip a threshold. */
/* How heavy the rain is, from the wettest single hour, in mm per hour.

   The bands are the American Meteorological Society's: light up to 2.5,
   moderate 2.6 to 7.6, heavy above 7.6. Malaysia's own scale (JPS: light
   up to 10, moderate 11 to 30, heavy 31 to 60) is for rain gauges; a
   forecast averages a grid square over an hour and seldom reaches 31, so on
   forecasts that scale would call nearly everything light rain. Below
   0.5 mm an hour is drizzle, and under 0.1 (the forecast's own resolution)
   is no rain. A thunderstorm code (95 and up) in any hour of the window
   outranks every amount. The six-hour total is not used: 2.4 mm spread
   over a morning is drizzle, the same 2.4 mm in one hour is light rain,
   and only the hour tells them apart. */
const RAIN_LEVELS = ['none', 'drizzle', 'light', 'moderate', 'heavy', 'storm'];
const RAIN_STORM = 5;
function rainLevelOf(mm, storm){
  if(storm) return RAIN_STORM;
  if(typeof mm !== 'number' || !Number.isFinite(mm)) return null;
  if(mm < 0.1) return 0;
  if(mm < 0.5) return 1;
  if(mm <= 2.5) return 2;
  if(mm <= 7.6) return 3;
  return 4;
}

/* The weather code an hour is shown with. A model gives an hour a rain or
   shower code for almost any amount, so a hot dry afternoon with 0.1 mm
   forecast read "light rain" hour after hour. The rain part is now judged
   by the hour's own amount on the same scale as the reminders: under 0.1 mm
   is no rain (shown as partly cloudy, 2), under 0.5 drizzle (53), then
   light (61), moderate (63) and heavy (65). Thunderstorms and every other
   code are left as the model gave them, and so is a code whose hour has
   no amount to judge it by. */
const RAIN_CODES = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82];
const SHOWN_BY_LEVEL = [2, 53, 61, 63, 65];
function shownCode(code, mm){
  if(typeof code !== 'number' || RAIN_CODES.indexOf(code) < 0) return code;
  const lv = rainLevelOf(mm, false);
  return lv === null ? code : SHOWN_BY_LEVEL[lv];
}
/* the same for a whole series, hour by hour; the codes unchanged where
   there are no amounts */
function shownCodes(codes, mm){
  if(!Array.isArray(codes) || !Array.isArray(mm)) return codes;
  return codes.map((c, i) => shownCode(c, mm[i]));
}

/* An hour shows rain only when rain is also reasonably likely, the way most
   weather apps do. ECMWF's open data comes in 3-hour steps, and Open-Meteo
   turns a 3-hour total into hourly amounts, so one shower can put a little
   rain on every hour around it; the hourly chance (from Best Match) is what
   tells those hours apart. Below CHANCE_MIN a rain hour shows cloud instead.
   A thunderstorm is always shown, and so is rain when there is no chance. */
const CHANCE_MIN = 30;
const isWetCode = c => typeof c === 'number' && (RAIN_CODES.indexOf(c) >= 0 || c >= 95);
function shownCodeP(code, mm, prob){
  const c = shownCode(code, mm);
  if(typeof prob !== 'number' || !Number.isFinite(prob) || prob >= CHANCE_MIN) return c;
  return RAIN_CODES.indexOf(c) >= 0 ? 3 : c;
}
function shownCodesP(codes, mm, probs){
  if(!Array.isArray(probs)) return shownCodes(codes, mm);
  if(!Array.isArray(codes)) return codes;
  return codes.map((c, i) => shownCodeP(c, Array.isArray(mm) ? mm[i] : null, probs[i]));
}

/* What a location card shows for today. The icon is always the hour now,
   by the same rule as the hourly strip and the detail page (rain only when
   this hour's chance is 30% or more). When it is raining now the line under
   the temperature names it with its chance; when it is dry now but rain is
   likely later today, the line says when it starts and the highest chance
   among those hours. So a card no longer reads "Partly cloudy" over
   "Rain today 23 mm", and no longer shows a storm icon at 12:51 for rain
   that starts at 13:00.
   `times`, `codes`, `mm` are the model's hourly series in the plot's own
   time ("2026-12-12T15:00"); `prob` the hourly chance by time, or null.
   Returns {code, p, from}: `code` the hour now, `p` the chance to show (this
   hour's when raining now, else the later rain's), `from` "15:00" for later
   rain, else null. */
function cardOutlook(nowTime, nowCode, nowMm, times, codes, mm, prob){
  const P = prob && typeof prob === 'object' ? prob : null;
  const hour = typeof nowTime === 'string' ? nowTime.slice(0, 13) + ':00' : '';
  const pAt = tm => P && typeof P[tm] === 'number' && Number.isFinite(P[tm]) ? P[tm] : null;
  const now = {code:shownCodeP(nowCode, nowMm, pAt(hour)), p:null, from:null};
  if(isWetCode(now.code)){ now.p = pAt(hour); return now; }
  if(!hour || !Array.isArray(times) || !Array.isArray(codes)) return now;
  const day = hour.slice(0, 10);
  let first = null, pMax = null;
  for(let i = 0; i < times.length; i++){
    const tm = times[i];
    if(typeof tm !== 'string' || tm <= hour) continue;
    if(tm.slice(0, 10) !== day) break;
    const p = pAt(tm);
    if(!isWetCode(shownCodeP(codes[i], Array.isArray(mm) ? mm[i] : null, p))) continue;
    if(first === null) first = tm;
    if(p !== null && (pMax === null || p > pMax)) pMax = p;
  }
  if(first === null) return now;
  return {code:now.code, p:pMax, from:first.slice(11, 16)};
}

/* The places list's "next few hours" line: is it raining now and when does it
   stop, or when does rain start, over the next `hours` hours (crossing
   midnight, unlike cardOutlook, which keeps to today). Same wet test as the
   hourly strip. p is the highest chance in that spell, or null. */
function glanceRain(nowTime, times, codes, mm, prob, hours){
  const P = prob && typeof prob === 'object' ? prob : null;
  const out = {state:'dry', at:null, until:null, p:null};
  if(typeof nowTime !== 'string' || !Array.isArray(times) || !Array.isArray(codes)) return out;
  const hour = nowTime.slice(0, 13) + ':00';
  const i0 = times.findIndex(tm => typeof tm === 'string' && tm >= hour);
  if(i0 < 0) return out;
  const end = Math.min(times.length, i0 + (hours || 12));
  const pAt = tm => P && typeof P[tm] === 'number' && Number.isFinite(P[tm]) ? P[tm] : null;
  const wet = i => isWetCode(shownCodeP(codes[i], Array.isArray(mm) ? mm[i] : null, pAt(times[i])));
  const spell = from => {
    let p = null, k = from;
    for(; k < end && wet(k); k++){ const q = pAt(times[k]); if(q !== null && (p === null || q > p)) p = q; }
    return {p, stop:k < end ? k : -1};
  };
  if(wet(i0)){
    const r = spell(i0);
    return {state:'now', at:null, until:r.stop >= 0 ? String(times[r.stop]).slice(11, 16) : null, p:r.p};
  }
  for(let i = i0 + 1; i < end; i++){
    if(!wet(i)) continue;
    return {state:'later', at:String(times[i]).slice(11, 16), until:null, p:spell(i).p};
  }
  return out;
}

function aggregate(hourly, idx){
  const pick = name => {
    const arr = hourly && hourly[name];
    if(!Array.isArray(arr)) return [];
    return idx.map(i => arr[i]).filter(v => typeof v === 'number' && Number.isFinite(v));
  };
  const max = a => a.length ? Math.max.apply(null, a) : null;
  const min = a => a.length ? Math.min.apply(null, a) : null;
  const sum = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) * 100) / 100 : null;
  const temp = pick('temperature_2m');
  /* the wettest hour and when it falls, and the first thunderstorm hour */
  const times = hourly && Array.isArray(hourly.time) ? hourly.time : [];
  const rain = hourly && Array.isArray(hourly.precipitation) ? hourly.precipitation : [];
  const codes = hourly && Array.isArray(hourly.weather_code) ? hourly.weather_code : [];
  const okNum = v => typeof v === 'number' && Number.isFinite(v);
  let rainMax = null, rainMaxAt = null, stormAt = null;
  idx.forEach(i => {
    const at = times[i] == null ? null : String(times[i]).slice(0, 16);
    if(okNum(rain[i]) && (rainMax === null || rain[i] > rainMax)){ rainMax = rain[i]; rainMaxAt = at; }
    if(stormAt === null && okNum(codes[i]) && codes[i] >= 95) stormAt = at || '';
  });
  return {
    rainProb:max(pick('precipitation_probability')),
    rainSum:sum(pick('precipitation')),
    rainLevel:rainLevelOf(rainMax, stormAt !== null),
    rainMax,
    rainMaxAt,
    stormAt,
    tMax:max(temp),
    tMin:min(temp),
    wind:max(pick('wind_speed_10m')),
    gust:max(pick('wind_gusts_10m'))
  };
}

/* What the reminder page should say about registration.

   Written as its own function because the first version got this exactly
   backwards: it treated every state that was not "syncing" or "failed" as
   success, so a device that had never registered at all was shown a green
   tick. The user trusted it and waited for a notification nothing would send.
   Success is now a state that has to be earned, not a default. */
function syncMessage(state, enabled, permission){
  if(!enabled) return {kind:'warn', reason:'disabled'};
  if(permission !== 'granted') return {kind:'warn', reason:'permission'};
  /* nothing ticked is a choice, not a failure — the server rightly rejects an
     empty block list, but showing the user HTTP 400 for it would be absurd */
  if(state === 'noblocks') return {kind:'warn', reason:'noblocks'};
  if(state === 'synced') return {kind:'ok'};
  if(state === 'syncing') return {kind:'busy'};
  /* anything else — including never having tried — is not success */
  return {kind:'err', reason:state || 'unknown'};
}

/* The plots a device actually wants reminders for: each one's ticked windows
   narrowed to those switched on, and plots left with none dropped. The local
   ticks are not touched, so switching a window back on restores them.

   Checking only "has ticks" used to POST plots whose windows were all off;
   the server rejected the lot and the old schedule kept sending. */
function effectiveBlocks(locations, windows, storm){
  const on = new Set((Array.isArray(windows) ? windows : []).filter(w => w && w.on).map(w => w.id));
  /* a plot ticked for storm alerts counts on its own, with no window at all,
     as long as one of the two storm sources is switched on */
  const stormOn = !!(storm && (storm.official || storm.model || storm.radar || storm.flood));
  return (Array.isArray(locations) ? locations : [])
    .map(l => ({loc:l, windows:(Array.isArray(l && l.notify) ? l.notify : []).filter(id => on.has(id)),
                storm:stormOn && !!l && l.storm === true}))
    .filter(x => x.windows.length || x.storm)
    .map(x => ({id:x.loc.id, loc:x.loc, windows:x.windows, storm:x.storm}));
}

/* The id this device registers under — the server's only proof of ownership,
   so it has to be unguessable, and it has to match the server's pattern.
   The old fallback (Date.now() + Math.random()) carried a '.', so phones
   without randomUUID were refused on every attempt, permanently. */
const DEVICE_ID_RE = /^[A-Za-z0-9_-]{8,64}$/;
const validDeviceId = id => typeof id === 'string' && DEVICE_ID_RE.test(id);
function makeDeviceId(c){
  if(c && typeof c.randomUUID === 'function') return c.randomUUID().replace(/-/g, '').slice(0, 32);
  const b = new Uint8Array(16);
  c.getRandomValues(b);
  return Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
}

/* numeric, segment by segment — '3.10.0' is newer than '3.9.0', which a
   string compare gets backwards */
function cmpVersion(a, b){
  const pa = String(a).split('.').map(Number), pb = String(b).split('.').map(Number);
  for(let i = 0; i < Math.max(pa.length, pb.length); i++){
    const x = pa[i] || 0, y = pb[i] || 0;
    if(x !== y) return x < y ? -1 : 1;
  }
  return 0;
}

/* release entries newer than the version the user last saw */
function notesSince(releases, seen){
  if(!Array.isArray(releases)) return [];
  if(!seen) return releases.slice();
  return releases.filter(r => cmpVersion(r.v, seen) > 0);
}

if(typeof module !== 'undefined') module.exports = {RAIN_LEVELS, RAIN_STORM, rainLevelOf, shownCode, shownCodes, CHANCE_MIN, isWetCode, shownCodeP, shownCodesP, cardOutlook, glanceRain, minutesOf, inWindow, windowSlice, breaches, dueWindows, spanDays, addDays, occurrence, windowIndices, aggregate, syncMessage, cmpVersion, notesSince, effectiveBlocks, makeDeviceId, validDeviceId};
