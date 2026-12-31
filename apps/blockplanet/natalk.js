'use strict';
/* Natalie beside Joshua: fewer calls, better ones. What she says fits what he is doing right now (building, digging, riding, flying, rain, night, the place where they are).
 * He answers without a window: Enter for the first answer, the key above it (\) for the second one, or a tap; she goes on from his answer, up to three times.
 * In between she invites him to do something together (catch me, a hidden present, build 15 blocks) and talks while they play, or to visit a place.
 * When he does not answer, she waits longer. A cheer needs no answer and is not counted as a call. */
(function (J) {
  const N = J.Side = { lines: () => [], busy: () => false, instead: () => false, on() {}, turn: () => 60 }, R = Math.random, F = Math.floor, pick = l => l[R() * l.length | 0];
  /* scene → talks. A talk = steps: [she says, his two answers, what she says to each] */
  const T = {
    build: [
      [['Ooh, what are you building? It looks important!', ['It is a house.', 'It is a secret!'], ['A house! I hope it has a big window, so we can see the stars.', 'A secret! I love secrets. I will only peek with one eye!']], ['What should we put inside first?', ['A big sofa.', 'A treasure room.'], ['Yes! A sofa for five people, and one place for a cat.', 'A treasure room! But who will guard it? Maybe a very brave cat!']]],
      [['If our house could do one funny thing, what should it do?', ['It should fly.', 'It should sing.'], ['A flying house! Then we could have breakfast above the clouds.', 'A singing house! In the morning it sings very quietly, and at night it snores!']]],
      [['You are the architect, and I am your helper. What is my job?', ['Bring me blocks.', 'Tell me your ideas.'], ['Yes, boss! One hundred blocks are coming, beep, beep, beep!', 'My idea is a round window! Round windows look like the moon.']], ['And what is the name of our building company?', ['Super Builders!', 'Joshua and Natalie!'], ['Super Builders! We need yellow helmets!', 'That is the best name, because both of us are in it!']]],
      [['Which would you like more: a very tall tower, or a very deep cellar?', ['A tall tower!', 'A deep cellar!'], ['We could see the whole of Singapore from the top! I would wave to the ships.', 'Ooh, a cellar! We could hide all our cookies there.']]],
      [['I think that this wall is perfect. How do you make it so straight?', ['I count the blocks.', 'I just look carefully.'], ['Counting! That is so clever. One, two, three, I will count with you!', 'You have eagle eyes, Joshua! My walls always look like a snake.']]] ],
    dig: [
      [['It is dark down here! What do you think we will find?', ['Diamonds!', 'A hidden cave!'], ['Diamonds! I would make a crown, and one for you, too.', 'A cave with shiny crystals! Let us go slowly and listen.']], ['If we find a treasure, what shall we do with it?', ['Share it.', 'Build something.'], ['Half for you and half for me! That is what best friends do.', 'A shiny diamond door! Everybody will say wow!']]],
      [['Joshua, did you hear that? Was it your tummy or a monster?', ['It was my tummy!', 'It was a monster!'], ['Ha ha! Then your tummy is louder than a monster!', 'Then I will stay right behind you. You are the brave one!']]] ],
    bike: [
      [['Wheee! Where are we riding, captain?', ['To the sea!', 'I will show you!'], ['The sea! I can already smell the salt.', 'A surprise ride! I love surprise rides!']], ['If your bike had a name, what would it be?', ['Lightning!', 'Rocket!'], ['Lightning! Zzzap, and we are gone!', 'Rocket! Three, two, one, go!']]],
      [['What do you like more: going fast down a hill, or looking around slowly?', ['Going fast!', 'Looking around.'], ['Me too! But I hold on with both hands and scream a little.', 'Then we can see all the little things, like snails and flowers.']]] ],
    skates: [
      [['Look at us! Are we skating, or are we flying?', ['We are flying!', 'We are skating!'], ['Flying on wheels! Do not tell the birds, they will be jealous.', 'Then bend your knees, and we will be the best skaters on the road!']], ['Shall we make up a skating trick? What is it called?', ['The Super Spin!', 'The Flying Prata!'], ['The Super Spin! I am dizzy already!', 'The Flying Prata! Ha ha ha! That is the funniest trick in the world!']]] ],
    dragon: [
      [['The clouds look like cotton candy! What do you see in them?', ['A big dog.', 'A pirate ship.'], ['Yes! And its tail is wagging!', 'A pirate ship in the sky! Hello, captain!']], ['Do you think that your dragon has dreams?', ['Yes, about fish.', 'Yes, about flying.'], ['A whole sea full of fish! Yum, says the dragon.', 'So he flies all day, and in his dreams, too!']]],
      [['Everything is so small from up here! What would you like to visit next?', ['Something far away.', 'Our house.'], ['Far away is my favourite place! Hold on tight!', 'Good idea. Let us see if somebody left the light on!']]] ],
    night: [
      [['Look up, Joshua! So many stars! Do you want to make a wish?', ['Yes, a wish.', 'You wish first!'], ['Shh, do not tell me what it is! Then it can come true.', 'I wish that we have a hundred more adventures together!']]],
      [['Are you ever a little bit afraid of the dark?', ['Sometimes.', 'No, never!'], ['Me too, a little. But two friends and one torch are stronger than the dark!', 'Then I will walk next to you, because you are so brave!']], ['What helps you when you cannot sleep?', ['A hug.', 'A story.'], ['Hugs are the best! Mum and Dad have the warmest ones.', 'A story! My favourite ones have a happy end.']]] ],
    rain: [
      [['It is raining! Umbrella, or puddles?', ['Puddles!', 'Umbrella!'], ['Splash! My socks are wet, and I do not even care!', 'One big umbrella for two! Come closer, or your ear gets wet.']], ['What does rain sound like to you?', ['Like drums.', 'Like tiny feet.'], ['Like drums! Bum, bum, bum. The clouds are playing music!', 'Tiny feet! Maybe a thousand little ants are dancing on the roof.']]] ],
    food: [
      [['Mmm, it smells so good here! What is your favourite food, Joshua?', ['Something with rice.', 'Something sweet!'], ['Rice makes you strong! I would like mine with an egg on top.', 'Sweet things! I could eat dessert first, and then dessert again!']], ['If you had your own food stall, what would you sell?', ['Rainbow noodles!', 'Giant pancakes!'], ['Rainbow noodles! I will be your first customer, and the second, too!', 'Pancakes as big as a car wheel! Everybody would come!']]] ],
    zoo: [
      [['Animals! If you could talk with one animal, which one would it be?', ['A monkey.', 'An elephant.'], ['A monkey would only ask for bananas all day! Ha ha!', 'Elephants remember everything. He would know a lot of stories!']], ['And what would you ask it?', ['What do you dream about?', 'Are you happy here?'], ['That is a beautiful question. I dream about flying cookies!', 'You are so kind, Joshua. The animals would love you.']]] ],
    garden: [
      [['So many flowers! Which colour do you like best today?', ['Yellow!', 'Blue!'], ['Yellow, like the sun! I will wear a yellow hat tomorrow.', 'Blue, like the sea! Blue flowers are quite rare, you know.']], ['Shall we plant a garden of our own one day?', ['Yes, with trees.', 'Yes, with strawberries!'], ['Tall trees with a swing! You push me first, and then I push you.', 'Strawberries! One for the basket, and two for us!']]] ],
    fun: [
      [['There are so many rides here! Which one makes your tummy tickle?', ['The roller coaster!', 'None of them!'], ['Mine too! My tummy laughs before I do!', 'Wow, you have a tummy made of iron!']], ['If you made a new ride, what would it be?', ['A dragon ride!', 'A giant slide!'], ['A dragon ride with real wind! I am first in the line!', 'A slide from the clouds down to the sea! Splash!']]] ],
    airport: [
      [['Look at the big waterfall! Where would you fly, if you could go now?', ['To a place with snow.', 'To a big city.'], ['Snow! We would build a snowman as tall as you!', 'A big city with a hundred lights! We need comfortable shoes.']], ['What is the first thing that you put into your bag?', ['A toy.', 'A camera.'], ['A toy! He wants to see the world, too.', 'A camera! Say cheese, everybody!']]] ],
    hdb: [
      [['So many windows! Do you think somebody is waving at us?', ['Yes, up there!', 'Let us wave first!'], ['Hello up there! He has a very friendly cat, I think.', 'Hello, everybody! Now the whole block knows us!']], ['What is the nicest thing about having neighbours?', ['Playing together.', 'Helping each other.'], ['Yes! There is always somebody for a game downstairs.', 'Right! One brings soup, and one carries the bags.']]] ],
    sea: [
      [['The sea is so big! What do you think lives down there?', ['A giant squid!', 'A happy dolphin!'], ['A giant squid! With eight arms he can hug everybody at once!', 'A dolphin! Maybe he is laughing at a joke right now.']], ['If we find a bottle with a letter, who wrote it?', ['A pirate.', 'A boy on an island.'], ['Arrr! Dear Joshua, please bring me cookies. Your pirate.', 'Then we must sail there and say hello!']]] ],
    home: [
      [['I like it here. Which place in the house is your favourite?', ['My room.', 'The kitchen.'], ['Your own room! There you can be loud, or very, very quiet.', 'The kitchen! It is always warm, and there are snacks.']], ['What shall we do on a day when we only stay at home?', ['Play a board game.', 'Bake something.'], ['Yes! But do not cry when I win. I never win!', 'Cookies! And we lick the spoon!']]] ],
    silly: [
      [['Would you rather have a tail, or wings?', ['Wings!', 'A tail!'], ['Wings! You could be at school in one minute!', 'A tail! Then everybody can see when you are happy!']]],
      [['I have a joke! Why did the banana go to the doctor?', ['Why?', 'It was sick?'], ['Because it was not peeling well! Ha ha ha!', 'Almost! It was not peeling well! Ha ha ha!']], ['Was it funny?', ['Ha ha, yes!', 'A little bit.'], ['Yay! I practised it in front of the mirror!', 'A little bit is good enough. I will bring a better one!']]],
      [['What if it rained something else for one day? What should it rain?', ['Ice cream!', 'Toy cars!'], ['Ice cream! Quick, open your mouth, and bring a spoon!', 'Toy cars! Beep, beep! We need a very strong umbrella!']]],
      [['If you were invisible for one hour, what would you do?', ['Play a trick!', 'Help someone secretly.'], ['You would move my hat, right? I would think that it is alive!', 'A secret helper! That is what real heroes do.']]] ],
    you: [
      [['Joshua, what was the best thing in your day?', ['Playing.', 'Something at home.'], ['Playing is important work! And you are very good at it.', 'That is nice. Little things at home can be the best ones.']], ['And did something make you laugh?', ['Yes!', 'Not yet.'], ['I am glad. You have the best laugh, Joshua!', 'Then look at my funny face! Bleee! Now you have to laugh!']]],
      [['What are you really good at, Joshua? Tell me one thing!', ['Building.', 'Games and puzzles.'], ['That is true! You see the whole thing before it is there.', 'Yes! You think and think, and then, click, you have it!']], ['And what would you like to learn next?', ['To swim faster.', 'To solve the cube faster.'], ['Every time you practise, you get a tiny bit faster. I will cheer!', 'Your fingers will fly! Every day a little, and one day, zoom!']]],
      [['Do you know what I like about you? You are kind to your brother.', ['Most of the time!', 'He is kind to me, too.'], ['Ha ha! Most of the time is already a lot!', 'You two are lucky to have each other.']]] ] };
  const AT = [[/Hawker|Burger|Prata|Seafood|Sweets|Yoshinoya|Saizeriya|coffee/i, 'food'], [/Zoo|Bird|Safari/i, 'zoo'], [/Garden|Botanic|treetop|Park\b|reservoir/i, 'garden'], [/Universal|Flyer|Playground|Fun/i, 'fun'], [/Airport/i, 'airport'], [/HDB|condo/i, 'hdb'], [/Beach|Coast|Sentosa|Bay|Harbour|Kayak|Speedboat/i, 'sea']];
  /* visits: [place, her invitation, his two answers, what she says when he says no] */
  const GO = [[/^Changi Airport$/, 'Shall we go to the airport and look at the giant waterfall inside?', 'Yes, let us go!'], [/HDB flats$/, 'I know a coffee shop under the HDB flats. Shall we go and look around?', 'Okay, let us go!'], [/^Gardens by the Bay/, 'I want to see the giant tree towers! Shall we go to the gardens?', 'Yes, let us go!'], [/^Singapore Zoo/, 'Shall we say hello to the animals at the zoo?', 'Yes, to the zoo!'], [/^East Coast/, 'Let us go to the sea and listen to the waves! Do you want to?', 'Yes, to the sea!'], [/^Universal Studio$/, 'Let us just walk around at Universal Studio and look at the rides! Looking is free!', 'Yes, come on!'], [/^Singapore Flyer$/, 'Shall we visit the giant wheel?', 'Yes, let us go!']], WELL = 'Okay! What you are doing is fun, too.', NO = 'Not now.';
  const GAME = {
    tag: ['Catch me if you can! You have to catch me three times!', 'I will catch you!', 'Hee hee, I am over here!', 'You got me three times! You are as fast as the wind!', 'Hee hee, I got away! Again another time!'],
    hunt: ['I hid a present for you! Do you want to look for it?', 'Yes, a present!', 'I will tell you: cold, warm or hot. Go, go, go!', 'You found it! It is for you, because you are my best friend!', 'I hid it too well! I will hide a new one another time.'],
    blocks: ['Let us build something together! Fifteen blocks, whatever you like. I will count!', 'Okay, count!', 'Ready, steady, build!', 'Fifteen! Look what we made! It is beautiful!', 'We did not finish, but it was fun. Nobody has to hurry!'] };
  const MID = { tag: ['Over here! Hee hee!', 'Almost! Your legs are so quick!'], hunt: ['I drew a little heart on the paper!', 'You are such a good detective!'] }, HALF = ['Seven already! What is it going to be?', ['A robot!', 'A castle!'], ['A robot! It needs a square head and long arms!', 'A castle! Do not forget a door for the dragon!']], HOT = ['Freezing cold!', 'Cold.', 'Getting warm.', 'Hot!', 'Very hot! It is right here!'];
  const flat = l => l.flatMap(t => t.flatMap(s => [s[0], ...s[2]]));
  N.lines = () => [...new Set([...Object.values(T).flatMap(flat), ...GO.map(g => g[1]), WELL, ...Object.values(GAME).flatMap(g => [g[0], g[2], g[3], g[4]]), ...MID.tag, ...MID.hunt, HALF[0], ...HALF[2], ...HOT])]; N.data = { T, GO, GAME };
  if (J.JAC || !document.querySelector) return;
  /* ---------- the day ---------- */
  let A = null, put = 0, talk = null, game = null, hud = null, i = 0, miss = 0, last = '', then = []; N.on = a => { A = a; };
  const KEY = () => KX.key('bp-side'), today = () => new Date((J.clock ? J.clock() : Date.now()) + 288e5).toISOString().slice(0, 10), st = () => { const s = Object.assign({ n: {}, tenth: 0, pay: 0 }, KX.ls.get(KEY(), {}) || {}); if (s.day !== today()) { s.day = today(); s.pay = 0; } return s; }, keep = s => KX.ls.set(KEY(), s);
  const soon = (s, f) => { then.push([s, f]); }, say = (t, secs) => J.Pal.say(A.G(), t, secs || 4 + t.split(' ').length * .32);
  N.busy = () => !!(talk || game || then.length);
  /** One question with two answers that need no window. nay = the second answer means no. */
  function ask(t, o, f, secs) { const G = A.G(); talk = { f, o, t: Date.now(), left: secs || 15 }; J.Pal.say(G, t, talk.left, true, n => answer(n), o); }
  function answer(n) { const k = talk; if (!k) return; talk = null; miss = 0; J.Pal.hush(); J.snd.play('pop', .5); k.f(n ? 1 : 0); }
  const note = (t, a, s) => J.Trail.meet({ at: Math.round(Date.now() / 1000), w: 'Natalie', t, s: Math.max(4, Math.round(s)), a, q: 0, r: 0, now: 1 });
  function chat(k) {
    const s = st(), L = T[k], n = s.n[k] || 0, C = L[n % L.length], t0 = Date.now(); s.n[k] = n + 1; keep(s); last = k; let j = 0; (function step() { const q = C[j]; ask(q[0], q[1], x => { const r = q[2][x]; say(r); j++; if (j < C.length) soon(3.5 + r.split(' ').length * .32, step); else note('Chat: ' + k, j, (Date.now() - t0) / 1000); if (j === 1 && C.length > 1) talkOpen = { k, t0, j: () => j }; if (j >= C.length) talkOpen = null; }, j ? 13 : 15); })();
  }
  let talkOpen = null;
  const place = G => { const l = G.W && G.W.town && G.W.town.places, p = G.p; if (!l) return null; return l.filter(q => Math.hypot(q.x - p.x, q.z - p.z) < q.r + 8).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0] || null; };
  /** What fits this moment, best first. */
  N.scene = G => { const l = [], q = place(G); if (G.sky) return ['dragon']; if (Date.now() - put < 45000) l.push('build'); if (G.deep || G.p.y < 40 && G.W.light && (G.W.light(F(G.p.x), F(G.p.y + 1), F(G.p.z)) >> 4) < 3) l.push('dig'); if (G.ride === 'bike' || G.ride === 'skates') l.push(G.ride); if (q) { const a = AT.find(a => a[0].test(q.name)); if (a) l.push(a[1]); } if (G.rain > .5 && !G.deep) l.push('rain'); if (G.day < .3 && !G.deep) l.push('night'); const h = G.p.home; if (h && Math.hypot(h[0] - G.p.x, h[2] - G.p.z) < 14) l.push('home'); return l; };
  const topic = G => { const l = N.scene(G).filter(k => k !== last), r = ['silly', 'you'].filter(k => k !== last); return l.length && R() < .78 ? l[0] : pick(r); };
  /** Her next turn; what comes back is the time until the one after it. */
  N.turn = G => {
    const p = G.p, own = p.hp < 8 ? 'Careful, Joshua! Eat something and rest a little.' : !p.free && p.food < 7 ? 'I think you are hungry. Shall we find some food?' : ''; if (own) { say(own); return 90; }
    const slow = miss >= 4 ? 2.2 : miss >= 2 ? 1.6 : 1, k = ['chat', 'cheer', 'play', 'chat', 'cheer', 'go'][i++ % 6]; if (k === 'cheer') { say(J.Pal.line(G, true)); return 75 + R() * 25; }
    if (k === 'play' && fit(G)) invite(); else if (k === 'go' && fit(G) && Date.now() - put > 60000 && visit(G)) { /* asked */ } else chat(topic(G)); return (125 + R() * 35) * slow; };
  const fit = G => !(G.sky || G.ride || G.train || G.foe || G.toy || G.lap || G.fish || G.deep || G.p.wet || G.p.fly) && A.left() > 150;
  function invite(k) { const s = st(), n = s.n.game || 0; s.n.game = n + 1; keep(s); k = k || (Date.now() - put < 60000 ? 'blocks' : ['tag', 'hunt', 'blocks'][n % 3]); const g = GAME[k]; ask(g[0], [g[1], NO], x => { if (x) return say(WELL); start(k); }); }
  function visit(G) { const l = GO.map(g => [g, (G.W.town ? G.W.town.places : []).filter(q => g[0].test(q.name)).sort((a, b) => Math.hypot(a.x - G.p.x, a.z - G.p.z) - Math.hypot(b.x - G.p.x, b.z - G.p.z))[0]]).filter(([, q]) => q && Math.hypot(q.x - G.p.x, q.z - G.p.z) > q.r + 60); if (!l.length) return false; const s = st(), n = s.n.go || 0, [g, q] = l[n % l.length]; s.n.go = n + 1; keep(s); ask(g[1], [g[2], NO], x => { if (x) return say(WELL); J.fun.go(q); note('Visit: ' + q.name, 1, 5); const a = AT.find(a => a[0].test(q.name)); if (a) soon(9, () => { if (A.G().state === 'play') chat(a[1]); }); }); return true; }
  /** Every tenth time that she would ask for help with a question, they play together instead: 10% fewer questions. */
  N.instead = G => { const s = st(); s.tenth = (s.tenth || 0) + 1; keep(s); if (s.tenth % 10) return false; if (fit(G)) invite(); else chat(topic(G)); return true; };
  /* ---------- the little games ---------- */
  const NAT = () => A.G().ents.find(e => e.kind === 'natalie' && !e.gone), pay = n => { const s = st(), m = Math.min(n, 8 - s.pay); if (m > 0) { s.pay += m; keep(s); J.Cash.add('earn', m, 'Playing together'); J.Cash.show(); } return Math.max(0, m); };
  const far = (G, a, b) => { const p = G.p; for (let i = 0; i < 12; i++) { const w = p.yaw + (R() - .5) * (i < 6 ? 2.4 : 6.2), d = a + R() * (b - a), [x, y, z] = A.open(F(p.x - Math.sin(w) * d), F(p.z - Math.cos(w) * d)); if (Math.abs(y - p.y) < 8 && Math.hypot(x - p.x, z - p.z) > a * .6) return { x: x + .5, y, z: z + .5, yaw: 0 }; } return null; };
  function start(k) { const G = A.G(); game = { k, t: k === 'blocks' ? 150 : k === 'tag' ? 110 : 150, n: 0, say: 0, t0: Date.now() }; if (k !== 'blocks') { game.at = far(G, k === 'tag' ? 10 : 16, k === 'tag' ? 16 : 26); if (!game.at) { game = null; return say(WELL); } } J.snd.goal(); say(GAME[k][2], 5); }
  function finish(won) { const g = game; game = null; if (hud) hud.hidden = true; const d = won ? pay(2) : 0; if (won) { J.snd.goal(); if (g.k === 'hunt') A.reward(); } J.Trail.log({ k: 'hang', a: g.k, w: 'Natalie', ok: won ? 1 : 0, d }); J.Pal.hush(); say(GAME[g.k][won ? 3 : 4], 7); A.G().palT = 100; }
  const show = t => { if (!hud) { hud = document.createElement('div'); hud.className = 'saffhud hanghud'; hud.setAttribute('role', 'status'); document.querySelector('#game').append(hud); } hud.hidden = false; if (hud.textContent !== t) hud.textContent = t; };
  const way = (G, q) => { const p = G.p, dx = q.x - p.x, dz = q.z - p.z, f = -Math.sin(p.yaw) * dx - Math.cos(p.yaw) * dz, r = Math.cos(p.yaw) * dx - Math.sin(p.yaw) * dz; return Math.abs(r) < Math.abs(f) * .6 ? f > 0 ? '↑' : '↓' : r > 0 ? '→' : '←'; };
  const puffs = q => { for (let i = 0; i < 14; i++) A.puff(q.x + (R() - .5), q.y + R() * 1.6, q.z + (R() - .5), 'white', { col: [1, .85, .4], s: .07 }); };
  function playing(G, dt) {
    const g = game, p = G.p; if (G.sky || G.train || G.foe || p.hp <= 0) { game = null; if (hud) hud.hidden = true; return; } if (G.bag) return; g.t -= dt; const Ts = `${Math.max(0, Math.ceil(g.t))} s`;
    if (g.k === 'blocks') { show(`Built together: ${g.n} of 15 · ${Ts}`); if (g.n >= 7 && !g.half) { g.half = 1; ask(HALF[0], HALF[1], x => say(HALF[2][x], 5), 9); } if (g.n >= 15 && !talk) return finish(true); }
    else { const q = g.at, d = Math.hypot(q.x - p.x, q.z - p.z);
      if (g.k === 'tag') { q.yaw = Math.atan2(p.x - q.x, p.z - q.z); show(`Catch Natalie: ${g.n} of 3 · ${way(G, q)} ${Math.round(d)} m · ${Ts}`); if (R() < dt * 16) A.puff(q.x + (R() - .5) * .3, q.y + 2.2 + R() * 3, q.z + (R() - .5) * .3, 'white', { col: [1, .82, .25], s: .11 }); if (d < 2.4) { puffs(q); J.snd.play('pop', .7); if (++g.n >= 3) return finish(true); const n = far(G, 10, 16); if (!n) return finish(true); g.at = n; say(MID.tag[g.n - 1], 3); } }
      else { const h = d < 5 ? 4 : d < 10 ? 3 : d < 16 ? 2 : d < 23 ? 1 : 0; show(`Hidden present: ${HOT[h]} · ${Ts}`); if (d < 14 && R() < dt * 9) A.puff(q.x + (R() - .5) * .7, q.y + R() * 1.3, q.z + (R() - .5) * .7, 'white', { col: [1, .82, .25], s: .08 }); g.say -= dt; if (g.t < 143 && g.say <= 0) { if (h !== g.h) { g.h = h; g.say = 6; say(HOT[h], 3); } else if (!g.mid && g.t < 120) { g.mid = 1; g.say = 6; say(pick(MID.hunt), 4); } } if (d < 2.2) { puffs(q); return finish(true); } } }
    if (g.t <= 0) finish(false);
  }
  /* ---------- every moment: joined to what is there already ---------- */
  N.tick = (G, dt) => {
    if (G.state !== 'play') return; if (talk) { talk.left -= dt; if (!J.Pal.open || talk.left <= 0) { talk = null; if (!game) miss++; if (talkOpen) { note('Chat: ' + talkOpen.k, talkOpen.j(), (Date.now() - talkOpen.t0) / 1000); talkOpen = null; } } }
    if (then.length && !G.bag && !G.foe) { then[0][0] -= dt; if (then[0][0] <= 0) then.shift()[1](); } if (game) playing(G, dt); };
  N.key = c => { if (c !== 'Backslash' || !talk || !J.Pal.open) return false; answer(1); return true; };
  { const k = J.Bits.key; J.Bits.key = c => k(c) || N.key(c); }
  { const h = J.Adv.hit; J.Adv.hit = (w, id) => { h(w, id); if (w === 'put') { put = Date.now(); if (game && game.k === 'blocks') game.n++; } }; }
  { const s = J.Nap.seat; J.Nap.seat = e => { if (s(e)) return true; if (!game || game.k !== 'tag' || e.kind !== 'natalie') return false; const q = game.at, G = A.G(); Object.assign(e, { x: q.x, y: q.y + Math.abs(Math.sin(G.age * 6)) * .25, z: q.z, yaw: q.yaw, vx: 0, vy: 0, vz: 0, lost: 0, top: null }); e.age = (e.age || 0) + 1 / 60; return true; }; }
  N.reset = () => { talk = game = null; then = []; if (hud) hud.hidden = true; }; N.test = { chat, invite, visit, start, answer, ask, get game() { return game; }, get talk() { return talk; }, get miss() { return miss; } };
})(window.JM);
