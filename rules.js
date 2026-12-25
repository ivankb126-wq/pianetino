// The rules. No screen and no storage: everything works on plain values, so node can test it.
// One promise runs through all of it: a day that is saved never changes because of a later change to the tasks.
(function (root) {
  'use strict';
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const POINTS = { bronze: 15, silver: 30, gold: 90, platinum: 300 };
  const KINDS = ['daily', 'job', 'goal', 'once'];
  const STEPS = [1, 7, 25, 60, 120, 200];
  const LEVELS = [0, 3, 7, 12, 20, 30, 42, 55, 70, 85, 100, 118, 136, 154, 172, 190, 210, 230, 250, 275, 300, 320, 340, 360];
  const SLOTS = 7, MAX_SLOTS = 9, PER_SLOT = 30, MINI_CAP = 8, DAY_ENDS = 4, BREAK = 4;

  // ---------- Dates ----------
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const toDate = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const add = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return iso(d); };
  const gap = (a, b) => Math.round((toDate(b) - toDate(a)) / 864e5);
  const wd = (s) => (toDate(s).getDay() + 6) % 7;
  const monthOf = (s) => s.slice(0, 7);
  const monthName = (s) => MONTHS[+s.slice(5, 7) - 1];
  const daysIn = (s) => new Date(+s.slice(0, 4), +s.slice(5, 7), 0).getDate();
  const nextMonth = (m) => monthOf(add(`${m}-28`, 5));
  /** The day a moment belongs to. A day ends at 4:00, so brushing after midnight counts for the evening before. */
  const dayAt = (ms) => { const d = new Date(ms); if (d.getHours() < DAY_ENDS) d.setDate(d.getDate() - 1); return iso(d); };

  // ---------- Starting ----------
  const T = (id, name, icon, grade, kind, more) => ({ id, name, icon, grade, kind, ...more });
  const firstTasks = () => [
    T('am', 'Morning teeth', 'tooth', 'bronze', 'daily', { part: 0, mini: 'Just the brush', hint: 'Brush, flosser', feed: 'daisy' }),
    T('water', 'Water', 'drop', 'bronze', 'daily', { part: 1, count: 6, unit: 'glasses', feed: 'lake' }),
    T('kitchen', 'Kitchen reset', 'pan', 'silver', 'daily', { part: 1, mini: 'Just the sink', hint: '10 min', feed: 'veg' }),
    T('italian', 'Italian', 'chat', 'silver', 'daily', { part: 1, hint: '20 min', feed: 'piazza', auto: 'italian' }),
    T('read', 'Read 10 pages', 'book', 'silver', 'daily', { part: 2, feed: 'tree' }),
    T('pm', 'Evening teeth', 'moon', 'bronze', 'daily', { part: 2, mini: 'Just the brush', hint: 'Brush, flosser', feed: 'star' }),
    T('bed', 'In bed by 00:30', 'bed', 'silver', 'daily', { part: 2, feed: 'lamp' }),
    T('vacuum', 'Vacuum the floors', 'vacuum', 'silver', 'job', { every: 7, mins: 20 }),
    T('laundry', 'A load of laundry', 'shirt', 'silver', 'job', { every: 7, mins: 15 }),
    T('sheets', 'Change and wash the sheets', 'sheets', 'silver', 'job', { every: 14, mins: 15 }),
    T('hob', 'Clean the hob and oven', 'stove', 'silver', 'job', { every: 7, mins: 20 }),
    T('room', 'Tidy your room', 'broom', 'silver', 'job', { every: 7, mins: 20 }),
    T('bath', 'Clean the bathroom', 'bath', 'gold', 'job', { every: 7, mins: 35 }),
    T('dust', 'Dust the shelves', 'feather', 'bronze', 'job', { every: 14, mins: 10 }),
    T('fridge', 'Clean out the fridge', 'fridge', 'gold', 'job', { every: 30, mins: 30 }),
    T('windows', 'Wash the windows', 'window', 'gold', 'job', { every: 60, mins: 60 }),
    T('gym', 'Workout', 'weight', 'gold', 'goal', { week: 3, feed: 'peak', auto: 'gym' }),
    T('cook', 'Cook a proper meal', 'plate', 'silver', 'goal', { week: 4, feed: 'mill', auto: 'cook' }),
  ];
  const firstRewards = () => [
    { id: 'r1', name: 'Gaming evening, until bedtime', eur: 0, pts: 150 },
    { id: 'r2', name: 'Coffee and cake out', eur: 5, pts: 500 },
    { id: 'r3', name: 'Cinema ticket', eur: 8, pts: 800 },
    { id: 'r4', name: 'A game from the PlayStation sale', eur: 20, pts: 2000 },
    { id: 'r5', name: 'Something new to wear', eur: 30, pts: 3000 },
    { id: 'r6', name: 'A new full-price game', eur: 80, pts: 8000 },
  ];
  /** A month with fewer than ten days left is a warm-up: no trophy list and no money limit yet. */
  /** Trophies and money start this month, or next month when hardly any of it is left. */
  const firstFor = (d) => (daysIn(monthOf(d)) - +d.slice(8) + 1 < 10 ? nextMonth(monthOf(d)) : monthOf(d));
  function create(today, { pet = 'Pip', limit = 40, tasks = firstTasks(), rewards = firstRewards() } = {}) {
    const firstMonth = firstFor(today);
    // Spread the first round of home jobs over the first weeks instead of putting all of them on day 1.
    tasks.filter((t) => t.kind === 'job').forEach((t, i) => { t.first = add(today, i); });
    return { v: 1, start: today, firstMonth, pet, look: 'felt', limits: { [firstMonth]: limit }, tasks, rewards, days: {}, won: {}, lists: {}, hand: {}, bought: [], later: {}, backs: [], seen: {}, nightOff: '', backed: '' };
  }

  // ---------- Tasks and days ----------
  const task = (S, id) => S.tasks.find((t) => t.id === id);
  const live = (S, kind) => S.tasks.filter((t) => t.kind === kind && !t.gone);
  const dailies = (S) => live(S, 'daily').sort((a, b) => a.part - b.part);
  const snapshot = (S) => dailies(S).map((t) => ({ id: t.id, c: t.count || 1, mini: t.mini || '' }));
  /** The tray of a day: saved with the day, or today's tasks when nothing is saved yet. */
  const tray = (S, d) => (S.days[d] ? S.days[d].tray : snapshot(S));
  const entry = (S, id, d) => (S.days[d] && S.days[d].done[id]) || null;
  const ok = (S, id, d) => { const e = entry(S, id, d); return !!e && e.ok; };
  const openDay = (S, d) => (S.days[d] ??= { tray: snapshot(S), done: {}, min: false, good: '', full: false });
  const need = (n) => Math.max(1, Math.floor(n * 2 / 3));
  const progress = (S, d) => { const t = tray(S, d); return { n: t.filter((x) => ok(S, x.id, d)).length, of: t.length, need: need(t.length) }; };
  /** Good or full once reached stays, unless a tick is taken back. */
  function judge(S, d, untick) {
    const x = S.days[d]; if (!x) return;
    const { n, of } = progress(S, d), minis = x.tray.filter((t) => t.mini);
    const full = of > 0 && n === of, good = n > 0 && n >= need(of) ? 'full' : x.min && minis.length && minis.every((t) => ok(S, t.id, d)) ? 'mini' : '';
    x.full = full || (!untick && x.full);
    x.good = good === 'full' || untick ? good : x.good || good;
  }
  const goodDays = (S) => Object.values(S.days).filter((x) => x.good).length;
  const slots = (S) => Math.min(MAX_SLOTS, SLOTS + Math.floor(goodDays(S) / PER_SLOT));
  const week = (d) => { const m = add(d, -wd(d)); return Array.from({ length: 7 }, (_, i) => add(m, i)); };
  const weekCount = (S, id, d) => week(d).filter((x) => ok(S, id, x)).length;

  /** One tap. `less` takes one back, `fill` completes it at once. Returns what happened, or null. */
  function tick(S, id, d, { less = false, fill = false } = {}) {
    const t = task(S, id); if (!t || d < S.start) return null;
    const x = openDay(S, d), slot = x.tray.find((y) => y.id === id), c = (slot && slot.c) || (t.kind === 'daily' && t.count) || 1, old = x.done[id], n = old ? old.n : 0;
    const next = less ? n - 1 : fill ? c : c > 1 ? Math.min(c, n + 1) : n ? 0 : 1;
    if (next === n) return null;
    const w = old && old.w ? old.w : POINTS[t.grade];
    if (next <= 0) delete x.done[id];
    else x.done[id] = { n: next, c, ok: next >= c, w, p: next >= c && t.kind !== 'goal' ? w : 0, f: t.kind === 'job' ? 'house' : t.feed || 'wild', k: t.kind };
    if (t.kind === 'goal') payWeek(S, t, d);
    judge(S, d, !!slot && !!old && old.ok && !(x.done[id] && x.done[id].ok));
    const e = x.done[id];
    return { up: next > n, finished: next > n && !!e && e.ok, p: e ? e.p : 0 };
  }
  /** A weekly goal pays for its first days of the week, up to the weekly number. */
  function payWeek(S, t, d) { const es = week(d).map((x) => entry(S, t.id, x)).filter((e) => e && e.ok); let left = t.week - es.filter((e) => e.p).length; for (const e of es) if (!e.p && left > 0) { e.p = e.w; left--; } }

  function setMin(S, d, on) { openDay(S, d).min = on; judge(S, d, !on && S.days[d].good === 'mini'); }

  /** Adding, changing or removing a task. Today's tray follows; earlier days keep theirs. */
  function followToday(S, today) {
    const x = S.days[today]; if (!x) return;
    const now = snapshot(S);
    x.tray = now.map((t) => { const e = x.done[t.id]; return e ? { ...t, c: e.c } : t; });
    judge(S, today, false);
  }
  function saveTask(S, draft, today, id) {
    const old = draft.id && task(S, draft.id), t = { ...draft };
    if (t.kind !== 'daily') { delete t.count; delete t.mini; }
    if (old && old.kind === t.kind) Object.assign(old, t, { count: t.count, mini: t.mini });
    else {
      // Another rhythm is another task: the old one keeps its history, the new one starts clean.
      if (old) { old.gone = true; if (t.kind === 'job') delete t.feed; }
      delete t.last; delete t.gone;
      S.tasks.push({ ...t, id, first: t.kind === 'job' && t.first > today ? t.first : today });
    }
    followToday(S, today);
  }
  /** Tasks that were removed, newest first, unless one with the same name is back already. */
  const removed = (S) => S.tasks.filter((t) => t.gone && !S.tasks.some((k) => !k.gone && k.name === t.name)).reverse();
  function bringBack(S, id, today) { delete task(S, id).gone; followToday(S, today); }
  function removeTask(S, id, today) { task(S, id).gone = true; followToday(S, today); }

  // ---------- Home jobs ----------
  const lastDone = (S, t, before) => [...Object.keys(S.days).filter((d) => ok(S, t.id, d)), ...(t.last ? [t.last] : [])].filter((d) => !before || d < before).sort().pop() || null;
  const dueOn = (S, t) => { const l = lastDone(S, t); return l ? add(l, t.every) : t.first || S.start; };
  const byDue = (due) => (a, b) => due(a).localeCompare(due(b)) || (a.mins || 20) - (b.mins || 20);
  /** The job a day gets. On the first day back it is the shortest one. */
  function pick(S, d) {
    const list = live(S, 'job').filter((t) => !ok(S, t.id, d) && dueOn(S, t) <= d && !(S.later[d] || []).includes(t.id));
    return list.sort(S.backs.includes(d) ? (a, b) => (a.mins || 20) - (b.mins || 20) : byDue((t) => dueOn(S, t)))[0] || null;
  }
  function schedule(S, today, days) {
    const due = Object.fromEntries(live(S, 'job').map((t) => [t.id, dueOn(S, t)])), out = {};
    for (let i = 0; i < days; i++) {
      const d = add(today, i), done = i ? null : live(S, 'job').find((t) => ok(S, t.id, d));
      const t = done || (i ? live(S, 'job').filter((x) => due[x.id] <= d).sort(byDue((x) => due[x.id]))[0] : pick(S, d));
      if (t) { out[d] = t; if (!done) due[t.id] = add(d, t.every); }
    }
    return out;
  }
  /** One home job that fits the minutes someone has. Nothing that was done just now. */
  function fits(S, today, mins, skip = []) {
    return live(S, 'job').filter((t) => (t.mins || 20) <= mins && !ok(S, t.id, today) && !skip.includes(t.id) && gap(today, dueOn(S, t)) <= Math.min(7, t.every / 2)).sort(byDue((t) => dueOn(S, t)))[0] || null;
  }
  /** The next first day of a month, for jobs that belong to a season. */
  const nextFirst = (today, month) => { const y = +today.slice(0, 4), d = `-${String(month).padStart(2, '0')}-01`; return `${y}${d}` >= today ? `${y}${d}` : `${y + 1}${d}`; };
  const jobLoad = (S) => live(S, 'job').reduce((n, t) => n + 7 / t.every, 0);

  // ---------- Coming back ----------
  const lastActive = (S, before) => Object.keys(S.days).filter((d) => d < before && Object.keys(S.days[d].done).length).sort().pop() || null;
  /** After four or more empty days something small has grown on the planet. */
  function comeBack(S, today) {
    const l = lastActive(S, today);
    if (!l || gap(l, today) <= BREAK || S.backs.includes(today) || S.backs.some((b) => b > l)) return false;
    S.backs.push(today); return true;
  }

  // ---------- Trophies ----------
  const TITLES = { am: 'Fresh start', water: 'Still water', kitchen: 'Sink zero', italian: 'Buongiorno', read: 'Page turner', pm: 'Night sky', bed: 'Lights out' };
  const PLAYFUL = [
    ['Pack up Santa', 'Help put Christmas away'], ['Secret Valentine', 'Do someone else\'s chore and say nothing'], ['Easter egg', 'Help with the Easter food'], ['New game plus', 'Do a home job you have never done'],
    ['Open world', 'Go somewhere you have never been'], ['Boss fight', 'Do the thing you have put off the longest'], ['Beach episode', 'Spend an afternoon outside'], ['Side quest', 'Help someone who did not ask'],
    ['Fresh save file', 'Sort one drawer or cupboard'], ['Secret recipe', 'Cook something for the first time'], ['Co-op mode', 'Do a job together with someone at home'], ['Wrapped up', 'Have the presents ready before the 20th'],
  ];
  /** Ten trophies made from the tasks there are when the month begins. They stay the same for the whole month. */
  function makeList(S, month) {
    const total = daysIn(month), from = month === monthOf(S.start) ? +S.start.slice(8) : 1, len = total - from + 1, part = (n) => Math.max(1, Math.round(n * len / 31));
    const no = (+month.slice(0, 4) * 12 + +month.slice(5, 7) - 1), out = [], put = (id, title, text, grade, icon, goal, type, more) => out.push({ id, title, text, grade, icon, goal, type, ...more });
    if (month === S.firstMonth) put('first', 'First coin', 'Tick off one thing', 'bronze', 'star', 1, 'any');
    put('full', 'Full tray', 'Every daily task on one day', 'bronze', 'tray', 1, 'full');
    const mine = dailies(S), order = ['pm', 'read', 'water', 'italian', 'bed', 'kitchen', 'am'], rank = (t) => (order.indexOf(t.id) + 1 || 99);
    mine.sort((a, b) => rank(a) - rank(b));
    const shift = month === S.firstMonth ? 0 : (no * 4) % (mine.length || 1), chosen = [...mine.slice(shift), ...mine.slice(0, shift)].slice(0, 4);
    for (const t of chosen) put(`t-${t.id}`, TITLES[t.id] || `Regular: ${t.name}`, t.name, t.grade === 'bronze' ? 'bronze' : 'silver', t.icon, part(t.id === 'water' ? 15 : t.id === 'read' ? 10 : t.grade === 'bronze' ? 16 : 12), 'day', { task: t.id });
    const goals = live(S, 'goal'), g = goals.length && (goals.find((t) => t.id === 'gym' && no % 2 === 0) || goals[no % goals.length]);
    if (g) put(`g-${g.id}`, g.id === 'gym' ? 'Strong month' : g.id === 'cook' ? 'Chef of the house' : `Regular: ${g.name}`, g.name, 'silver', g.icon, part(Math.round(g.week * 31 / 7 * .55)), 'goal', { task: g.id });
    const jobs = live(S, 'job'), some = jobs.filter((t) => t.every <= 14 && t.every > 1), j = month !== S.firstMonth && some.length && some[no % some.length];
    if (j) put(`j-${j.id}`, `Mission: ${j.name}`, 'Do it at least once', 'silver', j.icon, 1, 'one', { task: j.id });
    if (jobs.length) put('house', 'House in order', 'Home jobs', 'gold', 'home', Math.max(1, Math.min(part(12), Math.round(jobLoad(S) * len / 7 * .5))), 'jobs');
    put('good', `${part(20)} good days`, 'Have a good day', 'gold', 'sun', part(20), 'good');
    const [title, text] = PLAYFUL[+month.slice(5, 7) - 1];
    put('hand', title, text, 'bronze', 'gift', 1, 'hand');
    return out;
  }
  function ensureMonth(S, today) { const m = monthOf(today); if (m >= S.firstMonth && !S.lists[m]) S.lists[m] = makeList(S, m); return S.lists[m] || null; }
  const inMonth = (S, m) => Object.keys(S.days).filter((d) => monthOf(d) === m);
  function have(S, m, t) {
    const ds = inMonth(S, m), all = (f) => ds.reduce((n, d) => n + Object.values(S.days[d].done).filter(f).length, 0);
    const n = { any: () => all(() => true), full: () => ds.filter((d) => S.days[d].full).length, day: () => ds.filter((d) => ok(S, t.task, d)).length, jobs: () => all((e) => e.ok && e.k === 'job'),
      good: () => ds.filter((d) => S.days[d].good === 'full').length + Math.min(MINI_CAP, ds.filter((d) => S.days[d].good === 'mini').length), hand: () => (S.hand[`${m}:${t.id}`] ? 1 : 0) };
    return Math.min(t.goal, (n[t.type] || n.day)());
  }
  /** Platinum forgives one trophy, whichever the month did not allow, but never the good days. */
  function month(S, m) {
    const list = (S.lists[m] || []).map((t) => { const h = have(S, m, t), won = !!S.won[`${m}:${t.id}`]; return { ...t, have: h, won, done: won || h >= t.goal }; });
    const good = list.find((t) => t.type === 'good'), goal = list.length > 5 ? list.length - 1 : list.length, n = list.filter((t) => t.done).length, won = !!S.won[`${m}:plat`];
    return { list, plat: { id: 'plat', title: `${monthName(m)} platinum`, grade: 'platinum', icon: 'cup', have: Math.min(n, goal), goal, done: won || (goal > 0 && n >= goal && (!good || good.done)), won } };
  }
  /** Writes down new trophies. Only taking back a tick can take one back. */
  function award(S, m, untick) {
    const fresh = [], put = (t) => { const k = `${m}:${t.id}`; if (t.done && !S.won[k]) { S.won[k] = POINTS[t.grade]; fresh.push(t); } else if (untick && S.won[k] && t.have < t.goal) delete S.won[k]; };
    month(S, m).list.forEach(put); put(month(S, m).plat);
    return fresh;
  }
  /** How many whole days can still be missed with the platinum in reach. Below zero: out of reach. */
  function spare(S, m, today) {
    const { list, plat } = month(S, m), open = list.filter((t) => !t.done), wanted = plat.goal - (list.length - open.length);
    const slackOf = (t) => {
      const now = { any: 0, one: 0, hand: 0, full: 0, day: ok(S, t.task, today), goal: ok(S, t.task, today), good: !!(S.days[today] && S.days[today].good), jobs: S.days[today] && Object.values(S.days[today].done).some((e) => e.k === 'job') }[t.type];
      const gone = t.task && (!task(S, t.task) || task(S, t.task).gone), left = daysIn(m) - +today.slice(8) + 1 - (now ? 1 : 0), miss = t.goal - t.have;
      if (gone) return -1;
      if (t.type === 'hand') return left;
      if (t.type !== 'goal') return left - miss;
      // A weekly goal cannot be caught up in one go: no more than its weekly number in each week.
      const g = task(S, t.task); let can = 0;
      for (let d = today; monthOf(d) === m; d = add(week(d)[6], 1)) can += Math.min(week(d).filter((x) => x >= today && monthOf(x) === m && !ok(S, t.task, x)).length, Math.max(0, g.week - (week(d).includes(today) ? weekCount(S, t.task, d) : 0)));
      return can < miss ? -1 : left - miss;
    };
    const good = open.find((t) => t.type === 'good'), slack = open.map(slackOf).sort((a, b) => b - a), rest = wanted > 0 ? slack[wanted - 1] : daysIn(m) - +today.slice(8);
    return good ? Math.min(rest, slackOf(good)) : rest;
  }

  // ---------- Points and money ----------
  const earned = (S) => Object.values(S.days).reduce((n, x) => n + Object.values(x.done).reduce((m, e) => m + e.p, 0), 0) + Object.values(S.won).reduce((a, b) => a + b, 0);
  const purse = (S) => earned(S) - S.bought.reduce((n, b) => n + b.pts, 0);
  const limitAt = (S, m) => S.limits[Object.keys(S.limits).filter((k) => k <= m).sort().pop()] ?? 0;
  /** A changed limit counts from this month on; months that have passed keep theirs. */
  function setLimit(S, n, today) { S.limits[monthOf(today) < S.firstMonth ? S.firstMonth : monthOf(today)] = n; }
  function money(S, today) { let sum = 0; for (let m = S.firstMonth; m <= monthOf(today); m = nextMonth(m)) sum += limitAt(S, m); return Math.round((sum - S.bought.reduce((n, b) => n + b.eur, 0)) * 100) / 100; }
  const canGet = (S, r, today) => purse(S) >= r.pts && (r.eur === 0 || money(S, today) >= r.eur);
  /** The month in which the money limit covers a price, or null within three years. */
  function coveredIn(S, eur, today) { let left = money(S, today), m = monthOf(today); for (let i = 0; i < 36; i++) { if (left >= eur) return m; m = nextMonth(m); left += m >= S.firstMonth ? limitAt(S, m) : 0; } return null; }

  // ---------- The planet ----------
  const FEEDS = ['house', 'lake', 'tree', 'piazza', 'mill', 'peak', 'wild', 'veg', 'daisy', 'star', 'lamp'];
  /** How often each thing was fed. It only counts what is written down, so it never shrinks when tasks change. */
  function tally(S) {
    const n = Object.fromEntries(FEEDS.map((k) => [k, 0]));
    for (const x of Object.values(S.days)) for (const e of Object.values(x.done)) if (e.ok) n[FEEDS.includes(e.f) ? e.f : 'wild']++;
    return { ...n, good: goodDays(S), moons: Object.keys(S.won).filter((k) => k.endsWith(':plat')).length, backs: S.backs.length };
  }
  const stage = (n) => STEPS.filter((x) => n >= x).length;
  const levelOf = (n) => LEVELS.filter((x) => n >= x).length;

  // ---------- Postcards ----------
  /** Months that are over and had something ticked in them. */
  const cards = (S, today) => [...new Set(Object.keys(S.days).filter((d) => monthOf(d) < monthOf(today) && Object.values(S.days[d].done).some((e) => e.ok)).map(monthOf))].sort();
  /** How things stood at the end of a month, and what was done in it. Worked out from the days, so nothing extra is saved. */
  function card(S, m) {
    const upTo = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => k.slice(0, 7) <= m)), ds = inMonth(S, m), sum = {};
    let done = 0, jobs = 0; for (const d of ds) for (const [id, e] of Object.entries(S.days[d].done)) if (e.ok) { done++; if (e.k === 'job') jobs++; else sum[id] = (sum[id] || 0) + 1; }
    const top = Object.entries(sum).sort((a, b) => b[1] - a[1])[0];
    return { m, n: tally({ ...S, days: upTo(S.days), won: upTo(S.won), backs: S.backs.filter((d) => monthOf(d) <= m) }), good: ds.filter((d) => S.days[d].good).length, done, jobs, trophies: Object.keys(S.won).filter((k) => k.startsWith(`${m}:`)).length, top: top ? { id: top[0], times: top[1] } : null };
  }

  // ---------- The start date ----------
  /** Makes `date` the first day. Tasks, rewards, name and colours stay; ticks, points, trophies and purchases from before it go. */
  function restart(S, date) {
    // Home jobs and one-time goals that were really done stay done, so they do not all come back on the first day.
    for (const t of S.tasks) if (t.kind === 'job' || t.kind === 'once') { const l = lastDone(S, t, date); if (l) t.last = l; }
    S.tasks.filter((t) => t.kind === 'job' && !t.gone && !t.last).sort((a, b) => (a.first || '').localeCompare(b.first || '')).forEach((t, i) => { const d = add(date, i); if (!(t.first > d)) t.first = d; });
    const from = (o, day = (k) => k) => Object.fromEntries(Object.entries(o).filter(([k]) => day(k) >= date)), limit = limitAt(S, S.firstMonth > monthOf(date) ? S.firstMonth : monthOf(date));
    Object.assign(S, { start: date, firstMonth: firstFor(date), days: from(S.days), later: from(S.later), seen: from(S.seen, (k) => k.split(':').pop()), won: {}, lists: {}, hand: {}, bought: [], backs: [], nightOff: '' });
    S.limits = { [S.firstMonth]: limit }; delete S.plan; delete S.card;
  }
  /** What a chosen start date does: later (the clean start waits for that day), back (only opens earlier days), clean (starts over now), or same. */
  const startKind = (S, date, today) => (date > today ? 'later' : date === S.start ? 'same' : date < S.start ? 'back' : 'clean');
  function setStart(S, date, today) {
    const kind = startKind(S, date, today); delete S.plan;
    if (kind === 'later') S.plan = date; else if (kind === 'back') S.start = date; else if (kind === 'clean') restart(S, date);
    return kind;
  }

  // ---------- Things that tick themselves ----------
  /** `finds` is what the other apps say: [{ auto: 'gym', date }]. Each find counts once, so a tick taken back stays back. */
  function applyFinds(S, finds, today) {
    const did = [];
    for (const { auto, date } of finds) {
      const k = `${auto}:${date}`, t = S.tasks.find((x) => x.auto === auto && !x.gone);
      if (!t || S.seen[k] || !(date >= S.start && date <= today)) continue;
      S.seen[k] = 1;
      if (!ok(S, t.id, date)) { const r = tick(S, t.id, date, { fill: true }); if (r) did.push({ t, date, p: r.p }); }
    }
    return did;
  }

  // ---------- Backup ----------
  const isDay = (s) => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s), isMonth = (s) => typeof s === 'string' && /^\d{4}-\d\d$/.test(s);
  const numb = (x, d = 0) => (Number.isFinite(+x) ? +x : d), text = (x, n = 60) => String(x ?? '').slice(0, n), obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), arr = (x) => (Array.isArray(x) ? x : []);
  const word = (x, d) => (typeof x === 'string' && /^[a-z0-9]+$/i.test(x) ? x : d), grade = (x) => (POINTS[x] ? x : 'bronze');
  /** Checks saved or restored data piece by piece. Returns null when it is not ours. */
  function clean(o) {
    if (!o || o.v !== 1 || !isDay(o.start) || !Array.isArray(o.tasks)) return null;
    const S = { ...create(o.start, { tasks: [], rewards: [] }), firstMonth: isMonth(o.firstMonth) ? o.firstMonth : monthOf(o.start), pet: text(o.pet, 14) || 'Pip', look: word(o.look, 'felt'), nightOff: isDay(o.nightOff) ? o.nightOff : '', backed: isDay(o.backed) ? o.backed : '' };
    S.tasks = o.tasks.filter((t) => t && word(t.id) && KINDS.includes(t.kind)).map((t) => {
      const x = { id: String(t.id), name: text(t.name) || 'Task', icon: word(t.icon, 'star'), grade: grade(t.grade), kind: t.kind };
      if (t.kind === 'daily') Object.assign(x, { part: Math.min(2, Math.max(0, numb(t.part, 1))), count: Math.min(20, Math.max(1, Math.round(numb(t.count, 1)))), mini: text(t.mini, 30) });
      if (t.kind === 'job') x.every = Math.max(1, Math.round(numb(t.every, 7)));
      if (t.kind === 'goal') x.week = Math.min(7, Math.max(1, Math.round(numb(t.week, 1))));
      for (const k of ['unit', 'hint']) if (t[k]) x[k] = text(t[k], 20);
      for (const k of ['feed', 'auto']) if (word(t[k])) x[k] = t[k];
      for (const k of ['first', 'last']) if (isDay(t[k])) x[k] = t[k];
      if (numb(t.mins)) x.mins = numb(t.mins); if (t.gone) x.gone = true;
      if (t.other && isDay(t.other.on)) x.other = { on: t.other.on, was: isDay(t.other.was) ? t.other.was : '' };
      return x;
    });
    S.rewards = arr(o.rewards).filter((r) => r && word(r.id)).map((r) => ({ id: String(r.id), name: text(r.name) || 'Reward', eur: Math.max(0, numb(r.eur)), pts: Math.max(1, Math.round(numb(r.pts, 100))) }));
    S.bought = arr(o.bought).filter((b) => b && word(b.id) && isDay(b.date)).map((b) => ({ id: String(b.id), name: text(b.name), eur: Math.max(0, numb(b.eur)), pts: Math.max(0, numb(b.pts)), date: b.date, ...(word(b.decor) ? { decor: b.decor } : {}) }));
    for (const [d, x] of Object.entries(obj(o.days))) if (isDay(d) && x) {
      const done = {}; for (const [id, e] of Object.entries(obj(x.done))) if (word(id) && e) done[id] = { n: numb(e.n, 1), c: numb(e.c, 1), ok: !!e.ok, w: numb(e.w), p: numb(e.p), f: word(e.f, 'wild'), k: KINDS.includes(e.k) ? e.k : 'daily' };
      S.days[d] = { tray: arr(x.tray).filter((t) => t && S.tasks.some((k) => k.id === t.id)).map((t) => ({ id: String(t.id), c: numb(t.c, 1), mini: text(t.mini, 30) })), done, min: !!x.min, good: ['full', 'mini'].includes(x.good) ? x.good : '', full: !!x.full };
    }
    for (const [k, n] of Object.entries(obj(o.limits))) if (isMonth(k)) S.limits[k] = Math.max(0, numb(n));
    for (const [k, n] of Object.entries(obj(o.won))) if (/^\d{4}-\d\d:[\w-]+$/.test(k)) S.won[k] = numb(n);
    for (const [k, n] of Object.entries(obj(o.hand))) if (n) S.hand[k] = 1;
    for (const [k, n] of Object.entries(obj(o.seen))) if (n) S.seen[k] = 1;
    for (const [m, l] of Object.entries(obj(o.lists))) if (isMonth(m)) S.lists[m] = arr(l).filter((t) => t && /^[\w-]+$/.test(t.id)).map((t) => ({ id: t.id, title: text(t.title, 80), text: text(t.text, 80), grade: grade(t.grade), icon: word(t.icon, 'star'), goal: Math.max(1, numb(t.goal, 1)), type: word(t.type, 'day'), ...(word(t.task) ? { task: t.task } : {}) }));
    for (const [d, l] of Object.entries(obj(o.later))) if (isDay(d)) S.later[d] = arr(l).map(String);
    if (isDay(o.plan)) S.plan = o.plan; if (isMonth(o.card)) S.card = o.card; for (const k of ['world', 'world2']) if (o[k]) S[k] = text(o[k], 14); S.backs = arr(o.backs).filter(isDay); if (S.rewards.some((r) => r.id === o.pin)) S.pin = o.pin;
    return S;
  }

  root.Rules = { DAYS, MONTHS, POINTS, STEPS, LEVELS, SLOTS, MAX_SLOTS, PER_SLOT, MINI_CAP, iso, toDate, add, gap, wd, monthOf, monthName, daysIn, nextMonth, dayAt, firstTasks, firstRewards, create, cards, card, restart, startKind, setStart, task, live, dailies, tray, entry, ok, openDay, need, progress, judge, goodDays, slots, week, weekCount, tick, setMin, followToday, saveTask, removeTask, removed, bringBack, lastDone, dueOn, pick, schedule, fits, nextFirst, jobLoad, lastActive, comeBack, makeList, ensureMonth, month, award, spare, earned, purse, limitAt, setLimit, money, canGet, coveredIn, tally, stage, levelOf, applyFinds, clean };
})(globalThis);
