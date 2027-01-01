'use strict';
/* His own handwriting: looks only at the whole finished character, not at the order, the direction, the place or the style of the strokes.
 * SHAPE.look(lines, '字') → { pct: how alike 0..100, ok, like: another character it looks much more like, or '' } */
window.SHAPE = (() => {
  const MOVE = [[0, 0], [.08, 0], [-.08, 0], [0, .08], [0, -.08]], STEP = .045, TURN = .3, PASS = .55 /* measured with made-up handwriting: crooked but right 98 %, another character 1 % */, mem = {};
  /** Lines → points of equal distance with their slant, in a box of size 1 (wide or flat writing is pulled straight). */
  function cloud(lines) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const l of lines) for (const [x, y] of l) { a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y); }
    const m = Math.max(c - a, d - b, 1), w = Math.max(c - a, m * .45), h = Math.max(d - b, m * .45), ox = (a + c) / 2, oy = (b + d) / 2, out = [];
    lines.forEach((l, s) => { const p = l.map(([x, y]) => [(x - ox) / w, (y - oy) / h]); let run = STEP / 2, n = 0;
      for (let i = 1; i < p.length; i++) { const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1], L = Math.hypot(dx, dy); if (L < 1e-6) continue; const t = Math.atan2(dy, dx); while (run <= L) { out.push([p[i - 1][0] + dx * run / L, p[i - 1][1] + dy * run / L, t, s]); run += STEP; n++; } run -= L; }
      if (!n && p.length) { const q = p[p.length >> 1]; out.push([q[0], q[1], null, s]); } });
    return out;
  }
  const near = (p, B) => { let best = 9; for (const q of B) { const x = p[0] - q[0], y = p[1] - q[1]; let e = x * x + y * y; if (e >= best) continue; if (p[2] !== null && q[2] !== null) { const k = Math.sin(p[2] - q[2]) * TURN; e += k * k; } if (e < best) best = e; } return Math.exp(-best / .03); };
  /** both ways: everything that belongs there is there, and nothing much besides */
  function alike(U, T, deep) {
    /* each stroke may sit a little beside its place: the best of some small moves counts */
    let r = 0, low = 1, i = 0; while (i < T.length) { let j = i; while (j < T.length && T[j][3] === T[i][3]) j++; let best = 0; for (const [x, y] of MOVE) { let v = 0; for (let k = i; k < j; k++) v += near([T[k][0] + x, T[k][1] + y, T[k][2]], U); if (v > best) best = v; if (!deep) break; } r += best; low = Math.min(low, best / (j - i)); i = j; }
    let q = 0; for (const p of U) q += near(p, T); return { v: Math.sqrt(r / T.length * q / U.length), low };
  }
  const tpl = ch => mem[ch] || (CNSHAPE[ch] ? mem[ch] = cloud(CNSHAPE[ch].map(f => { const l = []; for (let i = 0; i < f.length; i += 2) l.push([f[i], f[i + 1]]); return l; })) : null);
  function look(lines, ch) {
    const U = cloud(lines), T = tpl(ch); if (!U.length || !T) return { pct: 0, ok: false, like: '', low: 0, lead: 0 }; const me = alike(U, T, true), plain = alike(U, T).v; let top = 0, like = '';
    for (const o in CNSHAPE) { if (o === ch) continue; const t = tpl(o); if (t.length > U.length * 1.7 || t.length < U.length * .55) continue; const x = alike(U, t); if (x.v > top) { top = x.v; like = o; } }
    const lead = plain - top; return { pct: Math.round(me.v * 100), low: me.low, lead, like: lead < 0 ? like : '', ok: me.v >= PASS && me.low >= .35 && lead >= -.08 && U.length < T.length * 1.7 && U.length > T.length * .5 };
  }
  return { look, cloud, alike, tpl };
})();
