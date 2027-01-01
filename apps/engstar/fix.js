'use strict';
/* Find and fix (Daily English Star, Joshua, from 2 Jan 2027): no choices. He taps the word that is wrong and types the right one.
 *  A sentence has one or two mistakes. Every wrong tap or wrong word counts as “not at the first try”; help comes step by step: the rule, then the place, then the word.
 *  After the list, every sentence missed brings a NEW one of the same part (two such rounds at most). What he types is not kept, only right or wrong.
 *  ESFix.mount(box, { st, save, ids, like(missedIds, usedIds) → ids, get(id) → { q, why, part }, onAnswer(id, right, round), onPass({ right, total, tries, items }) }) */
window.ESFix = (() => {
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const tidy = t => String(t).replace(/[‘’`´]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim(), bare = t => tidy(t).replace(/^["'(]+|["'().,!?;:]+$/g, '');
  /** The sentence as words; a wrong one carries its right forms. */
  function parse(q) {
    const out = []; let n = 0;
    q.replace(/\{([^{}]*)\}/g, (_, x) => '\u0001' + x.replace(/ /g, '\u0002') + '\u0003').split(' ').forEach(w => {
      const m = w.match(/^(.*?)\u0001(.*?)\u0003(.*)$/); if (!m) { out.push({ t: w }); return; }
      const [a, b] = m[2].replace(/\u0002/g, ' ').split(/>(.*)/s), right = b.split('/'); out.push({ t: m[1] + a + m[3], pre: m[1], post: m[3], wrong: a, right, i: n++ }); });
    return out;
  }
  const same = (w, typed) => {
    const v = tidy(typed), marks = bare(w.wrong).toLowerCase() === bare(w.right[0]).toLowerCase() && tidy(w.wrong).toLowerCase() !== tidy(w.right[0]).toLowerCase(), cap = tidy(w.wrong).toLowerCase() === tidy(w.right[0]).toLowerCase();
    return w.right.some(r => marks ? v.toLowerCase() === tidy(r).toLowerCase() : cap ? bare(v) === bare(r) : bare(v).toLowerCase() === bare(r).toLowerCase());
  };
  const plain = q => parse(q).map(w => w.t).join(' '), fixed = q => parse(q).map(w => w.right ? w.pre + w.right[0] + w.post : w.t).join(' ');

  function mount(box, o) {
    const st = o.st; if (!st.list) Object.assign(st, { list: o.ids(), at: 0, round: 1, got: [], miss: 0, res: {}, used: [], items: [] }); o.save(); let sel = -1, seen = Date.now();
    const say = (b, ok, ...x) => { b.replaceChildren(); b.className = 'kxq-res ' + (ok ? 'ok' : 'no'); x.forEach(t => b.append(typeof t === 'string' ? mk('p', '', t) : t)); };
    function next() {
      st.at++; st.got = []; st.miss = 0; sel = -1; seen = Date.now();
      if (st.at >= st.list.length) {
        const bad = st.list.filter(id => st.res[id] === 0); st.used = st.used.concat(st.list);
        if (st.round === 1) { st.total = st.list.length; st.right = st.total - bad.length; }
        const more = bad.length && st.round < 3 ? o.like(bad, st.used) : [];
        if (more.length) { st.round++; st.list = more; st.at = 0; o.save(); return paint(`${bad.length === 1 ? 'One was' : bad.length + ' were'} hard. Here ${more.length === 1 ? 'is a new one' : 'are ' + more.length + ' new ones'} like ${bad.length === 1 ? 'it' : 'them'}.`); }
        st.passed = true; o.save(); box.replaceChildren(); return o.onPass({ right: st.right, total: st.total, tries: st.round, items: st.items });
      }
      o.save(); paint(); }
    function paint(head) {
      const id = st.list[st.at], x = o.get(id), ws = parse(x.q), wrong = ws.filter(w => w.right), left = () => wrong.filter(w => !st.got.includes(w.i)).length;
      box.replaceChildren(); const c = mk('section', 'card fx'); c.append(mk('div', 'muted small', `${st.round > 1 ? 'New sentence' : 'Sentence'} ${st.at + 1} of ${st.list.length} · ${x.part}`)); if (head) c.append(mk('p', 'fx-new', head));
      const ask = mk('h2', 'fx-ask'), line = mk('div', 'fx-line'), form = mk('form', 'fx-form'), lab = mk('label', '', ''), inp = mk('input'), chk = mk('button', 'btn', 'Check ✓'), res = mk('div'); res.setAttribute('aria-live', 'polite');
      lab.htmlFor = inp.id = 'fx-in'; if (inp.id !== 'fx-in') inp.id = 'fx-in'; Object.assign(inp, { type: 'text', autocomplete: 'off', spellcheck: false, maxLength: 30 }); inp.setAttribute('autocorrect', 'off'); inp.setAttribute('autocapitalize', 'none'); chk.type = 'submit'; form.append(lab, inp, chk); form.hidden = true;
      const words = () => { ask.textContent = left() > 1 ? 'Two words are wrong. Tap one of them.' : st.got.length ? 'Good! One more word is wrong. Tap it.' : 'One word is wrong. Tap it.'; line.replaceChildren();
        ws.forEach((w, k) => { const done = w.right && st.got.includes(w.i), b = mk('button', 'fx-w' + (done ? ' ok' : k === sel ? ' sel' : w.right && st.show ? ' hint' : ''), done ? w.pre + w.right[0] + w.post : w.t); b.type = 'button'; b.disabled = !!done || !left(); b.setAttribute('aria-pressed', String(k === sel)); b.onclick = () => { sel = k; inp.value = ''; words(); form.hidden = false; lab.textContent = `Change “${w.t}” to:`; inp.focus({ preventScroll: true }); }; line.append(b); }); };
      form.onsubmit = e => { e.preventDefault(); const w = ws[sel], v = inp.value; if (!w || !v.trim()) { say(res, false, 'Type the right word first.'); return; }
        if (!w.right) { st.miss++; st.show = st.miss >= 3; o.save(); sel = -1; form.hidden = true; words(); say(res, false, `“${w.t}” is fine. Read the sentence again slowly.`, ...(st.miss >= 2 ? [`Think about this: ${x.why}`] : []), ...(st.show ? ['Look at the word with the dotted line.'] : [])); return; }
        if (!same(w, v)) { st.miss++; o.save(); inp.select(); say(res, false, 'Yes, this word is wrong! But that is not the right change yet.', ...(st.miss >= 2 ? [`Think about this: ${x.why}`] : []), ...(st.miss >= 3 ? [`The right word is “${w.right[0]}”. Type it.`] : [])); return; }
        st.got.push(w.i); sel = -1; form.hidden = true; st.show = false; words(); if (left()) { o.save(); res.className = ''; res.replaceChildren(); return; }
        const ok = !st.miss; st.res[id] = ok ? 1 : 0; st.items.push([id, ok ? 1 : 0]); o.onAnswer(id, ok, st.round); if (window.KXAttn && KXAttn.answer) KXAttn.answer({ ok, words: ws.length, first: st.round === 1 }); end(ok); };
      const end = ok => { ask.textContent = ok ? 'Right at the first try! ⭐' : 'Now it is right.'; const n = mk('button', 'btn green', st.at + 1 < st.list.length ? 'Next sentence ▶' : 'Go on ▶'); n.type = 'button'; n.onclick = next; say(res, true, `✓ ${fixed(x.q)}`, x.why, n); n.focus({ preventScroll: true }); };
      c.append(ask, line, form, res); box.append(c); words(); if (st.res[id] != null && !left()) end(!!st.res[id]);
    }
    paint();
  }
  return { mount, parse, same, plain, fixed };
})();
