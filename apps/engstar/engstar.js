'use strict';
/* Daily English Star (孔明, April) — Singapore primary English, P1 → P4, step by step.
 *  Every day: a LESSON (one part: short teaching cards + questions, then “how well did you learn it?”), a MIXED REVIEW (weak parts first, a few
 *  mastered ones) and one WRITING step (read two models aloud → plan and write → the teacher marks → type it again).
 *  On Saturday (or Sunday) a 35-minute REVISION TEST replaces the lesson and the review: mostly the parts not yet mastered.
 *  A part is mastered with 85% of the last 10 first tries right, on 2 or more days. With 3 weak parts in a strand the weakest is taught again first.
 *  Joshua (30 Dec 2026): a daily check of his last 3 days here (check()). The weak parts and the very questions he missed come first in the review,
 *  a part that went badly is taught again, and when everything goes well a quick check of the next part lets him move on faster (one a day).
 *  Joshua (from 2 Jan 2027): 38 points for the WHOLE day (lesson, review, find and fix, writing; or test, find and fix, writing), nothing for a part of it
 *  (the server checks it too). Every day about 15% more: lesson 7, review 9, test 18 questions in 20 minutes, 4 sentences to find and fix (fix.js). A part with a mistake stays
 *  in every review and in find and fix, each time with other questions, until it was right on 3 different days in a row (learnt()).
 *  Points: lesson 6 · review 4 · writing step 5 · test up to 10. Everything is saved on the server too. Questions: content-tools/engstar. */
(function () {
  const APP = 'engstar', session = KX.requireApp(APP); if (!session) return;
  if (!KX.appsFor(session.kid.username).some(a => a.id === APP)) { location.replace('../../index.html'); return; }
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (t, c, f) => { const b = mk('button', 'btn ' + (c || ''), t); b.type = 'button'; if (f) b.onclick = f; return b; };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const root = document.getElementById('app'), TODAY = KX.dayKey(), DOW = new Date(TODAY + 'T12:00:00+08:00').getUTCDay();
  const add = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const PTS = ((KX.session() || {}).kid || {}).username === 'joshuagao' ? { lesson: 14, review: 9, writing: 12, extra: 5, test: 23 } : { lesson: 6, review: 4, writing: 5, extra: 5, test: 10 };
  const NEW = ((KX.session() || {}).kid || {}).username === 'joshuagao' && TODAY >= '2027-01-02', ALL = 38, TEST_MIN = NEW ? 20 : 35, TEST_N = NEW ? 18 : 30, N_LESSON = NEW ? 7 : 6, N_REVIEW = NEW ? 9 : 8, N_FIX = 4;
  const UNITS = window.ES_BANK, U = {}, Q = {}; const STRANDS = ['Grammar', 'Synthesis', 'Editing', 'Listening'], SN = { Synthesis: 'Sentence synthesis', Editing: 'Editing and proofreading', Listening: 'Listening comprehension' };
  UNITS.forEach(u => { U[u.id] = u; u.q.forEach(([id, q, options, answer, explain, st]) => { Q[id] = { id, q, options, answer, explain, u: u.id, st: st ? u.id + st : '', sx: st ? u.st[st] : null }; }); });
  const F = {}, FU = NEW ? window.ES_FIX || {} : {}; Object.keys(FU).forEach(u => FU[u].forEach(([id, q, why]) => { F[id] = { id, q, why, u }; }));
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
  const SK = KX.key('engstar-v1'), blank = () => ({ u: {}, used: {}, day: null, tests: [], w: {}, wi: 0, miss: {} });
  let S = Object.assign(blank(), KX.ls.get(SK, {})), pushT = 0;
  const save = () => { S.at = Date.now(); KX.ls.set(SK, S); clearTimeout(pushT); pushT = setTimeout(() => KX.quizProgressSave(APP, 'state', S).catch(() => {}), 1500); };
  const taught = u => !!(S.u[u] && S.u[u].t);
  function level(id) {      // n: not taught · l: learning · w: weak · m: mastered
    const u = S.u[id]; if (!u || !u.t) return 'n'; const a = (u.a || []).slice(-10); if (a.length < 4) return 'l';
    const p = a.filter(x => x[0]).length / a.length; if (p < .7) return 'w';
    if (NEW) return a.length >= 10 && p >= .9 && new Set(u.a.filter(x => x[0]).map(x => x[1])).size >= 3 && !learnt(id) && (!FU[id] || u.fx) ? 'm' : 'l';
    return a.length >= 8 && p >= .85 && new Set(a.filter(x => x[0]).map(x => x[1])).size >= 2 ? 'm' : 'l';
  }
  /** A part with a mistake: on how many different days he got everything right since then (0 to 2; null = no open mistake). */
  function learnt(id) { const a = (S.u[id] || {}).a || []; let i = a.length - 1; while (i >= 0 && a[i][0]) i--; if (i < 0) return null; const d = new Set(a.slice(i + 1).map(x => x[1]).filter(x => x > a[i][1])).size; return d >= 3 ? null : { n: d }; }
  const learning = () => UNITS.filter(u => taught(u.id) && learnt(u.id)).sort((a, b) => learnt(a.id).n - learnt(b.id).n || rate(a.id) - rate(b.id)).map(u => u.id);
  const noteFix = (id, ok, round) => { S.used[id] = (S.used[id] || 0) + 1; if (round > 1) return; const u = S.u[F[id].u] = S.u[F[id].u] || {}; (u.a = u.a || []).push([ok ? 1 : 0, TODAY]); u.a = u.a.slice(-24); if (ok) u.fx = (u.fx || 0) + 1;
    S.fm = S.fm || {}; const m = S.fm[id]; if (!ok) S.fm[id] = { d: TODAY, n: 0 }; else if (m && m.d !== TODAY) { m.n++; m.d = TODAY; if (m.n >= 2) delete S.fm[id]; } };
  const rate = id => { const a = ((S.u[id] || {}).a || []).slice(-10); return a.length ? a.filter(x => x[0]).length / a.length : 0; };
  const note = (qid, ok, round) => { S.used[qid] = (S.used[qid] || 0) + 1; if (round > 1) return; const u = S.u[Q[qid].u] = S.u[Q[qid].u] || {}; (u.a = u.a || []).push([ok ? 1 : 0, TODAY]); if (ROTA) { S.miss = S.miss || {}; const m = S.miss[qid]; if (!ok) S.miss[qid] = { d: TODAY, n: 0 }; else if (m && m.d !== TODAY) { m.n++; m.d = TODAY; if (m.n >= 2) delete S.miss[qid]; } } if (u.a.length > 24) u.a = u.a.slice(-24); };
  const LV = { n: ['', 'not yet'], l: ['l', 'learning'], w: ['w', 'needs practice'], m: ['m', 'mastered'] };

  const ROTA = (KX.session() || { kid: {} }).kid.username === 'joshuagao';   // his test follows the lessons, not the weekend
  /** The daily check: how each part went on his last 3 days with English Star (today not counted). */
  function check() {
    const days = [...new Set(UNITS.flatMap(u => ((S.u[u.id] || {}).a || []).map(x => x[1])).filter(d => d < TODAY))].sort().slice(-3), by = {}; let r = 0, n = 0;
    UNITS.forEach(u => { const a = ((S.u[u.id] || {}).a || []).filter(x => days.includes(x[1])); if (!a.length) return; const k = a.filter(x => x[0]).length; by[u.id] = [k, a.length]; r += k; n += a.length; });
    const p = u => by[u][0] / by[u][1], ids = Object.keys(by), weak = ids.filter(u => by[u][1] >= 2 && p(u) < .85 || by[u][0] < by[u][1] && level(u) !== 'm').sort((a, b) => p(a) - p(b)).concat(NEW ? learning() : []).filter((u, i, a) => a.indexOf(u) === i), strong = ids.filter(u => !weak.includes(u) && by[u][1] >= 3 && p(u) >= .9);
    return { days: days.length, r, n, rate: n ? r / n : 0, weak, strong, again: weak.find(u => by[u] && by[u][1] >= 4 && p(u) < .7) || '' };
  }

  /* ---------- today's plan ---------- */
  function nextUnit() {
    if (ROTA) { const c = check(); if (c.again) return c.again; }
    for (const s of STRANDS) { const weak = UNITS.filter(u => u.s === s && level(u.id) === 'w'); if (weak.length >= 3) return weak.sort((a, b) => rate(a.id) - rate(b.id))[0].id; }
    const n = UNITS.find(u => !taught(u.id)); if (n) return n.id;
    return UNITS.slice().sort((a, b) => 'wlm'.indexOf(level(a.id)) - 'wlm'.indexOf(level(b.id)) || rate(a.id) - rate(b.id) || String((S.u[a.id] || {}).t).localeCompare(String((S.u[b.id] || {}).t)))[0].id;
  }
  const weekend = DOW === 6 ? TODAY : DOW === 0 ? add(TODAY, -1) : '';
  const taughtN = () => UNITS.filter(u => taught(u.id)).length;
  const testDue = () => ROTA ? taughtN() >= 3 && (() => { const l = S.tests[S.tests.length - 1]; return !l || taughtN() - (l.u || 0) >= 3 || l.d <= add(TODAY, -21); })() : !!weekend && UNITS.filter(u => taught(u.id)).length >= 3 && !S.tests.some(t => t.week === weekend);
  function today() {
    const d = S.day; if (d && d.d === TODAY) { if (NEW && !d.all) { d.all = true; if (canFix()) d.fix = { st: {} }; save(); } return d; }
    const n = { d: TODAY };
    if (d && d.test && d.test.handed && !d.test.done) n.test = d.test;       // handed in, but the mistakes are not fixed yet
    else if (testDue()) n.test = { week: ROTA ? TODAY : weekend };
    else if (d && d.lesson && !d.lesson.done) n.lesson = d.lesson;           // an unfinished lesson waits for the next day
    else n.lesson = { u: nextUnit(), st: {} };
    if (ROTA) { const c = check(); n.chk = { r: c.r, n: c.n, days: c.days, weak: c.weak.slice(0, 4), strong: c.strong.slice(0, 4) }; if (n.lesson && !n.lesson.st.quiz && !taught(n.lesson.u) && c.n >= 12 && c.rate >= .9 && !c.again) n.lesson.quick = {}; }
    if (!n.test && UNITS.some(u => taught(u.id))) n.review = { st: {} };
    if (NEW) { n.all = true; if (canFix()) n.fix = { st: {} }; }
    S.day = n; save(); return n;
  }
  const canFix = () => UNITS.some(u => taught(u.id) && FU[u.id]);
  const dayDone = () => { const d = S.day; return (!d.fix || !!d.fix.done) && (d.test ? !!d.test.done : !!(d.lesson && d.lesson.done) && (!d.review || !!d.review.done)) && !!d.w; };
  function award(once, step, points, extra) {
    if (!NEW) return KX.submit(APP, { once, points, correct: extra.correct || 0, total: extra.total || 0, detail: Object.assign({ step, dayDone: dayDone() }, extra.detail) });
    // all or nothing: a step is only noted down; the last one of the day brings the 38 points
    const more = step === 'writing' && S.day.paid; KX.submit(APP, { once, points: more ? PTS.extra : 0, correct: extra.correct || 0, total: extra.total || 0, detail: Object.assign({ step, dayDone: false }, more ? { extra: true } : {}, extra.detail) });
    if (dayDone() && !S.day.paid) { S.day.paid = true; save(); KX.submit(APP, { once: `D:${TODAY}`, points: ALL, detail: { step: 'all', dayDone: true, title: 'The whole day' } }); }
  }

  /** The daily check in plain words, kept with the result for the parents. */
  const chkOf = () => { const k = S.day && S.day.chk; return k && k.n ? { check: { r: k.r, n: k.n, weak: k.weak.map(u => U[u].t), strong: k.strong.map(u => U[u].t) } } : {}; };
  const learnOf = () => NEW ? { learning: learning().slice(0, 6).map(u => [U[u].t, learnt(u).n]) } : {};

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
    const due = ROTA ? Object.keys(S.miss || {}).filter(q => Q[q] && !Q[q].st && S.miss[q].d < TODAY).sort((a, b) => S.miss[a].d.localeCompare(S.miss[b].d)).slice(0, n > 10 ? 6 : 3) : [], wk = ROTA && S.day.chk ? S.day.chk.weak : [], wr = u => wk.includes(u) ? wk.indexOf(u) : 9;      // the questions he missed, then the weak parts of the daily check
    const hard = pool.filter(u => level(u) !== 'm' || wk.includes(u)).sort((a, b) => wr(a) - wr(b) || 'wl'.indexOf(level(a)) - 'wl'.indexOf(level(b)) || rate(a) - rate(b)), last = u => ((S.u[u].a || []).slice(-1)[0] || ['', ''])[1], easy = shuffle(pool.filter(u => level(u) === 'm' && !wk.includes(u))); if (NEW) easy.sort((a, b) => last(a).localeCompare(last(b)));   // known well: the one not seen for the longest time
     const out = due.slice();
    const take = (list, k) => { list = list.slice(); let guard = 0; while (k > 0 && list.length && guard++ < 200) { const u = list.shift(), a = some(u, Math.min(k, U[u].s === 'Listening' || Object.keys(U[u].st).length ? 3 : 2), out); if (a.length) { out.push(...a); k -= a.length; list.push(u); } } return k; };
    const e = easy.length ? Math.round(n * .3) : 0; const left = take(hard, Math.max(0, n - e - due.length)); take(easy, e + left); if (out.length < n) take(hard, n - out.length); return bySt(out);
  }

  /** Sentences to find and fix: missed ones of earlier days (2 at most), then parts he still learns, today's part, then known ones. One sentence a part, then a second. */
  function pickFix(n) {
    const due = Object.keys(S.fm || {}).filter(i => F[i] && S.fm[i].d < TODAY).slice(0, 2), on = UNITS.filter(u => taught(u.id) && FU[u.id]).map(u => u.id), ln = learning(), td = S.day.lesson && S.day.lesson.done ? S.day.lesson.u : '', rank = u => ln.includes(u) ? 0 : u === td ? 1 : level(u) !== 'm' ? 2 : 3;
    const list = shuffle(on).sort((a, b) => rank(a) - rank(b)), out = due.slice(); let two = due.some(i => twice(i)) ? 1 : 0, g = 0;
    while (out.length < n && g++ < 8) for (const u of list) { if (out.length >= n) break; if (g === 1 && due.some(i => F[i].u === u)) continue; let a = least(FU[u].map(x => x[0]).filter(i => !out.includes(i))); if (!two && out.length >= 3) { const t = a.find(twice); if (t) a = [t]; } else if (two) a = a.filter(i => !twice(i)).concat(a.filter(twice)); if (a.length) { out.push(a[0]); if (twice(a[0])) two++; } }
    return out;
  }
  const twice = i => F[i].q.split('{').length > 2;
  const likeFix = (bad, used) => { const out = []; bad.forEach(i => { const a = least(FU[F[i].u].map(x => x[0]).filter(j => j !== i && !used.includes(j) && !out.includes(j))); if (a.length) out.push(a[0]); }); return out; };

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
  function party(text, pts, again) { if (NEW && S.day.all && pts !== 0) { const l = leftToday(); pts = S.day.cheered ? pts === PTS.extra && S.day.paid ? PTS.extra : 0 : S.day.paid ? ALL : 0; if (pts === ALL) { S.day.cheered = true; save(); } else if (l.length) { const x = mk('div'); if (again) x.append(again); x.append(mk('p', '', `Still to do for your ${ALL} points: ${l.join(', ')}.`)); again = x; } } const c = mk('div', 'celebrate'); c.append(mk('div', 'big', '🎉'), mk('h2', '', text)); if (pts) c.append(mk('div', 'score', `+${pts} points`)); if (again) c.append(again); const r = mk('div', 'row'); r.style.justifyContent = 'center'; r.style.marginTop = '12px'; r.append(btn('Back to today ▶', 'big green', home)); c.appendChild(r); root.appendChild(c); c.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  function teach(u) { const w = mk('div'); u.c.forEach(([t, lines, eg]) => { const c = mk('section', 'card es-teach'); c.append(mk('h2', '', t)); lines.forEach(l => { const p = mk('p'); p.appendChild(fmt(l)); c.appendChild(p); }); if (eg && eg.length) { const e = mk('ul', 'es-eg'); eg.forEach(x => { const i = mk('li'); i.appendChild(fmt(x)); e.appendChild(i); }); c.appendChild(e); } w.appendChild(c); }); return w; }

  /** What is still missing today (Joshua: all of it, or no points). */
  const leftToday = () => { const d = S.day, l = []; if (d.test && !d.test.done) l.push('the test'); if (d.lesson && !d.lesson.done) l.push('the lesson'); if (d.review && !d.review.done) l.push('the review'); if (d.fix && !d.fix.done) l.push('Find and fix'); if (!d.w) l.push('one writing step'); return l; };

  function home() {
    const d = today(); if (wr) { wr.close(); wr = null; } clearInterval(tick); root.replaceChildren(); scrollTo(0, 0);
    const h = mk('header', 'hero'), hl = mk('div'); hl.append(mk('h1', '', '⭐ Daily English Star'), mk('p', 'muted', `Hi ${session.kid.display_name.split(' ')[0]}! Learn a little English every day.`)); const m = UNITS.filter(u => level(u.id) === 'm').length;
    const lb = mk('div', 'levelbox'); lb.append(mk('span', 'small muted', 'Mastered'), mk('b', '', `${m} / ${UNITS.length}`)); h.append(hl, lb); root.appendChild(h);
    const c = mk('section', 'card'); c.appendChild(mk('h2', '', dayDone() ? '✓ All done for today. Well done!' : 'Today'));
    const row = (i, t, s, ok, label, fn, pts) => { const r = mk('div', 'es-row' + (ok ? ' ok' : '')), x = mk('div'); x.append(mk('b', '', t), mk('small', '', s)); r.append(mk('span', 'i', ok ? '✓' : i), x); if (ok) { const g = mk('div', 'row'); if (!NEW) g.append(mk('span', 'pt', `+${pts}`)); if (fn) g.append(btn('Look again', 'ghost small', fn)); r.appendChild(g); } else r.appendChild(btn(label, '', fn)); c.appendChild(r); };
    if (d.test) row('⏱️', 'Weekly revision test', `${TEST_MIN} minutes · mostly the parts you are still learning${NEW ? '' : ` · up to ${PTS.test} points`}`, d.test.done, d.test.handed ? 'Fix my mistakes ▶' : d.test.keys ? 'Continue ▶' : 'Start ▶', testPage, d.test.points);
    if (d.lesson) { const u = U[d.lesson.u]; row('📘', `Lesson: ${u.t}`, `${SN[u.s] || u.s} · Primary ${u.lv.slice(1)}${taught(u.id) && !d.lesson.done && !d.lesson.st.quiz ? ' · let’s learn it again' : d.lesson.quick && !d.lesson.quick.end && !d.lesson.done ? ' · with a quick check first' : ''}${NEW ? '' : ` · ${PTS.lesson} points`}`, d.lesson.done, d.lesson.st.quiz ? 'Continue ▶' : 'Start ▶', lessonPage, PTS.lesson); }
    if (d.review) row('🔁', 'Mixed review', `${N_REVIEW} questions from earlier lessons${NEW ? '' : ` · ${PTS.review} points`}`, d.review.done, d.review.st.quiz ? 'Continue ▶' : 'Start ▶', reviewPage, PTS.review);
    if (d.fix) row('🔍', 'Find and fix', `${N_FIX} sentences with a mistake · tap the wrong word and type the right one`, d.fix.done, d.fix.st.list ? 'Continue ▶' : 'Start ▶', d.fix.done ? null : fixPage, 0);
    const w = mission(), ws = wstep(w); if (NEW && d.w && !d.paid) row('✍️', 'Writing', 'Today’s writing step is done.', true, '', null, 0);
    else row('✍️', `Writing: ${w.t}`, `${['Step 1: read two model compositions aloud', 'Step 2: plan and write', 'Step 3: type it again with the corrections'][ws]}${NEW && !d.w ? '' : ` · ${d.w ? PTS.extra : PTS.writing} points`}`, false, d.w ? 'Next step ▶' : 'Start ▶', () => writePage(w)); if (d.w && !(NEW && !d.paid)) c.lastChild.querySelector('small').textContent += ' · today’s writing is done, this is extra';
    if (NEW) { const l = leftToday(), x = mk('div', 'es-all' + (l.length ? '' : ' ok')); x.append(mk('b', '', l.length ? `Finish everything to get ${ALL} points` : `You finished everything: +${ALL} points`)); if (l.length) x.append(mk('span', '', `If one part is not finished today, there are no points. Still to do: ${l.join(', ')}.`)); c.querySelector('h2').after(x); }
    if (d.chk && d.chk.n) { const k = d.chk, x = mk('div', 'es-chk'), li = (i, t, a) => { if (!a.length) return; const p = mk('p'); p.append(mk('b', '', `${i} ${t}`), mk('span', '', a.map(u => U[u].t).join(' · '))); x.append(p); }; x.append(mk('b', 't', `Your check today: ${k.r} of ${k.n} right on your last ${k.days} ${k.days === 1 ? 'day' : 'days'}`)); li('💪', 'Going well', k.strong); li('🎯', 'Practise first', k.weak); { const ln = NEW ? learning().slice(0, 6) : []; if (ln.length) { const u = mk('ul', 'es-learn'); ln.forEach(i => { const e = mk('li', '', U[i].t); e.append(mk('span', '', `${learnt(i).n} of 3 days right`)); u.append(e); }); const p = mk('p'); p.append(mk('b', '', '🔁 These come back with new questions until you know them well')); x.append(p, u); } } if (d.lesson && !taught(d.lesson.u)) li('🌱', 'New today', [d.lesson.u]); if (!k.weak.length) x.append(mk('p', '', 'No weak part right now. So we go on to new things.')); c.querySelector('h2').after(x); }
    root.appendChild(c);
    if (!d.test) root.appendChild(mk('p', 'muted small', ROTA ? 'Tuesday, Thursday and Saturday are your English Star days. After every 3 lessons there is a ' + TEST_MIN + '-minute revision test instead of the lesson.' : 'Every Saturday there is a 35-minute revision test (Sunday if you miss it). It starts after your first 3 lessons.'));
    const p = mk('section', 'card'); p.append(mk('h2', '', 'My English map'), mk('p', 'muted small', 'Green: mastered · Yellow: learning · Red: needs practice, it will come back in your lessons. Tap a part you have learnt to read it again or practise.'));
    STRANDS.forEach(s => { const b = mk('div', 'es-strand'), us = UNITS.filter(u => u.s === s); b.appendChild(mk('h3', '', `${SN[s] || s} · ${us.filter(u => level(u.id) === 'm').length} of ${us.length} mastered`)); const g = mk('div', 'es-chips');
      us.forEach(u => { const l = level(u.id), e = mk(l === 'n' ? 'span' : 'button', 'es-chip ' + LV[l][0], `${l === 'm' ? '⭐ ' : ''}${u.t}`); e.title = LV[l][1]; if (l !== 'n') { e.type = 'button'; e.setAttribute('aria-label', `${u.t}: ${LV[l][1]}`); e.onclick = () => partPage(u); } g.appendChild(e); }); b.appendChild(g); p.appendChild(b); });
    root.appendChild(p);
    const past = Object.keys(S.w).filter(k => S.w[k].c); if (past.length) { const x = mk('section', 'card'); x.append(mk('h2', '', 'My compositions')); const g = mk('div', 'es-chips'); g.style.marginTop = '10px'; past.reverse().forEach(k => { const w2 = byKey(k), e = mk('button', 'es-chip m', w2.t); e.type = 'button'; e.onclick = () => writePage(w2); g.appendChild(e); }); x.appendChild(g); root.appendChild(x); }
    if (S.tests.length) { const x = mk('section', 'card'); x.append(mk('h2', '', 'My tests')); S.tests.slice(-8).reverse().forEach(t => x.append(mk('p', '', `${t.d}: ${t.right} of ${t.n} right`))); root.appendChild(x); }
  }

  function lessonPage() {
    const l = S.day.lesson, u = U[l.u]; page(u.t, `${SN[u.s] || u.s} · Primary ${u.lv.slice(1)}`); const c = teach(u), box = mk('div');
    if (l.quick && !l.quick.end) return quickCheck(l, u);
    const go = () => { box.replaceChildren(); quiz(box, l.st, () => some(u.id, N_LESSON), r => {
      S.u[u.id] = Object.assign(S.u[u.id] || {}, { t: TODAY }); l.done = true; const p = r.firstRight / r.firstTotal, w = p >= .8 ? 'Got it!' : p >= .6 ? 'Nearly there' : 'Needs more practice'; save();
      award(`L:${TODAY}`, 'lesson', PTS.lesson, { correct: r.firstRight, total: r.firstTotal, detail: { unit: u.id, title: u.t, strand: u.s, level: u.lv, tries: r.tries, rating: w, ...(l.skip ? { skipped: U[l.skip].t } : {}), ...chkOf(), ...learnOf() } });
      party(`${w}${w.endsWith('!') ? '' : '.'} ${r.firstRight} of ${r.firstTotal} right on the first try.`, PTS.lesson, mk('p', '', p >= .8 ? 'This part will come back now and then. Get it right on another day to master it.' : 'No problem. This part will come back in your reviews until you master it.')); }); };
    if (l.st.quiz) { const d = mk('details'); d.append(mk('summary', 'btn ghost small', '📘 Read the lesson again'), c); root.append(d, box); box.style.marginTop = '14px'; go(); }
    else { root.append(c, box); const b = btn('I understand. Start the questions ▶', 'big'); b.onclick = () => { go(); scrollTo(0, box.getBoundingClientRect().top + scrollY - 70); }; box.style.marginTop = '16px'; box.appendChild(b); }
  }
  /** Things go very well: 5 questions of the new part before it is taught. All right at the first try = he knows it already, and the next part becomes today's lesson. */
  function quickCheck(l, u) {
    const q = l.quick, box = mk('div'), c = mk('section', 'card es-teach'); q.st = q.st || {};
    const go = () => { box.replaceChildren(); KXQuiz.mount(box, { st: q.st, save, mcq: Q, max: 1, pick: () => some(u.id, 5), like: () => [], fmt, extra, onAnswer: note, onPass: r => {
      q.end = r.firstRight === r.firstTotal ? 'known' : 'learn'; const s = S.u[u.id] = S.u[u.id] || {}; box.replaceChildren(); const m = mk('section', 'card');
      if (q.end === 'known') { s.t = TODAY; const nu = nextUnit(); l.skip = u.id; l.u = nu; l.st = {}; l.quick = { end: 'known' }; save(); m.append(mk('h2', '', 'You know this part already! 🎉'), mk('p', '', `${r.firstRight} of ${r.firstTotal} right. It goes into your reviews, and today you learn something newer: ${U[nu].t}.`)); }
      else { save(); m.append(mk('h2', '', 'Good to know!'), mk('p', '', `${r.firstRight} of ${r.firstTotal} right. Now read the lesson. It shows you how the other ones work.`)); }
      m.append(btn('Go to the lesson ▶', 'big green', lessonPage)); root.replaceChildren(root.firstChild, m); scrollTo(0, 0); } }); };
    if (q.st.quiz) { root.append(box); return go(); }
    c.append(mk('h2', '', 'Quick check first'), mk('p', '', 'Your last days went very well. So here are 5 questions from a new part, before the lesson. If you get all 5 right, you may skip this lesson and learn the next part.'), mk('p', 'muted', 'It is new, so it is fine if you do not know it yet. Nothing is lost.'), btn('Start the 5 questions ▶', 'big', () => { c.remove(); go(); })); root.append(c, box);
  }
  function reviewPage() {
    const l = S.day.review; page('Mixed review', 'Questions from the parts you have learnt'); const box = mk('div'); root.appendChild(box);
    quiz(box, l.st, () => mix(N_REVIEW), r => { l.done = true; save(); award(`R:${TODAY}`, 'review', PTS.review, { correct: r.firstRight, total: r.firstTotal, detail: { title: 'Mixed review', tries: r.tries, ...chkOf(), ...learnOf() } }); party(`${r.firstRight} of ${r.firstTotal} right on the first try!`, PTS.review); });
  }
  function fixPage() {
    const f = S.day.fix; page('Find and fix', 'Tap the wrong word, then type the right one'); const box = mk('div'); root.appendChild(box); if (f.done) return home();
    ESFix.mount(box, { st: f.st, save, ids: () => pickFix(N_FIX), like: likeFix, get: id => ({ q: F[id].q, why: F[id].why, part: U[F[id].u].t }), onAnswer: noteFix, onPass: r => {
      f.done = true; save(); const missed = r.items.slice(0, r.total).filter(x => !x[1]).map(([id]) => [ESFix.plain(F[id].q), ESFix.fixed(F[id].q)]);
      award(`F:${TODAY}`, 'fix', 0, { correct: r.right, total: r.total, detail: { title: 'Find and fix', tries: r.tries, missed, ...learnOf() } });
      party(`${r.right} of ${r.total} fixed at the first try!`, 1); } });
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
    const c = mk('section', 'card'); c.append(mk('h2', '', t.done ? `${t.right} of ${t.n} right${NEW ? '' : ` · +${t.points} points`}` : `${t.right} of ${t.n} right. ${NEW ? 'Fix your mistakes to finish the test' : `Fix your mistakes to get your +${t.points} points`}`), mk('p', 'muted', 'How each part went:')); const g = mk('div', 'es-chips'); Object.keys(t.by).forEach(u => { const [a, b] = t.by[u]; g.appendChild(mk('span', 'es-chip ' + (a / b >= .85 ? 'm' : a / b >= .7 ? 'l' : 'w'), `${U[u].t}: ${a} of ${b}`)); }); c.appendChild(g); root.appendChild(c);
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
    const x = S.w[w.key] = S.w[w.key] || {}; if (x[k]) return false; x[k] = TODAY; wp = S.day.w ? PTS.extra : PTS.writing; if (NEW && S.day.w && !S.day.paid) wp = 0; S.day.w = true; save(); const i = 'abc'.indexOf(k);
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
      onDraft: (fb, n, st) => { if (fb.on_task && wdone(w, 'b', { score: KXWriting.total(fb), text: st.v[n - 1].text.slice(0, 2500) })) { const m = mk('div', 'note ok', `✓ ${NEW && !S.day.paid ? 'Your writing step is done.' : NEW ? 'Well done!' : `+${wp} points for writing.`} You can type your new version now, or tomorrow.`); box.prepend(m); } },
      onPass: (fb, n, st) => { wdone(w, 'b', { score: KXWriting.total(st.v[0].fb) }); if (wdone(w, 'c', { score: KXWriting.total(fb), first: KXWriting.total(st.v[0].fb), versions: n, text: st.v[n - 1].text.slice(0, 2500) })) party('Your composition is finished!', wp); } });
  }

  document.getElementById('demo').hidden = KX.LIVE; root.appendChild(mk('p', 'muted', '⏳ Opening your lessons…'));
  KX.quizProgress(APP, 'state').catch(() => null).then(d => { if (d && d.u && (d.at || 0) > (S.at || 0)) { S = Object.assign(blank(), d); KX.ls.set(SK, S); } home(); });
  if (!KX.LIVE) window.__es = { get S() { return S; }, F, learnt, learning, pickFix, home, check, Q, U, mix, some, like, level };
})();
