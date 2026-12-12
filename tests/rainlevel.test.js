const {test} = require('node:test');
const assert = require('node:assert');
const {rainLevelOf, aggregate, breaches} = require('../notifylogic.js');
const {messageFor, messageForWindow} = require('../server/src/message.js');

/* AMS bands on the wettest hour: drizzle < 0.5, light ≤ 2.5, moderate ≤ 7.6 */
test('雨势按最湿的一小时分级（AMS）', () => {
  assert.strictEqual(rainLevelOf(0, false), 0);
  assert.strictEqual(rainLevelOf(0.05, false), 0);
  assert.strictEqual(rainLevelOf(0.3, false), 1);
  assert.strictEqual(rainLevelOf(0.5, false), 2);
  assert.strictEqual(rainLevelOf(2.5, false), 2);
  assert.strictEqual(rainLevelOf(2.6, false), 3);
  assert.strictEqual(rainLevelOf(7.6, false), 3);
  assert.strictEqual(rainLevelOf(7.7, false), 4);
  assert.strictEqual(rainLevelOf(0.2, true), 5);
  assert.strictEqual(rainLevelOf(null, false), null);
});

const HH = {
  time:['2026-12-12T12:00', '2026-12-12T13:00', '2026-12-12T14:00', '2026-12-12T15:00'],
  precipitation:[0.2, 0.4, 0.6, 1.2],
  precipitation_probability:[90, 92, 95, 93],
  weather_code:[61, 61, 61, 63]
};
/* Bryan's case: 90%+ and 2-something mm over the afternoon is light rain at
   most, never a downpour */
test('90% 加 2.4 mm 分散在下午：小雨，不是大雨', () => {
  const a = aggregate(HH, [0, 1, 2, 3]);
  assert.strictEqual(a.rainSum, 2.4);
  assert.strictEqual(a.rainMax, 1.2);
  assert.strictEqual(a.rainMaxAt, '2026-12-12T15:00');
  assert.strictEqual(a.rainLevel, 2);
  assert.strictEqual(a.stormAt, null);
});
test('有雷暴代码就是雷雨，记下第一次出现的时间', () => {
  const h = Object.assign({}, HH, {weather_code:[61, 95, 96, 61]});
  const a = aggregate(h, [0, 1, 2, 3]);
  assert.strictEqual(a.rainLevel, 5);
  assert.strictEqual(a.stormAt, '2026-12-12T13:00');
});

test('门槛：中雨以上才提醒，雷雨也算', () => {
  const rules = {rainLevel:{on:true, v:3}};
  assert.deepStrictEqual(breaches(rules, {rainLevel:2}), []);
  assert.deepStrictEqual(breaches(rules, {rainLevel:3}), ['rainLevel']);
  assert.deepStrictEqual(breaches(rules, {rainLevel:5}), ['rainLevel']);
});

const METRIC = {temp:'celsius', wind:'kmh', rain:'mm'};
const DG = {id:'afternoon', mode:'digest'}, TH = {id:'afternoon', mode:'threshold'};
const MOD = {rainProb:90, rainSum:6.1, rainLevel:3, rainMax:4.2, rainMaxAt:'2026-12-12T15:00', stormAt:null, tMax:33, tMin:25, wind:12, gust:20};
const STORM = {rainProb:85, rainSum:14, rainLevel:5, rainMax:9, rainMaxAt:'2026-12-12T16:00', stormAt:'2026-12-12T15:00', tMax:33, tMin:25, wind:12, gust:30};

test('通知先讲雨势，再讲机率和每小时雨量', () => {
  const b = messageFor('zh', DG, MOD, [], {}, METRIC, 'A').body;
  assert.ok(b.startsWith('下午 · 🌧 中雨（约 15:00） · 降雨机率 90% · 每小时最多 4.2 mm'), b);
  assert.ok(!b.includes('6.1'), '不再写整段总量');
});
test('雷雨写开始时间，三种语言', () => {
  assert.ok(messageFor('zh', DG, STORM, [], {}, METRIC, 'A').body.includes('⛈ 雷雨（约 15:00 起）'));
  assert.ok(messageFor('en', DG, STORM, [], {}, METRIC, 'A').body.includes('⛈ Thunderstorm from about 15:00 · Rain 85% · up to 9 mm/h'));
  assert.ok(messageFor('ms', DG, STORM, [], {}, METRIC, 'A').body.includes('⛈ Ribut petir mulai kira-kira 15:00'));
});
test('毛毛雨不写时间，也不写每小时雨量', () => {
  const s = Object.assign({}, MOD, {rainLevel:1, rainMax:0.3});
  const b = messageFor('zh', DG, s, [], {}, METRIC, 'A').body;
  assert.ok(b.startsWith('下午 · 毛毛雨 · 降雨机率 90% · 25°–33°'), b);
});
test('门槛提醒：雨势那一条', () => {
  const b = messageFor('zh', TH, MOD, ['rainLevel'], {rainLevel:{on:true, v:3}}, METRIC, 'A').body;
  assert.strictEqual(b, '下午 · 🌧 中雨（约 15:00） · 每小时最多 4.2 mm');
});
test('多个地块：按雨势分行，最重的在前，标题写最重的', () => {
  const es = [{id:'a', name:'A', stats:MOD, hits:['rainLevel']}, {id:'b', name:'B', stats:STORM, hits:['rainLevel']}];
  const m = messageForWindow('zh', TH, es, {rainLevel:{on:true, v:3}}, METRIC);
  assert.deepStrictEqual(m.body.split('\n'), ['⛈ 雷雨：B 15:00', '🌧 中雨：A 15:00']);
  const g = messageForWindow('zh', DG, es, {}, METRIC);
  assert.ok(g.title.endsWith('有雷雨'), g.title);
  assert.ok(g.body.split('\n')[0].startsWith('B ⛈ 雷雨'), g.body);
});
test('英寸单位', () => {
  const b = messageFor('en', DG, MOD, [], {}, {temp:'celsius', wind:'kmh', rain:'inch'}, 'A').body;
  assert.ok(b.includes('up to 0.17 in/h'), b);
});

const {shownCode, shownCodes} = require('../notifylogic.js');
/* a hot dry hour with a trace of forecast rain is not "light rain" */
test('每小时显示：不到 0.1 mm 不显示小雨，不到 0.5 mm 是毛毛雨', () => {
  assert.strictEqual(shownCode(61, 0), 2);
  assert.strictEqual(shownCode(80, 0.05), 2);
  assert.strictEqual(shownCode(61, 0.3), 53);
  assert.strictEqual(shownCode(80, 1.2), 61);
  assert.strictEqual(shownCode(61, 4), 63);
  assert.strictEqual(shownCode(63, 9), 65);
});
test('雷雨和非雨代码不变；没有雨量时照原样', () => {
  assert.strictEqual(shownCode(95, 0), 95);
  assert.strictEqual(shownCode(1, 3), 1);
  assert.strictEqual(shownCode(61, null), 61);
  assert.strictEqual(shownCode(61, undefined), 61);
  assert.deepStrictEqual(shownCodes([61, 61, 95], [0, 3, 0]), [2, 63, 95]);
  assert.deepStrictEqual(shownCodes([61], null), [61]);
});

test('机率触发的提醒也先讲雨势', () => {
  const s = Object.assign({}, MOD, {rainLevel:1, rainMax:0.3});
  const b = messageFor('zh', TH, s, ['rainProb'], {rainProb:{on:true, v:60}}, METRIC, 'A').body;
  assert.strictEqual(b, '下午 · 毛毛雨 · 降雨机率 90% (≥60%)');
});

/* An hour shows rain only when rain is also reasonably likely (3.36.0). */
test('a rain hour with a low chance shows cloud; a likely one keeps its level', () => {
  const {shownCodeP, shownCodesP, CHANCE_MIN, isWetCode} = require('../notifylogic.js');
  assert.strictEqual(CHANCE_MIN, 30);
  assert.strictEqual(shownCodeP(61, 1.2, 20), 3);      // light rain, 20% → cloud
  assert.strictEqual(shownCodeP(61, 1.2, 35), 61);     // Apple's 2PM: 35% → rain
  assert.strictEqual(shownCodeP(80, 0.3, 50), 53);     // drizzle amount, likely → drizzle
  assert.strictEqual(shownCodeP(61, 0.05, 90), 2);     // a trace is no rain, however likely
  assert.strictEqual(shownCodeP(95, 3, 10), 95);       // a thunderstorm is always shown
  assert.strictEqual(shownCodeP(61, 1.2, null), 61);   // no chance yet → by amount alone
  assert.strictEqual(shownCodeP(2, 0, 10), 2);
  assert.deepStrictEqual(shownCodesP([61, 61, 61], [0.7, 0.7, 0.7], [10, 40, null]), [3, 61, 61]);
  assert.deepStrictEqual(shownCodesP([61, 3], [0.7, 0], null), [61, 3]);
  assert.ok(isWetCode(53) && isWetCode(96) && !isWetCode(3) && !isWetCode(null));
});
