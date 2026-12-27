'use strict';
/* Pressure plates and ember dust: step on a plate, and the power runs to the TNT, doors and trapdoors next to it, or along a line of dust up to 15 blocks long.
   A stone plate feels children and creatures; a wooden plate also feels things lying on it. Family and friends never set one off. */
(function (J) {
  const K = J.K, F = Math.floor, R = Math.random, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], NB = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0], [0, 1, 0]], on = new Map(), levers = new Map(); let world = null, told = 0;
  const isPlate = id => id === K.stone_plate || id === K.oak_plate, key = (x, y, z) => x + ',' + y + ',' + z;
  /** Light one TNT block: it hops, hisses and goes off after four seconds, like a lit one. */
  function light(G, x, y, z) { if (G.W.get(x, y, z) !== K.tnt) return; G.W.set(x, y, z, 0); G.ents.push({ t: 'boom', x: x + .5, y, z: z + .5, vx: (R() - .5) * .6, vy: 3, vz: (R() - .5) * .6, w: .98, h: .98, fuse: 4 }); G.sound('hiss', { x, y, z }); }
  /** What a source at x, y, z powers. It sits on (sx, sy, sz): that block passes the power on, too. */
  const powers = id => id === K.tnt || id === K.oak_door || id === K.oak_trapdoor || id === K.lamp || id === K.lamp_on, isSwitch = id => id === K.lever || id === K.button;
  const seat = (W, x, y, z) => { const id = W.get(x, y, z), w = W.meta(x, y, z) & 7; if (isSwitch(id) && w) { const d = J.DIR[w - 1]; return [x - d[0], y, z - d[1]]; } return [x, y - 1, z]; };
  function reach(W, x, y, z) {
    const wire = new Map(), hit = new Map(), feel = (a, b, c) => { if (powers(W.get(a, b, c))) hit.set(key(a, b, c), [a, b, c]); }, q = [], join = (a, b, c, n) => { if (n <= 15 && W.get(a, b, c) === K.ember_wire && !wire.has(key(a, b, c))) { wire.set(key(a, b, c), [a, b, c]); q.push([a, b, c, n]); } }, [sx, sy, sz] = seat(W, x, y, z), under = W.get(sx, sy, sz);
    NB.forEach(d => feel(x + d[0], y + d[1], z + d[2])); if (!powers(under)) NB.forEach(d => { feel(sx + d[0], sy + d[1], sz + d[2]); join(sx + d[0], sy + d[1], sz + d[2], 1); }); D4.forEach(([a, c]) => { join(x + a, y, z + c, 1); join(x + a, y - 1, z + c, 1); });
    while (q.length) { const [a, b, c, n] = q.shift(); NB.forEach(d => feel(a + d[0], b + d[1], c + d[2])); if (W.get(a, b - 1, c) !== K.tnt) NB.forEach(d => { const u = W.get(a + d[0], b - 1 + d[1], c + d[2]); if ((u === K.tnt || u === K.lamp || u === K.lamp_on) && d[1] <= 0) feel(a + d[0], b - 1 + d[1], c + d[2]); }); D4.forEach(([e, g]) => { for (const h of [0, 1, -1]) join(a + e, b + h, c + g, n + 1); }); }
    return { wire: [...wire.values()], hit: [...hit.values()] };
  }
  /** Doors, trapdoors and lamps, on or off. */
  const swing = (W, [x, y, z], open) => { const id = W.get(x, y, z), m = W.meta(x, y, z); if (id === K.lamp || id === K.lamp_on) { const want = open ? K.lamp_on : K.lamp; if (id !== want) W.set(x, y, z, want, 0, true); return false; } if (id !== K.oak_door && id !== K.oak_trapdoor || !!(m & 4) === open) return false; if (id === K.oak_trapdoor) W.set(x, y, z, id, m ^ 4, true); else { const b = m & 8 ? y - 1 : y; for (const a of [0, 1]) if (W.get(x, b + a, z) === id) W.set(x, b + a, z, id, (W.meta(x, b + a, z) & ~4) | (open ? 4 : 0), true); } return true; };
  function power(G, x, y, z, r) { const W = G.W; r.wire.forEach(q => W.set(...q, K.ember_wire, 1, true)); const doors = r.hit.filter(q => W.get(...q) !== K.tnt); if (doors.filter(q => swing(W, q, true)).length) G.sound('door', { x, y, z }); const bombs = r.hit.filter(q => W.get(...q) === K.tnt); bombs.forEach(q => light(G, ...q)); if (bombs.length && G.tipTnt) G.tipTnt(bombs.length); return doors; }
  /** Another lever, button or plate that is still on and reaches the same things. */
  function others(G, x, y, z, r) { const W = G.W, seen = new Set(), far = []; for (const q of [...r.wire, ...r.hit]) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (let c = -2; c <= 2; c++) { const X = q[0] + a, Y = q[1] + b, Z = q[2] + c, k = key(X, Y, Z); if (seen.has(k)) continue; seen.add(k); if (X === x && Y === y && Z === z) continue; const id = W.get(X, Y, Z), m = W.meta(X, Y, Z); if (isSwitch(id) && m & 8 || isPlate(id) && m & 1) far.push(reach(W, X, Y, Z)); } const on9 = new Set(); far.forEach(f => [...f.wire, ...f.hit].forEach(q => on9.add(key(...q)))); return on9; }
  function calm(G, x, y, z, r) { const W = G.W, still = others(G, x, y, z, r); r.wire.forEach(q => { if (!still.has(key(...q)) && W.get(...q) === K.ember_wire) W.set(...q, K.ember_wire, 0, true); }); if (r.hit.filter(q => !still.has(key(...q)) && W.get(...q) !== K.tnt && swing(W, q, false)).length) G.sound('door', { x, y, z }); }
  function press(G, x, y, z) { const W = G.W, id = W.get(x, y, z), r = reach(W, x, y, z); W.set(x, y, z, id, 1, true); G.sound('click', { x, y, z }); on.set(key(x, y, z), { x, y, z, id, t: id === K.oak_plate ? 1.5 : 1, r }); power(G, x, y, z, r); }
  function release(G, o) { const W = G.W; if (W.get(o.x, o.y, o.z) === o.id) W.set(o.x, o.y, o.z, o.id, isSwitch(o.id) ? W.meta(o.x, o.y, o.z) & 7 : 0, true); calm(G, o.x, o.y, o.z, o.r); G.sound('click', o); }
  /** U on a lever or a button. A button springs back by itself. */
  function flip(G, x, y, z) { const W = G.W, id = W.get(x, y, z), m = W.meta(x, y, z), k = key(x, y, z), r = reach(W, x, y, z); if (id === K.button) { const o = on.get(k); if (o) { o.t = 1.5; return; } W.set(x, y, z, id, m | 8, true); on.set(k, { x, y, z, id, t: 1.5, r }); G.sound('click', { x, y, z }); power(G, x, y, z, r); return; } W.set(x, y, z, id, m ^ 8, true); G.sound('click', { x, y, z }); if (m & 8) calm(G, x, y, z, r); else { levers.set(k, { x, y, z, id, r }); power(G, x, y, z, r); } }
  J.Plate = {
    reach, press, on, flip,
    tick(G, dt) {
      if (world !== G) { world = G; on.clear(); levers.clear(); } const W = G.W, p = G.p, now = new Set(), feel = (e, item) => { const r = (e.w || .6) / 2, y = F(e.y + .06); for (const [a, c] of [[0, 0], [-r, -r], [r, -r], [-r, r], [r, r]]) { const x = F(e.x + a), z = F(e.z + c), id = W.get(x, y, z); if (!isPlate(id) || item && id !== K.oak_plate) continue; const u = x + ',' + y + ',' + z; if (now.has(u)) continue; now.add(u); const o = on.get(u); if (o) o.t = id === K.oak_plate ? 1.5 : 1; else press(G, x, y, z); } };
      if (!p.fly && p.hp > 0) feel(p); for (const e of G.ents) { if (Math.abs(e.y - p.y) > 40 || !(e.t === 'item' || e.t === 'boom' || e.t === 'mob' && !e.dead && !J.PEOPLE[e.kind] && !J.KIND[e.kind].person)) continue; feel(e, e.t === 'item'); }
      levers.forEach((o, u) => { if (W.get(o.x, o.y, o.z) === o.id) return; levers.delete(u); calm(G, o.x, o.y, o.z, o.r); });
      on.forEach((o, u) => { if (W.get(o.x, o.y, o.z) !== o.id) { on.delete(u); return release(G, o); } if (!now.has(u) && (o.t -= dt) <= 0) { on.delete(u); release(G, o); } });
    },
    tip(n, say) { if (told++ < 3) say(n > 1 ? `${n} blocks of TNT are lit. Run!` : 'The TNT is lit. Run!', 3); }
  };
})(window.JM);
