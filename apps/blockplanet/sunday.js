'use strict';
/* St Matthew's Church for both brothers: the pastor, the preachers, the church family, the Sunday school children and the youth group.
 * Joshua (with Natalie) has Bible Studies here with his two Sunday school teachers: a short story, then five questions. A question that is right at the first try is
 * one point of the J&J app (not dollars), at most five a day; the server keeps to that limit too. The other brother's friends only say hello. */
(function (J) {
  const JAC = J.JAC, U = J.Sunday = {}, R = Math.random, pick = l => l[R() * l.length | 0], mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const HI = {
    pastor: ['Welcome to church! It is so good to see you.', 'God bless you. How are you today?', 'I am glad that you came. Come in and find a seat!'],
    qiuyan: ['Hello! Peace be with you.', 'I have been praying for you this week.'], fengye: ['Hello, my dear! Have you eaten?', 'Welcome, welcome! Come in, it is cool inside.'], preacher: ['Good to see you! Sit with us, there is still space.', 'Hello! Which song shall we sing today?'],
    janny: ['Hello! It is lovely to see you.', 'Good morning! What a nice day to be at church.'], huijun: ['Hi there! I am so happy that you came.', 'Hello! You look strong and cheerful today.'],
    yueen: ['Hi! Do you want to go on the swing?', 'Hello! I came down the slide five times already!'], nathaniel: ['Hey! Race you to the slide!', 'Hi! The slide is super fast today!'], jiexin: ['Hello! We are playing here. Come too!', 'Hi! I like Sunday school the best.'], jieyi: ['Hi! Can you push me on the swing?', 'Hello! Look, I can jump really high!'],
    chloe: ['Hello, Joshua! Nice to see you at church.'], yiling: ['Hello, Joshua! Welcome to church.'], gohsheen: ['Hi, Joshua! You are getting so tall.'], joy: ['Hello, Joshua! Have a lovely day.'], ethan: ['Hey, Joshua! Give me a high five!'], saff: ['Hello, Joshua! It is good to see you.'], churchboy1: ['Hi, Joshua!'], churchboy2: ['Hi! Nice to see you!'],
    mem1: ['Good morning! May God bless you.'], mem2: ['Hello! How nice to see young people here.'], mem3: ['Hello! What a beautiful Sunday.'], mem4: ['Hi! You can sit here with us.'], mem5: ['Hello, dear. You sing so well!'], mem6: ['Good to see you again!'] };
  const PALS = ['yueen', 'nathaniel', 'jiexin', 'jieyi'], TEACH = ['janny', 'huijun'], MATE = JAC ? [] : ['chloe', 'yiling', 'gohsheen', 'joy', 'ethan', 'churchboy1', 'churchboy2'];
  /* ---------- fourteen short lessons, told in our own words ---------- */
  const SAY = { janny: { go: 'Welcome to Bible Studies! Sit down with Natalie, and listen to the story.', yes: ['Yes, that is right! Well done!', 'Very good! You listened so well.', 'Exactly! I am proud of you.'], no: ['Not quite. Think about the story again.', 'Hmm, try once more. You can do it.'], end: 'What a good lesson! Thank you both. God loves you very much.' },
    huijun: { yes: ['Correct! You know your Bible!', 'Yes! That is the right answer.', 'Wonderful! You remembered it.'], no: ['Almost! Try another answer.', 'Not this one. Take your time.'] }, nat: { come: 'Joshua, shall we go to church together? There is Bible Studies with a new story, and you can earn points for your app!', sit: 'I am sitting next to you, Joshua. I love Bible stories!', yes: ['Yay, Joshua! You knew it!', 'You are so good at this!'], end: 'That was a lovely story, Joshua! Shall we go and play on the slide now?' } };
  const TEXT = `# Noah Builds a Boat|Genesis 6 to 9
Long ago, people were cruel to each other, and God was sad. But Noah loved God and did what was right.
God told Noah to build a very big boat, called an ark. Noah took his family and animals of every kind inside, and God closed the door.
It rained for forty days and forty nights. Water covered even the mountains, but everyone in the ark was safe.
When the land was dry again, God put a rainbow in the sky. It was His promise that a flood would never again destroy the whole earth.
? Why did God choose Noah?|Noah loved God and did what was right|Noah was the richest man|Noah was a famous sailor|Noah was the oldest man in town|He walked with God when other people did not.
? What was the ark?|A very big boat|A stone tower|A golden box for food|A tent in the desert|It was big enough for his family and the animals.
? How long did it rain?|Forty days and forty nights|Seven days|One hundred years|Three nights|It rained for forty days and forty nights.
? What kept Noah's family safe?|They were inside the ark|They climbed a mountain|They could swim very well|They moved to a city|Even the mountains were under water.
? What does the rainbow remind us of?|God's promise|The end of summer|Noah's birthday|A battle|God promised never to destroy the whole earth with a flood again.
# Abraham and the Stars|Genesis 15, 18 and 21
Abraham and Sarah were old, and they had no children. This made them sad.
One night God took Abraham outside. Look up and count the stars, God said. Your family will be as many as these!
Later three visitors came, and one said that Sarah would have a son within a year. Sarah laughed quietly, because she was so old.
But nothing is too hard for God. The baby was born, and they called him Isaac, which means he laughs.
? Why were Abraham and Sarah sad?|They had no children|They had no food|Their tent was broken|They had lost their sheep|They had waited for a child for many years.
? What did God ask Abraham to count?|The stars|His sheep|The grains of rice|The days of the week|There were far too many to count!
? Why did Sarah laugh?|She thought that she was too old to have a baby|The visitors told a joke|She saw a funny animal|She won a game|A baby at her age sounded impossible.
? What was the name of their son?|Isaac|Jacob|Joseph|Moses|Isaac means he laughs.
? What does this story teach us?|God keeps His promises|We should count stars every night|Visitors always bring gifts|Old people cannot travel|Even when the waiting is long, God does what He says.
# Joseph Forgives|Genesis 37 to 45
Jacob gave his son Joseph a beautiful coat. Joseph's brothers were so jealous that they sold him to traders, who took him to Egypt.
In Egypt, Joseph was a slave and was even put in prison. But God was with him and helped him to understand dreams.
The king of Egypt had a dream about seven good years and seven hungry years. Joseph explained it, and the king put him in charge of all the food.
When his brothers came to buy grain, Joseph did not take revenge. He forgave them and said that God had turned the bad thing into good.
? Why were Joseph's brothers jealous?|Their father gave Joseph a special coat|Joseph was the fastest runner|Joseph had a bigger house|Joseph won a prize|They saw that their father loved him more.
? Where did the traders take Joseph?|To Egypt|To Bethlehem|To Nineveh|To Rome|There he became a slave.
? What did the king's dream mean?|Seven good years, then seven hungry years|A new king was coming|The river would turn to gold|There would be a war|So Joseph saved grain in the good years.
? Why did the brothers come to Egypt?|To buy grain|To look for gold|To see the pyramids|To visit the king's party|There was no food at home.
? What did Joseph do to his brothers in the end?|He forgave them|He put them in prison for ever|He sent them away hungry|He pretended to be ill|Forgiving is hard, and God can help us to do it.
# The Baby in the Basket|Exodus 1 to 2
The king of Egypt was afraid of God's people, because there were so many of them. He gave a terrible order to kill their baby boys.
One mother hid her baby for three months. Then she put him in a basket that kept out the water, and laid it among the reeds of the river Nile.
His big sister Miriam watched from far away. The king's daughter found the basket, and she felt sorry for the crying baby.
Miriam bravely offered to find a nurse, and she fetched the baby's own mother! The princess called the boy Moses.
? Why did the mother hide her baby?|The king wanted to kill the baby boys|The baby was too loud|She was playing a game|She had no house|She wanted to keep him safe.
? Where did she put the basket?|Among the reeds of the river|On a mountain|In a well|Under a palm tree in the desert|The reeds hid the basket.
? Who watched over the basket?|His sister Miriam|His uncle|A soldier|A shepherd|She stayed close to see what would happen.
? Who found the baby?|The king's daughter|A fisherman|The king's cook|Two farmers|She felt sorry for him, because he was crying.
? How was Miriam brave?|She spoke to the princess|She swam across the sea|She fought a crocodile|She ran away|She was only a girl, but she dared to offer help.
# Samuel Listens|1 Samuel 3
The boy Samuel lived in God's house and helped the old priest Eli.
One night Samuel heard someone call his name. He ran to Eli and said, Here I am! But Eli had not called him.
This happened three times. Then Eli understood that God was calling the boy. Next time, he said, answer: Speak, Lord, your servant is listening.
God called again, and Samuel listened. When he grew up, he became a great prophet who told people God's words.
? Whom did Samuel help in God's house?|Eli the priest|King David|Noah|His brother|Eli was old and could not see well.
? Who did Samuel think was calling him?|Eli|His mother|A friend outside|The king|So he ran to Eli every time.
? How many times did Samuel run to Eli?|Three times|Once|Seven times|Ten times|After the third time, Eli understood.
? What did Eli tell Samuel to say?|Speak, Lord, your servant is listening|Please let me sleep|Who is there?|Come back tomorrow|It shows that he was ready to listen.
? What can we learn from Samuel?|To listen to God|To stay awake all night|To shout loudly|To run in the house|Children can listen to God too.
# David and Goliath|1 Samuel 17
A giant soldier called Goliath shouted at Israel's army every day for forty days. Everybody was afraid of him.
David was a young shepherd. He came to bring food to his brothers. He said, God saved me from a lion and a bear, and He will save me now!
King Saul gave David his armour, but it was too heavy. David took only his stick, his sling and five smooth stones.
David ran towards the giant. His first stone hit Goliath on the forehead, and the giant fell. David won, because he trusted God.
? What was David's job?|He was a shepherd|He was a soldier|He was a baker|He was a king's guard|He took care of his father's sheep.
? Why did David go to the army?|To bring food to his brothers|To buy a sword|To look for a lost sheep|To sing for the king|His father had sent him.
? Why did David not wear the king's armour?|It was too heavy for him|It was broken|It was too small|He did not like the colour|He was not used to it.
? How many stones did David pick up?|Five|One|Three|Twelve|He took five, but he needed only one.
? Why was David not afraid?|He trusted God|He was taller than Goliath|He had a big army behind him|Goliath was asleep|God had helped him before.
# Elijah and the Ravens|1 Kings 17
There was no rain in the land for a long time. God told the prophet Elijah to hide beside a small stream.
Every morning and every evening, ravens brought him bread and meat, and he drank from the stream.
When the stream became dry, God sent him to a poor widow. She had only a little flour and a little oil for one last meal.
She shared it with Elijah. After that, her flour and her oil did not run out until the rain came back.
? What was the problem in the land?|There was no rain|There was too much snow|There was a big fire|There were too many birds|A long time without rain is called a drought.
? Who brought food to Elijah?|Ravens|Dogs|His cousins|Soldiers|They came in the morning and in the evening.
? What did Elijah drink?|Water from a stream|Milk|Juice|Tea|Later the stream became dry.
? What did the widow have left?|A little flour and oil|A field of corn|Ten loaves|A bag of gold|It was enough for only one more meal.
? What happened after she shared?|Her flour and oil did not run out|She became the queen|She lost her house|She found a treasure|God took care of all of them.
# Daniel and the Lions|Daniel 6
Daniel was an honest helper of King Darius. Other helpers were jealous of him and wanted to catch him doing something wrong.
They asked the king to make a new law: for thirty days, people may pray only to the king. But Daniel still prayed to God three times a day.
So Daniel was thrown into a den of lions. The king was so worried that he could not sleep all night.
Early in the morning, he ran to the den. Daniel was alive! God had sent an angel to shut the mouths of the lions.
? Why did the other helpers not like Daniel?|They were jealous|He was lazy|He told lies|He took their food|Daniel did his work better than they did.
? How often did Daniel pray each day?|Three times|Once|Ten times|Never|He did not stop, even when it was dangerous.
? Where was Daniel thrown?|Into a den of lions|Into the sea|Into a fire|Into a deep well|It was the punishment in the new law.
? How did the king feel that night?|He was worried and could not sleep|He was happy and had a party|He was angry with Daniel|He forgot all about it|The king liked Daniel.
? Who shut the mouths of the lions?|An angel sent by God|The king's guard|Daniel's brother|A lion tamer|Daniel was not hurt at all.
# Jonah Runs Away|Jonah 1 to 3
God told Jonah to go to the city of Nineveh and warn the people there. But Jonah got on a ship and sailed the other way.
God sent a great storm. Jonah knew that it was because of him, and he told the sailors to throw him into the sea.
The sea became calm, and a huge fish swallowed Jonah. He prayed inside the fish for three days and three nights.
The fish spat him out on dry land. This time Jonah obeyed. The people of Nineveh said sorry, and God forgave them.
? Where did God want Jonah to go?|Nineveh|Jericho|Egypt|Nazareth|He should warn the people there.
? What did Jonah do first?|He sailed the other way|He went at once|He asked a friend to go|He built a house|He did not want to obey.
? What happened to the sea when Jonah was thrown in?|It became calm|It turned red|It froze|The waves grew higher|Then the sailors were safe.
? How long was Jonah inside the fish?|Three days and three nights|One hour|Forty days|A year|He used the time to pray.
? What did God do when the people of Nineveh said sorry?|He forgave them|He sent another storm|He gave them a ship|He took their city away|God loves to forgive.
# Jesus Calms the Storm|Mark 4
One evening, Jesus and His friends crossed the lake in a boat. Jesus was tired, and He fell asleep on a pillow.
Suddenly a strong wind blew, and big waves splashed into the boat. The disciples were terrified and woke Him up.
Jesus stood up and said to the wind and the sea: Quiet! Be still! At once everything was calm.
Then He asked, Why are you so afraid? The disciples looked at each other and said, Even the wind and the waves obey Him!
? What was Jesus doing when the storm began?|He was sleeping|He was fishing|He was singing|He was rowing|He was tired after a long day.
? How did the disciples feel?|Terrified|Bored|Proud|Sleepy|Water was filling the boat.
? What did Jesus say to the storm?|Quiet! Be still!|Go away tomorrow!|Come closer!|Blow harder!|He spoke, and it obeyed.
? What happened at once?|Everything became calm|The boat broke|It began to snow|A bird came|The wind stopped, and the water was still.
? What can we remember when we are afraid?|Jesus is with us|Storms are fun|We should jump out|Boats never sink|We can talk to Him at any time.
# Five Loaves and Two Fish|John 6
More than five thousand people followed Jesus to a hill. They listened to Him all day, and they became hungry.
A boy had five small loaves of bread and two fish. He gave his lunch to Jesus.
Jesus thanked God and shared the food with everybody. Everyone ate until they were full!
Then the disciples collected what was left over. They filled twelve baskets.
? Why were the people hungry?|They had listened to Jesus all day|They had run a race|They had lost their money|They did not like bread|There were no shops on the hill.
? What did the boy have?|Five loaves and two fish|Two loaves and five fish|Ten apples|A pot of soup|It was a small lunch for one boy.
? What did Jesus do before He shared the food?|He thanked God|He cooked the fish|He counted the people|He asked for money|We can say thank you before we eat too.
? How many baskets were left over?|Twelve|Two|Five|One hundred|There was more left than they had at the start!
? What does the boy teach us?|A small gift can help many people|We should hide our lunch|Only rich people can give|Fish is better than bread|Give what you have, and God can use it.
# The Good Samaritan|Luke 10
A man was walking from Jerusalem to Jericho. Robbers hurt him, took his things and left him beside the road.
A priest came by, and then another man from the temple. Both saw him, but they walked past on the other side.
Then a man from Samaria came. People from the two lands did not like each other. But he stopped, cleaned the wounds and put the man on his own donkey.
He took him to an inn and paid for his care. Jesus said: Go and do the same.
? What happened to the man on the road?|Robbers hurt him|He fell from a tree|He lost his way|He was hit by a cart|They also took his things.
? What did the priest do?|He walked past|He called a doctor|He gave him water|He sat down with him|He saw the man, but he did not help.
? Who stopped to help?|A man from Samaria|A soldier|The robbers|A king|Nobody expected him to help.
? How did he take the man to the inn?|On his own donkey|In a boat|On a camel|In a basket|So he had to walk himself.
? What does Jesus want us to do?|Be kind to everyone who needs help|Help only our friends|Walk quickly on roads|Stay at home|Everybody can be our neighbour.
# The Lost Sheep|Luke 15
Jesus told a story about a shepherd who had one hundred sheep. One evening he counted them. One was missing!
He left the ninety-nine sheep and went out to look for the lost one. He did not give up.
When he found it, he was full of joy. He put it on his shoulders and carried it home.
He called his friends and said, Be happy with me, I have found my lost sheep! Jesus said that God is just as happy when one person comes back to Him.
? How many sheep did the shepherd have?|One hundred|Ten|Twelve|One thousand|He knew every one of them.
? How many sheep were not lost?|Ninety-nine|Ninety|One|Fifty|One hundred take away one is ninety-nine.
? What did the shepherd do?|He looked until he found it|He bought a new sheep|He went to sleep|He waited for it to come back|He did not give up.
? How did he carry the sheep home?|On his shoulders|In a bag|On a horse|With a rope|He was gentle, because the sheep was tired.
? Who is like the shepherd in this story?|God|A farmer in town|The sheep|The neighbours|Everyone matters to Him, and that means you too.
# Zacchaeus in the Tree|Luke 19
Zacchaeus was a rich tax collector. He took too much money from people, so nobody liked him.
Jesus came to his town. Zacchaeus wanted to see Him, but he was short, and there was a big crowd. So he climbed a tree.
Jesus stopped under the tree and looked up. Zacchaeus, come down, He said. I must stay at your house today!
Zacchaeus was so happy. He gave half of his things to the poor, and he paid back four times the money that he had taken.
? Why did people not like Zacchaeus?|He took too much money|He was too noisy|He was too tall|He had many dogs|He was a tax collector who cheated.
? Why did he climb a tree?|He was short and could not see|He wanted to pick fruit|He was hiding|He was chasing a cat|The crowd was in front of him.
? What did Jesus want to do?|Stay at his house|Cut down the tree|Send him away|Take his money|Everybody was surprised.
? How much did he give to the poor?|Half of his things|Nothing|One coin|Only old clothes|He gave it gladly.
? How did Zacchaeus change?|He became honest and generous|He became taller|He became a king|He moved away|Meeting Jesus changed his heart.`;
  const L = []; TEXT.split('\n').forEach(l => { if (l[0] === '#') { const [t, ref] = l.slice(2).split('|'); L.push({ t, ref, p: [], q: [] }); } else if (l[0] === '?') L[L.length - 1].q.push(l.slice(2).split('|')); else L[L.length - 1].p.push(l); }); U.lessons = L;
  U.lines = () => { const o = {}; for (const k in HI) o[k] = [...HI[k]]; o.janny.push(SAY.janny.go, ...SAY.janny.yes, ...SAY.janny.no, SAY.janny.end, ...L.flatMap(l => [...l.p, ...l.q.flatMap((q, i) => i % 2 ? [] : [q[0], q[5]])])); o.huijun.push(...SAY.huijun.yes, ...SAY.huijun.no, ...L.flatMap(l => l.q.flatMap((q, i) => i % 2 ? [q[0], q[5]] : []))); return o; }; U.natalie = () => [SAY.nat.come, SAY.nat.sit, ...SAY.nat.yes, SAY.nat.end];
  let A = {}; U.on = a => { A = a; }; U.has = k => k in HI && !(JAC && (k in { chloe: 1, yiling: 1, gohsheen: 1, joy: 1, ethan: 1, saff: 1, churchboy1: 1, churchboy2: 1 })) && (JAC || MATE.includes(k) || !['chloe', 'yiling', 'saff'].includes(k));
  /* ---------- today ---------- */
  const PAY = 5, KEY = KX.key('bp-church'), today = () => new Date(J.clock() + 288e5).toISOString().slice(0, 10), get = () => Object.assign({ n: 0 }, KX.ls.get(KEY, {})), put = o => KX.ls.set(KEY, o), paid = () => get().paid === today(); U.done = paid;
  const over = () => { A.hush(); A.resume(); }, nat = () => A.G().ents.find(e => e.kind === 'natalie' && !e.gone);
  const church = () => { const t = A.G().W.town; return t && t.places.find(q => /^St Matthew's Church/.test(q.name)); };
  /** Natalie asks him once in a while, until today's lesson is done. */
  U.want = () => !JAC && !paid() && !!church() && !!nat(); U.invite = () => SAY.nat.come; U.go = () => { A.stop(); const t = A.G().W.town, q = t && t.people.find(x => x.kind === 'janny'); if (q) J.fun.go({ x: q.x + .3, y: q.y, z: q.z - 1.9, yaw: Math.PI }); else if (church()) J.fun.go(church()); U.study(); };
  U.study = () => {
    if (JAC) return; A.stop(); const s = get(), l = L[(s.i === undefined ? s.n : s.at) % L.length], e = nat(), G = A.G(); if (e) Object.assign(e, { x: G.p.x + .9, y: G.p.y, z: G.p.z + .5, vx: 0, vy: 0, vz: 0 }); if (s.i !== undefined) return ask(l); tell(l, 0);
  };
  const frame = (l, who, sub, acts) => { const p = A.panel('<h2></h2><p class="who"></p><p class="say q"></p><div class="four4"></div><p class="tell" aria-live="polite"></p>', acts, over); p.classList.add('wide', 'mates', 'sunday'); p.querySelector('h2').textContent = l.t; p.querySelector('.who').textContent = `${J.PEOPLE[who].name} · ${sub}`; return p; };
  function tell(l, i) {
    const p = frame(l, 'janny', `${l.ref} · page ${i + 1} of ${l.p.length}`, [[i < l.p.length - 1 ? 'Next' : 'I am ready for the questions', 'gold', () => { if (i < l.p.length - 1) return tell(l, i + 1); const s = get(); put(Object.assign(s, { i: 0, got: 0, at: s.n })); ask(l); }], ['Read it again', '', () => A.say(l.p[i], 'janny')], ['Later', '', over]]); p.querySelector('.q').textContent = l.p[i]; p.querySelector('.tell').textContent = i ? '' : paid() ? 'You already have today\'s points. This lesson is just for fun.' : `Five questions come after the story. Each one that is right at the first try gives 1 point for your J&J app.`; A.say(l.p[i], 'janny');
  }
  function ask(l) {
    const s = get(), i = s.i, q = l.q[i]; if (!q) return finish(l); const who = TEACH[i % 2], W = SAY[who], p = frame(l, who, `Question ${i + 1} of ${l.q.length}${paid() ? '' : ` · ${s.got} ${s.got === 1 ? 'point' : 'points'} so far`}`, [['Later', '', over]]), t = p.querySelector('.tell'); let miss = false; p.querySelector('.q').textContent = q[0]; A.say(q[0], who);
    q.slice(1, 5).map((x, n) => [x, !n]).sort(() => R() - .5).forEach(([x, ok]) => { const b = mk('button', '', x); b.ok9 = ok; b.type = 'button'; b.onclick = () => {
      if (!ok) { b.disabled = true; miss = true; const m = pick(W.no); t.textContent = m; J.snd.play('click', .5); return A.say(m, who); } [...p.querySelectorAll('.four4 button')].forEach(y => { y.disabled = y !== b; }); b.classList.add('yes'); b.onclick = null; const z = get(); z.i = i + 1; if (!miss) z.got = (z.got || 0) + 1; put(z); J.snd.play('make', .8); const y = pick(R() < .3 ? SAY.nat.yes : W.yes); t.textContent = `${!miss && !paid() ? '+1 point. ' : ''}${q[5]}`; A.say(y, who); p.querySelector('.who').textContent = `${J.PEOPLE[who].name} · Question ${i + 1} of ${l.q.length}${paid() ? '' : ` · ${z.got} ${z.got === 1 ? 'point' : 'points'} so far`}`;
      const g = mk('button', 'b gold', i + 1 < l.q.length ? 'Next question' : 'Finish'); g.onclick = () => ask(l); p.querySelector('.acts').replaceChildren(g); g.focus({ preventScroll: true }); }; p.querySelector('.four4').append(b); }); if (document.activeElement) document.activeElement.blur();
  }
  function finish(l) {
    const s = get(), first = !paid(), got = Math.min(PAY, s.got || 0); put({ n: s.n + 1, paid: first ? today() : s.paid }); if (first && got) KX.submit('blockplanet', { points: got, correct: got, total: l.q.length, detail: { step: 'church', title: l.t, stepName: 'Bible Studies at church', ref: l.ref }, once: 'church-' + today() }); if (J.Trail) J.Trail.church({ t: l.t, got: s.got || 0, n: l.q.length, pts: first ? got : 0 });
    J.snd.goal(); A.glow && A.glow(); const end = () => { over(); const e = nat(); if (e) { e.dance = 4; J.Pal.say(A.G(), SAY.nat.end, 6); } }, p = frame(l, 'janny', l.ref, [['Thank you, teachers!', 'gold', end], ['Another story', '', () => U.study()]]); p.querySelector('.q').textContent = SAY.janny.end; p.querySelector('.tell').textContent = first ? got ? `You earned ${got} ${got === 1 ? 'point' : 'points'} for your J&J app. Come back tomorrow for the next story and new points.` : 'No points this time. Listen carefully tomorrow, there is a new story.' : 'You had today\'s points already. Tomorrow there are new ones.'; A.say(SAY.janny.end, 'janny');
  }
  /* ---------- hello! ---------- */
  U.meet = e => {
    A.stop(); if (bub) { bub.el.remove(); bub = null; } const k = e.kind, t = pick(HI[k]), p = A.panel('<h2></h2><p class="who"></p><p class="say"></p>', !JAC && TEACH.includes(k) ? [[get().i !== undefined ? 'Go on with Bible Studies' : 'Bible Studies with Natalie', 'gold', () => U.study()], ['Bye', '', over]] : [[PALS.includes(k) && !JAC ? 'Let us play!' : 'Hello!', 'gold', () => { e.hop = 3; over(); }], ['Bye', '', over]], over); p.querySelector('h2').textContent = J.PEOPLE[k].name; p.querySelector('.who').textContent = J.PEOPLE[k].who; p.querySelector('.say').textContent = t; if (J.Trail && J.Trail.met) J.Trail.met(J.PEOPLE[k].name); A.say(t, k);
  };
  /** Somebody near waves and says hello, each person once a visit. */
  let bub = null, wait = 3; const met = new Map();
  U.tick = (G, dt) => {
    G.ents.forEach(e => { if (e.post && (e.hop > 0 || PALS.includes(e.kind))) { e.hop = Math.max(0, (e.hop || 0) - dt); e.y = e.post.y + .02 + (e.hop > 0 ? Math.abs(Math.sin(G.age * 8)) * .6 : Math.max(0, Math.sin(G.age * 2.4 + e.post.x)) ** 6 * .35); } });
    if (bub) { bub.t -= dt; if (bub.t <= 0 || G.state !== 'play' || Math.hypot(bub.e.x - G.p.x, bub.e.z - G.p.z) > 14) { bub.el.remove(); bub = null; } } wait -= dt; if (wait > 0 || bub || G.state !== 'play' || G.bag || G.sky || G.train || G.ride || J.Pal.open) return; wait = 1.2; const now = G.age; let best = null; for (const e of G.ents) if (e.post && !e.gone && U.has(e.kind) && now - (met.get(e.post) === undefined ? -999 : met.get(e.post)) > 400) { const d = Math.hypot(e.x - G.p.x, e.z - G.p.z); if (d < 5.5 && Math.abs(e.y - G.p.y) < 3 && (!best || d < best[0])) best = [d, e]; }
    if (!best) return; const e = best[1], t = HI[e.kind][0], el = mk('div', 'pal2 msg hi9'); met.set(e.post, now); el.append(mk('b', '', J.PEOPLE[e.kind].name), document.createTextNode(t)); document.querySelector('#game').append(el); bub = { el, e, t: 4 }; e.hop = Math.max(e.hop || 0, 1); wait = 9; if (A.read()) A.say(t, e.kind);
  };
})(window.JM);
