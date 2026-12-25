'use strict';
/* Natalie talks while she walks beside Joshua: a kind word, or something to do together. Never while he reads, fights or is in a window. */
(function (J) {
  const pal = J.Pal = {}, R = Math.random, K = J.K; let el = null, shown = 0, last = [];
  const CHEER = ['You are doing great, Joshua!', 'Wow, you are a really good builder!', 'I like how you never give up.', 'That was clever! How did you think of it?', 'Take your time. You can do it!', 'You are getting better every day.', 'Good idea, Joshua! Keep going.', 'I am so happy you are my best friend.', 'It is okay to make a mistake. Let us try again!', 'You are very brave!'];
  const PLAY = ['Let us build a tree house together!', 'Race you to the next tree! Ready, set, go!', 'Shall we go fishing together?', 'Can we visit the Gardens by the Bay?', 'Let us ride our bikes to the East Coast!', 'Do you want to look for diamonds with me?', 'Let us make a flower garden here!', 'Shall we eat chicken rice at the Hawker centre?', 'Let us take the MRT together! Where shall we go?', 'I spy with my little eye … something green!', 'Let us find a fluffhorn and give it some wheat!', 'Can we build a house for both of us?'];
  const pick = l => { const free = l.filter(t => !last.includes(t)), t = (free.length ? free : l)[R() * (free.length || l.length) | 0]; last = [t, ...last].slice(0, 8); return t; };
  pal.line = G => {
    const p = G.p, own = []; if (p.hp < 8) return 'Careful, Joshua! Eat something and rest a little.'; if (!p.free && p.food < 7) return 'I think you are hungry. Shall we find some food?';
    if (G.ride === 'bike') own.push('You ride so fast! Keep going!', 'Great cycling, Joshua! I am right beside you.'); if (G.ride === 'skates') own.push('Nice skating! Bend your knees and push!'); if (G.day < .3) own.push('It is getting dark. Shall we light a torch?', 'Look at the stars! They are beautiful.'); if (G.rain > .5) own.push('It is raining! Shall we jump in the puddles?'); if (G.place && Math.hypot(G.place.x - p.x, G.place.z - p.z) < G.place.r) own.push(`Look, ${G.place.name}! Shall we walk around together?`);
    return own.length && R() < .45 ? pick(own) : pick(R() < .5 ? CHEER : PLAY);
  };
  /** A = what game.js lends: say(text). */
  pal.tick = (G, dt, A) => {
    const e = G.ents.find(q => q.kind === 'natalie'); if (!e) return pal.hush(); G.palT = (G.palT === undefined ? 14 : G.palT) - dt;
    if (shown > 0) { shown -= dt; if (shown <= 0 || G.state !== 'play' || G.view) return pal.hush(); return place(G, e); }
    if (G.palT > 0) return; if (G.state !== 'play' || G.bag || G.foe || G.train || G.lap || J.Cards.on() || Math.hypot(e.x - G.p.x, e.z - G.p.z) > 9) { G.palT = 5; return; }
    G.palT = 45 + R() * 35; const t = pal.line(G); if (!el) { el = document.createElement('div'); el.id = 'pal'; el.setAttribute('role', 'status'); document.querySelector('#game').append(el); } el.replaceChildren(Object.assign(document.createElement('b'), { textContent: 'Natalie' }), document.createTextNode(t)); el.hidden = false; shown = 6; place(G, e); A.say(t);
  };
  /** Keep the words over her head, or at the side she stands on when she is out of sight. */
  function place(G, e) {
    const c = document.querySelector('#game'), W = c.clientWidth, H = c.clientHeight, V = J.mat.view(G.p.yaw, G.p.pitch), d = [e.x - G.p.x, e.y + e.h + .35 - G.p.y - G.eye, e.z - G.p.z], dot = v => v[0] * d[0] + v[1] * d[1] + v[2] * d[2], z = dot(V.F), f = H / 2 / Math.tan((A.fov || 72) * Math.PI / 360), hw = el.offsetWidth / 2 + 10; let x = W / 2 + dot(V.R) / Math.max(.3, z) * f, y = H / 2 - dot(V.U) / Math.max(.3, z) * f; if (z < .3) { x = dot(V.R) > 0 ? W : 0; y = H * .4; }
    el.style.left = Math.max(hw, Math.min(W - hw, x)) + 'px'; el.style.top = Math.max(H * .3 + el.offsetHeight, Math.min(H * .47, y)) + 'px';
  }
  const A = pal.opt = { fov: 72 };
  pal.hush = () => { shown = 0; if (el) el.hidden = true; };
})(window.JM);
