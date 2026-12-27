'use strict';
/* Beat Leap — a rhythm jumping game for 雅格 and 孔明: our own levels, each with its own music.
 * 雅格 has the master set instead (master.js): the five levels 28% faster and hundreds more, each harder than the one before; ids from 101. 
 * Playing time is unlocked with the child's own points: 1 point = 1 minute (server: game_time_*). Only time inside a running level counts;
 * menus and pauses are free. Never a deduction, no points to win. Progress: this device + quiz_progress (app 'beatleap', lesson 'save').
 * Tests, demo mode only: ?robot plays by itself, ?mute makes no sound. */
(function () {
  const APP = 'beatleap', HUB = KX.requireApp(APP); if (!HUB) return;
  const $ = s => document.querySelector(s), mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const S = BLSim, MASTER = !!window.BLMaster, LV = MASTER ? BLMaster : BLLevels, WORLD = 25, D = BLDraw, Q = new URLSearchParams(location.search), TEST = !KX.LIVE, ROBOT = TEST && Q.has('robot'), MUTE = TEST && Q.has('mute');
  $('#demo').hidden = KX.LIVE;

  /* ---------- progress ---------- */
  const KEY = KX.key(APP + '-v1'), blank = () => ({ best: {}, prac: {}, stars: {}, att: {}, kit: { i: 0, a: 0, b: 1 }, vol: { m: .8, s: .7 }, sel: 1, at: 0 });
  const P = Object.assign(blank(), KX.ls.get(KEY, {})); let saveT = 0, savedText = '', synced = false;   // nothing is written over the server's copy before it has been read and joined with this device's
  const bits = n => (n & 1) + (n >> 1 & 1) + (n >> 2 & 1), num = L => L.no || L.id, idx = id => Math.max(0, LV.findIndex(l => l.id === id)), allStars = () => [...new Set([1, 2, 3, 4, 5, ...LV.map(l => l.id)])].reduce((t, id) => t + bits(P.stars[id] || 0), 0), cleared = id => (P.best[id] || 0) >= 100;
  const saved = t => { savedText = t; const e = $('#savedAt'); if (e) e.textContent = t; };
  const joinIn = (to, o) => { let more = false; ['best', 'prac', 'att'].forEach(k => { const v = (o[k] || 0); if (v > (P[k][to] || 0)) { P[k][to] = v; more = true; } }); const z = (P.stars[to] || 0) | (o.stars || 0); if (z !== (P.stars[to] || 0)) { P.stars[to] = z; more = true; } return more; };
  const of = (d, id) => ({ best: (d.best || {})[id], prac: (d.prac || {})[id], att: (d.att || {})[id], stars: (d.stars || {})[id] }), idsOf = d => [...new Set(['best', 'prac', 'att', 'stars'].flatMap(k => Object.keys(d[k] || {})))];
  /** A level that was exchanged for a newer one keeps its number, so what was reached there counts for that number. */
  const home = id => { id = Number(id); if (!MASTER || LV.some(l => l.id === id)) return id; const n = id > 100 && id <= 600 ? id - 100 : id > 1000 && id <= 1500 ? id - 1000 : 0; return n ? LV[n - 1].id : id; };
  const carry = () => idsOf(P).forEach(id => { const t = home(id); if (t !== Number(id)) joinIn(t, of(P, id)); });
  carry(); if (!LV.some(l => l.id === P.sel)) P.sel = LV.some(l => l.id === home(P.sel)) ? home(P.sel) : (LV.find(l => !cleared(l.id)) || LV[0]).id;
  /** Every change is on this device at once, and on the server within 3 seconds (the server joins what several devices send: a level never goes down). */
  function save(now) { P.at = Date.now(); KX.ls.set(KEY, P); saved('Saving…'); if (now) { clearTimeout(saveT); saveT = 0; } if (!saveT) saveT = setTimeout(push, now ? 0 : 3000); }
  async function push() {
    saveT = 0; if (!synced) await sync(true);
    try { if (!synced) throw new Error('offline'); await KX.quizProgressSave(APP, 'save', P); if (!saveT) saved('Saved'); }
    catch (e) { saved('Saved on this Mac · waiting for internet'); if (!saveT) saveT = setTimeout(push, 20000); }
  }
  async function sync(quiet) {
    let o; try { o = await KX.quizProgress(APP, 'save'); } catch (e) { if (!quiet) { saved('Saved on this Mac · waiting for internet'); if (!saveT) saveT = setTimeout(push, 20000); } return; }   // offline: this device's progress
    synced = true; o = o && o.best ? o : blank(); const ahead = idsOf(P).some(id => { const a = of(P, id), b = of(o, id); return (a.best || 0) > (b.best || 0) || (a.prac || 0) > (b.prac || 0) || (a.att || 0) > (b.att || 0) || ((a.stars || 0) & ~(b.stars || 0)); });
    idsOf(o).forEach(id => joinIn(id, of(o, id))); carry(); if ((o.at || 0) > (P.at || 0)) { P.kit = o.kit || P.kit; if (LV.some(l => l.id === home(o.sel))) P.sel = home(o.sel); P.at = o.at; }
    KX.ls.set(KEY, P); if (!run && $('#veil').hidden) { world = null; menu(); } if (quiet) return; if (ahead) save(true); else saved('Saved');
  }
  /** Leaving in the middle of a level: how far it went counts too. */
  function reached() { if (!run || !run.s || run.s.won || (run.state !== 'play' && run.state !== 'pause')) return; const k = run.practice ? 'prac' : 'best', id = run.L.id, p = Math.min(99, pct()); if (p > (P[k][id] || 0)) { P[k][id] = p; KX.ls.set(KEY, P); } }

  /* ---------- playing time ---------- */
  const OWE = KX.key(APP + '-owe'); let secs = null, points = 0, owe = Number(KX.ls.get(OWE, 0)) || 0, sending = null;
  const left = () => Math.max(0, (secs || 0) - owe), mmss = s => { s = Math.ceil(s); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  async function pay() {   // tell the server how many seconds were played
    if (sending) return sending; const n = Math.floor(owe); if (n < 1 || secs == null) return;
    sending = KX.gameTime.use(n).then(r => { owe = Math.max(0, owe - n); KX.ls.set(OWE, owe); secs = r.secs; }).catch(() => { /* kept in OWE, sent later */ }).finally(() => { sending = null; }); return sending;
  }
  const soon = (p, ms) => Promise.race([p, new Promise((_, n) => setTimeout(() => n(new Error('slow')), ms))]);
  async function loadTime() { try { let r = await soon(KX.gameTime.get(), 12000); secs = r.secs; points = r.total; KXLock.left = r.need; await pay(); showTime(); } catch (e) { secs = secs == null ? null : secs; showTime(); } }
  function showTime() { const t = secs == null ? '–' : mmss(left()); $('#wTime').textContent = t; $('.clockchip').classList.toggle('low', secs != null && left() < 60); const h = $('#hTime'); if (h.textContent !== t) h.textContent = t; h.classList.toggle('low', left() < 60); }

  /* ---------- sound ---------- */
  let ctx = null, mBus, sBus, src = null; const bufs = {};
  function audio() { if (MUTE || ctx) return ctx; try { ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); mBus = ctx.createGain(); sBus = ctx.createGain(); mBus.connect(ctx.destination); sBus.connect(ctx.destination); vol(); } catch (e) { ctx = null; } return ctx; }
  const vol = () => { if (ctx) { mBus.gain.value = P.vol.m ** 1.6; sBus.gain.value = P.vol.s ** 1.6; } };
  /** A song's file: from this computer when it has been here before, otherwise from the internet (given up after 40 s, so that the next try starts fresh). */
  const files = {}, STORE = 'beatleap-music-2', url = id => new URL(`music/${id}.m4a?v=2`, location.href).href;
  function songFile(id) {
    return files[id] = files[id] || (async () => {
      const box = window.caches ? await caches.open(STORE).catch(() => null) : null, had = box && await box.match(url(id)).catch(() => null); if (had) return had.arrayBuffer();
      const stop = new AbortController(), t = setTimeout(() => stop.abort(), 40000);
      try { const r = await fetch(url(id), { signal: stop.signal }); if (!r.ok) throw new Error(r.status); const a = await r.arrayBuffer(); if (box) await box.put(url(id), new Response(a.slice(0), { headers: { 'Content-Type': 'audio/mp4' } })).catch(() => { /* no room: play it anyway */ }); return a; } finally { clearTimeout(t); }
    })().finally(() => { delete files[id]; });
  }
  /** While the menu is open, fetch the songs that are needed next, one after another. */
  let ahead = false;
  async function songsAhead() { if (MUTE || ahead) return; ahead = true; const i = Math.max(0, idx(P.sel)), want = [...LV.slice(i, i + 5), ...LV.slice(0, 5)].map(l => l.song || l.id).filter((x, k, a) => a.indexOf(x) === k); for (const id of want) await songFile(id).catch(() => null); ahead = false; }
  function song(id) { if (MASTER) Object.keys(bufs).forEach(k => { if (k !== String(id)) delete bufs[k]; }); if (MUTE || !audio()) return Promise.resolve(null); return bufs[id] = bufs[id] || songFile(id).then(a => new Promise((y, n) => ctx.decodeAudioData(a, y, n))).then(b => { const d = b.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .02) i++; return { b, lead: i < 22050 ? i / b.sampleRate : 0 }; }).catch(() => { delete bufs[id]; return null; }); }
  const stopSong = () => { if (src) { try { src.stop(); } catch (e) { /* not started */ } src.disconnect(); src = null; } };
  function tone(f, t, d, type, g, to) { const o = ctx.createOscillator(), a = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(a).connect(sBus); o.start(t); o.stop(t + d); }
  function noise(t, d, g, cut) { const b = ctx.createBuffer(1, ctx.sampleRate * d, ctx.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 2; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.setValueAtTime(cut, t); f.frequency.exponentialRampToValueAtTime(200, t + d); a.gain.value = g; s.connect(f).connect(a).connect(sBus); s.start(t); }
  function sfx(k) { if (!ctx || ctx.state !== 'running') return; const t = ctx.currentTime; if (k === 'dead') { noise(t, .7, .9, 5200); tone(210, t, .5, 'sawtooth', .35, 40); } if (k === 'coin') [988, 1319, 1976].forEach((f, i) => tone(f, t + i * .06, .3, 'triangle', .35)); if (k === 'won') [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, t + i * .09, .9, 'triangle', .3)); if (k === 'click') { tone(420, t, .07, 'sine', .3, 620); tone(1240, t + .025, .05, 'triangle', .1); } if (k === 'pick') tone(520, t, .06, 'triangle', .2, 700); if (/^star/.test(k)) { const f = [784, 988, 1319][+k[4]]; tone(f, t, .4, 'triangle', .35); tone(f * 2, t + .02, .25, 'sine', .15); } if (k === 'mark') [659, 880].forEach((f, i) => tone(f, t + i * .07, .22, 'triangle', .22)); }

  /* ---------- a run ---------- */
  const starSvg = on => `<svg viewBox="0 0 24 24" class="str${on ? ' on' : ''}" aria-hidden="true"><path d="M12 2.6l2.7 5.7 6.200.8-4.600 4.300 1.200 6.200L12 16.600l-5.500 3 1.200-6.200L3.100 9.100l6.200-.8z"/></svg>`, bare = kit => (cv, o) => { const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.translate(cv.width / 2, cv.height * .56); D.cube(c, kit, cv.width * .7, o); };
  let run = null, view = null, glow, hit = 0, hold = false; const holds = new Set(), taps = [];
  async function begin(L, practice) {
    if (L.make) L = L.make();
    if (secs == null) { toast('Checking your play time…'); await loadTime(); toast(''); if (secs == null) return note('No connection', 'The game needs the internet to check your play time. Please try again.'); }
    if (left() < 1) return shop(() => begin(L, practice), 'Unlock some play time first');
    audio(); if (ctx) ctx.resume(); P.sel = L.id; closePanel(); $('#menu').hidden = true; place(true); $('#game').hidden = false; document.body.style.overflow = 'hidden'; view = view || D.View($('#view')); glow = glow === undefined ? BLGlow($('#view'), $('#fx')) : glow; if (glow) glow.clear();
    run = { L, practice, state: 'load', cps: [], tries: 0, jumps: 0, sec: 0, s: S.start(L), t: 0, y: 0, buf: null }; $('#pracBar').hidden = !practice; hold = false; holds.clear(); toast('Loading…');
    const r = run, tune = song(L.song || L.id);
    r.buf = await Promise.race([tune, new Promise(y => setTimeout(() => y(null), 2500))]); if (run !== r) return; spawn(); kick();
    if (!r.buf && !MUTE) tune.then(b => { if (!b || run !== r) return; r.buf = b; if (r.state === 'play') playFrom(r.t); });   // slow internet: play at once, the music joins in on the beat
  }
  const bar = () => document.querySelector('nav.kxn'), place = on => { let h = 0; if (on) { scrollTo(0, 0); const b = bar(); if (b) h = Math.max(0, Math.round(b.getBoundingClientRect().bottom)); } document.documentElement.style.setProperty('--nav', h + 'px'); };
  addEventListener('resize', () => { if (run) place(true); }); document.addEventListener('pointerdown', e => { if (run && run.state === 'play' && e.target.closest && e.target.closest('nav.kxn')) pausePanel(); }, true);
  function playFrom(t) {   // music and clock start together
    stopSong(); run.clock = performance.now() / 1000 - t; run.est = t; run.at = null;
    if (!ctx || !run.buf) return; src = ctx.createBufferSource(); src.buffer = run.buf.b; src.connect(mBus); const when = ctx.currentTime + .03; src.start(when, Math.max(0, run.buf.lead + t)); run.at = when - t;
  }
  function songTime(dt) {   // smooth clock, kept on the music (the time the music is really heard)
    const wall = performance.now() / 1000 - run.clock; if (run.at == null || ctx.state !== 'running') return run.est = wall;
    const heard = ctx.currentTime - run.at - Math.min(.25, ctx.outputLatency || ctx.baseLatency || 0); run.est += dt; const e = heard - run.est; run.est += Math.abs(e) > .09 ? e : e * Math.min(1, dt * 4); run.clock = performance.now() / 1000 - run.est; return run.est;
  }
  function spawn() {
    const L = run.L, cp = run.cps[run.cps.length - 1]; run.s = cp ? S.clone(cp.s) : S.start(L); run.s.hold = hold; run.h = hold; taps.length = 0; hit = 0; run.boost = 0; run.robot = ROBOT ? S.bot(L) : null; run.winT = null; run.mark = Math.floor(run.s.x / L.len * 4); run.p = -1; bare(P.kit)($('#hMe'), {}); run.tries++; run.best0 = P.best[L.id] || 0; if (!run.practice) P.att[L.id] = (P.att[L.id] || 0) + 1;
    run.from = run.s.x; view.reset(); view.snap(run.s.H ? 0 : Math.max(0, run.s.y - 4)); run.state = 'play'; toast(''); playFrom(run.s.x / L.speed); run.t = run.s.x / L.speed; run.y = run.s.y;
  }
  const pct = () => Math.min(100, Math.max(0, Math.floor(run.s.x / run.L.len * 100)));
  function died() {
    run.state = 'dead'; run.wait = .72; hit = 1; if (glow) { glow.wave(view.px || .33, view.py || .4, 1.5, 1.5); glow.wave(view.px || .33, view.py || .4, .7, .8); } stopSong(); sfx('dead'); view.boom(run.s.x, run.s.y + .5, P.kit); const L = run.L, p = Math.min(99, pct()), kind = run.practice ? 'prac' : 'best'; if (!run.practice && !ROBOT) KX.skillLog(APP, p, 10);
    if (run.practice && run.cps.length) { const c = run.cps[run.cps.length - 1]; if (run.s.x - c.x < 5 && ++c.bad >= 4) run.cps.pop(); }
    if (p > (P[kind][L.id] || 0)) { P[kind][L.id] = p; if (!run.practice) { toast(`New best! ${p}%`); run.wait = 1.3; } } save();
  }
  function won() {
    const L = run.L, first = !run.practice && !cleared(L.id); run.state = 'won'; run.winT = 0; sfx('won'); view.flash(.4);
    if (run.practice) P.prac[L.id] = 100; else { P.best[L.id] = 100; P.stars[L.id] = (P.stars[L.id] || 0) | run.s.coins; }
    if (!ROBOT) save(true); pay();
    if (!ROBOT && !run.practice) KX.skillLog(APP, 100, 10);
    if (first && !ROBOT) KX.submit(APP, { once: `clear:${L.id}`, points: 0, correct: bits(run.s.coins), total: 3, detail: { game: 'Beat Leap', summary: `Cleared level ${num(L)}: ${L.name} · ${P.att[L.id]} ${P.att[L.id] === 1 ? 'try' : 'tries'}` } });
  }
  /** A fair place to start again: at least 3.4 blocks (a third of a second or more) before anything must be pressed. */
  function fair(s) { if (!['ship', 'wave', 'ufo'].includes(s.mode) && !s.ground) return false; const q = S.clone(s), b = S.bot(run.L), fly = s.mode === 'ship' || s.mode === 'wave' || s.mode === 'ufo'; q.buf = false; for (let i = 0; i < 3.4 / S.DS; i++) { S.step(run.L, q, fly ? b(q) : false); if (q.dead) return false; } return true; }
  function checkpoint() { const s = run.s; if (s.dead || run.state !== 'play') return; const c = S.clone(s); c.buf = false; run.cps.push({ s: c, x: s.x, y: s.y, bad: 0 }); if (run.cps.length > 60) run.cps.shift(); }
  let last = 0, raf = 0;
  const kick = () => { last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); };
  function frame(now) {
    raf = 0; if (!run) return; let dt = last ? (now - last) / 1000 : 1 / 60; last = now; const L = run.L; if (run.state === 'pause') return;
    if (run.state === 'play') {
      if (dt > .2) { playFrom(run.t); dt = 1 / 60; }   // the computer was busy: go on from the same place
      const t = songTime(dt), goal = Math.floor(t * L.speed / S.DS); let k = 0;
      const nowMs = performance.now(), when = q => t - Math.max(0, Math.min(.12, (nowMs - q.t) / 1000));   // each press counts at the moment the finger moved, not when the screen was drawn
      while (run.s.n < goal && k++ < 400 && !run.s.dead && !run.s.won) {
        if (taps.length && when(taps[0]) <= (run.s.n + 1) * S.DS / L.speed) run.h = taps.shift().h;
        const s = S.step(L, run.s, run.robot ? run.robot(run.s) : run.h);
        for (const e of s.ev) { view.event(e, s, P.kit); if (glow) { const w = e === 'land' ? 0 : e.startsWith('portal') ? .9 : e === 'coin' ? .7 : e === 'zap' ? .6 : e === 'pad' || e === 'orb' ? .45 : 0; if (w) { glow.wave(view.px || .33, view.py || .4, w, 1.2); hit = Math.max(hit, w * .45); } } if (e === 'coin') sfx('coin'); if (e === 'pad' || e === 'orb') run.boost = 3.4; if (e === 'jump') run.jumps++; } s.ev.length = 0; run.boost -= S.DS;
        if (run.practice && s.n % 768 === 0 && s.x - run.from > 6) run.due = true; if (run.due && s.n % 6 === 0 && fair(s)) { run.due = false; checkpoint(); }
      }
      run.t = Math.max(run.t, t); run.x = run.s.dead || run.s.won ? run.s.x : Math.max(run.s.x, t * L.speed); run.y = run.s.ground ? run.s.y : run.s.y + run.s.v * Math.min(S.DS, run.x - run.s.x); run.sec += dt;
      owe += dt; if (Math.floor(owe) !== run.osec) { run.osec = Math.floor(owe); KX.ls.set(OWE, owe); showTime(); if (owe >= 20) pay(); }
      if (run.s.dead) died(); else if (run.s.won) won(); else if (left() <= 0) { pause(); return shop(resume, 'Your play time is used up'); }
      const p = pct(); if (p !== run.p) { run.p = p; $('#hPct').textContent = p + '%'; $('#hBar').style.width = p + '%'; $('#hMe').style.left = p + '%'; const q = Math.floor(p / 25); if (q > (run.mark || 0) && p < 100) { run.mark = q; sfx('mark'); const b = $('.bar'); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); } }
    } else if (run.state === 'dead') { if ((run.wait -= dt) <= 0) spawn(); }
    else if (run.state === 'won') { run.winT += dt; if (run.winT > 1.05 && !run.burst) { run.burst = true; for (let i = 0; i < 4; i++) setTimeout(() => run && view.boom(run.s.x + 5 - Math.random() * 3, 2 + Math.random() * 5, { a: i * 2, b: i + 1 }), i * 170); } if (run.winT > 2 && !run.shown) { run.shown = true; finish(); } }
    if (run && run.state !== 'load') view.frame({ L, s: run.s, x: run.x == null ? run.s.x : run.x, y: run.y, t: run.state === 'won' ? run.s.x / L.speed + run.winT : run.t, dt: Math.min(dt, .05) * (run.state === 'dead' && hit > .82 ? .25 : 1), kit: P.kit, got: P.stars[L.id] || 0, cps: run.cps, boost: run.boost, winT: run.winT, best: run.practice ? 0 : run.best0, attempt: run.practice ? 'Practice' : `${L.name} · ${P.att[L.id]}` }); hit = Math.max(0, hit - dt * 1.7); if (glow && run && run.state !== 'load') glow.draw({ on: P.fx !== 0, raw: dt, dt: Math.min(dt, .05), hit, beat: view.pulse || 0, dark: view.strong === 1 ? 1 : 0, power: 0 });
    if (run) raf = requestAnimationFrame(frame);
  }
  function pause() { if (!run || run.state !== 'play') return false; run.state = 'pause'; stopSong(); pay(); hold = false; run.h = false; taps.length = 0; holds.clear(); return true; }
  function resume() { if (!run) return; closePanel(); run.state = 'play'; if (ctx) ctx.resume(); playFrom(run.t); kick(); }
  function pausePanel() { if (!pause()) return; const L = run.L; panel(`<h2>Paused</h2><p>${L.name}${run.practice ? ' · practice' : ''}</p><p class="big">${pct()}%</p><p>${mmss(left())} left. The clock stops while you are here.</p>`, [['Continue', 'green', resume], ['Start again', 'blue', () => { closePanel(); run.cps = []; spawn(); kick(); }], [run.practice ? 'Normal mode' : 'Practice', 'dark', () => begin(L, !run.practice)], ['Levels', 'dark', leave]], resume); }
  function finish() {
    const L = run.L, n = bits(run.s.coins), nx = LV[idx(L.id) + 1], pr = run.practice; $('#hBar').style.width = $('#hMe').style.left = '100%'; $('#hPct').textContent = '100%';
    for (let i = 0; i < (pr ? 0 : n); i++) setTimeout(() => sfx('star' + i), 260 + i * 260);
    const pn = panel(`<canvas class="hero-me" width="260" height="260" aria-hidden="true"></canvas><h2>${pr ? 'Practice complete!' : 'Level complete!'}</h2><p>${L.name}</p>${pr ? '<p>Now try it in one go, without checkpoints.</p>' : `<div class="won" aria-label="${n} of 3 stars">${[0, 1, 2].map(i => starSvg(i < n)).join('')}</div>`}<div class="stats"><div><b>${pr ? run.tries : P.att[L.id]}</b><span>attempts</span></div><div><b>${run.jumps}</b><span>jumps</span></div><div><b>${mmss(run.sec)}</b><span>played</span></div></div>`,
      [pr ? ['Play it for real', 'green', () => begin(L, false)] : nx ? [MASTER ? `Level ${num(nx)}` : nx.name, 'green', () => begin(nx, false)] : ['Again', 'green', () => begin(L, false)], !pr && nx ? ['↺ Again', 'blue', () => begin(L, false)] : null, ['Levels', 'dark', leave]].filter(Boolean)); bare(P.kit)(pn.querySelector('.hero-me'), { air: true });
  }
  function leave() { stopSong(); closePanel(); if (run) { reached(); save(true); pay(); } run = null; hold = false; holds.clear(); $('#game').hidden = true; place(false); $('#menu').hidden = false; document.body.style.overflow = ''; fromGame = true; menu(); fromGame = false; loadTime(); backKick(); songsAhead(); }
  let toastT = 0; function toast(t) { const e = $('#toast'); clearTimeout(toastT); e.hidden = !t; e.textContent = t; if (t && t !== 'Loading…') { e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; toastT = setTimeout(() => { e.hidden = true; }, 1500); } }

  /* ---------- hands ---------- */
  const note1 = (h, t) => { if (hold === h) return; hold = h; if (run && run.state === 'play') taps.push({ h, t: t > 0 && Math.abs(performance.now() - t) < 500 ? t : performance.now() }); }, down = (k, t) => { holds.add(k); note1(true, t); }, up = (k, t) => { holds.delete(k); note1(holds.size > 0, t); }, V = $('#view');
  V.addEventListener('pointerdown', e => { e.preventDefault(); if (e.button > 0) return; try { V.setPointerCapture(e.pointerId); } catch (er) { /* old browser */ } down('p' + e.pointerId, e.timeStamp); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => V.addEventListener(n, e => up('p' + e.pointerId, e.timeStamp))); V.addEventListener('contextmenu', e => e.preventDefault()); V.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  addEventListener('keydown', e => {
    if (!$('#veil').hidden) { if (e.key === 'Escape' && panelX) { e.preventDefault(); panelX(); } return; } if (!run) return;
    if (['Space', 'ArrowUp', 'KeyW', 'Enter'].includes(e.code)) { e.preventDefault(); if (!e.repeat) down(e.code, e.timeStamp); } else if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); pausePanel(); } else if (run.practice && e.code === 'KeyZ') checkpoint(); else if (run.practice && e.code === 'KeyX') run.cps.pop();
  });
  addEventListener('keyup', e => up(e.code, e.timeStamp)); addEventListener('blur', () => { holds.clear(); note1(false, 0); });
  $('#pauseBtn').onclick = pausePanel; $('#cpAdd').onclick = () => checkpoint(); $('#cpDel').onclick = () => { if (run) run.cps.pop(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (run && run.state === 'play') pausePanel(); pay(); if (run) reached(); if (saveT || run) save(true); } else if (!run) sync(); }); addEventListener('pagehide', () => { reached(); KX.ls.set(OWE, owe); stopSong(); });

  /* ---------- panels ---------- */
  let panelX = null, before = null;
  function panel(html, acts, x) { const p = $('#panel'); if ($('#veil').hidden) before = document.activeElement; p.innerHTML = html; const a = mk('div', 'acts'); acts.forEach(([t, c, f]) => { const b = mk('button', 'b ' + c, t); b.onclick = () => { sfx('click'); f(b); }; a.appendChild(b); }); p.appendChild(a); $('#veil').hidden = false; panelX = x || null; const f = a.querySelector('button:not(:disabled)'); if (f) f.focus({ preventScroll: true }); return p; }
  function closePanel() { $('#veil').hidden = true; panelX = null; if (before && before.focus && document.contains(before)) before.focus({ preventScroll: true }); before = null; }
  const note = (h, t) => { const p = panel('<h2></h2><p></p>', [['OK', 'gold', closePanel]], closePanel); p.querySelector('h2').textContent = h; p.querySelector('p').textContent = t; };
  /** Unlock time: 1 point = 1 minute. */
  async function shop(then, title) {
    const back = () => { closePanel(); if (run) leave(); }; panel('<h2>Unlock play time</h2><p>One moment…</p>', [['Close', 'dark', back]], back); await loadTime(); if ($('#veil').hidden) return; if (then && left() >= 1) { closePanel(); return then(); }   // unlocked on another device
    if (secs == null) return note('No connection', 'Your points could not be checked. Please try again.');
    let n = 0; const key = (crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2)), short = KXLock.short(points, KXLock.left), max = short ? 0 : Math.min(120, points);
    const p = panel(`<h2></h2><p><b>1 point = 1 minute.</b> You have <b>${points}</b> points.</p><div class="mins"></div><p id="sum">${max < 1 ? KXLock.need(points, short) : 'How many minutes?'}</p>`, [['Unlock', 'gold', async b => {
      if (!n) return; b.disabled = true; b.textContent = 'One moment…'; if (!await KXLock.sure(n, points)) { b.disabled = false; b.textContent = 'Unlock'; return; } try { const r = await KX.gameTime.buy(n, key); secs = r.secs; points = r.total; showTime(); try { KXNav.refresh && KXNav.refresh(); } catch (e) { /* the bar catches up later */ } if (then) { closePanel(); then(); } else closePanel(); } catch (e) { if (/locked/.test(e.message || '')) return KXLock.check(); if (/too late/.test(e.message || '')) { note('Games are closed for the night', 'Games are closed from 9:52 pm to 7:00 am. No points were used, and the play time you have left is kept.'); return KXLock.check(); } const no = /not enough|need 30/.test(e.message || ''); p.querySelector('#sum').textContent = no ? 'You need to earn more points first.' : 'That did not work. Nothing to worry about: try again, you will not pay twice.'; b.disabled = false; b.textContent = 'Unlock'; }
    }], ['Not now', 'dark', back]], back); p.querySelector('h2').textContent = title || 'Unlock play time'; const go = p.querySelector('.gold'); go.disabled = true; if (max < 1) { p.querySelector('h2').textContent = 'Time to earn points'; go.textContent = 'Earn points'; go.disabled = false; go.onclick = () => KXLock.earn(); p.querySelector('.mins').remove(); return; }
    [5, 10, 15, 20].forEach(m => { const b = mk('button', '', String(m)); b.append(mk('small', '', 'minutes')); b.disabled = m > max; b.onclick = () => pick(m, b); p.querySelector('.mins').appendChild(b); });
    function pick(m, b) { n = m; p.querySelectorAll('.mins button').forEach(x => x.classList.toggle('on', x === b)); p.querySelector('#sum').textContent = `${m} ${m === 1 ? 'minute' : 'minutes'} for ${m} ${m === 1 ? 'point' : 'points'}. You will have ${points - m} points left.${KXLock.after(points - m)}${m > KXLock.toNight() ? ' Games close at ' + KXLock.closeAt() + '. Minutes you do not use are kept for tomorrow.' : ''}`; go.disabled = false; go.textContent = `Unlock ${m} min for ${m} ${m === 1 ? 'point' : 'points'}`; }
  }
  /* cubes: four are free, the others are won */
  const WIN = [null, null, null, null, ['clear', 1], ['stars', 3], ['clear', 2], ['stars', 6], ['clear', 3], ['stars', 10], ['clear', 4], ['clear', 5]], has = i => !WIN[i] || (WIN[i][0] === 'clear' ? cleared(WIN[i][1]) : allStars() >= WIN[i][1]), how = i => WIN[i][0] === 'clear' ? `Clear “${BLLevels[WIN[i][1] - 1].name}” to win this cube.` : `Collect ${WIN[i][1]} stars to win this cube. You have ${allStars()}.`;
  const paint = (cv, kit) => { const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.translate(cv.width / 2, cv.height / 2); D.cube(c, kit, cv.width * .84); };
  function kitPanel() {
    const p = panel('<h2>My cube</h2><canvas width="160" height="160" style="width:96px;height:96px" id="big"></canvas><div class="kit"></div><p id="kn">Main colour</p><div class="pal" data-k="a"></div><p>Second colour</p><div class="pal" data-k="b"></div>', [['Done', 'gold', () => { closePanel(); save(); menu(); }]], () => { closePanel(); save(); menu(); });
    const draw = () => { paint(p.querySelector('#big'), P.kit); p.querySelectorAll('.kit button').forEach((b, i) => { b.classList.toggle('on', i === P.kit.i); paint(b.firstChild, { i, a: P.kit.a, b: P.kit.b }); }); p.querySelectorAll('.pal').forEach(z => [...z.children].forEach((b, i) => b.classList.toggle('on', P.kit[z.dataset.k] === i))); };
    for (let i = 0; i < D.ICONS; i++) { const b = mk('button', has(i) ? '' : 'lock'), cv = mk('canvas'); cv.width = cv.height = 96; b.appendChild(cv); b.setAttribute('aria-label', `Cube ${i + 1}${has(i) ? '' : ', locked'}`); b.onclick = () => { if (!has(i)) { p.querySelector('#kn').textContent = how(i); return; } p.querySelector('#kn').textContent = 'Main colour'; P.kit.i = i; draw(); }; p.querySelector('.kit').appendChild(b); }
    p.querySelectorAll('.pal').forEach(z => D.PAL.forEach((c, i) => { const b = mk('button'); b.style.background = c; b.setAttribute('aria-label', 'Colour ' + (i + 1)); b.onclick = () => { P.kit[z.dataset.k] = i; draw(); }; z.appendChild(b); })); draw();
  }
  function soundPanel() { const p = panel(`<h2>Sound and light</h2><label>Music<input type="range" min="0" max="1" step=".05" value="${P.vol.m}" data-k="m"></label><label>Effects<input type="range" min="0" max="1" step=".05" value="${P.vol.s}" data-k="s"></label><label class="ck"><input type="checkbox" id="fxOn">Shock waves on hits</label>`, [['Done', 'gold', () => { closePanel(); save(); }]], () => { closePanel(); save(); }); const fx = p.querySelector('#fxOn'); fx.checked = P.fx !== 0; fx.onchange = () => { P.fx = fx.checked ? 1 : 0; }; p.querySelectorAll('input[type=range]').forEach(i => { i.oninput = () => { P.vol[i.dataset.k] = Number(i.value); audio(); vol(); }; i.onchange = () => { if (ctx) ctx.resume(); if (i.dataset.k === 's') sfx('coin'); }; }); }
  const howPanel = () => panel(`<h2>How to play</h2><ul class="how"><li><b>Tap, click or press <kbd>Space</kbd></b> to jump. Hold it to keep jumping. The jumps go with the beat, so listen!</li><li><b>Yellow ring:</b> press again while you touch it to jump in the air. <b>Yellow spring:</b> throws you up by itself.</li><li><b>Rocket:</b> hold to rise, let go to sink. <b>Ball:</b> press to change between floor and ceiling. <b>Dart:</b> hold to go up, let go to go down.</li>${MASTER ? '<li><b>UFO:</b> every press is a jump, also in the air. <b>Robot:</b> hold longer to jump higher. <b>Spider:</b> press to flash up to the ceiling or down again.</li><li><b>Pink ring:</b> small jump. <b>Red ring:</b> huge jump. <b>Blue ring or spring:</b> turns you upside down. Gates can make you small, move you up, or turn the whole screen round. Do not touch the saws!</li>' : ''}<li><b>Practice</b> puts checkpoints down for you, so you can learn the hard parts. <kbd>Z</kbd> adds one, <kbd>X</kbd> takes one away.</li><li>Every level hides <b>3 stars</b>. Stars and cleared levels win new cubes.</li><li><b>1 point = 1 minute.</b> The clock runs only while you play. Not playing never costs any points.</li></ul>`, [['Got it', 'gold', closePanel]], closePanel);

  /* ---------- level cards, over a level that plays by itself ---------- */
  let fromGame = false, world = null;
  /** the master set is shown in worlds of 25 levels */
  function worlds() {
    const w = $('#worlds'); if (!MASTER) return LV; if (world == null || fromGame) world = Math.floor(idx(P.sel) / WORLD); w.hidden = false; w.textContent = ''; let on = null;
    for (let i = 0; i * WORLD < LV.length; i++) { const set = LV.slice(i * WORLD, (i + 1) * WORLD), n = set.filter(l => cleared(l.id)).length, b = mk('button', i === world ? 'on' : '', `${num(set[0])}–${num(set[set.length - 1])}`); b.append(mk('small', '', n === set.length ? '✓ all' : `${n}/${set.length}`)); b.setAttribute('aria-pressed', i === world); b.style.setProperty('--h', set[0].col[0][0]); b.onclick = () => { world = i; P.sel = (set.find(l => !cleared(l.id)) || set[0]).id; bg = null; menu(); }; w.appendChild(b); if (i === world) on = b; }
    w.scrollLeft = on.offsetLeft - w.offsetLeft - (w.clientWidth - on.clientWidth) / 2; return LV.slice(world * WORLD, (world + 1) * WORLD);
  }
  /** 雅格: how far he is, over all levels */
  function progress() {
    const w = $('#prog'); w.hidden = !MASTER; if (!MASTER) return; const n = LV.filter(l => cleared(l.id)).length, going = LV.filter(l => P.best[l.id] && !cleared(l.id)).length;
    w.innerHTML = `<div><b>${n}</b> / ${LV.length} levels cleared</div><div><b>${going}</b> in progress</div><div><b>${allStars()}</b> stars</div>`;
    const b = mk('button', 'b dark', 'All my levels'); b.onclick = list; w.append(b, Object.assign(mk('span', 'sv', savedText), { id: 'savedAt' }));
  }
  function list() {
    const row = (id, no, name, go) => { const b = P.best[id] || 0, e = mk('button', 'pr' + (b >= 100 ? ' done' : '')); e.type = 'button'; e.style.setProperty('--p', b + '%'); e.append(mk('b', '', no), mk('span', 'nm', name), mk('span', 'st', '★'.repeat(bits(P.stars[id] || 0))), mk('span', 'at', `${P.att[id] || 0} ${P.att[id] === 1 ? 'try' : 'tries'}`), mk('strong', '', b + '%')); if (go) e.onclick = go; else e.disabled = true; return e; };
    const p = panel('<h2>All my levels</h2><div class="list"></div>', [['Done', 'gold', closePanel]], closePanel), box = p.querySelector('.list'), mine = LV.filter(l => P.best[l.id] || P.att[l.id]);
    mine.forEach(l => box.appendChild(row(l.id, num(l), l.name, () => { P.sel = l.id; world = null; bg = null; closePanel(); menu(); })));
    if (!mine.length) box.appendChild(mk('p', '', 'No level played yet.'));
    const old = BLLevels.filter(l => P.best[l.id]); if (old.length) { box.appendChild(mk('h3', '', 'My first five levels')); old.forEach(l => box.appendChild(row(l.id, l.id, l.name))); }
  }
  /** The chosen level, large, with the level itself playing behind it. */
  function stage() {
    const L = LV[idx(P.sel)], n = P.stars[L.id] || 0, b = P.best[L.id] || 0, r = P.prac[L.id] || 0, x = $('#stage'); x.style.setProperty('--h', L.col[0][0]); x.textContent = '';
    const kind = mk('p', 'kind', `Level ${num(L)} · ${L.face}`), h = mk('h2', '', L.name), st = mk('div', 'st'); st.setAttribute('aria-label', `${bits(n)} of 3 stars`); st.innerHTML = [0, 1, 2].map(i => starSvg(i < bits(n))).join('');
    const nums = mk('div', 'nums'); [[b, 'best', 'nb'], [r, 'practice', 'np']].forEach(([v, t, c]) => { const e = mk('div', c); e.append(mk('b', '', v + '%'), mk('span', '', t)); const u = mk('u'), w = mk('s'); w.style.width = v + '%'; u.append(w); e.append(u); nums.append(e); }); const at = mk('div', 'nt'); at.append(mk('b', '', String(P.att[L.id] || 0)), mk('span', '', P.att[L.id] === 1 ? 'try' : 'tries')); nums.append(at);
    const go = mk('div', 'go'), a = mk('button', 'b green play', 'Play'), c = mk('button', 'b dark', 'Practice'), move = k => { const i = idx(P.sel) + k; if (i < 0 || i >= LV.length) return; const w = Math.floor(i / WORLD); select(LV[i].id); if (MASTER && w !== world) { world = w; menu(); } }, pv = mk('button', 'b dark ar', '‹'), nx = mk('button', 'b dark ar', '›'); pv.setAttribute('aria-label', 'Level before'); nx.setAttribute('aria-label', 'Next level'); pv.disabled = idx(P.sel) === 0; nx.disabled = idx(P.sel) === LV.length - 1; a.onclick = () => begin(L, false); c.onclick = () => begin(L, true); pv.onclick = () => move(-1); nx.onclick = () => move(1); stage.move = move; go.append(a, c, pv, nx); x.append(kind, h, st, nums, go);
  }
  function menu() {
    progress(); const T = $('#dots'); T.textContent = '';
    worlds().forEach(L => { const n = P.stars[L.id] || 0, b = P.best[L.id] || 0, d = mk('button', (L.id === P.sel ? 'on' : '') + (b >= 100 ? ' done' : b ? ' part' : '')); d.dataset.id = L.id; d.setAttribute('aria-label', `Level ${num(L)}, ${L.name}: ${b}%, ${bits(n)} of 3 stars`); d.style.setProperty('--p', b + '%'); d.append(mk('b', '', num(L)), mk('span', '', b >= 100 ? '' : b ? b + '%' : '')); { const z = mk('i'); z.innerHTML = b || n ? [0, 1, 2].map(i => starSvg(i < bits(n))).join('') : ''; d.append(z); } d.onclick = () => { if (P.sel === L.id) begin(L, false); else { sfx('pick'); select(L.id); $('.hero').scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); } }; T.appendChild(d); });
    stage(); paint($('#kitPic'), P.kit); bare(P.kit)($('#logoPic'), {}); showTime();
  }
  function select(id) { if (P.sel === id) return; P.sel = id; [...$('#dots').children].forEach(d => d.classList.toggle('on', Number(d.dataset.id) === id)); bg = null; if (calm) backKick(); stage(); }
  addEventListener('keydown', e => { if (run || !$('#veil').hidden || e.metaKey || /INPUT|BUTTON/.test((e.target || {}).tagName || '') && e.key === 'Enter') return; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); stage.move(e.key === 'ArrowRight' ? 1 : -1); } else if (e.key === 'Enter') begin(LV[idx(P.sel)], false); });
  let bg = null, bv = null, bl = 0, br = 0; const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function backKick() { cancelAnimationFrame(br); bl = 0; br = requestAnimationFrame(back); }
  function back(now) {
    if (run || document.hidden) { br = 0; return; } bv = bv || D.View($('#back')); if (!bg) { let L = LV[idx(P.sel)]; if (L.make) L = L.make(); bg = { L, s: S.start(L), t: 0, bot: S.bot(L) }; bv.reset(); bv.snap(0); }
    const dt = Math.min(.05, bl ? (now - bl) / 1000 : .016); bl = now; bg.t += dt; const goal = Math.floor(bg.t * bg.L.speed / S.DS); while (bg.s.n < goal && !bg.s.dead && !bg.s.won) { S.step(bg.L, bg.s, bg.bot(bg.s)); bg.s.ev.forEach(e => bv.event(e, bg.s, P.kit)); bg.s.ev.length = 0; }
    bv.frame({ L: bg.L, s: bg.s, x: bg.s.x, y: bg.s.y, t: bg.t, dt, kit: P.kit, got: 0, menu: true }); if (bg.s.won || bg.s.dead) bg = null; if (!calm || !bg) br = requestAnimationFrame(back);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !run) { backKick(); loadTime(); } });
  KXLock.start(APP, { playing: () => !!run && ['play', 'dead'].includes(run.state), stop: async () => { if (run) leave(); else closePanel(); }, open: loadTime });
  $('#unlockBtn').onclick = () => { audio(); shop(); }; $('#kitBtn').onclick = kitPanel; $('#setBtn').onclick = soundPanel; $('#howBtn').onclick = howPanel;
  if (TEST) window.BLT = { get ctx() { return ctx; }, own: t => { owe = Math.max(0, secs - t); }, get run() { return run; }, P, begin, LV, left, pausePanel, get secs() { return secs; } };
  $('#menu').hidden = false; menu(); backKick(); loadTime(); sync(); setTimeout(songsAhead, 1500);
})();
