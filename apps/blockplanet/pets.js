'use strict';
/* Two pets of his own: a puppy that walks along, sits, fetches a ball and finds something small once a day, and a pony that he can ride anywhere, not only on roads.
   They can never be hurt, and they are the same two in all his worlds. */
(function (J) {
  const P = J.Pets = {}, K = J.K, F = Math.floor, R = Math.random, KEY = KX.key('bp-pets'), items = J.items; let A = {}, S = Object.assign({ v: 1, u: 0 }, KX.ls.get(KEY, null) || {}), late = 0, world = null, wait = 0;
  J.KIND.pup = { name: 'Puppy', hp: 20, w: .5, h: .7, sp: 1.6, food: K.bone, pet: true, light: true, drop: () => [] }; J.KIND.pony = { name: 'Pony', hp: 30, w: .9, h: 1.7, sp: 1.4, food: K.apple, pet: true, light: true, drop: () => [] };
  const NAMES = { pup: ['Biscuit', 'Cocoa', 'Rocket', 'Lucky', 'Kaya', 'Bolt'], pony: ['Thunder', 'Honey', 'Star', 'Caramel', 'Storm', 'Clover'] }, WHAT = { pup: 'puppy', pony: 'pony' };
  const today = () => new Date(Date.now() + 288e5).toISOString().slice(0, 10), push = async () => { try { const o = await KX.quizProgress('blockplanet', 'pets'); if (o && o.u > S.u) S = o; KX.ls.set(KEY, S); if (S.u) await KX.quizProgressSave('blockplanet', 'pets', S); } catch (e) { late = setTimeout(push, 30000); } }, keep = () => { S.u = Date.now(); KX.ls.set(KEY, S); clearTimeout(late); late = setTimeout(push, 2500); };
  P.on = a => { A = a; push(); }; P.data = () => S;
  const mine = (G, k) => G.ents.find(e => e.kind === k && !e.gone), hearts = (G, e) => { for (let i = 0; i < 6; i++) G.puff(e.x, e.y + e.h, e.z, 'heart'); };
  /** A free place on the ground close to him. */
  function spot(G, r = 2.2, i0 = 0) { const p = G.p, W = G.W; for (let i = 0; i < 16; i++) { const j = i + i0, a = p.yaw + (j % 2 ? 1 : -1) * (.5 + j * .35), x = p.x - Math.sin(a) * r, z = p.z - Math.cos(a) * r, X = F(x), Z = F(z); for (const d of [0, 1, -1, 2, -2]) { const y = F(p.y + .01) + d; if (J.SOLID[W.get(X, y - 1, Z)] && !J.SOLID[W.get(X, y, Z)] && !J.SOLID[W.get(X, y + 1, Z)] && !J.blocks[W.get(X, y, Z)].liquid) return [X + .5, y + .02, Z + .5]; } } return [p.x, p.y + .1, p.z]; }
  function bring(G, k) { let e = mine(G, k); const [x, y, z] = k === 'pony' ? spot(G, 3.2, 1) : spot(G); if (e) Object.assign(e, { x, y, z, vx: 0, vy: 0, vz: 0, follow: true }); else G.ents.push(e = J.newMob(k, x, y, z, { tame: true, follow: true, hp: J.KIND[k].hp })); return e; }
  /** The whistle or the bell in his hand: the pet comes. The first time it gets its name. */
  P.call = k => { const G = A.G(); if (G.ride === 'pony' && k === 'pony') return A.tip('You are sitting on it.', 2); if (S[k]) { S[k].w = 1; keep(); const e = bring(G, k); G.sound(k, e); hearts(G, e); return A.tip(`${S[k].n} is here!`, 2); } name(k); };
  function name(k) {
    A.stop(); let v = ''; const done = () => { v = v.replace(/[^\p{L}\p{N} '-]/gu, '').trim().slice(0, 14); if (!v) return p.querySelector('#petn').focus(); S[k] = { n: v, w: 1, at: today() }; keep(); J.KIND[k].name = v; A.resume(); const G = A.G(), e = bring(G, k); G.sound(k, e); hearts(G, e); J.Trail.ride({ k: 'pet', w: k, t: v, d: 0, s: 1, end: 1 }); A.tip(k === 'pup' ? `Hello, ${v}! Press U on your puppy to play and to feed it.` : `Hello, ${v}! Press U on your pony to ride.`, 5); };
    const p = A.panel(`<h2>A ${WHAT[k]} for you!</h2><p>What is its name? Choose one, or write your own.</p><div class='cats pet-n'></div><p><input id='petn' maxlength='14' autocomplete='off' spellcheck='false' placeholder='Type a name' aria-label='Name of your ${WHAT[k]}'></p>`, [['That is the name', 'gold', () => { v = p.querySelector('#petn').value; done(); }], ['Not now', '', () => A.resume()]], () => A.resume());
    const box = p.querySelector('.pet-n'), inp = p.querySelector('#petn'); NAMES[k].forEach(n => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { v = n; done(); }; box.append(b); }); inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') { v = inp.value; done(); } };
  }
  /* ---------- feeding the puppy: with food in his hand he presses U on it, or he takes "Feed" in its window ---------- */
  const GOOD = ['bone', 'steak', 'cooked_porkchop', 'cooked_chicken', 'cooked_mutton', 'beef', 'porkchop', 'chicken', 'mutton', 'apple', 'bread', 'melon_slice'], BAD = { cookie: 'Cookies have chocolate in them. Chocolate makes dogs ill.', stew: 'Mushrooms and onions are not good for dogs.', pumpkin_pie: 'That is too sweet for a dog.', golden_apple: 'That one is only for you.', rotten_flesh: 'Not that! It would make your puppy ill.' };
  const fed = () => S.pup && S.pup.fd === today() ? S.pup.fn || 0 : 0;
  function eat(G, e, key, slot) {
    const n = (S.pup || {}).n || J.KIND.pup.name; if (fed() >= 3) { G.sound('pup', e); return A.tip(`${n} is full now. Feed your puppy again tomorrow!`, 3); }
    if (slot >= 0 && !G.p.free) { const s = G.p.inv[slot]; if (s && --s.n < 1) G.p.inv[slot] = null; A.hud(); }
    const first = !fed(); if (S.pup) { S.pup.fn = fed() + 1; S.pup.fd = today(); keep(); } e.to = null; e.munch = G.age + 2.6; const tex = key ? items[K[key]].tex : 'bone';
    for (let i = 0; i < 5; i++) setTimeout(() => { if (A.G() !== G || e.gone) return; const s = Math.sin(e.yaw), c = Math.cos(e.yaw); for (let j = 0; j < 3; j++) G.puff(e.x + s * .5, e.y + .2, e.z + c * .5, 'white', { col: [.8, .6, .35], s: .05, life: .4 }); if (i === 4) { hearts(G, e); G.sound('pup', e); } }, i * 480);
    if (first) J.Trail.ride({ k: 'feed', w: n, t: key || 'dog food', d: 0, s: 1, end: 1 }); A.tip(fed() >= 3 ? `Yum! ${n} is full and happy.` : `Yum! ${n} loves the ${key ? items[K[key]].name.toLowerCase() : 'dog food'}.`, 3);
  }
  function feedBox(G, e) {
    const n = (S.pup || {}).n || J.KIND.pup.name, l = []; G.p.inv.forEach((s, i) => { if (s && items[s.id] && GOOD.includes(items[s.id].key) && !l.some(q => q[0] === items[s.id].key)) l.push([items[s.id].key, i]); }); const back = f => () => { A.resume(); f && f(); };
    const p = A.panel('<h2></h2><p></p>', [['Dog food', 'gold', back(() => eat(G, e, '', -1))], ...l.slice(0, 4).map(([k, i]) => [items[K[k]].name, '', back(() => eat(G, e, k, i))]), ['Bye', '', back()]], back());
    p.querySelector('h2').textContent = `Feed ${n}`; p.querySelector('p').textContent = 'What would your puppy like? Tip: hold a bone, meat or an apple and press U on your puppy.';
  }
  /** U on the pet. */
  P.meet = e => {
    if (e.kind === 'whelp') return J.Addons.meet(e); if (e.kind === 'cat' || e.kind === 'catset') return J.Cat.meet(e);
    if (e.kind === 'pup') { const G = A.G(), s = G.hand(), q = s && items[s.id].key; if (GOOD.includes(q)) { G.swing = .001; return eat(G, e, q, G.p.sel); } if (BAD[q]) return A.tip(BAD[q], 4); }
    const G = A.G(), k = e.kind, s = S[k] || { n: J.KIND[k].name }, n = s.n; A.stop(); const back = f => () => { A.resume(); f && f(); };
    const p = A.panel('<h2></h2><p></p>', [...(k === 'pony' ? [['Ride', 'gold', back(() => P.ride(e))], ['Give an apple', '', back(() => { hearts(G, e); G.sound('pony', e); A.tip(`${n} loves apples.`, 2); })]] : [['Fetch!', 'gold', back(() => fetchIt(G, e))], ['Feed', 'gold', () => feedBox(G, e)], ['Stroke it', '', back(() => { hearts(G, e); G.sound('pup', e); found(G, e); })]]), [e.follow ? k === 'pup' ? 'Sit' : 'Wait here' : 'Come with me', '', back(() => { e.follow = !e.follow; G.sound(k, e); A.tip(e.follow ? `${n} comes with you.` : `${n} waits here.`, 2); })], ['Go home', '', back(() => { e.gone = true; if (S[k]) { S[k].w = 0; keep(); } A.tip(`${n} runs home. ${k === 'pup' ? 'The puppy whistle' : 'The pony bell'} calls it back.`, 4); })], ['Bye', '', back()]], back());
    p.querySelector('h2').textContent = n; p.querySelector('p').textContent = k === 'pup' ? S.pup && S.pup.d !== today() ? 'Your puppy has smelled something interesting today. Stroke it!' : !fed() ? 'Your puppy is hungry. Press Feed!' : 'Your puppy wags its tail.' : 'Your pony can go everywhere: grass, sand and hills. It jumps higher than you.';
  };
  const FINDS = [['emerald', 2], ['bone', 3], ['string', 4], ['apple', 3], ['redstone', 6], ['lapis', 6], ['cookie', 4], ['diamond', 1], ['lantern', 2]];
  function found(G, e) { if (!S.pup || S.pup.d === today()) return; S.pup.d = today(); keep(); const [k, n] = FINDS[R() * FINDS.length | 0]; G.drop(e.x, e.y + .5, e.z, K[k], n); A.tip(`${S.pup.n} has found something for you: ${n} × ${items[K[k]].name}!`, 5); }
  function fetchIt(G, e) { const p = G.p, s = Math.sin(p.yaw), c = Math.cos(p.yaw); let d = 12; while (d > 3 && J.SOLID[G.W.get(F(p.x - s * d), F(p.y + .6), F(p.z - c * d))]) d--; e.follow = true; e.sit = false; e.to = [p.x - s * d, p.z - c * d, 6]; e.ball = 0; for (let i = 1; i < 12; i++) G.puff(p.x - s * d * i / 12, p.y + 1.4 + Math.sin(i / 12 * 3.1) * 2, p.z - c * d * i / 12, 'white', { col: [.75, .95, .25], s: .12, g: 0, life: .5 }); G.sound('pup', e); A.tip('Fetch!', 1.2); }
  /** How a pet walks when it is not wandering: null = nothing special. Returns [direction, speed]. */
  P.steer = (e, dt, dx, dz, d) => {
    if (e.kind === 'cat' || e.kind === 'catset') return J.Cat.steer(e, dt, dx, dz, d);
    if (e.munch > A.G().age) return [Math.atan2(dx, dz), 0]; /* it is eating */
    if (e.to) { const x = e.to[0] - e.x, z = e.to[1] - e.z; e.to[2] -= dt; if (Math.hypot(x, z) < 1 || e.to[2] < 0) { e.to = null; e.ball = 1; } return [Math.atan2(x, z), 7.2]; }
    if (e.ball && d < 2.6) { e.ball = 0; const G = A.G(); hearts(G, e); G.sound('pup', e); A.tip('Well done! Again?', 2); }
    if (!e.follow) return [Math.atan2(dx, dz), 0]; const near = e.kind === 'pony' ? 3.6 : 2.4; return [Math.atan2(dx, dz), d > near ? d > 9 ? 9 : d > 5 ? 6.2 : 3.8 : 0];
  };
  /* ---------- riding ---------- */
  P.ride = e => { const G = A.G(), p = G.p; if (G.sky || p.fly) return A.tip('Land first.', 2); if (p.wet) return A.tip('Get out of the water first.', 2); if (G.ride) J.fun.off(); e.gone = true; G.ents = G.ents.filter(x => x !== e); G.ride = 'pony'; G.eat = null; G.draw = 0; p.vx = p.vz = 0; G.sound('pony', p); A.tip(A.touch() ? 'Off you go! Push far to gallop.' : 'Off you go! Double-tap W to gallop, Space to jump. Shift: get off.', 4); };
  /** Getting off: the pony stands beside him. */
  P.off = G => { if (!S.pony) return; const e = bring(G, 'pony'); e.yaw = G.p.yaw + 3.14; };
  P.steed = (B, G, X, Y, Z, s, l) => { const p = G.p; J.drawMob(B, { kind: 'pony', x: p.x, y: p.y, z: p.z, yaw: p.yaw + Math.PI, walk: G.bob * 2.4, vx: p.vx, vz: p.vz, hurt: 0, ground: p.ground, age: G.age }, X, Y, Z, s, l, G.age); };
  P.tick = (G, dt) => {
    if (world !== G) { world = G; wait = 2.5; G.ents = G.ents.filter(e => !(J.KIND[e.kind] || {}).pet); ['pup', 'pony'].forEach(k => { if (S[k]) J.KIND[k].name = S[k].n; }); } wait -= dt; if (wait > 0) return; wait = 1.5; const p = G.p; if (!p.ground || p.wet || G.sky || G.train || G.ride) return;
    for (const k of ['pup', 'pony']) { const s = S[k]; if (!s || !s.w) continue; const e = mine(G, k); if (!e) { bring(G, k); continue; } const roof = k === 'pony' && [2, 3, 4, 5, 6].some(d => J.SOLID[G.W.get(F(p.x), F(p.y) + d, F(p.z))]); /* a pony waits outside */ if (e.follow && !roof && !e.to && Math.hypot(e.x - p.x, e.z - p.z) + Math.abs(e.y - p.y) > 24) bring(G, k); }
  };
})(window.JM);
