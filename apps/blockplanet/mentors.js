'use strict';
/* People who believe in Jacob: three teachers from his Sports School (Ms Lilian, Mr Cheah, Ms Sabrina). They stand at the school and now and then come along on the road (meet.js).
 * They praise only what the learning space really shows (KX.good: skills that go up, work of the last seven days); without such data they praise him as a person.
 * No points, no scolding, nothing about his past. Mum and Dad can read the talks; the game says so. Steven, the road-bike friend, is in steven.js and uses the same way of talking. */
(function (J) {
  const U = J.Guide = { lines: () => ({}), has: () => false, meet() {}, on() {}, road: () => null }, R = Math.random, pick = l => l[R() * l.length | 0], mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const NAME = U.NAME = { mslilian: 'Ms Lilian', mrcheah: 'Mr Cheah', mssabrina: 'Ms Sabrina', steven: 'Steven' }, T3 = ['mslilian', 'mrcheah', 'mssabrina'];
  const HI = {
    mslilian: ['Jacob! What a lovely surprise to see you here!', 'Hello, Jacob! I was just thinking about you.', 'Jacob, good to see you! Do you have a minute for your teacher?'],
    mrcheah: ['Jacob! Good to see you, champ!', 'Hey, Jacob! I knew it was you. Nobody else moves like that!', 'Jacob, my man! How is it going?'],
    mssabrina: ['Hi Jacob! It makes me happy to see you.', 'Jacob, hello! You look strong today.', 'Hello, dear Jacob! I hoped that I would meet you.'] };
  /* skill → [line when it goes up, line when he worked on it this week] */
  const GOOD = {
    mslilian: {
      jcomp: ['I looked at your reading in J and J Learning Space. Your comprehension is getting better and better! You read hard texts, and you understand them.', 'I saw that you worked on your comprehension passages this week. That is real training for the brain. I am proud of you!'],
      jwrite: ['Your English writing is growing, Jacob. Your first drafts are stronger than before. I noticed that!', 'You sat down and wrote in English this week. Writing takes courage, and you did it.'],
      typing: ['Your fingers are getting faster on the keyboard! Little steps every day, and look where you are now.', 'I saw your typing practice. That skill will help you for your whole life.'],
      jlibrary: ['You are reading more and more in your library. A reader becomes a leader, Jacob.', 'You opened a book in your library this week. Nobody can take away what you read.'],
      bible: ['Your answers in Daily Bible are getting stronger. You read with your heart, too.', 'You kept your time with the Bible this week. That makes a person strong on the inside.'] },
    mrcheah: {
      jg2: ['Your SSP studies are moving up, Jacob! You are solving things that were too hard for you a few weeks ago.', 'I saw that you did your SSP studies this week. That is exactly how good grades are made, one step at a time.'],
      chess: ['Your chess rating is climbing! You think before you move now. That is what smart people do.', 'You played chess this week. Every game teaches your brain to look three steps ahead.'],
      horrible: ['Your science quizzes are getting better! You have a real head for science.', 'You read about science this week. Curious people go far, Jacob.'],
      beatleap: ['You got further in Beat Leap! You did not give up on the hard part, and that is a skill.', 'I heard that you worked on Beat Leap. Fall, try again, learn. That is the way.'],
      jcomp: ['Mr Cheah reads the reports too, you know! Your reading results went up. That helps you in every single subject.', 'Good reading helps in maths and science as well. I am glad that you practised it this week.'] },
    mssabrina: {
      focus: ['Your focus training is really paying off! You can stay with one thing much longer than before. That is a superpower.', 'You did your focus training this week. Every minute of calm attention makes your mind stronger.'],
      rbteen: ['Your memory games are going up a level! Your brain is waking up, and I can see it.', 'I saw that you trained your memory this week. Your brain grows when it has to work a little.'],
      journal: ['You write more in your journal now. It is brave to put your thoughts into words.', 'You wrote in your journal this week. That is a kind thing to do for yourself.'],
      jcomp: ['You finished your reading, even on days when you were tired. That tells me so much about your heart.', 'You kept going with your reading this week. Small and steady, that is how strong people do it.'] } };
  const NONE = { mslilian: 'You have a good head on your shoulders, Jacob. I have always seen that.', mrcheah: 'You are a fighter, Jacob. I see it every time you train.', mssabrina: 'You have a kind heart and a strong will, Jacob. Never forget that.' };
  /* what they want him to know, his three answers, and theirs */
  const TELL = {
    mslilian: [
      ['You are a clever boy, Jacob. I am not just saying that. Now give your studies a little more of your heart every day, and you will surprise everybody. Even yourself!', ['I will try.', 'It is hard.', 'Do you really think so?'], ['That is all I ask for. Trying every day is how it starts.', 'I know. Hard things become easy when you do them again and again. Start with just ten minutes.', 'I really do. I have seen what you can do when you want to.']],
      ['Do you know what successful people have in common? They begin, even when they do not feel like it. You can do that, Jacob. You already do it in training!', ['That is true.', 'Training is easier.', 'I will begin today.'], ['See? You have the secret already. Now use it for your books.', 'Because you have done it so many times. Your studies will feel like that, too.', 'Wonderful! Begin with one small thing, and tell me about it next time.']],
      ['When I think of you in ten years, I see a strong, wise and successful man. The road there is made of ordinary days like this one.', ['That feels good.', 'I hope so.', 'What should I do today?'], ['Keep that picture in your mind. It is true.', 'Hope is good. Hope and work together are even better!', 'Finish the tasks of today, one after the other. That is enough for one day.']] ],
    mrcheah: [
      ['Listen, champ. You have the brain, and you have the engine. If you put the same work into your studies as into your bike, nobody can stop you!', ['Yes, sir!', 'I get tired.', 'I like that.'], ['That is the spirit! Off you go.', 'Of course you do. Rest well, then do a little. A little every day beats a lot once a month.', 'And I like your smile! Now show them what you can do.']],
      ['You know how a race is won? Not on the race day. It is won on all the quiet days before. School is just the same, Jacob.', ['I understand.', 'I skipped some days.', 'I want to win.'], ['Good man. Quiet work, loud results.', 'Thank you for being honest. Yesterday is gone. Today counts, so let us use it!', 'Then let us win today first. One task, full power!']],
      ['Everybody makes mistakes. The strong ones look at them, learn, and go again. I have seen you do that on the track. Do it with your questions, too.', ['Okay, I will look.', 'I do not like mistakes.', 'Like in training!'], ['Excellent. One mistake that you understand is worth ten right answers.', 'Nobody does! But they are the best coaches in the world, and they are free.', 'Exactly like in training. You got it!']] ],
    mssabrina: [
      ['How are you today, Jacob? You can tell me the real answer.', ['I am good!', 'I am tired.', 'Today is hard.'], ['I am so glad! Take that good feeling with you and use it for one thing that matters to you.', 'Thank you for telling me. Drink some water, sleep early tonight, and be kind to yourself. Tomorrow you start fresh.', 'Thank you for trusting me. You do not have to carry it alone. Tell Mum or Dad about it today, okay? I believe in you.'], ['happy', 'tired', 'stressed']],
      ['You are more than your marks and more than your race results. You are a wonderful boy. And you can do so much more than you think!', ['Thank you.', 'I am not sure.', 'I want to show it.'], ['You are very welcome. It is simply the truth.', 'That is okay. I will believe it for you until you do. Take one small step today, and you will see.', 'Then show it to yourself first. One small promise today, and keep it!']],
      ['When something feels too big, make it small. One page. One question. Then the next one. You are so capable, Jacob.', ['One page, okay.', 'Sometimes I run away from it.', 'That helps.'], ['Yes! And after one page, be proud of yourself.', 'Many people do. It takes courage to say that. Next time, stay for just two minutes, and see what happens.', 'I am glad. Use it today, and tell me how it went.']] ] };
  /* his two goals: the Olympic track, and all subjects at 65 to 80 percent; every second meeting is about them */
  const GOALS = {
    mslilian: [['Jacob, I want all your subjects between sixty-five and eighty percent this year. I am not dreaming, I have done the maths. You can do it!', ['That sounds like a lot.', 'Which one first?', 'I want that, too.'], ['It is a lot for one day, but not for one year. A few marks at a time, in every subject.', 'The one where a little work brings the most marks. Ask your teacher for the three topics that come up most often.', 'Then we are a team. Your subjects will move, one after the other. I will watch and cheer!']],
      ['An Olympic cyclist gives interviews, reads contracts and talks to the whole world. Your school work is a part of your dream, not its enemy.', ['I never saw it like that.', 'I just want to ride.', 'I will do both.'], ['Many great athletes were students first. The two help each other.', 'I know! And you will ride better when school does not worry you.', 'Both! That is the Jacob I know. The bike and the books.']]],
    mrcheah: [['Champ, tell me again: what is the dream?', ['The Olympics!', 'Track cycling.', 'I am not sure any more.'], ['The Olympic Games, on the track! Say it out loud. Then train like it, and study like it.', 'At the very top, with our flag on your chest! Keep that picture in your head today.', 'Every great athlete has days like that. The dream does not run away. Do the training of today, and it comes back.']],
      ['Your target for this year is sixty-five to eighty in every subject. Think of it as a time trial: no sprint, just a strong, steady pace.', ['Steady, I can do that.', 'I am behind.', 'What is my pace?'], ['That is how it is won. Hold the pace, and do not look at the others.', 'Then you close the gap lap by lap. Nobody does it in one go.', 'A little of every subject each week, and your mistakes corrected. That is your race pace.']]],
    mssabrina: [['You carry two big goals, Jacob: the Olympic track, and good marks in all your subjects. How do they feel today?', ['Exciting!', 'A bit heavy.', 'Far away.'], ['I love that! Hold on to that feeling, and use it for one small step today.', 'Then put them down for a moment and breathe. You only have to carry today\'s part, not the whole year.', 'Far away is fine. You do not have to see the top of the mountain to take the next step.']],
      ['When you want to give up on one of your goals, remember why you chose it. Do you remember?', ['Yes, I do.', 'I love riding.', 'I have to think.'], ['Good. Keep that reason close to you. It is stronger than a bad day.', 'I can see it in your eyes. That love will take you a long way, on the track and in the classroom.', 'Take your time. When you find the answer, write it down. It will help you on a hard day.']]] };
  for (const k in GOALS) TELL[k] = [GOALS[k][0], TELL[k][0], GOALS[k][1], TELL[k][1], GOALS[k][0], TELL[k][2], GOALS[k][1]];
  const BYE = {
    mslilian: ['See you soon, Jacob. I believe in you!', 'I have to go back to my class. Keep shining, Jacob!'], mrcheah: ['Keep going, champ. We are all behind you!', 'I have to run. Ride safely, and finish strong today!'], mssabrina: ['Take good care of yourself, Jacob. See you soon!', 'I am cheering for you, always. Goodbye, Jacob!'] };
  U.lines = () => Object.assign(Object.fromEntries(T3.map(k => [k, [...HI[k], ...Object.values(GOOD[k]).flat(), NONE[k], ...TELL[k].flatMap(q => [q[0], ...q[2]]), ...BYE[k], U.BUSY[k]]])), J.Steven ? J.Steven.lines() : {});
  U.BUSY = { mslilian: 'You are busy, I can see that. Another time, Jacob!', mrcheah: 'You are in the zone. Good! See you around, champ.', mssabrina: 'I will let you go on, Jacob. I am happy that I saw you.', steven: 'All good, bro, you are busy. Catch you later!' };
  if (!J.JAC) return;
  let A = {}, good = null, at = 0; const KEY = KX.key('bp-guide'), today = () => new Date(J.clock() + 288e5).toISOString().slice(0, 10), st = () => Object.assign({ n: 0, h: {}, p: {} }, KX.ls.get(KEY, {}) || {}), keep = s => KX.ls.set(KEY, s);
  const load = async () => { at = Date.now(); try { good = await KX.good() || good; } catch (e) { /* no internet: the general words */ } };
  U.on = a => { A = a; load(); }; U.has = k => k in NAME; U.tools = () => A;
  /** One true thing that went well: something that goes up first, then something that he worked on; not the same one twice running. */
  function praise(k, s) {
    const g = good || {}, G9 = GOOD[k], l = [...(g.up || []).filter(x => G9[x.k]).map(x => ({ k: x.k, t: G9[x.k][0], x: x.u === '%' && x.was != null ? `J&J Learning Space: ${Math.round(x.was)}% before, ${Math.round(x.now)}% now` : 'J&J Learning Space: better than before' })), ...(g.did || []).filter(x => G9[x.k]).map(x => ({ k: x.k + '-', t: G9[x.k][1], x: `J&J Learning Space: ${x.n} ${x.n === 1 ? 'time' : 'times'} in the last 7 days` }))];
    if (!l.length) return { t: NONE[k] }; const p = l.find(q => q.k !== s.p[k]) || l[0]; s.p[k] = p.k; return p;
  }
  /** What a teacher says: hello, one true praise, one thought with three answers, goodbye. */
  U.steps = k => {
    if (Date.now() - at > 6e5) load(); const s = st(), n = s.h[k] = (s.h[k] || 0) + 1, p = praise(k, s), q = TELL[k][(n - 1) % TELL[k].length]; keep(s);
    return [{ t: HI[k][(n - 1) % HI[k].length] }, { t: p.t, x: p.x }, { t: q[0], o: q[1], r: q[2], f: (i, m) => { if (q[3]) m.mood = q[3][i]; } }, { t: BYE[k][n % BYE[k].length] }];
  };
  /** Who comes along next on the road: the teachers and Steven take turns. */
  U.road = () => { const s = st(), k = ['steven', 'swift', 'mslilian', 'swift', 'steven', 'mrcheah', 'swift', 'steven', 'mssabrina', 'swift'][s.n++ % 10]; keep(s); if (k === 'swift') return J.Swift.road(); return k === 'steven' ? { who: k, topic: 'bike', steps: J.Steven.road() } : { who: k, topic: 'cheer', steps: U.steps(k) }; };
  const over = U.over = () => { A.hush(); A.resume(); };
  /** The same talk on a panel, when he stands in front of somebody. */
  U.panel = (who, topic, steps, then) => {
    A.stop(); const m = { a: 0, c: [], tr: [], at: Math.round(Date.now() / 1000) }, id = J.Trail.talk(NAME[who], m.tr, topic, 'stand'); let done = false;
    const quit = () => { fin(); over(); }, fin = () => { if (done) return; done = true; J.Trail.meet(Object.assign({ at: m.at, w: NAME[who], t: topic, s: Math.max(1, Math.round(Date.now() / 1000) - m.at), a: m.a, q: 0, r: 0, id }, m.c.length ? { c: m.c } : {}, m.mood ? { m: m.mood } : {})); };
    const show = (t, o, x, next) => {
      const p = A.panel('<h2></h2><p class="who"></p><p class="say"></p><p class="tell"></p><div class="o3 g3"></div><p class="seenby">Mum and Dad can read this talk.</p>', o ? [['Bye', '', quit]] : [['Next', 'gold', next], ['Bye', '', quit]], quit); p.classList.add('wide', 'chat7'); p.querySelector('h2').textContent = NAME[who]; p.querySelector('.who').textContent = J.PEOPLE[who].who; p.querySelector('.say').textContent = t; p.querySelector('.tell').textContent = x || ''; m.tr.push({ who, text: t }); if (A.read()) A.say(t, who);
      (o || []).forEach((w, i) => { const b = mk('button'); b.type = 'button'; b.append(mk('i', '', String(i + 1)), document.createTextNode(w)); b.onclick = () => { m.a++; m.c.push(w.slice(0, 60)); m.tr.push({ who: 'jacob', text: w }); J.snd.play('click', .6); next(i); }; p.querySelector('.o3').append(b); });
    };
    const run = () => { let q = steps.shift(); if (typeof q === 'function') q = q(m); if (!q) { if (steps.length) return run(); fin(); return then ? then() : over(); } show(q.t, q.o, q.x, i => { if (!q.o) return run(); const r = (q.f && q.f(i, m)) || q.r && q.r[i]; if (r) return show(r, null, '', run); run(); }); };
    run();
  };
  U.meet = e => e.kind === 'steven' ? J.Steven.open() : U.panel(e.kind, 'cheer', U.steps(e.kind));
})(window.JM);
