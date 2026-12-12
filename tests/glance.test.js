const {test} = require('node:test');
const assert = require('node:assert');
const {glanceRain} = require('../notifylogic.js');

const times = Array.from({length:30}, (_, i) => {
  const d = new Date(Date.UTC(2026, 11, 12, 20 + i));
  return d.toISOString().slice(0, 16);
});
const codes = n => Array(30).fill(3).map((c, i) => n.includes(i) ? 61 : c);

test('全程没雨：dry', () => {
  assert.deepStrictEqual(glanceRain('2026-12-12T20:15', times, codes([]), null, null, 12).state, 'dry');
});
test('现在下雨，几点停', () => {
  const r = glanceRain('2026-12-12T20:15', times, codes([0, 1, 2]), null, null, 12);
  assert.strictEqual(r.state, 'now');
  assert.strictEqual(r.until, '23:00');
});
test('雨到 12 小时以外：until 为 null', () => {
  const r = glanceRain('2026-12-12T20:15', times, codes([...Array(14).keys()]), null, null, 12);
  assert.strictEqual(r.state, 'now');
  assert.strictEqual(r.until, null);
});
test('跨过半夜也找得到下一场雨，带最高机率', () => {
  const prob = {[times[6]]:40, [times[7]]:75};
  const r = glanceRain('2026-12-12T20:15', times, codes([6, 7]), null, prob, 12);
  assert.strictEqual(r.state, 'later');
  assert.strictEqual(r.at, '02:00');
  assert.strictEqual(r.p, 75);
});
test('12 小时以外的雨不算', () => {
  assert.strictEqual(glanceRain('2026-12-12T20:15', times, codes([13]), null, null, 12).state, 'dry');
});
test('坏数据不出错', () => {
  assert.strictEqual(glanceRain(null, times, codes([]), null, null, 12).state, 'dry');
  assert.strictEqual(glanceRain('2026-12-12T20:15', null, null, null, null, 12).state, 'dry');
});
