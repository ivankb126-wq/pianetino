// Looks at what the other apps have finished. It only reads: a missing database is left missing, and nothing is ever written.
(function (root) {
  'use strict';
  const R = root.Rules;
  function read(name, wants) {
    return new Promise((done) => {
      let req, missing = false;
      const fail = (error) => done({ found: false, error });
      try { req = indexedDB.open(name); } catch { return fail(true); }
      req.onupgradeneeded = () => { missing = true; req.transaction.abort(); };
      req.onerror = (e) => { e.preventDefault(); fail(!missing); };
      req.onblocked = () => fail(true);
      req.onsuccess = () => {
        const db = req.result, out = { found: true };
        db.onversionchange = () => db.close();
        const list = wants.filter((w) => db.objectStoreNames.contains(w.store));
        if (!list.length) { db.close(); return done(out); }
        const tx = db.transaction([...new Set(list.map((w) => w.store))], 'readonly');
        for (const w of list) { const s = tx.objectStore(w.store), q = w.count ? s.count() : w.key ? s.get(w.key) : s.getAll(); q.onsuccess = () => { out[w.as] = q.result; }; }
        tx.oncomplete = () => { db.close(); done(out); };
        tx.onerror = tx.onabort = () => { db.close(); fail(true); };
      };
    });
  }
  const local = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const list = (x) => (Array.isArray(x) ? x : []), isDay = (d) => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d);

  /** Turns the apps' own records into finds like { auto: 'gym', date }. Plain values in and out, so it can be tested. */
  function finds({ gym, food, italian, week }) {
    const out = [], put = (auto, date) => { if (isDay(date)) out.push({ auto, date }); };
    // Rep Coach saves the moment something was finished, so a workout after midnight goes with the evening before.
    for (const s of [...list(gym && gym.sessions), ...list(gym && gym.runs)]) if (s && s.finishedAt !== undefined) put('gym', s.finishedAt > 1e12 ? R.dayAt(s.finishedAt) : s.date);
    // Pantry Planner saves the day a meal was planned for.
    for (const h of list(food && food.data && food.data.history)) put('cook', h && h.date);
    if (italian && typeof italian === 'object') {
      Object.values(italian.done || {}).forEach((d) => put('italian', d));
      const t = italian.today; if (t && (t.n > 0 || t.miss > 0)) put('italian', t.day);
      list(italian.days).forEach((d) => put('italian', d));
    }
    // An Italian lesson ticked off by hand in Week counts too.
    for (const [k, v] of Object.entries((week && week.done) || {})) if (v && k.startsWith('study:')) put('italian', k.slice(6));
    return out;
  }
  async function load() {
    const [gym, food, trophy] = await Promise.all([
      read('rep-coach', [{ store: 'kv', key: 'runs', as: 'runs' }, { store: 'sessions', as: 'sessions' }]),
      read('pantry-planner', [{ store: 'kv', key: 'data', as: 'data' }]),
      read('trophy-room', [{ store: 'records', count: true, as: 'count' }]),
    ]);
    const italian = local('binario'), word = (x) => (x.found ? 'found' : x.error ? 'error' : 'none');
    // An app that was only opened has saved a setting or two. That is not data yet.
    const plan = food.data || {}, has = { rep: list(gym.sessions).length + list(gym.runs).length > 0, pantry: !!(plan.plan || (plan.settings && plan.settings.onboarded)), binario: !!italian && Object.keys(italian.done || {}).length > 0, trophy: (trophy.count || 0) > 3 };
    return { has, finds: finds({ gym, food, italian, week: local('week-app-1') }), state: { gym: word(gym), cook: word(food), italian: italian ? 'found' : 'none' } };
  }
  root.Sources = { load, finds };
})(globalThis);
