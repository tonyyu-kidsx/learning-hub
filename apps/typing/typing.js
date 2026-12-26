'use strict';
/* Ten Fingers: touch typing for Jacob and Joshua, 24 levels, all in English.
   Pass a level: 87% accuracy and the speed target of today. Targets start from the child's own speed and rise a little after every pass, up to 40 words a minute, the speed of an adult who types with ten fingers (60 for a child who starts at 35 or more).
   A round = levels 15 to 24 all passed: 10 points, 3 rounds a day at most. Free choice: never a deduction, nothing to unlock. */
(() => {
  const APP = 'typing', ses = KX.requireApp(APP); if (!ses) return;
  const { LEVELS, FINGER, FNAME, TUNE, ROWS, OFF, COL, ROW, CHECK } = TF, WHO = ses.kid.username === 'jacobgao' ? 't' : 'j', LSK = 'kx-typing:' + ses.kid.username;
  const PASS = .87, goal = () => S.v0 >= 35 ? 60 : 40, MAX = 3, LAST = [15, 16, 17, 18, 19, 20, 21, 22, 23, 24], $ = s => document.querySelector(s), root = $('#root');
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, c, f) => { const b = mk('button', 'b ' + (c || ''), x); b.type = 'button'; b.onclick = e => { b.blur(); f(e); }; return b; };
  const r1 = n => Math.round(n * 10) / 10, clamp = (a, b, c) => Math.max(a, Math.min(b, c)), day = () => KX.dayKey(), pct = n => Math.floor(n * 100 + 1e-6) + '%', mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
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

  /* ---------- the keyboard and the hands ---------- */
  function keyboard() {
    const K = mk('div', 'kb'); K.setAttribute('aria-hidden', 'true'); const at = (el, x, y, w) => { el.style.left = x / 15 * 100 + '%'; el.style.top = y * 20 + '%'; el.style.width = w / 15 * 100 + '%'; K.append(el); return el; }, map = {};
    [[0, 0, 1, '`'], [11, 0, 1, '-'], [12, 0, 1, '='], [13, 0, 2, 'delete'], [0, 1, 1.5, 'tab'], [11.5, 1, 1, '['], [12.5, 1, 1, ']'], [13.5, 1, 1.5, '\\'], [0, 2, 1.75, 'caps'], [11.75, 2, 1, '\''], [12.75, 2, 2.25, 'return'], [0, 3, 2.25, 'shift'], [12.25, 3, 2.75, 'shift'], [0, 4, 3.75, ''], [10.25, 4, 4.75, '']].forEach(([x, y, w, t]) => at(mk('span', 'k off', t), x, y, w));
    ROWS.forEach((r, y) => [...r].forEach((c, i) => { const e = at(mk('span', 'k ' + (y ? FINGER[c] : 'off') + (c === 'f' || c === 'j' ? ' bump' : ''), c.toUpperCase()), OFF[y] + i, y, 1); map[c] = e; }));
    map[' '] = at(mk('span', 'k T', 'space'), 3.75, 4, 6.5); return { el: K, map };
  }
  /** Two drawn hands; the finger to use now is filled and lifted. */
  function hands() {
    const one = right => { const F = right ? ['Ri', 'Rm', 'Rr', 'Rp'] : ['Li', 'Lm', 'Lr', 'Lp'], geo = [[62, 26, 64, 4], [92, 12, 78, 0], [122, 22, 68, -3], [150, 46, 48, -9]];   // from the index finger outwards: x, top, length, lean
      const G = geo.map(([x, y, h, a], i) => [F[i], `rotate(${-a} ${x + 12} ${y + h})`, x, y, h + 30]).concat([['T', 'rotate(-48 52 128)', 39, 72, 66]]), palm = '<path d="M56 104Q58 90 72 90H162Q176 90 176 104V136Q176 170 140 170H104Q72 170 56 142Z"/>';
      const lay = nail => G.map(([k, t, x, y, h]) => `<g class="fg ${k}" transform="${t}"><g class="mv"><rect x="${x}" y="${y}" width="25" height="${h}" rx="12.500"/>${nail ? `<rect class="nail" x="${x + 6}" y="${y + 5}" width="13" height="14" rx="6"/>` : ''}</g></g>`).join('');
      const g = `<g class="edge">${lay(false)}${palm}</g><g class="skin">${palm}${lay(true)}</g>`;   // the outline first, then the hand on top: one line around the whole hand
      return `<svg class="hand" viewBox="0 0 200 172" aria-hidden="true">${right ? g : `<g transform="matrix(-1 0 0 1 200 0)">${g}</g>`}</svg>`; };
    const el = mk('div', 'hands'), a = mk('div'), t = mk('p', 'fname'), b = mk('div'); a.innerHTML = one(false); b.innerHTML = one(true); el.append(a, t, b);
    return { el, show(c) { el.querySelectorAll('.fg.on').forEach(e => e.classList.remove('on')); if (!c) { t.textContent = ''; return; } const k = FINGER[c]; el.querySelectorAll('.fg.' + k).forEach(e => e.classList.add('on')); t.textContent = ''; t.append(mk('b', '', keyName(c)), mk('span', '', FNAME[k])); t.dataset.f = k; } };
  }

  /* ---------- the list of levels ---------- */
  function home() {
    view = 'home'; stop(); run = null; root.textContent = ''; root.className = 'home'; const done = rounds(), shut = done >= MAX, p = LAST.length - left10().length;
    const hd = mk('header', 'top'), h = mk('div'); h.append(mk('h1', '', 'Ten Fingers'), mk('p', 'sub', shut ? 'Three rounds done today. Your fingers have earned a rest: come back tomorrow.' : !S.v ? 'First a short speed check, so that every target fits you.' : 'Eyes on the screen, fingers on the home row.'));
    const st = mk('dl', 'stats'), one = (a, b) => { const d = mk('div'); d.append(mk('dt', '', a), mk('dd', '', b)); st.append(d); }; if (S.v) { one('Your speed', `${r1(S.v)} wpm`); one('First speed', `${r1(S.v0)} wpm`); one('Goal', `${goal()} wpm`); } const snd = btn(TFS.on ? 'Sound on' : 'Sound off', 'quiet', () => { snd.textContent = TFS.toggle() ? 'Sound on' : 'Sound off'; }); hd.append(h, st, snd); root.append(hd);
    if (!S.v) { const c = mk('section', 'intro'); const t = mk('div'); t.append(mk('h2', '', 'How fast do you type today?'), mk('p', '', 'Type one sentence the way you always do. Nobody loses here: the result only sets your first targets.'), mk('p', '', 'After that, each level asks for a little more, until you type like a trained adult.')); t.append(btn('Start the speed check', 'main', check)); const H = hands(); H.show('f'); c.append(t, H.el); root.append(c); return; }
    const rd = mk('section', 'round'), tx = mk('div'), nx = left10()[0]; tx.append(mk('h2', '', shut ? 'Today: 3 of 3 rounds' : `Round ${done + 1} of ${MAX} today`), mk('p', '', shut ? `${done * 10} points earned.` : p ? `${p} of the last ten levels passed. ${10 - p} more for 10 points.` : 'Pass all of levels 15 to 24 for 10 points.'));
    const tr = mk('div', 'track'); LAST.forEach(n => { const i = mk('i', shut || inRound(n) ? 'on' : '', String(n)); tr.append(i); }); rd.append(tx, tr); if (!shut) rd.append(btn(`Play level ${nx}`, 'main', () => play(nx))); root.append(rd);
    const w = weak(); if (w.length && !shut) { const q = mk('p', 'weak'); q.append('Keys to practise: '); w.forEach(k => { const s = mk('span', FINGER[k]); s.append(mk('b', '', keyName(k)), ' ' + FNAME[FINGER[k]].toLowerCase()); q.append(s); }); q.append(' They come up more often in the drills.'); root.append(q); }
    const sec = (title, note, a, b) => { const s = mk('section', 'set'), g = mk('div', 'grid'); const hh = mk('div', 'seth'); hh.append(mk('h2', '', title), mk('p', '', note)); s.append(hh, g);
      for (let n = a; n <= b; n++) { const l = S.lv[n], c = mk('button', 'cap' + (inRound(n) ? ' in' : '')); c.type = 'button'; c.disabled = shut; c.append(mk('b', '', String(n)), mk('span', 'n', LEVELS[n][0]), mk('span', 'd', LEVELS[n][1]), mk('span', 'r', l && l.ok ? `Best ${l.best} wpm · ${pct(l.acc)}` : l ? 'Not passed yet' : `Target ${target(n)} wpm`)); if (inRound(n)) c.append(mk('span', 'st', 'Passed')); c.onclick = () => play(n); g.append(c); } root.append(s); };
    sec('Finger drills', 'New to ten fingers? Work through these first. Start anywhere you like.', 1, 14); sec('The last ten', 'All ten make one round. Any order.', 15, 24);
  }

  /* ---------- a level ---------- */
  let tick = 0; const stop = () => { clearInterval(tick); tick = 0; };
  const check = () => start({ n: 0, text: CHECK[WHO], name: 'Speed check', tg: 0 });
  const play = n => { if (rounds() >= MAX) return home(); start({ n, text: LEVELS[n][3](weights(), WHO), name: `${n}. ${LEVELS[n][0]}`, tg: target(n) }); };
  function start(o) {
    stop(); view = 'play'; const N = o.text.length; root.textContent = ''; root.className = 'play'; scrollTo(0, 0);
    run = Object.assign(o, { i: 0, bad: 0, t0: 0, off: 0, last: 0, st: 'ready', home: { f: false, j: false }, miss: {}, note: 0, lives: o.n ? Math.floor(N * (1 - PASS) / PASS + 1e-9) : 0 });
    const hud = mk('header', 'hud'), back = btn('Levels', 'quiet', () => pause(true)), ti = mk('h1', '', o.name), clk = mk('span', 'clk', '0:00'), hp = mk('div', 'lives'); hp.setAttribute('role', 'img');
    const pc = mk('div', 'pace'); pc.innerHTML = '<div class="ln"><i class="tg"></i><i class="me"></i></div>'; const say = mk('p', 'say', o.tg ? `Target ${o.tg} wpm` : 'No target, no limit'); pc.append(say);
    hud.append(back, ti, pc, hp, clk); const strip = mk('p', 'strip'); [...o.text].forEach(c => strip.append(mk('span', c === ' ' ? 'sp' : '', c)));
    const board = mk('div', 'board'), lane = mk('div', 'lane'), line = mk('div', 'line'), beam = mk('div', 'beam'), KB = keyboard(), H = hands(), card = mk('div', 'card'); lane.append(line, beam);
    const T = [...o.text].map((c, i) => { const e = mk('span', 'tile ' + FINGER[c], c === ' ' ? 'space' : c.toUpperCase()); e.style.left = (c === ' ' ? 7 : COL[c] + .5) / 15 * 100 + '%'; if (c === ' ') e.classList.add('sp'); lane.append(e); return e; });
    board.append(lane, KB.el, card); root.append(hud, strip, board, H.el); Object.assign(run, { strip, T, KB, H, card, clk, hp, pc, say, beam }); intro(); draw(); if (innerHeight < 860) root.scrollIntoView();
  }
  function intro() { const c = run.card; c.hidden = false; c.textContent = ''; const k = mk('div', 'fj'), fk = mk('span', 'Li' + (run.home.f ? ' ok' : ''), 'F'), jk = mk('span', 'Ri' + (run.home.j ? ' ok' : ''), 'J'), rdy = run.home.f && run.home.j; k.append(fk, jk);
    c.append(mk('h2', '', rdy ? 'Press the space bar to start' : 'Hands on the home row'), k, mk('p', '', rdy ? 'Use your thumb. Keep the other fingers where they are.' : 'Feel the small bumps: press F with your left index finger and J with your right index finger.')); }
  const secs = () => run.t0 ? ((run.st === 'on' ? performance.now() : run.stopAt) - run.t0 - run.off) / 1000 : 0;
  const wpm = () => run.i > 1 ? Math.max(0, (run.i - 1) / 5 / (secs() / 60)) : 0;
  function lives() { const r = run; r.hp.textContent = ''; if (!r.n) return; const l = Math.max(0, r.lives - r.bad); for (let i = 0; i < r.lives; i++) r.hp.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 20 18" class="${i < l ? 'on' : ''}"><path d="M10 17C4 12.500 1 9.500 1 5.800 1 3 3.100 1 5.700 1 7.500 1 9.100 2 10 3.600 10.900 2 12.500 1 14.300 1 16.900 1 19 3 19 5.800 19 9.500 16 12.500 10 17Z"/></svg>`); r.hp.setAttribute('aria-label', `${l} slips left`); }
  function draw() {
    const r = run, c = r.text[r.i]; r.T.forEach((e, k) => { const d = k - r.i; e.classList.toggle('now', d === 0); e.style.visibility = d < 0 || d > 4 ? 'hidden' : 'visible'; e.style.setProperty('--d', clamp(0, d, 6)); });
    [...r.strip.children].forEach((e, k) => { e.classList.toggle('done', k < r.i); e.classList.toggle('now', k === r.i); }); Object.entries(r.KB.map).forEach(([k, e]) => e.classList.toggle('now', k === c && r.st !== 'ready')); r.H.show(r.st === 'ready' ? null : c);
    if (c) { r.beam.style.left = (c === ' ' ? 7 : COL[c] + .5) / 15 * 100 + '%'; r.beam.style.height = 22 + r.KB.el.clientHeight * ((c === ' ' ? 4 : ROW[c]) + .5) / 5 + 'px'; } r.beam.hidden = r.st === 'ready'; lives(); hud(); }
  function hud() { const r = run, s = secs(), N = r.text.length; r.clk.textContent = mmss(s); r.pc.querySelector('.me').style.left = r.i / N * 100 + '%'; const g = r.pc.querySelector('.tg'); g.hidden = !r.tg; if (r.tg) { g.style.left = clamp(0, (1 + s / 60 * r.tg * 5) / N * 100, 100) + '%'; if (r.i > 4) r.say.textContent = `${r1(wpm())} wpm · target ${r.tg}`; } }
  function pause(leave) { const r = run; if (!r) return home(); if (r.st === 'ready' || r.st === 'end') return leave ? home() : null; if (r.st === 'pause') return; r.st = 'pause'; r.stopAt = performance.now(); stop(); const c = r.card; c.hidden = false; c.textContent = ''; const q = mk('div', 'acts'); q.append(btn('Go on', 'main', resume), btn('Start again', '', () => r.n ? play(r.n) : check()), btn('Back to the levels', '', home)); c.append(mk('h2', '', 'Paused'), mk('p', '', 'Press the space bar to go on.'), q); }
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
    if (!n) { S.v = S.v0 = r1(clamp(5, v * clamp(.5, acc, 1), 60)); S.first = day(); log(v, acc, r.i); save(); TFS.pass(); return card('Speed check done', [['Your speed', `${v} wpm`], ['Accuracy', pct(acc)]], S.v0 >= 35 ? 'Already fast. Now do it with ten fingers, clean and steady.' : 'Your first targets sit a little below this speed. They rise as you improve.', [btn('See the levels', 'main', home)], true); }
    const l = S.lv[n] = S.lv[n] || { ok: 0, best: 0, acc: 0, n: 0 }; l.n++; const good = full && acc >= PASS, ok = good && v >= r.tg; if (!l.t) l.t = r.tg; if (l.d !== day()) { l.d = day(); l.b = l.t; }
    /* the coach: a pass raises the target a little (6% a day at most, never past what he just showed), too slow twice lowers it */
    if (ok) { l.ok++; l.slow = 0; if (v > l.best) { l.best = v; } l.acc = Math.max(l.acc, r1(acc * 1000) / 1000); if (acc >= .92) l.t = r1(clamp(l.t, Math.min(l.t * 1.04, v * .95, l.b * 1.06), cap(n))); } else if (good) { l.slow = (l.slow || 0) + 1; if (l.slow >= 2) { l.t = r1(Math.max(3, l.t * .95)); l.b = Math.min(l.b, l.t); l.slow = 0; } }
    if (good && f(n) === 1) S.v = r1(clamp(5, S.v * .85 + clamp(S.v * .6, v, S.v * 1.4) * .15, 90));   /* his speed is measured on words and sentences only */ if (full) log(v, acc, r.i, f(n));
    const miss = Object.entries(r.miss).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => `${keyName(k)} (${FNAME[FINGER[k]].toLowerCase()})`), rows = [['Time', mmss(t)], ['Accuracy', pct(acc), acc >= PASS], ['Speed', `${v} wpm`, v >= r.tg]]; let round = false;
    if (ok && !inRound(n)) S.round.p.push(n); if (ok) { S.round.c += r.i; S.round.t += r.i + r.bad; S.round.ch += r.i; S.round.s += t; if (f(n) === 1) S.round.w = (S.round.w || []).concat(v); if (!left10().length) round = true; }
    if (round) return finish(rows); save();
    const again = btn('Try again', ok ? '' : 'main', () => play(n)), nx = n >= 15 ? left10().find(x => x > n) || left10()[0] : n + 1, list = btn('All levels', '', home);
    if (ok) { TFS.pass(); card('Level passed', rows, `${l.t > r.tg ? `Next time the target here is ${l.t} wpm. ` : ''}${miss.length ? `Watch ${miss.join(', ')}.` : 'Not one slip.'}`, [btn(`Next: level ${nx}`, 'main', () => play(nx)), again, list], true); }
    else { TFS.fail(); card(!full ? 'Too many slips' : 'Clean, but too slow', rows, !full ? `Slow down and find each key with the right finger. Speed comes later.${miss.length ? ` Watch ${miss.join(', ')}.` : ''}` : `${v} wpm, and the target is ${r.tg}. Look one letter ahead while you type.${l.t < r.tg ? ` The target is now ${l.t}.` : ''}`, [again, list], false); }
  }
  const log = (v, a, n, k = 1) => { let h = S.hist.find(x => x.d === day()); if (!h) S.hist.push(h = { d: day(), w: 0, a: 0, n: 0, l: 0 }); if (k === 1) { h.k = (h.k || 0) + 1; h.w = r1(h.w + (v - h.w) / h.k); } h.a = Math.round((h.a * h.l + a * 100) / (h.l + 1)); h.l++; h.n += n; };
  async function finish(rows) {
    const R = S.round, local = rounds(); try { const d = await KX.quizProgress(APP, 'state'); if (d && d.days && (d.days[day()] || 0) > local) S.days[day()] = d.days[day()]; } catch (e) { /* counted here only */ }
    const no = rounds() + 1; if (no > MAX) { S.round = fresh().round; save(); return home(); } const w = r1(R.w.reduce((a, b) => a + b, 0) / R.w.length), lv = [...R.p].sort((a, b) => a - b); S.days[day()] = no; S.round = fresh().round; save();
    KX.submit(APP, { points: 10, correct: R.c, total: R.t, once: `${day()}:r${no}`, detail: { step: 'round', round: no, levels: lv, wpm: w, acc: Math.floor(R.c / R.t * 100), title: `Round ${no}`, summary: `Round ${no}: levels 15 to 24 passed, ${w} wpm, ${Math.floor(R.c / R.t * 100)}% right` } });
    TFS.round(); card('Round finished: 10 points', [['Levels', `${lv.length}`], ['Accuracy', pct(R.c / R.t), true], ['Speed', `${w} wpm`, true]], no >= MAX ? 'That was round three, the last one for today.' : `You can play ${MAX - no} more ${MAX - no > 1 ? 'rounds' : 'round'} today.`, [btn('All levels', 'main', home)], true, true);
  }
  function card(title, rows, text, acts, ok, big) { const c = run.card, d = mk('dl', 'res'), a = mk('div', 'acts'); c.hidden = false; c.textContent = ''; c.className = 'card ' + (ok ? 'good' : 'no') + (big ? ' big' : ''); rows.forEach(([k, v, y]) => { const x = mk('div', y === false ? 'low' : ''); x.append(mk('dt', '', k), mk('dd', '', v)); d.append(x); }); a.append(...acts); c.append(mk('h2', '', title), d, mk('p', '', text), a); run.next = acts[0]; run.H.show(null); lives(); }

  /* ---------- keys: by place on the keyboard, so another input language does not matter ---------- */
  const CODE = { Space: ' ', Semicolon: ';', Comma: ',', Period: '.', Slash: '/' }; addEventListener('keydown', e => {
    if (view !== 'play' || !run || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName) || document.querySelector('.kxn-modal:not([hidden]), dialog[open]')) return;
    if (e.key === 'Escape') { e.preventDefault(); return pause(); } if (run.st === 'end') { if ((e.key === 'Enter' || e.code === 'Space') && (document.activeElement || {}).tagName !== 'BUTTON') { e.preventDefault(); if (!e.repeat && Date.now() - run.endAt > 900) run.next.click(); } return; }
    const c = CODE[e.code] || (/^Key[A-Z]$/.test(e.code) ? e.code[3].toLowerCase() : /^Digit\d$/.test(e.code) ? e.code[5] : ''); if (!c) return; if (c === ' ' && run.st === 'pause' && (document.activeElement || {}).tagName === 'BUTTON') return; e.preventDefault(); e.stopPropagation(); if (!e.repeat) hit(c); }, true);
  addEventListener('blur', () => { if (run && run.st === 'on') pause(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (run && run.st === 'on') pause(); } else if (view === 'home') pull().then(x => { if (x && view === 'home') home(); }); });
  if (matchMedia('(pointer:coarse)').matches && !matchMedia('(any-pointer:fine)').matches) $('#nokey').hidden = false;
  window.TFT = { get S() { return S; }, set S(x) { S = x; }, get run() { return run; }, hit, play, home, check, target, end, save, weights };
  home(); pull().then(x => { if ((x || !S.at) && view === 'home') home(); });
})();
