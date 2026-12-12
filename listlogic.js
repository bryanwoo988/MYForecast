/* Pure list-reordering helpers for the saved-locations list.

   Kept out of the drag handler so the arithmetic that decides where a card
   lands can be checked without a browser. */

/* a copy of `arr` with the item at `from` moved to `to`; out-of-range indices
   leave the order alone rather than dropping or duplicating an entry */
function moveItem(arr, from, to){
  const out = (arr || []).slice();
  if(from < 0 || to < 0 || from >= out.length || to >= out.length) return out;
  out.splice(to, 0, out.splice(from, 1)[0]);
  return out;
}

/* index of the slot whose centre sits closest to `y`; -1 for an empty list.
   Ties go to the lower index, so a card resting exactly between two slots
   settles upward instead of flickering between them. */
function targetIndex(centres, y){
  if(!centres || !centres.length) return -1;
  let best = 0, bestD = Math.abs(centres[0] - y);
  for(let i = 1; i < centres.length; i++){
    const d = Math.abs(centres[i] - y);
    if(d < bestD){ best = i; bestD = d; }
  }
  return best;
}

/* How far the pull indicator travels for a finger that has moved `dy` down.

   Rubber band: near-linear at the start so the indicator tracks the finger,
   then asymptotic to `max` so the pull grows heavier and can never run off
   the screen however hard it is dragged. */
function pullOffset(dy, max){
  if(!(dy > 0)) return 0;
  return max * dy / (dy + max);
}

/* The saved plot list, made safe to draw. Storage is read back as whatever
   JSON it holds, and valid JSON of the wrong shape — one null in the list —
   used to crash startup before anything drew, hiding the good plots too.
   Entries without a usable id or coordinates are dropped; the rest keep every
   field they had, with name, region and reminder ticks put in usable shape. */
function cleanLocations(arr){
  if(!Array.isArray(arr)) return [];
  const num = v => typeof v === 'number' ? v : (typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN);
  const seen = new Set(), out = [];
  arr.forEach(l => {
    if(!l || typeof l !== 'object' || Array.isArray(l)) return;
    if(typeof l.id !== 'string' || !l.id || seen.has(l.id)) return;
    const lat = num(l.lat), lon = num(l.lon);
    if(!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return;
    seen.add(l.id);
    out.push(Object.assign({}, l, {
      lat, lon,
      name:typeof l.name === 'string' && l.name.trim() ? l.name : `${lat.toFixed(3)}, ${lon.toFixed(3)}`,
      region:typeof l.region === 'string' ? l.region : '',
      notify:Array.isArray(l.notify) ? l.notify.filter(x => typeof x === 'string') : []
    }));
  });
  return out;
}

/* A plot's region line ("Selangor, Malaysia") in the app's language. The
   line used to be kept as the search gave it, in the language the app had
   that day, so a plot added in Chinese read 雪兰莪, 马来西亚 in English too.
   Each language's line is now kept in `regions`, filled from a search in
   that language. `geoLangOf` is the language the place search is asked in
   (it has no Malay; English names are the Malay ones for states). */
const geoLangOf = lang => lang === 'ms' ? 'en' : lang;
/* the country in `lang` from its two-letter code, else the search's own */
function countryName(cc, lang, fallback){
  try{
    if(typeof cc === 'string' && /^[A-Za-z]{2}$/.test(cc) && typeof Intl !== 'undefined' && Intl.DisplayNames){
      const n = new Intl.DisplayNames([lang === 'zh' ? 'zh-CN' : lang], {type:'region'}).of(cc.toUpperCase());
      if(n && n.toUpperCase() !== cc.toUpperCase()) return n;
    }
  }catch(e){}
  return fallback || '';
}
/* a search result's region line, in `lang` */
function regionText(r, lang){
  if(!r || typeof r !== 'object') return '';
  return [r.admin1, countryName(r.country_code, lang, r.country)].filter(Boolean).join(', ');
}
/* the kept line for `lang`, or null when there is none yet */
function regionIn(l, lang){
  const v = l && l.regions && typeof l.regions === 'object' ? l.regions[lang] : undefined;
  return typeof v === 'string' && v ? v : null;
}
/* the search result nearest to a plot, if within `maxKm` of it */
function nearestResult(results, lat, lon, maxKm){
  if(!Array.isArray(results)) return null;
  const rad = Math.PI / 180;
  let best = null, bestKm = Infinity;
  results.forEach(r => {
    if(!r || typeof r.latitude !== 'number' || typeof r.longitude !== 'number') return;
    const dLat = (r.latitude - lat) * rad, dLon = (r.longitude - lon) * rad;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat * rad) * Math.cos(r.latitude * rad) * Math.sin(dLon / 2) ** 2;
    const km = 12742 * Math.asin(Math.min(1, Math.sqrt(a)));
    if(km < bestKm){ bestKm = km; best = r; }
  });
  return bestKm <= maxKm ? best : null;
}
/* the same line from an OpenStreetMap reverse lookup, for a plot with a name
   of its own ("Home") that the place search cannot find */
function regionFromOsm(j, lang){
  const a = j && j.address;
  if(!a) return '';
  return [a.state || a.region || a.province || '', countryName(a.country_code, lang, a.country)].filter(Boolean).join(', ');
}

if(typeof module !== 'undefined') module.exports = {moveItem, targetIndex, pullOffset, cleanLocations,
  geoLangOf, countryName, regionText, regionIn, nearestResult, regionFromOsm};
