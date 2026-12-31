'use strict';
/* Our own mandalas: rings of simple shapes around a middle. Used by the Mandala Training (apps/rightbrain/ring.js) and by the parent page, which shows the one he made.
 * A design is a short text: "p8k8w16" = a ring of 8 petals, 8 kites, 16 wedges; a finished one has its colours behind it: "p8k8w16:1233…" (0 = white, first the middle, then ring after ring). */
window.KXMandala = (function () {
  const COL = ['#ffffff', '#e4572e', '#f2b134', '#2c8558', '#2f6fb5', '#7a4bb0', '#e58fb1'], NAME = ['white', 'red', 'yellow', 'green', 'blue', 'purple', 'pink'];
  const RAD = { 1: [70, 236], 2: [52, 142, 238], 3: [42, 102, 168, 238], 4: [34, 84, 136, 188, 240] };
  const P = (r, a) => `${(250 + r * Math.sin(a)).toFixed(1)} ${(250 - r * Math.cos(a)).toFixed(1)}`;
  const circ = (r, a, s) => { const x = 250 + r * Math.sin(a), y = 250 - r * Math.cos(a); return `M${(x - s).toFixed(1)} ${y.toFixed(1)}a${s.toFixed(1)} ${s.toFixed(1)} 0 1 0 ${(2 * s).toFixed(1)} 0a${s.toFixed(1)} ${s.toFixed(1)} 0 1 0 ${(-2 * s).toFixed(1)} 0Z`; };
  const SHAPE = {
    p: (a, h, r, R, m) => `M${P(r + 3, a)}Q${P(m, a + h * 1.75)} ${P(R - 3, a)}Q${P(m, a - h * 1.75)} ${P(r + 3, a)}Z`,
    k: (a, h, r, R, m) => `M${P(r + 3, a)}L${P(m, a + h * .86)}L${P(R - 3, a)}L${P(m, a - h * .86)}Z`,
    s: (a, h, r, R, m) => `M${P(r + 3, a - h * .5)}Q${P(m, a + h * 1.4)} ${P(R - 3, a + h * .5)}Q${P(m, a - h * .3)} ${P(r + 3, a - h * .5)}Z`,
    b: (a, h, r, R, m) => circ(m, a, Math.min((R - r) / 2 - 4, m * Math.sin(h) - 3)),
    w: (a, h, r, R, m) => { const x = r + 5, y = R - 5, g = 4 / m, l = a - h + g, z = a + h - g; return `M${P(x, l)}L${P(y, l)}A${y} ${y} 0 0 1 ${P(y, z)}L${P(x, z)}A${x} ${x} 0 0 0 ${P(x, l)}Z`; },
  };
  const parse = t => { const [d, c] = String(t || '').split(':'), rings = [...d.matchAll(/([pkswb])(\d+)/g)].map(m => ({ t: m[1], n: +m[2] })); return rings.length >= 1 && rings.length <= 4 && rings.every(r => r.n >= 3 && r.n <= 24) ? { rings, c: (c || '').split('').map(x => +x || 0) } : null; };
  /** Every part: ring (0 = the middle), i = place in the ring, clockwise from the top; no part lies on the line in the middle, so left and right are mirror images. */
  const cells = rings => { const R = RAD[rings.length], out = [{ ring: 0, i: 0, d: circ(0, 0, R[0] - 5) }]; rings.forEach((g, k) => { const h = Math.PI / g.n, m = (R[k] + R[k + 1]) / 2; for (let i = 0; i < g.n; i++) out.push({ ring: k + 1, i, d: SHAPE[g.t]((2 * i + 1) * h, h, R[k], R[k + 1], m) }); }); return out; };
  const svg = (rings, col, o = {}) => `<svg viewBox="0 0 500 500" class="mdl-pic" ${o.label ? `role="img" aria-label="${o.label}"` : 'aria-hidden="true"'}><circle cx="250" cy="250" r="244" fill="#fffdf7" stroke="#1f2a44" stroke-width="3"/>${RAD[rings.length].slice(0, -1).map(r => `<circle cx="250" cy="250" r="${r}" fill="none" stroke="#d9cfb8" stroke-width="1.5"/>`).join('')}${cells(rings).map((c, k) => `<path data-k="${k}" d="${c.d}" fill="${COL[col[k] || 0] || '#fff'}" stroke="#1f2a44" stroke-width="2" stroke-linejoin="round"/>`).join('')}${o.extra || ''}</svg>`;
  const show = (t, label) => { const p = parse(t); return p ? svg(p.rings, p.c, { label }) : ''; };
  return { COL, NAME, parse, cells, svg, show };
})();
