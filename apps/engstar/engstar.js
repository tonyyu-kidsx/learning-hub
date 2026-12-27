'use strict';
/* Daily English Star (孔明, April) — Singapore primary English, P1 → P4, step by step.
 *  Every day: a LESSON (one part: short teaching cards + questions, then “how well did you learn it?”), a MIXED REVIEW (weak parts first, a few
 *  mastered ones) and one WRITING step (read two models aloud → plan and write → the teacher marks → type it again).
 *  On Saturday (or Sunday) a 35-minute REVISION TEST replaces the lesson and the review: mostly the parts not yet mastered.
 *  A part is mastered with 85% of the last 10 first tries right, on 2 or more days. With 3 weak parts in a strand the weakest is taught again first.
 *  Points: lesson 6 · review 4 · writing step 5 · test up to 10. Everything is saved on the server too. Questions: content-tools/engstar. */
(function () {
  const APP = 'engstar', session = KX.requireApp(APP); if (!session) return;
  if (!KX.appsFor(session.kid.username).some(a => a.id === APP)) { location.replace('../../index.html'); return; }
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (t, c, f) => { const b = mk('button', 'btn ' + (c || ''), t); b.type = 'button'; if (f) b.onclick = f; return b; };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const root = document.getElementById('app'), TODAY = KX.dayKey(), DOW = new Date(TODAY + 'T12:00:00+08:00').getUTCDay();
  const add = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const PTS = ((KX.session() || {}).kid || {}).username === 'joshuagao' ? { lesson: 14, review: 9, writing: 12, extra: 5, test: 23 } : { lesson: 6, review: 4, writing: 5, extra: 5, test: 10 }, TEST_MIN = 35, TEST_N = 30;
  const UNITS = window.ES_BANK, U = {}, Q = {}; const STRANDS = ['Grammar', 'Synthesis', 'Editing', 'Listening'], SN = { Synthesis: 'Sentence synthesis', Editing: 'Editing and proofreading', Listening: 'Listening comprehension' };
  UNITS.forEach(u => { U[u.id] = u; u.q.forEach(([id, q, options, answer, explain, st]) => { Q[id] = { id, q, options, answer, explain, u: u.id, st: st ? u.id + st : '', sx: st ? u.st[st] : null }; }); });
  const W = window.ES_WRITING;
  const SCENE = { park1: 'A boy flies a kite. A girl sits on a swing. A brown dog stands near them. It is sunny.', ball1: 'A boy and a girl play football in the park.', ball2: 'The ball is stuck high in a tree. The children look worried.', ball3: 'A park worker on a ladder gets the ball down. The children cheer.',
    cake1: 'A boy and a girl mix a cake in the kitchen. A note on the wall shows a cake for Mum.', cake2: 'There is flour everywhere and an egg has dropped on the floor. The children look shocked.', cake3: 'The birthday cake is ready. Mum is surprised and happy. There are balloons.',
    bus1: 'A boy sits on a bus. An old lady with heavy shopping bags stands; there is no free seat.', bus2: 'The boy stands up and offers his seat to the old lady.', bus3: 'The old lady sits down and smiles. The boy stands and holds a handle.',
    kite1: 'On a windy day, a boy flies a kite and a girl cheers.', kite2: 'The string snaps and the kite flies away towards a tree. The children run after it.', kite3: 'The kite is stuck in a tree. An old man helps them with a stick.',
    lunch1: 'A boy runs out of the house to school. His lunch box is still on the table.', lunch2: 'At the canteen table the boy finds that he has no food. His friends are eating.', lunch3: 'A friend shares a sandwich with the boy. Both smile.',
    beach1: 'A boy and a girl build a sandcastle at the beach.', beach2: 'They see a child in the sea who is in trouble and waves both arms.', beach3: 'A lifeguard has brought the child safely back to the sand. The children are relieved.',
    box1: 'A girl finds a strange box with holes outside the door of flat 12.', box2: 'It is night. The box is inside. It moves and makes a sound. The two children are nervous.', box3: 'The box is open: there are two puppies and a letter. The children are delighted.',
    race1: 'Children run a race on Sports Day while many people watch.', race2: 'A runner in green has fallen. The boy in blue stops and looks back.', race3: 'The boy in blue helps the hurt runner to the finish line. Everyone claps.',
    mall1: 'A girl is in a busy shopping centre with her parents. She looks at a toy shop.', mall2: 'The girl is alone among strangers and cries.', mall3: 'A security guard brings the girl to the information counter. Her parents run to her.' };

  /* ---------- saved state ---------- */
  const SK = KX.key('engstar-v1'), blank = () => ({ u: {}, used: {}, day: null, tests: [], w: {}, wi: 0 });
  let S = Object.assign(blank(), KX.ls.get(SK, {})), pushT = 0;
  const save = () => { S.at = Date.now(); KX.ls.set(SK, S); clearTimeout(pushT); pushT = setTimeout(() => KX.quizProgressSave(APP, 'state', S).catch(() => {}), 1500); };
  const taught = u => !!(S.u[u] && S.u[u].t);
  function level(id) {      // n: not taught · l: learning · w: weak · m: mastered
    const u = S.u[id]; if (!u || !u.t) return 'n'; const a = (u.a || []).slice(-10); if (a.length < 4) return 'l';
    const p = a.filter(x => x[0]).length / a.length; if (p < .7) return 'w';
    return a.length >= 8 && p >= .85 && new Set(a.filter(x => x[0]).map(x => x[1])).size >= 2 ? 'm' : 'l';
  }
  const rate = id => { const a = ((S.u[id] || {}).a || []).slice(-10); return a.length ? a.filter(x => x[0]).length / a.length : 0; };
  const note = (qid, ok, round) => { S.used[qid] = (S.used[qid] || 0) + 1; if (round > 1) return; const u = S.u[Q[qid].u] = S.u[Q[qid].u] || {}; (u.a = u.a || []).push([ok ? 1 : 0, TODAY]); if (u.a.length > 24) u.a = u.a.slice(-24); };
  const LV = { n: ['', 'not yet'], l: ['l', 'learning'], w: ['w', 'needs practice'], m: ['m', 'mastered'] };

  /* ---------- today's plan ---------- */
  function nextUnit() {
    for (const s of STRANDS) { const weak = UNITS.filter(u => u.s === s && level(u.id) === 'w'); if (weak.length >= 3) return weak.sort((a, b) => rate(a.id) - rate(b.id))[0].id; }
    const n = UNITS.find(u => !taught(u.id)); if (n) return n.id;
    return UNITS.slice().sort((a, b) => 'wlm'.indexOf(level(a.id)) - 'wlm'.indexOf(level(b.id)) || rate(a.id) - rate(b.id) || String((S.u[a.id] || {}).t).localeCompare(String((S.u[b.id] || {}).t)))[0].id;
  }
  const weekend = DOW === 6 ? TODAY : DOW === 0 ? add(TODAY, -1) : '';
  const ROTA = (KX.session() || { kid: {} }).kid.username === 'joshuagao';   // his turn comes every third weekday, so the test follows the lessons, not the weekend
  const taughtN = () => UNITS.filter(u => taught(u.id)).length;
  const testDue = () => ROTA ? taughtN() >= 3 && (() => { const l = S.tests[S.tests.length - 1]; return !l || taughtN() - (l.u || 0) >= 3 || l.d <= add(TODAY, -21); })() : !!weekend && UNITS.filter(u => taught(u.id)).length >= 3 && !S.tests.some(t => t.week === weekend);
  function today() {
    const d = S.day; if (d && d.d === TODAY) return d;
    const n = { d: TODAY };
    if (d && d.test && d.test.handed && !d.test.done) n.test = d.test;       // handed in, but the mistakes are not fixed yet
    else if (testDue()) n.test = { week: ROTA ? TODAY : weekend };
    else if (d && d.lesson && !d.lesson.done) n.lesson = d.lesson;           // an unfinished lesson waits for the next day
    else n.lesson = { u: nextUnit(), st: {} };
    if (!n.test && UNITS.some(u => taught(u.id))) n.review = { st: {} };
    S.day = n; save(); return n;
  }
  const dayDone = () => { const d = S.day; return (d.test ? !!d.test.done : !!(d.lesson && d.lesson.done) && (!d.review || !!d.review.done)) && !!d.w; };
  function award(once, step, points, extra) {
    KX.submit(APP, { once, points, correct: extra.correct || 0, total: extra.total || 0, detail: Object.assign({ step, dayDone: dayDone() }, extra.detail) });
  }

  /* ---------- choosing questions ---------- */
  const least = ids => shuffle(ids).sort((a, b) => (S.used[a] || 0) - (S.used[b] || 0));
  /** n questions of a part; parts with recordings or passages give the questions of the least used one. */
  function some(uid, n, not = []) {
    const ids = U[uid].q.map(x => x[0]).filter(i => !not.includes(i)), st = [...new Set(ids.map(i => Q[i].st).filter(Boolean))];
    if (!st.length) return least(ids).slice(0, n);
    const use = k => { const a = ids.filter(i => Q[i].st === k); return a.reduce((t, i) => t + (S.used[i] || 0), 0) / a.length; };
    const order = shuffle(st).sort((a, b) => use(a) - use(b)), out = []; order.forEach(k => ids.filter(i => Q[i].st === k).forEach(i => out.push(i))); least(ids.filter(i => !Q[i].st)).forEach(i => out.push(i)); return out.slice(0, n);
  }
  const bySt = ids => { const o = []; ids.forEach(i => { if (o.includes(i)) return; o.push(i); if (Q[i].st) ids.forEach(j => { if (Q[j].st === Q[i].st && !o.includes(j)) o.push(j); }); }); return o; };
  function like(wrong, now) {      // retry list: new questions of the same part for each wrong one (2 each, or 1 each when there are more than 5)
    const n = wrong.length > 5 ? 1 : 2, out = []; wrong.forEach(w => { const u = Q[w].u; let a = some(u, n, now.concat(out)); if (a.length < n) a = a.concat(least(U[u].q.map(x => x[0]).filter(i => !out.includes(i) && !a.includes(i) && i !== w)).slice(0, n - a.length)); out.push(...a); }); return bySt(out);
  }
  function mix(n) {                // weak and learning parts first (about 70%), the rest from mastered parts
    const on = UNITS.filter(u => taught(u.id) && !(S.day.lesson && S.day.lesson.u === u.id)).map(u => u.id), pool = on.length ? on : UNITS.filter(u => taught(u.id)).map(u => u.id);
    const hard = pool.filter(u => level(u) !== 'm').sort((a, b) => 'wl'.indexOf(level(a)) - 'wl'.indexOf(level(b)) || rate(a) - rate(b)), easy = shuffle(pool.filter(u => level(u) === 'm')); const out = [];
    const take = (list, k) => { list = list.slice(); let guard = 0; while (k > 0 && list.length && guard++ < 200) { const u = list.shift(), a = some(u, Math.min(k, U[u].s === 'Listening' || Object.keys(U[u].st).length ? 3 : 2), out); if (a.length) { out.push(...a); k -= a.length; list.push(u); } } return k; };
    const e = easy.length ? Math.round(n * .3) : 0; const left = take(hard, n - e); take(easy, e + left); if (out.length < n) take(hard, n - out.length); return bySt(out);
  }

  /* ---------- showing questions ---------- */
  function fmt(t) { const f = document.createDocumentFragment(); String(t).split(/\[([^\]]+)\]/).forEach((x, i) => f.appendChild(i % 2 ? mk('u', 'er', x) : document.createTextNode(x))); return f; }
  function extra(m, prev, checked) {
    if (!m.st || (prev && prev.st === m.st)) return null; const b = mk('div', 'es-st'), x = m.sx;
    if (x.a) { b.append(mk('b', 't', `🎧 ${x.t || 'Listen'}`)); const a = mk('audio'); a.controls = true; a.preload = 'none'; a.src = `audio/${x.a}.m4a`; b.append(a, mk('small', 'muted', 'Read the questions first, then listen. You can listen again.'));
      a.onerror = () => { b.append(btn('🔊 Read it to me', 'small', () => speechSynthesis.speak(new SpeechSynthesisUtterance(x.x.replace(/^(Man|Woman|Boy|Girl):/gm, ''))))); };
      if (checked) { const d = mk('details'); d.append(mk('summary', '', 'Show the words'), ...x.x.split('\n').map(l => mk('p', '', l))); b.appendChild(d); } }
    else { b.append(mk('b', 't', x.t || 'Read this passage')); x.x.split('\n').forEach(l => { const p = mk('p'); p.appendChild(fmt(l)); b.appendChild(p); }); }
    return b;
  }
  const quiz = (box, st, ids, onPass) => KXQuiz.mount(box, { st, save, mcq: Q, pick: () => ids(), like, fmt, extra, onAnswer: note, onPass });

  /* ---------- pages ---------- */
  let wr = null;
  function page(title, sub) {
    if (wr) { wr.close(); wr = null; } clearInterval(tick); root.replaceChildren(); scrollTo(0, 0);
    const h = mk('div', 'es-head'); h.append(btn('‹ Today', 'ghost small', home)); const t = mk('div'); t.append(mk('h1', '', title)); if (sub) t.append(mk('div', 'muted', sub)); h.append(t); root.appendChild(h);
  }
  function party(text, pts, again) { const c = mk('div', 'celebrate'); c.append(mk('div', 'big', '🎉'), mk('h2', '', text)); if (pts) c.append(mk('div', 'score', `+${pts} points`)); if (again) c.append(again); const r = mk('div', 'row'); r.style.justifyContent = 'center'; r.style.marginTop = '12px'; r.append(btn('Back to today ▶', 'big green', home)); c.appendChild(r); root.appendChild(c); c.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  function teach(u) { const w = mk('div'); u.c.forEach(([t, lines, eg]) => { const c = mk('section', 'card es-teach'); c.append(mk('h2', '', t)); lines.forEach(l => { const p = mk('p'); p.appendChild(fmt(l)); c.appendChild(p); }); if (eg && eg.length) { const e = mk('ul', 'es-eg'); eg.forEach(x => { const i = mk('li'); i.appendChild(fmt(x)); e.appendChild(i); }); c.appendChild(e); } w.appendChild(c); }); return w; }

  function home() {
    const d = today(); if (wr) { wr.close(); wr = null; } clearInterval(tick); root.replaceChildren(); scrollTo(0, 0);
    const h = mk('header', 'hero'), hl = mk('div'); hl.append(mk('h1', '', '⭐ Daily English Star'), mk('p', 'muted', `Hi ${session.kid.display_name.split(' ')[0]}! Learn a little English every day.`)); const m = UNITS.filter(u => level(u.id) === 'm').length;
    const lb = mk('div', 'levelbox'); lb.append(mk('span', 'small muted', 'Mastered'), mk('b', '', `${m} / ${UNITS.length}`)); h.append(hl, lb); root.appendChild(h);
    const c = mk('section', 'card'); c.appendChild(mk('h2', '', dayDone() ? '✓ All done for today. Well done!' : 'Today'));
    const row = (i, t, s, ok, label, fn, pts) => { const r = mk('div', 'es-row' + (ok ? ' ok' : '')), x = mk('div'); x.append(mk('b', '', t), mk('small', '', s)); r.append(mk('span', 'i', ok ? '✓' : i), x); if (ok) { const g = mk('div', 'row'); g.append(mk('span', 'pt', `+${pts}`), btn('Look again', 'ghost small', fn)); r.appendChild(g); } else r.appendChild(btn(label, '', fn)); c.appendChild(r); };
    if (d.test) row('⏱️', 'Weekly revision test', `${TEST_MIN} minutes · mostly the parts you are still learning · up to ${PTS.test} points`, d.test.done, d.test.handed ? 'Fix my mistakes ▶' : d.test.keys ? 'Continue ▶' : 'Start ▶', testPage, d.test.points);
    if (d.lesson) { const u = U[d.lesson.u]; row('📘', `Lesson: ${u.t}`, `${SN[u.s] || u.s} · Primary ${u.lv.slice(1)}${taught(u.id) && !d.lesson.done && !d.lesson.st.quiz ? ' · let’s learn it again' : ''} · ${PTS.lesson} points`, d.lesson.done, d.lesson.st.quiz ? 'Continue ▶' : 'Start ▶', lessonPage, PTS.lesson); }
    if (d.review) row('🔁', 'Mixed review', `8 questions from earlier lessons · ${PTS.review} points`, d.review.done, d.review.st.quiz ? 'Continue ▶' : 'Start ▶', reviewPage, PTS.review);
    const w = mission(), ws = wstep(w); row('✍️', `Writing: ${w.t}`, `${['Step 1: read two model compositions aloud', 'Step 2: plan and write', 'Step 3: type it again with the corrections'][ws]} · ${d.w ? PTS.extra : PTS.writing} points`, false, d.w ? 'Next step ▶' : 'Start ▶', () => writePage(w)); if (d.w) c.lastChild.querySelector('small').textContent += ' · today’s writing is done, this is extra';
    root.appendChild(c);
    if (!d.test) root.appendChild(mk('p', 'muted small', ROTA ? 'After every 3 lessons there is a 35-minute revision test instead of the lesson.' : 'Every Saturday there is a 35-minute revision test (Sunday if you miss it). It starts after your first 3 lessons.'));
    const p = mk('section', 'card'); p.append(mk('h2', '', 'My English map'), mk('p', 'muted small', 'Green: mastered · Yellow: learning · Red: needs practice, it will come back in your lessons. Tap a part you have learnt to read it again or practise.'));
    STRANDS.forEach(s => { const b = mk('div', 'es-strand'), us = UNITS.filter(u => u.s === s); b.appendChild(mk('h3', '', `${SN[s] || s} · ${us.filter(u => level(u.id) === 'm').length} of ${us.length} mastered`)); const g = mk('div', 'es-chips');
      us.forEach(u => { const l = level(u.id), e = mk(l === 'n' ? 'span' : 'button', 'es-chip ' + LV[l][0], `${l === 'm' ? '⭐ ' : ''}${u.t}`); e.title = LV[l][1]; if (l !== 'n') { e.type = 'button'; e.setAttribute('aria-label', `${u.t}: ${LV[l][1]}`); e.onclick = () => partPage(u); } g.appendChild(e); }); b.appendChild(g); p.appendChild(b); });
    root.appendChild(p);
    const past = Object.keys(S.w).filter(k => S.w[k].c); if (past.length) { const x = mk('section', 'card'); x.append(mk('h2', '', 'My compositions')); const g = mk('div', 'es-chips'); g.style.marginTop = '10px'; past.reverse().forEach(k => { const w2 = byKey(k), e = mk('button', 'es-chip m', w2.t); e.type = 'button'; e.onclick = () => writePage(w2); g.appendChild(e); }); x.appendChild(g); root.appendChild(x); }
    if (S.tests.length) { const x = mk('section', 'card'); x.append(mk('h2', '', 'My tests')); S.tests.slice(-8).reverse().forEach(t => x.append(mk('p', '', `${t.d}: ${t.right} of ${t.n} right`))); root.appendChild(x); }
  }

  function lessonPage() {
    const l = S.day.lesson, u = U[l.u]; page(u.t, `${SN[u.s] || u.s} · Primary ${u.lv.slice(1)}`); const c = teach(u), box = mk('div'); 
    const go = () => { box.replaceChildren(); quiz(box, l.st, () => some(u.id, 6), r => {
      S.u[u.id] = Object.assign(S.u[u.id] || {}, { t: TODAY }); l.done = true; const p = r.firstRight / r.firstTotal, w = p >= .8 ? 'Got it!' : p >= .6 ? 'Nearly there' : 'Needs more practice'; save();
      award(`L:${TODAY}`, 'lesson', PTS.lesson, { correct: r.firstRight, total: r.firstTotal, detail: { unit: u.id, title: u.t, strand: u.s, level: u.lv, tries: r.tries, rating: w } });
      party(`${w}${w.endsWith('!') ? '' : '.'} ${r.firstRight} of ${r.firstTotal} right on the first try.`, PTS.lesson, mk('p', '', p >= .8 ? 'This part will come back now and then. Get it right on another day to master it.' : 'No problem. This part will come back in your reviews until you master it.')); }); };
    if (l.st.quiz) { const d = mk('details'); d.append(mk('summary', 'btn ghost small', '📘 Read the lesson again'), c); root.append(d, box); box.style.marginTop = '14px'; go(); }
    else { root.append(c, box); const b = btn('I understand. Start the questions ▶', 'big'); b.onclick = () => { go(); scrollTo(0, box.getBoundingClientRect().top + scrollY - 70); }; box.style.marginTop = '16px'; box.appendChild(b); }
  }
  function reviewPage() {
    const l = S.day.review; page('Mixed review', 'Questions from the parts you have learnt'); const box = mk('div'); root.appendChild(box);
    quiz(box, l.st, () => mix(8), r => { l.done = true; save(); award(`R:${TODAY}`, 'review', PTS.review, { correct: r.firstRight, total: r.firstTotal, detail: { title: 'Mixed review', tries: r.tries } }); party(`${r.firstRight} of ${r.firstTotal} right on the first try!`, PTS.review); });
  }
  function partPage(u) {
    page(u.t, `${SN[u.s] || u.s} · ${LV[level(u.id)][1]}`); root.appendChild(teach(u)); const box = mk('div'); box.style.marginTop = '16px'; root.appendChild(box);
    box.appendChild(btn('Practise 5 questions (no points)', '', () => { box.replaceChildren(); quiz(box, {}, () => some(u.id, 5), () => party('Good practice!', 0)); }));
  }

  /* ---------- weekly test ---------- */
  let tick = 0;
  function testPage() {
    const t = S.day.test; page('Weekly revision test', `${TEST_N} questions · ${TEST_MIN} minutes`);
    if (t.done || t.handed) { testResult(t); return; }
    if (!t.keys) { const c = mk('section', 'card es-teach'); c.append(mk('p', '', 'This is a quiet test. You can change your answers until you hand it in. You will see what is right or wrong at the end.'), btn(`Start the ${TEST_MIN} minutes ▶`, 'big', () => { t.keys = mix(TEST_N); t.ord = t.keys.map(k => shuffle([0, 1, 2, 3])); t.ans = {}; t.end = Date.now() + TEST_MIN * 60000; save(); testPage(); })); root.appendChild(c); return; }
    const bar = mk('div', 'es-time'), left = mk('span'), n = mk('span'); bar.append(left, n); root.appendChild(bar); const paint = () => { n.textContent = `${Object.keys(t.ans).length} of ${t.keys.length} answered`; };
    t.keys.forEach((k, i) => { const m = Q[k], q = mk('div', 'q'), ex = extra(m, i ? Q[t.keys[i - 1]] : null, false); if (ex) q.appendChild(ex); const h = mk('h3'); h.append(mk('span', 'num', `${i + 1}.`), fmt(m.q)); q.appendChild(h); const os = mk('div', 'opts');
      t.ord[i].forEach((j, x) => { const b = mk('button', 'opt' + (t.ans[i] === j ? ' sel' : '')); b.type = 'button'; b.setAttribute('aria-pressed', String(t.ans[i] === j)); b.append(mk('span', 'k', 'ABCD'[x]), mk('span', '', m.options[j])); b.onclick = () => { t.ans[i] = j; save(); os.querySelectorAll('.opt').forEach(y => { y.classList.toggle('sel', y === b); y.setAttribute('aria-pressed', String(y === b)); }); paint(); }; os.appendChild(b); }); q.appendChild(os); root.appendChild(q); });
    const finish = () => { clearInterval(tick); t.handed = true; t.n = t.keys.length; t.right = t.keys.filter((k, i) => t.ans[i] === Q[k].answer).length; t.points = Math.round(t.right / t.n * PTS.test); t.keys.forEach((k, i) => note(k, t.ans[i] === Q[k].answer, 1)); const by = {}; t.keys.forEach((k, i) => { const b = by[Q[k].u] = by[Q[k].u] || [0, 0]; b[1]++; if (t.ans[i] === Q[k].answer) b[0]++; }); t.by = by;
      S.tests.push({ u: taughtN(), week: t.week, d: TODAY, right: t.right, n: t.n }); save(); if (t.right === t.n) endTest(t); testPage(); };
    root.appendChild(btn('✓ Hand in my test', 'big', () => { const miss = t.keys.length - Object.keys(t.ans).length; if (!miss || confirm(`${miss} question${miss > 1 ? 's are' : ' is'} not answered yet. Hand in anyway?`)) finish(); }));
    const clock = () => { const s = Math.max(0, Math.round((t.end - Date.now()) / 1000)); left.textContent = `⏱ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; bar.classList.toggle('low', s < 300); if (!s) finish(); }; paint(); clock(); if (!t.done) tick = setInterval(clock, 1000);
  }
  /** The points of a test are given when every mistake has been fixed (all new questions right). */
  function endTest(t) { t.done = true; save(); const by = t.by; award(`T:${t.week}`, 'test', t.points, { correct: t.right, total: t.n, detail: { title: 'Weekly revision test', weak: Object.keys(by).filter(u => by[u][0] / by[u][1] < .7).map(u => U[u].t).slice(0, 8) } }); }
  function testResult(t) {
    const c = mk('section', 'card'); c.append(mk('h2', '', t.done ? `${t.right} of ${t.n} right · +${t.points} points` : `${t.right} of ${t.n} right. Fix your mistakes to get your +${t.points} points`), mk('p', 'muted', 'How each part went:')); const g = mk('div', 'es-chips'); Object.keys(t.by).forEach(u => { const [a, b] = t.by[u]; g.appendChild(mk('span', 'es-chip ' + (a / b >= .85 ? 'm' : a / b >= .7 ? 'l' : 'w'), `${U[u].t}: ${a} of ${b}`)); }); c.appendChild(g); root.appendChild(c);
    const wrong = t.keys.map((k, i) => [k, i]).filter(([k, i]) => t.ans[i] !== Q[k].answer); if (!wrong.length) return;
    const x = mk('section', 'card'); x.append(mk('h2', '', 'Let’s fix these')); wrong.forEach(([k, i]) => { const m = Q[k], q = mk('div', 'q wrong'), h = mk('h3'); h.appendChild(fmt(m.q)); q.append(h, mk('p', '', `Your answer: ${t.ans[i] == null ? 'none' : m.options[t.ans[i]]}`), mk('div', 'kxq-res ok', `✓ ${m.options[m.answer]}. ${m.explain}`)); x.appendChild(q); });
    const box = mk('div'); x.appendChild(box); t.fix = t.fix || {}; const go = () => { box.replaceChildren(); quiz(box, t.fix, () => like(wrong.map(z => z[0]), t.keys), () => { const first = !t.done; if (first) endTest(t); party('You fixed your mistakes!', first ? t.points : 0); }); }; if (t.fix.quiz) go(); else box.append(mk('p', 'muted', t.done ? 'All fixed.' : `${wrong.length} mistake${wrong.length > 1 ? 's' : ''} to fix. When all the new questions are right, your test is finished.`), btn(t.done ? 'Practise again ▶' : 'Fix my mistakes ▶', 'big', go)); root.appendChild(x);
  }

  /* ---------- writing ---------- */
  const keyOf = (i) => W[i % W.length].id + (i >= W.length ? '-' + (Math.floor(i / W.length) + 1) : '');
  function byKey(k) { const [id] = k.split('-'); return Object.assign({ key: k }, W.find(x => x.id === id)); }
  function mission() { let i = 0; while (S.w[keyOf(i)] && S.w[keyOf(i)].c) i++; return byKey(keyOf(i)); }
  const wstep = w => { const x = S.w[w.key] || {}; return !x.a ? 0 : !x.b ? 1 : 2; };
  const NAME = ['read', 'write', 'rewrite'];
  let wp = PTS.writing;   // what the last writing step gave: the first of the day the full points, more on the same day 5
  function wdone(w, k, detail) {
    const x = S.w[w.key] = S.w[w.key] || {}; if (x[k]) return false; x[k] = TODAY; wp = S.day.w ? PTS.extra : PTS.writing; S.day.w = true; save(); const i = 'abc'.indexOf(k);
    award(`W:${w.key}:${k}`, 'writing', wp, { detail: Object.assign({ title: w.t, writing: NAME[i] }, detail) }); return true;
  }
  function pics(w) { if (!w.p) return null; const g = mk('div', 'es-pics' + (w.p.length === 1 ? ' one' : '')); w.p.forEach((id, i) => { const f = mk('figure'); f.innerHTML = ES_ART.svg(id, SCENE[id].replace(/"/g, '')); if (w.p.length > 1) f.appendChild(mk('figcaption', '', `Picture ${i + 1}`)); g.appendChild(f); }); return g; }
  function writePage(w) {
    today(); const s = wstep(w); page(w.t, `${w.k === 'pic' ? 'Picture composition' : 'Composition from a title'} · ${w.min} to ${w.max} words`);
    if (s === 0) {
      root.appendChild(mk('p', '', 'These are two model compositions. Listen to each one, then read it aloud yourself in a clear voice. Nothing is recorded.')); let left = 2; 
      w.m.forEach(([t, x], i) => { const c = mk('section', 'card es-model'), a = mk('audio'); a.controls = true; a.preload = 'none'; a.src = `audio/${w.id}${'ab'[i]}.m4a`; a.onerror = () => a.remove(); c.append(mk('h2', '', t), a, ...x.split('\n').map(p => mk('p', '', p)));
        const need = Math.round(KXWriting.count(x) / 2.6), b = btn('I am ready to read it aloud ▶', '', () => { let n = need; b.disabled = true; b.textContent = `📣 Read it aloud now… ${n}`; const id = setInterval(() => { if (!b.isConnected) { clearInterval(id); return; } n--; if (n > 0) { b.textContent = `📣 Read it aloud now… ${n}`; return; } clearInterval(id); b.disabled = false; b.textContent = '✓ I have read it aloud'; b.classList.add('green'); b.onclick = () => { b.disabled = true; b.textContent = '✓ Done'; if (!--left) { wdone(w, 'a'); party('Lovely reading! Next time you write your own.', wp); } }; }, 1000); }); c.appendChild(b); root.appendChild(c); });
      return;
    }
    const x = S.w[w.key], g = pics(w); if (g) root.appendChild(g);
    const plan = mk(s === 1 ? 'section' : 'details', 'card'); if (s !== 1) plan.appendChild(mk('summary', '', 'My plan, word bank and the models')); 
    if (w.tip) plan.append(mk('h2', '', `💡 ${w.tip[0]}`), mk('p', '', w.tip[1])); plan.append(mk('p', 'muted', 'Plan first: write a few words for each question.')); const pl = mk('div', 'es-plan'); x.g = x.g || [];
    w.g.forEach(([lab, q, st], i) => { const l = mk('label'), inp = mk('input'); inp.value = x.g[i] || ''; inp.placeholder = st || ''; inp.autocomplete = 'off'; inp.oninput = () => { x.g[i] = inp.value; save(); }; l.append(mk('b', '', lab), mk('span', 'muted', q), inp); pl.appendChild(l); }); plan.appendChild(pl);
    if (w.w) { plan.appendChild(mk('b', '', 'Words you can use')); const wb = mk('div', 'es-words'); w.w.forEach(z => wb.appendChild(mk('span', '', z))); plan.appendChild(wb); }
    const md = mk('details'); md.append(mk('summary', '', 'Read the models again'), ...w.m.flatMap(([t, z]) => [mk('h3', '', t), ...z.split('\n').map(p => mk('p', '', p))])); plan.appendChild(md); root.appendChild(plan);
    const box = mk('section', 'card'); box.appendChild(mk('h2', '', x.c ? 'My composition' : 'Write')); root.appendChild(box);
    wr = KXWriting.mount(box, { app: APP, key: w.key, level: 'primary', stage: `Primary ${w.lv.slice(1)}`, form: w.k === 'pic' ? 'Picture composition' : 'Composition from a title', title: w.t, task: w.k === 'pic' ? `Write a short composition of ${w.min} to ${w.max} words about the pictures.` : `Write a short composition of ${w.min} to ${w.max} words with this title. Points to think about: ${w.g.map(z => z[1]).join(' ')}`,
      picture: w.p ? w.p.map((id, i) => `${i + 1}. ${SCENE[id]}`).join(' ') : '', min: w.min, max: w.max, target: 0,
      onDraft: (fb, n, st) => { if (fb.on_task && wdone(w, 'b', { score: KXWriting.total(fb), text: st.v[n - 1].text.slice(0, 2500) })) { const m = mk('div', 'note ok', `✓ +${wp} points for writing. You can type your new version now, or tomorrow.`); box.prepend(m); } },
      onPass: (fb, n, st) => { wdone(w, 'b', { score: KXWriting.total(st.v[0].fb) }); if (wdone(w, 'c', { score: KXWriting.total(fb), first: KXWriting.total(st.v[0].fb), versions: n, text: st.v[n - 1].text.slice(0, 2500) })) party('Your composition is finished!', wp); } });
  }

  document.getElementById('demo').hidden = KX.LIVE; root.appendChild(mk('p', 'muted', '⏳ Opening your lessons…'));
  KX.quizProgress(APP, 'state').catch(() => null).then(d => { if (d && d.u && (d.at || 0) > (S.at || 0)) { S = Object.assign(blank(), d); KX.ls.set(SK, S); } home(); });
  if (!KX.LIVE) window.__es = { get S() { return S; }, Q, U, mix, some, like, level };
})();
