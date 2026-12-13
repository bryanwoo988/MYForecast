/* The rain forecast layer on the map: where rain will be over the next hour
   and the next twelve. Pure functions, kept out of app.js so they run under
   the tests.

   Next hour — MetMalaysia's radar, moved forward. No free source publishes a
   radar forecast for Malaysia any more (RainViewer stopped its free nowcast
   on 1 January 2026), so it is made here from the frames the radar layer
   already reads: how the rain moved between the newest frame and the one
   twenty minutes before it is measured patch by patch across the map, and
   the newest frame is carried forward along that motion in ten-minute steps.
   Showers keep their size and strength; a storm that grows or dies out does
   not show, which is why nothing past an hour is drawn this way.

   Next twelve hours — Open-Meteo's ECMWF IFS (9 km, a value every hour for
   the first 90 hours), asked for at a grid of points across the map and
   blended between them. One request carries every point. Each point is
   counted as a call against Open-Meteo's free limit (600 a minute, 10,000
   a day per network address), so the grid is kept small and each area is
   kept for a while before it is asked for again.

   Both are drawn on one colour scale, by mm an hour, with the same bands
   as the rest of the app (American Meteorological Society): light to
   2.5 mm, moderate 2.6 to 7.6 mm, heavy above that, and a top band from
   20 mm an hour, MetMalaysia's own threshold for a thunderstorm warning. */

/* ---- colours ---- */

/* [mm an hour, r, g, b, alpha], the colour at that rate; between two stops
   the colour is blended on a log scale of the rate. Under 0.1 mm (a model's
   own resolution) nothing is drawn, and drizzle stays faint. */
var FC_STOPS = [
  [0.1, 110, 170, 255, 40],
  [0.5, 70, 140, 255, 135],
  [2.5, 70, 95, 255, 185],
  [4.5, 140, 80, 245, 200],
  [7.6, 200, 70, 225, 210],
  [12, 255, 200, 0, 220],
  [20, 255, 236, 110, 230],
  [50, 255, 255, 255, 240]
];
var FC_MIN_MM = 0.1;
/* the legend: where each band starts, in mm an hour */
var FC_BANDS = [['light', 0.5], ['moderate', 2.6], ['heavy', 7.7], ['extreme', 20]];

/* [r, g, b, a] for a rate, or null for no rain */
function fcColor(mm){
  if(typeof mm !== 'number' || !(mm >= FC_MIN_MM)) return null;
  var s = FC_STOPS;
  if(mm >= s[s.length - 1][0]){ var e = s[s.length - 1]; return [e[1], e[2], e[3], e[4]]; }
  for(var i = 1; i < s.length; i++){
    if(mm <= s[i][0]){
      var a = s[i - 1], b = s[i];
      var f = (Math.log(mm) - Math.log(a[0])) / (Math.log(b[0]) - Math.log(a[0]));
      return [0, 1, 2, 3].map(function(k){ return Math.round(a[k + 1] + (b[k + 1] - a[k + 1]) * f); });
    }
  }
  return null;
}

/* where a rate sits along the legend bar, 0–1 (log scale, 0.1 to 50 mm) */
function fcLegendPos(mm){
  var lo = Math.log(FC_MIN_MM), hi = Math.log(FC_STOPS[FC_STOPS.length - 1][0]);
  return Math.max(0, Math.min(1, (Math.log(mm) - lo) / (hi - lo)));
}
/* CSS gradient for the legend bar, from the same stops */
function fcLegendGradient(){
  return 'linear-gradient(90deg,' + FC_STOPS.map(function(s){
    return 'rgba(' + s[1] + ',' + s[2] + ',' + s[3] + ',' + Math.max(0.55, s[4] / 255).toFixed(2) + ') '
      + Math.round(fcLegendPos(s[0]) * 100) + '%';
  }).join(',') + ')';
}

/* Rate for each radar band (1 + index into OVL_RAIN, as radarFrameMaps
   gives them): the middle of the band on a log scale. The palest band, left
   out of the radar image, starts at 0.05 mm. */
function fcRadarBandMm(rain){
  var out = [0];
  for(var i = 0; i < rain.length; i++){
    var lo = i ? rain[i - 1][3] : 0.05, hi = rain[i][3];
    out.push(Math.sqrt(lo * hi));
  }
  return out;
}

/* RGBA image of a radar band map on the forecast colour scale */
function fcBandRgba(map, bandMm){
  var lut = [];
  for(var v = 0; v < bandMm.length; v++) lut.push(v ? fcColor(bandMm[v]) : null);
  var px = new Uint8ClampedArray(map.length * 4);
  for(var i = 0; i < map.length; i++){
    var c = lut[map[i]];
    if(!c) continue;
    var j = i * 4;
    px[j] = c[0]; px[j + 1] = c[1]; px[j + 2] = c[2]; px[j + 3] = c[3];
  }
  return px;
}

/* ---- next hour: radar moved forward ---- */

var FC_STEP_MIN = 10;          // radar frames are ten minutes apart
var FC_HALF = 2;               // motion is measured on a half-size image
var FC_BLOCK = 30;             // one motion vector per 30 half-pixels (~130 km)
var FC_WIN_X = 24, FC_WIN_Y = 22;   // each matched over about ±115 km × ±95 km
var FC_MAX_KMH = 110;          // faster than this is not rain moving
var FC_MIN_RAIN = 25;          // half-pixels of rain a patch needs to be measured
var FC_MIN_SCORE = 0.25;       // share of its rain that must line up

/* rain / no rain on a half-size image (a half-pixel has rain if any of its
   four pixels does) */
function fcHalfMask(map, W, H){
  var w = Math.floor(W / FC_HALF), h = Math.floor(H / FC_HALF), out = new Uint8Array(w * h);
  for(var y = 0; y < h; y++){
    var r0 = y * FC_HALF * W, r1 = r0 + W;
    for(var x = 0; x < w; x++){
      var x0 = x * FC_HALF;
      if(map[r0 + x0] || map[r0 + x0 + 1] || map[r1 + x0] || map[r1 + x0 + 1]) out[y * w + x] = 1;
    }
  }
  return {w:w, h:h, m:out};
}
/* the same mask halved again, for a quick first search */
function fcShrink(M){
  var w = Math.floor(M.w / 2), h = Math.floor(M.h / 2), out = new Uint8Array(w * h);
  for(var y = 0; y < h; y++) for(var x = 0; x < w; x++){
    var i = 2 * y * M.w + 2 * x;
    if(M.m[i] || M.m[i + 1] || M.m[i + M.w] || M.m[i + M.w + 1]) out[y * w + x] = 1;
  }
  return {w:w, h:h, m:out};
}

/* The shift (half-pixels) that best lines up the older mask's rain in a
   window with the newer one's, or null when there is too little rain to
   tell. Ties go to the smaller shift: clutter that does not move must not
   invent speed. */
function fcBlockShift(a, b, w, h, cx, cy, maxShift, opt){
  opt = opt || {};
  var wx = opt.winX || FC_WIN_X, wy = opt.winY || FC_WIN_Y, minRain = opt.minRain || FC_MIN_RAIN;
  var ox = opt.x || 0, oy = opt.y || 0, r = opt.r === undefined ? maxShift : opt.r;
  var reach = Math.max(Math.abs(ox), Math.abs(oy)) + r;
  var x0 = Math.max(reach, cx - wx), x1 = Math.min(w - reach - 1, cx + wx);
  var y0 = Math.max(reach, cy - wy), y1 = Math.min(h - reach - 1, cy + wy);
  if(x1 <= x0 || y1 <= y0) return null;
  var rain = 0;
  for(var y = y0; y <= y1; y++) for(var x = x0; x <= x1; x++) if(a[y * w + x]) rain++;
  if(rain < minRain) return null;
  var best = -Infinity, bx = 0, by = 0;
  for(var dy = oy - r; dy <= oy + r; dy++){
    for(var dx = ox - r; dx <= ox + r; dx++){
      /* rain that lines up counts for, rain on one side only against: a
         window edge cutting through a shower otherwise lets a shorter
         shift score just as well */
      var s = 0;
      for(var yy = y0; yy <= y1; yy++){
        var ra = yy * w, rb = (yy + dy) * w + dx;
        for(var xx = x0; xx <= x1; xx++){
          var pa = a[ra + xx], pb = b[rb + xx];
          if(pa && pb) s += 2; else if(pa || pb) s--;
        }
      }
      if(s > best || (s === best && dx * dx + dy * dy < bx * bx + by * by)){ best = s; bx = dx; by = dy; }
    }
  }
  if(best / (2 * rain) < FC_MIN_SCORE) return null;
  return {dx:bx, dy:by};
}

/* How the rain is moving across the radar image: a coarse grid of vectors,
   in full pixels a minute (u east, v south). `older` and `newer` are band
   maps `gapMin` minutes apart; `kmPerPx` = [east, north] km a full pixel.
   Patches with too little rain take the motion of the measured ones near
   them (weighted by distance), then the grid is smoothed so neighbouring
   showers do not tear apart. With nothing measurable anywhere, all zero:
   the rain is held where it is. */
function fcMotionField(older, newer, W, H, gapMin, kmPerPx){
  var A = fcHalfMask(older, W, H), B = fcHalfMask(newer, W, H);
  var w = A.w, h = A.h;
  var kmHalfX = kmPerPx[0] * FC_HALF, kmHalfY = kmPerPx[1] * FC_HALF;
  var reach = FC_MAX_KMH * gapMin / 60;
  var maxShift = Math.max(1, Math.min(12, Math.ceil(reach / Math.min(kmHalfX, kmHalfY))));
  var A2 = fcShrink(A), B2 = fcShrink(B), maxShift2 = Math.max(1, Math.ceil(maxShift / 2));
  var nx = Math.max(1, Math.ceil(w / FC_BLOCK)), ny = Math.max(1, Math.ceil(h / FC_BLOCK));
  var u = new Float32Array(nx * ny), v = new Float32Array(nx * ny), ok = new Uint8Array(nx * ny), any = false;
  for(var j = 0; j < ny; j++){
    for(var i = 0; i < nx; i++){
      var cx = Math.min(w - 1, Math.round((i + 0.5) * FC_BLOCK)), cy = Math.min(h - 1, Math.round((j + 0.5) * FC_BLOCK));
      /* a rough search on the quarter-size image, then the best shift
         there refined by a half-pixel either way: the whole search at half
         size took a phone the better part of a second */
      var c = fcBlockShift(A2.m, B2.m, A2.w, A2.h, cx >> 1, cy >> 1, maxShift2,
        {winX:FC_WIN_X >> 1, winY:FC_WIN_Y >> 1, minRain:FC_MIN_RAIN >> 2});
      if(!c) continue;
      var s = fcBlockShift(A.m, B.m, w, h, cx, cy, maxShift, {x:c.dx * 2, y:c.dy * 2, r:1});
      if(!s) continue;
      /* no faster than the limit, whatever the match said */
      var km = Math.hypot(s.dx * kmHalfX, s.dy * kmHalfY);
      if(km > reach + Math.max(kmHalfX, kmHalfY)) continue;
      u[j * nx + i] = s.dx * FC_HALF / gapMin; v[j * nx + i] = s.dy * FC_HALF / gapMin;
      ok[j * nx + i] = 1; any = true;
    }
  }
  if(any){
    for(var k = 0; k < nx * ny; k++){
      if(ok[k]) continue;
      var ki = k % nx, kj = Math.floor(k / nx), su = 0, sv = 0, sw = 0;
      for(var q = 0; q < nx * ny; q++){
        if(!ok[q]) continue;
        var d2 = Math.pow(q % nx - ki, 2) + Math.pow(Math.floor(q / nx) - kj, 2), wt = 1 / d2;
        su += u[q] * wt; sv += v[q] * wt; sw += wt;
      }
      u[k] = su / sw; v[k] = sv / sw;
    }
    u = fcSmooth(u, nx, ny); v = fcSmooth(v, nx, ny);
  }
  return {nx:nx, ny:ny, cell:FC_BLOCK * FC_HALF, u:u, v:v, measured:ok.reduce(function(a, b){ return a + b; }, 0)};
}

/* 3×3 average, edges using what is there */
function fcSmooth(g, nx, ny){
  var out = new Float32Array(g.length);
  for(var j = 0; j < ny; j++) for(var i = 0; i < nx; i++){
    var s = 0, n = 0;
    for(var dj = -1; dj <= 1; dj++) for(var di = -1; di <= 1; di++){
      var ii = i + di, jj = j + dj;
      if(ii < 0 || jj < 0 || ii >= nx || jj >= ny) continue;
      s += g[jj * nx + ii]; n++;
    }
    out[j * nx + i] = s / n;
  }
  return out;
}

/* the field's vector at a full pixel, blended between grid centres */
function fcFieldAt(f, x, y){
  var gx = Math.max(0, Math.min(f.nx - 1, x / f.cell - 0.5)), gy = Math.max(0, Math.min(f.ny - 1, y / f.cell - 0.5));
  var i0 = Math.floor(gx), j0 = Math.floor(gy), i1 = Math.min(f.nx - 1, i0 + 1), j1 = Math.min(f.ny - 1, j0 + 1);
  var fx = gx - i0, fy = gy - j0;
  var at = function(g){
    return (g[j0 * f.nx + i0] * (1 - fx) + g[j0 * f.nx + i1] * fx) * (1 - fy)
         + (g[j1 * f.nx + i0] * (1 - fx) + g[j1 * f.nx + i1] * fx) * fy;
  };
  return [at(f.u), at(f.v)];
}

/* The newest band map carried `minutes` forward along the field: each pixel
   takes the value from where its rain is coming from. Rain that would come
   from beyond the radar's edge is unknown, and left empty. */
function fcAdvect(map, W, H, field, minutes){
  var out = new Uint8Array(W * H);
  /* the field changes slowly: one vector per 8×8 tile is plenty */
  var T = 8;
  for(var ty = 0; ty < H; ty += T){
    for(var tx = 0; tx < W; tx += T){
      var vec = fcFieldAt(field, tx + T / 2, ty + T / 2);
      var sx = Math.round(vec[0] * minutes), sy = Math.round(vec[1] * minutes);
      for(var y = ty; y < Math.min(H, ty + T); y++){
        var yy = y - sy;
        if(yy < 0 || yy >= H) continue;
        for(var x = tx; x < Math.min(W, tx + T); x++){
          var xx = x - sx;
          if(xx >= 0 && xx < W) out[y * W + x] = map[yy * W + xx];
        }
      }
    }
  }
  return out;
}

/* The times shown in the next-hour view: the newest radar frame, then a
   step every ten minutes until an hour past now. The radar is published
   about eleven minutes late, so the first steps are still catching up to
   the present. */
function fcNowcastTimes(newestMs, nowMs){
  if(!isFinite(newestMs) || !isFinite(nowMs)) return [];
  var out = [{ms:newestMs, k:0}];
  for(var k = 1; k <= 12; k++){
    var t = newestMs + k * FC_STEP_MIN * 60000;
    if(t > nowMs + 60 * 60000 + 60000) break;
    out.push({ms:t, k:k});
  }
  return out;
}

/* ---- next twelve hours: a model on a grid ---- */

var FC_GRID_N = 9;             // 9 × 9 points: 81 calls against the free limit
var FC_SPACING_MIN = 0.15;     // degrees; ECMWF IFS is ~0.08°
var FC_SPACING_MAX = 1.5;
var FC_HOURS = 12;

/* The grid for a map view: n × n points centred on the view, covering a
   little more than it. The spacing is rounded to a few steps and the centre
   snapped to it, so small pans ask for the same points again and can be
   answered from what was already fetched. Row 0 is the north edge. */
function fcGridFor(centerLat, centerLon, spanLat, spanLon, n){
  n = n || FC_GRID_N;
  var want = Math.max(spanLat, spanLon) * 1.25 / (n - 1);
  var steps = [0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.75, 1, 1.5];
  var d = steps[steps.length - 1];
  for(var i = 0; i < steps.length; i++) if(steps[i] >= want){ d = steps[i]; break; }
  d = Math.max(FC_SPACING_MIN, Math.min(FC_SPACING_MAX, d));
  var half = (n - 1) / 2;
  var snap = function(x){ return Math.round(x / d) * d; };
  var lat0 = Math.max(-85 + half * d, Math.min(85 - half * d, snap(centerLat)));
  var lon0 = snap(centerLon);
  var lats = [], lons = [];
  for(var r = 0; r < n; r++) for(var c = 0; c < n; c++){
    lats.push(+(lat0 + (half - r) * d).toFixed(4));
    lons.push(+(((lon0 + (c - half) * d + 540) % 360) - 180).toFixed(4));
  }
  return {n:n, d:d, lat0:lat0, lon0:lon0, lats:lats, lons:lons,
    key:n + ':' + d + ':' + lat0.toFixed(3) + ':' + lon0.toFixed(3),
    /* [[south, west], [north, east]], half a step past the outer points */
    bounds:[[lat0 - (half + 0.5) * d, lon0 - (half + 0.5) * d], [lat0 + (half + 0.5) * d, lon0 + (half + 0.5) * d]]};
}

/* whether the view still sits well inside a grid (no need to fetch again) */
function fcGridCovers(grid, centerLat, centerLon, spanLat, spanLon){
  if(!grid) return false;
  var reach = (grid.n - 1) / 2 * grid.d;
  if(Math.max(spanLat, spanLon) * 1.25 / (grid.n - 1) > grid.d * 2) return false;   // zoomed far out
  if(Math.max(spanLat, spanLon) * 4 < reach) return false;                        // zoomed far in
  return Math.abs(centerLat - grid.lat0) <= reach * 0.45 && Math.abs(centerLon - grid.lon0) <= reach * 0.45;
}

/* Open-Meteo request for the grid: one hourly variable, rain in mm, times
   in seconds since 1970 (so no time zone can shift them) */
function fcGridUrl(api, grid, model){
  return api + '?latitude=' + grid.lats.join(',') + '&longitude=' + grid.lons.join(',')
    + '&hourly=precipitation&models=' + encodeURIComponent(model || 'ecmwf_ifs')
    + '&forecast_hours=' + (FC_HOURS + 2) + '&timeformat=unixtime&timezone=GMT';
}

/* Open-Meteo's hourly precipitation at a time is the rain of the hour that
   ends then. The hours shown are the one under way now and the twelve after
   it, each as {start ms, end ms, mm per point}. Points with no value count
   as no rain. Returns [] when the answer does not match the grid. */
function fcGridFrames(json, grid, nowMs){
  var list = Array.isArray(json) ? json : [json];
  if(!grid || list.length !== grid.lats.length) return [];
  var h0 = list[0] && list[0].hourly;
  if(!h0 || !Array.isArray(h0.time)) return [];
  var frames = [];
  for(var t = 0; t < h0.time.length && frames.length <= FC_HOURS; t++){
    var end = h0.time[t] * 1000;
    if(!(end > nowMs)) continue;
    var mm = new Float32Array(list.length);
    for(var p = 0; p < list.length; p++){
      var h = list[p] && list[p].hourly, x = h && Array.isArray(h.precipitation) ? h.precipitation[t] : null;
      mm[p] = typeof x === 'number' && isFinite(x) && x > 0 ? x : 0;
    }
    frames.push({start:end - 3600000, end:end, mm:mm});
  }
  return frames;
}

/* RGBA image of one grid hour, `scale` pixels per grid step, the rate
   blended between points and faded out over the outer half step so the
   area ends softly rather than in a hard square */
function fcGridRgba(mm, n, scale){
  var S = n * scale, px = new Uint8ClampedArray(S * S * 4);
  var lut = [];
  for(var q = 0; q <= 400; q++) lut.push(fcColor(Math.pow(10, q / 100 - 1.5)));   // 0.03 to 3000 mm
  for(var y = 0; y < S; y++){
    var gy = Math.max(0, Math.min(n - 1, (y + 0.5) / scale - 0.5));
    var r0 = Math.floor(gy), r1 = Math.min(n - 1, r0 + 1), fy = gy - r0;
    var ey = Math.min(y + 0.5, S - y - 0.5) / scale;
    for(var x = 0; x < S; x++){
      var gx = Math.max(0, Math.min(n - 1, (x + 0.5) / scale - 0.5));
      var c0 = Math.floor(gx), c1 = Math.min(n - 1, c0 + 1), fx = gx - c0;
      var v = (mm[r0 * n + c0] * (1 - fx) + mm[r0 * n + c1] * fx) * (1 - fy)
            + (mm[r1 * n + c0] * (1 - fx) + mm[r1 * n + c1] * fx) * fy;
      if(!(v >= FC_MIN_MM)) continue;
      var col = lut[Math.max(0, Math.min(400, Math.round((Math.log(v) / Math.LN10 + 1.5) * 100)))];
      if(!col) continue;
      var edge = Math.min(1, Math.min(ey, Math.min(x + 0.5, S - x - 0.5) / scale) / 0.5);
      var j = (y * S + x) * 4;
      px[j] = col[0]; px[j + 1] = col[1]; px[j + 2] = col[2]; px[j + 3] = Math.round(col[3] * edge);
    }
  }
  return {size:S, px:px};
}

/* Which frames get a label under the slider: the first, then evenly spaced,
   about `want` in all */
function fcTicks(count, want){
  if(!(count > 0)) return [];
  if(count === 1) return [0];
  var step = Math.max(1, Math.round((count - 1) / Math.max(1, want - 1))), out = [];
  for(var i = 0; i < count; i += step) out.push(i);
  return out;
}

/* ---- next hour at one place, for the detail page ---- */

/* the radar image pixel of a place, or null outside the image. The image is
   a plain lat/lon grid (overlaylogic.js) */
function fcLatLonPx(lat, lon, lat0, lon0, pxLat, pxLon, W, H){
  if(!isFinite(lat) || !isFinite(lon)) return null;
  var x = (lon - lon0) * pxLon, y = (lat0 - lat) * pxLat;
  if(x < 0 || y < 0 || x >= W || y >= H) return null;
  return {x:Math.floor(x), y:Math.floor(y)};
}
/* The rain band at (x, y) `minutes` ahead: the newest map read where that
   rain is coming from along the motion field, taking the heaviest band
   within `r` pixels (2 px is about 3 km), so a shower passing just beside
   the place still counts. null when that point is off the radar. */
function fcPointRain(map, W, H, field, x, y, minutes, r){
  var vec = minutes ? fcFieldAt(field, x, y) : [0, 0];
  var cx = Math.round(x - vec[0] * minutes), cy = Math.round(y - vec[1] * minutes);
  if(cx < 0 || cy < 0 || cx >= W || cy >= H) return null;
  var best = 0;
  for(var yy = Math.max(0, cy - r); yy <= Math.min(H - 1, cy + r); yy++)
    for(var xx = Math.max(0, cx - r); xx <= Math.min(W - 1, cx + r); xx++){
      var dx = xx - cx, dy = yy - cy;
      if(dx * dx + dy * dy > r * r) continue;
      var v = map[yy * W + xx];
      if(v > best) best = v;
    }
  return best;
}
/* As fcPointRain, but the range is a distance on the ground: the heaviest
   band in any radar pixel that comes within `km` of the place. (fx, fy) is
   the place's exact position in pixels (not rounded), and kmX, kmY how many
   km one pixel is across and down. km 0 reads the place's own pixel only;
   a pixel is about 2 km, so 1 km reaches a neighbour only when the place is
   near the edge of its pixel. null when that point is off the radar. */
function fcPointRainKm(map, W, H, field, fx, fy, minutes, km, kmX, kmY){
  var vec = minutes ? fcFieldAt(field, Math.floor(fx), Math.floor(fy)) : [0, 0];
  var ax = fx - vec[0] * minutes, ay = fy - vec[1] * minutes;
  var cx = Math.floor(ax), cy = Math.floor(ay);
  if(cx < 0 || cy < 0 || cx >= W || cy >= H) return null;
  var rx = Math.ceil(km / kmX) + 1, ry = Math.ceil(km / kmY) + 1, best = 0;
  for(var yy = Math.max(0, cy - ry); yy <= Math.min(H - 1, cy + ry); yy++)
    for(var xx = Math.max(0, cx - rx); xx <= Math.min(W - 1, cx + rx); xx++){
      var dx = Math.max(xx - ax, 0, ax - (xx + 1)) * kmX;
      var dy = Math.max(yy - ay, 0, ay - (yy + 1)) * kmY;
      if(dx * dx + dy * dy > km * km) continue;
      var v = map[yy * W + xx];
      if(v > best) best = v;
    }
  return best;
}
/* What the next hour comes to, like Apple's next-hour line: `steps` are
   {ms, mm} ten minutes apart (mm null where unknown). Only steps from ten
   minutes ago on count. Returns {state, ms}: 'dry' (no rain all hour),
   'starts' (dry now, rain from ms), 'stops' (raining now, stops at ms) or
   'rain' (raining all hour). */
function fcNextHourSummary(steps, nowMs){
  var list = (Array.isArray(steps) ? steps : []).filter(function(s){
    return s && isFinite(s.ms) && s.ms >= nowMs - 10 * 60000 && typeof s.mm === 'number';
  });
  if(!list.length) return null;
  var wet = function(s){ return s.mm >= FC_MIN_MM; };
  var i;
  if(wet(list[0])){
    for(i = 1; i < list.length; i++) if(!wet(list[i])) return {state:'stops', ms:list[i].ms};
    return {state:'rain', ms:null};
  }
  for(i = 1; i < list.length; i++) if(wet(list[i])) return {state:'starts', ms:list[i].ms};
  return {state:'dry', ms:null};
}

/* Rain level for a rate: 0 dry, 1 light (drizzle counted in), 2 moderate,
   3 heavy, 4 extreme, on the same bands as the map legend. */
function fcRainLevel(mm){
  if(typeof mm !== 'number' || !(mm >= FC_MIN_MM)) return 0;
  for(var i = FC_BANDS.length - 1; i >= 1; i--) if(mm >= FC_BANDS[i][1]) return i + 1;
  return 1;
}
/* What the next hour does, for its title: the level now, and up to three
   changes after it ({ms, level}, level 0 being the rain stopping). Steps
   more than ten minutes old are not looked at. */
function fcNextHourEvents(steps, nowMs){
  var list = (Array.isArray(steps) ? steps : []).filter(function(s){
    return s && isFinite(s.ms) && s.ms >= nowMs - 10 * 60000 && typeof s.mm === 'number';
  });
  if(!list.length) return null;
  var cur = fcRainLevel(list[0].mm), now = cur, events = [];
  for(var i = 1; i < list.length && events.length < 3; i++){
    var lv = fcRainLevel(list[i].mm);
    if(lv !== cur){ events.push({ms:list[i].ms, level:lv}); cur = lv; }
  }
  return {now:now, events:events};
}
/* The next hour seen from now: radar steps start at the newest radar image,
   up to twenty minutes in the past, so the card used to begin before now
   and could not say which hour it meant. This keeps the steps from now to
   now + minutes, with a point at each end read between its neighbours. */
function fcWindowSteps(steps, nowMs, minutes){
  var end = nowMs + (minutes || 60) * 60000;
  var list = (Array.isArray(steps) ? steps : []).filter(function(s){ return s && isFinite(s.ms); })
    .slice().sort(function(a, b){ return a.ms - b.ms; });
  if(!list.length || !isFinite(nowMs)) return [];
  var num = function(v){ return typeof v === 'number' && isFinite(v); };
  var at = function(ms){
    for(var i = 0; i < list.length; i++){
      if(list[i].ms === ms) return list[i].mm;
      if(list[i].ms > ms){
        if(i === 0) return list[0].mm;
        var a = list[i - 1], b = list[i];
        if(!num(a.mm) && !num(b.mm)) return null;
        var va = num(a.mm) ? a.mm : 0, vb = num(b.mm) ? b.mm : 0;
        return va + (vb - va) * (ms - a.ms) / (b.ms - a.ms);
      }
    }
    return list[list.length - 1].mm;
  };
  var out = [{ms:nowMs, mm:at(nowMs)}];
  list.forEach(function(s){ if(s.ms > nowMs && s.ms < end) out.push({ms:s.ms, mm:s.mm}); });
  out.push({ms:end, mm:at(end)});
  return out;
}
/* Height in the next-hour chart, 0 to 1, on a log scale from the wet
   threshold to 30 mm an hour, so the light, moderate and heavy lines sit
   well apart */
function fcChartPos(mm){
  if(typeof mm !== 'number' || !(mm >= FC_MIN_MM)) return 0;
  return Math.max(0.04, Math.min(1, Math.log(mm / FC_MIN_MM) / Math.log(30 / FC_MIN_MM)));
}
/* A smooth path through points [[x, y]…] (Catmull-Rom as cubic Béziers),
   with y kept inside [yMin, yMax] so the curve never dips below the base */
function fcSmoothPath(pts, yMin, yMax){
  if(!Array.isArray(pts) || !pts.length) return '';
  var f = function(v){ return Math.round(v * 10) / 10; };
  var cl = function(v){ return Math.max(yMin, Math.min(yMax, v)); };
  var d = 'M' + f(pts[0][0]) + ' ' + f(pts[0][1]);
  for(var i = 0; i < pts.length - 1; i++){
    var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = cl(p1[1] + (p2[1] - p0[1]) / 6);
    var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = cl(p2[1] - (p3[1] - p1[1]) / 6);
    d += ' C' + f(c1x) + ' ' + f(c1y) + ' ' + f(c2x) + ' ' + f(c2y) + ' ' + f(p2[0]) + ' ' + f(p2[1]);
  }
  return d;
}

/* ---- air quality ---- */
/* US AQI level, 0 good … 5 hazardous (EPA breakpoints) */
function aqiLevel(v){
  if(typeof v !== 'number' || !isFinite(v)) return null;
  if(v <= 50) return 0;
  if(v <= 100) return 1;
  if(v <= 150) return 2;
  if(v <= 200) return 3;
  if(v <= 300) return 4;
  return 5;
}
var AQI_COLORS = ['#3ecf6e', '#f2d33c', '#f59a3a', '#ef4d4d', '#a15ad8', '#8b2a3e'];

if(typeof module !== 'undefined') module.exports = {FC_STOPS, FC_BANDS, FC_MIN_MM, FC_GRID_N, FC_HOURS, fcColor, fcLegendPos,
  fcLegendGradient, fcRadarBandMm, fcBandRgba, fcHalfMask, fcShrink, fcBlockShift, fcMotionField, fcSmooth, fcFieldAt, fcAdvect,
  fcNowcastTimes, fcGridFor, fcGridCovers, fcGridUrl, fcGridFrames, fcGridRgba, fcTicks,
  fcLatLonPx, fcPointRain, fcPointRainKm, fcNextHourSummary, fcRainLevel, fcNextHourEvents, fcWindowSteps, fcChartPos, fcSmoothPath, aqiLevel, AQI_COLORS};
