const test = require('node:test'), assert = require('node:assert/strict');
require('../rules.js'); require('../icons.js'); require('../ideas.js');
const R = globalThis.Rules, list = globalThis.Ideas.tasks.flatMap((g) => g[1]);
test('every idea can be saved as it is', () => {
  const names = [...list.map((y) => y[0]), ...R.firstTasks().map((t) => t.name)]; assert.equal(new Set(names).size, names.length);
  for (const [name, icon, grade, kind, more] of list) {
    assert.ok(name.length <= 40 && (more.mini || '').length <= 30 && Icons[icon] && R.POINTS[grade], name);
    if (kind === 'daily') assert.ok([0, 1, 2].includes(more.part), name); if (kind === 'job') assert.ok(more.every >= 7 && more.mins >= 5, name); if (kind === 'goal') assert.ok(more.week >= 1 && more.week <= 6, name);
  }
  assert.ok(list.length >= 90, String(list.length));
});
test('a seasonal job waits for its month', () => {
  assert.equal(R.nextFirst('2027-01-05', 4), '2027-04-01'); assert.equal(R.nextFirst('2027-04-02', 4), '2028-04-01'); assert.equal(R.nextFirst('2027-04-01', 4), '2027-04-01');
  const S = R.create('2027-01-05', { tasks: [] }); R.saveTask(S, { name: 'Balcony', icon: 'sun', grade: 'silver', kind: 'job', every: 90, mins: 45, first: '2027-04-01' }, '2027-01-05', 'n1');
  assert.equal(R.pick(S, '2027-03-31'), null); assert.equal(R.pick(S, '2027-04-01').id, 'n1'); assert.equal(R.clean(JSON.parse(JSON.stringify(S))).tasks[0].first, '2027-04-01');
});
test('a few minutes: a job that fits, not one that was just done', () => {
  const d = '2027-01-05', S = R.create(d); for (const t of S.tasks) if (t.kind === 'job') t.first = d;
  const a = R.fits(S, d, 10); assert.ok(a && a.mins <= 10); assert.notEqual(R.fits(S, d, 20, [R.fits(S, d, 20).id]).id, R.fits(S, d, 20).id);
  const b = R.fits(S, d, 20); R.tick(S, b.id, d); assert.notEqual(R.fits(S, R.add(d, 1), 20).id, b.id); assert.equal(R.fits(S, d, 1), null);
});
