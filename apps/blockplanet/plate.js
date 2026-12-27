'use strict';
/* Pressure plates and ember dust: step on a plate, and the power runs to the TNT, doors and trapdoors next to it, or along a line of dust up to 15 blocks long.
   A stone plate feels children and creatures; a wooden plate also feels things lying on it. Family and friends never set one off. */
(function (J) {
  const K = J.K, F = Math.floor, R = Math.random, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], NB = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0], [0, 1, 0]], on = new Map(); let world = null, told = 0;
  const isPlate = id => id === K.stone_plate || id === K.oak_plate, key = (x, y, z) => x + ',' + y + ',' + z;
  /** Light one TNT block: it hops, hisses and goes off after four seconds, like a lit one. */
  function light(G, x, y, z) { if (G.W.get(x, y, z) !== K.tnt) return; G.W.set(x, y, z, 0); G.ents.push({ t: 'boom', x: x + .5, y, z: z + .5, vx: (R() - .5) * .6, vy: 3, vz: (R() - .5) * .6, w: .98, h: .98, fuse: 4 }); G.sound('hiss', { x, y, z }); }
  /** Everything this plate reaches: [[x, y, z]] of dust, and of the blocks that get power. */
  function reach(W, x, y, z) {
    const wire = new Map(), hit = new Map(), feel = (a, b, c) => { const id = W.get(a, b, c); if (id === K.tnt || id === K.oak_door || id === K.oak_trapdoor) hit.set(key(a, b, c), [a, b, c]); }, q = [], join = (a, b, c, n) => { if (n <= 15 && W.get(a, b, c) === K.ember_wire && !wire.has(key(a, b, c))) { wire.set(key(a, b, c), [a, b, c]); q.push([a, b, c, n]); } };
    NB.forEach(d => feel(x + d[0], y + d[1], z + d[2])); if (W.get(x, y - 1, z) !== K.tnt) NB.forEach(d => { feel(x + d[0], y - 1 + d[1], z + d[2]); join(x + d[0], y - 1 + d[1], z + d[2], 1); }); D4.forEach(([a, c]) => { join(x + a, y, z + c, 1); join(x + a, y - 1, z + c, 1); });
    while (q.length) { const [a, b, c, n] = q.shift(); NB.forEach(d => feel(a + d[0], b + d[1], c + d[2])); if (W.get(a, b - 1, c) !== K.tnt) NB.forEach(d => { const u = W.get(a + d[0], b - 1 + d[1], c + d[2]); if (u === K.tnt && d[1] <= 0) feel(a + d[0], b - 1 + d[1], c + d[2]); }); D4.forEach(([e, g]) => { for (const h of [0, 1, -1]) join(a + e, b + h, c + g, n + 1); }); }
    return { wire: [...wire.values()], hit: [...hit.values()] };
  }
  const swing = (W, [x, y, z], open) => { const id = W.get(x, y, z), m = W.meta(x, y, z); if (!!(m & 4) === open) return false; if (id === K.oak_trapdoor) W.set(x, y, z, id, m ^ 4, true); else if (id === K.oak_door) { const b = m & 8 ? y - 1 : y; for (const a of [0, 1]) if (W.get(x, b + a, z) === id) W.set(x, b + a, z, id, (W.meta(x, b + a, z) & ~4) | (open ? 4 : 0), true); } return true; };
  function press(G, x, y, z) {
    const W = G.W, id = W.get(x, y, z), r = reach(W, x, y, z), k = key(x, y, z); W.set(x, y, z, id, 1, true); G.sound('click', { x, y, z }); r.wire.forEach(q => W.set(...q, K.ember_wire, 1, true)); on.set(k, { x, y, z, id, t: id === K.oak_plate ? 1.5 : 1, wire: r.wire, doors: r.hit.filter(q => W.get(...q) !== K.tnt) });
    if (on.get(k).doors.filter(q => swing(W, q, true)).length) G.sound('door', { x, y, z }); const bombs = r.hit.filter(q => W.get(...q) === K.tnt); bombs.forEach(q => light(G, ...q)); if (bombs.length && G.tipTnt) G.tipTnt(bombs.length);
  }
  function release(G, o) { const W = G.W; if (W.get(o.x, o.y, o.z) === o.id) W.set(o.x, o.y, o.z, o.id, 0, true); const still = new Set(); on.forEach(p => { if (p !== o) p.wire.forEach(q => still.add(key(...q))); }); o.wire.forEach(q => { if (!still.has(key(...q)) && W.get(...q) === K.ember_wire) W.set(...q, K.ember_wire, 0, true); }); if (o.doors.filter(q => swing(W, q, false)).length) G.sound('door', o); G.sound('click', o); }
  J.Plate = {
    reach, press, on,
    tick(G, dt) {
      if (world !== G) { world = G; on.clear(); } const W = G.W, p = G.p, now = new Set(), feel = (e, item) => { const r = (e.w || .6) / 2, y = F(e.y + .06); for (const [a, c] of [[0, 0], [-r, -r], [r, -r], [-r, r], [r, r]]) { const x = F(e.x + a), z = F(e.z + c), id = W.get(x, y, z); if (!isPlate(id) || item && id !== K.oak_plate) continue; const u = x + ',' + y + ',' + z; if (now.has(u)) continue; now.add(u); const o = on.get(u); if (o) o.t = id === K.oak_plate ? 1.5 : 1; else press(G, x, y, z); } };
      if (!p.fly && p.hp > 0) feel(p); for (const e of G.ents) { if (Math.abs(e.y - p.y) > 40 || !(e.t === 'item' || e.t === 'boom' || e.t === 'mob' && !e.dead && !J.PEOPLE[e.kind] && !J.KIND[e.kind].person)) continue; feel(e, e.t === 'item'); }
      on.forEach((o, u) => { if (W.get(o.x, o.y, o.z) !== o.id) { on.delete(u); return release(G, o); } if (!now.has(u) && (o.t -= dt) <= 0) { on.delete(u); release(G, o); } });
    },
    tip(n, say) { if (told++ < 3) say(n > 1 ? `${n} blocks of TNT are lit. Run!` : 'The TNT is lit. Run!', 3); }
  };
})(window.JM);
