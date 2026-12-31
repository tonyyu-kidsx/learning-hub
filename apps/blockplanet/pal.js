'use strict';
/* Natalie's own voice, a little girl's: recorded sentences first (content-tools/voice/natalie.py); what she makes up herself uses the computer's voice, set high. */
(function (J) {
  const SITE = 'https://tonyyu-kidsx.github.io/learning-hub-horrible1/', MINE = J.JAC ? ['mates'] : ['natalie', 'mates'], N = J.Nat = {}; let list = null, el = null, seq = 0, after = '', now9 = '', slow = false;
  /** How far the recording of this sentence is, 0 to 1; -1 when no recording of it is playing (soul.js). */
  N.part = t => el && now9 === t && !el.paused && el.duration > 0 ? el.currentTime / el.duration : -1;
  /** Which folder each recording is in. Joshua hears Natalie and, at church and in class, the other people too. */
  const load = () => list || (list = Promise.all(MINE.map(k => fetch(`${SITE}${k}/list.json?d=${Math.floor(Date.now() / 36e5)}`).then(r => r.ok ? r.json() : {}).catch(() => ({})))).then(a => { const o = {}; a.forEach((l, i) => Object.keys(l).forEach(k => { (o[k] = o[k] || []).push(MINE[i]); })); return o; }));
  N.stop = () => { seq++; after = ''; if (J.Folk) J.Folk.stop(); if (el) { el.onerror = null; el.onended = null; el.pause(); } if (N.high) { N.high = false; try { speechSynthesis.cancel(); } catch (e) { /* silent */ } } };
  const high = t => { if (J.JAC) return KXVoice.speak(t, { lang: 'en-US', rate: slow ? .84 : .98, onWord: i => N.word && N.word(i) }); const S = window.speechSynthesis, V = S ? S.getVoices().filter(v => /^en/i.test(v.lang)) : [], v = ['Samantha', 'Ava', 'Allison', 'Zoe', 'Karen', 'Moira'].map(n => V.find(v => v.name.includes(n))).find(Boolean) || V[0]; if (!v) return KXVoice.speak(t, { lang: 'en-US', rate: .95 }); const u = new SpeechSynthesisUtterance(t.replace(/([a-z])\1{2,}/gi, '$1$1')); u.voice = v; u.lang = v.lang; u.pitch = 1.75; u.rate = .95; N.high = true; S.cancel(); S.speak(u); };
  /** Only when it is recorded: a question he can also read is better silent than in a computer voice. */
  N.only = (t, t2) => load().then(l => { const has = x => x && l[KXVoice.vid('en', x)]; if (has(t)) { N.say(t); if (has(t2)) after = t2; } else if (has(t2)) N.say(t2); });
  /** Said when the sentence that was just started is over. */
  N.then = t => { after = t; };
  const TINY = /^sw_(zhengyi|zhengqi|chloe|evelyn|julian|sophie)$/;   // the little skaters: a high voice when the sentence is not recorded
  N.say = (t, who, end) => { const fin = () => { if (end) { const f = end; end = null; f(); } }; N.stop(); KXVoice.stop(); now9 = ''; N.word = null; slow = who === 'saff'; const my = seq; load().then(l => { if (my !== seq) return; if (!Object.keys(l).length) return J.JAC ? high(t) : KXVoice.speak(t, { lang: 'en-US', rate: .95 }); const id = KXVoice.vid('en', t); if (!l[id] && J.Folk.has(who)) return J.Folk.say(t, who, ok => { if (my !== seq && !ok) return; if (ok) fin(); else if (!J.Folk.system(t, who, fin)) { high(t); if (end) setTimeout(fin, 700 + t.length * 65); } }); if (!l[id]) return who && who !== 'natalie' && !TINY.test(who) ? (J.JAC ? high(t) : KXVoice.speak(t, { lang: 'en-US', rate: .95 })) : high(t); const from = who && who !== 'natalie' && l[id].includes('mates') ? 'mates' : l[id][0]; now9 = t; el = el || new Audio(); el.src = `${SITE}${from}/${id.slice(0, 2)}/${id}.m4a`; const bad = () => { if (my === seq) { seq++; high(t); } }; el.onerror = bad; el.onended = () => { if (my !== seq) return; if (after) N.say(after); else fin(); }; const p = el.play(); if (p) p.catch(e => { if (e.name !== 'AbortError') bad(); }); }); };
})(window.JM);
/* Natalie talks while she walks beside Joshua: a kind word, or something to do together. Never while he reads, fights or is in a window. */
(function (J) {
  const pal = J.Pal = {}, R = Math.random, K = J.K; let el = null, shown = 0, last = [];
  const CHEER = ['You are doing great, Joshua!', 'Wow, you are a really good builder!', 'I like how you never give up.', 'That was clever! How did you think of it?', 'Take your time. You can do it!', 'You are getting better every day.', 'Good idea, Joshua! Keep going.', 'I am so happy you are my best friend.', 'It is okay to make a mistake. Let us try again!', 'You are very brave!'];
  const PLAY = ['Let us build a tree house together!', 'Race you to the next tree! Ready, set, go!', 'Shall we go fishing together?', 'Can we visit the Gardens by the Bay?', 'Let us ride our bikes to the East Coast!', 'Do you want to look for diamonds with me?', 'Let us make a flower garden here!', 'Shall we eat chicken rice at the Hawker centre?', 'Let us take the MRT together! Where shall we go?', 'I spy with my little eye … something green!', 'Let us find a fluffhorn and give it some wheat!', 'Can we build a house for both of us?'];
  pal.lines = names => [...CHEER, ...PLAY, 'Careful, Joshua! Eat something and rest a little.', 'I think you are hungry. Shall we find some food?', 'You ride so fast! Keep going!', 'Great cycling, Joshua! I am right beside you.', 'Nice skating! Bend your knees and push!', 'It is getting dark. Shall we light a torch?', 'Look at the stars! They are beautiful.', 'It is raining! Shall we jump in the puddles?', ...names.map(n => `Look, ${n}! Shall we walk around together?`), ...OFF.map(q => q[0]), ...ENOUGH, ...HELLO, 'Hi Joshua! What shall we play?'];
  const pick = l => { const free = l.filter(t => !last.includes(t)), t = (free.length ? free : l)[R() * (free.length || l.length) | 0]; last = [t, ...last].slice(0, 8); return t; };
  pal.line = (G, cheer) => {
    const p = G.p, own = []; if (p.hp < 8) return 'Careful, Joshua! Eat something and rest a little.'; if (!p.free && p.food < 7) return 'I think you are hungry. Shall we find some food?';
    if (G.ride === 'bike') own.push('You ride so fast! Keep going!', 'Great cycling, Joshua! I am right beside you.'); if (G.ride === 'skates') own.push('Nice skating! Bend your knees and push!'); if (G.day < .3 && !G.deep) own.push('It is getting dark. Shall we light a torch?', 'Look at the stars! They are beautiful.'); if (G.rain > .5) own.push('It is raining! Shall we jump in the puddles?'); if (G.place && Math.hypot(G.place.x - p.x, G.place.z - p.z) < G.place.r) own.push(`Look, ${G.place.name}! Shall we walk around together?`);
    return own.length && R() < .45 && !cheer ? pick(own) : pick(cheer || R() < .5 ? CHEER : PLAY);
  };
  /** A = what game.js lends: say(text). */
  pal.tick = (G, dt, A) => {
    const e = G.ents.find(q => q.kind === 'natalie'); if (!e) return pal.hush(); G.palT = (G.palT === undefined ? 14 : G.palT) - dt;
    if (shown > 0) { shown -= dt; if (shown <= 0 || G.state !== 'play' || G.view) return pal.hush(); return place(G, e); }
    if (G.palT > 0) return; if (J.Ask.sad()) { G.palT = 12; return; } if (G.state !== 'play' || G.bag || G.foe || G.train || G.lap || J.Cards.on() || Math.hypot(e.x - G.p.x, e.z - G.p.z) > 9) { G.palT = 5; return; }
    if (J.Side.busy() || J.Quiz.open && J.Quiz.open()) { G.palT = 6; return; } G.palT = J.Side.turn(G); };
  /** Her words over her head; answer = he may answer (Enter, or a tap on them). */
  pal.say = (G, t, secs, answer, fn, word) => {
    const e = G.ents.find(q => q.kind === 'natalie'); if (!e) return; pal.last = t; if (answer && J.Trail) J.Trail.call('Natalie'); pal.open = !!answer; pal.fn = fn || null; const opt = Array.isArray(word) ? word : null; if (!el) { el = document.createElement('div'); el.id = 'pal'; el.setAttribute('role', 'status'); el.onclick = () => { if (pal.open) pal.answer(); }; document.querySelector('#game').append(el); } el.replaceChildren(Object.assign(document.createElement('b'), { textContent: 'Natalie' }), document.createTextNode(t)); if (opt) { const d = document.createElement('span'); d.className = 'two'; opt.forEach((x, i) => { const b = document.createElement('span'), k = document.createElement('kbd'); k.textContent = i ? '\\' : 'Enter'; if (!B.touch()) b.append(k); b.append(x); b.onclick = v => { v.stopPropagation(); fn(i); }; d.append(b); }); el.append(d); } else if (answer) el.append(Object.assign(document.createElement('small'), { textContent: `${B.touch() ? 'Tap here' : 'Press Enter'} to ${word || 'answer'}` })); el.hidden = false; shown = secs; place(G, e); if (B.read()) B.say(t);
  };
  /** Keep the words over her head, or at the side she stands on when she is out of sight. */
  function place(G, e) {
    const c = document.querySelector('#game'), W = c.clientWidth, H = c.clientHeight, V = J.mat.view(G.p.yaw, G.p.pitch), d = [e.x - G.p.x, e.y + e.h + .35 - G.p.y - G.eye, e.z - G.p.z], dot = v => v[0] * d[0] + v[1] * d[1] + v[2] * d[2], z = dot(V.F), f = H / 2 / Math.tan((A.fov || 72) * Math.PI / 360), hw = el.offsetWidth / 2 + 10; let x = W / 2 + dot(V.R) / Math.max(.3, z) * f, y = H / 2 - dot(V.U) / Math.max(.3, z) * f; if (z < .3) { x = dot(V.R) > 0 ? W : 0; y = H * .4; }
    el.style.left = Math.max(hw, Math.min(W - hw, x)) + 'px'; el.style.top = Math.max(H * .3 + el.offsetHeight, Math.min(H * .47, y)) + 'px';
  }
  const A = pal.opt = { fov: 72 }; let B = {}, rest = 0; pal.on = b => { B = b; };
  /* ---------- a short talk: he answers, she answers back (AI), and after five answers they go and play ---------- */
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const ENOUGH = ['We talked so much already! Now let us play. I will race you!', 'First we do something fun, then we can talk again. Come on!'], OFF = [['That sounds fun! Come on, let us build something big together.', 'Build together'], ['I like that! Let us go and explore the island now.', 'Explore'], ['Good idea! Race you to the next tree. Ready, set, go!', 'Race!']];
  /** The button on the screen (or Enter): he starts the talk himself, wherever she is; up to eight answers, then something to do. */
  const HELLO = ['Hi Joshua! What do you want to tell me?', 'Hello, Joshua! I am listening.', 'You called me! What is up?'];
  pal.talk = () => pal.chat(pick(HELLO), 8);
  pal.chat = (first, max = 5) => {
    const G = B.G(), t0 = first || pal.last || 'Hi Joshua! What shall we play?'; pal.hush(); B.stop(); const over = () => { gone = true; B.hush(); G.palT = 90; B.resume(); }; let gone = false, n = 0, busy = false;
    if (Date.now() < rest) { const t = pick(ENOUGH), p = B.panel('<h2>Natalie</h2><p class="say"></p>', [['Let us play', 'gold', over]], over); p.querySelector('.say').textContent = t; return B.say(t); }
    const p = B.panel('<h2>Natalie</h2><div class="log" aria-live="polite"></div><div class="chips"></div><form class="ans"><input maxlength="120" autocomplete="off" placeholder="Type your answer" aria-label="Your answer"><button class="b gold">Send</button></form>', [['Bye, let us play', '', over]], over), log = p.querySelector('.log'), chips = p.querySelector('.chips'), form = p.querySelector('form'), inp = form.firstChild, talk = []; p.classList.add('wide', 'chat7');
    const line = (who, t) => { const d = mk('p', who, t); log.append(d); log.scrollTop = 1e6; return d; }, set = l => { chips.textContent = ''; l.forEach(t => { const b = mk('button', '', t); b.type = 'button'; b.onclick = () => send(t); chips.append(b); }); };
    const her = t => { talk.push({ who: 'natalie', text: t }); line('her', t); B.say(t); }; her(t0); set(max > 5 ? ['What shall we play?', 'Tell me something fun.', 'I want to show you something.'] : ['Yes, let us do it!', 'I have another idea.', 'Tell me something fun.']); form.onsubmit = e => { e.preventDefault(); const t = inp.value.trim(); if (t) send(t); }; if (!B.touch()) inp.focus();
    async function send(t) {
      if (busy || gone) return; busy = true; n++; inp.value = ''; inp.disabled = true; set([]); line('him', t); const w = line('her wait', 'Natalie is thinking …'), places = [...new Set((G.W.town ? G.W.town.places : []).map(q => q.name).filter(q => !/ MRT$/.test(q)))];
      const r = await KX.gameFriend({ talk: talk.slice(-8), reply: t, n, last: n >= max, own: max > 5, places, world: { place: G.place && Math.hypot(G.place.x - G.p.x, G.place.z - G.p.z) < G.place.r ? G.place.name : '', doing: { build: 'building with blocks', dig: 'digging under the ground', dragon: 'flying on his dragon' }[J.Side.scene ? J.Side.scene(G)[0] : ''] || (G.ride === 'bike' ? 'riding a bike' : G.ride === 'skates' ? 'skating' : 'walking'), time: G.day < .3 ? 'night' : 'day', weather: G.rain > .5 ? 'rain' : 'dry', hand: B.hand(), food: !G.p.free && G.p.food < 8 ? 'hungry' : '' } });
      if (gone) return; w.remove(); talk.push({ who: 'joshua', text: t }); busy = false; const o = r || { say: '', end: true }; if (!r) [o.say, o.plan] = pick(OFF); her(o.say); if (!o.end && n < max) { set(o.chips || []); inp.disabled = false; if (!B.touch()) inp.focus(); return; }
      rest = Date.now() + (max > 5 ? 60000 : 90000); form.hidden = true; const q = o.go && G.W.town.places.find(q => q.name === o.go), acts = p.querySelector('.acts'); acts.textContent = ''; if (q) { const b = mk('button', 'b gold', `Go to ${q.name}`); b.onclick = () => { J.fun.go(q); over(); }; acts.append(b); } const c = mk('button', 'b' + (q ? '' : ' gold'), q ? 'Keep playing here' : o.plan || 'Let us play'); c.onclick = over; acts.append(c); acts.firstChild.focus();
    }
  };
  pal.answer = () => pal.fn ? pal.fn(0) : pal.chat();
  pal.hush = () => { shown = 0; pal.open = false; if (el) el.hidden = true; };
})(window.JM);
