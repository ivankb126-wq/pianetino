const test = require('node:test'), assert = require('node:assert/strict');
require('../rules.js'); require('../worlds.js'); require('../words.js');
const T = globalThis.Words, W = globalThis.Worlds;

test('every place has a line for each age, and everybody in the pictures can answer', () => {
  const n = { house: 200, lake: 200, tree: 200, piazza: 200, mill: 200, peak: 200, wild: 200, veg: 200, daisy: 200, star: 200, lamp: 200, moons: 0, backs: 0 };
  for (const p of W.PLACES.filter((x) => x.ages)) {
    assert.equal(T.CARDS[p.id].length, p.ages.length); assert.ok(T.HELLO[p.id].length);
    for (const good of [p.marks[0], p.marks[3], 400]) { const who = new Set([...W.draw(p.id, { ...n, good }).matchAll(/data-who="(\w*)"/g)].map((m) => m[1])); assert.ok(who.size); for (const w of who) assert.ok(w === 'pal' || T.HELLO[w], `${p.id} ${w}`); }
  }
});

test('lines are short, have no long dashes, and do not repeat at once', () => {
  const all = [...Object.values(T.HELLO).flat(2), ...Object.values(T.CARDS).flat(), ...Object.values(T.NAMES).flat(2)];
  for (const x of all) { assert.ok(!/[\u2013\u2014]/.test(x), x); assert.ok(x.length < 90, x); }
  for (const [name] of Object.values(T.NAMES).flat()) assert.ok(name.length <= 14, name);
  const said = Array.from({ length: 60 }, () => T.hello('town', 'pal', true)[0]); assert.ok(said.every((x, i) => !said.slice(Math.max(0, i - 6), i).includes(x)));
  assert.ok(T.hello('ocean', 'sleeper', false)[0]);
});
