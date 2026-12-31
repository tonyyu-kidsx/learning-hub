/* Jacob's home page: Coach Jill reminds him, with her own voice, of the most important thing today (SSP Studies or Focus Training: they take turns), prays a short prayer with him, and of today's
   chapter in Jacob Library (none finished by 23:59 = −5). Loaded by nav.js. The recordings: content-tools/voice/jill.py with coach_home_lines.json. */
(function () {
  'use strict';
  const ses = window.KX && KX.session(); if (!ses || ses.kid.username !== 'jacobgao' || /\/(apps|parent|share)\//.test(location.pathname)) return;
  const ROOT = new URL('../', document.querySelector('script[src*="common/jill.js"]').src).href, V = window.KX_JILL_BASE || 'https://tonyyu-kidsx.github.io/learning-hub-horrible1/jill/';
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const LIB = (ses.kid.apps || []).includes('jlibrary'), GO = { focus: 'apps/focus/index.html', jg2: ((KX.APPS || []).find(a => a.id === 'jg2') || {}).path || 'apps/jg2/index.html' };
  const HI = {jg2: [["3fbe2d549b09", "Hi Jacob, this is Coach Jill. Now it is the turn of SSP. It is the most important thing today, so start while your mind is fresh. You have got this!"],
      ["54e3754fc52c", "Jacob, it is Coach Jill. Champions do the big thing first, and today your big thing is SSP. Give me your best effort!"],
      ["ea823abd22d9", "Hey Jacob, Coach Jill here. A strong day starts with SSP. One good session today makes you better tomorrow. Let's go!"]],
    focus: [["ca50adc12fb9", "Hi Jacob, this is Coach Jill. Now it is the turn of Focus Training. It is the most important thing today, so start while your mind is fresh. You have got this!"],
      ["fdd810a4e53c", "Jacob, it is Coach Jill. Champions do the big thing first, and today your big thing is Focus Training. Give me your best effort!"],
      ["49e56a51db30", "Hey Jacob, Coach Jill here. A strong day starts with Focus Training. One good session today makes you better tomorrow. Let's go!"]] },
    LATE = {jg2: ["9a5c6648786a", "Jacob, this is Coach Jill. The day is not over, and you can still win it. SSP comes first. Sit down, take one deep breath, and start. I am cheering for you!"], focus: ["0fea405fe5ed", "Jacob, this is Coach Jill. The day is not over, and you can still win it. Focus Training comes first. Sit down, take one deep breath, and start. I am cheering for you!"] },
    /* a short prayer together before he starts: God gives the strength to finish today, and she believes in him */
    PRAY = [["499d87d21438", "Let us pray together first. Dear God, please give us strength today, and help Jacob to finish his work. Amen. I believe in you, Jacob. We will make it today!"],
      ["b06ea8d490f1", "Before you start, let us pray together. Lord, thank you for Jacob. Give him a clear mind and a strong heart, so that he can finish his work today. Amen. I know you can do it, Jacob!"],
      ["08c3d7cdf13e", "Pray with me, Jacob. Father God, be with us today. Give us the strength to begin, and the strength to finish. In Jesus' name, amen. God is with you, and I believe in you!"]],
    PRAYL = ["cf95d668988d", "Let us pray together. Dear God, Jacob may be tired now. Please give him new strength, so that he can still finish today. Amen. I believe in you, Jacob. You will make it!"],
    BOOK = [['3f11a4bcd4f0', 'And do not forget your book. Read today\'s chapter, or you lose five points tonight. Go and read it soon, it is a good one!'], ['b594da112176', 'After that, open your book. One chapter today keeps your five points safe. Go for it, Jacob!']],
    LEFT = ['124d03580c98', 'Great work, Jacob! Coach Jill is proud of you. Only one thing is left: today\'s chapter. If you do not read it today, you lose five points. Go and read it now!'],
    ALL = ['5683e313d20f', 'Jacob, this is Coach Jill. Your training is done and your chapter is read. That is how a champion works. Well done!'];
  /* each time a task is finished, or today's progress has gone up by 7% or more: praise, on to the next task, and in turn the rule of Star Day and of the streak */
  const CHEER = [["dd58232803a1", "Yes, Jacob! One more task is done. Coach Jill saw that, and I am proud of you."], ["f2d22fdc4c05", "That is how it is done, Jacob! You finished it. Keep that energy going."], ["9a6f719306c9", "Great work, Jacob! Your day grows stronger with every task."]], MORE = [["d38f1d039df3", "Look at your progress, Jacob! It just jumped up. Keep going!"], ["6aca50dbfd75", "You are moving forward, Jacob. Step by step, you are winning this day."]], ON = [["dbdafacc76e6", "Now let us finish all the tasks of today. One after another. You can do it!"], ["77b095177625", "Do not stop here. Drink some water, and start the next task. Finish strong today!"]], STAR = ["903674d2fa87", "Remember Star Day: get four points or more in at least eighty percent of your apps, and you get twenty bonus points."], STARGOT = ["03d0a3f1a569", "And look, you have reached Star Day! Twenty bonus points are coming to you tonight. Fantastic!"], STREAK = ["98f6473a567e", "Remember your streak: forty points or more today keeps it going. Three days in a row give you ten bonus points, and seven days give you thirty."], STREAKGOT = ["559900234167", "You have your forty points today, so your streak is safe. Come back tomorrow, and make it longer!"], DONE = ["bad4eea4de55", "Jacob, every task of today is done! One hundred percent. You gave your best, and I am so proud of you. Enjoy the rest of your day, champion!"];
  /* his two goals (Dad): the Olympic track, and all subjects at 65 to 80 percent. Once a day, with her first words of the day, another one every day */
  const GOAL = [["415990f34af8", "Remember your two goals, Jacob: the Olympic Games on the track, and all your subjects between sixty-five and eighty percent. Today brings you one step closer to both."], ["cd09e8e4ddd7", "Close your eyes for a second. You are on the Olympic track, and the crowd is shouting your name. That rider is made on days like today, on the bike and at the desk."], ["4e44deba8aa6", "This year we bring every subject up to sixty-five to eighty percent. Not all at once. One topic today, one topic tomorrow. That is how marks grow."], ["cd236f9bd8b1", "An Olympic track cyclist does not wait for a good mood. He starts. Do the same with your school work today, and both of your dreams move forward."], ["1f525ee64742", "What did you do for your sport this week, and what did you do for your subjects? Give each of them something good today. I am proud when you hold on to both."], ["1d18088765d7", "Strong legs and a strong mind, Jacob. The Olympic dream needs both. Your subjects are going up to sixty-five and beyond, and I will be there for every step."], ["d9e15cd74b3c", "Do not let go of your goals when a day is hard. A small step still counts: one good training, one page that you really understood."], ["dd6d8c0fbb77", "Coaches of great riders look at two things: do you train well, and do you finish what you start? Finish your tasks today. That is Olympic work, too."], ["471bc8799e82", "Look at your weakest subject for ten minutes today. That is where the most marks are hiding. Sixty-five to eighty percent is closer than you think."], ["f559df09c0a6", "I believe in the track cyclist, and I believe in the student. They are the same Jacob. Show both of them today!"]];
  const goal = d => d.goal ? [] : [GOAL[Math.floor(Date.parse(KX.dayKey() + 'T12:00:00Z') / 864e5) % GOAL.length]];
  /* free play time from Dad: she tells him twice, in the Mac app */
  const GIFT = [[["17fe47ac7e1f", "Jacob, this is Coach Jill, and I have good news! You get thirty minutes of free Minecraft time. It is a bonus, because you studied so well today."], ["d83ee2f1a432", "Go and have fun, Jacob. You earned it!"]],
    [["8480fad3c6f7", "Jacob, do not forget your bonus! Thirty free minutes of Minecraft are waiting for you, and they cost no points."], ["b5f6574aa50c", "You worked really well today, so go and enjoy it!"]]];
  /* 60% of the day's tasks: the server adds 30 free minutes (kid_bonus, k = 'day60'); before that she reminds him of it */
  const DAY60 = [[["4aea7f00b07f", "Jacob, this is Coach Jill, and I have great news! You have finished sixty percent of today's tasks. That gives you thirty free minutes of Minecraft, and they cost no points."], ["d83ee2f1a432", "Go and have fun, Jacob. You earned it!"]], [["c92367960002", "Sixty percent of today is done, Jacob, and your thirty free minutes of Minecraft are still waiting for you. Enjoy them, and then finish the day strong!"]]], TO60 = ["0645af198011", "And remember: at sixty percent of today's tasks, you get thirty free minutes of Minecraft. Every task brings you closer!"];
  /* once a day, when his big training is done: an invitation to the cube (Cube Coach, optional) */
  const CUBE = [["bef4b56c9cf8", "Jacob, this is Coach Jill. Your big training is done, so here is something fun. Take a cube in your hand, and I will teach you, step by step. In ten minutes you will know a new trick."], ["9d3378c267ae", "Jacob, your cube is waiting for you. Yesterday's step is still in your fingers. Come, let us learn the next one together!"], ["d4e26c3abf1d", "Jacob, I have a small challenge for you. Show me one part on your real cube today. I will be watching, and I will be proud of you!"]];
  async function cube(force) {
    const d = mem(); if (!(ses.kid.apps || []).includes('cube') || !force && (d.cube || !trained() || Date.now() - d.at < 6e5)) return false; const C = KX.ls.get('kx-cube:' + ses.kid.username, null) || {}, D = C.days || {}, act = x => x && (x.checks || x.solves || x.parts); if (!force && act(D[KX.dayKey()])) return false;
    const l = [!Object.values(C.learn || {}).flat().length ? CUBE[0] : act(D[KX.dayKey(new Date(Date.now() - 864e5))]) ? CUBE[1] : CUBE[2]]; await ready(); KX.ls.set(K, { ...d, cube: 1, at: Date.now() }); card('--', l, null);
    const a = mk('a', '', 'Open Cube Coach'), q = mk('div', 'r'); a.href = ROOT + 'apps/cube/index.html'; q.append(a, mk('p', '', 'Up to 15 points for getting better. You never lose points there.')); document.querySelector('#kx-jill .t').append(q); if (!KX.quiet()) talk(l); return true;
  }
  /* bonus points for a new level (levelup.js): once a day, with her second message */
  const LEVEL = [["5beaec4e42e7", "Jacob, this is Coach Jill. I have good news: getting better now earns you bonus points! In every app there is a level bar. Reach the next level, in reading, writing, SSP, Focus, chess, typing or any other app, and the points are yours."], ["33ea57dee6c6", "Jacob, look at your level bars. One of them is close to the next level, and bonus points are waiting there. Pick it, and go for it!"]];
  const level = d => { if (d.lvl || !window.KXLevel) return []; const n = KX.ls.get(KX.key('jill-level'), 0); if (n && !KXLevel.near()) return n < 3 ? [LEVEL[0]] : []; return [LEVEL[n ? 1 : 0]]; }, told = () => KX.ls.set(KX.key('jill-level'), KX.ls.get(KX.key('jill-level'), 0) + 1);
  const src = f => new Promise((ok, no) => { const e = mk('script'); e.src = ROOT + f; e.onload = ok; e.onerror = no; document.head.append(e); });
  const K = KX.key('jill-home'), mem = () => { const d = KX.ls.get(K, null); return d && d.d === KX.dayKey() ? d : { d: KX.dayKey(), n: 0, at: 0, st: '' }; };
  let week = null, busy = false, au = null, tk = 0, wait = null;

  const trained = () => ['jg2', 'focus'].some(id => (KX.planOf(id) || {}).state === 'done' || (((KX.cachedStatus() || {}).apps || []).find(x => x.app === id) || {}).points >= KX.appNeed(id));
  /** SSP and Focus Training take turns: the one of today (the one after it only when this one is finished). */
  const turnNow = () => (KX.planOf('jg2') || {}).turn || ((KX.planOf('focus') || {}).state === 'due' ? 'focus' : 'jg2');
  const read = () => !LIB || !!(week && week.today);
  /** Today's chapter: this week's book first, then the one he read last, else another book every day. */
  async function book() {
    if (!window.JLIB) await src('apps/jlibrary/books/index.js'); const st = KX.ls.get(KX.key('jlibrary-v1'), {}) || {}, ch = st.ch || {};
    const next = b => b.sections.flatMap(x => x.chapters).find(c => !(ch[b.id + '/' + c.n] || {}).done && !(week && week.chapters || []).some(g => g.book === b.id && g.n === c.n)), open = JLIB.filter(next); if (!open.length) return null;
    const now = [week && week.book, ...(st.recent || [])].map(i => JLIB.find(b => b.id === i)).find(b => b && next(b)), b = now || open[Math.floor(Date.parse(KX.dayKey() + 'T12:00:00Z') / 864e5) * 7 % open.length], c = next(b);
    return { url: `apps/jlibrary/index.html?book=${b.id}&ch=${c.n}`, title: b.title, tone: b.tone, text: `Chapter ${c.n}${c.title ? `: ${c.title}` : ''} · ${Math.max(1, Math.round(c.secs / 60))} min` };
  }

  /** Today's progress; null when nothing new happened since the last cheer. */
  function news() {
    const st = KX.cachedStatus(); if (!st || !st.apps) return null; const p = KX.progressOf(st.apps), d = mem(), was = d.done || [], open = st.apps.filter(a => !a.done && !(a.optional != null ? a.optional : KX.isOptional(a.app))), done = open.filter(KX.isComplete).map(a => a.app), fresh = done.filter(x => !was.includes(x)), up = p.pct - (d.pct || 0);
    return fresh.length || up >= 7 ? { st, p, done, fresh, up, next: open.filter(a => !KX.isComplete(a)).map(a => a.app) } : null;
  }
  function hush() { tk++; if (au) au.pause(); if (wait) { removeEventListener('pointerdown', wait, true); wait = null; } document.querySelectorAll('#kx-jill .jill').forEach(a => a.classList.remove('talk')); }
  function talk(lines) {
    hush(); const my = tk, face = on => document.querySelectorAll('#kx-jill .jill').forEach(a => a.classList.toggle('talk', on));
    const go = i => { if (my !== tk) return; face(i < lines.length); if (i >= lines.length) return; const id = lines[i][0]; au = au || new Audio(); au.onended = () => { face(false); setTimeout(() => go(i + 1), 260); }; au.onerror = () => face(false); au.src = `${V}${id.slice(0, 2)}/${id}.m4a`;
      const p = au.play(); if (p) p.catch(() => { if (my !== tk) return; face(false); wait = e => { if (e.target.closest && e.target.closest('#kx-jill')) return; removeEventListener('pointerdown', wait, true); wait = null; go(i); }; addEventListener('pointerdown', wait, true); }); };   // a browser that allows no sound before the first click
    const begin = () => { if (my !== tk) return; if (window.KXOne && KXOne.busy(au)) return setTimeout(begin, 600); go(0); }; begin();   // never on top of another coach, or of a break
  }
  const CSS = `#kx-jill{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:9991;zoom:.85;width:min(720px,calc(100vw - 24px));max-height:calc(100vh - 90px);overflow:auto;box-sizing:border-box;background:#fff;color:#2a2230;border-radius:20px;padding:16px 18px;box-shadow:0 20px 60px rgba(24,14,36,.42);display:grid;grid-template-columns:150px minmax(0,1fr);gap:6px 20px;align-items:start;font:500 16.5px/1.5 Inter,system-ui,sans-serif;animation:kxji .4s cubic-bezier(.2,1.2,.4,1)}
#kx-jill .two{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;margin-top:10px}#kx-jill .two span{padding:5px 11px;border-radius:9px;background:#e3f1ea;color:#0f4a34;font-weight:700}#kx-jill .av{width:150px;border-radius:16px}#kx-jill h2{margin:0;font:800 20px/1.3 Inter,system-ui,sans-serif;color:#2a2230}#kx-jill p{margin:4px 0 0;color:#2a2230}
#kx-jill .x{position:absolute;right:10px;top:10px;display:flex;gap:6px}#kx-jill .x button{width:40px;height:40px;border:0;border-radius:50%;background:#f3edf4;color:#2a2230;cursor:pointer;display:grid;place-items:center}#kx-jill .x svg{width:20px;height:20px}
#kx-jill .r{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}#kx-jill .r a{min-height:50px;box-sizing:border-box;padding:8px 12px;border-radius:13px;background:#5a2a45;color:#fff;text-decoration:none;font:800 16.5px/1.25 Inter,system-ui,sans-serif;display:flex;align-items:center;justify-content:center;text-align:center}
#kx-jill .b{grid-column:1/3;display:flex;align-items:center;gap:14px;margin-top:8px;padding:10px 12px;border-radius:14px;background:#fff3d1;color:#3b2a06;text-decoration:none}#kx-jill .b i{flex:none;width:44px;height:58px;border-radius:5px 9px 9px 5px;box-shadow:inset 5px 0 0 rgba(0,0,0,.2)}#kx-jill .b span{flex:1;min-width:0}#kx-jill .b b{display:block;font:800 16.5px/1.3 Inter,system-ui,sans-serif}#kx-jill .b em{font-style:normal;font-weight:700;color:#a02c14}#kx-jill .b u{flex:none;text-decoration:none;background:#3b2a06;color:#fff;border-radius:11px;padding:10px 16px;font-weight:800}
#kx-jill .g{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px}#kx-jill .g div{background:#f6eff5;border-radius:12px;padding:9px 12px}#kx-jill .g b{display:block;font:800 15.5px/1.3 Inter,system-ui,sans-serif}#kx-jill .g u{display:block;height:8px;margin-top:6px;border-radius:4px;background:#dccbd8;overflow:hidden}#kx-jill .g i{display:block;height:100%;background:#1c7a58}
#kx-jill a:focus-visible,#kx-jill button:focus-visible{outline:3px solid #1f63c4;outline-offset:2px}@keyframes kxji{from{opacity:0;transform:translate(-50%,40px)}}
@media(max-width:560px){#kx-jill .g{grid-template-columns:1fr;gap:5px}#kx-jill .g div{display:grid;grid-template-columns:1fr auto;padding:6px 10px}#kx-jill .g u{grid-column:1/3;margin-top:3px}#kx-jill{grid-template-columns:76px minmax(0,1fr);gap:6px 12px;padding:14px;font-size:15.5px}#kx-jill .av{width:76px}#kx-jill h2{padding-right:92px;font-size:18px}#kx-jill .t{grid-column:2}#kx-jill .r{grid-template-columns:1fr}#kx-jill .b{flex-wrap:wrap}#kx-jill .b u{flex:1 0 100%;text-align:center;box-sizing:border-box}}@media(prefers-reduced-motion:reduce){#kx-jill{animation:none}}`;
  const I = { say: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z" fill="currentColor"/><path d="M15.500 9a4.500 4.500 0 0 1 0 6M18.300 6.500a8 8 0 0 1 0 11"/></svg>', no: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>' };
  function card(st, lines, b, c) {
    const old = document.getElementById('kx-jill'); if (old) old.remove(); const w = mk('section'); w.id = 'kx-jill'; w.setAttribute('role', 'status'); w.setAttribute('aria-label', 'Coach Jill');
    const t = mk('div', 't'), x = mk('div', 'x'), bt = (k, n, f) => { const e = mk('button'); e.type = 'button'; e.innerHTML = I[k]; e.title = n; e.setAttribute('aria-label', n); e.onclick = f; x.append(e); };
    bt('say', 'Hear Coach Jill again', () => talk(lines)); bt('no', 'Close', () => { hush(); w.remove(); });
    t.append(mk('h2', '', 'Coach Jill'), ...lines.map(l => mk('p', GOAL.includes(l) ? 'goal' : '', l[1]))); if (lines.some(l => GOAL.includes(l))) { const g = mk('p', 'two'); g.append(mk('b', '', 'My two goals'), mk('span', '', 'Olympic track cyclist'), mk('span', '', 'Every subject 65–80%')); t.append(g); }
    if (c) {   // a cheer: his progress, Star Day and streak in numbers, and the next tasks
      const s = c.st, g = mk('div', 'g'), box = (n, a, z) => { const e = mk('div'), i = mk('i'); i.style.width = Math.min(100, 100 * a / Math.max(1, z)) + '%'; const u = mk('u'); u.append(i); e.append(mk('b', '', n), mk('span', '', a >= z ? '✓ reached' : `${a} of ${z}`), u); g.append(e); };
      box('Tasks today', c.p.done, c.p.total); if (s.star_need) box('Star Day (+20)', s.star_have || 0, s.star_need); box('Streak points', Math.max(0, s.streak_pts || 0), s.streak_need || 40); t.append(g);
      const r = mk('div', 'r'); [...new Set([...(st[0] === 'T' ? [turnNow()] : []), ...c.next])].map(id => (KX.APPS || []).find(a => a.id === id)).filter(a => a && a.path).slice(0, 2).forEach(a => { const e = mk('a', '', `Next: ${(a.names || {}).jacobgao || a.name}`); e.href = ROOT + a.path; r.append(e); }); if (r.childNodes.length) t.append(r);
    } else if (st[0] === 'T') { const r = mk('div', 'r'); [['jg2', 'Start SSP Studies'], ['focus', 'Start Focus Training']].filter(([id]) => id === turnNow()).forEach(([id, n]) => { const a = mk('a', '', n); a.href = ROOT + GO[id]; r.append(a); }); t.append(r); }
    w.append(CAST.jill(c || st === '--' ? 'cheer' : 'wave', c || st === '--' ? 'grin' : 'smile'), t, x);
    if (b && st[1] === 'B') { const a = mk('a', 'b'), i = mk('i'), s = mk('span'); a.href = ROOT + b.url; i.style.background = b.tone || '#1f4e79'; s.append(mk('b', '', `Today’s book: ${b.title}`), mk('span', '', b.text), mk('br'), mk('em', '', 'Not read by 23:59: −5 points')); a.append(i, s, mk('u', '', 'Read now')); w.append(a); }
    document.body.append(w);
  }
  function tile() { const c = document.querySelector('[data-app="jlibrary"] .tstatus'); if (c && week) c.textContent = read() ? '✓ TODAY’S CHAPTER READ' : 'READ 1 CHAPTER TODAY, OR −5'; }
  async function ready() {
    if (!window.CAST) { const c = mk('link'); c.rel = 'stylesheet'; c.href = ROOT + 'apps/chess/cast.css'; document.head.append(c); await src('apps/chess/cast.js'); }
    if (!document.getElementById('kx-jillc')) { const s = mk('style'); s.id = 'kx-jillc'; s.textContent = CSS; document.head.append(s); }
  }
  let giftAt = 0;
  async function gift() {
    if (!window.KX_NATIVE && !/[?&]gift/.test(location.search) || KX.quiet() || Date.now() - giftAt < 24e4) return false; let l = []; try { l = await KX.bonus() || []; } catch (e) { return false; } const g = l[0]; giftAt = Date.now(); if (!g) return false;
    const lines = (g.k === 'day60' ? DAY60 : GIFT)[Math.min(1, g.told)]; await ready(); card('--', lines, null); const w = document.getElementById('kx-jill'), a = mk('a', '', `Play: ${g.min} free minutes`), r = mk('div', 'r'), ap = (KX.APPS || []).find(x => x.id === g.app); if (ap) { a.href = ROOT + ap.path; r.append(a); w.querySelector('.t').append(r); } talk(lines); KX.bonus(g.id).catch(() => 0); return true;
  }
  /** Something she has to tell him herself (kid_notes, kind "jill"; written by a parent's wish, never in this file): it stays until he closes it. */
  let noteAt = 0;
  async function note() {
    if (Date.now() - noteAt < 25e3) return false; noteAt = Date.now(); let n = null; try { n = await KX.jillNote(); } catch (e) { return false; } if (!n || !n.text) return false;
    const seen = () => { KX.jillNote(n.id).catch(() => 0); }; await ready(); card('--', n.text.split('\n').filter(Boolean).map(t => ['', t]), null);
    const w = document.getElementById('kx-jill'), r = mk('div', 'r'), c = KX.cachedStatus(), open = (n.go || []).map(id => (KX.APPS || []).find(a => a.id === id)).filter(a => a && a.path && !((c && c.apps || []).find(x => x.app === a.id) || {}).complete);
    w.classList.add('note'); w.replaceChild(CAST.jill('idle', 'oh'), w.querySelector('.av')); w.querySelector('.x button').remove(); w.querySelector('.x button').addEventListener('click', seen);   // no recording for these words
    open.forEach(a => { const e = mk('a', '', `Start again: ${(a.names || {}).jacobgao || a.name}`); e.href = ROOT + a.path; e.addEventListener('click', seen); r.append(e); }); if (open.length) w.querySelector('.t').append(r); return true;
  }
  /** At most 4 times a day, 90 minutes apart; at once when the training is done and only the chapter is left, and once when everything is done. */
  async function look(force) {
    if (busy || document.hidden || (window.KXOne && KXOne.resting) || !KX.session() || document.getElementById('kx-jill')) return; busy = true;
    if (!force) { let on = false; try { on = await note(); } catch (e) { /* next time */ } if (on) { busy = false; return; } }
    if (!force && await gift()) { busy = false; return; }
    try {
      if (LIB) try { week = await KX.libraryWeek() || week; } catch (e) { week = week || KX.ls.get('kx-libweek', null); if (week && !(week.today && (week.chapters || []).some(c => c.day === KX.dayKey()))) week.today = 0; } tile();
      const d = mem(), st = (trained() ? '-' : 'T') + (read() ? '-' : 'B'), fresh = st !== d.st && st[0] === '-', c = news();
      if (c && !force) {
        const n = d.c || 0, s = c.st, star = s.star_need && s.star_have >= s.star_need, streak = (s.streak_pts || 0) >= (s.streak_need || 40), rule = n % 2 ? streak ? STREAKGOT : STREAK : star ? STARGOT : STAR;
        const lines = c.p.total && c.p.done >= c.p.total ? [DONE, rule] : [c.fresh.length ? CHEER[n % 3] : MORE[n % 2], ON[n % 2], c.p.pct < 60 && KX.dayKey() >= '2026-12-28' ? TO60 : rule]; const g9 = goal(d); if (g9.length) lines.splice(1, 1, ...g9); await ready();
        KX.ls.set(K, { ...d, goal: 1, at: Date.now(), st, done: c.done, pct: c.p.pct, c: n + 1 }); card(st, lines, st === '-B' ? await book().catch(() => null) : null, c); if (!KX.quiet()) talk(lines); busy = false; return;
      }
      if (!force && !(d.n < 4 && Date.now() - d.at > 54e5 && st !== '--') && !(fresh && (st === '-B' || d.n))) { await cube(); busy = false; return; }
      const b = st[1] === 'B' ? await book().catch(() => null) : null, day = Math.floor(Date.now() / 864e5), tn = turnNow(), hi = +new Date(Date.now() + 288e5).getUTCHours() >= 18 ? LATE[tn] : HI[tn][(day + d.n) % 3];
      const lines = st === '--' ? [ALL] : st === '-B' ? [LEFT] : [hi, hi === LATE[tn] ? PRAYL : PRAY[(day + d.n) % PRAY.length], ...(st[1] === 'B' ? [BOOK[d.n % 2]] : [])], g9 = goal(d), lv = g9.length ? [] : level(d); lines.splice(1, 0, ...g9); lines.push(...lv); if (lv.length) told();
      await ready();
      KX.ls.set(K, { ...d, goal: 1, n: d.n + 1, at: Date.now(), st, lvl: d.lvl || lv.length }); card(st, lines, b); if (!KX.quiet()) talk(lines);
    } catch (e) { /* no internet: the next look tries again */ } busy = false;
  }
  window.KXJill = { look, hush, cube }; addEventListener('pagehide', hush); document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); else setTimeout(look, 1500); });
  addEventListener('kx:changed', () => { setTimeout(tile, 400); setTimeout(() => { const o = document.getElementById('kx-jill'); if (news() && o && !o.querySelector('.g') && !o.classList.contains('note')) { hush(); o.remove(); } look(); }, 1800); }); setTimeout(look, 2500); setInterval(look, 30000);
})();
