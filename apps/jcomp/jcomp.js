'use strict';
/* Jacob Daily Comprehension — one article a day (21 Dec 2026 – 31 Dec 2027), two steps:
 *  1. Read the article (pictures inside; hover a dotted word for a picture and a simple English explanation)
 *  2. Comprehension: 8 multiple-choice questions out of 16; any mistake → try again with different questions, until all 8 are right
 * Each step earns its points once per article (KX.JCOMP_STEPS). */
(function () {
  const APP = 'jcomp';
  const START = '2026-12-21';
  const WPM_MAX = 350;   // reading faster than this means the article was skimmed

  const session = KX.requireApp(APP);
  if (!session) return;
  if (!KX.appsFor(session.kid.username).some(a => a.id === APP)) { location.replace('../../index.html'); return; }

  const $ = s => document.querySelector(s);
  const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (text, cls, onclick) => { const b = mk('button', 'btn' + (cls ? ' ' + cls : ''), text); b.type = 'button'; if (onclick) b.onclick = onclick; return b; };
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pretty = (k, long) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-GB', long ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' } : { weekday: 'short', day: 'numeric', month: 'short' }); };
  const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const say = (text, rate = 0.95) => KXVoice.speak(text, { lang: 'en-US', rate });
  const CAT = {
    'Science & Technology': '🔬', 'History': '🏛️', 'Literature': '📚', 'Geography & World': '🌏',
    'Animals & Nature': '🐾', 'People': '👤', 'Society & Current Issues': '🗞️',
  };
  const icon = c => CAT[c] || '📰';

  const STEPS = KX.JCOMP_STEPS;
  const SKEY = KX.key('jcomp-v1');
  const S = Object.assign({ lessons: {} }, KX.ls.get(SKEY, {}));
  const save = () => KX.ls.set(SKEY, S);
  const prog = d => S.lessons[d] || (S.lessons[d] = {});
  const done = (d, step) => !!(S.lessons[d] && S.lessons[d][step] && S.lessons[d][step].done);
  const allDone = d => STEPS.every(s => done(d, s.id));

  const INDEX = window.JCOMP_INDEX || [];
  const TODAY = KX.dayKey();
  const open = d => d <= TODAY;
  const todayLesson = () => INDEX.find(x => x.date === TODAY) || (TODAY < START ? INDEX[0] : INDEX[INDEX.length - 1]);

  function loadLesson(date) {
    if (window.__jcLessons[date]) return Promise.resolve(window.__jcLessons[date]);
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `lessons/${date}.js`;
      s.onload = () => window.__jcLessons[date] ? resolve(window.__jcLessons[date]) : reject(new Error('empty lesson'));
      s.onerror = () => reject(new Error('lesson not found'));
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
      detail: { date: L.date, title: L.title, category: L.category, step: stepId, stepName: st.en, tries: extra.tries || 1,
                minutes: extra.seconds ? Math.round(extra.seconds / 6) / 10 : undefined } });
    return st.points;
  }

  /* ================= home ================= */
  function renderHome() {
    stopEverything();
    $('#lesson').hidden = true; $('#home').hidden = false; window.scrollTo(0, 0);
    $('#heroSub').textContent = `Hi ${session.kid.display_name.split(' ')[0]}! Today is ${pretty(TODAY, true)}.`;
    const streak = (() => { let n = 0; const d = new Date(); if (!allDone(KX.dayKey(d))) d.setDate(d.getDate() - 1); while (allDone(KX.dayKey(d))) { n++; d.setDate(d.getDate() - 1); } return n; })();
    $('#levelBox').replaceChildren(mk('span', 'small muted', 'Streak'), mk('b', '', `🔥 ${streak}`));
    const t = todayLesson();
    const tc = $('#todayCard'); tc.replaceChildren();
    if (t) {
      const card = mk('div', 'today');
      card.appendChild(mk('div', 'big-emoji', icon(t.category)));
      const mid = mk('div');
      mid.appendChild(mk('div', 'small muted', `${t.date === TODAY ? 'Today’s article' : 'Article'} · ${pretty(t.date)} · ${t.category} · ${t.words} words`));
      mid.appendChild(mk('h2', '', t.title));
      if (t.dek) mid.appendChild(mk('p', 'dek', t.dek));
      mid.appendChild(stepDots(t.date));
      const n = STEPS.filter(s => done(t.date, s.id)).length;
      card.append(mid, btn(n === 0 ? 'Start ▶' : n < STEPS.length ? 'Continue ▶' : 'Done ✓ Open', 'big', () => openLesson(t.date)));
      tc.appendChild(card);
    } else tc.appendChild(mk('div', 'card', 'No articles found.'));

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
        b.append(mk('span', 'd', `${icon(x.category)} ${pretty(x.date)}`), mk('span', 't', open(x.date) ? x.title : '🔒 opens on this day'));
        const dots = mk('span', 'dots'); STEPS.forEach(s => dots.appendChild(mk('span', 'dot' + (done(x.date, s.id) ? ' on' : ''))));
        b.appendChild(dots);
        b.setAttribute('aria-label', `${pretty(x.date)}: ${open(x.date) ? x.title : 'locked'}, ${STEPS.filter(s => done(x.date, s.id)).length} of ${STEPS.length} steps done`);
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
    try { L = await loadLesson(date); } catch (e) { alert('Sorry, this article could not be opened.'); return; }
    stopEverything();
    cur = { L, step: step || (STEPS.find(s => !done(date, s.id)) || STEPS[0]).id };
    $('#home').hidden = true; $('#lesson').hidden = false;
    $('#lTitle').textContent = L.title;
    $('#lMeta').textContent = `${pretty(L.date, true)} · ${icon(L.category)} ${L.category} · ${L.words} words`;
    renderStep();
  }
  const unlocked = (date, i) => STEPS.slice(0, i).every(s => done(date, s.id));
  function renderSteps() {
    const nav = $('#steps'); nav.replaceChildren();
    STEPS.forEach((s, i) => {
      const b = mk('button', 'step' + (cur.step === s.id ? ' cur' : '') + (done(cur.L.date, s.id) ? ' done' : '')); b.type = 'button';
      b.disabled = !unlocked(cur.L.date, i);
      const t = mk('span'); t.append(mk('b', '', s.en), mk('small', '', done(cur.L.date, s.id) ? `✓ +${s.points} points` : b.disabled ? '🔒 read the article first' : `${s.points} points`));
      b.append(mk('span', 'n', done(cur.L.date, s.id) ? '✓' : String(i + 1)), t);
      b.onclick = () => { stopEverything(); cur.step = s.id; renderStep(); };
      nav.appendChild(b);
    });
  }
  function renderStep() {
    renderSteps();
    const body = $('#stepBody'); body.replaceChildren();
    ({ read: stepRead, comp: stepComp })[cur.step](body, cur.L);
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
    row.appendChild(btn(last ? 'Back to all articles' : `Next: ${STEPS[STEPS.findIndex(s => s.id === cur.step) + 1].en} ▶`, 'big green', nextStep));
    c.appendChild(row);
    box.appendChild(c);
    c.scrollIntoView({ behavior: 'smooth', block: 'center' });
    renderSteps();
  }

  /* ================= the article: pictures + dotted words ================= */
  function wrapText(text, entries) {
    const forms = [];
    entries.forEach((e, i) => [e.word, ...(e.forms || [])].forEach(f => f && forms.push([f, i])));
    forms.sort((a, b) => b[0].length - a[0].length);
    const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp('(?<![A-Za-z])(' + forms.map(f => esc(f[0])).join('|') + ')(?![A-Za-z])', 'gi');
    const frag = document.createDocumentFragment();
    let last = 0, m;
    const seen = new Set();
    while ((m = re.exec(text))) {
      const hit = forms.find(f => f[0].toLowerCase() === m[0].toLowerCase());
      frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      const s = mk('span', 'word', m[0]);
      s.tabIndex = 0; s.dataset.i = hit[1]; s.setAttribute('role', 'button'); s.setAttribute('aria-label', `${m[0]}: show meaning`);
      frag.appendChild(s); seen.add(hit[1]);
      last = m.index + m[0].length;
    }
    frag.appendChild(document.createTextNode(text.slice(last)));
    return frag;
  }
  function figure(p) {
    const f = mk('figure', 'pic'); const im = new Image(); im.loading = 'lazy'; im.alt = p.caption; im.src = p.src;
    im.onerror = () => f.remove();
    const cap = mk('figcaption'); cap.appendChild(document.createTextNode(p.caption + ' '));
    const a = mk('a', '', 'Image: Wikipedia'); a.href = p.page; a.target = '_blank'; a.rel = 'noopener'; cap.appendChild(a);
    f.append(im, cap); return f;
  }
  function article(L, withWords) {
    const art = mk('article', 'article');
    art.appendChild(mk('div', 'cat', `${icon(L.category)} ${L.category}`));
    art.appendChild(mk('h2', 'atitle', L.title));
    if (L.dek) art.appendChild(mk('p', 'dek', L.dek));
    const at = {}; (L.images || []).forEach(p => { (at[p.after] = at[p.after] || []).push(p); });
    L.paragraphs.forEach((t, i) => {
      const p = mk('p'); if (withWords) p.appendChild(wrapText(t, L.glossary)); else p.textContent = t;
      art.appendChild(p);
      (at[i] || []).forEach(x => art.appendChild(figure(x)));
    });
    return art;
  }
  const wikiCache = {};
  function wikiImage(title) {
    if (!title) return Promise.resolve(null);
    if (!(title in wikiCache)) {
      wikiCache[title] = fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title.replace(/ /g, '_')))
        .then(r => r.ok ? r.json() : null).then(j => (j && j.thumbnail && j.thumbnail.source) || null).catch(() => null);
    }
    return wikiCache[title];
  }
  let popCleanup = null;
  function attachPopups(root, entries) {
    const pop = $('#pop'); let hideT = null, pinned = null, shownFor = null;
    const show = (el) => {
      clearTimeout(hideT);
      if (shownFor === el) return;
      root.querySelectorAll('.word.open').forEach(x => x.classList.remove('open'));
      el.classList.add('open'); shownFor = el;
      const e = entries[+el.dataset.i];
      pop.replaceChildren();
      const img = mk('div', 'img', e.emoji || '📘'); pop.appendChild(img);
      wikiImage(e.image).then(src => {
        if (!src || shownFor !== el) return;
        const im = new Image(); im.alt = e.word; im.onload = () => { if (shownFor === el) img.replaceChildren(im); }; im.src = src;
      });
      const w = mk('div', 'w'); w.append(mk('span', '', e.word));
      const sb = mk('button', 'say', '🔊'); sb.type = 'button'; sb.title = 'Hear it'; sb.setAttribute('aria-label', `Hear ${e.word}`);
      sb.onclick = ev => { ev.stopPropagation(); say(e.word); };
      w.appendChild(sb);
      pop.append(w, mk('div', 'def', e.def));
      pop.hidden = false;
      const r = el.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
      let x = r.left + window.scrollX + r.width / 2 - pw / 2;
      x = Math.max(window.scrollX + 8, Math.min(x, window.scrollX + document.documentElement.clientWidth - pw - 8));
      let y = r.bottom + window.scrollY + 8;
      if (r.bottom + ph + 16 > window.innerHeight && r.top > ph + 16) y = r.top + window.scrollY - ph - 8;
      pop.style.left = x + 'px'; pop.style.top = y + 'px';
    };
    const hide = (now) => {
      clearTimeout(hideT);
      const go = () => { if (pinned) return; pop.hidden = true; if (shownFor) shownFor.classList.remove('open'); shownFor = null; };
      if (now) go(); else hideT = setTimeout(go, 280);
    };
    root.addEventListener('mouseover', ev => { const el = ev.target.closest('.word'); if (el) show(el); });
    root.addEventListener('mouseout', ev => { if (ev.target.closest('.word')) hide(); });
    root.addEventListener('focusin', ev => { const el = ev.target.closest('.word'); if (el) show(el); });
    root.addEventListener('click', ev => {
      const el = ev.target.closest('.word'); if (!el) return;
      if (pinned === el) { pinned = null; hide(true); } else { pinned = el; show(el); }
    });
    pop.onmouseenter = () => clearTimeout(hideT);
    pop.onmouseleave = () => hide();
    const onKey = ev => { if (ev.key === 'Escape') { pinned = null; hide(true); } };
    const onClick = ev => { if (pinned && !ev.target.closest('.word') && !ev.target.closest('#pop')) { pinned = null; hide(true); } };
    document.addEventListener('keydown', onKey); document.addEventListener('click', onClick);
    popCleanup = () => { document.removeEventListener('keydown', onKey); document.removeEventListener('click', onClick); };
  }
  let readTimer = null;
  function stopEverything() {
    const p = $('#pop'); if (p) p.hidden = true;
    if (popCleanup) { popCleanup(); popCleanup = null; }
    clearInterval(readTimer); readTimer = null;
    KXVoice.stop();
  }

  /* ================= step 1: read ================= */
  function stepRead(box, L) {
    const minSec = Math.round(L.words / WPM_MAX * 60);
    box.appendChild(mk('p', 'muted', 'Read the whole article carefully. Words with dots may be new — point at them to see a picture and a simple explanation. When you have finished, press the button at the end.'));
    const art = article(L, true); attachPopups(art, L.glossary); box.appendChild(art);
    const end = mk('div', 'readend');
    box.appendChild(end);
    if (done(L.date, 'read')) {
      end.append(mk('div', 'note ok', '✓ You have read this article.'), btn('Next: Comprehension ▶', 'big green', nextStep));
      return;
    }
    const t0 = Date.now();
    const b = btn('✓ I have finished reading', 'big', () => {
      const sec = (Date.now() - t0) / 1000;
      const pts = award(L, 'read', { seconds: sec });
      celebrate(box, L, pts, 'Well read!');
      b.remove(); hint.remove();
    });
    const hint = mk('div', 'small muted', '');
    b.disabled = true;
    end.append(b, hint);
    readTimer = setInterval(() => {
      const left = minSec - (Date.now() - t0) / 1000;
      if (left <= 0) { b.disabled = false; hint.textContent = ''; clearInterval(readTimer); }
      else hint.textContent = `Take your time — the button opens in ${mmss(left)} (an article like this takes at least ${mmss(minSec)} to read properly).`;
    }, 500);
  }

  /* ================= step 2: comprehension ================= */
  function stepComp(box, L) {
    const p = prog(L.date);
    p.seen = p.seen || {};
    box.appendChild(mk('p', 'muted', 'Answer 8 questions. You need all 8 right to earn the points. If one is wrong, you get a different set of questions to try again.'));
    const rd = btn('📖 Look at the article again', 'ghost small', () => toggle()); box.appendChild(rd);
    const story = article(L, false); story.hidden = true; story.style.margin = '12px 0'; box.appendChild(story);
    const toggle = () => { story.hidden = !story.hidden; rd.textContent = story.hidden ? '📖 Look at the article again' : 'Hide the article'; };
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
