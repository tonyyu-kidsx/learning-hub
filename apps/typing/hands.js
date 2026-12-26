'use strict';
/* Ten Fingers: the keyboard picture and two drawn hands on it. All ten fingers rest on the home keys; the finger in use travels to its key and back.
   One drawing space for both: 1200 wide, a key every 100, rows every 96, the hands come in from below. Every shape is our own. */
window.TFH = (() => {
  const { ROWS, FINGER, FNAME } = TF, OFF = [0, .25, .75], GAP = .6, W = 1200, H = 640, MIR = 1176, NS = 'http://www.w3.org/2000/svg';
  const POS = { ' ': [588, 336] }; ROWS.slice(1).forEach((r, y) => [...r].forEach((c, i) => { POS[c] = [83 + 100 * (OFF[y] + i + (i > 4 ? GAP : 0)), 48 + 96 * y]; }));
  const SHORT = { p: 'little', r: 'ring', m: 'middle', i: 'index' };
  function keyboard() {
    const el = document.createElement('div'), map = {}; el.className = 'keys'; el.setAttribute('aria-hidden', 'true');
    Object.entries(POS).forEach(([c, [x, y]]) => { const k = document.createElement('span'), w = c === ' ' ? 560 : 91; k.className = 'k ' + FINGER[c] + (c === 'f' || c === 'j' ? ' bump' : ''); k.style.cssText = `left:${(x - w / 2) / W * 100}%;top:${(y - 44) / H * 100}%;width:${w / W * 100}%;height:${88 / H * 100}%`;
      const b = document.createElement('b'); b.textContent = c === ' ' ? 'space' : c.toUpperCase(); k.append(b); if (c !== ' ') { const s = document.createElement('small'); s.textContent = SHORT[FINGER[c][1]]; k.append(s); } el.append(k); map[c] = k; }); return { el, map }; }

  /* a finger: knuckle, resting tip, and its width at the knuckle, the middle joint and the tip (left hand; the right one is its mirror) */
  const G = { p: { b: [160, 520], t: [104, 186], w: [64, 55, 44], k: -8 }, r: { b: [240, 496], t: [206, 182], w: [71, 61, 49], k: -5 }, m: { b: [320, 488], t: [308, 180], w: [74, 64, 52], k: 0 }, i: { b: [397, 500], t: [410, 184], w: [73, 63, 51], k: 7 }, T: { b: [448, 596], t: [532, 352], w: [86, 72, 60], k: 26 } };
  const PALM = 'M121 452L140 430Q194 486 236 408Q276 456 320 396Q364 454 408 412L428 440Q452 502 482 436L500 596C478 640 442 668 436 720L168 720C160 640 122 560 121 452Z';
  /** Outline of a finger bent softly from its knuckle to the tip, with fuller joints; plus the nail and the folds of the skin. */
  function shape(g, tx, ty) {
    const [bx, by] = g.b, dx = tx - bx, dy = ty - by, len = Math.hypot(dx, dy) || 1, px = -dy / len, py = dx / len, cx = bx + dx * .55 - px * g.k, cy = by + dy * .55 - py * g.k, N = 22, l = [], r = [], at = s => { const a = 1 - s, x = a * a * bx + 2 * a * s * cx + s * s * tx, y = a * a * by + 2 * a * s * cy + s * s * ty, ex = 2 * a * (cx - bx) + 2 * s * (tx - cx), ey = 2 * a * (cy - by) + 2 * s * (ty - cy), e = Math.hypot(ex, ey) || 1; return [x, y, ex / e, ey / e]; };
    const bell = (s, m, v) => Math.exp(-((s - m) ** 2) / v), wd = s => { const [a, b, c] = g.w; return ((s < .45 ? a + (b - a) * s / .45 : b + (c - b) * (s - .45) / .55) + 5 * bell(s, .47, .006) + 2.5 * bell(s, .78, .003)) / 2; };
    for (let n = 0; n <= N; n++) { const s = n / N, [x, y, ex, ey] = at(s), w = wd(s); l.push([x + ey * w, y - ex * w]); r.push([x - ey * w, y + ex * w]); }
    const q = p => p[0].toFixed(1) + ' ' + p[1].toFixed(1), [x, y, ex, ey] = at(1), w = wd(1), f = (u, v) => q([x + ex * u - ey * v, y + ey * u + ex * v]);
    const d = `M${l.map(q).join('L')}C${f(w * .75, -w)} ${f(w * 1.22, -w * .52)} ${f(w * 1.22, 0)}S${f(w * .75, w)} ${q(r[N])}L${r.slice().reverse().map(q).join('L')}Z`;
    const n = w * .6, nail = `M${f(-w * .35, -n)}C${f(w * .3, -n * 1.08)} ${f(w * .92, -n * .8)} ${f(w * .98, 0)}S${f(w * .3, n * 1.08)} ${f(-w * .35, n)}Q${f(-w * .62, 0)} ${f(-w * .35, -n)}Z`;
    const fold = (s, k) => { const [a, b, c, e] = at(s), h = wd(s) * k; return `M${q([a + e * h, b - c * h])}Q${q([a + c * 7, b + e * 7])} ${q([a - e * h, b + c * h])}`; };
    return { d, nail, fold: fold(.44, .55) + fold(.49, .5) + fold(.79, .42) };
  }
  let uid = 0;
  function hands() {
    const id = 'tfh' + (++uid), svg = document.createElementNS(NS, 'svg'), F = []; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'hands'); svg.setAttribute('aria-hidden', 'true');
    const one = s => { const ks = ['T', 'p', 'r', 'm', 'i'], g = (c, k) => ks.map(f => `<path class="${k ? k + ' ' : ''}${f === 'T' ? 'T' : s + f}" data-f="${s + f}" data-l="${c}"/>`).join('');
      return `<g ${s === 'R' ? `transform="matrix(-1 0 0 1 ${MIR} 0)"` : ''}><g class="mv" data-h="${s}"><g class="edge"><path d="${PALM}"/>${g('d')}</g><g fill="url(#${id})"><path d="${PALM}"/>${g('d')}</g><g class="tint">${g('d', 'tn').replace(/<path /g, m => m + `fill="url(#${id}g)" `).replace(`url(#${id}g)`, `url(#${id}t)`)}</g><g class="veins"><path d="M170 520Q196 600 214 690M246 500Q262 590 268 690M324 492Q324 590 320 690M398 506Q382 590 366 690"/></g><g class="fold">${g('fold')}</g><g class="nails">${g('nail', 'nl')}</g></g></g>`; };
    svg.innerHTML = `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="120" x2="0" y2="700"><stop offset="0" stop-color="#fbdcc3"/><stop offset=".55" stop-color="#f3c4a1"/><stop offset="1" stop-color="#e2a57e"/></linearGradient><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="170" x2="0" y2="430"><stop offset="0" stop-color="#2fae1c" stop-opacity=".62"/><stop offset="1" stop-color="#2fae1c" stop-opacity="0"/></linearGradient><linearGradient id="${id}t" gradientUnits="userSpaceOnUse" x1="0" y1="350" x2="0" y2="560"><stop offset="0" stop-color="#2fae1c" stop-opacity=".62"/><stop offset="1" stop-color="#2fae1c" stop-opacity="0"/></linearGradient></defs>${one('L')}${one('R')}`;
    ['L', 'R'].forEach(s => Object.keys(G).forEach(f => { const e = [...svg.querySelectorAll(`[data-f="${s + f}"]`)]; F.push({ id: s + f, s, f, g: G[f], e, x: G[f].t[0], y: G[f].t[1], tx: G[f].t[0], ty: G[f].t[1] }); }));
    const paint = o => { const p = shape(o.g, o.x, o.y); o.e.forEach(e => e.setAttribute('d', p[e.dataset.l])); }; F.forEach(paint);
    const HD = ['L', 'R'].map(s => ({ s, e: svg.querySelector(`[data-h="${s}"]`), x: 0, y: 0, tx: 0, ty: 0 })), place = h => h.e.setAttribute('transform', `translate(${h.x.toFixed(1)} ${h.y.toFixed(1)})`);
    let raf = 0; const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const step = () => { raf = 0; let more = false; F.forEach(o => { const dx = o.tx - o.x, dy = o.ty - o.y; if (!dx && !dy) return; if (calm || Math.hypot(dx, dy) < 1.5) { o.x = o.tx; o.y = o.ty; } else { o.x += dx * .38; o.y += dy * .38; more = true; } paint(o); }); HD.forEach(h => { const dx = h.tx - h.x, dy = h.ty - h.y; if (!dx && !dy) return; if (calm || Math.hypot(dx, dy) < 1) { h.x = h.tx; h.y = h.ty; } else { h.x += dx * .38; h.y += dy * .38; more = true; } place(h); }); if (more) raf = requestAnimationFrame(step); };
    return { el: svg, show(c, still) { const k = c && FINGER[c]; HD.forEach(h => { h.tx = h.ty = 0; });   // a far key: the whole hand goes a part of the way, as a real one does
      F.forEach(o => { const on = !!k && (k === 'T' ? o.f === 'T' && o.s === 'R' : o.id === k); let [x, y] = o.g.t; if (on && c !== ' ') { x = POS[c][0]; y = POS[c][1] + 36; if (o.s === 'R') x = MIR - x; const h = HD[o.s === 'L' ? 0 : 1]; h.tx = (x - o.g.t[0]) * .42; h.ty = (y - o.g.t[1]) * .4; x -= h.tx; y -= h.ty; } else if (on) y -= 14; o.tx = x; o.ty = y; o.e.forEach(e => e.classList.toggle('on', on)); if (still) { o.x = x; o.y = y; paint(o); } }); if (still) HD.forEach(h => { h.x = h.tx; h.y = h.ty; place(h); }); if (!raf && !still) raf = requestAnimationFrame(step); } };
  }
  return { POS, W, H, keyboard, hands, FNAME };
})();
