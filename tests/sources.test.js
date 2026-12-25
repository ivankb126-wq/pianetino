const test = require('node:test'), assert = require('node:assert/strict');
require('../rules.js'); require('../sources.js');
const { finds } = globalThis.Sources, at = (...a) => new Date(...a).getTime();
test('reads finished things from the other apps in the form they save them', () => {
  const out = finds({
    gym: { sessions: [{ date: '2027-01-05', finishedAt: at(2027, 0, 6, 0, 30) }, { date: '2027-01-07' }], runs: [{ date: '2027-01-08', finishedAt: at(2027, 0, 8, 18, 0) }] },
    food: { data: { history: [{ recipeId: 'a', date: '2027-01-05' }] } },
    italian: { done: { ciao: '2027-01-04' }, today: { day: '2027-01-06', n: 0, miss: 2 }, days: ['2027-01-09'] },
    week: { done: { 'study:2027-01-10': true, 'study:2027-01-11': false, 'gym:A:2027-01-10': true } },
  });
  assert.deepEqual(out.map((x) => `${x.auto} ${x.date.slice(8)}`), ['gym 05', 'gym 08', 'cook 05', 'italian 04', 'italian 06', 'italian 09', 'italian 10']);
});
test('nothing there, or something odd, is simply nothing', () => {
  assert.deepEqual(finds({}), []); assert.deepEqual(finds({ gym: { found: false }, food: { data: {} }, italian: { done: { a: 5 }, today: {} }, week: {} }), []);
});
