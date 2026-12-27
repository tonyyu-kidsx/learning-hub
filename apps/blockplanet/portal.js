'use strict';
/* Portals: a frame of obsidian, lit with flint and steel, leads to the Ember Deep, a cave world under everything (our own place, drawn and named by us).
 * The Ember Deep is part of the same saved world, far away in the south (z from DEEP on), so blocks, chests and creatures work there as everywhere. One step there is eight steps up here.
 * A gate stands ready next to the weapon shop in the city; more can be built anywhere. */
(function (J) {
  const P = J.Portal = { tick() {}, light: () => false, line: () => '' }, K = J.K, F = Math.floor, R = Math.random, DEEP = J.DEEP = 24000, MID = 32000, SAY = ['Joshua, look! A portal! Hold my hand, let us see where it goes!', 'Wow! It is so warm down here! Stay close to me, and do not touch the lava!'];
  P.deep = z => z >= DEEP; P.lines = () => SAY; const NAME = 'Ember Deep';
  /** The gate in the city (town.js calls this). */
  P.town = (fill, set, a, b, stamp) => { fill(a, 0, b, a + 7, 0, b + 5, K.stone_bricks); fill(a + 2, 1, b + 2, a + 5, 5, b + 2, K.obsidian); fill(a + 3, 2, b + 2, a + 4, 4, b + 2, K.portal, 0); for (const x of [a, a + 7]) { fill(x, 1, b + 2, x, 2, b + 2, K.stone_bricks); set(x, 3, b + 2, K.lantern); } stamp('Portal to the ' + NAME, a + 3.5, b + 5, 6, 1, 0); };
  if (!document.querySelector) return;
  let A = {}, t = 0, cool = false, el = null, said = {}, W0 = null; P.on = a => { A = a; };
  const isP = (W, x, y, z) => W.get(x, y, z) === K.portal, free = id => !id || J.blocks[id].replace && !J.blocks[id].liquid || J.blocks[id].soft;
  /** All gates of this world: the lowest block of each. */
  function gates(W, G) {
    const l = []; for (const [k, e] of W.edits) { const [cx, cz] = J.unkey(k); for (const [j, v] of e) if ((v & 255) === K.portal) l.push([cx * 16 + (j & 15), j >> 8, cz * 16 + (j >> 4 & 15), v >> 8]); }
    const a = W.areas.find(q => q.ground), s = J.Town.SPOTS.gate; if (a && s && !(G.lm || []).includes('gate')) l.push([a.X0 + s[0] + 3, a.H + 2, a.Z0 + s[1] + 2, 0]);
    const has = new Set(l.map(q => q.slice(0, 3).join())); return l.filter(q => !has.has([q[0], q[1] - 1, q[2]].join()) && !has.has([q[0] - (q[3] & 1 ? 0 : 1), q[1], q[2] - (q[3] & 1 ? 1 : 0)].join()));
  }
  let nearC = null, nearT = 0; /** The nearest gate on this side, for the signpost (looked up once in three seconds). */
  P.near = G => { if (!nearC || Date.now() > nearT) { nearT = Date.now() + 3000; nearC = gates(G.W, G).filter(g => P.deep(g[2]) === P.deep(G.p.z)).sort((a, b) => Math.hypot(a[0] - G.p.x, a[2] - G.p.z) - Math.hypot(b[0] - G.p.x, b[2] - G.p.z))[0] || null; } return nearC; };
  const ready = (W, x, z, r = 1) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (!W.chunk((x >> 4) + a, (z >> 4) + b)) W.make((x >> 4) + a, (z >> 4) + b); };
  /** Light a frame: h = the obsidian that was touched. The opening may be 2 to 9 wide and 3 to 9 high. */
  P.light = h => {
    const G = A.G(), W = G.W;
    for (const f of [h.f, ...[2, 0, 1, 4, 5, 3].filter(q => q !== h.f)]) for (const ax of [0, 1]) {   // any side of the frame will do
      const N = J.FN[f], x0 = h.x + N[0], y0 = h.y + N[1], z0 = h.z + N[2];
      const D = ax ? [0, 1] : [1, 0], seen = new Map(), q = [[0, 0]]; let ok = true; const at = (i, j) => W.get(x0 + D[0] * i, y0 + j, z0 + D[1] * i);
      if (!free(at(0, 0))) continue; seen.set('0,0', [0, 0]);
      while (q.length && ok) { const [i, j] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b, k = u + ',' + v; if (seen.has(k)) continue; const id = at(u, v); if (id === K.obsidian) continue; if (!free(id) || Math.abs(u) > 9 || Math.abs(v) > 9 || seen.size > 81) { ok = false; break; } seen.set(k, [u, v]); q.push([u, v]); } }
      if (!ok) continue; const l = [...seen.values()], w = Math.max(...l.map(c => c[0])) - Math.min(...l.map(c => c[0])) + 1, hh = Math.max(...l.map(c => c[1])) - Math.min(...l.map(c => c[1])) + 1; if (w < 2 || hh < 3 || w * hh !== l.length) continue;
      l.forEach(([i, j]) => W.set(x0 + D[0] * i, y0 + j, z0 + D[1] * i, K.portal, ax, true)); hum(1); A.cheer('The portal is open!', 'Walk in and stand still'); J.Trail.gate({ k: 'built' }); G.save.push(); return true;
    }
    help(); return true;
  };
  function help() {
    A.stop(); const p = A.panel(`<h2>Build a portal</h2><div class="gatehow"><div class="gateart" role="img" aria-label="A frame four blocks wide and five blocks high">${Array.from({ length: 20 }, (_, i) => { const x = i % 4, y = i / 4 | 0, e = !x || x === 3 || !y || y === 4, c = (!x || x === 3) && (!y || y === 4); return `<i class="${c ? 'c' : e ? 'o' : 'p'}"></i>`; }).join('')}</div><ol><li>Get <b>10 blocks of obsidian</b>. At a Crafting Table, 5 cobblestone and 4 coal make 4.</li><li>Build a frame, 4 wide and 5 high. The corners can stay empty.</li><li>Hold <b>flint and steel</b> and use it on the frame.</li><li>Walk in and stand still. One step in the ${NAME} is 8 steps up here, so it is also a short cut!</li></ol></div>`, [['Got it', 'gold', () => A.resume()]], () => A.resume()); return p;
  }
  P.help = help;
  const hum = k => { const s = J.snd; if (!s.tone) return s.play('make', .6); [98, 147, 196, 294].forEach((f, i) => setTimeout(() => s.tone(f * (k ? 1 : .5), 1.1, .07, 'sine', f * (k ? 1.5 : .8)), i * 130)); };
  /** Where he comes out: a gate that is there already, or a new one. Returns the block to stand in. */
  function far(G, x, y, z) {
    const W = G.W, down = !P.deep(z), X = F(down ? x / 8 : x * 8), Z = F(down ? MID + z / 8 : (z - MID) * 8), L = gates(W, G).filter(g => P.deep(g[2]) === down).map(g => [Math.hypot(g[0] - X, g[2] - Z), g]).sort((a, b) => a[0] - b[0]);
    if (L[0] && (L[0][0] < (down ? 20 : 130) || !down && W.areaAt(X, Z, 8))) { const g = L[0][1]; ready(W, g[0], g[2]); if (isP(W, g[0], g[1], g[2])) return g; }
    ready(W, X, Z, 2); let best = null;
    for (let r = 0; r < 24 && !best; r += 2) for (let a = 0; a < 12 && !best; a++) { const u = X + Math.round(Math.cos(a * .524) * r), v = Z + Math.round(Math.sin(a * .524) * r); if (down) { for (let h = 36; h < 92; h++) if (J.OPAQ[W.get(u, h - 1, v)] && [0, 1, 2, 3, 4].every(i => !W.get(u, h + i, v))) { best = [u, h, v]; break; } } else { let h = J.CH - 8; while (h > 2 && !J.SOLID[W.get(u, h, v)]) h--; if (h >= J.SEA && !J.blocks[W.get(u, h, v)].leaves) best = [u, h + 1, v]; } }
    if (!best) best = [X, down ? 40 : J.SEA + 2, Z]; const [u, h, v] = best;
    for (let i = -2; i <= 3; i++) for (let k = -2; k <= 2; k++) { if (!J.OPAQ[W.get(u + i, h - 1, v + k)]) W.set(u + i, h - 1, v + k, down ? K.emberrock : K.stone_bricks, 0, true); if (down || !k) for (let j = 0; j < 5; j++) if (W.get(u + i, h + j, v + k) && W.get(u + i, h + j, v + k) !== K.bedrock) W.set(u + i, h + j, v + k, 0, 0, true); }
    for (let i = -1; i <= 2; i++) for (let j = -1; j <= 3; j++) W.set(u + i, h + j, v, i === -1 || i === 2 || j === -1 || j === 3 ? K.obsidian : K.portal, 0, true); return [u, h, v, 0];
  }
  function travel(G) {
    const p = G.p, down = !P.deep(p.z), who = G.ents.filter(e => e.t === 'mob' && e.follow && !e.dead && Math.hypot(e.x - p.x, e.z - p.z) < 30); if (G.ride) J.fun.off(); const fx = $fx(); fx.classList.add('go');
    const g = far(G, p.x, p.y, p.z), ax = g[3] & 1; ready(G.W, g[0], g[2], 2); Object.assign(p, { x: g[0] + (ax ? .5 : 1.03), y: g[1] + .02, z: g[2] + (ax ? 1.03 : .5), vx: 0, vy: 0, vz: 0, top: null, fly: false, safe: 4 }); p.yaw = ax ? Math.PI / 2 : Math.PI; p.pitch = 0; cool = true; t = 0; nearT = 0;
    G.ents = G.ents.filter(e => !(e.t === 'mob' && J.KIND[e.kind].foe)); who.forEach((e, i) => Object.assign(e, { x: p.x + (ax ? 1.6 : i - .5), y: p.y, z: p.z + (ax ? i - .5 : 1.6), vx: 0, vy: 0, vz: 0 })); hum(0); setTimeout(() => fx.classList.remove('go'), 700);
    A.cheer(down ? NAME : 'Back in the world above', down ? 'A world of fire and crystals' : 'Welcome back'); J.Trail.gate({ k: down ? 'in' : 'out' }); if (down && !J.JAC && !said.in) { said.in = 1; J.Pal.say(G, SAY[1], 6); } if (!down && !KX.ls.get(KX.key('blockplanet-gatehow'), 0)) { KX.ls.set(KX.key('blockplanet-gatehow'), 1); setTimeout(() => { if (A.G() === G && G.state === 'play' && !G.bag) help(); }, 3500); } G.save.push();
  }
  const $fx = () => { if (!el) { el = document.createElement('div'); el.id = 'gateFx'; document.querySelector('#game').append(el); } return el; };
  P.tick = (G, dt) => {
    if (W0 !== G.W) { W0 = G.W; t = 0; cool = false; } const p = G.p, W = G.W, x = F(p.x), y = F(p.y + .4), z = F(p.z), inside = !G.sky && !G.train && (isP(W, x, y, z) || isP(W, x, y + 1, z)); G.deep = P.deep(p.z); document.body.classList.toggle('deep', G.deep);
    if (inside && !cool) { if (!t) { hum(1); A.tip('Stand still …', 2); } t += dt; $fx().style.opacity = Math.min(1, t / 2); if (t > (p.free ? 1 : 2.2)) travel(G); } else { if (!inside) cool = false; if (t || el && el.style.opacity !== '0') { t = 0; $fx().style.opacity = 0; } }
    if (R() < dt * 9) for (let i = 0; i < 30; i++) { const a = x + F(R() * 17) - 8, b = y + F(R() * 9) - 4, c = z + F(R() * 17) - 8; if (!isP(W, a, b, c)) continue; A.puff(a + R(), b + R(), c + R(), 'white', { col: [.72, .35, 1], s: .05, g: -.1, life: 1.2 }); if (!said.up && !J.JAC && !G.deep) { said.up = 1; J.Pal.say(G, SAY[0], 6); } }
    if (G.deep && R() < dt * 14) A.puff(p.x + R() * 24 - 12, p.y + R() * 9 - 2, p.z + R() * 24 - 12, 'white', { col: R() < .7 ? [1, .5, .2] : [.4, .95, .9], s: .035, vy: .35, g: -.05, life: 2.6 });
  };
})(window.JM);
