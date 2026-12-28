'use strict';
/* Joshua's Block Planet — the world: terrain from a seed, light, water, growth, and turning chunks into triangles.
 * A saved world is the seed + every block that was changed. So gen() MUST stay the same for old worlds: a change to it needs a new GEN number. */
(function (J) {
  const CH = 128, SEA = 62, K = J.K, BL = J.blocks, GEN = 1;
  const OP = new Uint8Array(256), LT = new Uint8Array(256), OPAQ = new Uint8Array(256), CUBE = new Uint8Array(256), SOLID = new Uint8Array(256);
  BL.forEach((b, i) => { OP[i] = b.op; LT[i] = b.light; OPAQ[i] = b.opaque ? 1 : 0; CUBE[i] = b.shape === 'cube' ? 1 : 0; SOLID[i] = b.solid ? 1 : 0; });
  Object.assign(J, { CH, SEA, GEN, OPAQ, SOLID });
  const rng = J.rng = s => { s |= 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  /* ---------- noise ---------- */
  function Noise(seed) {
    const r = rng(seed), p = new Uint8Array(512), a = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < 512; i++) p[i] = a[i & 255];
    const f = t => t * t * t * (t * (t * 6 - 15) + 10), g2 = (h, x, y) => { switch (h & 7) { case 0: return x + y; case 1: return x - y; case 2: return -x + y; case 3: return -x - y; case 4: return 1.41 * x; case 5: return -1.41 * x; case 6: return 1.41 * y; default: return -1.41 * y; } };
    const g3 = (h, x, y, z) => { h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z; return (h & 1 ? -u : u) + (h & 2 ? -v : v); };
    return {
      n2(x, y) { const X = Math.floor(x), Y = Math.floor(y); x -= X; y -= Y; const xi = X & 255, yi = Y & 255, u = f(x), v = f(y), A = p[xi] + yi, B = p[xi + 1] + yi; const a0 = g2(p[A], x, y), b0 = g2(p[B], x - 1, y), a1 = g2(p[A + 1], x, y - 1), b1 = g2(p[B + 1], x - 1, y - 1), l = a0 + u * (b0 - a0), m = a1 + u * (b1 - a1); return (l + v * (m - l)) * 1.3; },
      n3(x, y, z) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); x -= X; y -= Y; z -= Z; const u = f(x), v = f(y), w = f(z), xi = X & 255, yi = Y & 255, zi = Z & 255, A = p[xi] + yi, AA = p[A] + zi, AB = p[A + 1] + zi, B = p[xi + 1] + yi, BA = p[B] + zi, BB = p[B + 1] + zi, L = (t, a, b) => a + t * (b - a); return L(w, L(v, L(u, g3(p[AA], x, y, z), g3(p[BA], x - 1, y, z)), L(u, g3(p[AB], x, y - 1, z), g3(p[BB], x - 1, y - 1, z))), L(v, L(u, g3(p[AA + 1], x, y, z - 1), g3(p[BA + 1], x - 1, y, z - 1)), L(u, g3(p[AB + 1], x, y - 1, z - 1), g3(p[BB + 1], x - 1, y - 1, z - 1)))); },
    };
  }
  const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const key = J.ckey = (cx, cz) => (cx + 32768) * 65536 + cz + 32768; J.unkey = k => [Math.floor(k / 65536) - 32768, k % 65536 - 32768];
  const at = (x, y, z) => y << 8 | z << 4 | x;

  J.World = function (seed) {
    const W = { seed, chunks: new Map(), edits: new Map(), tiles: new Map(), sched: [], onEdit: null, onFall: null, onBreak: null }, N = [1, 2, 3, 4, 5, 6, 7, 8].map(i => Noise(seed * 31 + i * 7919 | 0)), fb = (n, x, y) => n.n2(x, y) + n.n2(x * 2.03, y * 2.03) * .5 + n.n2(x * 4.1, y * 4.1) * .25;
    const cols = new Map(), TB = 28;
    /** Lay the areas of town.js into this world; the land rises or falls gently to meet them. */
    W.areas = []; W.town = null; W.addArea = (cx, cz, sg, skip) => { const a = J.Town(cx, cz, sg, skip); W.areas.unshift(a); W.town = { places: W.areas.flatMap(t => t.places), courses: W.areas.flatMap(t => t.courses), people: W.areas.flatMap(t => t.people), acts: new Map(W.areas.flatMap(t => [...t.acts])) }; cols.clear(); return a; };
    W.areaAt = (x, z, m = 0) => W.areas.find(q => x >= q.X0 - m && z >= q.Z0 - m && x < q.X0 + q.w + m && z < q.Z0 + q.d + m);
    const inTown = (cx, cz) => W.areaAt(cx * 16, cz * 16);
    /** Height, kind of land and warmth of the 16×16 columns of a chunk. */
    function column(cx, cz) {
      const k = key(cx, cz); let c = cols.get(k); if (c) return c; if (cols.size > 1500) { let n = 500; for (const q of cols.keys()) { cols.delete(q); if (!--n) break; } }
      c = { h: new Int16Array(256), b: new Uint8Array(256), t: new Float32Array(256), w: new Float32Array(256), open: new Uint8Array(256) };
      for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) {
        const X = cx * 16 + x, Z = cz * 16 + z, i = z << 4 | x, cont = fb(N[0], X / 460, Z / 460) + .22, hill = fb(N[1], X / 95, Z / 95), m = sm(.12, .55, fb(N[2], X / 330, Z / 330)), ridge = 1 - Math.abs(N[3].n2(X / 130, Z / 130)), det = N[4].n2(X / 22, Z / 22);
        const t = fb(N[5], X / 520, Z / 520) * .9 - m * .15, w = fb(N[6], X / 400, Z / 400), land = sm(-.28, .02, cont);
        let h = 44 + land * 22 + Math.max(0, cont) * 5 + hill * 4 * (.4 + land * .6) + det * 1.2 + m * land * (ridge * ridge * 38 + hill * 9 - 4);
        const riv = Math.abs(N[7].n2(X / 260, Z / 260)), rk = (1 - sm(.02, .075, riv)) * land * (1 - m); h = h * (1 - rk) + 57 * rk;
        let own = null; for (const q of W.areas) { const d = Math.hypot(Math.max(q.X0 - X, 0, X - q.X0 - q.w + 1), Math.max(q.Z0 - Z, 0, Z - q.Z0 - q.d + 1)); if (d < TB) { if (q.ground && !d) own = q.ground(X - q.X0, Z - q.Z0); const to = q.ground ? 53 : q.H; h = own ? own[0] : to + (h - to) * sm(0, TB, d); } }
        h = Math.max(20, Math.min(114, Math.round(h)));
        c.h[i] = h; c.t[i] = t; c.w[i] = w; c.open[i] = N[4].n2(X / 60 + 300, Z / 60) > .42 ? 1 : 0;
        // 0 sea · 1 beach · 2 plains · 3 forest · 4 birch forest · 5 desert · 6 snow · 7 mountain · 8 flower field
        c.b[i] = h < SEA - 1 ? 0 : h <= SEA + 1 && t > -.3 ? 1 : t < -.34 ? 6 : h > 88 ? 7 : t > .3 && w < .12 ? 5 : w > .12 ? (N[6].n2(X / 150 + 90, Z / 150) > .12 ? 4 : 3) : N[6].n2(X / 120, Z / 120 + 70) > .3 ? 8 : 2;
      }
      const ar = inTown(cx, cz); if (ar && ar.ground) { c.open.fill(0); c.t.fill(.05); c.w.fill(0); for (let i = 0; i < 256; i++) c.b[i] = ar.ground(cx * 16 + (i & 15) - ar.X0, cz * 16 + (i >> 4) - ar.Z0)[1]; } else if (ar) { c.b.fill(2); c.open.fill(0); c.t.fill(.05); c.w.fill(0); }
      cols.set(k, c); return c;
    }
    W.column = column;
    W.land = (x, z) => { const c = column(x >> 4, z >> 4), i = (z & 15) << 4 | x & 15; return { h: c.h[i], b: c.b[i], t: c.t[i] }; };
    const DENS = [0, 0, .5, 6, 5, .35, 2.2, .6, .4];
    function trees(cx, cz) {
      const c = column(cx, cz); if (c.trees) return c.trees; const ar = inTown(cx, cz); if (ar && !ar.ground) return c.trees = []; if (c.trees) return c.trees; const r = rng(Math.imul(cx, 341873128) ^ Math.imul(cz, 132897987) ^ seed), out = [], mid = c.b[136]; let n = DENS[mid] || 0; n = (n | 0) + (r() < n % 1 ? 1 : 0);
      for (let k = 0; k < n; k++) { const x = r() * 16 | 0, z = r() * 16 | 0, i = z << 4 | x, b = c.b[i], h = c.h[i], q = r(); if (h <= SEA || b < 2 || c.open[i] || out.some(o => Math.abs(o.x - x) < 3 && Math.abs(o.z - z) < 3)) continue; out.push({ x, z, y: h + 1, kind: b === 5 ? 3 : b === 6 || b === 7 ? 2 : b === 4 ? 1 : q < .16 ? 1 : 0, s: r() * 1e9 | 0 }); }
      return c.trees = ar ? out.filter(t => ar.free(cx * 16 + t.x - ar.X0, cz * 16 + t.z - ar.Z0)) : out;
    }
    /** Are there trees to chop close by? */
    W.near = (x, z) => { let n = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) n += trees((x >> 4) + a, (z >> 4) + b).filter(t => t.kind < 3).length; return n > 5; };
    /** Every block of a tree: f(dx, dy, dz, id, isLog). */
    W.treeBlocks = function (kind, s, f) {
      const r = rng(s);
      if (kind === 3) { const h = 2 + (r() * 2 | 0); for (let y = 0; y < h; y++) f(0, y, 0, K.cactus, true); return; }
      const log = 11 + kind, leaf = 14 + kind;
      if (kind === 2) { const h = 7 + (r() * 4 | 0); let rad = 0; for (let y = h; y >= 3; y--) { rad = y === h ? 0 : (h - y) % 2 ? Math.min(3, 1 + (h - y >> 2)) : Math.min(2, 1 + (h - y >> 3)); for (let x = -rad; x <= rad; x++) for (let z = -rad; z <= rad; z++) if (!(rad > 1 && Math.abs(x) === rad && Math.abs(z) === rad)) f(x, y, z, leaf, false); } for (let y = 0; y < h; y++) f(0, y, 0, log, true); f(0, h + 1, 0, leaf, false); return; }
      const big = kind === 0 && r() < .1, h = kind === 1 ? 5 + (r() * 3 | 0) : big ? 8 + (r() * 3 | 0) : 4 + (r() * 3 | 0);
      const crown = (ox, oy, oz) => { for (let y = -2; y <= 1; y++) { const R = y < 0 ? 2 : 1; for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) { if (Math.abs(x) === R && Math.abs(z) === R && (y === 1 || r() < .5)) continue; f(ox + x, oy + y, oz + z, leaf, false); } } };
      crown(0, h, 0); if (big) for (let k = 0; k < 4; k++) { const [dx, dz] = J.DIR[k], y = h - 3 + (r() * 2 | 0); crown(dx * 3, y + 1, dz * 3); for (let i = 1; i <= 3; i++) f(dx * i, y - 1 + (i > 1 ? 1 : 0), dz * i, log, true); }
      for (let y = 0; y < h; y++) f(0, y, 0, log, true);
    };
    const ORES = [[K.dirt, 6, 20, 5, 110], [K.gravel, 5, 18, 5, 110], [K.coal_ore, 15, 11, 5, 112], [K.iron_ore, 13, 7, 4, 66], [K.gold_ore, 3, 7, 4, 32], [K.redstone_ore, 6, 6, 3, 17], [K.lapis_ore, 2, 6, 4, 32], [K.diamond_ore, 2, 6, 3, 16]];
    /** The Ember Deep (portal.js): caves from floor to roof, a sea of lava, glowing moss and crystals. */
    function deep(c) {
      const { cx, cz, id } = c, X0 = cx * 16, Z0 = cz * 16, r = rng(Math.imul(cx, 0x2f3f5f1b) ^ Math.imul(cz, 0x51ed2703) ^ seed * 29), S = 4, GY = 32, d = new Float32Array(25 * GY), ROOF = 116;
      for (let gy = 0; gy < GY; gy++) for (let gz = 0; gz < 5; gz++) for (let gx = 0; gx < 5; gx++) { const x = X0 + gx * S, y = gy * S, z = Z0 + gz * S; d[gy * 25 + gz * 5 + gx] = N[1].n3(x / 46, y / 26, z / 46) * 1.15 + N[2].n3(x / 19, y / 13, z / 19) * .45 + Math.max(0, (33 - y) / 11) + Math.max(0, (y - 88) / 13) - .25; }
      for (let y = 0; y <= ROOF; y++) for (let i = 0; i < 256; i++) { const x = i & 15, z = i >> 4, u = (x & 3) / 4, v = (y & 3) / 4, w = (z & 3) / 4, j = (y >> 2) * 25 + (z >> 2) * 5 + (x >> 2), m = (p, s, t) => p + (s - p) * t, q = m(m(m(d[j], d[j + 1], u), m(d[j + 5], d[j + 6], u), w), m(m(d[j + 25], d[j + 26], u), m(d[j + 30], d[j + 31], u), w), v); id[y << 8 | i] = y < 2 || y > ROOF - 2 ? K.bedrock : q > 0 ? K.emberrock : y <= 31 ? K.lava : 0; }
      for (const [o, n, size] of [[K.gold_ore, 5, 6], [K.redstone_ore, 5, 5], [K.gravel, 3, 14], [K.coal_ore, 5, 7], [K.diamond_ore, 1, 3]]) for (let k = 0; k < n; k++) { let x = r() * 16, y = 8 + r() * 98, z = r() * 16; for (let q = 0; q < size; q++) { x += r() * 2 - 1; y += r() * 1.6 - .8; z += r() * 2 - 1; if (x < 0 || z < 0 || x >= 16 || z >= 16) continue; const j = at(x | 0, y | 0, z | 0); if (id[j] === K.emberrock) id[j] = o; } }
      for (let i = 0; i < 256; i++) { const g = N[6].n2((X0 + (i & 15)) / 70, (Z0 + (i >> 4)) / 70) > .02; for (let y = 32; y < 100; y++) { const j = y << 8 | i; if (id[j] !== K.emberrock || id[j + 256]) continue; if (g) id[j] = K.ember_moss; const q = r(); if (q < (g ? .05 : .014)) id[j + 256] = K.ember_crystal; else if (g && q < .056) for (let n = 1 + (r() * 4 | 0), y1 = 1; y1 <= n && !id[j + y1 * 256]; y1++) id[j + y1 * 256] = K.glow_teal; } }
      for (let k = 0; k < 7; k++) { const x = 1 + r() * 14 | 0, z = 1 + r() * 14 | 0; for (let y = 104; y > 44; y--) if (!id[at(x, y, z)] && id[at(x, y + 1, z)] === K.emberrock) { for (let q = 0, a = x, b = y, e = z; q < 14; q++) { if (!id[at(a, b, e)]) id[at(a, b, e)] = K.glowstone; a = Math.max(0, Math.min(15, a + (r() * 3 | 0) - 1)); e = Math.max(0, Math.min(15, e + (r() * 3 | 0) - 1)); if (r() < .3 && b > y - 4) b--; } break; } }
      if (r() < .09) for (let y = 34; y < 90; y++) { const j = at(8, y, 8); if (id[j] || !OPAQ[id[j - 256]] || id[j + 512]) continue; for (let a = 5; a <= 11; a++) for (let b = 5; b <= 11; b++) { const e = a === 5 || a === 11 || b === 5 || b === 11; id[at(a, y - 1, b)] = K.ember_bricks; for (let q = 0; q < 4; q++) id[at(a, y + q, b)] = e && (q < 1 + r() * 3 | 0) && a !== 8 ? K.ember_bricks : 0; } id[j] = K.chest; id[at(6, y, 6)] = K.lantern; c.loot = [X0 + 8, y, Z0 + 8, r() * 1e9 | 0]; break; }
      const me = c.me, e = W.edits.get(key(cx, cz)); if (e) for (const [j, v] of e) { const n = v & 255, ok = !n || BL[n]; id[j] = ok ? n : K.stone; me[j] = ok ? v >> 8 : 0; }   /* a block of a newer version shows as stone; the world keeps it */
      let t = CH - 1; while (t > ROOF && !id.subarray(t << 8, t + 1 << 8).some(q => q)) t--; c.top = t; c.tint.fill(120);
    }
    function gen(c) {
      if (c.cz * 16 >= 24000) return deep(c);
      const { cx, cz } = c, id = c.id, me = c.me, C = column(cx, cz), r = rng(Math.imul(cx, 0x1f1f1f1f) ^ Math.imul(cz, 0x3c6ef35f) ^ seed * 17), X0 = cx * 16, Z0 = cz * 16; let top = SEA;
      for (let i = 0; i < 256; i++) { const h = C.h[i], b = C.b[i], sandy = b === 1 || b === 5, deep = sandy ? 4 : 3; if (h > top) top = h;
        for (let y = 0; y <= h; y++) id[y << 8 | i] = y === 0 || y < 4 && r() < .5 - y * .1 ? K.bedrock : y > h - deep && !(b === 7 && h > 92) ? (sandy ? K.sand : K.dirt) : sandy && y > h - 7 ? K.sandstone : 1;
        id[h << 8 | i] = b === 0 ? (h > SEA - 8 ? K.sand : K.gravel) : sandy ? K.sand : b === 6 ? K.snowy_grass : b === 7 ? (h > 98 ? K.snow : h > 92 ? 1 : K.grass) : h < SEA ? K.dirt : K.grass;
        for (let y = h + 1; y <= SEA; y++) id[y << 8 | i] = y === SEA && C.t[i] < -.34 ? K.ice : K.water; }
      // stones and ores
      for (const [o, n, size, y0, y1] of ORES) for (let k = 0; k < n; k++) { let x = r() * 16, y = y0 + r() * (y1 - y0), z = r() * 16; const a = r() * 6.28, dy = r() - .5; for (let q = 0; q < size; q++) { x += Math.cos(a) * .55 + r() - .5; z += Math.sin(a) * .55 + r() - .5; y += dy * .5 + (r() - .5) * .8; if (x < 0 || z < 0 || x >= 16 || z >= 16 || y < 1) continue; const j = at(x | 0, y | 0, z | 0); if (id[j] === 1) id[j] = o; if (size > 15 && x < 15 && id[j + 1] === 1) id[j + 1] = o; } }
      if (C.b[136] === 7) for (let k = 0; k < 5; k++) { const j = at(r() * 16 | 0, 20 + r() * 60 | 0, r() * 16 | 0); if (id[j] === 1) id[j] = K.emerald_ore; }
      // caves: winding tunnels where two noises are both near zero, and larger halls deep down
      const S = 4, GY = 30, a = new Float32Array(25 * GY), b2 = new Float32Array(25 * GY), hall = new Float32Array(25 * GY);
      for (let gy = 0; gy < GY; gy++) for (let gz = 0; gz < 5; gz++) for (let gx = 0; gx < 5; gx++) { const j = gy * 25 + gz * 5 + gx, x = X0 + gx * S, y = gy * S, z = Z0 + gz * S; a[j] = N[1].n3(x / 34, y / 22, z / 34); b2[j] = N[2].n3(x / 34, y / 22, z / 34 + 50); hall[j] = N[3].n3(x / 48, y / 26, z / 48); }
      const lerp3 = (q, x, y, z) => { const gx = x >> 2, gy = y >> 2, gz = z >> 2, u = (x & 3) / 4, v = (y & 3) / 4, w = (z & 3) / 4, j = gy * 25 + gz * 5 + gx, m = (p, s, t) => p + (s - p) * t; return m(m(m(q[j], q[j + 1], u), m(q[j + 5], q[j + 6], u), w), m(m(q[j + 25], q[j + 26], u), m(q[j + 30], q[j + 31], u), w), v); };
      for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) { const i = z << 4 | x, h = C.h[i], lim = h <= SEA + 1 ? h - 7 : C.open[i] ? h : h - 5; for (let y = 4; y <= Math.min(lim, 110); y++) { const j = y << 8 | i, o = id[j]; if (o === K.bedrock || o === K.water) continue; const p = lerp3(a, x, y, z); if (Math.abs(p) < .085 && Math.abs(lerp3(b2, x, y, z)) < .085 || y < 42 && lerp3(hall, x, y, z) > .42) id[j] = y <= 10 ? K.lava : 0; } }
      // an old room with a chest
      if (r() < .035) { const x0 = 3 + r() * 5 | 0, z0 = 3 + r() * 5 | 0, y0 = 14 + r() * 30 | 0; if (y0 + 6 < C.h[136] - 6) { for (let y = 0; y < 6; y++) for (let z = 0; z < 7; z++) for (let x = 0; x < 7; x++) { const wall = !y || y === 5 || !x || !z || x === 6 || z === 6, j = at(x0 + x, y0 + y, z0 + z); id[j] = wall ? (id[j] ? (r() < .5 ? K.mossy_cobble : K.cobble) : 0) : 0; } const j = at(x0 + 3, y0 + 1, z0 + 1); id[j] = K.chest; id[j - 256] = K.cobble; c.loot = [X0 + x0 + 3, y0 + 1, Z0 + z0 + 1, r() * 1e9 | 0]; } }
      if (r() < .3) { const x = r() * 12 | 0, z = r() * 12 | 0; for (let q = 0; q < 14; q++) { const i = (z + (r() * 4 | 0)) << 4 | x + (r() * 4 | 0); if (C.b[i] === 0) id[C.h[i] << 8 | i] = K.clay; } }
      // plants
      for (let i = 0; i < 256; i++) { const h = C.h[i], b = C.b[i], j = h << 8 | i, u = j + 256; if (h < SEA || id[u]) continue; const g = id[j], q = r(); if (g === K.grass) { const f = b === 8 ? .13 : .012; if (q < f) id[u] = [K.dandelion, K.poppy, K.cornflower][(N[4].n2((X0 + (i & 15)) / 14, (Z0 + (i >> 4)) / 14) * 3 + 3 | 0) % 3]; else if (q < f + (b === 2 || b === 8 ? .2 : .1)) id[u] = b === 3 && r() < .25 ? K.fern : K.tall_grass; else if (q > .9985) id[u] = b === 3 ? K.brown_mushroom : b === 4 ? K.red_mushroom : 0; else if (q > .9978 && b !== 7) id[u] = r() < .6 ? K.pumpkin : K.melon; } else if (g === K.sand && b === 5 && q < .008) id[u] = K.dead_bush;
        if (h === SEA && (g === K.sand || g === K.grass) && r() < .1) { const x = i & 15, z = i >> 4; if (x > 0 && id[j - 1] === K.water || x < 15 && id[j + 1] === K.water || z > 0 && id[j - 16] === K.water || z < 15 && id[j + 16] === K.water) { const n = 1 + r() * 3 | 0; for (let y = 1; y <= n; y++) id[j + y * 256] = K.sugar_cane; } } }
      // trees, also those of the chunks around whose leaves reach in here
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) for (const t of trees(cx + dx, cz + dz)) W.treeBlocks(t.kind, t.s, (ox, oy, oz, b, log) => { const x = dx * 16 + t.x + ox, z = dz * 16 + t.z + oz, y = t.y + oy; if (x < 0 || z < 0 || x > 15 || z > 15 || y >= CH) return; const j = at(x, y, z), o = id[j]; if (!o || BL[o].soft || log && BL[o].leaves) id[j] = b; if (log && oy === 0 && id[j - 256] === K.grass) id[j - 256] = K.dirt; });
      const ar = inTown(cx, cz); if (ar) { const q = ar; if (q.ground) q.paint(cx, cz, id, me, C); else for (let y = q.H - 9; y < CH; y++) id.fill(y > q.H ? 0 : y === q.H ? K.grass : y > q.H - 4 ? K.dirt : 1, y << 8, (y + 1) << 8); const m = q.map.get((cz - q.cz0) * 64 + cx - q.cx0); if (m) for (const [j, v] of m) { id[j] = v & 255; me[j] = v >> 8; } }
      const e = W.edits.get(key(cx, cz)); if (e) for (const [j, v] of e) { const n = v & 255, ok = !n || BL[n]; id[j] = ok ? n : K.stone; me[j] = ok ? v >> 8 : 0; }   /* a block of a newer version shows as stone; the world keeps it */
      let t = CH - 1; while (t > 0) { let any = false; for (let i = t << 8, n = i + 256; i < n; i++) if (id[i]) { any = true; break; } if (any) break; t--; } c.top = t;
      for (let i = 0; i < 256; i++) { const t = C.t[i], w = C.w[i], a = sm(-.5, .5, t), b = sm(-.4, .5, w); c.tint[i * 3] = (.38 + a * .17 - b * .07) * 255; c.tint[i * 3 + 1] = (.64 + b * .05) * 255; c.tint[i * 3 + 2] = (.24 - a * .04 + b * .06) * 255; }
    }
    /* ---------- access ---------- */
    let lk = -1, lc = null; const chunk = W.chunk = (cx, cz) => { const k = key(cx, cz); if (k === lk) return lc; const c = W.chunks.get(k); if (c) { lk = k; lc = c; } return c; };
    W.drop = c => { W.chunks.delete(key(c.cx, c.cz)); lk = -1; lc = null; };
    W.get = (x, y, z) => { if (y < 0) return K.bedrock; if (y >= CH) return 0; const c = chunk(x >> 4, z >> 4); return c ? c.id[at(x & 15, y, z & 15)] : K.bedrock; };
    W.meta = (x, y, z) => { if (y < 0 || y >= CH) return 0; const c = chunk(x >> 4, z >> 4); return c ? c.me[at(x & 15, y, z & 15)] : 0; };
    W.light = (x, y, z) => { if (y >= CH) return 240; if (y < 0) return 0; const c = chunk(x >> 4, z >> 4); return c ? c.li[at(x & 15, y, z & 15)] : 240; };
    W.loaded = (x, z) => !!chunk(x >> 4, z >> 4);
    const soil = (x, z) => { const c = chunk(x >> 4, z >> 4); if (!c) return; c.dirty = true; const a = x & 15, b = z & 15, u = a === 0 ? -1 : a === 15 ? 1 : 0, v = b === 0 ? -1 : b === 15 ? 1 : 0; let d; if (u && (d = chunk((x >> 4) + u, z >> 4))) d.dirty = true; if (v && (d = chunk(x >> 4, (z >> 4) + v))) d.dirty = true; if (u && v && (d = chunk((x >> 4) + u, (z >> 4) + v))) d.dirty = true; };
    /* ---------- light: sky in the high half, lamps in the low half ---------- */
    const D6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    function spread(q, sh) {
      for (let i = 0; i < q.length; i += 3) { const x = q[i], y = q[i + 1], z = q[i + 2], l = W.light(x, y, z) >> sh & 15; if (l < 2) continue;
        for (let d = 0; d < 6; d++) { const nx = x + D6[d][0], ny = y + D6[d][1], nz = z + D6[d][2]; if (ny < 0 || ny >= CH) continue; const c = chunk(nx >> 4, nz >> 4); if (!c) continue; const j = at(nx & 15, ny, nz & 15), o = OP[c.id[j]]; if (o >= 15) continue; const nl = sh === 4 && d === 3 && l === 15 && !o ? 15 : l - (o || 1), v = c.li[j]; if (nl > (v >> sh & 15)) { c.li[j] = sh ? v & 15 | nl << 4 : v & 240 | nl; soil(nx, nz); q.push(nx, ny, nz); } } }
    }
    function unspread(q, sh) {    // q: x, y, z, old level
      const back = []; for (let i = 0; i < q.length; i += 4) { const x = q[i], y = q[i + 1], z = q[i + 2], l = q[i + 3];
        for (let d = 0; d < 6; d++) { const nx = x + D6[d][0], ny = y + D6[d][1], nz = z + D6[d][2]; if (ny < 0 || ny >= CH) continue; const c = chunk(nx >> 4, nz >> 4); if (!c) continue; const j = at(nx & 15, ny, nz & 15), v = c.li[j], n = v >> sh & 15; if (!n) continue; if (n < l || sh === 4 && d === 3 && l === 15 && n === 15) { c.li[j] = sh ? v & 15 : v & 240; soil(nx, nz); q.push(nx, ny, nz, n); if (sh === 0 && LT[c.id[j]]) { c.li[j] = c.li[j] & 240 | LT[c.id[j]]; back.push(nx, ny, nz); } } else back.push(nx, ny, nz); } }
      return back;
    }
    function firstLight(c) {
      const { id, li } = c, X0 = c.cx * 16, Z0 = c.cz * 16, hm = new Int16Array(256), sky = [], lamp = []; li.fill(0);
      for (let i = 0; i < 256; i++) { let y = CH - 1; for (; y >= 0; y--) { const j = y << 8 | i; if (OP[id[j]]) break; li[j] = 240; } hm[i] = y; }
      for (let i = 0; i < 256; i++) { const x = i & 15, z = i >> 4; let m = hm[i] + 1; if (x) m = Math.max(m, hm[i - 1]); if (x < 15) m = Math.max(m, hm[i + 1]); if (z) m = Math.max(m, hm[i - 16]); if (z < 15) m = Math.max(m, hm[i + 16]); for (let y = hm[i] + 1; y <= Math.min(m, CH - 1); y++) sky.push(X0 + x, y, Z0 + z); }
      const n = (c.top + 1) * 256; for (let j = 0; j < n; j++) { const l = LT[id[j]]; if (l) { li[j] = li[j] & 240 | l; lamp.push(X0 + (j & 15), j >> 8, Z0 + (j >> 4 & 15)); } }
      // light flows both ways over the edges to the chunks around
      for (const [dx, dz] of J.DIR) { const o = chunk(c.cx + dx, c.cz + dz); if (!o) continue; const T = Math.max(c.top, o.top) + 1; for (let k = 0; k < 16; k++) { const ax = dx ? (dx > 0 ? 15 : 0) : k, az = dz ? (dz > 0 ? 15 : 0) : k, bx = dx ? 15 - ax : k, bz = dz ? 15 - az : k; for (let y = 0; y <= Math.min(T, CH - 1); y++) { const p = li[at(ax, y, az)], q = o.li[at(bx, y, bz)]; if (p === q) continue; const ps = p >> 4, qs = q >> 4, pl = p & 15, ql = q & 15; if (ps > qs + 1) sky.push(X0 + ax, y, Z0 + az); else if (qs > ps + 1) sky.push(o.cx * 16 + bx, y, o.cz * 16 + bz); if (pl > ql + 1) lamp.push(X0 + ax, y, Z0 + az); else if (ql > pl + 1) lamp.push(o.cx * 16 + bx, y, o.cz * 16 + bz); } } }
      spread(sky, 4); spread(lamp, 0);
    }
    W.make = function (cx, cz) {
      const c = { cx, cz, id: new Uint8Array(CH * 256), me: new Uint8Array(CH * 256), li: new Uint8Array(CH * 256), tint: new Uint8Array(768), top: 0, dirty: true, mesh: null };
      gen(c); W.chunks.set(key(cx, cz), c); lk = -1; firstLight(c); J.Door.mend(W, c); if (W.onMake) W.onMake(c); for (let z = -1; z <= 1; z++) for (let x = -1; x <= 1; x++) { const o = chunk(cx + x, cz + z); if (o) o.dirty = true; } return c;
    };
    /** Change one block: light, picture, saved list, and a nudge to everything next to it. */
    W.set = function (x, y, z, id, meta, quiet) {
      if (y < 0 || y >= CH) return false; const c = chunk(x >> 4, z >> 4); if (!c) return false; meta = meta || 0; const j = at(x & 15, y, z & 15), old = c.id[j], om = c.me[j]; if (old === id && c.me[j] === meta) return false; if (W.log) W.log.push([x, y, z, old, c.me[j], id, meta]);
      c.id[j] = id; c.me[j] = meta; if (y > c.top) c.top = y; const k = key(x >> 4, z >> 4); let e = W.edits.get(k); if (!e) W.edits.set(k, e = new Map()); e.set(j, id | meta << 8); if (W.onEdit) W.onEdit(x >> 4, z >> 4); soil(x, z);
      if (OP[old] !== OP[id] || LT[old] !== LT[id]) for (const sh of [4, 0]) {
        const v = c.li[j], l = v >> sh & 15; let back = []; if (l) { c.li[j] = sh ? v & 15 : v & 240; back = unspread([x, y, z, l], sh); }
        if (!sh && LT[id]) { c.li[j] = c.li[j] & 240 | LT[id]; back.push(x, y, z); } if (OP[id] < 15) { for (const [a, b, d] of D6) back.push(x + a, y + b, z + d); if (sh && y === CH - 1) { c.li[j] |= 240; back.push(x, y, z); } } spread(back, sh);
      }
      if (W.onSet) W.onSet(x, y, z, old, om, id, meta); if (!quiet) { W.nudge(x, y, z); for (const [a, b, d] of D6) W.nudge(x + a, y + b, z + d); }
      return true;
    };
    /* ---------- things that happen by themselves ---------- */
    let now = 0; const due = new Set(); W.time = () => now;
    const later = W.later = (x, y, z, t) => { const k = x + ',' + y + ',' + z; if (due.has(k)) return; due.add(k); W.sched.push([now + t, x, y, z, k]); };
    W.standsOn = function (id, x, y, z, m) {
      const b = BL[id], u = W.get(x, y - 1, z); switch (id) {
        case K.stone_plate: case K.oak_plate: case K.ember_wire: return !!SOLID[u] && !BL[u].leaves;
        case K.white_carpet: case K.red_carpet: case K.orange_carpet: case K.yellow_carpet: case K.green_carpet: case K.blue_carpet: case K.pink_carpet: case K.black_carpet: return !!u && !!SOLID[u]; case K.pic_sea: case K.pic_hill: case K.pic_bloom: case K.pic_space: { const d = J.DIR[m & 3]; return !!OPAQ[W.get(x - d[0], y, z - d[1])]; }
        case K.lever: case K.button: case K.torch: case K.ember_torch: case K.ember_torch_off: { if (!(m & 7)) return SOLID[u] && !BL[u].leaves; const d = J.DIR[(m & 7) - 1]; return !!OPAQ[W.get(x - d[0], y, z - d[1])]; }
        case K.ladder: { const d = J.DIR[m & 3]; return !!OPAQ[W.get(x - d[0], y, z - d[1])]; }
        case K.cactus: return (u === K.sand || u === K.cactus) && !J.DIR.some(d => SOLID[W.get(x + d[0], y, z + d[1])]);
        case K.sugar_cane: return u === K.sugar_cane || (u === K.sand || u === K.dirt || u === K.grass) && J.DIR.some(d => W.get(x + d[0], y - 1, z + d[1]) === K.water);
        case K.portal: { const o = q => q === K.portal || q === K.obsidian, a = m & 1; return o(u) && o(W.get(x, y + 1, z)) && o(W.get(x + (a ? 0 : 1), y, z + (a ? 1 : 0))) && o(W.get(x - (a ? 0 : 1), y, z - (a ? 1 : 0))); } case K.ember_crystal: return !!OPAQ[u];
        case K.wheat_crop: return u === K.farmland; case K.dead_bush: return u === K.sand || u === K.dirt || u === K.grass; case K.brown_mushroom: case K.red_mushroom: return !!OPAQ[u];
        case K.oak_door: return m & 8 ? u === id : !!OPAQ[u] && W.get(x, y + 1, z) === id; case K.bed: { const d = J.DIR[m & 3], s = m & 8 ? -1 : 1; return W.get(x + d[0] * s, y, z + d[1] * s) === id; }
        default: return b.needs ? !!SOLID[u] && !BL[u].leaves : b.shape === 'cross' ? u === K.grass || u === K.dirt || u === K.farmland || u === K.snowy_grass : true; }
    };
    W.nudge = function (x, y, z) {
      const id = W.get(x, y, z); if (!id || !BL[id]) return; const b = BL[id];
      if (b.liquid) later(x, y, z, id === K.water ? .25 : 1); else if (b.falls) later(x, y, z, .1); else if (!CUBE[id] && !W.standsOn(id, x, y, z, W.meta(x, y, z))) later(x, y, z, .02); else if (id === K.farmland && OPAQ[W.get(x, y + 1, z)]) W.set(x, y, z, K.dirt);
    };
    const flows = id => !id || BL[id].replace && !BL[id].liquid || BL[id].soft || id === K.wheat_crop;
    function run(x, y, z) {
      const id = W.get(x, y, z), m = W.meta(x, y, z), b = BL[id]; if (!id || !b) return;
      if (b.falls) { const u = W.get(x, y - 1, z); if (y > 0 && (!u || BL[u].replace || BL[u].soft)) { W.set(x, y, z, 0); if (W.onFall) W.onFall(x, y, z, id); } return; }
      if (!b.liquid) { if (!W.standsOn(id, x, y, z, m) && W.onBreak) W.onBreak(x, y, z); return; }
      const w = id === K.water, step = w ? 1 : 2, other = w ? K.lava : K.water;
      if (!w && D6.some((d, i) => i !== 3 && W.get(x + d[0], y + d[1], z + d[2]) === other)) { W.set(x, y, z, m ? K.cobble : K.obsidian); if (W.onHiss) W.onHiss(x, y, z); return; }
      if (w) for (const d of D6) if (W.get(x + d[0], y + d[1], z + d[2]) === other) W.nudge(x + d[0], y + d[1], z + d[2]);
      let lv = m;    // 0 = spring · 1–7 = thinner and thinner · 8 = falling
      if (m) { let best = 9, springs = 0; for (const [dx, dz] of J.DIR) if (W.get(x + dx, y, z + dz) === id) { const q = W.meta(x + dx, y, z + dz); best = Math.min(best, (q === 8 ? 0 : q) + step); if (!q) springs++; } const u = W.get(x, y - 1, z); lv = W.get(x, y + 1, z) === id ? 8 : w && springs > 1 && (SOLID[u] || u === id && !W.meta(x, y - 1, z)) ? 0 : best > 7 ? -1 : best;
        if (lv < 0) { W.set(x, y, z, 0); return; } if (lv !== m) { W.set(x, y, z, id, lv); } }
      const u = W.get(x, y - 1, z); if (flows(u) || u === id && W.meta(x, y - 1, z)) { if (u !== id) { if (u && W.onBreak) W.onBreak(x, y - 1, z); W.set(x, y - 1, z, id, 8); } if (lv) return; }
      if (u === id && lv) return; const nl = (lv === 8 ? 0 : lv) + step; if (nl > 7) return;
      for (const [dx, dz] of J.DIR) { const q = W.get(x + dx, y, z + dz); if (flows(q)) { if (q && W.onBreak) W.onBreak(x + dx, y, z + dz); W.set(x + dx, y, z + dz, id, nl); } else if (q === id && W.meta(x + dx, y, z + dz) > nl && W.meta(x + dx, y, z + dz) !== 8) W.set(x + dx, y, z + dz, id, nl); }
    }
    W.grow = function (x, y, z, kind) { const free = q => !q || BL[q].soft || BL[q].leaves; let ok = true; const s = Math.random() * 1e9 | 0; W.treeBlocks(kind, s, (a, b, c, id, log) => { if (log && b && !free(W.get(x + a, y + b, z + c))) ok = false; }); if (!ok || y > CH - 14) return false; W.treeBlocks(kind, s, (a, b, c, id, log) => { const q = W.get(x + a, y + b, z + c); if (!q || BL[q].soft || log && BL[q].leaves) W.set(x + a, y + b, z + c, id, 0, true); }); if (W.get(x, y - 1, z) === K.grass) W.set(x, y - 1, z, K.dirt, 0, true); return true; };
    function chance(x, y, z, id) {
      if (id === K.grass) { const u = W.get(x, y + 1, z); if (OPAQ[u] || BL[u].liquid) { W.set(x, y, z, K.dirt); return; } const l = W.light(x, y + 1, z); if (Math.max(l >> 4, l & 15) < 9) return; const a = x + (Math.random() * 3 | 0) - 1, b = y + (Math.random() * 5 | 0) - 3, c = z + (Math.random() * 3 | 0) - 1; if (W.get(a, b, c) === K.dirt && !OP[W.get(a, b + 1, c)]) W.set(a, b, c, K.grass); }
      else if (id === K.wheat_crop) { const m = W.meta(x, y, z), l = W.light(x, y, z); if (m < 7 && Math.max(l >> 4, l & 15) >= 9 && Math.random() < (W.wet(x, y - 1, z) ? .5 : .2)) W.set(x, y, z, id, m + 1, true); }
      else if (id >= K.oak_sapling && id <= K.spruce_sapling) { if (Math.random() < .3) W.grow(x, y, z, id - K.oak_sapling); }
      else if (id === K.sugar_cane || id === K.cactus) { if (!W.get(x, y + 1, z) && W.get(x, y - 2, z) !== id && Math.random() < .12 && W.standsOn(id, x, y + 1, z, 0)) W.set(x, y + 1, z, id); }
      else if (BL[id].leaves) { let log = false; for (let a = -4; a <= 4 && !log; a++) for (let b = -3; b <= 3 && !log; b++) for (let c = -4; c <= 4; c++) { const q = W.get(x + a, y + b, z + c); if (q >= 11 && q <= 13) { log = true; break; } } if (!log && !(W.meta(x, y, z) & 1) && W.onBreak) W.onBreak(x, y, z); }
      else if (id === K.farmland) { if (!W.wet(x, y, z) && !W.get(x, y + 1, z) && Math.random() < .3) W.set(x, y, z, K.dirt); }
    }
    W.wet = (x, y, z) => { for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) if (W.get(x + a, y, z + b) === K.water) return true; return false; };
    const GROWS = new Uint8Array(256); [K.grass, K.wheat_crop, K.oak_sapling, K.birch_sapling, K.spruce_sapling, K.sugar_cane, K.cactus, K.oak_leaves, K.birch_leaves, K.spruce_leaves, K.farmland].forEach(i => { GROWS[i] = 1; });
    let acc = 0;
    W.tick = function (dt, px, pz) {
      now += dt; if (W.sched.length) { const s = W.sched, todo = []; W.sched = []; let n = 0; for (const q of s) if (q[0] <= now && n < 400) { n++; todo.push(q); } else W.sched.push(q); for (const q of todo) { due.delete(q[4]); if (W.loaded(q[1], q[3])) run(q[1], q[2], q[3]); } }
      acc += dt; if (acc < .05) return; acc = 0; const cx = px >> 4, cz = pz >> 4;
      for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const c = chunk(cx + a, cz + b); if (!c) continue; const n = (c.top + 1) * 256; for (let k = 0; k < 14; k++) { const j = Math.random() * n | 0, id = c.id[j]; if (GROWS[id]) chance(c.cx * 16 + (j & 15), j >> 8, c.cz * 16 + (j >> 4 & 15), id); } }
    };
    return W;
  };

  /* ---------- a chunk as triangles. One corner = 16 bytes: place (3×16 bit), texture number (16 bit), u v sky lamp, r g b flags ---------- */
  const FN = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], FO = [[1, 0, 1], [0, 0, 0], [0, 1, 1], [0, 0, 0], [0, 0, 1], [1, 0, 0]], FU = [[0, 0, -1], [0, 0, 1], [1, 0, 0], [1, 0, 0], [1, 0, 0], [-1, 0, 0]], FV = [[0, 1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1], [0, 1, 0], [0, 1, 0]], CO = [[0, 0], [1, 0], [1, 1], [0, 1]], SH = [.6, .6, 1, .5, .8, .8], AO = [.5, .68, .84, 1];
  Object.assign(J, { FN, FO, FU, FV, CO, SH });
  const PX = 1, PZ = 18, PY = 324, off = v => v[0] * PX + v[1] * PY + v[2] * PZ, FNo = FN.map(off), FUo = FU.map(off), FVo = FV.map(off), pid = new Uint8Array(PY * (CH + 2)), pli = new Uint8Array(PY * (CH + 2));
  const MAXQ = 60000, mkbuf = () => { const a = new ArrayBuffer(MAXQ * 64); return { a, u16: new Uint16Array(a), u8: new Uint8Array(a), n: 0 }; }, solid = mkbuf(), clear = mkbuf(), FACE_OF = [[1, 0], [0, 1], [0, 1], [1, 0]]; void FACE_OF;
  const texId = new Uint16Array(256 * 6); BL.forEach((b, i) => b.tex.forEach((t, f) => { texId[i * 6 + f] = J.layer[t]; }));
  // the "front" picture (index 4) turned to where the block looks
  const turn = [[0, 1, 2, 3, 4, 5], [5, 4, 2, 3, 0, 1], [1, 0, 2, 3, 5, 4], [4, 5, 2, 3, 1, 0]];    // facing south, west, north, east
  J.texOf = (id, m, f) => { const b = BL[id]; if (b.texm) return J.layer[b.texm(m, f)]; if (b.axis && m & 3) return texId[id * 6 + (f >> 1 === (m & 2 ? 2 : 0) ? 2 : 0)]; if (b.face && f !== 2 && f !== 3) return texId[id * 6 + turn[m & 3][f]]; if (id === K.ember_wire) return J.layer[m & 1 ? 'wire_on' : 'wire']; if (id === K.oak_door) return J.layer[m & 8 ? 'door_top' : 'door_bottom']; if (id === K.bed) return f === 2 ? J.layer[m & 8 ? 'bed_head' : 'bed_top'] : f === 3 ? J.layer.oak_planks : J.layer.bed_side; if (id === K.wheat_crop) return J.layer['wheat' + (m & 7)]; return texId[id * 6 + f]; };
  function vert(B, x, y, z, layer, u, v, s, l, r, g, b, fl) { const i = B.n * 16, h = i >> 1; B.u16[h] = x; B.u16[h + 1] = y; B.u16[h + 2] = z; B.u16[h + 3] = layer; const q = B.u8; q[i + 8] = u; q[i + 9] = v; q[i + 10] = s; q[i + 11] = l; q[i + 12] = r > 255 ? 255 : r; q[i + 13] = g > 255 ? 255 : g; q[i + 14] = b > 255 ? 255 : b; q[i + 15] = fl; B.n++; }
  const ao = [0, 0, 0, 0], sk = [0, 0, 0, 0], la = [0, 0, 0, 0];
  J.build = function (W, c) {
    const T = Math.min(CH - 1, c.top + 1); pid.fill(0); pli.fill(240);
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const o = W.chunk(c.cx + dx, c.cz + dz); if (!o) return null; const x0 = dx < 0 ? 15 : 0, x1 = dx > 0 ? 0 : 15, z0 = dz < 0 ? 15 : 0, z1 = dz > 0 ? 0 : 15; for (let y = 0; y <= Math.min(CH - 1, T + 1); y++) for (let z = z0; z <= z1; z++) { const s = y << 8 | z << 4, d = (y + 1) * PY + (z + dz * 16 + 1) * PZ + dx * 16 + 1; if (dx) { pid[d + x0] = o.id[s | x0]; pli[d + x0] = o.li[s | x0]; } else { pid.set(o.id.subarray(s, s + 16), d); pli.set(o.li.subarray(s, s + 16), d); } } }
    pid.fill(K.bedrock, 0, PY); solid.n = clear.n = 0; let ymin = CH;
    for (let y = 0; y <= T; y++) for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) {
      const p = (y + 1) * PY + (z + 1) * PZ + x + 1, id = pid[p]; if (!id || !BL[id]) continue; if (solid.n > MAXQ * 4 - 200 || clear.n > MAXQ * 4 - 200) break; const b = BL[id], m = c.me[y << 8 | z << 4 | x], ti = (z << 4 | x) * 3, tr = c.tint[ti], tg = c.tint[ti + 1], tb = c.tint[ti + 2], n0 = solid.n + clear.n;
      if (CUBE[id]) {
        const B = b.clear ? clear : solid;
        for (let f = 0; f < 6; f++) {
          const q = p + FNo[f], nb = pid[q]; if (OPAQ[nb] || b.self && nb === id) continue; const lay = J.texOf(id, m, f), uo = FUo[f], vo = FVo[f];
          for (let k = 0; k < 4; k++) { const a = q + (CO[k][0] ? uo : -uo), d = q + (CO[k][1] ? vo : -vo), e = a + (CO[k][1] ? vo : -vo), oa = OPAQ[pid[a]], od = OPAQ[pid[d]], oe = oa && od ? 1 : OPAQ[pid[e]]; ao[k] = oa && od ? 0 : 3 - oa - od - oe; let n = 1, s = pli[q] >> 4, l = pli[q] & 15; if (!oa) { n++; s += pli[a] >> 4; l += pli[a] & 15; } if (!od) { n++; s += pli[d] >> 4; l += pli[d] & 15; } if (!oe) { n++; s += pli[e] >> 4; l += pli[e] & 15; } sk[k] = s * 17 / n; la[k] = l * 17 / n; }
          const st = ao[0] + ao[2] < ao[1] + ao[3] ? 1 : 0, lie = b.axis && m & 3 && FU[f][m & 2 ? 2 : 0], sh = SH[f], tint = b.tint || b.tintTop && f === 2, o = FO[f], U = FU[f], V = FV[f];
          for (let pass = 0; pass < (b.fringe && f !== 2 && f !== 3 ? 2 : 1); pass++) { const L = pass ? J.layer[b.fringe] : lay, tn = tint || pass; for (let i = 0; i < 4; i++) { const k = (i + st) & 3, cu = CO[k][0], cv = CO[k][1], w = sh * AO[ao[k]] * 255; vert(B, (x + o[0] + U[0] * cu + V[0] * cv) * 256, (y + o[1] + U[1] * cu + V[1] * cv) * 256, (z + o[2] + U[2] * cu + V[2] * cv) * 256, L, lie ? (1 - cv) * 16 : cu * 16, lie ? cu * 16 : (1 - cv) * 16, sk[k], la[k], tn ? w * tr / 180 : w, tn ? w * tg / 180 : w, tn ? w * tb / 180 : w, b.leaves ? 3 : 0); } }
        }
      } else if (b.liquid) {
        const B = b.clear ? clear : solid, lvl = (q, w) => { if (pid[q] !== id) return -1; if (pid[q + PY] === id) return 1; const X = x + w[0], Z = z + w[1]; const k = X < 0 || Z < 0 || X > 15 || Z > 15 ? W.meta(c.cx * 16 + X, y, c.cz * 16 + Z) : c.me[y << 8 | Z << 4 | X]; return k === 8 ? .89 : (8 - k) / 9; }, full = pid[p + PY] === id, H = [];
        for (const [cu, cv] of CO) { if (full) { H.push(1); continue; } let s = 0, n = 0, one = false; for (const a of [cu ? 1 : -1, 0]) for (const d of [cv ? 1 : -1, 0]) { const h = lvl(p + a * PX + d * PZ, [a, d]); if (h === 1) one = true; else if (h >= 0) { s += h; n++; } else if (!SOLID[pid[p + a * PX + d * PZ]]) { n += .6; } } H.push(one ? 1 : s / n); }
        const hh = (cx, cz) => H[cz ? (cx ? 2 : 3) : (cx ? 1 : 0)], lay = J.layer[b.key + '0'], S = pli[p] >> 4, Lm = pli[p] & 15;
        for (let f = 0; f < 6; f++) { const nb = pid[p + FNo[f]]; if (nb === id || f === 2 && full || OPAQ[nb] && f !== 2) continue; const o = FO[f], U = FU[f], V = FV[f], q = pli[p + FNo[f]], s = Math.max(S, q >> 4) * 17, l = Math.max(Lm, q & 15) * 17, w = SH[f] * 255; for (const [cu, cv] of CO) { const vx = o[0] + U[0] * cu + V[0] * cv, vy = o[1] + U[1] * cu + V[1] * cv, vz = o[2] + U[2] * cu + V[2] * cv; vert(B, (x + vx) * 256, (y + (vy ? hh(vx, vz) : 0)) * 256, (z + vz) * 256, lay, cu * 16, (1 - cv) * 16, s, l, w, w, w, 1); } }
      } else if (b.shape === 'cross' || b.shape === 'crop') {
        const lay = J.texOf(id, m, 0), s = (pli[p] >> 4) * 17, l = (pli[p] & 15) * 17, R = b.tint ? 255 * tr / 180 : 255, G = b.tint ? 255 * tg / 180 : 255, Bb = b.tint ? 255 * tb / 180 : 255, jx = b.tint || b.soft && b.shape === 'cross' ? ((x * 7 + z * 13 + c.cx * 5) % 5 - 2) * .07 : 0, jz = jx ? ((x * 11 + z * 5 + c.cz * 3) % 5 - 2) * .07 : 0;
        const planes = b.shape === 'crop' ? [[.25, 0, .25, 1], [.75, 0, .75, 1], [0, .25, 1, .25], [0, .75, 1, .75]] : [[.12, .12, .88, .88], [.12, .88, .88, .12]], dy = b.shape === 'crop' ? -1 / 16 : 0;
        for (const [xa, za, xb, zb] of planes) for (const back of [0, 1]) for (const [cu, cv] of CO) { const t = back ? 1 - cu : cu; vert(solid, Math.max(0, x + (t ? xb : xa) + jx) * 256, Math.max(0, y + cv + dy) * 256, Math.max(0, z + (t ? zb : za) + jz) * 256, lay, cu * 16, (1 - cv) * 16, s, l, R, G, Bb, cv && b.shape !== 'crop' && b.key !== 'cactus' ? 2 : 4); }
      } else if (b.shape === 'rail') {
        const o = m & 15, lay = J.texOf(id, m, 2), s = (pli[p] >> 4) * 17, l = Math.max(pli[p] & 15, m & 16 ? 9 : 0) * 17, up = o > 1 && o < 6 ? J.DIR[o - 2] : null, ew = o === 1 || o === 3 || o === 5;
        for (const back of up ? [0, 1] : [0]) for (const [cu, cv] of CO) { const a = back ? 1 - cu : cu, c9 = 1 - cv, h = up ? up[0] ? up[0] > 0 ? a : 1 - a : up[1] > 0 ? c9 : 1 - c9 : 0; let u = a * 16, v = c9 * 16; if (ew) [u, v] = [v, u]; if (o === 7 || o === 8) u = 16 - u; if (o === 8 || o === 9) v = 16 - v; vert(solid, (x + a) * 256, (y + h + .07) * 256, (z + c9) * 256, lay, u, v, s, l, 255, 255, 255, 0); }
      } else {
        const gate = id === K.portal, near = b.shape === 'fence' || b.shape === 'stairs' || b.shape === 'bed' ? J.near(id, m, (dx, dz) => pid[p + dx * PX + dz * PZ], (dx, dz) => W.meta(c.cx * 16 + x + dx, y, c.cz * 16 + z + dz)) : b.shape === 'wire' ? (dx, dz) => { const a = p + dx * PX + dz * PZ, q = pid[a]; return q === id || q === K.tnt || q === K.oak_door || q === K.lamp || q === K.lamp_on || (BL[q] || 0).shape === 'plate' || (BL[q] || 0).shape === 'switch' || BL[q].gear && q !== K.rail || q === K.redstone_block || pid[a - PY] === id && !OPAQ[q] || pid[a + PY] === id; } : null, own = pli[p], leaf = id === K.oak_door ? (() => { const s = (m & 3) + 2 & 3, h = s + (m & 16 ? 3 : 1) & 3; return J.DIR[m & 4 ? s : h]; })() : null; /* leaf: where the hinge of a door is */
        for (const q of J.boxes(id, m, near)) for (let f = 0; f < 6; f++) {
          const o = FO[f], U = FU[f], V = FV[f], ax = f >> 1, edge = f & 1 ? q[ax] === 0 : q[ax + 3] === 16, nb = pid[p + FNo[f]]; if (edge && OPAQ[nb] || gate && nb === id) continue; const o2 = pli[p + FNo[f]]; let s = own >> 4, l = own & 15; if (!OPAQ[nb]) { s = Math.max(s, o2 >> 4); l = Math.max(l, o2 & 15); } if (b.op === 15 || b.shape === 'stairs' || b.shape === 'slab') { const u = pli[p + PY]; s = Math.max(s, (u >> 4)); l = Math.max(l, u & 15); }
          const w = (b.light ? 1 : SH[f]) * 255, lay = b.shape === 'bed' && !q[1] ? J.layer.oak_planks : J.texOf(id, m, f), P = [];
          for (const [cu, cv] of CO) { const e = [o[0] + U[0] * cu + V[0] * cv, o[1] + U[1] * cu + V[1] * cv, o[2] + U[2] * cu + V[2] * cv].map((v, i) => v ? q[i + 3] : q[i]); let u = f === 0 ? 16 - e[2] : f === 1 ? e[2] : f === 5 ? 16 - e[0] : e[0], v = f === 2 ? e[2] : f === 3 ? 16 - e[2] : 16 - e[1]; if (b.shape === 'torch') { u = 7 + cu * 2; v = f === 2 ? 6 + (1 - cv) * 2 : f === 3 ? 14 + (1 - cv) * 2 : 6 + (1 - cv) * 10; } if (id === K.lantern) { const top = q[3] - q[0] !== 6; u = top ? 7 + cu * 2 : 5 + cu * 6; v = top ? 5 + (1 - cv) * 2 : f === 2 || f === 3 ? 8 : 8 + (1 - cv) * 8; } if (leaf) { const a = leaf[0] ? 0 : 2, w9 = e[a], t9 = e[2 - a] > 8 ? 16 - e[2 - a] : e[2 - a], n9 = leaf[a ? 1 : 0] > 0 ? 16 - w9 : w9; if (f >> 1 === 1) { u = n9; v = f === 2 ? t9 : 16 - t9; } else u = f >> 1 === a >> 1 ? t9 : n9; } if (b.shape === 'bed' && f === 2) { [u, v] = [[u, v], [v, 16 - u], [16 - u, 16 - v], [16 - v, u]][(m + 2) & 3]; } if (b.shape === 'bed' && f !== 2 && f !== 3 && q[1]) v = (9 - e[1]) / 6 * 14; P.push([e, u, v]); }
          for (const [e, u, v] of P) vert(gate ? clear : solid, (x + e[0] / 16) * 256, (y + e[1] / 16) * 256, (z + e[2] / 16) * 256, lay, u, v, s * 17, l * 17, w, w, w, gate ? 1 : 0);
        }
      }
      if (solid.n + clear.n > n0 && y < ymin) ymin = y;
    }
    return { solid: solid.u8.slice(0, solid.n * 16), sn: solid.n / 4, clear: clear.u8.slice(0, clear.n * 16), cn: clear.n / 4, y0: ymin, y1: T + 1 };
  };
})(window.JM);
