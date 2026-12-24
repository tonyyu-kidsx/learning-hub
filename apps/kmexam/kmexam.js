'use strict';
/* Kongming Exam Papers — Primary 2 practice papers (Maths, English, Higher Chinese), all multiple choice.
 * Pick a paper → answer every question (one at a time, can go back) → hand in → score + review of mistakes.
 * A paper scored 92% or more is "mastered": it is locked and needs the parent PIN to be done again.
 * Points: round(score ÷ 10) (0–10), once per paper per day, added to the day's total like every other app.
 * Papers: papers/index.js sets window.EXAM_INDEX; papers/<id>.js call EXAM_PAPER({...}). */
(function () {
  const APP = 'kmexam', PASS = 92, PIN = '2356';
  const HUB = KX.requireApp(APP);
  if (!HUB) return;
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  $('#demo').hidden = KX.LIVE;

  const SUBJECTS = [
    { id: 'maths', name: 'Maths', emoji: '🔢' },
    { id: 'english', name: 'English', emoji: '🔤' },
    { id: 'hcl', name: 'Higher Chinese', zh: '高级华文', emoji: '🀄' },
  ];
  const INDEX = window.EXAM_INDEX || [];
  const KEY = KX.key(APP + '-v1');
  const St = Object.assign({ papers: {}, tab: 'maths', draft: null }, KX.ls.get(KEY, {}));
  const save = () => KX.ls.set(KEY, St);
  const rec = id => St.papers[id] || (St.papers[id] = { best: 0, tries: 0, days: {} });
  const mastered = id => rec(id).best >= PASS;
  const today = () => KX.dayKey();

  /* ---------- home ---------- */
  function show(id) { ['home', 'exam', 'result'].forEach(x => { $('#' + x).hidden = x !== id; }); scrollTo(0, 0); }
  function renderHome() {
    show('home');
    const all = INDEX.length, done = INDEX.filter(p => mastered(p.id)).length;
    $('#statBox').innerHTML = `<b>${done} / ${all}</b><span class="small muted">papers mastered</span>`;
    const tabs = $('#tabs'); tabs.innerHTML = '';
    SUBJECTS.forEach(s => {
      const list = INDEX.filter(p => p.subject === s.id);
      const t = document.createElement('button'); t.type = 'button'; t.className = 'tab'; t.setAttribute('role', 'tab');
      t.setAttribute('aria-selected', String(St.tab === s.id));
      t.innerHTML = `${s.emoji} ${esc(s.name)}${s.zh ? ' ' + s.zh : ''}<small>${list.filter(p => mastered(p.id)).length}/${list.length}</small>`;
      t.onclick = () => { St.tab = s.id; save(); renderHome(); };
      tabs.appendChild(t);
    });
    const box = $('#papers'); box.innerHTML = '';
    const list = INDEX.filter(p => p.subject === St.tab);
    if (!list.length) box.innerHTML = '<p class="muted">No papers here yet.</p>';
    list.forEach((p, i) => {
      const r = rec(p.id), m = mastered(p.id);
      const b = document.createElement('button'); b.type = 'button';
      b.className = 'paper' + (m ? ' mastered' : r.tries ? ' tried' : '');
      const draft = St.draft && St.draft.id === p.id;
      b.innerHTML = `${m ? '<span class="lock" aria-hidden="true">🔒</span>' : ''}<span class="num">Paper ${i + 1} · ${p.count} questions</span>
        <h3>${esc(p.title)}</h3><span class="tp">${esc((p.topics || []).join(' · '))}</span>
        <span class="st">${m ? `⭐ Mastered · best ${r.best}%` : r.tries ? `Best ${r.best}% · try for ${PASS}%` : 'Not tried yet'}</span>
        <span class="go">${m ? 'Done! Ask a parent to unlock a retake' : draft ? 'Continue ▶' : 'Start ▶'}</span>`;
      b.onclick = () => (m ? askPin(p) : open(p.id));
      box.appendChild(b);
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
    modal(`<h3>🔒 Paper mastered</h3><p class="muted">You already scored ${rec(p.id).best}% on “${esc(p.title)}”. A parent can type the PIN to unlock a retake.</p>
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

  /* ---------- doing a paper ---------- */
  let P = null, A = [], cur = 0, retake = false, t0 = 0;
  async function open(id, unlocked) {
    let paper;
    try { paper = await load(id); } catch (e) { return modal('<h3>Can’t open this paper</h3><p class="muted">Check the internet and try again.</p>', [['OK', closeModal]]); }
    P = paper; retake = !!unlocked;
    const d = St.draft && St.draft.id === id && St.draft.n === P.questions.length ? St.draft : null;
    A = d ? d.a.slice() : Array(P.questions.length).fill(null);
    cur = d ? d.cur : 0; t0 = Date.now() - (d ? d.ms : 0);
    const S = SUBJECTS.find(s => s.id === P.subject) || SUBJECTS[0];
    $('#exSubject').textContent = `${S.emoji} ${S.name}${S.zh ? ' ' + S.zh : ''}`;
    $('#exTitle').textContent = P.title;
    show('exam'); drawDots(); drawQ();
  }
  function keepDraft() { St.draft = { id: P.id, n: P.questions.length, a: A, cur, ms: Date.now() - t0 }; save(); }
  function drawDots() {
    const box = $('#dots'); box.innerHTML = '';
    A.forEach((a, i) => {
      const d = document.createElement('button'); d.type = 'button'; d.className = 'dot' + (a != null ? ' ans' : '') + (i === cur ? ' cur' : '');
      d.textContent = i + 1; d.setAttribute('aria-label', `Question ${i + 1}${a != null ? ', answered' : ''}`);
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
    if (pass) { pb.hidden = false; pb.innerHTML = `<h3>${esc(pass.title || '')}</h3>` + pass.text.split(/\n\s*\n/).map(t => `<p>${esc(t)}</p>`).join(''); }
    else pb.hidden = true;
    $('#qSection').textContent = q.section || '';
    $('#qText').textContent = `${cur + 1}. ${q.q}`;
    $('#qText').lang = P.subject === 'hcl' ? 'zh-CN' : 'en';
    const box = $('#opts'); box.innerHTML = '';
    q.options.forEach((o, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(A[cur] === i));
      b.innerHTML = `<span class="k">${'ABCD'[i]}</span><span>${esc(o)}</span>`;
      b.onclick = () => {
        A[cur] = i; keepDraft(); drawDots();
        [...box.children].forEach((c, j) => c.setAttribute('aria-checked', String(j === i)));
        if (cur < A.length - 1) setTimeout(() => { cur++; drawQ(); }, 280);
        else drawNav();
      };
      box.appendChild(b);
    });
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
      [['✓ Hand in', () => { closeModal(); handIn(); }, 'green'], ['Check again', closeModal, 'ghost']]);
  };
  if (window.KXNav) KXNav.guard = () => $('#exam').hidden || (keepDraft(), true);

  /* ---------- results ---------- */
  function handIn() {
    const Q = P.questions, right = Q.filter((q, i) => A[i] === q.answer).length;
    const score = Math.round(right / Q.length * 100), mins = Math.max(1, Math.round((Date.now() - t0) / 60000));
    const r = rec(P.id), was = r.best;
    r.tries++; r.best = Math.max(r.best, score);
    let pts = 0;
    if (!r.days[today()]) { r.days[today()] = score; pts = Math.round(score / 10); }
    St.draft = null; save();
    if (pts || score >= PASS) {
      KX.submit(APP, { points: pts, correct: right, total: Q.length,
        detail: { paperId: P.id, paper: P.title, subject: P.subject, score, best: r.best, minutes: mins, retake, summary: `${P.title}: ${score}%` } });
    }
    const win = score >= PASS;
    const S = SUBJECTS.find(s => s.id === P.subject);
    $('#resultCard').className = 'card resultcard' + (win ? ' win' : '');
    $('#resultCard').innerHTML = `<div class="big">${score}%</div><h2>${win ? '🏆 Mastered!' : score >= 75 ? '👍 Good work!' : '💪 Keep practising!'}</h2>
      <p>${right} out of ${Q.length} right · ${mins} min · ${esc(S.name)}: ${esc(P.title)}</p>
      <p class="muted">${win ? `Great job! This paper is now done.${was >= PASS ? '' : ' It is locked so you can move on to the next paper.'}` : `Score ${PASS}% or more to master this paper. Look at your mistakes below, then try again!`}</p>
      <span class="pts">${pts ? `+${pts} ⭐ points` : 'Points for this paper were already earned today'}</span>`;
    const wrong = Q.map((q, i) => [q, i]).filter(([q, i]) => A[i] !== q.answer);
    $('#reviewCard').innerHTML = wrong.length
      ? `<h2>Let’s fix ${wrong.length === 1 ? 'this mistake' : `these ${wrong.length} mistakes`}</h2>` + wrong.map(([q, i]) => `<div class="rev" lang="${P.subject === 'hcl' ? 'zh-CN' : 'en'}">
          <div class="q">${i + 1}. ${esc(q.q)}</div>
          <div class="a">${A[i] == null ? '<span class="no">(no answer)</span>' : `<span class="no">${'ABCD'[A[i]]}. ${esc(q.options[A[i]])}</span>`} → <span class="yes">${'ABCD'[q.answer]}. ${esc(q.options[q.answer])}</span></div>
          <div class="ex">💡 ${esc(q.explain)}</div></div>`).join('')
      : '<h2>✨ No mistakes at all!</h2>';
    show('result');
    try { KXVoice.speak(win ? 'Excellent! You mastered this paper!' : `You scored ${score} percent.`, { lang: 'en-US' }); } catch (e) { /* ignore */ }
  }
  $('#doneBtn').onclick = renderHome;

  /* ---------- progress from other devices ---------- */
  async function syncFromServer() {
    try {
      // this child's own points rows (KX.parentOverview needs a parent login and always failed here), in the old shape
      const tx = await KX.transactions('2026-12-01', today()), me = (KX.session() || { kid: {} }).kid.username;
      const o = { results: ((tx && tx.rows) || []).filter(r => r.kind === 'app').map(r => ({ username: me, app: r.category, day: r.day, detail: r.detail || {}, created_at: r.created_at })) };
      let changed = false;
      ((o && o.results) || []).forEach(x => {
        const d = x.detail || {};
        if (x.username !== HUB.kid.username || x.app !== APP || !d.paperId) return;
        const r = rec(d.paperId);
        if ((d.score || 0) > r.best) { r.best = d.score; changed = true; }
        if (!r.days[x.day]) { r.days[x.day] = d.score || 0; changed = true; }
        if (!r.tries) { r.tries = 1; changed = true; }
      });
      if (changed) { save(); if (!$('#home').hidden) renderHome(); }
    } catch (e) { /* offline: this device's progress only */ }
  }

  renderHome();
  syncFromServer();
})();
