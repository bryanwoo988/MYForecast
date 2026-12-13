const {test} = require('node:test');
const assert = require('node:assert');
const F = require('../forecastlogic.js');
const O = require('../overlaylogic.js');

/* The rain forecast layer: colours by rate, the radar moved forward for the
   next hour, and the model grid for the next twelve. */

test('颜色：不到 0.1 mm 不画，毛毛雨很淡，越大越亮', () => {
  assert.strictEqual(F.fcColor(0), null);
  assert.strictEqual(F.fcColor(0.05), null);
  assert.strictEqual(F.fcColor(null), null);
  const drizzle = F.fcColor(0.2), light = F.fcColor(1), moderate = F.fcColor(5), heavy = F.fcColor(12), extreme = F.fcColor(60);
  assert.ok(drizzle[3] < light[3], '毛毛雨比小雨淡');
  assert.ok(light[2] > light[0], '小雨是蓝色');
  assert.ok(moderate[0] > light[0] && moderate[2] > 150, '中雨偏紫');
  assert.ok(heavy[0] > 200 && heavy[1] > 150 && heavy[2] < 80, '大雨是黄色');
  assert.deepStrictEqual(extreme.slice(0, 3), [255, 255, 255], '极端是白色');
  /* the bands line up with the app's AMS scale */
  assert.deepStrictEqual(F.FC_BANDS.map(b => b[1]), [0.5, 2.6, 7.7, 20]);
});

test('雷达每一档换成每小时 mm，再用同一套颜色', () => {
  const mm = F.fcRadarBandMm(O.OVL_RAIN);
  assert.strictEqual(mm.length, O.OVL_RAIN.length + 1);
  assert.strictEqual(mm[0], 0);
  for(let i = 2; i < mm.length; i++) assert.ok(mm[i] > mm[i - 1], '越往后越大');
  const px = F.fcBandRgba(Uint8Array.from([0, 1, 12]), mm);
  assert.strictEqual(px[3], 0, '没雨透明');
  assert.ok(px[11] > 0, '有雨有颜色');
});

/* a square of rain at (x, y) on a W×H band map */
const W = 400, H = 240;
function blob(x, y, size, band){
  const m = new Uint8Array(W * H);
  for(let j = y; j < y + size; j++) for(let i = x; i < x + size; i++) m[j * W + i] = band || 8;
  return m;
}
const KM = [2.45, 2.07];

test('雨往东移：量到的方向和速度对，往前推一小时位置也对', () => {
  /* 8 px east in 20 minutes = 0.4 px a minute */
  const older = blob(100, 100, 40), newer = blob(108, 100, 40);
  const f = F.fcMotionField(older, newer, W, H, 20, KM);
  assert.ok(f.measured >= 1);
  const [u, v] = F.fcFieldAt(f, 128, 120);
  assert.ok(Math.abs(u - 0.4) < 0.11, `u=${u}`);
  assert.ok(Math.abs(v) < 0.11, `v=${v}`);
  const ahead = F.fcAdvect(newer, W, H, f, 30);
  /* 30 minutes on: about 12 px further east */
  assert.strictEqual(ahead[120 * W + 108 + 40 + 10], 8, '雨到了东边');
  assert.strictEqual(ahead[120 * W + 110], 0, '原来西边的位置空了');
});

test('没有雨可量时不乱动：雨留在原地', () => {
  const dots = new Uint8Array(W * H); dots[50 * W + 50] = 3;
  const f = F.fcMotionField(dots, dots, W, H, 20, KM);
  assert.strictEqual(f.measured, 0);
  const [u, v] = F.fcFieldAt(f, 50, 50);
  assert.strictEqual(u, 0); assert.strictEqual(v, 0);
  const same = F.fcAdvect(dots, W, H, f, 60);
  assert.strictEqual(same[50 * W + 50], 3);
});

test('不动的雨（地物杂波）算出来不动', () => {
  const m = blob(150, 60, 30);
  const f = F.fcMotionField(m, m, W, H, 20, KM);
  const [u, v] = F.fcFieldAt(f, 165, 75);
  assert.ok(Math.abs(u) < 1e-6 && Math.abs(v) < 1e-6);
});

test('一小时：从最新雷达帧开始，每 10 分钟一帧，到现在之后一小时', () => {
  const newest = Date.UTC(2026, 11, 12, 4, 0), now = newest + 14 * 60000;
  const t = F.fcNowcastTimes(newest, now);
  assert.strictEqual(t[0].ms, newest);
  assert.strictEqual(t[0].k, 0);
  assert.ok(t.every((x, i) => !i || x.ms - t[i - 1].ms === 600000));
  assert.ok(t[t.length - 1].ms >= now + 50 * 60000 && t[t.length - 1].ms <= now + 61 * 60000);
  assert.deepStrictEqual(F.fcNowcastTimes(NaN, now), []);
});

test('网格：9×9 点围着地图中心，北边是第一行，小小移动问同一批点', () => {
  const g = F.fcGridFor(3.07, 101.49, 2.2, 1.1);
  assert.strictEqual(g.lats.length, 81);
  assert.strictEqual(g.d, 0.4);
  assert.ok(g.lats[0] > g.lats[80], '第一行在北边');
  assert.ok(g.lons[0] < g.lons[8], '每行由西到东');
  assert.ok(Math.abs(g.lat0 - 3.07) <= g.d / 2 && Math.abs(g.lon0 - 101.49) <= g.d / 2);
  const g2 = F.fcGridFor(3.1, 101.5, 2.2, 1.1);
  assert.strictEqual(g2.key, g.key, '移一点点：同一批点');
  assert.ok(F.fcGridCovers(g, 3.2, 101.6, 2.2, 1.1));
  assert.ok(!F.fcGridCovers(g, 5.5, 101.6, 2.2, 1.1), '移太远要重新问');
  assert.ok(!F.fcGridCovers(g, 3.1, 101.5, 12, 8), '拉远很多要重新问');
  const zoomedIn = F.fcGridFor(3.07, 101.49, 0.1, 0.1);
  assert.strictEqual(zoomedIn.d, 0.15, '最密 0.15°');
  const url = F.fcGridUrl('https://api.open-meteo.com/v1/forecast', g, 'ecmwf_ifs');
  assert.ok(/hourly=precipitation&models=ecmwf_ifs&forecast_hours=14&timeformat=unixtime/.test(url));
  assert.strictEqual(url.split('latitude=')[1].split('&')[0].split(',').length, 81);
});

test('十二小时：从正在进行的这一小时开始，共 13 个小时，每个点的雨量', () => {
  const g = F.fcGridFor(3, 101.5, 1, 1, 3);
  const base = Date.UTC(2026, 11, 12, 4) / 1000;   // 12:00 MYT
  const time = Array.from({length:15}, (_, i) => base + i * 3600);
  const json = g.lats.map((_, p) => ({hourly:{time, precipitation:time.map((x, i) => (p === 4 ? i * 0.5 : (i === 2 ? null : 0)))}}));
  const now = base * 1000 + 10 * 60000;   // 12:10
  const fr = F.fcGridFrames(json, g, now);
  assert.strictEqual(fr.length, 13);
  assert.strictEqual(fr[0].start, base * 1000, '12:00–13:00 这一小时');
  assert.strictEqual(fr[0].end, base * 1000 + 3600000);
  assert.strictEqual(fr[0].mm[4], 0.5);
  assert.strictEqual(fr[1].mm[0], 0, '没有值当作没雨');
  assert.deepStrictEqual(F.fcGridFrames(json.slice(1), g, now), [], '点数不对就不用');
});

test('网格画成图：中间下雨有颜色，四周淡出', () => {
  const mm = new Float32Array(9); mm[4] = 10;
  const img = F.fcGridRgba(mm, 3, 10);
  assert.strictEqual(img.size, 30);
  const a = (x, y) => img.px[(y * 30 + x) * 4 + 3];
  assert.ok(a(15, 15) > 150, '中间有雨');
  assert.strictEqual(a(0, 0), 0, '角落没雨');
  assert.ok(a(15, 0) < a(15, 15), '边上淡出');
});

test('时间轴标签：第一个加平均分开的几个', () => {
  assert.deepStrictEqual(F.fcTicks(13, 5), [0, 3, 6, 9, 12]);
  assert.deepStrictEqual(F.fcTicks(7, 4), [0, 2, 4, 6]);
  assert.deepStrictEqual(F.fcTicks(0, 4), []);
});

test('图例的颜色带跟颜色表一致', () => {
  const g = F.fcLegendGradient();
  assert.ok(g.startsWith('linear-gradient(90deg,'));
  assert.strictEqual((g.match(/rgba\(/g) || []).length, F.FC_STOPS.length);
  assert.strictEqual(F.fcLegendPos(0.1), 0);
  assert.strictEqual(F.fcLegendPos(50), 1);
});

test('next hour at one place: pixel, rain carried forward, summary', () => {
  const F = require('../forecastlogic.js');
  // radar pixel of a place
  assert.deepStrictEqual(F.fcLatLonPx(9, 97, 9.178, 96.925, 53.471, 45.323, 1100, 570), {x:3, y:9});
  assert.strictEqual(F.fcLatLonPx(20, 97, 9.178, 96.925, 53.471, 45.323, 1100, 570), null);
  // a shower 10 px west, moving east 0.5 px a minute, reaches x=20 in 20 minutes
  const W = 40, H = 20, map = new Uint8Array(W * H);
  map[10 * W + 10] = 7;
  const field = {nx:1, ny:1, cell:64, u:[0.5], v:[0], measured:[true]};
  assert.strictEqual(F.fcPointRain(map, W, H, field, 20, 10, 0, 1), 0);
  assert.strictEqual(F.fcPointRain(map, W, H, field, 20, 10, 20, 1), 7);
  assert.strictEqual(F.fcPointRain(map, W, H, field, 20, 10, 60, 1), null);   // comes from off the radar
  // by distance: rain one pixel east of the place (pixels 2 km across)
  const m2 = new Uint8Array(W * H); m2[10 * W + 21] = 5;
  const still = {nx:1, ny:1, cell:64, u:[0], v:[0], measured:[true]};
  assert.strictEqual(F.fcPointRainKm(m2, W, H, still, 20.5, 10.5, 0, 0, 2, 2), 0);   // this spot only
  assert.strictEqual(F.fcPointRainKm(m2, W, H, still, 20.3, 10.5, 0, 1, 2, 2), 0);   // 1.4 km from its edge: no
  assert.strictEqual(F.fcPointRainKm(m2, W, H, still, 20.8, 10.5, 0, 1, 2, 2), 5);   // 0.4 km from its edge: yes
  assert.strictEqual(F.fcPointRainKm(m2, W, H, still, 20.5, 10.5, 0, 2, 2, 2), 5);
  assert.strictEqual(F.fcPointRainKm(map, W, H, field, 20.5, 10.5, 20, 0, 2, 2), 7); // carried forward
  assert.strictEqual(F.fcPointRainKm(map, W, H, field, 20.5, 10.5, 60, 0, 2, 2), null);
  // summaries
  const T = 1e12, st = mms => mms.map((mm, k) => ({ms:T + k * 600000, mm}));
  assert.deepStrictEqual(F.fcNextHourSummary(st([0, 0, 0]), T), {state:'dry', ms:null});
  assert.deepStrictEqual(F.fcNextHourSummary(st([0, 0, 2, 3]), T), {state:'starts', ms:T + 1200000});
  assert.deepStrictEqual(F.fcNextHourSummary(st([2, 1, 0, 0]), T), {state:'stops', ms:T + 1200000});
  assert.deepStrictEqual(F.fcNextHourSummary(st([2, 2]), T), {state:'rain', ms:null});
  assert.strictEqual(F.fcNextHourSummary([], T), null);
  // old steps (over ten minutes ago) are left out
  assert.strictEqual(F.fcNextHourSummary(st([5, 0, 0]), T + 1300000).state, 'dry');
});

test('US AQI levels', () => {
  const {aqiLevel, AQI_COLORS} = require('../forecastlogic.js');
  assert.deepStrictEqual([0, 50, 51, 100, 101, 150, 151, 200, 201, 300, 301].map(aqiLevel), [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5]);
  assert.strictEqual(aqiLevel(null), null);
  assert.strictEqual(AQI_COLORS.length, 6);
});

/* ---- next-hour chart: levels, title events, height and curve ---- */
test('下一小时：雨势分级跟地图图例一样', () => {
  assert.strictEqual(F.fcRainLevel(0), 0);
  assert.strictEqual(F.fcRainLevel(0.2), 1);     // drizzle counts as light
  assert.strictEqual(F.fcRainLevel(1.4), 1);
  assert.strictEqual(F.fcRainLevel(3.2), 2);
  assert.strictEqual(F.fcRainLevel(14), 3);
  assert.strictEqual(F.fcRainLevel(31), 4);
  assert.strictEqual(F.fcRainLevel(null), 0);
});
test('下一小时：标题写出开始和转变', () => {
  const T = 1e12, st = mms => mms.map((mm, k) => ({ms:T + k * 600000, mm}));
  // the screenshot: dry, then light at +60, heavy at +70
  assert.deepStrictEqual(F.fcNextHourEvents(st([0, 0, 0, 0, 0, 0, 1.4, 14]), T),
    {now:0, events:[{ms:T + 3600000, level:1}, {ms:T + 4200000, level:3}]});
  assert.deepStrictEqual(F.fcNextHourEvents(st([1.4, 1.4, 0, 0]), T), {now:1, events:[{ms:T + 1200000, level:0}]});
  assert.deepStrictEqual(F.fcNextHourEvents(st([0, 0]), T), {now:0, events:[]});
  // at most two changes
  assert.strictEqual(F.fcNextHourEvents(st([0, 1.4, 14, 0, 3, 0]), T).events.length, 3);
  assert.strictEqual(F.fcNextHourEvents([], T), null);
});
test('下一小时：高度和曲线', () => {
  assert.strictEqual(F.fcChartPos(0), 0);
  assert.ok(F.fcChartPos(0.5) < F.fcChartPos(2.6) && F.fcChartPos(2.6) < F.fcChartPos(7.7));
  assert.strictEqual(F.fcChartPos(500), 1);
  const d = F.fcSmoothPath([[0, 50], [10, 50], [20, 0], [30, 50]], 0, 50);
  assert.ok(d.startsWith('M0 50 C'));
  assert.strictEqual((d.match(/C/g) || []).length, 3);
  // control points stay inside the chart
  d.replace(/[MC]/g, ' ').trim().split(/\s+/).map(Number).forEach((v, i) => { if(i % 2) assert.ok(v >= 0 && v <= 50); });
});

test('fcWindowSteps starts at now and ends an hour later', () => {
  const F = require('../forecastlogic.js');
  const T = Date.UTC(2026, 11, 12, 13, 40);
  const steps = [0, 0, 2, 4, 0, 0, 0, 0, 0].map((mm, k) => ({ms:T + k * 600000, k, mm}));
  const now = T + 15 * 60000;
  const w = F.fcWindowSteps(steps, now, 60);
  assert.strictEqual(w[0].ms, now);
  assert.strictEqual(w[w.length - 1].ms, now + 3600000);
  assert.ok(Math.abs(w[0].mm - 1) < 1e-9, 'halfway between 0 and 2');
  assert.ok(w.every((s, i) => i === 0 || s.ms > w[i - 1].ms));
  assert.ok(w.every(s => s.ms >= now && s.ms <= now + 3600000));
  assert.deepStrictEqual(F.fcWindowSteps([], now, 60), []);
});
