'use strict';
const R = window.Rules, G = window.Planet, W = window.Worlds, T = window.Words, A = window.Apps, I = window.Icons;
const $ = (q) => document.querySelector(q);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const num = (n) => Math.round(n).toLocaleString('en-US');
const eur = (n) => `€${Number.isInteger(n) ? n : n.toFixed(2)}`;
const many = (n, one, more) => `${n} ${n === 1 ? one : more}`;
const copy = (x) => JSON.parse(JSON.stringify(x));
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const svg = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n] || I.star}</svg>`;
const coin = (grade, icon, on, p = 0, cls = '') => `<span class="coin ${grade} ${on ? 'on' : ''} ${cls}" style="--p:${p}">${svg(icon)}</span>`;
const PICK = ['sun', 'tooth', 'moon', 'drop', 'pan', 'plate', 'chat', 'book', 'weight', 'bed', 'sheets', 'vacuum', 'bath', 'shirt', 'broom', 'bin', 'fridge', 'window', 'feather', 'stove', 'coffee', 'pad', 'bag', 'phone', 'leaf', 'coins', 'list', 'doc', 'heart', 'star', 'cup', 'home', 'sofa', 'gift', 'pen'];

// ---------- Saved on this phone ----------
const KEY = 'pianetino', TRY = !/\.github\.io$/.test(location.hostname);
const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
let canSave = true, raw = null, S = null, older = null, shift = TRY ? Number(get(`${KEY}-shift`)) || 0 : 0;
function put(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } }
function pull() {
  const now = get(KEY); if (!now || now === raw) return;
  raw = now;
  try { S = R.clean(JSON.parse(now)); } catch { S = null; }
  if (S) return;
  put(`${KEY}-unreadable`, now); // Put aside, never thrown away.
  try { older = R.clean(JSON.parse(get(`${KEY}-copy`))); } catch { older = null; }
}
function save() {
  if (!S) return;
  const text = JSON.stringify(S); canSave = put(KEY, text); if (canSave) raw = text;
}
const now = () => Date.now() + shift * 864e5;
let today = R.dayAt(now());
pull();
/** A second copy, once a day, for when the first one cannot be read. */
function keepCopy() { if (S && raw && get(`${KEY}-copied`) !== today && put(`${KEY}-copy`, raw)) put(`${KEY}-copied`, today); }

// ---------- State of the screen ----------
let tab = 'today', back = 0, editing = false, sheet = null, draft = null, popped = null, queue = [], timer, opener = null, spin = 0, ideas = false, few = null, seen = '', where = '', zoom = '', peek = 0, has = {}, apps = {}, start = null, held = false, holdTimer;
const viewDay = () => R.add(today, -back);
const shortDay = (d) => `${+d.slice(8)} ${R.monthName(d).slice(0, 3)}`;
const longDay = (d) => `${+d.slice(8)} ${R.monthName(d)}${d.slice(0, 4) === today.slice(0, 4) || R.gap(today, d) < 60 && d > today ? '' : ` ${d.slice(0, 4)}`}`;
const soon = (d) => { const n = R.gap(today, d); return n < -6 ? `ready since ${shortDay(d)}` : n < 0 ? `ready since ${R.DAYS[R.wd(d)]}` : n === 0 ? 'today' : n === 1 ? 'tomorrow' : n < 7 ? R.DAYS[R.wd(d)] : shortDay(d); };
const rhythm = (n) => ({ 1: 'every day', 7: 'every week', 14: 'every 2 weeks', 30: 'every month', 45: 'every 6 weeks', 60: 'every 2 months', 90: 'every 3 months', 180: 'twice a year', 365: 'once a year' }[n] || `every ${n} days`);
const LOOKS = [['felt', 'Green felt'], ['velvet', 'Velvet'], ['sea', 'Deep sea'], ['coffee', 'Coffee'], ['night', 'Night'], ['day', 'Daylight'], ['blossom', 'Blossom']];
const APP = { gym: 'Rep Coach', cook: 'Pantry Planner', italian: 'Binario' };
const pop = (id) => popped && popped.id === id;
const plus = (id) => (pop(id) && popped.p ? `<span class="float">+${popped.p}</span>` : '');

// ---------- Today ----------
const minis = (d) => R.tray(S, d).filter((x) => x.mini);
function slot(x, d) {
  const t = R.task(S, x.id), e = R.entry(S, x.id, d), n = e ? e.n : 0, on = R.ok(S, x.id, d), low = S.days[d] && S.days[d].min;
  const line = x.c > 1 ? `${n} of ${x.c}${t.unit ? ` ${esc(t.unit)}` : ''}` : low && x.mini ? esc(x.mini) : esc(t.hint || '');
  return `<div class="slot ${pop(t.id) ? 'drop' : ''}"><button class="hit" data-k="t-${t.id}" ${editing ? `data-edit="${t.id}"` : `data-tick="${t.id}" ${x.c > 1 ? 'data-hold' : ''} aria-pressed="${on}"`}>${plus(t.id)}${coin(t.grade, t.icon, on, n / x.c * 100)}<b>${esc(t.name)}</b>${line ? `<small>${line}</small>` : ''}${editing ? `<span class="pen">${svg('pen')}</span>` : ''}</button>${x.c > 1 && n && !editing ? `<button class="minus" data-less="${t.id}" data-k="l-${t.id}" aria-label="One less ${esc(t.name)}"><span>−</span></button>` : ''}</div>`;
}
function jobCard(t, d) {
  const on = R.ok(S, t.id, d), last = R.lastDone(S, t, d);
  return `<div class="card ${pop(t.id) ? 'drop' : ''}"><button class="hitcoin" data-tick="${t.id}" data-k="t-${t.id}" aria-pressed="${on}" aria-label="${esc(t.name)}">${plus(t.id)}${coin(t.grade, t.icon, on)}</button><div class="grow"><b>${esc(t.name)}</b><small>${on ? `Done. Back ${soon(R.add(d, t.every))}.` : `${t.mins ? `About ${t.mins} min. ` : ''}${last ? `Last done ${many(R.gap(last, d), 'day', 'days')} ago.` : ''}`}</small>${on || back ? '' : `<span class="pair"><button class="link" data-later="${t.id}" data-k="later">Not today</button><button class="link" data-other="${t.id}" data-k="other">Someone else did it</button></span>`}</div></div>`;
}
/** The one reward they are saving for. */
function pinned() {
  const r = S.pin && S.rewards.find((x) => x.id === S.pin); if (!r) return '';
  const p = R.purse(S), ok = R.canGet(S, r, today);
  return `<button class="pin" data-tab="shop" data-k="pin"><span class="grow"><b>${esc(r.name)}</b><span class="meter"><i style="width:${Math.min(100, Math.max(0, p / r.pts * 100))}%"></i></span></span><span class="when">${ok ? 'Ready' : p < r.pts ? `${num(r.pts - p)} to go` : 'Waits for the limit'}</span></button>`;
}
/** Evening tasks that are often only ticked the next morning. */
function lastNight() {
  const d = R.add(today, -1), h = new Date(now()).getHours(); if (back || d < S.start || S.nightOff === today || h < 4 || h >= 14) return '';
  const open = R.tray(S, d).filter((x) => { const t = R.task(S, x.id); return t && t.part === 2 && !R.ok(S, x.id, d); });
  if (!open.length || (S.days[d] && S.days[d].min && !open.some((x) => x.mini))) return '';
  return `<div class="night"><div class="h2row"><b>Last night</b><button class="link" data-nightoff data-k="nightoff">Not done</button></div><div class="chips">${open.map((x) => { const t = R.task(S, x.id); return `<button data-night="${t.id}" data-k="n-${t.id}">${coin(t.grade, t.icon, false, 0, 'sm')}${esc(t.name)}</button>`; }).join('')}</div></div>`;
}
function todayView() {
  const d = viewDay(), x = S.days[d], low = !!(x && x.min), all = R.tray(S, d), p = R.progress(S, d), shown = low ? all.filter((y) => y.mini || R.ok(S, y.id, d)) : all, m = G.mood(S, d);
  const word = x && x.full ? '<b>Tray full.</b>' : x && x.good ? `<b>That is a good day.</b> ${low ? '' : `${p.n} of ${p.of} done`}` : low ? 'Just these, and it counts as a good day.' : `<b>${p.n} of ${p.of} done${p.need > p.n ? ',' : ''}</b> ${p.need > p.n ? `${p.need - p.n} more for a good day` : ''}`;
  const jobs = R.live(S, 'job').filter((t) => R.ok(S, t.id, d)), next = R.pick(S, d), others = R.live(S, 'job').filter((t) => t.other && t.other.on === d), up = Object.entries(R.schedule(S, today, 40)).find(([y]) => y > today);
  const goals = [...R.live(S, 'goal'), ...R.live(S, 'once').filter((t) => { const l = R.lastDone(S, t); return !l || l === d; })], cols = shown.length + (editing ? 1 : 0) > 6 ? 4 : 3;
  return `<div class="head"><h1>${R.DAYS[R.wd(d)]} ${shortDay(d)}</h1><button class="purse" data-tab="shop" data-k="purse" aria-label="${num(R.purse(S))} points, open the shop">${coin('gold', 'star', true, 0, 'sm')}${num(R.purse(S))}</button></div>
  <div class="head"><div class="${today > S.start ? 'seg' : 'one'}" style="flex:1">${today > S.start ? `<button data-back="1" data-k="back-1" aria-pressed="${back === 1}">Yesterday</button><button data-back="0" data-k="back-0" aria-pressed="${back === 0}">Today</button>` : `Your first day`}</div><button class="icon" style="margin-top:14px" data-open="settings" data-k="gear" aria-label="Settings">${svg('gear')}</button></div>${S.plan && !back ? `<p class="center"><button class="link" data-open="begin" data-k="begin">Practice until ${longDay(S.plan)}</button></p>` : ''}
  <section class="tray with" aria-label="Daily tasks"><button class="scene" data-tab="planet" data-k="scene" aria-label="${esc(S.pet)} ${G.SAYS[m]} Open the planet">${G.globe(S, d, { near: true, jump: !!popped })}<span class="says"><b>${esc(S.pet)}</b> ${G.SAYS[m]}</span></button>${lastNight()}
  <div class="state"><span>${editing ? 'Tap a task to change it.' : word}</span>${back ? '' : `<button class="link" style="margin:-8px 0" data-editing data-k="editing">${editing ? 'Done' : 'Edit'}</button>`}</div>
  <div class="slots c${cols}">${shown.map((y) => slot(y, d)).join('')}${editing || !all.length ? `<div class="slot"><button class="hit" data-new="daily" data-k="new">${coin('gold', 'plus', false)}<b>Add a task</b></button></div>` : ''}</div>
  ${editing || (x && x.full) || !minis(d).length ? '' : `<div class="foot"><button class="link" data-min data-k="min">${low ? 'Back to the full day' : 'Bad day? Do the minimum'}</button></div>`}</section>
  ${back || editing ? '' : appsRow()}${back ? '' : newCard()}${back ? '' : pinned()}${!back && R.gap(S.start, today) < 3 && all.some((y) => y.c > 1) ? '<p class="note">Tap water once for each glass, or hold it to fill it at once.</p>' : ''}
  ${!back && S.backs.includes(today) ? `<p class="note"><b>Welcome back.</b> ${esc(S.pet)} slept well, and mushrooms grew on your planet while you were away. Nothing was lost. The shortest home job comes first today.</p>` : ''}
  ${!back && today === S.start && get(PAST) ? '<p class="note"><b>This is the real start.</b> The practice days are put aside. You can find them in Settings, under Start date.</p>' : ''}
  ${low ? '<p class="note">Home jobs and goals can wait. Nothing you have is lost, and tomorrow is a normal day again.</p>' : ''}
  ${low && !jobs.length ? '' : `<h2>Home job ${back ? 'of the day' : 'for today'}</h2>${jobs.map((t) => jobCard(t, d)).join('')}${others.map((t) => `<div class="card"><span class="grow"><b>${esc(t.name)}</b><small>Someone else did it. Back ${soon(R.dueOn(S, t))}.</small></span><button class="link" data-mine="${t.id}" data-k="mine">Take back</button></div>`).join('')}${!jobs.length && next && !low ? jobCard(next, d) : ''}${!jobs.length && !next && !others.length ? `<p class="note">Nothing at home needs doing${back ? '' : ' today'}.${up && !back ? ` Next is: ${esc(up[1].name)}, ${soon(up[0])}.` : ''}</p>` : ''}`}
  ${low ? '' : `<div class="h2row"><h2>Goals</h2><button class="link" data-new="goal" data-k="newgoal">Add</button></div>${goals.map((t) => { const on = R.ok(S, t.id, d), w = t.kind === 'goal' ? R.weekCount(S, t.id, d) : 0; return `<div class="card ${pop(t.id) ? 'drop' : ''}"><button class="hitcoin" data-tick="${t.id}" data-k="t-${t.id}" aria-pressed="${on}" aria-label="${esc(t.name)}">${plus(t.id)}<span style="--s:58px;display:block">${coin(t.grade, t.icon, on)}</span></button><button class="grow" style="text-align:left" data-edit="${t.id}" data-k="e-${t.id}"><b>${esc(t.name)}</b><small>${t.kind === 'goal' ? `${w} of ${t.week} this week${t.auto && apps[t.auto] === 'found' ? `, from ${APP[t.auto]}` : ''}` : 'Once'}</small>${t.kind === 'goal' ? `<span class="pips">${Array.from({ length: t.week }, (_, i) => `<i class="${i < w ? 'on' : ''}"></i>`).join('')}</span>` : ''}</button></div>`; }).join('') || '<p class="note">No goals yet.</p>'}`}`;
}

// ---------- The other apps ----------
/** Notes of the one-time move. Kept apart from the ticks, so a backup or a clean start does not touch them. */
const OVER = `${KEY}-over`;
let over = (() => { try { const o = JSON.parse(get(OVER)); return o && o.from && o.ok ? o : null; } catch { return null; } })() || { from: {}, ok: {}, hide: false };
let atApp = ''; // The one that is unfolded in the guide.
const saveOver = () => put(OVER, JSON.stringify(over));
const appLink = (a, inner, more = '') => `<a href="${more ? a.settings : a.href}" data-app="${a.id}" data-k="app-${a.id}" ${more}>${inner}</a>`;
const appsRow = () => `<nav class="apps" aria-label="My apps">${A.map((a) => appLink(a, `<img src="${a.icon}" alt="" width="50" height="50">${a.short}`)).join('')}</nav>${over.hide ? '' : '<p class="center"><button class="link" data-open="over" data-k="over">Bring your apps over</button></p>'}`;
function overSheet() {
  const days = Object.keys(S.days).length, next = A.find((a) => !over.ok[a.id] && over.from[a.id] !== 'no'), all = !next && A.some((a) => over.ok[a.id]);
  const one = (a) => {
    const from = over.from[a.id], done = over.ok[a.id], state = done ? 'Checked' : from === 'no' ? 'Not used' : has[a.id] ? 'Has data here' : 'Empty here';
    const steps = `<ol><li>${from === 'week' ? `Open the <b>Week</b> icon, and open ${a.name} from there.` : `Open the <b>old ${a.name} icon</b> on your Home Screen, not the one in Pianetino.`} Go to ${a.where} and tap <b>${a.out}</b>. Pick Save to Files.${from === 'week' ? ' Do this even if you have an older file. That one misses everything since then.' : ''}</li>
      <li>Come back to the Pianetino icon and ${appLink(a, `open ${a.name} here`, 'data-guide')}. ${a.first || ''} Tap <b>${a.into}</b> and choose the file with today’s date. ${a.adds ? 'It adds to what is there and removes nothing. So if you have ticks in both places, you can bring both.' : has[a.id] ? `<b>Careful:</b> ${a.name} already has data in this icon, and loading a backup replaces it.` : 'It replaces what is there, and here it is still empty.'}</li>
      <li>See if ${a.look} ${/ and |ticks/.test(a.look) ? 'are' : 'is'} there. ${a.note || ''}</li></ol><button class="btn ${done ? '' : 'main'} wide" data-over="${a.id}" data-k="ok-${a.id}">${done ? 'Not checked after all' : 'It is all there'}</button>`;
    return `<details class="group over" ${(atApp ? a.id === atApp : a === next) ? 'open' : ''}><summary><img src="${a.icon}" alt="" width="34" height="34"><b>${a.name}</b><span class="${done ? 'yes' : ''}">${state}</span></summary><div class="in"><p><b>Where is your newest ${a.newest}?</b></p><div class="chips">${[['own', 'Its own icon'], ['week', 'Opened from Week'], ['no', 'I don’t use it']].map(([v, n]) => `<button data-from="${a.id}" data-v="${v}" data-k="from-${a.id}-${v}" aria-pressed="${from === v}">${n}</button>`).join('')}</div>${!from ? `<p class="sub">Not sure? Open both and see which one has the newest.${a.adds ? '' : ' If each has something the other misses, stop and ask Claude first.'}</p>` : from === 'no' ? '<p class="sub">Fine. Nothing to do.</p>' : steps}</div></details>`;
  };
  return `<h2>Bring your apps over</h2><p style="margin-top:8px"><b>You don’t have to.</b> Pianetino works on its own, and you can tick everything by hand.</p>
  <p class="sub">With your apps in here, one icon opens everything, and workouts, cooked meals and Italian lessons tick themselves. Every icon on an iPhone keeps its own data, so each app starts empty here until you copy its data over, once.</p>
  <h3>Your ticks in Pianetino</h3><p class="sub">This icon has ${many(days, 'day', 'days')} with ticks. They stay, there is nothing to do.</p>
  <details class="group over"><summary><b>I ticked somewhere else too</b></summary><div class="in"><p class="sub">For example in Safari, or in Pianetino opened from Week. In that place go to Settings and tap <b>Export backup</b>. Then come back here, go to Settings and tap <b>Import backup</b>. It replaces the ${many(days, 'day', 'days')} here, so only do it if the other place has more.</p></div></details>
  <h3>Your other apps, one at a time</h3><p class="sub">Bring one, check it, then do the next.</p>${A.map(one).join('')}
  <h3>${all ? 'All checked. Last thing' : 'When everything is checked'}</h3><p class="sub">Open your apps only from here from then on. <b>Keep the old icons and the Week icon for two more weeks.</b> Deleting an icon also deletes the data in it. Workouts, meals and lessons since your start date tick themselves, and nothing you already ticked counts twice.</p>
  <div class="acts"><button class="btn" data-hideover data-k="hideover">${over.hide ? 'Show it on Today' : 'Hide it from Today'}</button><button class="btn main" data-close>Close</button></div>`;
}

// ---------- Postcards ----------
/** The two planets carry the names someone gave them. */
const world = (ocean) => (ocean ? S.world2 || 'the new planet' : S.world || 'our planet');
const monthYear = (m) => `${R.monthName(`${m}-01`)} ${m.slice(0, 4)}`;
/** On Today from the 1st until it was opened. */
function newCard() {
  const m = R.cards(S, today).pop(); if (!m || S.card >= m || m !== R.monthOf(R.add(`${R.monthOf(today)}-01`, -1))) return '';
  return `<button class="card mail" data-card="${m}" data-k="card"><span class="stamp" aria-hidden="true">${svg('globe')}</span><span class="grow"><b>A postcard from ${R.monthName(`${m}-01`)}</b><small>${esc(S.pet)} sent it. Tap to read.</small></span></button>`;
}
function album() {
  const all = R.cards(S, today).reverse();
  return `<h2>Postcards</h2>${all.length ? `<div class="rows">${all.map((m) => { const c = R.card(S, m), p = W.place(W.newest(c.n.good)); return `<button class="row" data-card="${m}" data-k="card-${m}"><span class="stamp" aria-hidden="true">${svg(p.icon)}</span><span class="grow"><b>${monthYear(m)}</b><small>${p.ages[Math.floor(W.ageOf(p, c.n.good))]}, ${many(c.good, 'good day', 'good days')}</small></span></button>`; }).join('')}</div>` : `<p class="note">${esc(S.pet)} sends one on the 1st of every month, with a picture of how it looked and what you did.</p>`}`;
}
function cardSheet() {
  const c = R.card(S, draft.m), id = W.newest(c.n.good), p = W.place(id), a = Math.floor(W.ageOf(p, c.n.good)), all = R.cards(S, today), i = all.indexOf(draft.m), t = c.top && R.task(S, c.top.id);
  const go = (m, way, name) => `<button class="icon" data-card="${m || ''}" data-k="card-${way}" aria-label="${name}" ${m ? '' : 'disabled'}>${way === 'a' ? '‹' : '›'}</button>`, fact = (n, one, more) => `<div><b>${num(n)}</b>${n === 1 ? one : more}</div>`;
  return `<div class="head"><h2>${monthYear(draft.m)}</h2><span class="pair">${go(all[i - 1], 'a', 'Postcard before')}${go(all[i + 1], 'b', 'Next postcard')}</span></div>
  <article class="postcard"><div class="picture" data-place="${id}">${W.draw(id, c.n)}<p class="greet"><small>Greetings from</small>${id === 'inside' ? `inside ${esc(world())}` : id === 'space' ? 'space' : esc(world(id === 'ocean'))}</p></div>
  <div class="back"><p class="hand">${T.CARDS[id][a]}${t ? ` Most often you did: ${esc(t.name)}, ${many(c.top.times, 'time', 'times')}.` : ''}<b>${esc(S.pet)}</b></p><span class="stamp big" aria-hidden="true">${svg(p.icon)}<i>${R.monthName(`${c.m}-01`).slice(0, 3)}</i></span></div>
  <div class="facts">${fact(c.good, 'good day', 'good days')}${fact(c.done, 'tick', 'ticks')}${fact(c.jobs, 'home job', 'home jobs')}${fact(c.trophies, 'trophy', 'trophies')}</div></article>
  <div class="acts"><button class="btn main" data-close>Close</button></div>`;
}

// ---------- Planet ----------
/** The story: inside the planet, the village on it, the planet, space, and a new planet. Each one opens with good days. */
function planetView() {
  const from = peek ? sample(peek) : S, n = R.tally(from), id = where || W.newest(n.good), p = W.place(id), way = zoom; zoom = '';
  const top = `<div class="head"><h1>${id === 'planet' && S.world ? esc(S.world) : id === 'ocean' && S.world2 && W.isOpen(p, n.good) ? esc(S.world2) : id === 'planet' || W.isOpen(p, n.good) ? p.title : p.name}</h1><button class="btn" data-open="pet" data-k="pet">Names</button></div>
  <div class="seg places" role="group" aria-label="Places">${W.PLACES.map((x) => { const on = W.isOpen(x, n.good); return `<button data-where="${x.id}" data-k="where-${x.id}" aria-pressed="${x.id === id}" ${on ? '' : `aria-label="${x.name}, not open yet"`}>${on ? '' : svg('lock')}${x.id === 'town' && n.good >= x.marks[3] ? 'Town' : x.name}</button>`; }).join('')}</div>`;
  const tryOut = TRY ? `<p class="sub center" style="margin-top:14px">Only while trying it out: look ahead</p><div class="chips peek">${[[0, 'Today'], [14, '2 weeks'], [60, '2 months'], [150, '5 months'], [270, '9 months'], [420, '14 months']].map(([d, t]) => `<button data-peek="${d}" data-k="peek-${d}" aria-pressed="${peek === d}">${t}</button>`).join('')}</div>` : '';
  if (id === 'planet') return top + tryOut + globeView(from, n, way);
  if (!W.isOpen(p, n.good)) return `${top}${tryOut}<div class="picture shut ${way}">${W.draw(id, { ...n, good: 0 })}<div class="soon"><span style="--s:64px">${coin('gold', 'lock', false)}</span><b>Opens in ${many(p.marks[0] - n.good, 'good day', 'good days')}</b><p>${p.tease}</p></div></div>`;
  const a = Math.floor(W.ageOf(p, n.good)), next = p.marks[a + 1], makes = W.KEYS.map((k) => [k, W.row(id, k[0], n)]);
  return `${top}${tryOut}<div class="picture ${way}" data-place="${id}">${W.draw(id, n)}</div>
  <p class="level">${p.ages[a]}</p><p class="sub center">${next ? `${p.ages[a + 1]} in ${many(next - n.good, 'good day', 'good days')}.` : 'This place is complete.'}</p><p class="center"><button class="link" data-hello data-k="hello">Say hello</button></p>
  <h2>What makes it grow</h2><div class="rows">${makes.map(([[k, name, icon], r]) => `<button class="row" data-hop="${k}" data-k="hop-${k}"><span style="--s:44px">${coin('gold', icon, r.have > 0)}</span><span class="grow"><b>${p.makes[k]}</b><small>From ${k === 'wild' ? 'tasks you add yourself' : k === 'bed' ? 'being in bed on time' : name === 'Italian' ? name : name.toLowerCase()}</small><span class="pips">${Array.from({ length: 6 }, (_, i) => `<i class="${i < Math.ceil(r.have / r.all * 6) ? 'on' : ''}"></i>`).join('')}</span></span><span class="when">${r.done ? 'All here' : r.wait ? 'Later' : `${r.to} to go`}</span></button>`).join('')}</div>
  <p class="note">Tap a row to see where it is. ${makes.some(([, r]) => r.wait) ? 'Later means it comes with more good days. ' : ''}Nothing here ever shrinks, breaks or gets sad.${id === 'ocean' ? ' The green dot in the sky is home.' : ''}</p>`;
}
function globeView(S, n, way) {
  const l = R.levelOf(n.good), next = R.LEVELS[l], row = (c, name, small, when, a = '') => `<${a ? 'button' : 'div'} class="row" ${a}><span style="--s:44px">${c}</span><span class="grow"><b>${name}</b><small>${small}</small></span>${when ? `<span class="when">${when}</span>` : ''}</${a ? 'button' : 'div'}>`;
  return `<div class="globe ${way}" id="globe" data-place="planet">${G.globe(S, today, { spin })}</div>
  <p class="level">Level ${l}</p><p class="sub center">${next !== undefined ? `${G.levelNew(l + 1)} in ${many(next - n.good, 'good day', 'good days')}. ` : 'The highest level. '}Drag to turn it.</p><p class="center"><button class="link" data-hello data-k="hello">Say hello</button></p>
  <h2>What makes it grow</h2><div class="rows">${G.THINGS.map(([k, name, icon, by]) => { const s = R.stage(n[k]), to = R.STEPS[s]; return `<button class="row" data-turn="${k}" data-k="turn-${k}"><span style="--s:44px">${coin('gold', icon, s > 0)}</span><span class="grow"><b>${name}</b><small>From ${by}</small><span class="pips">${R.STEPS.map((_, i) => `<i class="${i < s ? 'on' : ''}"></i>`).join('')}</span></span><span class="when">${to ? `${to - n[k]} to go` : 'Full size'}</span></button>`; }).join('')}
  ${row(coin('bronze', 'tooth', n.daisy > 0), 'Daisies and stars', 'One for each morning and each evening brush')}${row(coin('silver', 'bed', n.lamp > 0), 'Lanterns', 'One for every five nights in bed on time')}${row(coin('platinum', 'cup', n.moons > 0), 'Moons', 'One for each platinum', String(n.moons))}${n.backs ? row(coin('bronze', 'leaf', true), 'Mushrooms', 'They grow while you are away', String(n.backs)) : ''}</div>
  <p class="note">Nothing here ever shrinks, breaks or gets sad. After a break, ${esc(S.pet)} is just asleep.</p>`;
}

// ---------- Home jobs ----------
/** For a free moment: one job that fits, chosen by the app. */
function spareCard() {
  const t = few && R.fits(S, today, few.mins, few.skip);
  return `<section class="money few"><b>Got a few minutes?</b><p class="sub">The app picks one job that fits.</p><div class="chips">${[10, 20, 40].map((n) => `<button data-few="${n}" data-k="few-${n}" aria-pressed="${!!few && few.mins === n}">${n} min</button>`).join('')}</div>${!few ? '' : t ? `<div class="pickd"><button class="hitcoin" data-now="${t.id}" data-k="now" aria-label="Done: ${esc(t.name)}">${coin(t.grade, t.icon, false)}</button><span class="grow"><b>${esc(t.name)}</b><small>${t.mins ? `About ${t.mins} min. ` : ''}Tap the coin when it is done.</small><button class="link" data-another="${t.id}" data-k="another">Another one</button></span></div>` : `<p class="sub">${few.skip.length ? 'That was all of them.' : 'Nothing at home fits right now.'} Enjoy the break.</p>`}</section>`;
}
function homeView() {
  const plan = R.schedule(S, today, 90), load = R.jobLoad(S);
  const jobs = R.live(S, 'job').map((t) => { const done = R.ok(S, t.id, today); return { t, done, when: Object.keys(plan).find((d) => plan[d].id === t.id && !(done && d === today)) || R.dueOn(S, t) }; }).sort((a, b) => a.when.localeCompare(b.when));
  return `<div class="head"><h1>Home jobs</h1><button class="btn main" data-new="job" data-k="newjob">Add a job</button></div><p class="sub">One a day at most. Do it late and the next one moves too, so they never pile up.</p>
  ${spareCard()}
  <h2>Next two weeks</h2><div class="strip" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => { const d = R.add(today, i), t = plan[d]; return `<div class="${i ? '' : 'now'}">${R.DAYS[R.wd(d)].slice(0, 3)}<b>${+d.slice(8)}</b>${t ? svg(t.icon) : ''}</div>`; }).join('')}</div>
  <p class="note">${load > 7 ? `These jobs need about ${Math.round(load)} days a week, more than there are. Give some a longer rhythm.` : `Together these take about ${Math.round(load)} days out of 7.${load > 6 ? ' That is nearly full.' : ''}`}</p>
  <h2>All jobs</h2><div class="rows">${jobs.map(({ t, done, when }) => `<button class="row" data-edit="${t.id}" data-k="e-${t.id}"><span style="--s:44px">${coin(t.grade, t.icon, done)}</span><span class="grow"><b>${esc(t.name)}</b><small>${cap(rhythm(t.every))}${t.mins ? `, ${t.mins} min` : ''}</small></span><span class="when">${done ? 'Done today' : cap(soon(when))}</span></button>`).join('') || '<p class="sub" style="padding:10px 0">No home jobs yet.</p>'}</div>`;
}

// ---------- Trophies ----------
/** A look back: one square for each day. Empty days are just sky. */
function daysView() {
  const m = seen || R.monthOf(today), first = `${m}-01`, prev = R.monthOf(R.add(first, -1)), ds = Array.from({ length: R.daysIn(m) }, (_, i) => R.add(first, i)), of = (d) => S.days[d], did = (d) => (of(d) ? Object.values(of(d).done).filter((e) => e.ok).length : 0);
  const good = ds.filter((d) => of(d) && of(d).good).length, all = ds.reduce((n, d) => n + did(d), 0);
  return `<div class="h2row"><h2>${R.monthName(first)} ${m.slice(0, 4)}</h2><span class="pair"><button class="icon" data-seen="${prev}" data-k="seen-a" aria-label="Month before" ${prev < R.monthOf(S.start) ? 'disabled' : ''}>‹</button><button class="icon" data-seen="${R.nextMonth(m)}" data-k="seen-b" aria-label="Month after" ${m >= R.monthOf(today) ? 'disabled' : ''}>›</button></span></div>
  <p class="sub">${many(good, 'good day', 'good days')}, ${many(all, 'thing', 'things')} done.</p><div class="cal">${Array.from({ length: R.wd(first) }, () => '<i class="gap"></i>').join('')}${ds.map((d) => { const x = of(d), k = !x || !did(d) ? '' : x.full ? 'full' : x.good ? 'good' : 'some'; return `<span class="${k} ${d === today ? 'now' : ''}" role="img" aria-label="${+d.slice(8)}, ${k === 'full' ? 'everything done' : k === 'good' ? 'good day' : k ? `${did(d)} done` : 'nothing written down'}">${+d.slice(8)}</span>`; }).join('')}</div>
  <p class="keys"><span><i class="some"></i>Something</span><span><i class="good"></i>Good day</span><span><i class="full"></i>Everything</span></p>`;
}
function trophyView() {
  const m = R.monthOf(today), y = m.slice(0, 4);
  const shelf = `<h2>Platinum shelf ${y}</h2><section class="tray" style="margin:0;padding:16px 8px"><div class="year">${R.MONTHS.map((n, i) => { const k = `${y}-${String(i + 1).padStart(2, '0')}`; return `<div class="${k === m ? 'now' : ''}">${coin('platinum', 'cup', !!S.won[`${k}:plat`])}${n.slice(0, 3)}</div>`; }).join('')}</div></section>`;
  if (!S.lists[m]) return `<h1>Trophies</h1><section class="hero">${coin('platinum', 'cup', false)}<h2 class="plat">Warming up</h2><p class="sub">Your first trophy list starts on 1 ${R.monthName(`${S.firstMonth}-01`)}. Until then every tick already counts for points and for the planet.</p></section>${daysView()}${album()}${shelf}`;
  // On the first of a month yesterday can still be ticked, so last month's list stays open that day.
  const pm = R.monthOf(R.add(today, -1)), open = pm !== m && S.lists[pm] ? R.month(S, pm).list.filter((t) => t.type === 'hand') : [];
  const last = open.length ? `<h2>${R.monthName(`${pm}-01`)}, last chance today</h2><div class="rows">${open.map((t) => `<button class="row" data-hand="${t.id}" data-m="${pm}" data-k="hand-last" aria-pressed="${t.done}"><span style="--s:46px">${coin(t.grade, t.icon, t.done)}</span><span class="grow"><b>${esc(t.title)}</b><small>${esc(t.text)}</small></span></button>`).join('')}</div>` : '';
  const { list, plat } = R.month(S, m), n = R.spare(S, m, today), sorted = [...list].sort((a, b) => (a.done - b.done) || (b.have / b.goal - a.have / a.goal));
  const line = (t) => `<span style="--s:46px">${coin(t.grade, t.icon, t.done)}</span><span class="grow"><b>${esc(t.title)}</b><small>${esc(t.text)}${t.goal > 1 && t.type !== 'good' ? `, ${t.goal} ${{ goal: 'times', jobs: 'done' }[t.type] || 'days'}` : ''}${t.type === 'hand' && !t.done ? '. Tap when it is done.' : ''}</small>${t.done || t.goal === 1 ? '' : `<span class="meter ${t.grade}"><i style="width:${t.have / t.goal * 100}%"></i></span>`}</span><span class="when">${t.done ? `+${R.POINTS[t.grade]}` : t.goal === 1 ? '' : `${t.have} of ${t.goal}`}</span>`;
  return `<h1>${R.monthName(today)} trophies</h1><section class="hero">${coin('platinum', 'cup', plat.done, Math.min(100, plat.have / plat.goal * 100))}<h2 class="plat">${plat.title}</h2><p class="sub">${plat.done ? 'Yours. It stands on the shelf for good.' : `${Math.min(plat.have, plat.goal)} of ${plat.goal} trophies. ${n >= 0 ? `You can still miss ${many(n, 'whole day', 'whole days')} and get it.` : `Out of reach this month. The others still count, and ${R.monthName(`${R.nextMonth(m)}-01`)} starts a new list.`}`}</p>${plat.done ? '' : '<p class="sub small">One trophy may stay open, but not the good days.</p>'}</section>
  <h2>This month</h2><div class="rows">${sorted.map((t) => (t.type === 'hand' ? `<button class="row" data-hand="${t.id}" data-m="${m}" data-k="hand" aria-pressed="${t.done}">${line(t)}</button>` : `<div class="row">${line(t)}</div>`)).join('')}</div>${last}${daysView()}${album()}${shelf}`;
}

// ---------- Shop ----------
function shopView() {
  const pts = R.purse(S), m = R.money(S, today), limit = R.limitAt(S, R.monthOf(today) < S.firstMonth ? S.firstMonth : R.monthOf(today)), warm = R.monthOf(today) < S.firstMonth;
  const wait = (r) => { if (pts < r.pts) return `${num(r.pts - pts)} points to go`; const c = R.coveredIn(S, r.eur, today); return c ? `Your money limit covers it in ${R.monthName(`${c}-01`)}` : 'Over your money limit'; };
  return `<div class="head"><h1>Shop</h1><button class="btn main" data-reward="new" data-k="newreward">Add a reward</button></div>
  <section class="money"><p class="big">${num(pts)} <span>points</span></p>${pts < 0 ? '<p class="sub">Below zero because a tick was taken back after buying.</p>' : ''}<p class="sub">${warm ? `Money rewards start in ${R.monthName(`${S.firstMonth}-01`)}, with ${eur(limit)} a month.` : `${m >= 0 ? `${eur(m)} left to spend` : `${eur(-m)} over the limit`}. Your limit is ${eur(limit)} a month, and what you don't use carries over.`}</p><button class="link" data-open="limit" data-k="limit">Change the limit</button></section>
  <h2>Rewards</h2>${[...S.rewards].sort((a, b) => a.pts - b.pts).map((r) => { const ok = R.canGet(S, r, today); return `<div class="card"><button class="grow" style="text-align:left" data-reward="${r.id}" data-k="r-${r.id}"><b>${esc(r.name)}</b><small class="price">${num(r.pts)} points, ${r.eur ? eur(r.eur) : 'free'}</small>${ok ? '' : `<span class="meter"><i style="width:${Math.min(100, Math.max(0, pts / r.pts * 100))}%"></i></span><small>${wait(r)}</small>`}</button>${ok ? `<button class="btn main" data-buy="${r.id}" data-k="buy-${r.id}" aria-label="Get ${esc(r.name)}">Get it</button>` : ''}</div>`; }).join('') || '<p class="note">Add the first thing you want to earn.</p>'}
  <h2>For your planet</h2><p class="sub under">Only points, no money.</p>${G.DECOR.map(([id, n, p]) => { const has = S.bought.some((b) => b.decor === id); return `<div class="card"><svg class="world thumb" viewBox="-18 -28 36 34" aria-hidden="true">${id === 'lights' ? G.DRAW.house(3) : ''}${G.DRAW[id]()}</svg><span class="grow"><b>${n}</b><small>${has ? 'On your planet' : `${num(p)} points`}</small></span>${has ? '' : `<button class="btn main" data-decor="${id}" data-k="decor-${id}" aria-label="Get ${n}" ${pts < p ? 'disabled' : ''}>Get it</button>`}</div>`; }).join('')}
  <h2>Already yours</h2>${S.bought.length ? `<div class="rows">${[...S.bought].reverse().map((b) => `<div class="row"><span class="grow"><b>${esc(b.name)}</b><small>${shortDay(b.date)}, ${num(b.pts)} points${b.eur ? `, ${eur(b.eur)}` : ''}</small></span><button class="link" data-return="${b.id}" data-k="ret-${b.id}" aria-label="Give back ${esc(b.name)}">Give back</button></div>`).join('')}</div>` : '<p class="note">Nothing yet.</p>'}`;
}

// ---------- First start ----------
function startView() {
  start ??= { pet: 'Pip', limit: '40', off: {}, date: today };
  const list = (kind) => R.firstTasks().filter((t) => t.kind === kind).map((t) => `<label class="row"><span style="--s:40px">${coin(t.grade, t.icon, !start.off[t.id])}</span><span class="grow"><b>${esc(t.name)}</b><small>${kind === 'job' ? cap(rhythm(t.every)) : kind === 'goal' ? `${t.week} times a week` : t.count ? `${t.count} ${t.unit}` : t.hint || cap(t.grade)}</small></span><input type="checkbox" data-pick="${t.id}" ${start.off[t.id] ? '' : 'checked'}></label>`).join('');
  const broken = get(`${KEY}-unreadable`) ? `<p class="note"><b>What was saved here could not be read.</b> Nothing was thrown away.${older ? ` There is a copy with ${many(Object.keys(older.days).length, 'day', 'days')} in it.` : ' If you have a backup, import it below.'}</p><div class="acts">${older ? '<button class="btn main" data-older>Use the copy</button>' : ''}<button class="btn" data-rescue>Save the unreadable file</button></div>` : '';
  return `${broken}<div class="globe" style="aspect-ratio:1.3;margin-top:0">${G.globe(R.create(today), today, { near: true })}</div>
  <h1 style="margin-top:18px">A small planet, and it is yours</h1><p class="sub">Tick off everyday things and it grows. Missing a day never costs you anything.</p>
  <h3><label for="s-pet">Name of the creature</label></h3><input class="field" id="s-pet" data-start="pet" maxlength="14" value="${esc(start.pet)}" autocomplete="off">
  <h3><label for="s-limit">Money for rewards, euros a month</label></h3><input class="field" id="s-limit" data-start="limit" type="number" inputmode="numeric" min="0" value="${esc(start.limit)}">
  <h3><label for="s-date">Start date</label></h3><input class="field" id="s-date" data-start="date" type="date" min="${today}" max="${R.add(today, 366)}" value="${esc(start.date)}"><p class="sub">Pick a later day to practise until then and start clean on that day.</p>
  <h2>Every day</h2><div class="rows">${list('daily')}</div><h2>Home jobs, one a day at most</h2><div class="rows">${list('job')}</div><h2>Goals for the week</h2><div class="rows">${list('goal')}</div>
  <p class="sub">You can change, add and remove everything later.</p><p class="sub" id="err" role="alert"></p>
  <button class="btn main wide" style="margin-top:14px" data-begin>Start</button><div class="foot"><button class="link" data-import>I have a backup</button>${TRY ? '<button class="link" data-sample style="margin-left:18px">Look around with sample data</button>' : ''}</div>`;
}
/** Made-up days up to yesterday, for looking around: forty days, or as many as asked. */
const samples = {};
function sample(days = 40) {
  if (days !== 40 && samples[days]) return samples[days];
  const s = R.create(R.add(today, -days));
  for (let i = 0; i < days; i++) {
    const d = R.add(s.start, i); R.ensureMonth(s, d); if (i % 6 === 4) continue;
    ['am', 'water', 'kitchen', 'italian', 'read', 'pm', 'bed'].forEach((id, k) => { if ((i * 3 + k * 5) % 7 > 1 || i % 6 === 0) R.tick(s, id, d, { fill: true }); });
    if (i % 3 === 0) R.tick(s, 'gym', d); if (i % 2) R.tick(s, 'cook', d);
    const j = R.pick(s, d); if (j && i % 5) R.tick(s, j.id, d); R.award(s, R.monthOf(d));
  }
  R.ensureMonth(s, today); if (days !== 40) samples[days] = s; return s;
}

// ---------- Sheets ----------
const chips = (field, opts) => `<div class="chips">${opts.map(([v, n]) => `<button data-set="${field}" data-v="${esc(v)}" data-k="${field}-${esc(v)}" aria-pressed="${String(draft[field]) === String(v)}">${n}</button>`).join('')}</div>`;
function taskSheet() {
  const x = draft, fresh = !x.id, all = R.dailies(S).length, crowded = fresh && x.kind === 'daily' && all >= R.slots(S), t = fresh ? null : R.task(S, x.id), about = { bronze: 'A few minutes', silver: 'Some effort', gold: 'The one you avoid' };
  if (fresh && ideas) return `<h2>Ideas</h2><p class="sub">A menu, not a to-do list. Pick one or two at a time.</p>${R.removed(S).length ? `<details class="group"><summary>Removed before<span>${R.removed(S).length}</span></summary><div class="chips">${R.removed(S).map((k) => `<button data-revive="${k.id}">${coin(k.grade, k.icon, true, 0, 'sm')}<span>${esc(k.name)}<small>Bring back</small></span></button>`).join('')}</div></details>` : ''}${Ideas.tasks.map(([name, list], g) => { const left = list.map((y, i) => [y, i]).filter(([y]) => !S.tasks.some((k) => !k.gone && k.name === y[0])); return left.length ? `<details class="group" ${g ? '' : 'open'}><summary>${name}<span>${left.length}</span></summary><div class="chips">${left.map(([y, i]) => `<button data-idea="${g}-${i}">${coin(y[2], y[1], true, 0, 'sm')}<span>${esc(y[0])}<small>${{ daily: 'Every day', job: cap(rhythm(y[4].every || 7)), goal: y[4].week === 1 ? 'Once a week' : `${y[4].week} times a week`, once: 'Just once' }[y[3]]}</small></span></button>`).join('')}</div></details>` : ''; }).join('')}<div class="acts"><button class="btn" data-ideas>Back</button></div>`;
  return `<div class="head"><h2>${fresh ? 'New task' : 'Change task'}</h2>${fresh ? '<button class="btn" data-ideas data-k="ideas">Ideas</button>' : ''}</div>
  <h3><label for="f-name">What is it?</label></h3><input class="field" id="f-name" data-field="name" maxlength="40" value="${esc(x.name)}" placeholder="For example: make the bed" autocomplete="off">
  <h3>How often?</h3>${chips('kind', [['daily', 'Every day'], ['job', 'Home job'], ['goal', 'Times a week'], ['once', 'Just once']])}
  ${x.kind === 'daily' ? `<h3>When?</h3>${chips('part', [[0, 'Morning'], [1, 'Any time'], [2, 'Evening']])}<h3><label for="f-count">How many times a day?</label></h3><input class="field" id="f-count" data-field="count" type="number" inputmode="numeric" min="1" max="20" value="${esc(x.count || 1)}"><p class="sub">With more than one, hold the coin to fill it at once.</p><h3><label for="f-mini">Bad-day version</label></h3><input class="field" id="f-mini" data-field="mini" maxlength="30" value="${esc(x.mini || '')}" placeholder="Leave empty to skip it on bad days" autocomplete="off">` : ''}
  ${x.kind === 'job' ? `<h3>Comes back</h3>${chips('every', [[7, 'Every week'], [14, 'Every 2 weeks'], [30, 'Every month'], [60, 'Every 2 months'], [90, 'Every 3 months'], [180, 'Twice a year'], [365, 'Once a year'], ...([7, 14, 30, 60, 90, 180, 365].includes(+x.every) ? [] : [[x.every, cap(rhythm(+x.every))]])])}<h3><label for="f-mins">Minutes it takes</label></h3><input class="field" id="f-mins" data-field="mins" type="number" inputmode="numeric" min="1" value="${esc(x.mins || '')}">${!t || t.kind !== 'job' || !R.lastDone(S, t) ? `<h3><label for="f-first">First time on</label></h3><input class="field" id="f-first" data-field="first" type="date" min="${today}" value="${esc(x.first || today)}">` : ''}${t && t.kind === 'job' ? `<h3><label for="f-last">Last done by someone else</label></h3><input class="field" id="f-last" data-field="last" type="date" max="${today}" value="${esc(x.last || '')}"><p class="sub">${R.lastDone(S, t) ? `The app counts from ${shortDay(R.lastDone(S, t))}.` : 'Not done yet.'}</p>${R.ok(S, t.id, today) ? '' : '<div class="chips" style="margin-top:10px"><button data-did>I did it today</button></div>'}` : ''}` : ''}
  ${x.kind === 'goal' ? `<h3>Times a week</h3>${chips('week', [1, 2, 3, 4, 5, 6].map((n) => [n, n]))}<p class="sub">Points stop at this number, so rest days stay rest days.</p>` : ''}
  <h3>What is it worth?</h3><div class="grades">${['bronze', 'silver', 'gold'].map((g) => `<button data-set="grade" data-v="${g}" data-k="grade-${g}" aria-pressed="${x.grade === g}">${coin(g, x.icon, true)}<b>${cap(g)}, ${R.POINTS[g]}</b>${about[g]}</button>`).join('')}</div>
  <h3>Picture</h3><div class="icons">${PICK.map((n) => `<button data-set="icon" data-v="${n}" data-k="icon-${n}" aria-label="${n}" aria-pressed="${x.icon === n}">${svg(n)}</button>`).join('')}</div>
  ${crowded ? `<p class="note">You already have ${all} daily tasks. ${R.slots(S) < R.MAX_SLOTS ? `The next slot opens after ${many(R.PER_SLOT - R.goodDays(S) % R.PER_SLOT, 'more good day', 'more good days')}. ` : ''}Starting small works better, but it is your call.</p>` : ''}
  <p class="sub" id="err" role="alert"></p><div class="acts"><button class="btn" data-close>Cancel</button><button class="btn main" data-save>${crowded ? 'Add it anyway' : fresh ? 'Add' : 'Save'}</button></div>${fresh ? '' : '<div class="foot"><button class="link" data-remove>Remove this task</button></div><p class="sub small center">You keep its points, and can bring it back under Ideas.</p>'}`;
}
function rewardSheet() {
  const x = draft;
  if (ideas) return `<h2>Ideas</h2><div class="rows" style="margin-top:12px">${Ideas.rewards.map(([n, e, p], i) => `<button class="row" data-gift="${i}"><span class="grow"><b>${esc(n)}</b></span><span class="when">${e ? `about ${eur(e)}` : `free, ${p} points`}</span></button>`).join('')}</div><div class="acts"><button class="btn" data-ideas>Back</button></div>`;
  return `<div class="head"><h2>${x.id ? 'Change reward' : 'New reward'}</h2>${x.id ? '' : '<button class="btn" data-ideas data-k="ideas">Ideas</button>'}</div><h3><label for="f-name">What do you get?</label></h3><input class="field" id="f-name" data-field="name" maxlength="40" value="${esc(x.name)}" autocomplete="off">
  <div class="two"><div><h3><label for="f-eur">Costs in euros</label></h3><input class="field" id="f-eur" data-field="eur" type="number" inputmode="decimal" min="0" value="${esc(x.eur)}"></div><div><h3><label for="f-pts">Price in points</label></h3><input class="field" id="f-pts" data-field="pts" type="number" inputmode="numeric" min="1" value="${esc(x.pts)}"></div></div>
  <p class="sub">€1 is 100 points unless you change it. Free rewards can have any price.</p>
  <p class="sub" id="err" role="alert"></p><div class="acts"><button class="btn" data-close>Cancel</button><button class="btn main" data-save>${x.id ? 'Save' : 'Add'}</button></div>${x.id ? `<div class="foot"><button class="link" data-pin="${x.id}">${S.pin === x.id ? 'Take off Today' : 'Show on Today'}</button><button class="link" data-remove>Remove this reward</button></div>` : ''}`;
}
function settingsSheet() {
  const what = { gym: 'A finished workout or run.', cook: 'A meal you marked as cooked. It counts for the day it was planned.', italian: 'A finished lesson, and the latest day you did reviews. Exercises are not seen yet.' }, word = { found: 'Connected', none: 'Not found', error: 'Could not be read' };
  return `<h2>Settings</h2><h3>Things that tick themselves</h3><div class="rows">${Object.keys(what).map((k) => `<div class="row"><span class="grow"><b>${APP[k]}</b><small>${what[k]}</small></span><span class="when">${word[apps[k]] || 'Looking'}</span></div>`).join('')}</div><p class="sub">This works when their data is in this icon. You can always tick by hand.</p><div class="acts" style="margin-top:8px"><button class="btn" data-open="over" data-k="over">Bring your apps over</button></div>
  <h3>Start date</h3><div class="rows"><button class="row" data-open="begin" data-k="begin"><span class="grow"><b>${longDay(S.plan || S.start)}</b><small>${S.plan ? `In ${many(R.gap(today, S.plan), 'day', 'days')}. Until then it is practice.` : 'Your first day'}</small></span><span class="when">Change</span></button></div>
  <h3>Colours</h3><div class="looks">${LOOKS.map(([k, n]) => `<button class="swatch" data-look="${k}" data-setlook="${k}" data-k="look-${k}" aria-pressed="${S.look === k}">${n}</button>`).join('')}</div>
  <h3>Backup</h3><p class="sub">Everything is saved only on this phone. ${S.backed ? `Last backup: ${shortDay(S.backed)}.` : 'No backup yet.'}</p><div class="acts" style="margin-top:8px"><button class="btn" data-export data-k="export">Export backup</button><button class="btn" data-import data-k="import">Import backup</button></div><p class="sub" id="err" role="alert"></p>
  <h3>Good to know</h3><p class="sub">The day ends at 4:00 at night. A good day is ${R.need(R.dailies(S).length)} of your ${R.dailies(S).length} daily tasks. For a reminder, set a repeating alarm on the iPhone: this app cannot send any.</p>
  <h3>Privacy</h3><p class="sub">What you tick stays on this phone. There is no account, no tracking and no ads, and the app sends your data nowhere. A backup goes only where you save it. The page itself comes from GitHub, which sees your internet address like any website does.</p>
  ${TRY ? '<h3>Only while trying it out</h3><div class="acts" style="margin-top:0"><button class="btn" data-tomorrow>Jump to tomorrow</button><button class="btn" data-reset>Start over</button></div>' : ''}<div class="acts"><button class="btn main" data-close>Close</button></div>`;
}
const limitSheet = () => `<h2>Money limit</h2><h3><label for="f-limit">Euros a month for rewards</label></h3><input class="field" id="f-limit" data-field="limit" type="number" inputmode="numeric" min="0" value="${esc(draft.limit)}"><p class="sub">It counts from this month on. The app never pays for anything, it only tells you when a reward fits.</p><p class="sub" id="err" role="alert"></p><div class="acts"><button class="btn" data-close>Cancel</button><button class="btn main" data-save>Save</button></div>`;
const buySheet = () => { const r = S.rewards.find((x) => x.id === draft.id); return `<h2>Get this?</h2><p style="margin-top:10px">${esc(r.name)} takes ${num(r.pts)} points${r.eur ? ` and ${eur(r.eur)} of your limit` : ''}. You keep ${num(R.purse(S) - r.pts)} points.</p>${r.eur ? '<p class="sub">You buy it yourself. The app does not pay.</p>' : ''}<div class="acts"><button class="btn" data-close>Not now</button><button class="btn main" data-save>Get it</button></div>`; };
const backSheet = () => { const b = S.bought.find((x) => x.id === draft.id); return b ? `<h2>Give this back?</h2><p style="margin-top:10px">${esc(b.name)} leaves your list${b.decor ? ' and your planet' : ''}, and you get ${num(b.pts)} points back${b.eur ? `, with ${eur(b.eur)} of your limit` : ''}.</p><div class="acts"><button class="btn" data-close>Keep it</button><button class="btn main" data-save>Give back</button></div>` : '<div class="acts"><button class="btn" data-close>Close</button></div>'; };
const nameField = (k, title, list) => `<h3><label for="f-${k}">${title}</label></h3><input class="field" id="f-${k}" data-field="${k}" maxlength="14" value="${esc(draft[k])}" placeholder="No name yet" autocomplete="off"><div class="chips names">${list.map(([n, what]) => `<button data-set="${k}" data-v="${n}" data-k="${k}-${n}" aria-pressed="${draft[k] === n}"><span>${n}<small>${what}</small></span></button>`).join('')}</div>`;
const petSheet = () => `<h2>Names</h2><h3><label for="f-pet">Your creature</label></h3><input class="field" id="f-pet" data-field="pet" maxlength="14" value="${esc(draft.pet)}" autocomplete="off">${nameField('world', 'Your planet', T.NAMES.home)}${W.isOpen(W.place('ocean'), R.goodDays(peek ? sample(peek) : S)) ? nameField('world2', 'The new planet', T.NAMES.ocean) : ''}<p class="sub" id="err" role="alert"></p><div class="acts"><button class="btn" data-close>Cancel</button><button class="btn main" data-save>Save</button></div>`;
/** What the chosen date will do, in plain words. */
function beginSays(d) {
  if (!d) return 'Pick a day.';
  const stays = 'Your tasks, rewards, name and colours stay.', kind = R.startKind(S, d, today);
  return kind === 'later' ? `Until ${longDay(d)} everything you do is practice. On that day the points, trophies and places start again from zero. ${stays}`
    : kind === 'same' ? (S.plan ? `No clean start. Everything since ${longDay(S.start)} counts.` : 'This is your first day now.')
    : kind === 'back' ? `Everything you have stays.${R.gap(d, today) ? ' You can fill in yesterday on the Today screen.' : ''}`
    : `The app starts again now. Points, trophies and purchases go back to zero, and only ticks from ${longDay(d)} on count. ${stays}`;
}
const beginSheet = () => { const old = past(); return `<h2>Start date</h2><h3><label for="f-date">Your first real day</label></h3><input class="field" id="f-date" data-field="date" type="date" min="${R.add(today, -30)}" max="${R.add(today, 366)}" value="${esc(draft.date)}"><p class="sub" id="says" role="status">${beginSays(draft.date)}</p><p class="sub" id="err" role="alert"></p><div class="acts"><button class="btn" data-close>Cancel</button><button class="btn main" data-save>Save</button></div>${old ? `<h3>Put aside</h3><p class="sub">${many(Object.keys(old.days).length, 'day', 'days')} from before the last clean start, with ${num(R.purse(old))} points. Swapping puts aside what is in the app now, so you can always swap again.</p><div class="acts"><button class="btn" data-swap>Swap them</button></div>` : ''}`; };
const importSheet = () => `<h2>Use this backup?</h2><p style="margin-top:10px">It has ${many(Object.keys(draft.data.days).length, 'day', 'days')}, level ${R.levelOf(R.goodDays(draft.data))} and ${num(R.purse(draft.data))} points.${S ? ' It replaces everything that is in the app now.' : ''}</p><div class="acts"><button class="btn" data-close>Cancel</button><button class="btn main" data-save>Use it</button></div>`;
const SHEETS = { task: [taskSheet, 'Task'], reward: [rewardSheet, 'Reward'], settings: [settingsSheet, 'Settings'], limit: [limitSheet, 'Money limit'], buy: [buySheet, 'Get a reward'], giveback: [backSheet, 'Give back'], pet: [petSheet, 'Names'], card: [cardSheet, 'Postcard'], over: [overSheet, 'Bring your apps over'], begin: [beginSheet, 'Start date'], restore: [importSheet, 'Backup'] };

// ---------- Drawing ----------
const TABS = [['today', 'Today', 'tray'], ['planet', 'Planet', 'globe'], ['home', 'Home jobs', 'home'], ['trophies', 'Trophies', 'cup'], ['shop', 'Shop', 'gift']];
const VIEWS = { today: todayView, planet: planetView, home: homeView, trophies: trophyView, shop: shopView };
const byKey = (k) => k && document.querySelector(`[data-k="${CSS.escape(k)}"]`);
function draw(top) {
  const key = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : null, old = $('.sheet'), y = old ? old.scrollTop : 0;
  document.documentElement.dataset.look = S && LOOKS.some(([k]) => k === S.look) ? S.look : 'felt';
  $('#screen').innerHTML = (canSave ? '' : '<p class="note full"><b>This phone is not letting the app save.</b> Its storage may be full. Changes will be lost when you close the app, so make a backup in Settings.</p>') + (S ? VIEWS[tab]() : startView());
  $('#tabs').hidden = !S;
  $('#tabs').innerHTML = TABS.map(([k, n, i]) => `<button data-tab="${k}" data-k="tab-${k}" ${k === tab ? 'aria-current="page"' : ''}>${svg(i)}${n}</button>`).join('');
  $('#over').innerHTML = sheet ? `<div class="veil" data-veil><div class="sheet" role="dialog" aria-modal="true" aria-label="${SHEETS[sheet][1]}" tabindex="-1">${SHEETS[sheet][0]()}</div></div>` : '';
  $('#screen').inert = $('#tabs').inert = !!sheet;
  if (top) $('#screen').scrollTop = 0;
  const same = byKey(key), box = $('.sheet');
  if (box) box.scrollTop = y;
  if (box && !old) box.focus(); else if (same) same.focus({ preventScroll: true });
  popped = null;
}
function open(name, d) { opener = document.activeElement && document.activeElement.dataset.k; sheet = name; draft = d || {}; ideas = false; draw(); }
function close() { sheet = draft = null; draw(); const b = byKey(opener); if (b) b.focus({ preventScroll: true }); }
function banner() {
  clearTimeout(timer); const t = queue.shift();
  $('#banner').innerHTML = t ? `<div class="trophy">${coin(t.grade, t.icon, true)}<span><small>${t.note || (t.planet ? 'On your planet' : `Trophy earned, +${R.POINTS[t.grade]} points`)}</small><b>${esc(t.title)}</b></span></div>` : '';
  if (t) timer = setTimeout(banner, 2600);
}
/** News from the places. A newly opened one is shown first on the Planet screen. */
function opened(was, is) { const news = W.news(was, is); if (news.some((x) => x.opens)) where = ''; return news; }
function celebrate(list) { if (!list.length) return; const idle = !$('#banner').innerHTML; queue.push(...list); queue.length = Math.min(queue.length, 5); if (idle) banner(); }
/** After every change: trophies, saving, drawing, and saying what is new. */
function changed(d, { untick = false, was = R.tally(S), first = [] } = {}) {
  const won = R.award(S, R.monthOf(d), untick), is = R.tally(S), at = (n) => Math.min(R.MAX_SLOTS, R.SLOTS + Math.floor(n / R.PER_SLOT));
  const room = at(is.good) > at(was.good) ? [{ grade: 'gold', icon: 'plus', note: `${is.good} good days`, title: 'Room for one more daily task' }] : [];
  const places = opened(was, is);
  save(); draw(); celebrate([...first, ...places, ...won, ...room, ...G.grown(was, is)]);
}

// ---------- Actions ----------
function tick(id, d, opts) {
  const was = R.tally(S), r = R.tick(S, id, d, opts); if (!r) return;
  popped = r.finished ? { id, p: r.p } : null;
  changed(d, { untick: !r.up, was });
}
/** Everything from before a clean start is kept on the phone, so it can come back. */
const PAST = `${KEY}-practice`, setAside = () => put(PAST, JSON.stringify(S));
function past() { try { return R.clean(JSON.parse(get(PAST))); } catch { return null; } }
/** Runs on opening, on coming back to the app, and once a minute. */
function newDay() {
  const d = R.dayAt(now()); let moved = d !== today; today = d;
  if (moved) { back = 0; editing = false; }
  if (!S) return moved;
  keepCopy(); if (S.plan && S.plan <= today && setAside()) { R.restart(S, S.plan); where = ''; moved = true; }
  R.ensureMonth(S, today); const home = R.comeBack(S, today);
  if (moved || home) save();
  return moved || home;
}
async function look() {
  if (!S) return;
  let found; try { found = await Sources.load(); } catch { return; }
  const news = JSON.stringify(apps) !== JSON.stringify(found.state); apps = found.state; has = found.has; const was = R.tally(S), did = R.applyFinds(S, found.finds, today);
  if (!did.length) { if (news && sheet === 'settings' || sheet === 'over') draw(); return; }
  const won = [...new Set(did.map((x) => R.monthOf(x.date)))].flatMap((m) => (S.lists[m] ? R.award(S, m) : [])); const places = opened(was, R.tally(S)); save(); if (!sheet || sheet === 'over') draw();
  celebrate([...places, ...did.slice(-2).map(({ t, p }) => ({ grade: t.grade, icon: t.icon, title: t.name, note: `From ${APP[t.auto]}${p ? `, +${p} points` : ''}` })), ...won, ...G.grown(was, R.tally(S))]);
}
const fail = (text, field) => { $('#err').textContent = text; const f = field && $(`[data-field=${field}],[data-start=${field}]`); if (f) f.focus(); };
function saveSheet() {
  const x = draft, id = (p) => p + Date.now().toString(36);
  if (sheet === 'restore') { if (S) put(`${KEY}-before`, JSON.stringify(S)); S = x.data; if (S.plan && S.plan <= today) delete S.plan; sheet = draft = null; tab = 'today'; newDay(); save(); draw(true); return void look(); }
  if (sheet === 'buy') { const r = S.rewards.find((k) => k.id === x.id); if (R.canGet(S, r, today)) S.bought.push({ id: id('b'), name: r.name, eur: r.eur, pts: r.pts, date: today }); save(); return close(); }
  if (sheet === 'giveback') { S.bought = S.bought.filter((b) => b.id !== x.id); save(); return close(); }
  if (sheet === 'limit') { const n = Number(x.limit); if (x.limit === '' || !(n >= 0)) return fail('Write a number, 0 or more.', 'limit'); R.setLimit(S, n, today); save(); return close(); }
  if (sheet === 'begin') {
    const d = x.date; if (!d || d < R.add(today, -30) || d > R.add(today, 366)) return fail('Pick a day from the last 30 days, or up to a year from now.', 'date');
    if (R.startKind(S, d, today) === 'clean' && !setAside()) return fail('The phone could not put your days aside, so nothing was changed.');
    const kind = R.setStart(S, d, today); R.ensureMonth(S, today); if (S.lists[R.monthOf(today)]) R.award(S, R.monthOf(today)); save();
    if (kind === 'clean') { where = ''; peek = 0; tab = 'today'; back = 0; sheet = draft = null; draw(true); } else close();
    return void look();
  }
  if (sheet === 'pet') { const n = x.pet.trim(); if (!n) return fail('Write a name first.', 'pet'); S.pet = n; for (const k of ['world', 'world2']) { const w = (x[k] || '').trim(); if (w) S[k] = w; else delete S[k]; } save(); return close(); }
  x.name = x.name.trim(); if (!x.name) return fail('Give it a name first.', 'name');
  if (sheet === 'reward') {
    const eur = String(x.eur).trim() === '' ? NaN : Math.round(Number(x.eur) * 100) / 100; x.pts = Math.round(Number(x.pts)); if (eur >= 0) x.eur = eur; delete x.own;
    if (!(eur >= 0)) return fail('Write the cost as a number, 0 if it is free.', 'eur'); if (!(x.pts >= 1)) return fail('Write a price of at least 1 point.', 'pts');
    if (x.id) Object.assign(S.rewards.find((r) => r.id === x.id), x); else S.rewards.push({ ...x, id: id('r') });
    save(); return close();
  }
  const t = { ...x, part: +x.part, every: +x.every, week: +x.week, count: Math.min(20, Math.max(1, Math.round(+x.count) || 1)), mini: (x.mini || '').trim() };
  if (t.kind !== 'job') { delete t.every; delete t.mins; delete t.last; if (!x.id) delete t.first; } else { t.mins = Math.max(0, Math.round(+x.mins) || 0); if (!t.last || t.last > today) delete t.last; }
  if (t.kind !== 'goal') delete t.week;
  const old = x.id && R.task(S, x.id); if (old && old.kind === 'job' && !t.last) delete old.last;
  R.saveTask(S, t, today, id('n')); editing = false; sheet = draft = null; changed(today);
}
function download(text, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
async function exportBackup() {
  const text = JSON.stringify({ app: 'pianetino', saved: today, data: S }), name = `pianetino-${today}.json`, file = new File([text], name, { type: 'application/json' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file] });
    else download(text, name);
    S.backed = today; save(); draw();
  } catch (e) { if (e.name !== 'AbortError') fail('The backup could not be saved. Try again.'); }
}
$('#file').addEventListener('change', async (e) => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  let data = null; try { const o = JSON.parse(await f.text()); data = o && o.app === 'pianetino' ? R.clean(o.data) : null; } catch { /* Not a backup. */ }
  if (!data) return fail('That file is not a backup of this app. Nothing was changed.');
  open('restore', { data });
});
function begin() {
  const pet = start.pet.trim(), limit = Number(start.limit), day = start.date;
  if (!pet) return fail('Give the creature a name.', 'pet'); if (start.limit === '' || !(limit >= 0)) return fail('Write the money as a number, 0 or more.', 'limit');
  if (!day || day < today || day > R.add(today, 366)) return fail('Pick today as the start date, or a day up to a year from now.', 'date');
  S = R.create(today, { pet, limit, tasks: R.firstTasks().filter((t) => !start.off[t.id]) }); if (day > today) S.plan = day; start = null; R.ensureMonth(S, today); tab = 'today'; save(); draw(true); look();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
// ---------- Hello ----------
/** Everybody in a picture who can answer: [element, middle x, middle y]. Inner ones only count once. */
function folk(box) {
  const r = box.getBoundingClientRect();
  return [...box.querySelectorAll('[data-who], .buddy')].filter((g) => !g.parentElement.closest('[data-who]')).map((g) => { const b = g.getBoundingClientRect(); return [g, b.left + b.width / 2 - r.left, b.top + b.height / 2 - r.top, b.top - r.top, Math.max(b.width, b.height) / 2]; }).filter(([, x, y]) => x > 6 && y > 6 && x < r.width - 6 && y < r.height - 6);
}
let hush = 0;
function talk(box, [g, x, y, top]) {
  const who = g.dataset.who || (/asleep|night/.test(g.getAttribute('class')) ? 'asleep' : ''), h = new Date(now()).getHours(), [a, b] = T.hello(box.dataset.place, who, h >= 22 || h < 4), old = box.querySelector('.bub'); if (old) old.remove();
  const d = document.createElement('div'); d.className = 'bub'; d.setAttribute('role', 'status'); d.innerHTML = `<b${b ? ' lang="it"' : ''}>${esc(a)}</b>${b ? `<small>${esc(b)}</small>` : ''}`; box.append(d);
  const w = d.offsetWidth, t = d.offsetHeight, left = Math.min(box.clientWidth - w - 8, Math.max(8, x - w / 2)), under = top - t - 10 < 6;
  d.style.left = `${left}px`; d.style.top = `${under ? Math.min(box.clientHeight - t - 8, 2 * y - top + 9) : top - t - 10}px`; d.style.setProperty('--tip', `${Math.min(w - 16, Math.max(16, x - left))}px`); if (under) d.classList.add('under');
  g.classList.remove('hop'); g.getBoundingClientRect(); if (!g.classList.contains('buddy')) g.classList.add('hop');
  clearTimeout(hush); hush = setTimeout(() => d.remove(), 4200);
}
/** The nearest one to the finger answers. The small ones are only a few points wide, so near is enough. */
function greet(box, e) {
  if (moved > 8) return; const r = box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  const near = folk(box).map((f) => [Math.max(0, Math.hypot(f[1] - x, f[2] - y) - Math.min(f[4], 40) * .6), f]).sort((a, b) => a[0] - b[0])[0];
  if (near && near[0] < 26) talk(box, near[1]);
}
function turn(to, smooth) { spin = to; const g = $('#globe .spin'); if (g) { g.style.transition = smooth ? 'transform .8s cubic-bezier(.3,.7,.3,1)' : 'none'; g.style.transform = `rotate(${spin}deg)`; } }

document.addEventListener('click', (e) => {
  if (held) { held = false; return; }
  pull(); // Another window may have saved something.
  if (e.target.hasAttribute && e.target.hasAttribute('data-veil')) return close();
  const box = e.target.closest('[data-place]'); if (box && !e.target.closest('button')) return greet(box, e);
  const link = e.target.closest('a[data-app]');
  if (link) { try { sessionStorage.setItem('from-pianetino', '1'); if ('guide' in link.dataset) sessionStorage.setItem(`${KEY}-guide`, link.dataset.app); } catch { /* Then there is no way-back link, and the guide opens closed. */ } return; }
  const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
  if (D.tab) { if (tab !== D.tab) { spin = 0; few = null; seen = ''; peek = 0; } tab = D.tab; editing = false; draw(true); }
  else if (D.back) { back = +D.back; editing = false; draw(true); }
  else if (D.tick) tick(D.tick, viewDay());
  else if (D.less) tick(D.less, viewDay(), { less: true });
  else if (D.seen) { seen = D.seen; draw(); }
  else if (D.few) { few = { mins: +D.few, skip: [] }; draw(); }
  else if (D.another) { few.skip.push(D.another); draw(); }
  else if (D.now) { few = null; tick(D.now, today); }
  else if (D.night) tick(D.night, R.add(today, -1), { fill: true });
  else if ('nightoff' in D) { S.nightOff = today; save(); draw(); }
  else if ('min' in D) { const d = viewDay(); R.setMin(S, d, !(S.days[d] && S.days[d].min)); changed(d, { untick: true }); }
  else if ('editing' in D) { editing = !editing; draw(); }
  else if (D.later) { (S.later[today] ??= []).push(D.later); save(); draw(); }
  else if (D.other) { const t = R.task(S, D.other); t.other = { on: today, was: t.last || '' }; t.last = today; save(); draw(); }
  else if (D.mine) { const t = R.task(S, D.mine); if (t.other.was) t.last = t.other.was; else delete t.last; delete t.other; save(); draw(); }
  else if (D.edit) { const t = copy(R.task(S, D.edit)); delete t.other; open('task', { count: 1, part: 1, every: 7, week: 3, mini: '', ...t }); }
  else if (D.new) open('task', { name: '', icon: { job: 'broom', goal: 'star' }[D.new] || 'sun', grade: D.new === 'daily' ? 'bronze' : 'silver', kind: D.new, part: 1, count: 1, every: 7, week: 3, mini: '' });
  else if ('ideas' in D) { ideas = !ideas; draw(); $('.sheet').scrollTop = 0; }
  else if (D.idea) { const [g, i] = D.idea.split('-'), [name, icon, grade, kind, more] = Ideas.tasks[g][1][i]; draft = { ...draft, name, icon, grade, kind, count: 1, mini: '', first: more.month ? R.nextFirst(today, more.month) : '', ...more }; delete draft.month; ideas = false; draw(); $('.sheet').scrollTop = 0; }
  else if (D.revive) { R.bringBack(S, D.revive, today); editing = false; sheet = draft = null; changed(today); }
  else if (D.pin) { if (S.pin === D.pin) delete S.pin; else S.pin = D.pin; save(); close(); }
  else if (D.gift) { const [name, e2, pts] = Ideas.rewards[D.gift]; draft = { name, eur: e2, pts }; ideas = false; draw(); }
  else if ('did' in D) { const id = draft.id; sheet = draft = null; tick(id, today); }
  else if (D.reward) open('reward', D.reward === 'new' ? { name: '', eur: 10, pts: 1000 } : ((r) => ({ ...copy(r), own: r.pts !== Math.round(r.eur * 100) }))(S.rewards.find((r) => r.id === D.reward)));
  else if (D.buy) open('buy', { id: D.buy });
  else if (D.decor) { const [id, name, pts] = G.DECOR.find((x) => x[0] === D.decor); if (R.purse(S) >= pts) { S.bought.push({ id: `b${Date.now().toString(36)}`, name, eur: 0, pts, date: today, decor: id }); save(); tab = where = 'planet'; peek = 0; spin = G.DECOR_AT[id] && !['balloon', 'rocket'].includes(id) ? 14 - G.DECOR_AT[id] : 0; draw(true); } }
  else if (D.return) open('giveback', { id: D.return });
  else if (D.hand) { const k = `${D.m}:${D.hand}`, on = !!S.hand[k]; if (on) delete S.hand[k]; else S.hand[k] = 1; changed(D.m === R.monthOf(today) ? today : R.add(today, -1), { untick: on }); }
  else if (D.turn) { $('#screen').scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); turn(16 - G.THINGS.find((t) => t[0] === D.turn)[4], true); }
  else if (D.where) { const at = (x) => W.PLACES.findIndex((p) => p.id === x), old = where || W.newest(R.tally(peek ? sample(peek) : S).good); zoom = at(D.where) > at(old) ? 'out' : at(D.where) < at(old) ? 'in' : ''; where = D.where; spin = 0; draw(); }
  else if (D.hop) { $('#screen').scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); const its = [...document.querySelectorAll(`.picture .it[data-k="${D.hop}"]`)]; its.filter((g) => !g.classList.contains('fade') && !its.some((o) => o !== g && o.contains(g))).forEach((g) => { g.classList.remove('hop'); g.getBoundingClientRect(); g.classList.add('hop'); }); }
  else if (TRY && D.peek) { peek = +D.peek; where = ''; zoom = 'out'; draw(); }
  else if ('hello' in D) { const box = $('#screen [data-place]'), r = box.getBoundingClientRect(), all = folk(box); if (all.length) talk(box, all[Math.floor(Math.random() * all.length)]); if (r.top < 0) $('#screen').scrollTo({ top: 0 }); }
  else if (D.card) { if (!S.card || D.card > S.card) { S.card = D.card; save(); } if (sheet === 'card') { draft.m = D.card; draw(); } else open('card', { m: D.card }); }
  else if (D.from) { atApp = D.v === 'no' ? '' : D.from; over.from[D.from] = D.v; if (D.v === 'no') delete over.ok[D.from]; saveOver(); draw(); }
  else if (D.over) { if (over.ok[D.over]) delete over.ok[D.over]; else over.ok[D.over] = 1; atApp = over.ok[D.over] ? '' : D.over; saveOver(); draw(); }
  else if ('hideover' in D) { over.hide = !over.hide; saveOver(); close(); }
  else if ('swap' in D) { const old = past(); if (old && setAside()) { S = old; delete S.plan; where = ''; tab = 'today'; back = 0; sheet = draft = null; newDay(); save(); draw(true); look(); } }
  else if (D.open) open(D.open, { date: S.plan || S.start, limit: R.limitAt(S, R.monthOf(today) < S.firstMonth ? S.firstMonth : R.monthOf(today)), pet: S.pet, world: S.world || '', world2: S.world2 || '' });
  else if (D.setlook) { S.look = D.setlook; save(); draw(); }
  else if (D.set) { draft[D.set] = D.v; draw(); }
  else if ('save' in D) saveSheet();
  else if ('remove' in D) { if (sheet === 'reward') { S.rewards = S.rewards.filter((r) => r.id !== draft.id); if (S.pin === draft.id) delete S.pin; save(); close(); } else { R.removeTask(S, draft.id, today); editing = false; sheet = draft = null; changed(today); } }
  else if ('close' in D) close();
  else if ('export' in D) exportBackup();
  else if ('import' in D) $('#file').click();
  else if ('begin' in D) begin();
  else if ('older' in D) { S = older; older = null; newDay(); save(); draw(true); look(); }
  else if ('rescue' in D) download(get(`${KEY}-unreadable`), 'pianetino-unreadable.json');
  else if (TRY && 'sample' in D) { S = sample(); save(); draw(true); }
  else if (TRY && 'tomorrow' in D) { shift++; put(`${KEY}-shift`, String(shift)); sheet = draft = null; tab = 'today'; newDay(); draw(true); }
  else if (TRY && 'reset' in D) { S = raw = null; shift = 0; try { localStorage.removeItem(KEY); localStorage.removeItem(`${KEY}-shift`); localStorage.removeItem(PAST); } catch { /* Nothing saved. */ } sheet = draft = null; tab = 'today'; newDay(); draw(true); }
});
document.addEventListener('input', (e) => {
  const D = e.target.dataset, v = e.target.value;
  if (D.pick) { if (e.target.checked) delete start.off[D.pick]; else start.off[D.pick] = 1; e.target.closest('label').querySelector('.coin').classList.toggle('on', e.target.checked); return; }
  if (D.start) { start[D.start] = v; return; }
  if (!D.field || !draft) return; draft[D.field] = v;
  if (sheet === 'begin') $('#says').textContent = beginSays(v);
  if (sheet === 'reward' && D.field === 'pts') draft.own = true;
  if (sheet === 'reward' && D.field === 'eur' && Number(v) > 0 && !draft.own) { draft.pts = Math.round(Number(v) * 100); $('#f-pts').value = draft.pts; }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheet) close(); });
// Holding a counted task (water) fills it at once. Dragging turns the planet.
let grab = null, moved = 0;
const letGo = () => { clearTimeout(holdTimer); grab = null; };
document.addEventListener('pointerdown', (e) => {
  moved = 0;
  held = false;
  const h = e.target.closest('[data-hold]'); if (h) { grab = { x: e.clientX, y: e.clientY }; holdTimer = setTimeout(() => { held = true; tick(h.dataset.tick, viewDay(), { fill: true }); setTimeout(() => { held = false; }, 700); }, 500); }
  else if (e.target.closest('#globe')) grab = { x: e.clientX, from: spin };
});
document.addEventListener('pointermove', (e) => { if (!grab) return; moved = Math.max(moved, Math.abs(e.clientX - grab.x)); if (grab.from === undefined) { if (Math.hypot(e.clientX - grab.x, e.clientY - grab.y) > 10) letGo(); } else turn(grab.from + (e.clientX - grab.x) * .5); });
for (const k of ['pointerup', 'pointercancel']) document.addEventListener(k, letGo);
document.addEventListener('contextmenu', (e) => { if (e.target.closest('[data-hold]')) e.preventDefault(); });

// ---------- Opening, coming back, other windows ----------
const wake = () => { if (document.visibilityState !== 'visible') return; const before = raw; pull(); if ((newDay() || raw !== before) && !sheet) draw(); look(); };
document.addEventListener('visibilitychange', wake);
addEventListener('pageshow', (e) => { try { sessionStorage.removeItem('from-pianetino'); } catch { /* Nothing to clear. */ } if (e.persisted) wake(); });
addEventListener('storage', () => { const before = raw; pull(); if (raw !== before && !sheet) draw(); });
setInterval(() => { pull(); if (newDay() && !sheet) draw(true); }, 60000);
newDay(); draw(); look();
// Back from an app that was opened in the guide: go on where it was.
try { const at = sessionStorage.getItem(`${KEY}-guide`); if (S && at) { atApp = at; sessionStorage.removeItem(`${KEY}-guide`); open('over'); } } catch { /* Then not. */ }
// A new version waits until this page has all its files, then takes over in one go.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  const sw = navigator.serviceWorker, had = !!sw.controller, go = (w) => w && w.postMessage('go');
  sw.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
    if (had) go(reg.waiting);
    reg.addEventListener('updatefound', () => { const w = reg.installing; w.addEventListener('statechange', () => { if (w.state === 'installed' && sw.controller) go(w); }); });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
  }).catch(() => {});
  sw.addEventListener('controllerchange', () => { if (had && !sheet && S) location.reload(); });
}
