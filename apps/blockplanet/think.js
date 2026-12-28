'use strict';
/* Both boys: no guessing and no trying until it fits. One rule for every question with answers to choose from (jobs, airport quiz, visitors, trips, vault, puzzles, friends, notes on the way).
 * 1. Two first answers in a row without time to read: for the next three questions he can only choose after a short reading time.
 * 2. After a wrong answer the others rest for some seconds, longer when he had not read the question. So clicking through them is never faster than thinking.
 * 3. Joshua can ask for help twice a day: Ms Tan tells him the answer, and he chooses it himself. He always sees how many times are left.
 * Nothing is taken away, and a careful player never notices rule 1. Mum and Dad see the counts (trail: n.ch helped, n.cq questions, n.cf not read, n.cw wrong first, n.ct clicked on at once after a wrong answer). */
(function (J) {
  const H = J.Think = { rushed: () => false, need: () => 0 }; if (!document.querySelector) return; const JAC = J.JAC, HELPS = 2;
  const Q = '#panel .four4, #panel .four, .st-four, #bit .o3', st = new WeakMap(); let last = performance.now(), run = 0, lock = 0, calm = 0, rushed = false, note = '';
  const T = { read: 'Read the question and all the answers first.', slow: 'Slow down a little. Read the question and every answer, then choose. You know more than a guess!', text: 'Read the text first.', no: 'Read the question once more. Why was that one wrong?', go: 'Now choose.', thanks: 'You are really reading now. Well done!', good: 'You read every question with care today. That is how strong students work.', in: s => ` You can choose in ${s} s.` },
    EASY = { read: 'Read the question and all the answers first.', slow: 'Slow down a little. Read the question and all the answers, then choose. You can do it!', no: 'Not that one. Read the question again and think.', go: 'Now you can choose.', thanks: 'You are reading so well now!', good: 'You read every question today. Super!' },
    ZH = { read: '先把题目和每个答案都读一读。', slow: '慢一点，先读题目和每个答案，再选。你可以的！', no: '不是这个。再读一次题目，想一想。', go: '现在可以选了。', thanks: '你现在读得很认真！', good: '你今天每题都认真读了，真棒！', in: s => `还有 ${s} 秒可以选。` };
  if (!JAC) Object.assign(T, EASY); const zh = () => !!document.querySelector('#panel.zhq') && document.querySelector('#panel').offsetParent !== null, say9 = k => zh() ? ZH[k] : T[k];
  const words = t => (String(t).match(/\S+/g) || []).length; H.need = t => { const c = (String(t).match(/[\u4e00-\u9fff]/g) || []).length; return Math.max(1.6, Math.min(8, words(String(t).replace(/[\u4e00-\u9fff]/g, ' ')) / (JAC ? 330 : 200) * 60 + c / (JAC ? 9 : 5))); }; H.rushed = () => rushed; H.test = { get state() { return { run, lock, calm, rushed, note }; }, reset() { run = lock = calm = 0; rushed = false; note = ''; } };
  /** The answers this button belongs to, or null. */
  const boxOf = b => { const c = b.closest(Q); if (c) { const h = document.querySelector('#panel h2'); return c.closest('#panel') && h && /^Lunch/.test(h.textContent) ? null : c; } const a = b.closest('#panel .acts'); return a && [...a.children].some(x => x.ok9 !== undefined) ? a : null; };
  const shownBoxes = () => [...document.querySelectorAll(Q + ', #panel .acts')].filter(c => c.firstElementChild && c.offsetParent !== null && boxOf(c.firstElementChild) === c), done = c => !!c.querySelector('.yes, .ok');
  const askOf = c => { const p = c.closest('#panel, #bit, .st-card') || c.parentElement, q = ['.q', '.st-q', '.say:not(.plead)', '.say'].map(s => p.querySelector(s)).find(e => e && e.textContent.trim()); return (q ? q.textContent : '').replace(/\s+/g, ' ').trim(); }, needOf = c => H.need(`${askOf(c)} ${[...c.children].map(b => b.textContent).join(' ')}`);
  /* every question is known by its first button: the windows are built anew for each one */
  const state = c => { const k = c.firstElementChild; let s = st.get(k); if (!s) { s = { t: 0, first: true, miss: 0, until: 0, fast: false, tried: false }; st.set(k, s); const o = c.nextElementSibling; if (o && o.classList.contains('th-w')) o.remove(); if (note) { line(c, say9(note)); note = ''; } else if (lock > 0) line(c, say9('read')); } return s; };
  function line(c, t) { let e = c.nextElementSibling; if (!e || !e.classList.contains('th-w')) { e = document.createElement('p'); e.className = 'th-w'; e.setAttribute('role', 'status'); c.after(e); } if (e.textContent !== t) e.textContent = t; }
  const left = (c, s, n = performance.now()) => Math.max((s.until - n) / 1000, s.first && lock > 0 ? needOf(c) * 1.15 - s.t : 0);
  /* ---------- Joshua: help, twice a day ---------- */
  const HK = () => window.KX && KX.key('bp-help'), today = () => new Date(J.clock() + 288e5).toISOString().slice(0, 10), used = () => { const o = KX.ls.get(HK(), null); return o && o.d === today() ? o.n : 0; }; H.left = () => JAC ? 0 : Math.max(0, HELPS - used());
  const helpOf = c => { const e = c.nextElementSibling; return [e, e && e.nextElementSibling].find(x => x && x.classList.contains('th-h')) || null; };
  function help(c, s) {
    if (JAC || s.helped || s.row && s.row.isConnected || ![...c.children].some(b => b.ok9)) return; const old = helpOf(c); if (old) old.remove();
    const Z = zh(), el = (t, k, x) => { const e = document.createElement(t); e.className = k; if (x) e.textContent = x; if (t === 'button') e.type = 'button'; return e; }, row = s.row = el('div', 'th-h'), e = c.nextElementSibling; (e && e.classList.contains('th-w') ? e : c).after(row);
    const first = () => { const n = H.left(); row.replaceChildren(); if (!n) return row.append(el('span', '', Z ? '今天的 2 次帮忙已经用完了。自己想一想，你可以的！' : `You have used your ${HELPS} helps for today. Think, you can do it!`)); const b = el('button', 'th-ask', Z ? '请人帮忙' : 'Ask for help'); b.onclick = sure; row.append(b, el('span', '', Z ? `今天还剩 ${n} 次，一天只有 ${HELPS} 次` : `${n} left today. You get only ${HELPS} a day.`)); };
    const sure = () => { const n = H.left(); if (!n) return first(); const y = el('button', 'th-ask', Z ? '要，请帮我' : 'Yes, help me'), x = el('button', 'th-no', Z ? '我自己试' : 'No, I will try'); y.onclick = tell; x.onclick = first; row.replaceChildren(el('span', '', Z ? `要用 1 次帮忙吗？用完今天还剩 ${n - 1} 次。` : `Use 1 help now? Then you have ${n - 1} left today.`), y, x); };
    const tell = () => { const n = H.left(), i = [...c.children].findIndex(b => b.ok9), b = c.children[i]; if (!n || i < 0 || done(c)) return first(); KX.ls.set(HK(), { d: today(), n: used() + 1 }); s.helped = true; s.until = 0; s.wait = false; c.classList.remove('think9'); const w = c.nextElementSibling; if (w.classList.contains('th-w')) w.remove(); J.Trail.n('ch'); J.Trail.log({ k: 'help', q: askOf(c).slice(0, 110) }); J.snd.play('pop', .5);
      const a = b.textContent.trim(); row.classList.add('told'); row.replaceChildren(el('b', '', Z ? 'Ms Tan：' : 'Ms Tan:'), el('span', '', Z ? `答案是第 ${i + 1} 个${a ? `：“${a}”` : ''}。读一读，再自己选。今天还剩 ${n - 1} 次帮忙。` : `The answer is number ${i + 1}${a ? `: “${a}”` : ''}. Read it, then choose it yourself. Helps left today: ${n - 1}.`)); };
    first();
  }
  function tick() {
    const n = performance.now(), dt = Math.min(1, (n - last) / 1000); last = n; if (document.hidden) return;
    shownBoxes().forEach(c => { if (done(c)) { const h = helpOf(c); if (h && !h.classList.contains('told')) h.remove(); c.classList.remove('think9'); const e = c.nextElementSibling; if (e && e.classList.contains('th-w')) e.remove(); return; } const s = state(c); s.t += dt; help(c, s); const w = left(c, s, n); if (s.wait && w > 0) line(c, say9(s.miss ? 'no' : 'read') + (zh() ? ZH : T).in(Math.ceil(w))); else if (s.wait) { s.wait = false; line(c, say9('go')); } c.classList.toggle('think9', w > 0); });
  }
  setInterval(tick, 200);
  /** false = not yet: the click must not arrive. */
  function may(c, b) {
    tick(); if (b.disabled || done(c)) return true; const s = state(c); if (s.helped) return true;
    if (left(c, s) > 0) { if (s.miss && !s.tried) { s.tried = true; J.Trail.n('ct'); } s.wait = true; tick(); return false; }
    if (s.first) {
      const fast = s.t < needOf(c); s.first = false; s.fast = rushed = fast; J.Trail.n('cq');
      if (fast) { J.Trail.n('cf'); J.Trail.log({ k: 'care', q: askOf(c).slice(0, 110) }); calm = 0; if (++run >= 2) { run = 0; lock = 3; note = 'slow'; } } else { run = 0; calm++; if (lock > 0 && --lock === 0) note = 'thanks'; else if (calm === 10) note = 'good'; }
    }
    setTimeout(() => {   // what the window made of it
      if (!c.isConnected || done(c) || !b.isConnected || !b.disabled || [...c.children].every(x => x.disabled)) return; if (!s.miss++) J.Trail.n('cw'); s.tried = false; s.until = performance.now() + (s.fast ? 6000 : s.miss > 1 ? 5000 : 3500); s.wait = true; tick();
    }, 0); return true;
  }
  const stop = e => { e.preventDefault(); e.stopImmediatePropagation(); };
  addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('button'); if (!b) return; const c = boxOf(b); if (c) { if (!may(c, b)) stop(e); return; }
    const m = b.closest('#panel .mt>div:last-child'); if (m) { if (performance.now() < (m.wait9 || 0)) return stop(e); setTimeout(() => { if (b.classList.contains('bad')) { m.wait9 = performance.now() + 2500; m.classList.add('think9'); setTimeout(() => m.classList.remove('think9'), 2500); } }, 0); return; }
    if (/^I have read it$/.test(b.textContent)) { const r = b.closest('#panel') && document.querySelector('#panel .rtext'); if (!r) return; const w = words(r.textContent) / 330 * 60 - (st.get(r) || 0); if (w > 0) { stop(e); line(r, `${T.text} ${Math.ceil(w)} s to go.`); } else { const x = r.nextElementSibling; if (x && x.classList.contains('th-w')) x.remove(); } }
  }, true);
  setInterval(() => { const r = document.querySelector('#panel .rtext'); if (r && r.offsetParent !== null && !document.hidden) st.set(r, (st.get(r) || 0) + .25); }, 250);
  /* the note on the way is answered with 1, 2, 3 */
  addEventListener('keydown', e => { if (!/^Digit[123]$/.test(e.code) || e.repeat || e.target.closest && e.target.closest('input, textarea')) return; const c = document.querySelector('#bit .o3'), v = document.querySelector('#veil'); if (!c || c.offsetParent === null || v && !v.hidden) return; const b = c.children[+e.code[5] - 1]; if (b && !may(c, b)) stop(e); }, true);
})(window.JM);
