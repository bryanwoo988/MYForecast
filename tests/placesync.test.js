const {test} = require('node:test');
const assert = require('node:assert');
const P = require('../placesync.js');

const pl = (id, lat, lon, name) => ({id, lat, lon, name:name || id, region:'', notify:[]});

test('first sign-in keeps every place from both sides, account order first', () => {
  const phone = [pl('a', 3.1, 101.6), pl('b', 4.0, 101.0)];
  const cloud = [pl('c', 5.0, 100.3), pl('d', 2.0, 102.0)];
  const out = P.psMergePlaces(phone, cloud, {}, false);
  assert.deepStrictEqual(out.map(l => l.id), ['c', 'd', 'a', 'b']);
});

test('the same spot added on two phones is kept once', () => {
  const phone = [pl('a', 3.1, 101.6)];
  const cloud = [pl('x', 3.10003, 101.60003)];
  assert.deepStrictEqual(P.psMergePlaces(phone, cloud, {}, false).map(l => l.id), ['x']);
});

test('the same place on both sides keeps this phone’s copy', () => {
  const out = P.psMergePlaces([pl('a', 3, 101, 'Farm')], [pl('a', 3, 101, 'Old name')], {}, true);
  assert.strictEqual(out.length, 1);
  assert.strictEqual(out[0].name, 'Farm');
});

test('a place deleted on one phone stays deleted', () => {
  const del = {b:Date.now()};
  const out = P.psMergePlaces([pl('a', 3, 101)], [pl('a', 3, 101), pl('b', 4, 101)], del, true);
  assert.deepStrictEqual(out.map(l => l.id), ['a']);
});

test('this phone’s order wins after a reorder here', () => {
  const out = P.psMergePlaces([pl('b', 4, 101), pl('a', 3, 101)], [pl('a', 3, 101), pl('b', 4, 101), pl('c', 5, 100)], {}, true);
  assert.deepStrictEqual(out.map(l => l.id), ['b', 'a', 'c']);
});

test('deleted ids merge, keep the later time, and old ones drop off', () => {
  const now = Date.UTC(2026, 11, 12);
  const old = now - (P.PS_DEL_DAYS + 1) * 864e5;
  const d = P.psMergeDel({a:now - 1000, z:old}, {a:now - 5000, b:now - 10}, now);
  assert.deepStrictEqual(d, {a:now - 1000, b:now - 10});
});

test('psGone lists the ids that went away', () => {
  assert.deepStrictEqual(P.psGone(['a', 'b', 'c'], [pl('a', 1, 1), pl('c', 1, 1)]), ['b']);
});
