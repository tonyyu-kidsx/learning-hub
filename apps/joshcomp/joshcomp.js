'use strict';
/* Joshua Comprehension — one story a day (21 Dec 2026 – 31 Dec 2027), Singapore P3 level (US grade 5.2–6.2, varies by day):
 *  1. Read the story (pictures inside; hover a dotted word for a picture and a simple English explanation)
 *  2. Questions: 6 multiple-choice (from 12) + 2 written answers (from 4). Written answers are checked by the AI helper
 *     (Supabase function "ai", Claude Opus 5.5); when it is unavailable, by key words. Any mistake → a different set, until all 8 are right.
 * Each step earns its points once per story (KX.JOSHCOMP_STEPS). */
(function () {
  const APP = 'joshcomp';
  const START = '2026-12-21';
  const WPM_MAX = 220;   // reading faster than this means the story was skimmed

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
    'Fables & Folk Tales': '🦊', 'School & Family': '🏫', 'Amazing Animals': '🐾', 'Adventure & Mystery': '🔍',
    'Science & How Things Work': '🔬', 'Places, People & History': '🌏', 'Singapore Life & Values': '🇸🇬',
  };
  const icon = c => CAT[c] || '📖';

  const STEPS = KX.JOSHCOMP_STEPS;
  const SKEY = KX.key('joshcomp-v1');
  const S = Object.assign({ lessons: {} }, KX.ls.get(SKEY, {}));
  const save = () => KX.ls.set(SKEY, S);
  const prog = d => S.lessons[d] || (S.lessons[d] = {});
  const done = (d, step) => !!(S.lessons[d] && S.lessons[d][step] && S.lessons[d][step].done);
  const allDone = d => STEPS.every(s => done(d, s.id));

  const INDEX = window.JOSH_INDEX || [];
  const TODAY = KX.dayKey();
  const open = d => d <= TODAY;
  const todayLesson = () => INDEX.find(x => x.date === TODAY) || (TODAY < START ? INDEX[0] : INDEX[INDEX.length - 1]);

  function loadLesson(date) {
    if (window.__joLessons[date]) return Promise.resolve(window.__joLessons[date]);
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `lessons/${date}.js`;
      s.onload = () => window.__joLessons[date] ? resolve(window.__joLessons[date]) : reject(new Error('empty lesson'));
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
      detail: { date: L.date, title: L.title, category: L.category, level: L.level, checkedBy: extra.checkedBy, step: stepId, stepName: st.en, tries: extra.tries || 1,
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
      mid.appendChild(mk('div', 'small muted', `${t.date === TODAY ? 'Today’s story' : 'Story'} · ${pretty(t.date)} · ${t.category} · Level ${Number(t.level).toFixed(1)} · ${t.words} words`));
      mid.appendChild(mk('h2', '', t.title));
      if (t.blurb) mid.appendChild(mk('p', 'dek', t.blurb));
      mid.appendChild(stepDots(t.date));
      const n = STEPS.filter(s => done(t.date, s.id)).length;
      card.append(mid, btn(n === 0 ? 'Start ▶' : n < STEPS.length ? 'Continue ▶' : 'Done ✓ Open', 'big', () => openLesson(t.date)));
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
    try { L = await loadLesson(date); } catch (e) { alert('Sorry, this story could not be opened.'); return; }
    stopEverything();
    cur = { L, step: step || (STEPS.find(s => !done(date, s.id)) || STEPS[0]).id };
    $('#home').hidden = true; $('#lesson').hidden = false;
    $('#lTitle').textContent = L.title;
    $('#lMeta').textContent = `${pretty(L.date, true)} · ${icon(L.category)} ${L.category} · Level ${Number(L.level).toFixed(1)} · ${L.words} words`;
    renderStep();
  }
  const unlocked = (date, i) => STEPS.slice(0, i).every(s => done(date, s.id));
  function renderSteps() {
    const nav = $('#steps'); nav.replaceChildren();
    STEPS.forEach((s, i) => {
      const b = mk('button', 'step' + (cur.step === s.id ? ' cur' : '') + (done(cur.L.date, s.id) ? ' done' : '')); b.type = 'button';
      // Once the story is read, the Read tab is locked until the questions are finished (re-read with “📖 Look at the story
      // again” on the questions page, which keeps the answers on screen).
      const readLock = s.id === 'read' && done(cur.L.date, 'read') && !done(cur.L.date, 'comp');
      b.disabled = !unlocked(cur.L.date, i) || readLock;
      if (readLock) b.title = 'Already read — use “📖 Look at the story again” on the questions page';
      const t = mk('span'); t.append(mk('b', '', s.en), mk('small', '', readLock ? `✓ +${s.points} · story: use 📖 below` : done(cur.L.date, s.id) ? `✓ +${s.points} points` : b.disabled ? '🔒 read the story first' : `${s.points} points`));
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
    row.appendChild(btn(last ? 'Back to all stories' : `Next: ${STEPS[STEPS.findIndex(s => s.id === cur.step) + 1].en} ▶`, 'big green', nextStep));
    c.appendChild(row);
    box.appendChild(c);
    c.scrollIntoView({ behavior: 'smooth', block: 'center' });
    renderSteps();
  }

  /* ================= the story: pictures + dotted words ================= */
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
  function storyView(L, withWords) {
    const art = mk('article', 'article');
    art.appendChild(mk('div', 'cat', `${icon(L.category)} ${L.category}`));
    art.appendChild(mk('h2', 'atitle', L.title));
    if (L.blurb) art.appendChild(mk('p', 'dek', L.blurb));
    const at = {};   // no pictures in this app (parent's choice): story images are not shown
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
      // no pictures in the word pop-ups either: just the word, 🔊 and the meaning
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
    box.appendChild(mk('p', 'muted', 'Read the whole story carefully. Words with dots may be new — point at them to see what they mean. When you have finished, press the button at the end.'));
    const art = storyView(L, true); attachPopups(art, L.glossary); box.appendChild(art);
    const end = mk('div', 'readend');
    box.appendChild(end);
    if (done(L.date, 'read')) {
      end.append(mk('div', 'note ok', '✓ You have read this story.'), btn('Next: Comprehension ▶', 'big green', nextStep));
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
      else hint.textContent = `Take your time — the button opens in ${mmss(left)} (an story like this takes at least ${mmss(minSec)} to read properly).`;
    }, 500);
  }

  /* ================= step 2: questions (6 choose + 2 write) ================= */
  const words = t => (t.toLowerCase().match(/[a-z0-9']+/g) || []);
  // Offline marking: the answer must contain something from every keyword group.
  function offlineCheck(o, given) {
    // Key words are enough (no full sentence). A key word matches inside a word ("excit" → "excited") or with one typo.
    const ws = words(given), g = ' ' + ws.join(' ') + ' ';
    if (!ws.length) return { ok: false, feedback: 'Write a few key words for your answer.' };
    const near = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0, e = 0;
      while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++e > 1) return false;
        if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
      return e + (a.length - i) + (b.length - j) <= 1; };
    const hit = k => { k = k.toLowerCase(); return g.includes(' ' + k) || g.includes(k) || (k.length >= 5 && !k.includes(' ') && ws.some(w => near(w, k) || (w.length > k.length && near(w.slice(0, k.length), k)))); };
    const missing = (o.keywords || []).filter(grp => !grp.some(hit));
    return missing.length ? { ok: false, feedback: 'Not quite — look at the story again and give the reason.' } : { ok: true, feedback: 'Good answer!' };
  }
  function stepComp(box, L) {
    const p = prog(L.date);
    p.seen = p.seen || {}; p.seenOpen = p.seenOpen || {};
    box.appendChild(mk('p', 'muted', 'Answer 8 questions: choose the answer for 6, and write your own answer for 2 (a few key words are enough — no need for a full sentence, and spelling does not matter). You need all 8 right. If one is wrong, you get a different set to try again.'));
    const rd = btn('📖 Look at the story again', 'ghost small', () => toggle()); box.appendChild(rd);
    const story = storyView(L, false); story.hidden = true; story.style.margin = '12px 0'; box.appendChild(story);
    const toggle = () => { story.hidden = !story.hidden; rd.textContent = story.hidden ? '📖 Look at the story again' : 'Hide the story'; };
    const list = mk('div'); list.style.marginTop = '12px'; box.appendChild(list);
    const bar = mk('div', 'bar'); box.appendChild(bar);
    const last = { mcq: [], open: [] };
    function pick(pool, n, seen, prev) {
      const order = shuffle(pool.map((_, k) => k)).sort((a, b) => (prev.includes(a) - prev.includes(b)) || (seen[a] || 0) - (seen[b] || 0));
      const set = order.slice(0, n); set.forEach(k => { seen[k] = (seen[k] || 0) + 1; }); save(); return set;
    }
    // The set being answered is kept in p.draft (questions, option order, chosen answers, typed text), so going back to
    // the story — or leaving the page — never loses what he has already answered. It is cleared once the answers are checked.
    function build(fresh) {
      list.replaceChildren(); bar.replaceChildren();
      let d = !fresh && p.draft && p.draft.mcq && p.draft.mcq.length === 6 && p.draft.open && p.draft.open.length === 2 ? p.draft : null;
      if (!d) {
        const mi = pick(L.mcq, 6, p.seen, last.mcq), oi = pick(L.open, 2, p.seenOpen, last.open);
        d = p.draft = { mcq: mi, open: oi, order: mi.map(k => shuffle(L.mcq[k].options.map((_, j) => j))), picks: mi.map(() => null), texts: oi.map(() => '') };
        save();
      }
      last.mcq = d.mcq; last.open = d.open;
      const qs = [
        ...d.mcq.map((k, i) => { const m = L.mcq[k]; const opts = d.order[i].map(j => ({ o: m.options[j], right: j === m.answer, j }));
          return { kind: 'mcq', i, m, opts, pick: d.picks[i] == null ? null : opts.find(x => x.j === d.picks[i]) || null }; }),
        ...d.open.map((k, i) => ({ kind: 'open', i, o: L.open[k] })),
      ];
      const ready = () => qs.every(q => q.kind === 'mcq' ? q.pick : words(q.ta.value).length >= 2);
      const refresh = () => { check.disabled = !ready(); };
      const check = btn('Check my answers', 'big', async () => {
        check.disabled = true; check.textContent = 'Checking your answers…';
        qs.forEach(q => { q.locked = true; if (q.ta) q.ta.readOnly = true; });
        const written = qs.filter(q => q.kind === 'open');
        const res = await KX.ai('check-answers', {
          title: L.title, level: `US grade ${L.level} (Singapore Primary 3)`, passage: L.paragraphs.join('\n\n'), lang: 'en',
          items: written.map(q => ({ question: q.o.q, key: q.o.key, model: q.o.answer, answer: q.ta.value })),
        });
        const aiOk = res && Array.isArray(res.results) && res.results.length === written.length;
        const by = aiOk ? 'ai' : 'offline';
        written.forEach((q, k) => { q.result = aiOk ? res.results[k] : offlineCheck(q.o, q.ta.value); });
        p.compTries = (p.compTries || 0) + 1; delete p.draft; save();
        let right = 0;
        qs.forEach(q => {
          let good;
          if (q.kind === 'mcq') {
            good = q.pick.right;
            q.card.querySelectorAll('.opt').forEach((o, k) => { if (q.opts[k].right) o.classList.add('good'); else if (q.opts[k] === q.pick) o.classList.add('badpick'); });
            q.card.appendChild(mk('div', 'verdict ' + (good ? 'ok' : 'bad'), good ? `✓ Correct! ${q.m.explain}` : `✗ The right answer: “${q.m.options[q.m.answer].replace(/[.!?]$/, '')}”. ${q.m.explain}`));
          } else {
            good = !!q.result.ok;
            q.card.appendChild(mk('div', 'verdict ' + (good ? 'ok' : 'bad'), (good ? '✓ ' : '✗ ') + (q.result.feedback || (good ? 'Good answer!' : 'Not quite.'))));
            q.card.appendChild(mk('div', 'model', `A good answer: ${q.o.answer}`));
          }
          if (good) right++;
          q.card.classList.add(good ? 'right' : 'wrong');
        });
        check.remove();
        bar.replaceChildren(mk('span', 'score', `${right} / ${qs.length} right`));
        bar.appendChild(mk('span', 'muted small', aiOk ? '✍️ Written answers checked by AI' : '✍️ Written answers checked by key words (AI not available)'));
        if (right === qs.length) {
          const pts = award(L, 'comp', { correct: right, total: qs.length, tries: p.compTries, checkedBy: by });
          celebrate(box, L, pts, p.compTries === 1 ? 'All 8 right on the first try!' : 'All 8 right!');
        } else {
          bar.appendChild(btn('↻ Try again (new questions)', 'big', () => { build(true); window.scrollTo(0, 0); }));
        }
      });
      check.disabled = true;
      qs.forEach((q, i) => {
        const card = mk('div', 'q');
        const h = mk('h3'); h.append(mk('span', 'num', `${i + 1}.`), document.createTextNode(q.kind === 'mcq' ? q.m.q : q.o.q));
        if (q.kind === 'open') h.appendChild(mk('span', 'tag', '✍️ write'));
        card.appendChild(h);
        if (q.kind === 'mcq') {
          const opts = mk('div', 'opts'); opts.setAttribute('role', 'radiogroup');
          q.opts.forEach((o, k) => {
            const b = mk('button', 'opt'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false');
            b.append(mk('span', 'k', 'ABCD'[k]), mk('span', '', o.o));
            b.onclick = () => { if (q.locked) return; q.pick = o; if (p.draft) { p.draft.picks[q.i] = o.j; save(); }
              opts.querySelectorAll('.opt').forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-checked', String(x === b)); }); refresh(); };
            if (q.pick === o) { b.classList.add('sel'); b.setAttribute('aria-checked', 'true'); }
            opts.appendChild(b);
          });
          card.appendChild(opts);
        } else {
          q.ta = mk('textarea'); q.ta.placeholder = 'A few key words are enough…'; q.ta.setAttribute('aria-label', q.o.q);
          q.ta.spellcheck = false; q.ta.value = (p.draft && p.draft.texts[q.i]) || '';
          q.ta.oninput = () => { if (p.draft) { p.draft.texts[q.i] = q.ta.value; save(); } refresh(); };
          card.appendChild(q.ta);
        }
        q.card = card; list.appendChild(card);
      });
      bar.appendChild(check);
      refresh();
    }
    build(false);
  }

  /* ================= start ================= */
  $('#demo').hidden = KX.LIVE;
  $('#backBtn').onclick = () => renderHome();
  const want = new URLSearchParams(location.search).get('d');
  if (want && INDEX.some(x => x.date === want) && open(want)) openLesson(want); else renderHome();
  syncFromServer();
})();
