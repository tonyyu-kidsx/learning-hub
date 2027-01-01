'use strict';
/* Add-ons for Joshua's world, after his wish of 1 Jan 2027. Everything is our own design and can be switched on and off one by one:
 *   box    · Surprise Blocks: break one and see what comes out. A few lie in the wild every day, and he can make them.
 *   titan  · the Storm Titan: a giant made of a thundercloud. It grows twice while he fights. It never breaks what he built.
 *   night  · four new night creatures: Lava Crab, Lantern Ghost, Frost Imp, Moss Giant.
 *   whelp  · a little dragon that hatches from an egg, eats, grows and helps him. It can never be hurt.
 * Saved as quiz_progress blockplanet/addons. No learning points, no dollars, and no extra play time. */
(function (J) {
  const { K, KIND } = J, items = J.items, R = Math.random, F = Math.floor, JAC = J.JAC, ri = (a, b) => a + (R() * (b - a + 1) | 0), pick = l => l[F(R() * l.length)];
  const Z = J.Addons = { on() {}, tick() {}, draw() {}, move: () => false, use: () => false, key: () => false, open() {}, meet() {}, hurt: (e, d) => d, zap() {}, pop: () => false };
  /* ---------- the creatures. Known in both games, so that a shared world never meets an unknown name ---------- */
  Object.assign(KIND, {
    crab: { name: 'Lava Crab', hp: 16, w: 1.1, h: .7, sp: 2.3, foe: true, dmg: 2, light: true, drop: () => [[K.coal, ri(0, 2)], [K.gold_ingot, R() < .15 ? 1 : 0]] },
    lghost: { name: 'Lantern Ghost', hp: 12, w: .7, h: 1.5, sp: 1.9, foe: true, dmg: 2, light: true, hop: true, sun: true, drop: () => [[K.glowstone, ri(0, 1)], [K.string, ri(0, 1)]] },
    imp: { name: 'Frost Imp', hp: 12, w: .55, h: 1.1, sp: 2.3, foe: true, dmg: 2, far: true, ball: K.snowball, sun: true, drop: () => [[K.snowball, ri(1, 4)], [K.lapis, ri(0, 1)]] },
    mossgiant: { name: 'Moss Giant', hp: 44, w: 1.4, h: 2.5, sp: 1.1, foe: true, dmg: 4, drop: () => [[K.emerald, ri(1, 2)], [K.mossy_cobble, ri(1, 3)]] },
    sprite: { name: 'Storm Sprite', hp: 6, w: .6, h: .7, sp: 2.2, foe: true, dmg: 1, light: true, hop: true, drop: () => [[K.storm_shard, R() < .2 ? 1 : 0]] },
    titan: { name: 'Storm Titan', hp: 210, w: 2.6, h: 3.6, sp: 0, foe: true, boss: true, dmg: 4, drop: () => [] },
    whelp: { name: 'Little Dragon', hp: 20, w: .7, h: .9, sp: 1.6, food: K.apple, pet: true, light: true, drop: () => [] },
  });
  const COL = { sea: ['Sea', [.16, .68, .72], [.08, .42, .52], [.98, .9, .62]], sun: ['Sunny', [.98, .72, .2], [.86, .42, .12], [1, .95, .75]], berry: ['Berry', [.7, .36, .78], [.42, .18, .55], [1, .82, .92]] };
  /* ---------- looks: flat colours, in sixteenths of a block, z is forward ---------- */
  const paint = (B, e, s, l) => { const red = e.hurt > 0 || e.dead; return (q, x, y, z, w, h, d, c, lit) => B.box(q, (x - w / 2) / 16, y / 16, (z - d / 2) / 16, (x + w / 2) / 16, (y + h) / 16, (z + d / 2) / 16, 'white', red ? [Math.min(1, c[0] * .6 + .45), c[1] * .5, c[2] * .5] : c, lit ? -1 : s, lit ? 0 : l, !!lit); };
  const at = (m, x, y, z) => m.c().t(x / 16, y / 16, z / 16);
  const LOOK = {
    crab(q, m, e, t, sw) { const D = [.2, .12, .12], M = [.34, .17, .14], H = [1, .55, .12]; q(m, 0, 3.4, 0, 14, 5, 10, D); q(m, 0, 8.2, 0, 11, 1.4, 7.4, M); for (const [x, z] of [[-4, 1], [0, -2], [4, 1.6], [1.6, 2.6]]) q(m, x, 9.3, z, 1.6, .6, 1.6, H, 1); for (const x of [-1, 1]) { for (let i = 0; i < 3; i++) { const g = at(m, x * 6.6, 5, 3 - i * 3).rz(x * (.5 + sw * .25 * (i % 2 ? 1 : -1))); q(g, x * 2.6, -1, 0, 5.2, 1.3, 1.4, M); q(g, x * 5, -4.6, 0, 1.3, 4.6, 1.3, D); } const c = at(m, x * 6.4, 5, 5.4).ry(x * (-.3 + Math.sin(t * 3) * .14)); q(c, x * 1.4, 0, 2.6, 2, 2, 5, M); q(c, x * 1.4, -.6, 6.4, 4.4, 3.4, 4, D); q(c, x * .4, 0, 9.2, 1.2, 1.6, 2.4, H, 1); q(c, x * 2.6, 0, 9.2, 1.2, 1.6, 2.4, D); q(m, x * 2.6, 8.4, 4.6, 1, 3, 1, D); q(m, x * 2.6, 11, 4.8, 2, 2, 2, [1, .95, .7], 1); q(m, x * 2.6, 11.5, 5.9, .9, 1, .3, [.1, .05, .05]); } },
    lghost(q, m, e, t) { const o = at(m, 0, 2 + Math.sin(t * 2.6 + e.x) * 1.4, 0), C = [.62, .78, .86], L = [1, .84, .4]; q(o, 0, 6, 0, 9, 12, 6, C); q(o, 0, 17.4, 0, 8, 6, 7, [.74, .87, .92]); q(o, 0, 21, -.8, 8.8, 3, 7.4, [.34, .46, .6]); for (let i = 0; i < 4; i++) q(o, -3.4 + i * 2.3, 2.6 + Math.sin(t * 4 + i) * 1.1, 0, 1.9, 4.6, 5, i % 2 ? C : [.52, .68, .78]); for (const x of [-1, 1]) q(o, x * 1.9, 19.4, 3.6, 1.7, 2, .4, [.1, .15, .3]); q(o, 0, 18.1, 3.6, 2, .9, .4, [.1, .15, .3]); const a = at(o, 5.2, 15, 1).rx(-1.2); q(a, 0, -6.6, 0, 2, 6.8, 2, C); q(o, 5.2, 9, 8, 3.8, 4.8, 3.8, L, 1); q(o, 5.2, 13.8, 8, 4.4, .9, 4.4, [.3, .22, .16]); q(o, 5.2, 8.2, 8, 4.4, .9, 4.4, [.3, .22, .16]); },
    imp(q, m, e, t, sw) { const C = [.55, .83, .95], D = [.3, .58, .82], W = [.94, .98, 1]; for (const x of [-1, 1]) { q(at(m, x * 1.7, 5, 0).rx(sw * x), 0, -5, 0, 2, 5, 2.2, D); const a = at(m, x * 3.6, 10, 0).rx(x > 0 ? -2.1 + Math.sin(t * 5) * .3 : -sw * .8); q(a, 0, -5, 0, 1.7, 5.4, 1.9, C); if (x > 0) q(a, 0, -7.4, 0, 2.8, 2.8, 2.8, W); } q(m, 0, 4.8, 0, 5.4, 6, 3.6, C); q(m, 0, 9, 0, 6, 1.8, 4.4, [.86, .28, .3]); q(m, 0, 10.8, 0, 6.6, 6, 6, C); for (const x of [-1, 1]) { q(m, x * 1.6, 13, 3.1, 1.5, 1.8, .3, [.07, .12, .3]); q(m, x * 4, 13, 0, 1.8, 2.6, 1, D); } q(m, 0, 11.6, 3.1, 2.8, .8, .3, W); for (const [x, h] of [[-2.2, 2.6], [0, 4.2], [2.2, 2.6]]) q(m, x, 16.8, 0, 1.5, h, 1.5, W); },
    mossgiant(q, m, e, t, sw) { const S = [.5, .51, .5], D = [.37, .38, .38], G = [.36, .55, .24], E = [.65, 1, .55]; for (const x of [-1, 1]) { q(at(m, x * 4.4, 13, 0).rx(sw * x * .8), 0, -13, 0, 6.4, 13, 7, D); const a = at(m, x * 11.4, 31, 0).rx(-sw * x * .7 - .12).rz(x * .08); q(a, 0, -14, 0, 5.6, 15, 6, S); q(a, 0, -22, .6, 7, 8.6, 7.6, D); q(a, 0, .6, 0, 6.4, 1.6, 6.8, G); } q(m, 0, 12.6, 0, 15, 8, 9, D); q(m, 0, 20, 0, 18, 12.4, 11, S); q(m, 0, 32, 0, 18.6, 1.6, 11.6, G); q(m, -5, 26, 5.7, 5, 6.4, .6, G); q(m, 4, 21, 5.7, 4, 3, .6, G); q(m, 0, 32.6, 2.6, 9, 7.6, 8.4, S); q(m, 0, 40, 2.6, 9.6, 1.5, 9, G); q(m, 2, 41.4, 2, 1, 3.4, 1, [.25, .45, .18]); q(m, 2, 44.6, 2, 2.6, 1.6, 2.6, [1, .8, .3]); for (const x of [-1, 1]) q(m, x * 2.2, 36, 6.9, 1.8, 1.8, .4, E, 1); },
    sprite(q, m, e, t) { const o = at(m, 0, 1.4 + Math.sin(t * 5 + e.x) * 1, 0), C = [.46, .5, .62], Y = [1, .9, .3]; q(o, 0, 2, 0, 9, 5, 7, C); q(o, -1.4, 6, 0, 5, 3, 5, [.58, .62, .74]); q(o, 2.6, 5.6, -.6, 3.6, 2.4, 4, C); for (const x of [-1, 1]) q(o, x * 2, 4, 3.6, 1.5, 1.7, .4, Y, 1); if (t % .7 < .3) { q(o, .8, -.6, 0, 1, 2.8, 1, Y, 1); q(o, -.2, -2, 0, 1, 1.8, 1, Y, 1); } },
  };
  Object.keys(LOOK).forEach(k => { KIND[k].mk = LOOK[k]; });
  /** The Storm Titan: a body of thundercloud, two stone fists that float beside it, a crown of lightning and one big heart of light. size grows with e.st (0, 1, 2). */
  LOOK.titan = (q, m, e, t) => {
    const k = e.k || [1.3, 1.7, 2.2][e.st || 0], lo = e.low, ang = [[.44, .5, .68], [.44, .38, .64], [.36, .24, .44]][e.st || 0], A = ang, B = ang.map(v => v * 1.28), C = ang.map(v => v * .72), L = e.st === 2 ? [1, .45, .3] : e.st ? [.95, .55, 1] : [1, .92, .4], o = m.c(); o.s(k); if (lo) o.rx(.28).rz(Math.sin(t * 3) * .07); const br = Math.sin(t * 2) * .8;
    q(o, 0, 12, 0, 30 + br, 16, 22 + br, A); q(o, 0, 8, 0, 22, 5, 16, C); q(o, 0, 27, -1, 24 + br, 9, 18, B); for (const [x, y, z, w] of [[-13, 16, 4, 11], [13, 15, -3, 12], [-9, 24, -7, 11], [10, 25, 5, 10], [0, 17, -11, 14]]) q(o, x, y + Math.sin(t * 1.6 + x) * .7, z, w, w * .8, w, (x + z) % 2 ? A : B);
    for (let i = 0; i < 5; i++) q(o, Math.sin(t * 1.3 + i * 1.3) * (4 - i * .5), 5.6 - i * 2.7, Math.cos(t * 1.3 + i * 1.3) * (4 - i * .5), 14 - i * 2.5, 3, 12 - i * 2.1, i % 2 ? A : C);
    for (const x of [-1, 1]) { q(o, x * 6, 26, 9.6, 5, lo ? 1 : 4.4, 1.4, L, 1); if (!lo) q(o, x * 5.4, 27, 10.4, 1.8, 2.6, .5, [.08, .05, .14]); q(at(o, x * 6, 31.4, 9.8).rz(x * (lo ? -.2 : .34)), 0, 0, 0, 7, 1.8, 1.8, C); } q(o, 0, 21, 10.4, lo ? 5 : 10, lo ? 3 : 2.4, 1.2, [.08, .05, .14]); if (!lo) for (const x of [-3, 0, 3]) q(o, x, 22.4, 11, 1.3, 1.1, .5, [.95, .95, 1]);
    const p = lo ? 1 + Math.sin(t * 9) * .12 : .8; q(o, 0, 13, 11, 6.4 * p, 6.4 * p, 2, L, 1); q(o, 0, 12.2, 10.8, 9 * p, 8 * p, 1, C);
    for (let i = -2; i <= 2; i++) { const h = 8 - Math.abs(i) * 1.7 + Math.sin(t * 11 + i * 2) * .9; q(o, i * 4.4, 35.4, 0, 2, h * .6, 2, L, 1); q(o, i * 4.4 + Math.sin(t * 14 + i) * .7, 35.4 + h * .6, 0, 1.3, h * .5, 1.3, L, 1); }
    for (const x of [-1, 1]) { const up = e.slam > 0 ? 9 : 0, f = at(o, x * 25, (lo ? 1 : 10) + up + Math.sin(t * 2.2 + x) * 1.6, 5 + Math.cos(t * 1.7 + x) * 2).ry(-x * .25); q(f, 0, 0, 0, 10, 10, 10, [.42, .42, .45]); q(f, 0, 2, 5.4, 9, 2, 1, [.3, .3, .33]); q(f, 0, 6, 5.4, 9, 2, 1, [.3, .3, .33]); q(f, 0, 3.6, -5.2, 3, 3, .6, L, 1); }
  };
  /** The little dragon: big head, short wings, a leaf on its tail. size grows with its meals. */
  LOOK.whelp = (q, m, e, t) => {
    const [, O, D, C] = COL[e.col] || COL.sea, k = [.62, .82, 1.06][e.big || 0], o = at(m, 0, e.ground && !(Math.hypot(e.vx, e.vz) > 2.5) ? 0 : 5 + Math.sin(t * 3) * 1, 0).s(k), fl = e.ground && !(Math.hypot(e.vx, e.vz) > 2.5) ? .95 + Math.sin(t * 2) * .05 : Math.sin(t * 13) * .7;
    for (const x of [-1, 1]) for (const z of [-2.6, 2.6]) { q(o, x * 2.4, 0, z, 2.5, 3.6, 2.7, O); q(o, x * 2.4, 0, z + 1.2, 2.5, 1, 1, C); } q(o, 0, 3, 0, 7.4, 6.4, 9.4, O); q(o, 0, 3.2, 4.2, 5, 5, 1.4, C); for (const z of [-3.4, -.4, 2.4]) q(o, 0, 9.2, z, 1.2, 1.7, 1.7, D);
    for (const x of [-1, 1]) { const w = at(o, x * 3.2, 8.6, 0).rz(x * fl); q(w, x * 4, 0, 0, 8, .8, 1.3, D); q(w, x * 3.8, .1, -2.4, 7, .4, 4, C); } let g = at(o, 0, 5, -4.6); for (let i = 0; i < 4; i++) { g = g.rx(.14).ry(Math.sin(t * 2.6 - i * .8) * .2); q(g, 0, 0, -1.4, 3.4 - i * .7, 3 - i * .6, 3, O); g = g.c().t(0, .01, -2.5 / 16); } q(g, 0, -.3, -1.2, 4.4, .8, 3, D);
    const h = at(o, 0, 8.6, 4.4).rx(e.munch > t ? .4 + Math.sin(t * 14) * .15 : Math.sin(t * 1.2) * .06); q(h, 0, 0, 1, 7.4, 6.4, 6.6, O); q(h, 0, .3, 5, 5, 3, 2.6, C); for (const x of [-1, 1]) { q(h, x * 1.2, 2.5, 6.4, .7, .6, .3, D); const shut = t % 4.3 < .13; q(h, x * 2.4, 3, 4.4, 1.9, shut ? .5 : 2.5, .3, shut ? D : [1, 1, 1]); if (!shut) q(h, x * 2.1, 3.1, 4.6, 1.2, 2, .3, [.09, .12, .26]); q(h.c().t(x * 2.3 / 16, 6 / 16, -1 / 16).rx(-.5), 0, 0, 0, 1.3, 2.9, 1.3, C); }
  };
  for (const k of [...Object.keys(LOOK)]) KIND[k].paint = LOOK[k];
  /** Called by J.drawMob (life.js) for every creature of this file. */
  Z.mob = (B, m, e, s, l, sw, t) => KIND[e.kind].paint(paint(B, e, s, l), m, e, t, sw);

  if (JAC || !document.querySelector) return;
  /* ---------- keeping ---------- */
  const KEY = KX.key('bp-addons'), today = () => new Date(J.clock() + 288e5).toISOString().slice(0, 10), $ = s => document.querySelector(s);
  const PACKS = [['box', 'Surprise Blocks', 'Break one and see what comes out. Some are waiting in the wild, and you can make them: 4 gold ingots and 1 ember dust.'], ['titan', 'Storm Titan', 'A giant made of thunder. It comes when it rains, or when you blow the Storm Horn outside the city. It never breaks what you built.'], ['night', 'Night Creatures', 'Lava Crab, Lantern Ghost, Frost Imp and Moss Giant come out in the dark.'], ['whelp', 'Little Dragon', 'Hatch an egg. Feed your little dragon, and it grows and helps you.']];
  const base = o => Object.assign({ v: 1, u: 0, off: {}, gift: 0, day: '', found: 0, open: 0, wins: 0, best: 0, pet: null }, o || {});
  let S = base(KX.ls.get(KEY, null)), A = {}, late = 0, ready = false, world = null, boss = null, bolts = [], rings = [], wave = null, bar = null, find = 70, wait = 2, fire = 0, last = [], told = 0, boxLog = null;
  const sync = async () => { try { const o = await KX.quizProgress('blockplanet', 'addons'); if (o && o.u > S.u) S = base(o); KX.ls.set(KEY, S); if (S.u && !(o && o.u === S.u)) await KX.quizProgressSave('blockplanet', 'addons', S); ready = true; } catch (x) { ready = true; late = setTimeout(sync, 30000); } }, keep = () => { S.u = Date.now(); KX.ls.set(KEY, S); clearTimeout(late); late = setTimeout(sync, 2500); };
  Z.on = a => { A = a; sync(); }; Z.data = () => S; Z.now = () => ({ boss, eye, soon, bolts, rings, wave, pet: pet() });
  const has = k => !S.off[k], calm = G => J.peace || G.p.free, log = (t, o) => J.Trail.ride(Object.assign({ k: 'addon', t, d: 0, s: 1, end: 1 }, o || {}));
  const give = (key, n) => { const G = A.G(), g = { id: K[key], n }; if (!A.give(g)) A.drop(G.p.x, G.p.y + 1, G.p.z, g.id, g.n); A.hud(); };
  const solid = (W, x, y, z) => J.SOLID[W.get(F(x), F(y), F(z))], open9 = (W, x, y, z) => (W.light(F(x), F(y), F(z)) >> 4) > 13;
  /** The ground under a place, looked for from a little above. */
  const floor = (W, x, y, z) => { let i = F(y) + 6; while (i > 2 && !solid(W, x, i, z)) i--; return i + 1; };
  const spark = (G, x, y, z, n, col, sp = 3) => { for (let i = 0; i < n; i++) G.puff(x, y, z, 'white', { col, s: .07 + R() * .07, vx: (R() - .5) * sp * 2, vy: R() * sp * 1.4, vz: (R() - .5) * sp * 2, g: 5, life: .6 + R() * .6, glow: true }); };
  /* ---------- the window ---------- */
  Z.open = back => {
    const G = A.G(); if (!G) return; if (G.state === 'play') A.stop(); const end = back || (() => A.resume());
    const p = A.panel(`<h2>Add-ons</h2><p>New things for your world. Switch each one on or off.</p><div class="addons"></div><p class="adnote"></p>`, [...(S.gift ? [] : [['Open my starter box', 'gold', () => { S.gift = 1; keep(); give('surprise', 3); give('storm_horn', 1); if (!S.pet) give('whelp_egg', 1); J.snd.goal(); log('start'); A.resume(); A.cheer('3 Surprise Blocks, a Storm Horn and a dragon egg', 'Your starter box'); }]]), [back ? 'Back' : 'Play', S.gift ? 'gold' : '', end]], end);
    const box = p.querySelector('.addons'); PACKS.forEach(([k, name, text]) => { const b = document.createElement('button'), i = document.createElement('i'), d = document.createElement('div'), h = document.createElement('b'), s = document.createElement('small'), u = document.createElement('em'); b.type = 'button'; i.style.backgroundImage = `url(${J.icon(K[{ box: 'surprise', titan: 'storm_horn', night: 'ember_crystal', whelp: 'whelp_egg' }[k]])})`; h.textContent = name; s.textContent = text; d.append(h, s); b.append(i, d, u); const set = () => { b.classList.toggle('on', has(k)); b.setAttribute('aria-pressed', has(k)); u.textContent = has(k) ? 'On' : 'Off'; }; set(); b.onclick = () => { J.snd.play('click'); if (has(k)) S.off[k] = 1; else delete S.off[k]; keep(); set(); if (k === 'titan' && !has(k) && boss) leave(''); if (k === 'night' && !has(k)) G.ents = G.ents.filter(e => !NIGHT.includes(e.kind)); if (k === 'whelp') { const e = pet(); if (e && !has(k)) e.gone = true; } }; box.append(b); });
    p.querySelector('.adnote').textContent = [S.open ? `Surprise Blocks opened: ${S.open}` : '', S.wins ? `Storm Titan beaten: ${S.wins}` : '', J.peace ? 'Your world is on Calm: no monsters, and the Storm Titan does not come.' : ''].filter(Boolean).join(' · ');
  };
  Z.key = c => { if (c !== 'Minus') return false; const G = A.G && A.G(); if (!G || G.state !== 'play' || G.bag) return false; Z.open(); return true; };
  /* ---------- new night creatures ---------- */
  const NIGHT = ['crab', 'lghost', 'imp', 'mossgiant'], night0 = J.night; J.night = () => { if (!has('night') || R() > .34) return night0(); const q = R(); return q < .32 ? 'crab' : q < .62 ? 'lghost' : q < .92 ? 'imp' : 'mossgiant'; };
  /* ---------- Surprise Blocks ---------- */
  const near = (G, n = 1, r = 2) => { const a = R() * 6.28, d = r * (.5 + R() * .5); return [G.at9[0] + Math.cos(a) * d * n, G.at9[1] + .3, G.at9[2] + Math.sin(a) * d * n]; };
  const mobs = (G, kind, n, o) => { for (let i = 0; i < n; i++) { const [x, y, z] = near(G); G.ents.push(J.newMob(kind, solid(G.W, x, y, z) ? G.at9[0] : x, y + .2, solid(G.W, x, y, z) ? G.at9[2] : z, Object.assign({ vy: 4 }, o))); } }, out = (G, key, n) => { for (let i = 0; i < n; i++) A.drop(G.at9[0], G.at9[1] + .5, G.at9[2], K[key], 1); };
  const WHAT = {
    gems: [3, 'Treasure!', G => { out(G, 'emerald', 3); out(G, 'diamond', 1); out(G, 'gold_ingot', 2); }],
    food: [3, 'Lunch time!', G => { ['burger', 'mango_sago', 'kueh', 'satay'].forEach(k => out(G, k, 1)); }],
    farm: [3, 'A farm in a box!', G => { mobs(G, pick(['fluff', 'trundle', 'mossback']), 2, { tame: true, baby: 300 }); mobs(G, pick(['bobbin', 'duck', 'rabbit']), 3, { tame: true }); }],
    show: [2, 'Fireworks!', G => { for (let i = 0; i < 7; i++) setTimeout(() => { if (A.G() !== G) return; const c = pick([[1, .4, .4], [1, .85, .3], [.4, .9, 1], [.6, 1, .5], [1, .55, .95]]); spark(G, G.at9[0] + (R() - .5) * 8, G.at9[1] + 7 + R() * 5, G.at9[2] + (R() - .5) * 8, 46, c, 5); J.snd.play('pop', .8); }, i * 420); }],
    cookies: [2, 'It rains cookies!', G => { for (let i = 0; i < 12; i++) setTimeout(() => { if (A.G() === G) A.drop(G.at9[0] + (R() - .5) * 7, G.at9[1] + 9, G.at9[2] + (R() - .5) * 7, K.cookie, 1); }, i * 160); }],
    flowers: [2, 'Flowers everywhere!', G => { const W = G.W, [x0, y0, z0] = G.at9.map(F); for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) for (let y = y0 + 2; y > y0 - 3; y--) if (W.get(x0 + x, y, z0 + z) === K.grass && !W.get(x0 + x, y + 1, z0 + z)) { if (R() < .6) W.set(x0 + x, y + 1, z0 + z, pick([K.dandelion, K.poppy, K.cornflower])); break; } }],
    tools: [2, 'Something useful!', G => { out(G, pick(['iron_sword', 'iron_pick', 'bow', 'shield', 'hook']), 1); out(G, 'arrow', 8); out(G, 'golden_apple', 1); }],
    build: [2, 'Builder\'s box!', G => { const k = pick(['glow_teal', 'glow_coral', 'glass_blue', 'wall_sky', 'lantern', 'toy_red', 'toy_yellow']); G.ents.length < 400 && A.drop(G.at9[0], G.at9[1] + .5, G.at9[2], K[k], 24); }],
    sprites: [2, 'Storm Sprites! Catch them!', G => { mobs(G, 'sprite', 3, { mad: true }); out(G, 'emerald', 2); }, 1],
    zkids: [2, 'Uh-oh! Little Zombies!', G => { mobs(G, 'zkid', 3, { mad: true }); out(G, 'iron_ingot', 3); }, 1],
    jelly: [1, 'Boing! Jellies!', G => { mobs(G, 'jelly', 2, { mad: true }); out(G, 'gold_ingot', 2); }, 1],
    joke: [1, 'Only an egg? Look closer…', G => { out(G, 'egg', 1); mobs(G, 'bobbin', 4, { tame: true, baby: 200 }); }],
    shard: [1, 'A piece of the storm!', G => { out(G, 'storm_shard', 1); out(G, 'glowstone', 2); }],
  };
  /** One Surprise Block is broken (game.js, smash). which = only for tests. */
  Z.pop = (G, x, y, z, which) => {
    G.at9 = [x + .5, y, z + .5]; const l = Object.keys(WHAT).filter(k => !last.includes(k) && !(WHAT[k][3] && calm(G))), bag = l.flatMap(k => Array(WHAT[k][0]).fill(k)), k = which || pick(bag), w = WHAT[k]; last = [...last, k].slice(-4);
    spark(G, x + .5, y + .5, z + .5, 40, [1, .83, .3]); spark(G, x + .5, y + .5, z + .5, 30, [.3, .9, .85]); J.snd.goal(); w[2](G); A.cheer(w[1], 'Surprise Block'); S.open++; keep();
    if (!boxLog || boxLog.day !== today()) { boxLog = log('box', { n: 0 }); boxLog.day = today(); } boxLog.n++; J.Trail.touch(); return true;
  };
  /** Now and then one lies in the grass, in the wild, where nobody has built. At most eight a day. */
  function hide(G) {
    if (S.day !== today()) { S.day = today(); S.found = 0; } if (S.found >= 8 || G.deep || G.sky || G.train) return; const p = G.p, W = G.W;
    for (let i = 0; i < 14; i++) { const a = R() * 6.28, r = 13 + R() * 14, x = F(p.x + Math.cos(a) * r), z = F(p.z + Math.sin(a) * r); if (!W.loaded(x, z) || W.areaAt(x, z, 6)) continue; const y = floor(W, x, p.y + 6, z); if (Math.abs(y - p.y) > 9 || W.get(x, y - 1, z) !== K.grass || W.get(x, y, z) || !open9(W, x, y, z) || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([c, d]) => W.get(x + c, y, z + d))) continue; W.set(x, y, z, K.surprise); S.found++; keep(); G.sound('pop', { x, y, z }); const e = (Math.atan2(x - p.x, -(z - p.z)) + p.yaw) % 6.283, q = Math.atan2(Math.sin(e), Math.cos(e)); A.tip(`Something is shining ${Math.abs(q) < .8 ? 'in front of you' : Math.abs(q) > 2.3 ? 'behind you' : q > 0 ? 'on your right' : 'on your left'}, ${Math.round(r)} m away!`, 5); return; }
  }
  /* ---------- the Storm Titan ---------- */
  const HP = KIND.titan.hp, STEP = [HP * 2 / 3, HP / 3, 0], SIZE = [[3, 4.2], [4, 5.4], [5, 7]];
  function horn(G) {
    const p = G.p, W = G.W; if (!has('titan')) return A.tip('The Storm Titan is switched off. Press − for your add-ons.', 4); if (J.peace) return A.tip('Your world is on Calm. Choose Easy or Normal in Settings (O), then blow the horn again.', 5); if (p.free) return A.tip('The Storm Titan only comes in Survival Mode.', 4); if (boss) return A.tip('It is already here!', 2); if (G.deep) return A.tip('Here you cannot see the sky. Go up first.', 3);
    const a = W.areaAt(F(p.x), F(p.z), 12); if (a) { const l = [['west', p.x - a.X0], ['east', a.X0 + a.w - p.x], ['north', p.z - a.Z0], ['south', a.Z0 + a.d - p.z]].sort((x, y) => x[1] - y[1])[0]; J.snd.play('roar', .3); return A.tip(`Not in the city! Go ${l[0]} for ${Math.max(10, Math.round(l[1] + 16))} m, then blow the horn.`, 6); } if (!open9(W, p.x, p.y + 1, p.z)) return A.tip('Go outside, where you can see the sky.', 3);
    call(G);
  }
  /** It comes down from the clouds; an eye that was already flying over him becomes the real one. */
  function call(G, wet) {
    const p = G.p; if (eye) eye.gone = true; const eye9 = !!eye, x = eye ? eye.x : p.x - Math.sin(p.yaw) * 12, z = eye ? eye.z : p.z - Math.cos(p.yaw) * 12, y = eye ? eye.y : p.y + 22; eye = null; boss = J.newMob('titan', x, y, z, { wet: !!wet, k: eye9 ? 2.8 : 0, st: 0, mode: 'come', clk: 0, ang: Math.atan2(x - p.x, z - p.z), born: G.age, tm: 3, n: 0, g0: p.y }); [boss.w, boss.h] = SIZE[0]; G.ents.push(boss); J.snd.play('roar'); G.shake = .5; A.cheer('The Storm Titan', 'It is coming'); A.tip('Run away from the yellow rings! Use your bow, or wait until it gets tired and falls down.', 7); if (!S.met) { S.met = 1; keep(); }
  }
  /* When it rains it comes by itself, once in every rain. Over the city (or in Creative) it only flies high up and looks: nobody is hurt there. */
  let eye = null, came = false, soon = 0;
  const idle = G => G.state === 'play' && !(G.bag || G.foe || G.train || G.lap || G.spin || G.toy || G.sky || G.deep || G.p.wet || J.Cards.on() || J.Brave.active() || J.Bits.asking && J.Bits.asking());
  function rainy(G, dt) {
    const p = G.p, wet = J.isle.wet(G); if (!wet) came = false;
    if (eye && (!wet || G.rain < .3 || boss || J.peace || !has('titan') || G.deep || G.sky || !G.ents.includes(eye))) { eye.gone = true; eye = null; }
    if (!has('titan') || J.peace || boss || !wet || !(G.rain > .5)) { soon = 0; return; }
    const town = p.free || !!G.W.areaAt(F(p.x), F(p.z), 12), open = idle(G) && open9(G.W, p.x, p.y + 1, p.z);
    if (soon > 0) { if (town) { soon = 0; came = false; return; } if (open && (soon -= dt) <= 0) { soon = 0; call(G, true); } return; }
    if (!open || p.hp < 8) return;
    if (!town && (eye || !came)) { came = true; soon = eye ? 3 : 7; J.snd.play('roar', .4); A.tip('Thunder! The Storm Titan is coming with the rain. Take your sword and bow, or run back to the city!', 6); return; }
    if (town && !came) { came = true; const a = p.yaw + 3.14; eye = J.newMob('titan', p.x + Math.sin(a) * 34, p.y + 40, p.z + Math.cos(a) * 34, { st: 0, mode: 'watch', clk: 0, ang: a, k: 2.8 }); [eye.w, eye.h] = SIZE[2]; G.ents.push(eye); J.snd.play('roar', .5); A.tip(p.free ? 'Look up! The Storm Titan came with the rain. In Survival Mode you can fight it.' : 'Look up! The Storm Titan came with the rain. Here you are safe. Walk out of the city to fight it!', 7); }
  }
  function leave(t) { if (boss) boss.gone = true; boss = null; rings = []; wave = null; const G = A.G(); if (G) G.ents = G.ents.filter(e => e.kind !== 'sprite'); if (bar) bar.hidden = true; if (t) A.tip(t, 5); }
  const strike = (G, x, y, z) => { bolts.push({ x, y, z, t: .32, s: R() * 99 }); spark(G, x, y + .2, z, 12, [1, .95, .5], 3); G.sound('boom', { x: x + 6, y, z }); };
  /** How much a hit takes away: never past the next step, so that it always grows before he goes on. */
  Z.hurt = (e, d) => { if (e.kind !== 'titan') return d; if (e.mode === 'watch' || e.mode === 'come' || e.mode === 'grow') return 0; const room = e.hp - STEP[e.st], q = Math.min(d, 20) * (e.low ? 1 : .6); return Math.max(0, Math.min(q, room)); };
  function grow(G, e) { e.st++; e.mode = 'grow'; e.clk = 2.2; e.low = false; e.n = 0; rings = []; [e.w, e.h] = SIZE[e.st]; J.snd.play('roar'); G.shake = .8; spark(G, e.x, e.y + 2, e.z, 60, e.st === 2 ? [1, .4, .25] : [.9, .5, 1], 7); A.cheer(e.st === 2 ? 'It is furious!' : 'It grows!', 'Storm Titan'); }
  function won(G, e) { e.mode = 'dead'; e.clk = 0; e.low = true; rings = []; wave = null; G.ents.forEach(x => { if (x.kind === 'sprite') x.gone = true; }); J.snd.play('roar', .6); }
  /** The Titan moves by itself: nothing in the way, and no block is ever changed. Returns true when this creature was looked after here. */
  Z.move = (G, e, dt) => {
    if (e.kind !== 'titan') return false; if (e === eye) { if (G.state !== 'play') return true; const p = G.p, f = 1 - Math.exp(-dt * .9); e.age += dt; e.vx = e.vz = 0; e.ang += dt * .1; e.x += (p.x + Math.sin(e.ang) * 24 - e.x) * f; e.z += (p.z + Math.cos(e.ang) * 24 - e.z) * f; e.y += (p.y + 12 + Math.sin(G.age * 1.1) * 1.2 - e.y) * f; e.yaw = Math.atan2(p.x - e.x, p.z - e.z); if (R() < dt * .25) strike(G, e.x, e.y - 12, e.z); return true; } if (e !== boss) { e.gone = true; return true; } const p = G.p; e.age += dt; e.hurt = Math.max(0, e.hurt - dt); e.slam = Math.max(0, (e.slam || 0) - dt); if (G.state !== 'play') return true;
    const d = Math.hypot(p.x - e.x, p.z - e.z), to = Math.atan2(p.x - e.x, p.z - e.z), q = Math.atan2(Math.sin(to - e.yaw), Math.cos(to - e.yaw)); e.vx = e.vz = 0; if (e.mode !== 'dead') e.yaw += q * Math.min(1, dt * (e.low ? 1 : 4));
    if (d > 75 || p.free || G.deep || G.W.areaAt(F(p.x), F(p.z), 0)) { leave('The Storm Titan flew away. Blow your horn, or wait for the next rain, to try again.'); log('titan', { r: 0, n: e.st + 1, ...(e.wet ? { w: 'rain' } : {}) }); return true; }
    const ease = (x, y, z, k) => { const f = 1 - Math.exp(-dt * k); e.x += (x - e.x) * f; e.y += (y - e.y) * f; e.z += (z - e.z) * f; }, ground = floor(G.W, p.x, p.y, p.z), hover = ground + 5.5 + e.st * .8 + Math.sin(G.age * 1.7) * .5, r = 10 + e.st * 1.4;
    if (e.mode === 'dead') { e.clk += dt; ease(e.x, floor(G.W, e.x, e.y, e.z), e.z, 3); if (R() < dt * 30) spark(G, e.x + (R() - .5) * e.w, e.y + R() * e.h, e.z + (R() - .5) * e.w, 4, [1, .95, .6], 4); if (e.clk > 2.4) { const s = Math.round(G.age - e.born); S.wins++; if (!S.best || s < S.best) S.best = s; keep(); for (const [k, n] of [['storm_shard', 3], ['emerald', 4], ['diamond', 2], ['surprise', 2], ['golden_apple', 1]]) for (let i = 0; i < n; i++) A.drop(e.x, e.y + 1.5, e.z, K[k], 1); for (let i = 0; i < 5; i++) spark(G, e.x, e.y + 2 + i, e.z, 40, pick([[1, .8, .3], [.5, .9, 1], [1, .5, .9]]), 7); J.snd.goal(); log('titan', { r: 1, s, ...(e.wet ? { w: 'rain' } : {}) }); A.cheer('You beat the Storm Titan!', S.wins === 1 ? 'What a hero' : `Win number ${S.wins}`); A.tip('3 storm shards and a diamond sword make the Storm Sword.', 7); e.gone = true; boss = null; if (bar) bar.hidden = true; } return true; }
    if (e.hp <= STEP[e.st] + .01 && e.mode !== 'grow') { if (e.st === 2) won(G, e); else grow(G, e); return true; }
    e.clk -= dt; if (e.k) e.k = e.k > 1.35 ? e.k - dt * .7 : 0;
    if (e.mode === 'come' || e.mode === 'grow') { if (e.mode === 'come' && e.t0 === undefined) { e.t0 = 1; e.clk = 2.6; } ease(p.x + Math.sin(e.ang) * r, hover, p.z + Math.cos(e.ang) * r, 1.6); if (e.clk <= 0) { e.mode = 'air'; e.clk = 13 - e.st; e.tm = 1; } return true; }
    if (e.mode === 'air') {
      e.ang += dt * (.28 + e.st * .1); ease(p.x + Math.sin(e.ang) * r, hover, p.z + Math.cos(e.ang) * r, 1.8); e.tm -= dt;
      if (e.tm <= 0) { e.n++; e.slam = .5; if (e.n % 4 === 3 && G.ents.filter(x => x.kind === 'sprite').length < 4) { for (let i = 0; i < 2 + (e.st > 0); i++) { const a = R() * 6.28, x = p.x + Math.cos(a) * 6, z = p.z + Math.sin(a) * 6; G.ents.push(J.newMob('sprite', x, floor(G.W, x, p.y, z) + .3, z, { mad: true })); spark(G, x, p.y + 1, z, 10, [.7, .8, 1]); } A.tip('Storm Sprites!', 2); e.tm = 3.2; } else { const n = 1 + e.st; for (let i = 0; i < n; i++) { const a = R() * 6.28, k = i ? 2.5 + R() * 2.5 : 0, x = p.x + p.vx * .35 + Math.cos(a) * k, z = p.z + p.vz * .35 + Math.sin(a) * k; rings.push({ x, y: floor(G.W, x, p.y, z), z, r: 1.7, t: 1.45 - e.st * .12, T: 1.45 - e.st * .12 }); } J.snd.play('hiss', .5); e.tm = 2.5 - e.st * .35; } }
      if (e.clk <= 0) { e.mode = 'down'; e.clk = 10; e.low = true; { const k = e.w / 2 + 3; e.dx = p.x + Math.sin(e.ang) * k; e.dz = p.z + Math.cos(e.ang) * k; } rings = []; A.tip('It is tired! Hit it now!', 3); J.snd.play('roar', .4); } return true;
    }
    if (e.mode === 'down') { if (d < e.w / 2 + .9 && d > .01) { p.vx += (p.x - e.x) / d * dt * 40; p.vz += (p.z - e.z) / d * dt * 40; } /* he never stands inside it */ ease(e.dx, floor(G.W, e.dx, p.y, e.dz) + .05, e.dz, 4); if (!e.thud && e.clk < 9.2) { e.thud = 1; G.shake = .5; G.sound('boom', e); } if (e.clk <= 0) { e.low = false; e.thud = 0; e.mode = 'air'; e.clk = 12 - e.st; e.tm = 2.4; e.slam = .8; wave = { x: e.x, y: floor(G.W, e.x, e.y, e.z), z: e.z, r: 1.5 }; G.shake = .5; G.sound('boom', e); A.tip('Jump over the wave!', 2); } }
    return true;
  };
  function storm(G, dt) {
    if (boss && (!G.ents.includes(boss) || boss.gone)) { const lost = G.state === 'dead' || G.p.safe > 1; const st = boss.st, w = boss.wet ? { w: 'rain' } : {}; leave(lost ? 'The Storm Titan flew away. Eat well, take a bow, and try again!' : ''); log('titan', { r: 0, n: st + 1, ...w }); }
    bolts = bolts.filter(b => (b.t -= dt) > 0); const p = G.p;
    rings = rings.filter(r => { r.t -= dt; if (r.t > 0) return true; strike(G, r.x, r.y, r.z); if (Math.hypot(p.x - r.x, p.z - r.z) < r.r && Math.abs(p.y - r.y) < 3) G.harm(3 + (boss ? boss.st : 0) * .7, r.x, r.z, false, boss); return false; });
    if (wave) { const was = wave.r; wave.r += dt * 9; const d = Math.hypot(p.x - wave.x, p.z - wave.z); if (d > was && d <= wave.r && p.y - wave.y < .45 && p.y - wave.y > -1.5) G.harm(3, wave.x, wave.z, false, boss); if (wave.r > 17) wave = null; }
    if (boss) { G.foe = { e: boss, t: G.age + 4 }; /* friends and questions wait while he fights */ G.rain = Math.max(G.rain || 0, .5); if (R() < dt * 3 && boss.mode !== 'dead') G.puff(boss.x + (R() - .5) * boss.w * 1.4, boss.y + R() * boss.h, boss.z + (R() - .5) * boss.w * 1.4, 'smoke', { s: .35, life: 1.2 }); show(); }
  }
  function show() { if (!bar) { bar = document.createElement('div'); bar.id = 'bossbar'; bar.innerHTML = '<b></b><span><i></i><u></u><u></u></span>'; $('#game').append(bar); } bar.hidden = false; bar.className = 's' + boss.st + (boss.low ? ' low' : ''); bar.firstChild.textContent = boss.low && boss.mode === 'down' ? 'Storm Titan · tired, hit it now!' : 'Storm Titan'; bar.querySelector('i').style.width = Math.max(0, boss.hp / HP * 100) + '%'; }
  /** The Storm Sword: a small bolt jumps to up to three other enemies near the one that he hits. */
  Z.zap = (G, e) => { let n = 0; for (const x of G.ents) if (n < 3 && x !== e && x.t === 'mob' && !x.dead && KIND[x.kind].foe && !KIND[x.kind].boss && Math.hypot(x.x - e.x, x.y - e.y, x.z - e.z) < 5) { n++; strike(G, x.x, x.y, x.z); G.hitMob(x, 5, 0, 0); } if (KIND[e.kind].foe) bolts.push({ x: e.x, y: e.y, z: e.z, t: .2, s: R() * 99, h: 6 }); };
  Z.draw = (B, G, X, Y, Z9, li) => {
    const m0 = (x, y, z) => new J.Pose().t(x - X, y - Y, z - Z9), dot = (m, w, h, d, c) => B.box(m, -w, 0, -d, w, h, d, 'white', c, -1, 0, true);
    for (const b of bolts) { let x = 0, z = 0; const n = b.h || 14; for (let i = 0; i < n; i++) { const w = .07 + .05 * (b.t > .15); dot(m0(b.x + x, b.y + i * 1.2, b.z + z), w, 1.25, w, i % 2 ? [1, .97, .6] : [1, 1, 1]); x += Math.sin(b.s + i * 2.3) * .35; z += Math.cos(b.s * 1.7 + i * 1.9) * .35; } }
    const ring = (x, y, z, r, n, c, w, h) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; dot(m0(x + Math.cos(a) * r, y + .03, z + Math.sin(a) * r).ry(-a), w, h, r * 3.3 / n, c); } };
    for (const r of rings) { const f = 1 - r.t / r.T, c = f > .65 ? [1, .35, .2] : [1, .85, .2]; ring(r.x, r.y, r.z, r.r, 20, c, .07, .06); ring(r.x, r.y, r.z, Math.max(.1, r.r * f), 14, c, .06, .05); } if (wave) ring(wave.x, wave.y, wave.z, wave.r, 44, [.75, .85, 1], .16, .42); void li;
  };
  /* ---------- the little dragon ---------- */
  const pet = () => { const G = A.G && A.G(); return G ? G.ents.find(e => e.kind === 'whelp' && !e.gone) : null; }, size = () => { const m = S.pet ? S.pet.m || 0 : 0; return m >= 12 ? 2 : m >= 4 ? 1 : 0; };
  const fedN = () => S.pet && S.pet.fd === today() ? S.pet.fn || 0 : 0, hearts = (G, e) => { for (let i = 0; i < 6; i++) G.puff(e.x, e.y + 1, e.z, 'heart'); };
  function bring(G) { const p = G.p, a = p.yaw + .8; let x = p.x - Math.sin(a) * 2, z = p.z - Math.cos(a) * 2; if (solid(G.W, x, p.y + .3, z)) { x = p.x; z = p.z; } let e = pet(); if (e) Object.assign(e, { x, y: p.y + .3, z, vx: 0, vy: 0, vz: 0 }); else G.ents.push(e = J.newMob('whelp', x, p.y + .3, z, { tame: true, follow: true, col: S.pet.c, big: size() })); return e; }
  function hatch(G) {
    if (!has('whelp')) return A.tip('The Little Dragon is switched off. Press − for your add-ons.', 4); if (S.pet) { const e = bring(G); S.pet.w = 1; keep(); hearts(G, e); return A.tip(`${S.pet.n} is already your little dragon. Here it comes!`, 4); }
    A.stop(); let c = 'sea', v = ''; const p = A.panel(`<h2>Your egg is hatching!</h2><p>Which colour is your little dragon?</p><div class="cats pet-c"></div><p>What is its name?</p><div class="cats pet-n"></div><p><input id="whn" maxlength="14" autocomplete="off" spellcheck="false" placeholder="Type a name" aria-label="Name of your little dragon"></p>`, [['That is the name', 'gold', () => done()], ['Not now', '', () => A.resume()]], () => A.resume()), inp = p.querySelector('#whn');
    const done = () => { v = inp.value.replace(/[^\p{L}\p{N} '-]/gu, '').trim().slice(0, 14); if (!v) return inp.focus(); const i = G.p.inv.findIndex(s => s && s.id === K.whelp_egg); if (i >= 0 && !G.p.free && --G.p.inv[i].n < 1) G.p.inv[i] = null; S.pet = { n: v, c, m: 0, w: 1, at: today() }; keep(); KIND.whelp.name = v; A.resume(); A.hud(); const e = bring(G); spark(G, e.x, e.y + .6, e.z, 40, COL[c][1]); hearts(G, e); J.snd.play('dragon', .6); J.snd.goal(); log('hatch', { w: v }); A.cheer(`Hello, ${v}!`, 'A little dragon'); A.tip('Press U on your little dragon to feed it. It grows after 4 and after 12 meals.', 6); };
    const cs = p.querySelector('.pet-c'); Object.keys(COL).forEach(k => { const b = document.createElement('button'); b.textContent = COL[k][0]; b.className = k === c ? 'on' : ''; b.onclick = () => { c = k; [...cs.children].forEach(x => x.classList.toggle('on', x === b)); }; cs.append(b); }); const ns = p.querySelector('.pet-n'); ['Pebble', 'Zippy', 'Mango', 'Comet', 'Bubbles', 'Sparky'].forEach(n => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { inp.value = n; done(); }; ns.append(b); }); inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') done(); };
  }
  /** U on the little dragon. */
  Z.meet = e => {
    const G = A.G(), s = S.pet || { n: 'Little Dragon' }, back = f => () => { A.resume(); f && f(); }; A.stop(); const m = s.m || 0, next = m < 4 ? 4 - m : m < 12 ? 12 - m : 0;
    const p = A.panel('<h2></h2><p></p>', [['Feed', 'gold', back(() => { if (fedN() >= 3) return A.tip(`${s.n} is full now. Feed it again tomorrow!`, 3); const was = size(); s.fn = fedN() + 1; s.fd = today(); s.m = m + 1; keep(); e.munch = G.age + 2.4; J.snd.play('eat'); hearts(G, e); if (size() > was) { e.big = size(); spark(G, e.x, e.y + .8, e.z, 50, [1, .85, .3]); J.snd.goal(); log('grow', { w: s.n, n: size() + 1 }); A.cheer(`${s.n} has grown!`, 'Little dragon'); } else A.tip(fedN() >= 3 ? `Yum! ${s.n} is full and happy.` : `Yum! ${s.n} likes that.`, 3); })], ['Stroke it', '', back(() => { hearts(G, e); J.snd.play('dragon', .35); })], [e.follow ? 'Wait here' : 'Come with me', '', back(() => { e.follow = !e.follow; A.tip(e.follow ? `${s.n} comes with you.` : `${s.n} waits here.`, 2); })], ['Go home', '', back(() => { e.gone = true; s.w = 0; keep(); A.tip(`${s.n} flies home. Open Add-ons (−) or use a dragon egg to call it.`, 4); })], ['Bye', '', back()]], back());
    p.querySelector('h2').textContent = s.n; p.querySelector('p').textContent = next ? `${next} more meal${next > 1 ? 's' : ''} and it grows. It eats up to 3 times a day.` : 'It is big and strong now. It breathes fire on the enemies that you fight.';
  };
  function help(G, dt) { const e = pet(), f = G.foe && G.foe.e; if ((fire -= dt) > 0 || !e || !f || f.mate || f.dead || f.gone || !KIND[f.kind] || !KIND[f.kind].foe) return; const d = Math.hypot(f.x - e.x, f.y - e.y, f.z - e.z); if (d > 12) return; fire = 2.2; for (let i = 0; i < 12; i++) { const k = i / 12; G.puff(e.x + (f.x - e.x) * k, e.y + .9 + (f.y + .6 - e.y - .9) * k, e.z + (f.z - e.z) * k, 'flame', { s: .1, vx: 0, vy: .2, vz: 0, g: 0, life: .35 }); } J.snd.play('spit', .3); G.hitMob(f, 2 + size() * 2, 0, 0); }
  /* ---------- in the hand ---------- */
  Z.use = (G, it) => { if (it.key === 'storm_horn') { G.swing = .001; horn(G); return true; } if (it.key === 'whelp_egg') { G.swing = .001; hatch(G); return true; } return false; };
  /* ---------- every moment ---------- */
  Z.tick = (G, dt) => {
    if (world !== G) { world = G; boss = eye = null; came = false; soon = 0; bolts = []; rings = []; wave = null; if (bar) bar.hidden = true; G.ents = G.ents.filter(e => e.kind !== 'titan' && e.kind !== 'sprite'); find = 70; wait = 3; if (S.pet) KIND.whelp.name = S.pet.n; }
    storm(G, dt); if (!ready) return; rainy(G, dt); help(G, dt); if ((wait -= dt) <= 0) { wait = 1.5; const p = G.p, e = pet(); if (S.pet && S.pet.w && has('whelp') && p.ground && !p.wet && !(G.sky || G.train || G.ride || G.toy)) { if (!e) bring(G); else if (e.follow && Math.hypot(e.x - p.x, e.z - p.z) + Math.abs(e.y - p.y) > 20) bring(G); } if (!S.gift && !told && G.age > 20) { told = 1; A.tip(A.touch() ? 'New: Add-ons! Press Pause, then Add-ons. A starter box is waiting for you.' : 'New: Add-ons! Press − (minus). A starter box is waiting for you.', 8); } }
    if (has('box') && !boss && (find -= dt) <= 0) { find = 110 + R() * 80; hide(G); }
  };
})(window.JM);
