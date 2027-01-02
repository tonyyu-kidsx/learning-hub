'use strict';
/* Jacob G2 Revision — Sec 3 & 4 G2 (2027 SEAB syllabus), English only.
 * Dashboard → subject → topic: Learn (notes, worked examples, key terms) → Practice (8 of 16 MCQs; each wrong one = 1 new
 * question of the same level until all are right) · Wrong-answer review (spaced: right twice on different days to clear) ·
 * Mock test (timed, mixed topics, results by topic) · Progress (accuracy by topic and level).
 * Points: Learn 2 + Practice 8 once per topic · review session (5+ questions) 2 once a day · mock test
 * round(score/10) once a day. Content: topics/index.js (G2_INDEX) + topics/<id>.js (G2_TOPIC). */
/* Since 22 Dec 2026: TODAY'S SET is the main path. Every day 10 steps in a fixed order — each subject twice, the order of
 * subjects shuffled each day (round 1 = all 5 subjects, round 2 = all 5 again), so all 40 points always mean every subject.
 * A step = one part of a topic's notes (a topic has 3 parts; each subject moves on through its topics day by day) + questions
 * with instant feedback (4 multiple choice; Science, Humanities and Nutrition also 1 written answer checked by the AI). Any
 * wrong answer → a retry list (1 new MCQ per wrong MCQ, a new written question per wrong one) until all right → +4.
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
    { key: 'ess', name: 'Exercise and Sports Science', code: 'K354', g: 'G3' },
    { key: 'cl', name: 'Chinese Language (中文)', code: 'K320', g: 'G3', zh: true },
  ];
  // not on his school's list for 2027 (letter of 10 Nov 2026): old days can still be shown, nothing new is asked
  const OLD = [{ key: 'nfs', name: 'Nutrition and Food Science', code: 'K235' }], subj = k => SUBJ.concat(OLD).find(s => s.key === k), live = t => SUBJ.some(s => s.key === t.subject);
  const LEVEL = { 1: 'L1 · Recall', 2: 'L2 · Understanding', 3: 'L3 · Application', 4: 'L4 · Analysis' };
  const EX = { example: 'Worked Example' }, FIGS = window.G2_FIGS || {}, fig = q => KXBook.fig(FIGS[q.id]);
  let sub = null;      // subject on the page: how maths is set
  KXBook.watch(document.body, () => sub === 'math' ? { vars: true } : sub === 'sci' ? { vars: true, science: true } : sub === 'cl' ? null : { tables: true });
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
  function award(points, detail, correct = 0, total = 0, tag = '') {
    if (!points || !detail || !detail.daily) return;   // only today's set gives points; library, review and mocks are extra practice
    KX.submit(APP, { once: `${detail.daily}:${detail.dstep}${tag}`, points, correct, total, detail });
  }

  /* ---------- dashboard ---------- */
  let guard = null, keepT = 0;
  if (window.KXNav) KXNav.guard = () => !guard || guard();
  /* ---------- today's set ---------- */
  const DAY0 = '2026-12-22', STEP_PTS = 4, FIRST_PTS = 3, BACK_DAYS = 3, NEED = 15, OPEN_SUBJ = ['sci', 'hum', 'ess', 'nfs'], S4 = '2026-12-29';   // from S4 on: the subjects of his Secondary 4 class
  const dayNo = d => Math.max(0, Math.round((new Date(d + 'T12:00:00') - new Date(DAY0 + 'T12:00:00')) / 864e5));
  function plan(d) {
    let seed = Number(d.replace(/-/g, '')) % 2147483647;
    const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    if (d >= S4) return strengthen(d, plan4(d, mix));
    const keys = ['eng', 'math', 'sci', 'hum', 'nfs'].filter(k => subjTopics(k).length);
    const r1 = mix(keys), r2 = mix(keys); if (r2[0] === r1[r1.length - 1]) r2.push(r2.shift());   // never the same subject twice in a row
    const seen = {};
    return r1.concat(r2).map((k, i) => {
      const n = seen[k] || 0; seen[k] = n + 1;
      const units = subjTopics(k).flatMap(t => [0, 1, 2].map(part => ({ topicId: t.id, part })));
      const u = units[(dayNo(d) * 2 + n) % units.length];
      return { no: i + 1, n: i < 8 ? 4 : 5, subject: k, topicId: u.topicId, part: u.part, topic: (INDEX.find(t => t.id === u.topicId) || {}).topic || '' };
    });
  }
  /** Ten sections: English, Mathematics, Science and Humanities twice, Sports Science and Chinese once. SSP is often every second day, so the row of parts moves on after each time through: nothing is left out for ever. */
  function plan4(d, mix) {
    const core = ['eng', 'math', 'sci', 'hum'], a = mix(core.concat('ess')), b = mix(core.concat('cl')); if (b[0] === a[4]) b.push(b.shift());
    const seen = {}, day = dayNo(d), day4 = dayNo(d) - dayNo(S4);
    return a.concat(b).map((k, i) => {
      const n = seen[k] || 0; seen[k] = n + 1; const units = subjTopics(k).flatMap(t => [0, 1, 2].map(part => ({ topicId: t.id, part }))), one = k === 'ess' || k === 'cl', t = one ? day4 : day * 2 + n;
      const u = units[(t + (one ? 1 : (units.length + 2) % 4) * Math.floor(t / units.length)) % units.length]; return { no: i + 1, n: i < 8 ? 4 : 5, subject: k, topicId: u.topicId, part: u.part, topic: (INDEX.find(q => q.id === u.topicId) || {}).topic || '' };
    });
  }
  /* Since 2 Jan 2027: a set starts with up to two STRENGTHEN sections, each on one topic he still gets wrong (St.again, newest first, another subject
   * than last time when possible). They take the place of that subject's first new section, so the first five sections, the 15 points he needs,
   * hold the weak points and the other subjects. Chosen once a day and kept with the list of wrong questions, on the server too. */
  const FIX0 = '2027-01-02', FIXN = 2;
  const fixOf = d => (St.again && St.again.fix && St.again.fix[d]) || [];
  function strengthen(d, P) {
    const F = fixOf(d); if (!F.length) return P; const first = P.slice(0, 5).filter(x => !F.some(f => f.subject === x.subject));
    return [...F.map(f => ({ ...f, fix: true, part: 0, n: 4, topic: (INDEX.find(t => t.id === f.topicId) || {}).topic || '' })), ...first, ...P.slice(5)].slice(0, 10).map((x, i) => ({ ...x, no: i + 1, n: x.fix ? 4 : i < 8 ? 4 : 5 }));
  }
  function chooseFix(d) {
    if (d < FIX0) return; const A = St.again, all = A.fix || {}; if (all[d]) return;
    const rec = St.daily[d], begun = rec && Object.values(rec.steps).some(s => s.done || s.read || s.qs || s.quiz || s.learn), last = all[Object.keys(all).sort().pop()] || [], g = {};
    A.list.filter(e => !e.fx && SUBJ.some(s => s.key === e.subject)).forEach(e => { const t = g[e.topicId] || (g[e.topicId] = { topicId: e.topicId, subject: e.subject, ids: [], due: '' }); t.ids.push(e.id); if (e.due > t.due) t.due = e.due; });
    const was = t => last.some(f => f.subject === t.subject) ? 1 : 0, L = Object.values(g).sort((a, b) => was(a) - was(b) || (a.due < b.due ? 1 : a.due > b.due ? -1 : b.ids.length - a.ids.length)), out = [];
    if (!begun) L.forEach(t => { if (out.length < FIXN && !out.some(o => o.subject === t.subject)) out.push({ topicId: t.topicId, subject: t.subject, ids: t.ids.slice(-8) }); });
    A.fix = Object.fromEntries([...Object.entries(all), [d, out]].sort((a, b) => a[0] < b[0] ? -1 : 1).slice(-6)); againSave();
  }
  St.daily = St.daily || {};
  const DR = d => St.daily[d] || (St.daily[d] = { steps: {} });
  const SS = (d, no) => DR(d).steps[no] || (DR(d).steps[no] = {});
  const stepDone = (d, no) => !!(St.daily[d] && St.daily[d].steps[no] && St.daily[d].steps[no].done);
  // 3 points when the 5 questions are answered, 1 more for the retry questions (one round only)
  const stepPts = (d, no) => stepDone(d, no) ? St.daily[d].steps[no].pts || STEP_PTS : 0, stepFull = (d, no) => stepPts(d, no) >= STEP_PTS;
  const setPts = d => plan(d).reduce((t, x) => t + stepPts(d, x.no), 0);
  /* ---------- questions still wrong: explained, then asked again in a later section of the same subject ---------- */
  St.again = St.again || { at: 0, list: [] };
  const againSave = () => { St.again.at = Date.now(); save(); if (KX.quizProgressSave) KX.quizProgressSave(APP, 'again', St.again).catch(() => {}); };
  /** false: the list on the server could not be read. */
  const againGet = async () => { let bad = !KX.quizProgress; const v = !bad && await KX.quizProgress(APP, 'again').catch(() => { bad = true; return null; }); if (v && Array.isArray(v.list) && (v.at || 0) > (St.again.at || 0)) { St.again = v; save(); } return !bad; };
  /** After the first try, and again after the retry: which questions are still wrong. */
  /** What he chose the last time he got this question wrong. */
  function pickOf(e) {
    if (e.pick) return e.pick; let out = '';
    Object.keys(St.daily).sort().forEach(d => { const s9 = St.daily[d].steps; plan(d).forEach(x => { const s = s9[x.no], P = window.__g2[e.topicId]; if (!s || !s.quiz || x.topicId !== e.topicId || !P) return; const rot = P.mcq.slice(x.part * 5).concat(P.mcq.slice(0, x.part * 5));
      (s.quiz.hist || []).concat({ list: s.quiz.list, ans: s.quiz.ans, res: s.quiz.res }).forEach(r => (r.list || []).forEach((it, i) => { const m = it.t === 'm' && rot[it.k]; if (m && m.id === e.id && r.res[i] && !r.res[i].ok && m.options[r.ans[i]]) out = m.options[r.ans[i]]; })); }); });
    return out;
  }
  function track(d, x, q, keyOf) {
    const R = (q.hist || []).concat({ list: q.list, ans: q.ans || {}, res: q.res }), a = R[0], b = R[1], bi = { m: 0, o: 0 }, still = [];
    a.list.forEach((it, i) => {
      const e = keyOf(it); if (!e || !a.res[i]) return;
      let ok = a.res[i].ok; const one = ok, prev = St.again.list.find(y => y.id === e.id);
      if (!ok && b) { const same = b.list.map((y, k) => [y, k]).filter(([y]) => y.t === it.t)[bi[it.t]++]; ok = !!(same && b.res[same[1]] && b.res[same[1]].ok); }
      const L = St.again.list = St.again.list.filter(y => y.id !== e.id);
      if (x.fix && one) { if (prev) L.push({ ...prev, fx: prev.fx || d, due: prev.fx ? prev.due : addDays(d, 4) }); return; }      // right now; asked once more on a later day before it leaves the list
      if (!ok || x.fix) { const m = it.t === 'm' ? e.pickText && e.pickText((a.ans || {})[i]) : String((a.ans || {})[i] || '').slice(0, 300), { pickText, ...c } = e; L.push({ ...c, ...(m ? { pick: m } : {}), subject: x.subject, due: addDays(d, BACK_DAYS) }); still.push(e.name); }
    });
    // a strengthened idea whose questions were all right at the first try: the old mistakes of that idea only come back once more
    if (x.fix && x.ideaOf) { const by = {}; a.list.forEach((it, i) => { const c = x.ideaOf(it); if (c != null && a.res[i]) (by[c] = by[c] || []).push(a.res[i].ok); }); St.again.list.forEach(e => { const c = e.topicId === x.topicId && !e.fx ? x.ideaOf(e) : null; if (c != null && by[c] && by[c].every(Boolean)) { e.fx = d; e.due = addDays(d, 4); } }); }
    St.again.list = St.again.list.slice(-60); againSave(); return [...new Set(still)];
  }
  const setDone = d => plan(d).every(x => stepDone(d, x.no));

  function home() { window.KXAskCtx = null;
    sub = null;
    guard = null; scrollTo(0, 0);
    const d = today(), P = plan(d), pts = setPts(d), nextNo = (P.find(x => !stepDone(d, x.no)) || {}).no;
    const need = KX.appNeed ? KX.appNeed(APP, d) : NEED;
    const ok = pts >= need, nDone = P.filter(x => stepDone(d, x.no)).length;
    root.innerHTML = `<header class="head"><div><h1>Jacob SSP S3-S4 Studies</h1><p class="muted">Your Secondary 4 subjects for 2027 · SEAB syllabus</p></div></header>
      <div class="cols"><section class="list"><header><h2>Today's set</h2><p class="muted small">Work through the sections in order. Each section starts with a lesson on what its questions need, including topics not yet taught in school. Then complete the exercise. ${P.some(x => x.fix) ? 'The set starts with what was still difficult last time: it is explained again, one idea at a time, and then practised. ' : ''}Answer its 4 or 5 questions to earn ${FIRST_PTS} points and open the next section. One short round of retry questions earns 1 more point, now or later today.</p></header><ol class="dsteps" id="dsteps"></ol></section>
      <aside class="card side"><h2>Progress today</h2><dl><dt>Points</dt><dd>${pts} / 40</dd><dt>Sections completed</dt><dd>${nDone} / 10</dd></dl>
        <div class="meter big"><i style="width:${pts / 40 * 100}%"></i><b style="left:${need / 40 * 100}%" title="${need} points"></b></div>
        <p class="notice${ok ? ' ok' : ''}">${ok ? `You have ${need} points or more. No deduction tonight.` : `Get at least ${need} points here by 23:59, or do Focus Training today. If neither is done, ${Math.abs(KX.appMiss('jg2'))} points are lost.`}</p></aside></div>
      <div id="lib"></div>`;
    const ol = $('#dsteps');
    P.forEach(x => {
      const S = subj(x.subject), done = stepDone(d, x.no), next = x.no === nextNo, going = next && (SS(d, x.no).read || SS(d, x.no).learn), yr = (INDEX.find(t => t.id === x.topicId) || {}).year || '';
      const li = document.createElement('li'); li.className = 'dstep' + (done ? ' done' : next ? ' next' : '');
      li.innerHTML = `<span class="no">${x.no}</span><span><b>${esc(x.topic)}</b>${x.fix ? '<span class="pill warn fx">Strengthen</span>' : /4/.test(yr) ? `<span class="pill new">${yr === 'Sec 4' ? 'Sec 4 · new topic' : 'Sec 3–4'}</span>` : ''}<br><span class="muted small">${esc(S.name.split(' (')[0])} · ${x.fix ? 'Explained again, then practised' : `Part ${x.part + 1} of 3`}${OPEN_SUBJ.includes(x.subject) ? ' · 1 written answer' : ''}</span></span>
        <span class="st">${done ? `Completed · +${stepPts(d, x.no)}` : going ? 'In progress' : 'Not started'}</span><span class="act"></span>`;
      if (done || next) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small' + (done ? ' ghost' : ''); b.textContent = done && !stepFull(d, x.no) ? 'Retry · +1' : done ? 'Review' : going ? 'Continue' : 'Start'; b.onclick = () => dstep(d, x); li.querySelector('.act').appendChild(b); }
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
    const mine = INDEX.filter(live), done = mine.filter(t => doneTopic(t.id)).length;
    const due = dueWrong().length;
    $('#lib h2').insertAdjacentHTML('afterend', `<p class="muted small" style="margin:0">${done}/${mine.length} topics mastered · ${due} to review</p>`);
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
    const weak = mine.filter(t => acc(t.id) != null && acc(t.id) < 70 && (St.stats[t.id].a >= 6)).sort((a, b) => acc(a.id) - acc(b.id)).slice(0, 5);
    $('#weak').innerHTML = `<h2>Focus areas</h2>` + (weak.length
      ? `<ul class="weak">${weak.map(t => `<li><a href="#" data-id="${t.id}">${esc(t.topic)}</a> <span class="pill bad">${acc(t.id)}%</span> <span class="muted small">${esc((subj(t.subject) || {}).name)}</span></li>`).join('')}</ul>`
      : `<p class="muted">No weak topics yet. Topics where your accuracy drops below 70% will show here.</p>`);
    $('#weak').querySelectorAll('a[data-id]').forEach(a => { a.onclick = e => { e.preventDefault(); topic(a.dataset.id); }; });
  }

  /* ---------- subject ---------- */
  let subjTab = {};
  function subject(key) {
    guard = null; scrollTo(0, 0);
    const S = subj(key), list = subjTopics(key);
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
        <span>${r.quiz ? '<span class="pill ok">Mastered</span>' : r.learn ? '<span class="pill warn">Practice next</span>' : '<span class="pill">Start</span>'}${a != null ? `<span class="pill ${a >= 80 ? 'ok' : a >= 60 ? 'warn' : 'bad'}">${a}%</span>` : ''}</span>`;
      b.onclick = () => topic(t.id);
      $('#tl').appendChild(b);
    });
  }

  const { mk, bt, coach, teach, asking, lessonText } = window.KXCoach;      // common/coach.js
  /** What the parent page shows: parts learned, explained again, help asked, still hard. */
  const learnSum = st => { const L = Object.values(st.learn || {}), H = Object.values(st.help || {}), n = C => Math.max(0, C.r.length - 1);
    return { parts: L.filter(C => C.ok).length, again: L.concat(H).reduce((t, C) => t + n(C), 0), help: H.filter(C => C.r.length).length, hard: L.some(C => C.hard || C.r.length > 2) ? (st.notes || []) : [] }; };

  /* ---------- a step of today's set: part of the notes, then questions ---------- */
  async function dstep(d, x) {
    guard = null; scrollTo(0, 0);
    let P; try { P = await load(x.topicId); } catch (e) { return modal('<h3>Could not open this step</h3><p class="muted">Check the internet and try again.</p>', [['OK', closeModal]]); }
    const S = subj(x.subject), st = SS(d, x.no), full = () => stepFull(d, x.no); sub = x.subject;
    const per = Math.ceil(P.cards.length / 3); let cards = P.cards.slice(x.part * per, x.part * per + per); if (!cards.length) cards = P.cards.slice(-1);
    const passage = cards.map(c => `${c.title}\n${c.body}${c.example ? '\nWorked example: ' + c.example : ''}`).join('\n\n');
    const zh = !!S.zh, L9 = (en, cn) => zh ? cn : en, level = `Secondary 3-4 ${S.g || 'G2'} (Singapore, 2027 SEAB syllabus) ${S.name} lesson: ${P.topic}`;
    const wantOpen = OPEN_SUBJ.includes(x.subject);
    let cardIx = null;
    const rot = P.mcq.slice(x.part * 5).concat(P.mcq.slice(0, x.part * 5));   // the order in saved quizzes: never change it
    // the 16 questions of a topic in the order of the notes, a third for each part: a step only asks what goes together
    const wd = t => new Set((String(t || '').toLowerCase().match(/[a-z²]{3,}/g) || []).map(w => w.slice(0, 5)));
    const cardOf = q => { const a = wd(q.subtopic), b = wd(`${q.subtopic} ${q.q}`); let best = 0, top = -1; P.cards.forEach((c, i) => { const ct = wd(c.title), cb = wd(`${c.body} ${c.example || ''}`); const v = (c.title === q.subtopic ? 1000 : 0) + [...a].filter(w => ct.has(w)).length * 10 + [...b].filter(w => cb.has(w)).length / 5; if (v > top) { top = v; best = i; } }); return best; };
    const pool = P.mcq.map((q, k) => [cardOf(q), k]).sort((m, n) => m[0] - n[0] || m[1] - n[1]).slice([0, 6, 11][x.part], [6, 11, 16][x.part]).map(m => rot.indexOf(P.mcq[m[1]]));
    if (x.fix) {      // the one or two ideas behind his mistakes, and the questions that belong to them: new ones first
      const ideaOf = e => { if (e.t === 'o') { const o = e.o || (st.openQs || [])[e.k]; return o ? cardOf({ subtopic: o.q, q: o.q }) : null; } const m = P.mcq.find(q => q.id === (e.id || (rot[e.k] || {}).id)); return m ? cardOf(m) : null; };
      const E = x.ids.map(id => St.again.list.find(e => e.id === id)).filter(Boolean), cnt = {};
      if (!st.ideas) { E.forEach(e => { const c = ideaOf(e); cnt[c] = (cnt[c] || 0) + 1; }); st.ideas = Object.keys(cnt).map(Number).sort((m, n) => cnt[n] - cnt[m] || m - n).slice(0, 2).sort((m, n) => m - n).map(c => ({ c, miss: E.filter(e => ideaOf(e) === c).map(e => e.t === 'm' ? { id: e.id, pick: pickOf(e) } : { o: e.o, pick: e.pick || '' }).slice(0, 2) })); if (!st.ideas.length) st.ideas = [{ c: 0, miss: [] }]; }
      cardIx = st.ideas.map(y => y.c); cards = cardIx.map(c => P.cards[c]); x = { ...x, ideaOf };
      pool.splice(0, pool.length, ...rot.map((q, k) => k).filter(k => cardIx.includes(cardOf(rot[k]))));
      if (pool.length < 4) rot.map((q, k) => k).filter(k => !pool.includes(k)).sort((m, n) => Math.abs(cardOf(rot[m]) - cardIx[0]) - Math.abs(cardOf(rot[n]) - cardIx[0])).slice(0, 4 - pool.length).forEach(k => pool.push(k));
    }
    const fixQs = () => { const old = new Set(x.ids), by = {}; shuffle(pool).sort((m, n) => old.has(rot[m].id) - old.has(rot[n].id)).forEach(k => { const c = cardOf(rot[k]); (by[c] = by[c] || []).push(k); }); const out = [], G = Object.values(by); for (let i = 0; out.length < x.n && i < 16; i++) G.forEach(g => { if (g[i] != null && out.length < x.n) out.push(g[i]); }); return out; };
    const taught = () => Object.values(st.learn || {}).map(C => C.r[C.r.length - 1]).filter(Boolean).map(l => `${lessonText(l.L)}\n${l.L.remember}`).join('\n\n');
    const notes = () => {
      const n = document.createElement('section'); n.className = 'card note';
      n.innerHTML = (x.part === 0 ? `<h2>${L9('Learning outcomes', '学习目标')}</h2><ul class="outcomes">${P.outcomes.map(o => `<li>${esc(o)}</li>`).join('')}</ul>` : '') +
        cards.map(c => `<h2>${esc(c.title)}</h2>` + c.body.split(/\n\s*\n/).map(t => `<p>${esc(t)}</p>`).join('') + (c.example ? `${KXBook.example(c.example, S.zh ? { example: '例子' } : EX).outerHTML}` : '')).join('') +
        (x.part === 2 ? `<h2 style="margin-top:18px">${L9('Key terms', '重点词语')}</h2><div class="terms">${P.terms.map(t => `<div><b>${esc(t.term)}</b>${esc(t.meaning)}</div>`).join('')}</div>` : '');
      return n;
    };
    root.innerHTML = `<div class="crumb"><button type="button" id="bk">Today's set</button><span>/</span><span class="muted">Section ${x.no} of 10 · ${S.code} · ${esc(P.year)}</span></div>
      <div class="row"><h1 class="sp chap"><small>${esc(S.name.split(' (')[0])} · Chapter ${+P.id.split('-')[1]}${x.fix ? ' · Strengthen' : `.${x.part + 1}`}</small>${esc(P.topic)}</h1>
      <div class="steps"><span class="${st.read ? 'ok' : 'on'}">Lesson</span><span class="${st.done ? 'ok' : st.read ? 'on' : ''}">Exercise</span></div></div>
      <div id="body"></div>`;
    $('#bk').onclick = home;
    const body = $('#body');
    // what he learned and asked is kept here and on the server, so another computer goes on from the same place
    const lkey = `learn:${d}:${x.no}`, slim = C => ({ ...C, r: C.r.slice(-3) });
    const keep = () => { st.lat = Date.now(); save(); clearTimeout(keepT); if (KX.quizProgressSave) keepT = setTimeout(() => KX.quizProgressSave(APP, lkey, { lat: st.lat, qs: st.qs, ideas: st.ideas, old: st.old, oldO: st.oldO, notes: st.notes, read: !!st.read, learn: st.learn, help: Object.fromEntries(Object.entries(st.help || {}).map(([k, C]) => [k, slim(C)])) }).catch(() => {}), 900); };
    if (!full() && KX.quizProgress) { const v = await KX.quizProgress(APP, lkey).catch(() => null); if (v && (v.lat || 0) > (st.lat || 0)) { st.lat = v.lat; st.learn = v.learn; if (v.ideas && x.fix && !st.quiz) { st.ideas = v.ideas; if (!v.qs) { save(); return dstep(d, x); } } if (v.qs) { st.qs = v.qs; st.old = v.old; st.oldO = v.oldO; st.notes = v.notes; } st.help = v.help; if (v.read) st.read = true; save(); } if (!body.isConnected) return; }
    if (!st.qs && !st.quiz && !x.fix) await againGet();
    const mine = rot.length, dueNow = t => St.again.list.filter(e => e.t === t && e.subject === x.subject && e.due <= d && !fixOf(d).some(f => f.topicId === e.topicId)).sort((m, n) => !!n.fx - !!m.fx)[0];   // one question from an earlier day
    const label = e => `From an earlier section: ${e.topic}`;
    if (!st.qs && !st.quiz && !st.read) { const e = !x.fix && dueNow('m'); if (e) st.old = e; const o = wantOpen && (x.fix ? St.again.list.find(y => y.t === 'o' && y.topicId === P.id && !y.fx) : dueNow('o')); if (o) st.oldO = o; }
    if (st.old) {
      let q = null; try { q = (await load(st.old.topicId)).mcq.find(y => y.id === st.old.id); } catch (e) { return modal('<h3>Could not open this step</h3><p class="muted">Check the internet and try again.</p>', [['OK', closeModal]]); }
      if (q) rot.push({ ...q, old: label(st.old) }); else st.old = null;
    }
    if (!body.isConnected) return;
    const base = zh ? { lang: 'zh', subject: '中文 (G3, O-Level standard; he is 15, not a small child)', topic: P.topic, year: P.year } : { subject: S.g ? `${S.name} (${S.g}, O-Level standard)` : S.name, topic: P.topic, year: P.year }, cardText = c => `${c.title}\n${c.body}${c.example ? L9('\nWorked example: ', '\n例子：') + c.example : ''}`;
    window.KXAskCtx = () => ({ ...base, notes: [taught(), passage].filter(Boolean).join('\n\n') });   // for Coach Jill in the corner
    if (!st.read && x.fix) return fixLesson();
    if (!st.read) {
      const C = (st.learn || (st.learn = {}))[0] || (st.learn[0] = { r: [] }); if (C.ok) { st.read = true; keep(); return dstep(d, x); }
      if (!st.qs) { st.qs = shuffle(pool).slice(0, x.n); if (st.old) st.qs[x.n - 2] = mine; keep(); }   // today's questions are chosen first, so that only what they need is taught
      const Q5 = st.qs.filter(k => k < mine).map(k => rot[k]), cs = [...new Set(Q5.map(q => cardOf(q)))].sort((m, n) => m - n).map(i => P.cards[i]);
      const notesAll = () => { const n = mk('div'); cs.forEach(c => { n.appendChild(mk('h3', '', c.title)); c.body.split(/\n\s*\n/).forEach(t => n.appendChild(mk('p', '', t))); if (c.example) { n.appendChild(KXBook.example(c.example, S.zh ? { example: '例子' } : EX)); } }); return n; };
      const O = { zh, strict: true, always: true, keep: () => { st.notes = cs.map(c => c.title); keep(); }, okText: L9('I understand. Go to the exercise', '我看懂了，开始做题'), fallback: notesAll, onOk: () => dstep(d, x),
        req: () => ({ mode: 'lesson', ...base, title: cs.map(c => c.title).join(' · '), notes: cs.map(cardText).join('\n\n'), questions: Q5.map(q => ({ q: q.q, options: q.options })) }) };
      const n = mk('section', 'card note'), h = mk('h2', '', cs.map(c => c.title).join(' · ')); h.style.marginTop = '4px';
      n.append(mk('div', 'muted small', zh ? '先学再做' : `Lesson${/4/.test(P.year) ? ' · Secondary 4 topic, taught from the beginning' : ''}`), h);
      const cb = mk('div'); n.appendChild(cb); const det = mk('details', 'full'); det.append(mk('summary', '', L9('Full notes for this section', '这一节的完整笔记')), notesAll()); n.appendChild(det);
      body.appendChild(n); coach(cb, C, O); if (window.KXTrace) KXTrace.lesson(`${d}:${x.no}`, `${S.name.split(' (')[0]}: ${P.topic}`);
      if (wantOpen && !st.quiz && window.KXQuiz) Promise.resolve(asking.get(C)).then(() => KXQuiz.openFor(st, save, { passage: taught() || passage, title: P.topic, level, count: 2 }));   // the written question is about what was taught, and gets ready while he learns
      return;
    }
    /** Strengthen: one idea after the other. What he chose last time and the right answer, a new explanation with a picture and a check question. */
    function fixLesson() {
      st.learn = st.learn || {}; if (!st.qs) { st.qs = fixQs(); st.notes = cards.map(c => c.title); keep(); }
      const n9 = st.ideas.length, k = st.ideas.findIndex((_, i) => !(st.learn[i] || {}).ok); if (k < 0) { st.read = true; keep(); return dstep(d, x); }
      const box = i => st.learn[i] || (st.learn[i] = { r: [] }), card = i => P.cards[st.ideas[i].c], shown = i => st.ideas[i].miss.map(y => { const m = y.o ? { q: y.o.q, options: [], correct: y.o.answer } : P.mcq.find(q => q.id === y.id); return m && { q: m.q, options: m.options, correct: m.correct || m.options[m.answer], why: m.explain || '', pick: y.pick, id: y.id }; }).filter(Boolean);
      const opts = i => ({ zh, strict: true, always: true, keep, okText: i < n9 - 1 ? L9('I understand. Next idea', '我看懂了，下一点') : L9('I understand. Go to the exercise', '我看懂了，开始做题'), onOk: () => { scrollTo(0, 0); dstep(d, x); },
        fallback: () => { const w = mk('div'); card(i).body.split(/\n\s*\n/).forEach(t => w.appendChild(mk('p', '', t))); if (card(i).example) w.appendChild(KXBook.example(card(i).example, S.zh ? { example: '例子' } : EX)); return w; },
        req: () => ({ mode: 'repair', ...base, title: card(i).title, notes: cardText(card(i)), mistakes: shown(i).map(({ id, ...m }) => m), avoid: st.qs.map(q => rot[q] && rot[q].q).filter(Boolean) }) });
      const n = mk('section', 'card note'), h = mk('h2', '', card(k).title); h.style.marginTop = '4px';
      n.append(mk('div', 'muted small', L9(`Strengthen · idea ${k + 1} of ${n9}`, `巩固 · 第 ${k + 1} 点，共 ${n9} 点`)), h);
      const asked = new Set(st.qs.map(q => (rot[q] || {}).id)), M = shown(k).filter(m => m.id ? !asked.has(m.id) : !(st.oldO && st.oldO.o.q === m.q))[0];      // a question that is asked again below is not shown with its answer
      if (M) { const w = mk('div', 'fxm'), g = mk('div', 'fxg'), cell = (c, t, v) => { const e = mk('div', c); e.append(mk('b', '', t), mk('span', '', v)); g.append(e); }, f9 = M.id && fig({ id: M.id }); w.append(mk('b', 'fxh', L9('Last time', '上次的题目')), mk('p', '', M.q)); if (f9) w.append(f9); if (M.pick) cell('no', L9('Your answer', '你的答案'), M.pick); cell('yes', L9('Correct answer', '正确答案'), M.correct); w.append(g); n.append(w); }
      const cb = mk('div'); n.append(cb); const det = mk('details', 'full'); det.append(mk('summary', '', L9('Full notes for this idea', '这一点的完整笔记')), opts(k).fallback()); n.append(det);
      body.append(n); coach(cb, box(k), opts(k)); if (window.KXTrace) KXTrace.lesson(`${d}:${x.no}`, `${S.name.split(' (')[0]}: ${P.topic}`);
      if (k + 1 < n9 && !box(k + 1).r.length) Promise.resolve(asking.get(box(k))).then(() => { if (!box(k + 1).r.length) teach(box(k + 1), opts(k + 1), ''); });      // the next idea gets ready while he works on this one
      if (wantOpen && !st.quiz && !st.oldO && window.KXQuiz) KXQuiz.openFor(st, save, { passage: cards.map(cardText).join('\n\n'), title: P.topic, level, count: 2 });
    }
    const nb = notes(); nb.hidden = true;
    const tg = document.createElement('button'); tg.type = 'button'; tg.className = 'btn ghost small'; tg.textContent = L9('Show the notes', '看笔记');
    if (window.KXTrace) KXTrace.look(false); tg.onclick = () => { nb.hidden = !nb.hidden; if (window.KXTrace) KXTrace.look(!nb.hidden); tg.textContent = nb.hidden ? L9('Show the notes', '看笔记') : L9('Hide notes', '收起笔记'); };
    const qc = document.createElement('section'); qc.className = 'card';
    const intro = document.createElement('p'); intro.className = 'muted small';
    const qbox = document.createElement('div');
    qc.append(intro, qbox); body.append(tg, nb, qc);
    let open = [];
    if (wantOpen) {
      if (st.quiz) open = st.openQs || [];
      else { intro.textContent = 'Preparing the questions…'; open = window.KXQuiz ? await KXQuiz.openFor(st, save, { passage: taught() || passage, title: P.topic, level, count: 2 }) : []; }
    }
    if (st.oldO && !st.quiz && open.length) { open = st.openQs = [{ ...st.oldO.o, old: label(st.oldO) }, ...open.filter(o => !o.old)].slice(0, 2); save(); }
    const nOpen = Math.min(1, open.length), N = st.qs ? st.qs.length : st.quiz ? 5 : x.n;   // a section that was started with 5 questions keeps them
    intro.textContent = zh ? `请做完 ${N} 道题。每题选好后先检查，再做下一题。[${FIRST_PTS} 分，重做错题再加 1 分]` : `Answer all ${N} questions${nOpen ? `: ${N - 1} multiple-choice questions and 1 written answer` : ''}. Check each answer before going on. [${FIRST_PTS} points, and 1 more for the retry questions]`;
    const know = [taught(), st.qs ? [...new Set(st.qs.filter(k => k < mine).map(k => cardOf(rot[k])))].map(i => cardText(P.cards[i])).join('\n\n') : passage].filter(Boolean).join('\n\n');
    guard = () => st.done || confirm('Leave this step? Your answers so far are kept.');
    // help with a question: before the answer the method only; after a mistake he learns it and says he understands before the retry list opens
    const H = st.help || (st.help = {}), hk = (r, i, res) => `${r}:${i}${res ? 'x' : ''}`;
    const help = h => {
      if (full() || h.res && h.res.ok) return null;
      const id = hk(h.round, h.i, h.res), w = mk('div'), miss = !!h.res, right = h.m.correct || h.m.options[h.m.answer];
      const go = () => {
        if (!miss && window.KXTrace) KXTrace.hint({ app: APP, lesson: `${d}:${x.no}` }, h.round, h.i);
        const C = H[id] || (H[id] = { r: [] }), p = mk('div', 'helpbox'); w.replaceChildren(p);
        const close = () => { w.replaceChildren(bt(L9('Show the explanation again', '再看一次讲解'), 'ghost small helpbtn', () => { C.ok = true; go(); })); };
        if (!miss && C.ok && !C.again) C.again = true;
        coach(p, C, { zh, strict: false, keep, okText: miss ? L9('I understand my mistake', '我明白错在哪里了') : L9('I understand. Back to the question', '我看懂了，回到题目'), fallback: miss ? () => mk('p', '', h.m.explain || L9(`A good answer: ${right}`, `正确答案：${right}`)) : null,
          req: () => ({ mode: miss ? 'mistake' : 'question', ...base, title: cards.map(c => c.title).join(' · '), notes: know, question: h.m.q, options: h.m.options, correct: right + (miss && h.m.explain ? ` (${h.m.explain})` : ''), picked: h.pick || '', avoid: [h.m.q] }),
          onOk: () => { close(); if (miss) h.refresh(); } });
        if (C.ok) p.appendChild(bt(L9('Close', '关闭'), 'ghost small', close));
      };
      if (miss && H[id] && H[id].ok) w.appendChild(bt(L9('Show the explanation again', '再看一次讲解'), 'ghost small helpbtn', go));
      else if (H[id] && H[id].r.length && !H[id].ok) go();
      else w.appendChild(bt(miss ? L9('Explain my mistake', '讲解我的错误') : L9('Show me the method', '教我方法'), (miss ? '' : 'ghost ') + 'small helpbtn', go));
      return w;
    };
    const hold = q => { const n = q.list.filter((_, i) => q.res[i] && !q.res[i].ok && !(H[hk(q.round, i, true)] || {}).ok).length; if (!n) return ''; if (zh) return `请先按每道错题下面的“讲解我的错误”（还有 ${n} 题）。${q.round > 1 ? '看懂后就能拿到最后 1 分，过几天会再练一次。' : '看懂后就可以重做。'}`; const w = `Press “Explain my mistake” under ${n === 1 ? 'the wrong answer' : `each of the ${n} wrong answers`}. `, m = n === 1 ? 'it' : 'them';
      return w + (q.round > 1 ? `The last point comes when you have understood ${m}. A question like this comes back in a few days.` : `The retry questions open when you have understood ${m}.`); };
    const keyOf = it => {
      if (it.t === 'm') { const m = rot[it.k]; if (!m) return null; const o = it.k >= mine; return { t: 'm', id: m.id, topicId: o ? st.old.topicId : P.id, topic: o ? st.old.topic : P.topic, name: m.subtopic || P.topic, pickText: n => m.options[n] }; }
      const o = (st.openQs || [])[it.k]; if (!o) return null; const { old, ...c } = o; return { t: 'o', id: 'o:' + c.q, topicId: old ? st.oldO.topicId : P.id, topic: old ? st.oldO.topic : P.topic, name: old ? st.oldO.topic : P.topic, o: c };
    };
    let row = null;
    const goOn = text => {      // the next section is always open once the 5 questions are answered
      const nx = plan(d).find(y => !stepDone(d, y.no)); if (row) row.remove(); row = document.createElement('div'); row.className = 'navrow';
      row.innerHTML = `<b class="okmsg">${text}</b>`;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn big';
      b.textContent = nx ? `Next section: ${subj(nx.subject).name.split(' (')[0]}` : 'Back to the list';
      b.onclick = () => (nx ? dstep(d, nx) : home());
      row.appendChild(b); qc.appendChild(row);
    };
    const info = extra => ({ daily: d, dstep: x.no, subject: x.subject, topicId: P.id, topic: P.topic, part: x.part + 1, learn: learnSum(st), ...(x.fix ? { fix: cards.map(c => c.title) } : {}), ...extra });
    const name = `Step ${x.no}: ${S.name.split(' (')[0]} — ${P.topic} (${x.fix ? 'strengthen' : `part ${x.part + 1}`})`, star = n => { if (window.KXNav && KXNav.flyStar) KXNav.flyStar(n); };
    const onFirst = q => {      // every question answered once: 3 points at once, the retry questions can wait
      const n = q.list.length, right = q.round > 1 ? q.firstRight : q.list.filter((_, i) => q.res[i].ok).length;
      if (q.round > 1 || right === n) return;
      guard = null;
      if (!st.done) {
        track(d, x, q, keyOf); st.done = true; st.pts = FIRST_PTS; save();
        award(FIRST_PTS, info({ step: 'daily', stepName: `Step ${x.no}`, tries: 1, checkedBy: q.checkedBy || 'none', wrong: n - right, summary: name }), right, n); star(FIRST_PTS);
      }
      goOn(`Section ${x.no} done · ${stepPts(d, x.no)} points`);
    };
    KXQuiz.mount(qbox, {
      id: { app: APP, lesson: `${d}:${x.no}`, done: full() }, max: 2, retryText: n => zh ? `重做 ${n} 道错题（再加 1 分）` : `Start the retry question${n === 1 ? '' : 's'} (1 more point)`, pickOpen: st.oldO && nOpen ? () => [0] : null,
      onFirst,
      st, save, help, hold, fig, mcq: rot, pool: st.qs ? pool : null, pick: st.qs ? () => st.qs.slice(0, nOpen ? N - 1 : N) : null, open, first: { mcq: nOpen ? N - 1 : N, open: nOpen }, minWords: 3, lang: zh ? 'zh' : 'en',
      text: { title: P.topic, level, passage: know },
      onPass: r => {
        guard = null;
        const still = track(d, x, st.quiz, keyOf), first = !st.done, was = stepPts(d, x.no);
        if (!full()) {
          const add = STEP_PTS - was; st.done = true; st.pts = STEP_PTS; st.tries = r.tries; save();
          const fix = st.quiz.round > 1 ? { retryRight: st.quiz.list.filter((_, i) => st.quiz.res[i].ok).length, retryTotal: st.quiz.list.length, still, back: still.length ? addDays(d, BACK_DAYS) : null } : {};
          if (first) award(add, info({ step: 'daily', stepName: `Step ${x.no}`, tries: r.tries, checkedBy: r.checkedBy, ...fix, summary: name }), r.firstRight || 0, r.firstTotal || 0);
          else award(add, info({ step: 'retry', stepName: `Step ${x.no} retry`, tries: r.tries, checkedBy: r.checkedBy, ...fix, summary: `${name} · retry` }), 0, 0, ':r');
          star(add);
        }
        goOn(`Section ${x.no} completed · ${STEP_PTS} points${still.length ? `<br><span class="muted small">${still.length === 1 ? 'One question' : `${still.length} questions`} will come back in a few days.</span>` : ''}`);
      },
    });
  }

  /* ---------- topic: learn ---------- */
  async function topic(id) {
    let P; try { P = await load(id); } catch (e) { return modal('<h3>Could not open this topic</h3><p class="muted">Check the internet and try again.</p>', [['OK', closeModal]]); }
    const r = T(id); sub = P.subject;
    if (r.learn && !r.quiz) return practice(P); else learn(P, 0);
  }
  function header(P, step) {
    const S = subj(P.subject), r = T(P.id); window.KXAskCtx = () => ({ subject: S.name, topic: P.topic, year: P.year, notes: P.cards.map(c => `${c.title}\n${c.body}`).join('\n\n') });
    return `<div class="crumb"><button type="button" id="bk">${esc(S.name)}</button><span>/</span><span class="muted">${S.code} · ${esc(P.year)}${P.strand ? ' · ' + esc(P.strand) : ''} · ${esc(P.syllabus_version)}</span></div>
      <div class="row"><h1 class="sp">${esc(P.topic)}</h1>
      <div class="steps"><span class="${r.learn ? 'ok' : step === 'learn' ? 'on' : ''}">${r.learn ? '' : ''}Learn</span><span class="${r.quiz ? 'ok' : step === 'quiz' ? 'on' : ''}">${r.quiz ? '' : ''}Practice</span></div></div>`;
  }
  function learn(P, i) {
    guard = null; scrollTo(0, 0);
    const pages = P.cards.length + 2;
    root.innerHTML = header(P, 'learn') + `<div class="pbar"><i style="width:${(i + 1) / pages * 100}%"></i></div><section class="card note" id="nb"></section>
      <div class="navrow"><button class="btn ghost" id="pv">Back</button><button class="btn" id="nx"></button></div>`;
    $('#bk').onclick = () => subject(P.subject);
    const nb = $('#nb');
    if (i === 0) {
      nb.innerHTML = `<h2>Learning outcomes</h2><ul class="outcomes">${P.outcomes.map(o => `<li>${esc(o)}</li>`).join('')}</ul>
        ${P.subtopics && P.subtopics.length ? `<p class="muted small" style="margin-top:12px">Subtopics: ${P.subtopics.map(esc).join(' · ')}</p>` : ''}`;
    } else if (i === pages - 1) {
      nb.innerHTML = `<h2>Key terms</h2><div class="terms">${P.terms.map(t => `<div><b>${esc(t.term)}</b>${esc(t.meaning)}</div>`).join('')}</div>
        <p class="muted small" style="margin-top:14px">Sources checked: ${(P.sources || []).map(s => s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>` : esc(s.title)).join(' · ')}</p>`;
    } else {
      const c = P.cards[i - 1];
      nb.innerHTML = `<h2>${esc(c.title)}</h2>` + c.body.split(/\n\s*\n/).map(p => `<p>${esc(p)}</p>`).join('') +
        (c.example ? `${KXBook.example(c.example, subj(P.subject).zh ? { example: '例子' } : EX).outerHTML}` : '');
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
      d.innerHTML = `<div class="tag">${esc(tagFn(q))}</div><h3><span class="num">${i + 1}</span>${qHTML(q.q)}</h3>`; const fg = fig(q); if (fg) d.appendChild(fg); if (q.la) d.appendChild(recording(q));
      const o = document.createElement('div'); o.className = 'opts'; o.setAttribute('role', 'radiogroup');
      q.options.forEach((t, k) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(q.pick === k));
        b.innerHTML = `<span class="k">${'ABCD'[k]}</span><span>${esc(t)}</span>`;
        b.onclick = () => { if (q.locked) return; q.pick = k; [...o.children].forEach((x, j) => x.setAttribute('aria-checked', String(j === k))); if (onPick) onPick(); };
        o.appendChild(b); });
      d.appendChild(o); box.appendChild(d); q.el = d; d.dataset.ask = 1; d.kxask = () => ({ q: q.q, options: q.options, correct: q.options[q.answer], picked: q.pick == null ? '' : q.options[q.pick], open: !q.locked });
    });
  }
  const prep = (q, topicId) => { const ord = shuffle([0, 1, 2, 3]); return { ...q, topicId, options: ord.map(i => q.options[i]), answer: ord.indexOf(q.answer), pick: null, locked: false }; };
  function mark(set) {
    let right = 0;
    set.forEach(q => { q.locked = true; const bs = q.el.querySelectorAll('.opt'); bs[q.answer].classList.add('right');
      if (q.pick === q.answer) right++; else { if (q.pick != null) bs[q.pick].classList.add('wrong'); }
      const ex = document.createElement('div'); ex.className = 'ex'; ex.textContent = (q.pick === q.answer ? 'Correct. ' : 'Incorrect. ') + q.explain; q.el.appendChild(ex);
      if (q.listen) { const t = document.createElement('details'); t.className = 'script'; t.innerHTML = `<summary>Read the recording</summary><p>${esc(q.listen)}</p>`; q.el.appendChild(t); } });
    return right;
  }
  const firstMissing = set => set.findIndex(q => q.pick == null);

  /* ---------- practice (all 8 right; each wrong one is replaced by 1 new question) ---------- */
  let pqT = 0;
  async function practice(P) {
    let tries = 0, set = [], firstScore = null, used = [];
    // the set being answered is kept here and on the server, so leaving (or another computer / the other app) keeps it
    const key = `p:${P.id}`, r0 = T(P.id);
    const keep = (done) => {
      T(P.id).cur = { tries, firstScore, used, done: !!done, at: Date.now(), set: set.map(({ el, locked, ...q }) => q) }; save();
      clearTimeout(pqT); const c = T(P.id).cur;
      if (KX.quizProgressSave) pqT = setTimeout(() => KX.quizProgressSave(APP, key, c).catch(() => {}), 1000);
    };
    if (KX.quizProgress) { const d = await KX.quizProgress(APP, key).catch(() => null); if (d && d.set && (d.at || 0) > ((r0.cur && r0.cur.at) || 0)) { r0.cur = d; save(); } }
    const newSet = (resume) => {
      scrollTo(0, 0);
      if (resume) { used = resume.used || resume.set.map(q => q.id); tries = resume.tries || 1; firstScore = resume.firstScore == null ? null : resume.firstScore; set = resume.set.map(q => Object.assign({}, q, { locked: false })); }
      else {
        tries++;
        const last = new Set(set.map(q => q.id)), miss = set.filter(q => q.pick !== q.answer), n = id => used.filter(x => x === id).length;
        const pool = shuffle(P.mcq.filter(q => !last.has(q.id))).sort((a, b) => n(a.id) - n(b.id));
        set = (miss.length ? miss.map(w => { const free = pool.filter(q => n(q.id) === n(pool[0].id)), q = free.find(x => x.level === w.level) || pool[0]; pool.splice(pool.indexOf(q), 1); return q; }) : pool.slice(0, 8)).map(q => prep(q, P.id));
        used = used.concat(set.map(q => q.id));
        keep();
      }
      root.innerHTML = header(P, 'quiz') + `<section class="card"><div class="row"><h2 class="sp">Practice${tries > 1 ? ` · try ${tries}` : ''}</h2><button class="btn ghost small" id="notes">Notes</button></div>
        <p class="muted small">Extra practice, no points. ${tries > 1 ? `${set.length === 1 ? 'This new question replaces the one' : `These ${set.length} new questions replace the ones`} you got wrong.` : 'Answer all 8 questions. Each wrong answer brings 1 new question. All right completes the topic.'}</p><div id="ql"></div>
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
        $('#sc').textContent = `${right} / ${set.length}`;
        if (right === set.length) {
          const r = T(P.id);
          if (!r.quiz) { r.quiz = true; r.tries = tries; r.first = firstScore; save();
            award(10, { topicId: P.id, topic: P.topic, subject: P.subject, step: 'quiz', stepName: 'Learn + Practice', tries, summary: `${P.topic}: Learn + Practice, all right${tries > 1 ? ` (try ${tries})` : ''}` }, 8, 8); }
          delete T(P.id).cur; save(); if (KX.quizProgressSave) KX.quizProgressSave(APP, key, { done: true, at: Date.now() }).catch(() => {});
          $('#ck').textContent = 'Back to topics'; $('#ck').className = 'btn big'; $('#ck').onclick = () => subject(P.subject);
        } else { $('#ck').textContent = set.length - right === 1 ? 'Try 1 new question' : `Try ${set.length - right} new questions`; $('#ck').onclick = () => newSet(); }
      };
    };
    const c = T(P.id).cur;
    if (c && c.set && c.set.length && !c.done) newSet(c);
    else { if (c && c.done && c.set) { tries = c.tries || 0; used = c.used || c.set.map(q => q.id); set = c.set; firstScore = c.firstScore == null ? null : c.firstScore; } newSet(); }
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
    $('#modalBox').innerHTML = `<h3>Mock test</h3><label for="ms">Subject</label><select id="ms"><option value="all">Mixed, without Chinese</option>${opts}</select>
      <label for="mt">Topics</label><select id="mt"><option value="done">Topics I have mastered (or all if none yet)</option><option value="all">All topics</option></select>
      <label for="mn">Length</label><select id="mn"><option value="20">20 questions · 30 min</option><option value="10">10 questions · 15 min</option><option value="30">30 questions · 45 min</option></select>`;
    const r = document.createElement('div'); r.className = 'row'; r.style.marginTop = '16px';
    const go = document.createElement('button'); go.type = 'button'; go.className = 'btn'; go.textContent = 'Start';
    const no = document.createElement('button'); no.type = 'button'; no.className = 'btn ghost'; no.textContent = 'Cancel';
    r.append(go, no); $('#modalBox').appendChild(r); $('#modal').hidden = false; no.onclick = closeModal;
    go.onclick = () => { const s = $('#ms').value, t = $('#mt').value, n = +$('#mn').value; closeModal(); mock(s, t, n); };
  }
  async function mock(sub, which, n) {
    let ids = INDEX.filter(t => sub === 'all' ? live(t) && t.subject !== 'cl' : t.subject === sub);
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
      <section class="card" data-noask><h2>Mock test · ${set.length} questions</h2><p class="muted small">Answers and explanations appear when you submit (or when time runs out).</p><div id="ql"></div>
      <div class="row"><button class="btn big" id="ck">Submit test</button></div></section><section class="card result" id="rs" hidden></section>`;
    drawQs($('#ql'), set, q => `${(INDEX.find(t => t.id === q.topicId) || {}).topic || ''} · ${LEVEL[q.level] || ''}`);
    guard = () => confirm('Leave the mock test? It will not be saved.');
    $('#bk').onclick = () => { if (!guard || guard()) { clearInterval(tick); home(); } };
    const end = t0 + mins * 60000;
    const tick = setInterval(() => { const s = Math.max(0, Math.round((end - Date.now()) / 1000)); $('#tm').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; $('#tm').classList.toggle('low', s < 120); if (!s) submit(); }, 500);
    const submit = () => {
      clearInterval(tick); guard = null; const na = root.querySelector('[data-noask]'); if (na) na.removeAttribute('data-noask');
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
        ${list.map(t => { const r = T(t.id), a = acc(t.id); return `<tr><td>${esc(t.topic)}</td><td>${esc(t.year)}</td><td>${r.quiz ? `mastered${r.tries > 1 ? ` (try ${r.tries})` : ''}` : r.learn ? 'learning' : '—'}</td><td>${a != null ? a + '%' : '–'}</td></tr>`; }).join('')}</table></section>`; }).join('')}
      <section class="card"><h2>Mock tests</h2>${St.mocks.length ? `<table class="bytopic"><tr><th>Date</th><th>Subject</th><th>Questions</th><th>Score</th></tr>${St.mocks.slice(-10).reverse().map(m => `<tr><td>${m.day}</td><td>${m.sub}</td><td>${m.n}</td><td>${m.score}%</td></tr>`).join('')}</table>` : '<p class="muted">No mock tests yet.</p>'}</section>`;
    $('#bk').onclick = home;
  }

  /* ---------- sync progress from other devices ---------- */
  async function syncFromServer() {
    try {
      const h = await KX.history(today()), got = {}; let changed = false;
      ((h && h.rows) || []).forEach(x => { const d = x.detail || {};
        if (x.app !== APP) return;
        if (d.daily && d.dstep && !stepDone(d.daily, d.dstep)) { const s = SS(d.daily, d.dstep); s.read = true; s.done = true; changed = true; }
        if (d.daily && d.dstep) got[`${d.daily}|${d.dstep}`] = (got[`${d.daily}|${d.dstep}`] || 0) + x.points;
        if (d.topicId && (d.step === 'learn' || d.step === 'quiz') && !T(d.topicId)[d.step]) { T(d.topicId)[d.step] = true; changed = true; }
        if (x.day === today() && (d.step === 'review' || d.step === 'mock') && !dayRec()[d.step]) { dayRec()[d.step] = true; changed = true; } });
      Object.entries(got).forEach(([k, n]) => { const [a, b] = k.split('|'), s = SS(a, b); if (s.pts ? n > s.pts : n === FIRST_PTS && !(s.quiz && s.quiz.passed)) { s.pts = Math.min(STEP_PTS, n); changed = true; } });
      if (changed) { save(); if (!guard && document.getElementById('dsteps')) home(); }
    } catch (e) { /* offline */ }
  }
  root.innerHTML = '<p class="muted">Loading…</p>';
  (async () => {      // the list of weak points comes from the server first: today's set is built from it
    const ok = await Promise.race([againGet(), new Promise(r => setTimeout(r, 7000, false))]); if (ok || St.again.at) { try { if (ok) await syncFromServer(); } catch (e) { /* offline */ } chooseFix(today()); }
    home(); if (!ok) syncFromServer();
  })();
  if (window.KXBg) KXBg.mount();
})();
