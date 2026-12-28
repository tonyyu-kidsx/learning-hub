'use strict';
/* Jacob: no guessing. In his question apps this looks at one thing: was there enough time to read a question before he chose an answer?
 * Twice in a row too fast: Coach Jill asks him to slow down, and for the next questions an answer can only be chosen after a short reading time. Three careful ones, and all is as before.
 * Several wrong ones in a row: she sends him back to the text. Halfway a word of courage, at the end praise, but only when he really read everything. No points are lost here.
 * For Mum and Dad: how many questions were answered without reading, and which ones (detail.att, see attn.js and tx.js). */
(function () {
  const ses = window.KX && KX.session && KX.session(), app = (location.pathname.match(/\/apps\/([a-z0-9]+)\//) || [])[1]; if (!ses || ses.kid.username !== 'jacobgao' || window.KXCare || !['jcomp', 'jg2', 'bible', 'focus', 'horrible', 'jlibrary', 'kmexam', 'kmgeo'].includes(app)) return;
  const SAY = {"slow": ["39c5317e6898", "Slow down a little, Jacob. Read the question first, then all the answers. Then choose."], "stop": ["18b268c0c88b", "Stop for a moment and breathe, Jacob. Guessing teaches you nothing, and you are much better than that. Read one question slowly, and then the next one."], "text": ["a044dd8055ab", "These ones are tricky. Go back to the text or your notes, find the right place, and then answer. That is how strong students work."], "half": ["eb9c8cfc1ec1", "You are halfway, Jacob! Keep the same care right to the end."], "good": ["b97de216a031", "You read every question with care, and you finished it. That is exactly how marks go up. I am proud of you!"], "thanks": ["5e80634ffa74", "Thank you for slowing down, Jacob. You are really reading now. Keep going like this!"]}, ROOT = new URL('../../', location.href).href, V = 'https://tonyyu-kidsx.github.io/learning-hub-horrible1/jill/', KEY = KX.key('care'), mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const day = () => { const o = KX.ls.get(KEY, null); return o && o.d === KX.dayKey() ? o : { d: KX.dayKey(), n: 0, half: {}, good: {} }; }, keep = o => KX.ls.set(KEY, o), fresh = () => ({ np: 0, fp: 0, fq: [] });
  let D = fresh(), time = 0, last = Date.now(), run = 0, calm = 0, lock = 0, bad = 0, au = null, shown = 0; const seen = {}, timed = new WeakMap();
  const rest = () => document.querySelector('.kxr, .kxr-b, #kxRest') !== null, onScreen = () => { for (const o of document.querySelectorAll('.opts')) { const r = o.getBoundingClientRect(); if (r.height && r.top < innerHeight && r.bottom > 0) return true; } return false; };
  /* reading time that is left over goes on to the next question, up to 20 seconds: whoever reads the whole page first is not "fast" */
  const tick = () => { const t = Date.now(), dt = Math.min(1500, t - last); last = t; if (!document.hidden && !rest() && onScreen()) time = Math.min(20, time + dt / 1000); }; setInterval(tick, 250);
  const cardOf = o => o.closest('.q') || o.parentElement, textOf = o => { const c = cardOf(o), h = c.querySelector('h3, .qq, .qt'); return ((h || c).textContent || '').replace(/^\s*\d+\s*[.)]?\s*/, '').replace(/\s+/g, ' ').trim(); };
  const need = o => { const q = textOf(o), all = `${q} ${[...o.querySelectorAll('.opt')].map(b => b.textContent).join(' ')}`, zh = (all.match(/[\u4e00-\u9fff]/g) || []).length, w = (all.replace(/[\u4e00-\u9fff]/g, ' ').match(/\S+/g) || []).length; return Math.max(1.6, Math.min(8, w / 330 * 60 + zh / 9)) * (seen[q] ? .4 : 1); };
  const chosen = o => o.querySelector('.opt.sel, .opt[aria-checked="true"], .opt[aria-pressed="true"]');
  addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.opts .opt'); if (!b || b.disabled) return; const o = b.closest('.opts'); if (o.querySelector('.good, .right, .badpick, .wrong') || chosen(o)) return;   // a change of mind or an answer that is already checked
    tick(); const n = need(o), q = textOf(o), left = Math.ceil(n * 1.15 - time);
    if (lock > 0 && left > 0) { e.preventDefault(); e.stopImmediatePropagation(); wait(o, left); return; }
    const fast = time < n; D.np++; if (fast) { D.fp++; if (D.fq.length < 6) D.fq.push(q.slice(0, 110)); run++; calm = 0; time = 0; } else { run = 0; calm++; time -= n; } seen[q] = 1; const h = cardOf(o).querySelector('.kxcare-w'); if (h) h.remove();
    if (lock > 0 && !fast && --lock === 0) say('thanks'); else if (run >= 2) { const d = day(); d.n++; keep(d); run = 0; lock = 3; say(d.n % 2 ? 'slow' : 'stop'); } else half();
  }, true);
  /** The answer is not taken yet: a small line under the question counts the seconds. */
  function wait(o, left) { const c = cardOf(o); let h = c.querySelector('.kxcare-w'); if (!h) { css(); h = mk('p', 'kxcare-w'); h.setAttribute('role', 'status'); o.after(h); } clearInterval(timed.get(o)); const f = () => { tick(); const s = Math.ceil(need(o) * 1.15 - time); h.textContent = s > 0 ? `Read the question and all the answers first. You can choose in ${s} s.` : 'Now choose your answer.'; if (s <= 0 || !h.isConnected) clearInterval(timed.get(o)); }; timed.set(o, setInterval(f, 300)); f(); }
  function half() { const l = [...document.querySelectorAll('.opts')], n = l.filter(chosen).length + 1, d = day(); if (l.length < 6 || n !== Math.ceil(l.length / 2) || d.half[app] || D.fp > 1) return; d.half[app] = 1; keep(d); say('half'); }
  const css = () => { if (document.getElementById('kxcarec')) return; const s = mk('style'); s.id = 'kxcarec'; s.textContent = `.kxcare-w{margin:8px 0 0;padding:9px 13px;border-radius:10px;background:#fff1cc;color:#4a3300;font:600 15.5px/1.4 Inter,system-ui,sans-serif}
#kxcare{position:fixed;right:18px;bottom:18px;z-index:9980;width:min(400px,calc(100vw - 24px));box-sizing:border-box;display:grid;grid-template-columns:76px minmax(0,1fr);gap:4px 14px;align-items:center;background:#fff;color:#2a2230;border:1px solid #d9cfdc;border-radius:18px;padding:14px;box-shadow:0 16px 44px rgba(24,14,36,.32);font:500 16px/1.45 Inter,system-ui,sans-serif}#kxcare .av{width:76px;border-radius:13px}#kxcare b{display:block;font-weight:800}#kxcare p{margin:2px 0 0;color:inherit}#kxcare button{grid-column:1/3;min-height:44px;margin-top:8px;border:0;border-radius:11px;background:#5a2a45;color:#fff;font:700 15.5px/1.2 Inter,system-ui,sans-serif;cursor:pointer}#kxcare button:focus-visible{outline:3px solid #1f63c4;outline-offset:2px}`; document.head.append(s); };
  const src = (t, f) => new Promise(ok => { const e = mk(t); if (t === 'link') { e.rel = 'stylesheet'; e.href = ROOT + f; } else e.src = ROOT + f; e.onload = e.onerror = ok; document.head.append(e); });
  async function say(k) {
    if (rest()) return; css(); const my = ++shown, [id, t] = SAY[k]; if (!window.CAST) { src('link', 'apps/chess/cast.css'); await src('script', 'apps/chess/cast.js'); } if (my !== shown) return; const old = document.getElementById('kxcare'); if (old) old.remove();
    const w = mk('section'), x = mk('div'), b = mk('button', '', k === 'text' || k === 'slow' || k === 'stop' ? 'Okay, I will read' : 'Thank you!'), good = k === 'good' || k === 'half' || k === 'thanks'; w.id = 'kxcare'; w.setAttribute('role', 'status'); b.type = 'button'; const shut = () => { if (au) au.pause(); w.remove(); }; b.onclick = shut; x.append(mk('b', '', 'Coach Jill'), mk('p', '', t)); if (window.CAST) w.append(CAST.jill(good ? 'cheer' : 'wave', 'smile')); else w.style.gridTemplateColumns = '1fr'; w.append(x, b); document.body.append(w); setTimeout(() => { if (w.isConnected) w.remove(); }, 14000);
    if (KX.quiet && KX.quiet() || window.KXOne && KXOne.busy && KXOne.busy(au)) return; au = au || new Audio(); au.src = `${V}${id.slice(0, 2)}/${id}.m4a`; const p = au.play(); if (p) p.catch(() => 0);
  }
  window.KXCare = {
    /** From attn.js: a question was checked. */
    result(ok) { bad = ok ? 0 : bad + 1; if (bad === 3) { bad = 0; const d = day(); if ((d.text || 0) < 3) { d.text = (d.text || 0) + 1; keep(d); say('text'); } } },
    /** A step is finished: the counts go with the result, and good reading is praised. */
    take() { const x = D; D = fresh(); if (!x.np) return {}; const d = day(); if (!x.fp && x.np >= 4 && !d.good[app]) { d.good[app] = 1; keep(d); setTimeout(() => say('good'), 1200); } return Object.assign({ np: x.np }, x.fp ? { fp: x.fp, fq: x.fq } : {}); },
    get state() { return { D, time, run, lock }; }
  };
  addEventListener('pagehide', () => { if (au) au.pause(); });
})();
