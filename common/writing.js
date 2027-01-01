'use strict';
/* Composition writing with an AI teacher (Supabase function "mark-writing"), shared by Daily English Star and Jacob English Writing.
 *   write → the teacher circles mistakes, shows better sentences and what to add → the child types the whole piece again → marked again …
 * KXWriting.mount(box, { app, key, level, stage, form, title, task, points, picture, min, max, target, showScore, onDraft(result, n), onPass(result, n) })
 *   for a journal: start (text to begin with), stack (his rewrite stands under the marked text), words(count) (own word line), strict (the corrections and one idea of the teacher
 *   must really be in the rewrite, at the latest version `last` (4) passes), count(text) (own way to count words), onAway(text) (called when the teacher cannot be reached for the second time)
 *   target: score needed (0 = no score needed). A piece is passed only from the 2nd version on (one full rewrite), when it is on the task and
 *   reaches the target. Version 2 starts from an empty page (typing it again is the exercise; pasting is off); later ones start from the last text.
 * Everything typed is kept on this device and on the server (quiz_progress), so nothing is lost and it opens on another device too. */
(function () {
  const css = `
  .kxwr-ed{width:100%;min-height:240px;font:18px/1.7 var(--read,Georgia,serif);padding:14px 16px;border:2px solid var(--line,#d6dbe3);border-radius:14px;background:#fff;color:#22252b;resize:vertical;box-sizing:border-box}
  .kxwr-ed.kxwr-blank{min-height:min(62vh,640px);padding:30px 34px;border:1px solid #e3e3e3;border-radius:3px;box-shadow:0 2px 14px rgba(40,30,70,.12);line-height:1.9}@media(max-width:560px){.kxwr-ed.kxwr-blank{padding:20px 18px}}
  .kxwr-ed:focus{outline:none;border-color:var(--brand,#2f62d9)}
  .kxwr-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:10px}.kxwr-n{font-weight:700;color:#5a6472}.kxwr-n.ok{color:#1f7a3c}
  .kxwr-two{display:grid;grid-template-columns:1fr 1fr;gap:18px;align-items:start}@media(max-width:860px){.kxwr-two{grid-template-columns:1fr}}
  .kxwr-two .stick{position:sticky;top:8px}@media(max-width:860px){.kxwr-two .stick{position:static}}
  .kxwr-paper{font:18px/2.15 var(--read,Georgia,serif);white-space:pre-wrap;overflow-wrap:anywhere;background:#fff;color:#22252b;border:1px solid var(--line,#d6dbe3);border-radius:14px;padding:14px 16px}
  .kxwr-m{border:2px solid #d63a3a;border-radius:14px;padding:0 4px}.kxwr-fix{color:#c22b2b;font-weight:700;margin:0 3px;font-size:.92em}
  .kxwr-b{background:linear-gradient(transparent 82%,#7aa7ee 82%)}
  .kxwr-h{font-weight:800;margin:16px 0 6px;font-size:16px}.kxwr-l{margin:0;padding:0;list-style:none;display:grid;gap:8px}
  .kxwr-l li{background:#fff;color:#22252b;border:1px solid var(--line,#d6dbe3);border-left:5px solid #9aa5b4;border-radius:10px;padding:9px 12px;line-height:1.5}
  .kxwr-l.fix li{border-left-color:#d63a3a}.kxwr-l.up li{border-left-color:#2f62d9}.kxwr-l.add li{border-left-color:#c58a00}.kxwr-l.good li{border-left-color:#1f8a4c}
  .kxwr-l s{color:#a12f2f}.kxwr-l small{display:block;color:#5a6472;font-size:14.5px}
  .kxwr-sc{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;padding:14px 16px;border-radius:14px;background:#fff8e1;color:#4d3a00;border:1px solid #f1dc94;font-weight:600}
  .kxwr-sc.ok{background:#e6f6ea;border-color:#9fd8ae;color:#174d28}.kxwr-sc b{font-size:28px}
  .kxwr-wait{margin-top:10px;padding:10px 14px;border-radius:10px;background:#fff8e1;color:#7a5200;font-weight:600}`;
  let styled = false;
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (label, cls, fn) => { const b = mk('button', 'btn ' + (cls || ''), label); b.type = 'button'; if (fn) b.onclick = fn; return b; };
  const words = t => (String(t || '').match(/[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*/g) || []).length;
  const total = r => (r.content || 0) + (r.language || 0) + (r.organisation || 0);
  const lkey = (app, key) => KX.key(`${app}-w:${key}`);

  /** The child's text with circled mistakes (correction in red behind each) and underlined sentences that could be better. */
  function look() { if (styled) return; const s = mk('style'); s.textContent = css; document.head.appendChild(s); styled = true; }
  function paper(text, fb) {
    look();
    const p = mk('div', 'kxwr-paper'), spans = [];
    const put = (from, kind, m) => { let i = -1; do { i = text.indexOf(from, i + 1); if (i < 0) return; } while (spans.some(s => i < s.b && i + from.length > s.a)); spans.push({ a: i, b: i + from.length, kind, m }); };
    (fb.marks || []).forEach(m => put(m.wrong, 'm', m));
    const lines = (fb.better || []).map(x => ({ a: text.indexOf(x.from), n: x.from.length })).filter(x => x.a >= 0), under = i => lines.some(l => i >= l.a && i < l.a + l.n);
    const cuts = new Set([0, text.length]); spans.forEach(s => { cuts.add(s.a); cuts.add(s.b); }); lines.forEach(l => { cuts.add(l.a); cuts.add(l.a + l.n); });
    const c = [...cuts].sort((a, b) => a - b);
    for (let i = 0; i < c.length - 1; i++) {
      const s = spans.find(x => c[i] >= x.a && c[i] < x.b);
      if (s) { if (c[i] === s.a) { const e = mk('span', 'kxwr-m', text.slice(s.a, s.b)); e.title = s.m.why; p.append(e, mk('span', 'kxwr-fix', s.m.right || '(take out)')); } continue; }
      p.appendChild(mk('span', under(c[i]) ? 'kxwr-b' : '', text.slice(c[i], c[i + 1])));
    }
    return p;
  }
  function notes(fb, opt) {
    const w = mk('div'), sec = (t, cls, items) => { if (!items.length) return; const l = mk('ul', 'kxwr-l ' + cls); items.forEach(i => l.appendChild(i)); w.append(mk('div', 'kxwr-h', t), l); };
    const li = (...n) => { const e = mk('li'); e.append(...n); return e; };
    sec('👏 Well done', 'good', (fb.praise || []).map(x => li(x)));
    sec('⭕ Circled: put these right', 'fix', (fb.marks || []).map(m => li(mk('s', '', m.wrong), ' → ', mk('b', '', m.right || '(take out)'), mk('small', '', m.why))));
    sec('✨ Make these sentences better', 'up', (fb.better || []).map(m => li(m.from, mk('br'), '→ ', mk('b', '', m.to), mk('small', '', m.why))));
    sec('➕ Add something here', 'add', (fb.add || []).map(m => li(mk('b', '', m.where), mk('small', '', m.idea))));
    if (fb.next) sec('🎯 Next', '', [li(fb.next)]);
    return w;
  }
  function score(fb, opt, passed) {
    const s = total(fb), e = mk('div', 'kxwr-sc' + (passed || (opt.target ? s >= opt.target : s >= 60) ? ' ok' : ''));
    if (opt.showScore) e.append(mk('b', '', `${s} / 100`), mk('span', '', `Content ${fb.content}/40 · Language ${fb.language}/40 · Organisation ${fb.organisation}/20`), mk('span', '', opt.target ? `Needed: ${opt.target}` : ''));
    else { const n = s >= 85 ? 5 : s >= 70 ? 4 : s >= 55 ? 3 : s >= 35 ? 2 : 1; e.append(mk('b', '', '⭐'.repeat(n)), mk('span', '', ['Keep trying!', 'Good start!', 'Good work!', 'Very good!', 'Wonderful!'][n - 1])); }
    return e;
  }

  function mount(box, opt) {
    look();
    const LK = lkey(opt.app, opt.key), root = mk('div'); box.appendChild(root);
    const count = opt.count || words; let away = 0, st = KX.ls.get(LK, null) || { v: [], cur: opt.start || '' }, t = 0, alive = true, jack = null;
    const push = () => { clearTimeout(t); t = setTimeout(() => KX.quizProgressSave(opt.app, 'w:' + opt.key, st).catch(() => {}), 2500); };
    const save = () => { st.at = Date.now(); KX.ls.set(LK, st); push(); };
    // corrections of the last version that are wrong again in this one
    const still = (fb, n) => { const p = st.v[n - 2]; return p ? (fb.marks || []).filter(m => (p.fb.marks || []).some(q => q.wrong.includes(m.wrong) || m.wrong.includes(q.wrong))) : []; };
    const ok = (fb, n) => n >= 2 && fb.on_task && total(fb) >= (opt.target || 0) && (!opt.strict || n >= (opt.last || 4) || (!still(fb, n).length && (fb.used_idea !== false || !((st.v[n - 2].fb.better || []).length + (st.v[n - 2].fb.add || []).length))));

    function editor(place, first) {
      const n = st.v.length, last = st.v[n - 1];
      const ta = mk('textarea', 'kxwr-ed'); ta.spellcheck = false; ta.setAttribute('autocorrect', 'off'); ta.setAttribute('autocapitalize', 'off'); ta.autocomplete = 'off'; ta.setAttribute('aria-label', 'Your writing');
      if (st.cur == null) st.cur = n >= 2 ? last.text : ''; ta.value = st.cur; if (opt.blank) ta.classList.add('kxwr-blank'); ta.placeholder = first ? (opt.blank ? '' : 'Start writing here…') : 'Type the whole piece again here, with the corrections…';
      const stop = e => { e.preventDefault(); say('Please type it yourself: copying is switched off here.'); }; ta.onpaste = stop; ta.ondrop = stop;
      const cnt = mk('span', 'kxwr-n'), msg = mk('div', 'kxwr-wait'); msg.hidden = true; const say = x => { msg.textContent = x; msg.hidden = !x; };
      const go = btn(first ? '✓ Show it to my teacher' : '✓ Hand in my new version', 'big', hand), bar = mk('div', 'kxwr-bar'); bar.append(go, cnt);
      const paint = () => { const c = count(ta.value); cnt.textContent = opt.words ? opt.words(c) : `${c} words (${opt.min} to ${opt.max})${c > opt.max * 1.3 ? ': that is long, keep only what matters' : ''}`; cnt.classList.toggle('ok', c >= opt.min); go.disabled = c < opt.min; };
      ta.oninput = () => { st.cur = ta.value; save(); paint(); say(''); }; paint();
      async function hand() {
        const text = ta.value.trim(); if (count(text) < opt.min) return;
        if (last && !first && text === last.text.trim()) { say('This is the same as your last version. Use the notes to make it better first.'); return; }
        go.disabled = true; ta.readOnly = true; go.textContent = '⏳ Your teacher is reading… (about 15 seconds)'; say('');
        const fb = await KX.markWriting({ level: opt.level, stage: opt.stage, form: opt.form, title: opt.title, task: opt.task, points: opt.points, picture: opt.picture, min: opt.min, max: opt.max, text,
          before: last ? { text: last.text, marks: last.fb.marks, better: last.fb.better, add: last.fb.add } : undefined });
        if (!fb) { go.textContent = 'Try again ✓'; go.disabled = false; ta.readOnly = false; save(); say('⏳ Your teacher can’t be reached right now. Your writing is saved. Try again in a little while.'); if (++away > 1 && opt.onAway) opt.onAway(text); return; }
        st.v.push({ text, fb, at: Date.now() }); st.cur = null; const k = st.v.length;
        if (ok(fb, k)) st.passed = true; save(); clearTimeout(t); KX.quizProgressSave(opt.app, 'w:' + opt.key, st).catch(push);   // at once: he may leave the page now
        if (!alive) { report(fb, k); return; }
        draw(); report(fb, k); scrollTo(0, Math.max(0, root.getBoundingClientRect().top + scrollY - 70));
      }
      place.append(ta, bar, msg);
    }
    function report(fb, k) { if (ok(fb, k)) opt.onPass(fb, k, st); else if (opt.onDraft) opt.onDraft(fb, k, st); }
    function older(upto) {
      if (upto < 1) return; const d = mk('details', 'card'); d.appendChild(mk('summary', '', `My earlier version${upto > 1 ? 's' : ''}`));
      for (let i = upto - 1; i >= 0; i--) { const v = st.v[i]; d.append(mk('div', 'kxwr-h', `Version ${i + 1}`), score(v.fb, Object.assign({}, opt, { target: 0 })), paper(v.text, v.fb), notes(v.fb, opt)); } root.appendChild(d);
    }
    function draw() {
      if (jack) { jack.close(); jack = null; } root.replaceChildren(); const n = st.v.length, last = st.v[n - 1];
      if (!n) { editor(root, true); return; }
      if (st.passed) { root.append(score(last.fb, opt, true), mk('div', 'kxwr-h', `My final version (version ${n})`), paper(last.text, last.fb), notes(last.fb, opt)); older(n - 1); return; }
      const bad = !last.fb.on_task;
      // Mr Jack first goes through the changes with him, one by one; the page for the rewrite opens after that
      if (opt.teacher && window.KXJack && !bad && !(last.talk && last.talk.done) && !last.skip) {
        root.append(score(last.fb, opt), mk('p', 'muted', 'Mr Jack goes through your work with you, one change at a time. After that you write it again yourself.'));
        const good = (last.fb.praise || []).length ? notes({ praise: last.fb.praise }, opt) : null; if (good) root.append(good);
        jack = KXJack.mount(root, { first: n === 1, info: { stage: opt.stage, form: opt.form, title: opt.title, task: opt.task }, text: last.text, fb: last.fb, saved: last.talk, save: k => { last.talk = k; save(); }, done: k => { last.talk = k || { done: Date.now(), rules: [] }; last.talk.done = last.talk.done || Date.now(); save(); draw(); scrollTo(0, Math.max(0, root.getBoundingClientRect().top + scrollY - 70)); }, skip: () => { last.skip = 1; save(); draw(); } });
        older(n - 1); return;
      }
      root.append(score(last.fb, opt), mk('p', 'muted', bad ? 'This does not answer the task yet. Read the task again and write about it.' : opt.strict && n > 1 ? (still(last.fb, n).length ? `Still to put right: ${still(last.fb, n).map(m => `“${m.wrong}” → “${m.right || 'take it out'}”`).join(', ')}.` : 'The corrections are in. Now also use at least one idea of your teacher: a better sentence or one more detail.') : n === 1 ? 'Your teacher has marked your work. Now type the whole piece again in the box, with every correction and your new ideas.' : opt.target ? `Not at ${opt.target} yet. Use the new notes, improve your text and hand it in again.` : 'Use the new notes, improve your text and hand it in again.'));
      const two = mk('div', opt.stack ? '' : 'kxwr-two'), a = mk('div'), b = mk('div', opt.stack ? '' : 'stick'); a.append(mk('div', 'kxwr-h', `Marked: version ${n}`), paper(last.text, last.fb), notes(last.fb, opt)); b.appendChild(mk('div', 'kxwr-h', `✍️ Version ${n + 1}`)); const ru = window.KXJack && KXJack.rules(last.talk); if (ru) b.appendChild(ru);
      editor(b, false); two.append(a, b); root.appendChild(two); older(n - 1);
    }
    draw();
    KX.quizProgress(opt.app, 'w:' + opt.key).catch(() => null).then(d => { if (alive && d && d.v && (d.at || 0) > (st.at || 0)) { st = d; KX.ls.set(LK, st); draw(); if (st.passed) report(st.v[st.v.length - 1].fb, st.v.length); } });
    return { close: () => { alive = false; if (jack) jack.close(); } };
  }
  window.KXWriting = { mount, paper, notes, total, count: words };
})();
