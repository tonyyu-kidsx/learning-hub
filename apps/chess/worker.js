'use strict';
importScripts('engine.js' + self.location.search);
const { Game, search, mateIn } = CE; let sd = Date.now() % 2147483646 + 1; const R = () => (sd = sd * 48271 % 2147483647) / 2147483647;
const setup = d => { const g = new Game(d.fen); for (const m of d.moves || []) g.play(m); return g; };
const out = (g, r) => { const L = r.map(x => { const pv = [], h = new Game(g.fen()); for (const m of x.pv || [x.m]) { pv.push([h.uci(m), h.san(m)]); h.make(m); } return { u: g.uci(x.m), s: g.san(x.m), v: x.v, mate: mateIn(x.v), pv }; }); return L; };
onmessage = e => { const d = e.data; let r = null; try { const g = setup(d);
  if (d.t === 'eval') r = out(g, search(g, { nodes: d.nodes || 60000, multi: d.multi || 1 }));
  else if (d.t === 'play') { /* below 450: a real beginner, who often moves without looking and does not always see a mate */ const elo = Math.max(50, Math.min(2000, d.elo)), z = Math.max(0, (450 - elo) / 400), nodes = z ? Math.round(470 - 420 * z) : Math.round(250 * Math.pow(2, (elo - 300) / 165)), noise = z ? 220 + 160 * z : Math.max(6, 250 - (elo - 300) * .2); let L = search(g, { nodes, multi: 7 }); if (z && R() < z && L.length > 1) { const M = L.filter(x => mateIn(x.v) !== 1); if (M.length) L = M; } let b = L[0], bv = -1e9; for (const x of L) { const n = (R() + R() + R() - 1.5) * noise, v = x.v + n; if (v > bv) { bv = v; b = x; } } if (R() < (z ? .2 + .4 * z : Math.max(0, (1050 - elo) / 3000))) { const A = g.legal(); b = { m: A[Math.floor(R() * A.length)], v: b.v }; } r = { u: g.uci(b.m), s: g.san(b.m) }; }
  } catch (x) { r = { err: String(x.message || x) }; } postMessage({ id: d.id, r }); };
