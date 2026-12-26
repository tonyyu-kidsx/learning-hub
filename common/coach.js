'use strict';
/* The coach (server function study-coach) used by Jacob SSP S3-S4 Studies and by the hints in Joshua's Exam Papers. */
(function () {
  /* ---------- the coach: teaches one idea, asks one check question, then asks him if he understands ----------
   * C = { r: [{ L: lesson, ord, pick, ok }], ok: understood, hard: went on without being sure }. Kept with the step.
   * o = { req: () => input for the server, okText, fallback: node shown when the coach cannot be reached, strict: "I understand" needs a right check answer, onOk } */
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const EN = { again: 'Your coach is finding another way to explain it…', wait: 'Your coach is getting the lesson ready…', fail: 'Your coach cannot be reached right now. Try again in a moment.', retry: 'Try again', goOn: 'I understand, go on', readIt: 'I have read it and I understand', notYet: 'Not right yet. That is fine, let’s look at it again.', ask: 'Do you understand it now?', unclear: 'What is not clear? (you can leave this empty)', another: 'I see my mistake. Ask me another one', other: 'Not yet. Explain it another way', basics: 'I am lost. Start from the basics', later: 'Go on for now. I will ask the coach in the questions', expl: 'Explanation', example: 'Worked example', remember: 'Remember: ', check: 'Quick check', right: '✓ Right. ', wrong: '✗ Not this one. ' };
  const ZH = { again: '老师正在想另一种讲法……', wait: '老师正在准备……', fail: '现在联系不到老师，等一会儿再试。', retry: '再试一次', goOn: '我懂了，继续', readIt: '我看懂了', notYet: '还不对，没关系，我们再看一次。', ask: '现在懂了吗？', unclear: '哪里不明白？（可以不写）', another: '我知道错在哪里了，再考我一题', other: '还不懂，换一种方法讲', basics: '完全不懂，从头讲起', later: '先继续', expl: '讲解', example: '例子', remember: '记住：', check: '试一试', right: '✓ 对了！', wrong: '✗ 不是这个。' };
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
    let fail = false; const t = o.zh ? ZH : EN;
    const ok = hard => { C.ok = true; if (hard) C.hard = true; o.keep(); o.onOk(); };
    const more = async said => { fail = false; const p = teach(C, o, said); draw(); fail = !(await p); if (box.isConnected || o.always) draw(); };
    function draw() {
      box.replaceChildren(); const now = C.r[C.r.length - 1], wait = asking.has(C);
      C.r.forEach((x, n) => {
        const last = x === now && !wait, w = mk(last ? 'div' : 'details', 'cl'); if (!last) w.appendChild(mk('summary', '', `${t.expl} ${n + 1}`));
        w.appendChild(mk('p', 'ci', x.L.intro)); const ol = mk('ol', 'cs'); x.L.steps.forEach(s => ol.appendChild(mk('li', '', s.replace(/^\s*(step\s*|第)?\d+(步|[.):、])[:：]?\s*/i, '')))); w.appendChild(ol);
        if (x.L.example) { const e = mk('div', 'example'); e.append(mk('b', '', t.example), document.createTextNode(x.L.example)); w.appendChild(e); }
        if (x.L.remember) { const e = mk('p', 'cr'); e.append(mk('b', '', t.remember), x.L.remember); w.appendChild(e); }
        if (last) w.appendChild(check(x)); box.appendChild(w);
      });
      if (wait) { const w = mk('p', 'cwait', C.r.length ? t.again : t.wait); w.setAttribute('role', 'status'); box.appendChild(w); if (!C.r.length && o.fallback) box.appendChild(o.fallback()); return; }
      if (fail || !now) {
        box.appendChild(mk('p', 'cwait', t.fail)); if (!now && o.fallback) box.appendChild(o.fallback());
        const r = mk('div', 'row cf'); r.appendChild(bt(t.retry, '', () => more(''))); if (fail && !C.ok) r.appendChild(bt(now ? t.goOn : t.readIt, 'ghost', () => ok(true))); box.appendChild(r); return;
      }
      if (now.ok == null || C.ok) return;
      const f = mk('div', 'cfeel'); f.appendChild(mk('h3', '', o.strict && !now.ok ? t.notYet : t.ask));
      const inp = mk('input'); inp.type = 'text'; inp.maxLength = 300; inp.placeholder = t.unclear; inp.setAttribute('aria-label', t.unclear);
      const r = mk('div', 'row cf'), say = x => more(x + (inp.value.trim() ? ` He writes: ${inp.value.trim()}` : ''));
      if (!o.strict || now.ok) r.appendChild(bt(o.okText, '', () => ok(false))); else r.appendChild(bt(t.another, '', () => say('He sees his mistake in the check question and wants a short explanation and one more check question.')));
      r.append(bt(t.other, 'ghost', () => say('He does not fully understand yet. Explain it another way.')), bt(t.basics, 'ghost', () => say('He is lost. Start from the very basics that come before this idea.')));
      if (o.strict && !now.ok && C.r.length >= 4) r.appendChild(bt(t.later, 'ghost', () => ok(true)));
      f.append(inp, r); box.appendChild(f);
    }
    function check(x) {
      const c = x.L.check, w = mk('div', 'cc'); w.append(mk('div', 'tag', t.check), mk('h3', '', c.q)); const os = mk('div', 'opts');
      x.ord.forEach((j, n) => { const b = mk('button', 'opt' + (x.ok != null && j === c.answer ? ' good' : x.ok === false && j === x.pick ? ' badpick' : '')); b.type = 'button'; b.append(mk('span', 'k', 'ABCD'[n]), mk('span', '', c.options[j])); b.disabled = x.ok != null;
        b.onclick = () => { x.pick = j; x.ok = j === c.answer; o.keep(); draw(); }; os.appendChild(b); });
      w.appendChild(os); if (x.ok != null) { const e = mk('div', 'kxq-res ' + (x.ok ? 'ok' : 'bad'), (x.ok ? t.right : t.wrong) + c.why); e.setAttribute('role', 'status'); w.appendChild(e); } return w;
    }
    if (!C.r.length && !C.ok) more(''); else if (asking.has(C)) { draw(); asking.get(C).then(g => { fail = !g; draw(); }); } else draw();
  }
  window.KXCoach = { mk, bt, coach, teach, asking, lessonText };
})();
