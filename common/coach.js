'use strict';
/* The coach (server function study-coach) used by Jacob SSP S3-S4 Studies and by the hints in Joshua's Exam Papers. */
(function () {
  /* ---------- the coach: teaches one idea, asks one check question, then asks him if he understands ----------
   * C = { r: [{ L: lesson, ord, pick, ok }], ok: understood, hard: went on without being sure }. Kept with the step.
   * o = { req: () => input for the server, okText, fallback: node shown when the coach cannot be reached, strict: "I understand" needs a right check answer, onOk } */
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const EN = { again: 'Preparing another explanation…', wait: 'Preparing the lesson…', fail: 'The lesson cannot be loaded at the moment.', retry: 'Try again', goOn: 'Continue', readIt: 'I have read this and I understand it', notYet: 'The answer is not correct. Read the explanation again.', ask: 'Do you understand this section?', unclear: 'What is not clear? (optional)', another: 'Set me another question', other: 'Explain it in another way', basics: 'Start from the basics', later: 'Continue to the questions', expl: 'Explanation', example: 'Worked Example', solution: 'Solution', remember: 'Key point', check: 'Practise Now', listen: 'Listen', again2: 'Replay explanation', stop: 'Stop', anim: 'Play animation', anim2: 'Replay animation', fig: 'Figure', back: 'Previous step', next: 'Next step', look: 'Study the figure.', auto: 'Read aloud automatically', get: 'Loading the voice (first use only)', soon: 'Loading…', novoice: 'Audio is not available', now: 'Practise now. ', eg: 'Worked example. ', kp: 'Key point. ', right: 'Correct. ', wrong: 'Incorrect. ' };
  const ZH = { again: '正在准备另一种讲解……', wait: '正在准备讲解……', fail: '暂时无法加载讲解。', retry: '重试', goOn: '继续', readIt: '我看懂了', notYet: '答案不正确，请再看一次讲解。', ask: '这一部分看懂了吗？', unclear: '哪里不明白？（可不填）', another: '再出一题', other: '换一种方法讲解', basics: '从基础讲起', later: '继续做题', expl: '讲解', example: '例题', solution: '解', remember: '重点', check: '练一练', listen: '朗读', again2: '重听讲解', stop: '停止', anim: '播放动画', anim2: '重播动画', fig: '图', back: '上一步', next: '下一步', look: '请看图。', auto: '自动朗读', get: '首次使用，正在加载声音', soon: '正在加载……', novoice: '暂时没有声音', now: '练一练。', eg: '看例题。', kp: '重点：', right: '正确。', wrong: '不正确。' };
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const bt = (x, c, fn) => { const b = mk('button', 'btn ' + (c || ''), x); b.type = 'button'; b.onclick = fn; return b; };
  const lessonText = L => [L.intro, ...L.steps, L.example].join('\n');
  const asking = new WeakMap(), spoken = new WeakSet(), fresh = new WeakSet();      // fresh: came while this page is open
  /** One explanation from the server, added to C. Two calls at the same time share one request. */
  function teach(C, o, said) {
    if (!asking.has(C)) asking.set(C, (async () => {
      const L = KX.studyCoach ? await KX.studyCoach({ ...o.req(), said: said || '', before: C.r.map(x => lessonText(x.L)).slice(-3), avoid: C.r.map(x => x.L.check.q).concat(o.req().avoid || []) }) : null;
      if (L) { const x = { L, ord: shuffle([0, 1, 2, 3]) }; fresh.add(x); C.r.push(x); o.keep(); } return !!L;
    })().finally(() => asking.delete(C)));
    return asking.get(C);
  }
  /** The picture of an explanation: steps with captions, played with the voice or by itself. */
  function picture(x, t, zh, no) {
    if (zh || !window.KXScene || !x.L.visual || x.L.visual.kind === 'none') return null; const s = KXScene.make(x.L.visual); if (!s) return null;
    const w = mk('div', 'cvis'), sb = mk('div', 'stagebox'), cap = mk('p', 'cvcap'), bar = mk('div', 'cvbar'), dots = mk('div', 'dots'), V = window.KXTalk; let i = 0, timer = 0, on = false, seen = false; sb.appendChild(s.el); for (let k = 0; k < s.n; k++) dots.appendChild(mk('i'));
    const go = k => { i = Math.max(0, Math.min(s.n - 1, k)); s.go(i); cap.textContent = s.say[i] || ''; [...dots.children].forEach((d, j) => d.classList.toggle('on', j === i)); bk.disabled = i === 0; nx.disabled = i === s.n - 1; }, quiet = () => { clearTimeout(timer); timer = 0; on = false; face(); }, face = () => { play.textContent = on ? t.stop : seen ? t.anim2 : t.anim; };
    const run = k => { go(k); on = true; seen = true; face(); timer = setTimeout(() => { if (!w.isConnected || k >= s.n - 1) quiet(); else run(k + 1); }, Math.max(2800, (s.say[k] || '').length * 75)); };
    const stop = () => { if (V) V.stop(); quiet(); };
    const start = () => { stop(); const voiced = V && V.can && V.auto && s.say.some(Boolean); if (!voiced) return run(0); on = true; seen = true; go(0); face(); let ok = false; V.play(['', ...s.say], zh, { alive: () => w.isConnected && !!w.offsetParent, on: k => { ok = true; go(k - 1); }, state: st => { if (st === 'fail' && !ok) run(0); else if (/off|fail/.test(st)) { on = false; face(); } } }); };
    const play = bt('', 'ghost small cvp', () => { if (on) stop(); else start(); }), bk = bt('‹', 'ghost small', () => { stop(); go(i - 1); }), nx = bt('›', 'ghost small', () => { stop(); go(i + 1); }); bk.setAttribute('aria-label', t.back); nx.setAttribute('aria-label', t.next);
    const ft = mk('p', 'cvt'); ft.append(mk('b', '', `${t.fig} ${no}`), x.L.visual.title || ''); bar.append(bk, play, nx, dots); w.append(sb, ft, cap, bar); go(0); face(); return { w, s, go: k => { quiet(); seen = true; face(); go(k); }, run: () => run(0), quiet };
  }
  /** Reads the newest explanation aloud and marks the part being read. */
  function voice(w, x, t, zh, pic) {
    const V = window.KXTalk; if (!V || !V.can) return null;
    const bar = mk('div', 'cvoice'), b = bt('', 'ghost small cvb', () => { if (on) V.stop(); else go(); }), s = mk('span', 'cvs'), lb = mk('label', 'cva'), ck = mk('input'); let on = false;
    s.setAttribute('role', 'status'); ck.type = 'checkbox'; ck.checked = V.auto; ck.onchange = () => { V.auto = ck.checked; }; lb.append(ck, t.auto); bar.append(b, s, lb);
    const face = () => { b.textContent = on ? t.stop : spoken.has(x) ? t.again2 : t.listen; }, mark = n => { const f = n - at; if (pic && f >= 0 && f < pic.s.n) { pic.go(f); if (f === 0) { const r = pic.w.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight - 10) pic.w.scrollIntoView({ behavior: 'smooth', block: r.height > innerHeight - 80 ? 'start' : 'center' }); } } w.querySelectorAll('[data-v]').forEach(e => e.classList.toggle('spk', +e.dataset.v === n)); if (pic) pic.w.querySelector('.cvcap').classList.toggle('spk', f >= 0 && f < pic.s.n); };
    const L = x.L, P = [L.intro, ...L.steps.map(clean), pic ? t.look : ''], at = P.length; if (pic) P.push(...pic.s.say); face(); P.push(L.example ? t.eg + L.example : '', L.remember ? t.kp + L.remember : '', t.now + L.check.q);
    const go = () => { spoken.add(x); if (pic) pic.quiet(); V.play(P, zh, { alive: () => w.isConnected && !!w.offsetParent, on: mark, state: (st, pc) => { on = !/off|fail/.test(st); if (!on) mark(-1); face(); s.textContent = st === 'get' ? `${t.get} ${pc}%` : st === 'wait' ? t.soon : st === 'fail' ? t.novoice : ''; } }); };
    // by itself only for a new explanation, and only after he has clicked somewhere on this page
    if (V.auto && fresh.has(x) && !spoken.has(x) && x.ok == null && !(navigator.userActivation && !navigator.userActivation.hasBeenActive)) setTimeout(() => { if (!spoken.has(x) && w.isConnected && w.offsetParent) go(); }, 250);
    return bar;
  }
  const clean = s => s.replace(/^\s*(step\s*|第)?\d+(步|[.):、])[:：]?\s*/i, '');
  function coach(box, C, o) {
    let fail = false; const t = o.zh ? ZH : EN;
    const ok = hard => { C.ok = true; if (hard) C.hard = true; o.keep(); o.onOk(); };
    const more = async said => { fail = false; if (window.KXTalk && KXTalk.auto && (box.offsetParent || !box.isConnected)) KXTalk.prepare(o.zh); const p = teach(C, o, said); draw(); fail = !(await p); if (box.isConnected || o.always) draw(); };
    function draw() {
      box.replaceChildren(); const now = C.r[C.r.length - 1], wait = asking.has(C);
      C.r.forEach((x, n) => {
        const last = x === now && !wait, w = mk(last ? 'div' : 'details', 'cl'); if (!last) w.appendChild(mk('summary', '', `${t.expl} ${n + 1}`));
        const pic = picture(x, t, o.zh, n + 1), vb = last ? voice(w, x, t, o.zh, pic) : null; if (vb) w.appendChild(vb);
        w.appendChild(mk('p', 'ci', x.L.intro)); const ol = mk('ol', 'cs'); x.L.steps.forEach(s => ol.appendChild(mk('li', '', clean(s)))); w.appendChild(ol); if (pic) w.appendChild(pic.w);
        if (x.L.example) { w.appendChild(KXBook.example(x.L.example, t, n + 1)); }
        if (x.L.remember) { const e = mk('div', 'cr'); e.append(mk('b', '', t.remember), mk('p', '', x.L.remember)); w.appendChild(e); }
        if (vb) [w.querySelector('.ci'), ...ol.children, mk('i'), ...(pic ? Array.from({ length: pic.s.n }, () => mk('i')) : []), w.querySelector('.example') || mk('i'), w.querySelector('.cr') || mk('i')].forEach((e, i) => { e.dataset.v = i; });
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
      const c = x.L.check, w = mk('div', 'cc'); w.append(mk('div', 'pnow', t.check), mk('h3', '', c.q)); w.dataset.ask = 1; w.kxask = () => ({ q: c.q, options: c.options, correct: c.options[c.answer], picked: x.pick == null ? '' : c.options[x.pick], open: x.ok == null }); const os = mk('div', 'opts');
      x.ord.forEach((j, n) => { const b = mk('button', 'opt' + (x.ok != null && j === c.answer ? ' good' : x.ok === false && j === x.pick ? ' badpick' : '')); b.type = 'button'; b.append(mk('span', 'k', (window.KXKeys || 'ABCD')[n]), mk('span', '', c.options[j])); b.disabled = x.ok != null;
        b.onclick = () => { x.pick = j; x.ok = j === c.answer; spoken.add(x); if (window.KXTalk) KXTalk.stop(); o.keep(); draw(); }; os.appendChild(b); });
      w.appendChild(os); if (x.ok != null) { const e = mk('div', 'kxq-res ' + (x.ok ? 'ok' : 'bad'), (x.ok ? t.right : t.wrong) + c.why); e.setAttribute('role', 'status'); w.appendChild(e); } return w;
    }
    if (!C.r.length && !C.ok) more(''); else if (asking.has(C)) { draw(); asking.get(C).then(g => { fail = !g; draw(); }); } else draw();
  }
  window.KXCoach = { mk, bt, coach, teach, asking, lessonText };
})();
