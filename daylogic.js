/* Pure day-slicing helpers for the detail page.

   Every comparison here is a string prefix compare. Open-Meteo returns hourly
   timestamps as local wall-clock with `timezone=auto` and no zone suffix, so
   `new Date(...)` would re-interpret them in the runtime's zone and shift the
   two DST days of the year by an hour. Strings never drift. */

/* first index and length of `dayISO` (YYYY-MM-DD) inside an hourly time array */
function sliceDay(times, dayISO){
  if(!times || !times.length || !dayISO) return {start:-1, n:0};
  let start = -1;
  for(let i = 0; i < times.length; i++){
    if(String(times[i]).slice(0,10) !== dayISO) continue;
    start = i;
    break;
  }
  if(start < 0) return {start:-1, n:0};
  let n = 0;
  /* count the run, so a 23- or 25-hour DST day and a truncated last day all
     report their real length instead of an assumed 24 */
  while(start + n < times.length && String(times[start + n]).slice(0,10) === dayISO) n++;
  return {start, n};
}

/* indices of the highest and lowest non-null value; {-1,-1} when all null */
function extremaOf(values){
  let hiIdx = -1, loIdx = -1;
  if(!values) return {hiIdx, loIdx};
  for(let i = 0; i < values.length; i++){
    const v = values[i];
    if(v === null || v === undefined || Number.isNaN(v)) continue;
    if(hiIdx < 0 || v > values[hiIdx]) hiIdx = i;
    if(loIdx < 0 || v < values[loIdx]) loIdx = i;
  }
  return {hiIdx, loIdx};
}

/* position of the hour containing `nowISO` within `times`; -1 when absent */
function nowIndex(times, nowISO){
  if(!times || !times.length || !nowISO) return -1;
  const hour = String(nowISO).slice(0,13);
  for(let i = 0; i < times.length; i++)
    if(String(times[i]).slice(0,13) === hour) return i;
  return -1;
}

/* The ten-day temperature bars, the way Apple Weather draws them.

   Every bar sits on one track scaled from the week's lowest low to its
   highest high, so a cooler day's bar starts further left. The filled part
   is coloured by temperature, the same colour for the same temperature on
   every day: blue when cold, green, yellow, orange, red when hot. Today's
   bar carries a dot at the temperature now. */
const TEMP_STOPS = [   // °C, colour
  [-10, [130, 120, 255]], [0, [90, 200, 250]], [10, [100, 210, 160]], [17, [175, 220, 80]],
  [22, [245, 215, 70]], [27, [247, 170, 55]], [32, [242, 120, 45]], [38, [230, 60, 45]]
];
function tempRgb(c){
  if(typeof c !== 'number' || !Number.isFinite(c)) return null;
  const s = TEMP_STOPS;
  if(c <= s[0][0]) return s[0][1].slice();
  for(let i = 1; i < s.length; i++){
    if(c <= s[i][0]){
      const f = (c - s[i - 1][0]) / (s[i][0] - s[i - 1][0]);
      return [0, 1, 2].map(k => Math.round(s[i - 1][1][k] + (s[i][1][k] - s[i - 1][1][k]) * f));
    }
  }
  return s[s.length - 1][1].slice();
}
/* where one day's bar sits on the week's track, in % of the track, and
   the dot for the temperature now (null when there is none); `toC` turns
   the shown unit into °C for the colours */
function tempBar(lo, hi, weekLo, weekHi, now, toC){
  const ok = v => typeof v === 'number' && Number.isFinite(v);
  if(!ok(lo) || !ok(hi) || !ok(weekLo) || !ok(weekHi)) return null;
  const rng = weekHi - weekLo > 0 ? weekHi - weekLo : 1;
  const pos = v => Math.max(0, Math.min(100, (v - weekLo) / rng * 100));
  let left = pos(Math.min(lo, hi)), right = pos(Math.max(lo, hi));
  /* a day with almost no spread still shows a short bar */
  if(right - left < 6){ const mid = (left + right) / 2; left = Math.max(0, Math.min(94, mid - 3)); right = left + 6; }
  const c = toC || (v => v);
  const a = Math.min(lo, hi), b = Math.max(lo, hi), stops = [];
  /* a colour stop every couple of degrees, so a wide day runs through all
     its colours and a narrow one stays nearly one colour */
  const n = Math.max(1, Math.min(8, Math.round((c(b) - c(a)) / 2)));
  for(let i = 0; i <= n; i++){
    const rgb = tempRgb(c(a + (b - a) * i / n));
    stops.push(`rgb(${rgb.join(',')}) ${Math.round(i / n * 100)}%`);
  }
  const out = {left:+left.toFixed(1), width:+(right - left).toFixed(1), grad:`linear-gradient(90deg,${stops.join(',')})`, dot:null};
  if(ok(now)) out.dot = +pos(Math.max(Math.min(now, weekHi), weekLo)).toFixed(1);
  return out;
}

if(typeof module !== 'undefined') module.exports = {sliceDay, extremaOf, nowIndex, tempRgb, tempBar};
