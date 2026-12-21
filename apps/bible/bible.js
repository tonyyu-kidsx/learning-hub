'use strict';
/* Jacob Daily Bible — one chapter a day, Genesis 1 (21 Dec 2026) to Revelation 22 (23 Mar 2030), World English Bible.
 *  1. Prayer: 3 minutes with prompts (studies, sport, Dad, Mum and Joshua, the family's safety, Grandma, Aunt Jiaxin)
 *  2. Read: the chapter, read aloud verse by verse with the spoken word highlighted
 *  3. Questions: 8 multiple-choice out of 14; any mistake → a different set, until all 8 are right
 * Each step earns its points once per chapter (KX.BIBLE_STEPS). */
(function () {
  const APP = 'bible';
  const START = '2026-12-21';
  const PRAY_SEC = 180;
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
  const TODAY = KX.dayKey();
  const open = d => d <= TODAY;
  const todayLesson = () => INDEX.find(x => x.date === TODAY) || (TODAY < START ? INDEX[0] : [...INDEX].reverse().find(x => open(x.date)) || INDEX[0]);

  function loadLesson(date) {
    if (window.__bChapters[date]) return Promise.resolve(window.__bChapters[date]);
    const x = INDEX.find(i => i.date === date);
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `chapters/${String(x.n).padStart(4, '0')}.js`;
      s.onload = () => window.__bChapters[date] ? resolve(window.__bChapters[date]) : reject(new Error('empty'));
      s.onerror = () => reject(new Error('not found'));
      document.head.appendChild(s);
    });
  }

  async function syncFromServer() {
    try {
      const o = await KX.parentOverview(START, TODAY);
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
    prog(L.date)[stepId] = Object.assign({ done: true, at: Date.now() }, extra);
    save();
    KX.submit(APP, { points: st.points, correct: extra.correct || 0, total: extra.total || 0,
      detail: { date: L.date, title: L.ref, ref: L.ref, step: stepId, stepName: st.en, tries: extra.tries || 1,
                minutes: extra.seconds ? Math.round(extra.seconds / 6) / 10 : undefined } });
    return st.points;
  }

  /* ================= home ================= */
  function renderHome() {
    stopEverything();
    $('#lesson').hidden = true; $('#home').hidden = false; window.scrollTo(0, 0);
    $('#heroSub').textContent = `Hi ${session.kid.display_name.split(' ')[0]}! Today is ${pretty(TODAY, true)}.`;
    const streak = (() => { let n = 0; const d = new Date(); if (!allDone(KX.dayKey(d))) d.setDate(d.getDate() - 1); while (allDone(KX.dayKey(d))) { n++; d.setDate(d.getDate() - 1); } return n; })();
    const read = INDEX.filter(x => allDone(x.date)).length;
    $('#levelBox').replaceChildren(mk('span', 'small muted', 'Streak'), mk('b', '', `🔥 ${streak}`), mk('span', 'small muted', `${read} / 1189 chapters`));
    const t = todayLesson();
    const tc = $('#todayCard'); tc.replaceChildren();
    if (t) {
      const card = mk('div', 'today');
      card.appendChild(mk('div', 'big-emoji', t.testament === 'New' ? '✝️' : '📜'));
      const mid = mk('div');
      mid.appendChild(mk('div', 'small muted', `${t.date === TODAY ? 'Today’s chapter' : 'Chapter'} · ${pretty(t.date)} · ${t.testament} Testament · day ${t.n} of 1189 · ${t.verses} verses`));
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
    $('#lMeta').textContent = `${pretty(L.date, true)} · ${icon(L)} ${L.testament} Testament · day ${L.n} of 1189`;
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
    const body = $('#stepBody'); body.replaceChildren();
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
    c.append(mk('div', 'big', points ? '🎉' : '👍'), mk('h2', '', text), mk('div', 'score', points ? `+${points} points` : 'Points for this step were already counted.'));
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
  function stepPray(box, L) {
    const wrap = mk('div', 'card pray');
    wrap.appendChild(mk('h2', '', '🙏 3 minutes of prayer'));
    wrap.appendChild(mk('p', 'muted', 'Find a quiet place. Close your eyes if you like, and talk to God in your own words. The list below lights up to remind you what to pray for.'));
    const clock = mk('div', 'clock', mmss(PRAY_SEC)); wrap.appendChild(clock);
    const list = mk('div', 'plist');
    const items = PRAYERS.map(p => { const it = mk('div', 'pitem'); const tx = mk('div'); tx.append(mk('b', '', p.t), mk('span', 'muted', p.d)); it.append(mk('span', 'e', p.e), tx); list.appendChild(it); return it; });
    wrap.appendChild(list);
    const row = mk('div', 'row'); row.style.justifyContent = 'center';
    wrap.appendChild(row);
    box.appendChild(wrap);
    const already = done(L.date, 'pray');
    let t0 = null;
    const start = btn(already ? '↻ Pray again' : '▶ Start prayer time', 'big', () => {
      start.remove(); t0 = Date.now();
      KXVoice.speak('Prayer time. Three minutes. Talk to God about each thing on the list.', { lang: 'en-US', rate: 0.95 });
      const tick = setInterval(() => {
        const el = (Date.now() - t0) / 1000 * T, left = Math.max(0, PRAY_SEC - el);
        clock.textContent = mmss(left);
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
  function stepRead(box, L) {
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
    const vEls = L.verses.map(([v, text], vi) => {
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
  function stepComp(box, L) {
    const p = prog(L.date);
    p.seen = p.seen || {};
    box.appendChild(mk('p', 'muted', 'Answer 8 questions about today’s chapter. You need all 8 right to earn the points. If one is wrong, you get a different set of questions to try again.'));
    const rd = btn('📖 Look at the chapter again', 'ghost small', () => toggle()); box.appendChild(rd);
    const text = mk('div', 'scripture'); text.hidden = true; text.style.margin = '12px 0';
    text.appendChild(mk('h2', '', L.ref));
    L.verses.forEach(([v, t]) => { const pe = mk('p', 'verse'); pe.append(mk('span', 'vn', String(v)), document.createTextNode(t)); text.appendChild(pe); });
    box.appendChild(text);
    const toggle = () => { text.hidden = !text.hidden; rd.textContent = text.hidden ? '📖 Look at the chapter again' : 'Hide the chapter'; };
    const list = mk('div'); list.style.marginTop = '12px'; box.appendChild(list);
    const bar = mk('div', 'bar'); box.appendChild(bar);
    let lastSet = [];
    function pick() {
      const order = shuffle(L.mcq.map((_, k) => k)).sort((a, b) => (p.seen[a] || 0) - (p.seen[b] || 0) || (lastSet.includes(a) - lastSet.includes(b)));
      const set = order.slice(0, 8);
      set.forEach(k => { p.seen[k] = (p.seen[k] || 0) + 1; }); save();
      lastSet = set; return set;
    }
    function build() {
      list.replaceChildren(); bar.replaceChildren();
      const qs = pick().map(k => { const m = L.mcq[k]; return { m, opts: shuffle(m.options.map((o, j) => ({ o, right: j === m.answer }))), pick: null }; });
      const check = btn('Check my answers', 'big', () => {
        p.compTries = (p.compTries || 0) + 1; save();
        let right = 0;
        qs.forEach(q => {
          const ok = q.pick.right; if (ok) right++;
          q.locked = true;
          q.card.querySelectorAll('.opt').forEach((o, k) => { if (q.opts[k].right) o.classList.add('good'); else if (q.opts[k] === q.pick) o.classList.add('badpick'); });
          q.card.classList.add(ok ? 'right' : 'wrong');
          q.card.appendChild(mk('div', 'verdict ' + (ok ? 'ok' : 'bad'), ok ? `✓ Correct. ${q.m.explain}` : `✗ The answer is “${q.m.options[q.m.answer].replace(/[.!?]$/, '')}”. ${q.m.explain}`));
        });
        bar.replaceChildren(mk('span', 'score', `${right} / ${qs.length} right`));
        if (right === qs.length) {
          const pts = award(L, 'comp', { correct: right, total: qs.length, tries: p.compTries });
          celebrate(box, L, pts, p.compTries === 1 ? 'All 8 right on the first try!' : 'All 8 right!');
        } else {
          bar.appendChild(btn('↻ Try again (new questions)', 'big', () => { build(); window.scrollTo(0, 0); }));
          bar.appendChild(mk('span', 'muted small', 'Read the corrections first. The next set has different questions.'));
        }
      });
      check.disabled = true;
      qs.forEach((q, i) => {
        const card = mk('div', 'q');
        const h = mk('h3'); h.append(mk('span', 'num', `${i + 1}.`), document.createTextNode(q.m.q));
        card.appendChild(h);
        const opts = mk('div', 'opts'); opts.setAttribute('role', 'radiogroup');
        q.opts.forEach((o, k) => {
          const b = mk('button', 'opt'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false');
          b.append(mk('span', 'k', 'ABCD'[k]), mk('span', '', o.o));
          b.onclick = () => { if (q.locked) return; q.pick = o; opts.querySelectorAll('.opt').forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-checked', String(x === b)); }); check.disabled = qs.some(x => !x.pick); };
          opts.appendChild(b);
        });
        card.appendChild(opts);
        q.card = card; list.appendChild(card);
      });
      bar.appendChild(check);
    }
    build();
  }

  /* ================= start ================= */
  $('#demo').hidden = KX.LIVE;
  $('#backBtn').onclick = () => renderHome();
  const want = new URLSearchParams(location.search).get('d');
  if (want && INDEX.some(x => x.date === want) && open(want)) openLesson(want); else renderHome();
  syncFromServer();
})();
