'use strict';
/* Machines: power runs from levers, buttons, plates, sensors, ember torches and ember blocks through ember dust (15 blocks far) and repeaters
 * to TNT, doors, lamps, pistons, dispensers, hoppers and booster rails. The whole network is worked out again whenever something in it changes.
 * In a world for two only one of the two computers works the machines, so nothing happens twice. Mine carts are at the end. */
(function (J) {
  const K = J.K, F = Math.floor, R = Math.random, BL = J.blocks, key = (x, y, z) => x + ',' + y + ',' + z, un = k => k.split(',').map(Number);
  const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], NB = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0], [0, 1, 0]], V6 = J.D6;
  const isPlate = id => id === K.stone_plate || id === K.oak_plate, isSwitch = id => id === K.lever || id === K.button, isRail = J.isRail = id => id === K.rail || id === K.booster_rail || id === K.sensor_rail, isPiston = id => id === K.piston || id === K.sticky_piston;
  const powers = id => id === K.tnt || id === K.oak_door || id === K.oak_trapdoor || id === K.lamp || id === K.lamp_on || isPiston(id) || id === K.dispenser || id === K.hopper || id === K.booster_rail;
  const PART = new Uint8Array(256); [K.lever, K.button, K.stone_plate, K.oak_plate, K.redstone_block, K.repeater, K.hopper, K.day_sensor, K.motion_sensor, K.ember_torch, K.ember_torch_off, K.sensor_rail, K.booster_rail, K.piston, K.sticky_piston].forEach(i => { PART[i] = 1; });
  let G = null, W = null, parts = new Map(), wires = new Set(), was = new Map(), born = new Set(), wait = [], on = new Map(), feltAt = new Map(), dirty = true, sT = 0, hT = 0, mT = 0, told = 0, lead = true, carts = [], cT = 0;
  const near = (x, z, m = 56) => Math.abs(x - G.p.x) < m && Math.abs(z - G.p.z) < m && W.loaded(x, z);
  const M = J.Gear = { powers };

  /* ---------- which machines are there ---------- */
  function note(x, y, z, id, k) { if (PART[id]) parts.set(k, [x, y, z]); else parts.delete(k); if (id === K.ember_wire) wires.add(k); else wires.delete(k); }
  M.start = g => {
    G = g; W = g.W; parts = new Map(); wires = new Set(); was = new Map(); born = new Set(); wait = []; on = new Map(); feltAt = new Map(); carts = []; dirty = true; G.cart = null; for (const k in G.be) if (G.be[k].t === 'm') delete G.be[k].out;
    W.onMake = c => { const e = W.edits.get(J.ckey(c.cx, c.cz)); if (!e) return; let any = false; for (const [j, v] of e) { const id = v & 255; if (!PART[id] && id !== K.ember_wire) continue; any = true; const x = c.cx * 16 + (j & 15), y = j >> 8, z = c.cz * 16 + (j >> 4 & 15), k = key(x, y, z); note(x, y, z, id, k); if ((isPlate(id) && v >> 8 & 1 || id === K.button && v >> 8 & 8) && !on.has(k)) on.set(k, { x, y, z, id, t: 1 }); } if (any) { born.add(c.cx + ',' + c.cz); dirty = true; } };
    W.onSet = (x, y, z, old, om, id, m) => { const k = key(x, y, z); if (old !== id) { note(x, y, z, id, k); if (isPiston(old) && om & 8) { const d = V6[om & 7], a = [x + d[0], y + d[1], z + d[2]]; if (W.get(...a) === K.piston_arm && (W.meta(...a) & 7) === (om & 7)) W.set(...a, 0); } if (!powers(id)) was.delete(k); else if (powers(old) && !(old === K.lamp || old === K.lamp_on)) was.delete(k); } dirty = true; void m; };
  };

  /* ---------- the power, worked out from the beginning ---------- */
  const seat = (x, y, z, id) => { const w = W.meta(x, y, z) & 7; if ((isSwitch(id) || id === K.ember_torch || id === K.ember_torch_off) && w) { const d = J.DIR[w - 1]; return [x - d[0], y, z - d[1]]; } return [x, y - 1, z]; };
  function solve() {
    const wire = new Map(), hit = new Map(), hot = new Set(), act = new Set(), q = []; let at = 0;
    const feel = (a, b, c) => { if (powers(W.get(a, b, c))) hit.set(key(a, b, c), [a, b, c]); }, join = (a, b, c, n) => { if (n > 15 || W.get(a, b, c) !== K.ember_wire) return; const k = key(a, b, c); if (!wire.has(k)) { wire.set(k, [a, b, c]); q.push([a, b, c, n]); } };
    const through = (x, y, z) => { hot.add(key(x, y, z)); if (!powers(W.get(x, y, z))) for (const d of NB) { feel(x + d[0], y + d[1], z + d[2]); join(x + d[0], y + d[1], z + d[2], 1); } };
    for (const [k, [x, y, z]] of parts) {
      if (!near(x, z)) continue; const id = W.get(x, y, z), m = W.meta(x, y, z);
      if (id === K.repeater) { if (!(m & 8)) continue; const d = J.DIR[m & 3], a = x + d[0], c = z + d[1], u = W.get(a, y, c); if (u === K.ember_wire) join(a, y, c, 1); else if (powers(u)) feel(a, y, c); else if (J.OPAQ[u]) through(a, y, c); continue; }
      if (!(isSwitch(id) ? m & 8 : isPlate(id) ? m & 1 : id === K.day_sensor || id === K.motion_sensor ? m & 8 : id === K.sensor_rail ? m & 16 : id === K.redstone_block || id === K.ember_torch)) continue; act.add(k);
      if (id === K.ember_torch) { const s = key(...seat(x, y, z, id)); for (const d of NB) { const a = x + d[0], b = y + d[1], c = z + d[2]; if (key(a, b, c) === s) continue; feel(a, b, c); join(a, b, c, 1); if (d[1] === 1 && J.OPAQ[W.get(a, b, c)]) through(a, b, c); } D4.forEach(([a, c]) => join(x + a, y - 1, z + c, 1)); continue; }
      for (const d of NB) feel(x + d[0], y + d[1], z + d[2]); if (id !== K.redstone_block && id !== K.motion_sensor) through(...seat(x, y, z, id)); else join(x, y + 1, z, 1); for (const [a, c] of D4) { join(x + a, y, z + c, 1); join(x + a, y - 1, z + c, 1); }
    }
    while (at < q.length) { const [a, b, c, n] = q[at++]; for (const d of NB) feel(a + d[0], b + d[1], c + d[2]); const u = W.get(a, b - 1, c); if (u !== K.tnt) for (const d of NB) { const t = W.get(a + d[0], b - 1 + d[1], c + d[2]); if (d[1] <= 0 && (t === K.tnt || t === K.lamp || t === K.lamp_on || isPiston(t) || t === K.dispenser)) feel(a + d[0], b - 1 + d[1], c + d[2]); } hot.add(key(a, b - 1, c)); for (const [e, g] of D4) { if (J.OPAQ[W.get(a + e, b, c + g)]) hot.add(key(a + e, b, c + g)); for (const h of [0, 1, -1]) join(a + e, b + h, c + g, n + 1); } }
    for (const k of wires) { const [x, y, z] = un(k); if (near(x, z) && W.get(x, y, z) === K.ember_wire && (W.meta(x, y, z) & 1) !== (wire.has(k) ? 1 : 0)) W.set(x, y, z, K.ember_wire, wire.has(k) ? 1 : 0, true); }
    // doors, lamps, TNT and dispensers move only when the power changes
    let door = null, bombs = 0; const old = x => born.has((x[0] >> 4) + ',' + (x[2] >> 4)), swing = ([x, y, z], open) => { const id = W.get(x, y, z), m = W.meta(x, y, z); if (id === K.lamp || id === K.lamp_on) { const w = open ? K.lamp_on : K.lamp; if (id !== w) W.set(x, y, z, w, 0, true); return; } if (id !== K.oak_door && id !== K.oak_trapdoor || !!(m & 4) === open) return; door = [x, y, z]; if (id === K.oak_trapdoor) return W.set(x, y, z, id, m ^ 4, true); const b = m & 8 ? y - 1 : y; for (const a of [0, 1]) if (W.get(x, b + a, z) === id) W.set(x, b + a, z, id, (W.meta(x, b + a, z) & ~4) | (open ? 4 : 0), true); };
    for (const [k, p] of hit) if (!was.has(k)) { was.set(k, p); const id = W.get(...p); if (id === K.tnt) { if (!old(p)) { light(...p); bombs++; } } else if (id === K.dispenser) { if (!old(p)) fire(...p); } else swing(p, true); }
    for (const [k, p] of [...was]) if (!hit.has(k) && near(p[0], p[2])) { was.delete(k); swing(p, false); }
    if (door) G.sound('door', { x: door[0], y: door[1], z: door[2] }); if (bombs && told++ < 3) G.tip(bombs > 1 ? `${bombs} blocks of TNT are lit. Run!` : 'The TNT is lit. Run!', 3);
    for (const [k, [x, y, z]] of [...parts]) {
      if (!near(x, z)) continue; const id = W.get(x, y, z), m = W.meta(x, y, z);
      if (id === K.repeater) { const d = J.DIR[m & 3], a = x - d[0], c = z - d[1], b = key(a, y, c), q9 = W.get(a, y, c), inn = wire.has(b) || act.has(b) || hot.has(b) || q9 === K.repeater && (W.meta(a, y, c) & 11) === (m & 3 | 8); plan(k, x, y, z, inn, ((m >> 4 & 3) + 1) * .15, !!(m & 8)); }
      else if (id === K.ember_torch || id === K.ember_torch_off) { const s = seat(x, y, z, id), dark = hot.has(key(...s)) || act.has(key(...s)); plan(k, x, y, z, !dark, .1, id === K.ember_torch); }
      else if (id === K.booster_rail) { const w = hit.has(k) || M.along(x, y, z, hit); if (!!(m & 16) !== w) W.set(x, y, z, id, m & 15 | (w ? 16 : 0), true); }
      else if (isPiston(id)) { const w = hit.has(k); if (m & 8) { const d = V6[m & 7]; if (W.get(x + d[0], y + d[1], z + d[2]) !== K.piston_arm) W.set(x, y, z, id, m & 7, true); else if (!w) pull(x, y, z, id, m); } else if (w) push(x, y, z, id, m); }
    }
    born.clear();
  }
  /** A repeater or an ember torch answers a little later. */
  function plan(k, x, y, z, want, t, now) { let last = now; for (const w of wait) if (w.k === k) last = w.on; if (last !== want) wait.push({ k, x, y, z, on: want, t: G.age + t }); }
  function ripe() { if (!wait.length) return; const now = wait.filter(w => w.t <= G.age); if (!now.length) return; wait = wait.filter(w => w.t > G.age); for (const w of now) { const id = W.get(w.x, w.y, w.z), m = W.meta(w.x, w.y, w.z); if (id === K.repeater) W.set(w.x, w.y, w.z, id, m & ~8 | (w.on ? 8 : 0), true); else if (id === K.ember_torch || id === K.ember_torch_off) W.set(w.x, w.y, w.z, w.on ? K.ember_torch : K.ember_torch_off, m, true); } }
  /** A booster rail passes its power on to the next eight booster rails of the same line. */
  M.along = (x, y, z, hit) => { for (const s of [1, -1]) { let a = x, b = y, c = z, o = W.meta(x, y, z) & 15; for (let i = 0; i < 8; i++) { const ew = o === 1 || o === 3 || o === 5; let ok = false; const dx = ew ? s : 0, dz = ew ? 0 : s; for (const h of [0, 1, -1]) if (W.get(a + dx, b + h, c + dz) === K.booster_rail) { a += dx; b += h; c += dz; ok = true; break; } if (!ok) break; if (hit.has(key(a, b, c))) return true; o = W.meta(a, b, c) & 15; } } return false; };
  function light(x, y, z) { W.set(x, y, z, 0); G.ents.push({ t: 'boom', x: x + .5, y, z: z + .5, vx: (R() - .5) * .6, vy: 3, vz: (R() - .5) * .6, w: .98, h: .98, fuse: 4 }); G.sound('hiss', { x, y, z }); }

  /* ---------- pistons ---------- */
  const STAY = new Set([K.bedrock, K.obsidian, K.portal, K.chest, K.furnace, K.lit_furnace, K.enchanter, K.hopper, K.dispenser, K.piston_arm, K.oak_door, K.bed]), frail = b => b.soft || b.leaves || ['torch', 'switch', 'wire', 'plate', 'rail', 'carpet', 'ladder', 'cross', 'crop', 'cactus'].includes(b.shape) || b.key === 'repeater' || /^pic_/.test(b.key);
  const kind = (x, y, z) => { const id = W.get(x, y, z), b = BL[id]; return !id || b.replace || b.liquid ? 0 : STAY.has(id) || b.hard < 0 || isPiston(id) && W.meta(x, y, z) & 8 || G.be[key(x, y, z)] ? 3 : frail(b) ? 1 : 2; };    // 0 empty · 1 breaks · 2 moves · 3 stays
  function push(x, y, z, id, m) {
    const d = V6[m & 7], at = i => [x + d[0] * i, y + d[1] * i, z + d[2] * i]; let n = 0; for (;;) { const c = at(n + 1); if (c[1] < 1 || c[1] >= J.CH - 1 || !W.loaded(c[0], c[2])) return; const t = kind(...c); if (t === 3) return; if (t < 2) { if (t === 1) W.onBreak(...c); break; } if (++n > 12) return; }
    carry(at, d, n + 1); for (let i = n; i > 0; i--) { const c = at(i); W.set(...at(i + 1), W.get(...c), W.meta(...c)); } W.set(...at(1), K.piston_arm, m & 7 | (id === K.sticky_piston ? 8 : 0)); W.set(x, y, z, id, m & 7 | 8, true); G.sound('piston', { x, y, z });
  }
  function pull(x, y, z, id, m) {
    const d = V6[m & 7], a = [x + d[0], y + d[1], z + d[2]], b = [x + d[0] * 2, y + d[1] * 2, z + d[2] * 2]; W.set(x, y, z, id, m & 7, true); W.set(...a, 0); if (id === K.sticky_piston && W.loaded(b[0], b[2]) && kind(...b) === 2) { const q = W.get(...b), n = W.meta(...b); W.set(...a, q, n); W.set(...b, 0); } G.sound('pistoff', { x, y, z });
  }
  /** Everyone in the way, or standing on a block that moves, goes along. */
  function carry(at, d, n) {
    const who = [G.p, ...G.ents.filter(e => !e.gone && !e.cart)]; for (const e of who) { let go = false; const r = e.w / 2; for (let i = 1; i <= n && !go; i++) { const c = at(i), side = e.x + r > c[0] + .02 && e.x - r < c[0] + .98 && e.z + r > c[2] + .02 && e.z - r < c[2] + .98; if (side && (e.y < c[1] + .98 && e.y + e.h > c[1] + .02 || !d[1] && i < n && Math.abs(e.y - c[1] - 1) < .06)) go = true; } if (!go || e === G.p && e.fly) continue; const v = [e.vx, e.vy, e.vz]; e.vx = d[0]; e.vy = d[1]; e.vz = d[2]; G.move(e, 1, true); [e.vx, e.vy, e.vz] = v; if (d[1] > 0) { e.vy = Math.max(e.vy, 3); e.top = e.y; } }
  }

  /* ---------- dispensers and hoppers ---------- */
  function fire(x, y, z) {
    const k = key(x, y, z), be = G.be[k], d = V6[W.meta(x, y, z) & 7], full = be ? be.s.map((s, i) => s ? i : -1).filter(i => i >= 0) : []; if (!full.length) return G.sound('tick', { x, y, z }); const i = full[R() * full.length | 0], s = be.s[i], it = J.items[s.id], o = [x + .5 + d[0] * .72, y + .4 + d[1] * .72, z + .5 + d[2] * .72], c = [x + d[0], y + d[1], z + d[2]], there = W.get(...c), open = !there || BL[there].replace;
    let left = null; if (s.id === K.arrow || s.id === K.snowball || s.id === K.egg) G.ents.push({ t: 'arrow', mine: s.id === K.arrow, ball: s.id === K.arrow ? 0 : s.id, x: o[0], y: o[1] + .1, z: o[2], vx: d[0] * 24 + (R() - .5), vy: d[1] * 24 + 2.2, vz: d[2] * 24 + (R() - .5), w: .15, h: .15, dmg: s.id === K.arrow ? 7 : 1, age: 0 });
    else if (s.id === K.tnt) { if (!open) return; G.ents.push({ t: 'boom', x: c[0] + .5, y: c[1], z: c[2] + .5, vx: d[0] * 2, vy: 2, vz: d[2] * 2, w: .98, h: .98, fuse: 4 }); G.sound('hiss', { x, y, z }); }
    else if (it.key === 'water_bucket' || it.key === 'lava_bucket') { if (!open || G.deep && it.key === 'water_bucket') return; W.set(...c, it.key === 'water_bucket' ? K.water : K.lava, 0); left = { id: K.bucket, n: 1 }; }
    else if (it.key === 'bucket' && BL[there].liquid && !W.meta(...c)) { left = { id: there === K.water ? K.water_bucket : K.lava_bucket, n: 1 }; W.set(...c, 0); }
    else G.drop(...o, s.id, 1, { d: s.d, en: s.en, vx: d[0] * 5, vy: d[1] * 5 + 1.5, vz: d[2] * 5 });
    if (--s.n < 1) be.s[i] = left; else if (left) G.drop(...o, left.id, 1); G.save.touch(x >> 4, z >> 4); G.sound('shoot', { x, y, z }); for (let n = 0; n < 5; n++) G.puff(...o, 'smoke'); peek(be);
  }
  const peek = be => { if (G.bag && G.bag.be === be) G.bagLook(); };
  const into = (s, it, a = 0, b = s.length) => { for (let i = a; i < b; i++) if (s[i] && s[i].id === it.id && !it.d && !it.en && !s[i].en && s[i].n < J.items[it.id].stack) { s[i].n++; return true; } for (let i = a; i < b; i++) if (!s[i]) { s[i] = Object.assign({}, it, { n: 1 }); return true; } return false; };
  const store = (x, y, z) => { const id = W.get(x, y, z); return id === K.chest ? G.box(x, y, z, 'chest') : id === K.furnace || id === K.lit_furnace ? G.box(x, y, z, 'kiln') : id === K.hopper ? G.box(x, y, z, 'hopper') : id === K.dispenser ? G.box(x, y, z, 'dispenser') : null; };
  function hoppers() {
    for (const [k, [x, y, z]] of parts) {
      if (W.get(x, y, z) !== K.hopper || !near(x, z) || was.has(k)) continue; const me = G.be[k] || null, d = V6[W.meta(x, y, z) & 7], full = me && me.s.findIndex(Boolean); let moved = false;
      if (me && full >= 0) { const t = store(x + d[0], y + d[1], z + d[2]), s = me.s[full]; if (t && (t.t !== 'k' ? into(t.s, s) : d[1] ? J.smelt[s.id] && into(t.s, s, 0, 1) : J.items[s.id].fuel && into(t.s, s, 1, 2))) { if (--s.n < 1) me.s[full] = null; G.save.touch(x + d[0] >> 4, z + d[2] >> 4); peek(t); moved = true; } }
      const up = store(x, y + 1, z), mine = () => G.box(x, y, z, 'hopper'); if (up) { const i = up.t === 'k' ? up.s[2] ? 2 : -1 : up.t === 'h' ? -1 : up.s.findIndex(Boolean); if (i >= 0) { const s = up.s[i]; if (into(mine().s, s)) { if (--s.n < 1) up.s[i] = null; peek(up); moved = true; } } }
      else for (const e of G.ents) if (e.t === 'item' && !e.gone && e.x > x && e.x < x + 1 && e.z > z && e.z < z + 1 && e.y > y + .5 && e.y < y + 1.6) { const b = mine().s; while (e.n > 0 && into(b, { id: e.id, d: e.d, en: e.en })) { e.n--; moved = true; } if (e.n < 1) e.gone = true; }
      if (moved) { G.save.touch(x >> 4, z >> 4); peek(G.be[k]); }
    }
  }

  /* ---------- plates, levers, buttons, sensors ---------- */
  function press(x, y, z) { const id = W.get(x, y, z); W.set(x, y, z, id, 1, true); G.sound('click', { x, y, z }); on.set(key(x, y, z), { x, y, z, id, t: id === K.oak_plate ? 1.5 : 1 }); }
  function sense() {
    const day = G.sunY > .02, who = [G.p, G.duo && G.duo.peer, ...G.ents.filter(e => e.t === 'mob' && !e.dead)].filter(Boolean);
    for (const [k, [x, y, z]] of parts) { const id = W.get(x, y, z), m = W.meta(x, y, z); if (id === K.day_sensor) { if (near(x, z)) { const w = day !== !!(m & 1) && !G.deep; if (!!(m & 8) !== w) W.set(x, y, z, id, m & 1 | (w ? 8 : 0), true); } } else if (id === K.motion_sensor && near(x, z)) { if (who.some(e => Math.hypot(e.x - x - .5, e.z - z - .5) < 3.6 && Math.abs(e.y + .9 - y - .5) < 2.6)) feltAt.set(k, G.age); const w = G.age - (feltAt.get(k) || -9) < 1.2; if (!!(m & 8) !== w) W.set(x, y, z, id, w ? 8 : 0, true); } else if (id === K.sensor_rail && near(x, z)) { const w = carts.some(c => c.k === k) || G.ents.some(e => e.cart && F(e.x) === x && F(e.z) === z && Math.abs(e.y - y) < 1.2) || !!(G.duo && G.duo.peer && G.duo.peer.ride === 'cart' && F(G.duo.peer.x) === x && F(G.duo.peer.z) === z && Math.abs(G.duo.peer.y - y) < 1.4); if (w) feltAt.set(k, G.age); const o = G.age - (feltAt.get(k) || -9) < .7; if (!!(m & 16) !== o) W.set(x, y, z, id, m & 15 | (o ? 16 : 0), true); } }
  }
  J.Plate = {
    /** U on a lever or a button. A button springs back by itself. */
    flip(g, x, y, z) { const id = W.get(x, y, z), m = W.meta(x, y, z), k = key(x, y, z); G.sound('click', { x, y, z }); if (id !== K.button) return W.set(x, y, z, id, m ^ 8, true); const o = on.get(k); if (o) { o.t = 1.5; return; } on.set(k, { x, y, z, id, t: 1.5 }); W.set(x, y, z, id, m | 8, true); },
    tick(g, dt) {
      if (G !== g) return; const p = G.p, now = new Set(), feel = (e, item) => { const r = (e.w || .6) / 2, y = F(e.y + .06); for (const [a, c] of [[0, 0], [-r, -r], [r, -r], [-r, r], [r, r]]) { const x = F(e.x + a), z = F(e.z + c), id = W.get(x, y, z); if (!isPlate(id) || item && id !== K.oak_plate) continue; const u = key(x, y, z); if (now.has(u)) continue; now.add(u); const o = on.get(u); if (o) o.t = id === K.oak_plate ? 1.5 : 1; else press(x, y, z); } };
      if (!p.fly && p.hp > 0) feel(p); for (const e of G.ents) { if (Math.abs(e.y - p.y) > 40 || !(e.t === 'item' || e.t === 'boom' || e.t === 'mob' && !e.dead && !J.PEOPLE[e.kind] && !J.KIND[e.kind].person)) continue; feel(e, e.t === 'item'); }
      on.forEach((o, u) => { if (W.get(o.x, o.y, o.z) !== o.id) return on.delete(u); if (!now.has(u) && (o.t -= dt) <= 0) { on.delete(u); W.set(o.x, o.y, o.z, o.id, isSwitch(o.id) ? W.meta(o.x, o.y, o.z) & 7 : 0, true); G.sound('click', o); } });
      const q = G.duo && G.duo.peer, L = !q || G.duo.lead || Math.hypot(q.x - p.x, q.z - p.z) > 120; if (L !== lead) { lead = L; was.clear(); wait = []; for (const [, a] of parts) born.add((a[0] >> 4) + ',' + (a[2] >> 4)); for (const k of wires) { const a = un(k); born.add((a[0] >> 4) + ',' + (a[2] >> 4)); } dirty = true; }
      if ((cT -= dt) <= 0) { cT = .4; look(); } if (!lead) return; if ((mT -= dt) <= 0) { mT = .12; sense(); } ripe(); if ((sT -= dt) <= 0 && dirty) { sT = .05; dirty = false; solve(); } if ((hT -= dt) <= 0) { hT = .4; hoppers(); }
    },
    solve: () => solve()
  };
  /** The turn of a new block. */
  M.meta = (g, id, x, y, z, h, f, wall) => { const b = BL[id]; if (b.six) { const v = J.mat.view(G.p.yaw, G.p.pitch).F[1]; return v < -.72 ? 4 : v > .72 ? 5 : (f + 2) & 3; } if (id === K.hopper) return wall < 0 ? 5 : (wall + 2) & 3; if (id === K.repeater) return f; if (isRail(id)) return shape(x, y, z, f, id); return undefined; };
  /** U on a machine: true = done. */
  M.use = (g, h, it) => {
    const c = aimCart(); if (c && (!h || c.t < h.t + .3)) { mount(c); return true; } if (!h) return false; const { x, y, z, id, m } = h;
    if (isRail(id) && it && it.key === 'minecart') { if (G.be[key(x, y, z)]) return true; G.be[key(x, y, z)] = { t: 'm', s: [] }; G.save.touch(x >> 4, z >> 4); look(); G.used(); G.swing = .001; G.sound('pistoff', h); if (told++ < 6) G.tip('Press U on the mine cart to get in.', 4); return true; }
    if (id === K.repeater) { const n = ((m >> 4 & 3) + 1) & 3; W.set(x, y, z, id, m & 15 | n << 4, true); G.sound('click', h); G.swing = .001; G.tip(`Repeater: waits ${((n + 1) * .15).toFixed(2)} seconds`, 2); return true; }
    if (id === K.day_sensor) { W.set(x, y, z, id, m & 8 | (m & 1 ^ 1), true); G.sound('click', h); G.swing = .001; G.tip(m & 1 ? 'Daylight Sensor: on by day' : 'Daylight Sensor: on at night', 2.5); return true; }
    return false;
  };

  /* ---------- rails: 0 north–south · 1 east–west · 2–5 up towards south, west, north, east · 6 S+E · 7 S+W · 8 N+W · 9 N+E ---------- */
  const ENDS = [[[0, 0], [2, 0]], [[1, 0], [3, 0]], [[2, 0], [0, 1]], [[3, 0], [1, 1]], [[0, 0], [2, 1]], [[1, 0], [3, 1]], [[0, 0], [3, 0]], [[0, 0], [1, 0]], [[2, 0], [1, 0]], [[2, 0], [3, 0]]], ends = (x, y, z) => ENDS[W.meta(x, y, z) & 15] || ENDS[0];
  /** The rail beside this one on side d: [height difference] or null. */
  const beside = (x, y, z, d) => { const a = x + J.DIR[d][0], c = z + J.DIR[d][1]; return isRail(W.get(a, y, c)) ? 0 : isRail(W.get(a, y + 1, c)) ? 1 : isRail(W.get(a, y - 1, c)) ? -1 : null; };
  const tied = (x, y, z, d) => { const h = beside(x, y, z, d); if (h === null) return false; const b = [x + J.DIR[d][0], y + h, z + J.DIR[d][1]], e = ends(...b), back = (d + 2) & 3; if (e.some(q => q[0] === back)) return true; const other = e.filter(q => { const v = beside(...b, q[0]); if (v === null) return false; const c = [b[0] + J.DIR[q[0]][0], b[1] + v, b[2] + J.DIR[q[0]][1]]; return ends(...c).some(p => p[0] === ((q[0] + 2) & 3)); }); return other.length < 2; };
  function shape(x, y, z, f, id) {
    const have = [0, 1, 2, 3].filter(d => tied(x, y, z, d)), up = d => beside(x, y, z, d) === 1; let use = have; if (have.length > 2) use = have.includes(f) && have.includes((f + 2) & 3) ? [f, (f + 2) & 3] : have.slice(0, 2);
    if (use.length === 2 && ((use[0] + 2) & 3) !== use[1]) { if (id === K.rail && !use.some(up)) { const s = use.join(); return { '0,3': 6, '0,1': 7, '1,2': 8, '2,3': 9 }[s]; } use = [use.find(up) !== undefined ? use.find(up) : use[0]]; }
    const d = use.length ? use[0] : f, r = use.find(up); if (r !== undefined) return 2 + r; return d === 0 || d === 2 ? 0 : 1;
  }
  /** After a rail is put down or taken away, the rails beside it turn to meet it. */
  M.relink = (x, y, z) => { for (let d = 0; d < 4; d++) for (const h of [0, 1, -1]) { const a = x + J.DIR[d][0], b = y + h, c = z + J.DIR[d][1], id = W.get(a, b, c); if (!isRail(id)) continue; const m = W.meta(a, b, c), e = ends(a, b, c), full = e.every(q => { const v = beside(a, b, c, q[0]); return v !== null && !(a + J.DIR[q[0]][0] === x && c + J.DIR[q[0]][1] === z) && ends(a + J.DIR[q[0]][0], b + v, c + J.DIR[q[0]][1]).some(p => p[0] === ((q[0] + 2) & 3)); }); if (full) continue; const n = shape(a, b, c, e[0][0], id); if (n !== (m & 15)) W.set(a, b, c, id, m & ~15 | n, true); } };

  /* ---------- mine carts. A cart that stands still is kept with its rail; a moving one is a creature of this screen ---------- */
  const look = () => { carts = []; for (const k in G.be) { const b = G.be[k]; if (b.t !== 'm') continue; const [x, y, z] = un(k); if (!W.loaded(x, z)) continue; if (!isRail(W.get(x, y, z))) { delete G.be[k]; G.save.touch(x >> 4, z >> 4); if (!b.out && lead) G.drop(x + .5, y + .5, z + .5, K.minecart, 1); continue; } if (b.out || !near(x, z, 90)) continue; const e = ends(x, y, z), up = e[1][1]; carts.push({ k, x: x + .5, y: y + (up ? .56 : .06), z: z + .5, yaw: (e[0][0] & 1) ? Math.PI / 2 : 0, tilt: 0 }); } };
  function aimCart() { const p = G.p, v = J.mat.view(p.yaw, p.pitch).F, o = [p.x, p.y + G.eye, p.z]; let best = null; for (const c of carts) { const lo = [c.x - .55, c.y, c.z - .55], hi = [c.x + .55, c.y + .8, c.z + .55]; let a = 0, b = 4.6; for (let i = 0; i < 3; i++) { const q = (lo[i] - o[i]) / (v[i] || 1e-9), s = (hi[i] - o[i]) / (v[i] || 1e-9); a = Math.max(a, Math.min(q, s)); b = Math.min(b, Math.max(q, s)); } if (a <= b && (!best || a < best.t)) best = { c, t: a }; } return best && Object.assign({ t: best.t }, best.c, { t: best.t }); }
  /** Left button on a standing cart: it goes back into the bag. */
  M.grab = () => { const c = carts.length && aimCart(); if (!c || G.look && G.look.t < c.t) return false; const [x, , z] = un(c.k); delete G.be[c.k]; G.save.touch(x >> 4, z >> 4); look(); if (!G.p.free && !G.give({ id: K.minecart, n: 1 })) G.drop(c.x, c.y + .5, c.z, K.minecart, 1); J.snd.play('pop'); G.hud(); return true; };
  function mount(c) {
    const p = G.p; if (G.cart || G.sky || G.train) return; if (G.ride) J.fun.off(); const [x, y, z] = un(c.k), e = ends(x, y, z), f = J.mat.view(p.yaw, 0).F, dot = d => J.DIR[d][0] * f[0] + J.DIR[d][1] * f[2], b = dot(e[0][0]) > dot(e[1][0]) ? 0 : 1; G.be[c.k].out = 1; G.save.touch(x >> 4, z >> 4);
    const mate = G.ents.filter(q => q.t === 'mob' && !q.dead && q.follow && J.PEOPLE[q.kind] && Math.hypot(q.x - p.x, q.z - p.z) < 9).sort((q, r) => (r.kind === 'natalie') - (q.kind === 'natalie') || Math.hypot(q.x - p.x, q.z - p.z) - Math.hypot(r.x - p.x, r.z - p.z))[0] || null;
    const t = { t: 'cart', cart: true, cx: x, cy: y, cz: z, a: e[1 - b], b: e[b], q: .5, v: 0, home: c.k, me: true, mate, x: c.x, y: c.y, z: c.z, w: .9, h: .7, hd: null, age: 0, far: 0, top: 0 }; G.ents.push(t); G.cart = t; Object.assign(p, { x: c.x, y: c.y + .12, z: c.z }); p.fly = false; p.vx = p.vy = p.vz = 0; G.dig = null; G.eat = null; look(); J.snd.play('pistoff'); G.tip(G.touch ? 'Push forward to go. Jump to get out.' : 'W goes, S brakes, Shift gets you out.', 4); step(t, 0);
  }
  /** Get out: the player stands beside the rail. */
  M.off = quiet => { const t = G && G.cart; if (!t) return; G.cart = null; t.me = false; if (t.mate) t.mate.sit = false; const p = G.p; if (!quiet) { const a = t.hd || 0; for (const s of [1, -1, 0]) { const x = t.x + Math.cos(a) * s, z = t.z - Math.sin(a) * s, y = F(t.y) + (s ? 0 : 1); if (!J.SOLID[W.get(F(x), y, F(z))] && !J.SOLID[W.get(F(x), y + 1, F(z))]) { p.x = x; p.y = Math.max(t.y, y) + .05; p.z = z; break; } } } p.vx = p.vy = p.vz = 0; p.top = p.y; p.h = 1.8; if (t.far > 20) J.Trail.ride({ k: 'cart', m: Math.round(t.far), top: Math.round(t.top * 3.6), w: t.mate ? (J.PEOPLE[t.mate.kind] || {}).name : undefined }); if (t.v < .3) park(t); };
  function park(t) { t.gone = true; const o = G.be[t.home]; if (o && o.t === 'm' && o.out) { delete G.be[t.home]; const [a, , b] = un(t.home); G.save.touch(a >> 4, b >> 4); } let k = key(t.cx, t.cy, t.cz); if (G.be[k]) { let ok = false; for (const e of ends(t.cx, t.cy, t.cz)) { const n = next(t, e); if (n && !G.be[key(n.x, n.y, n.z)]) { k = key(n.x, n.y, n.z); ok = true; break; } } if (!ok) { G.drop(t.x, t.y + .5, t.z, K.minecart, 1); return look(); } } G.be[k] = { t: 'm', s: [], out: 0 }; const [x, , z] = un(k); G.save.touch(x >> 4, z >> 4); look(); }
  /** The rail that follows when a cart leaves by end e. */
  function next(t, e) { const x = t.cx + J.DIR[e[0]][0], z = t.cz + J.DIR[e[0]][1], L = t.cy + e[1], back = (e[0] + 2) & 3; for (const [y, h] of [[L, 0], [L - 1, 1]]) if (isRail(W.get(x, y, z))) { const q = ends(x, y, z), i = q.findIndex(v => v[0] === back && v[1] === h); if (i >= 0) return { x, y, z, a: q[i], b: q[1 - i] }; } return null; }
  const flipd = t => { [t.a, t.b] = [t.b, t.a]; t.q = 1 - t.q; };
  function step(t, dt) {
    const id = W.get(t.cx, t.cy, t.cz); if (!isRail(id)) { if (t.me) M.off(); t.gone = true; const o = G.be[t.home]; if (o && o.out) delete G.be[t.home]; G.drop(t.x, t.y + .5, t.z, K.minecart, 1); return; }
    const m = W.meta(t.cx, t.cy, t.cz), rise = t.b[1] - t.a[1]; t.v -= (rise * 8.5 + (t.me ? .25 : 1.6) + t.v * .05) * dt; if (id === K.booster_rail) { if (m & 16) t.v = Math.min(15, Math.max(t.v, .8) + 13 * dt); else t.v -= 16 * dt; }
    if (t.me) { const f = J.mat.view(G.p.yaw, 0).F, d = J.DIR[t.b[0]], go = G.steer(), w = go * (d[0] * f[0] + d[1] * f[2] >= -.2 ? 1 : -1); if (w > .3 && t.v < 3.6 && !(rise > 0 && t.v < .4 && !(m & 16) && false)) t.v += (rise > 0 ? 12 : 5) * dt; else if (w < -.3) { t.v -= 7 * dt; if (t.v < 0 && t.v > -.4) { flipd(t); t.v = .3; } } }
    if (t.v < 0) { if (rise > 0) { flipd(t); t.v = -t.v; } else t.v = 0; } let go = t.v * dt; t.far += go; t.top = Math.max(t.top, t.v);
    for (let i = 0; i < 4 && go > 0; i++) { const turn = t.a[0] !== ((t.b[0] + 2) & 3), len = turn ? .8 : t.a[1] !== t.b[1] ? 1.414 : 1, left = (1 - t.q) * len; if (go < left) { t.q += go / len; break; } go -= left; const n = next(t, t.b); if (!n || !W.loaded(n.x, n.z) || G.be[key(n.x, n.y, n.z)] && G.be[key(n.x, n.y, n.z)].t === 'm' && !G.be[key(n.x, n.y, n.z)].out) { t.q = .98; if (t.v > 2) G.sound('pistoff', t); t.v = 0; break; } Object.assign(t, { cx: n.x, cy: n.y, cz: n.z, a: n.a, b: n.b, q: 0 }); }
    const A = J.DIR[t.a[0]], B = J.DIR[t.b[0]], q = t.q, u = 1 - q, turn = t.a[0] !== ((t.b[0] + 2) & 3), sx = turn ? A[0] * .5 * u * u + B[0] * .5 * q * q : A[0] * .5 * u + B[0] * .5 * q, sz = turn ? A[1] * .5 * u * u + B[1] * .5 * q * q : A[1] * .5 * u + B[1] * .5 * q; t.x = t.cx + .5 + sx; t.z = t.cz + .5 + sz; t.y = t.cy + .06 + t.a[1] * u + t.b[1] * q; const dx = turn ? -A[0] * u + B[0] * q : B[0] - A[0], dz = turn ? -A[1] * u + B[1] * q : B[1] - A[1], hd = Math.atan2(-dx, -dz), was9 = t.hd; t.hd = hd; t.tilt = (t.b[1] - t.a[1]) * .785; t.turned = was9 === null || was9 === undefined ? 0 : Math.atan2(Math.sin(hd - was9), Math.cos(hd - was9));
    if (t.v > .5) { t.clk = (t.clk || 0) + t.v * dt; if (t.clk > 2.2) { t.clk = 0; G.sound('rail', t); } }
  }
  /** One picture's worth of riding, in place of walking. */
  M.drive = dt => { const t = G.cart, p = G.p; if (t.gone || p.hp <= 0 || G.sky || G.train || G.ride || G.pull || p.fly || Math.hypot(p.x - t.x, p.z - t.z) > 3.5 || Math.abs(p.y - t.y) > 4) return M.off(true); if (G.leaveCart()) return M.off(); const n = Math.ceil(dt / .017); for (let i = 0; i < n && G.cart; i++) { step(t, dt / n); if (Math.abs(t.turned) < 2) p.yaw += t.turned; } if (!G.cart) return; Object.assign(p, { x: t.x, y: t.y + .12, z: t.z, vx: 0, vy: 0, vz: 0, h: 1.5, ground: true, top: t.y }); G.speed = 0; G.lift = 0; };
  /** Empty carts roll on; the friend sits behind you. */
  M.roll = (e, dt) => { if (!e.me) { e.age += dt; step(e, dt); if (!e.gone && (e.v < .05 && !(e.b[1] - e.a[1]) || e.age > 90)) park(e); } };
  M.seat = e => { const t = G && G.cart; if (!t || t.mate !== e) return false; const a = t.hd || 0; e.x = t.x + Math.sin(a) * .62; e.z = t.z + Math.cos(a) * .62; e.y = t.y - .1; e.sit = true; e.yaw = a + Math.PI; e.vx = e.vy = e.vz = 0; e.top = null; e.lost = 0; e.age = (e.age || 0) + .016; return true; };
  M.drawCart = (B, x, y, z, yaw, tilt, s, l, long) => { const m = new J.Pose().t(x, y + .06, z).ry(yaw).rx(tilt || 0), b = (a, t, c) => B.box(m, ...a, t, c, s, l), z1 = long ? 1.12 : .56, g = [.62, .68, .78], d = [.42, .47, .56]; b([-.45, .12, -.56, .45, .2, z1], 'white', d); b([-.48, .16, -.6, -.4, .66, z1 + .04], 'white', g); b([.4, .16, -.6, .48, .66, z1 + .04], 'white', g); b([-.48, .16, -.6, .48, .62, -.52], 'white', [.9, .62, .2]); b([-.48, .16, z1 - .04, .48, .62, z1 + .04], 'white', g); b([-.5, .62, -.62, .5, .69, -.5], 'white', d); for (const u of [-1, 1]) for (const v of [-.36, z1 - .2]) b([u * .38 - .06, 0, v - .12, u * .38 + .06, .2, v + .12], 'white', [.16, .17, .2]); };
  M.draw = (B, X, Y, Z, li) => { if (!G) return; for (const c of carts) if (Math.hypot(c.x - X, c.z - Z) < 64) M.drawCart(B, c.x - X, c.y - Y, c.z - Z, c.yaw, 0, ...li(c.x, c.y + .5, c.z)); for (const e of G.ents) if (e.cart && Math.hypot(e.x - X, e.z - Z) < 64) M.drawCart(B, e.x - X, e.y - Y, e.z - Z, e.hd || 0, e.tilt || 0, ...li(e.x, e.y + .5, e.z), e.mate && e.me); };
  /* ---------- machines that are ready to try. Places: [right, up, ahead] from the square before you ---------- */
  M.kits = [
    { id: 'auto', pic: 'motion_sensor', name: 'Automatic door', say: 'A Motion Sensor above a door. It opens when somebody comes and closes behind them.', go: 'Walk to the door. It opens by itself!', box: [-3, 3, 0, 3, 5],
      make: o => { for (let r = -3; r <= 3; r++) for (let u = 0; u < 4; u++) if (r || u > 2) o.set(r, u, 2, 'stone_bricks'); o.set(0, 0, 2, 'oak_door', o.f); o.set(0, 1, 2, 'oak_door', o.f | 8); o.set(0, 2, 2, 'motion_sensor'); } },
    { id: 'secret', pic: 'sticky_piston', name: 'Secret door', say: 'Two Sticky Pistons pull a piece of the wall away. The lever is on the right side of the wall.', go: 'Find the lever on the right side of the wall and press U on it.', box: [-4, 5, 0, 5, 5],
      make: o => { for (let r = -4; r <= 4; r++) for (let u = 0; u < 4; u++) { if (r) o.set(r, u, 2, 'stone_bricks'); if (r || u > 1) o.set(r, u, 3, 'stone_bricks'); } for (let r = -4; r <= 4; r++) o.set(r, 2, 4, 'stone_bricks'); for (const u of [0, 1]) { o.set(0, u, 3, 'stone_bricks'); o.set(1, u, 3, 'piston_arm', o.left | 8); o.set(2, u, 3, 'sticky_piston', o.left | 8); o.set(3, u, 4, 'stone_bricks'); } o.set(3, 0, 3, 'stone_bricks'); o.set(3, 1, 3, 'ember_wire', 1); o.set(4, 0, 3, 0); o.set(4, 0, 2, 0); o.set(4, 1, 2, 0); o.set(4, 1, 3, 'stone_bricks'); o.set(4, 0, 3, 'lever', o.right + 1 | 8); } },
    { id: 'range', pic: 'dispenser', name: 'Arrow machine', say: 'A Dispenser full of arrows with a button on it. Can you put a target further away?', go: 'Press U on the button. Every press shoots an arrow.', box: [-1, 1, 0, 11, 4],
      make: o => { o.set(0, 0, 1, 'stone_bricks'); o.set(0, 1, 1, 'dispenser', o.f); o.set(0, 1, 0, 'button', o.back + 1); o.be(0, 1, 1, { t: 'd', s: [{ id: K.arrow, n: 64 }, ...Array(8).fill(null)] }); for (let r = -1; r <= 1; r++) for (let u = 0; u < 3; u++) o.set(r, u, 11, r || u !== 1 ? 'hay' : 'red_wool'); } },
    { id: 'coaster', pic: 'booster_rail', name: 'Roller coaster', say: 'Rails with a hill. Booster Rails with an ember block under them make you fast. Build it longer and higher!', go: 'Press U on the mine cart, then hold W.', box: [-1, 6, 0, 19, 8],
      make: o => { const path = [], h = a => a < 5 ? 0 : a < 9 ? a - 4 : a < 13 ? 4 : a < 17 ? 16 - a : 0; for (let a = 1; a < 19; a++) path.push([0, h(a), a]); for (let r = 0; r < 6; r++) path.push([r, 0, 19]); for (let a = 19; a > 1; a--) path.push([5, 0, a]); for (let r = 5; r > 0; r--) path.push([r, 0, 1]); path.splice(path.findIndex(q => q[0] === 5 && q[2] === 19), 1);
        const boost = new Set(['0,3', '0,4', '0,6', '0,8', '0,11', '5,12', '5,8', '5,4']); for (const [r, u, a] of path) { const b = boost.has(r + ',' + a); for (let i = 0; i < u; i++) o.set(r, i, a, i === u - 1 && b ? 'redstone_block' : 'oak_planks'); if (!u && b) o.set(r, -1, a, 'redstone_block'); } for (const [r, u, a] of path) o.rail(r, u, a, boost.has(r + ',' + a) ? 'booster_rail' : 'rail'); o.be(0, 0, 2, { t: 'm', s: [], out: 0 }); } }
  ];
  /** Builds one of them; gives back the reason when there is no room. */
  M.kit = (g, k, f) => {
    const p = G.p, A = J.DIR[f], B = J.DIR[(f + 1) & 3], y0 = F(p.y + .05), at = (r, u, a) => [F(p.x) + B[0] * r + A[0] * (a + 2), y0 + u, F(p.z) + B[1] * r + A[1] * (a + 2)], [r0, r1, a0, a1, h] = k.box; if (y0 + h > J.CH - 4 || y0 < 3) return 'Not at this height.';
    for (let r = r0; r <= r1; r++) for (let a = a0; a <= a1; a++) { const [x, , z] = at(r, 0, a); if (!W.loaded(x, z)) return 'Wait a moment, the land there is still coming.'; for (let u = 0; u < h; u++) { const id = W.get(x, y0 + u, z); if (id && !BL[id].replace && BL[id].shape !== 'cross') return 'There is no room here. Look towards flat, empty ground and try again.'; } if (BL[W.get(x, y0 - 1, z)].liquid || W.town && W.town.acts.get(x + ',' + (y0 - 1) + ',' + z)) return 'There is no room here. Look towards flat, empty ground and try again.'; }
    for (let r = r0; r <= r1; r++) for (let a = a0; a <= a1; a++) { for (let u = 0; u < h; u++) { const q = at(r, u, a); if (W.get(...q)) W.set(...q, 0); } const q = at(r, -1, a), id = W.get(...q); if (!J.SOLID[id]) W.set(...q, K.grass); }
    const o = { f, back: (f + 2) & 3, right: (f + 1) & 3, left: (f + 3) & 3, set: (r, u, a, id, m = 0) => W.set(...at(r, u, a), id ? K[id] : 0, m, true), be: (r, u, a, v) => { const q = at(r, u, a); G.be[key(...q)] = v; G.save.touch(q[0] >> 4, q[2] >> 4); }, rail: (r, u, a, id) => { const q = at(r, u, a); W.set(...q, K[id], shape(...q, f, K[id]), true); M.relink(...q); } }; k.make(o); look(); dirty = true; J.snd.play('make'); return '';
  };
  M.test = { get parts() { return parts; }, get was() { return was; }, get carts() { return carts; }, get wait() { return wait; }, solve, mount, look };
})(window.JM);
