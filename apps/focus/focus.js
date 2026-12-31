'use strict';
/* Daily Focus Training — 雅格 (15–16), English only. About 25–30 minutes a day, 20 points at most (since 27 Dec 2026 every step counts double, KX.FOCUS_STEPS; 10 points finish the day).
 *  1 Prayer (3 min) → 2 Focus games: observe · spot the difference · rule hunt · memory · noise filter (~8 min); both are paid with Module 5
 *  → 3 Listen to a 5-minute lesson (text never shown), 5 MCQs; a wrong question is swapped for a new one until all are right,
 *    then the key points (+10) → 4 Deep dive (3 min, 30% harder), 3 MCQs the same way (+6)
 *  → 5 Two written answers (30+ words each), checked by AI (offline: key words) (+5) → Focus report (score 0–100, trend).
 * Lessons: lessons/index.js (FOCUS_INDEX) + lessons/<date>.js (FOCUS_LESSON). Testing: ?fast=1 shortens every timer. */
(function () {
  const APP = 'focus';
  const HUB = KX.requireApp(APP);
  if (!HUB) return;
  const $ = s => document.querySelector(s);
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (label, cls, fn) => { const b = mk('button', 'btn ' + (cls || ''), label); b.type = 'button'; if (fn) b.onclick = fn; return b; };
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const wordsOf = t => (String(t || '').match(/[A-Za-z0-9']+/g) || []);
  $('#demo').hidden = KX.LIVE;
  const FAST = /[?&]fast=1/.test(location.search);
  const app = $('#app');
  const first = HUB.kid.display_name.split(' ')[0];
  const today = KX.dayKey();
  const STEPS = KX.FOCUS_STEPS;
  const STORE = KX.key('focus-v1');
  const S = (() => { try { return Object.assign({ days: {}, levels: {}, hist: {} }, JSON.parse(localStorage.getItem(STORE) || '{}')); } catch (e) { return { days: {}, levels: {}, hist: {} }; } })();
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { /* storage full */ } };
  const D = () => S.days[today] || (S.days[today] = { done: {}, games: {}, t: {} });
  let timers = [];
  const clearTimers = () => { timers.forEach(t => { clearInterval(t); clearTimeout(t); }); timers = []; if (window.KXBg) KXBg.hold(false); try { KXVoice.stop(); } catch (e) { /* none */ } };
  const later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; };
  const every = (f, ms) => { const t = setInterval(f, ms); timers.push(t); return t; };
  function chime() {
    try { const c = new (window.AudioContext || window.webkitAudioContext)(); [523, 659, 784].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; o.connect(g); g.connect(c.destination);
      const t = c.currentTime + i * 0.18; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9); o.start(t); o.stop(t + 1); }); } catch (e) { /* no audio */ }
  }
  const say = (text, onEnd) => { try { KXVoice.speak(text, { lang: 'en-US', rate: 1, onEnd }); } catch (e) { onEnd && onEnd(); } };
  const coach = (icon, html) => { const c = mk('div', 'coach'); c.append(mk('span', 'ic', icon)); const t = mk('div'); t.innerHTML = html; c.appendChild(t); return c; };
  const CHEER = ['Locked in. That is what focus looks like.', 'Strong work — your attention held steady.', 'Nice. Every rep makes your focus sharper.',
    'Great job staying with it. Consistency beats talent.', 'That was solid concentration. Keep the momentum.', 'Well done — calm, steady and accurate.'];

  /* ---------- lesson ---------- */
  const IDX = window.FOCUS_INDEX || [];
  const entry = IDX.filter(x => x.date <= today).pop() || IDX[0] || null;
  let L = null;
  function loadLesson(entry0) {
    return new Promise(ok => {
      const entry = entry0 || (IDX.filter(x => x.date <= today).pop() || IDX[0] || null);
      if (!entry) return ok(null);
      if (window.__focus[entry.date]) return ok(window.__focus[entry.date]);
      const sc = mk('script'); sc.src = `lessons/${entry.date}.js?v=${(window.KXNav && KXNav.version) || ''}`;
      sc.onload = () => ok(window.__focus[entry.date] || null); sc.onerror = () => ok(null);
      document.head.appendChild(sc);
    });
  }

  /* ---------- questions still wrong after one swap: explained, then asked again in a later talk ---------- */
  const BACK_DAYS = 3, plus = n => { const t = new Date(today + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
  S.again = S.again || { at: 0, list: [] };
  const againSave = () => { S.again.at = Date.now(); save(); if (KX.quizProgressSave) KX.quizProgressSave(APP, 'again', S.again).catch(() => {}); };
  const againGet = async () => { const v = KX.quizProgress && await KX.quizProgress(APP, 'again').catch(() => null); if (v && Array.isArray(v.list) && (v.at || 0) > (S.again.at || 0)) { S.again = v; save(); } };

  /* ---------- points ---------- */
  function award(step, extra = {}) {
    const d = D();
    if (d.done[step]) return 0;
    d.done[step] = true; save();
    const s = STEPS.find(x => x.id === step);
    // No points for warm-up alone: Prayer and Focus games are paid with the last module, so that the full 20 points need the whole training.
    // 20 points a day is the limit (KX.capLeft, and the database: app_cap).
    let pts = HOLD.includes(step) ? 0 : s.points, held = 0;
    if (step === 'write') { held = HOLD.filter(h => d.done[h]).reduce((t, h) => t + STEPS.find(x => x.id === h).points, 0); pts += held; }
    pts = Math.max(0, Math.min(pts, KX.capLeft(APP))); (d.paid = d.paid || {})[step] = pts; save();
    KX.submit(APP, { once: `${today}:${step}`, points: pts, correct: extra.correct || 0, total: extra.total || 0,
      detail: Object.assign({ step, stepName: s.en, title: L && L.title, subject: L && L.subject, lesson: entry && entry.date,
        summary: `${s.en}${held ? ' (with Prayer & games)' : ''}${L ? ' · ' + L.title : ''}` }, extra) });
    return pts;
  }
  const HOLD = ['pray', 'games'];
  const ptsLabel = (id, done) => HOLD.includes(id) && !D().done.write ? (done ? '✓ · paid at Module 5' : `${STEPS.find(x => x.id === id).points} PTS · paid at Module 5`) : done ? (p => p ? `+${p} ✓` : '✓')((D().paid || {})[id]) : `${STEPS.find(x => x.id === id).points} PTS`;
  // Steps already done today on another computer count as done here too.
  async function syncFromServer() {
    try {
      const h = await KX.history(today); if (!h) return;
      const d = D(); let ch = false;
      h.rows.filter(r => r.app === APP && r.detail && r.detail.step).forEach(r => { if (!d.done[r.detail.step]) { d.done[r.detail.step] = true; ch = true; }
        if (r.detail.step === 'report' && typeof r.detail.focus === 'number') { S.hist[today] = r.detail.focus; ch = true; } });
      if (ch) save();
    } catch (e) { /* offline */ }
  }
  const doneCount = () => STEPS.filter(s => D().done[s.id]).length;
  const nextStep = () => STEPS.find(s => !D().done[s.id]);

  /* ---------- home ---------- */
  const MODS = [
    { id: 'pray', n: '🙏', t: 'Module 1 · Prayer', d: '3 minutes to quiet your mind and pray for today’s focus' },
    { id: 'games', n: '🧩', t: 'Module 2 · Focus games', d: 'Observe · spot the difference · rule hunt · memory · noise filter' },
    { id: 'listen', n: '🎧', t: 'Module 3 · Listen & answer', d: 'A 5-minute lesson, then 5 questions' },
    { id: 'deep', n: '🔬', t: 'Module 4 · Deep dive', d: '3 more minutes, about 30% harder, then 3 questions' },
    { id: 'write', n: '✍️', t: 'Module 5 · Think & write', d: 'Two answers in your own words (30+ words each)' },
  ];
  function home() {
    clearTimers(); window.scrollTo(0, 0);
    app.replaceChildren();
    const hero = mk('section', 'card hero');
    const l = mk('div');
    l.append(mk('div', 'kick', `Daily Focus Training · ${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}`));
    l.append(mk('h1', '', doneCount() === STEPS.length ? `All modules clear, ${first}. 🔥` : doneCount() ? `Welcome back, ${first}. Let’s keep going.` : `Ready to focus, ${first}?`));
    l.append(mk('p', 'mu', L ? `Today’s lesson: ${L.subject} — “${L.title}”. About 25–30 minutes. Every module is worth double now, up to 20 points a day: 10 after Module 3, 16 after Module 4, 20 after Module 5 (Prayer and games are paid there). A question you miss is explained and swapped once, then you go on. Get 10 points here or 15 in SSP Studies today, or lose ${Math.abs(KX.appMiss('focus', today))} at 23:59. Put your phone away and close other tabs.` : 'Today’s lesson is not ready yet — you can still do Modules 1 and 2.'));
    const tr = mk('div'); tr.append(mk('div', 'kick', 'Focus score · last 14 days'));
    const bars = mk('div', 'trend');
    for (let i = 13; i >= 0; i--) { const dt = new Date(); dt.setDate(dt.getDate() - i); const k = KX.dayKey(dt); const v = S.hist[k];
      const b = mk('i', k === today ? 'today' : ''); b.style.height = `${v ? Math.max(6, v) : 3}%`; b.title = `${k}: ${v != null ? v : '—'}`; bars.appendChild(b); }
    tr.appendChild(bars); l.appendChild(tr);
    const sc = mk('div', 'score'); const v = S.hist[today];
    sc.append(KX.donut(Math.round(doneCount() / STEPS.length * 100), { size: 110, stroke: 7, label: `${doneCount()} of ${STEPS.length} modules done` }),
      mk('b', '', v != null ? String(v) : `${doneCount()}/${STEPS.length}`), mk('span', '', v != null ? 'focus score today' : 'modules done'));
    hero.append(l, sc);
    app.appendChild(hero);
    const mods = mk('section', 'mods');
    const nx = nextStep();
    MODS.forEach((m, i) => {
      const s = STEPS.find(x => x.id === m.id), done = !!D().done[m.id];
      const open = done || (nx && nx.id === m.id) || (m.id === 'games' && D().done.pray) ;
      const b = mk('button', 'mod' + (done ? ' done' : nx && nx.id === m.id ? ' next' : '')); b.type = 'button';
      if (!open || ((m.id === 'listen' || m.id === 'deep' || m.id === 'write') && !L)) b.setAttribute('aria-disabled', 'true');
      const tx = mk('div'); tx.append(mk('div', 't', m.t), mk('div', 'd', m.d));
      b.append(mk('div', 'n', done ? '✓' : m.n), tx, mk('div', 's', ptsLabel(m.id, done)));
      b.onclick = () => { if (b.getAttribute('aria-disabled') === 'true') return; go(m.id); };
      mods.appendChild(b);
    });
    app.appendChild(mods);
    const row = mk('div', 'row');
    if (nx) row.appendChild(btn(doneCount() ? `Continue: ${MODS.find(m => m.id === nx.id).t.split('· ')[1]} ▸` : 'Start training ▸', 'big', () => go(nx.id)));
    else row.appendChild(btn('See today’s focus report ▸', 'big', report));
    app.appendChild(row);
    app.appendChild(coach('💡', 'Focus is a skill, like a sport. A few minutes of hard, honest attention every day builds it faster than one long session once a week.'));
  }
  if (FAST) window.FOCUS_GO = id => go(id);
  function go(id) { ({ pray, games, listen: () => listen(false), deep: () => listen(true), write })[id](); }
  function header(title, step, extra) {
    const h = mk('div', 'stephd');
    const l = mk('div'); l.append(mk('div', 'kick', title), mk('h2', '', extra || ''));
    const r = mk('div', 'row');
    if (step) { const s = STEPS.find(x => x.id === step); r.appendChild(mk('span', 'pill' + (D().done[step] ? ' ok' : ''), D().done[step] ? ptsLabel(step, true).replace('✓', '✓ DONE') : ptsLabel(step, false))); }
    r.appendChild(btn('⌂ Modules', 'ghost', home));
    h.append(l, r);
    return h;
  }
  function nextBtn(after) {
    const n = nextStep();
    if (!n) return btn('See your focus report ▸', 'big', report);
    return btn(`Next: ${MODS.find(m => m.id === n.id).t.split('· ')[1]} ▸`, 'big', () => go(n.id));
  }

  /* ---------- Module 1: prayer ---------- */
  const PRAY_SEC = FAST ? 6 : 180;
  const PRAYERS = [
    { e: '🧠', t: 'A quiet, clear mind', d: 'Ask God to calm the noise in your head so you can be fully present.' },
    { e: '🎯', t: 'Focus for today’s training', d: 'Pray for attention, patience and honesty in every exercise.' },
    { e: '📚', t: 'My studies and exams', d: 'Ask for wisdom to understand, remember and use what you learn.' },
    { e: '⚽', t: 'My sport and my body', d: 'Pray for strength, health, discipline and safety in training.' },
    { e: '👨‍👩‍👦', t: 'My family', d: 'Dad, Mum, Joshua, Grandma and Aunt Jiaxin — their health, peace and needs.' },
    { e: '🤍', t: 'Thankfulness', d: 'Thank God for one good thing from today or yesterday.' },
  ];
  function pray() {
    clearTimers(); window.scrollTo(0, 0); app.replaceChildren();
    const c = mk('section', 'card'); c.appendChild(header('Module 1 of 5', 'pray', '🙏 3 minutes of prayer for focus'));
    c.appendChild(coach('🌿', 'Sit comfortably, breathe slowly, and talk to God in your own words. The list lights up to guide you — there is no rush. When time is up you will hear a chime.'));
    const clock = mk('div', 'clock', mmss(PRAY_SEC)); c.appendChild(clock);
    const list = mk('div', 'plist');
    const items = PRAYERS.map(p => { const it = mk('div', 'pitem'); const tx = mk('div'); tx.append(mk('b', '', p.t), mk('span', '', p.d)); it.append(mk('span', 'e', p.e), tx); list.appendChild(it); return it; });
    c.appendChild(list);
    const row = mk('div', 'row'); row.style.marginTop = '14px'; c.appendChild(row);
    app.appendChild(c);
    const start = btn(D().done.pray ? '↻ Pray again' : '▶ Start prayer time', 'big', () => {
      start.remove(); const t0 = Date.now();
      say('Prayer time. Three minutes. Quiet your mind and pray for today’s focus.');
      every(() => {
        const el = (Date.now() - t0) / 1000, left = Math.max(0, PRAY_SEC - el);
        clock.textContent = mmss(left);
        const k = Math.min(items.length - 1, Math.floor(el / (PRAY_SEC / items.length)));
        items.forEach((it, i) => { it.classList.toggle('now', i === k && left > 0); it.classList.toggle('past', i < k || left === 0); });
        if (left <= 0) {
          clearTimers(); chime(); clock.textContent = 'Amen 🙏';
          say('Prayer time is over. Amen. Now let’s train your focus.');
          const pts = award('pray', { seconds: PRAY_SEC });
          row.replaceChildren(nextBtn());
          c.insertBefore(coach('✅', `<b>Prayer time is over.</b> ${pts ? `+${pts} points. ` : ''}A calm start makes everything after it sharper. Next: five quick focus games.`), clock);
        }
      }, 250);
    });
    row.appendChild(start);
    if (D().done.pray) row.appendChild(nextBtn());
  }

  /* ---------- Module 2: focus games ---------- */
  const GAME_SEC = FAST ? 15 : 95;
  const COLORS = [['red', '#ff5a6a'], ['blue', '#3d8bff'], ['green', '#3ddc84'], ['yellow', '#ffd23f'], ['purple', '#b07cff']];
  const SHAPES = ['circle', 'square', 'triangle', 'diamond', 'star'];
  function shapeSvg(shape, color, size = 36, rot = 0) {
    const c = size / 2, r = size * 0.4, s = size;
    let body = '';
    if (shape === 'circle') body = `<circle cx="${c}" cy="${c}" r="${r}"/>`;
    else if (shape === 'square') body = `<rect x="${c - r}" y="${c - r}" width="${r * 2}" height="${r * 2}" rx="3"/>`;
    else if (shape === 'triangle') body = `<polygon points="${c},${c - r} ${c + r},${c + r * 0.85} ${c - r},${c + r * 0.85}"/>`;
    else if (shape === 'diamond') body = `<polygon points="${c},${c - r} ${c + r},${c} ${c},${c + r} ${c - r},${c}"/>`;
    else { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; p.push(`${(c + rr * Math.cos(a)).toFixed(1)},${(c + rr * Math.sin(a)).toFixed(1)}`); } body = `<polygon points="${p.join(' ')}"/>`; }
    return `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" aria-hidden="true"><g fill="${color}" transform="rotate(${rot} ${c} ${c})">${body}</g></svg>`;
  }
  const lvl = id => Math.max(1, Math.min(12, S.levels[id] || 1));

  /* From 1 Jan 2027 the games are 9% harder (his father's wish, 31 Dec 2026): 9% less time to look, remember and react; the two games
   * without a clock use a 9% higher level, so some of their rounds already come from the next level. */
  const HARD = today >= '2027-01-01' ? 1.09 : 1, up = L => { const v = L * HARD; return Math.min(12, Math.floor(v) + (Math.random() < v % 1 ? 1 : 0)); };
  const GAMES = [
    { id: 'observe', name: 'Shape Scan', icon: '👁️', skill: 'Observation',
      how: 'A group of shapes appears for a few seconds. Study it carefully — then answer a question about what you saw.' },
    { id: 'diff', name: 'Spot the Difference', icon: '🔍', skill: 'Detail',
      how: 'The two boards look the same, but a few squares on the RIGHT are different (colour, shape or turn). Tap every difference on the right board.' },
    { id: 'rule', name: 'Rule Hunt', icon: '🎯', skill: 'Selective attention',
      how: 'Read the rule at the top, then tap every square that matches it — and nothing else. Press “Done” when you think you have them all.' },
    { id: 'memory', name: 'Memory Lock', icon: '🧠', skill: 'Working memory',
      how: 'Remember a sequence of numbers or lit squares, then enter it in the same order. At higher levels you type the numbers backwards.' },
    { id: 'filter', name: 'Noise Filter', icon: '🎧', skill: 'Ignoring distractions',
      how: 'Arrows: answer the direction of the MIDDLE arrow only. Colour words: answer the INK colour, not the word. Be quick and accurate — use the buttons or the arrow keys.' },
  ];

  function games() {
    clearTimers(); window.scrollTo(0, 0);
    const d = D();
    const gi = GAMES.findIndex(g => !d.games[g.id]);
    if (gi < 0) return gamesDone();
    const g = GAMES[gi];
    app.replaceChildren();
    const c = mk('section', 'card'); c.appendChild(header(`Module 2 of 5 · Game ${gi + 1} of 5`, 'games', `${g.icon} ${g.name}`));
    c.appendChild(coach('🧭', `<b>${g.skill}.</b> ${g.how}`));
    const info = mk('p', 'mu', `Level ${lvl(g.id)} · about ${Math.round(GAME_SEC / 60 * 10) / 10} minutes · accuracy matters more than speed. Level goes up when you score 85% or more.`);
    c.appendChild(info);
    const row = mk('div', 'row'); row.appendChild(btn('▶ Start', 'big', () => runGame(g, gi))); c.appendChild(row);
    app.appendChild(c);
  }

  function runGame(g, gi) {
    clearTimers(); app.replaceChildren();
    const L0 = lvl(g.id);
    const c = mk('section', 'card'); c.appendChild(header(`Game ${gi + 1} of 5 · ${g.skill}`, null, `${g.icon} ${g.name} · Level ${L0}`));
    const bar = mk('div', 'gbar'); const tb = mk('div', 'gtime'); const ti = mk('i'); ti.style.width = '100%'; tb.appendChild(ti);
    const tl = mk('span', 'pill', mmss(GAME_SEC)); const sc = mk('span', 'pill', '0 / 0'); bar.append(tb, tl, sc); c.appendChild(bar);
    const stage = mk('div', 'stage'); c.appendChild(stage);
    const fb = mk('div', 'fb'); c.appendChild(fb);
    app.appendChild(c);
    let right = 0, total = 0, over = false, rts = [];
    const t0 = Date.now();
    const tick = every(() => { const left = Math.max(0, GAME_SEC - (Date.now() - t0) / 1000); ti.style.width = `${left / GAME_SEC * 100}%`; tl.textContent = mmss(left); if (left <= 0) over = true; }, 200);
    const result = (ok, msg, rt) => {
      total++; if (ok) right++; if (rt) rts.push(rt); if (window.KXAttn) KXAttn.answer({ ok, skip: true });
      sc.textContent = `${right} / ${total}`;
      fb.className = 'fb ' + (ok ? 'ok' : 'bad'); fb.textContent = msg || (ok ? '✓ Correct' : '✗ Not quite');
      later(() => { fb.textContent = ''; if (over) finish(); else next(); }, ok ? 450 : 900);
    };
    const next = () => { stage.replaceChildren(); ROUND[g.id](stage, L0, result); };
    function finish() {
      clearInterval(tick); clearTimers();
      const acc = total ? right / total : 0;
      const score = Math.round(acc * 70 + L0 / 12 * 30);
      const L1 = Math.max(1, Math.min(12, L0 + (acc >= 0.85 && total >= 3 ? 1 : acc < 0.6 ? -1 : 0)));
      S.levels[g.id] = L1;
      D().games[g.id] = { score, acc: Math.round(acc * 100), right, total, level: L0, next: L1, rt: rts.length ? Math.round(rts.reduce((a, b) => a + b, 0) / rts.length) : null };
      save();
      app.replaceChildren();
      const r = mk('section', 'card'); r.appendChild(header(`Game ${gi + 1} of 5 · done`, null, `${g.icon} ${g.name}`));
      const res = mk('div', 'result');
      const box = (l, v) => { const b = mk('div', 'rbox'); b.append(mk('small', '', l), mk('b', '', v)); return b; };
      res.append(box('Accuracy', `${Math.round(acc * 100)}%`), box('Correct', `${right} / ${total}`), box('Game score', String(score)),
        box('Level', L1 > L0 ? `${L0} → ${L1} ⬆` : L1 < L0 ? `${L0} → ${L1}` : String(L0)));
      r.appendChild(res);
      r.appendChild(coach(L1 > L0 ? '🚀' : acc >= 0.7 ? '💪' : '🌱', L1 > L0 ? `<b>Level up!</b> ${pick(CHEER)}` : acc >= 0.7 ? `<b>Good control.</b> Stay this accurate and the next level unlocks.` :
        `<b>That one was tough — and that is the point.</b> Slow down a little and check before you answer. The level adjusts so it stays just hard enough.`));
      const row = mk('div', 'row');
      row.appendChild(gi < GAMES.length - 1 ? btn(`Next game: ${GAMES[gi + 1].name} ▸`, 'big', games) : btn('Finish focus games ▸', 'big', gamesDone));
      r.appendChild(row);
      app.appendChild(r);
    }
    next();
  }

  const ROUND = {
    // Shape Scan: memorise a set of shapes, then count one kind.
    observe(stage, L, done) {
      const n = Math.min(26, 6 + Math.round(L * 1.6)), view = Math.max(2.2, 6.5 - L * 0.35) / HARD * (FAST ? 0.4 : 1);
      const cols = 6, rows = Math.ceil(n / cols) + 1, cells = shuffle([...Array(cols * rows).keys()]).slice(0, n);
      const items = cells.map(() => [pick(SHAPES.slice(0, 3 + Math.min(2, Math.floor(L / 3)))), pick(COLORS.slice(0, 3 + Math.min(2, Math.floor(L / 4))))]);
      const box = mk('div', 'shapes');
      const W = cols * 50, H = rows * 50;
      box.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="shapes to remember">${cells.map((ci, i) => {
        const [sh, [, col]] = items[i]; const x = (ci % cols) * 50 + 7, y = Math.floor(ci / cols) * 50 + 7;
        return `<g transform="translate(${x} ${y})">${shapeSvg(sh, col, 36).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`; }).join('')}</svg>`;
      stage.append(mk('div', 'mu', `Memorise: ${Math.round(view * 10) / 10} seconds`), box);
      later(() => {
        const [ts, [tc]] = pick(items);
        const ans = items.filter(([s, [c]]) => s === ts && c === tc).length;
        const opts = shuffle([...new Set([ans, ans + 1, Math.max(0, ans - 1), ans + 2, Math.max(0, ans - 2)])].slice(0, 4));
        while (opts.length < 4) opts.push(opts.length + ans + 2);
        stage.replaceChildren(mk('h2', '', `How many ${tc} ${ts}s were there?`));
        const q = mk('div', 'qopts'); const t1 = Date.now();
        shuffle(opts).forEach(o => q.appendChild(btn(String(o), 'ghost big', () => done(o === ans, o === ans ? '✓ Correct' : `✗ It was ${ans}`, Date.now() - t1))));
        stage.appendChild(q);
      }, view * 1000);
    },
    // Spot the Difference: tap the changed squares on the right board.
    diff(stage, L0, done) {
      const L = up(L0);
      const n = Math.min(8, 4 + Math.floor(L / 3)), k = 1 + Math.floor(L / 5), size = n > 6 ? 34 : 42;
      const base = [...Array(n * n)].map(() => ({ s: pick(SHAPES), c: pick(COLORS)[1], r: 0 }));
      const changed = new Set(shuffle([...Array(n * n).keys()]).slice(0, k));
      const right = base.map((b, i) => { if (!changed.has(i)) return b; const m = rnd(3);
        if (m === 0) { let c; do { c = pick(COLORS)[1]; } while (c === b.c); return { ...b, c }; }
        if (m === 1) { let s; do { s = pick(SHAPES); } while (s === b.s || (b.s === 'circle' && s === 'circle')); return { ...b, s }; }
        return b.s === 'circle' ? { ...b, c: COLORS.find(x => x[1] !== b.c)[1] } : { ...b, r: b.s === 'triangle' ? 180 : 45 }; });
      const tw = mk('div', 'twin');
      const board = (cells, clickable) => { const g = mk('div', 'board'); g.style.gridTemplateColumns = `repeat(${n}, ${size}px)`;
        cells.forEach((cl, i) => { const b = mk(clickable ? 'button' : 'div', 'cellb'); if (clickable) { b.type = 'button'; b.setAttribute('aria-label', `square ${i + 1}`); }
          b.innerHTML = shapeSvg(cl.s, cl.c, size - 10, cl.r); g.appendChild(b); if (clickable) b.onclick = () => tap(i, b); }); return g; };
      let found = 0, wrong = 0; const t1 = Date.now();
      function tap(i, b) {
        if (b.classList.contains('hit')) return;
        if (changed.has(i)) { b.classList.add('hit'); found++; if (found === k) done(wrong <= 1, wrong ? `✓ Found all ${k} (${wrong} wrong tap${wrong > 1 ? 's' : ''})` : `✓ Found all ${k}`, Date.now() - t1); }
        else { b.classList.add('miss'); wrong++; if (wrong >= 3) done(false, `✗ Too many wrong taps — there ${k > 1 ? 'were' : 'was'} ${k} difference${k > 1 ? 's' : ''}`); }
      }
      const a = mk('div'); a.append(mk('div', 'lab', 'ORIGINAL'), board(base, false));
      const b = mk('div'); b.append(mk('div', 'lab', `TAP THE ${k} DIFFERENCE${k > 1 ? 'S' : ''}`), board(right, true));
      tw.append(a, b); stage.appendChild(tw);
    },
    // Rule Hunt: tap every square that follows the rule.
    rule(stage, L0, done) {
      const L = up(L0);
      const n = Math.min(7, 5 + Math.floor(L / 5)), cols = COLORS.slice(0, L < 4 ? 3 : 4);
      const RULES = [
        [c => c.col === 'blue', 'Tap every BLUE number'],
        [c => c.v % 2 === 0, 'Tap every EVEN number'],
        [c => c.v % 2 === 0 && c.col === 'red', 'Tap every EVEN number that is RED'],
        [c => c.v > 5 && c.col !== 'green', 'Tap every number GREATER than 5 that is NOT green'],
        [c => c.v % 3 === 0 && c.v > 0 && (c.col === 'blue' || c.col === 'yellow'), 'Tap every multiple of 3 that is BLUE or YELLOW'],
        [c => (c.v < 4 && c.col === 'yellow') || (c.v > 6 && c.col === 'blue'), 'Tap YELLOW numbers below 4 and BLUE numbers above 6'],
      ];
      const [test, text] = RULES[Math.min(RULES.length - 1, Math.floor((L - 1) / 2) + rnd(2))];
      let cells, tgt;
      do { cells = [...Array(n * n)].map(() => { const [col, hex] = pick(cols); return { v: rnd(10), col, hex }; }); tgt = cells.filter(test).length; } while (tgt < 3 || tgt > n * n / 2.5);
      stage.appendChild(mk('h2', '', text + '.'));
      const g = mk('div', 'board'); g.style.gridTemplateColumns = `repeat(${n}, 46px)`;
      let found = 0, wrong = 0; const t1 = Date.now();
      cells.forEach((cl, i) => { const b = mk('button', 'cellb tok', String(cl.v)); b.type = 'button'; b.style.color = cl.hex; b.setAttribute('aria-label', `${cl.col} ${cl.v}`);
        b.onclick = () => { if (b.classList.contains('hit') || b.classList.contains('miss')) return;
          if (test(cl)) { b.classList.add('hit'); found++; } else { b.classList.add('miss'); wrong++; } }; g.appendChild(b); });
      stage.appendChild(g);
      stage.appendChild(btn('Done ✓', '', () => done(found === tgt && wrong <= 1, found === tgt && wrong <= 1 ? `✓ All ${tgt} found` : `✗ Found ${found} of ${tgt}${wrong ? `, ${wrong} wrong` : ''}`, Date.now() - t1)));
    },
    // Memory Lock: digits (backwards at higher levels) or a pattern of lit squares.
    memory(stage, L, done) {
      const pattern = Math.random() < 0.45;
      const len = Math.min(9, 3 + Math.floor(L / 2)), gap = Math.max(450, 950 - L * 40) / HARD * (FAST ? 0.5 : 1);
      if (!pattern) {
        const seq = [...Array(len)].map(() => rnd(10)), back = L >= 7 && Math.random() < 0.5;
        const disp = mk('div', 'digits', ''); stage.append(mk('div', 'mu', back ? 'Remember the numbers — you will type them BACKWARDS' : 'Remember the numbers in order'), disp);
        seq.forEach((v, i) => later(() => { disp.textContent = String(v); later(() => { disp.textContent = ''; }, gap * 0.7); }, i * gap + 400));
        later(() => {
          stage.replaceChildren(mk('h2', '', back ? 'Type them BACKWARDS' : 'Type them in order'));
          const en = mk('div', 'entry', ''); stage.appendChild(en); let typed = '';
          const kp = mk('div', 'keypad'); const t1 = Date.now();
          const fin = () => { const want = (back ? seq.slice().reverse() : seq).join(''); done(typed === want, typed === want ? '✓ Perfect recall' : `✗ It was ${want}`, Date.now() - t1); document.removeEventListener('keydown', key); };
          const add = v => { if (typed.length >= len) return; typed += v; en.textContent = typed; if (typed.length === len) later(fin, 250); };
          [1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '✓'].forEach(v => { const b = mk('button', 'key', String(v)); b.type = 'button';
            b.onclick = () => { if (v === '⌫') { typed = typed.slice(0, -1); en.textContent = typed; } else if (v === '✓') fin(); else add(String(v)); }; kp.appendChild(b); });
          const key = e => { if (/^[0-9]$/.test(e.key)) add(e.key); else if (e.key === 'Backspace') { typed = typed.slice(0, -1); en.textContent = typed; } else if (e.key === 'Enter') fin(); };
          document.addEventListener('keydown', key); timers.push(setTimeout(() => document.removeEventListener('keydown', key), 120000));
          stage.appendChild(kp);
        }, len * gap + 600);
      } else {
        const n = L < 6 ? 4 : 5, seq = shuffle([...Array(n * n).keys()]).slice(0, Math.min(8, 3 + Math.floor(L / 2)));
        stage.appendChild(mk('div', 'mu', 'Watch the squares light up — then tap them in the same order'));
        const g = mk('div', 'board'); g.style.gridTemplateColumns = `repeat(${n}, 54px)`;
        const cells = [...Array(n * n)].map((_, i) => { const b = mk('button', 'cellb'); b.type = 'button'; b.disabled = true; b.setAttribute('aria-label', `square ${i + 1}`); g.appendChild(b); return b; });
        stage.appendChild(g);
        seq.forEach((ci, i) => later(() => { cells[ci].classList.add('lit'); later(() => cells[ci].classList.remove('lit'), gap * 0.7); }, i * gap + 500));
        later(() => {
          stage.firstChild.textContent = 'Your turn: tap them in order'; let p = 0; const t1 = Date.now();
          cells.forEach((b, i) => { b.disabled = false; b.onclick = () => {
            if (i === seq[p]) { b.classList.add('hit'); p++; if (p === seq.length) done(true, '✓ Perfect sequence', Date.now() - t1); }
            else { b.classList.add('miss'); cells[seq[p]].classList.add('lit'); cells.forEach(x => { x.disabled = true; }); done(false, '✗ Not quite — the right square is lit'); } }; });
        }, seq.length * gap + 700);
      }
    },
    // Noise Filter: flanker arrows and colour-word (Stroop) trials.
    filter(stage, L, done) {
      const limit = Math.max(1100, 3000 - L * 160) / HARD * (FAST ? 1.5 : 1);
      const t1 = Date.now(); let ended = false;
      const end = (ok, msg) => { if (ended) return; ended = true; document.removeEventListener('keydown', key); done(ok, msg, Date.now() - t1); };
      const tm = later(() => end(false, '✗ Too slow — trust your first look'), limit);
      let key = () => {};
      if (Math.random() < 0.5) {
        const dir = Math.random() < 0.5 ? '←' : '→', inc = Math.random() < Math.min(0.75, 0.35 + L * 0.04);
        const fl = inc ? (dir === '←' ? '→' : '←') : dir, sz = L >= 6 ? 3 : 2;
        stage.append(mk('div', 'mu', 'Which way does the MIDDLE arrow point?'), mk('div', 'flank', fl.repeat(sz) + dir + fl.repeat(sz)));
        const r = mk('div', 'qopts');
        const ans = v => { clearTimeout(tm); end(v === dir, v === dir ? '✓ Correct' : '✗ Middle arrow only'); };
        r.append(btn('← Left', 'ghost big', () => ans('←')), btn('Right →', 'ghost big', () => ans('→')));
        key = e => { if (e.key === 'ArrowLeft') ans('←'); else if (e.key === 'ArrowRight') ans('→'); };
        stage.appendChild(r);
      } else {
        const ink = pick(COLORS.slice(0, 4)), inc = Math.random() < Math.min(0.8, 0.4 + L * 0.04);
        const word = inc ? pick(COLORS.slice(0, 4).filter(c => c !== ink))[0] : ink[0];
        const w = mk('div', 'stroop', word.toUpperCase()); w.style.color = ink[1];
        stage.append(mk('div', 'mu', 'Tap the INK colour (ignore the word)'), w);
        const r = mk('div', 'qopts');
        COLORS.slice(0, 4).forEach(([nm, hex], i) => { const b = btn(`${i + 1} ${nm}`, 'ghost', () => { clearTimeout(tm); end(nm === ink[0], nm === ink[0] ? '✓ Correct' : `✗ The ink was ${ink[0]}`); }); b.style.borderColor = hex; r.appendChild(b); });
        key = e => { const i = '1234'.indexOf(e.key); if (i >= 0) { clearTimeout(tm); const nm = COLORS[i][0]; end(nm === ink[0], nm === ink[0] ? '✓ Correct' : `✗ The ink was ${ink[0]}`); } };
        stage.appendChild(r);
      }
      document.addEventListener('keydown', key);
    },
  };

  function gamesDone() {
    clearTimers(); window.scrollTo(0, 0);
    const g = D().games, avg = Math.round(GAMES.reduce((t, x) => t + ((g[x.id] && g[x.id].score) || 0), 0) / GAMES.length);
    const pts = award('games', { score: avg, games: Object.fromEntries(GAMES.map(x => [x.id, g[x.id] || null])), correct: GAMES.filter(x => g[x.id] && g[x.id].acc >= 70).length, total: GAMES.length });
    app.replaceChildren();
    const c = mk('section', 'card'); c.appendChild(header('Module 2 of 5 · complete', 'games', '🧩 Focus games — results'));
    const res = mk('div', 'result');
    GAMES.forEach(x => { const r = g[x.id] || {}; const b = mk('div', 'rbox'); b.append(mk('small', '', `${x.icon} ${x.name}`), mk('b', '', `${r.acc != null ? r.acc : 0}%`), mk('div', 'mu', `Level ${r.level || 1}${r.next > r.level ? ` → ${r.next} ⬆` : ''}`)); res.appendChild(b); });
    c.appendChild(res);
    c.appendChild(coach('🔥', `<b>Focus games complete${pts ? ` — +${pts} points` : ''}.</b> Average game score ${avg}. Your brain is warmed up — this is the best moment to listen. Next: a 5-minute lesson. No text on screen: just you and the voice.`));
    const row = mk('div', 'row'); row.appendChild(nextBtn()); c.appendChild(row);
    app.appendChild(c);
  }

  /* ---------- Modules 3 & 4: listen, then answer ---------- */
  function player(paras, onHeard) {
    const wrap = mk('div', 'player');
    const wave = mk('div', 'wave'); for (let i = 0; i < 28; i++) wave.appendChild(mk('i'));
    const tr = mk('div', 'ptrack'); const ti = mk('i'); ti.style.width = '0%'; tr.appendChild(ti);
    const tm = mk('div', 'ptime');
    const row = mk('div', 'row'); row.style.justifyContent = 'center';
    const wc = paras.map(p => wordsOf(p).length), total = wc.reduce((a, b) => a + b, 0), secPerWord = 0.42;
    const totalSec = Math.round(total * secPerWord);
    tm.textContent = `0:00 / ~${mmss(totalSec)}`;
    let idx = 0, playing = false, token = 0, startAt = 0, doneWords = 0, tick = null;
    const paint = () => { const inPara = playing ? Math.min(wc[idx] || 0, (Date.now() - startAt) / 1000 / secPerWord) : 0; const w = doneWords + inPara;
      ti.style.width = `${Math.min(100, w / total * 100)}%`; tm.textContent = `${mmss(w * secPerWord)} / ~${mmss(totalSec)}`; };
    const playFrom = i => {
      const my = ++token; idx = i; playing = true; wave.classList.add('on'); pb.textContent = '⏸ Pause';
      doneWords = wc.slice(0, i).reduce((a, b) => a + b, 0); startAt = Date.now();
      if (!tick) { tick = setInterval(paint, 300); timers.push(tick); }
      if (FAST) { later(() => { if (my === token) { playing = false; wave.classList.remove('on'); doneWords = total; paint(); pb.textContent = '↻ Listen again'; onHeard(); } }, 1200); return; }
      KXVoice.speak(paras[i], { lang: 'en-US', rate: 1, onEnd: () => {
        if (my !== token) return;
        if (i + 1 < paras.length) { later(() => { if (my === token) playFrom(i + 1); }, 450); }
        else { playing = false; wave.classList.remove('on'); doneWords = total; paint(); pb.textContent = '↻ Listen again'; idx = 0; onHeard(); }
      } });
    };
    const pb = btn('▶ Play', 'big', () => {
      if (playing) { token++; KXVoice.stop(); playing = false; wave.classList.remove('on'); doneWords = wc.slice(0, idx).reduce((a, b) => a + b, 0); paint(); pb.textContent = '▶ Resume'; }
      else playFrom(pb.textContent.includes('again') ? 0 : idx);
    });
    const rs = btn('⟲ From the start', 'ghost', () => { token++; KXVoice.stop(); playFrom(0); });
    row.append(pb, rs);
    wrap.append(wave, tr, tm, row);
    return { el: wrap, stop: () => { token++; KXVoice.stop(); playing = false; wave.classList.remove('on'); } };
  }

  function listen(deepMode) {
    clearTimers(); window.scrollTo(0, 0);
    if (!L) return home();
    if (window.KXBg) KXBg.hold(true);   // no music in the listening modules
    const step = deepMode ? 'deep' : 'listen';
    const src = deepMode ? L.deep : L;
    const pool = src.mcq.slice(), base = pool.length, show = deepMode ? 3 : 5;      // pool[base]: one question from an earlier talk
    const d = D(), d1 = D; const st = d[step] || (d[step] = { heard: false, tries: 0, first: null });
    app.replaceChildren();
    const c = mk('section', 'card');
    c.appendChild(header(deepMode ? 'Module 4 of 5 · Deep dive' : 'Module 3 of 5 · Listen', step, deepMode ? `🔬 ${L.deep.title}` : `🎧 ${L.subject}: ${L.title}`));
    c.appendChild(coach(deepMode ? '⚡' : '🎧', deepMode
      ? `<b>Level up: about 30% harder.</b> More detail and more technical words — stay with every sentence. ${st.heard ? 'You can listen again any time.' : 'Listen to the end, then answer 3 questions.'}`
      : `<b>${L.intro}</b><br>Sit still, eyes on the screen or closed, and follow every sentence. The answers are not shown — they are in what you hear. ${st.heard ? 'You can listen again any time.' : 'After the talk: 5 questions.'}`));
    const pl = player(src.script, () => { if (!st.heard) { st.heard = true; save(); quiz(); } });
    c.appendChild(pl.el);
    const qbox = mk('div'); qbox.style.display = 'grid'; qbox.style.gap = '12px'; c.appendChild(qbox);
    app.appendChild(c);
    if (FAST && !st.heard) { const sk = btn('(test) Mark as heard', 'ghost', () => { st.heard = true; save(); sk.remove(); quiz(); }); c.appendChild(sk); }
    if (st.heard) quiz();

    async function old() {      // a question he could not do some days ago
      if (!st.set && !st.old) { await againGet(); const e = S.again.list.find(e => e.m === step && e.due <= today && e.date !== entry.date); if (e) st.old = e; }
      if (st.old && !pool[base]) { const o = await loadLesson({ date: st.old.date }), q = o && (deepMode ? o.deep : o).mcq[st.old.i];
        if (q) pool.push({ ...q, old: `From an earlier talk: ${o.title}` }); else if (!st.set || !st.set.includes(base)) st.old = null; else { st.set = null; st.used = null; st.pick = {}; st.old = null; } }
      old.ok = true;
    }
    function quiz() {
      if (!old.ok) return old().then(quiz);
      qbox.replaceChildren();
      if (d.done[step]) return summary(true);
      let set = st.set && st.set.length === show ? st.set : shuffle([...Array(base).keys()]).slice(0, show);
      if (!st.set && pool[base]) set[show - 1] = base;
      st.set = set; st.used = st.used || set.slice(); save();
      const sel = st.pick || (st.pick = {});     // kept: leaving and coming back keeps the picked answers
      const keep = () => { st.at = Date.now(); save(); clearTimeout(quiz.t); if (KX.quizProgressSave) quiz.t = setTimeout(() => KX.quizProgressSave('focus', `${today}:${step}`, { set: st.set, old: st.old, used: st.used, pick: st.pick, tries: st.tries, first: st.first, at: st.at }).catch(() => {}), 1000); };
      if (!quiz.asked && KX.quizProgress) {      // another computer / the other app may be further on
        quiz.asked = true;
        KX.quizProgress('focus', `${today}:${step}`).then(d => { if (d && d.set && (d.at || 0) > (st.at || 0) && !d1().done[step]) { old.ok = false; pool.length = base; Object.assign(st, { set: d.set, old: d.old || null, used: d.used, pick: d.pick || {}, tries: d.tries || 0, first: d.first, at: d.at }); save(); quiz(); } }).catch(() => {});
      }
      qbox.appendChild(mk('h2', '', `${show} questions${st.tries ? ` · try ${st.tries + 1}` : ''}`));
      qbox.appendChild(mk('p', 'mu', st.tries ? 'The questions you missed are new ones now. After this check you go on.' : 'Answer all of them, then check. A wrong one is explained and swapped once for a new question.'));
      const cards = set.map((qi, k) => {
        const q = pool[qi]; const card = mk('div', 'q'); if (q.old) card.appendChild(mk('p', 'mu', q.old)); card.appendChild(mk('div', 'qq', `${k + 1}. ${q.q}`));
        const os = mk('div', 'opts');
        q.options.forEach((o, oi) => { const b = mk('button', 'opt', o); b.type = 'button';
          if (sel[k] === oi) b.classList.add('sel');
          b.onclick = () => { sel[k] = oi; keep(); os.querySelectorAll('.opt').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); chk.disabled = Object.keys(sel).length < set.length; }; os.appendChild(b); });
        card.appendChild(os); qbox.appendChild(card); return card;
      });
      const chk = btn('Check answers ✓', 'big', () => {
        st.tries++;
        const wrongK = set.map((qi, k) => sel[k] === pool[qi].answer ? -1 : k).filter(k => k >= 0);
        set.forEach((qi, k) => { const q = pool[qi]; if (window.KXAttn) KXAttn.answer({ ok: !wrongK.includes(k), first: st.first == null, words: `${q.q} ${q.options.join(' ')}`.split(/\s+/).length, q: q.q, k: step === 'deep' ? 'Deep dive' : 'Listen & answer' }); }); if (st.first == null) { st.first = set.length - wrongK.length; }
        const picked = Object.assign({}, sel); st.pick = {}; keep();
        cards.forEach((card, k) => { const ok = !wrongK.includes(k); card.classList.add(ok ? 'right' : 'wrong'); card.querySelectorAll('.opt').forEach(x => { x.disabled = true; });
          if (ok) card.querySelectorAll('.opt')[picked[k]].classList.add('good'); else { const q = pool[set[k]], os = card.querySelectorAll('.opt'); os[picked[k]].classList.add('badsel'); os[q.answer].classList.add('good'); card.appendChild(mk('p', 'why', `The answer is “${String(q.options[q.answer]).replace(/[.!?]$/, '')}”. ${q.explain || ''}`)); } });
        if (set.includes(base) && st.old) { const e = st.old, right = !wrongK.includes(set.indexOf(base)); S.again.list = S.again.list.filter(y => !(y.date === e.date && y.m === e.m && y.i === e.i)); if (!right) S.again.list.push({ ...e, due: plus(BACK_DAYS) }); againSave(); }
        chk.remove();
        if (!wrongK.length) {
          const pts = award(step, { correct: st.first, total: show, tries: st.tries, firstTry: st.first });
          qbox.appendChild(coach('✅', `<b>All ${show} correct${st.tries > 1 ? ` after ${st.tries} tries` : ' on the first try'}!</b> ${pts ? `+${pts} points. ` : ''}${pick(CHEER)}`));
          summary(false);
        } else if (st.tries >= 2) {      // swapped once already: read why, then go on. The question comes back in a few days.
          const own = wrongK.filter(k => set[k] < base);
          own.forEach(k => { S.again.list = S.again.list.filter(y => !(y.date === entry.date && y.m === step && y.i === set[k])); S.again.list.push({ date: entry.date, m: step, i: set[k], due: plus(BACK_DAYS) }); });
          S.again.list = S.again.list.slice(-40); againSave();
          const pts = award(step, { correct: st.first, total: show, tries: st.tries, firstTry: st.first, still: wrongK.map(k => pool[set[k]].q), back: plus(BACK_DAYS) });
          qbox.appendChild(coach('📖', `<b>${set.length - wrongK.length} of ${set.length} right.</b> ${pts ? `+${pts} points. ` : ''}Read why under each wrong one. ${wrongK.length === 1 ? 'It comes' : 'They come'} back in a few days, so you can move on now.`));
          const r = mk('div', 'row'); r.appendChild(btn('I understand, go on ▸', 'big', () => { r.remove(); summary(false); })); qbox.appendChild(r);
        } else {
          // swap each wrong question for one he has not seen yet (or a reshuffled old one if the pool runs out)
          const fresh = shuffle([...Array(base).keys()].filter(i => !st.used.includes(i)));
          wrongK.forEach(k => { const nq = fresh.length ? fresh.shift() : pick([...Array(base).keys()].filter(i => !set.includes(i))); set[k] = nq; if (!st.used.includes(nq)) st.used.push(nq); });
          st.set = set; keep();
          qbox.appendChild(coach('🔁', `<b>${set.length - wrongK.length} of ${set.length} right.</b> The ${wrongK.length === 1 ? 'wrong question has' : `${wrongK.length} wrong questions have`} been explained and swapped for ${wrongK.length === 1 ? 'a new one' : 'new ones'}. Read why, replay the talk if you like, then try once more.`));
          const r = mk('div', 'row'); r.appendChild(btn('Try the new questions ▸', 'big', () => quiz())); qbox.appendChild(r);
        }
      });
      chk.disabled = Object.keys(sel).length < set.length; qbox.appendChild(chk);
    }
    function summary(already) {
      if (!deepMode) {
        const s = mk('div', 'card'); s.style.padding = '16px';
        s.append(mk('div', 'kick', 'Key points — what you just heard'));
        const ol = mk('ol', 'kp'); L.keypoints.forEach(k => ol.appendChild(mk('li', '', k))); s.appendChild(ol);
        const r = mk('div', 'row'); r.style.marginTop = '10px';
        r.appendChild(btn('🔊 Hear the key points', 'ghost', () => { pl.stop(); say('Here are the key points. ' + L.keypoints.join(' ... ')); }));
        s.appendChild(r); qbox.appendChild(s);
      } else if (already) qbox.appendChild(coach('✅', '<b>Deep dive complete.</b> You can listen again any time.'));
      if (already && !deepMode) qbox.prepend(coach('✅', '<b>Module complete.</b> Here are the key points again.'));
      const r2 = mk('div', 'row'); r2.appendChild(nextBtn()); qbox.appendChild(r2);
    }
  }

  /* ---------- Module 5: think & write ---------- */
  const MIN_WORDS = 30;
  function offlineCheck(o, text) {
    const g = ' ' + wordsOf(text).join(' ').toLowerCase() + ' ';
    const miss = (o.keywords || []).filter(grp => !grp.some(k => g.includes(String(k).toLowerCase())));
    return { ok: !miss.length, feedback: miss.length ? 'Good effort — add the missing idea from the talks and explain it a little more.' : 'Clear answer — it covers the key ideas.' };
  }
  function write() {
    clearTimers(); window.scrollTo(0, 0);
    if (!L) return home();
    const d = D(); const st = d.write || (d.write = { tries: 0, first: null, text: ['', ''], ok: [false, false] });
    app.replaceChildren();
    const c = mk('section', 'card'); c.appendChild(header('Module 5 of 5 · Think & write', 'write', '✍️ Use what you learned'));
    c.appendChild(coach('🧠', `<b>Final module.</b> Answer both questions in your own words — at least ${MIN_WORDS} words each. Explain your thinking with ideas from both talks. Spelling is not marked; meaning is. You can improve an answer once, then you move on.`));
    const boxes = L.open.map((o, i) => {
      const q = mk('div', 'q'); q.appendChild(mk('div', 'qq', `${i + 1}. ${o.q}`));
      const ta = mk('textarea'); ta.value = st.text[i] || ''; ta.setAttribute('aria-label', o.q); ta.placeholder = 'Write at least 30 words…';
      const wc = mk('div', 'wc'); const fb = mk('div', 'fb');
      const paintWc = () => { const n = wordsOf(ta.value).length; wc.textContent = `${n} / ${MIN_WORDS} words`; wc.classList.toggle('ok', n >= MIN_WORDS); st.text[i] = ta.value; save(); ready(); };
      ta.addEventListener('input', paintWc);
      if (st.ok[i]) { q.classList.add('right'); fb.className = 'fb ok'; fb.textContent = '✓ Passed'; }
      q.append(ta, wc, fb); c.appendChild(q);
      return { q, ta, wc, fb, paintWc };
    });
    const row = mk('div', 'row');
    const chk = btn('Check my answers ✓', 'big', check);
    row.appendChild(chk); c.appendChild(row);
    const msg = mk('div'); c.appendChild(msg);
    app.appendChild(c);
    function ready() { chk.disabled = d.done.write || boxes.some((b, i) => !st.ok[i] && wordsOf(b.ta.value).length < MIN_WORDS); }
    boxes.forEach(b => b.paintWc());
    if (d.done.write) { msg.replaceChildren(coach('✅', '<b>Module complete.</b>')); row.replaceChildren(nextBtn()); return; }
    async function check() {
      chk.disabled = true; chk.textContent = 'Checking…'; msg.replaceChildren();
      const todo = L.open.map((o, i) => ({ o, i })).filter(x => !st.ok[x.i]);
      let res = null, by = 'ai';
      try {
        res = await KX.ai('check-answers', { title: L.title, level: 'Secondary 4 (G2), age 15–16', lang: 'en',
          passage: L.script.join('\n\n') + '\n\nDeep dive:\n' + L.deep.script.join('\n\n'),
          items: todo.map(({ o, i }) => ({ question: o.q, key: o.key, model: o.answer, answer: boxes[i].ta.value })) });
      } catch (e) { res = null; }
      const results = res && Array.isArray(res.results) && res.results.length === todo.length ? res.results : (by = 'offline', todo.map(({ o, i }) => offlineCheck(o, boxes[i].ta.value)));
      st.tries++;
      todo.forEach(({ i }, k) => { const r = results[k]; st.ok[i] = !!r.ok; const b = boxes[i];
        b.q.classList.remove('right', 'wrong'); b.q.classList.add(r.ok ? 'right' : 'wrong');
        b.fb.className = 'fb ' + (r.ok ? 'ok' : 'bad'); b.fb.textContent = (r.ok ? '✓ ' : '↻ ') + (r.feedback || (r.ok ? 'Passed' : 'Not yet')); });
      if (st.first == null) st.first = st.ok.filter(Boolean).length;
      save();
      chk.textContent = 'Check my answers ✓';
      if (st.ok.every(Boolean)) {
        const pts = award('write', { correct: st.first, total: 2, tries: st.tries, checkedBy: by, words: boxes.map(b => wordsOf(b.ta.value).length) });
        chk.remove(); msg.replaceChildren(coach('🏁', `<b>Both answers pass${by === 'offline' ? ' (checked by key words — AI not available)' : ''}.</b> ${pts ? `+${pts} points. ` : ''}Turning what you heard into your own explanation is the deepest kind of focus.`));
        row.replaceChildren(nextBtn());
      } else if (st.tries >= 2) {      // improved once: show a good answer and go on
        const bad = L.open.map((_, i) => i).filter(i => !st.ok[i]);
        const pts = award('write', { correct: st.first, total: 2, tries: st.tries, checkedBy: by, words: boxes.map(b => wordsOf(b.ta.value).length), still: bad.map(i => L.open[i].q) });
        bad.forEach(i => boxes[i].q.appendChild(mk('p', 'why', `A good answer: ${L.open[i].answer}`)));
        msg.replaceChildren(coach('📖', `<b>${2 - bad.length} of 2 passed.</b> ${pts ? `+${pts} points. ` : ''}Compare your writing with the good answer above. You can move on now.`));
        row.replaceChildren(nextBtn());
      } else {
        msg.replaceChildren(coach('✏️', `<b>Almost.</b> Read the feedback, add the missing idea and explain it a bit more, then check again. ${by === 'offline' ? '(Checked by key words — AI not available.)' : ''}`));
        ready();
      }
    }
  }

  /* ---------- focus report ---------- */
  function focusScore() {
    const d = D(), g = d.games || {};
    const games = GAMES.reduce((t, x) => t + ((g[x.id] && g[x.id].score) || 0), 0) / GAMES.length;
    const lis = (((d.listen && d.listen.first) || 0) + ((d.deep && d.deep.first) || 0)) / 8 * 100;
    const wr = ((d.write && d.write.first) || 0) / 2 * 100;
    return Math.round(games * 0.5 + lis * 0.3 + wr * 0.2);
  }
  function report() {
    clearTimers(); window.scrollTo(0, 0);
    const d = D(); const allDone = STEPS.every(s => d.done[s.id]);
    const score = focusScore();
    if (allDone && !d.done.report) {
      d.done.report = true; S.hist[today] = score; save();
      KX.submit(APP, { points: 0, correct: score, total: 100, detail: { step: 'report', stepName: 'Focus report', focus: score, summary: `Focus score ${score}`,
        games: Object.fromEntries(GAMES.map(x => [x.id, d.games[x.id] ? { acc: d.games[x.id].acc, level: d.games[x.id].level, next: d.games[x.id].next, score: d.games[x.id].score } : null])),
        listenFirst: d.listen && d.listen.first, listenTries: d.listen && d.listen.tries, deepFirst: d.deep && d.deep.first, deepTries: d.deep && d.deep.tries,
        writeFirst: d.write && d.write.first, writeTries: d.write && d.write.tries, title: L && L.title, subject: L && L.subject } });
    }
    const past = Object.entries(S.hist).filter(([k]) => k < today).sort().slice(-7).map(([, v]) => v);
    const avg = past.length ? Math.round(past.reduce((a, b) => a + b, 0) / past.length) : null;
    const yest = (() => { const dt = new Date(); dt.setDate(dt.getDate() - 1); return S.hist[KX.dayKey(dt)]; })();
    app.replaceChildren();
    const c = mk('section', 'card report');
    c.appendChild(header('Focus report', null, allDone ? `🏁 Training complete, ${first}` : 'Finish all 5 modules to get today’s score'));
    const top = mk('div', 'row'); top.style.alignItems = 'flex-end'; top.style.gap = '24px';
    const sc = mk('div'); sc.append(mk('div', 'kick', 'Focus score today'), mk('div', 'big-score', String(score)));
    top.appendChild(sc);
    const cmp = mk('div', 'mu');
    cmp.innerHTML = [avg != null ? `7-day average: <b>${avg}</b> (${score - avg >= 0 ? '+' : ''}${score - avg})` : 'Your first focus score — this is your starting line.',
      yest != null ? `Yesterday: <b>${yest}</b> (${score - yest >= 0 ? '+' : ''}${score - yest})` : ''].filter(Boolean).join('<br>');
    top.appendChild(cmp); c.appendChild(top);
    const res = mk('div', 'result');
    const box = (l, v, s) => { const b = mk('div', 'rbox'); b.append(mk('small', '', l), mk('b', '', v)); if (s) b.appendChild(mk('div', 'mu', s)); return b; };
    GAMES.forEach(x => { const r = d.games[x.id]; if (r) res.appendChild(box(`${x.icon} ${x.name}`, `${r.acc}%`, `Level ${r.level}${r.next > r.level ? ` → ${r.next} ⬆` : ''}`)); });
    if (d.listen) res.appendChild(box('🎧 Listening', `${d.listen.first != null ? d.listen.first : '–'}/5`, `first try · ${d.listen.tries || 0} tr${d.listen.tries === 1 ? 'y' : 'ies'}`));
    if (d.deep) res.appendChild(box('🔬 Deep dive', `${d.deep.first != null ? d.deep.first : '–'}/3`, `first try · ${d.deep.tries || 0} tr${d.deep.tries === 1 ? 'y' : 'ies'}`));
    if (d.write) res.appendChild(box('✍️ Writing', `${d.write.first != null ? d.write.first : '–'}/2`, 'passed first time'));
    c.appendChild(res);
    const ups = GAMES.filter(x => d.games[x.id] && d.games[x.id].next > d.games[x.id].level).map(x => x.name);
    const msg = !allDone ? 'Keep going — your score appears when all five modules are done.'
      : avg == null ? `<b>Great start.</b> ${ups.length ? `You levelled up in ${ups.join(', ')}. ` : ''}Come back tomorrow and try to beat ${score}.`
      : score > avg ? `<b>Your focus is improving: +${score - avg} on your 7-day average.</b> ${ups.length ? `Level up in ${ups.join(', ')}. ` : ''}That is real progress — keep the streak going.`
      : score === avg ? `<b>Right on your average — consistent.</b> Tomorrow, aim for one more first-try answer.`
      : `<b>A tougher day (${avg - score} below your average) — and you still finished.</b> That is discipline. Sleep well and come back stronger tomorrow.`;
    c.appendChild(coach('📈', msg));
    const r = mk('div', 'row'); r.appendChild(btn('⌂ Back to modules', 'ghost', home)); r.appendChild(btn('🏠 J&J home', '', () => { location.href = KXNav.HOME; })); c.appendChild(r);
    app.appendChild(c);
    if (allDone) chime();
  }

  /* ---------- start ---------- */
  (async () => {
    app.replaceChildren(mk('div', 'card', 'Loading today’s training…'));
    L = await loadLesson();
    home();
    if (window.KXBg) KXBg.mount();
    await syncFromServer();
    if (!document.querySelector('.stage, .player, textarea, .clock')) home();
  })();
})();
