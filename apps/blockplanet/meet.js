'use strict';
/* On the road in Jacob's world: while he rides or walks, Chloe or Sapphire now and then comes along beside him. They talk on the way (he answers with 1, 2, 3 or a tap and never has to stop),
 * and then she asks him to come somewhere: earn a little together, eat, drink a Milo, look for things for his room. He can always say no.
 * At most four a day; two in a row without an answer and nobody comes any more that day. Friendship only. Mum and Dad can read the talk; the game says so. */
(function (J) {
  const M = J.Road = { who: () => '', fly() {}, tell() {}, landed() {}, on: () => false, tick() {}, draw() {}, key: () => false, lines: () => ({}) }, R = Math.random, pick = l => l[R() * l.length | 0], F = Math.floor, mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const HI = { chloe: { bike: ['Jacob! Wait for me! Can I ride with you a little?', 'Hey, fast one! I nearly did not catch you!'], foot: ['Jacob! There you are! Can I walk with you?', 'Hey Jacob, wait! I am going the same way!'] }, saff: { bike: ['Hey Jacob! Nice day for a ride. May I join you?', 'I saw you from far away. Nobody else rides like that!'], foot: ['Jacob, what a nice surprise! Shall we walk a little together?', 'Hey Jacob. I was just out for some fresh air. Come, walk with me.'] } };
  /* what she suggests: kind → [her words, his yes] */
  const COME = {
    chloe: { work: ['I am on my way to the Workplace to earn a little. Come with me! One article, a few questions, and you get two dollars for each right answer!', 'Yes, let us earn some!'], milo: ['I have some money left. Let us get a cup of Milo at the hawker centre. My treat today!', 'Milo, yes!'], beef: ['I am sooo hungry. Shall we go to Yoshinoya? I will buy the beef bowls today!', 'Yes, I am hungry too!'], home: ['Did you finish your dream room? Come, let us look at the furniture shop together. Just looking is free!', 'Okay, let us look!'] },
    saff: { work: ['I have some reading to do at the Workplace. Want to come? You read one article, and every right answer earns you two dollars.', 'Yes, I will come.'], milo: ['Let us sit down for five minutes. A cold Milo at the hawker centre, and it is on me.', 'A Milo sounds good!'], beef: ['Have you eaten? I know a good place for a beef bowl. Yoshinoya, and today I am paying.', 'Yes, thank you!'], home: ['A tidy room makes a calm mind. Shall we see what the furniture shop has for yours?', 'Okay, let us see!'] } };
  const BYE = { chloe: { no: 'No problem! See you around, Jacob. Ride safely!', busy: 'You look busy. I will catch you later, Jacob!' }, saff: { no: 'That is fine. It was good to talk to you, Jacob. Take care!', busy: 'You are in the zone, I can see that. Talk to you another time, Jacob.' } };
  const WARM = { chloe: ['Thank you for telling me. I am glad that we talked.', 'I get that. You are not the only one, believe me.'], saff: ['Thank you for telling me, Jacob. That makes sense.', 'I hear you. It is good that you said it out loud.'] };
  M.lines = () => Object.fromEntries(['chloe', 'saff'].map(k => [k, [...HI[k].bike, ...HI[k].foot, ...Object.values(COME[k]).map(q => q[0]), ...Object.values(BYE[k]), ...WARM[k], ...(J.Fly.mates ? J.Fly.mates()[k] : [])]])); M.on9 = () => {};
  let A = {}; M.set = a => { A = a; }; if (!J.JAC) return;
  const NAME = Object.assign({ chloe: 'Chloe', saff: 'Sapphire' }, J.Guide.NAME), KEY = KX.key('bp-road'), today = () => new Date(J.clock() + 288e5).toISOString().slice(0, 10), st = () => { const s = KX.ls.get(KEY, {}) || {}; if (s.day !== today()) { s.day = today(); s.n = 0; s.deaf = 0; } s.i = s.i || 0; return s; }, keep = s => KX.ls.set(KEY, s);
  const MAX = 8, GAP = 420, wheels = G => G.ride === 'bike' || G.ride === 'skates'; let gone = 0, wait = 150, m = null, el = null, told = 0;
  M.on = () => !!m; M.who = () => m && !m.last ? NAME[m.who] : ''; const rec = on => { m.tr = []; m.id = J.Trail.talk(NAME[m.who], m.tr, '', on); }; M.idle = () => !m || !!m.fly && !m.last && !!m.asked && !!el && el.hidden && !m.busy;
  const say = (t, who) => { if (A.read()) A.say(t, who); else if (who === 'saff') J.Soul.slow(t); };
  /* ---------- her words, with up to three answers ---------- */
  function words(t, opts, fn, secs = 24) {
    if (!el) { el = mk('div'); el.id = 'roadq'; el.setAttribute('role', 'status'); el.onclick = e => { const b = e.target.closest('button'); if (b) choose(+b.dataset.i); }; document.querySelector('#game').append(el); }
    el.replaceChildren(mk('b', '', NAME[m.who]), mk('p', '', t)); if (opts.length) { const box = mk('div', 'o3'); opts.forEach((o, i) => { const b = mk('button'); b.type = 'button'; b.dataset.i = i; b.append(mk('i', '', String(i + 1)), document.createTextNode(o)); box.append(b); }); el.append(box, mk('small', '', A.touch() ? 'Tap an answer. You can keep moving.' : 'Press 1, 2 or 3. You can keep moving.')); if (!told) { told = 1; el.append(mk('small', '', 'Mum and Dad can read what you two say.')); } }
    el.hidden = false; if (m.tr) m.tr.push({ who: m.who, text: t }); m.opts = opts; m.fn = fn; m.said = t; m.t = m.who === 'saff' ? Math.max(secs, t.length / 8.5 + 3) : secs; m.age = 0; say(t, m.who);
  }
  function choose(i) { if (!m || !m.fn || !m.opts[i] || m.age < (m.topic === 'riddle' && m.opts.length === 3 ? J.Think.need(`${m.said} ${m.opts.join(' ')}`) : .6)) return false; const f = m.fn, o = m.opts[i]; m.fn = null; if (m.tr) m.tr.push({ who: 'jacob', text: o }); J.snd.play('click', .6); f(o, i); return true; }
  M.key = c => /^Digit[123]$/.test(c) && !!m && !!m.fn && choose(+c[5] - 1);
  /* ---------- where she is ---------- */
  function place(G, k) {
    const p = G.p, W = G.W, c = Math.cos(p.yaw), s = Math.sin(p.yaw), S = J.SOLID; for (const [f, r] of [[5, 1.8], [5, -1.8], [6, .6], [3.2, 0]]) { const x = p.x - s * f + c * r, z = p.z - c * f - s * r, X = F(x), Q = F(z); let y = F(p.y + 1.6); while (y > p.y - 3 && !S[W.get(X, y - 1, Q)]) y--; if (S[W.get(X, y, Q)] || S[W.get(X, y + 1, Q)] || Math.abs(y - p.y) > 1.7) continue; m.f += (f - m.f) * k; m.r += (r - m.r) * k; m.x = p.x - s * m.f + c * m.r; m.z = p.z - c * m.f - s * m.r; m.y += (y - m.y) * Math.min(1, k * 3); return; }
  }
  const poof = () => { for (let i = 0; i < 12; i++) A.puff(m.x + (R() - .5), m.y + R() * 1.6, m.z + (R() - .5), 'white', { col: [1, .85, .4], s: .07 }); };
  M.draw = (B, G, X, Y, Z, li) => {
    if (!m || m.y === undefined || m.fly) return; const [s, l] = li(m.x, m.y + 1, m.z), on = m.bike; J.drawMob(B, { looks: on ? Object.assign({}, J.PEOPLE[m.who], { hat: m.who === 'steven' ? [.85, .12, .12] : [.98, .98, 1], skirt: false, bare: null }) : J.PEOPLE[m.who], x: m.x, y: m.y + (on ? .34 : 0), z: m.z, yaw: m.yaw + Math.PI, walk: m.turn * (on ? 1.4 : 5), vx: 0, vz: 0, hurt: 0, age: G.age }, X, Y, Z, s, l, G.age);
    if (on) J.fun.bike(B, new J.Pose().t(m.x - X, m.y - Y, m.z - Z).ry(m.yaw + Math.PI), m.turn * 2.8, s, l, m.who === 'chloe' ? [.97, .97, .98] : m.who === 'steven' ? [.9, .2, .18] : [.35, .6, .5]);
  };
  /* ---------- the meeting ---------- */
  function note(extra) { J.Trail.meet(Object.assign({ at: m.at, w: NAME[m.who], t: m.topic, s: Math.round(m.s), a: m.a, q: 0, r: 0, on: m.fly ? 'fly' : m.bike ? 'bike' : 'walk' }, m.c.length ? { c: m.c } : {}, m.mood ? { m: m.mood } : {}, m.gist ? { g: m.gist } : {}, m.care ? { care: 1 } : {}, m.id ? { id: m.id } : {}, extra)); }
  function end(extra) { note(extra); poof(); const g = m.guide, o = m; m = null; if (el) el.hidden = true; wait = g ? 260 : GAP; gone = 0; J.Friends.hold(); J.Cash.soon(300); if (o.done) o.done(o); }
  const part = k => { const t = m.guide ? J.Guide.BUSY[m.who] : BYE[m.who][k]; words(t, [], null, 5); m.over = m.guide ? (m.stay = 0, { skip: m.a ? undefined : 1 }) : k === 'busy' ? { skip: m.a ? undefined : 1 } : { inv: m.inv, yes: 0 }; };
  /** A teacher or Steven comes along (mentors.js, steven.js): the talk is a list of steps. */
  M.come = (who, topic, steps, stay = 0, done = null) => { const G = A.G(), p = G.p; if (m) end({}); const nice = J.Drake.praise(who); if (nice) steps = [{ t: nice[0] }, { t: nice[1] }, ...steps]; if (G.ents.some(e => e.kind === who && !e.gone && Math.hypot(e.x - p.x, e.z - p.z) < 60)) G.ents.forEach(e => { if (e.kind === who) e.gone = true; }); m = { who, topic, steps, stay, done, guide: true, at: Math.round(Date.now() / 1000), s: 0, a: 0, c: [], x: p.x, y: p.y, z: p.z, yaw: p.yaw, f: 9, r: 1.8, turn: 0, bike: wheels(G), talk: [] }; rec(m.bike ? 'bike' : 'walk'); place(G, 1); if (p.fly && Math.hypot(m.x - p.x, m.z - p.z) < 1) { const q = A.open(F(p.x - Math.sin(p.yaw) * 5), F(p.z - Math.cos(p.yaw) * 5)); m.x = q[0] + .5; m.y = q[1]; m.z = q[2] + .5; } J.Trail.call(NAME[who]); J.snd.play('pop', .5); run(); };
  const long = t => Math.max(3.6, t.length / 13 + 1);
  function run() {
    let q = m.steps.shift(); if (typeof q === 'function') q = q(m); if (!q) { if (m.steps.length) return run(); m.over = m.over || {}; if (m.s < m.stay) { el.hidden = true; m.t = m.stay - m.s; } else m.t = .05; return; }
    if (q.ai) { m.ai = q.ai; m.lim = m.a + (m.who === 'saff' ? 8 : 2); m.talk.push({ who: m.who, text: q.t }); words(q.t, q.o, (t, i) => { if (i < q.no) return answer(t); m.a++; m.no = 1; m.c.push(t.slice(0, 60)); m.steps = []; words(q.nt, [], null, long(q.nt)); m.then = run; }, 30); }
    else if (!q.o) { words(q.t, [], null, long(q.t)); m.then = run; } else words(q.t, q.o, (t, i) => { m.a++; m.c.push(t.slice(0, 60)); const s = st(); s.deaf = 0; keep(s); const r = (q.f && q.f(i, m)) || q.r && q.r[i], go = q.go && q.go(i); if (go) return end({}); if (r) { words(r, [], null, long(r)); if (m.fact) { el.append(mk('small', 'fact', m.fact)); m.fact = ''; } m.then = run; } else run(); }, 30);
    if (q.x) el.append(mk('small', 'fact', q.x));
  }
  function begin(G) {
    { const s = st(); s.g = !s.g; if (s.g) { s.n++; keep(s); const g = J.Guide.road(); if (g && !G.ents.some(e => e.kind === g.who && !e.gone && Math.hypot(e.x - G.p.x, e.z - G.p.z) < 60)) return M.come(g.who, g.topic, g.steps); } keep(s); }
    if (J.Hang && J.Hang.road()) return; const s = st(), away = J.Mates.away('chloe') || G.ents.some(e => e.kind === 'chloe' && !e.gone && Math.hypot(e.x - G.p.x, e.z - G.p.z) < 45), who = s.i % 2 && !away ? 'chloe' : s.i % 2 || !G.ents.some(e => e.kind === 'saff' && !e.gone) ? 'saff' : away ? '' : 'chloe'; if (!who || who === 'saff' && J.Hang.away()) { wait = 60; return; }
    const KIND = ['beef', 'work', 'milo', 'treat', 'home'], inv = KIND[F(s.i / 2 + (s.i % 2) * 2) % 5]; s.i++; s.n++; keep(s); const p = G.p; m = { who, inv, at: Math.round(Date.now() / 1000), s: 0, a: 0, c: [], x: p.x, y: p.y, z: p.z, yaw: p.yaw, f: 9, r: 1.8, turn: 0, bike: wheels(G), talk: [] }; rec(m.bike ? 'bike' : 'walk'); place(G, 1);
    J.Trail.call(NAME[who]); const [topic, q] = J.Friends.pick(who); m.topic = topic; const hi = pick(HI[who][m.bike ? 'bike' : 'foot']); m.talk.push({ who, text: `${hi} ${q[0]}` }); const nice = J.Drake.praise(who), ask9 = () => { words(hi, [], null, 4.5); m.then = () => words(q[0], q[1], answer); }; J.snd.play('pop', .5); if (nice) { words(nice[0], [], null, long(nice[0])); m.then = () => { words(nice[1], [], null, long(nice[1])); m.then = ask9; }; } else ask9();
  }
  async function answer(t) {
    const my = m, last = ++m.a >= (m.lim || (m.who === 'saff' ? 6 : 2)); m.c.push(t.slice(0, 60)); const s = st(); s.deaf = 0; keep(s); el.replaceChildren(mk('b', '', NAME[m.who]), mk('p', '', '…')); m.t = 24; m.busy = true;
    const r = await KX.gameFriend({ who: m.who, talk: m.talk.slice(m.who === 'saff' ? -24 : -8), reply: t, n: m.a, last, topic: m.topic, heart: true, light: !!m.ai, world: { doing: m.ai ? `a light chat about ${m.ai}` : '', know: J.Hang && J.Hang.know ? J.Hang.know().slice(0, 300) : '', place: m.fly ? 'flying side by side high above the city, each with a small propeller on the head' : m.bike ? 'riding bikes side by side on the road' : 'walking side by side' } }, { timeout: m.who === 'saff' ? 22000 : 12000 }); if (m !== my || !m.busy) return; m.busy = false;
    m.talk.push({ who: 'jacob', text: t }); if (r) { if (r.mood) m.mood = r.mood; if (r.gist) m.gist = String(r.gist).slice(0, 90); if (r.care) m.care = 1; } const o = r || { say: WARM[m.who][Math.min(1, m.a - 1)], end: true }; m.talk.push({ who: m.who, text: o.say });
    if (!o.end && !last && (o.chips || []).length) return words(o.say, o.chips.slice(0, 3), answer); words(o.say, [], null, Math.max(5, o.say.length / 14)); m.then = m.fly ? null : m.care ? () => end({}) : m.guide ? run : invite;   // after something heavy she does not change the subject
  }
  function invite() {
    let k = m.inv, r = null; if (k === 'treat') { r = J.Cash.asks.filter(q => q.who === m.who && !q.gift); r = r[st().i % r.length]; if (J.Cash.goal() && J.Cash.goal().who) k = m.inv = 'work'; } const c = COME[m.who][k];
    words(r && k === 'treat' ? r.say : c[0], [k === 'treat' ? 'Yes, let us go!' : c[1], 'Not today'], (t, i) => {
      if (i) return part('no'); const who = m.who; end({ inv: k, yes: 1 }); const G = A.G(); if (G.ride) J.fun.off(); if (k === 'treat') return J.Cash.treat(r); if (k === 'work' || k === 'home') return J.Cash.go(k, who); J.Cash.hosted(who, k);
    }, 26);
  }
  /* ---------- in the air: she comes along, tells him what they see, and asks one real question ---------- */
  M.fly = (who, t) => { if (m) end({ skip: m.a ? undefined : 1 }); const p = A.G().p; m = { who, fly: true, at: Math.round(Date.now() / 1000), s: 0, a: 0, c: [], x: p.x, y: p.y, z: p.z, yaw: p.yaw, air: 0, talk: [] }; rec('fly'); J.Trail.call(NAME[who]); words(t, [], null, 5); };
  M.tell = (t, secs) => { if (m && m.fly) { if (!m.fn && !m.busy && !J.Bits.busy()) words(t, [], null, secs); } };
  M.landed = t => { if (!m || !m.fly) return; const who = m.who; if (t && m.tr) m.tr.push({ who, text: t }); end({}); if (!t || !A.G()) return; m = { who, fly: true, last: true, s: 0, a: 0, c: [], x: 0, y: 0, z: 0, yaw: 0, air: 0, talk: [] }; words(t, [], null, 5); };
  function aloft(G, dt) {
    const p = G.p; if (m.last) { if ((m.t -= dt) <= 0 || G.sky) { m = null; el.hidden = true; } return; } if (!G.sky) return end({}); m.s += dt; m.age += dt; m.air += dt; m.x = p.x; m.y = p.y; m.z = p.z; if (G.bag) return; m.t -= dt;
    if (m.t <= 0 && !el.hidden) { if (m.busy) { m.busy = false; m.talk.push({ who: 'jacob', text: '' }); return words(WARM[m.who][0], [], null, 4); } el.hidden = true; m.fn = null; m.opts = []; }
    if (!m.asked && m.air > 26 && el.hidden && !J.Adv.busy()) { m.asked = true; const [topic, q] = J.Friends.pick(m.who); m.topic = topic; m.talk.push({ who: m.who, text: q[0] }); words(q[0], q[1], answer, 30); }
  }
  M.tick = (G, dt) => {
    if (m && m.fly) return aloft(G, dt); const p = G.p, v = Math.hypot(p.vx, p.vz);
    if (!m) {
      if (p.ground && !p.fly && (wheels(G) ? v > 3 : v > 1.2)) gone += dt; wait -= dt; if (wait > 0 || gone < 45) return; const s = st(); if (s.n >= MAX || s.deaf >= 2) { wait = 1200; return; }
      if (v < 1 || !p.ground || p.wet || p.fly || p.hp < 8 || G.bag || G.foe || G.train || G.lap || G.spin || G.toy || G.sky || G.fish || G.dig || G.view === 2 || J.Pal.open || J.Cards.on() || J.Mates.riding() || J.Saff.active() || J.Lab.busy() || J.Bits.busy() || J.Trail.calm() || G.W.get(F(p.x), F(p.y) + 3, F(p.z)) || A.left() < 150) { wait = 4; return; } return begin(G);
    }
    if (G.train || p.wet || p.fly && !m.guide || p.hp <= 0 || G.sky || G.foe) return end({ skip: m.a ? undefined : 1 });
    m.s += dt; m.age += dt; m.bike = wheels(G); place(G, 1 - Math.exp(-dt * 4)); let q = p.yaw - m.yaw; q = Math.atan2(Math.sin(q), Math.cos(q)); if (v < .5) { q = Math.atan2(m.x - p.x, m.z - p.z) - m.yaw; q = Math.atan2(Math.sin(q), Math.cos(q)); } m.yaw += q * Math.min(1, dt * 6); m.turn += v * dt; if (G.bag) return; m.t -= dt; if (m.t > 0) return;
    if (m.over) return end(m.over); if (m.fn) { if (!m.a) { const s = st(); s.deaf++; keep(s); } return part('busy'); } if (m.busy) { m.busy = false; m.talk.push({ who: 'jacob', text: '' }); return words(WARM[m.who][0], [], null, 4), m.then = m.guide ? run : invite; } if (m.then) { const f = m.then; m.then = null; return f(); }
  };
})(window.JM);
