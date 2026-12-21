'use strict';
/* Shared data layer for the kids' hub, the sub-apps and the parent page.
 * Talks to Supabase (RPC functions in supabase/schema.sql), or — with no config — a local demo store.
 */
(function () {
  const cfg = window.KX_CONFIG || {};
  const LIVE = !!(cfg.supabaseUrl && cfg.supabaseAnonKey);

  const APPS = [
    { id: 'pinyin', name: '拼音练习', en: 'Pinyin Practice', emoji: '🔤', path: 'apps/pinyin/index.html',
      desc: '每天练拼音,自己标声调', color: '#4E9A2E', only: ['joshuagao'] },
    { id: 'rightbrain', name: '孔明右脑开发', en: 'Right-Brain Training', emoji: '🧠', path: 'apps/rightbrain/index.html',
      desc: '小游戏:看、记、画、想象 · 每个游戏 3 分', color: '#3F6FB5', only: ['joshuagao', 'guowenyu'],
      names: { guowenyu: '右脑开发' } },
    { id: 'reading', name: 'Joshua Daily Reading', en: 'Read aloud · Words · Spelling · Questions', emoji: '📖',
      path: 'apps/reading/index.html', desc: 'One story a day: read it aloud, then 3 quizzes', color: '#B5651D',
      only: ['joshuagao'] },
    { id: 'cnreading', name: '孔明一二年级每日一读', en: '听故事 · 朗读 · 词语 · 拼音 · 阅读理解', emoji: '📗',
      path: 'apps/cnreading/index.html', desc: '每天一个中文故事:先听,再读,再做 3 个练习', color: '#9b3d6b',
      only: ['joshuagao'] },
    { id: 'rbteen', name: '雅格右脑开发', en: 'Right-Brain Training · Level up', emoji: '🧠', path: 'apps/rbteen/index.html',
      desc: '7 brain games that get harder as you improve · 3 points per game', color: '#2F5FA8', only: ['jacobgao'] },
    { id: 'jcomp', name: 'Jacob Daily Comprehension', en: 'Read · 8 questions', emoji: '📰', path: 'apps/jcomp/index.html',
      desc: 'One article a day: read it, then answer 8 questions', color: '#0F6E8C', only: ['jacobgao'] },
    { id: 'bible', name: 'Jacob Daily Bible', en: 'Pray · Read · 8 questions', emoji: '✝️', path: 'apps/bible/index.html',
      desc: 'One chapter a day, Genesis to Revelation: 3 minutes of prayer, read along, then 8 questions', color: '#7a4e1d', only: ['jacobgao'] },
    { id: 'gridteen', name: 'Gravity Grid', en: 'Falling blocks · 3 levels', emoji: '🧱', path: 'apps/blockdrop/index.html?g=teen',
      desc: '3 levels × 3 minutes, faster each time · beat all 3 for 10 points', color: '#3b2f8f', only: ['jacobgao'] },
    { id: 'dropkid', name: 'Rainbow Block Drop', en: 'Falling blocks · 3 levels', emoji: '🌈', path: 'apps/blockdrop/index.html?g=kid',
      desc: '3 levels × 3 minutes · beat all 3 for 10 points', color: '#e0457f', only: ['joshuagao'] },
    { id: 'jg2', name: 'Jacob G2 Revision', en: 'Sec 3 & 4 G2 · 5 subjects', emoji: '🎓', path: 'apps/jg2/index.html',
      desc: 'Syllabus-aligned notes and MCQs: English, Maths, Science, Humanities, NFS · review and mock tests', color: '#3b3f9e', only: ['jacobgao'] },
    { id: 'kmgeo', name: 'World Explorer', en: 'Geography · 12 lessons', emoji: '🌍', path: 'apps/kmgeo/index.html',
      desc: 'Learn about our world, lesson by lesson · listen, read, then 8 quiz questions', color: '#0b7a75', only: ['joshuagao'] },
    { id: 'kmexam', name: 'Kongming Exam Papers', en: 'P2 Maths · English · 高级华文', emoji: '📝', path: 'apps/kmexam/index.html',
      desc: 'Primary 2 practice papers, all multiple choice · score 92% to master a paper', color: '#2f5fb3', only: ['joshuagao'] },
    { id: 'mathmine', name: 'Speed Math Mine', en: '+ − × ÷ · beat the clock', emoji: '⛏️', path: 'apps/mathmine/index.html',
      desc: '4 tunnels a day: answer fast, dig to Diamond · 3 points each', color: '#6b4a2b', only: ['joshuagao'] },
  ];
  /** Steps of a Daily Reading lesson and the points each earns (once per lesson). */
  const READING_STEPS = [
    { id: 'read', en: 'Read aloud', points: 5 }, { id: 'vocab', en: 'Word meanings', points: 6 },
    { id: 'spell', en: 'Spelling', points: 6 }, { id: 'comp', en: 'Comprehension', points: 8 },
  ];
  /** Steps of a 孔明一二年级每日一读 lesson and the points each earns (once per lesson). */
  const CN_READING_STEPS = [
    { id: 'listen', zh: '听故事', emoji: '🎧', points: 2 }, { id: 'read', zh: '朗读', emoji: '🎥', points: 5 },
    { id: 'vocab', zh: '词语', emoji: '🔤', points: 6 }, { id: 'pinyin', zh: '拼音', emoji: '✏️', points: 6 },
    { id: 'comp', zh: '阅读理解', emoji: '🤔', points: 6 },
  ];
  /** Steps of a Jacob Daily Comprehension lesson and the points each earns (once per lesson). */
  const JCOMP_STEPS = [{ id: 'read', en: 'Read', points: 2 }, { id: 'comp', en: 'Comprehension', points: 8 }];
  /** Steps of a Jacob Daily Bible chapter and the points each earns (once per chapter). */
  const BIBLE_STEPS = [{ id: 'pray', en: 'Prayer', points: 2 }, { id: 'read', en: 'Read', points: 3 }, { id: 'comp', en: 'Questions', points: 8 }];
  /** Apps a parent may give this child (some apps are for one child only). */
  const appsFor = username => APPS.filter(a => !a.only || a.only.includes(username))
    .map(a => (a.names && a.names[username]) ? Object.assign({}, a, { name: a.names[username] }) : a);

  /* Per-child app settings (parents change them on the parent page). */
  const RB_GAMES = [
    { id: 'breathe', name: 'Magic Breathing', emoji: '🫧' }, { id: 'flash', name: 'Flash Cards', emoji: '⚡' },
    { id: 'photo', name: 'Photo Memory', emoji: '📸' }, { id: 'schulte', name: 'Number Hunt', emoji: '🔢' },
    { id: 'match', name: 'Match & Spot', emoji: '🃏' }, { id: 'mandala', name: 'Mandala', emoji: '🌸' },
    { id: 'imagine', name: 'Imagination Trip', emoji: '🌈' },
  ];
  const DEFAULTS = {
    pinyin: { count: 20, picture: true, sound: true },
    rightbrain: { games: RB_GAMES.map(g => g.id), voice: true },
  };
  /** Settings for one app, with defaults filled in. */
  function settingsFor(all, app) {
    const mine = (all && all[app]) || {};
    return Object.assign({}, DEFAULTS[app] || {}, mine);
  }

  const pad = n => String(n).padStart(2, '0');
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } },
  };

  /* ---------- Supabase RPC ---------- */
  async function rpc(fn, args) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 12000);
    try {
      const r = await fetch(`${cfg.supabaseUrl.replace(/\/$/, '')}/rest/v1/rpc/${fn}`, {
        method: 'POST', signal: ctl.signal,
        headers: { 'Content-Type': 'application/json', apikey: cfg.supabaseAnonKey,
                   Authorization: `Bearer ${cfg.supabaseAnonKey}` },
        body: JSON.stringify(args || {}),
      });
      const text = await r.text();
      if (!r.ok) throw new Error(`${fn}: ${r.status} ${text.slice(0, 200)}`);
      return text ? JSON.parse(text) : null;
    } finally { clearTimeout(timer); }
  }

  /* ---------- Demo store (this browser only) ---------- */
  const DEMO = 'kx-demo-db-v1';
  function demoDb() {
    const db = ls.get(DEMO, null);
    if (db) return db;
    const seed = { kids: [
      { username: 'joshuagao', display_name: 'Joshua Gao', chinese_name: '孔明', pw: null, apps: ['pinyin', 'rightbrain', 'reading', 'cnreading', 'mathmine', 'dropkid', 'kmexam', 'kmgeo'] },
      { username: 'jacobgao', display_name: 'Jacob Gao', chinese_name: '雅格', pw: null, apps: ['rbteen', 'jcomp', 'bible', 'gridteen', 'jg2'] },
    ], sessions: {}, results: [] };
    ls.set(DEMO, seed);
    return seed;
  }
  const pub = k => ({ username: k.username, display_name: k.display_name, chinese_name: k.chinese_name, apps: k.apps, settings: k.settings || {} });
  const demo = {
    kid_login({ p_username, p_password }) {
      const db = demoDb();
      const k = db.kids.find(x => x.username === String(p_username).trim().toLowerCase());
      if (!k || !p_password) return null;
      // Demo only: no passwords live in this code. The first password used on this device becomes the password.
      if (k.pw == null) k.pw = String(p_password);
      if (k.pw !== String(p_password)) return null;
      const token = uid(); db.sessions[token] = k.username; ls.set(DEMO, db);
      return { token, kid: pub(k) };
    },
    kid_me({ p_token }) {
      const db = demoDb(); const u = db.sessions[p_token];
      const k = db.kids.find(x => x.username === u); return k ? pub(k) : null;
    },
    kid_submit(a) {
      const db = demoDb(); const u = db.sessions[a.p_token];
      if (!u) throw new Error('not logged in');
      if (!db.results.some(r => r.client_id === a.p_client_id)) {
        db.results.push({ username: u, app: a.p_app, day: a.p_day, points: a.p_points, correct: a.p_correct,
          total: a.p_total, detail: a.p_detail || {}, client_id: a.p_client_id, created_at: new Date().toISOString() });
        ls.set(DEMO, db);
      }
      return 1;
    },
    kid_points({ p_token, p_day }) {
      const db = demoDb(); const u = db.sessions[p_token];
      const mine = db.results.filter(r => r.username === u);
      return { today: mine.filter(r => r.day === p_day).reduce((s, r) => s + r.points, 0),
               total: mine.reduce((s, r) => s + r.points, 0) };
    },
    kid_history({ p_token, p_day }) {
      const db = demoDb(); const u = db.sessions[p_token];
      return db.results.filter(r => r.username === u && r.day === p_day);
    },
    parent_overview({ p_from, p_to }) {
      const db = demoDb();
      const totals = {};
      db.kids.forEach(k => { totals[k.username] = db.results.filter(r => r.username === k.username).reduce((s, r) => s + r.points, 0); });
      return { kids: db.kids.map(pub), results: db.results.filter(r => r.day >= p_from && r.day <= p_to), totals };
    },
    parent_set_apps({ p_username, p_apps }) {
      const db = demoDb(); const k = db.kids.find(x => x.username === p_username);
      if (!k) return null; k.apps = p_apps; ls.set(DEMO, db); return true;
    },
    parent_set_settings({ p_username, p_settings }) {
      const db = demoDb(); const k = db.kids.find(x => x.username === p_username);
      if (!k) return null; k.settings = p_settings || {}; ls.set(DEMO, db); return true;
    },
  };

  const call = (fn, args) => LIVE ? rpc(fn, args) : Promise.resolve().then(() => demo[fn](args));

  /* ---------- Kid session ---------- */
  const SESSION = 'kx-session-v1';
  const OUTBOX = 'kx-outbox-v1';

  const KX = {
    APPS, LIVE, dayKey, ls, RB_GAMES, DEFAULTS, settingsFor, READING_STEPS, CN_READING_STEPS, JCOMP_STEPS, BIBLE_STEPS, appsFor,
    /** The logged-in child's settings for one app (defaults filled in). */
    appSettings: app => settingsFor((KX.session() && KX.session().kid.settings) || {}, app),
    appById: id => { const s = KX.session(); return (s && appsFor(s.kid.username).find(a => a.id === id)) || APPS.find(a => a.id === id); },
    session: () => ls.get(SESSION, null),

    async login(username, password) {
      const res = await call('kid_login', { p_username: username, p_password: password });
      if (!res || !res.token) return null;
      ls.set(SESSION, res);
      return res;
    },
    logout() { ls.del(SESSION); },

    /** Refresh the child's assigned apps from the server (falls back to what we have). */
    async refreshMe() {
      const s = KX.session(); if (!s) return null;
      try {
        const me = await call('kid_me', { p_token: s.token });
        if (!me) { KX.logout(); return null; }       // token no longer valid
        s.kid = me; ls.set(SESSION, s);
      } catch (e) { console.warn('offline, using saved profile', e); }
      return s;
    },

    /** Record a result. Saved to an outbox first, so nothing is lost when offline. */
    async submit(app, { points, correct = 0, total = 0, detail = {} }) {
      const s = KX.session(); if (!s) return false;
      const item = { p_token: s.token, p_app: app, p_day: dayKey(), p_points: Math.max(0, Math.round(points)),
                     p_correct: correct, p_total: total, p_detail: detail, p_client_id: uid() };
      const box = ls.get(OUTBOX, []); box.push(item); ls.set(OUTBOX, box);
      changed();
      return KX.flush();
    },
    async flush() {
      let box = ls.get(OUTBOX, []);
      while (box.length) {
        try { await call('kid_submit', box[0]); } catch (e) { console.warn('upload later', e); return false; }
        box = ls.get(OUTBOX, []).slice(1); ls.set(OUTBOX, box);
        changed();
      }
      return true;
    },
    pending: () => ls.get(OUTBOX, []).length,

    async points() {
      const s = KX.session(); if (!s) return { today: 0, total: 0 };
      try { return await call('kid_points', { p_token: s.token, p_day: dayKey() }) || { today: 0, total: 0 }; }
      catch (e) { return null; }
    },

    /** Every points record of the logged-in child for one day (newest first), incl. ones still waiting to upload. */
    async history(day = dayKey()) {
      const s = KX.session(); if (!s) return null;
      const me = s.kid.username;
      const waiting = ls.get(OUTBOX, []).filter(o => o.p_token === s.token && o.p_day === day).map(o => ({
        username: me, app: o.p_app, day: o.p_day, points: o.p_points, correct: o.p_correct, total: o.p_total,
        detail: o.p_detail || {}, client_id: o.p_client_id, created_at: null, pending: true }));
      let rows = [], offline = false;
      try {
        let mine = null;
        try { mine = await call('kid_history', { p_token: s.token, p_day: day }); } catch (e) { mine = null; }
        if (!Array.isArray(mine)) {   // older database without kid_history
          const o = await call('parent_overview', { p_from: day, p_to: day });
          mine = (o && o.results) || [];
        }
        rows = mine.filter(r => r.username === me && r.day === day);
      } catch (e) { offline = true; }
      const seen = new Set(rows.map(r => r.client_id));
      const all = rows.concat(waiting.filter(w => !seen.has(w.client_id)))
        .sort((a, b) => (b.created_at || '9') .localeCompare(a.created_at || '9'));
      return { kid: s.kid, day, rows: all, total: all.reduce((t, r) => t + (r.points || 0), 0), offline };
    },

    /** Per-child local storage key for app state (so two children can share one Mac). */
    key: name => `${name}:${(KX.session() && KX.session().kid.username) || 'guest'}`,

    /** Kids pages: make sure someone is logged in and allowed to use this app. */
    requireApp(appId, home = '../../index.html') {
      const s = KX.session();
      if (!s || !s.kid.apps.includes(appId)) { location.replace(home); return null; }
      // pick up changes the parent made (settings apply from the next time the app opens)
      KX.refreshMe().then(f => { if (!f || !f.kid.apps.includes(appId)) location.replace(home); });
      return s;
    },

    // Parent page
    parentOverview: (from, to) => call('parent_overview', { p_from: from, p_to: to }),

    /** Is the AI helper set up (function deployed + Claude key present)? Checked once per page, 6 s max. */
    aiReady() {
      if (KX._aiReady) return KX._aiReady;
      const s = KX.session();
      if (!LIVE || !s || !s.token || !navigator.onLine) return Promise.resolve(false);
      const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 6000);
      KX._aiReady = fetch(`${cfg.supabaseUrl.replace(/\/$/, '')}/functions/v1/ai`, {
        signal: ctl.signal, headers: { apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` } })
        .then(r => r.ok ? r.json() : null).then(j => !!(j && j.ok && j.key)).catch(() => false)
        .finally(() => clearTimeout(timer));
      return KX._aiReady;
    },

    /** Ask the shared AI helper (Supabase function "ai"). Tasks: check-answers, hint, writing-feedback,
     *  make-questions, explain-mistake. Resolves to the task's result, or null when AI is not available
     *  (offline, demo mode, not set up, error) — callers keep an offline fallback. */
    async ai(task, input, { timeout = 30000 } = {}) {
      const s = KX.session();
      if (!LIVE || !s || !s.token) return null;
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), timeout);
      try {
        const r = await fetch(`${cfg.supabaseUrl.replace(/\/$/, '')}/functions/v1/ai`, {
          method: 'POST', signal: ctl.signal,
          headers: { 'Content-Type': 'application/json', apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` },
          body: JSON.stringify({ task, token: s.token, input }),
        });
        const j = await r.json().catch(() => null);
        if (j && j.ok) return j.result;
        console.warn('AI unavailable:', task, r.status, j && j.error, j && j.detail);
        return null;
      } catch (e) {
        console.warn('AI unavailable:', task, e && e.name);
        return null;
      } finally { clearTimeout(timer); }
    },
    parentSetApps: (username, apps) => call('parent_set_apps', { p_username: username, p_apps: apps }),
    parentSetSettings: (username, settings) => call('parent_set_settings', { p_username: username, p_settings: settings }),
  };
  function changed() { try { window.dispatchEvent(new Event('kx:changed')); } catch (e) { /* old browser */ } }
  window.KX = KX;
  window.addEventListener('online', () => KX.flush());
})();
