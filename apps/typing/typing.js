'use strict';
/* Ten Fingers: touch typing for Jacob and Joshua, 24 levels, all in English.
   Pass a level: 87% accuracy and the speed target of today. Targets start from the child's own speed and rise a little after every pass, up to 40 words a minute, the speed of an adult who types with ten fingers (60 for a child who starts at 35 or more).
   A round = levels 15 to 24 all passed: 10 points, 3 rounds a day at most. Free choice, except for Joshua on Tuesday and Friday (from 1 Jan 2027): his training of the day has to be done. */
(() => {
  const APP = 'typing', ses = KX.requireApp(APP); if (!ses) return;
  const { LEVELS, FINGER, FNAME, TUNE, CHECK, COMMON, ALT } = TF, POS = TFH.POS, WHO = ses.kid.username === 'jacobgao' ? 't' : 'j', LSK = 'kx-typing:' + ses.kid.username;
  const PASS = .87, goal = () => S.v0 >= 35 ? 60 : 40, MAX = 3, LAST = [15, 16, 17, 18, 19, 20, 21, 22, 23, 24], $ = s => document.querySelector(s), root = $('#root');
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, c, f) => { const b = mk('button', 'b ' + (c || ''), x); b.type = 'button'; b.onclick = e => { b.blur(); f(e); }; return b; };
  const r1 = n => Math.round(n * 10) / 10, clamp = (a, b, c) => Math.max(a, Math.min(b, c)), day = () => KX.dayKey(), pct = n => Math.floor(n * 100 + 1e-6) + '%', mmss = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  if (!KX.LIVE) $('#demo').hidden = false;

  /* ---------- what is saved: here and on the server, the newer one wins ---------- */
  const fresh = () => ({ at: 0, v: 0, v0: 0, lv: {}, keys: {}, round: { p: [], c: 0, t: 0, ch: 0, s: 0 }, days: {}, hist: [] });
  let S = Object.assign(fresh(), KX.ls.get(LSK, {}) || {}), run = null, view = 'home';
  const save = () => { S.at = Date.now(); const ds = Object.keys(S.days).sort(); ds.slice(0, -40).forEach(d => delete S.days[d]); S.hist = S.hist.slice(-120); KX.ls.set(LSK, S); return KX.quizProgressSave(APP, 'state', S).catch(() => null); };
  const pull = async () => { try { const d = await KX.quizProgress(APP, 'state'); if (d && d.at > S.at) { S = Object.assign(fresh(), d); KX.ls.set(LSK, S); return true; } } catch (e) { /* no connection: the copy on this computer is used */ } return false; };
  const rounds = () => S.days[day()] || 0, inRound = n => S.round.p.includes(n), left10 = () => LAST.filter(n => !inRound(n));
  const f = n => LEVELS[n][2], cap = n => r1(goal() * f(n));
  /** Today's speed target of a level in words a minute. */
  const target = n => { const l = S.lv[n]; return r1(clamp(3, l && l.t || S.v * .8 * f(n), cap(n))); };
  const weights = () => { const K = Object.entries(S.keys), ms = K.map(k => k[1][2]).filter(Boolean).sort((a, b) => a - b), mid = ms[ms.length >> 1] || 1, w = {}; K.forEach(([k, [n, e, m]]) => { w[k] = clamp(.8, 1 + 5 * e / Math.max(6, n + e) + clamp(0, (m || mid) / mid - 1, 1.5), 4); }); return w; };
  const weak = () => { const w = weights(); return Object.keys(w).filter(k => k !== ' ' && S.keys[k][0] + S.keys[k][1] >= 6 && w[k] > 1.55).sort((a, b) => w[b] - w[a]).slice(0, 4); };
  const keyName = c => c === ' ' ? 'Space' : c.toUpperCase();

  /* ---------- Joshua's training on Tuesday and Friday: 5 different levels typed cleanly = 10 points, or 12 minutes of typing = 6 (server: _typing_points) ---------- */
  const NEED = 5, FULL = 720, due = () => WHO === 'j' && !KX.isOptional(APP), T = () => S.tr && S.tr.d === day() ? S.tr : S.tr = { d: day(), ok: [], s: 0, c: 0, t: 0, done: 0 };
  const nextT = () => { const o = T().ok, L = Object.keys(LEVELS).map(Number).filter(n => n >= 1 && n <= 24 && !o.includes(n)).sort((a, b) => a - b); return L.find(n => !(S.lv[n] || {}).ok) || L.find(n => n >= 15) || L[0]; };
  /** One finished try of a level: adds to the training, and hands it in when it is complete. Returns the line for the result card. */
  function train(n, good, secs, hits, all) {
    if (!due() || T().done) return ''; const t = T(), seen = t.ok.includes(n); t.s += Math.min(secs, 300); t.c += hits; t.t += all; if (good && !seen) t.ok.push(n);
    const five = t.ok.length >= NEED; if (five || t.s >= FULL) { t.done = five ? 10 : 6; const acc = Math.floor(t.c / t.t * 100), m = Math.max(1, Math.round(t.s / 60));
      KX.submit(APP, { points: t.done, correct: t.c, total: t.t, once: `${day()}:train`, detail: { step: 'train', levels: [...t.ok], secs: Math.round(t.s), wpm: S.v, acc, title: 'Training of the day', summary: `Training: ${t.ok.length} clean levels, ${acc}% right, ${m} min` } });
      return `Today’s training is done: ${t.done} points! ${five ? 'Five clean levels.' : 'You kept going for 12 minutes.'} `; }
    return good && !seen ? `Clean! ${t.ok.length} of ${NEED} levels for today. ` : seen && good ? `Level ${n} already counts for today. Take another one. ` : `${t.ok.length} of ${NEED} levels for today. `; }
  function trainBox() {
    const t = T(), b = mk('section', 'train' + (t.done ? ' ok' : '')), x = mk('div'), d = mk('div', 'five'), m = Math.floor(t.s / 60); d.setAttribute('role', 'img'); d.setAttribute('aria-label', `${t.ok.length} of ${NEED} levels done`); for (let i = 0; i < NEED; i++) d.append(mk('i', i < t.ok.length ? 'on' : '', t.ok[i] ? String(t.ok[i]) : ''));
    x.append(mk('h2', '', t.done ? '✓ Today’s training is done' : 'Today’s training'), mk('p', '', t.done ? `${t.done} points. You may go on, just for practice.` : `Type 5 different levels with few slips: 10 points. Slow is fine.${m ? ` ${m} minute${m === 1 ? '' : 's'} typed so far.` : ''} Not done by 23:59: −3 points.`)); b.append(x, d); if (!t.done) b.append(btn(`${t.ok.length || t.s ? 'Go on' : 'Start'}: level ${nextT()}`, 'main', () => play(nextT()))); return b; }

  /* ---------- the list of levels: two pages of twelve ---------- */
  const ICO = { back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', pause: '<path d="M8 5v14M16 5v14"/>', on: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>', off: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>' };
  const ico = (k, label, fn) => { const b = btn('', 'ico', fn); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`; b.setAttribute('aria-label', label); b.title = label; return b; };
  const roundTag = () => { const e = mk('span', 'rtag'), n = rounds(); for (let i = 0; i < MAX; i++) e.append(mk('i', i < n ? 'on' : '')); e.append(mk('span', '', `${n}/${MAX} rounds`)); return e; };
  let page = 0;
  function home(keep) {
    if (keep !== true) page = S.round.p.length ? 1 : page; view = 'home'; stop(); run = null; root.textContent = ''; root.className = 'home'; const done = rounds(), shut = done >= MAX, p = LAST.length - left10().length;
    const hd = mk('header', 'top'), snd = ico(TFS.on ? 'on' : 'off', TFS.on ? 'Turn sound off' : 'Turn sound on', () => { TFS.toggle(); home(true); }); hd.append(snd, roundTag()); root.append(hd);
    const lg = mk('div', 'logo'), row = mk('div', 'caps'); row.setAttribute('aria-hidden', 'true'); [...'asdf jkl;'].forEach(c => row.append(mk('i', c === ' ' ? 'gap' : FINGER[c], c === ' ' ? '' : c.toUpperCase()))); lg.append(row, mk('h1', '', 'Ten Fingers')); root.append(lg);
    if (!S.v) { const c = mk('section', 'intro'); c.append(mk('h2', '', 'How fast do you type today?'), ...(due() ? [mk('p', '', 'Today is a training day. First this check, then 5 levels.')] : []), mk('p', '', 'Type one sentence the way you always do. The result only sets your first targets. After that, each level asks for a little more.'), btn('Start the speed check', 'main', check)); const K = TFH.keyboard(), H = TFH.hands(), kb = mk('div', 'kb'); H.show(null, true); kb.append(K.el, H.el); c.append(kb); root.append(c); return; }
    if (due()) root.append(trainBox());
    const wrap = mk('div', 'pages'), g = mk('div', 'grid'), go = d => { page = d; home(true); }, L = ico('back', 'Levels 1 to 12', () => go(0)), R = ico('next', 'Levels 13 to 24', () => go(1)); L.classList.toggle('no', page === 0); R.classList.toggle('no', page === 1);
    for (let n = page * 12 + 1; n <= page * 12 + 12; n++) { const l = S.lv[n], c = mk('button', 'cap' + (inRound(n) ? ' in' : '')); c.type = 'button'; c.title = LEVELS[n][1]; c.append(mk('b', '', String(n)), mk('span', 'n', LEVELS[n][0]), mk('span', 'r', inRound(n) ? 'Passed' : l && l.ok ? `Best ${l.best} wpm` : `Target ${target(n)} wpm`)); c.onclick = () => play(n); g.append(c); }
    wrap.append(L, g, R); root.append(wrap); const dots = mk('div', 'dots'); dots.setAttribute('aria-hidden', 'true'); dots.append(mk('i', page ? '' : 'on'), mk('i', page ? 'on' : '')); root.append(dots);
    const ft = mk('section', 'foot'), st = mk('dl', 'stats'), one = (a, b) => { const d = mk('div'); d.append(mk('dt', '', a), mk('dd', '', b)); st.append(d); }; one('First speed', `${r1(S.v0)} wpm`); one('Speed now', `${r1(S.v)} wpm`); one('Goal', `${goal()} wpm`); one('This round', shut ? 'Done' : `${p} of 10`);
    ft.append(st); const nx = left10()[0]; ft.append(btn(shut ? 'Free practice' : `Play level ${nx}`, due() && !T().done ? '' : 'main', () => shut ? free() : play(nx))); if (!shut && weak().length) ft.append(btn('My weak keys', '', free)); root.append(ft, mk('p', 'note', shut ? `Three rounds done today, ${done * 10} points earned. You can go on practising, without points.` : WHO === 'j' && !due() ? 'Your training days are Tuesday and Friday. Levels 15 to 24 all passed: 10 points on any day.' : 'Pass levels 15 to 24 to finish a round and earn 10 points.'));
    root.append(curve()); const w = weak(); if (w.length) { const q = mk('p', 'weak'); q.append('Practise these keys: '); w.forEach(k => { const s = mk('span', FINGER[k]); s.append(mk('b', '', keyName(k)), ' ' + FNAME[FINGER[k]].toLowerCase()); q.append(s); }); root.append(q); }
  }

  /** His speed day by day: one point for every day with words or sentences. */
  function curve() {
    const L = S.hist.filter(h => h.k).slice(-30), box = mk('section', 'curve'); if (L.length < 2) { box.hidden = true; return box; } const W = 640, H = 120, top = Math.max(goal(), ...L.map(h => h.w)) * 1.08, x = i => 14 + i * (W - 28) / (L.length - 1), y = v => H - 8 - v / top * (H - 22), a = L[0], z = L[L.length - 1];
    box.append(mk('h2', '', z.w > a.w + .5 ? `${r1(z.w - a.w)} wpm faster than on ${+a.d.slice(8)}/${+a.d.slice(5, 7)}` : 'Your speed, day by day')); const s = mk('div'); s.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Speed on ${L.length} days, from ${r1(a.w)} to ${r1(z.w)} words a minute"><line x1="14" x2="${W - 14}" y1="${y(goal())}" y2="${y(goal())}" class="g"/><polyline points="${L.map((h, i) => `${x(i).toFixed(1)},${y(h.w).toFixed(1)}`).join(' ')}"/>${L.map((h, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(h.w).toFixed(1)}" r="${i === L.length - 1 ? 6 : 4}"><title>${+h.d.slice(8)}/${+h.d.slice(5, 7)}: ${r1(h.w)} wpm, ${h.a}% right</title></circle>`).join('')}</svg>`; box.append(s, mk('p', '', `Dashed line: your goal of ${goal()} wpm. Last point: ${r1(z.w)} wpm.`)); return box;
  }

  /* ---------- a level ---------- */
  /** Practice without a target: words full of the keys that are slow or often missed. No points, no slips to count. */
  function free() { const w = weights(), k = weak(), who = [...COMMON[WHO], ...ALT[WHO]], v = x => [...x].reduce((s, c) => s + (k.includes(c) ? 3 : 0) + (w[c] || 1) - 1, 0) / Math.sqrt(x.length), L = who.filter((x, i) => who.indexOf(x) === i).sort((a, b) => v(b) - v(a)).slice(0, 26), o = []; while (o.join(' ').length < 44) { const x = L[Math.floor(Math.random() * L.length)]; if (!o.slice(-5).includes(x)) o.push(x); } start({ n: 0, free: true, text: o.join(' '), name: k.length ? 'My weak keys' : 'Free practice', tg: 0 }); }
  let tick = 0; const stop = () => { clearInterval(tick); tick = 0; };
  const check = () => start({ n: 0, text: CHECK[WHO], name: 'Speed check', tg: 0 });
  const play = n => { start({ n, text: LEVELS[n][3](weights(), WHO), name: `${n}. ${LEVELS[n][0]}`, tg: target(n) }); };
  function start(o) {
    stop(); view = 'play'; const N = o.text.length; root.textContent = ''; root.className = 'play'; scrollTo(0, 0);
    run = Object.assign(o, { i: 0, bad: 0, t0: 0, off: 0, last: 0, st: 'ready', home: { f: false, j: false }, miss: {}, note: 0, lives: o.n ? Math.floor(N * (1 - PASS) / PASS + 1e-9) : 0 });
    const bar = mk('header', 'hud'), clk = mk('span', 'clk', '00:00'), hp = mk('div', 'lives'), pc = mk('div', 'pace'), say = mk('span', 'say', o.tg ? `Target ${o.tg} wpm` : 'No target, no limit'); hp.setAttribute('role', 'img'); const ln = mk('div', 'ln'); ln.append(mk('i', 'fill'), mk('i', 'tg')); pc.append(ln, say);
    bar.append(ico('back', 'Back to the levels', () => pause(true)), clk, mk('h1', '', o.name), hp, ico('pause', 'Pause', () => pause()), roundTag());
    const board = mk('div', 'board'), strip = mk('p', 'strip'), lane = mk('div', 'lane'), line = mk('div', 'line'), beam = mk('div', 'beam'), KB = TFH.keyboard(), H = TFH.hands(), kb = mk('div', 'kb'), tip = mk('p', 'tip'), card = mk('div', 'card'); [...o.text].forEach(c => strip.append(mk('span', c === ' ' ? 'sp' : '', c))); strip.hidden = !o.text.includes(' '); if (!strip.hidden) root.classList.add('txt');
    lane.append(line, beam); const T = [...o.text].map(c => { const e = mk('span', 'tile' + (c === ' ' ? ' sp' : ''), c === ' ' ? 'space' : c.toUpperCase()); e.style.left = POS[c][0] / 12 + '%'; lane.append(e); return e; });
    H.show(null, true); kb.append(KB.el, H.el, tip); board.append(pc, strip, lane, kb, card); root.append(bar, board); Object.assign(run, { strip, T, KB, H, kb, card, clk, hp, pc, say, beam, tip }); intro(); draw(); fit();
  }
  /** The game fills the space under the top bar, so the bar with the points stays in view. */
  function fit() { if (view !== 'play') return; root.style.setProperty('--top', Math.round(root.getBoundingClientRect().top + scrollY) + 'px'); if (run && run.beam) { draw(); if (root.querySelector('.board').getBoundingClientRect().bottom > innerHeight + 4) root.scrollIntoView(); } }
  addEventListener('resize', fit); setInterval(() => { if (view === 'play' && Math.abs(root.getBoundingClientRect().top + scrollY - parseFloat(root.style.getPropertyValue('--top') || 0)) > 2) fit(); }, 1000);
  function intro() { const r0 = run, c = run.card; c.hidden = false; c.textContent = ''; const k = mk('div', 'fj'), fk = mk('span', 'Li' + (run.home.f ? ' ok' : ''), 'F'), jk = mk('span', 'Ri' + (run.home.j ? ' ok' : ''), 'J'), rdy = run.home.f && run.home.j; k.append(fk, jk);
    c.append(mk('h2', '', rdy ? 'Press the space bar to start' : 'Hands on the home row'), k, mk('p', '', rdy ? `${r0.n ? LEVELS[r0.n][1] + '. ' : ''}Use your thumb.` : 'Feel the small bumps: press F with your left index finger and J with your right index finger.')); }
  const secs = () => run.t0 ? ((run.st === 'on' ? performance.now() : run.stopAt) - run.t0 - run.off) / 1000 : 0;
  const wpm = () => run.i > 1 ? Math.max(0, (run.i - 1) / 5 / (secs() / 60)) : 0;
  function lives() { const r = run; r.hp.textContent = ''; if (!r.n) return; const l = Math.max(0, r.lives - r.bad); for (let i = 0; i < r.lives; i++) r.hp.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 20 18" class="${i < l ? 'on' : ''}"><path d="M10 17C4 12.500 1 9.500 1 5.800 1 3 3.100 1 5.700 1 7.500 1 9.100 2 10 3.600 10.900 2 12.500 1 14.300 1 16.900 1 19 3 19 5.800 19 9.500 16 12.500 10 17Z"/></svg>`); r.hp.setAttribute('aria-label', `${l} slips left`); }
  function draw() {
    const r = run, c = r.text[r.i], far = Math.floor(r.beam.parentNode.clientHeight / 33) - 1; r.T.forEach((e, k) => { const d = k - r.i; e.classList.toggle('now', d === 0); e.style.visibility = d < 0 || d > far ? 'hidden' : 'visible'; e.style.setProperty('--d', clamp(0, d, 6)); });
    [...r.strip.children].forEach((e, k) => { e.classList.toggle('done', k < r.i); e.classList.toggle('now', k === r.i); }); Object.entries(r.KB.map).forEach(([k, e]) => e.classList.toggle('now', k === c && r.st !== 'ready')); r.H.show(r.st === 'ready' ? null : c); r.tip.textContent = ''; if (c && r.st !== 'ready') { r.tip.append(mk('b', FINGER[c], keyName(c)), FNAME[FINGER[c]]); }
    if (c) { r.beam.style.left = POS[c][0] / 12 + '%'; r.beam.style.height = 24 + r.KB.el.clientHeight * POS[c][1] / TFH.H + 'px'; } r.beam.hidden = r.st === 'ready'; lives(); hud(); }
  function hud() { const r = run, s = secs(), N = r.text.length; r.clk.textContent = mmss(s); r.pc.querySelector('.fill').style.width = r.i / N * 100 + '%'; const g = r.pc.querySelector('.tg'); g.hidden = !r.tg; if (r.tg) { g.style.left = clamp(0, (1 + s / 60 * r.tg * 5) / N * 100, 100) + '%'; if (r.i > 4) r.say.textContent = `${r1(wpm())} wpm · target ${r.tg}`; } }
  function pause(leave) { const r = run; if (!r) return home(); if (r.st === 'ready' || r.st === 'end') return leave ? home() : null; if (r.st === 'pause') return; r.st = 'pause'; r.stopAt = performance.now(); stop(); const c = r.card; c.hidden = false; c.textContent = ''; const q = mk('div', 'acts'); q.append(btn('Go on', 'main', resume), btn('Start again', '', () => r.free ? free() : r.n ? play(r.n) : check()), btn('Back to the levels', '', () => home())); c.append(mk('h2', '', 'Paused'), mk('p', '', 'Press the space bar to go on.'), q); }
  function resume() { const r = run; if (!r || r.st !== 'pause') return; r.off += performance.now() - r.stopAt; r.last = 0; r.st = 'on'; r.card.hidden = true; tick = setInterval(hud, 200); }
  const ARP = [60, 64, 67, 72, 67, 64, 57, 60, 64, 69, 64, 60, 53, 57, 60, 65, 60, 57, 55, 59, 62, 67, 62, 59];
  function hit(c) {
    const r = run;
    if (r.st === 'ready') { if (c === 'f' || c === 'j') { r.home[c] = true; TFS.note(c === 'f' ? 60 : 67); intro(); } else if (c === ' ' && r.home.f && r.home.j) { r.st = 'on'; r.card.hidden = true; TFS.wake(); draw(); tick = setInterval(hud, 200); } return; }
    if (r.st === 'pause') { if (c === ' ') resume(); return; } if (r.st !== 'on') return;
    const want = r.text[r.i], now = performance.now(), K = S.keys[want] = S.keys[want] || [0, 0, 0];
    if (c !== want) { if (!r.t0) return; r.bad++; K[1]++; r.miss[want] = (r.miss[want] || 0) + 1; TFS.thud(); const e = r.KB.map[c]; if (e) { e.classList.remove('bad'); void e.offsetWidth; e.classList.add('bad'); setTimeout(() => e.classList.remove('bad'), 320); } lives(); if (r.n && r.bad > r.lives) end(); return; }
    if (!r.t0) r.t0 = now; else if (r.last && now - r.last < 6000) K[2] = K[2] ? Math.round(K[2] * .85 + (now - r.last) * .15) : Math.round(now - r.last); K[0]++; if (K[0] + K[1] > 160) { K[0] = Math.round(K[0] / 2); K[1] = Math.round(K[1] / 2); } r.last = now;
    if (want !== ' ') { const t = TUNE[r.n]; TFS.note(t ? t[r.note % t.length] : ARP[r.note % ARP.length], 0, .32); r.note++; } r.KB.map[want].classList.add('dn'); const e = r.KB.map[want]; setTimeout(() => e.classList.remove('dn'), 110);
    r.i++; if (r.i >= r.text.length) return end(); draw(); }

  /* ---------- the result, and the next targets ---------- */
  function end() {
    const r = run, full = r.i >= r.text.length; r.stopAt = performance.now(); r.st = 'end'; r.endAt = Date.now(); stop(); const t = secs(), v = r1(wpm()), acc = r.i / (r.i + r.bad || 1), n = r.n;
    if (r.free) { log(v, acc, r.i, 0); save(); TFS.pass(); const w = weak(); return card('Good practice', [['Time', mmss(t)], ['Accuracy', pct(acc)], ['Speed', `${v} wpm`]], r.bad ? w.length ? `Still to train: ${w.map(k => `${keyName(k)} (${FNAME[FINGER[k]].toLowerCase()})`).join(', ')}.` : 'All your keys are steady now.' : 'Not one slip.', [btn('New words', 'main', free), btn('All levels', '', () => home())], true); }
    if (!n) { S.v = S.v0 = r1(clamp(5, v * clamp(.5, acc, 1), 60)); S.first = day(); log(v, acc, r.i); save(); TFS.pass(); return card('Speed check done', [['Your speed', `${v} wpm`], ['Accuracy', pct(acc)]], S.v0 >= 35 ? 'Already fast. Now do it with ten fingers, clean and steady.' : 'Your first targets sit a little below this speed. They rise as you improve.', [btn('See the levels', 'main', () => home())], true); }
    const l = S.lv[n] = S.lv[n] || { ok: 0, best: 0, acc: 0, n: 0 }; l.n++; const good = full && acc >= PASS, ok = good && v >= r.tg; if (!l.t) l.t = r.tg; if (l.d !== day()) { l.d = day(); l.b = l.t; }
    /* the coach: a pass raises the target a little (6% a day at most, never past what he just showed), too slow twice lowers it */
    if (ok) { l.ok++; l.slow = 0; if (v > l.best) { l.best = v; } l.acc = Math.max(l.acc, r1(acc * 1000) / 1000); if (acc >= .92) l.t = r1(clamp(l.t, Math.min(l.t * 1.04, v * .95, l.b * 1.06), cap(n))); } else if (good) { l.slow = (l.slow || 0) + 1; if (l.slow >= 2) { l.t = r1(Math.max(3, l.t * .95)); l.b = Math.min(l.b, l.t); l.slow = 0; } }
    if (good && f(n) === 1) S.v = r1(clamp(5, S.v * .85 + clamp(S.v * .6, v, S.v * 1.4) * .15, 90));   /* his speed is measured on words and sentences only */ if (full) log(v, acc, r.i, f(n));
    const miss = Object.entries(r.miss).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => `${keyName(k)} (${FNAME[FINGER[k]].toLowerCase()})`), rows = [['Time', mmss(t)], ['Accuracy', pct(acc), acc >= PASS], ['Speed', `${v} wpm`, v >= r.tg]]; let round = false;
    const cnt = rounds() < MAX; if (ok && cnt && !inRound(n)) S.round.p.push(n); if (ok && cnt) { S.round.c += r.i; S.round.t += r.i + r.bad; S.round.ch += r.i; S.round.s += t; if (f(n) === 1) S.round.w = (S.round.w || []).concat(v); if (!left10().length) round = true; }
    const tl = train(n, good, t, r.i, r.i + r.bad); if (round) return finish(rows); save(); const on = due() && !T().done;
    const again = btn('Try again', ok ? '' : 'main', () => play(n)), nx = on ? nextT() : n >= 15 ? left10().find(x => x > n) || left10()[0] : n + 1, list = btn('All levels', '', () => home());
    if (ok) { TFS.pass(); card('Level Passed', rows, `${tl}${l.t > r.tg ? `Next time the target here is ${l.t} wpm. ` : ''}${miss.length ? `Watch ${miss.join(', ')}.` : 'Not one slip.'}`, [btn(`Next: level ${nx}`, 'main', () => play(nx)), again, list], true); }
    else if (tl && good) { TFS.pass(); card('Clean typing', rows, `${tl}${on ? '' : 'Well done. '}Speed comes with practice.`, on ? [btn(`Next: level ${nx}`, 'main', () => play(nx)), again, list] : [list, again], true); if (on) again.classList.remove('main'); else list.classList.add('main'); }
    else { TFS.fail(); card(!full ? 'Too many slips' : 'Clean, but too slow', rows, !full ? `Slow down and find each key with the right finger. Speed comes later.${miss.length ? ` Watch ${miss.join(', ')}.` : ''}` : `${v} wpm, and the target is ${r.tg}. Look one letter ahead while you type.${l.t < r.tg ? ` The target is now ${l.t}.` : ''}`, [again, ...(tl && on ? [btn(`Another one: level ${nextT() === n ? n + 1 : nextT()}`, '', () => play(nextT() === n ? n + 1 : nextT()))] : []), list], false); if (tl) run.card.querySelector('p').prepend(tl); }
  }
  const log = (v, a, n, k = 1) => { let h = S.hist.find(x => x.d === day()); if (!h) S.hist.push(h = { d: day(), w: 0, a: 0, n: 0, l: 0 }); if (k === 1) { h.k = (h.k || 0) + 1; h.w = r1(h.w + (v - h.w) / h.k); } h.a = Math.round((h.a * h.l + a * 100) / (h.l + 1)); h.l++; h.n += n; };
  async function finish(rows) {
    const R = S.round, local = rounds(); try { const d = await KX.quizProgress(APP, 'state'); if (d && d.days && (d.days[day()] || 0) > local) S.days[day()] = d.days[day()]; } catch (e) { /* counted here only */ }
    const no = rounds() + 1; if (no > MAX) { S.round = fresh().round; save(); return home(); } const w = r1(R.w.reduce((a, b) => a + b, 0) / R.w.length), lv = [...R.p].sort((a, b) => a - b); S.days[day()] = no; S.round = fresh().round; save();
    KX.submit(APP, { points: 10, correct: R.c, total: R.t, once: `${day()}:r${no}`, detail: { step: 'round', round: no, levels: lv, wpm: w, acc: Math.floor(R.c / R.t * 100), title: `Round ${no}`, summary: `Round ${no}: levels 15 to 24 passed, ${w} wpm, ${Math.floor(R.c / R.t * 100)}% right` } });
    TFS.round(); card('Round finished: 10 points', [['Levels', `${lv.length}`], ['Accuracy', pct(R.c / R.t), true], ['Speed', `${w} wpm`, true]], no >= MAX ? 'That was round three, the last one for today.' : `You can play ${MAX - no} more ${MAX - no > 1 ? 'rounds' : 'round'} today.`, [btn('All levels', 'main', () => home())], true, true);
  }
  function card(title, rows, text, acts, ok, big) { const c = run.card, d = mk('dl', 'res'), a = mk('div', 'acts'); c.hidden = false; c.textContent = ''; c.className = 'card ' + (ok ? 'good' : 'no') + (big ? ' big' : ''); rows.forEach(([k, v, y]) => { const x = mk('div', y === false ? 'low' : ''); x.append(mk('dt', '', k), mk('dd', '', v)); d.append(x); }); a.append(...acts); c.append(mk('h2', 'rib', title), d, mk('p', '', text), a); c.hidden = false; run.next = acts[0]; run.H.show(null); lives(); }

  /* ---------- keys: by place on the keyboard, so another input language does not matter ---------- */
  const CODE = { Space: ' ', Semicolon: ';', Comma: ',', Period: '.', Slash: '/' }; addEventListener('keydown', e => {
    if (view !== 'play' || !run || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName) || document.querySelector('.kxn-modal:not([hidden]), dialog[open]')) return;
    if (e.key === 'Escape') { e.preventDefault(); return pause(); } if (run.st === 'end') { if ((e.key === 'Enter' || e.code === 'Space') && (document.activeElement || {}).tagName !== 'BUTTON') { e.preventDefault(); if (!e.repeat && Date.now() - run.endAt > 900) run.next.click(); } return; }
    const c = CODE[e.code] || (/^Key[A-Z]$/.test(e.code) ? e.code[3].toLowerCase() : /^Digit\d$/.test(e.code) ? e.code[5] : ''); if (!c) return; if (c === ' ' && run.st === 'pause' && (document.activeElement || {}).tagName === 'BUTTON') return; e.preventDefault(); e.stopPropagation(); if (!e.repeat) hit(c); }, true);
  addEventListener('blur', () => { if (run && run.st === 'on') pause(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (run && run.st === 'on') pause(); } else if (view === 'home') pull().then(x => { if (x && view === 'home') home(); }); });
  if (matchMedia('(pointer:coarse)').matches && !matchMedia('(any-pointer:fine)').matches) $('#nokey').hidden = false;
  window.TFT = { get S() { return S; }, set S(x) { S = x; }, get run() { return run; }, hit, play, home, check, target, end, save, weights, free };
  home(); pull().then(x => { if ((x || !S.at) && view === 'home') home(); });
})();
