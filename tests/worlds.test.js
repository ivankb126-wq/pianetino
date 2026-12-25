const test = require('node:test'), assert = require('node:assert/strict');
require('../rules.js'); require('../worlds.js');
const W = globalThis.Worlds, FEEDS = ['house', 'lake', 'tree', 'piazza', 'mill', 'peak', 'wild', 'veg', 'daisy', 'star', 'lamp'];
const at = (good, c) => ({ ...Object.fromEntries(FEEDS.map((k) => [k, c])), good, moons: 0, backs: 0 }), real = W.PLACES.filter((p) => p.ages);

test('places open in the order of the story, and each keeps growing', () => {
  assert.deepEqual([0, 9, 10, 99, 100, 179, 180, 400].map(W.newest), ['inside', 'inside', 'town', 'town', 'space', 'space', 'ocean', 'ocean']);
  for (const p of real) { assert.equal(p.marks.length, 5); assert.equal(p.ages.length, 5); assert.ok(p.marks.every((x, i) => !i || x > p.marks[i - 1])); }
});

test('nothing is ever lost: more ticks and more good days never bring fewer pieces', () => {
  for (const p of real) for (const [k] of W.KEYS) {
    let last = 0; for (let i = 0; i <= 400; i += 2) { const r = W.row(p.id, k, at(i, i)); assert.ok(r.have >= last, `${p.id} ${k} ${i}`); last = r.have; }
    assert.ok(W.row(p.id, k, at(400, 100)).done, `${p.id} ${k} is complete in the end`); assert.ok(p.makes[k], `${p.id} ${k} has a name`);
  }
});

test('the first tick of every task brings its room, and the number to go is right', () => {
  for (const [k, , , feeds] of W.KEYS) {
    const n = at(0, 0), before = W.row('inside', k, n).have; n[feeds[0]] = 1; assert.equal(before, 0); assert.ok(W.row('inside', k, n).have > 0, k);
    const r = W.row('inside', k, n); n[feeds[0]] += r.to; assert.ok(W.row('inside', k, n).have > r.have, `${k} after ${r.to} more`);
  }
  const n = at(0, 0); n.daisy = 1; assert.ok(W.draw('inside', n).length > W.draw('inside', at(0, 0)).length + 1000);
});

test('every place draws cleanly at any time', () => {
  for (const p of real) for (const g of [0, 1, 12, 60, 111, 185, 400]) for (const c of [0, 1, 33, 500]) { const s = W.draw(p.id, at(g, c)); assert.ok(!/undefined|NaN|\[object/.test(s), `${p.id} ${g} ${c}`); assert.equal(s.split('<g').length, s.split('</g>').length); }
});

test('news: a new place, a new age, and silence otherwise', () => {
  assert.deepEqual(W.news(at(9, 5), at(10, 5)).map((x) => x.opens), ['town']);
  assert.deepEqual(W.news(at(21, 5), at(22, 5)).map((x) => x.title), ['Village']);
  assert.deepEqual(W.news(at(23, 5), at(24, 9)), []); assert.deepEqual(W.news(at(10, 5), at(9, 5)), []);
});
