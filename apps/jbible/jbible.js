'use strict';
/* Joshua Daily Bible Studies — one Bible story a day, told again in Primary 3-4 English (our own words), in Bible order.
 *  1. Prayer: 1 minute 30 seconds with prompts and a countdown   2. Story: read aloud with the spoken word lit up, word meanings, a Bible verse, a question to talk about
 *  3. Questions: 5 to choose + 1 to write (6 to choose without the AI); each mistake → new ones, until all are right
 * 60 stories, then a second round. Stories and questions: content-tools/jbible. Points once per story day (KX.JBIBLE_STEPS). */
(function () {
  const APP = 'jbible';
  const START = '2026-12-25';
  const PRAY_SEC = 90;
  const WPM_MAX = 200;                       // reading faster than this means the story was skimmed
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

  const STEPS = KX.JBIBLE_STEPS;
  const SKEY = KX.key('jbible-v1');
  const S = Object.assign({ lessons: {}, slow: false }, KX.ls.get(SKEY, {}));
  const save = () => KX.ls.set(SKEY, S);
  const prog = d => S.lessons[d] || (S.lessons[d] = {});
  const done = (d, step) => !!(S.lessons[d] && S.lessons[d][step] && S.lessons[d][step].done);
  const allDone = d => STEPS.every(s => done(d, s.id));

  const INDEX = window.JBIBLE_INDEX || [];
  // Special days: another lesson takes the place of that day's normal one (content-tools/christmas)
  const SPECIAL = { '2026-12-25': { n: 'christmas-2026', ref: 'Luke 1-2', title: 'Christmas: Jesus Our Saviour Is Born', emoji: '🌟', file: 'christmas-2026' } };
  INDEX.forEach(x => { if (SPECIAL[x.date] && x.round === 1) Object.assign(x, SPECIAL[x.date]); });
  Object.keys(SPECIAL).forEach(d => { const p = S.lessons[d]; if (p && p.sp !== SPECIAL[d].file && !(p.comp && p.comp.done)) { delete p.quiz; delete p.openQs; } prog(d).sp = SPECIAL[d].file; });   // no questions left over from the normal lesson
  const TODAY = KX.dayKey();
  const open = d => d <= TODAY;
  const todayLesson = () => INDEX.find(x => x.date === TODAY) || (TODAY < START ? INDEX[0] : [...INDEX].reverse().find(x => open(x.date)) || INDEX[0]);

  function loadLesson(date) {
    const x = INDEX.find(i => i.date === date), get = () => Object.assign({}, window.__jbStories[x.n], { date, round: x.round });
    if (window.__jbStories[x.n]) return Promise.resolve(get());
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `stories/${x.file || String(x.n).padStart(3, '0')}.js`;
      s.onload = () => window.__jbStories[x.n] ? resolve(get()) : reject(new Error('empty'));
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
      detail: { date: L.date, title: L.title, ref: L.ref, step: stepId, stepName: st.en, tries: extra.tries || 1,
                minutes: extra.seconds ? Math.round(extra.seconds / 6) / 10 : undefined } });
    return pts;
  }

  /* ================= home ================= */
  function renderHome() {
    stopEverything();
    $('#lesson').hidden = true; $('#home').hidden = false; window.scrollTo(0, 0);
    $('#heroSub').textContent = `Hi ${session.kid.display_name.split(' ')[0]}! Today is ${pretty(TODAY, true)}.`;
    const streak = (() => { let n = 0; const d = new Date(); if (!allDone(KX.dayKey(d))) d.setDate(d.getDate() - 1); while (allDone(KX.dayKey(d))) { n++; d.setDate(d.getDate() - 1); } return n; })();
    const read = INDEX.filter(x => allDone(x.date)).length;
    $('#levelBox').replaceChildren(mk('span', 'small muted', 'Streak'), mk('b', '', `🔥 ${streak}`), mk('span', 'small muted', `${read} ${read === 1 ? 'story' : 'stories'} done`));
    const t = todayLesson();
    const tc = $('#todayCard'); tc.replaceChildren();
    if (t) {
      const card = mk('div', 'today');
      card.appendChild(mk('div', 'big-emoji', t.emoji));
      const mid = mk('div');
      mid.appendChild(mk('div', 'small muted', t.file ? `Christmas Day · ${pretty(t.date)} · celebrating our Lord Jesus` : `${t.date === TODAY ? 'Today’s story' : 'Story'} · ${pretty(t.date)} · from ${t.ref}${t.round > 1 ? ' · second time' : ''}`));
      mid.appendChild(mk('h2', '', t.title));
      mid.appendChild(stepDots(t.date));
      const n = STEPS.filter(s => done(t.date, s.id)).length;
      card.append(mid, btn(n === 0 ? 'Start with prayer ▶' : n < STEPS.length ? 'Continue ▶' : 'Done ✓ Open', 'big', () => openLesson(t.date)));
      tc.appendChild(card);
    } else tc.appendChild(mk('div', 'card', 'No stories found.'));

    const months = $('#months'); months.replaceChildren();
    const byMonth = {};
    INDEX.forEach(x => { (byMonth[x.date.slice(0, 7)] = byMonth[x.date.slice(0, 7)] || []).push(x); });
    Object.keys(byMonth).forEach(m => {
      const [y, mo] = m.split('-').map(Number);
      const anyOpen = byMonth[m].some(x => open(x.date));
      const sec = mk('details', 'month'); sec.open = anyOpen && (m === TODAY.slice(0, 7) || byMonth[m].some(x => open(x.date) && !allDone(x.date)));
      sec.appendChild(mk('summary', '', `${new Date(y, mo - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })} · ${byMonth[m].filter(x => allDone(x.date)).length}/${byMonth[m].length} done`));
      const grid = mk('div', 'days');
      byMonth[m].forEach(x => {
        const b = mk('button', 'daybtn' + (allDone(x.date) ? ' done' : '') + (x.date === TODAY ? ' today' : '')); b.type = 'button';
        b.disabled = !open(x.date);
        b.append(mk('span', 'd', pretty(x.date)), mk('span', 't', open(x.date) ? `${x.emoji} ${x.title}` : `🔒 ${x.title}`));
        const dots = mk('span', 'dots'); STEPS.forEach(s => dots.appendChild(mk('span', 'dot' + (done(x.date, s.id) ? ' on' : ''))));
        b.appendChild(dots);
        b.setAttribute('aria-label', `${pretty(x.date)}: ${x.title}${open(x.date) ? '' : ', locked'}, ${STEPS.filter(s => done(x.date, s.id)).length} of ${STEPS.length} steps done`);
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
    try { L = await loadLesson(date); } catch (e) { alert('Sorry, this story could not be opened.'); return; }
    stopEverything();
    cur = { L, step: step || (STEPS.find(s => !done(date, s.id)) || STEPS[0]).id };
    $('#home').hidden = true; $('#lesson').hidden = false;
    $('#lTitle').textContent = `${L.emoji} ${L.title}`;
    $('#lMeta').textContent = `${pretty(L.date, true)} · from ${L.ref} in the Bible`;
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
    c.append(mk('div', 'big', points ? '🎉' : '👍'), mk('h2', '', text), mk('div', 'score', points ? `+${points} points` : 'You already have the points for this step.'));
    const last = STEPS[STEPS.length - 1].id === cur.step;
    const row = mk('div', 'row'); row.style.justifyContent = 'center'; row.style.marginTop = '12px';
    row.appendChild(btn(last ? 'Back to all stories' : `Next: ${STEPS[STEPS.findIndex(s => s.id === cur.step) + 1].en} ▶`, 'big green', nextStep));
    c.appendChild(row);
    box.appendChild(c);
    c.scrollIntoView({ behavior: 'smooth', block: 'center' });
    renderSteps();
  }

  let timers = [], vt = [], playToken = 0;
  function stopVoice() { vt.forEach(clearTimeout); vt = []; playToken++; KXVoice.stop(); }
  function stopEverything() {
    timers.forEach(t => { clearInterval(t); clearTimeout(t); }); timers = []; $('#pop').hidden = true;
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
    { e: '📚', t: 'My schoolwork', d: 'Ask God to help you listen well, work hard and enjoy learning today.' },
    { e: '⚽', t: 'My sport', d: 'Ask God to keep you strong, healthy and safe when you play and train.' },
    { e: '👨‍👩‍👦', t: 'Dad, Mum and my brother Jacob', d: 'Thank God for them. Ask him to help them today.' },
    { e: '🏠', t: 'Our whole family', d: 'Ask God to keep everyone safe and to help us love one another.' },
    { e: '👵', t: 'Grandma', d: 'Ask God to keep her healthy and happy.' },
    { e: '💐', t: 'Aunt Jiaxin', d: 'Pray for her and her work today.' },
  ];
  const XMAS = [
    { e: '🌟', t: 'Thank you for Jesus', d: 'Today is Christmas. Thank God for sending his Son to be our Saviour.' },
    { e: '🎂', t: 'Praise him', d: 'Tell Jesus what you love about him, and wish him a happy birthday.' },
    { e: '👨‍👩‍👦', t: 'Dad, Mum and my brother Jacob', d: 'Thank God for them, and for being together as a family.' },
    { e: '👵', t: 'Grandma and Aunt Jiaxin', d: 'Ask God to fill their Christmas with peace and joy.' },
    { e: '🌏', t: 'People who are sad or alone', d: 'Ask God to comfort them, and to show you someone you can be kind to today.' },
    { e: '🎁', t: 'Give yourself', d: 'Ask Jesus to help you live for him and love others in the year ahead.' },
  ];
  const HOME = ((KX.session() || {}).kid || {}).username === 'joshuagao';   // Joshua's own family is named only for Joshua
  if (HOME) { document.title = 'Joshua Daily Bible Studies'; document.getElementById('own').textContent = 'Joshua '; }
  if (!HOME) {
    PRAYERS.splice(2, 1, { e: '👨‍👩‍👧', t: 'My parents', d: 'Thank God for them. Ask him to help them today.' });
    PRAYERS.splice(4, 2, { e: '🧑‍🏫', t: 'My teachers and friends', d: 'Ask God to bless them, and to help you be a good friend.' }, { e: '🌏', t: 'People who need help', d: 'Pray for someone who is sick, sad or alone.' });
    XMAS.splice(2, 2, { e: '👨‍👩‍👧', t: 'My parents', d: 'Thank God for them, and for being together at Christmas.' }, { e: '🏠', t: 'My whole family', d: 'Ask God to fill their Christmas with peace and joy.' });
  }
  function stepPray(box, L) {
    const wrap = mk('div', 'card pray');
    wrap.appendChild(mk('h2', '', '🙏 1 minute 30 seconds of prayer'));
    wrap.appendChild(mk('p', 'muted', 'Find a quiet place. Close your eyes if you like, and talk to God in your own words. The list lights up to help you.'));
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
          KXVoice.speak('Prayer time is over. Amen. Now let’s read today’s story.', { lang: 'en-US', rate: 0.95 });
          const pts = award(L, 'pray', { seconds: PRAY_SEC });
          celebrate(box, L, pts, 'Prayer time is over — Amen!');
        }
      }, 250);
      timers.push(tick);
    });
    row.appendChild(start);
    if (already) row.appendChild(btn('Next: Read ▶', 'big green', nextStep));
  }

  /* ================= step 2: the story (the spoken word lights up) ================= */
  const LEVEL = 'Singapore Primary 2 child (age 7-8) after a short Bible story; use simple words and short sentences, and ask one clear question about what happens in the story or why a person did something';
  const openOpts = L => ({ passage: L.text.join('\n'), title: L.title, level: LEVEL, count: 2 });
  const say = t => { if (stopReading) stopReading(); KXVoice.speak(t, { lang: 'en-US', rate: 0.95 }); };
  let stopReading = null;
  function storyText(L, onNumber) {   // the paragraphs; each word in its own span, the three new words dotted
    const gl = L.words.map(([w]) => new RegExp('(?<![A-Za-z])' + w.replace(/ /g, '\\s+') + '(?![A-Za-z])', 'i')), seen = new Set();
    return L.text.map((text, vi) => {
      const p = mk('p', 'verse');
      if (onNumber) { const n = mk('button', 'vn', '🔈'); n.type = 'button'; n.style.cssText = 'border:0;background:none'; n.title = 'Read from here'; n.setAttribute('aria-label', `Read from paragraph ${vi + 1}`); n.onclick = () => onNumber(vi); p.appendChild(n); }
      const hits = []; gl.forEach((re, i) => { const m = !seen.has(i) && text.match(re); if (m) { seen.add(i); hits.push([m.index, m.index + m[0].length, i]); } });
      const spans = [], re = /\S+/g; let m, last = 0;
      while ((m = re.exec(text))) {
        if (m.index > last) p.appendChild(document.createTextNode(text.slice(last, m.index)));
        const a = m.index, b = a + m[0].length, s = mk('span', 'w', m[0]); s.dataset.a = a; s.dataset.b = b;
        const h = hits.find(x => x[0] < b && x[1] > a);
        if (h) { s.classList.add('gl'); s.tabIndex = 0; s.setAttribute('role', 'button'); s.onclick = e => { e.stopPropagation(); showWord(s, L.words[h[2]]); }; s.onkeydown = e => { if (e.key === 'Enter') s.click(); }; }
        p.appendChild(s); spans.push(s); last = b;
      }
      return { p, spans, text };
    });
  }
  function showWord(el, [w, def]) {
    const pop = $('#pop'), top = mk('div', 'w'), sb = mk('button', 'say', '🔊'); sb.type = 'button'; sb.setAttribute('aria-label', `Hear ${w}`); sb.onclick = e => { e.stopPropagation(); say(w); };
    top.append(mk('span', '', w), sb); pop.replaceChildren(top, mk('div', 'def', def)); pop.hidden = false;
    const r = el.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
    pop.style.left = Math.max(8, Math.min(r.left + r.width / 2 - pw / 2, document.documentElement.clientWidth - pw - 8)) + scrollX + 'px';
    pop.style.top = (r.bottom + ph + 16 > innerHeight && r.top > ph + 16 ? r.top - ph - 8 : r.bottom + 8) + scrollY + 'px';
  }
  document.addEventListener('click', e => { if (!e.target.closest('#pop')) $('#pop').hidden = true; });

  function stepRead(box, L) {
    if (!prog(L.date).quiz && !done(L.date, 'comp')) KXQuiz.openFor(prog(L.date), save, openOpts(L));   // the written question gets ready while he reads
    const words = L.text.join(' ').split(/\s+/).length, minSec = Math.round(words / WPM_MAX * 60);
    box.appendChild(mk('p', 'muted', 'Press ▶ Listen and follow the yellow word, or read the story aloud yourself. Tap a dotted word to see what it means.'));

    const player = mk('div', 'player');
    const play = btn('▶ Listen', 'big', () => (playing ? pause() : startAt(pos)));
    const slow = mk('label', 'small'); const cb = mk('input'); cb.type = 'checkbox'; cb.checked = !!S.slow; slow.append(cb, document.createTextNode(' Slower'));
    cb.onchange = () => { S.slow = cb.checked; save(); if (playing) { const p = pos; pause(); startAt(p); } };
    const pr = mk('div', 'prog'); const pri = mk('i'); pr.appendChild(pri);
    player.append(play, slow, pr); box.appendChild(player);

    const sc = mk('div', 'scripture'); sc.append(mk('div', 'pic', L.emoji), mk('h2', '', L.title), mk('div', 'sub', `Told from ${L.ref} · ${words} words`));
    const vEls = storyText(L, vi => startAt(vi)); vEls.forEach(v => sc.appendChild(v.p)); box.appendChild(sc);

    const ex = mk('div', 'extra');
    const wc = mk('div', 'card'), wg = mk('div', 'words'); wc.append(mk('h3', '', '🔤 New words'), wg);
    L.words.forEach(([w, d]) => { const c = mk('div', 'wcard'), b = mk('b', '', w), sb = mk('button', 'say', '🔊'); sb.type = 'button'; sb.setAttribute('aria-label', `Hear ${w}`); sb.onclick = () => say(w); b.appendChild(sb); c.append(b, mk('span', '', d)); wg.appendChild(c); });
    const kv = mk('div', 'card kv'), kb = btn('🔊 Hear it', 'ghost small', () => say(L.key[1])); kv.append(mk('div', 'small muted', '📖 Bible verse · try to say it three times'), mk('q', '', L.key[1]), mk('p', 'small muted', `${L.key[0]} · World English Bible`), kb);
    const th = mk('div', 'card'); th.append(mk('h3', '', '💬 Think and talk'), mk('p', '', HOME ? L.think : L.think.replace('Tell Dad, Mum or Jacob.', 'Tell someone in your family.')), mk('p', 'small muted', 'Talk about it with your family. You do not need to write anything.'));
    ex.append(wc, kv, th); box.appendChild(ex);

    let pos = 0, playing = false, heard = done(L.date, 'read');
    const clearHl = () => sc.querySelectorAll('.w.hl, .verse.cur').forEach(x => x.classList.remove('hl', 'cur'));
    function light(vi, at) {
      const v = vEls[vi]; if (!v) return;
      const s = v.spans.find(x => at >= +x.dataset.a && at < +x.dataset.b) || v.spans.find(x => +x.dataset.a >= at); if (!s) return;
      sc.querySelectorAll('.w.hl').forEach(x => x.classList.remove('hl')); s.classList.add('hl');
      const r = s.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 60) s.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    function pause() { playing = false; stopVoice(); play.textContent = '▶ Listen'; }
    stopReading = () => { if (playing) pause(); };
    function startAt(vi) {
      stopVoice(); playing = true; play.textContent = '⏸ Pause';
      const tok = playToken, rate = S.slow ? 0.75 : 0.95;
      const go = i => {
        if (tok !== playToken) return;
        if (i >= vEls.length) { playing = false; play.textContent = '↻ Listen again'; clearHl(); pos = 0; heard = true; pri.style.width = '100%'; unlock(); return; }
        pos = i; clearHl(); vEls[i].p.classList.add('cur'); pri.style.width = `${(i / vEls.length) * 100}%`;
        let gotWord = false, est = null; const v = vEls[i];
        const estimate = () => {   // no word positions from this voice: move the light by estimated timing
          let k = 0; const msPer = 60000 / (165 * rate);
          const stepW = () => { if (tok !== playToken || gotWord || k >= v.spans.length) return; v.spans.forEach(x => x.classList.remove('hl')); v.spans[k].classList.add('hl'); const w = v.spans[k].textContent; k++; est = setTimeout(stepW, msPer * Math.max(0.6, Math.min(2.2, w.length / 5.5)) + (/[,;:]$/.test(w) ? 220 : /[.?!”]$/.test(w) ? 380 : 0)); vt.push(est); };
          stepW();
        };
        KXVoice.speak(v.text, { lang: 'en-US', rate, onWord: at => { if (tok !== playToken) return; gotWord = true; light(i, at); },
          onEnd: () => { clearTimeout(est); if (tok === playToken) vt.push(setTimeout(() => go(i + 1), 350)); } });
        if (!KXVoice.wordEvents) estimate(); else vt.push(setTimeout(() => { if (!gotWord && tok === playToken) estimate(); }, 1400));
      };
      go(vi);
    }

    const end = mk('div', 'readend'); box.appendChild(end);
    if (done(L.date, 'read')) { end.append(mk('div', 'note ok', '✓ You have read this story.'), btn('Next: Questions ▶', 'big green', nextStep)); return; }
    const t0 = Date.now();
    const b = btn('✓ I have finished reading', 'big', () => {
      stopVoice(); playing = false; play.textContent = '▶ Listen';
      const pts = award(L, 'read', { seconds: (Date.now() - t0) / 1000 });
      celebrate(box, L, pts, 'Well read!'); b.remove(); hint.remove();
    });
    const hint = mk('div', 'small muted', ''); b.disabled = true; end.append(b, hint);
    function unlock() { if (b.isConnected) { b.disabled = false; hint.textContent = ''; } }
    const rt = setInterval(() => {
      const left = minSec - (Date.now() - t0) / 1000 * T;
      if (left <= 0 || heard) { unlock(); clearInterval(rt); } else hint.textContent = `Read or listen to the whole story — the button opens in ${mmss(left)}.`;
    }, 500);
    timers.push(rt);
  }

  /* ================= step 3: questions (common/quiz.js) ================= */
  async function stepComp(box, L) {
    const p = prog(L.date), was = done(L.date, 'comp');
    const intro = mk('p', 'muted', ''); box.appendChild(intro);
    const text = mk('div', 'scripture'); text.hidden = true; text.style.margin = '12px auto'; text.appendChild(mk('h2', '', L.title)); storyText(L).forEach(v => text.appendChild(v.p));
    const rd = btn('📖 Look at the story again', 'ghost small', () => { text.hidden = !text.hidden; if (window.KXTrace) KXTrace.look(!text.hidden); rd.textContent = text.hidden ? '📖 Look at the story again' : 'Hide the story'; });
    box.append(rd, text);
    const qbox = mk('div'); qbox.style.marginTop = '12px'; box.appendChild(qbox);
    const wait = mk('p', 'muted', '⏳ Getting your questions ready…'); qbox.appendChild(wait);
    const open = !p.quiz && !was ? await KXQuiz.openFor(p, save, openOpts(L)) : (p.openQs || []);
    if (!wait.isConnected) return;   // he has gone to another page meanwhile
    wait.remove();
    const nOpen = Math.min(1, open.length);
    if (!was) intro.textContent = `Answer 6 questions about the story${nOpen ? ': 5 to choose and 1 to write in your own words' : ''}. Press “Check ✓” on each one. A wrong answer gives you new questions, until all are right.`;
    KXQuiz.mount(qbox, {
      id: { app: APP, lesson: L.date, done: was }, st: p, save, mcq: L.mcq, open, first: { mcq: 6 - nOpen, open: nOpen }, minWords: 3,
      text: { title: L.title, level: LEVEL, passage: L.text.join('\n') }, lang: 'en',
      onPass: r => {
        p.compTries = r.tries; save();
        const pts = award(L, 'comp', { correct: r.firstRight, total: r.firstTotal, tries: r.tries });
        celebrate(box, L, pts, r.tries === 1 ? 'All right on the first try!' : 'All right — well done for not giving up!');
      },
    });
  }

  /* ================= start ================= */
  if (((KX.session() || {}).kid || {}).username !== 'joshuagao') { document.title = 'Daily Bible Studies'; $('.hero h1').textContent = '✝️ Daily Bible Studies'; }
  $('#demo').hidden = KX.LIVE; KXFeast.page();
  $('#backBtn').onclick = () => renderHome();
  const want = new URLSearchParams(location.search).get('d');
  if (want && INDEX.some(x => x.date === want) && open(want)) openLesson(want); else renderHome();
  syncFromServer();
  KXQuiz.backfill(APP, S.lessons, save);
})();
