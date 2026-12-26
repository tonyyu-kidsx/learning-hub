'use strict';
/* In many places Natalie has a question about science, English or Primary 3 maths. Joshua teaches her: he picks one of four answers.
 * Not right yet: she asks him to think again. Right: she jumps, spins and hugs him. question|right|wrong|wrong|wrong|why */
(function (J) {
  const SCI = `
Which part of a plant drinks water from the soil?|The roots|The flower|The leaves|The fruit|The roots take in water and hold the plant in the ground.
What do plants need to make their own food?|Sunlight, water and air|Milk and sugar|Only soil|Darkness and heat|Green leaves use sunlight, water and air to make food.
Which animal is an insect?|An ant|A spider|A snail|A worm|Insects have six legs. A spider has eight, so it is not an insect.
What does a caterpillar turn into?|A butterfly or a moth|A beetle|A spider|A worm|First egg, then caterpillar, then pupa, then butterfly or moth.
Water becomes ice. What happened to it?|It got very cold|It got very hot|It became dry|It became salty|Water freezes at 0 degrees Celsius.
Which thing will a magnet pull?|An iron nail|A wooden spoon|A plastic cup|A rubber band|Magnets pull iron and steel, but not wood, plastic or rubber.
Where does the water in a puddle go on a hot day?|Into the air|Into the Moon|Under the road only|It turns into sand|It becomes water vapour. We say it evaporates.
What do lungs do?|They help us breathe|They help us hear|They break up food|They move our legs|Air goes into the lungs, and oxygen goes into the blood.
Why do we have a skeleton?|It holds up our body|It makes us sleepy|It keeps us wet|It helps us taste|Bones hold us up and protect soft parts like the brain.
Which animal is a mammal?|A dolphin|A shark|A crocodile|A penguin|Dolphins breathe air and feed their babies with milk.
How does a fish breathe?|With gills|With lungs|With its tail|With scales|Gills take oxygen from the water.
When is a shadow made?|When something blocks light|When it rains|When sound stops|When wind blows|Light travels in straight lines, so there is a dark place behind the thing.
Which material lets most light through?|Clear glass|Wood|Metal|Thick card|We say that clear glass is transparent.
Why does the Sun seem to move across the sky?|The Earth turns|The Sun runs away|The clouds push it|The Moon pulls it|The Earth turns once in about 24 hours. That gives us day and night.
Which is the best raincoat material?|Plastic|Cotton|Paper|Wool|Plastic is waterproof. The others soak up water.
What carries a seed with a wing or fine hairs?|The wind|A fish|The sunlight|A rock|Light seeds can fly far from the mother plant.
What makes a sound?|Something that shakes fast|Something that sleeps|Something that is cold|Something that is blue|We call this fast shaking a vibration.
Which food helps you most to grow strong muscles?|Fish and eggs|Sweets|Soft drinks|Chips|They have lots of protein.
Why do we group living things?|It makes them easier to study|To make them grow faster|To keep them apart|To give them food|When we group things that are alike, we can study them and find them easily.
Fungi such as mushrooms are not plants. Why?|They cannot make their own food|They are too small|They do not need air|They are not alive|Plants make food with light. Fungi take their food from other things.
Which group of animals has feathers?|Birds|Mammals|Reptiles|Fish|Only birds have feathers. Bats fly too, but they have fur.
A frog lives in water when it is young. What is it called then?|A tadpole|A nymph|A pupa|A chick|The tadpole breathes with gills. Later it grows legs and lungs.
How many stages are in the life cycle of a grasshopper?|Three|Two|Four|Five|Egg, nymph and adult. A butterfly has four stages, because it has a pupa too.
Two magnets push each other away. Which ends are facing each other?|Two north poles|A north and a south pole|The two middles|It never happens|Poles that are the same repel. North and south attract.
Where is a bar magnet strongest?|At its two ends|In the middle|On one side only|It is the same everywhere|The ends are called the poles. They hold the most paper clips.
A magnet that can move freely comes to rest. Where does it point?|North and south|East and west|To the Sun|To the nearest tree|That is how a compass helps us to find our way.
Which material is strong and bends without breaking?|Rubber|Glass|Clay|Chalk|Rubber is flexible. Glass and chalk break when we bend them.
Why are cooking pots made of metal, with plastic handles?|Metal lets heat through, plastic does not|Metal is light, plastic is heavy|Plastic is shiny|Metal floats in water|Metal is a good conductor of heat. Plastic is a poor one, so our hands stay safe.
Which part of a plant carries water up to the leaves?|The stem|The flower|The fruit|The seed|The stem also holds the plant up towards the light.
What does the heart do?|It pumps blood around the body|It breaks up food|It takes in air|It moves our bones|Blood carries oxygen and food to every part of the body.
What happens to food in the stomach?|It is broken into smaller pieces|It turns into air|It becomes bone|Nothing happens|This is digestion. It starts in the mouth and ends in the small intestine.
Bacteria are so tiny. How can we see them?|With a microscope|With sunglasses|With a mirror|With a torch|Some bacteria are useful. They help to make yoghurt.`, ENG = `
Choose the right word: "Yesterday we ___ a tall tower."|built|build|builds|building|Yesterday is in the past. Build becomes built.
Which word means almost the same as "happy"?|Glad|Angry|Tired|Late|Glad and happy are synonyms.
Which word is the opposite of "ancient"?|Modern|Old|Huge|Quiet|Ancient means very old. Modern means of today.
Choose the right word: "There are three ___ on the farm."|sheep|sheeps|sheepes|a sheep|One sheep, three sheep. The word does not change.
Which sentence is right?|He doesn't like rain.|He don't like rain.|He not like rain.|He doesn't likes rain.|After doesn't, the verb has no s.
What does "enormous" mean?|Very big|Very small|Very fast|Very old|An elephant is enormous.
Which word is an adjective in "The brave girl climbed up"?|brave|girl|climbed|up|An adjective tells us more about a noun.
Choose the right word: "I was hungry, ___ I ate a burger."|so|but|or|because|So tells us what happened because of it.
What does "exhausted" mean?|Very tired|Very hungry|Very clever|Very clean|After a long race you feel exhausted.
Which word is spelled right?|because|becaus|becuase|becose|Big elephants can always understand small elephants: b-e-c-a-u-s-e.
Choose the right word: "This bike is ___ than mine."|faster|fast|fastest|more fast|We compare two things, so we use faster.
What does "whisper" mean?|To speak very softly|To shout loudly|To jump high|To write fast|You whisper in a library.
Which word is a verb in "Birds sing sweetly"?|sing|Birds|sweetly|None|A verb tells us what somebody does.
"It is raining cats and dogs" means …|it is raining a lot|pets fall from the sky|the rain is over|dogs like rain|It is a funny way to say that the rain is very heavy.
What does "ancient" mean?|Very old|Very new|Very dark|Very large|The pyramids are ancient. They are thousands of years old.
What does "reluctant" mean?|Not wanting to do it|Very excited|Able to fly|Easy to see|He was reluctant to jump, because the water was cold.
Which word is closest to "discover"?|Find|Lose|Cover|Forget|When you discover something, you find it for the first time.
Choose the right word: "Neither of the boys ___ late."|was|were|are|have|Neither means not one and not the other, so we use was.
Choose the right word: "If it rains, we ___ at home."|will stay|stayed|staying|would stayed|If it happens, then we will do it.
Choose the right word: "She has ___ in Singapore for ten years."|lived|live|living|lives|After has, we use lived.
Choose the right word: "The book ___ by my grandfather."|was written|wrote|has write|is wrote|The book did not write. Somebody wrote it, so we say was written.
Choose the right word: "I stayed inside ___ it was too hot."|because|although|unless|but|Because tells us the reason.
Choose the right word: "___ he was tired, he finished the race."|Although|Because|So|Unless|Although shows a surprise: he was tired, but he still finished.
What does "generous" mean?|Happy to share with others|Easily angry|Full of fear|Good at running|A generous friend gives you half of the cookie.
"The wind whispered in the trees." What does the writer mean?|The wind made a soft sound|The wind could speak|The trees fell down|It was a storm|Here the wind does something that people do. It makes a picture in our head.
What does "fragile" mean?|Easy to break|Hard to lift|Good to eat|Quick to grow|An egg is fragile. Hold it gently!
Which word means the opposite of "increase"?|Decrease|Improve|Repeat|Collect|Increase means to become more. Decrease means to become less.
Choose the right word: "The children were so noisy ___ nobody could sleep."|that|than|then|as|So noisy that nobody could sleep: that tells us what happened.
What is a "drought"?|A long time without rain|A very big flood|A cold wind|A kind of boat|In a drought, rivers and wells become dry.
Which sentence is right?|The dogs are chasing their tails.|The dogs is chasing their tails.|The dogs are chasing its tails.|The dogs are chase their tails.|More than one dog: are, and their.`, cut = (s, k) => s.trim().split('\n').map(l => [...l.split('|'), k]);
  /* Primary 3 maths: the same 75 questions every time (so she can say them), about fractions, fast sums, money, time and measures.
   * [question, right, wrong, wrong, wrong, why, kind, how she says it, how she says why] */
  const MATHS = (() => {
    let s = 7; const r = (a, b) => { s = s * 48271 % 2147483647; return a + s % (b - a + 1); }, L = [], used = new Set(), put = (q, a, W, why, sq, sw) => { const w = [...new Set(W.map(String))].filter(x => x !== String(a)).slice(0, 3); if (used.has(q) || w.length < 2) return false; used.add(q); L.push([q, String(a), ...w, ...Array(3 - w.length).fill(''), why, 'm', sq || q, sw || why]); return true; }, many = (n, f) => { let k = 0, t = 0; while (k < n && t++ < 400) if (f()) k++; };
    const D = { 2: 'half', 3: 'third', 4: 'quarter', 5: 'fifth', 6: 'sixth', 8: 'eighth', 9: 'ninth', 10: 'tenth', 12: 'twelfth' }, N = 'zero one two three four five six seven eight nine ten eleven'.split(' '), fr = (a, b) => `${N[a]} ${b === 2 && a > 1 ? 'halves' : D[b] + (a > 1 ? 's' : '')}`, up = t => t[0].toUpperCase() + t.slice(1);
    const cmp = (a, b, c, d, why, sw) => put(`Which fraction is bigger: ${a}/${b} or ${c}/${d}?`, a * d > c * b ? `${a}/${b}` : `${c}/${d}`, [a * d > c * b ? `${c}/${d}` : `${a}/${b}`, 'They are equal'], why, `Which fraction is bigger: ${fr(a, b)}, or ${fr(c, d)}?`, sw);
    many(6, () => { const b = [5, 6, 8, 9, 10, 12][r(0, 5)], a = r(1, b - 2), c = r(1, b - 1); return a !== c && cmp(a, b, c, b, `Both are cut into ${b} equal parts, so more parts is bigger.`); });
    many(7, () => { const a = r(1, 4), K = [2, 3, 4, 5, 6, 8, 9, 10, 12], b = K[r(1, 8)], d = K[r(1, 8)]; return b !== d && a < b && a < d && cmp(a, b, a, d, `The same number of parts, but a cake cut into ${Math.min(b, d)} has bigger pieces.`); });
    many(7, () => { const b = [2, 3, 4, 5, 6][r(0, 4)], m = [2, 2, 3][r(0, 2)], d = b * m, a = r(1, b - 1), c = r(1, d - 1); return D[d] && a * m !== c && Math.abs(a * m - c) < 3 && cmp(a, b, c, d, `${a}/${b} is the same as ${a * m}/${d}. Now you can compare.`, `${up(fr(a, b))} is the same as ${fr(a * m, d)}. Now you can compare.`); });
    many(5, () => { const b = [2, 3, 4, 5][r(0, 3)], m = [2, 2, 3][r(0, 2)], d = b * m, a = r(1, b - 1); return D[d] && put(`Which fraction is equal to ${a}/${b}?`, `${a * m}/${d}`, [`${a * m + 1}/${d}`, `${a}/${d}`, `${a + 1}/${d + 1}`].filter(x => { const [p, q] = x.split('/'); return p * b !== q * a; }), `Multiply the top and the bottom by ${m}.`, `Which fraction is equal to ${fr(a, b)}?`); });
    many(4, () => { const b = [5, 6, 8, 9, 10][r(0, 4)], a = r(1, b - 3), c = r(1, b - a - 1); return put(`${a}/${b} + ${c}/${b} = ?`, `${a + c}/${b}`, [`${a + c}/${b * 2}`, `${a + c + 1}/${b}`, `${Math.max(1, Math.abs(a - c))}/${b}`], 'The parts have the same size, so only add the top numbers.', `What is ${fr(a, b)} plus ${fr(c, b)}?`); });
    many(9, () => { const a = r(6, 9), b = r(3, 9), p = a * b; return put(`${a} × ${b} = ?`, p, [p + a, p - b, p + 1], `Think of ${a} times ${b - 1}, and add ${a} more.`, `What is ${a} times ${b}?`); });
    many(7, () => { const a = r(6, 9), b = r(3, 9), p = a * b; return put(`${p} ÷ ${a} = ?`, b, [b + 1, b - 1, b + 2], `${a} times ${b} is ${p}.`, `What is ${p} divided by ${a}?`); });
    many(4, () => { const a = r(3, 9), b = r(4, 9), c = r(1, a - 1), p = a * b + c; return put(`${p} ÷ ${a} = ?`, `${b} remainder ${c}`, [`${b} remainder ${c === 1 ? 2 : c - 1}`, `${b + 1} remainder ${c}`, `${b - 1} remainder ${c}`], `${a} times ${b} is ${a * b}, and ${c} ${c > 1 ? 'are' : 'is'} left over.`, `What is ${p} divided by ${a}?`); });
    many(5, () => { const a = r(13, 49), b = r(3, 6), p = a * b, t = a - a % 10; return a % 10 && put(`${a} × ${b} = ?`, p, [p + 10, p - b, p - 10], `First ${t} times ${b} is ${t * b}. Then ${a % 10} times ${b} is ${a % 10 * b}. Add them.`, `What is ${a} times ${b}?`); });
    many(5, () => { const a = r(120, 780), b = [98, 99, 199, 198][r(0, 3)], h = Math.ceil(b / 100) * 100; return a % 10 && put(`${a} + ${b} = ?`, a + b, [a + b + 10, a + h, a + b - 1], `Add ${h} first. Then take away ${h - b}.`, `What is ${a} plus ${b}?`); });
    many(5, () => { const a = r(310, 950), b = [98, 99, 199, 198][r(0, 3)], h = Math.ceil(b / 100) * 100; return a % 10 && put(`${a} − ${b} = ?`, a - b, [a - h, a - b - 10, a - b + 10], `Take away ${h} first. Then give back ${h - b}.`, `What is ${a} minus ${b}?`); });
    [['A burger costs $4.60. You pay with $10. How much do you get back?', '$5.40', '$6.40', '$5.60', '$4.40', 'From 4 dollars 60 to 5 dollars is 40 cents. Then 5 dollars more.', 'A burger costs 4 dollars and 60 cents. You pay with 10 dollars. How much do you get back?'], ['How many minutes are in 2 hours 15 minutes?', '135', '215', '120', '75', 'One hour has 60 minutes. Two hours are 120, and 15 more make 135.'], ['A film starts at 3.40 p.m. and lasts 50 minutes. When does it end?', '4.30 p.m.', '3.90 p.m.', '4.20 p.m.', '4.50 p.m.', 'Twenty minutes bring you to 4 o’clock. Then add 30 more.', 'A film starts at 3 40 in the afternoon and lasts 50 minutes. When does it end?'], ['How many grams are in 3 kg 50 g?', '3050 g', '350 g', '3500 g', '30 050 g', 'One kilogram is 1000 grams. So 3000 and 50.', 'How many grams are in 3 kilograms and 50 grams?'], ['A rectangle is 9 cm long and 4 cm wide. What is its perimeter?', '26 cm', '36 cm', '13 cm', '22 cm', 'Walk around it: 9 and 4 and 9 and 4.', 'A rectangle is 9 centimetres long and 4 centimetres wide. What is its perimeter?'], ['A square has sides of 7 cm. What is its area?', '49 square cm', '28 square cm', '14 square cm', '42 square cm', 'Seven rows with seven small squares in each row.', 'A square has sides of 7 centimetres. What is its area?'], ['6 boxes hold 8 pens each. 15 pens are lost. How many are left?', '33', '48', '63', '23', 'First 6 times 8 is 48. Then take away 15.'], ['Mia has 3 times as many stickers as Ben. Ben has 24. How many do they have together?', '96', '72', '48', '27', 'Ben is one part and Mia is three parts. That makes 4 times 24.']].forEach(([q, a, b, c, d, w, sq]) => put(q, a, [b, c, d], w, sq));
    [[2, 3, 4, 6], [3, 4, 6, 8], [1, 2, 5, 10]].forEach(([a, b, c, d]) => put(`Which fraction is bigger: ${a}/${b} or ${c}/${d}?`, 'They are equal', [`${a}/${b}`, `${c}/${d}`], `${a}/${b} is the same as ${c}/${d}.`, `Which fraction is bigger: ${fr(a, b)}, or ${fr(c, d)}?`, `${up(fr(a, b))} is the same as ${fr(c, d)}.`));
    return L;
  })();
  const rows = [...cut(SCI, 's'), ...cut(ENG, 'e'), ...MATHS];
  const Z = J.Quiz = { rows }, R = Math.random, pick = l => l[R() * l.length | 0]; let A = {}, t = 120, last = 0, here = '', seen = {}; Z.on = a => { A = a; };
  const START = ['Joshua, can you help me? I have a question!', 'You are so clever. Can you teach me something?', 'Hmm, I am thinking about something. Do you know it?'], NO = ['Hmm, I do not think that is right. Think again!', 'Are you sure? It does not sound right to me. Try once more!', 'Oh, I am not so sure. Have another think!'], YES = ['Yes! You are so clever! Thank you for teaching me!', 'Yay! Now I know it too! Thank you, best teacher!', 'You did it! I will never forget that. Thank you!'];
  Z.NO = NO; Z.lines = () => [...START, ...NO, ...YES, ...rows.flatMap(q => [q[7] || q[0].replace(/___/g, 'something'), q[8] || q[5]])];
  let kind = ''; Z.soon = s => { t = s; };
  /** Fractions are written with a line. */
  const put = (e, s) => { e.textContent = ''; s.split(/(\d+\/\d+)/).forEach(x => { const m = /^(\d+)\/(\d+)$/.exec(x); if (!m) return e.append(x); const f = document.createElement('span'), a = document.createElement('i'), b = document.createElement('i'); f.className = 'frac'; a.textContent = m[1]; b.textContent = m[2]; f.setAttribute('aria-label', x); f.append(a, b); e.append(f); }); };
  /** What a place makes her think of. */
  const KIND = n => /Zoo|Bird|Garden|Botanic|Bishan|treetop|Science|waterfall|Kayak/i.test(n) ? 's' : /Burger|IKEA|Hawker|Orchard|Anchorpoint|shops|Chinatown|Little India|Flyer|Airport|Excel/i.test(n) ? 'm' : /Library|School|museum|Gallery|theatre|Raffles|Istana|Haw Par/i.test(n) ? 'e' : '';
  /** Every third question must be answered before the game goes on. An open one is kept, so leaving the world does not skip it. */
  const MUST = () => KX.key('bp-must'), COUNT = () => KX.key('bp-asks'); let world = null;
  Z.must = () => { const m = KX.ls.get(MUST(), null); return Number.isInteger(m) && rows[m] ? m : null; };
  Z.tick = (G, dt) => { if (world !== G) { world = G; if (!J.JAC && Z.must() !== null) t = Math.min(t, 5); } t -= dt; last += dt; if (J.JAC || t > 0 && !(last > 75 && G.age % 2 < dt)) return; const p = G.p, at = G.W.town && G.W.town.places.find(q => Math.hypot(q.x - p.x, q.z - p.z) < q.r + 2), nw = at && at.name !== here && !seen[at.name]; if (t > 0 && !nw) return; if (t <= 0) t = 8; if (G.state !== 'play' || G.bag || G.foe || G.train || G.lap || G.spin || G.toy || G.sky || G.ride || p.wet || p.fly || p.hp < 8 || J.Cards.on() || J.Pal.open || J.Ask.now() || J.Lab.busy() || !G.ents.some(e => e.kind === 'natalie')) return; t = 75; last = 0; if (at) { here = at.name; seen[here] = 1; } kind = at ? KIND(at.name) : ''; if (Z.must() !== null) return Z.ask(true); const c = (KX.ls.get(COUNT(), 0) || 0) + 1; KX.ls.set(COUNT(), c); if (c % 3 === 0) return Z.ask(true); J.Pal.say(G, pick(START), 12, true, () => Z.ask(), 'help her'); };
  Z.ask = must => {
    const G = A.G(), k = KX.key('bp-quiz2'); let left = KX.ls.get(k, null); if (!Array.isArray(left) || !left.length) left = rows.map((_, i) => i).sort(() => R() - .5); const w = kind || 'sem'[(KX.ls.get(KX.key('bp-quizn'), 0) || 0) % 3], i = left.find(x => rows[x] && rows[x][6] === w), n0 = i === undefined ? left.find(x => rows[x]) : i, open = must ? Z.must() : null, at = open !== null ? open : n0 === undefined ? 0 : n0, q = rows[at]; if (i === undefined) left = [...left, ...rows.map((_, x) => x).filter(x => rows[x][6] === w && x !== at).sort(() => R() - .5)]; KX.ls.set(KX.key('bp-quizn'), (KX.ls.get(KX.key('bp-quizn'), 0) || 0) + 1); kind = ''; last = 0; t = 200 + R() * 80; J.Pal.hush(); A.stop(); const bye = () => { A.hush(); A.resume(); };
    if (must) KX.ls.set(MUST(), at); const born = performance.now(); let think = 0;
    const p = A.panel(`<h2>Natalie asks</h2>${must ? '<p class="who">She really needs your help with this one. Answer it, then you can play on.</p>' : ''}<p class="say"></p><div class="four4"></div><p class="tell" aria-live="polite"></p>`, must ? [] : [['Later', '', bye]], must ? null : bye), tell = p.querySelector('.tell'); p.classList.add('wide'); put(p.querySelector('.say'), q[0]); if (q[6] === 'm') p.classList.add('sum'); A.say(q[7] || q[0].replace(/___/g, 'something')); let tries = 0;
    q.slice(1, 5).filter(Boolean).map((x, n) => [x, !n]).sort(() => R() - .5).forEach(([x, ok]) => { const b = document.createElement('button'); put(b, x); b.onclick = () => { const now = performance.now(); if (must && (now - born < 700 || now < think)) return; if (!ok) { b.disabled = true; tries++; if (must) { think = now + 2500; const f = p.querySelector('.four4'); f.classList.add('think'); setTimeout(() => f.classList.remove('think'), 2500); } const m = pick(NO); tell.textContent = m; J.snd.play('click', .5); return A.say(m); } if (must) KX.ls.set(MUST(), null); KX.ls.set(k, left.filter(x => x !== at)); [...p.querySelectorAll('.four4 button')].forEach(c => { c.disabled = c !== b; }); b.classList.add('yes'); b.onclick = null; put(tell, q[5]); const a = p.querySelector('.acts'); a.textContent = ''; const y = pick(YES); J.snd.play('make', .8); A.say(q[8] || q[5]); const go = document.createElement('button'); go.className = 'b gold'; go.textContent = 'You are welcome!'; go.onclick = () => { bye(); Z.dance(y); }; a.append(go); go.focus(); }; p.querySelector('.four4').append(b); }); if (document.activeElement) document.activeElement.blur(); void tries; void G;
  };
  /** She jumps, spins, and then hugs him with hearts. */
  Z.dance = words => { const G = A.G(), e = G.ents.find(e => e.kind === 'natalie'); if (!e) return; e.dance = 5; G.p.pitch = Math.max(-.2, Math.min(.05, G.p.pitch)); J.snd.goal(); J.Pal.say(G, words, 5.5); };
  Z.move = (e, dt) => {
    if (!(e.dance > 0)) return false; const G = A.G(), p = G.p, was = e.dance, fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw), hug = was < 1.8, d = hug ? .85 : 2.2; e.dance -= dt; if (e.dance <= 0) return false;
    const k = Math.min(1, dt * 7), gx = p.x + fx * d, gz = p.z + fz * d, solid = G.W.get(Math.floor(gx), Math.floor(p.y + .5), Math.floor(gz)); if (!(solid && J.blocks[solid] && !J.blocks[solid].soft)) { e.x += (gx - e.x) * k; e.z += (gz - e.z) * k; } e.vx = e.vz = e.vy = 0; e.age = (e.age || 0) + dt; const face = Math.atan2(p.x - e.x, p.z - e.z);
    e.y = p.y + (hug ? 0 : Math.abs(Math.sin(was * 6)) * .7); e.yaw = hug ? face : face + was * 7.5; if (Math.floor(was * 7) !== Math.floor(e.dance * 7) && (hug || R() < .5)) A.puff(e.x + (R() - .5) * .7, e.y + e.h * .8 + R() * .4, e.z + (R() - .5) * .7, 'heart'); return true;
  };
})(window.JM);
