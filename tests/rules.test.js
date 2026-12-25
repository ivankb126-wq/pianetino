const test = require('node:test'), assert = require('node:assert/strict');
require('../rules.js');
const R = globalThis.Rules, START = '2027-01-01';
const make = (d = START) => { const S = R.create(d); R.ensureMonth(S, d); return S; };
const fill = (S, id, d) => { if (!R.ok(S, id, d)) R.tick(S, id, d, { fill: true }); };
const day = (S, d, ids = ['am', 'water', 'italian', 'pm']) => { R.ensureMonth(S, d); ids.forEach((id) => fill(S, id, d)); R.award(S, R.monthOf(d)); };
const ALL = ['am', 'water', 'kitchen', 'italian', 'read', 'pm', 'bed'];

test('a day ends at four in the morning, also around both clock changes', () => {
  const at = (...a) => new Date(...a).getTime();
  assert.equal(R.dayAt(at(2027, 0, 6, 0, 40)), '2027-01-05');
  assert.equal(R.dayAt(at(2027, 0, 6, 4, 0)), '2027-01-06');
  assert.equal(R.dayAt(at(2027, 2, 28, 3, 30)), '2027-03-27');
  assert.equal(R.dayAt(at(2027, 9, 31, 2, 30)), '2027-10-30');
  assert.equal(R.dayAt(at(2027, 0, 1, 1, 0)), '2026-12-31');
});

test('ticking, taking back, counting water and filling it at once', () => {
  const S = make();
  assert.deepEqual(R.tick(S, 'am', START), { up: true, finished: true, p: 15 });
  R.tick(S, 'am', START); assert.equal(R.earned(S), 0);
  for (let i = 0; i < 5; i++) R.tick(S, 'water', START);
  assert.equal(R.earned(S), 0); R.tick(S, 'water', START); assert.equal(R.earned(S), 15);
  assert.equal(R.tick(S, 'water', START), null);
  R.tick(S, 'water', START, { less: true }); assert.equal(R.earned(S), 0);
  R.tick(S, 'water', START, { fill: true }); assert.equal(R.entry(S, 'water', START).n, 6);
  assert.equal(R.tick(S, 'am', '2026-12-31'), null, 'nothing before the first day');
});

test('a good day is four of six and four of seven', () => {
  assert.deepEqual([6, 7, 8, 9, 3, 1].map(R.need), [4, 4, 5, 6, 2, 1]);
  const S = make(); day(S, START, ['am', 'pm', 'read']); assert.equal(S.days[START].good, '');
  fill(S, 'kitchen', START); assert.equal(S.days[START].good, 'full');
  R.tick(S, 'kitchen', START); assert.equal(S.days[START].good, '');
});

test('minimum day counts, is limited to eight a month, and a normal good day on it is not limited', () => {
  const S = make();
  for (let i = 0; i < 12; i++) { const d = R.add(START, i); R.setMin(S, d, true); day(S, d, ['am', 'kitchen', 'pm']); assert.equal(S.days[d].good, 'mini'); }
  const good = () => R.month(S, '2027-01').list.find((t) => t.id === 'good').have;
  assert.equal(good(), 8); assert.equal(R.goodDays(S), 12);
  fill(S, 'read', START); assert.equal(S.days[START].good, 'full'); assert.equal(good(), 9);
});

test('changing tasks never changes the past', () => {
  const S = make();
  for (let i = 0; i < 10; i++) day(S, R.add(START, i), ALL);
  const today = '2027-01-10', before = JSON.stringify([R.tally(S), R.earned(S), R.goodDays(S)]);
  R.saveTask(S, { ...R.task(S, 'water'), count: 8 }, today, 'x1');
  R.saveTask(S, { ...R.task(S, 'am'), grade: 'gold' }, today, 'x2');
  R.saveTask(S, { ...R.task(S, 'read'), kind: 'once' }, today, 'x3');
  R.saveTask(S, { ...R.task(S, 'vacuum'), kind: 'daily', part: 1 }, today, 'x4');
  R.removeTask(S, 'italian', today);
  R.saveTask(S, { name: 'Make the bed', icon: 'sun', grade: 'bronze', kind: 'daily', part: 0 }, today, 'x5');
  assert.equal(JSON.stringify([R.tally(S), R.earned(S), R.goodDays(S)]), before);
  // One more tick yesterday is judged by yesterday's own tray.
  R.tick(S, 'am', '2027-01-09'); R.tick(S, 'am', '2027-01-09');
  assert.equal(S.days['2027-01-09'].good, 'full'); assert.equal(S.days['2027-01-09'].tray.length, 7);
  assert.ok(R.live(S, 'once').some((t) => t.id === 'x3') && R.task(S, 'read').gone);
  assert.equal(R.entry(S, 'water', '2027-01-09').ok, true);
});

test('a new task today does not undo a good day today', () => {
  const S = make(); day(S, START);
  for (const id of ['a', 'b']) R.saveTask(S, { name: id, icon: 'sun', grade: 'bronze', kind: 'daily', part: 1 }, START, id);
  assert.equal(S.days[START].good, 'full'); assert.equal(S.days[START].tray.length, 9);
});

test('a weekly goal pays up to its number, and taking one back pays the next', () => {
  const S = make('2027-01-04'), ds = ['2027-01-04', '2027-01-05', '2027-01-07', '2027-01-08'];
  ds.forEach((d) => fill(S, 'gym', d));
  assert.deepEqual(ds.map((d) => R.entry(S, 'gym', d).p), [90, 90, 90, 0]);
  R.tick(S, 'gym', ds[0]);
  assert.deepEqual(ds.slice(1).map((d) => R.entry(S, 'gym', d).p), [90, 90, 90]);
});

test('switching water to a weekly goal pays for a single tap', () => {
  const S = make('2027-01-04'); R.saveTask(S, { ...R.task(S, 'water'), kind: 'goal', week: 1 }, '2027-01-04', 'w2');
  assert.equal(R.tick(S, 'w2', '2027-01-04').p, 15);
});

test('home jobs: one a day, late ones move, somebody else can do one, no piling up', () => {
  const S = make(); let done = 0;
  for (let i = 0; i < 90; i++) { const d = R.add(START, i), t = R.pick(S, d); if (t) { fill(S, t.id, d); done++; } }
  assert.ok(done > 70 && done <= 90);
  const plan = R.schedule(S, '2027-04-01', 30); assert.ok(Object.keys(plan).length >= 24);
  const v = R.task(S, 'windows'); v.last = '2027-04-01'; assert.equal(R.dueOn(S, v), '2027-05-31');
  v.last = '2027-01-02'; assert.ok(R.dueOn(S, v) < '2027-05-31', 'a wrong date can be put right');
});

test('the platinum: nine of ten, reachable with ten bad days, and not by doing nothing', () => {
  const run = (bad) => {
    const S = make();
    for (let i = 0; i < 31; i++) { const d = R.add(START, i); if (bad(i)) continue; day(S, d, ALL); if ([0, 2, 4].includes(R.wd(d))) fill(S, 'gym', d); const j = R.pick(S, d); if (j) fill(S, j.id, d); R.award(S, '2027-01'); }
    return R.month(S, '2027-01').plat;
  };
  assert.equal(make().lists['2027-01'].length, 10);
  assert.equal(run((i) => i % 3 === 1).done, true); assert.equal(run((i) => i >= 10 && i < 20).done, true);
  assert.equal(run((i) => i % 2).done, false); assert.equal(run((i) => i < 12).done, false);
});

test('someone at four of seven a day can still get a platinum when the four rotate', () => {
  const S = make(); let k = 0;
  for (let i = 0; i < 31; i++) { const d = R.add(START, i), ids = [0, 1, 2, 3].map(() => ALL[k++ % 7]); day(S, d, ids); if ([0, 2, 5].includes(R.wd(d))) fill(S, 'gym', d); const j = i % 2 ? null : R.pick(S, d); if (j) fill(S, j.id, d); }
  S.hand['2027-01:hand'] = 1; R.award(S, '2027-01');
  assert.equal(R.month(S, '2027-01').plat.done, true);
});

test('days that can still be missed go down honestly and never promise the impossible', () => {
  const S = make(); let last = R.spare(S, '2027-01', START); assert.ok(last >= 9 && last <= 12, String(last));
  for (let i = 1; i < 31; i++) { const n = R.spare(S, '2027-01', R.add(START, i)); assert.ok(n <= last); last = n; }
  assert.ok(last < 0);
});

test('a late start gets smaller targets; the last days of a month are a warm-up', () => {
  const late = make('2027-01-11'), g = (S) => S.lists['2027-01'].find((t) => t.id === 'good').goal;
  assert.equal(g(late), 14); assert.equal(g(make()), 20);
  const w = make('2026-12-28'); assert.equal(w.firstMonth, '2027-01'); assert.equal(R.ensureMonth(w, '2026-12-28'), null);
  day(w, '2026-12-28', ALL); assert.equal(R.month(w, '2026-12').plat.done, false); assert.ok(R.purse(w) > 100);
  assert.equal(R.money(w, '2026-12-28'), 0); assert.equal(R.money(w, '2027-01-02'), 40);
  assert.equal(R.ensureMonth(w, '2027-01-01').find((t) => t.id === 'good').goal, 20);
});

test('lists differ from month to month and use own tasks', () => {
  const S = make(); R.saveTask(S, { name: 'Piano', icon: 'star', grade: 'silver', kind: 'daily', part: 1 }, START, 'piano');
  const names = [1, 2, 3, 4].map((m) => R.makeList(S, `2027-0${m}`).map((t) => t.title).join());
  assert.equal(new Set(names).size, 4); assert.ok(names.join().includes('Regular: Piano'));
  for (let m = 1; m <= 12; m++) assert.equal(R.makeList(S, `2028-${String(m).padStart(2, '0')}`).length, 10);
  const bare = R.create(START, { tasks: [] }); assert.ok(R.makeList(bare, '2027-02').length > 0);
});

test('trophies are taken back only by taking back a tick', () => {
  const S = make(); fill(S, 'am', START); assert.deepEqual(R.award(S, '2027-01').map((t) => t.id), ['first']);
  R.removeTask(S, 'am', START); R.award(S, '2027-01'); assert.ok(S.won['2027-01:first']);
  R.tick(S, 'am', START); R.award(S, '2027-01', true); assert.ok(!S.won['2027-01:first']);
});

test('the money limit counts from the month it is set in, and carries over', () => {
  const S = make(), t = '2027-06-10'; assert.equal(R.money(S, t), 240);
  S.bought.push({ id: 'b', name: '', eur: 240, pts: 0, date: t }); R.setLimit(S, 20, t); assert.equal(R.money(S, t), -20);
  R.setLimit(S, 60, t); assert.equal(R.money(S, t), 20); assert.equal(R.money(S, '2027-07-01'), 80);
  assert.equal(R.coveredIn(S, 100, t), '2027-08'); R.setLimit(S, 0, t); assert.equal(R.coveredIn(S, 100, t), null);
});

test('the planet only grows, for a year with breaks and changes', () => {
  const S = make(); let was = R.tally(S), backs = 0;
  for (let i = 0; i < 365; i++) {
    const d = R.add(START, i); R.ensureMonth(S, d);
    if (i % 60 >= 40 && i % 60 < 50) continue;
    if (R.comeBack(S, d)) backs++;
    day(S, d, ALL.slice(0, 3 + (i % 5))); const j = R.pick(S, d); if (j) fill(S, j.id, d);
    if (i === 100) R.saveTask(S, { ...R.task(S, 'water'), count: 10 }, d, 'n1');
    if (i === 150) R.removeTask(S, 'hob', d);
    const now = R.tally(S); for (const k of Object.keys(was)) assert.ok(now[k] >= was[k], `${k} shrank on ${d}`); was = now;
  }
  assert.equal(backs, 6); assert.ok(R.levelOf(was.good) > 15);
});

test('coming back is noticed once, and the shortest job comes first', () => {
  const S = make(); day(S, START); assert.equal(R.comeBack(S, '2027-01-04'), false);
  assert.equal(R.comeBack(S, '2027-01-20'), true); assert.equal(R.comeBack(S, '2027-01-20'), false); assert.equal(R.comeBack(S, '2027-01-21'), false);
  assert.equal(R.pick(S, '2027-01-20').id, 'dust');
});

test('other apps tick once; a tick taken back stays back; nothing outside the dates', () => {
  const S = make(), f = [{ auto: 'gym', date: '2027-01-02' }, { auto: 'gym', date: '2026-12-30' }, { auto: 'italian', date: '2027-01-09' }];
  assert.equal(R.applyFinds(S, f, '2027-01-03').length, 1); assert.equal(R.earned(S), 90);
  R.tick(S, 'gym', '2027-01-02'); assert.equal(R.applyFinds(S, f, '2027-01-03').length, 0);
  fill(S, 'italian', '2027-01-09'); const p = R.earned(S); R.applyFinds(S, f, '2027-01-09'); assert.equal(R.earned(S), p, 'never paid twice');
});

test('a backup comes back exactly, and rubbish is refused or cleaned', () => {
  const S = make(); for (let i = 0; i < 20; i++) day(S, R.add(START, i), ALL); S.bought.push({ id: 'b1', name: 'Cap', eur: 0, pts: 250, date: START, decor: 'cap' });
  const back = R.clean(JSON.parse(JSON.stringify(S)));
  assert.deepEqual([R.tally(back), R.earned(back), R.purse(back), back.lists, back.won], [R.tally(S), R.earned(S), R.purse(S), S.lists, S.won]);
  assert.deepEqual(R.clean(JSON.parse(JSON.stringify(back))), back);
  for (const bad of [null, {}, { v: 2 }, { v: 1, start: 'x', tasks: [] }, []]) assert.equal(R.clean(bad), null);
  const odd = R.clean({ v: 1, start: START, tasks: [{ id: 'a"><img>', kind: 'daily' }, { id: 'ok', kind: 'daily', grade: '"><script>', icon: '<b>' }] });
  assert.deepEqual(odd.tasks.map((t) => [t.id, t.grade, t.icon]), [['ok', 'bronze', 'star']]);
});
test('nothing earned is lost by changing tasks or tapping Bad day', () => {
  const S = R.create('2027-01-04'), gym = S.tasks.find((t) => t.id === 'gym'), pts = () => R.purse(S);
  for (const d of ['2027-01-04', '2027-01-05', '2027-01-06']) R.tick(S, 'gym', d);
  const had = pts(); gym.week = 1; R.tick(S, 'gym', '2027-01-07'); assert.equal(pts(), had);
  const d = '2027-01-08'; for (const id of ['am', 'kitchen', 'italian', 'read']) R.tick(S, id, d); assert.equal(S.days[d].good, 'full');
  R.saveTask(S, { name: 'New', icon: 'sun', grade: 'bronze', kind: 'daily', part: 1, count: 1 }, d, 'n9'); R.setMin(S, d, true); R.setMin(S, d, false);
  R.tick(S, 'water', d); R.tick(S, 'water', d, { less: true }); assert.equal(S.days[d].good, 'full');
  R.tick(S, 'read', d); assert.equal(S.days[d].good, '');
});
test('cents add up, a missing task does no harm, a removed one comes back', () => {
  const S = R.create('2027-01-04'); S.bought.push({ id: 'b1', name: 'x', eur: 24.35, pts: 1, date: '2027-01-05' }); assert.equal(R.money(S, '2027-01-05'), 15.65);
  R.tick(S, 'am', '2027-01-04'); const raw = JSON.parse(JSON.stringify(S)); raw.days['2027-01-04'].tray.push({ id: 'ghost', c: 1, mini: '' }); assert.ok(!R.clean(raw).days['2027-01-04'].tray.some((t) => t.id === 'ghost'));
  R.removeTask(S, 'read', '2027-01-05'); assert.equal(R.removed(S)[0].id, 'read'); R.bringBack(S, 'read', '2027-01-05'); assert.equal(R.removed(S).length, 0); assert.equal(R.task(S, 'read').feed, 'tree');
});

test('a later start date: practice first, then a clean start that keeps the tasks', () => {
  const S = make('2026-12-26'); assert.equal(R.setStart(S, '2027-01-01', '2026-12-26'), 'later'); assert.equal(S.plan, '2027-01-01');
  assert.equal(R.clean(JSON.parse(JSON.stringify(S))).plan, '2027-01-01', 'survives saving');
  for (let i = 0; i < 6; i++) day(S, R.add('2026-12-26', i));
  const job = R.live(S, 'job')[0]; fill(S, job.id, '2026-12-29'); S.bought.push({ id: 'b1', name: 'x', eur: 5, pts: 10, date: '2026-12-29' }); R.task(S, 'read').name = 'My name';
  R.restart(S, S.plan); assert.ok(!('plan' in S)); assert.equal(S.start, '2027-01-01'); assert.equal(S.firstMonth, '2027-01');
  assert.deepEqual([R.earned(S), R.purse(S), R.goodDays(S), S.bought.length, Object.keys(S.won).length], [0, 0, 0, 0, 0]);
  assert.equal(R.task(S, 'read').name, 'My name'); assert.equal(R.lastDone(S, R.task(S, job.id)), '2026-12-29', 'a job that was done stays done');
  assert.equal(R.money(S, '2027-01-01'), 40); assert.ok(R.ensureMonth(S, '2027-01-01').length); assert.equal(R.tick(S, 'am', '2026-12-31'), null);
  const first = R.live(S, 'job').filter((t) => !t.last).map((t) => t.first); assert.ok(first.filter((d) => d === '2027-01-01').length === 1, 'jobs do not all come on the first day'); assert.ok(first.every((d) => d >= '2027-01-01'));
  day(S, '2027-01-01'); assert.equal(R.goodDays(S), 1);
});

test('start date today, earlier, or the same', () => {
  const S = make('2027-01-05'); day(S, '2027-01-05'); day(S, '2027-01-06'); const pts = R.earned(S);
  assert.equal(R.setStart(S, '2027-01-04', '2027-01-06'), 'back'); assert.equal(R.earned(S), pts); assert.ok(R.tick(S, 'am', '2027-01-04'));
  assert.equal(R.setStart(S, '2027-01-06', '2027-01-06'), 'clean'); assert.equal(R.goodDays(S), 1, 'today is kept'); assert.deepEqual(Object.keys(S.days), ['2027-01-06']);
  R.setStart(S, '2027-02-01', '2027-01-06'); assert.equal(R.setStart(S, '2027-01-06', '2027-01-06'), 'same'); assert.ok(!S.plan); assert.equal(R.goodDays(S), 1);
});

test('a postcard shows a month as it was, and later days do not change it', () => {
  const S = make('2027-01-01'); assert.deepEqual(R.cards(S, '2027-01-20'), []);
  for (let i = 0; i < 40; i++) day(S, R.add('2027-01-01', i));
  assert.deepEqual(R.cards(S, '2027-01-31'), []); assert.deepEqual(R.cards(S, '2027-02-09'), ['2027-01']);
  const c = R.card(S, '2027-01'); assert.deepEqual([c.good, c.n.good, c.done, c.n.lake, c.top.times], [31, 31, 124, 31, 31]);
  assert.ok(c.trophies > 0); for (let i = 40; i < 70; i++) day(S, R.add('2027-01-01', i)); assert.deepEqual(R.card(S, '2027-01'), c);
  assert.equal(R.card(S, '2027-02').n.good, 59); S.card = '2027-01'; S.world = 'Quassù'; const back = R.clean(JSON.parse(JSON.stringify(S))); assert.deepEqual([back.card, back.world, back.world2], ['2027-01', 'Quassù', undefined]);
});
