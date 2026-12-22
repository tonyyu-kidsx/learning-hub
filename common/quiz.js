'use strict';
/* Reading-comprehension quiz shared by Joshua Comprehension, Joshua Daily Reading and Jacob Daily Comprehension.
 *
 *  • Every question has its own “Check ✓” button: right/wrong shows at once (multiple choice: the right answer and why;
 *    written: feedback + “A good answer: …”, a complete model sentence). A checked question is locked.
 *  • When every question in the list is checked: all right → the step is passed. Otherwise a RETRY LIST is made:
 *      each wrong multiple-choice question → 2 NEW multiple-choice questions;
 *      each wrong written question → 1 NEW written question.
 *    (e.g. 2 MCQs and 1 written wrong → retry list of 4 MCQs + 1 written). Retry questions are never in the list just
 *    answered; questions never used before come first. If the lesson runs out of multiple-choice questions, new ones
 *    are written by the AI about the same text; only if that fails is an older question reused.
 *  • Everything (list, option order, answers, results) is saved as it goes, so leaving the page or re-reading never loses work.
 *
 *  KXQuiz.mount(box, { st, save, mcq, open, first: { mcq, open }, text: { title, level, passage }, minWords, onPass, lang })
 *    st: an object kept by the app (saved with save()); the quiz keeps its state in st.quiz.
 *    onPass({ tries, firstRight, firstTotal, checkedBy }) is called once when a list is all right. */
(function () {
  const css = `
  .kxq-check{margin-top:10px}
  .kxq-res{margin-top:10px;border-radius:12px;padding:10px 12px;font-weight:600;line-height:1.45}
  .kxq-res.ok{background:#e6f6ea;color:#1f6b33}.kxq-res.bad{background:#fdeaea;color:#a12f2f}
  .kxq-model{margin-top:8px;border-left:4px solid #2f8a3a;background:#f3faf4;padding:8px 12px;border-radius:8px;color:#1d3a25;font-weight:600}
  .kxq-model b{display:block;font-size:12px;letter-spacing:.5px;text-transform:uppercase;color:#2f8a3a;margin-bottom:2px}
  .kxq-round{display:inline-block;font-size:13px;font-weight:800;border-radius:999px;padding:3px 10px;background:#eef1ff;color:#3b4aa0;margin-bottom:6px}
  .kxq-sum{margin-top:14px;padding:14px;border-radius:14px;background:#fff8e1;border:1px solid #f1dc94;font-weight:600}
  .kxq-sum.ok{background:#e6f6ea;border-color:#9fd8ae}
  .kxq-new{font-size:11px;font-weight:800;color:#7a5200;background:#ffe9a8;border-radius:6px;padding:1px 6px;margin-left:6px;vertical-align:middle}`;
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
    const st = opt.st, save = opt.save, minWords = opt.minWords || 2;
    const Q = st.quiz || (st.quiz = null);
    const mcqAt = (k) => (typeof k === 'string' && k[0] === 'g') ? st.quiz.gen[+k.slice(1)] : opt.mcq[k];
    const list = mk('div'); box.appendChild(list);
    const bar = mk('div', 'bar'); box.appendChild(bar);

    // ---- choose questions ----
    function useCount(kind) { const u = {}; ((st.quiz && st.quiz.used && st.quiz.used[kind]) || []).forEach(k => { u[k] = (u[k] || 0) + 1; }); return u; }
    function pickFrom(poolKeys, n, exclude, kind) {
      const u = useCount(kind);
      return shuffle(poolKeys.filter(k => !exclude.includes(k))).sort((a, b) => (u[a] || 0) - (u[b] || 0)).slice(0, n);
    }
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
      st.quiz.round = (st.quiz.round || 0) + 1;
      st.quiz.list = items.map(it => it.t === 'm' ? { t: 'm', k: it.k, order: shuffle(mcqAt(it.k).options.map((_, j) => j)) } : { t: 'o', k: it.k });
      st.quiz.ans = {}; st.quiz.res = {};
      items.forEach(it => { (st.quiz.used[it.t === 'm' ? 'm' : 'o'] = st.quiz.used[it.t === 'm' ? 'm' : 'o'] || []).push(it.k); });
      save();
    }
    function start() {
      st.quiz = { round: 0, used: { m: [], o: [] }, gen: [], tries: 0, firstRight: null, firstTotal: null };
      const m = pickFrom(opt.mcq.map((_, k) => k), opt.first.mcq, [], 'm');
      const o = pickFrom((opt.open || []).map((_, k) => k), opt.first.open || 0, [], 'o');
      newRound([...m.map(k => ({ t: 'm', k })), ...o.map(k => ({ t: 'o', k }))]);
    }
    async function retry() {
      const q = st.quiz, cur = q.list;
      const wrongM = cur.filter((it, i) => it.t === 'm' && q.res[i] && !q.res[i].ok).length;
      const wrongO = cur.filter((it, i) => it.t === 'o' && q.res[i] && !q.res[i].ok);
      const curM = cur.filter(it => it.t === 'm').map(it => it.k), curO = cur.filter(it => it.t === 'o').map(it => it.k);
      const allM = opt.mcq.map((_, k) => k).concat(q.gen.map((_, i) => 'g' + i));
      let m = pickFrom(allM, wrongM * 2, curM, 'm');
      const uM = useCount('m'); const fresh = m.filter(k => !uM[k]);
      if (fresh.length < wrongM * 2) {   // not enough never-used questions → ask the AI for new ones
        const need = wrongM * 2 - fresh.length;
        bar.replaceChildren(mk('span', 'muted', 'Making new questions…'));
        const made = await moreMcqs(need);
        made.forEach(g => { q.gen.push(g); });
        if (made.length) {
          const genKeys = made.map((_, i) => 'g' + (q.gen.length - made.length + i));
          m = fresh.concat(genKeys).concat(m.filter(k => uM[k])).slice(0, wrongM * 2);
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
      list.appendChild(mk('div', 'kxq-round', q.round === 1 ? `First try · ${nm} to choose${no ? ` + ${no} to write` : ''}` :
        `Retry ${q.round - 1} · ${nm ? `${nm} new to choose` : ''}${nm && no ? ' + ' : ''}${no ? `${no} new to write` : ''}`));
      list.appendChild(mk('p', 'muted', 'Answer a question, then press “Check ✓” to see if it is right. When every question is checked, you will see if you need a retry.'));
      q.list.forEach((it, i) => list.appendChild(it.t === 'm' ? mcqCard(it, i) : openCard(it, i)));
      summary();
    }
    function mcqCard(it, i) {
      const q = st.quiz, m = mcqAt(it.k), res = q.res[i];
      const card = mk('div', 'q' + (res ? (res.ok ? ' right' : ' wrong') : ''));
      const h = mk('h3'); h.append(mk('span', 'num', `${i + 1}.`), document.createTextNode(m.q));
      if (typeof it.k === 'string') h.appendChild(mk('span', 'kxq-new', 'NEW'));
      card.appendChild(h);
      const opts = mk('div', 'opts'); opts.setAttribute('role', 'radiogroup');
      const chk = btn('Check ✓', 'kxq-check small', () => {
        if (q.ans[i] == null || q.res[i]) return;
        q.res[i] = { ok: q.ans[i] === m.answer }; save(); render();
      });
      it.order.forEach((j, n) => {
        const b = mk('button', 'opt'); b.type = 'button'; b.setAttribute('role', 'radio');
        b.append(mk('span', 'k', 'ABCD'[n]), mk('span', '', m.options[j]));
        const sel = q.ans[i] === j; if (sel) b.classList.add('sel'); b.setAttribute('aria-checked', String(sel));
        if (res) { b.disabled = true; if (j === m.answer) b.classList.add('good'); else if (sel) b.classList.add('badpick'); }
        else b.onclick = () => { q.ans[i] = j; save(); opts.querySelectorAll('.opt').forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-checked', String(x === b)); }); chk.disabled = false; };
        opts.appendChild(b);
      });
      card.appendChild(opts);
      if (res) card.appendChild(mk('div', 'kxq-res ' + (res.ok ? 'ok' : 'bad'), res.ok ? `✓ Correct! ${m.explain || ''}` : `✗ The right answer is “${String(m.options[m.answer]).replace(/[.!?]$/, '')}”. ${m.explain || ''}`));
      else { chk.disabled = q.ans[i] == null; card.appendChild(chk); }
      return card;
    }
    function openCard(it, i) {
      const q = st.quiz, o = opt.open[it.k], res = q.res[i];
      const card = mk('div', 'q' + (res ? (res.ok ? ' right' : ' wrong') : ''));
      const h = mk('h3'); h.append(mk('span', 'num', `${i + 1}.`), document.createTextNode(o.q)); h.appendChild(mk('span', 'tag', '✍️ write'));
      card.appendChild(h);
      const ta = mk('textarea'); ta.placeholder = opt.placeholder || 'A few key words are enough…'; ta.setAttribute('aria-label', o.q);
      ta.spellcheck = false; ta.value = q.ans[i] || '';
      card.appendChild(ta);
      if (res) {
        ta.readOnly = true;
        card.appendChild(mk('div', 'kxq-res ' + (res.ok ? 'ok' : 'bad'), (res.ok ? '✓ ' : '✗ ') + (res.feedback || (res.ok ? 'Good answer!' : 'Not quite.'))));
        const md = mk('div', 'kxq-model'); md.append(mk('b', '', 'A good answer'), document.createTextNode(o.answer)); card.appendChild(md);
      } else {
        const chk = btn('Check ✓', 'kxq-check small', async () => {
          if (words(ta.value).length < minWords) return;
          chk.disabled = true; chk.textContent = 'Checking…'; ta.readOnly = true;
          let r = null, by = 'ai';
          try {
            const a = await KX.ai('check-answers', { title: opt.text.title, level: opt.text.level, passage: opt.text.passage, lang: opt.lang || 'en',
              items: [{ question: o.q, key: o.key, model: o.answer, answer: ta.value }] });
            r = a && Array.isArray(a.results) && a.results[0];
          } catch (e) { r = null; }
          if (!r) { by = 'offline'; r = offlineCheck(o, ta.value); }
          q.res[i] = { ok: !!r.ok, feedback: r.feedback || '', by }; q.checkedBy = by; save(); render();
        });
        chk.disabled = words(ta.value).length < minWords;
        ta.oninput = () => { q.ans[i] = ta.value; save(); chk.disabled = words(ta.value).length < minWords; };
        card.appendChild(chk);
      }
      return card;
    }
    function summary() {
      const q = st.quiz, n = q.list.length, checked = Object.keys(q.res).length;
      if (checked < n) { bar.appendChild(mk('span', 'muted', `${checked} of ${n} checked`)); return; }
      const right = q.list.filter((_, i) => q.res[i].ok).length;
      if (q.round === 1 && q.firstRight == null) { q.firstRight = right; q.firstTotal = n; }
      if (!q.counted) { q.tries = (q.tries || 0) + 1; q.counted = true; }
      save();
      const box2 = mk('div', 'kxq-sum' + (right === n ? ' ok' : ''));
      if (right === n) {
        box2.textContent = `✓ All ${n} right${q.round > 1 ? ` (after ${q.round - 1} retr${q.round > 2 ? 'ies' : 'y'})` : ' on the first try'}!`;
        bar.appendChild(box2);
        if (!q.passed) { q.passed = true; save(); opt.onPass({ tries: q.tries, firstRight: q.firstRight, firstTotal: q.firstTotal, checkedBy: q.checkedBy || 'none' }); }
        return;
      }
      const wm = q.list.filter((it, i) => it.t === 'm' && !q.res[i].ok).length, wo = q.list.filter((it, i) => it.t === 'o' && !q.res[i].ok).length;
      box2.append(`${right} of ${n} right. Your retry list: `, mk('b', '', [wm ? `${wm * 2} new question${wm * 2 > 1 ? 's' : ''} to choose` : '', wo ? `${wo} new question${wo > 1 ? 's' : ''} to write` : ''].filter(Boolean).join(' + ')),
        ' (2 new for each wrong choice question, 1 new for each wrong written one).');
      bar.appendChild(box2);
      bar.appendChild(btn('↻ Start my retry list', 'big', () => { q.counted = false; retry(); }));
    }

    if (!st.quiz || !st.quiz.list || !st.quiz.list.length) start();
    render();
    return { reset: () => { st.quiz = null; start(); render(); } };
  }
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
  window.KXQuiz = { mount, openFor };
})();
