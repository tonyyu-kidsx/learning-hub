'use strict';
/* Jacob Daily Comprehension — one article a day (21 Dec 2026 – 31 Dec 2027), two steps:
 *  1. Read the article (pictures inside; hover a dotted word for a picture and a simple English explanation)
 *  2. Comprehension: 8 multiple-choice questions out of 16; any mistake → try again with different questions, until all 8 are right
 * Each step earns its points once per article (KX.JCOMP_STEPS). */
(function () {
  const APP = 'jcomp';
  const START = '2026-12-21';
  /* Has he really read it? Normal silent reading of these articles with understanding is about 200 words a minute.
   * The 1 point needs all three: 85% of the normal time on the article, every paragraph on the screen for at least half
   * of its own normal time, and the end of the article reached. Time does not count in another window or on a page left standing. */
  const WPM = 200, TIME_MIN = 0.85, PART_MIN = 0.5;
  const SPEED = KX.LIVE ? 1 : Math.max(1, +new URLSearchParams(location.search).get('speed') || 1);   // tests only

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

  const INDEX = window.JCOMP_INDEX || [], LIB = INDEX.map(x => ({ ...x }));   // LIB: the library as it is; INDEX: what each day really shows
  const show = (d, from) => { const x = INDEX.find(i => i.date === d), y = LIB.find(i => i.date === from); if (x && y) Object.assign(x, y, { date: d }); };
  Object.keys(S.lessons).forEach(d => { if (S.lessons[d].alt) show(d, S.lessons[d].alt); });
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

  /* The lesson of a day. First the one the reading teacher (AI) wrote at his level. Without it, the library article of that day,
   * but only when it fits his level; if not, the library article nearest to his level from the later months takes its place.
   * That choice is kept, also on the server (quiz_progress, app "jcompplan"), so it is the same on every computer. */
  const ADAPT = '2026-12-28', PLAN = 'jcompplan', jobs = {};
  const lessonOf = date => jobs[date] || (jobs[date] = findLesson(date).catch(e => { delete jobs[date]; throw e; }));
  async function findLesson(date) {
    const p = prog(date), ai = await KXQuiz.pack('jcomp', date, p, save); if (ai) return ai;
    const at = LIB.find(x => x.date === date) || {}, own = async () => ({ ...await loadLesson(date), level: at.g });
    const other = async from => { const L = { ...await loadLesson(from), date, alt: from, level: (LIB.find(x => x.date === from) || {}).g }; p.alt = from; save(); show(date, from); return L; };
    if (p.alt) return other(p.alt);
    if (date < ADAPT || p.own || p.quiz || done(date, 'read') || done(date, 'comp')) return own();
    const slow = q => Promise.race([q, new Promise((_, no) => setTimeout(() => no(new Error('slow')), 7000))]);
    let lv, kept; try { [lv, kept] = await Promise.all([slow(KX.readingLevel(date)), slow(KX.quizProgress(PLAN, date))]); } catch (e) { return own(); }   // no connection: today's article as it is
    if (kept && kept.alt) return other(kept.alt); if (kept && kept.own) { p.own = true; save(); return own(); }
    const goal = +((lv || {}).level) || 0, used = new Set(Object.values(S.lessons).map(x => x.alt).filter(Boolean)); if (!goal) return own();
    const far = x => Math.abs(x.g - goal), soon = KX.dayKey(new Date(Date.parse(date + 'T12:00') + 60 * 864e5));
    let pick = null;
    if (far(at) > .6 || used.has(date)) pick = LIB.filter(x => x.date > soon && !used.has(x.date) && far(x) <= .6).sort((a, b) => (b.category === at.category) - (a.category === at.category) || far(a) - far(b))[0]
      || LIB.filter(x => x.date > soon && !used.has(x.date)).sort((a, b) => far(a) - far(b))[0];
    if (pick && (used.has(date) || far(pick) < far(at))) { const L = await other(pick.date); KX.quizProgressSave(PLAN, date, { alt: pick.date, goal, lesson: L }).catch(() => {}); return L; }
    p.own = true; save(); KX.quizProgressSave(PLAN, date, { own: true, goal }).catch(() => {}); return own();
  }
  /** The first questions: the higher his level, the more of them ask him to think (why, what it suggests, the main idea, a word in its sentence) and the fewer only ask for a detail. */
  const THINK = /\bwhy\b|suggest|infer|imply|implies|purpose|main (idea|point)|best (describes|sums|title)|attitude|tone|most likely|conclude|\bmeans?\b|meaning|author|writer|how does/i;
  function firstQuestions(L, n) {
    const hard = m => m.skill ? !['detail', 'sequence'].includes(m.skill) : THINK.test(m.q), long = m => m.options.every((o, i) => i === m.answer || o.length < m.options[m.answer].length);
    const all = shuffle(L.mcq.map((_, k) => k)).sort((a, b) => long(L.mcq[a]) - long(L.mcq[b])), H = all.filter(k => hard(L.mcq[k])), E = all.filter(k => !hard(L.mcq[k]));
    const want = Math.min(n, Math.round(n * Math.max(.35, Math.min(.9, .5 + ((L.level || 9.5) - 9.5) * .15)))), a = H.slice(0, want), b = E.slice(0, n - a.length);
    return shuffle([...a, ...b, ...H.slice(a.length, a.length + n - a.length - b.length)]);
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
        if (d.alt && !prog(d.date).alt) { prog(d.date).alt = d.alt; show(d.date, d.alt); changed = true; }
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
      detail: { date: L.date, title: L.title, category: L.category, level: L.level || undefined, alt: L.alt || undefined, step: stepId, stepName: st.en, tries: extra.tries || 1,
                minutes: extra.seconds ? Math.round(extra.seconds / 6) / 10 : undefined, normal: extra.normal ? Math.round(extra.normal / 6) / 10 : undefined, early: extra.early || undefined } });
    return pts;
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
      card.append(mid, btn(n === 0 ? 'Start ▶' : n < STEPS.length ? 'Continue ▶' : 'Done ✓ See my answers', 'big', () => openLesson(t.date)));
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
    try { L = await lessonOf(date); } catch (e) { alert('Sorry, this article could not be opened.'); return; }
    stopEverything();
    cur = { L, step: step || (STEPS.find(s => !done(date, s.id)) || { id: 'comp' }).id };
    $('#home').hidden = true; $('#lesson').hidden = false;
    $('#lTitle').textContent = L.title;
    $('#lMeta').textContent = `${pretty(L.date, true)} · ${icon(L.category)} ${L.category} · ${L.words} words${L.level ? ` · GE ${L.level.toFixed(1)}` : ''}`;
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
    c.append(mk('div', 'big', points ? '🎉' : '👍'), mk('h2', '', text), mk('div', 'score', points ? `+${points} points` : 'No more points here today — you already have them, or you reached the most points for one day.'));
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
    const at = {}; (L.images || []).slice(0, 2).forEach(p => { (at[p.after] = at[p.after] || []).push(p); });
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
    if (window.KXTrace) KXTrace.look(false);
    const p = $('#pop'); if (p) p.hidden = true;
    if (popCleanup) { popCleanup(); popCleanup = null; }
    clearInterval(readTimer); readTimer = null;
    KXVoice.stop();
  }

  /* ================= step 1: read ================= */
  const openOpts = L => ({ passage: L.paragraphs.join('\n\n'), title: L.title, level: `Secondary school (age 15-16, Singapore), ${L.category || ''} article`, count: 4 });
  /** The prepared lesson brings its own written questions; for a library lesson the AI writes them. */
  async function writtenFor(p, L) {
    if (!(L.made && L.open && L.open.length)) return KXQuiz.openFor(p, save, openOpts(L));
    if (!(await KX.aiReady())) return [];
    p.openQs = L.open.map(o => Object.assign({}, o, { ai: true })); save(); return p.openQs;
  }
  function stepRead(box, L) {
    if (!prog(L.date).quiz && !done(L.date, 'comp') && !L.made) KXQuiz.openFor(prog(L.date), save, openOpts(L));   // written questions get ready while he reads
    box.appendChild(mk('p', 'muted', 'Read the whole article carefully. Words with dots may be new — point at them to see a picture and a simple explanation.'));
    const art = article(L, true); attachPopups(art, L.glossary); box.appendChild(art);
    if (L.why) box.appendChild(mk('p', 'note', `💡 Why it matters: ${L.why}`));
    const end = mk('div', 'readend');
    box.appendChild(end);
    if (done(L.date, 'read')) {
      end.append(mk('div', 'note ok', '✓ You have read this article.'), btn('Next: Comprehension ▶', 'big green', nextStep));
      return;
    }
    /* ---------- the reading check ---------- */
    const p = prog(L.date), paras = [...art.children].filter(e => e.tagName === 'P' && !e.classList.contains('dek'));
    const words = L.paragraphs.map(t => KX.countWords(t)), total = words.reduce((a, n) => a + n, 0), key = `${words.length}:${total}`;
    const normal = total / WPM * 60, need = Math.round(normal * TIME_MIN), part = words.map(n => n / WPM * 60 * PART_MIN);
    if (!p.rd || p.rd.key !== key) p.rd = { key, sec: 0, parts: words.map(() => 0), end: false, early: 0 };
    const R = p.rd, read = i => R.parts[i] >= part[i], missing = () => paras.findIndex((_, i) => !read(i)), left = () => Math.max(0, need - R.sec);
    const ok = () => R.end && missing() < 0 && left() <= 0;
    box.querySelector('p').append(mk('b', '', ` This article normally takes about ${Math.round(normal / 60) || 1} minutes. Read every part down to the end to earn your 1 point.`));
    const back = () => { const i = missing(), e = i < 0 ? (R.end ? art : end) : paras[i]; e.scrollIntoView({ behavior: 'smooth', block: i < 0 ? 'end' : 'center' }); if (i >= 0) { e.classList.remove('goback'); void e.offsetWidth; e.classList.add('goback'); } };
    const why = mk('div', 'rcheck'); why.setAttribute('role', 'alert'); why.hidden = true;
    const b = btn('✓ I have finished reading', 'big', () => {
      if (ok()) { save(); const pts = award(L, 'read', { seconds: R.sec, normal, early: R.early }); clearInterval(readTimer); bar.remove(); why.remove(); b.remove(); celebrate(box, L, pts, 'Well read!'); return; }
      R.early++; save();
      const n = paras.filter((_, i) => !read(i)).length, ul = mk('ul');
      if (n) ul.append(mk('li', '', n === 1 ? '1 part went by too fast. Go back and read it.' : `${n} parts went by too fast. Go back and read them.`));
      if (left() > 0) ul.append(mk('li', '', `You have read for ${mmss(R.sec)}. This article needs at least ${mmss(need)}.`));
      if (!R.end) ul.append(mk('li', '', 'You have not reached the end of the article yet.'));
      why.replaceChildren(mk('b', '', 'Not finished yet, so no point for now'), ul, btn(n ? 'Go to the part I missed' : 'Read it once more', 'green', () => { if (missing() >= 0) back(); else art.scrollIntoView({ behavior: 'smooth', block: 'start' }); })); why.hidden = false;
    });
    end.append(why, b);
    const bar = mk('div', 'rbar'), msg = mk('span', 'rm'), tm = mk('span', 'rt'), fill = mk('i'), track = mk('div', 'rtrack'), go = btn('Go back', 'small', back); msg.setAttribute('role', 'status'); track.append(fill); bar.append(msg, go, tm, track); box.append(bar);
    let last = Date.now(), pos = scrollY, stay = 0, passed = 0, n = 0;
    const tick = () => {
      const now = Date.now(), dt = Math.min(1.5, (now - last) / 1000) * SPEED; last = now;
      const away = document.hidden || !document.hasFocus(), H = innerHeight;
      if (Math.abs(scrollY - pos) > 60) { pos = scrollY; stay = 0; }
      const seen = [], over = [];
      paras.forEach((e, i) => { const q = e.getBoundingClientRect(), v = Math.min(q.bottom, H) - Math.max(q.top, 0); if (v >= q.height * 0.6 || v >= H * 0.5) seen.push(i); else if (q.bottom < 0 && !read(i)) over.push(i); });
      let still = false;
      if (!away) {
        stay += dt; still = stay > 15 + seen.reduce((a, i) => a + words[i], 0) / WPM * 60 * 2;   // twice the normal time for what is on the screen
        if (seen.length && !still) { R.sec += dt; const i = seen.find(j => !read(j)); if (i != null) R.parts[i] += dt; }
        const z = paras[paras.length - 1].getBoundingClientRect(); if (z.bottom > 0 && z.bottom <= H) R.end = true;
      }
      passed = over.length ? passed + dt / SPEED : 0;
      const m = missing(), done1 = ok(), skip = !done1 && passed > 2;
      paras.forEach((e, i) => e.classList.toggle('isread', read(i)));
      const text = away ? 'Paused. Come back to the article to go on.' : done1 ? 'You have read it all. Press the button at the end.' : skip ? 'You went past a part you have not read yet.' : still ? 'Are you still reading? Scroll on when you are ready.' : m < 0 && R.end ? 'Every part is done. Look back over it until the time is up.' : 'Read each part. Its line turns green when it is done.';
      if (msg.textContent !== text) msg.textContent = text;
      bar.className = 'rbar' + (done1 ? ' good' : skip || still || away ? ' warn' : ''); go.hidden = !skip;
      tm.textContent = `${paras.filter((_, i) => read(i)).length}/${paras.length} parts · ${mmss(Math.min(R.sec, need))} of ${mmss(need)}`;
      fill.style.width = `${Math.min(100, R.sec / need * 100)}%`;
      if (done1) why.hidden = true; b.classList.toggle('green', done1);
      if (++n % 10 === 0) save();
    };
    tick(); readTimer = setInterval(tick, 500);
  }

  /* ================= step 2: comprehension ================= */
  async function stepComp(box, L) {
    const p = prog(L.date);
    const intro = mk('p', 'muted', ''); box.appendChild(intro);
    const rd = btn('📖 Look at the article again', 'ghost small', () => toggle()); box.appendChild(rd);
    const story = article(L, false); story.hidden = true; story.style.margin = '12px 0'; box.appendChild(story);
    const toggle = () => { story.hidden = !story.hidden; if (window.KXTrace) KXTrace.look(!story.hidden); rd.textContent = story.hidden ? '📖 Look at the article again' : 'Hide the article'; };
    const qbox = mk('div'); qbox.style.marginTop = '12px'; box.appendChild(qbox);
    // Shared quiz (common/quiz.js): a Check button on every question, a model sentence for written answers, and a
    // retry list of 1 new choice question per wrong one and 1 new written question per wrong one — never repeating the list just done.
    // A lesson not started yet gets 2 written questions (written by the AI for this article, checked by the AI) in place of
    // 2 multiple-choice ones: 6 + 2 = 8. If the AI is not available, all 8 are multiple choice.
    const text = { title: L.title, level: `Secondary school (age 15-16, Singapore), ${L.category || ''} article`, passage: L.paragraphs.join('\n\n') };
    const wait = mk('p', 'muted', '⏳ Getting your questions ready…'); qbox.appendChild(wait);
    const open = p.quiz || done(L.date, 'comp') ? (p.openQs || []) : await writtenFor(p, L);
    wait.remove();
    const nOpen = Math.min(2, open.length);
    if (!done(L.date, 'comp')) intro.textContent = `Answer 8 questions${nOpen ? ' — 6 to choose and 2 to write a short answer (key words are fine; the AI checks the meaning)' : ''}. Press “Check ✓” on each one to see at once if it is right. When all are checked: each wrong question is replaced by 1 new question of the same type, until all are right.`;
    KXQuiz.mount(qbox, {
      id: { app: 'jcomp', lesson: L.date, done: done(L.date, 'comp') },
      st: p, save, mcq: L.mcq, open, first: { mcq: 8 - nOpen, open: nOpen }, pick: L.date >= ADAPT ? () => firstQuestions(L, 8 - nOpen) : undefined, minWords: 3,
      text, lang: 'en',
      onPass: r => {
        p.compTries = r.tries; save();
        const pts = award(L, 'comp', { correct: r.firstRight, total: r.firstTotal, tries: r.tries, checkedBy: r.checkedBy });
        celebrate(box, L, pts, r.tries === 1 ? 'All right on the first try!' : 'All right — well done for sticking with it!');
      },
    });
  }

  /* ================= start ================= */
  $('#demo').hidden = KX.LIVE;
  $('#backBtn').onclick = () => renderHome();
  const want = new URLSearchParams(location.search).get('d');
  if (want && INDEX.some(x => x.date === want) && open(want)) openLesson(want); else renderHome();
  const ready = () => { const t = todayLesson(); if (t && t.date === TODAY && t.date >= ADAPT && new Date().getHours() >= 6) lessonOf(t.date).then(() => { if (!$('#home').hidden) renderHome(); }).catch(() => {}); };   // so the card already names the right article
  KXQuiz.redo('jcomp', S.lessons, save).then(again => { if (again) return location.reload(); syncFromServer().then(ready); KXQuiz.backfill('jcomp', S.lessons, save); });
})();
