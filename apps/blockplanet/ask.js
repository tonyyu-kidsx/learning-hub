'use strict';
/* Every few minutes Natalie has a question about science or English. Joshua teaches her: he picks one of four answers.
 * Not right yet: she asks him to think again. Right: she jumps, spins and hugs him. question|right|wrong|wrong|wrong|why */
(function (J) {
  const rows = `
Which part of a plant drinks water from the soil?|The roots|The flower|The leaves|The fruit|The roots take in water and hold the plant in the ground.
What do plants need to make their own food?|Sunlight, water and air|Milk and sugar|Only soil|Darkness and heat|Green leaves use sunlight, water and air to make food.
Which animal is an insect?|An ant|A spider|A snail|A worm|Insects have six legs. A spider has eight, so it is not an insect.
What does a caterpillar turn into?|A butterfly or a moth|A beetle|A spider|A worm|First egg, then caterpillar, then pupa, then butterfly or moth.
Water becomes ice. What happened to it?|It got very cold|It got very hot|It became dry|It became salty|Water freezes at 0 degrees Celsius.
Which thing will a magnet pull?|An iron nail|A wooden spoon|A plastic cup|A rubber band|Magnets pull iron and steel, but not wood, plastic or rubber.
Where does the water in a puddle go on a hot day?|Into the air|Into the Moon|Under the road only|It turns into sand|It becomes water vapour. We say it evaporates.
Which one gives out its own light?|The Sun|The Moon|A mirror|A window|The Moon and a mirror only reflect light from something else.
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
Which one is a living thing?|A mushroom|A robot|A cloud|A river|A mushroom grows, needs food and makes new mushrooms.
Which food helps you most to grow strong muscles?|Fish and eggs|Sweets|Soft drinks|Chips|They have lots of protein.
Choose the right word: "She ___ to school every day."|walks|walk|walking|walked|One person, every day: she walks.
Choose the right word: "Yesterday we ___ a tall tower."|built|build|builds|building|Yesterday is in the past. Build becomes built.
Which word means almost the same as "happy"?|Glad|Angry|Tired|Late|Glad and happy are synonyms.
Which word is the opposite of "ancient"?|Modern|Old|Huge|Quiet|Ancient means very old. Modern means of today.
What is more than one "child"?|Children|Childs|Childrens|Childes|Child is special. We say children.
Choose the right word: "There are three ___ on the farm."|sheep|sheeps|sheepes|a sheep|One sheep, three sheep. The word does not change.
Choose the right word: "The cat hid ___ the table."|under|during|until|between|Under tells us where the cat is.
Which sentence is right?|He doesn't like rain.|He don't like rain.|He not like rain.|He doesn't likes rain.|After doesn't, the verb has no s.
What does "enormous" mean?|Very big|Very small|Very fast|Very old|An elephant is enormous.
Which word is an adjective in "The brave girl climbed up"?|brave|girl|climbed|up|An adjective tells us more about a noun.
Choose the right word: "I was hungry, ___ I ate a burger."|so|but|or|because|So tells us what happened because of it.
What does "exhausted" mean?|Very tired|Very hungry|Very clever|Very clean|After a long race you feel exhausted.
Which word is spelled right?|because|becaus|becuase|becose|Big elephants can always understand small elephants: b-e-c-a-u-s-e.
Choose the right word: "This is ___ umbrella."|an|a|two|some|We say an before a vowel sound.
What is the past of "go"?|went|goed|gone to|goes|Today I go. Yesterday I went.
Choose the right word: "This bike is ___ than mine."|faster|fast|fastest|more fast|We compare two things, so we use faster.
What do we put at the end of a question?|A question mark|A comma|A full stop|Nothing|A question mark shows that somebody is asking.
What does "whisper" mean?|To speak very softly|To shout loudly|To jump high|To write fast|You whisper in a library.
Which word is a verb in "Birds sing sweetly"?|sing|Birds|sweetly|None|A verb tells us what somebody does.
"It is raining cats and dogs" means …|it is raining a lot|pets fall from the sky|the rain is over|dogs like rain|It is a funny way to say that the rain is very heavy.`.trim().split('\n').map(l => l.split('|'));
  const Z = J.Quiz = { rows }, R = Math.random, pick = l => l[R() * l.length | 0]; let A = {}, t = 210; Z.on = a => { A = a; };
  const START = ['Joshua, can you help me? I have a question!', 'You are so clever. Can you teach me something?', 'Hmm, I am thinking about something. Do you know it?'], NO = ['Hmm, I do not think that is right. Think again!', 'Are you sure? It does not sound right to me. Try once more!', 'Oh, I am not so sure. Have another think!'], YES = ['Yes! You are so clever! Thank you for teaching me!', 'Yay! Now I know it too! Thank you, best teacher!', 'You did it! I will never forget that. Thank you!'];
  Z.lines = () => [...START, ...NO, ...YES, ...rows.flatMap(q => [q[0].replace(/___/g, 'something'), q[5]])];
  Z.soon = s => { t = s; };
  Z.tick = (G, dt) => { t -= dt; if (J.JAC || t > 0) return; t = 8; const p = G.p; if (G.state !== 'play' || G.bag || G.foe || G.train || G.lap || G.spin || G.toy || G.sky || G.ride || p.wet || p.fly || p.hp < 8 || J.Cards.on() || J.Pal.open || J.Ask.now() || !G.ents.some(e => e.kind === 'natalie')) return; t = 75; J.Pal.say(G, pick(START), 12, true, Z.ask, 'help her'); };
  Z.ask = () => {
    const G = A.G(), k = KX.key('bp-quiz'); let left = KX.ls.get(k, null); if (!Array.isArray(left) || !left.length) left = rows.map((_, i) => i).sort(() => R() - .5); const i = left[0] % rows.length, q = rows[i]; t = 240 + R() * 120; J.Pal.hush(); A.stop(); const bye = () => { A.hush(); A.resume(); };
    const p = A.panel('<h2>Natalie asks</h2><p class="say"></p><div class="four4"></div><p class="tell" aria-live="polite"></p>', [['Later', '', bye]], bye), tell = p.querySelector('.tell'); p.classList.add('wide'); p.querySelector('.say').textContent = q[0]; A.say(q[0].replace(/___/g, 'something')); let tries = 0;
    q.slice(1, 5).map((x, n) => [x, !n]).sort(() => R() - .5).forEach(([x, ok]) => { const b = document.createElement('button'); b.textContent = x; b.onclick = () => { if (!ok) { b.disabled = true; tries++; const m = pick(NO); tell.textContent = m; J.snd.play('click', .5); return A.say(m); } KX.ls.set(k, left.slice(1)); [...p.querySelectorAll('.four4 button')].forEach(c => { c.disabled = c !== b; }); b.classList.add('yes'); b.onclick = null; tell.textContent = q[5]; const a = p.querySelector('.acts'); a.textContent = ''; const y = pick(YES); J.snd.play('make', .8); A.say(q[5]); const go = document.createElement('button'); go.className = 'b gold'; go.textContent = 'You are welcome!'; go.onclick = () => { bye(); Z.dance(y); }; a.append(go); go.focus(); }; p.querySelector('.four4').append(b); }); if (document.activeElement) document.activeElement.blur(); void tries; void G;
  };
  /** She jumps, spins, and then hugs him with hearts. */
  Z.dance = words => { const G = A.G(), e = G.ents.find(e => e.kind === 'natalie'); if (!e) return; e.dance = 5; G.p.pitch = Math.max(-.2, Math.min(.05, G.p.pitch)); J.snd.goal(); J.Pal.say(G, words, 5.5); };
  Z.move = (e, dt) => {
    if (!(e.dance > 0)) return false; const G = A.G(), p = G.p, was = e.dance, fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw), hug = was < 1.8, d = hug ? .85 : 2.2; e.dance -= dt; if (e.dance <= 0) return false;
    const k = Math.min(1, dt * 7), gx = p.x + fx * d, gz = p.z + fz * d, solid = G.W.get(Math.floor(gx), Math.floor(p.y + .5), Math.floor(gz)); if (!(solid && J.blocks[solid] && !J.blocks[solid].soft)) { e.x += (gx - e.x) * k; e.z += (gz - e.z) * k; } e.vx = e.vz = e.vy = 0; e.age = (e.age || 0) + dt; const face = Math.atan2(p.x - e.x, p.z - e.z);
    e.y = p.y + (hug ? 0 : Math.abs(Math.sin(was * 6)) * .7); e.yaw = hug ? face : face + was * 7.5; if (Math.floor(was * 7) !== Math.floor(e.dance * 7) && (hug || R() < .5)) A.puff(e.x + (R() - .5) * .7, e.y + e.h * .8 + R() * .4, e.z + (R() - .5) * .7, 'heart'); return true;
  };
})(window.JM);
