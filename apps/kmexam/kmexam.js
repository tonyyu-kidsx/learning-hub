'use strict';
/* 孔明 Exam Papers — practice papers (Maths P3, English P2-P3, Higher Chinese P2), all multiple choice.
 * The plan says which paper is due (every Tuesday and Friday, subjects in turn; may be done early) → answer every question (one at a time, can go back) → hand in → score + review of mistakes.
 * A paper scored 92% or more is "mastered": it is locked and needs the parent PIN to be done again.
 * Points: round(score ÷ 10 × 1.5) (0–15; raised by 50% on 24 Dec 2026), once per paper per day, added to the day's total like every other app.
 * Hints (26 Dec 2026): the teacher shows the method, never the answer; a question with a hint comes back as a new one until no hint is needed.
 * With mistakes or hints, the points wait until the retry list is finished (26 Dec 2026), and no other paper can be opened before that.
 * The retry list gives 1 point for every 4 right answers, 3 at most, never more than 15 together with the paper.
 * Weak points first (30 Dec 2026): before a new paper, 5 new questions like the ones he missed in his last 3 papers (warm-up, once a day, up to 2 points).
 *   A missed question is over when a new one like it was right on 2 days. The new paper then brings the new things.
 * Papers: papers/index.js sets window.EXAM_INDEX; papers/<id>.js call EXAM_PAPER({...}). */
(function () {
  const APP = 'kmexam', PASS = 92, PIN = '2356';
  const HUB = KX.requireApp(APP);
  if (!HUB) return;
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  $('#demo').hidden = KX.LIVE;

  const SUBJECTS = [
    { id: 'maths', level: 'Primary 3', name: 'Maths' },
    { id: 'english', level: 'Primary 2–3', name: 'English' },
    { id: 'hcl', level: 'Primary 2', name: 'Higher Chinese', zh: '高级华文' },
    { id: 'science', level: 'Primary 3', name: 'Science' },
  ];
  const KEYS = window.KXKeys = ['(1)', '(2)', '(3)', '(4)'], FIGS = window.EXAM_FIGS || {}; let sub = null;      // options are numbered as in primary school papers
  const figOf = (id, i) => KXBook.fig((FIGS[id] || {})[i]);
  KXBook.watch(document.body, () => sub === 'maths' ? {} : sub === 'science' ? { science: true } : { tables: true });
  /** The text of a question: a bar graph described in words is drawn as a real graph. */
  const passageEl = x => { const w = document.createElement('div'), gr = KXBook.graphOf(x); w.innerHTML = `<h3>${esc(x.title || '')}</h3>`; const f = gr && KXBook.fig(gr); if (f) { w.appendChild(f); return w; } x.text.split(/\n\s*\n/).forEach(t => { const p = document.createElement('p'); p.textContent = t; w.appendChild(p); }); return w; };
  const INDEX = window.EXAM_INDEX || [];
  const KEY = KX.key(APP + '-v1');
  const St = Object.assign({ papers: {}, drafts: {} }, KX.ls.get(KEY, {}));
  // every unfinished paper with at least 2 answers is kept (one per paper); a handed-in paper keeps a "none" mark
  if (St.draft) { if (St.draft.id) St.drafts[St.draft.id] = St.draft; delete St.draft; }
  const answered = d => (d && d.a ? d.a.filter(x => x != null).length : 0);
  const verOf = id => (INDEX.find(p => p.id === id) || {}).v;
  const draftOf = id => { const d = St.drafts[id]; return d && !d.none && (answered(d) >= MIN_KEEP || Object.keys(d.h || {}).length) && d.v === verOf(id) ? d : null; };     // answers to an older version of the paper do not fit the new questions
  const save = () => KX.ls.set(KEY, St);
  const rec = id => St.papers[id] || (St.papers[id] = { best: 0, tries: 0, days: {} });
  const mastered = id => rec(id).best >= PASS;
  const today = () => KX.dayKey();
  const MIN_KEEP = 2;     // an unfinished paper is kept once it has at least 2 answers

  /* ---------- home ---------- */
  /* 西瓜老师 in the corner (askteacher.js): the question on the screen; when she has shown the way to do it, it counts as a hint */
  const passText = (id, from) => { const p = id && ((window.__exPapers[from || (P && P.id)] || {}).passages || []).find(x => x.id === id); return p ? `${p.title || ''}\n${p.text || ''}` : ''; }, askQ = (e, f) => { e.dataset.ask = 1; e.kxask = f; };
  const askD = (x, open, picked, from) => ({ q: x.q, options: x.options, correct: x.options[x.answer], picked: picked == null ? '' : x.options[picked], open, notes: passText(x.passage, from) });
  window.KXAskCtx = () => { const S = SUBJECTS.find(s => s.id === sub), on = P && !$('#exam').hidden; return { subject: S ? `${S.level} ${S.name}` : '', topic: on ? P.title : '', year: S ? S.level : '', others: on ? P.questions.filter((_, i) => i !== cur).map(q => ({ q: q.q, correct: q.options[q.answer] })) : undefined, hint: on || !$('#fix').hidden ? 'When I show you how to do a question, it counts as a hint.' : '' }; };
  function show(id) { ['home', 'exam', 'result', 'fix'].forEach(x => { $('#' + x).hidden = x !== id; }); scrollTo(0, 0); }
  function renderHome() {
    show('home'); sub = null;
    const all = INDEX.length, done = INDEX.filter(p => mastered(p.id)).length;
    $('#statBox').innerHTML = `<b>${done} / ${all}</b><span class="small muted">papers mastered</span>`;
    renderPlan(); renderWarm();
    const box = $('#papers'); box.innerHTML = '';
    const planned = new Set(coming().map(x => x.paper));     // these are in the plan above
    const list = INDEX.filter(p => !planned.has(p.id) && (rec(p.id).tries || draftOf(p.id) || fixLeft(p.id)));
    $('#oldHead').hidden = !list.length;
    list.forEach(p => {
      const r = rec(p.id), m = mastered(p.id);
      const b = document.createElement('button'); b.type = 'button';
      b.className = 'paper' + (m ? ' mastered' : r.tries ? ' tried' : '');
      const draft = draftOf(p.id);
      b.innerHTML = `${m ? '<span class="lock" aria-hidden="true"></span>' : ''}<span class="num">${esc(subj(p.subject).name)} · Paper ${+p.id.slice(-2)} · ${p.count} questions</span>
        <h3>${esc(p.title)}</h3><span class="tp">${esc((p.topics || []).join(' · '))}</span>
        <span class="st">${m ? `Mastered · best ${r.best}%` : r.tries ? `Best ${r.best}% · try for ${PASS}%` : 'Not tried yet'}</span>
        <span class="go">${m ? 'A parent can unlock a retake' : draft ? `Continue (${answered(draft)} answered)` : 'Start'}</span>${fixLeft(p.id) ? `<span class="fixtag">Retry list: ${fixLeft(p.id)} question${fixLeft(p.id) > 1 ? 's' : ''} to do</span>` : ''}`;
      b.onclick = () => (fixLeft(p.id) ? openFix(p.id) : m ? askPin(p) : open(p.id));
      box.appendChild(b);
    });
  }

  /* ---------- the plan: one paper every Tuesday and Friday, subjects in turn; the parent can change it (supabase update_42) ---------- */
  const PKEY = KX.key(APP + '-plan'), subj = id => SUBJECTS.find(s => s.id === id) || SUBJECTS[0];
  let PLAN = KX.ls.get(PKEY, []), planLoaded = false;
  const nice = d => new Date(d + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const coming = () => PLAN.filter(x => x.due >= today() && !x.done).slice(0, 3);      // the next papers; a paper done early leaves this list
  const openRow = paper => PLAN.find(x => x.paper === paper && x.due >= today() && !x.done);
  async function loadPlan() { try { const p = await KX.examPlan(); if (Array.isArray(p)) { PLAN = p; KX.ls.set(PKEY, p); } } catch (e) { /* offline: the plan kept on this computer */ } planLoaded = true; if (!$('#home').hidden) renderHome(); }
  function renderPlan() {
    const c = $('#plan'); c.innerHTML = '<h2>Due next</h2>';
    const now = coming(), past = PLAN.filter(x => x.due < today() || x.done).reverse().slice(0, 6);
    if (!now.length) c.insertAdjacentHTML('beforeend', `<p class="muted">${planLoaded ? 'No paper is scheduled.' : 'Loading your papers…'}</p>`);
    const first = now.find(x => !x.done);
    now.concat(past).forEach(x => {
      const p = INDEX.find(q => q.id === x.paper) || { title: x.paper, topics: [], count: '' }, S = subj(x.subject), old = x.due < today() || x.done, dr = draftOf(x.paper), f = fixLeft(x.paper);
      if (old && x === past[0]) c.insertAdjacentHTML('beforeend', '<h3 class="planpast">Done and earlier</h3>');
      const r = document.createElement('div'); r.className = 'due' + (x.due === today() && !x.done ? ' isnow' : '');
      r.innerHTML = `<div class="d"><b>${nice(x.due)}</b><small>${x.done ? (x.due > today() ? 'done early' : '') : x.due === today() ? 'due today' : old ? '' : 'coming up'}</small></div>
        <div class="t"><b lang="${x.subject === 'hcl' ? 'zh-CN' : 'en'}">${esc(S.name)}${S.zh ? ' ' + S.zh : ''}: ${esc(p.title)}</b><small>${esc((p.topics || []).join(' · '))}${p.count ? ` · ${p.count} questions` : ''}</small></div><div class="a"></div>`;
      const a = r.querySelector('.a');
      if (!x.done && f) a.appendChild(btnEl(`Finish the retry list (${f} left)`, '', () => openFix(x.paper)));
      else if (x.done) a.insertAdjacentHTML('beforeend', `<span class="tag ok">${Math.round(x.score)}% · +${x.points}</span>`); else if (old) a.insertAdjacentHTML('beforeend', '<span class="tag no">Missed</span>');
      else { if (x.score != null) a.insertAdjacentHTML('beforeend', `<span class="tag no">${Math.round(x.score)}%, try again</span>`); a.appendChild(btnEl(dr ? `Continue (${answered(dr)} answered)` : 'Start', x === first ? '' : 'ghost', () => open(x.paper, mastered(x.paper)))); }
      if (x.done && f) a.appendChild(btnEl(`Retry list (${f} left)`, 'small', () => openFix(x.paper)));
      c.appendChild(r);
    });
  }

  /* ---------- dialogs ---------- */
  function modal(html, buttons, onOpen) {
    $('#modalBox').innerHTML = html;
    const row = document.createElement('div'); row.className = 'row';
    buttons.forEach(([t, fn, cls]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + (cls || ''); b.textContent = t; b.onclick = fn; row.appendChild(b); });
    $('#modalBox').appendChild(row); $('#modal').hidden = false;
    (onOpen || (() => row.querySelector('button').focus()))();
  }
  const closeModal = () => { $('#modal').hidden = true; };
  function askPin(p) {
    const tryPin = () => {
      const v = $('#pin').value.trim();
      if (v === PIN) { closeModal(); open(p.id, true); }
      else { $('#pinErr').textContent = 'That PIN is not right.'; $('#pin').select(); }
    };
    modal(`<h3>Paper mastered</h3><p class="muted">You already scored ${rec(p.id).best}% on “${esc(p.title)}”. A parent can type the PIN to unlock a retake.</p>
      <input id="pin" type="password" inputmode="numeric" maxlength="8" autocomplete="off" aria-label="Parent PIN"><div class="err" id="pinErr"></div>`,
      [['Unlock', tryPin], ['Cancel', closeModal, 'ghost']], () => { const i = $('#pin'); i.focus(); i.onkeydown = e => { if (e.key === 'Enter') tryPin(); }; });
  }

  /* ---------- loading a paper ---------- */
  function load(id) {
    if (window.__exPapers[id]) return Promise.resolve(window.__exPapers[id]);
    return new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = `papers/${id}.js?v=${(INDEX.find(p => p.id === id) || {}).v || 1}`;
      s.onload = () => (window.__exPapers[id] ? res(window.__exPapers[id]) : rej(new Error('empty')));
      s.onerror = rej; document.head.appendChild(s);
    });
  }

  /* ---------- hints: the teacher shows how to do this kind of question with another example, never the answer.
   * A question with a hint comes back in the retry list as a new question, until he can do it without a hint. ---------- */
  const LEVEL = s => ['maths', 'science'].includes(s) ? 'Singapore Primary 3' : s === 'english' ? 'Singapore Primary 2 to 3' : 'Singapore Primary 2';
  /** H: where the hint of this question is kept ({ c: explanations, n: 1 = a hint was used }); keep(): save it; used(): the first explanation has come. */
  function hintBox(box, { q, subject, H, keep, used }) {
    const zh = subject === 'hcl', { bt, coach, mk } = window.KXCoach; box.replaceChildren();
    const shut = () => box.replaceChildren(bt(H.n ? (zh ? '再看提示' : 'Hint (shown before)') : (zh ? '提示' : 'Hint'), 'ghost small hintbtn', go));
    function go() {
      const C = H.c || (H.c = { r: [] }), p = mk('div', 'hintbox'), b = mk('div'); if (window.KXTrace) KXTrace.help(); C.ok = false; box.replaceChildren(p); p.appendChild(b);
      const pas = q.passage && ((window.__exPapers[q.from || (P && P.id)] || {}).passages || []).find(x => x.id === q.passage);
      coach(b, C, { zh, strict: false, okText: zh ? '懂了，自己做' : 'I understand. I will do it myself', onOk: shut, keep: () => { if (C.r.length && !H.n) { H.n = 1; used(); } keep(); },
        req: () => ({ mode: 'question', who: 'p3', lang: zh ? 'zh' : '', subject: SUBJECTS.find(s => s.id === subject).name, topic: q.section || '', year: LEVEL(subject), notes: pas ? `${pas.title || ''}\n${pas.text}` : '', question: q.q, options: q.options, correct: q.options[q.answer], avoid: [q.q] }) });
      p.appendChild(bt(zh ? '关闭' : 'Close', 'ghost small', shut));
    }
    shut();
  }
  const slimH = H => Object.fromEntries(Object.entries(H).filter(([, h]) => h.n).map(([k, h]) => [k, { n: 1, c: h.c && { r: h.c.r.slice(-1), ok: true } }]));

  /* ---------- doing a paper ---------- */
  let P = null, A = [], HN = {}, cur = 0, retake = false, t0 = 0;
  async function open(id, unlocked) {
    const due = INDEX.find(p => fixLeft(p.id));      // the retry list of an earlier paper comes first
    if (due) return modal(`<h3>First, your retry list</h3><p class="muted">You still have ${fixLeft(due.id)} question${fixLeft(due.id) > 1 ? 's' : ''} to do from “${esc(due.title)}”. Finish them, then you can start a new paper.</p>`, [['Start my retry list', () => { closeModal(); openFix(due.id); }], ['Not now', closeModal, 'ghost']]);
    if (!draftOf(id) && warmNeed(id)) return modal(`<h3>First, your weak points</h3><p class="muted">Here are ${warmN()} new questions like the ones you missed in your last papers. They take about 5 minutes. Then you start the new paper.</p>`, [['Start', () => { closeModal(); openWarm(id); }], ['Not now', closeModal, 'ghost']]);
    let paper;
    try { paper = await load(id); } catch (e) { return modal('<h3>Can’t open this paper</h3><p class="muted">Check the internet and try again.</p>', [['OK', closeModal]]); }
    P = paper; sub = P.subject; retake = !!unlocked;
    const d0 = draftOf(id), d = d0 && d0.n === P.questions.length ? d0 : null;
    A = d ? d.a.slice() : Array(P.questions.length).fill(null);
    HN = d && d.h ? JSON.parse(JSON.stringify(d.h)) : {}; cur = d ? d.cur : 0; t0 = Date.now() - (d ? d.ms : 0);
    const S = SUBJECTS.find(s => s.id === P.subject) || SUBJECTS[0];
    $('#exSubject').textContent = `${S.level} ${S.zh ? '高级华文 Higher Chinese' : S.name === 'Maths' ? 'Mathematics' : S.name} · Practice Paper ${+P.id.slice(-2)}`;
    $('#exTitle').textContent = P.title;
    show('exam'); drawDots(); drawQ();
  }
  let draftT = 0;
  const pushDraft = () => { clearTimeout(draftT); if (KX.quizProgressSave) draftT = setTimeout(() => KX.quizProgressSave(APP, 'drafts', St.drafts).catch(() => {}), 1000); };
  function keepDraft() {
    if (A.filter(x => x != null).length < MIN_KEEP && !Object.values(HN).some(h => h.n)) return;     // just looking: nothing to keep yet
    St.drafts[P.id] = { id: P.id, v: verOf(P.id), n: P.questions.length, a: A.slice(), h: slimH(HN), cur, ms: Date.now() - t0, at: Date.now() }; save(); pushDraft();
  }
  function drawDots() {
    const box = $('#dots'); box.innerHTML = '';
    A.forEach((a, i) => {
      const d = document.createElement('button'); d.type = 'button'; d.className = 'dot' + (a != null ? ' ans' : '') + (i === cur ? ' cur' : '') + (HN[i] && HN[i].n ? ' hinted' : '');
      d.textContent = i + 1; d.setAttribute('aria-label', `Question ${i + 1}${a != null ? ', answered' : ''}${HN[i] && HN[i].n ? ', hint used' : ''}`);
      d.onclick = () => { cur = i; drawQ(); };
      box.appendChild(d);
    });
    const n = A.filter(a => a != null).length;
    $('#exCount').textContent = `${n} / ${A.length} answered`;
    $('#exBar').style.width = `${n / A.length * 100}%`;
  }
  function drawQ() {
    const q = P.questions[cur];
    const pass = q.passage && (P.passages || []).find(x => x.id === q.passage);
    const pb = $('#passage');
    if (pass) { pb.hidden = false; pb.replaceChildren(passageEl(pass)); }
    else pb.hidden = true;
    $('#qSection').textContent = q.section || '';
    $('#qText').innerHTML = `<span class="num">${cur + 1}</span>`; $('#qText').append(q.q); const fg = figOf(P.id, cur); $('#qFig').replaceChildren(...(fg ? [fg] : []));
    $('#qText').lang = P.subject === 'hcl' ? 'zh-CN' : 'en';
    const box = $('#opts'); box.innerHTML = '';
    q.options.forEach((o, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(A[cur] === i));
      b.innerHTML = `<span class="k">${KEYS[i]}</span><span>${esc(o)}</span>`;
      b.onclick = () => {
        A[cur] = i; keepDraft(); drawDots();
        [...box.children].forEach((c, j) => c.setAttribute('aria-checked', String(j === i)));
        if (cur < A.length - 1) { const at = cur; setTimeout(() => { if (cur === at && !$('#exam').hidden) { cur++; drawQ(); } }, 280); }   // two quick presses go on by one question only
        else drawNav();
      };
      box.appendChild(b);
    });
    hintBox($('#hint'), { q, subject: P.subject, H: HN[cur] || (HN[cur] = {}), keep: keepDraft, used: drawDots });
    { const at = cur, h = HN[at]; askQ(document.querySelector('.qcard'), () => ({ ...askD(q, true, A[at]), q: q.q + (fg ? ' (This question has a picture on the screen that you cannot see.)' : ''), used: () => { h.n = 1; keepDraft(); drawDots(); } })); }
    drawDots(); drawNav(); keepDraft();
  }
  function drawNav() {
    $('#prevBtn').disabled = cur === 0;
    const last = cur === A.length - 1;
    $('#nextBtn').hidden = last;
    $('#submitBtn').hidden = !last && A.some(a => a == null);
  }
  $('#prevBtn').onclick = () => { if (cur > 0) { cur--; drawQ(); } };
  $('#nextBtn').onclick = () => { if (cur < A.length - 1) { cur++; drawQ(); } };
  $('#exitBtn').onclick = () => { keepDraft(); renderHome(); };
  $('#submitBtn').onclick = () => {
    const left = A.map((a, i) => (a == null ? i + 1 : 0)).filter(Boolean);
    if (left.length) return modal(`<h3>Not finished yet</h3><p class="muted">You have not answered question${left.length > 1 ? 's' : ''} ${left.slice(0, 8).join(', ')}${left.length > 8 ? '…' : ''}.</p>`,
      [['Go to question ' + left[0], () => { closeModal(); cur = left[0] - 1; drawQ(); }], ['Hand in anyway', () => { closeModal(); handIn(); }, 'ghost']]);
    modal('<h3>Hand in your paper?</h3><p class="muted">Did you check your answers? You can tap a number above to look again.</p>',
      [['Hand in', () => { closeModal(); handIn(); }, 'green'], ['Check again', closeModal, 'ghost']]);
  };
  if (window.KXNav) KXNav.guard = () => $('#exam').hidden || (keepDraft(), true);

  /* ---------- results ---------- */
  function handIn() {
    const Q = P.questions, right = Q.filter((q, i) => A[i] === q.answer).length; Q.forEach((q, i) => { if (window.KXAttn) KXAttn.answer({ ok: A[i] === q.answer, first: !retake, words: `${q.q} ${q.options.join(' ')}`.split(/\s+/).length, q: q.q, k: q.section || P.subject }); });
    const score = Math.round(right / Q.length * 100), mins = Math.max(1, Math.round((Date.now() - t0) / 60000));
    const r = rec(P.id), was = r.best;
    r.tries++; r.best = Math.max(r.best, score);
    const again = Q.map((q, i) => [q, i]).filter(([q, i]) => A[i] !== q.answer || HN[i] && HN[i].n), hints = Object.values(HN).filter(h => h.n).length;      // wrong, or done with a hint
    let pts = 0;
    const before = r.days[today()], ptsOf = n => Math.round(n / 10 * 1.5), row = openRow(P.id);
    if (before == null) { r.days[today()] = score; pts = ptsOf(score); }
    else if (row && ptsOf(before) < 4 && ptsOf(score) >= 4) { r.days[today()] = score; pts = ptsOf(score); }      // too low the first time today: a better second try still counts for the plan
    St.drafts[P.id] = { none: true, at: Date.now() }; save(); pushDraft();
    const pay = pts || score >= PASS ? { once: `${P.id}:${today()}${before != null ? ':2' : ''}`, points: pts, correct: right, total: Q.length,
      detail: { paperId: P.id, paper: P.title, subject: P.subject, score, best: r.best, minutes: mins, retake, plan: row ? row.id : undefined, hints: hints || undefined, summary: `${P.title}: ${score}%${hints ? ` · used ${hints} ${hints === 1 ? 'hint' : 'hints'}` : ''}` } } : null;
    if (pay && !again.length) payOut(pay);      // with mistakes, the points come after the retry list
    const win = score >= PASS;
    const S = SUBJECTS.find(s => s.id === P.subject);
    $('#resultCard').className = 'card resultcard' + (win ? ' win' : '');
    $('#resultCard').innerHTML = `<div class="big">${score}%</div><h2>${win ? 'Mastered' : score >= 75 ? 'Good' : 'More practice needed'}</h2>
      <p>${right} out of ${Q.length} right · ${mins} min · ${esc(S.name)}: ${esc(P.title)}</p>
      <p class="muted">${win ? `This paper is completed.${was >= PASS ? '' : ' It is locked so you can move on to the next paper.'}` : `Score ${PASS}% or more to master this paper. Study the corrections below.`}</p>
      <span class="pts">${!pts ? 'Points for this paper were already earned today' : !again.length ? `+${pts} points` : `${pts} points are waiting for you`}</span>`;
    const wrong = Q.map((q, i) => [q, i]).filter(([q, i]) => A[i] !== q.answer);
    $('#reviewCard').innerHTML = wrong.length
      ? `<h2>Corrections</h2>` + wrong.map(([q, i]) => `<div class="rev" lang="${P.subject === 'hcl' ? 'zh-CN' : 'en'}">
          <div class="q"><span class="num">${i + 1}</span>${esc(q.q)}</div>
          <div class="a">${A[i] == null ? '<span class="no">(no answer)</span>' : `<span class="no">${KEYS[A[i]]} ${esc(q.options[A[i]])}</span>`} → <span class="yes">${KEYS[q.answer]} ${esc(q.options[q.answer])}</span></div>
          <div class="ex"><b>Explanation</b> ${esc(q.explain)}</div></div>`).join('')
      : '<h2>All answers are correct.</h2>';
    document.querySelectorAll('#reviewCard .rev').forEach((e, k) => askQ(e, () => askD(wrong[k][0], false, A[wrong[k][1]])));
    if (again.length) {      // 2 questions of the same type for every mistake
      St.fix[P.id] = { paper: P.id, title: P.title, subject: P.subject, round: 0, list: [], hist: [], at: Date.now(), n0: wrong.length, hints, score, pay,
        from: again.map(([q, i]) => ({ one: A[i] === q.answer || undefined, q: q.q, options: q.options, answer: q.answer, explain: q.explain, section: q.section, passage: q.passage })) };
      keepFix(P.id, true); const more = fixPts(St.fix[P.id], 99), nNew = fixLeft(P.id);
      $('#reviewCard').insertAdjacentHTML('afterbegin', `<div class="fixsum">Your retry list: <b>${nNew} new question${nNew === 1 ? '' : 's'}</b> — ${[wrong.length ? '2 of the same type for each mistake' : '', again.length > wrong.length ? '1 for each question you did with a hint' : ''].filter(Boolean).join(', and ')}. ${pts ? `Finish them to get your <b>${pts} points</b>${more ? `, and up to ${more} more for right answers` : ''}.${row && row.due === today() ? ' This paper is due today, so do them today.' : ''}` : 'Finish them before your next paper.'}</div>`);
      $('#doneBtn').textContent = 'Start my retry list'; $('#doneBtn').onclick = () => openFix(P.id);
    } else { $('#doneBtn').textContent = 'Back to papers'; $('#doneBtn').onclick = renderHome; }
    show('result');
    try { KXVoice.speak(win ? 'Excellent. You have mastered this paper.' : `You scored ${score} percent.`, { lang: 'en-US' }); } catch (e) { /* ignore */ }
  }
  $('#doneBtn').onclick = renderHome;

  /* ---------- the retry list: for every mistake, 2 NEW questions of the same type; when all are checked, every
   * wrong one gives 2 more of its type, until all are right. Kept here and on the server (any computer / app). ---------- */
  St.fix = St.fix || {};
  const ROUNDS = 3;      // after the third round the list is finished, even if something is still wrong
  function payOut(pay) {
    KX.submit(APP, pay); const row = PLAN.find(x => x.id === pay.detail.plan);
    if (row && pay.points >= 4) { row.done = true; row.points = pay.points; row.score = pay.detail.score; KX.ls.set(PKEY, PLAN); }
  }
  /** Points for the retry list itself: 1 for every 4 right answers (rounded up), 3 at most, and paper + retry list never above 15, the points of a paper without mistakes. */
  const fixPts = (f, ok) => Math.max(0, Math.min(3, Math.ceil(ok / 4), 15 - Math.round((f.score == null ? rec(f.paper).best : f.score) / 10 * 1.5)));
  /** The retry list is finished: now the points of the paper are given, once, and the points of the list. */
  function endFix(id) {
    const f = St.fix[id]; if (f.done) return; f.done = true; const all = f.hist.concat([f.list]).flat(), pay = f.pay, ok = all.filter(x => x.res && x.res.ok).length, extra = fixPts(f, ok); f.pay = null; f.paid = pay ? pay.points : 0; f.extra = extra;
    if (pay) { pay.detail.fix = { n: all.length, ok, rounds: f.round, hints: all.filter(x => x.h && x.h.n).length }; payOut(pay); } keepFix(id, true);
    if (extra) KX.submit(APP, { once: `${id}:fix:${today()}`, points: extra, correct: ok, total: all.length, detail: { paperId: id, paper: f.title, subject: f.subject, retry: true, summary: `Retry list, ${f.title}: ${ok} of ${all.length} right` } });
    try { KXVoice.speak('Well done! You finished your retry list!', { lang: 'en-US' }); } catch (e) { /* ignore */ }
  }
  /** What comes back in the next round: wrong answers (2 new ones each, 3 rounds at most) and questions done with a hint (1 new one, until he needs no hint). */
  const nextOf = f => f.list.filter(x => x.res && (x.h && x.h.n || !x.res.ok && f.round < ROUNDS)).map(x => ({ x, one: x.res.ok || f.round >= ROUNDS }));
  const countOf = a => a.reduce((t, x) => t + (x.one ? 1 : 2), 0);
  const fixLeft = id => { const f = St.fix[id]; if (!f || f.done) return 0; return f.list.length ? f.list.filter(x => !x.res).length || countOf(nextOf(f)) : countOf(f.from); };
  let fixT = 0;
  const sendFix = id => KX.quizProgressSave(APP, 'fix:' + id, St.fix[id]).catch(() => {});
  function keepFix(id, now) {
    const f = St.fix[id]; if (!f) return; f.at = Date.now(); save();
    clearTimeout(fixT); if (KX.quizProgressSave) { if (now) sendFix(id); else fixT = setTimeout(() => sendFix(id), 1000); }
  }
  const words = t => new Set((String(t).toLowerCase().match(/[a-z]+|[\u4e00-\u9fff]/g) || []));
  async function pool(subject) {     // offline: questions from this subject's other papers
    const ids = INDEX.filter(p => p.subject === subject).map(p => p.id), out = [];
    for (const id of ids) { try { const p = await load(id); p.questions.forEach(q => { if (!q.passage) out.push(Object.assign({ paper: id }, q)); }); } catch (e) { /* skip */ } }
    return out;
  }
  async function similar(f, items) {     // items: [{ q, options, answer, explain, section, passage }] → 2 new questions each
    const pas = id => { const p = window.__exPapers[f.paper]; const x = p && (p.passages || []).find(y => y.id === id); return x ? `${x.title || ''}\n${x.text}` : ''; };
    const out = items.map(() => []);
    if (KX.ai) for (let i = 0; i < items.length; i += 6) {
      const part = items.slice(i, i + 6);
      try {
        const r = await KX.ai('similar-questions', { subject: f.subject === 'hcl' ? 'Higher Chinese' : f.subject, level: LEVEL(f.subject) + ', neutral exam paper wording',
          items: part.map(x => ({ question: x.q, options: x.options, answer: x.answer, explain: x.explain, section: x.section, passage: x.passage ? pas(x.passage) : '' })) }, { timeout: 90000 });
        ((r && r.items) || []).forEach((it, k) => { out[i + k] = ((it && it.questions) || []).filter(q => q && q.q && Array.isArray(q.options) && q.options.length === 4 && q.answer >= 0 && q.answer <= 3)
          .slice(0, 2).map(q => ({ q: q.q, options: q.options.every((o, j) => new RegExp('^' + 'ABCD'[j] + '[.)、．]\\s*').test(o)) ? q.options.map(o => o.replace(/^[A-D][.)、．]\s*/, '')) : q.options, answer: q.answer, explain: q.explain || '', passage: part[k].passage, ai: true })); });
      } catch (e) { /* offline below */ }
    }
    if (out.some(x => x.length < 2)) {          // AI unavailable: the closest questions of the same section from other papers
      const P0 = await pool(f.subject), used = new Set([...f.from, ...f.list, ...f.hist.flat()].map(x => x.q));
      items.forEach((x, k) => {
        if (out[k].length >= 2) return;
        const w = words(x.q + ' ' + x.options[x.answer]);
        const pick = P0.filter(q => !used.has(q.q) && (!x.section || q.section === x.section))
          .map(q => { const h = words(q.q + ' ' + q.options[q.answer]); let n = 0; w.forEach(t => { if (h.has(t)) n++; }); return [n, q]; })
          .sort((a, b) => b[0] - a[0]).slice(0, 2 - out[k].length).map(([, q]) => q);
        pick.forEach(q => used.add(q.q));
        out[k] = out[k].concat(pick.map(q => ({ q: q.q, options: q.options, answer: q.answer, explain: q.explain || '' })));
      });
    }
    return out;
  }
  const fixBusy = {};
  async function openFix(id) {      // one press: show "loading" at once and ignore more presses until it is ready
    if (fixBusy[id]) return;
    fixBusy[id] = true;
    try { await openFix1(id); } finally { fixBusy[id] = false; }
  }
  async function openFix1(id) {
    show('fix'); $('#fixKick').textContent = ''; $('#fixInfo').textContent = ''; $('#fixBar').innerHTML = '';
    $('#fixList').innerHTML = '<p class="muted">Opening your retry list…</p>';
    let f = St.fix[id];
    if (KX.quizProgress) { const d = await KX.quizProgress(APP, 'fix:' + id).catch(() => null); if (d && d.from && (d.at || 0) > ((f && f.at) || 0)) { f = St.fix[id] = d; save(); } }
    if (!f) return renderHome();
    try { await load(id); } catch (e) { /* passages may be missing offline */ }
    show('fix'); sub = f.subject; $('#fixKick').textContent = `${(SUBJECTS.find(s => s.id === f.subject) || SUBJECTS[0]).name}: ${f.title}`;
    if (!f.list.length && !f.done) {
      $('#fixList').innerHTML = '<p class="muted">Making your retry questions — new ones of the same type…</p>'; $('#fixBar').innerHTML = ''; $('#fixInfo').textContent = '';
      const made = await similar(f, f.from);
      f.round = 1; f.list = made.flatMap((qs, k) => qs.slice(0, f.from[k].one ? 1 : 2).map(q => Object.assign(q, { src: k, pick: null, res: null }))); keepFix(id);
      if ($('#fix').hidden) return;
    }
    drawFix(id);
  }
  function drawFix(id) {
    const f = St.fix[id], box = $('#fixList'), bar = $('#fixBar'); box.innerHTML = ''; bar.innerHTML = '';
    const zh = f.subject === 'hcl';
    $('#fixTitle').textContent = f.round === 1 ? 'My retry list' : `My retry list · round ${f.round}`;
    $('#fixInfo').textContent = 'Answer a question, then press “Check answer”. When all are checked, each wrong one gives you 2 more of the same type (3 rounds at most). You can press Hint again; a question done with a hint gives you 1 new one, until you need no hint.' + (f.pay && f.pay.points ? ` Your ${f.pay.points} points come when you finish.` : '') + (f.done || !fixPts(f, 99) ? '' : ` Right answers here give points too, up to ${fixPts(f, 99)}${f.pay && f.pay.points ? ' more' : ''}.`);
    if (!f.list.length) { box.innerHTML = '<p class="muted">No retry questions could be made right now. Check the internet and try again.</p>'; bar.appendChild(btnEl('Try again', '', e => { e.target.disabled = true; e.target.textContent = 'Trying…'; f.list = []; openFix(id); })); return; }
    f.list.forEach((x, i) => {
      const d = document.createElement('div'); d.className = 'fixq'; d.lang = zh ? 'zh-CN' : 'en';
      const src = f.from[x.src] || {}; askQ(d, () => ({ ...askD(x, !x.res, x.pick, f.paper), used: x.res ? undefined : () => { (x.h || (x.h = {})).n = 1; keepFix(id); } }));
      d.innerHTML = `<span class="from">${f.round === 1 ? `Like question: ${esc(String(src.q || '').slice(0, 60))}${String(src.q || '').length > 60 ? '…' : ''}` : 'Same type again'}</span><h3><span class="num">${i + 1}</span>${esc(x.q)}</h3>`;
      const p = x.passage && window.__exPapers[f.paper] && (window.__exPapers[f.paper].passages || []).find(y => y.id === x.passage);
      if (p) { const dt = document.createElement('details'); const gr = KXBook.graphOf(p); dt.innerHTML = `<summary>${gr ? 'Bar graph' : 'Passage'}</summary>`; dt.open = !!gr; dt.appendChild(passageEl(p)); d.appendChild(dt); }
      const o = document.createElement('div'); o.className = 'opts';
      x.options.forEach((t, k) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(x.pick === k));
        b.innerHTML = `<span class="k">${KEYS[k]}</span><span>${esc(t)}</span>`;
        if (x.res) { b.disabled = true; if (k === x.answer) b.classList.add('good'); else if (k === x.pick) b.classList.add('bad'); }
        else b.onclick = () => { x.pick = k; keepFix(id); [...o.children].forEach((y, j) => y.setAttribute('aria-checked', String(j === k))); chk.disabled = false; };
        o.appendChild(b);
      });
      d.appendChild(o); if (!x.res) { const hb = document.createElement('div'); d.appendChild(hb); hintBox(hb, { q: { ...x, section: src.section, from: f.paper }, subject: f.subject, H: x.h || (x.h = {}), keep: () => keepFix(id), used: () => {} }); }
      const chk = btnEl('Check answer', 'small', () => { if (x.pick == null) return; x.res = { ok: x.pick === x.answer }; if (x.h) x.h = x.h.n ? { n: 1 } : undefined; keepFix(id); drawFix(id); });
      if (x.res) { const r = document.createElement('div'); r.className = 'res ' + (x.res.ok ? 'ok' : 'no'); r.textContent = (x.res.ok ? `Correct. ${x.explain || ''}` : `Incorrect. The answer is ${KEYS[x.answer]} ${x.explain || ''}`) + (x.h && x.h.n ? ' You used a hint, so you get a new one like it.' : ''); d.appendChild(r); }
      else { chk.disabled = x.pick == null; chk.style.marginTop = '10px'; d.appendChild(chk); }
      box.appendChild(d);
    });
    const left = f.list.filter(x => !x.res).length, wrong = f.list.filter(x => x.res && !x.res.ok), todo = nextOf(f), nTodo = countOf(todo), nHint = f.list.filter(x => x.h && x.h.n).length;
    if (left) { bar.innerHTML = `<p class="muted">${f.list.length - left} of ${f.list.length} checked</p>`; return; }
    const s = document.createElement('div'); s.className = 'fixsum' + (wrong.length ? '' : ' ok');
    if (!todo.length) {
      endFix(id); s.className = 'fixsum ok';
      s.textContent = (wrong.length ? `Finished. ${f.list.length - wrong.length} of ${f.list.length} right in round ${f.round}. Read the answers of the red ones again, and ask Dad or Mum if one is still hard.` : `All ${f.list.length} right${f.round > 1 ? ` (round ${f.round})` : ''}. The corrections for this paper are complete.`) + (f.paid || f.extra ? ` ${[f.paid ? `+${f.paid} for the paper` : '', f.extra ? `+${f.extra} for the retry list` : ''].filter(Boolean).join(', ')} points` : '');
      bar.append(s, btnEl('Back to papers', 'big', renderHome));
      return;
    }
    s.textContent = `${f.list.length - wrong.length} of ${f.list.length} right${nHint ? `, ${nHint} with a hint` : ''}. Next: ${nTodo} new question${nTodo === 1 ? '' : 's'} of the same type${nHint ? '. Try to do them without a hint' : ''}.`;
    bar.append(s, btnEl('Start the next round', 'big', async () => {
      bar.innerHTML = '<p class="muted">Making new questions…</p>';
      const made = await similar(f, todo.map(t => t.x));
      if (!made.some(qs => qs.length)) { drawFix(id); $('#fixBar').insertAdjacentHTML('beforeend', '<p class="muted">New questions could not be made right now. Check the internet and try again.</p>'); return; }
      f.hist.push(f.list); f.round++;
      f.from = f.from.concat(todo.map(({ x: w }) => ({ section: (f.from[w.src] || {}).section, q: w.q, options: w.options, answer: w.answer, explain: w.explain, passage: w.passage })));
      const base = f.from.length - todo.length;
      f.list = made.flatMap((qs, k) => qs.slice(0, todo[k].one ? 1 : 2).map(q => Object.assign(q, { src: base + k, pick: null, res: null }))); keepFix(id); drawFix(id); scrollTo(0, 0);
    }));
  }
  /* ---------- weak points first: a short warm-up from his last 3 papers ---------- */
  const WN = 5, W = () => St.warm || (St.warm = { d: '', list: [], seen: {}, own: [], at: 0 }), last3 = () => Object.values(St.fix).filter(f => f && f.from && f.done).sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 3);
  let warmT = 0; const keepWarm = now => { W().at = Date.now(); save(); clearTimeout(warmT); if (KX.quizProgressSave) warmT = setTimeout(() => KX.quizProgressSave(APP, 'warm', St.warm).catch(() => {}), now ? 0 : 900); };
  /** The questions he missed (in the last 3 papers, their retry lists, and earlier warm-ups) that are not settled yet; the hardest first. */
  function weakList() {
    const w = W(), out = {}, next = (coming()[0] || {}).subject;
    last3().forEach(f => f.from.forEach((x, k) => { if (!x.passage && x.q) out[x.q] = { q: x.q, options: x.options, answer: x.answer, explain: x.explain, section: x.section, subject: f.subject, k: k >= (f.n0 || 0) + (f.hints || 0) ? 2 : 1 }; }));
    (w.own || []).forEach(x => { out[x.q] = Object.assign({ k: 2 }, x); });
    return Object.values(out).filter(x => { const s = w.seen[x.q]; return !s || s.n < 2 && s.d !== today(); }).sort((a, b) => (b.subject === next) - (a.subject === next) || b.k - a.k);
  }
  const warmOpen = () => W().d === today() && !W().done && W().list.length, warmDone = () => W().d === today() && W().done;
  const warmN = () => warmOpen() ? W().list.filter(x => !x.res).length : Math.min(WN, weakList().length);
  const warmNeed = () => !warmDone() && !W().fail && warmN() > 0;
  const brief = x => /^Section [A-Z]$/.test(x.section || '') || !x.section ? (x.q.length > 46 ? x.q.slice(0, 44).trim() + '…' : x.q) : x.section;
  function renderWarm() {
    let c = $('#warm'); if (!c) { c = document.createElement('section'); c.id = 'warm'; c.className = 'card'; $('#plan').before(c); }
    const P3 = last3(), wk = weakList(), n = warmN(); c.hidden = !P3.length; if (c.hidden) return; c.replaceChildren();
    const h = document.createElement('h2'); h.textContent = warmDone() ? 'Your weak points: done for today' : 'Your weak points first'; c.append(h);
    const p = (t, cls) => { const e = document.createElement('p'); e.className = cls || ''; e.textContent = t; c.append(e); return e; };
    p(`Your last papers: ${P3.map(f => `${subj(f.subject).name} ${f.score == null ? rec(f.paper).best : f.score}%`).join(', ')}.`, 'muted');
    if (warmDone()) { const ok = W().list.filter(x => x.res && x.res.ok).length; p(`${ok} of ${W().list.length} right today. ${wk.length || ok < W().list.length ? 'The ones that were still hard come back another day.' : 'Nothing is waiting.'}`); return; }
    if (!n) { p('Nothing is waiting here. Your next paper brings new things.'); return; }
    p('Practise: ' + [...new Set((warmOpen() ? W().list.map(x => x.src) : wk.slice(0, WN)).map(brief))].join(' · '));
    c.append(btnEl(warmOpen() ? `Continue (${n} left)` : `Practise ${n} new question${n > 1 ? 's' : ''}`, 'green', () => openWarm()));
  }
  async function openWarm(then) {
    if (fixBusy.warm) return; fixBusy.warm = true; const w = W();
    try {
      show('fix'); $('#fixKick').textContent = 'From your last papers'; $('#fixTitle').textContent = 'Weak points first'; $('#fixBar').innerHTML = ''; $('#fixList').innerHTML = '<p class="muted">Making new questions for you…</p>';
      $('#fixInfo').textContent = 'These questions are new, but like the ones you missed. They bring up to 2 points.';
      if (!warmOpen()) {
        const it = weakList().slice(0, WN), list = [];
        for (const s of [...new Set(it.map(x => x.subject))]) { const a = it.filter(x => x.subject === s), made = await similar({ subject: s, paper: '', from: a, list: [], hist: [w.list || []] }, a); made.forEach((qs, k) => { if (qs[0]) list.push(Object.assign({}, qs[0], { src: a[k], subject: s, pick: null, res: null })); }); }
        if (!list.length) { w.fail = true; if ($('#fix').hidden) return; $('#fixList').innerHTML = '<p class="muted">No new questions could be made right now. You can start your paper.</p>'; $('#fixBar').append(btnEl('Back to papers', 'big', renderHome)); return; }
        Object.assign(w, { d: today(), list, done: false }); keepWarm(true); if ($('#fix').hidden) return;
      }
      drawWarm(then);
    } finally { fixBusy.warm = false; }
  }
  /** One question at a time. */
  function drawWarm(then) {
    const w = W(), box = $('#fixList'), bar = $('#fixBar'), i = w.list.findIndex(x => !x.res || x.look), x = w.list[i]; box.innerHTML = ''; bar.innerHTML = '';
    if (!x) return endWarm(then); sub = x.subject; const d = document.createElement('div'); askQ(d, () => askD(x, !x.res, x.pick)); d.className = 'fixq'; d.lang = x.subject === 'hcl' ? 'zh-CN' : 'en';
    d.innerHTML = `<span class="from">Question ${i + 1} of ${w.list.length} · ${esc(subj(x.subject).name)}</span><h3>${esc(x.q)}</h3>`; const o = document.createElement('div'); o.className = 'opts'; o.setAttribute('role', 'radiogroup');
    x.options.forEach((t, k) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(x.pick === k)); b.innerHTML = `<span class="k">${KEYS[k]}</span><span>${esc(t)}</span>`;
      if (x.res) { b.disabled = true; if (k === x.answer) b.classList.add('good'); else if (k === x.pick) b.classList.add('bad'); } else b.onclick = () => { x.pick = k; [...o.children].forEach((y, j) => y.setAttribute('aria-checked', String(j === k))); chk.disabled = false; }; o.append(b); });
    const chk = btnEl('Check answer', '', () => { if (x.pick == null) return; const ok = x.pick === x.answer, key = x.src.q, s = w.seen[key]; x.res = { ok }; x.look = 1; w.seen[key] = { n: ok ? (s ? s.n : 0) + 1 : 0, d: today() };
      if (!ok && !w.own.some(y => y.q === key)) w.own = w.own.concat(x.src).slice(-20); if (ok && w.seen[key].n >= 2) w.own = w.own.filter(y => y.q !== key); if (window.KXAttn) KXAttn.answer({ ok, first: true, words: `${x.q} ${x.options.join(' ')}`.split(/\s+/).length, q: x.q, k: brief(x.src) }); keepWarm(); drawWarm(then); });
    d.append(o); box.append(d);
    if (x.res) { const r = document.createElement('div'); r.className = 'res ' + (x.res.ok ? 'ok' : 'no'); r.textContent = (x.res.ok ? 'Correct. ' : `Not yet. The answer is ${KEYS[x.answer]}. `) + (x.explain || ''); d.append(r); bar.append(btnEl(i < w.list.length - 1 ? 'Next' : 'Finish', 'big', () => { delete x.look; keepWarm(); drawWarm(then); scrollTo(0, 0); })); }
    else { chk.disabled = x.pick == null; bar.append(chk); }
  }
  function endWarm(then) {
    const w = W(), ok = w.list.filter(x => x.res.ok).length, n = w.list.length, pts = Math.min(2, Math.ceil(ok / 3)), hard = w.list.filter(x => !x.res.ok).map(x => brief(x.src)), good = w.list.filter(x => x.res.ok).map(x => brief(x.src));
    if (!w.done) { w.done = true; keepWarm(true); KX.submit(APP, { once: `warm:${today()}`, points: pts, correct: ok, total: n, detail: { retry: true, warm: true, hard, good, summary: `Weak points from the last papers: ${ok} of ${n} right` } }); }
    const s = document.createElement('div'); s.className = 'fixsum ok'; s.textContent = `${ok} of ${n} right.${pts ? ` +${pts} point${pts > 1 ? 's' : ''}.` : ''} ${hard.length ? 'The ones that were still hard come back another day.' : 'You are getting better at these.'}`; $('#fixBar').append(s, then ? btnEl('Now the new paper', 'big green', () => open(then)) : btnEl('Back to papers', 'big', renderHome));
  }
  function btnEl(t, cls, fn) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + (cls || ''); b.textContent = t; b.onclick = fn; return b; }
  $('#fixBack').onclick = renderHome;

  /* ---------- progress from other devices ---------- */
  async function syncFromServer() {
    try {
      // this child's own points rows (KX.parentOverview needs a parent login and always failed here), in the old shape
      const tx = await KX.transactions('2026-12-01', today()), me = (KX.session() || { kid: {} }).kid.username;
      const o = { results: ((tx && tx.rows) || []).filter(r => r.kind === 'app').map(r => ({ username: me, app: r.category, day: r.day, detail: r.detail || {}, created_at: r.created_at })) };
      let changed = false;
      ((o && o.results) || []).forEach(x => {
        const d = x.detail || {};
        if (x.username !== HUB.kid.username || x.app !== APP || !d.paperId || d.retry) return;
        const r = rec(d.paperId);
        if ((d.score || 0) > r.best) { r.best = d.score; changed = true; }
        if (!r.days[x.day]) { r.days[x.day] = d.score || 0; changed = true; }
        if (!r.tries) { r.tries = 1; changed = true; }
      });
      if (changed) { save(); if (!$('#home').hidden) renderHome(); }
    } catch (e) { /* offline: this device's progress only */ }
  }

  renderHome();
  loadPlan();
  addEventListener('visibilitychange', () => { if (!document.hidden) loadPlan(); });     // the parent may have changed it
  syncFromServer();
  // an unfinished paper or retry list from another computer / the other app
  (async () => {
    if (!KX.quizProgress) return;
    const all = (await KX.quizProgress(APP, 'drafts').catch(() => null)) || {}, old = await KX.quizProgress(APP, 'draft').catch(() => null);
    if (old && old.id && !old.none && (!all[old.id] || (all[old.id].at || 0) < (old.at || 0))) all[old.id] = old;   // the earlier single draft
    let changed = false, mine = false;
    Object.entries(all).forEach(([id, d]) => { if (d && (d.at || 0) > ((St.drafts[id] && St.drafts[id].at) || 0)) { St.drafts[id] = d; changed = true; } });
    Object.entries(St.drafts).forEach(([id, d]) => { if (!all[id] || (all[id].at || 0) < (d.at || 0)) mine = true; });
    { const w = await KX.quizProgress(APP, 'warm').catch(() => null); if (w && w.seen && (w.at || 0) > (W().at || 0)) { St.warm = w; changed = true; } }
    if (changed) { save(); if (!$('#home').hidden) renderHome(); }
    if (mine) pushDraft();      // this computer has drafts the server does not
    for (const p of INDEX) {
      const f = await KX.quizProgress(APP, 'fix:' + p.id).catch(() => null);
      if (f && f.from && (f.at || 0) > ((St.fix[p.id] && St.fix[p.id].at) || 0)) { St.fix[p.id] = f; save(); if (!$('#home').hidden) renderHome(); }
      else if (St.fix[p.id] && St.fix[p.id].at > ((f && f.at) || 0)) sendFix(p.id);      // left too fast last time: the server gets it now
    }
  })();
})();
