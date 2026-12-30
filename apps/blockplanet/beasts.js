'use strict';
/* Joshua's Block Planet — more creatures for both worlds, after his wish of 30 Dec 2026: goats, foxes, pandas, polar bears and turtles by day;
 * zombies, skeletons, spiders and jellies in the dark. Our own looks. Wild farm and forest animals are food (J.prey in life.js);
 * animals that are rare in the real world are protected (safe) and can only be fed. */
(function (J) {
  const { K, KIND } = J, R = Math.random, ri = (a, b) => a + (R() * (b - a + 1) | 0);
  Object.assign(KIND, {
    goat: { name: 'Goat', hp: 10, w: .8, h: 1.2, sp: 1.6, food: K.wheat, drop: () => [[K.mutton, ri(1, 2)], [K.leather, ri(0, 1)]] },
    fox: { name: 'Fox', hp: 8, w: .6, h: .8, sp: 2, food: K.apple, light: true, safe: true, drop: () => [] },
    panda: { name: 'Panda', hp: 20, w: 1.1, h: 1.25, sp: .9, food: K.sugar_cane, safe: true, drop: () => [] },
    pbear: { name: 'Polar Bear', hp: 30, w: 1.2, h: 1.4, sp: 1.2, food: K.fish, safe: true, drop: () => [] },
    turtle: { name: 'Turtle', hp: 20, w: .95, h: .5, sp: .5, food: K.seeds, safe: true, drop: () => [] },
    zombie: { name: 'Zombie', hp: 20, w: .6, h: 1.85, sp: 1.8, foe: true, dmg: 3, sun: true, drop: () => [[K.rotten_flesh, ri(0, 2)], [K.iron_ingot, R() < .12 ? 1 : 0]] },
    zkid: { name: 'Little Zombie', hp: 10, w: .45, h: 1.05, sp: 3, foe: true, dmg: 2, sun: true, drop: () => [[K.rotten_flesh, ri(0, 1)]] },
    skeleton: { name: 'Skeleton', hp: 16, w: .6, h: 1.85, sp: 1.8, foe: true, dmg: 2, far: true, sun: true, drop: () => [[K.bone, ri(0, 2)], [K.arrow, ri(0, 2)]] },
    spider: { name: 'Spider', hp: 14, w: 1.15, h: .75, sp: 2.4, foe: true, calm: true, dmg: 2, climb: true, light: true, drop: () => [[K.string, ri(0, 2)]] },
    jelly: { name: 'Jelly', hp: 12, w: 1.1, h: 1.05, sp: 1.9, foe: true, dmg: 2, light: true, hop: true, split: 'jellybit', drop: () => [[K.clay_ball, ri(0, 1)]] },
    jellybit: { name: 'Little Jelly', hp: 3, w: .5, h: .5, sp: 2, foe: true, dmg: 1, light: true, hop: true, drop: () => [[K.clay_ball, ri(0, 1)]] },
  });
  Object.assign(J.present, { goat: [K.white_wool, 1], fox: [K.brown_mushroom, 1], panda: [K.sugar_cane, 1], pbear: [K.fish, 1], turtle: [K.clay_ball, 1] });
  /** Which night creature comes: the well-known ones are more than half. */
  J.night = () => { const q = R(); return q < .24 ? 'zombie' : q < .31 ? 'zkid' : q < .45 ? 'skeleton' : q < .57 ? 'spider' : q < .66 ? 'jelly' : q < .76 ? 'mud' : q < .84 ? 'thorn' : q < .92 ? 'glim' : 'fizz'; };
  /** Animals by land: grass, snow or beach. */
  J.herd = land => { const L = land === 'snow' ? ['fluff', 'rabbit', 'deer', 'fox', 'goat', 'pbear', 'pbear'] : land === 'sand' ? ['turtle'] : ['mossback', 'mossback', 'mossback', 'fluff', 'fluff', 'fluff', 'trundle', 'trundle', 'bobbin', 'bobbin', 'goat', 'goat', 'rabbit', 'deer', 'boar', 'duck', 'fox', 'panda']; return L[R() * L.length | 0]; };
  /* ---------- looks: b(pose, x, y, z, w, h, d, texture) in sixteenths of a block, z is forward ---------- */
  const four = (leg, x, z, y, w, sw, t) => [[-x, z], [x, z], [-x, -z], [x, -z]].forEach(([a, c], i) => leg(a, y, c, w, i === 0 || i === 3 ? sw : -sw, t));
  const LOOK = {
    mossback(m, b, leg, F, sw) {   // Cow
      four(leg, 3.6, 6, 8, 4, sw, 'm_cow'); b(m, 0, 7.5, 0, 11, 10, 18, 'm_cow'); b(m, 0, 6.6, -4, 5, 1.4, 5, 'm_snout'); b(m, 0, 12, 11.5, 8, 8, 6.5, F('f_cow', 'm_cow')); b(m, 0, 11.6, 14.6, 6, 3.6, 1.6, F('f_snout', 'm_snout'));
      for (const x of [-1, 1]) { b(m, x * 5.2, 17, 11, 2.6, 1.6, 1.4, 'm_cow'); b(m, x * 3.2, 19.6, 11, 1.3, 2.6, 1.3, 'm_antler'); } b(m.c().t(0, 16.6 / 16, -9.2 / 16).rx(.12 + sw * .1), 0, -9, 0, 1.2, 9, 1.2, 'm_cow'); b(m, 0, 6.4, -9.6, 2, 2.4, 2, 'm_pupd');
    },
    fluff(m, b, leg, F, sw, e) {   // Sheep
      four(leg, 3, 5, 7, 3, sw, 'm_sheepskin'); if (e.bare) b(m, 0, 6, 0, 8, 7.5, 14, 'm_sheepskin'); else { b(m, 0, 5.5, 0, 12.5, 11, 16, 'm_wool'); b(m, 0, 16.4, -.6, 9.5, 1.6, 12, 'm_wool'); four((a, y, c, w) => b(m, a, 3.6, c, w + 1.6, 3, w + 1.6, 'm_wool'), 3, 5, 0, 3, 0, ''); }
      b(m, 0, 11.6, 10.4, 6.4, 7, 6.4, F('f_sheep', 'm_sheepskin')); if (!e.bare) b(m, 0, 17.4, 9.4, 7.4, 2.8, 5.4, 'm_wool'); for (const x of [-1, 1]) b(m.c().t(x * 3.4 / 16, 16.6 / 16, 9.6 / 16).rz(x * -.35), x * 1.4, -1, 0, 3.2, 1.6, 1.6, 'm_sheepskin');
    },
    trundle(m, b, leg, F, sw) {   // Pig
      four(leg, 3, 5, 5.5, 3.6, sw, 'm_pig'); b(m, 0, 5, 0, 10.5, 9, 15, 'm_pig'); b(m, 0, 7, 9.6, 8.4, 8, 6.6, F('f_pig', 'm_pig')); b(m, 0, 8, 13.4, 4.4, 3, 1.4, F('f_pigsnout', 'm_snout'));
      for (const x of [-1, 1]) b(m.c().t(x * 3 / 16, 14.8 / 16, 9.4 / 16).rx(.35), 0, 0, 0, 2.4, 2.4, .9, 'm_snout'); b(m, .8, 10.4, -8.2, 1, 2.4, 1.4, 'm_snout'); b(m, -.4, 12, -8.4, 2, 1, 1, 'm_snout');
    },
    bobbin(m, b, leg, F, sw, e) {   // Chicken
      for (const x of [-1.6, 1.6]) { leg(x, 4.4, 0, 1, x > 0 ? sw : -sw, 'm_bill'); b(m, x, 0, .9, 2.2, .7, 2.8, 'm_bill'); } b(m, 0, 4, -.4, 6, 6, 8, 'm_hen'); b(m.c().t(0, 8 / 16, -4 / 16).rx(-.5), 0, 0, 0, 4, 4, 2, 'm_hen'); b(m, 0, 8.4, 3.6, 4, 6, 3.4, F('f_hen', 'm_hen')); b(m, 0, 10.6, 5.9, 2.4, 1.4, 1.8, 'm_bill'); b(m, 0, 9, 5.6, 1.2, 1.8, 1, 'm_comb'); b(m, 0, 14.2, 3.6, 1, 1.6, 3, 'm_comb');
      const a = e.ground ? 0 : .9; for (const x of [-1, 1]) b(m.c().t(x * 3 / 16, 9.6 / 16, 0).rz(x * (.06 + a)), x * .5, -4.4, -.4, 1, 4.4, 6, 'm_hen');
    },
    goat(m, b, leg, F, sw) { four(leg, 2.8, 5, 8, 2.6, sw, 'm_goat'); b(m, 0, 7.6, 0, 8.6, 8, 14, 'm_goat'); b(m, 0, 15, -.4, 7, 1.4, 11, 'm_wool'); b(m.c().t(0, 12 / 16, 6 / 16).rx(.4), 0, 0, 0, 4, 6, 4, 'm_goat'); b(m, 0, 15, 10.2, 5, 5.4, 7, F('f_goat', 'm_goat')); b(m, 0, 12.2, 12.4, 1.8, 3, 1.4, 'm_wool'); for (const x of [-1, 1]) { b(m.c().t(x * 1.5 / 16, 20 / 16, 9.4 / 16).rx(-.6), 0, 0, 0, 1.3, 5.6, 1.5, 'm_antler'); b(m, x * 3.6, 17.6, 9, 2.6, 1.2, 1.4, 'm_goat'); } b(m, 0, 14, -7.8, 1.8, 3, 1.4, 'm_wool'); },
    fox(m, b, leg, F, sw, e, time) { four(leg, 1.7, 3.6, 4.4, 1.7, sw, 'm_pupd'); b(m, 0, 4, 0, 5.4, 5, 10, 'm_fox'); b(m, 0, 3.8, 1, 3.8, 1, 7, 'm_wool'); b(m, 0, 6, 7, 6.4, 5.4, 5, F('f_fox', 'm_fox')); b(m, 0, 6.2, 10.4, 2.6, 2.2, 2.6, 'm_wool'); b(m, 0, 7.6, 11.6, 1, .9, .6, 'm_nose'); for (const x of [-1, 1]) b(m, x * 2.2, 11.2, 6.4, 1.8, 2.4, 1, 'm_pupd'); const q = m.c().t(0, 7 / 16, -4.6 / 16).ry(Math.sin(time * 2 + e.walk) * .25).rx(-.25); b(q, 0, -1.6, -4, 3.4, 3.4, 7, 'm_fox'); b(q, 0, -1.3, -8.4, 2.8, 2.8, 2.4, 'm_wool'); },
    panda(m, b, leg, F, sw) { four(leg, 4.4, 5.4, 6, 5, sw, 'm_ink'); b(m, 0, 5, -1.4, 14, 11.6, 13, 'm_bear'); b(m, 0, 5.2, 6.2, 14.2, 11, 4, 'm_ink'); b(m, 0, 9, 11, 11, 9.6, 7.4, F('f_panda', 'm_bear')); b(m, 0, 9.6, 15, 4.4, 3.2, 1.4, 'm_bear'); b(m, 0, 11.6, 15.7, 1.8, 1.2, .6, 'm_nose'); for (const x of [-1, 1]) b(m, x * 4.4, 17.6, 10, 3.4, 3, 2, 'm_ink'); },
    pbear(m, b, leg, F, sw) { four(leg, 4, 6.6, 8, 4.6, sw, 'm_bear'); b(m, 0, 7, -1, 12.6, 11, 19, 'm_bear'); b(m, 0, 11.4, 12, 8, 7.6, 7, F('f_pbear', 'm_bear')); b(m, 0, 11.6, 16.4, 4.6, 4, 3, 'm_bear'); b(m, 0, 14.4, 18, 2, 1.3, .6, 'm_nose'); for (const x of [-1, 1]) b(m, x * 3.4, 18.4, 10.6, 2.2, 2, 1.4, 'm_bear'); },
    turtle(m, b, leg, F, sw) { for (const [x, z, k] of [[-5.4, 4, 1], [5.4, 4, -1], [-4.6, -5, -1], [4.6, -5, 1]]) b(m.c().t(x / 16, 1 / 16, z / 16).ry(sw * k * .5), Math.sign(x) * 1.4, 0, 0, 5, 1.4, 3, 'm_turtle'); b(m, 0, 1, 0, 11.6, 2, 13.6, 'm_turtle'); b(m, 0, 2.6, 0, 12, 2.6, 14, 'm_shell'); b(m, 0, 5.2, 0, 8.6, 1.6, 10, 'm_shell'); b(m, 0, 1.8, 9, 4, 3.6, 4.6, F('f_turtle', 'm_turtle')); },
    zombie(m, b, leg, F, sw, e, time) { for (const k of [-1, 1]) leg(k * 2.1, 11.4, 0, 3.9, sw * k, k < 0 ? 'm_zshort' : 'm_zshort'); for (const k of [-1, 1]) b(m.c().t(k * 2.1 / 16, 11.4 / 16, 0).rx(sw * k), 0, -11.5, .2, 4, 5.4, 4.2, 'm_zombie'); b(m, 0, 11, 0, 8, 10.4, 4.4, 'm_zshirt'); b(m, -2.2, 11.4, 2.1, 2, 2.6, .4, 'm_zombie');
      for (const k of [-1, 1]) { const a = m.c().t(k * 5.6 / 16, 20 / 16, 0).rx((k < 0 ? -1.45 : -1.05) + Math.sin(time * 2 + k + e.walk * .3) * .1); b(a, 0, -4.4, 0, 3.4, 4.8, 3.8, 'm_zshirt'); b(a, 0, -10.4, 0, 3, 6.2, 3.2, 'm_zombie'); } const h = m.c().t(0, 21.2 / 16, 0).rz(.12 + Math.sin(time * 1.4) * .05); b(h, 0, 0, .2, 7.6, 7.6, 7.4, F('f_zombie', 'm_zombie')); b(h, 0, 6.6, -.6, 7.9, 1.6, 6.6, 'm_zhair'); },
    skeleton(m, b, leg, F, sw) { for (const k of [-1, 1]) leg(k * 2, 11.4, 0, 1.7, sw * k, 'm_bone'); b(m, 0, 11, 0, 6, 1.8, 3, 'm_bone'); b(m, 0, 12.6, -.4, 1.4, 8, 1.4, 'm_bone'); for (const y of [14.2, 16.4, 18.6]) b(m, 0, y, .2, 6.6, 1.1, 3.6, 'm_bone'); b(m, 0, 20, 0, 7, 1.5, 4, 'm_scarf'); b(m, 2, 14.6, 2.1, 1.8, 5.6, .6, 'm_scarf');
      for (const k of [-1, 1]) b(m.c().t(k * 4.4 / 16, 19.6 / 16, 0).rx(k > 0 ? -1.4 : -1 + sw * .2), 0, -9.6, 0, 1.5, 9.8, 1.5, 'm_bone'); const w = m.c().t(4.4 / 16, 18.4 / 16, 9.8 / 16); b(w, 0, -1, 0, 1, 3, 1, 'm_pupd'); b(w.c().rx(-.35), 0, 1.4, 0, 1, 5, 1, 'm_pupd'); b(w.c().rx(.35), 0, -5.4, 0, 1, 5, 1, 'm_pupd'); b(m, 0, 21.4, 0, 7, 7, 7, F('f_skeleton', 'm_bone')); },
    spider(m, b, leg, F, sw) { b(m, 0, 4.4, -6.4, 10, 7.4, 10.6, 'm_spider'); b(m, 0, 11.4, -6.4, 3, .8, 8, 'm_spidey'); b(m, 0, 4.8, .6, 6, 5, 5, 'm_spider'); b(m, 0, 4.4, 5.8, 7.4, 6, 6, F('f_spider', 'm_spider')); for (const x of [-1, 1]) { b(m, x * 1.6, 3.4, 9, 1, 1.8, 1, 'm_bone'); for (let i = 0; i < 4; i++) { const q = m.c().t(x * 2.8 / 16, 7 / 16, (3 - i * 2) / 16).ry(x * (-.55 + i * .37) + sw * .3 * (i % 2 ? 1 : -1)); b(q.c().rz(x * .45), x * 3.6, 0, 0, 7.4, 1.2, 1.2, 'm_spider'); b(q.c().t(x * 6.6 / 16, 3.4 / 16, 0).rz(x * -.85), x * 5, -.4, 0, 10, 1.1, 1.1, 'm_spider'); } } },
    jelly(m, b, leg, F, sw, e, time) { const q = e.ground ? 1 - Math.abs(Math.sin(time * 4 + e.x)) * .07 : 1.14; m.s(1 / Math.sqrt(q), q, 1 / Math.sqrt(q)); b(m, 0, 0, 0, 16, 13, 16, F('f_jelly', 'm_jelly')); b(m, 0, 13, 0, 12, 3, 12, 'm_jelly'); b(m, -3, 16, 0, 3, 1, 3, 'm_wool'); },
  };
  LOOK.zkid = (m, ...a) => { m.s(.57); LOOK.zombie(m, ...a); }; LOOK.jellybit = (m, ...a) => { m.s(.46); LOOK.jelly(m, ...a); };
  Object.keys(LOOK).forEach(k => { KIND[k].draw = LOOK[k]; });
})(window.JM);
