'use strict';
/* Joshua's Block Planet — the creatures: what they do and how they look. G is the running game (game.js). */
(function (J) {
  const { K, Pose } = J, R = Math.random, ri = (a, b) => a + (R() * (b - a + 1) | 0);
  const KIND = J.KIND = {
    trundle: { hp: 10, w: .85, h: .95, sp: 1.3, food: K.apple, drop: () => [[K.porkchop, ri(1, 3)]] },
    mossback: { hp: 12, w: .95, h: 1.35, sp: 1, food: K.wheat, drop: () => [[K.beef, ri(1, 3)], [K.leather, ri(0, 2)]] },
    fluff: { hp: 8, w: .85, h: 1.2, sp: 1.2, food: K.wheat, drop: e => [[K.mutton, ri(1, 2)], e.bare ? [0, 0] : [K.white_wool, 1]] },
    bobbin: { hp: 4, w: .5, h: .6, sp: 1.2, food: K.seeds, light: true, drop: () => [[K.chicken, 1], [K.feather, ri(0, 2)]] },
    mud: { hp: 20, w: .75, h: 1.4, sp: 2.1, foe: true, dmg: 3, sun: true, drop: () => [[K.rotten_flesh, ri(0, 2)], [K.clay_ball, ri(0, 1)]] },
    thorn: { hp: 16, w: .8, h: 1, sp: 1.7, foe: true, dmg: 2, far: true, sun: true, drop: () => [[K.arrow, ri(0, 3)], [K.bone, ri(0, 2)]] },
    fizz: { hp: 16, w: .7, h: 1.25, sp: 2, foe: true, dmg: 0, drop: () => [[K.gunpowder, ri(0, 2)]] },
    glim: { hp: 14, w: .7, h: .8, sp: 2.7, foe: true, calm: true, dmg: 2, climb: true, light: true, drop: () => [[K.string, ri(0, 2)], [K.redstone, ri(0, 1)]] },
  };
  // Joshua's family and his best friend: they never get hurt, never leave, and can walk along
  J.PEOPLE = {
    jacob: { name: 'Jacob', who: 'your big brother', size: 1.04, skin: [.93, .73, .56], hair: [.13, .11, .11], top: [.16, .3, .58], leg: [.2, .21, .25], cut: 'short', gift: ['iron_ingot', 2], say: ['Want to explore that hill with me?', 'I bet we can find diamonds deep down.', 'Put torches in your cave. Dark places get dangerous.', 'Make a stone pickaxe first. Then you can dig iron.'] },
    tony: { name: 'Tony', who: 'your dad', size: 1.12, skin: [.9, .7, .53], hair: [.16, .14, .13], top: [.24, .45, .36], leg: [.33, .29, .25], cut: 'short', specs: true, gift: ['torch', 6], say: ['Well done, Joshua. Your world looks great!', 'Build your house before it gets dark.', 'Remember to eat, then you can run.', 'Shall we build a bridge together?'] },
    esther: { name: 'Esther', who: 'your mum', size: 1.05, skin: [.96, .78, .63], hair: [.22, .13, .1], top: [.87, .4, .38], leg: [.62, .25, .3], cut: 'long', skirt: true, gift: ['bread', 3], say: ['Are you hungry? I baked some bread.', 'What a lovely garden we could plant here.', 'Come home before night, okay?', 'I am so proud of you.'] },
    carina: { name: 'Carina', who: 'your auntie', size: 1.05, skin: [.95, .76, .6], hair: [.36, .2, .12], top: [.5, .34, .68], leg: [.24, .26, .42], cut: 'tail', gift: ['cookie', 4], say: ['Hello Joshua! Show me what you built.', 'I brought you a cookie.', 'Flowers would look pretty by your door.', 'Do you know how to make coloured wool? Use a flower!'] },
    natalie: { name: 'Natalie', who: 'your best friend', size: .86, skin: [.97, .8, .66], hair: [.19, .13, .11], top: [.2, .68, .7], leg: [.28, .4, .62], bare: [.97, .8, .66], boots: [.96, .96, .97], trim: [1, .82, .3], cut: 'pony', slim: .8, gift: ['apple', 3], say: ['Best friends! Let us build a tree house!', 'Race you to that tree!', 'Can we make a home for the fluffhorns?', 'I will always walk beside you.'] },
  };
  // Jacob's own world has his little brother, his dad and his mum
  if (J.JAC) { const P = J.PEOPLE; J.PEOPLE = {
    joshua: { name: 'Joshua', who: 'your little brother', size: .92, skin: [.91, .7, .55], hair: [.17, .14, .125], top: [.94, .54, .24], leg: [.21, .31, .48], cut: 'short', gift: ['apple', 3], say: ['Can I come with you?', 'Race you to the stadium!', 'Teach me how to build a tower like yours.', 'Let us take the MRT to Sentosa!'] },
    tony: Object.assign({}, P.tony, { who: 'your dad', say: ['Well done, Jacob. Your world looks great!', 'Ready for a ride round the island?', 'Remember to eat, then you can sprint.', 'Shall we ride round the promenade together?'] }),
    esther: Object.assign({}, P.esther, { who: 'your mum', say: ['Are you hungry? I baked some bread.', 'See you at church on Sunday.', 'Wear your helmet when you ride, okay?', 'I am so proud of you.'] }) };
  }
  const man = (name, who, o) => Object.assign({ name, who, folk: true, size: 1.08, skin: [.88, .68, .52], hair: [.13, .11, .11], top: [.2, .45, .85], leg: [.16, .17, .2], cut: 'short', gift: ['apple', 1], say: [''] }, o);
  Object.assign(J.PEOPLE, { bikecoach: man('Cycling coach', J.JAC ? 'on the road round the island' : 'at the bike park', { top: [.95, .8, .15] }), skatecoach: man('Skating coach', 'at Swift Skating', { top: [.1, .5, .9], cut: 'short', specs: true }), hawker: man('Auntie Mei', 'at the Hawker centre', { size: 1, skin: [.92, .73, .57], hair: [.2, .18, .18], top: [.9, .32, .36], leg: [.18, .22, .32], cut: 'short', gift: ['satay', 1] }) }, J.JAC ? { runcoach: man('Running coach', 'at the stadium', { top: [.85, .25, .2] }), schoolcoach: man('Sports teacher', 'at the sports school', { top: [.95, .95, .97], leg: [.15, .3, .6] }) } : { mstan: man('Ms Tan', 'your teacher, in the classroom at Alexis', { size: 1.03, skin: [.95, .77, .61], top: [.36, .62, .58], leg: [.2, .3, .38], cut: 'long', skirt: true }), swimcoach: man('Swimming coach', 'at the pool', { top: [.95, .3, .25], leg: [.1, .3, .6] }), mindteacher: man('Kindle Mind teacher', 'on Thomson Road', { size: 1.04, top: [.95, .6, .2], cut: 'tail' }) });
  for (const k in J.PEOPLE) KIND[k] = { hp: 20, w: .6, h: 1.8 * J.PEOPLE[k].size, sp: 1.5, person: true, drop: () => [] };
  Object.entries({ trundle: 'Trundle', mossback: 'Mossback', fluff: 'Fluffhorn', bobbin: 'Bobbin', mud: 'Mud Lump', thorn: 'Thornback', fizz: 'Fizzcap', glim: 'Glimleg' }).forEach(([k, n]) => { KIND[k].name = n; });
  J.newMob = (kind, x, y, z, o) => Object.assign({ t: 'mob', kind, x, y, z, vx: 0, vy: 0, vz: 0, w: KIND[kind].w, h: KIND[kind].h, hp: KIND[kind].hp, yaw: R() * 6.28, walk: 0, think: 0, hurt: 0, age: 0, love: 0, baby: 0, cool: 0, fuse: 0 }, o);
  J.liveMob = function (G, e, dt) {
    const k = KIND[e.kind], p = G.p, W = G.W, dx = p.x - e.x, dy = p.y - e.y, dz = p.z - e.z, d = Math.hypot(dx, dz), dist = Math.hypot(d, dy); e.age += dt; e.hurt = Math.max(0, e.hurt - dt); e.cool = Math.max(0, e.cool - dt); e.love = Math.max(0, e.love - dt); if (e.baby > 0) e.baby -= dt;
    if (e.dead) { e.dead += dt; if (e.dead > .8) { e.gone = true; for (let i = 0; i < 14; i++) G.puff(e.x + (R() - .5) * e.w, e.y + R() * e.h, e.z + (R() - .5) * e.w, 'smoke'); } G.move(e, dt, 0, 0); return; }
    const alive = p.hp > 0 && !p.free, li = W.light(Math.floor(e.x), Math.floor(e.y + .5), Math.floor(e.z)), sky = (li >> 4) * G.day; let gx = 0, gz = 0, sp = 0; e.think -= dt;
    const angry = k.foe && alive && dist < 18 && (!k.calm || G.day < .4 || e.mad) && (e.saw = dist < 16 && (e.saw || G.sees(e, p)) || dist < 5);
    if (angry) {
      e.yaw += turn(e.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 8);
      if (k.far) { sp = d > 9 ? k.sp : d < 5 ? -k.sp * .8 : 0; if (d < 15 && e.cool <= 0 && G.sees(e, p)) { e.cool = 2.2; const q = d / 16; G.ents.push({ t: 'arrow', x: e.x, y: e.y + .8, z: e.z, vx: dx / d * 16 + (R() - .5), vy: dy / Math.max(q, .2) * 1 + 6 * q * 1.1 + 1, vz: dz / d * 16 + (R() - .5), w: .2, h: .2, foe: true, dmg: 3, age: 0, from: e }); G.sound('shoot', e); } }
      else if (e.kind === 'fizz') { if (dist < 2.8) { if (!e.fuse) G.sound('hiss', e); e.fuse += dt; if (e.fuse > 1.5) { e.gone = true; G.boom(e.x, e.y + .5, e.z, 2.8); return; } } else { e.fuse = Math.max(0, e.fuse - dt); sp = k.sp; } }
      else { sp = k.sp; if (d < e.w / 2 + .85 && Math.abs(dy) < 1.8 && e.cool <= 0) { e.cool = 1; G.harm(k.dmg, e.x, e.z, false, e); } }
      gx = Math.sin(e.yaw) * sp; gz = Math.cos(e.yaw) * sp;
    } else {
      e.fuse = Math.max(0, e.fuse - dt); let mate = null; if (e.love > 0) mate = G.ents.find(o => o !== e && o.kind === e.kind && o.love > 0 && Math.hypot(o.x - e.x, o.z - e.z) < 8);
      const hand = G.hand(); if (mate) { const a = Math.atan2(mate.x - e.x, mate.z - e.z); e.yaw += turn(e.yaw, a) * dt * 6; sp = k.sp; if (Math.hypot(mate.x - e.x, mate.z - e.z) < 1.3) { e.love = mate.love = 0; e.rest = mate.rest = 240; G.ents.push(J.newMob(e.kind, e.x, e.y, e.z, { baby: 600, tame: true })); for (let i = 0; i < 6; i++) G.puff(e.x, e.y + 1, e.z, 'heart'); } }
      else if (!k.foe && hand && hand.id === k.food && dist < 8 && dist > 2) { e.yaw += turn(e.yaw, Math.atan2(dx, dz)) * dt * 5; sp = k.sp * 1.2; }
      else if (e.kind === 'natalie') {       // always beside you, a little ahead on the right, where you can see her
        const a = p.yaw - .62, tx = p.x - Math.sin(a) * 3.3 - e.x, tz = p.z - Math.cos(a) * 3.3 - e.z, w = Math.hypot(tx, tz);
        const t = G.target(); if (t) {       // she helps: runs to whoever is fighting with you and hits twice as hard
          const ax = t.x - e.x, az = t.z - e.z, far = Math.hypot(ax, az); e.lost = 0; e.going = true; e.yaw += turn(e.yaw, Math.atan2(ax, az)) * Math.min(1, dt * 14); sp = far > 1.5 ? Math.min(8.5, far * 3 + 2) : 0;
          if (far < 2.3 && Math.abs(t.y - e.y) < 2.6 && e.cool <= 0 && !(t.hurt > 0)) { e.cool = .9; e.vy = Math.max(e.vy, 3); for (let i = 0; i < 6; i++) G.puff(t.x + (R() - .5) * .6, t.y + .6 + R() * .8, t.z + (R() - .5) * .6, 'white', { col: [1, .62, .8], s: .08 }); t.hit(ax / (far || 1), az / (far || 1), e); }
        }
        else if (dist < 1.5) { e.yaw += turn(e.yaw, Math.atan2(-dx, -dz)) * Math.min(1, dt * 10); sp = 3; } else if (w > (e.going ? .5 : 1.7)) { e.going = true; e.yaw += turn(e.yaw, Math.atan2(tx, tz)) * Math.min(1, dt * 10); sp = Math.min(w > 5 ? 8 : 6.4, w * 2.6 + .8); } else { e.going = false; e.yaw += turn(e.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 5); }
      }
      else if (k.person && e.follow && dist > 3) { e.yaw += turn(e.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 7); sp = d > 8 ? 5.4 : 3.6; if (dist > 26 && p.ground) { const bx = p.x + Math.sin(p.yaw) * 2, bz = p.z + Math.cos(p.yaw) * 2, by = Math.floor(p.y); if (!J.SOLID[W.get(Math.floor(bx), by, Math.floor(bz))] && !J.SOLID[W.get(Math.floor(bx), by + 1, Math.floor(bz))]) { e.x = bx; e.y = p.y + .1; e.z = bz; e.vy = 0; } } }
      else if (k.person && dist < 4) { e.yaw += turn(e.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 5); }
      else if (e.scare > 0) { e.scare -= dt; sp = k.sp * 2; if (e.think <= 0) { e.think = .7; e.aim = R() * 6.28; } e.yaw += turn(e.yaw, e.aim || 0) * dt * 7; }
      else { if (e.think <= 0) { e.think = 2 + R() * 5; e.go = R() < .5; e.aim = R() * 6.28; if (R() < .15 && dist < 20) G.sound(e.kind, e); } if (e.go) { sp = k.sp * .7; e.yaw += turn(e.yaw, e.aim) * dt * 3; const ax = Math.floor(e.x + Math.sin(e.yaw) * .9), az = Math.floor(e.z + Math.cos(e.yaw) * .9), y = Math.floor(e.y); if (!J.SOLID[W.get(ax, y - 1, az)] && !J.SOLID[W.get(ax, y - 2, az)] && !J.SOLID[W.get(ax, y - 3, az)] && !J.SOLID[W.get(ax, y, az)]) { e.go = false; sp = 0; } } }
      gx = Math.sin(e.yaw) * sp; gz = Math.cos(e.yaw) * sp;
    }
    if (e.rest > 0) e.rest -= dt; const speed = Math.hypot(gx, gz); if (e.hurt < .3) { const f = Math.min(1, dt * (e.ground ? 10 : 3)); e.vx += (gx - e.vx) * f; e.vz += (gz - e.vz) * f; }
    const here = W.get(Math.floor(e.x), Math.floor(e.y + .4), Math.floor(e.z)), wet = here === K.water; if (wet) e.vy = Math.min(e.vy + 26 * dt, 1.6); if (here === K.lava) G.hitMob(e, 4, 0, 0, true);
    if (e.kind === 'bobbin' && e.ground && speed > .1) e.vy = 3.6; const hx = e.x, hz = e.z; G.move(e, dt, k.climb && e.block && speed > .2 ? 1 : 0, k.light ? .55 : 1); const done = Math.hypot(e.x - hx, e.z - hz); e.walk += done * 5;
    if (e.block && speed > .2) { if (k.climb) e.vy = 2.6; else if (e.ground || wet) e.vy = 7.6; }
    if (e.fell > 3.5 && !k.light) G.hitMob(e, e.fell - 3 | 0, 0, 0, true); e.fell = 0;
    if (k.sun && sky > 11 && !wet) { if (e.age % .3 < dt) G.puff(e.x, e.y + R() * e.h, e.z, 'smoke'); e.burn = (e.burn || 0) + dt; if (e.burn > 1.2) { e.burn = 0; G.hitMob(e, 3, 0, 0, true); } }
    if (e.kind === 'bobbin' && !e.baby && R() < dt / 420) { G.drop(e.x, e.y + .3, e.z, K.egg, 1); G.sound('pop', e); } if (e.bare && R() < dt / 90) { const x = Math.floor(e.x), y = Math.floor(e.y - .5), z = Math.floor(e.z); if (W.get(x, y, z) === K.grass) { e.bare = false; W.set(x, y, z, K.dirt); } }
    if (e.y < -5) e.gone = true; if (dist > 90 && !e.tame || k.foe && dist > 45 && R() < dt / 12) e.gone = true;
  };
  const turn = (a, b) => { let d = (b - a) % 6.2832; if (d > 3.1416) d -= 6.2832; if (d < -3.1416) d += 6.2832; return d; };
  /** New creatures: friendly ones on grass in the light, night ones where it is dark. */
  J.ME = { size: .92, skin: [.91, .7, .55], hair: [.17, .14, .125], top: [.94, .54, .24], leg: [.21, .31, .48], cut: 'short' };
  if (J.JAC) J.ME = { size: 1, skin: [.93, .73, .56], hair: [.13, .11, .11], top: [.16, .3, .58], leg: [.2, .21, .25], cut: 'short' };
  /** What a friendly animal gives when it is fed: nobody has to be hurt for leather or feathers. */
  J.present = { trundle: [K.brown_mushroom, 1], mossback: [K.leather, 1], fluff: [K.white_wool, 1], bobbin: [K.feather, 1] };
  J.spawn = function (G) {
    const p = G.p, W = G.W, near = G.ents.filter(e => e.t === 'mob' && !KIND[e.kind].person), foes = near.filter(e => KIND[e.kind].foe).length, kind = near.length - foes, a = R() * 6.28, r = 22 + R() * 34, x = Math.floor(p.x + Math.cos(a) * r), z = Math.floor(p.z + Math.sin(a) * r); if (!W.loaded(x, z)) return; if (W.areaAt(x, z, 4)) return;
    if (kind < (R() < .2 ? 14 : 13) && R() < .275) { for (let y = J.CH - 2; y > 40; y--) { const g = W.get(x, y, z); if (!g || !J.SOLID[g]) continue; if ((g === K.grass || g === K.snowy_grass) && !J.SOLID[W.get(x, y + 1, z)] && W.light(x, y + 1, z) > 140 && G.day > .4) { const k = ['trundle', 'mossback', 'fluff', 'bobbin'][R() * 4 | 0], n = ri(2, 3); for (let i = 0; i < n; i++) G.ents.push(J.newMob(k, x + .5 + R() * 1.5 - .75, y + 1.1, z + .5 + R() * 1.5 - .75)); } break; } }
    if (p.free || G.calm || J.peace || foes >= 14) return; const y0 = Math.max(4, Math.floor(p.y) - 24) + (R() * 48 | 0); for (let y = y0; y > y0 - 12 && y > 3; y--) { if (!J.OPAQ[W.get(x, y - 1, z)] || W.get(x, y, z) || W.get(x, y + 1, z)) continue; const l = W.light(x, y, z); if ((l & 15) > 2 || (l >> 4) * G.day > 4) return; const q = R(); G.ents.push(J.newMob(q < .4 ? 'mud' : q < .65 ? 'thorn' : q < .85 ? 'glim' : 'fizz', x + .5, y + .01, z + .5)); return; }
  };

  /* ---------- looks ---------- */
  J.drawMob = function (B, e, X, Y, Z, s, l, time) {
    const m = new Pose().t(e.x - X, e.y - Y, e.z - Z).ry(e.yaw), c = e.hurt > 0 || e.dead ? [1, .45, .45] : e.fuse && Math.sin(e.fuse * 22) > 0 ? [1.7, 1.7, 1.7] : [1, 1, 1], sw = Math.sin(e.walk) * Math.min(1, Math.hypot(e.vx, e.vz) * .5); if (e.tilt) m.rx(e.tilt[0]).rz(e.tilt[1]); if (e.dead) m.rz(Math.min(1.5, e.dead * 3)); if (e.baby > 0) m.s(.55);
    const b = (q, x, y, z, w, h, d, t) => B.box(q, (x - w / 2) / 16, y / 16, (z - d / 2) / 16, (x + w / 2) / 16, (y + h) / 16, (z + d / 2) / 16, t, c, s, l), leg = (x, y, z, w, a, t) => b(m.c().t(x / 16, y / 16, z / 16).rx(a), 0, -y, 0, w, y, w, t), F = (f, t) => [t, t, t, t, f, t];
    const me = J.PEOPLE[e.kind] || e.looks; if (me) {
      const mm = m.s(me.size).c(), thin = me.slim || 1; m.s(thin, 1, thin); const q = (o, x, y, z, w, h, d, col) => B.box(o, (x - w / 2) / 16, y / 16, (z - d / 2) / 16, (x + w / 2) / 16, (y + h) / 16, (z + d / 2) / 16, 'white', col, s, l), dk = v => v.map(n => n * .7), H = me.hair, still = Math.sin(time * 1.6 + me.size * 40) * .03;
      for (const k of [-1, 1]) { const g = m.c().t(k * 2.1 / 16, 11.5 / 16, 0).rx(sw * k); q(g, 0, -10, 0, 3.8, 10, 4, me.bare || me.leg); q(g, 0, -11.5, .4, 4, 2.2, 5, me.boots || (me.dress ? [.95, .4, .6] : [.2, .17, .16])); const a = m.c().t(k * 5.6 / 16, 20.5 / 16, 0).rx(-sw * k).rz(k * (.05 + still)); q(a, 0, -4, 0, 3, 4.5, 3.6, me.top); q(a, 0, -9.5, 0, 2.6, 5.6, 3, me.skin); }
      q(m, 0, 11, 0, 8, 10, 4.4, me.top); if (!me.trim) { q(m, 2, 16.2, 0, 2, 2, 4.6, dk(me.top)); q(m, 0, 12, 0, .5, 8, 4.6, dk(me.top)); q(m, 0, 19.4, 0, 2.6, 1.7, 4.65, me.skin); } q(m, 0, 11, 0, 8.2, 1, 4.6, dk(me.leg)); q(m, 0, 20, 0, 4, 1.2, 4.6, dk(me.top)); if (me.skirt) { q(m, 0, 7, 0, 9.6, 3, 6.4, me.leg); q(m, 0, 10, 0, 8.8, 2, 5.4, me.leg); if (me.dress) { q(m, 0, 4.6, 0, 10.6, 2.6, 7.4, me.leg); q(m, 0, 4.2, 0, 10.9, .7, 7.7, [1, .93, .97]); q(m, 0, 11.6, 0, 8.4, 1.2, 4.8, [1, .93, .97]); } } if (me.trim) { for (const k of [-1, 1]) q(m.c().t(k * 2.1 / 16, 11.5 / 16, 0).rx(sw * k), 0, -3.6, 0, 4.2, 4, 4.4, me.leg); q(m, 0, 16, 0, 8.2, 1.2, 4.6, me.trim); q(m, 0, 14, 0, 8.2, .8, 4.6, [.97, .97, .98]); }
      const o = mm.t(0, 21 / 16, 0).ry(Math.sin(time * .7 + me.size * 30) * .15); q(o, 0, 0, 0, 7.4, 7.4, 7, me.skin); q(o, 0, 6, -.2, 8, 2.4, 7.8, H); q(o, 0, 2.6, -3.5, 7.8, 4.6, 1.2, H); for (const k of [-1, 1]) { q(o, k * 3.7, 3.6, -.8, .8, 3.4, 5.4, H); { const shut = (time * .9 + me.size * 53) % 4 < .13; if (shut) q(o, k * 1.8, 3.2, 3.45, 1.9, .35, .3, dk(me.skin)); else { q(o, k * 1.8, 2.9, 3.42, 2, 1.7, .28, [.97, .97, .98]); q(o, k * 1.55, 2.9, 3.46, 1, 1.7, .3, [.16, .1, .08]); q(o, k * 1.55, 4, 3.5, .45, .45, .3, [.9, .92, .95]); } q(o, k * 1.85, 5, 3.46, 2.2, .45, .3, H); q(o, k * 3.75, 2.4, .2, .5, 1.8, 1.5, dk(me.skin).map((v, i) => (v + me.skin[i]) / 2)); } if (me.specs) { q(o, k * 1.7, 4.7, 3.7, 2.6, .35, .3, [.1, .1, .12]); q(o, k * 1.7, 2.4, 3.7, 2.6, .35, .3, [.1, .1, .12]); q(o, k * 3, 2.4, 3.7, .35, 2.6, .3, [.1, .1, .12]); } }
      q(o, 0, 5.4, 3.3, 7.6, 1, .8, H); if (me.hat) { q(o, 0, 5, 0, 8.7, 3.9, 8.5, me.hat); q(o, 0, 2, -1, 9.2, 5, 7.6, me.hat); } q(o, 0, 1.3, 3.45, 2, .5, .3, [.72, .36, .33]); q(o, 0, 2.2, 3.5, .9, .8, .5, dk(me.skin).map((v, i) => v * .4 + me.skin[i] * .6));
      if (me.cut === 'long') { q(o, 0, -4, -3.3, 7.8, 9, 1.6, H); for (const k of [-1, 1]) q(o, k * 3.8, -2.5, -1.8, 1, 8, 3, H); } if (me.cut === 'tail') { q(o, 0, 5, -4.6, 2.6, 2.4, 1.8, me.top); q(o, 0, -2.5, -5.2, 2.2, 8, 1.8, H); } if (me.cut === 'pony') { q(o, 0, 5.6, -4.4, 2.4, 2.4, 1.4, me.trim); const t = o.c().t(0, 7 / 16, -5 / 16).rx(-.3 + Math.abs(sw) * -.35).rz(Math.sin(e.walk) * .12); q(t, 0, -4, -.6, 2.6, 4.6, 2.2, H); q(t, 0, -8, -.4, 2, 4.4, 1.8, H); q(t, 0, -9.6, -.2, 1.2, 1.8, 1.2, H); } if (me.cut === 'two') for (const k of [-1, 1]) { q(o, k * 4.5, 3.4, -1, 1.4, 1.4, 1.8, [.9, .35, .45]); q(o, k * 5, -1.6, -1, 1.8, 5.2, 2, H); }
      return;
    }
    switch (e.kind) {
      case 'trundle': [-5, 0, 5].forEach((z, i) => { leg(-4, 4, z, 3, i % 2 ? sw : -sw, 'm_trundle'); leg(4, 4, z, 3, i % 2 ? -sw : sw, 'm_trundle'); }); b(m, 0, 3.5, 0, 13, 9, 14, 'm_trundle'); b(m, 0, 12.5, 0, 10, 2, 11, 'm_trundle'); b(m, 0, 5, 8, 8, 8, 3, F('f_trundle', 'm_trundle')); b(m, 0, 8, -8, 3, 3, 3, 'm_trundle'); break;
      case 'mossback': [[-4, 6], [4, 6], [-4, -6], [4, -6]].forEach(([x, z], i) => leg(x, 8, z, 4, i === 0 || i === 3 ? sw : -sw, 'm_mossback')); b(m, 0, 7, 0, 12, 10, 18, 'm_mossback'); b(m, 0, 17, 0, 13, 3, 16, 'm_moss'); b(m, -2, 20, -3, 4, 2, 5, 'm_moss'); b(m, 0, 9, 11.5, 8, 8, 6, F('f_mossback', 'm_mossback')); break;
      case 'fluff': [[-3, 5], [3, 5], [-3, -5], [3, -5]].forEach(([x, z], i) => leg(x, 7, z, 3, i === 0 || i === 3 ? sw : -sw, 'm_fluffskin')); if (e.bare) b(m, 0, 6, 0, 8, 7, 13, 'm_fluffskin'); else { b(m, 0, 5.5, 0, 13, 11, 15, 'm_fluff'); b(m, 0, 16.5, -1, 9, 2, 10, 'm_fluff'); } b(m, 0, 10, 10, 7, 7, 6, F('f_fluff', 'm_fluffskin')); b(m.c().t(0, 17 / 16, 10.5 / 16).rx(.35), 0, 0, 0, 2, 7, 2, 'm_horn'); break;
      case 'bobbin': { const q = e.ground ? 1 : 1.12; m.s(1, q, 1); b(m, -2, 0, 0, 2, 2, 3, 'm_beak'); b(m, 2, 0, 0, 2, 2, 3, 'm_beak'); b(m, 0, 1.5, 0, 8, 8, 8, F('f_bobbin', 'm_bobbin')); b(m, 0, 4, 5, 3, 2, 2, 'm_beak'); b(m.c().t(4 / 16, 6 / 16, 0).rz(e.ground ? 0 : .9), .5, -3, 0, 1, 4, 5, 'm_bobbin'); b(m.c().t(-4 / 16, 6 / 16, 0).rz(e.ground ? 0 : -.9), -.5, -3, 0, 1, 4, 5, 'm_bobbin'); b(m, 0, 9.5, -1, 1, 3, 2, 'm_beak'); break; }
      case 'mud': { const q = 1 + Math.sin(e.walk * .8) * .06; m.s(1 / q, q, 1 / q); b(m, 0, 0, 0, 13, 5, 12, 'm_mud'); b(m, 0, 5, 0, 11, 8, 10, 'm_mud'); b(m, 0, 13, 0, 9, 9, 9, F('f_mud', 'm_mud')); for (const x of [-7, 7]) b(m.c().t(x / 16, 12 / 16, 0).rx(-1.2 + sw * .3), 0, -9, 0, 3, 10, 3, 'm_mud'); break; }
      case 'thorn': { [[-3, 2], [3, 2], [0, -3]].forEach(([x, z], i) => leg(x, 4, z, 2, i % 2 ? sw : -sw, 'm_spike')); b(m, 0, 3, 0, 12, 12, 11, F('f_thorn', 'm_thorn')); for (const [x, y, z, w, h, d] of [[-7, 8, 0, 3, 2, 2], [7, 8, 0, 3, 2, 2], [0, 15, 0, 2, 4, 2], [-4, 15, 3, 2, 3, 2], [4, 15, -3, 2, 3, 2], [0, 8, -7, 2, 2, 4], [-7, 12, -3, 3, 2, 2], [7, 12, 3, 3, 2, 2]]) b(m, x, y, z, w, h, d, 'm_spike'); break; }
      case 'fizz': { const q = 1 + e.fuse * .18; m.s(q); [[-2, 0], [2, 0]].forEach(([x, z], i) => leg(x, 3, z, 3, i ? sw : -sw, 'm_fizz')); b(m, 0, 3, 0, 8, 12, 8, F('f_fizz', 'm_fizz')); b(m, 0, 15, 0, 12, 4, 12, 'm_fizzcap'); b(m, 0, 19, 0, 6, 2, 6, 'm_fizzcap'); break; }
      case 'glim': { l = 1; m.t(0, .25 + Math.sin(time * 3 + e.walk) * .06, 0); b(m, 0, 0, 0, 8, 8, 8, F('f_glim', 'm_glim')); const a = Math.sin(time * 9) * .5; b(m.c().t(4 / 16, 5 / 16, 0).rz(a), 4, 0, -1, 8, 1, 6, 'm_glim'); b(m.c().t(-4 / 16, 5 / 16, 0).rz(-a), -4, 0, -1, 8, 1, 6, 'm_glim'); [-2, 0, 2].forEach((x, i) => b(m.c().t(x / 16, 0, 0).rx(Math.sin(time * 5 + i) * .3), 0, -5, 0, 1, 5, 1, 'm_glim')); break; }
    }
  };
})(window.JM);
