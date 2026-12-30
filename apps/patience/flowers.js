'use strict';
/* Slow Garden: the flowers, drawn from petals. p = 0 (in the earth) … 1 (quite open). Longer waits grow rarer flowers. */
window.FLOWERS = (function () {
  const K = [   // name, from how many seconds, petal colour, dark colour, petals, length, width, middle, rows
    ['Daisy', 0, '#fdf8ee', '#e6dcc4', 12, 34, 8, '#f1b52e', 1], ['Poppy', 6, '#e4573d', '#a93322', 5, 34, 19, '#2f2430', 1], ['Bluebell', 8, '#6d86dd', '#4458a8', 6, 32, 12, '#f0e3a0', 1], ['Tulip', 10, '#f08a4b', '#c25a22', 6, 38, 15, '#7a3a1a', 1],
    ['Sunflower', 13, '#f6c12f', '#d08b10', 16, 40, 9, '#6b3f1d', 2], ['Rose', 17, '#e06a8a', '#a83a5c', 8, 32, 16, '#7f2442', 3], ['Water lily', 23, '#f3c5dc', '#cc7fa7', 12, 42, 11, '#f2b632', 2], ['Moon orchid', 32, '#d9d2f6', '#9285d6', 7, 44, 17, '#6a4fb8', 2], ['Star of the garden', 45, '#ffe9a8', '#e59f2d', 14, 48, 10, '#d8572a', 3]];
  const NS = 'http://www.w3.org/2000/svg', el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; }, kind = s => { let i = 0; K.forEach((k, j) => { if (s >= k[1]) i = j; }); return i; };
  /** Draws flower i into a <g>. at(p) shows how far it has grown; tall = height of the stem. */
  function make(i, tall = 150) {
    const [, , c, d, n, len, wd, mid, rows] = K[i] || K[0], g = el('g', {}), stem = el('path', { fill: 'none', stroke: '#3f7d4a', 'stroke-width': 7, 'stroke-linecap': 'round' }, g), l1 = el('path', { fill: '#4b9058', d: 'M0 0C-14 -4 -34 -16 -42 -36C-20 -36 -4 -22 0 0Z' }, g), l2 = el('path', { fill: '#3f7d4a', d: 'M0 0C14 -4 34 -16 42 -36C20 -36 4 -22 0 0Z' }, g), head = el('g', {}, g), P = [];
    for (let r = rows - 1; r >= 0; r--) for (let k = 0; k < n; k++) { const a = 360 / n * k + r * 180 / n, L = len * (1 - r * .24), W = wd * (1 - r * .16), e = el('path', { d: `M0 0C${-W} ${-L * .3} ${-W} ${-L * .85} 0 ${-L}C${W} ${-L * .85} ${W} ${-L * .3} 0 0Z`, fill: r % 2 ? d : c, stroke: d, 'stroke-width': 1.2 }, head); P.push([e, a]); }
    const eye = el('circle', { r: 9, fill: mid }, head), cup = el('path', { fill: '#3f7d4a', d: 'M-11 4C-14 -12 -6 -24 0 -30C6 -24 14 -12 11 4Z' }, head);
    const at = p => { const h = tall * Math.min(1, p / .55), o = Math.max(0, Math.min(1, (p - .55) / .45)), bud = Math.max(0, Math.min(1, (p - .22) / .33)); stem.setAttribute('d', `M0 0Q${6 * Math.sin(h / 40)} ${-h / 2} 0 ${-h}`); l1.setAttribute('transform', `translate(0 ${-h * .3}) scale(${Math.min(1, p / .4)})`); l2.setAttribute('transform', `translate(0 ${-h * .48}) scale(${Math.max(0, Math.min(1, (p - .12) / .4))})`); head.setAttribute('transform', `translate(0 ${-h}) scale(${.12 + .88 * bud})`);
      P.forEach(([e, a]) => { const s = a > 180 ? a - 360 : a; e.setAttribute('transform', `rotate(${s * (.06 + .94 * o)}) scale(${.55 + .45 * o} ${.72 + .28 * o})`); }); cup.setAttribute('transform', `scale(${1 - .35 * o} ${1 - .8 * o}) translate(0 ${3 * o})`); eye.setAttribute('r', 9 * o + .1); }; at(1); return { g, at, name: (K[i] || K[0])[0] };
  }
  return { K, kind, make, el };
})();
