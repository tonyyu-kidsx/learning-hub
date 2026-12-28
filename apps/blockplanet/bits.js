'use strict';
/* A little to learn inside what the boys like best. Never a window, never a must, a few a day.
 * Jacob builds and digs: a short note about the block in his hand, and (Enter) one quick question for 5 dollars (2 at the second try). It also comes while he walks, rides or flies.
 * Joshua flies his dragon: a question, three balloons in the air, he flies into the right one: 5 dollars, or 2 after a wrong balloon. She says how much it is worth.
 * Notes for the parent page: trail.js T.bit(). Facts and questions written for this app (Secondary 3 to 4 and Primary 3). */
(function (J) {
  const Q = J.Bits = {}, JAC = J.JAC, R = Math.random, F = Math.floor, mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, mix = l => l.map(x => [R(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), pick = l => l[R() * l.length | 0];
  const cut = s => s.trim().split('\n').map(l => l.split('|'));
  /* block (or put / dig for any) | title | the note | question | right | wrong | wrong | why */
  const NOTE = cut(`
iron|Iron from rock|Iron ore is mostly iron oxide. In a blast furnace, carbon monoxide takes the oxygen away and leaves the metal. Losing oxygen is called reduction.|What happens to iron oxide in the furnace?|It is reduced|It is oxidised|It evaporates|It loses oxygen, so it is reduced.
iron|Why bikes rust|Iron needs both water and oxygen to rust. Paint, oil or a zinc coat keeps them out. That is why you oil a chain after rain.|What does iron need to rust?|Water and oxygen|Only water|Only heat|Take one of the two away, and rusting stops.
gold|Gold stays shiny|Gold is near the bottom of the reactivity series. It hardly reacts with air or water, so people find it as pure metal in the ground.|Why is gold found as pure metal?|It is very unreactive|It is very light|It melts easily|Reactive metals are found in compounds instead.
diamond|Diamond and pencil|Diamond and graphite are both pure carbon. In diamond each atom holds four others, so it is very hard. In graphite the layers slide, so it writes.|How many bonds does each carbon atom in diamond have?|Four|Two|Three|Four strong bonds in all directions make it hard.
coal|Burning coal|Coal is mostly carbon. With enough oxygen it burns to carbon dioxide. With too little oxygen it makes carbon monoxide, a poisonous gas with no smell.|Which gas forms when there is too little oxygen?|Carbon monoxide|Carbon dioxide only|Hydrogen|This is incomplete combustion.
redstone|A circuit|Current is the flow of charge. Resistance slows it down. For a resistor, V = I × R.|12 V drives 2 A through a lamp. What is its resistance?|6 Ω|24 Ω|10 Ω|R = V ÷ I = 12 ÷ 2 = 6 Ω.
sand,glass|Glass and light|Light slows down when it goes from air into glass, so it bends towards the normal. That is refraction. Lenses use it.|Light goes from air into glass. How does it bend?|Towards the normal|Away from the normal|It never bends|It is slower in glass, so it bends towards the normal.
sand|Settling|Sand does not dissolve in water, so a filter catches it. Salt dissolves and goes through. To get the salt back, you evaporate the water.|How do you get salt out of salt water?|Evaporate the water|Use a filter|Use a magnet|Dissolved salt passes through a filter.
stone,cobble,brick|Pressure under a wall|Pressure is force divided by area. A wide base spreads the weight, so the ground is pressed less.|A 600 N block stands on 2 m². What is the pressure?|300 Pa|1200 Pa|602 Pa|600 N ÷ 2 m² = 300 Pa.
stone,cobble|Density|Density is mass divided by volume. Most rock is about 2.7 g/cm³ and water is 1 g/cm³, so rock sinks.|A stone has a mass of 54 g and a volume of 20 cm³. What is its density?|2.7 g/cm³|34 g/cm³|0.37 g/cm³|54 ÷ 20 = 2.7.
log,planks|Burning wood|A tree takes in carbon dioxide while it grows. When the wood burns, that carbon goes back into the air.|What do plants take from the air for photosynthesis?|Carbon dioxide|Nitrogen|Carbon monoxide|With water and light they make glucose and oxygen.
log,leaves|Water up a tree|Water moves up through thin tubes called xylem. It leaves through tiny holes in the leaves, and that pulls more water up.|What do we call the loss of water from leaves?|Transpiration|Respiration|Digestion|Transpiration pulls water up from the roots.
dirt,grass|Living soil|Bacteria and fungi break down dead plants. That gives nutrients back to the soil. They are called decomposers.|What is the job of decomposers?|Break down dead things|Make sunlight|Eat only live animals|Without them nutrients would stay locked in dead matter.
gravel,dirt|Work in digging|Work is force times distance in the direction of the force. It is measured in joules, like energy.|You push with 50 N for 4 m. How much work is that?|200 J|54 J|12.5 J|50 N × 4 m = 200 J.
torch,lantern|Fire triangle|Fire needs fuel, heat and oxygen. A blanket over a flame takes the oxygen away, and the fire dies.|How does a fire blanket stop a fire?|It keeps oxygen out|It adds fuel|It makes heat|No oxygen, no fire.
torch|Light and distance|Move twice as far from a small lamp and you get only a quarter of the light. Three times as far gives a ninth.|You move 2 times as far away. How much light is left?|A quarter|A half|An eighth|It goes with one over the distance squared.
ice,snow|Melting|While ice melts, it takes in heat but stays at 0 °C. The energy breaks the hold between the particles.|What happens to the temperature while ice melts?|It stays the same|It rises fast|It falls|All the heat goes into the change of state.
door|A door is a lever|Moment is force times the distance from the hinge. The handle is far from the hinge, so a small push is enough.|You push with 10 N, 0.8 m from the hinge. What is the moment?|8 Nm|10.8 Nm|12.5 Nm|10 × 0.8 = 8 Nm.
door,trapdoor|Balance|A seesaw balances when both moments are equal. A lighter person sits further out.|40 N sits 3 m from the middle. Where does 60 N balance it?|2 m|3 m|4.5 m|40 × 3 = 120, and 120 ÷ 60 = 2.
stairs|Slope|The gradient tells how steep something is: rise divided by run.|Stairs go up 3 m over 4 m. What is the gradient?|0.75|1.33|7|3 ÷ 4 = 0.75.
stairs,ladder|The ladder rule|With a right angle, a² + b² = c². A ladder, the wall and the ground make such a triangle.|The wall is 4 m, the ground 3 m. How long is the ladder?|5 m|7 m|6 m|9 + 16 = 25, and √25 = 5.
planks,slab|Area and paint|When a wall gets twice as long and twice as high, its area gets four times as big.|A 3 m by 5 m wall doubles both ways. What is the new area?|60 m²|30 m²|45 m²|6 × 10 = 60.
glass|Heat in a house|Air between two sheets of glass is a poor conductor, so less heat gets through.|Why does double glass keep heat out?|Trapped air conducts badly|Glass is a metal|It makes wind|Gases are poor conductors.
wool|Keeping warm|Wool does not make heat. It traps air, and the air slows down the heat that leaves you.|What does wool really do?|It traps air|It makes heat|It cools the air|Trapped air is a good insulator.
obsidian|Fast or slow|Rock that cools slowly grows large crystals. Rock that cools fast has tiny ones, or none at all, like obsidian.|Which rock has large crystals?|One that cooled slowly|One that cooled fast|One that never melted|Slow cooling gives crystals time to grow.
bricks,clay|Baked for good|Firing clay is a chemical change. New substances form, so a brick never turns back into soft clay.|What kind of change is firing clay?|A chemical change|A change of state|No change|New substances form, and it is hard to undo.
put|Strong shapes|A square frame can lean over. A triangle cannot change its shape, so roofs, cranes and bike frames use triangles.|Why do bike frames use triangles?|They keep their shape|They look fast|They weigh nothing|Three fixed sides give only one shape.
put|How many blocks?|The volume of a box is length × width × height. For an empty house, take the inside away.|How many blocks fill a box of 5 × 4 × 3?|60|12|47|5 × 4 × 3 = 60.
put|Scale|A plan with the scale 1 : 50 means that 1 cm on paper is 50 cm for real.|A wall is 6 cm on a 1 : 50 plan. How long is it?|3 m|30 m|56 cm|6 × 50 = 300 cm = 3 m.
put|Percent of a build|To find a percentage, divide the part by the whole and multiply by 100.|You placed 45 of 60 blocks. How much is done?|75%|45%|15%|45 ÷ 60 = 0.75.
put|Word: foundation|A foundation is the strong base under a building. People also use it for ideas: "Sleep is the foundation of good training."|What is the foundation of a building?|The base under it|The roof|The front door|It carries everything above it.
put|Word: sturdy|Sturdy means strong and not easily broken. You can say it about a chair, a bridge or a person.|Which one is sturdy?|A thick oak table|A paper cup|A soap bubble|It is strong and hard to break.
put|Falling|Without air, a hammer and a feather fall equally fast. Near the Earth, every second adds about 10 m/s.|A stone falls for 3 s. How fast is it, without air?|30 m/s|3 m/s|13 m/s|10 m/s more every second.
dig|Deep and hot|It gets hotter as you go down, about 25 °C for each kilometre. Very deep mines need cooling.|How much hotter is it 2 km down?|About 50 °C|About 5 °C|About 25 °C|2 × 25 = 50.
dig|Layers of time|In flat layers of rock, the lowest layer is usually the oldest. Fossils tell which animals lived then.|Which flat layer is usually the oldest?|The lowest|The highest|The middle|It was laid down first.
dig|A pick is a wedge|The tip of a pick is tiny, so the same force gives a huge pressure and cracks the rock.|Why does a sharp tip cut better?|Smaller area, more pressure|Bigger area, more pressure|Less force is needed for weight|Pressure = force ÷ area.
dig|Sound in rock|Sound travels faster in solids than in air, because the particles are closer together.|Where is sound fastest?|In rock|In air|In empty space|In empty space there is no sound at all.
dig|Power|Power is work divided by time. Doing the same work in half the time takes twice the power, on a bike too.|600 J in 3 s. What is the power?|200 W|1800 W|603 W|600 ÷ 3 = 200 W.
dig|Word: excavate|To excavate means to dig carefully. Scientists excavate old towns with small brushes, so that nothing breaks.|Who excavates?|People who look for old things in the ground|People who paint walls|People who fly planes|They dig slowly and carefully.
dig|Word: resource|A resource is something useful that we have. Non-renewable resources, such as coal, cannot be made again in our lifetime.|Which resource is renewable?|Wind|Coal|Oil|Wind does not run out when we use it.`).map(r => ({ on: r[0].split(','), t: r[1], x: r[2], q: r[3], o: r.slice(4, 7), why: r[7] }));
  /* question | right | wrong | wrong | what Natalie says afterwards */
  const SKY = cut(`
Why is a bat not a bird?|It has fur|It can fly|It sleeps|A bat has fur and gives milk to its babies, so it is a mammal.
Which animal group has moist skin?|Amphibians|Reptiles|Birds|Frogs are amphibians. Reptiles have dry scales.
Which one is a fungus?|Yeast|Moss|Fern|Yeast is a very small fungus. It makes bread rise.
Which plant part makes most of the food?|The leaf|The root|The flower|Leaves catch the light and make food.
Which comes just before the adult butterfly?|The pupa|The egg|The larva|Egg, larva, pupa, adult. That is four stages.
A cockroach has three stages. Which one is missing?|The pupa|The egg|The nymph|Its stages are egg, nymph and adult.
Two north poles face each other. What happens?|They repel|They attract|Nothing|Like poles repel. Unlike poles attract.
How do you make a steel nail into a magnet?|Stroke it with a magnet|Put it in water|Paint it|Stroke it many times in the same direction.
Which of these is not magnetic?|Copper|Iron|Steel|Magnets attract iron and steel, but not copper.
Which material is waterproof and bends easily?|Rubber|Glass|Cotton|Rubber keeps water out and it is flexible.
Which part of the food path takes in digested food?|Small intestine|Mouth|Gullet|Digested food passes into the blood in the small intestine.
What do the lungs take from the air?|Oxygen|Nitrogen|Dust|The blood then carries the oxygen round your body.
Which system lets you bend your arm?|Muscles and bones|Stomach|Lungs|Muscles pull on the bones.
Why do we see a book in a bright room?|It reflects light|It makes light|It is warm|Light bounces off the book into our eyes.
What makes a shadow bigger?|Move nearer the lamp|Move away from it|Use a softer lamp|Nearer to the lamp, the object blocks more light.
Which one is a source of heat?|The Sun|A blanket|A jacket|A blanket only keeps your own heat in.
4082 is 4000 + ? + 2|80|8|800|The digit 8 stands in the tens place, so it is 80.
What comes next? 2450, 2550, 2650, ...|2750|2660|3650|The numbers go up by one hundred.
What is 1000 less than 7036?|6036|7026|6936|Only the thousands digit changes.
What is 3405 + 278?|3683|3673|3783|5 plus 8 is 13, so you carry 1 to the tens.
What is 5000 − 1260?|3740|4740|3840|1260 plus 3740 makes 5000.
7 boxes have 8 toys each. 6 toys break. How many are good?|50|56|62|7 times 8 is 56. Then 56 minus 6 is 50.
How many groups of 6 are in 48?|8|7|9|6 times 8 is 48.
29 sweets for 4 children. How many are left over?|1|3|5|4 times 7 is 28, so 1 is left over.
What is 34 × 6?|204|184|240|30 times 6 is 180, and 4 times 6 is 24.
What is 84 ÷ 7?|12|11|14|7 times 12 is 84.
A film starts at 2.45 p.m. and lasts 50 minutes. When does it end?|3.35 p.m.|3.25 p.m.|2.95 p.m.|15 minutes to 3 o'clock, then 35 minutes more.
What is 2 km 75 m in metres?|2075 m|275 m|2750 m|2 kilometres are 2000 metres.
What is 3 kg − 850 g?|2 kg 150 g|2 kg 850 g|3 kg 150 g|3000 minus 850 is 2150 grams.
Which fraction is the same as one half?|3/6|2/6|3/4|3 is half of 6.
Which fraction is the biggest?|2/3|2/5|2/9|With the same top number, fewer parts means bigger parts.
What is 3/8 + 4/8?|7/8|7/16|1/8|The parts stay eighths. 3 plus 4 is 7.
A rectangle is 9 cm long and 4 cm wide. What is its area?|36 cm²|26 cm²|13 cm²|Area is length times width.
The same rectangle, 9 cm by 4 cm. What is its perimeter?|26 cm|36 cm|13 cm|9 + 4 + 9 + 4 = 26.
I pay $10 for 3 pens of $2.40 each. What is my change?|$2.80|$7.20|$3.80|3 pens cost $7.20.
Neither of the boys ... late.|was|were|are|Neither means not one and not the other, so we say was.
She ... her homework before dinner yesterday.|finished|finishes|has finish|Yesterday tells us that it is in the past.
The dragon flew ... the clouds, not over them.|through|among of|across to|Through means from one side to the other, inside.
We took an umbrella ... it was raining.|because|although|but|Because gives the reason.
Which word means the same as brave?|courageous|careless|curious|A courageous person faces danger.
What does reluctant mean?|Not wanting to|Very happy to|Too late for|A reluctant child does not really want to do it.
One leaf, many ...|leaves|leafs|leafes|The f changes to v, and we add es.
The box is too heavy. I cannot lift it by ...|myself|himself|itself|I goes with myself.`);
  const HEY = ["Joshua, a five-dollar question! Fly into the right balloon!", "Look, three balloons! The right one gives you five dollars!", "Here comes a sky question. It is worth five dollars. You can do it!"], YES = ["Yes! You got it! Five dollars for you!", "Right! You are so clever! You earned five dollars!", "Hooray, that is it! Five dollars!"], AGAIN = ["Now you have it! Two dollars for you!", "Yes, that is the one! You still get two dollars!"], NO = ["Not that one. Try another balloon, you can still get two dollars!", "Pop! Not that one. Think again, there are still two dollars!"];
  const PAY = 5, PAY2 = 2, HER = {"chloe": {"ask": ["Jacob, a quick question for five dollars! Want to try?", "Hey Jacob, do you want to earn five dollars? Just one question!"], "yes": ["Yes! Five dollars for you, Jacob!", "You got it! That is five dollars!"], "no": ["Not quite. One more try, and you still get two dollars!"], "two": ["There you go! Two dollars for you!"], "end": ["No money this time, but now you know it!"]}, "saff": {"ask": ["Here is a question for you, Jacob. It is worth five dollars.", "Five dollars for one good answer, Jacob. Shall we see?"], "yes": ["Well done, Jacob. You earned five dollars.", "That is right. Five dollars, and you deserve them."], "no": ["Not that one. Think again. There are still two dollars in it."], "two": ["Now it is right. Two dollars for you."], "end": ["That one was hard. Read why, and you will know it next time."]}}; Q.her = HER;
  const FRESH = SKY.map(r => ({ q: r[0], o: r.slice(1, 4), why: r[4], s: 'new', f: 'new' })), OWN = NOTE.map(r => ({ q: r.q, o: r.o, why: r.why, t: r.t, x: r.x, f: 'new', s: 'build' }));
  /** How a line is spoken: signs as words. */
  const PART = { 2: 'half', 3: 'third', 4: 'quarter', 5: 'fifth', 6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth', 11: 'eleventh', 12: 'twelfth' }, loud = t => String(t).replace(/(\d+)\/(\d+)/g, (m, x, y) => PART[y] ? `${x} ${+x === 1 ? PART[y] : +y === 2 ? 'halves' : PART[y] + 's'}` : `${x} over ${y}`).replace(/\//g, ' over ').replace(/_{2,}/g, 'blank').replace(/(\d) ?× ?(\d)/g, '$1 times $2').replace(/ × /g, ' times ').replace(/ ?÷ ?/g, ' divided by ').replace(/ − /g, ' minus ').replace(/ \+ /g, ' plus ').replace(/ = /g, ' is ').replace(/ cm²/g, ' square centimetres').replace(/\b(\d+) cm\b/g, '$1 centimetres').replace(/\b(\d+) kg\b/g, '$1 kilograms').replace(/\b(\d+) km\b/g, '$1 kilometres').replace(/\b(\d+) ?g\b/g, '$1 grams').replace(/\b(\d+) m\b/g, '$1 metres').replace(/\b1 (centimetre|kilogram|kilometre|gram|metre)s\b/g, '1 $1').replace(/\?+$/, '?').replace(/ ?\.\.\.\??/g, ' blank').replace(/ \?(?= )/g, ' what').trim(); Q.loud = loud; Q.fresh = FRESH;
  Q.lines = () => [...HEY, ...YES, ...AGAIN, ...NO, ...SKY.flatMap(r => [loud(r[0]), loud(r[4])])]; Q.notes = NOTE; Q.sky9 = SKY;
  let A = {}; Q.on = a => { A = a; J.Learn.load(); }; Q.hit = () => {}; Q.tick = () => {}; Q.draw = () => {}; Q.key = () => false; Q.off = () => {}; Q.busy = () => false; if (!document.querySelector) return;
  const today = () => new Date(J.clock() + 288e5).toISOString().slice(0, 10), KEY = KX.key('bp-bits'), st = () => { const s = KX.ls.get(KEY, {}) || {}; if (s.day !== today()) { s.day = today(); s.n = 0; } return s; };
  const count = () => { const s = st(); s.n++; KX.ls.set(KEY, s); J.Learn.shown(); };
  const free = G => G && G.state === 'play' && !G.bag && !G.foe && !G.train && !G.toy && !G.spin && !J.Pal.open && !J.Cards.on() && !(J.Road && J.Road.on());

  if (JAC) {
    /* ---------- Jacob: a note while he builds or digs ---------- */
    const MAX = 4, GAP = 420, says = k => { if (A.read()) J.Nat.only(pick(HER[cur.who][k])); }; let el = null, wait = 150, n = 0, mv = 0, turn = 0, last = [], cur = null, left = 0;
    Q.busy = () => !!cur; Q.asking = () => !!(cur && cur.open && el && !el.hidden); /* he opened the question: this is learning, not play */ Q.hit = (what, id) => { n++; const b = J.blocks[id]; if (b) last = [[what, b.key], ...last].slice(0, 12); };
    Q.off = () => { if (cur && cur.ok === undefined) J.Trail.bit(cur.two ? { t: cur.r.t, k: cur.k, ok: 0, f: cur.r.f } : { t: cur.r.t, k: cur.k, f: cur.r.f }); if (cur && cur.two && cur.ok === undefined) J.Learn.done(cur.r, false); cur = null; if (el) el.hidden = true; };
    const small = t => mk('small', 'k', t);
    function show(r, k) {
      if (!el) { el = mk('div'); el.id = 'bit'; el.setAttribute('role', 'status'); el.onclick = e => { if (!cur) return; const b = e.target.closest('button'); if (b) return answer(+b.dataset.i); if (!cur.open) open(); }; document.querySelector('#game').append(el); }
      count(); const G = A.G(); cur = { r, k, who: G.sky && G.sky.who || (turn++ % 2 ? 'chloe' : 'saff') }; left = 32; el.className = ''; el.replaceChildren(small(r.f === 'mist' ? 'One from before' : r.f === 'now' ? 'From your SSP topics' : 'Builder\'s note'), mk('h3', '', r.t), mk('p', '', r.x), mk('strong', 'pay', A.touch() ? 'Tap: one question for $5' : 'Enter: one question for $5'), small('Or just go on. It goes away by itself.')); el.hidden = false; J.snd.play('pop', .35); says('ask');
    }
    function open() { const r = cur.r; cur.open = 1; left = 60; cur.o = mix(r.o.map((t, i) => [t, !i])); const box = mk('div', 'o3'); cur.o.forEach(([t], i) => { const b = mk('button'); b.type = 'button'; b.dataset.i = i; b.append(mk('i', '', String(i + 1)), document.createTextNode(t)); box.append(b); }); el.replaceChildren(small(r.t), mk('strong', 'pay', 'Right answer: $5'), mk('p', 'q', r.q), box, small(A.touch() ? 'Tap your answer' : 'Press 1, 2 or 3')); }
    function answer(i) { if (!cur || !cur.open || cur.ok !== undefined || !cur.o[i]) return; const r = cur.r, ok = cur.o[i][1], bs = el.querySelectorAll('.o3 button'); if (bs[i].disabled) return;
      if (!ok && !cur.two) { cur.two = 1; left = 45; bs[i].disabled = true; el.querySelector('.pay').textContent = J.Think.rushed() ? 'Not quite. Read it again' : 'Not quite. One more try: $2'; J.snd.play('click', .5); if (!J.Think.rushed()) says('no'); return; }
      const first = ok && !cur.two, pay = first ? PAY : ok && !J.Think.rushed() ? PAY2 : 0; if (first || !ok || pay) says(first ? 'yes' : ok ? 'two' : 'end'); cur.ok = ok; left = Math.max(ok ? 7 : 11, r.why.length / 13); J.Trail.bit({ t: r.t, k: cur.k, ok: first ? 1 : 0, f: r.f, d: pay }); J.Learn.done(r, first); if (pay) { J.Cash.add('earn', pay, cur.k === 'build' ? 'Builder\'s note' : 'Question on the way'); J.Cash.show(); J.snd.play('make', .7); } else J.snd.play('click', .5); el.replaceChildren(ok ? mk('strong', 'pay', pay ? `Right! +$${pay}` : 'Now it is right') : small(`Not quite. It is: ${r.o[0]}`), mk('p', '', r.why)); el.classList.add(ok ? 'yes' : 'no'); }
    Q.key = c => { if (!cur || el.hidden) return false; if (c === 'Enter' && !cur.open) { open(); return true; } if (cur.open && cur.ok === undefined && /^Digit[123]$/.test(c)) { answer(+c[5] - 1); return true; } return false; };
    Q.tick = (G, dt) => {
      if (cur) { left -= dt; el.hidden = !!G.bag; if (left <= 0) Q.off(); return; } wait -= dt; const p = G.p, go = !!G.sky || Math.hypot(p.vx, p.vz) > 1.2 && !p.fly; if (go) mv += dt; const way = mv > 60, mate = G.sky && G.sky.who;
      if (wait > 0 || J.Trail.calm() || n < 14 && !way || !(free(G) || mate && G.state === 'play' && !G.bag && !G.foe && J.Road.idle()) || G.train || p.wet || p.hp < 8 || A.left() < 60) return; if (G.sky && (G.sky.land || J.Adv.busy() || J.Vault.near(G))) return; const build = n >= 14 && !G.sky && !G.ride; if (st().n >= MAX) { wait = 1200; return; }
      /* new notes fit the block in his hand; the others come from his own set */ const near = !build ? [] : OWN.filter((r, i) => NOTE[i].on.some(o => o === last[0][0] || last.some(([, k]) => k.includes(o)))); n = 0; mv = 0; wait = GAP; show(J.Learn.next(near.length ? near : OWN), build ? 'build' : G.sky ? 'sky' : 'way');
    };
    return;
  }

  /* ---------- Joshua: fly into the right balloon ---------- */
  const MAX = 6, COL = [[.93, .33, .3], [.25, .58, .93], [.98, .74, .2]]; let el = null, wait = 15, q = null; const B3 = [], say = (t, t2) => { if (A.read()) J.Nat.only(t, t2); };
  const aim = (G, k = 1) => { const p = G.p; q.yaw += Math.atan2(Math.sin(p.yaw - q.yaw), Math.cos(p.yaw - q.yaw)) * k; const s = Math.sin(q.yaw), c = Math.cos(q.yaw), l = q.o.filter(b => !b.gone), y = Math.max(88, Math.min(164, p.y + 2)); l.forEach((b, i) => { const side = (i - (l.length - 1) / 2) * 15; b.x = p.x - s * 48 + c * side; b.z = p.z - c * 48 - s * side; b.y = y; }); };
  Q.asking = () => !!q && !q.done;
  Q.off = () => { if (q && !q.done) J.Trail.bit({ t: q.r[0].slice(0, 90), k: 'sky', f: q.z.f }); q = null; if (el) el.hidden = true; B3.forEach(e => { e.hidden = true; }); };
  function start(G) {
    const z = J.Learn.next(FRESH), r = [z.q, ...z.o, z.why], long = Math.max(...z.o.map(v => v.length)) > 13; count(); q = { z, r, t: 0, hold: 4 + r[0].length / 13 + (long ? 4 : 0), yaw: G.p.yaw, lost: 0, bad: 0, o: mix(r.slice(1, 4).map((t, n) => ({ t, ok: !n }))) }; q.o.forEach((b, n) => { b.col = COL[n]; b.lab = long ? String(n + 1) : b.t; }); aim(G);
    if (!el) { el = mk('div'); el.id = 'skyq'; el.setAttribute('role', 'status'); document.querySelector('#game').append(el); for (let n = 0; n < 3; n++) { const e = mk('button', 'skyb'); e.type = 'button'; e.onclick = () => { if (q && !q.done && q.o[n] && !q.o[n].gone) into(A.G(), q.o[n]); }; document.querySelector('#game').append(e); B3.push(e); } }
    el.className = ''; const box = mk('div', 'abc'); if (long) q.o.forEach((b, n) => { const d = mk('div'); const k = mk('i', '', String(n + 1)); k.style.background = `rgb(${b.col.map(v => v * 190 | 0)})`; d.append(k, document.createTextNode(b.t)); b.row = d; if (A.touch()) d.onclick = () => { if (q && !q.done && !b.gone) into(A.G(), b); }; box.append(d); }); el.replaceChildren(mk('b', '', z.f === 'mist' ? 'One from before, for $5. Fly into the right balloon' : 'Right balloon: $5'), mk('span', '', r[0]), box); el.hidden = false; J.snd.play('pop', .5); say(pick(HEY), loud(r[0]));
  }
  function into(G, b) {
    for (let i = 0; i < 26; i++) A.puff(b.x, b.y + 3, b.z, 'white', { col: b.col, vx: (R() - .5) * 13, vy: (R() - .4) * 11, vz: (R() - .5) * 13, g: 4, s: .2 + R() * .2, life: .8, glow: true });
    if (!b.ok) { b.gone = true; if (b.row) b.row.hidden = true; q.bad++; q.hold = 3; q.fix = false; J.snd.play('pop'); const t = pick(NO); el.firstChild.textContent = t; say(t); aim(G); return; }
    q.done = 1; q.end = Math.max(7, q.r[4].length / 12); q.o.forEach(x => { x.gone = true; }); const one = !q.bad, pay = one ? PAY : PAY2, t = pick(one ? YES : AGAIN); J.Trail.bit({ t: q.r[0].slice(0, 90), k: 'sky', ok: one ? 1 : 0, f: q.z.f, d: pay }); J.Learn.done(q.z, one); J.Cash.add('earn', pay, 'Sky question'); J.Cash.show(); J.snd.play('make'); el.classList.add('yes'); el.replaceChildren(mk('b', '', `${t} +$${pay}`), mk('span', '', q.r[4])); say(t, loud(q.r[4]));
  }
  Q.key = c => { if (!q || q.done || !/^Digit[123]$/.test(c)) return false; const b = q.o[+c[5] - 1]; if (b && !b.gone) into(A.G(), b); return true; };
  Q.tick = (G, dt) => {
    if (!G.sky || G.sky.land) { if (q) Q.off(); wait = Math.max(wait, 15); return; }
    if (J.Adv.busy()) { wait = Math.max(wait, 8); return; }
    if (!q) { wait -= dt; if (wait < 17 && st().n < MAX) G.sky.next = Math.max(G.sky.next, 5); if (wait > 0 || G.sky.foes.length || G.p.y < 84 || !free(G) || A.left() < 45 || J.Vault.near(G)) return; if (st().n >= MAX) { wait = 1200; return; } wait = 85; return start(G); }
    G.sky.next = Math.max(G.sky.next, 12); G.sky.talk = Math.max(G.sky.talk, 5); if (q.done) { q.end -= dt; if (q.end <= 0) Q.off(); return; } q.t += dt; if (q.t > 95) return Q.off();
    if (q.hold > 0) { q.hold -= dt; aim(G, Math.min(1, dt * 3)); if (q.hold <= 0) q.fix = true; return; }
    const p = G.p; for (const b of q.o) if (!b.gone && Math.hypot(b.x - p.x, b.z - p.z) < 6.5 && Math.abs(b.y + 3 - p.y - 1.5) < 9) return into(G, b);
    const l = q.o.filter(b => !b.gone), s = Math.sin(q.yaw), c = Math.cos(q.yaw), past = l.every(b => (b.x - p.x) * -s + (b.z - p.z) * -c < -5) || l.every(b => Math.hypot(b.x - p.x, b.z - p.z) > 85); if (past) { if (++q.lost > 4) return Q.off(); q.yaw = p.yaw; q.hold = 2.2; aim(G); }
  };
  Q.draw = (B, G, X, Y, Z) => {
    if (!q || !G.cam) { return; } const c = document.querySelector('#game'), W = c.clientWidth, H = c.clientHeight, V = G.cam.V, f = H / 2 / Math.tan((J.Pal.opt.fov || 72) * Math.PI / 360);
    q.o.forEach((b, i) => {
      const e = B3[i]; if (b.gone || G.state !== 'play') { e.hidden = true; return; } const m = new J.Pose().t(b.x - X, b.y - Y + Math.sin(G.age * 1.4 + i) * .4, b.z - Z).ry(q.yaw), box = (a, k) => B.box(m, ...a, 'white', b.col.map(v => v * k), 1, 0, true);
      for (const [y0, y1, r, k] of [[1.1, 1.9, 1, .72], [1.9, 2.9, 2, .84], [2.9, 6, 2.7, 1], [6, 7, 2.1, 1.06], [7, 7.6, 1.2, 1.1]]) { box([-r, y0, -r * .72, r, y1, r * .72], k); box([-r * .72, y0, -r, r * .72, y1, r], k * .95); } box([-.05, -.6, -.05, .05, 1.1, .05], .4);
      const d = [b.x - X, b.y + 4.4 - Y, b.z - Z], dot = v => v[0] * d[0] + v[1] * d[1] + v[2] * d[2], z = dot(V.F); if (z < 2) { e.hidden = true; return; } if (e.textContent !== b.lab) e.textContent = b.lab; e.hidden = false; e.style.left = W / 2 + dot(V.R) / z * f + 'px'; e.style.top = H / 2 - dot(V.U) / z * f + 'px'; e.style.fontSize = Math.max(18, Math.min(40, 900 / z)) + 'px';
    });
  };
})(window.JM);
