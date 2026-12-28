'use strict';
/* A sleepover: when it is dark and Joshua lies down in a house with a roof, Natalie sleeps there too, in a bed of her own.
 * They say good night, and then it is morning. */
(function (J) {
  const N = J.Nap = {}, K = J.K, F = Math.floor, R = Math.random, D = J.DIR, pick = l => l[R() * l.length | 0]; let A = {}, el = null, wait = 20; N.on = a => { A = a; };
  const NIGHT = ['Good night, Joshua! Sweet dreams!', 'This is the best sleepover ever! Good night, best friend!', 'I can see the stars from here. Sleep well, Joshua!'], DAY = ['Good morning, Joshua! I slept so well. What shall we do today?', 'Wake up, wake up! The sun is here! Let us have breakfast!'],
    WANT = 'A sleepover! Yay! But I need a bed of my own. Can we put one next to yours?', SMALL = 'There is no space for my bed. Can you make the house a little bigger?', DARK = 'It is getting dark. Shall we have a sleepover at your house?', BUILD = 'Can you build a house with a roof and two beds? Then I can stay for a sleepover!';
  N.lines = () => [...NIGHT, ...DAY, WANT, SMALL, DARK, BUILD];
  const pal = G => G.ents.find(e => e.kind === 'natalie'), bed = (W, x, y, z) => { if (W.get(x, y, z) !== K.bed) return null; const m = W.meta(x, y, z), d = D[m & 3], s = m & 8 ? 1 : 0; return { x: x - d[0] * s, y, z: z - d[1] * s, d }; };
  const roof = (W, x, y, z) => { for (let i = 1; i < 14; i++) if (J.SOLID[W.get(x, y + i, z)]) return true; return false; };
  /** A house: a roof over the bed, and walls (or a door) on at least three sides. */
  const house = (W, b) => { if (!roof(W, b.x, b.y, b.z) || !roof(W, b.x + b.d[0], b.y, b.z + b.d[1])) return false; let n = 0; for (const [dx, dz] of D) for (let i = 1; i < 14; i++) { const id = W.get(b.x + dx * i, b.y + 1, b.z + dz * i); if (id && (J.SOLID[id] || id === K.oak_door)) { n++; break; } } return n > 2; };
  const second = (W, b) => { let best = null; for (let y = -1; y < 2; y++) for (let x = -5; x < 6; x++) for (let z = -5; z < 6; z++) { const o = bed(W, b.x + x, b.y + y, b.z + z); if (!o || o.x === b.x && o.y === b.y && o.z === b.z || !roof(W, o.x, o.y, o.z)) continue; const q = Math.hypot(o.x - b.x, o.z - b.z) + Math.abs(y) * 3; if (!best || q < best.q) best = { ...o, q }; } return best; };
  /** Two free places on the floor under the roof, with a gap to his bed, never in front of a door. */
  const spot = (W, b, p) => {
    let best = null; const ok = (x, z) => !W.get(x, b.y, z) && !J.SOLID[W.get(x, b.y + 1, z)] && J.SOLID[W.get(x, b.y - 1, z)] && roof(W, x, b.y, z) && !(F(p.x) === x && F(p.z) === z) && !D.some(([i, j]) => [K.oak_door, K.bed].includes(W.get(x + i, b.y, z + j)));
    for (let x = -5; x < 6; x++) for (let z = -5; z < 6; z++) for (let f = 0; f < 4; f++) { const d = D[f], X = b.x + x, Z = b.z + z; if (!ok(X, Z) || !ok(X + d[0], Z + d[1])) continue; const same = d === b.d, q = Math.hypot(x, z) + (same ? 0 : 2); if (!best || q < best.q) best = { x: X, z: Z, f, q }; } return best;
  };
  /** He lies down. True: the sleepover has begun (or she asks for her bed); false: he sleeps as always. */
  N.start = (h, plain) => {
    const G = A.G(), e = pal(G); if (J.JAC || !e || N.skip) return false; const W = G.W, b = bed(W, h.x, h.y, h.z); if (!b) return false;
    if (!house(W, b)) { setTimeout(() => { if (A.G() === G && G.state === 'play') J.Pal.say(G, BUILD, 8); }, 3600); return false; }
    const two = second(W, b); if (two) { go(G, e, b, two); return true; }
    const s = spot(W, b, G.p); A.stop(); const back = () => { A.hush(); A.resume(); }, p = A.panel('<h2>Natalie</h2><p class="who">Sleepover</p><p class="say"></p>', [...(s ? [['Put her bed here', 'gold', () => { const d = D[s.f]; W.set(s.x, b.y, s.z, K.bed, s.f, true); W.set(s.x + d[0], b.y, s.z + d[1], K.bed, s.f | 8); J.snd.block('wood', .5); G.save.local(); back(); go(G, e, b, bed(W, s.x, b.y, s.z)); }]] : []), ['Sleep without a sleepover', s ? '' : 'gold', () => { back(); plain(); }], ['Not now', '', back]], back); p.querySelector('.say').textContent = s ? WANT : SMALL; A.say(s ? WANT : SMALL); return true;
  };
  /** Somebody on the bed: on the back, the head on the pillow. */
  const lie = (b, len) => ({ x: b.x + .5 + b.d[0] * (1.4 - len), y: b.y + .74, z: b.z + .5 + b.d[1] * (1.4 - len), yaw: Math.atan2(-b.d[0], -b.d[1]), tilt: [-Math.PI / 2, 0], nap: true, walk: 0, vx: 0, vy: 0, vz: 0 });
  function camera(W, a, b) {
    const c = [(a.x + b.x + 1 + (a.d[0] + b.d[0]) / 2) / 2, a.y + .7, (a.z + b.z + 1 + (a.d[1] + b.d[1]) / 2) / 2]; c[0] += a.d[0] * .3; c[2] += a.d[1] * .3; let best = null;
    for (let i = 0; i < 16; i++) { const t = i * Math.PI / 8, dx = Math.sin(t), dz = Math.cos(t); let r = 0; while (r < 3 && [1.2, 2].every(u => !J.SOLID[W.get(F(c[0] + dx * (r + .35)), F(a.y + u), F(c[2] + dz * (r + .35)))])) r += .1; const q = Math.min(r, 2.6) + (dx * a.d[0] + dz * a.d[1]) * 1.1; if (!best || q > best.q) best = { q, x: c[0] + dx * r, z: c[2] + dz * r }; }
    let y = a.y + 2.5; while (y > a.y + 1.2 && J.SOLID[W.get(F(best.x), F(y + .2), F(best.z))]) y -= .1; const dx = c[0] - best.x, dy = c[1] - y, dz = c[2] - best.z; return { x: best.x, y, z: best.z, yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz) || .01) };
  }
  function go(G, e, a, b) {
    const box = document.querySelector('#game'), dark = document.querySelector('#dark'), clean = box.classList.contains('clean'), mine = () => A.G() === G && G.nap; J.Pal.hush(); if (G.ride) J.fun.off(); G.state = 'sleep'; Object.assign(G.p, { vx: 0, vz: 0 }); G.p.home = [a.x, a.y, a.z];
    G.nap = { cam: camera(G.W, a, b), me: lie(a, 1.63), her: lie(b, 1.52), beds: [a, b] }; box.classList.add('clean', 'napping'); if (!el) { el = document.createElement('div'); el.id = 'nap'; el.setAttribute('role', 'status'); box.append(el); } const t = pick(NIGHT); el.replaceChildren(Object.assign(document.createElement('b'), { textContent: 'Natalie' }), t); el.hidden = false; A.say(t);
    setTimeout(() => { if (!mine()) return; dark.classList.add('on'); el.hidden = true; J.snd.play('sleep'); }, 5200);
    setTimeout(() => { if (!mine()) return dark.classList.remove('on'); N.stop(G); if (!clean) box.classList.remove('clean'); const p = G.p; Object.assign(e, { x: p.x, y: p.y, z: p.z, lost: 9, tilt: null, nap: false }); A.morning(); G.sleeps = (G.sleeps || 0) + 1; J.Quiz.soon(90); setTimeout(() => { if (A.G() === G && G.state === 'play') J.Pal.say(G, pick(DAY), 8, true); }, 900); }, 7300);
  }
  N.stop = G => { if (G) G.nap = null; if (el) el.hidden = true; document.querySelector('#game').classList.remove('napping'); };
  N.off = () => { const G0 = A.G(), e = G0 && pal(G0); if (e && e.nap) Object.assign(e, { tilt: null, nap: false, x: G0.p.x, y: G0.p.y, z: G0.p.z }); const b = document.querySelector('#game'); if (b.classList.contains('napping')) b.classList.remove('clean'); N.stop(A.G()); document.querySelector('#dark').classList.remove('on'); };
  N.seat = e => { const G = A.G(); if (!G.nap || e.kind !== 'natalie') return false; Object.assign(e, G.nap.her, { age: (e.age || 0) + 1 / 60 }); return true; };
  /** The blankets over the two of them, and a small z now and then. */
  N.draw = (B, G, X, Y, Z, li) => { if (!G.nap) return; G.nap.beds.forEach((b, i) => { const [s, l] = li(b.x, b.y + 1, b.z), m = new J.Pose().t(b.x + .5 - X, b.y - Y, b.z + .5 - Z).ry(Math.atan2(b.d[0], b.d[1])), up = Math.sin(G.age * 1.7 + i) * .012, c = i ? [.42, .78, .8] : [.86, .32, .28], light = Math.max(l, .55); B.box(m, -.49, .5, -.49, .49, 1 + up, .72, 'white', c, s, light); B.box(m, -.495, .5, .6, .495, 1.015 + up, .78, 'white', [.97, .96, .92], s, light); }); if (R() < .012) { const q = G.nap.her; A.puff(q.x, q.y + .5, q.z, 'heart'); } };
  /** Once in every evening she thinks of a sleepover. */
  N.tick = (G, dt) => { if (J.JAC || J.Ask.sad() || (wait -= dt) > 0) return; wait = 3; const p = G.p, day = F(G.time / 1200); if (G.sunY > .02 || G.sunY === undefined || G.asked === day || G.state !== 'play' || G.bag || G.foe || G.train || G.lap || G.spin || G.toy || G.sky || G.ride || p.wet || p.fly || J.Cards.on() || J.Pal.open || J.Ask.now() || J.Brave.on && J.Brave.on() || !pal(G)) return; G.asked = day; const h = p.home; if (!h) return J.Pal.say(G, BUILD, 9); J.Pal.say(G, DARK, 14, true, () => { J.Pal.hush(); A.home(); }, 'go home'); };
})(window.JM);
