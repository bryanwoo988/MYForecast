const {test} = require('node:test');
const assert = require('node:assert');
const {sliceDay, extremaOf, nowIndex} = require('../daylogic.js');

const mk = (day, hours) => Array.from({length: hours}, (_, h) =>
  `${day}T${String(h).padStart(2,'0')}:00`);

test('普通一天切出 24 点', () => {
  const times = [...mk('2026-09-28',24), ...mk('2026-09-29',24)];
  assert.deepStrictEqual(sliceDay(times, '2026-09-29'), {start:24, n:24});
});

test('夏令时短日只有 23 点', () => {
  const times = [...mk('2026-03-28',24), ...mk('2026-03-29',23), ...mk('2026-03-30',24)];
  assert.deepStrictEqual(sliceDay(times, '2026-03-29'), {start:24, n:23});
});

test('夏令时长日有 25 点', () => {
  const times = [...mk('2026-10-24',24), ...mk('2026-10-25',25)];
  assert.deepStrictEqual(sliceDay(times, '2026-10-25'), {start:24, n:25});
});

test('末日数据被截断时按实际长度返回', () => {
  const times = [...mk('2026-09-28',24), ...mk('2026-09-29',7)];
  assert.deepStrictEqual(sliceDay(times, '2026-09-29'), {start:24, n:7});
});

test('找不到该日返回 start -1', () => {
  assert.deepStrictEqual(sliceDay(mk('2026-09-28',24), '2026-12-01'), {start:-1, n:0});
});

test('空数组不抛错', () => {
  assert.deepStrictEqual(sliceDay([], '2026-09-28'), {start:-1, n:0});
});

test('极值点索引', () => {
  assert.deepStrictEqual(extremaOf([22,25,31,28,24]), {hiIdx:2, loIdx:0});
});

test('极值跳过 null', () => {
  assert.deepStrictEqual(extremaOf([null,25,null,31,24]), {hiIdx:3, loIdx:4});
});

test('全 null 返回 -1', () => {
  assert.deepStrictEqual(extremaOf([null,null]), {hiIdx:-1, loIdx:-1});
});

test('当前小时定位', () => {
  assert.strictEqual(nowIndex(mk('2026-09-28',24), '2026-09-28T14:30'), 14);
});

test('当前时刻不在该日返回 -1', () => {
  assert.strictEqual(nowIndex(mk('2026-09-28',24), '2026-09-29T03:00'), -1);
});

/* Apple-style ten-day temperature bars */
const {tempRgb, tempBar} = require('../daylogic.js');
test('温度颜色：冷蓝、暖黄、热橙红，同一温度同一颜色', () => {
  const cold = tempRgb(0), warm = tempRgb(25), hot = tempRgb(33);
  assert.ok(cold[2] > cold[0], '0° 偏蓝');
  assert.ok(warm[0] > 200 && warm[1] > 150 && warm[2] < 100, '25° 黄');
  assert.ok(hot[0] > 200 && hot[1] < warm[1], '33° 更橙');
  assert.deepStrictEqual(tempRgb(25), tempRgb(25));
  assert.strictEqual(tempRgb(null), null);
});
test('温度条：放在整周的低到高之间，今天有现在温度的点', () => {
  const b = tempBar(25, 33, 25, 33, 31);
  assert.strictEqual(b.left, 0);
  assert.strictEqual(b.width, 100);
  assert.strictEqual(b.dot, 75);
  assert.ok(b.grad.startsWith('linear-gradient(90deg,rgb('));
  const sun = tempBar(25, 32, 25, 33, null);
  assert.strictEqual(sun.left, 0);
  assert.ok(Math.abs(sun.width - 87.5) < 0.01);
  assert.strictEqual(sun.dot, null, '其他天没有点');
  const flat = tempBar(30, 30, 25, 33);
  assert.strictEqual(flat.width, 6, '几乎没温差也有一小段');
  assert.strictEqual(tempBar(null, 30, 25, 33), null);
  /* Fahrenheit: colours still by the real temperature */
  const f = tempBar(77, 91, 77, 91, null, v => (v - 32) * 5 / 9);
  assert.ok(f.grad.includes(`rgb(${tempRgb(25).join(',')}) 0%`));
});
