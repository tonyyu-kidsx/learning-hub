'use strict';
/* Reading-comprehension quiz shared by Joshua Comprehension, Joshua Daily Reading and Jacob Daily Comprehension.
 *
 *  • Every question has its own “Check ✓” button: right/wrong shows at once (multiple choice: the right answer and why;
 *    written: feedback + “A good answer: …”, a complete model sentence). A checked question is locked.
 *  • When every question in the list is checked: all right → the step is passed. Otherwise a RETRY LIST is made:
 *      each wrong multiple-choice question → 2 NEW multiple-choice questions;
 *      each wrong written question → 1 NEW written question.
 *    Jacob: 1 NEW question of the same kind for each wrong one, also for multiple choice (PER).
 *    (e.g. 2 MCQs and 1 written wrong → retry list of 4 MCQs + 1 written). Retry questions are never in the list just
 *    answered; questions never used before come first. If the lesson runs out of multiple-choice questions, new ones
 *    are written by the AI about the same text; only if that fails is an older question reused.
 *  • Everything (list, option order, answers, results) is saved as it goes, so leaving the page or re-reading never loses work.
 *    With an id, a quiz in progress is also kept on the server (table quiz_progress), so it opens the same — same
 *    questions, same answers — on another computer or in the other app (Mac app / Chrome), whichever was used last.
 *
 *  KXQuiz.mount(box, { st, save, mcq, open, first: { mcq, open }, text: { title, level, passage }, minWords, onPass, lang })
 *    st: an object kept by the app (saved with save()); the quiz keeps its state in st.quiz.
 *    id: { app, lesson, done, open } — once passed (or done on another device) the quiz opens as a REVIEW of every try:
 *      question, which try, what was picked, right or wrong, the right answer. Kept in st.quiz.hist and in table quiz_reviews.
 *    Optional (Daily English Star): mcq may be an object { id: question } with pick() → first ids, like(wrongIds, justAnswered, useCount) → retry ids,
 *      fmt(text) → node, extra(question, previousQuestion, checked) → node shown above it, onAnswer(id, right, round).
 *    help({ i, round, m, open, res, pick, refresh }) → node under a question (Jacob SSP: the coach); hold(quiz) → text while the retry list must wait, or ''.
 *    max: at most this many tries (Jacob SSP: 2); after the last one the quiz is finished, also with wrong answers. onFirst(quiz): the first try is complete. pickOpen() → first written ids.
 *    onPass({ tries, firstRight, firstTotal, checkedBy }) is called once when a list is all right. */
(function () {
  const css = `
  .kxq-check{margin-top:10px}
  .kxq-res{margin-top:10px;border-radius:12px;padding:10px 12px;font-weight:600;line-height:1.45}
  .kxq-res.ok{background:#e6f6ea;color:#1f6b33}.kxq-res.bad{background:#fdeaea;color:#a12f2f}
  .kxq-wait{display:block;margin-top:8px;padding:8px 12px;border-radius:10px;background:#fff8e1;color:#7a5200;font-weight:600;font-size:15px}
  .kxq-model{margin-top:8px;border-left:4px solid #2f8a3a;background:#f3faf4;padding:8px 12px;border-radius:8px;color:#1d3a25;font-weight:600}
  .kxq-model b{display:block;font-size:12px;letter-spacing:.5px;text-transform:uppercase;color:#2f8a3a;margin-bottom:2px}
  .kxq-round{display:inline-block;font-size:13px;font-weight:800;border-radius:999px;padding:3px 10px;background:#eef1ff;color:#3b4aa0;margin-bottom:6px}
  .kxq-sum{margin-top:14px;padding:14px;border-radius:14px;background:#fff8e1;border:1px solid #f1dc94;font-weight:600}
  .kxq-sum.ok{background:#e6f6ea;border-color:#9fd8ae}
  .kxq-new{font-size:11px;font-weight:800;color:#7a5200;background:#ffe9a8;border-radius:6px;padding:1px 6px;margin-left:6px;vertical-align:middle}
  .kxr-top{padding:14px 16px;border-radius:14px;background:#eef4ff;border:1px solid #cfdefa;color:#1d2f55;font-weight:600;line-height:1.5}
  .kxr-top b{display:block;font-size:17px}
  .kxr-f{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
  .kxr-f button{font:inherit;font-size:14px;font-weight:700;border:1px solid #c7d3ea;background:#fff;color:#33456e;border-radius:999px;padding:7px 14px;min-height:38px;cursor:pointer}
  .kxr-f button[aria-pressed=true]{background:#2f62d9;border-color:#2f62d9;color:#fff}
  .kxr-h{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:22px 0 8px;font-size:17px;font-weight:800;color:#1d2f55}
  .kxr-h span{font-size:13px;border-radius:999px;padding:3px 10px;background:#fdeaea;color:#a12f2f}.kxr-h span.ok{background:#e6f6ea;color:#1f6b33}
  .kxr-try{display:inline-block;font-size:12px;font-weight:800;border-radius:6px;padding:2px 8px;margin-bottom:6px;background:#fdeaea;color:#a12f2f}
  .kxr-try.ok{background:#e6f6ea;color:#1f6b33}.kxr-try.na{background:#eceff5;color:#4a5672}
  .kxr-tag{margin-left:auto;padding-left:8px;font-size:12px;font-weight:800;white-space:nowrap}
  .kxr-me{margin-top:8px;padding:8px 12px;border-radius:8px;background:#f4f6fb;color:#1d2f55;white-space:pre-wrap;overflow-wrap:anywhere}
  .kxr-me b{display:block;font-size:12px;letter-spacing:.5px;text-transform:uppercase;color:#5a6785;margin-bottom:2px}`;
  let styled = false;
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (label, cls, fn) => { const b = mk('button', 'btn ' + (cls || ''), label); b.type = 'button'; if (fn) b.onclick = fn; return b; };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const words = t => (String(t || '').toLowerCase().match(/[a-z0-9']+/g) || []);

  function offlineCheck(o, text) {
    const g = ' ' + words(text).join(' ') + ' ';
    const miss = (o.keywords || []).filter(grp => !grp.some(k => g.includes(String(k).toLowerCase())));
    return { ok: !miss.length && words(text).length >= 2, feedback: miss.length ? 'Not quite — look at the text again and add the key idea.' : 'Good answer!' };
  }

  function mount(box, opt) {
    if (!styled) { const s = mk('style'); s.textContent = css; document.head.appendChild(s); styled = true; }
    const bk = document.body.classList.contains('book'), CK = bk ? 'Check answer' : 'Check ✓';
    const PER = window.KX && KX.session && ((KX.session() || {}).kid || {}).username === 'jacobgao' ? 1 : 2;   // new choice questions for each wrong one
    const st = opt.st, minWords = opt.minWords || 2, pid = opt.id && opt.id.app && opt.id.lesson ? opt.id : null;
    let pushT = 0; const TR = window.KXTrace && pid && !pid.done ? KXTrace.quiz(pid) : null;   // Jacob: time and help for each question (trace.js)
    const push = () => {      // a copy on the server, a moment after the last change
      clearTimeout(pushT); if (!pid || !window.KX || !KX.quizProgressSave) return;
      pushT = setTimeout(() => { const q = st.quiz; if (q && q.list && !q.practice) KX.quizProgressSave(pid.app, pid.lesson, { quiz: q, openQs: st.openQs }).catch(() => {}); }, 1200);
    };
    const save = () => { if (st.quiz) st.quiz.at = Date.now(); opt.save(); push(); };
    const Q = st.quiz || (st.quiz = null);
    const isGen = k => typeof k === 'string' && /^g\d+$/.test(k), fmt = t => opt.fmt ? opt.fmt(t) : document.createTextNode(t);
    const mcqAt = (k) => isGen(k) ? st.quiz.gen[+k.slice(1)] : opt.mcq[k];
    const list = mk('div'); box.appendChild(list);
    const bar = mk('div', 'bar'); box.appendChild(bar);

    // ---- choose questions ----
    function useCount(kind) { const u = {}; ((st.quiz && st.quiz.used && st.quiz.used[kind]) || []).forEach(k => { u[k] = (u[k] || 0) + 1; }); return u; }
    function pickFrom(poolKeys, n, exclude, kind) {
      const u = useCount(kind);
      const long = k => { const m = kind === 'm' && mcqAt(k); return m && m.options.every((o, i) => i === m.answer || o.length < m.options[m.answer].length) ? 1 : 0; };   // the longest option should not give the answer away
      return shuffle(poolKeys.filter(k => !exclude.includes(k))).sort((a, b) => (u[a] || 0) - (u[b] || 0) || long(a) - long(b)).slice(0, n);
    }
    const poolM = () => opt.pool || opt.mcq.map((_, k) => k);   // pool: only these questions (Jacob SSP: the ones that go with today's lesson)
    async function moreMcqs(n) {   // ask the AI for new multiple-choice questions about the same text
      if (!n || !opt.text || !window.KX || !KX.ai) return [];
      try {
        const r = await KX.ai('make-questions', { passage: opt.text.passage, level: opt.text.level, count: Math.min(5, n), lang: opt.lang || 'en' });
        const qs = (r && r.questions) || [];
        return qs.filter(q => q && q.q && Array.isArray(q.options) && q.options.length === 4 && q.answer >= 0 && q.answer <= 3)
          .map(q => ({ q: q.q, options: q.options, answer: q.answer, explain: q.why || '' }));
      } catch (e) { return []; }
    }
    function newRound(items) {
      if (st.quiz.list) (st.quiz.hist = st.quiz.hist || []).push({ r: st.quiz.round, list: st.quiz.list, ans: st.quiz.ans, res: st.quiz.res });   // keep this try for the review
      st.quiz.round = (st.quiz.round || 0) + 1;
      st.quiz.list = items.map(it => it.t === 'm' ? { t: 'm', k: it.k, order: shuffle(mcqAt(it.k).options.map((_, j) => j)) } : { t: 'o', k: it.k });
      st.quiz.ans = {}; st.quiz.res = {};
      items.forEach(it => { (st.quiz.used[it.t === 'm' ? 'm' : 'o'] = st.quiz.used[it.t === 'm' ? 'm' : 'o'] || []).push(it.k); });
      save();
    }
    function start() {
      const was = st.skip || {}; st.quiz = { round: 0, used: { m: [...(was.m || [])], o: [...(was.o || [])] },   // skip: questions of a try that was taken back
         gen: [], tries: 0, firstRight: null, firstTotal: null };
      const m = opt.pick ? opt.pick() : pickFrom(poolM(), opt.first.mcq, [], 'm');
      const o = opt.pickOpen ? opt.pickOpen() : pickFrom((opt.open || []).map((_, k) => k), (opt.first || {}).open || 0, [], 'o');
      newRound([...m.map(k => ({ t: 'm', k })), ...o.map(k => ({ t: 'o', k }))]);
    }
    async function retry() {
      const q = st.quiz, cur = q.list;
      const wrongM = cur.filter((it, i) => it.t === 'm' && q.res[i] && !q.res[i].ok).length;
      const wrongO = cur.filter((it, i) => it.t === 'o' && q.res[i] && !q.res[i].ok);
      const curM = cur.filter(it => it.t === 'm').map(it => it.k), curO = cur.filter(it => it.t === 'o').map(it => it.k);
      let m = opt.like ? opt.like(cur.filter((it, i) => it.t === 'm' && q.res[i] && !q.res[i].ok).map(it => it.k), curM, useCount('m'))
        : pickFrom(poolM().concat(q.gen.map((_, i) => 'g' + i)), wrongM * PER, curM, 'm');
      const uM = useCount('m'); const fresh = m.filter(k => !uM[k]);
      if (!opt.like && fresh.length < wrongM * PER) {   // not enough never-used questions → ask the AI for new ones
        const need = wrongM * PER - fresh.length;
        bar.replaceChildren(mk('span', 'muted', 'Making new questions…'));
        const made = await moreMcqs(need);
        made.forEach(g => { q.gen.push(g); });
        if (made.length) {
          const genKeys = made.map((_, i) => 'g' + (q.gen.length - made.length + i));
          m = fresh.concat(genKeys).concat(m.filter(k => uM[k])).slice(0, wrongM * PER);
        }
      }
      let o = pickFrom((opt.open || []).map((_, k) => k), wrongO.length, curO, 'o');
      if (o.length < wrongO.length) o = o.concat(wrongO.map(it => it.k).filter(k => !o.includes(k))).slice(0, wrongO.length);   // no other written question left
      newRound([...m.map(k => ({ t: 'm', k })), ...o.map(k => ({ t: 'o', k }))]);
      render();
      window.scrollTo(0, Math.max(0, box.getBoundingClientRect().top + scrollY - 80));
    }

    // ---- show the list ----
    function render() {
      list.replaceChildren(); bar.replaceChildren();
      const q = st.quiz;
      const nm = q.list.filter(x => x.t === 'm').length, no = q.list.filter(x => x.t === 'o').length;
      list.appendChild(mk('div', 'kxq-round', bk ? (q.round === 1 ? 'Exercise' : `Exercise: retry ${q.round - 1}`) : q.round === 1 ? `First try · ${nm} to choose${no ? ` + ${no} to write` : ''}` :
        `Retry ${q.round - 1} · ${nm ? `${nm} new to choose` : ''}${nm && no ? ' + ' : ''}${no ? `${no} new to write` : ''}`));
      if (!bk) list.appendChild(mk('p', 'muted', 'Answer a question, then press “Check ✓” to see if it is right. When every question is checked, you will see if you need a retry.'));
      q.list.forEach((it, i) => list.appendChild(it.t === 'm' ? mcqCard(it, i) : openCard(it, i)));
      summary();
    }
    const addHelp = (card, x) => { const n = opt.help && !st.quiz.practice && opt.help({ ...x, refresh: () => { bar.replaceChildren(); summary(); } }); if (n) card.appendChild(n); };
    function mcqCard(it, i) {
      const q = st.quiz, m = mcqAt(it.k), res = q.res[i];
      const card = mk('div', 'q' + (res ? (res.ok ? ' right' : ' wrong') : ''));
      card.dataset.ask = 1; card.kxask = () => ({ q: m.q, options: m.options, correct: m.options[m.answer], picked: q.ans[i] != null ? m.options[q.ans[i]] : '', open: !q.res[i] });   // for the teacher in the corner (askteacher.js)
      const ex = opt.extra && opt.extra(m, i ? mcqAt(q.list[i - 1].k) : null, !!res); if (ex) card.appendChild(ex);
      if (m.old) card.appendChild(mk('p', 'muted small', m.old));
      const h = mk('h3'); h.append(mk('span', 'num', `${i + 1}.`), fmt(m.q));
      if (!bk && isGen(it.k)) h.appendChild(mk('span', 'kxq-new', 'NEW'));
      card.appendChild(h); const fg = opt.fig && opt.fig(m); if (fg) card.appendChild(fg);
      const opts = mk('div', 'opts'); opts.setAttribute('role', 'radiogroup');
      const chk = btn(CK, 'kxq-check small', () => {
        if (q.ans[i] == null || q.res[i]) return;
        q.res[i] = { ok: q.ans[i] === m.answer }; if (window.KXAttn && !q.practice) KXAttn.answer({ ok: q.res[i].ok, words: `${m.q} ${m.options.join(' ')}`.split(/\s+/).length, first: q.round === 1 }); if (TR && !q.practice) TR.done(q.round, i, m.q, m.options, q.res[i].ok); if (opt.onAnswer) opt.onAnswer(it.k, q.res[i].ok, q.round); save(); render();
      });
      it.order.forEach((j, n) => {
        const b = mk('button', 'opt'); b.type = 'button'; b.setAttribute('role', 'radio');
        b.append(mk('span', 'k', 'ABCD'[n]), mk('span', '', m.options[j]));
        const sel = q.ans[i] === j; if (sel) b.classList.add('sel'); b.setAttribute('aria-checked', String(sel));
        if (res) { b.disabled = true; if (j === m.answer) b.classList.add('good'); else if (sel) b.classList.add('badpick'); }
        else b.onclick = () => { q.ans[i] = j; if (TR && !q.practice) TR.touch(q.round, i, m.q, m.options); save(); opts.querySelectorAll('.opt').forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-checked', String(x === b)); }); chk.disabled = false; };
        opts.appendChild(b);
      });
      card.appendChild(opts);
      if (res) card.appendChild(mk('div', 'kxq-res ' + (res.ok ? 'ok' : 'bad'), res.ok ? `${bk ? 'Correct.' : '✓ Correct!'} ${m.explain || ''}` : `${bk ? 'Incorrect. The answer is' : '✗ The right answer is'} “${String(m.options[m.answer]).replace(/[.!?]$/, '')}”. ${m.explain || ''}`));
      else { chk.disabled = q.ans[i] == null; card.appendChild(chk); }
      addHelp(card, { i, round: q.round, m, res, pick: res && q.ans[i] != null ? m.options[q.ans[i]] : '' });
      return card;
    }
    function openCard(it, i) {
      // the written questions this quiz was made with (kept with the quiz, also when it came from another computer)
      const q = st.quiz, o = (Array.isArray(st.openQs) && st.openQs[it.k]) || (opt.open || [])[it.k], res = q.res[i];
      const zh = opt.lang === 'zh';
      if (!o) {      // the question itself is not here yet: never break the quiz, say so and keep the answers
        const c = mk('div', 'q');
        c.appendChild(mk('h3', '', `${i + 1}. ✍️`));
        c.appendChild(mk('div', 'kxq-res bad', zh ? '⏳ 这道写的题现在打不开（批改助手暂时连不上）。你的答案都已保存，等一会儿回来再做。'
          : '⏳ This written question can’t be opened right now (the marking helper isn’t reachable). Your answers are saved — come back a little later.'));
        return c;
      }
      const card = mk('div', 'q' + (res ? (res.ok ? ' right' : ' wrong') : ''));
      card.dataset.ask = 1; card.kxask = () => ({ q: o.q, options: [], correct: o.answer, picked: q.ans[i] || '', open: !q.res[i] });
      if (o.old) card.appendChild(mk('p', 'muted small', o.old));
      const h = mk('h3'); h.append(mk('span', 'num', `${i + 1}.`), document.createTextNode(o.q)); h.appendChild(mk('span', 'tag', bk ? '(written answer)' : '✍️ write'));
      card.appendChild(h);
      const ta = mk('textarea'); ta.placeholder = opt.placeholder || (bk ? 'Write your answer here. Key words are accepted.' : 'A few key words are enough…'); ta.setAttribute('aria-label', o.q);
      ta.spellcheck = false; ta.value = q.ans[i] || '';
      card.appendChild(ta);
      if (res) {
        ta.readOnly = true;
        card.appendChild(mk('div', 'kxq-res ' + (res.ok ? 'ok' : 'bad'), (bk ? (res.ok ? 'Correct. ' : 'Incorrect. ') : res.ok ? '✓ ' : '✗ ') + (res.feedback || (bk ? '' : res.ok ? 'Good answer!' : 'Not quite.'))));
        const md = mk('div', 'kxq-model'); md.append(mk('b', '', bk ? 'Model answer' : 'A good answer'), document.createTextNode(o.answer)); card.appendChild(md);
      } else {
        const chk = btn(CK, 'kxq-check small', async () => {
          if (words(ta.value).length < minWords) return;
          chk.disabled = true; chk.textContent = 'Checking…'; ta.readOnly = true;
          let r = null; const by = 'ai';
          q.ans[i] = ta.value; save();      // the answer is kept whatever happens next
          try {
            const a = await KX.ai('check-answers', { title: opt.text.title, level: opt.text.level, passage: opt.text.passage, lang: opt.lang || 'en',
              items: [{ question: o.q, key: o.key, model: o.answer, answer: ta.value }] });
            r = a && Array.isArray(a.results) && a.results[0];
          } catch (e) { r = null; }
          if (!r) {      // the marker is stuck or offline: no guessing — keep the answer as a draft and check later
            chk.disabled = false; chk.textContent = zh ? '再试一次 ✓' : 'Try checking again ✓'; ta.readOnly = false;
            need.textContent = zh ? '⏳ 现在暂时批不了。你的答案已保存，等一会儿回来再按“检查”。'
              : '⏳ Can’t mark this right now. Your answer is saved — come back a little later and press Check again.';
            need.className = 'kxq-wait';
            return;
          }
          q.res[i] = { ok: !!r.ok, feedback: r.feedback || '', by }; q.checkedBy = by; if (window.KXAttn) KXAttn.answer({ ok: true, first: q.round === 1 }); if (TR) TR.done(q.round, i, o.q, null, q.res[i].ok); save(); render();
        });
        const need = mk('span', 'muted', ''); need.style.marginLeft = '10px'; need.style.fontSize = '14px';
        const paint = () => { const n = words(ta.value).length; chk.disabled = n < minWords; need.textContent = n && n < minWords ? `Write at least ${minWords} words, then press Check.` : ''; };
        paint();
        ta.oninput = e => { q.ans[i] = ta.value; if (TR) TR.input(q.round, i, o.q, e, ta.value.length); save(); paint(); };
        if (TR) ta.addEventListener('paste', e => { const t = e.clipboardData && e.clipboardData.getData('text') || ''; if (t.length) TR.paste(q.round, i, o.q, t.length); });
        card.append(chk, need);
      }
      addHelp(card, { i, round: q.round, m: { q: o.q, options: [], correct: o.answer }, open: true, res, pick: res ? q.ans[i] : '' });
      return card;
    }
    function summary() {
      const q = st.quiz, n = q.list.length, checked = Object.keys(q.res).length;
      if (checked < n) { bar.appendChild(mk('span', 'muted', `${checked} of ${n} checked`)); return; }
      const right = q.list.filter((_, i) => q.res[i].ok).length;
      if (q.round === 1 && q.firstRight == null) { q.firstRight = right; q.firstTotal = n; }
      if (!q.counted) { q.tries = (q.tries || 0) + 1; q.counted = true; }
      save(); if (opt.onFirst) opt.onFirst(q);
      const box2 = mk('div', 'kxq-sum' + (right === n ? ' ok' : ''));
      if (right === n) {
        box2.textContent = `${bk ? '' : '✓ '}All ${n} right${q.round > 1 ? ` (after ${q.round - 1} retr${q.round > 2 ? 'ies' : 'y'})` : ' on the first try'}${bk ? '.' : '!'}`;
        bar.appendChild(box2);
        if (!q.passed) { q.passed = true; save(); upload(st, save, opt.id); opt.onPass({ tries: q.tries, firstRight: q.firstRight, firstTotal: q.firstTotal, checkedBy: q.checkedBy || 'none' }); }
        return;
      }
      if (opt.max && q.round >= opt.max) {      // the last try: finished, also with wrong answers (they come back another day)
        box2.textContent = `${right} of ${n} right. These questions are finished.`; bar.appendChild(box2);
        const w = opt.hold && opt.hold(q); if (w) { bar.appendChild(mk('p', 'kxq-wait', w)); return; }
        if (!q.passed) { q.passed = true; save(); upload(st, save, opt.id); opt.onPass({ tries: q.tries, firstRight: q.firstRight, firstTotal: q.firstTotal, checkedBy: q.checkedBy || 'none' }); }
        return;
      }
      const wm = q.list.filter((it, i) => it.t === 'm' && !q.res[i].ok).length, wo = q.list.filter((it, i) => it.t === 'o' && !q.res[i].ok).length;
      box2.append(`${right} of ${n} right. Your retry list: `, mk('b', '', [wm ? `${wm * PER} new question${wm * PER > 1 ? 's' : ''} to choose` : '', wo ? `${wo} new question${wo > 1 ? 's' : ''} to write` : ''].filter(Boolean).join(' + ')),
        PER === 1 ? ' (1 new question of the same type for each wrong one).' : ' (2 new for each wrong choice question, 1 new for each wrong written one).');
      bar.appendChild(box2);
      const wait = opt.hold && opt.hold(q); if (wait) { bar.appendChild(mk('p', 'kxq-wait', wait)); return; }
      bar.appendChild(btn(opt.retryText ? opt.retryText(wm * PER + wo) : bk ? 'Start the retry questions' : '↻ Start my retry list', 'big', () => { q.counted = false; retry(); }));
    }

    // ---- review: every try of a finished quiz ----
    function review() {
      list.replaceChildren(); bar.replaceChildren();
      const q = st.quiz, opens = (st.openQs && st.openQs.length ? st.openQs : null) || (opt.id && opt.id.open) || opt.open || [];
      const rounds = (q.hist || []).concat({ r: q.round, list: q.list, ans: q.ans, res: q.res });
      const ord = n => n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'), name = n => n === 1 ? '1st try' : `${ord(n)} try (retry ${n - 1})`;
      const top = mk('div', 'kxr-top'); top.append(mk('b', '', q.list.some((_, i) => q.res[i] && !q.res[i].ok) ? '✓ Finished' : q.round === 1 ? '✓ Finished — all right on the first try' : `✓ Finished — all right on the ${ord(q.round)} try`));
      if (q.firstRight != null) top.append(`${q.firstRight} of ${q.firstTotal} right on the first try. `);
      top.append('Here is every question from every try, with the right answers.'); list.appendChild(top);
      const body = mk('div'), flt = mk('div', 'kxr-f'); list.append(flt, body);
      const wrongN = rounds.reduce((t, r) => t + r.list.filter((_, i) => r.res[i] && !r.res[i].ok).length, 0);
      const draw = only => {
        flt.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(!!i === only)));
        body.replaceChildren();
        const first = rounds[0].r;
        if (first > 1 && !only) {         // finished before every try was kept: the questions are known, the picks are not
          const left = k => { const u = ((q.used && q.used[k]) || []).slice(); rounds.forEach(r => r.list.forEach(it => { if (it.t === k) { const x = u.lastIndexOf(it.k); if (x >= 0) u.splice(x, 1); } })); return u; };
          const old = left('m').map(k => ({ t: 'm', k })).concat(left('o').map(k => ({ t: 'o', k })));
          if (old.length) {
            const h = mk('div', 'kxr-h', first === 2 ? '1st try' : `Tries 1 to ${first - 1}`); body.append(h, mk('p', 'muted', 'Your answers for this part were not saved at that time, so only the questions and the right answers are shown.'));
            old.forEach((it, i) => { const c = card(it, i, null, null, 'answer not saved'); if (c) body.appendChild(c); });
          }
        }
        rounds.forEach(r => {
          const ok = r.list.filter((_, i) => r.res[i] && r.res[i].ok).length; if (only && ok === r.list.length) return;
          const h = mk('div', 'kxr-h', name(r.r)); h.appendChild(mk('span', ok === r.list.length ? 'ok' : '', `${ok} of ${r.list.length} right`)); body.appendChild(h);
          r.list.forEach((it, i) => { const res = r.res[i]; if (only && res && res.ok) return; const c = card(it, i, r.ans[i], res, name(r.r)); if (c) body.appendChild(c); });
        });
      };
      function card(it, i, pick, res, label) {
        const m = it.t === 'm' ? mcqAt(it.k) : opens[it.k]; if (!m) return null;
        const c = mk('div', 'q' + (res ? (res.ok ? ' right' : ' wrong') : ''));
        c.appendChild(mk('span', 'kxr-try ' + (res ? (res.ok ? 'ok' : '') : 'na'), res ? `${label} · ${res.ok ? '✓ right' : '✗ wrong'}` : label));
        const h = mk('h3'); h.append(mk('span', 'num', `${i + 1}.`), fmt(m.q)); const fg = it.t === 'm' && opt.fig && opt.fig(m); if (it.t === 'o') h.appendChild(mk('span', 'tag', bk ? '(written answer)' : '✍️ write')); c.appendChild(h); if (fg) c.appendChild(fg);
        if (it.t === 'm') {
          const os = mk('div', 'opts');
          (it.order || m.options.map((_, j) => j)).forEach((j, n) => {
            const b = mk('div', 'opt' + (j === m.answer ? ' good' : j === pick ? ' badpick' : '')); b.style.cursor = 'default';
            b.append(mk('span', 'k', 'ABCD'[n]), mk('span', '', m.options[j]));
            const tag = j === m.answer ? (j === pick ? '✓ Your answer' : '✓ Right answer') : j === pick ? '✗ Your answer' : ''; if (tag) b.appendChild(mk('span', 'kxr-tag', tag));
            os.appendChild(b);
          });
          c.appendChild(os); if (m.explain) c.appendChild(mk('div', 'kxq-res ' + (res && !res.ok ? 'bad' : 'ok'), m.explain));
        } else {
          if (res) { const me = mk('div', 'kxr-me'); me.append(mk('b', '', 'Your answer'), document.createTextNode(pick || '')); c.appendChild(me); if (res.feedback) c.appendChild(mk('div', 'kxq-res ' + (res.ok ? 'ok' : 'bad'), (res.ok ? '✓ ' : '✗ ') + res.feedback)); }
          const md = mk('div', 'kxq-model'); md.append(mk('b', '', bk ? 'Model answer' : 'A good answer'), document.createTextNode(m.answer)); c.appendChild(md);
        }
        return c;
      }
      const fb = (t, only) => { const b = mk('button', '', t); b.type = 'button'; b.onclick = () => draw(only); flt.appendChild(b); };
      fb('All tries', false); if (wrongN) fb(`Only my mistakes (${wrongN})`, true);
      draw(false);
    }
    function begin() { if (!st.quiz || !st.quiz.list || !st.quiz.list.length) start(); render(); }
    if (st.quiz && st.quiz.passed && st.quiz.list) { review(); upload(st, save, opt.id); }
    else if (opt.id && opt.id.done) {      // finished on another device: get the answers from the server
      list.appendChild(mk('p', 'muted', '⏳ Getting your answers…'));
      (KX.quizReview ? KX.quizReview(opt.id.app, opt.id.lesson) : Promise.resolve(null)).catch(() => undefined).then(d => {
        list.replaceChildren();
        if (d && d.quiz && d.quiz.list) { st.quiz = Object.assign(d.quiz, { synced: true }); if (d.openQs) st.openQs = d.openQs; save(); review(); return; }
        if (st.quiz && st.quiz.list) { render(); return; }
        const t = mk('div', 'kxr-top'); t.append(mk('b', '', '✓ You have finished these questions'), d === undefined ? 'Your answers could not be loaded. Check the internet and open this again.' : 'Your answers are on the device where you did them. Open this lesson there once, and you can then see them here too.');
        list.appendChild(t); bar.appendChild(btn('Practise again (no points)', '', () => { bar.replaceChildren(); start(); st.quiz.practice = true; save(); render(); }));
      });
    } else if (pid && window.KX && KX.quizProgress) {     // a quiz in progress may have been answered elsewhere: the newest copy wins
      const mine = st.quiz && st.quiz.list ? st.quiz : null;
      if (mine) render(); else list.appendChild(mk('p', 'muted', '⏳ Getting your questions…'));
      KX.quizProgress(pid.app, pid.lesson).catch(() => null).then(d => {
        const q = d && d.quiz && d.quiz.list ? d.quiz : null;
        if (q && (!mine || (q.at || 0) > (mine.at || 0))) {
          st.quiz = q; if (Array.isArray(d.openQs) && d.openQs.length) st.openQs = d.openQs; opt.save();   // the written questions that belong to this quiz
          if (q.passed) { review(); return; } render(); return;
        }
        if (!mine) { list.replaceChildren(); begin(); }
      });
    } else begin();
    return { reset: () => { st.quiz = null; start(); render(); } };
  }
  /** Keep a finished quiz on the server, so it can be looked at on every device. */
  function upload(st, save, id) {
    const q = st.quiz; if (!id || !id.app || !q || !q.passed || q.synced || q.practice || !window.KX || !KX.quizReviewSave) return Promise.resolve();
    return KX.quizReviewSave(id.app, id.lesson, { quiz: q, openQs: st.openQs }).then(ok => { if (ok) { q.synced = true; save(); } }).catch(() => {});
  }
  /** Lessons finished on this device before their answers were kept on the server. */
  async function backfill(app, lessons, save) { for (const d of Object.keys(lessons || {})) { const st = lessons[d]; if (st && st.quiz && st.quiz.passed && !st.quiz.synced) await upload(st, save, { app, lesson: d }); } }
  /** Written questions made by the AI for a text (Jacob Daily Comprehension, Jacob Daily Bible). Kept in st.openQs, so the
   *  same questions stay with the lesson (and its saved quiz). Returns [] when the AI is not available — the quiz then
   *  uses only multiple-choice questions. */
  const busy = new WeakMap();   // one request per lesson, even when the reading step starts it early
  function openFor(st, save, o) {
    if (Array.isArray(st.openQs) && st.openQs.length) return Promise.resolve(st.openQs);
    if (!busy.has(st)) busy.set(st, makeOpen(st, save, o).finally(() => busy.delete(st)));
    return busy.get(st);
  }
  async function makeOpen(st, save, { passage, title, level, count = 2, lang = 'en' }) {
    if (!window.KX || !KX.ai || !(await KX.aiReady())) return [];
    try {
      const r = await KX.ai('make-open', { passage, title, level, count, lang });
      const qs = ((r && r.questions) || []).filter(q => q && q.q && q.answer).slice(0, count)
        .map(q => ({ q: q.q, answer: q.answer, key: q.key || '', keywords: (q.keywords || []).filter(g => Array.isArray(g) && g.length).slice(0, 3), ai: true }));
      if (qs.length) { st.openQs = qs; save(); }
      return qs;
    } catch (e) { return []; }
  }
  /** The lesson the reading teacher prepared for this child (function reading-coach), or null: then the library lesson is used.
   *  A lesson that was started keeps its own version, on every later visit. */
  async function pack(app, date, st, save) {
    if (!window.KX || !KX.readingPack || date < '2026-12-26' || st.src === 'lib') return null;
    const K = KX.key(app + '-packs'), box = KX.ls.get(K, {}); if (box[date]) return box[date];
    let err = null;
    for (let i = 0; i < 2; i++) {
      try {
        const d = await Promise.race([KX.readingPack(app, date), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 7000))]);
        if (d && Array.isArray(d.paragraphs) && Array.isArray(d.mcq) && d.mcq.length) { box[date] = d; Object.keys(box).sort().slice(0, -6).forEach(k => delete box[k]); KX.ls.set(K, box); st.src = 'ai'; save(); return d; }
        err = null; break;
      } catch (e) { err = e; }
    }
    if (st.src === 'ai') throw err || new Error('lesson');
    st.src = 'lib'; save(); return null;
  }
  /** A parent took a day's lesson back (quiz_progress, app "redo", lesson = the app: { "2026-12-31": { at, skip } }): the copy on this device starts
   *  again, once for each "at". skip = the questions he had, so that the new try begins with others. True when something was cleared. */
  async function redo(app, lessons, save) {
    let r = null; try { r = window.KX && KX.quizProgress ? await KX.quizProgress('redo', app) : null; } catch (e) { return false; }
    const user = ((KX.session() || {}).kid || {}).username; let hit = false;
    Object.keys(r || {}).forEach(d => {
      const x = r[d], old = lessons[d] || {}; if (!x || !x.at || (old.redo || 0) >= x.at) return;
      const had = Object.keys(old).length > 0; lessons[d] = { redo: x.at, skip: x.skip || null }; if (x.keepOpen && old.openQs) lessons[d].openQs = old.openQs;
      const K = KX.key(app + '-packs'), box = KX.ls.get(K, {}); if (box[d]) { delete box[d]; KX.ls.set(K, box); }
      if (d === KX.dayKey()) { const c = 'kx-cap:' + user, m = KX.ls.get(c, {}); if (m[app]) { delete m[app]; KX.ls.set(c, m); } }
      hit = hit || had;
    });
    if (Object.keys(r || {}).length) save(); return hit;
  }
  window.KXQuiz = { mount, openFor, backfill, pack, redo };
})();
