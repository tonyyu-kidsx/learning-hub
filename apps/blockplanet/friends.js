'use strict';
/* Heart-to-heart talks in Jacob's world. Six friends from church; he starts a talk with the button (or Enter) wherever he is, and now and then a friend sends him a word.
 * The subjects: feelings, making and keeping friends, training and pressure, school, Mum and Dad, Joshua, his dream, faith. Mum and Dad see the subject, a one-line summary, a feeling and the talk itself (trail.js); the game tells him so. */
(function (J) {
  const F = J.Friends = { lines: () => Object.fromEntries(Object.keys(SAY).map(k => [k, Object.values(SAY[k]).map(t => t[0]).concat(OPEN[k])])), tick() {}, open() {} }, R = Math.random, mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const TOPIC = { feelings: 'How I feel', friends: 'Friends', training: 'Training and pressure', school: 'School', parents: 'Mum and Dad', joshua: 'Joshua', dream: 'My dream', faith: 'Faith' };
  const NAME = { chloe: 'Chloe', saff: 'Sapphire', ethan: 'Anson', joy: 'Joy', gohsheen: 'Goh Sheen', yiling: 'Teacher Yiling' };
  const OPEN = { chloe: 'I am all ears, Jacob. What is on your mind?', saff: 'I have time for you, Jacob. What would you like to share?', ethan: 'Talk to me, bro. What is going on?', joy: 'Hey Jacob, I am glad you called. What is up?', gohsheen: 'Hi Jacob! I am listening. What do you want to talk about?', yiling: 'It is good to hear from you, Jacob. What is in your heart today?' };
  /* friend → subject → [what they say first, three answers to tap] */
  const SAY = {
    chloe: {
      friends: ['Can I ask you something? Is there somebody new in school that you would like to know better?', ['Yes, one person.', 'It is hard to start.', 'I have enough friends.']],
      training: ['Before a big race my stomach feels funny. Do you get that too, Jacob?', ['Every single time.', 'Only for big races.', 'Not really.']],
      feelings: ['Tell me one good thing and one hard thing about your day. I want to hear both!', ['The good thing was training.', 'The hard thing was school.', 'It was just a normal day.']],
      school: ['Which subject makes you feel small sometimes? For me it is maths, honestly.', ['English.', 'Science.', 'It depends on the day.']] },
    saff: {
      feelings: ['If your day had a colour, which colour would it be, and why?', ['Blue, a bit quiet.', 'Yellow, a good day.', 'Grey, I am tired.']],
      parents: ['When did Mum or Dad last make you feel understood?', ['Not so long ago.', 'I cannot remember.', 'They try hard.']],
      joshua: ['What do you think Joshua learns from you when you are not looking?', ['Maybe how I train.', 'Maybe bad things too.', 'I never thought of that.']],
      dream: ['When you see yourself in five years, what kind of person do you hope to be?', ['Strong and kind.', 'A real racer.', 'I do not know yet.']] },
    ethan: {
      friends: ['Bro, a friend of mine left me out of a plan last week. It hurt a bit. Has that ever happened to you?', ['Yes, it hurt.', 'Not really.', 'What did you do?']],
      training: ['Bro, what do you tell yourself when your legs say stop?', ['Just one more lap.', 'Sometimes I stop.', 'I think of the finish.']],
      feelings: ['People say boys should not talk about feelings. I think that is silly. How are you, for real?', ['I am good, for real.', 'A bit stressed.', 'Not so great.']],
      joshua: ['Do you and Joshua fight sometimes? Me and my brother do, and then we feel bad.', ['Yes, sometimes.', 'We play together a lot.', 'I say sorry first.']] },
    joy: {
      friends: ['What makes somebody a real friend for you, Jacob?', ['They listen to me.', 'They are honest.', 'They stay when it is hard.']],
      feelings: ['Did anything make you laugh today? A real laugh?', ['Yes, something funny.', 'Not today.', 'My brother did.']],
      parents: ['I said thank you to my mum today and she was so surprised! When did you last do that?', ['Today.', 'A while ago.', 'It feels a bit strange.']],
      faith: ['Is there something you would like us to pray about this week?', ['For my training.', 'For my family.', 'For a friend.']] },
    gohsheen: {
      school: ['A new school year is coming. What are you looking forward to, and what worries you a little?', ['Seeing my friends.', 'The hard subjects.', 'Both, I think.']],
      friends: ['It is not easy to say sorry to a friend. How do you do it?', ['I just say it.', 'I send a message.', 'I find it hard.']],
      training: ['Coaches talk about results a lot. What are you proud of that nobody can see on a clock?', ['I never skip training.', 'I help my team.', 'I get up again.']],
      dream: ['Who believes in your dream, Jacob? Everybody needs somebody like that.', ['My family.', 'My coach.', 'My friends here.']] },
    yiling: {
      faith: ['Where did you see something good this week, even something very small?', ['In my family.', 'At training.', 'I have to think.']],
      feelings: ['Some days are heavy, and God does not mind when we say so. How heavy was today?', ['Quite light.', 'A little heavy.', 'Very heavy.']],
      friends: ['Is there somebody who may be lonely in your class? What could you do for that person?', ['Yes, I know somebody.', 'I could say hello.', 'I am not sure.']],
      parents: ['What is one thing that your parents did for you, that you only noticed later?', ['They drive me to training.', 'They work very hard.', 'I have to think.']] } };
  const FALL = ['Thank you for telling me. What was the most important part of it for you?', 'I hear you. That makes sense to me.', 'I am glad that you said it out loud. Tell Mum or Dad one sentence about it today, okay?'];
  F.topics = TOPIC; F.on = () => {}; F.hold = () => {}; if (!J.JAC) return; let A = {}, wait = 240; const KEY = KX.key('bp-heart'), today = () => new Date(J.clock() + 288e5).toISOString().slice(0, 10);
  F.on = a => { A = a; }; const st = () => { const s = KX.ls.get(KEY, {}) || {}; if (s.day !== today()) { s.day = today(); s.called = 0; s.deaf = 0; } s.last = s.last || {}; return s; }, keep = s => KX.ls.set(KEY, s);
  const over = () => { A.hush(); A.resume(); wait = Math.max(wait, 420); }, start = () => { A.stop(); J.Pal.hush(); };
  /** One talk, up to four answers. topic '' = he brings his own subject. */
  F.talk = (who, topic) => {
    start(); const s = st(), i9 = !topic && who === 'saff' ? J.Soul.pick() : -1, t = topic ? SAY[who][topic] : i9 >= 0 ? [J.Soul.any[i9], J.Soul.chips[i9]] : [OPEN[who], []]; s.deaf = 0; if (topic) s.last[who + topic] = Date.now(); s.lastTopic = topic; keep(s);
    J.Mates.talk(who, t[0], t[1], who === 'saff' ? 16 : 4, over, '', { heart: true, topic: topic || 'open', fall: FALL, skip: '', next: `Thank you, ${NAME[who].replace('Teacher ', '')}`, quit: over, early: over, place: 'a quiet talk between friends' });
  };
  const menu = (title, sub, list, back) => { const p = A.panel('<h2></h2><p class="say"></p><div class="hearts"></div>', [[back ? 'Back' : 'Not now', '', back || over]], back || over); p.classList.add('wide', 'mates'); p.querySelector('h2').textContent = title; p.querySelector('.say').textContent = sub; const b = p.querySelector('.hearts'); list.forEach(([t, x, f]) => { const e = mk('button'); e.type = 'button'; e.append(mk('b', '', t)); if (x) e.append(mk('span', '', x)); e.onclick = () => { J.snd.play('click'); f(); }; b.append(e); }); };
  /** The button: first the friend, then the subject. */
  F.open = who => { start(); if (!who) return menu('Your friends', 'Who would you like to talk to?', Object.keys(NAME).map(k => [NAME[k], Object.keys(SAY[k]).map(t => TOPIC[t]).join(', '), () => F.open(k)]).concat([['Steven', 'Road cycling: lessons, rides and races', () => J.Steven.open()]], J.Hang.away() ? [['Call Sapphire back', 'She left this world. She would love to come back.', () => J.Hang.back()]] : [])); menu(NAME[who], 'What would you like to talk about?', [...(who === 'saff' ? [['Anything at all', 'Music, space, bikes, jokes, a question …', () => F.talk(who, '')], ['What do you remember about me?', '', () => J.Soul.open(A, () => F.open(who))]] : []), ...Object.keys(SAY[who]).map(t => [TOPIC[t], '', () => F.talk(who, t)]), ...(who === 'saff' ? [] : [['Something else', '', () => F.talk(who, '')]])], () => F.open()); };
  /** The friend and the subject that he has not had for the longest time; never the subject of the last talk again. */
  F.next = () => { const s = st(), l = Object.keys(SAY).flatMap(k => Object.keys(SAY[k]).map(t => [k, t, (s.last[k + t] || 0) + R()])), old = t => Math.max(...l.filter(q => q[1] === t).map(q => q[2])); return l.filter(q => q[1] !== s.lastTopic).sort((a, b) => old(a[1]) - old(b[1]) || a[2] - b[2] || R() - .5)[0]; };
  /** For a meeting on the road (meet.js): her subject that he has not had for the longest time. */
  F.pick = who => { const s = st(), t = Object.keys(SAY[who]).filter(t => t !== s.lastTopic).sort((a, b) => (s.last[who + a] || 0) - (s.last[who + b] || 0))[0]; s.last[who + t] = Date.now(); s.lastTopic = t; keep(s); return [t, SAY[who][t]]; }; F.hold = () => { wait = Math.max(wait, 420); };
  /** Now and then somebody sends a word: the first after four minutes, later about every nine; at most three a day, fewer when he does not answer. */
  F.tick = (G, dt) => {
    wait -= dt; if (wait > 0) return; const s = st(); if (s.called >= 3 || s.deaf >= 3) { wait = 600; return; }
    if (G.state !== 'play' || G.bag || G.foe || G.train || G.lap || G.toy || G.view || J.Pal.open || J.Cards.on() || J.Saff.active() || J.Mates.riding() || J.Lab.busy() || J.Road.on() || J.Hang.busy() || J.Bits.busy() || J.Trail.calm()) { wait = 8; return; } if (J.Hang.tired && J.Hang.tired()) { wait = 300; return; }
    const [k, t] = F.next(), x = SAY[k][t][0]; s.called++; s.deaf++; s.last[k + t] = Date.now(); keep(s); wait = 540; J.Mates.bubble(k, x, 20, () => F.talk(k, t), true); if (A.read()) A.say(x, k);
  };
})(window.JM);
