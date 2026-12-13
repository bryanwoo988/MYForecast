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

test('settings: the account wins a tie, so a new phone takes its settings', () => {
  const local = {layout:{v:null, at:0}, prefs:{v:{units:{temp:'celsius'}}, at:0}};
  const remote = {layout:{v:{order:['a','b'], hidden:['b']}, at:0}, prefs:{v:{units:{temp:'fahrenheit'}}, at:500}};
  const r = P.psMergeSettings(local, remote);
  assert.deepStrictEqual(r.take, {layout:{order:['a','b'], hidden:['b']}, prefs:{units:{temp:'fahrenheit'}}});
  assert.strictEqual(r.send, false);
});

test('settings: the newer change wins either way', () => {
  const local = {layout:{v:{order:['x']}, at:900}, reminders:{v:{w:1}, at:100}};
  const remote = {layout:{v:{order:['y']}, at:800}, reminders:{v:{w:2}, at:200}};
  const r = P.psMergeSettings(local, remote);
  assert.deepStrictEqual(r.take, {reminders:{w:2}});
  assert.deepStrictEqual(r.merged.layout, {v:{order:['x']}, at:900});
  assert.strictEqual(r.send, true);
});

test('settings: an account without settings gets this phone\'s, and equal sides send nothing', () => {
  const local = {prefs:{v:{u:1}, at:0}};
  assert.strictEqual(P.psMergeSettings(local, null).send, true);
  assert.deepStrictEqual(P.psMergeSettings(local, null).take, {});
  const same = P.psMergeSettings(local, {prefs:{v:{u:1}, at:0}});
  assert.strictEqual(same.send, false);
  assert.deepStrictEqual(same.take, {});
});

test('language is its own settings group', () => {
  assert.ok(P.PS_SET_GROUPS.includes('lang'));
  const r = P.psMergeSettings({lang:{v:'en', at:100}, prefs:{v:{u:1}, at:900}},
                              {lang:{v:'zh', at:500}, prefs:{v:{u:2}, at:200}});
  assert.deepStrictEqual(r.take, {lang:'zh'});
  assert.strictEqual(r.merged.prefs.v.u, 1);
  assert.strictEqual(r.send, true);
});

test('groups from a newer version are kept', () => {
  const r = P.psMergeSettings({prefs:{v:1, at:5}}, {prefs:{v:1, at:5}, future:{v:'x', at:9}});
  assert.deepStrictEqual(r.merged.future, {v:'x', at:9});
  assert.deepStrictEqual(r.take, {});
});
