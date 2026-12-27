'use strict';
/* Jacob's friends at church: Chloe wants to hear about his week and lets him teach her (science and English from his SSP topics, sport, sport science);
 * Yiling, the Bible teacher, asks about the Bible and lets him share; the others cheer. Only in Jacob's world. */
(function (J) {
  const M = J.Mates = { lines: () => LINES() }, R = Math.random; let A = {}, last = [];
  const pick = l => { const f = l.filter(t => !last.includes(t)), t = (f.length ? f : l)[R() * (f.length || l.length) | 0]; last = [t, ...last].slice(0, 8); return t; }, mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const NAME = { chloe: 'Chloe', yiling: 'Teacher Yiling', gohsheen: 'Goh Sheen', joy: 'Joy', ethan: 'Anson', saff: 'Sapph', churchboy1: 'Church friend', churchboy2: 'Church friend' }, REST = ['gohsheen', 'joy', 'ethan', 'churchboy1', 'churchboy2'];
  M.on = a => { A = a; }; M.has = k => J.JAC && k in NAME; M.away = () => false; M.riding = () => false; M.draw = () => {};
  /* ---------- what they say ---------- */
  const CALL = ['Jacob! Over here! I have been waiting for you!', 'Jacob, you came! Come and tell me about your week, pleeease!', 'Finally! Jacob, I need my favourite teacher today!'], BACK = ['Jacob, wait! You did not finish teaching me. Pleeease come back!', 'Nooo, do not run away! I still do not get this question!'],
    HI = [['What happened this week? Tell me everything!', ['I trained hard.', 'I had a lot of homework.', 'Something funny happened.']], ['How was training? Did you beat your own time?', ['Yes, I was faster!', 'Not yet.', 'It was a tough session.']], ['How is sports school? Which lesson was the hardest one?', ['Science is hard.', 'English is hard.', 'School is going well.']], ['You look a bit tired. Did you sleep enough after training?', ['I slept well.', 'Not really.', 'I am okay!']]],
    ASK = { sci: ['I am stuck on this science question. You are so good at explaining! Teach me, pleeease?', 'Science homework again! Jacob, save me, pretty please?', 'My brain says no to this one. Can you explain it to me?'], eng: ['English question! I keep mixing this up. Help me, pleeease?', 'My teacher circled this one in red. What is the right answer, Jacob?', 'Can you check this English question with me? Pretty please?'], sport: ['You know everything about sport! I have a question, pleeease?', 'Ooh, I want to understand your training. Teach me!'] },
    AGAIN = ['Hmm, that does not feel right. Think once more, pleeease? I know you can do it!', 'Nooo, do not give up! One more try, for me?', 'Not that one. But you are close! Read it again slowly.', 'Pleeease keep going! I will not let you stop now!'],
    THANKS = ['Yes! Now I get it! Thank you, thank you, thank you, Jacob!', 'You explain it better than my textbook! Thank you!', 'I finally understand! You are the best teacher!', 'Wow, you made that so easy. Thank you, Jacob!'],
    ALL = 'You taught me three things today! Thank you so much, Jacob. Keep going like this, in training and in school. I am so proud of you!',
    YHI = ['Good to see you, Jacob! Shall we open the Bible together?', 'Welcome, Jacob! Your friends are here too. Are you ready for a Bible question?'], YNO = ['Not quite. Think about the story again. Take your time.', 'Good try. Look at the question once more.', 'Almost. Which part of the story do you remember?'], YYES = ['Yes! Well remembered, Jacob!', 'That is right! You really know your Bible.', 'Exactly right. Well done, Jacob!'],
    YSHARE = 'Now I would love to hear from you. There is no wrong answer here.', YTHANK = ['Thank you for sharing, Jacob. That took courage, and it helps all of us.', 'What a thoughtful answer. Thank you for being so honest, Jacob.', 'Thank you, Jacob. I will remember what you said this week.'], YALL = 'You answered well and you shared from your heart. God bless you, Jacob. See you next time!',
    CHEER = ['Go, Jacob!', 'So good!', 'Nice one, bro!', 'You are amazing!', 'Well said!', 'Teach us too!', 'Respect!', 'That was awesome!'], YAY = 'Yay, Jacob!';
  /* ---------- question|right|wrong|wrong|wrong|why ---------- */
  const SPORT = `
In track cycling, why does a team pursuit squad ride so close together?|To save energy behind the leader|To talk to each other|To slow the other team down|To see the line better|Riders behind the leader face less air, so they use less power. They take turns at the front.
What is special about a track bike?|It has one fixed gear and no brakes|It has very wide tyres|It has two brakes and many gears|It has a motor for the start|With a fixed gear the pedals always turn with the wheel, so you slow down with your legs.
What do we call an indoor cycling track with steep, sloping bends?|A velodrome|A pump track|A paddock|A piste|The steep bends let riders keep a high speed without sliding out.
Why do riders go up the banking before a sprint?|To use the height to gain speed|To rest on the wall|To leave the race|To make the lap shorter|Riding down the slope turns height into speed.
What does cadence mean in cycling?|How many times you turn the pedals in a minute|How heavy your gear is|How far you ride in a week|How high your seat is|Ninety revolutions per minute means ninety full turns of the pedals each minute.
In a team sprint, what matters most for the first rider?|A powerful start|A very long, slow ride|Saving energy at the back|Drinking on the way|The first rider must bring the team up to speed and then pull away after their lap.
Why do track cyclists wear long, smooth helmets?|To cut the drag of the air|To hear the coach better|To keep warm|To carry water|At high speed most of your work goes into pushing the air away.
What is the order of the three parts of a triathlon?|Swim, bike, run|Run, swim, bike|Bike, swim, run|Swim, run, bike|You swim first while you are fresh, then cycle, then run.
What is a transition in a triathlon?|The change from one sport to the next|The last sprint|The warm-up swim|A penalty lap|Good triathletes practise it, because the clock does not stop.
Why do legs feel heavy at the start of the run in a triathlon?|They were just working in a different way on the bike|They are too cold to move|The shoes are always too big|The water made them heavier|Brick training, a ride and then a short run, helps the body to get used to it.
What should you do in the first part of a long race?|Start at a pace you can keep|Sprint as fast as you can|Stop every five minutes|Hold your breath|Going out too fast tires you early. An even pace is usually faster.
How long is one Olympic swimming pool?|50 metres|25 metres|100 metres|40 metres|A long course pool is 50 metres. Many school pools are 25.
Which stroke is swum on the back?|Backstroke|Butterfly|Breaststroke|Front crawl|You look at the ceiling and kick with long, loose legs.
Why should a swimmer keep the body long and flat in the water?|It makes less drag|It makes more waves|It makes the water warmer|It is easier to see|A flat, narrow shape slips through the water, so each pull takes you further.
In front crawl, where should most of the power come from?|The pull of the arms|Lifting the head|Moving the hips up and down|Holding the breath|A steady kick helps with balance, but the arms do most of the work.
Where do you breathe in during front crawl?|To the side, with one ear in the water|Straight up in front|Only at the wall|Under the water|Lifting the head makes the legs sink. Turning it keeps you flat.
How many players of one basketball team are on the court?|Five|Six|Seven|Eleven|Five on each side. The others wait on the bench.
How many points is a shot from behind the arc worth?|Three|Two|One|Four|Shots inside the arc give two points, and a free throw gives one.
What is a double dribble?|Dribbling again after you have stopped|Bouncing two balls|Passing twice|Jumping with both feet|Once you hold the ball after a dribble, you must pass or shoot.
What do we call taking the ball after a missed shot?|A rebound|A pick|A screen|A foul|Good rebounders step in front of the other player and then jump.
Why do you follow through with the wrist when you shoot?|It gives the ball backspin and control|It makes the ball heavier|It stops the clock|It is a rule|Backspin helps the ball to drop softly into the ring.
What must you do before every climb with a rope?|Check your knot, your harness and your partner|Take off your shoes|Close your eyes|Climb as fast as you can|Both people check each other. This buddy check prevents accidents.
What does belaying mean?|Holding the rope to protect the climber|Jumping off the wall|Climbing without holds|Painting the holds|The belayer takes in the rope and stops a fall.
What should a climber use the most to save the arms?|The legs|The neck|The fingers only|The elbows|Leg muscles are much bigger. Push up with your feet instead of pulling.
Why do climbers use chalk?|It keeps the hands dry|It marks the way|It makes the holds bigger|It smells good|Sweat makes hands slippery, and chalk gives a better grip.
What is climbing low walls without a rope, above thick mats, called?|Bouldering|Belaying|Sailing|Abseiling|The routes are short but hard, and the mats make the landing soft.
When you lift a weight from the floor, how should your back be?|Flat and firm|Round like a ball|Twisted to one side|As loose as possible|Keep the weight close to you and push with your legs.
What are the two lifts in Olympic weightlifting?|The snatch, and the clean and jerk|The bench press and the curl|The squat and the plank|The push and the pull-up|In the snatch the bar goes overhead in one move. The clean and jerk has two.
What should a teenager learn first in the weight room?|Good technique with light weights|The heaviest lift possible|Lifting alone without help|Lifting with no rest days|Clean movement first. Weight comes later, with a coach watching.
What does progressive overload mean?|Making training a little harder over time|Training until you are hurt|Doing the same thing for years|Eating more and more sugar|The body gets stronger when the work grows slowly, step by step.
When do muscles get stronger?|While you rest after training|Only during the lift|While you warm up|Only when they hurt a lot|Training gives the signal. Food and sleep do the building.
Which nutrient does the body use most for a hard sprint session?|Carbohydrates|Fibre|Vitamin C|Salt|Carbohydrates are stored in the muscles as glycogen, a fast fuel.
What helps your muscles to repair after training?|Protein|Only water|Caffeine|Extra sugar|Eggs, fish, beans, milk and chicken are good sources of protein.
Why do we warm up before hard exercise?|To raise blood flow and get the muscles ready|To use up all the energy|To make the muscles cold|To skip the training|A warm muscle works better, and the risk of injury is lower.
What does your resting heart rate usually do when you get fitter?|It goes down|It goes up a lot|It stops changing for ever|It doubles|A trained heart pumps more blood with each beat, so it needs fewer beats.
What is aerobic exercise?|Longer, easier work that uses oxygen|One heavy lift|A two-second jump|Sitting still|An easy one-hour ride is aerobic. A full sprint is mostly anaerobic.
Which energy system powers the first few seconds of a flying start?|The ATP and creatine phosphate system|Fat burning|Digestion|The slow aerobic system only|It gives very fast energy, but only for about ten seconds.
Which muscles straighten your knee when you push the pedal down?|The quadriceps|The biceps|The hamstrings|The calves|They are at the front of the thigh. The hamstrings bend the knee.
What is a clear early sign that you need to drink more?|Dark yellow urine|Pale yellow urine|Dry hair|Cold feet|Pale yellow is good. In our hot weather drink before you feel very thirsty.
How much sleep do most teenagers need?|8 to 10 hours|4 to 5 hours|6 hours at most|14 hours|Sleep helps learning, growth and recovery. It is the cheapest training tool!
What should you do when you feel a sharp pain in training?|Stop and tell the coach|Push through it|Hide it from everyone|Train twice as hard|Sharp pain is a warning. Tired muscles are normal, but sharp pain is not.
What is a good way to calm your nerves before a race?|Breathe slowly and think of your first move|Look at everybody else's times|Skip the warm-up|Drink three energy drinks|Slow breaths lower the heart rate, and one clear task keeps the mind busy.`;
  const BIBLE = `
Who built the ark?|Noah|Moses|David|Abraham|God told Noah to build it before the great flood. (Genesis 6)
What sign did God give after the flood?|A rainbow|A star|A burning bush|A pillar of fire|The rainbow is the sign of His promise. (Genesis 9)
Who had a coat of many colours and was sold by his brothers?|Joseph|Jacob|Samuel|Daniel|Joseph later forgave his brothers and saved them from hunger. (Genesis 37 and 45)
Jacob in the Bible got a new name. What was it?|Israel|Isaac|Abram|Judah|After he wrestled all night, he was named Israel. (Genesis 32)
What did Jacob see in his dream at Bethel?|A stairway to heaven with angels|Seven thin cows|A lion's den|A golden city|God promised to be with him wherever he went. (Genesis 28)
How did God first speak to Moses in the desert?|From a burning bush|From a whale|In a letter|From a boat|The bush was on fire, but it did not burn up. (Exodus 3)
What happened at the Red Sea?|God opened a way through the water|The sea froze|The people built ships|The sea turned into sand|Israel walked through on dry ground. (Exodus 14)
What food did God send every morning in the desert?|Manna|Figs|Fish|Honey cakes from a shop|They gathered just enough for each day. (Exodus 16)
How many commandments did God give Moses on Mount Sinai?|Ten|Seven|Twelve|Forty|They teach us to love God and to love others. (Exodus 20)
Which city's walls fell after the people marched around it?|Jericho|Bethlehem|Nineveh|Rome|They marched for seven days and trusted God. (Joshua 6)
What did God tell Joshua to be?|Strong and courageous|Rich and famous|Quick and quiet|Tall and proud|"The Lord your God will be with you wherever you go." (Joshua 1:9)
What did David use to beat Goliath?|A sling and a stone|A sword of gold|A bow and arrows|A chariot|David trusted God, not armour. (1 Samuel 17)
What was David's work when he was young?|He looked after sheep|He built boats|He caught fish|He was a doctor|God looks at the heart, not at how someone looks. (1 Samuel 16)
How does Psalm 23 begin?|The Lord is my shepherd|In the beginning|Our Father in heaven|Praise the Lord with drums|David knew how a good shepherd cares for his sheep.
What did King Solomon ask God for?|Wisdom|Gold|A long life|A big army|God was pleased, because he asked for a heart that can lead well. (1 Kings 3)
Who was fed by ravens at a stream?|Elijah|Elisha|Jonah|Peter|God took care of him during the drought. (1 Kings 17)
Why was Daniel thrown into the lions' den?|He kept praying to God|He stole from the king|He ran away|He lost a race|God shut the mouths of the lions. (Daniel 6)
Who walked in the fire and was not burned?|Shadrach, Meshach and Abednego|Peter, James and John|Cain and Abel|Paul and Silas|They would not bow to a statue. (Daniel 3)
What happened to Jonah when he ran away from God?|A great fish swallowed him|He became a king|He built an ark|He met three wise men|After three days he was back on land, and then he obeyed. (Jonah 1 and 2)
What does Isaiah 40:31 promise to those who hope in the Lord?|New strength, like eagles' wings|A lot of money|An easy life|A win in every race|They will run and not grow weary. A good verse for an athlete!
In which town was Jesus born?|Bethlehem|Nazareth|Jerusalem|Capernaum|He was laid in a manger. (Luke 2)
Who baptised Jesus?|John the Baptist|Peter|Paul|Nicodemus|It happened in the River Jordan. (Matthew 3)
What work did Peter and Andrew do before they followed Jesus?|They were fishermen|They were farmers|They were soldiers|They were tax collectors|Jesus said that He would make them fishers of people. (Matthew 4)
How many disciples did Jesus choose as the twelve?|Twelve|Ten|Seven|Three|Their names are in Matthew 10.
How many loaves and fish did the boy share?|Five loaves and two fish|Two loaves and five fish|Seven loaves and one fish|Ten loaves and no fish|Jesus fed more than five thousand people with it. (John 6)
What did Jesus do during the storm on the lake?|He told the wind and waves to be still|He jumped out|He asked for a bigger boat|He was angry with the fish|Then He asked the disciples why they were afraid. (Mark 4)
Who walked on the water towards Jesus?|Peter|John|Thomas|Judas|He began to sink when he looked at the wind, and Jesus caught him. (Matthew 14)
In the story of the Good Samaritan, who helped the hurt man?|A man from Samaria|A priest|A soldier|A king|Jesus teaches us to be a neighbour to everyone in need. (Luke 10)
What did the father do when his lost son came home?|He ran to him and hugged him|He sent him away|He made him pay|He did not know him|God welcomes us like this father. (Luke 15)
Which man climbed a tree to see Jesus?|Zacchaeus|Lazarus|Matthew|Nicodemus|Jesus went to his house, and his life changed. (Luke 19)
Which two commandments did Jesus call the greatest?|Love God, and love your neighbour|Work hard, and never rest|Be first, and be strong|Fast often, and speak little|All the others hang on these two. (Matthew 22)
What does John 3:16 say that God gave because He loved the world?|His one and only Son|A golden crown|A new law|A strong king's army|Whoever believes in Him will have eternal life.
What did Jesus do for His disciples at the last supper to teach them to serve?|He washed their feet|He gave them silver|He built them a house|He wrote them a book|Then He told them to do the same for one another. (John 13)
On which day did Jesus rise again?|The third day|The same day|The tenth day|The fortieth day|We celebrate it at Easter. (Luke 24)
Who wrote many letters in the New Testament and was first an enemy of the church?|Paul|Pilate|Barnabas|Herod|He met Jesus on the road to Damascus. (Acts 9)
Which of these is a fruit of the Spirit?|Patience|Fame|Winning|Cleverness|Love, joy, peace, patience, kindness, goodness, faithfulness, gentleness and self-control. (Galatians 5)
Paul compares life with faith to which sport?|Running a race|Rowing|Wrestling a lion|Archery|He says: run in such a way as to get the prize. (1 Corinthians 9:24)
What does Philippians 4:6 tell us to do when we worry?|Pray about everything|Keep it a secret|Work without rest|Blame others|Then God's peace will guard our hearts.`;
  const SHARE = ['When did you feel that God helped you this week?', 'What are you thankful for today?', 'Who is somebody that you could help this week?', 'When you lose a race, what helps you to stand up again?', 'What would you like us to pray for?', 'Which person in the Bible would you like to meet, and why?', 'How can you show kindness to your little brother this week?', 'What does it mean to you to be strong and courageous?'], IDEAS = [['God helped me in training.', 'I felt calm when I prayed.'], ['My family.', 'My friends here.', 'That my body is healthy.'], ['My brother.', 'A new teammate.', 'My mum and dad.'], ['My team.', 'I pray and try again.', 'I learn from my mistakes.'], ['My training.', 'My school work.', 'My family.'], ['David, because he was brave.', 'Joseph, because he forgave.'], ['Play with him.', 'Listen to him.', 'Help him with homework.'], ['Trying even when I am scared.', 'Trusting God.']];
  const cut = s => s.trim().split('\n').map(l => l.split('|')); M.sport = cut(SPORT); M.bible = cut(BIBLE); M.share = SHARE;
  /* the riding lesson, and the ride together */
  const RQ = 'One more thing, Jacob! Can you teach me how to ride a bicycle? Pleeease?', LESSON = [['What do I put on before I start?', 'A helmet that fits well', 'Sunglasses and slippers', 'A heavy school bag', 'Headphones with loud music', 'The helmet sits level and low on the forehead, and the strap is closed.'], ['Where should I look while I am riding?', 'Ahead, where I want to go', 'Down at my feet', 'Behind me all the time', 'At my phone', 'The bicycle goes where your eyes go, and looking ahead keeps your balance.'], ['How do I stop without falling?', 'Squeeze both brakes gently and put one foot down', 'Pull only the front brake as hard as I can', 'Jump off while it is moving', 'Close my eyes and wait', 'Both brakes together, softly. A hard pull at the front can tip you over.']],
    RTHX = ['Helmet, eyes, brakes. I think I can do it!', 'Oh, that makes sense! Thank you, coach Jacob!', 'You explain it so well. I am not scared any more!'], RASK = 'Now I am ready! Can we ride together, Jacob? Just a little way?', RGO = ['Look, Jacob! I am doing it! I am really riding!', 'The wind feels so good! This is the best!', 'Not too fast, coach! Wait for meee!'], RBYE = 'I have to go home now, Jacob. Goodbye! Thank you for teaching me and for riding with me. Thank you for giving me such a wonderful day!', RNO = 'Okay, another day then! Promise me that you will ride safely.';
  const LINES = () => ({ chloe: [RQ, ...LESSON.flatMap(q => [q[0], q[5]]), ...RTHX, RASK, ...RGO, RBYE, RNO, ...CALL, ...BACK, ...HI.map(h => h[0]), ...Object.values(ASK).flat(), ...AGAIN, ...THANKS, ALL, ...M.sport.flatMap(q => [q[0], q[5]])], yiling: [...YHI, ...YNO, ...YYES, YSHARE, ...YTHANK, YALL, ...SHARE, ...M.bible.flatMap(q => [q[0], q[5]])], all: [YAY] });
  if (!J.JAC) return;
  /* ---------- the people: they stand in front of the church, look at him, and cheer ---------- */
  const near = (k, d = 14) => { const G = A.G && A.G(); return G && G.ents.find(e => e.kind === k && (e.post || e.guest) && Math.hypot(e.x - G.p.x, e.z - G.p.z) < d); }, say = (t, who = 'chloe') => A.say(t, who);
  let ride = null, more = 0, bub = [], open = null, called = '', wait = 0, left = null, party = 0;
  const bubble = (k, t, secs, answer, fix) => { const e = near(k, 30) || k === 'chloe' && ride; if (!e && !fix) return; bub = bub.filter(b => b.k !== k || (b.el.remove(), false)); const el = mk('div', 'pal2'); el.append(mk('b', '', NAME[k]), document.createTextNode(t)); if (answer) { if (J.Trail) J.Trail.call(k === 'saff' ? 'Sapphire' : NAME[k]); el.append(mk('small', '', `${A.touch() ? 'Tap here' : 'Press Enter'} to answer`)); el.onclick = () => open && open(); } document.querySelector('#game').append(el); bub.push({ k, el, t: secs, big: !!answer, fix: !e && fix }); };
  const place = (G, b) => { if (b.fix) { b.el.classList.add('msg'); return true; } const e = b.k === 'chloe' && ride || near(b.k, 40); if (!e) return false; const c = document.querySelector('#game'), W = c.clientWidth, H = c.clientHeight, V = J.mat.view(G.p.yaw, G.p.pitch), d = [e.x - G.p.x, e.y + e.h + .3 - G.p.y - G.eye, e.z - G.p.z], dot = v => v[0] * d[0] + v[1] * d[1] + v[2] * d[2], z = dot(V.F); if (z < .4) { if (!b.big) { b.el.style.visibility = 'hidden'; return true; } } const f = H / 2 / Math.tan((J.Pal.opt.fov || 72) * Math.PI / 360), hw = b.el.offsetWidth / 2 + 8; b.el.style.visibility = ''; let x = z < .4 ? (dot(V.R) > 0 ? W : 0) : W / 2 + dot(V.R) / z * f, y = z < .4 ? H * .45 : H / 2 - dot(V.U) / z * f; b.el.style.left = Math.max(hw, Math.min(W - hw, x)) + 'px'; b.el.style.top = Math.max(H * .2 + b.el.offsetHeight, Math.min(H * .62, y)) + 'px'; return true; };
  /** Everybody jumps and calls out, with a big "Yay". */
  M.party = (secs = 4) => { party = secs; const l = [...REST].sort(() => R() - .5); l.slice(0, innerWidth < 700 ? 2 : 4).forEach((k, i) => setTimeout(() => { if (party > 0) bubble(k, pick(CHEER), 2.6); }, 150 + i * 420)); J.snd.goal(); setTimeout(() => { if (party > 0) say(YAY, 'all'); }, 100); };
  const P = J.Pal; P.answer = () => { if (open) open(); }; P.hush = () => { P.open = false; open = null; bub.forEach(b => b.el.remove()); bub = []; };
  M.bubble = (k, t, secs, fn, fix) => { bubble(k, t, secs, !!fn, fix); if (fn) { P.open = true; open = fn; } };
  P.tick = (G, dt) => {
    party = Math.max(0, party - dt); G.ents.forEach(e => { if (e.post && M.has(e.kind)) { e.y = e.post.y + .02 + (party > 0 && e.kind !== 'yiling' ? Math.abs(Math.sin(G.age * 7 + e.post.x)) * .55 : 0); if (party > 0 && R() < dt * 2) A.puff(e.x + (R() - .5) * .8, e.y + e.h + .2, e.z + (R() - .5) * .8, 'white', { col: [1, .85, .3], s: .08 }); } });
    bub = bub.filter(b => { b.t -= dt; if (b.t > 0 && G.state === 'play' && !G.view && place(G, b)) return true; b.el.remove(); if (b.big) { P.open = false; open = null; } return false; });
    if (ride) return rolling(G, dt); if (J.Road.on()) return; if (more > 0) { more -= dt; if (more <= 0 && near('chloe', 30) && !Z().active()) { wait = 20; M.bubble('chloe', RQ, 14, () => lesson()); if (A.read()) say(RQ); return; } } if (Z().tick(G, dt)) return; wait -= dt; if (wait > 0 || G.state !== 'play' || G.bag || G.foe || G.train || G.lap || J.Cards.on()) return; const c = near('chloe', 13), y = near('yiling', 9);
    if (!c && !y) { if (called && !near('chloe', 45)) called = ''; wait = 1; return; }
    if (c && (called !== 'c' && called !== 'cy' || left && !left.called)) { const t = left ? pick(BACK) : pick(CALL); if (left) left.called = 1; called = 'c'; wait = 18; bubble('chloe', t, 12, true); P.open = true; open = () => M.meet(c); if (A.read()) say(t); return; }
    if (y && (called === 'c' || !c && called !== 'cy')) { called = 'cy'; wait = 30; const t = pick(YHI); bubble('yiling', t, 10, true); P.open = true; open = () => M.meet(y); if (A.read()) say(t, 'yiling'); return; } wait = 2;
  };
  /* ---------- questions ---------- */
  let done = new Set(KX.ls.get(KX.key('bp-mates'), [])); const TOP = {}, keep = id => { done.add(id); KX.ls.set(KX.key('bp-mates'), [...done].slice(-700)); };
  const topic = id => TOP[id] || (TOP[id] = new Promise(ok => { const was = window.G2_TOPIC, s = document.createElement('script'); s.src = `../jg2/topics/${id}.js`; window.G2_TOPIC = o => { M.got = M.got || {}; M.got[o.id] = o; }; s.onload = () => { if (was) window.G2_TOPIC = was; ok(M.got && M.got[id]); s.remove(); }; s.onerror = () => { delete TOP[id]; ok(null); s.remove(); }; document.head.append(s); }));
  const SEC3 = { sci: [1, 2, 3, 4, 5, 10, 11, 12, 13].map(n => 'sci-' + String(n).padStart(2, '0')), eng: ['eng-01', 'eng-02', 'eng-04', 'eng-05'] };
  /** The next question of a subject. Science and English: his own SSP questions (Sec 3); topics he worked on or got wrong there come first. */
  async function next(kind) {
    const own = (rows, pre) => { let l = rows.map((q, i) => [q, pre + i]).filter(([, id]) => !done.has(id)); if (!l.length) { rows.forEach((_, i) => done.delete(pre + i)); l = rows.map((q, i) => [q, pre + i]); } const [q, id] = l[R() * l.length | 0]; return { id, kind, q: q[0], o: q.slice(1, 5), why: q[5], own: 1 }; };
    if (kind === 'sport') return own(M.sport, 'sp'); if (kind === 'bible') return own(M.bible, 'bi');
    const st = KX.ls.get(KX.key('jg2-v1'), {}) || {}, S = st.stats || {}, bad = new Set(Object.values(st.wrong || {}).map(w => w.topic)), rank = id => bad.has(id) ? 0 : S[id] || (st.t || {})[id] ? 1 : 2, T = SEC3[kind].map(id => [rank(id) + R() * .9, id]).sort((a, b) => a[0] - b[0]);
    for (const [, id] of T) { const t = await topic(id); const l = t && (t.mcq || []).filter(q => q.q.length < 330 && !done.has(q.id)); if (l && l.length) { const q = l.sort((a, b) => a.level - b.level)[R() * Math.min(5, l.length) | 0]; return { id: q.id, kind, q: q.q, o: [q.options[q.answer], ...q.options.filter((_, i) => i !== q.answer)], why: q.explain, topic: t.topic }; } }
    if (T.every(([, id]) => M.got && M.got[id])) { [...done].filter(x => x.startsWith(kind)).forEach(x => done.delete(x)); return next(kind); } return own(M.sport, 'sp');
  }
  const acts = (p, ...l) => { const a = p.querySelector('.acts'); a.textContent = ''; l.forEach(([t, c, f]) => { const b = mk('button', 'b ' + c, t); b.onclick = f; a.append(b); }); a.firstChild.focus(); };
  /** One question: a wrong answer is never the end, she keeps asking until he has it. */
  function ask(who, q, head, start, no, yes, then, stop) {
    const p = A.panel('<h2></h2><p class="who"></p><p class="say plead"></p><p class="say q"></p><div class="four4"></div><p class="tell" aria-live="polite"></p>', [['Later', '', stop]], stop), tell = p.querySelector('.tell'), pl = p.querySelector('.plead'); p.classList.add('wide', 'mates'); p.querySelector('h2').textContent = NAME[who]; p.querySelector('.who').textContent = head; pl.textContent = start; p.querySelector('.q').textContent = q.q; say(start || q.q, who); let first = true, gone = false;
    if (start && q.own) setTimeout(() => { if (p.isConnected && first && !gone && p.querySelector('.q') && p.querySelector('.q').textContent === q.q) say(q.q, who); }, 1400 + start.length * 62);
    q.o.map((t, i) => [t, !i]).sort(() => R() - .5).forEach(([t, ok]) => { const b = mk('button', '', t); b.onclick = () => { first = false; if (!ok) { b.disabled = true; const m = pick(no); pl.textContent = m; J.snd.play('click', .5); return say(m, who); } gone = true; [...p.querySelectorAll('.four4 button')].forEach(x => { x.disabled = x !== b; }); b.classList.add('yes'); b.onclick = null; keep(q.id); const y = pick(yes); pl.textContent = y; tell.textContent = q.why; J.snd.play('make', .8); say(y, who); acts(p, ['Next', 'gold', then]); }; p.querySelector('.four4').append(b); }); if (document.activeElement) document.activeElement.blur();
  }
  const over = () => { A.hush(); A.resume(); wait = 45; };
  /** Three questions in turn from Chloe; when he leaves early she calls him back once. */
  async function teach(plan, n = 0) {
    const stop = () => { left = { plan, n }; over(); wait = 12; }; if (n >= 3) { left = null; A.reward(); if (day('q') !== TODAY()) day('q', TODAY()); more = 8; return end('chloe', ALL, 'She gives you 3 emeralds and 2 cookies.'); }
    const p = A.panel('<h2>Chloe</h2><p class="say">One moment, I am looking for my notes …</p>', [['Later', '', stop]], stop), q = await next(plan[n]); if (!p.isConnected || !/notes/.test(p.textContent)) return;
    ask('chloe', q, `${{ sci: 'Science', eng: 'English', sport: 'Sport and training' }[q.kind]}${q.topic ? ' · ' + q.topic : ''} · ${n + 1} of 3`, pick(ASK[q.kind]), AGAIN, THANKS, () => teach(plan, n + 1), stop);
  }
  function end(who, t, more) { const go = () => { over(); M.party(5); }, p = A.panel('<h2></h2><p class="say"></p><p class="tell"></p>', [['Thank you, friends!', 'gold', go]], go); p.querySelector('h2').textContent = NAME[who]; p.querySelector('.say').textContent = t; p.querySelector('.tell').textContent = more; say(t, who); }
  async function bible(n = 0) {
    const stop = over; if (n >= 3) return share(); const q = await next('bible');
    ask('yiling', q, `Bible question ${n + 1} of 3`, '', YNO, YYES, () => bible(n + 1), stop); if (n) return; const pl = document.querySelector('#panel .plead'); if (pl) pl.textContent = '';
  }
  /** His own words, typed or tapped; the teacher answers what he said, and the friends cheer. */
  function share() {
    const G = A.G(), day = Math.floor(Date.now() / 864e5), i = (day + (KX.ls.get(KX.key('bp-share'), 0) || 0)) % SHARE.length; KX.ls.set(KX.key('bp-share'), (KX.ls.get(KX.key('bp-share'), 0) || 0) + 1);
    talk('yiling', SHARE[i], IDEAS[i], 1, () => { A.reward(); end('yiling', YALL, `Your friends are clapping for you. You get 3 emeralds and 2 cookies.`); }, YSHARE); void G;
  }
  /** A short talk: he types or taps; she answers him (AI), at most `max` times. */
  M.talk = (...a) => talk(...a);
  function talk(who, first, chips0, max, then, pre, o9 = {}) {
    let n = 0, busy = false, gone = false; const quit = () => { gone = true; (o9.quit || over)(); }, p = A.panel('<h2></h2><p class="say"></p><div class="log" aria-live="polite"></div><div class="chips"></div><form class="ans"><input maxlength="200" autocomplete="off" aria-label="Your answer"><button class="b gold">Send</button></form>', [...(o9.skip === '' ? [] : [[o9.skip || (who === 'chloe' ? 'Skip to your question' : 'I will think about it'), '', () => { gone = true; then(); }]]), ['Bye', '', quit]], quit), log = p.querySelector('.log'), chips = p.querySelector('.chips'), form = p.querySelector('form'), inp = form.firstChild, T = [{ who, text: first }];
    p.classList.add('wide', 'chat7'); p.querySelector('h2').textContent = NAME[who]; p.querySelector('.say').textContent = pre || ''; inp.placeholder = who === 'yiling' ? 'Share your own thoughts' : 'Type your answer';
    J.Trail.talk(who === 'saff' ? 'Sapphire' : NAME[who], T, o9.topic, '', pre); const line = (c, t) => { const d = mk('p', c, t); log.append(d); log.scrollTop = 1e6; return d; }, set = l => { chips.textContent = ''; l.forEach(t => { const b = mk('button', '', t); b.type = 'button'; b.onclick = () => send(t); chips.append(b); }); };
    line('her', first); set(chips0); say(pre || first, who); if (pre) setTimeout(() => { if (!n && !gone && p.contains(log)) say(first, who); }, 4600); form.onsubmit = e => { e.preventDefault(); const t = inp.value.trim(); if (t) send(t); }; if (!A.touch()) inp.focus();
    async function send(t) {
      if (busy || gone) return; busy = true; n++; inp.value = ''; inp.disabled = true; set([]); line('him', t); const w = line('her wait', `${NAME[who]} is thinking …`), before = T.slice(-8); T.push({ who: 'jacob', text: t }); const r = await KX.gameFriend({ who, talk: before, reply: t, n, last: n >= max, topic: o9.topic, heart: !!o9.heart, world: { place: o9.place || "in front of St Matthew's Church" } }); if (gone || !log.isConnected) return; w.remove(); busy = false;
      const o = r || o9.fall && { say: o9.fall[Math.min(n, o9.fall.length) - 1], chips: ['Yes.', 'Let me think.', 'I am not sure.'], end: n >= max } || { say: who === 'yiling' ? pick(YTHANK) : 'I love hearing about your week! You work so hard, and it shows. Keep going, Jacob!', end: true }; T.push({ who, text: o.say }); line('her', o.say); say(o.say, who);
      if (!o.end && n < max) { set(o.chips || []); inp.disabled = false; if (!A.touch()) inp.focus(); return; } form.hidden = true; if (o9.early && r && n < max) return acts(p, ['Okay', 'gold', () => { gone = true; o9.early(); }]); acts(p, [o9.next || (who === 'chloe' ? 'What is your question?' : 'Amen'), 'gold', () => { gone = true; then(); }], ...(o9.heart ? [] : [['Bye', '', quit]]));
    }
  }
  /* ---------- the bicycle: three steps that he teaches her, then a ride on the road beside him ---------- */
  const Z = () => J.Saff, TODAY = () => new Date(J.clock() + 288e5).toISOString().slice(0, 10), day = (k, v) => { const K9 = KX.key('bp-chday'), o = KX.ls.get(K9, {}) || {}; if (v !== undefined) { o[k] = v; KX.ls.set(K9, o); } return o[k]; };
  M.away = k => k === 'chloe' && (!!ride || day('r') === TODAY()); M.riding = () => !!ride;
  function lesson(n = 0) {
    A.stop(); if (!n) P.hush(); if (n >= 3) { const no = () => { over(); say(RNO); }, p = A.panel('<h2>Chloe</h2><p class="say"></p>', [['Yes, let us ride together!', 'gold', () => rideOn()], ['Another day', '', no]], no); p.querySelector('.say').textContent = RASK; return say(RASK); }
    const [q, a, b, c, d, why] = LESSON[n]; ask('chloe', { id: 'ride' + n, q, o: [a, b, c, d], why, own: 1 }, `Riding lesson · ${n + 1} of 3`, n ? '' : RQ, AGAIN, [RTHX[n]], () => lesson(n + 1), over);
  }
  function rideOn() {
    const G = A.G(), p = G.p; if (!J.fun.onWay(G.W, p.x, p.y, p.z)) { const w = J.fun.way(); if (w) J.fun.go({ x: w.x + .5, y: w.y, z: w.z + .5, yaw: J.fun.along(w.x + .5, w.y, w.z + .5) }); } else p.yaw = J.fun.along(p.x, Math.floor(p.y + .1), p.z);
    A.hush(); A.resume(); if (G.ride !== 'bike') J.fun.mode('bike'); const e = near('chloe', 90); if (e) e.gone = true; ride = { kind: 'chloe', x: p.x, y: p.y, z: p.z, yaw: p.yaw, h: 1.7, m: 0, t: 0, off: 0, n: 0, turn: 0, f: 5, r: 1.7 }; put(G, 1);
  }
  /** Her place: a little ahead of him and to the right, on the ground, where there is room. */
  function put(G, k) {
    const p = G.p, W = G.W, c = Math.cos(p.yaw), s = Math.sin(p.yaw), S = J.SOLID; for (const [f, r] of [[5, 1.7], [5, -1.7], [6, .6], [3.4, 0]]) { const x = p.x - s * f + c * r, z = p.z - c * f - s * r, X = Math.floor(x), Q = Math.floor(z); let y = Math.floor(p.y + 1.6); while (y > p.y - 3 && !S[W.get(X, y - 1, Q)]) y--; if (S[W.get(X, y, Q)] || S[W.get(X, y + 1, Q)] || Math.abs(y - p.y) > 1.7) continue; ride.f += (f - ride.f) * k; ride.r += (r - ride.r) * k; ride.x = p.x - s * ride.f + c * ride.r; ride.z = p.z - c * ride.f - s * ride.r; ride.y += (y - ride.y) * Math.min(1, k * 3); return; }
  }
  function rolling(G, dt) {
    const v = G.speed || Math.hypot(G.p.vx, G.p.vz); put(G, 1 - Math.exp(-dt * 4)); let q = G.p.yaw - ride.yaw; q = Math.atan2(Math.sin(q), Math.cos(q)); ride.yaw += q * Math.min(1, dt * 6); ride.age = G.age; ride.turn += v * dt; if (v > 1 && G.ride) { ride.m += v * dt; ride.t += dt; ride.off = 0; } else ride.off += dt;
    if (ride.n < 3 && ride.t > [3, 20, 42][ride.n]) { const t = RGO[ride.n++]; bubble('chloe', t, 5); if (A.read()) say(t); }
    if (ride.t > 60 && ride.m > 260 || ride.off > 35) { A.stop(); P.hush(); day('r', TODAY()); const go = () => { const r = ride; ride = null; over(); for (let i = 0; i < 14; i++) A.puff(r.x + (R() - .5), r.y + R() * 1.6, r.z + (R() - .5), 'white', { col: [1, .85, .4], s: .07 }); }, p = A.panel('<h2>Chloe</h2><p class="who"></p><p class="say"></p>', [['Goodbye, Chloe!', 'gold', go]], go); p.querySelector('.who').textContent = `You rode ${Math.round(ride.m)} m together`; p.querySelector('.say').textContent = RBYE; say(RBYE); }
  }
  M.draw = (B, G, X, Y, Z9, li) => { if (!ride) return; const r = ride, [s, l] = li(r.x, r.y + 1, r.z); J.drawMob(B, { looks: Object.assign({}, J.PEOPLE.chloe, { hat: [.98, .98, 1], skirt: false, bare: null }), x: r.x, y: r.y + .34, z: r.z, yaw: r.yaw + Math.PI, walk: r.turn * 1.4, vx: 0, vz: 0, hurt: 0, age: G.age }, X, Y, Z9, s, l, G.age); J.fun.bike(B, new J.Pose().t(r.x - X, r.y - Y, r.z - Z9).ry(r.yaw + Math.PI), r.turn * 2.8, s, l, [.97, .97, .98]); };
  /** Lunch after church: it fills him up like any other meal. */
  function lunch(k) {
    const G = A.G(), p = A.panel('<h2>Lunch with your friends</h2><p class="who"></p><p class="say"></p><div class="four4"></div>', [['Thank you for the food', '', over]], over), s = p.querySelector('.say'), box = p.querySelector('.four4'); p.classList.add('wide', 'mates'); p.querySelector('.who').textContent = 'After church everybody eats together'; const full = () => G.p.food >= 20 && G.p.sat >= 12; s.textContent = full() ? 'You are full already, but there is always a chair for you. What looks good?' : `${NAME[k]} has kept a chair for you. What would you like to eat?`;
    ['Chicken rice', 'Fried noodles', 'Fish soup with rice', 'Vegetables and tofu'].forEach(t => { const b = mk('button', '', t); b.onclick = () => { [...box.children].forEach(x => { x.disabled = true; }); let n = 0; const id = setInterval(() => { if (!p.contains(b)) return clearInterval(id); n++; if (n < 4) { s.textContent = ['Everybody says thank you for the food.', 'You all eat, talk and laugh together.', 'Anson steals your last spoon. Everybody laughs!'][n - 1]; return J.snd.play('eat'); } clearInterval(id); A.feed(12, 12); J.Trail.eat({ t, w: 'Church friends', pl: "St Matthew's Church" }); s.textContent = `${t}, and good friends. You are full and strong again!`; const a = p.querySelector('.acts button'); a.classList.add('gold'); a.focus(); }, 1500); }; box.append(b); });
  }
  M.meet = e => {
    A.stop(); P.hush(); const k = e.kind, G = A.G(); if (k === 'yiling') return bible(); if (k !== 'chloe') { const T = { gohsheen: ['Hey Jacob! Chloe has been looking for you.', 'How is the training going, Jacob? We are cheering for you!'], joy: ['Jacob! So good to see you. Come and join us!', 'Sit with us at church today, okay?'], ethan: ['Bro! Can you show me how to do a track stand?', 'Race you to the church door, Jacob!'], churchboy1: ['Jacob, can you ride really, really fast?', 'I want to be strong like you!'], churchboy2: ['Can I sit on your bike, please?', 'Jacob is here! Jacob is here!'] }[k], p = A.panel('<h2></h2><p class="who"></p><p class="say"></p>', [['High five!', 'gold', () => { over(); M.party(3); }], ...(['gohsheen', 'joy', 'ethan'].includes(k) ? [['Talk', '', () => J.Friends.open(k)]] : []), ['Eat together', '', () => lunch(k)], ['Bye', '', over]], over); p.querySelector('h2').textContent = NAME[k]; p.querySelector('.who').textContent = J.PEOPLE[k].who; p.querySelector('.say').textContent = pick(T); return; }
    if (day('q') === TODAY() && day('r') !== TODAY() && !left) return lesson(); if (left) { const l = left; left = null; return teach(l.plan, l.n); } const c = (KX.ls.get(KX.key('bp-chloe'), 0) || 0) + 1, h = HI[(c - 1) % HI.length]; KX.ls.set(KX.key('bp-chloe'), c); talk('chloe', h[0], h[1], 2, () => teach(c % 2 ? ['sci', 'eng', 'sport'] : ['eng', 'sci', 'sport'])); void G;
  };
})(window.JM);
