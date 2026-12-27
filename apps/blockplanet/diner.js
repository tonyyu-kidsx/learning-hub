'use strict';
/* Mighty Burger and its playground: swap what you found for a meal, sit down and eat together, slide, swing and race.
 * Works alone (somebody from the family or Natalie sits with you) and in a world for two (the brothers see and feed each other). */
(function (J) {
  const D = J.Diner = {}, K = J.K, items = J.items, F = Math.floor, R = Math.random, $ = s => document.querySelector(s), mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  let A = {}; D.on = a => { A = a; };
  /* ---------- the menu: [item, how many, price, what is inside] ---------- */
  const MENU = [['burger', 1, 6, 'A hot burger'], ['fries', 1, 4, 'Hot and salty'], ['milkshake', 1, 4, 'Cold and sweet'], ['burger_set', 1, 12, 'Burger, fries and milkshake'], ['chicken_set', 1, 12, 'Chicken, fries and milkshake'], ['fish_set', 1, 12, 'Fish burger, fries and milkshake'], ['kids_set', 1, 10, 'Small burger, fries and a surprise'], ['share_set', 2, 20, 'Two sets, one for a friend']];
  /** What a thing is worth at the counter. */
  const WORTH = { emerald: 12, diamond: 24, gold_ingot: 6, iron_ingot: 4, beef: 2, chicken: 2, mutton: 2, porkchop: 2, fish: 2, steak: 3, cooked_chicken: 3, cooked_fish: 3, rabbit_meat: 2, venison: 2, boar_meat: 2, duck_meat: 2, cooked_rabbit: 3, cooked_venison: 3, cooked_boar: 3, cooked_duck: 3, bread: 2, wheat: 1, potato: 1, apple: 1, egg: 1, coal: 1, lapis: 1, leather: 1, white_wool: 1, gunpowder: 1, sugar_cane: .5, melon_slice: .5, redstone: .5, oak_log: .5, birch_log: .5, spruce_log: .5, string: .5, feather: .5, poppy: .5, orchid: .5, bone: .5, flint: .5, paper: .5, clay_ball: .25, seeds: .25, sand: .25, rotten_flesh: .25, cobble: .125, dirt: .125 };
  const TOYS = [['rocket', 1], ['orchid', 2], ['cookie', 2], ['snowball', 4]], SENT = new Set([...MENU.map(m => m[0]), 'burger_set']);
  const near = r => { const G = A.G(), q = G.duo && G.duo.peer; return q && Math.hypot(q.x - G.p.x, q.z - G.p.z) < r ? q : null; }, M = () => J.Duo.mate, pic = (id, n) => { const i = mk('span', 'pic'); i.style.backgroundImage = `url(${J.icon(id)})`; if (n > 1) i.append(mk('b', '', n)); return i; };
  const put = (id, n) => { const G = A.G(), g = { id, n }; if (!A.give(g)) A.drop(G.p.x, G.p.y + 1, G.p.z, g.id, g.n); };
  D.shop = () => J.Cash.shop('burger');
  D.swap = () => {
    const G = A.G(), done = () => A.resume(), p = A.panel('<h2>Mighty Burger</h2><p class="purse" aria-live="polite">Choose your food. Then choose what you give for it.</p><div class="who4"></div><div class="menu8"></div><div class="give4"></div>', [['Sell for emeralds', '', () => J.isle.shop('burger')], ['Done', 'gold', done]], done); p.classList.add('wide');
    const say = p.querySelector('.purse'), grid = p.querySelector('.menu8'), pay = p.querySelector('.give4'), who = p.querySelector('.who4'); let pick = null, forHim = false;
    if (near(24)) ['For me', `For ${M()}`].forEach((t, i) => { const b = mk('button', i ? '' : 'on', t); b.onclick = () => { forHim = !!i; [...who.children].forEach(q => q.classList.toggle('on', q === b)); }; who.append(b); });
    MENU.forEach(m => { const b = mk('button'); b.append(pic(K[m[0] === 'share_set' ? 'burger_set' : m[0]], m[1]), mk('b', '', m[0] === 'share_set' ? 'Set for two' : items[K[m[0]]].name), mk('small', '', m[3])); b.onclick = () => { pick = m; [...grid.children].forEach(q => q.classList.toggle('on', q === b)); J.snd.play('click'); ways(); }; grid.append(b); });
    function ways() {
      pay.textContent = ''; const [key, n, price] = pick;
      if (G.p.free) { const b = mk('button', '', 'Take it. Everything is free here.'); b.onclick = () => swap(null, 0); return pay.append(b); }
      const L = Object.keys(WORTH).filter(k => K[k]).map(k => [K[k], Math.ceil(price / WORTH[k]), A.count(K[k])]).filter(q => q[2]), ok = L.filter(q => q[2] >= q[1]).sort((a, b) => a[1] / a[2] - b[1] / b[2]).slice(0, 6), miss = L.filter(q => q[2] < q[1]).sort((a, b) => b[2] / b[1] - a[2] / a[1]).slice(0, 2);
      pay.append(mk('p', '', ok.length ? 'What will you give?' : 'You need a little more for this. Find some of these:'));
      ok.forEach(([id, c]) => { const b = mk('button'); b.append(pic(id, c), mk('span', '', `Give ${c} ${items[id].name}`)); b.onclick = () => swap(id, c); pay.append(b); });
      if (!ok.length) (miss.length ? miss : [[K.wheat, price, 0], [K.apple, price, 0], [K.oak_log, price * 2, 0]]).forEach(([id, c, h]) => { const b = mk('button'); b.disabled = true; b.append(pic(id, c), mk('span', '', `${items[id].name}: ${h} of ${c}`)); pay.append(b); }); void key; void n;
    }
    function swap(id, c) {
      const [key, n] = pick; if (id) { if (A.count(id) < c) return ways(); A.take(id, c); } const what = K[key === 'share_set' ? 'burger_set' : key], him = forHim && near(40);
      if (him) { A.G().duo.send({ f: 'gift', i: what, n }); say.textContent = `You sent ${n > 1 ? n + ' × ' : ''}${items[what].name} to ${M()}. That is kind!`; } else { put(what, n); say.textContent = `Here is your ${items[what].name}. Sit down at a table and eat!`; }
      if (key === 'kids_set' && !him) { const [t, m] = TOYS[R() * TOYS.length | 0]; put(K[t], m); say.textContent += ` Surprise: ${m} × ${items[K[t]].name}!`; }
      J.snd.play('make'); A.hud(); G.save.local(); if (J.Ask) J.Ask.did('burger'); ways();
    }
  };
  /* ---------- sit, slide and swing: the body follows, the eyes stay free ---------- */
  const spot = s => s.split(',').map(Number), off = () => { const G = A.G(), t = G.toy; if (!t) return; G.toy = null; const p = G.p; [p.x, p.y, p.z] = t.out; p.vx = p.vy = p.vz = 0; p.top = null; p.safe = 1; };
  D.act = what => {
    const G = A.G(), i = what.indexOf(':'), k = what.slice(0, i), [x, y, z, north] = spot(what.slice(i + 1)), p = G.p; if (k === 'bell') return bell(); if (k === 'race') return race(true);
    if (G.ride) J.fun.off(); if (G.train || G.spin) return;
    if (k === 'sit') { const q = near(6), side = q ? Math.hypot(q.x - (x - .5), q.z - z - .5) < 1 ? 1 : -1 : p.x > x + .5 ? 1 : -1; G.toy = { k, t: 0, at: [x + .5 + side, y - .1, z + .5], out: [x + .5 + side, y + .02, z - .5], side }; p.yaw = side * Math.PI / 2; p.pitch = -.15; const g = G.ents.filter(e => J.PEOPLE[e.kind] && !e.post && Math.hypot(e.x - p.x, e.z - p.z) < 40), pal = !q && (g.find(e => e.kind === 'natalie') || g.find(e => /^(jacob|joshua)$/.test(e.kind)) || g[0]); if (pal) G.toy.pal = pal; const f = p.inv.find(s => s && SENT.has(items[s.id].key)); if (f) J.fun.hold(f.id); A.tip(f ? A.touch() ? 'Hold on the screen to eat. Crouch to stand up.' : 'Hold U to eat. Press Shift to stand up.' : 'Order some food at the counter first. Shift: stand up.', 6); J.snd.block('wood', .5); return; }
    if (k === 'slide' && north) { G.toy = { k, t: 0, north: 1, from: [x, y, z], out: [x, y - 5 + .02, z - 10.5] }; p.yaw = 0; p.pitch = -.2; J.snd.play('shoot', .4); if (J.Ask) J.Ask.did('play'); return; } if (k === 'slide') { G.toy = { k, t: 0, from: [x, y, z], out: [x + 10.5, y - 5 + .02, z] }; p.yaw = -Math.PI / 2; p.pitch = -.2; J.snd.play('shoot', .4); if (J.Ask) J.Ask.did('play'); return; }
    if (k === 'swing') { G.toy = { k, t: 0, at: [x + .5, y + .2, z + .5], out: [x + .5, y + .02, z + 2] }; p.yaw = 0; A.tip('You are swinging! Shift: get off.', 4); if (J.Ask) J.Ask.did('play'); }
  };
  /** One step on a toy; called instead of walking. */
  D.move = (G, dt, out) => {
    const g = G.toy, p = G.p; g.t += dt; p.vx = p.vy = p.vz = 0; p.top = p.y; p.ground = true; p.safe = 1; if (out && g.t > .6 || p.hp <= 0) return off();
    if (g.k === 'sit') [p.x, p.y, p.z] = g.at; else if (g.k === 'slide') { const u = Math.min(1, g.t / 1.5), e = u * u * (2 - u) ; p.x = g.from[0] + (g.north ? 0 : 10 * e); p.y = g.from[1] - 5 * Math.min(1, e * 1.1) + .1; p.z = g.from[2] - (g.north ? 10 * e : 0); if (u >= 1) { off(); p[g.north ? 'vz' : 'vx'] = g.north ? -5 : 5; J.snd.play('pop', .5); } }
    else { const a = Math.sin(g.t * 2.1) * Math.min(.95, g.t * .18); p.x = g.at[0]; p.y = g.at[1] + 3.4 * (1 - Math.cos(a)); p.z = g.at[2] - 3.4 * Math.sin(a); }
  };
  /** Whoever sits with you takes the other side of the table. */
  D.seat = e => { const G = A.G(), t = G.toy; if (!t || t.pal !== e) return false; e.x = t.at[0] - t.side * 2; e.y = t.at[1] - .1; e.z = t.at[2]; e.vx = e.vy = e.vz = 0; e.yaw = t.side < 0 ? -Math.PI / 2 : Math.PI / 2; e.age = (e.age || 0) + .016; return true; };
  /* ---------- eating together ---------- */
  let mine = -99, his = -99, last = -99; const now = () => performance.now() / 1000;
  const together = name => { const G = A.G(), day = 1 + F(G.time / 1200); if (now() - last < 40) return; last = now(); A.cheer(`You ate with ${name}!`, 'Yum! Eating together is the best'); A.glow(G.p.x, G.p.y + 1.5, G.p.z, 8); G.prize = G.prize || {}; if (G.prize.eat !== day) { G.prize.eat = day; put(K.cookie, 2); A.hud(); } setTimeout(() => { if (A.G() === G && G.state === 'play') A.tip('The playground is right next door. Turn left when you walk out.', 7); }, 4500); };
  D.ate = it => { const G = A.G(); if (!SENT.has(it.key)) return; mine = now(); if (G.duo) G.duo.send({ f: 'ate', i: it.id }); if (near(8) && mine - his < 90) return together(M()); if (G.toy && G.toy.pal && it.food > 5) together(J.PEOPLE[G.toy.pal.kind].name); };
  /* ---------- the race to the bell ---------- */
  let run = null;
  const race = first => { const G = A.G(); if (run && now() < run.go) return; run = { go: now() + 3.4, two: !!near(40), g: G }; if (first && run.two) G.duo.send({ f: 'race' }); if (first && J.Ask) J.Ask.did('play'); const my = run; [3, 2, 1].forEach((n, i) => setTimeout(() => { if (run === my && A.G() === G) { A.cheer(n, 'Get ready! Run up the steps and ring the bell'); J.snd.play('click', .8); } }, i * 1100)); setTimeout(() => { if (run === my && A.G() === G) { A.cheer('Go!', my.two ? `You and ${M()}` : 'Beat your best time'); J.snd.play('make', .9); } }, 3400); };
  const bell = () => { const G = A.G(); J.snd.goal(); if (!run || run.g !== G || now() < run.go || run.me || now() - run.go > 120) return A.tip('Ding! Start the race at the yellow post, then ring me again.', 4); const t = run.me = +(now() - run.go).toFixed(1); if (run.two && G.duo) { G.duo.send({ f: 'bell', t }); if (run.him && run.him <= t) return A.cheer(`${M()} was first: ${run.him} s`, `You: ${t} s. Race again?`); return A.cheer('You are first!', `${t} seconds`); } const k = 'burger-bell', b = G.best[k]; if (!b || t < b) G.best[k] = t; A.cheer(!b || t < b ? 'New best time!' : `${t} seconds`, !b || t < b ? `${t} seconds` : `Your best is ${b} s`); };
  /** What the brother's screen tells us. */
  D.hear = m => {
    const G = A.G(); if (!G || !G.duo || !G.duo.peer) return;
    if (m.f === 'gift' && items[m.i] && SENT.has(items[m.i].key) && Number.isInteger(m.n) && m.n > 0 && m.n < 9) { put(m.i, m.n); A.hud(); J.snd.play('pop'); A.cheer(`${items[m.i].name}${m.n > 1 ? ' × ' + m.n : ''}`, `A present from ${M()}`); }
    else if (m.f === 'ate' && items[m.i]) { his = now(); if (near(8) && his - mine < 90) together(M()); else if (near(30)) A.tip(`${M()} is eating a ${items[m.i].name}. Sit down and eat together!`, 5); }
    else if (m.f === 'race' && near(60)) race(false);
    else if (m.f === 'bell' && Number.isFinite(m.t) && run) { run.him = m.t; if (!run.me) A.tip(`${M()} rang the bell in ${m.t} s. Keep going!`, 5); else if (m.t < run.me) A.cheer(`${M()} was faster: ${m.t} s`, `You: ${run.me} s`); }
  };
})(window.JM);
