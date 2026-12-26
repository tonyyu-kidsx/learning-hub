'use strict';
/* Three rough boys tease Natalie, and Joshua protects her. He always wins and never gets hurt: they push a little, he pushes back, they say sorry and run.
 * Nobody bleeds and nobody falls. Every push fills his hero power; when it is full, one gold wave sends all the boys flying.
 * At the end Natalie thanks him and (once a day) says what to do in real life. Up to three times a day, only in Joshua's world. */
(function (J) {
  const N = J.Brave = {}, R = Math.random, F = Math.floor, KEY = () => KX.key('bp-brave'), today = () => new Date(Date.now() + 288e5).toISOString().slice(0, 10), pick = l => l[R() * l.length | 0];
  const HELP = ['Joshua, help me! These boys are being mean to me!', 'Joshua! They want to take my cookies! Please help me!'], BRAVE = 'Do not be scared, Joshua. You are stronger than they are!', FOLLOW = 'Joshua, wait for me! They are running after me!',
    GO = ['Yes! Go, Joshua!', 'You are so strong!', 'You are not scared at all!'], HERO = ['You saved me, Joshua! You are my hero! Thank you!', 'They ran away! Thank you for protecting me, Joshua!'], REAL = 'In real life we say stop, walk away together, and tell a teacher or Mum and Dad right away. Promise?';
  N.lines = () => [...HELP, BRAVE, FOLLOW, ...GO, ...HERO, REAL];
  const TEASE = ['Give us your cookies!', 'Ha ha, funny ponytail!', 'You cannot play here!', 'This is our place!'], WHO = ['Who are you?', 'Go away, this is not your business!', 'Oh, now there are two of you!'], OW = ['Whoa!', 'Hey!', 'He is strong!', 'Wait, wait!'], SORRY = ['Okay, okay! I am sorry!', 'You win! Sorry, Natalie!', 'I give up! Let us go home!'];
  const boy = (o) => Object.assign({ name: 'Rough boy', who: '', folk: true, size: .97, skin: [.9, .7, .55], hair: [.13, .1, .1], top: [.5, .5, .5], leg: [.2, .22, .28], cut: 'short', say: [''] }, o);
  if (!J.JAC && J.PEOPLE) { Object.assign(J.PEOPLE, { rough1: boy({ size: 1.02, top: [.32, .33, .36], leg: [.3, .27, .22], hat: [.72, .2, .18] }), rough2: boy({ skin: [.86, .65, .5], top: [.78, .6, .2] }), rough3: boy({ size: .92, skin: [.93, .74, .59], hair: [.3, .2, .12], top: [.38, .3, .5], leg: [.36, .38, .3] }) });
    ['rough1', 'rough2', 'rough3'].forEach(k => { J.KIND[k] = { hp: 3, w: .6, h: 1.8 * J.PEOPLE[k].size, sp: 2.4, person: true, drop: () => [] }; }); }
  /* ---------- hero power: how it looks ---------- */
  const MAX = 3, GAP = 480, FULL = 4, GOLD = [1, .8, .2], calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches, POW = ['POW!', 'BAM!', 'WHAM!', 'BOOM!', 'ZAP!'];
  const day3 = () => { const v = KX.ls.get(KEY(), null); return typeof v === 'string' ? { d: v, n: 1 } : v && v.d ? v : { d: '', n: 0 }; }, count = () => { const v = day3(); return v.d === today() ? v.n : 0; };
  const glow = (x, y, z, o) => A.puff(x, y, z, 'white', Object.assign({ col: GOLD, glow: true, g: 0, s: .1 }, o));
  /** A flat ring that grows along the ground. */
  const ring = (x, y, z, v, n, col, s = .13) => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832; glow(x + Math.cos(a) * .5, y + .25, z + Math.sin(a) * .5, { vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: .3, life: .75, s, col }); } };
  const stars = (x, y, z, n, v) => { for (let i = 0; i < n; i++) { const a = R() * 6.2832, u = R() * 2 - .6; glow(x, y, z, { vx: Math.cos(a) * v * (.5 + R()), vz: Math.sin(a) * v * (.5 + R()), vy: u * v, g: 5, life: .6 + R() * .5, s: .07 + R() * .08, col: pick([GOLD, [1, 1, .85], [1, .5, .15], [.4, .85, 1]]) }); } };
  const word = (G, e, t, big) => { const w = mk('div', 'pow' + (big ? ' big' : ''), t); w.setAttribute('aria-hidden', 'true'); w.style.setProperty('--r', (R() * 16 - 8) + 'deg'); document.querySelector('#game').append(w); at(G, e, w); setTimeout(() => w.remove(), 900); };
  const flash = () => { if (calm()) return; const f = mk('div', 'heroflash'); document.querySelector('#game').append(f); setTimeout(() => f.remove(), 700); };
  const banner = (t, sub) => { const b = mk('div', 'herob'); b.append(mk('b', '', t), mk('span', '', sub)); document.querySelector('#game').append(b); setTimeout(() => b.remove(), 3400); };
  const later = (G, ms, f) => setTimeout(() => { if (A.G() === G && G.state === 'play') f(); }, ms);
  let A = {}, sc = null, wait = 100, bar = null, bub = null; N.on = a => { A = a; }; N.active = () => !!sc; N.soon = s => { wait = s; };
  const nat = G => G.ents.find(e => e.kind === 'natalie');
  /** Where somebody can stand near x, z, at about the height y. */
  const floor = (G, x, z, y) => { const W = G.W, X = F(x), Z = F(z); if (!W.loaded(X, Z)) return null; for (let h = F(y) + 2; h >= F(y) - 3; h--) if (J.SOLID[W.get(X, h - 1, Z)] && !J.SOLID[W.get(X, h, Z)] && !J.SOLID[W.get(X, h + 1, Z)] && W.get(X, h, Z) !== J.K.water) return h; return null; };
  const spot = G => { const p = G.p; for (const d of [7, 5.5, 4.5]) for (const a of [0, .4, -.4, .8, -.8]) { const x = p.x - Math.sin(p.yaw + a) * d, z = p.z - Math.cos(p.yaw + a) * d, y = floor(G, x, z, p.y); if (y === null || !G.sees({ x, y, z }, p)) continue; let free = 0; for (let i = 0; i < 6; i++) if (floor(G, x + Math.cos(i) * 1.6, z + Math.sin(i) * 1.6, y) !== null) free++; if (free > 3) return [x, y, z]; } if (sc && sc.far > 7) for (const d of [4, 3, 2, 1]) for (let i = 0; i < 12; i++) { const x = p.x + Math.sin(i * .52) * d, z = p.z + Math.cos(i * .52) * d, y = floor(G, x, z, p.y); if (y !== null) return [x, y, z]; } return null; };
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const paint = () => { if (!bar) { bar = mk('div'); bar.id = 'brave'; bar.setAttribute('role', 'status'); document.querySelector('#game').append(bar); bub = mk('div', 'boyb'); bub.hidden = true; document.querySelector('#game').append(bub); } const n = sc.boys.filter(b => !b.run).length, on = Math.min(FULL, sc.power), m = mk('div', 'hmeter' + (on >= FULL ? ' full' : '')); for (let i = 0; i < FULL; i++) m.append(mk('i', i < on ? 'on' : '')); bar.hidden = false; bar.classList.toggle('ready', on >= FULL); bar.replaceChildren(mk('b', '', on >= FULL ? 'HERO POWER is ready!' : 'Protect Natalie!'), mk('span', '', on >= FULL ? `${A.touch() ? 'Tap' : 'Click'} now to use it on all of them!` : sc.step ? `${A.touch() ? 'Tap' : 'Click on'} a boy to push him away. ${n === 1 ? 'One boy' : `${n} boys`} left.` : 'Do not be scared. You can do it! Go to her.')); if (sc.step) bar.append(m); };
  const shout = (e, t, s = 2.6) => { if (!bub) return; bub.textContent = t; bub.hidden = false; sc.talk = { e, t: s }; };
  function at(G, e, el) { const c = document.querySelector('#game'), W = c.clientWidth, H = c.clientHeight, V = J.mat.view(G.p.yaw, G.p.pitch), d = [e.x - G.p.x, e.y + e.h + .25 - G.p.y - G.eye, e.z - G.p.z], dot = v => v[0] * d[0] + v[1] * d[1] + v[2] * d[2], z = dot(V.F), f = H / 2 / Math.tan((J.Pal.opt.fov || 72) * Math.PI / 360); el.style.visibility = z < .3 ? 'hidden' : ''; const w = el.offsetWidth / 2 + 8; el.style.left = Math.max(w, Math.min(W - w, W / 2 + dot(V.R) / Math.max(.3, z) * f)) + 'px'; el.style.top = Math.max(H * .37, Math.min(H * .7, H / 2 - dot(V.U) / Math.max(.3, z) * f)) + 'px'; }
  const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  function begin(G, words) {
    const q = spot(G), e = nat(G); if (!q || !e) return false; const again = !!sc; if (!sc) { sc = { step: 0, t: 0, idle: 0, far: 0, push: 0, power: 0, boys: ['rough1', 'rough2', 'rough3'].map(k => J.newMob(k, q[0], q[1], q[2], { bully: true, hp: 3 })) }; G.ents.push(...sc.boys); }
    e.x = q[0]; e.y = q[1] + .02; e.z = q[2]; e.vx = e.vy = e.vz = 0; sc.boys.filter(b => !b.run).forEach((b, i) => { for (let k = 0; k < 8; k++) { const a = i * 2.1 + k * .5, x = q[0] + Math.cos(a) * 1.7, z = q[2] + Math.sin(a) * 1.7, y = floor(G, x, z, q[1]); if (y === null) continue; Object.assign(b, { x, y: y + .02, z, vx: 0, vy: 0, vz: 0 }); break; } });
    J.Pal.hush(); J.Pal.say(G, words, 6); sc.said = 0; paint(); document.querySelector('#game').classList.add('saving'); if (!again) { A.puff(q[0], q[1] + 2, q[2], 'white', { col: [1, .8, .2], s: .1 }); J.snd.play('hurt', .4); } return true;
  }
  const stop = G => { if (!sc) return; sc.boys.forEach(b => { b.gone = true; }); const e = nat(G); if (e) e.tilt = null; sc = null; document.querySelector('#game').classList.remove('saving'); if (bar) { bar.hidden = true; bub.hidden = true; } };
  /** True while the scene is on: nobody asks questions then. */
  N.tick = (G, dt) => {
    if (J.JAC) return false; const p = G.p;
    if (!sc) { wait -= dt; if (wait > 0) return false; wait = 6; if (count() >= MAX) { wait = 600; return false; } if (G.state !== 'play' || G.bag || G.foe || G.train || G.lap || G.spin || G.toy || G.sky || G.ride || p.wet || p.fly || !p.ground || G.day < .45 || G.duo && G.duo.on || J.Cards.on() || J.Pal.open || J.Ask.now() || A.left() < 240) return false; return begin(G, pick(HELP)); }
    if (G.state === 'off' || !G.ents.includes(sc.boys[0]) && !sc.boys[0].run) { stop(G); wait = 60; return false; } if (G.train || G.sky || G.toy || G.spin) { stop(G); wait = 120; return false; } if (G.state !== 'play') return true;
    G.palT = 30; sc.t += dt; const e = nat(G); if (!e) return true; if (sc.talk) { sc.talk.t -= dt; if (sc.talk.t <= 0 || sc.talk.e.gone) { sc.talk = null; bub.hidden = true; } else at(G, sc.talk.e, bub); }
    if (!sc.won) bar.hidden = innerWidth < 700 && !!document.querySelector('#pal:not([hidden])'); const d = near(e, p), left = sc.boys.filter(b => !b.run); if (sc.step && !sc.won && R() < dt * (sc.power >= FULL ? 60 : 9 * sc.power)) { const a = R() * 6.2832, q = .7 + R() * .5; glow(p.x + Math.cos(a) * q, p.y + .1, p.z + Math.sin(a) * q, { vx: 0, vz: 0, vy: 1.6 + R() * 1.6, s: .05, life: .8 }); } if (sc.won) { sc.won -= dt; if (sc.won <= 0) end(G); return true; }
    if (d > 20) { sc.far += dt; if (sc.far > 4 && p.ground && begin(G, FOLLOW)) sc.far = 0; } else sc.far = 0;
    if (!sc.step) { if (!sc.talk && sc.t > 6.3 && F(sc.t / 3.4) !== F((sc.t - dt) / 3.4)) shout(pick(left), pick(TEASE)); if (sc.t > 11 && !sc.said) { sc.said = 1; J.Pal.say(G, BRAVE, 6); } if (d < 4.2 || sc.t > 20 && d < 14) { sc.step = 1; paint(); shout(left[0], pick(WHO)); } }
    else { sc.idle += dt; if (sc.idle > 22) { sc.idle = 0; J.Pal.say(G, BRAVE, 5); left.forEach(b => { b.hp = Math.max(1, b.hp - 1); }); sc.power = Math.min(FULL, sc.power + 1); paint(); } }
    return true;
  };
  /** How Natalie and the boys move; true = the ordinary walk is off. */
  N.move = (G, e, dt) => {
    if (!sc || !(e.bully || e.kind === 'natalie') || sc.won && e.kind === 'natalie') return false; if (G.state !== 'play') return true; const p = G.p, n = nat(G); e.age += dt; e.hurt = Math.max(0, e.hurt - dt); e.cool = Math.max(0, e.cool - dt); let gx = 0, gz = 0, look = p;
    if (!e.bully) { e.tilt = [Math.sin(e.age * 30) * .02, Math.sin(e.age * 23) * .025]; }
    else if (e.fly > 0) {   // the gold wave: up in a whirl, then away in a wide curve; he lands on his feet and runs
      e.run += dt; e.fly -= dt; const up = e.fly > .75, a = Math.atan2(e.x - p.x, e.z - p.z); e.yaw += dt * 17; e.tilt = [Math.sin(e.age * 9) * .5, Math.cos(e.age * 9) * .4]; e.vx = up ? 0 : Math.sin(a) * 8.5; e.vz = up ? 0 : Math.cos(a) * 8.5; e.vy = up ? 2.6 : e.fly > .45 ? 3.5 : e.vy;
      for (let i = 0; i < 2; i++) { const q = e.age * 14 + i * 3.14; glow(e.x + Math.cos(q) * .8, e.y + R() * 1.8, e.z + Math.sin(q) * .8, { vx: 0, vz: 0, vy: .4, s: .07, life: .5, col: i ? GOLD : [.45, .85, 1] }); }
      G.move(e, dt, 0, 1); e.fell = 0; if (e.fly <= 0) { e.tilt = null; e.run = .6; for (let i = 0; i < 6; i++) A.puff(e.x, e.y + .2, e.z, 'smoke'); } return true;
    }
    else if (e.run) { e.run += dt; const a = Math.atan2(e.x - p.x, e.z - p.z) + (e.kind === 'rough2' ? .4 : e.kind === 'rough3' ? -.4 : 0); gx = Math.sin(a) * 6.2; gz = Math.cos(a) * 6.2; look = { x: e.x + gx, z: e.z + gz }; if (e.run > 3.4) { e.gone = true; for (let i = 0; i < 10; i++) A.puff(e.x + (R() - .5) * .5, e.y + R() * 1.6, e.z + (R() - .5) * .5, 'smoke'); } }
    else {
      const L = sc.boys.filter(b => !b.run), i = L.indexOf(e), first = i === 0, to = sc.step ? p : n || p, want = sc.step ? first ? 1.35 : 3 : 1.7, a = Math.atan2(e.x - to.x, e.z - to.z) + (sc.step ? 0 : Math.sin(e.age * .7) * .3) + (sc.step && !first ? (i === 1 ? .5 : -.5) * dt * 3 : 0), tx = to.x + Math.sin(a) * want - e.x, tz = to.z + Math.cos(a) * want - e.z, w = Math.hypot(tx, tz); look = sc.step ? p : n || p;
      if (w > .25) { const s = Math.min(sc.step ? 2.6 : 1.4, w * 3); gx = tx / w * s; gz = tz / w * s; } for (const o of L) if (o !== e) { const q = near(o, e); if (q < .9 && q > .01) { gx += (e.x - o.x) / q * 1.5; gz += (e.z - o.z) / q * 1.5; } }
      if (sc.step && first && near(e, p) < 1.7 && Math.abs(e.y - p.y) < 1.5 && e.cool <= 0 && e.hurt <= 0) { e.cool = 3.4; e.vy = 3; const q = near(e, p) || 1; p.vx = (p.x - e.x) / q * 3; p.vz = (p.z - e.z) / q * 3; J.snd.play('click', .6); shout(e, 'Go away!', 1.6); if (!sc.push++) A.tip('He only pushes. You cannot get hurt. Push him back!', 5); }
    }
    if (e.hurt < .3) { const f = Math.min(1, dt * (e.ground ? 10 : 3)); e.vx += (gx - e.vx) * f; e.vz += (gz - e.vz) * f; } const hx = e.x, hz = e.z; G.move(e, dt, 0, 1); e.walk += Math.hypot(e.x - hx, e.z - hz) * 5; if (e.block && e.ground && Math.hypot(gx, gz) > .3) e.vy = 7.6; e.fell = 0; let y = (Math.atan2(look.x - e.x, look.z - e.z) - e.yaw) % 6.2832; if (y > 3.1416) y -= 6.2832; if (y < -3.1416) y += 6.2832; e.yaw += y * Math.min(1, dt * 8); return true;
  };
  /** He pushes: the boy he looks at, or the nearest one in front of him. Any click counts, so it never fails for want of aim. */
  N.hit = (G, e) => {
    if (!sc || sc.won || G.state !== 'play') return false; const p = G.p, L = sc.boys.filter(b => !b.run); if (sc.power >= FULL && L.some(b => near(b, p) < 14)) { G.swing = .001; return blast(G, L); } if (!e || !e.bully || e.run) e = L.filter(b => near(b, p) < 3.8 && Math.abs(b.y - p.y) < 2.2 && ((b.x - p.x) * -Math.sin(p.yaw) + (b.z - p.z) * -Math.cos(p.yaw)) / (near(b, p) || 1) > .55).sort((a, b) => near(a, p) - near(b, p))[0]; if (!e) return false; G.swing = .001; if (e.hurt > 0) return true;
    if (!sc.step) { sc.step = 1; } sc.idle = 0; const d = near(e, p) || 1; e.hp--; e.hurt = .55; e.vx = (e.x - p.x) / d * 7; e.vz = (e.z - p.z) / d * 7; e.vy = 4.5; e.cool = 1.6; J.snd.play('hit', 1); J.snd.block('wood', .7); for (let i = 0; i < 9; i++) A.puff(e.x + (R() - .5) * .7, e.y + 1 + R() * .8, e.z + (R() - .5) * .7, 'white', { col: [1, .82, .25], s: .08 }); sc.power++; stars(e.x, e.y + 1.2, e.z, 16, 4); ring(e.x, e.y, e.z, 5, 18, GOLD, .09); word(G, e, pick(POW)); if (!calm()) G.shake = Math.max(G.shake, .22); if (sc.power === FULL) { J.snd.goal(); ring(p.x, p.y, p.z, 4, 26, [.45, .85, 1]); }
    if (e.hp > 0) shout(e, pick(OW), 1.5); else { e.run = .001; shout(e, SORRY[3 - L.length] || SORRY[0], 3); J.snd.play('make', .8); if (L.length > 1) J.Pal.say(G, GO[3 - L.length] || GO[0], 3.5); else win(G); } if (!sc.won) paint(); return true;
  };
  /** Hero power: three rings run out from him, and every boy who is left goes up in a whirl and away. */
  function blast(G, L) {
    const p = G.p; sc.idle = 0; sc.power = 0; J.snd.play('boom', .7); J.snd.play('fire', .8); flash(); if (!calm()) G.shake = Math.max(G.shake, .5);
    [[0, 9, GOLD], [130, 12, [1, 1, .85]], [260, 15, [.45, .85, 1]]].forEach(([ms, v, c]) => later(G, ms, () => ring(p.x, p.y, p.z, v, 44, c, .17)));
    for (let i = 0; i < 46; i++) { const a = i * .5; glow(p.x + Math.cos(a) * .9, p.y + i * .06, p.z + Math.sin(a) * .9, { vx: 0, vz: 0, vy: 5, s: .1, life: .8 }); }
    L.forEach((b, i) => { b.hp = 0; b.run = .001; b.fly = 1.6 + i * .12; b.hurt = .3; b.vy = 4; stars(b.x, b.y + 1, b.z, 26, 6); }); word(G, L[0], 'HERO POWER!', true); shout(L[0], L.length > 1 ? 'Whoooa! We are sorry!' : 'Whoooa! Sorry, Natalie!', .85); win(G); return true;
  }
  function win(G) {
    sc.won = 4.2; bar.hidden = true; J.Pal.hush(); later(G, 900, () => { if (bub) bub.hidden = true; if (sc) sc.talk = null; banner('YOU DID IT!', 'All 3 boys ran away. Natalie is safe!'); J.snd.goal(); });
    for (let i = 0; i < 5; i++) later(G, 1000 + i * 480, () => { const a = R() * 6.2832, x = G.p.x + Math.cos(a) * 5 - Math.sin(G.p.yaw) * 6, z = G.p.z + Math.sin(a) * 3 - Math.cos(G.p.yaw) * 6, y = G.p.y + 5 + R() * 2.5, c = pick([GOLD, [1, .4, .55], [.45, .85, 1], [.55, 1, .5]]); J.snd.play('spit', .35); for (let k = 0; k < 46; k++) { const u = R() * 2 - 1, q = Math.sqrt(1 - u * u), t = R() * 6.2832; glow(x, y, z, { vx: q * Math.cos(t) * 5, vy: u * 5, vz: q * Math.sin(t) * 5, g: 3, s: .11, life: .9 + R() * .5, col: c }); } });
  }
  function end(G) {
    const first = !count(); KX.ls.set(KEY(), { d: today(), n: count() + 1 }); stop(G); wait = GAP; J.Quiz.soon(200); J.Quiz.dance(pick(HERO));
    const g = G; setTimeout(() => { if (A.G() !== g || g.state !== 'play') return; const gift = () => { A.reward(); J.snd.goal(); A.tip('Natalie gives you 3 emeralds and 2 cookies.', 4); }; if (!first) return gift(); A.stop(); const go = () => { A.hush(); A.resume(); gift(); }, q = A.panel('<h2>You protected Natalie!</h2><p class="say"></p>', [['I promise!', 'gold', go]], go); q.querySelector('.say').textContent = REAL; A.say(REAL); }, 6200);
  }
})(window.JM);
