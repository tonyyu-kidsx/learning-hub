'use strict';
/* How the world feels: steps, wind, leaves, fireflies, the hand that follows a moment later, windows made of the game's own wood and stone. */
(function (J) {
  const R = Math.random, F = Math.floor, K = J.K, feel = J.feel = {}; let A = null;
  feel.on = tools => { A = tools; };
  /** The game's own pictures become the material of every window and button. */
  feel.skin = () => {
    const s = document.documentElement.style, img = (id, f, mul, name) => { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); g.drawImage(J.pic(J.blocks[id].tex[f]), 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = mul; g.fillRect(0, 0, 16, 16); s.setProperty(name, `url(${c.toDataURL()})`); };
    img(K.spruce_planks, 0, '#8d8178', '--wood'); img(K.stone, 0, '#c9c4bd', '--stone'); img(K.stone, 0, '#dfe8f5', '--stone2'); img(K.oak_planks, 0, '#f3e6d2', '--oak');
    document.querySelectorAll('#modeB button').forEach(b => { const id = { skates: K.skates, bike: K.bike }[b.dataset.m], t = b.textContent, m = /^(.*?) \((.)\)$/.exec(t); if (!m) return; b.textContent = ''; const i = document.createElement('i'); if (id) i.style.backgroundImage = `url(${J.icon(id)})`; else i.className = b.dataset.m === 'dragon' ? J.JAC ? 'prop' : 'drake' : 'rail'; if (b.dataset.m === 'dragon') { b.hidden = false; if (J.JAC) m[1] = 'Fly'; } const k = document.createElement('kbd'); k.textContent = m[2]; const n = document.createElement('span'); n.textContent = m[1]; b.append(i, n, k); b.setAttribute('aria-label', m[1]); });
  };
  /** Steps: every ground has its own sound, left and right foot by turns. */
  let gone = 0, foot = 1, air = 0;
  feel.step = (G, went, under, slow, sprint, kind) => { if (!kind || G.train) return; if (G.ride === 'bike') { gone += went; if (gone > .55) { gone = 0; J.snd.play('tick', .5); } return; } if (G.ride || slow) return; gone += went; if (gone < (sprint ? 2.05 : 1.62)) return; gone = 0; foot = -foot; J.snd.step(kind, sprint ? .42 : .3, foot * .22); };
  const leafy = id => id === K.oak_leaves || id === K.birch_leaves || id === K.spruce_leaves;
  /** Small life in the air around you. */
  feel.tick = (G, dt) => {
    const p = G.p, W = G.W; if (G.train || G.wetEye) return; air -= dt; if (air > 0) return; air = .12;
    const x = F(p.x) + F((R() - .5) * 22), z = F(p.z) + F((R() - .5) * 22), y = F(p.y) + F(R() * 11) - 1, id = W.get(x, y, z);
    if (leafy(id) && !W.get(x, y - 1, z)) A.puff(x + R(), y - .05, z + R(), 'white', { lay: J.texOf(id, 0, 4), u: R() * .8, v: R() * .8, uw: .19, s: .055, col: [J.GREEN[0] * 1.3, J.GREEN[1] * 1.2, J.GREEN[2] * 1.2], vx: .35 + R() * .3, vy: -.35, vz: (R() - .5) * .5, g: .25, life: 3.4 });
    const sky = W.light(x, F(p.y) + 1, z) >> 4; if (!id && sky > 11 && !(G.rain > .1)) {
      if (G.day > .6 && R() < .5) A.puff(x + R(), p.y + .4 + R() * 3, z + R(), 'white', { col: [1, .97, .8], s: .012, g: 0, vx: .1, vy: .04, vz: .06, life: 3 });
      else if (G.day < .25 && W.get(x, F(p.y) - 1, z) === K.grass) A.puff(x + R(), p.y + .3 + R() * 1.6, z + R(), 'white', { col: [.85, 1, .35], s: .026, g: 0, glow: true, vx: (R() - .5) * .8, vy: .18, vz: (R() - .5) * .8, life: 2.6 }); }
  };
  /** The hand comes a moment after the head. */
  let yw = null, px = 0, hx = 0, hy = 0;
  feel.sway = (G, dt) => { const p = G.p; if (yw === null) { yw = p.yaw; px = p.pitch; } let dy = (p.yaw - yw) % 6.2832; if (dy > 3.1416) dy -= 6.2832; if (dy < -3.1416) dy += 6.2832; const dp = p.pitch - px; yw = p.yaw; px = p.pitch; const c = v => Math.max(-.11, Math.min(.11, v)), k = Math.exp(-dt * 9); hx = c(hx * k + dy * .16); hy = c(hy * k - dp * .16); const idle = Math.sin(G.age * 1.5) * .006; return [hx, hy + idle + Math.max(-.07, Math.min(.05, (p.ground ? 0 : -p.vy) * .006))]; };
})(window.JM);
