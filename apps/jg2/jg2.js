'use strict';
/* Jacob G2 Revision — Sec 3 & 4 G2 (2027 SEAB syllabus), English only.
 * Dashboard → subject → topic: Learn (notes, worked examples, key terms) → Practice (8 of 16 MCQs; any wrong = a
 * new set until all 8 are right) · Wrong-answer review (spaced: right twice on different days to clear) ·
 * Mock test (timed, mixed topics, results by topic) · Progress (accuracy by topic and level).
 * Points: Learn 2 + Practice 8 once per topic · review session (5+ questions) 2 once a day · mock test
 * round(score/10) once a day. Content: topics/index.js (G2_INDEX) + topics/<id>.js (G2_TOPIC). */
/* Since 22 Dec 2026: TODAY'S SET is the main path. Every day 10 steps in a fixed order — each subject twice, the order of
 * subjects shuffled each day (round 1 = all 5 subjects, round 2 = all 5 again), so all 40 points always mean every subject.
 * A step = one part of a topic's notes (a topic has 3 parts; each subject moves on through its topics day by day) + questions
 * with instant feedback (4 multiple choice; Science, Humanities and Nutrition also 1 written answer checked by the AI). Any
 * wrong answer → a retry list (2 new MCQs per wrong MCQ, a new written question per wrong one) until all right → +4.
 * 10 × 4 = 40 a day; the goal is 15 (SSP or Focus Training, one a day). Topic library, review and mocks open after the set, no points. */
(function () {
  const APP = 'jg2';
  const HUB = KX.requireApp(APP);
  if (!HUB) return;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  $('#demo').hidden = KX.LIVE;
  const root = $('#app');
  const SUBJ = [
    { key: 'eng', name: 'English Language', code: 'K200' },
    { key: 'math', name: 'Mathematics', code: 'K210' },
    { key: 'sci', name: 'Science (Chemistry, Biology)', code: 'K225' },
    { key: 'hum', name: 'Humanities (Social Studies, Geography)', code: 'K229' },
    { key: 'nfs', name: 'Nutrition and Food Science', code: 'K235' },
  ];
  const LEVEL = { 1: 'L1 · Recall', 2: 'L2 · Understanding', 3: 'L3 · Application', 4: 'L4 · Analysis' };
  const INDEX = window.G2_INDEX || [];
  const today = () => KX.dayKey();
  const addDays = (d, n) => { const t = new Date(d + 'T12:00:00'); t.setDate(t.getDate() + n); return t.toISOString().slice(0, 10); };
  const KEY = KX.key(APP + '-v1');
  const St = Object.assign({ t: {}, wrong: {}, stats: {}, days: {}, mocks: [] }, KX.ls.get(KEY, {}));
  // t[id] = {learn, quiz, tries, first}  wrong[qid] = {topic, box, due}  stats[id] = {a: answered, r: right, lv: {1:[a,r]...}}
  const save = () => KX.ls.set(KEY, St);
  const T = id => St.t[id] || (St.t[id] = {});
  const dayRec = () => St.days[today()] || (St.days[today()] = {});
  function stat(topicId, level, ok) {
    const s = St.stats[topicId] || (St.stats[topicId] = { a: 0, r: 0, lv: {} });
    s.a++; if (ok) s.r++;
    const l = s.lv[level] || (s.lv[level] = [0, 0]); l[0]++; if (ok) l[1]++;
  }
  const acc = id => { const s = St.stats[id]; return s && s.a ? Math.round(s.r / s.a * 100) : null; };
  const subjTopics = k => INDEX.filter(t => t.subject === k);
  const doneTopic = id => !!T(id).quiz;
  const dueWrong = () => Object.entries(St.wrong).filter(([, w]) => w.due <= today());

  /* ---------- loading ---------- */
  function load(id) {
    if (window.__g2[id]) return Promise.resolve(window.__g2[id]);
    const m = INDEX.find(t => t.id === id) || {};
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = `topics/${id}.js?v=${m.v || 1}`;
      s.onload = () => (window.__g2[id] ? res(window.__g2[id]) : rej(new Error('empty'))); s.onerror = rej; document.head.appendChild(s); });
  }
  const loadMany = ids => Promise.all(ids.map(id => load(id).catch(() => null))).then(a => a.filter(Boolean));

  /* ---------- modal ---------- */
  function modal(html, buttons) {
    $('#modalBox').innerHTML = html;
    const r = document.createElement('div'); r.className = 'row'; r.style.marginTop = '16px';
    buttons.forEach(([t, fn, c]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + (c || ''); b.textContent = t; b.onclick = fn; r.appendChild(b); });
    $('#modalBox').appendChild(r); $('#modal').hidden = false; r.querySelector('button').focus();
  }
  const closeModal = () => { $('#modal').hidden = true; };

  /* ---------- points ---------- */
  function award(points, detail, correct = 0, total = 0) {
    if (!points || !detail || !detail.daily) return;   // only today's set gives points; library, review and mocks are extra practice
    KX.submit(APP, { once: `${detail.daily}:${detail.dstep}`, points, correct, total, detail });
  }

  /* ---------- dashboard ---------- */
  let guard = null, keepT = 0;
  if (window.KXNav) KXNav.guard = () => !guard || guard();
  /* ---------- today's set ---------- */
  const DAY0 = '2026-12-22', STEP_PTS = 4, NEED = 15, OPEN_SUBJ = ['sci', 'hum', 'nfs'];
  const dayNo = d => Math.max(0, Math.round((new Date(d + 'T12:00:00') - new Date(DAY0 + 'T12:00:00')) / 864e5));
  function plan(d) {
    let seed = Number(d.replace(/-/g, '')) % 2147483647;
    const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const keys = SUBJ.map(x => x.key).filter(k => subjTopics(k).length);
    const r1 = mix(keys), r2 = mix(keys); if (r2[0] === r1[r1.length - 1]) r2.push(r2.shift());   // never the same subject twice in a row
    const seen = {};
    return r1.concat(r2).map((k, i) => {
      const n = seen[k] || 0; seen[k] = n + 1;
      const units = subjTopics(k).flatMap(t => [0, 1, 2].map(part => ({ topicId: t.id, part })));
      const u = units[(dayNo(d) * 2 + n) % units.length];
      return { no: i + 1, subject: k, topicId: u.topicId, part: u.part, topic: (INDEX.find(t => t.id === u.topicId) || {}).topic || '' };
    });
  }
  St.daily = St.daily || {};
  const DR = d => St.daily[d] || (St.daily[d] = { steps: {} });
  const SS = (d, no) => DR(d).steps[no] || (DR(d).steps[no] = {});
  const stepDone = (d, no) => !!(St.daily[d] && St.daily[d].steps[no] && St.daily[d].steps[no].done);
  const setPts = d => plan(d).filter(x => stepDone(d, x.no)).length * STEP_PTS;
  const setDone = d => plan(d).every(x => stepDone(d, x.no));

  function home() {
    guard = null; scrollTo(0, 0);
    const d = today(), P = plan(d), pts = setPts(d), nextNo = (P.find(x => !stepDone(d, x.no)) || {}).no;
    const need = KX.appNeed ? KX.appNeed(APP, d) : NEED;
    const ok = pts >= need, nDone = P.filter(x => stepDone(d, x.no)).length;
    root.innerHTML = `<header class="head"><div><h1>Jacob SSP S3-S4 Studies</h1><p class="muted">Secondary 3 and 4 G2 · 2027 SEAB syllabus</p></div></header>
      <div class="cols"><section class="list"><header><h2>Today's set</h2><p class="muted small">Do the steps in order. Before each subject your coach teaches you only what today's questions need, also when you have not learned it at school. When you understand it, you do the questions and the retry questions of that subject, then go on to the next one. All right gives ${STEP_PTS} points. After a mistake you get a few new questions until all are right.</p></header><ol class="dsteps" id="dsteps"></ol></section>
      <aside class="card side"><h2>Progress today</h2><dl><dt>Points</dt><dd>${pts} / 40</dd><dt>Steps completed</dt><dd>${nDone} / 10</dd></dl>
        <div class="meter big"><i style="width:${pts / 40 * 100}%"></i><b style="left:${need / 40 * 100}%" title="${need} points"></b></div>
        <p class="notice${ok ? ' ok' : ''}">${ok ? `You have ${need} points or more. No deduction tonight.` : `Get at least ${need} points by 23:59. 20 to ${need - 1} points loses 15, under 20 loses 30.`}</p></aside></div>
      <div id="lib"></div>`;
    const ol = $('#dsteps');
    P.forEach(x => {
      const S = SUBJ.find(s => s.key === x.subject), done = stepDone(d, x.no), next = x.no === nextNo, going = next && (SS(d, x.no).read || SS(d, x.no).learn), yr = (INDEX.find(t => t.id === x.topicId) || {}).year || '';
      const li = document.createElement('li'); li.className = 'dstep' + (done ? ' done' : next ? ' next' : '');
      li.innerHTML = `<span class="no">${x.no}</span><span><b>${esc(x.topic)}</b>${/4/.test(yr) ? `<span class="pill new">${yr === 'Sec 4' ? 'Sec 4 · new topic' : 'Sec 3–4'}</span>` : ''}<br><span class="muted small">${esc(S.name.split(' (')[0])} · Part ${x.part + 1} of 3${OPEN_SUBJ.includes(x.subject) ? ' · 1 written answer' : ''}</span></span>
        <span class="st">${done ? `Completed · +${STEP_PTS}` : going ? 'In progress' : 'Not started'}</span><span class="act"></span>`;
      if (done || next) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small' + (done ? ' ghost' : ''); b.textContent = done ? 'Review' : going ? 'Continue' : 'Start'; b.onclick = () => dstep(d, x); li.querySelector('.act').appendChild(b); }
      ol.appendChild(li);
    });
    if (!setDone(d)) {
      $('#lib').innerHTML = `<p class="locknote">The topic library, wrong-answer review and mock tests open when today's set is completed. They are extra practice and give no points.</p>`;
      return;
    }
    $('#lib').innerHTML = `<h2 style="margin:32px 0 4px">Extra practice (no points)</h2>
      <div class="tiles" id="tiles"></div><div class="tools" id="tools"></div><section class="card" id="weak"></section>`;
    library();
  }
  function library() {
    const done = INDEX.filter(t => doneTopic(t.id)).length;
    const due = dueWrong().length;
    $('#lib h2').insertAdjacentHTML('afterend', `<p class="muted small" style="margin:0">${done}/${INDEX.length} topics mastered · ${due} to review</p>`);
    const tiles = $('#tiles');
    SUBJ.forEach(s => {
      const list = subjTopics(s.key); if (!list.length) return;
      const d = list.filter(t => doneTopic(t.id)).length, pct = Math.round(d / list.length * 100);
      const next = list.find(t => !doneTopic(t.id));
      const b = document.createElement('button'); b.type = 'button'; b.className = 'tile';
      b.innerHTML = `<span class="code">${s.code} · ${list.length} topics</span><h3>${esc(s.name)}</h3>
        <div class="meter"><i style="width:${pct}%"></i></div><span class="st">${pct}% complete${next ? ` · next: ${esc(next.topic)}` : ' · all topics completed'}</span>`;
      b.onclick = () => subject(s.key);
      tiles.appendChild(b);
    });
    const tools = $('#tools');
    const tool = (h, p, btn, fn, dis) => { const c = document.createElement('div'); c.className = 'card tool'; c.innerHTML = `<div><h3>${h}</h3><p class="muted small" style="margin:2px 0 0">${p}</p></div>`;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = btn; b.disabled = !!dis; b.onclick = fn; c.appendChild(b); tools.appendChild(c); };
    tool('Wrong-answer review', due ? `${due} question${due > 1 ? 's' : ''} due. Get each right twice on different days to clear it.` : 'Nothing due — questions you get wrong come back here.', 'Review', review, !due);
    tool('Mock test', 'Timed, mixed topics, results by topic.', 'Start', mockSetup);
    tool('Progress', 'Accuracy by subject, topic and question level.', 'Open', progress);
    const weak = INDEX.filter(t => acc(t.id) != null && acc(t.id) < 70 && (St.stats[t.id].a >= 6)).sort((a, b) => acc(a.id) - acc(b.id)).slice(0, 5);
    $('#weak').innerHTML = `<h2>Focus areas</h2>` + (weak.length
      ? `<ul class="weak">${weak.map(t => `<li><a href="#" data-id="${t.id}">${esc(t.topic)}</a> <span class="pill bad">${acc(t.id)}%</span> <span class="muted small">${esc((SUBJ.find(s => s.key === t.subject) || {}).name)}</span></li>`).join('')}</ul>`
      : `<p class="muted">No weak topics yet. Topics where your accuracy drops below 70% will show here.</p>`);
    $('#weak').querySelectorAll('a[data-id]').forEach(a => { a.onclick = e => { e.preventDefault(); topic(a.dataset.id); }; });
  }

  /* ---------- subject ---------- */
  let subjTab = {};
  function subject(key) {
    guard = null; scrollTo(0, 0);
    const S = SUBJ.find(s => s.key === key), list = subjTopics(key);
    const strands = [...new Set(list.map(t => t.strand).filter(Boolean))];
    const tab = subjTab[key] || 'All';
    root.innerHTML = `<div class="crumb"><button type="button" id="b">Home</button><span>/</span><span class="muted">${S.code}</span></div>
      <h1>${esc(S.name)}</h1>
      <div class="tabs" id="tabs"></div><div class="topics" id="tl"></div>`;
    $('#b').onclick = home;
    const tabs = ['All', ...strands, 'Sec 3', 'Sec 4'];
    tabs.forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tab'; b.textContent = t; b.setAttribute('aria-selected', String(t === tab)); b.onclick = () => { subjTab[key] = t; subject(key); }; $('#tabs').appendChild(b); });
    list.filter(t => tab === 'All' || t.strand === tab || (tab.startsWith('Sec') && (t.year === tab || t.year === 'Sec 3–4'))).forEach(t => {
      const r = T(t.id), a = acc(t.id);
      const b = document.createElement('button'); b.type = 'button'; b.className = 'topic';
      b.innerHTML = `<span class="num">${t.id.split('-')[1]}</span><span><b>${esc(t.topic)}</b><br><span class="meta">${esc(t.year)}${t.strand ? ' · ' + esc(t.strand) : ''} · ${t.n} questions</span></span>
        <span>${r.quiz ? '<span class="pill ok">✓ Mastered</span>' : r.learn ? '<span class="pill warn">Practice next</span>' : '<span class="pill">Start</span>'}${a != null ? `<span class="pill ${a >= 80 ? 'ok' : a >= 60 ? 'warn' : 'bad'}">${a}%</span>` : ''}</span>`;
      b.onclick = () => topic(t.id);
      $('#tl').appendChild(b);
    });
  }

  /* ---------- the coach: teaches one idea, asks one check question, then asks him if he understands ----------
   * C = { r: [{ L: lesson, ord, pick, ok }], ok: understood, hard: went on without being sure }. Kept with the step.
   * o = { req: () => input for the server, okText, fallback: node shown when the coach cannot be reached, strict: "I understand" needs a right check answer, onOk } */
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const bt = (x, c, fn) => { const b = mk('button', 'btn ' + (c || ''), x); b.type = 'button'; b.onclick = fn; return b; };
  const lessonText = L => [L.intro, ...L.steps, L.example].join('\n');
  const asking = new WeakMap();
  /** One explanation from the server, added to C. Two calls at the same time share one request. */
  function teach(C, o, said) {
    if (!asking.has(C)) asking.set(C, (async () => {
      const L = KX.studyCoach ? await KX.studyCoach({ ...o.req(), said: said || '', before: C.r.map(x => lessonText(x.L)).slice(-3), avoid: C.r.map(x => x.L.check.q).concat(o.req().avoid || []) }) : null;
      if (L) { C.r.push({ L, ord: shuffle([0, 1, 2, 3]) }); o.keep(); } return !!L;
    })().finally(() => asking.delete(C)));
    return asking.get(C);
  }
  function coach(box, C, o) {
    let fail = false;
    const ok = hard => { C.ok = true; if (hard) C.hard = true; o.keep(); o.onOk(); };
    const more = async said => { fail = false; const p = teach(C, o, said); draw(); fail = !(await p); if (box.isConnected || o.always) draw(); };
    function draw() {
      box.replaceChildren(); const now = C.r[C.r.length - 1], wait = asking.has(C);
      C.r.forEach((x, n) => {
        const last = x === now && !wait, w = mk(last ? 'div' : 'details', 'cl'); if (!last) w.appendChild(mk('summary', '', `Explanation ${n + 1}`));
        w.appendChild(mk('p', 'ci', x.L.intro)); const ol = mk('ol', 'cs'); x.L.steps.forEach(s => ol.appendChild(mk('li', '', s.replace(/^\s*(step\s*)?\d+[.):]\s*/i, '')))); w.appendChild(ol);
        if (x.L.example) { const e = mk('div', 'example'); e.append(mk('b', '', 'Worked example'), document.createTextNode(x.L.example)); w.appendChild(e); }
        if (x.L.remember) { const e = mk('p', 'cr'); e.append(mk('b', '', 'Remember: '), x.L.remember); w.appendChild(e); }
        if (last) w.appendChild(check(x)); box.appendChild(w);
      });
      if (wait) { const w = mk('p', 'cwait', C.r.length ? 'Your coach is finding another way to explain it…' : 'Your coach is getting the lesson ready…'); w.setAttribute('role', 'status'); box.appendChild(w); if (!C.r.length && o.fallback) box.appendChild(o.fallback()); return; }
      if (fail || !now) {
        box.appendChild(mk('p', 'cwait', 'Your coach cannot be reached right now. Try again in a moment.')); if (!now && o.fallback) box.appendChild(o.fallback());
        const r = mk('div', 'row cf'); r.appendChild(bt('Try again', '', () => more(''))); if (fail && !C.ok) r.appendChild(bt(now ? 'I understand, go on' : 'I have read it and I understand', 'ghost', () => ok(true))); box.appendChild(r); return;
      }
      if (now.ok == null || C.ok) return;
      const f = mk('div', 'cfeel'); f.appendChild(mk('h3', '', o.strict && !now.ok ? 'Not right yet. That is fine, let’s look at it again.' : 'Do you understand it now?'));
      const t = mk('input'); t.type = 'text'; t.maxLength = 300; t.placeholder = 'What is not clear? (you can leave this empty)'; t.setAttribute('aria-label', 'What is not clear?');
      const r = mk('div', 'row cf'), say = x => more(x + (t.value.trim() ? ` He writes: ${t.value.trim()}` : ''));
      if (!o.strict || now.ok) r.appendChild(bt(o.okText, '', () => ok(false))); else r.appendChild(bt('I see my mistake. Ask me another one', '', () => say('He sees his mistake in the check question and wants a short explanation and one more check question.')));
      r.append(bt('Not yet. Explain it another way', 'ghost', () => say('He does not fully understand yet. Explain it another way.')), bt('I am lost. Start from the basics', 'ghost', () => say('He is lost. Start from the very basics that come before this idea.')));
      if (o.strict && !now.ok && C.r.length >= 4) r.appendChild(bt('Go on for now. I will ask the coach in the questions', 'ghost', () => ok(true)));
      f.append(t, r); box.appendChild(f);
    }
    function check(x) {
      const c = x.L.check, w = mk('div', 'cc'); w.append(mk('div', 'tag', 'Quick check'), mk('h3', '', c.q)); const os = mk('div', 'opts');
      x.ord.forEach((j, n) => { const b = mk('button', 'opt' + (x.ok != null && j === c.answer ? ' good' : x.ok === false && j === x.pick ? ' badpick' : '')); b.type = 'button'; b.append(mk('span', 'k', 'ABCD'[n]), mk('span', '', c.options[j])); b.disabled = x.ok != null;
        b.onclick = () => { x.pick = j; x.ok = j === c.answer; o.keep(); draw(); }; os.appendChild(b); });
      w.appendChild(os); if (x.ok != null) { const e = mk('div', 'kxq-res ' + (x.ok ? 'ok' : 'bad'), (x.ok ? '✓ Right. ' : '✗ Not this one. ') + c.why); e.setAttribute('role', 'status'); w.appendChild(e); } return w;
    }
    if (!C.r.length && !C.ok) more(''); else if (asking.has(C)) { draw(); asking.get(C).then(g => { fail = !g; draw(); }); } else draw();
  }
  /** What the parent page shows: parts learned, explained again, help asked, still hard. */
  const learnSum = st => { const L = Object.values(st.learn || {}), H = Object.values(st.help || {}), n = C => Math.max(0, C.r.length - 1);
    return { parts: L.filter(C => C.ok).length, again: L.concat(H).reduce((t, C) => t + n(C), 0), help: H.filter(C => C.r.length).length, hard: L.some(C => C.hard || C.r.length > 2) ? (st.notes || []) : [] }; };

  /* ---------- a step of today's set: part of the notes, then questions ---------- */
  async function dstep(d, x) {
    guard = null; scrollTo(0, 0);
    let P; try { P = await load(x.topicId); } catch (e) { return modal('<h3>Could not open this step</h3><p class="muted">Check the internet and try again.</p>', [['OK', closeModal]]); }
    const S = SUBJ.find(s => s.key === x.subject), st = SS(d, x.no);
    const per = Math.ceil(P.cards.length / 3); let cards = P.cards.slice(x.part * per, x.part * per + per); if (!cards.length) cards = P.cards.slice(-1);
    const passage = cards.map(c => `${c.title}\n${c.body}${c.example ? '\nWorked example: ' + c.example : ''}`).join('\n\n');
    const level = `Secondary 3-4 G2 (Singapore, 2027 SEAB syllabus) ${S.name} lesson: ${P.topic}`;
    const wantOpen = OPEN_SUBJ.includes(x.subject);
    const rot = P.mcq.slice(x.part * 5).concat(P.mcq.slice(0, x.part * 5));   // the order in saved quizzes: never change it
    // the 16 questions of a topic in the order of the notes, a third for each part: a step only asks what goes together
    const wd = t => new Set((String(t || '').toLowerCase().match(/[a-z²]{3,}/g) || []).map(w => w.slice(0, 5)));
    const cardOf = q => { const a = wd(q.subtopic), b = wd(`${q.subtopic} ${q.q}`); let best = 0, top = -1; P.cards.forEach((c, i) => { const ct = wd(c.title), cb = wd(`${c.body} ${c.example || ''}`); const v = (c.title === q.subtopic ? 1000 : 0) + [...a].filter(w => ct.has(w)).length * 10 + [...b].filter(w => cb.has(w)).length / 5; if (v > top) { top = v; best = i; } }); return best; };
    const pool = P.mcq.map((q, k) => [cardOf(q), k]).sort((m, n) => m[0] - n[0] || m[1] - n[1]).slice([0, 6, 11][x.part], [6, 11, 16][x.part]).map(m => rot.indexOf(P.mcq[m[1]]));
    const taught = () => { const C = (st.learn || {})[0], l = C && C.r[C.r.length - 1]; return l ? `${lessonText(l.L)}\n${l.L.remember}` : ''; };
    const notes = () => {
      const n = document.createElement('section'); n.className = 'card note';
      n.innerHTML = (x.part === 0 ? `<h2>What you will learn</h2><ul class="outcomes">${P.outcomes.map(o => `<li>${esc(o)}</li>`).join('')}</ul>` : '') +
        cards.map(c => `<h2>${esc(c.title)}</h2>` + c.body.split(/\n\s*\n/).map(t => `<p>${esc(t)}</p>`).join('') + (c.example ? `<div class="example"><b>Worked example</b>${esc(c.example)}</div>` : '')).join('') +
        (x.part === 2 ? `<h2 style="margin-top:18px">Key terms</h2><div class="terms">${P.terms.map(t => `<div><b>${esc(t.term)}</b>${esc(t.meaning)}</div>`).join('')}</div>` : '');
      return n;
    };
    root.innerHTML = `<div class="crumb"><button type="button" id="bk">Today's set</button><span>/</span><span class="muted">Step ${x.no} of 10 · ${S.code} · ${esc(P.year)}</span></div>
      <div class="row"><h1 class="sp">${esc(P.topic)}</h1>
      <div class="steps"><span class="${st.read ? 'ok' : 'on'}">${st.read ? '✓ ' : ''}Learn first</span><span class="${st.done ? 'ok' : st.read ? 'on' : ''}">${st.done ? '✓ ' : ''}Questions · +${STEP_PTS}</span></div></div>
      <div id="body"></div>`;
    $('#bk').onclick = home;
    const body = $('#body');
    // what he learned and asked is kept here and on the server, so another computer goes on from the same place
    const lkey = `learn:${d}:${x.no}`, slim = C => ({ ...C, r: C.r.slice(-3) });
    const keep = () => { st.lat = Date.now(); save(); clearTimeout(keepT); if (KX.quizProgressSave) keepT = setTimeout(() => KX.quizProgressSave(APP, lkey, { lat: st.lat, qs: st.qs, notes: st.notes, read: !!st.read, learn: st.learn, help: Object.fromEntries(Object.entries(st.help || {}).map(([k, C]) => [k, slim(C)])) }).catch(() => {}), 900); };
    if (!st.done && KX.quizProgress) { const v = await KX.quizProgress(APP, lkey).catch(() => null); if (v && (v.lat || 0) > (st.lat || 0)) { st.lat = v.lat; st.learn = v.learn; if (v.qs) { st.qs = v.qs; st.notes = v.notes; } st.help = v.help; if (v.read) st.read = true; save(); } if (!body.isConnected) return; }
    const base = { subject: S.name, topic: P.topic, year: P.year }, cardText = c => `${c.title}\n${c.body}${c.example ? '\nWorked example: ' + c.example : ''}`;
    if (!st.read) {
      const C = (st.learn || (st.learn = {}))[0] || (st.learn[0] = { r: [] }); if (C.ok) { st.read = true; keep(); return dstep(d, x); }
      if (!st.qs) { st.qs = shuffle(pool).slice(0, 5); keep(); }   // today's questions are chosen first, so that only what they need is taught
      const Q5 = st.qs.map(k => rot[k]), cs = [...new Set(Q5.map(q => cardOf(q)))].sort((m, n) => m - n).map(i => P.cards[i]);
      const full = () => { const n = mk('div'); cs.forEach(c => { n.appendChild(mk('h3', '', c.title)); c.body.split(/\n\s*\n/).forEach(t => n.appendChild(mk('p', '', t))); if (c.example) { const e = mk('div', 'example'); e.append(mk('b', '', 'Worked example'), document.createTextNode(c.example)); n.appendChild(e); } }); return n; };
      const O = { strict: true, always: true, keep: () => { st.notes = cs.map(c => c.title); keep(); }, okText: 'Yes, I understand. Go to the questions', fallback: full, onOk: () => dstep(d, x),
        req: () => ({ mode: 'lesson', ...base, title: cs.map(c => c.title).join(' · '), notes: cs.map(cardText).join('\n\n'), questions: Q5.map(q => ({ q: q.q, options: q.options })) }) };
      const n = mk('section', 'card note'), h = mk('h2', '', cs.map(c => c.title).join(' · ')); h.style.marginTop = '4px';
      n.append(mk('div', 'muted small', `Learn first: only what you need for today's questions${/4/.test(P.year) ? '. It is fine if this is all new to you' : ''}`), h);
      const cb = mk('div'); n.appendChild(cb); const det = mk('details', 'full'); det.append(mk('summary', '', 'Read the notes'), full()); n.appendChild(det);
      body.appendChild(n); coach(cb, C, O);
      if (wantOpen && !st.quiz && window.KXQuiz) Promise.resolve(asking.get(C)).then(() => KXQuiz.openFor(st, save, { passage: taught() || passage, title: P.topic, level, count: 2 }));   // the written question is about what was taught, and gets ready while he learns
      return;
    }
    const nb = notes(); nb.hidden = true;
    const tg = document.createElement('button'); tg.type = 'button'; tg.className = 'btn ghost small'; tg.textContent = 'Show the notes';
    tg.onclick = () => { nb.hidden = !nb.hidden; tg.textContent = nb.hidden ? 'Show the notes' : 'Hide notes'; };
    const qc = document.createElement('section'); qc.className = 'card';
    const intro = document.createElement('p'); intro.className = 'muted small';
    const qbox = document.createElement('div');
    qc.append(intro, qbox); body.append(tg, nb, qc);
    let open = [];
    if (wantOpen) {
      if (st.quiz) open = st.openQs || [];
      else { intro.textContent = 'Getting your questions ready…'; open = window.KXQuiz ? await KXQuiz.openFor(st, save, { passage: taught() || passage, title: P.topic, level, count: 2 }) : []; }
    }
    const nOpen = Math.min(1, open.length);
    intro.textContent = `Answer 5 questions${nOpen ? ' — 4 to choose and 1 to write (a few key words are fine; the AI checks the meaning)' : ''}. Press “Check ✓” after each one. All right gives ${STEP_PTS} points.`;
    const know = [taught(), st.qs ? [...new Set(st.qs.map(k => cardOf(rot[k])))].map(i => cardText(P.cards[i])).join('\n\n') : passage].filter(Boolean).join('\n\n');
    guard = () => st.done || confirm('Leave this step? Your answers so far are kept.');
    // help with a question: before the answer the method only; after a mistake he learns it and says he understands before the retry list opens
    const H = st.help || (st.help = {}), hk = (r, i, res) => `${r}:${i}${res ? 'x' : ''}`;
    const help = h => {
      if (st.done || h.res && h.res.ok) return null;
      const id = hk(h.round, h.i, h.res), w = mk('div'), miss = !!h.res, right = h.m.correct || h.m.options[h.m.answer];
      const go = () => {
        const C = H[id] || (H[id] = { r: [] }), p = mk('div', 'helpbox'); w.replaceChildren(p);
        const close = () => { w.replaceChildren(bt(miss ? '✓ I understand this now. Show it again' : 'Show the explanation again', 'ghost small helpbtn', () => { C.ok = true; go(); })); };
        if (!miss && C.ok && !C.again) C.again = true;
        coach(p, C, { strict: false, keep, okText: miss ? 'Yes, I understand my mistake' : 'Yes, I will try the question now', fallback: miss ? () => mk('p', '', h.m.explain || `A good answer: ${right}`) : null,
          req: () => ({ mode: miss ? 'mistake' : 'question', ...base, title: cards.map(c => c.title).join(' · '), notes: know, question: h.m.q, options: h.m.options, correct: right + (miss && h.m.explain ? ` (${h.m.explain})` : ''), picked: h.pick || '', avoid: [h.m.q] }),
          onOk: () => { close(); if (miss) h.refresh(); } });
        if (C.ok) p.appendChild(bt('Close', 'ghost small', close));
      };
      if (miss && H[id] && H[id].ok) w.appendChild(bt('✓ I understand this now. Show it again', 'ghost small helpbtn', go));
      else if (H[id] && H[id].r.length && !H[id].ok) go();
      else w.appendChild(bt(miss ? 'Teach me this one' : 'I do not know how to do this. Teach me', (miss ? '' : 'ghost ') + 'small helpbtn', go));
      return w;
    };
    const hold = q => { const n = q.list.filter((_, i) => q.res[i] && !q.res[i].ok && !(H[hk(q.round, i, true)] || {}).ok).length; return n ? `First learn from ${n === 1 ? 'your mistake' : `your ${n} mistakes`}: press “Teach me this one” under each wrong question. When you understand ${n === 1 ? 'it' : 'them'}, your retry list opens.` : ''; };
    KXQuiz.mount(qbox, {
      id: { app: APP, lesson: `${d}:${x.no}`, done: !!st.done },
      st, save, help, hold, mcq: rot, pool: st.qs ? pool : null, pick: st.qs ? () => st.qs.slice(0, nOpen ? 4 : 5) : null, open, first: { mcq: nOpen ? 4 : 5, open: nOpen }, minWords: 3, lang: 'en',
      text: { title: P.topic, level, passage: know },
      onPass: r => {
        guard = null;
        if (!st.done) {
          st.done = true; st.tries = r.tries; save();
          award(STEP_PTS, { daily: d, dstep: x.no, subject: x.subject, topicId: P.id, topic: P.topic, part: x.part + 1, step: 'daily', stepName: `Step ${x.no}`, tries: r.tries, checkedBy: r.checkedBy, learn: learnSum(st),
            summary: `Step ${x.no}: ${S.name.split(' (')[0]} — ${P.topic} (part ${x.part + 1})${r.tries > 1 ? ` · try ${r.tries}` : ''}` }, r.firstRight || 0, r.firstTotal || 0);
          if (window.KXNav && KXNav.flyStar) KXNav.flyStar(STEP_PTS);
        }
        const nx = plan(d).find(y => !stepDone(d, y.no));
        const row = document.createElement('div'); row.className = 'navrow';
        row.innerHTML = `<b class="okmsg">Step ${x.no} completed · +${STEP_PTS} points</b>`;
        const b = document.createElement('button'); b.type = 'button'; b.className = 'btn big';
        b.textContent = nx ? `Next: step ${nx.no} — ${SUBJ.find(s => s.key === nx.subject).name.split(' (')[0]} ›` : 'Back to the list';
        b.onclick = () => (nx ? dstep(d, nx) : home());
        row.appendChild(b); qc.appendChild(row);
      },
    });
  }

  /* ---------- topic: learn ---------- */
  async function topic(id) {
    let P; try { P = await load(id); } catch (e) { return modal('<h3>Could not open this topic</h3><p class="muted">Check the internet and try again.</p>', [['OK', closeModal]]); }
    const r = T(id);
    if (r.learn && !r.quiz) return practice(P); else learn(P, 0);
  }
  function header(P, step) {
    const S = SUBJ.find(s => s.key === P.subject), r = T(P.id);
    return `<div class="crumb"><button type="button" id="bk">${esc(S.name)}</button><span>/</span><span class="muted">${S.code} · ${esc(P.year)}${P.strand ? ' · ' + esc(P.strand) : ''} · ${esc(P.syllabus_version)}</span></div>
      <div class="row"><h1 class="sp">${esc(P.topic)}</h1>
      <div class="steps"><span class="${r.learn ? 'ok' : step === 'learn' ? 'on' : ''}">${r.learn ? '✓ ' : ''}Learn</span><span class="${r.quiz ? 'ok' : step === 'quiz' ? 'on' : ''}">${r.quiz ? '✓ ' : ''}Practice</span></div></div>`;
  }
  function learn(P, i) {
    guard = null; scrollTo(0, 0);
    const pages = P.cards.length + 2;
    root.innerHTML = header(P, 'learn') + `<div class="pbar"><i style="width:${(i + 1) / pages * 100}%"></i></div><section class="card note" id="nb"></section>
      <div class="navrow"><button class="btn ghost" id="pv">Back</button><button class="btn" id="nx"></button></div>`;
    $('#bk').onclick = () => subject(P.subject);
    const nb = $('#nb');
    if (i === 0) {
      nb.innerHTML = `<h2>What you will learn</h2><ul class="outcomes">${P.outcomes.map(o => `<li>${esc(o)}</li>`).join('')}</ul>
        ${P.subtopics && P.subtopics.length ? `<p class="muted small" style="margin-top:12px">Subtopics: ${P.subtopics.map(esc).join(' · ')}</p>` : ''}`;
    } else if (i === pages - 1) {
      nb.innerHTML = `<h2>Key terms</h2><div class="terms">${P.terms.map(t => `<div><b>${esc(t.term)}</b>${esc(t.meaning)}</div>`).join('')}</div>
        <p class="muted small" style="margin-top:14px">Sources checked: ${(P.sources || []).map(s => s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>` : esc(s.title)).join(' · ')}</p>`;
    } else {
      const c = P.cards[i - 1];
      nb.innerHTML = `<h2>${esc(c.title)}</h2>` + c.body.split(/\n\s*\n/).map(p => `<p>${esc(p)}</p>`).join('') +
        (c.example ? `<div class="example"><b>Worked example</b>${esc(c.example)}</div>` : '');
    }
    $('#pv').disabled = i === 0; $('#pv').onclick = () => learn(P, i - 1);
    $('#nx').textContent = i === pages - 1 ? (T(P.id).quiz ? 'Practise again' : 'Start practice') : 'Next';
    $('#nx').onclick = () => {
      if (i < pages - 1) return learn(P, i + 1);
      const r = T(P.id);
      if (!r.learn) { r.learn = true; save(); }   // reading alone earns nothing: the 2 Learn points come with a perfect practice
      practice(P);
    };
  }

  /* ---------- question rendering (lines with | become a small table) ---------- */
  function qHTML(text) {
    const out = []; let tbl = [];
    const flush = () => { if (tbl.length) { out.push('<table>' + tbl.map(l => '<tr>' + l.split('|').map(c => `<td>${esc(c.trim())}</td>`).join('') + '</tr>').join('') + '</table>'); tbl = []; } };
    String(text).split('\n').forEach(l => { if (l.includes('|')) tbl.push(l); else { flush(); out.push(esc(l)); } });
    flush(); return out.join('\n');
  }
  // listening questions: a recording to play; the words can be read after the answers are checked
  function recording(q) {
    const w = document.createElement('div'); w.className = 'listen'; const a = document.createElement('audio'); a.controls = true; a.preload = 'none'; a.src = `audio/${q.la}.m4a`; a.setAttribute('aria-label', 'Recording');
    const hold = v => { if (window.KXBg) KXBg.hold(v); };
    a.onplay = () => { document.querySelectorAll('.listen audio').forEach(x => { if (x !== a) x.pause(); }); hold(true); }; a.onpause = a.onended = () => { if (![...document.querySelectorAll('.listen audio')].some(x => !x.paused)) hold(false); };
    a.onerror = () => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = 'Listen'; b.onclick = () => KXVoice.speak(q.listen.replace(/^(Man|Woman): /gm, ''), { lang: 'en-GB' }); a.replaceWith(b); };
    const t = document.createElement('small'); t.textContent = 'Listen first, then answer. In the exam you hear Section A twice and Section B once.'; w.append(a, t); return w;
  }
  function drawQs(box, set, tagFn, onPick) {
    box.innerHTML = '';
    set.forEach((q, i) => {
      const d = document.createElement('div'); d.className = 'q';
      d.innerHTML = `<div class="tag">${i + 1} · ${esc(tagFn(q))}</div><h3>${qHTML(q.q)}</h3>`; if (q.la) d.appendChild(recording(q));
      const o = document.createElement('div'); o.className = 'opts'; o.setAttribute('role', 'radiogroup');
      q.options.forEach((t, k) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(q.pick === k));
        b.innerHTML = `<span class="k">${'ABCD'[k]}</span><span>${esc(t)}</span>`;
        b.onclick = () => { if (q.locked) return; q.pick = k; [...o.children].forEach((x, j) => x.setAttribute('aria-checked', String(j === k))); if (onPick) onPick(); };
        o.appendChild(b); });
      d.appendChild(o); box.appendChild(d); q.el = d;
    });
  }
  const prep = (q, topicId) => { const ord = shuffle([0, 1, 2, 3]); return { ...q, topicId, options: ord.map(i => q.options[i]), answer: ord.indexOf(q.answer), pick: null, locked: false }; };
  function mark(set) {
    let right = 0;
    set.forEach(q => { q.locked = true; const bs = q.el.querySelectorAll('.opt'); bs[q.answer].classList.add('right');
      if (q.pick === q.answer) right++; else { if (q.pick != null) bs[q.pick].classList.add('wrong'); }
      const ex = document.createElement('div'); ex.className = 'ex'; ex.textContent = (q.pick === q.answer ? '✓ ' : '✗ ') + q.explain; q.el.appendChild(ex);
      if (q.listen) { const t = document.createElement('details'); t.className = 'script'; t.innerHTML = `<summary>Read the recording</summary><p>${esc(q.listen)}</p>`; q.el.appendChild(t); } });
    return right;
  }
  const firstMissing = set => set.findIndex(q => q.pick == null);

  /* ---------- practice (all 8 right, new set on a miss) ---------- */
  let pqT = 0;
  async function practice(P) {
    let tries = 0, set = [], firstScore = null;
    // the set being answered is kept here and on the server, so leaving (or another computer / the other app) keeps it
    const key = `p:${P.id}`, r0 = T(P.id);
    const keep = (done) => {
      T(P.id).cur = { tries, firstScore, done: !!done, at: Date.now(), set: set.map(({ el, locked, ...q }) => q) }; save();
      clearTimeout(pqT); const c = T(P.id).cur;
      if (KX.quizProgressSave) pqT = setTimeout(() => KX.quizProgressSave(APP, key, c).catch(() => {}), 1000);
    };
    if (KX.quizProgress) { const d = await KX.quizProgress(APP, key).catch(() => null); if (d && d.set && (d.at || 0) > ((r0.cur && r0.cur.at) || 0)) { r0.cur = d; save(); } }
    const newSet = (resume) => {
      scrollTo(0, 0);
      if (resume) { tries = resume.tries || 1; firstScore = resume.firstScore == null ? null : resume.firstScore; set = resume.set.map(q => Object.assign({}, q, { locked: false })); }
      else {
        tries++;
        const seen = new Set(set.map(q => q.id));
        set = shuffle(P.mcq.filter(q => !seen.has(q.id))).concat(shuffle(P.mcq.filter(q => seen.has(q.id)))).slice(0, 8).map(q => prep(q, P.id));
        keep();
      }
      root.innerHTML = header(P, 'quiz') + `<section class="card"><div class="row"><h2 class="sp">Practice${tries > 1 ? ` · try ${tries}` : ''}</h2><button class="btn ghost small" id="notes">Notes</button></div>
        <p class="muted small">Extra practice (no points). Answer all 8 — you need 8/8 to master the topic; any mistake gives you a fresh set.</p><div id="ql"></div>
        <div class="row"><button class="btn big" id="ck">Check answers</button><span class="score" id="sc"></span></div></section>`;
      $('#bk').onclick = () => subject(P.subject); $('#notes').onclick = () => learn(P, 1);
      drawQs($('#ql'), set, q => `${LEVEL[q.level] || ''}${q.subtopic ? ' · ' + q.subtopic : ''}`, () => keep());
      guard = null;      // leaving is fine: the set and the answers are kept
      $('#ck').onclick = () => {
        const m = firstMissing(set); if (m >= 0) { set[m].el.scrollIntoView({ block: 'center', behavior: 'smooth' }); $('#sc').textContent = `Answer question ${m + 1} too.`; return; }
        const right = mark(set);
        set.forEach(q => { stat(P.id, q.level, q.pick === q.answer); if (q.pick !== q.answer) St.wrong[q.id] = { topic: P.id, box: 0, due: addDays(today(), 1) }; });
        if (firstScore == null) firstScore = right;
        keep(true); guard = null;
        $('#sc').textContent = `${right} / 8`;
        if (right === 8) {
          const r = T(P.id);
          if (!r.quiz) { r.quiz = true; r.tries = tries; r.first = firstScore; save();
            award(10, { topicId: P.id, topic: P.topic, subject: P.subject, step: 'quiz', stepName: 'Learn + Practice', tries, summary: `${P.topic}: Learn + Practice 8/8${tries > 1 ? ` (try ${tries})` : ''}` }, 8, 8); }
          delete T(P.id).cur; save(); if (KX.quizProgressSave) KX.quizProgressSave(APP, key, { done: true, at: Date.now() }).catch(() => {});
          $('#ck').textContent = '✓ Mastered — back to topics'; $('#ck').className = 'btn big'; $('#ck').onclick = () => subject(P.subject);
        } else { $('#ck').textContent = 'Try a new set'; $('#ck').onclick = () => newSet(); }
      };
    };
    const c = T(P.id).cur;
    if (c && c.set && c.set.length && !c.done) newSet(c);
    else { if (c && c.done && c.set) { tries = c.tries || 0; set = c.set; firstScore = c.firstScore == null ? null : c.firstScore; } newSet(); }
  }

  /* ---------- wrong-answer review (spaced) ---------- */
  async function review() {
    const due = shuffle(dueWrong()).slice(0, 10);
    const topics = await loadMany([...new Set(due.map(([, w]) => w.topic))]);
    const set = due.map(([qid, w]) => { const P = topics.find(t => t.id === w.topic); const q = P && P.mcq.find(x => x.id === qid); return q ? prep(q, P.id) : null; }).filter(Boolean);
    if (!set.length) return home();
    scrollTo(0, 0);
    root.innerHTML = `<div class="crumb"><button type="button" id="bk">Home</button></div><section class="card"><h2>Wrong-answer review</h2>
      <p class="muted small">Questions you missed before. Right now → it comes back in a few days; right twice → cleared.</p><div id="ql"></div>
      <div class="row"><button class="btn big" id="ck">Check answers</button><span class="score" id="sc"></span></div></section>`;
    $('#bk').onclick = home;
    drawQs($('#ql'), set, q => `${(INDEX.find(t => t.id === q.topicId) || {}).topic || ''} · ${LEVEL[q.level] || ''}`);
    guard = () => confirm('Leave the review?');
    $('#ck').onclick = () => {
      const m = firstMissing(set); if (m >= 0) { set[m].el.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
      const right = mark(set); guard = null;
      set.forEach(q => { const w = St.wrong[q.id]; stat(q.topicId, q.level, q.pick === q.answer); if (!w) return;
        if (q.pick === q.answer) { w.box++; if (w.box >= 2) delete St.wrong[q.id]; else w.due = addDays(today(), 3); } else { w.box = 0; w.due = addDays(today(), 1); } });
      const d = dayRec(); let pts = 0;
      if (!d.review && set.length >= 5 && right === set.length) { d.review = true; pts = 2; }   // points only for a review with every answer right
      save();
      award(pts, { step: 'review', stepName: 'Review', summary: `Review ${right}/${set.length}` }, right, set.length);
      $('#sc').textContent = `${right} / ${set.length}${pts ? ' · +2' : ''}`;
      $('#ck').textContent = 'Done'; $('#ck').onclick = home;
    };
  }

  /* ---------- mock test ---------- */
  function mockSetup() {
    const opts = SUBJ.filter(s => subjTopics(s.key).length).map(s => `<option value="${s.key}">${esc(s.name)}</option>`).join('');
    $('#modalBox').innerHTML = `<h3>Mock test</h3><label for="ms">Subject</label><select id="ms"><option value="all">Mixed — all subjects</option>${opts}</select>
      <label for="mt">Topics</label><select id="mt"><option value="done">Topics I have mastered (or all if none yet)</option><option value="all">All topics</option></select>
      <label for="mn">Length</label><select id="mn"><option value="20">20 questions · 30 min</option><option value="10">10 questions · 15 min</option><option value="30">30 questions · 45 min</option></select>`;
    const r = document.createElement('div'); r.className = 'row'; r.style.marginTop = '16px';
    const go = document.createElement('button'); go.type = 'button'; go.className = 'btn'; go.textContent = 'Start';
    const no = document.createElement('button'); no.type = 'button'; no.className = 'btn ghost'; no.textContent = 'Cancel';
    r.append(go, no); $('#modalBox').appendChild(r); $('#modal').hidden = false; no.onclick = closeModal;
    go.onclick = () => { const s = $('#ms').value, t = $('#mt').value, n = +$('#mn').value; closeModal(); mock(s, t, n); };
  }
  async function mock(sub, which, n) {
    let ids = INDEX.filter(t => sub === 'all' || t.subject === sub);
    if (which === 'done' && ids.some(t => doneTopic(t.id))) ids = ids.filter(t => doneTopic(t.id));
    const topics = await loadMany(ids.map(t => t.id));
    // balanced pick: round-robin over topics, roughly 25/35/30/10 by level
    const want = { 1: Math.round(n * .25), 2: Math.round(n * .35), 3: Math.round(n * .3) }; want[4] = n - want[1] - want[2] - want[3];
    const pools = shuffle(topics).map(P => shuffle(P.mcq).map(q => [P, q]));
    const set = []; const used = { 1: 0, 2: 0, 3: 0, 4: 0 };
    for (let pass = 0; set.length < n && pass < 40; pass++) {
      pools.forEach(pool => { if (set.length >= n) return; const k = pool.findIndex(([, q]) => used[q.level] < want[q.level] || pass > 6); if (k >= 0) { const [P, q] = pool.splice(k, 1)[0]; used[q.level]++; set.push(prep(q, P.id)); } });
    }
    if (!set.length) return home();
    const mins = Math.round(n * 1.5), t0 = Date.now(); scrollTo(0, 0);
    root.innerHTML = `<div class="crumb"><button type="button" id="bk">Home</button><span class="sp"></span><span class="timer" id="tm"></span></div>
      <section class="card"><h2>Mock test · ${set.length} questions</h2><p class="muted small">Answers and explanations appear when you submit (or when time runs out).</p><div id="ql"></div>
      <div class="row"><button class="btn big" id="ck">Submit test</button></div></section><section class="card result" id="rs" hidden></section>`;
    drawQs($('#ql'), set, q => `${(INDEX.find(t => t.id === q.topicId) || {}).topic || ''} · ${LEVEL[q.level] || ''}`);
    guard = () => confirm('Leave the mock test? It will not be saved.');
    $('#bk').onclick = () => { if (!guard || guard()) { clearInterval(tick); home(); } };
    const end = t0 + mins * 60000;
    const tick = setInterval(() => { const s = Math.max(0, Math.round((end - Date.now()) / 1000)); $('#tm').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; $('#tm').classList.toggle('low', s < 120); if (!s) submit(); }, 500);
    const submit = () => {
      clearInterval(tick); guard = null;
      const right = mark(set), score = Math.round(right / set.length * 100), used = Math.max(1, Math.round((Date.now() - t0) / 60000));
      set.forEach(q => { stat(q.topicId, q.level, q.pick === q.answer); if (q.pick !== q.answer) St.wrong[q.id] = { topic: q.topicId, box: 0, due: addDays(today(), 1) }; });
      const d = dayRec(); let pts = 0; if (!d.mock && right === set.length) { d.mock = true; pts = 10; }   // points only for a perfect mock test
      St.mocks.push({ day: today(), sub, n: set.length, score }); save();
      award(pts, { step: 'mock', stepName: 'Mock test', subject: sub, score, minutes: used, summary: `Mock test (${sub === 'all' ? 'mixed' : sub}) ${score}%` }, right, set.length);
      const by = {}; set.forEach(q => { const b = by[q.topicId] || (by[q.topicId] = [0, 0]); b[0]++; if (q.pick === q.answer) b[1]++; });
      $('#rs').hidden = false;
      $('#rs').innerHTML = `<div class="big">${score}%</div><p>${right} / ${set.length} correct · ${used} min${pts ? ` · +${pts}` : ''}</p>
        <table class="bytopic"><tr><th>Topic</th><th>Score</th></tr>${Object.entries(by).map(([id, [a, r]]) => `<tr><td>${esc((INDEX.find(t => t.id === id) || {}).topic)}</td><td>${r}/${a}</td></tr>`).join('')}</table>
        <p class="muted small">Wrong answers were added to your review list. Scroll up to see the explanations.</p>`;
      $('#ck').textContent = 'Back to dashboard'; $('#ck').onclick = home;
      $('#rs').scrollIntoView({ behavior: 'smooth' });
    };
    $('#ck').onclick = () => { const m = firstMissing(set); if (m >= 0 && !confirm(`Question ${m + 1} is not answered. Submit anyway?`)) return; submit(); };
  }

  /* ---------- progress ---------- */
  function progress() {
    guard = null; scrollTo(0, 0);
    const lv = { 1: [0, 0], 2: [0, 0], 3: [0, 0], 4: [0, 0] };
    Object.values(St.stats).forEach(s => Object.entries(s.lv).forEach(([k, [a, r]]) => { if (lv[k]) { lv[k][0] += a; lv[k][1] += r; } }));
    root.innerHTML = `<div class="crumb"><button type="button" id="bk">Home</button></div><h1>Progress</h1>
      <section class="card"><h2>By question level</h2><table class="bytopic"><tr><th>Level</th><th>Answered</th><th>Accuracy</th></tr>
      ${Object.entries(lv).map(([k, [a, r]]) => `<tr><td>${LEVEL[k]}</td><td>${a}</td><td>${a ? Math.round(r / a * 100) + '%' : '–'}</td></tr>`).join('')}</table></section>
      ${SUBJ.map(s => { const list = subjTopics(s.key); if (!list.length) return ''; return `<section class="card"><h2>${esc(s.name)}</h2><table class="bytopic"><tr><th>Topic</th><th>Year</th><th>Status</th><th>Accuracy</th></tr>
        ${list.map(t => { const r = T(t.id), a = acc(t.id); return `<tr><td>${esc(t.topic)}</td><td>${esc(t.year)}</td><td>${r.quiz ? `✓ mastered${r.tries > 1 ? ` (try ${r.tries})` : ''}` : r.learn ? 'learning' : '—'}</td><td>${a != null ? a + '%' : '–'}</td></tr>`; }).join('')}</table></section>`; }).join('')}
      <section class="card"><h2>Mock tests</h2>${St.mocks.length ? `<table class="bytopic"><tr><th>Date</th><th>Subject</th><th>Questions</th><th>Score</th></tr>${St.mocks.slice(-10).reverse().map(m => `<tr><td>${m.day}</td><td>${m.sub}</td><td>${m.n}</td><td>${m.score}%</td></tr>`).join('')}</table>` : '<p class="muted">No mock tests yet.</p>'}</section>`;
    $('#bk').onclick = home;
  }

  /* ---------- sync progress from other devices ---------- */
  async function syncFromServer() {
    try {
      const h = await KX.history(today()); let changed = false;
      ((h && h.rows) || []).forEach(x => { const d = x.detail || {};
        if (x.app !== APP) return;
        if (d.daily && d.dstep && !stepDone(d.daily, d.dstep)) { const s = SS(d.daily, d.dstep); s.read = true; s.done = true; changed = true; }
        if (d.topicId && (d.step === 'learn' || d.step === 'quiz') && !T(d.topicId)[d.step]) { T(d.topicId)[d.step] = true; changed = true; }
        if (x.day === today() && (d.step === 'review' || d.step === 'mock') && !dayRec()[d.step]) { dayRec()[d.step] = true; changed = true; } });
      if (changed) { save(); if (!guard) home(); }
    } catch (e) { /* offline */ }
  }
  home();
  if (window.KXBg) KXBg.mount();
  syncFromServer();
})();
