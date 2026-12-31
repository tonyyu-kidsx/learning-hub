'use strict';
/* Jacob Daily Bible — one chapter a day, Genesis 1 (21 Dec 2026) to Revelation 22 (24 Mar 2030; one day later for each special day), World English Bible.
 *  1. Prayer: 1 minute 30 seconds with prompts and a countdown (studies, sport, Dad, Mum and Joshua, the family's safety, Grandma, Aunt Jiaxin)
 *  2. Read: the chapter, read aloud verse by verse with the spoken word highlighted
 *  3. Questions: 8 multiple-choice out of 14; any mistake → a different set, until all 8 are right
 * Each step earns its points once per chapter (KX.BIBLE_STEPS). */
(function () {
  const APP = 'bible';
  const START = '2026-12-21';
  const PRAY_SEC = 90;
  const WPM_MAX = 320;                       // reading faster than this means the chapter was skimmed
  const T = new URLSearchParams(location.search).has('fast') ? 20 : 1;   // testing: clocks run 20× faster

  const session = KX.requireApp(APP);
  if (!session) return;
  if (!KX.appsFor(session.kid.username).some(a => a.id === APP)) { location.replace('../../index.html'); return; }

  const $ = s => document.querySelector(s);
  const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (text, cls, onclick) => { const b = mk('button', 'btn' + (cls ? ' ' + cls : ''), text); b.type = 'button'; if (onclick) b.onclick = onclick; return b; };
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pretty = (k, long) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-GB', long ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' } : { weekday: 'short', day: 'numeric', month: 'short' }); };
  const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const icon = L => (L.testament === 'New' ? '✝️' : '📜');

  const STEPS = KX.BIBLE_STEPS;
  const SKEY = KX.key('bible-v1');
  const S = Object.assign({ lessons: {}, slow: false }, KX.ls.get(SKEY, {}));
  const save = () => KX.ls.set(SKEY, S);
  const prog = d => S.lessons[d] || (S.lessons[d] = {});
  const done = (d, step) => !!(S.lessons[d] && S.lessons[d][step] && S.lessons[d][step].done);
  const allDone = d => STEPS.every(s => done(d, s.id));

  const INDEX = window.BIBLE_INDEX || [];
  // Special days: another lesson takes the place of that day's normal one (content-tools/christmas)
  const SPECIAL = { '2026-12-25': { ref: 'Christmas: The Birth of Jesus', testament: 'New', verses: 35, file: 'christmas-2026' } };
  // The chapter of a special day is not lost: it comes the next day, and every later chapter moves on by one day too.
  // The dates written in the chapter files and in index.js are the plan without special days.
  const moved = d => { const days = Object.keys(SPECIAL).sort(); let t = Date.parse(d + 'T00:00:00Z'); const k = () => new Date(t).toISOString().slice(0, 10);
    days.forEach(x => { if (k() >= x) t += 864e5; }); return k(); };
  INDEX.forEach(x => { x.date = moved(x.date); });
  Object.keys(SPECIAL).forEach(d => { const i = INDEX.findIndex(x => x.date > d); INDEX.splice(i < 0 ? INDEX.length : i, 0, Object.assign({ date: d }, SPECIAL[d])); });
  Object.keys(SPECIAL).forEach(d => { const p = S.lessons[d]; if (p && p.sp !== SPECIAL[d].file && !(p.comp && p.comp.done)) { delete p.quiz; delete p.openQs; } prog(d).sp = SPECIAL[d].file; });   // no questions left over from the normal lesson
  const TODAY = KX.dayKey();
  const open = d => d <= TODAY;
  const todayLesson = () => INDEX.find(x => x.date === TODAY) || (TODAY < START ? INDEX[0] : [...INDEX].reverse().find(x => open(x.date)) || INDEX[0]);

  function loadLesson(date) {
    if (window.__bChapters[date]) return Promise.resolve(window.__bChapters[date]);
    const x = INDEX.find(i => i.date === date);
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `chapters/${x.file || String(x.n).padStart(4, '0')}.js`;
      s.onload = () => {
        const all = window.__bChapters;
        if (!x.file) { const c = Object.values(all).find(v => v.n === x.n && !v.special); if (c) { if (all[c.date] === c) delete all[c.date]; c.date = date; all[date] = c; } }
        all[date] ? resolve(all[date]) : reject(new Error('empty'));
      };
      s.onerror = () => reject(new Error('not found'));
      document.head.appendChild(s);
    });
  }

  async function syncFromServer() {
    try {
      // this child's own points rows (KX.parentOverview needs a parent login and always failed here), in the old shape
      const tx = await KX.transactions(START, TODAY), me = (KX.session() || { kid: {} }).kid.username;
      const o = { results: ((tx && tx.rows) || []).filter(r => r.kind === 'app').map(r => ({ username: me, app: r.category, day: r.day, detail: r.detail || {}, created_at: r.created_at })) };
      let changed = false;
      ((o && o.results) || []).forEach(r => {
        const d = r.detail || {};
        if (r.username !== session.kid.username || r.app !== APP || !d.date || !d.step) return;
        if (!done(d.date, d.step)) { prog(d.date)[d.step] = { done: true, at: Date.parse(r.created_at) || 0, fromServer: true }; changed = true; }
      });
      if (changed) { save(); if (!$('#home').hidden) renderHome(); }
    } catch (e) { /* offline: local progress only */ }
  }

  function award(L, stepId, extra = {}) {
    const st = STEPS.find(s => s.id === stepId);
    if (done(L.date, stepId)) return 0;
    const pts = Math.min(st.points, KX.capLeft(APP));   // daily limit
    prog(L.date)[stepId] = Object.assign({ done: true, at: Date.now() }, extra);
    save();
    KX.submit(APP, { once: `${L.date}:${stepId}`, points: pts, correct: extra.correct || 0, total: extra.total || 0,
      detail: { date: L.date, title: L.ref, ref: L.ref, step: stepId, stepName: st.en, tries: extra.tries || 1,
                minutes: extra.seconds ? Math.round(extra.seconds / 6) / 10 : undefined } });
    return pts;
  }

  /* ================= home ================= */
  function renderHome() {
    stopEverything();
    $('#lesson').hidden = true; $('#home').hidden = false; window.scrollTo(0, 0);
    $('#heroSub').textContent = `Hi ${session.kid.display_name.split(' ')[0]}! Today is ${pretty(TODAY, true)}.`;
    const streak = (() => { let n = 0; const d = new Date(); if (!allDone(KX.dayKey(d))) d.setDate(d.getDate() - 1); while (allDone(KX.dayKey(d))) { n++; d.setDate(d.getDate() - 1); } return n; })();
    const read = INDEX.filter(x => !x.file && allDone(x.date)).length;
    $('#levelBox').replaceChildren(mk('span', 'small muted', 'Streak'), mk('b', '', `🔥 ${streak}`), mk('span', 'small muted', `${read} / 1189 chapters`));
    const t = todayLesson();
    const tc = $('#todayCard'); tc.replaceChildren();
    if (t) {
      const card = mk('div', 'today');
      card.appendChild(mk('div', 'big-emoji', t.file ? '🌟' : t.testament === 'New' ? '✝️' : '📜'));
      const mid = mk('div');
      mid.appendChild(mk('div', 'small muted', t.file ? `Christmas Day · ${pretty(t.date)} · celebrating our Lord Jesus` : `${t.date === TODAY ? 'Today’s chapter' : 'Chapter'} · ${pretty(t.date)} · ${t.testament} Testament · day ${t.n} of 1189 · ${t.verses} verses`));
      mid.appendChild(mk('h2', '', t.ref));
      mid.appendChild(stepDots(t.date));
      const n = STEPS.filter(s => done(t.date, s.id)).length;
      card.append(mid, btn(n === 0 ? 'Start with prayer ▶' : n < STEPS.length ? 'Continue ▶' : 'Done ✓ Open', 'big', () => openLesson(t.date)));
      tc.appendChild(card);
    } else tc.appendChild(mk('div', 'card', 'No chapters found.'));

    const months = $('#months'); months.replaceChildren();
    const byMonth = {};
    INDEX.forEach(x => { (byMonth[x.date.slice(0, 7)] = byMonth[x.date.slice(0, 7)] || []).push(x); });
    Object.keys(byMonth).forEach(m => {
      const [y, mo] = m.split('-').map(Number);
      const anyOpen = byMonth[m].some(x => open(x.date));
      const sec = mk('details', 'month'); sec.open = anyOpen && (m === TODAY.slice(0, 7) || byMonth[m].some(x => open(x.date) && !allDone(x.date)));
      sec.appendChild(mk('summary', '', `${new Date(y, mo - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })} · ${byMonth[m][0].ref} – ${byMonth[m][byMonth[m].length - 1].ref} · ${byMonth[m].filter(x => allDone(x.date)).length}/${byMonth[m].length} done`));
      const grid = mk('div', 'days');
      byMonth[m].forEach(x => {
        const b = mk('button', 'daybtn' + (allDone(x.date) ? ' done' : '') + (x.date === TODAY ? ' today' : '')); b.type = 'button';
        b.disabled = !open(x.date);
        b.append(mk('span', 'd', pretty(x.date)), mk('span', 't', open(x.date) ? x.ref : `🔒 ${x.ref}`));
        const dots = mk('span', 'dots'); STEPS.forEach(s => dots.appendChild(mk('span', 'dot' + (done(x.date, s.id) ? ' on' : ''))));
        b.appendChild(dots);
        b.setAttribute('aria-label', `${pretty(x.date)}: ${x.ref}${open(x.date) ? '' : ', locked'}, ${STEPS.filter(s => done(x.date, s.id)).length} of ${STEPS.length} steps done`);
        b.onclick = () => openLesson(x.date);
        grid.appendChild(b);
      });
      sec.appendChild(grid); months.appendChild(sec);
    });
  }
  function stepDots(date) {
    const w = mk('div', 'stepdots');
    STEPS.forEach((s, i) => w.appendChild(mk('span', done(date, s.id) ? 'on' : '', `${done(date, s.id) ? '✓' : i + 1} ${s.en}`)));
    return w;
  }

  /* ================= lesson ================= */
  let cur = null;
  async function openLesson(date, step) {
    if (!open(date)) return;
    let L;
    try { L = await loadLesson(date); } catch (e) { alert('Sorry, this chapter could not be opened.'); return; }
    stopEverything();
    cur = { L, step: step || (STEPS.find(s => !done(date, s.id)) || STEPS[0]).id };
    $('#home').hidden = true; $('#lesson').hidden = false;
    $('#lTitle').textContent = L.ref;
    $('#lMeta').textContent = L.special ? `${pretty(L.date, true)} · Isaiah, Micah, Matthew, Luke and John` : `${pretty(L.date, true)} · ${icon(L)} ${L.testament} Testament · day ${L.n} of 1189`;
    renderStep();
  }
  const unlocked = (date, i) => STEPS.slice(0, i).every(s => done(date, s.id));
  function renderSteps() {
    const nav = $('#steps'); nav.replaceChildren();
    STEPS.forEach((s, i) => {
      const b = mk('button', 'step' + (cur.step === s.id ? ' cur' : '') + (done(cur.L.date, s.id) ? ' done' : '')); b.type = 'button';
      b.disabled = !unlocked(cur.L.date, i);
      const t = mk('span'); t.append(mk('b', '', s.en), mk('small', '', done(cur.L.date, s.id) ? `✓ +${s.points} points` : b.disabled ? `🔒 ${STEPS[i - 1].en.toLowerCase()} first` : `${s.points} points`));
      b.append(mk('span', 'n', done(cur.L.date, s.id) ? '✓' : String(i + 1)), t);
      b.onclick = () => { stopEverything(); cur.step = s.id; renderStep(); };
      nav.appendChild(b);
    });
  }
  function renderStep() {
    renderSteps();
    const body = $('#stepBody'), L = cur.L; body.replaceChildren();
    const feast = L.special ? KXFeast.of(L.date) : L.date === TODAY ? KXFeast.today : null; if (feast) body.appendChild(KXFeast.banner(feast));   // the Christian year (common/feast.js)
    ({ pray: stepPray, read: stepRead, comp: stepComp })[cur.step](body, cur.L);
    window.scrollTo(0, 0);
  }
  function nextStep() {
    stopEverything();
    const i = STEPS.findIndex(s => s.id === cur.step);
    if (i < STEPS.length - 1) { cur.step = STEPS[i + 1].id; renderStep(); } else renderHome();
  }
  function celebrate(box, L, points, text) {
    const c = mk('div', 'celebrate');
    c.append(mk('div', 'big', points ? '🎉' : '👍'), mk('h2', '', text), mk('div', 'score', points ? `+${points} points` : 'No more points here today — you already have them, or you reached the most points for one day.'));
    const last = STEPS[STEPS.length - 1].id === cur.step;
    const row = mk('div', 'row'); row.style.justifyContent = 'center'; row.style.marginTop = '12px';
    row.appendChild(btn(last ? 'Back to all chapters' : `Next: ${STEPS[STEPS.findIndex(s => s.id === cur.step) + 1].en} ▶`, 'big green', nextStep));
    c.appendChild(row);
    box.appendChild(c);
    c.scrollIntoView({ behavior: 'smooth', block: 'center' });
    renderSteps();
  }

  let timers = [], vt = [], playToken = 0;
  function stopVoice() { vt.forEach(clearTimeout); vt = []; playToken++; KXVoice.stop(); }
  function stopEverything() {
    timers.forEach(t => { clearInterval(t); clearTimeout(t); }); timers = [];
    stopVoice();
  }
  function chime() {
    try {
      const A = new (window.AudioContext || window.webkitAudioContext)(); let t = A.currentTime;
      [[523, .5], [659, .5], [784, 1.2]].forEach(([f, d]) => { const o = A.createOscillator(), g = A.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(A.destination); o.start(t); o.stop(t + d); t += .35; });
    } catch (e) { /* no audio */ }
  }

  /* ================= step 1: prayer ================= */
  const PRAYERS = [
    { e: '📚', t: 'My studies', d: 'Ask God for focus, wisdom and a good attitude in your learning today.' },
    { e: '⚽', t: 'My sport', d: 'Pray for strength, health, safety and growth in your sport and training.' },
    { e: '👨‍👩‍👦', t: 'Dad, Mum and my brother Joshua', d: 'Thank God for them. Pray for their day, their health and their needs.' },
    { e: '🏠', t: 'Our whole family', d: 'Pray for peace and safety for everyone in the family, at home and wherever they go.' },
    { e: '👵', t: 'Grandma', d: 'Pray for her health, her joy and God’s care over her.' },
    { e: '💐', t: 'Aunt Jiaxin', d: 'Pray for her, her work and anything she needs today.' },
  ];
  const XMAS = [
    { e: '🌟', t: 'Thank you for Jesus', d: 'Today is Christmas. Thank God for sending his Son to be our Saviour.' },
    { e: '🎂', t: 'Praise him', d: 'Tell Jesus what you love about him, and wish him a happy birthday.' },
    { e: '👨‍👩‍👦', t: 'Dad, Mum and my brother Joshua', d: 'Thank God for them, and for being together as a family.' },
    { e: '👵', t: 'Grandma and Aunt Jiaxin', d: 'Ask God to fill their Christmas with peace and joy.' },
    { e: '🌏', t: 'People who are sad or alone', d: 'Ask God to comfort them, and to show you someone you can be kind to today.' },
    { e: '🎁', t: 'Give yourself', d: 'Ask Jesus to help you live for him and love others in the year ahead.' },
  ];
  function stepPray(box, L) {
    const wrap = mk('div', 'card pray');
    wrap.appendChild(mk('h2', '', '🙏 1 minute 30 seconds of prayer'));
    wrap.appendChild(mk('p', 'muted', 'Find a quiet place. Close your eyes if you like, and talk to God in your own words. The list below lights up to remind you what to pray for.'));
    const clock = mk('div', 'clock', mmss(PRAY_SEC)), dial = mk('div', 'pdial'), hint = mk('small', '', 'minutes : seconds'); clock.setAttribute('role', 'timer'); clock.setAttribute('aria-label', 'Prayer time left');
    dial.style.cssText = 'position:sticky;top:8px;z-index:3;width:196px;height:196px;margin:10px auto 16px;border-radius:50%;display:grid;place-content:center;text-align:center;box-shadow:0 4px 16px rgba(0,0,0,.18)'; clock.style.margin = 0; hint.style.cssText = 'color:#5a4a33;font-weight:600';
    const ring = left => { dial.style.background = `radial-gradient(circle,#fffaf0 0 80px,transparent 81px),conic-gradient(#2f7d4f ${left / PRAY_SEC * 360}deg,#e2d8c4 0)`; }; ring(PRAY_SEC); dial.append(clock, hint); wrap.appendChild(dial);
    const list = mk('div', 'plist');
    const items = (L.special ? XMAS : PRAYERS).map(p => { const it = mk('div', 'pitem'); const tx = mk('div'); tx.append(mk('b', '', p.t), mk('span', 'muted', p.d)); it.append(mk('span', 'e', p.e), tx); list.appendChild(it); return it; });
    wrap.appendChild(list);
    const row = mk('div', 'row'); row.style.justifyContent = 'center';
    wrap.appendChild(row);
    box.appendChild(wrap);
    const already = done(L.date, 'pray');
    let t0 = null;
    const start = btn(already ? '↻ Pray again' : '▶ Start prayer time', 'big', () => {
      start.remove(); t0 = Date.now();
      KXVoice.speak('Prayer time. One and a half minutes. Talk to God about each thing on the list.', { lang: 'en-US', rate: 0.95 });
      const tick = setInterval(() => {
        const el = (Date.now() - t0) / 1000 * T, left = Math.max(0, PRAY_SEC - el);
        clock.textContent = mmss(left); ring(left); hint.textContent = left > 0 ? 'time left' : '';
        const k = Math.min(items.length - 1, Math.floor(el / (PRAY_SEC / items.length)));
        items.forEach((it, i) => { it.classList.toggle('now', i === k && left > 0); it.classList.toggle('past', i < k || left === 0); });
        if (left <= 0) {
          clearInterval(tick); chime();
          clock.textContent = 'Amen 🙏';
          KXVoice.speak('Prayer time is over. Amen. Now let’s read today’s chapter.', { lang: 'en-US', rate: 0.95 });
          const pts = award(L, 'pray', { seconds: PRAY_SEC });
          celebrate(box, L, pts, 'Prayer time is over — Amen!');
        }
      }, 250);
      timers.push(tick);
    });
    row.appendChild(start);
    if (already) row.appendChild(btn('Next: Read ▶', 'big green', nextStep));
  }

  /* ================= step 2: read (word-by-word highlight) ================= */
  const BIBLE_LEVEL = 'Teenager (age 15-16) reading the Bible (World English Bible); ask about what happens and what it means in the chapter';
  const openOpts = L => ({ passage: L.verses.map(([v, t]) => `${v} ${t}`).join('\n'), title: L.ref, level: BIBLE_LEVEL, count: 2 });
  function stepRead(box, L) {
    if (!prog(L.date).quiz && !done(L.date, 'comp')) KXQuiz.openFor(prog(L.date), save, openOpts(L));   // the written question gets ready while he reads
    const words = L.verses.reduce((n, [, t]) => n + t.split(/\s+/).length, 0);
    const minSec = Math.round(words / WPM_MAX * 60);
    box.appendChild(mk('p', 'muted', 'Press ▶ Listen to hear the chapter read aloud — follow the yellow word. You can also read it yourself. Tap a small verse number to start reading from there.'));

    const player = mk('div', 'player');
    const play = btn('▶ Listen', 'big', () => (playing ? pause() : startAt(pos)));
    const slow = mk('label', 'small'); const cb = mk('input'); cb.type = 'checkbox'; cb.checked = !!S.slow; slow.append(cb, document.createTextNode(' Slower'));
    cb.onchange = () => { S.slow = cb.checked; save(); if (playing) { const p = pos; pause(); startAt(p); } };
    const pr = mk('div', 'prog'); const pri = mk('i'); pr.appendChild(pri);
    player.append(play, slow, pr);
    box.appendChild(player);

    const sc = mk('div', 'scripture');
    sc.append(mk('h2', '', L.ref), mk('div', 'sub', `World English Bible · ${L.verses.length} verses`));
    const vEls = L.verses.map(([v, text, head], vi) => {
      if (head) sc.appendChild(mk('h3', 'vhead', head));
      const p = mk('p', 'verse'); const n = mk('span', 'vn', String(v)); n.title = `Read from verse ${v}`; n.onclick = () => startAt(vi);
      p.appendChild(n);
      const spans = [];
      const re = /\S+/g; let m, last = 0;
      while ((m = re.exec(text))) {
        if (m.index > last) p.appendChild(document.createTextNode(text.slice(last, m.index)));
        const s = mk('span', 'w', m[0]); s.dataset.a = m.index; s.dataset.b = m.index + m[0].length; p.appendChild(s); spans.push(s);
        last = m.index + m[0].length;
      }
      p.appendChild(document.createTextNode(' '));
      sc.appendChild(p);
      return { p, spans, text };
    });
    box.appendChild(sc);

    let pos = 0, playing = false, heard = done(L.date, 'read');
    const clearHl = () => sc.querySelectorAll('.w.hl, .verse.cur').forEach(x => x.classList.remove('hl', 'cur'));
    function light(vi, at) {
      const v = vEls[vi]; if (!v) return;
      let s = v.spans.find(x => at >= +x.dataset.a && at < +x.dataset.b) || v.spans.find(x => +x.dataset.a >= at);
      if (!s) return;
      sc.querySelectorAll('.w.hl').forEach(x => x.classList.remove('hl'));
      s.classList.add('hl');
      const r = s.getBoundingClientRect();
      if (r.top < 90 || r.bottom > innerHeight - 60) s.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    function pause() { playing = false; stopVoice(); play.textContent = '▶ Listen'; }
    function startAt(vi) {
      stopVoice(); playing = true; play.textContent = '⏸ Pause';
      const tok = playToken;
      const rate = S.slow ? 0.75 : 1;
      const say = i => {
        if (tok !== playToken) return;
        if (i >= vEls.length) { playing = false; play.textContent = '↻ Listen again'; clearHl(); pos = 0; heard = true; pri.style.width = '100%'; unlock(); return; }
        pos = i; clearHl(); vEls[i].p.classList.add('cur'); pri.style.width = `${(i / vEls.length) * 100}%`;
        let gotWord = false, est = null;
        const v = vEls[i];
        const estimate = () => {   // no word positions from this voice: move the highlight by estimated timing
          let k = 0; const msPer = 60000 / (165 * rate);
          const stepW = () => { if (tok !== playToken || gotWord || k >= v.spans.length) return; v.spans.forEach(x => x.classList.remove('hl')); v.spans[k].classList.add('hl'); const w = v.spans[k].textContent; k++; est = setTimeout(stepW, msPer * Math.max(0.6, Math.min(2.2, w.length / 5.5)) + (/[,;:]$/.test(w) ? 220 : /[.?!”]$/.test(w) ? 380 : 0)); vt.push(est); };
          stepW();
        };
        KXVoice.speak(v.text, {
          lang: 'en-US', rate,
          onWord: (at) => { if (tok !== playToken) return; gotWord = true; light(i, at); },
          onEnd: () => { clearTimeout(est); if (tok === playToken) vt.push(setTimeout(() => say(i + 1), 120)); },
        });
        if (!KXVoice.wordEvents) estimate();
        else { const t = setTimeout(() => { if (!gotWord && tok === playToken) estimate(); }, 1400); vt.push(t); }
      };
      say(vi);
    }

    if (L.think) { const th = mk('div', 'card'); th.append(mk('h3', '', '💬 Think and talk'), mk('p', '', L.think)); box.appendChild(th); }
    const end = mk('div', 'readend'); box.appendChild(end);
    if (done(L.date, 'read')) { end.append(mk('div', 'note ok', '✓ You have read this chapter.'), btn('Next: Questions ▶', 'big green', nextStep)); return; }
    const t0 = Date.now();
    const b = btn('✓ I have finished reading', 'big', () => {
      const sec = (Date.now() - t0) / 1000;
      stopVoice(); play.textContent = '▶ Listen';
      const pts = award(L, 'read', { seconds: sec });
      celebrate(box, L, pts, 'Well read!'); b.remove(); hint.remove();
    });
    const hint = mk('div', 'small muted', ''); b.disabled = true; end.append(b, hint);
    function unlock() { if (b.isConnected) { b.disabled = false; hint.textContent = ''; } }
    const rt = setInterval(() => {
      const left = minSec - (Date.now() - t0) / 1000 * T;
      if (left <= 0 || heard) { unlock(); clearInterval(rt); }
      else hint.textContent = `Listen to the whole chapter, or take your time reading — the button opens in ${mmss(left)}.`;
    }, 500);
    timers.push(rt);
  }

  /* ================= step 3: questions ================= */
  // Shared quiz (common/quiz.js): 7 multiple-choice + 1 written question (written and checked by the AI; 8 multiple choice
  // if the AI is not available). “Check ✓” on each question; when all are checked, each wrong choice question → 2 new ones (Jacob: 1) and
  // a wrong written question → 1 new one on the retry list, never repeating the list just done, until all are right.
  async function stepComp(box, L) {
    const p = prog(L.date);
    const intro = mk('p', 'muted', ''); box.appendChild(intro);
    const rd = btn('📖 Look at the chapter again', 'ghost small', () => toggle()); box.appendChild(rd);
    const text = mk('div', 'scripture'); text.hidden = true; text.style.margin = '12px 0';
    text.appendChild(mk('h2', '', L.ref));
    L.verses.forEach(([v, t, head]) => { if (head) text.appendChild(mk('h3', 'vhead', head)); const pe = mk('p', 'verse'); pe.append(mk('span', 'vn', String(v)), document.createTextNode(t)); text.appendChild(pe); });
    box.appendChild(text);
    const toggle = () => { text.hidden = !text.hidden; if (window.KXTrace) KXTrace.look(!text.hidden); rd.textContent = text.hidden ? '📖 Look at the chapter again' : 'Hide the chapter'; };
    const qbox = mk('div'); qbox.style.marginTop = '12px'; box.appendChild(qbox);
    const passage = L.verses.map(([v, t]) => `${v} ${t}`).join('\n');
    const level = 'Teenager (age 15-16) reading the Bible (World English Bible); ask about what happens and what it means in the chapter';
    const fresh = !p.quiz && !done(L.date, 'comp');
    const wait = mk('p', 'muted', '⏳ Getting your questions ready…'); qbox.appendChild(wait);
    const open = fresh ? await KXQuiz.openFor(p, save, openOpts(L)) : (p.openQs || []);
    wait.remove();
    const nOpen = Math.min(1, open.length);
    if (!done(L.date, 'comp')) intro.textContent = `Answer 8 questions about today’s chapter${nOpen ? ': 7 to choose and 1 to write in your own words (key words are fine — the AI checks the meaning)' : ''}. Press “Check ✓” on each one. When all are checked, every wrong one gives you new questions on a retry list, until all are right.`;
    KXQuiz.mount(qbox, {
      id: { app: 'bible', lesson: L.date, done: done(L.date, 'comp') },
      st: p, save, mcq: L.mcq, open, first: { mcq: 8 - nOpen, open: nOpen }, minWords: 3,
      text: { title: L.ref, level, passage }, lang: 'en',
      onPass: r => {
        p.compTries = r.tries; save();
        const pts = award(L, 'comp', { correct: r.firstRight, total: r.firstTotal, tries: r.tries });
        celebrate(box, L, pts, r.tries === 1 ? 'All 8 right on the first try!' : 'All right — well done for sticking with it!');
      },
    });
  }

  /* ================= start ================= */
  $('#demo').hidden = KX.LIVE; KXFeast.page();
  $('#backBtn').onclick = () => renderHome();
  const want = new URLSearchParams(location.search).get('d');
  if (want && INDEX.some(x => x.date === want) && open(want)) openLesson(want); else renderHome();
  KXQuiz.redo('bible', S.lessons, save).then(again => { if (again) return location.reload(); syncFromServer(); KXQuiz.backfill('bible', S.lessons, save); });
})();
