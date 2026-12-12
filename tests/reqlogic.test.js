const {test} = require('node:test');
const assert = require('node:assert');
const {makeLatest, freshness} = require('../reqlogic.js');

/* ---- latest request wins ----
   The reviewers reproduced these with delayed fake replies: a Celsius reply
   landing after the Fahrenheit one left a card on "30°", and an older compare
   request overwrote a newer model selection. Every async write now asks the
   token it was issued whether it is still the latest. */
test('较新的请求发出后，较旧的请求作废', () => {
  const L = makeLatest();
  const a = L.begin('kl');
  const b = L.begin('kl');
  assert.strictEqual(a(), false);
  assert.strictEqual(b(), true);
});
test('不同的键互不影响', () => {
  const L = makeLatest();
  const kl = L.begin('kl');
  L.begin('ipoh');
  assert.strictEqual(kl(), true);
});
test('作废之后再发，新的有效', () => {
  const L = makeLatest();
  L.begin('kl');
  const c = L.begin('kl');
  assert.strictEqual(c(), true);
});
test('顺序颠倒的两个回复：只有最后发出的那个能写入', async () => {
  const L = makeLatest(), state = {v:null};
  const req = (v, ms) => { const ok = L.begin('card'); return new Promise(r => setTimeout(r, ms)).then(() => { if(ok()) state.v = v; }); };
  await Promise.all([req('30°C', 30), req('86°F', 5)]);
  assert.strictEqual(state.v, '86°F');
});

/* ---- freshness: when a payload was fetched, and how it should read ---- */
const NOW = Date.UTC(2026, 8, 30, 12, 0);
test('刚拿到的：新鲜', () => {
  const f = freshness(NOW - 5 * 60e3, NOW);
  assert.strictEqual(f.refresh, false);
  assert.strictEqual(f.stale, false);
});
test('超过 30 分钟：该刷新了，但还不算旧', () => {
  const f = freshness(NOW - 45 * 60e3, NOW);
  assert.strictEqual(f.refresh, true);
  assert.strictEqual(f.stale, false);
});
test('超过 3 小时：变灰', () => {
  const f = freshness(NOW - 14 * 3600e3, NOW);
  assert.strictEqual(f.stale, true);
  assert.strictEqual(f.hours, 14);
});
test('跨过午夜：标记为不是今天', () => {
  /* 23:00 yesterday local vs 08:00 today: same numbers, different day */
  const f = freshness(Date.UTC(2026, 8, 29, 15, 0), Date.UTC(2026, 8, 30, 0, 0), 8 * 60);
  assert.strictEqual(f.otherDay, true);
});
test('没有时间戳：当作要刷新、而且是旧的', () => {
  const f = freshness(undefined, NOW);
  assert.strictEqual(f.refresh, true);
  assert.strictEqual(f.stale, true);
});

/* ---- cards kept between launches ----
   A launch used to draw a page of grey placeholders and wait on the network
   for every card; offline it showed "no connection" on all of them. */
const {cardSnapshot, usableSnapshots, CARD_DAYS} = require('../reqlogic.js');
const T0 = Date.UTC(2026, 11, 10, 4, 0);   // 12:00 in Malaysia
const reply = () => ({
  current:{temperature_2m:29, weather_code:2}, _at:T0 - 60e3, _model:'best_match', timezone:'Asia/Kuala_Lumpur',
  hourly:{time:new Array(240).fill('x'), temperature_2m:new Array(240).fill(1)},
  daily:{time:['a','b','c','d'], precipitation_sum:[1,2,3,4], temperature_2m_max:[30,31,32,33]}
});
test('快照只留卡片要的部分：现况和前两天，逐时也只留两天', () => {
  const r = reply(); r._prob = {x:40, y:90};
  const s = cardSnapshot(r, 'best_match|celsius|kmh|mm');
  assert.strictEqual(s.hourly.time.length, CARD_DAYS * 24);
  assert.strictEqual(s.hourly.temperature_2m.length, CARD_DAYS * 24);
  assert.deepStrictEqual(s._prob, {x:40});
  assert.deepStrictEqual(s.daily.precipitation_sum, [1, 2].slice(0, CARD_DAYS));
  assert.strictEqual(s.current.temperature_2m, 29);
  assert.strictEqual(s._model, 'best_match');
  assert.strictEqual(s._sig, 'best_match|celsius|kmh|mm');
  assert.strictEqual(s.timezone, 'Asia/Kuala_Lumpur');
});
test('没有现况或没有时间戳的回复不存', () => {
  assert.strictEqual(cardSnapshot(null, 's'), null);
  assert.strictEqual(cardSnapshot({daily:{}}, 's'), null);
  const r = reply(); delete r._at;
  assert.strictEqual(cardSnapshot(r, 's'), null);
});
test('只用模式和单位都对、今天抓的、地点还在的快照', () => {
  const sig = 'best_match|celsius|kmh|mm';
  const ok = cardSnapshot(reply(), sig);
  const old = Object.assign({}, ok, {_at:T0 - 24 * 3600e3});
  const saved = {a:ok, b:Object.assign({}, ok, {_sig:'best_match|fahrenheit|kmh|mm'}), c:old, gone:ok, d:{_sig:sig}};
  const sigFor = id => id === 'gone' ? '' : sig;
  assert.deepStrictEqual(Object.keys(usableSnapshots(saved, sigFor, T0, 480)), ['a']);
});
test('存储里的垃圾不会出错', () => {
  for(const bad of [null, 'x', 42, [], {a:null}, {a:'x'}, {a:{current:5}}])
    assert.deepStrictEqual(usableSnapshots(bad, () => 's', T0, 480), {});
});
