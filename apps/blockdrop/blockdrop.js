'use strict';
/* Block Drop — a falling-blocks game with two difficulty settings (all English):
 *   ?g=teen → "Gravity Grid" for Jacob (15)      app id 'gridteen'
 *   ?g=kid  → "Rainbow Block Drop" for Joshua (8)  app id 'dropkid'
 * 3 levels × 4.5 minutes, each faster. To pass a level: clear the target rows before the clock ends, without the
 * blocks reaching the top. All 3 levels in one run without failing = 4 points (once a day; a bonus game — never a deduction). A fail restarts at Level 1.
 * Testing: ?fast=1 makes each level last 20 seconds with a target of 1 row. */
(function () {
  const Q = new URLSearchParams(location.search);
  const MODE = Q.get('g') === 'kid' ? 'kid' : 'teen';
  const FAST = Q.has('fast');
  const CFG = {
    teen: { app: 'gridteen', name: 'Gravity Grid', sub: 'Three levels. Three minutes each. Faster every time — can you stay in control?',
      levels: [{ ms: 650, goal: 10 }, { ms: 380, goal: 16 }, { ms: 210, goal: 20 }], lock: 500 },
    kid: { app: 'dropkid', name: '🌈 Rainbow Block Drop', sub: 'Stack the blocks, fill the rows, and beat all 3 levels!',
      levels: [{ ms: 1000, goal: 4 }, { ms: 760, goal: 7 }, { ms: 540, goal: 10 }], lock: 750 },
  }[MODE];
  const POINTS = 4, LEVEL_SEC = FAST ? 20 : 270;   // 4.5 minutes a level
  if (FAST) CFG.levels.forEach(l => { l.goal = 1; });

  const HUB = KX.requireApp(CFG.app);
  if (!HUB) return;
  document.body.classList.add(MODE);
  document.title = CFG.name.replace(/^\W+/, '');
  const $ = s => document.querySelector(s);
  $('#demo').hidden = KX.LIVE;

  const KEY = KX.key(CFG.app + '-v1');
  const St = Object.assign({ days: {}, best: 0, wins: 0 }, KX.ls.get(KEY, {}));
  const save = () => KX.ls.set(KEY, St);
  const today = () => KX.dayKey();

  /* ---------- pieces ---------- */
  const SHAPES = {
    I: [[0, 1], [1, 1], [2, 1], [3, 1]], O: [[1, 0], [2, 0], [1, 1], [2, 1]], T: [[1, 0], [0, 1], [1, 1], [2, 1]],
    S: [[1, 0], [2, 0], [0, 1], [1, 1]], Z: [[0, 0], [1, 0], [1, 1], [2, 1]], J: [[0, 0], [0, 1], [1, 1], [2, 1]], L: [[2, 0], [0, 1], [1, 1], [2, 1]],
  };
  const COLORS = MODE === 'teen'
    ? { I: '#3ee0ff', O: '#ffd23f', T: '#b06bff', S: '#43e97b', Z: '#ff5c8a', J: '#4f7bff', L: '#ff9f43' }
    : { I: '#5decf5', O: '#ffd83d', T: '#c27bff', S: '#6ad04a', Z: '#ff5b5b', J: '#4b7bff', L: '#ff9a2e' };
  const W = 10, H = 20;
  let bag = [];
  const nextType = () => { if (!bag.length) bag = Object.keys(SHAPES).sort(() => Math.random() - 0.5); return bag.pop(); };
  const make = t => ({ t, cells: SHAPES[t].map(c => [...c]), x: 3, y: t === 'I' ? -1 : 0 });
  function rotate(cells, t) {
    if (t === 'O') return cells.map(c => [...c]);
    const n = t === 'I' ? 4 : 3;
    return cells.map(([x, y]) => [n - 1 - y, x]);
  }

  /* ---------- state ---------- */
  let G = null;
  function newRun() { G = { level: 0, score: 0, run: true }; startLevel(); }
  function startLevel() {
    Object.assign(G, { grid: Array.from({ length: H }, () => Array(W).fill(null)), rows: 0, t0: performance.now(), paused: false, pauseAt: 0, pausedMs: 0,
      piece: make(nextType()), next: nextType(), fallAcc: 0, lockAcc: 0, over: false, flash: [] });
    show('game'); hideOverlay(); hud(); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  const L = () => CFG.levels[G.level];
  const fits = (cells, x, y) => cells.every(([cx, cy]) => { const X = x + cx, Y = y + cy; return X >= 0 && X < W && Y < H && (Y < 0 || !G.grid[Y][X]); });
  function move(dx, dy) { const p = G.piece; if (fits(p.cells, p.x + dx, p.y + dy)) { p.x += dx; p.y += dy; if (dx) G.lockAcc = 0; return true; } return false; }
  function turn() {
    const p = G.piece, r = rotate(p.cells, p.t);
    for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0], [0, -1]]) if (fits(r, p.x + dx, p.y + dy)) { p.cells = r; p.x += dx; p.y += dy; G.lockAcc = 0; return; }
  }
  function ghostY() { const p = G.piece; let y = p.y; while (fits(p.cells, p.x, y + 1)) y++; return y; }
  function hardDrop() { const y = ghostY(); G.score += 2 * (y - G.piece.y); G.piece.y = y; lock(); }
  function lock() {
    const p = G.piece;
    if (p.cells.some(([, cy]) => p.y + cy < 0)) return fail('The blocks reached the top!');
    p.cells.forEach(([cx, cy]) => { G.grid[p.y + cy][p.x + cx] = p.t; });
    const full = G.grid.map((r, i) => (r.every(Boolean) ? i : -1)).filter(i => i >= 0);
    if (full.length) {
      full.forEach(i => { G.grid.splice(i, 1); G.grid.unshift(Array(W).fill(null)); });
      G.rows += full.length;
      G.score += [0, 100, 300, 500, 800][full.length] * (G.level + 1);
      G.flash = full; G.flashT = performance.now();
      beep(full.length >= 4 ? 'tetra' : 'row');
      if (full.length >= 4) say('Amazing!');
    } else beep('lock');
    G.piece = make(G.next); G.next = nextType(); G.fallAcc = 0; G.lockAcc = 0;
    if (!fits(G.piece.cells, G.piece.x, G.piece.y)) return fail('The blocks reached the top!');
    hud();
  }

  /* ---------- loop ---------- */
  let raf = 0, last = 0;
  const elapsed = () => ((G.paused ? G.pauseAt : performance.now()) - G.t0 - G.pausedMs) / 1000;
  function loop(now) {
    if (!G || G.over) return;
    const dt = Math.min(100, now - last); last = now;
    if (!G.paused) {
      const left = LEVEL_SEC - elapsed();
      if (left <= 0) return endLevel();
      const speed = G.soft ? Math.min(45, L().ms / 8) : L().ms;
      G.fallAcc += dt;
      if (fits(G.piece.cells, G.piece.x, G.piece.y + 1)) {
        G.lockAcc = 0;
        while (G.fallAcc >= speed) { G.fallAcc -= speed; if (move(0, 1) && G.soft) G.score += 1; }
      } else {
        G.fallAcc = 0; G.lockAcc += dt;
        if (G.lockAcc >= CFG.lock) lock();
      }
      hudTime(left);
    }
    draw();
    if (!G.over) raf = requestAnimationFrame(loop);
  }

  /* ---------- drawing ---------- */
  const cv = $('#board'), ctx = cv.getContext('2d'), nv = $('#next'), nctx = nv.getContext('2d');
  function fitCanvas() { const r = cv.getBoundingClientRect(); const dpr = devicePixelRatio || 1; cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
  function cell(g, x, y, s, col, alpha = 1) {
    g.globalAlpha = alpha;
    if (MODE === 'teen') {
      g.fillStyle = col; g.shadowColor = col; g.shadowBlur = s * 0.35;
      g.fillRect(x + 1.5, y + 1.5, s - 3, s - 3); g.shadowBlur = 0;
      g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(x + 1.5, y + 1.5, s - 3, s * 0.22);
    } else {
      const b = Math.max(2, s * 0.14);
      g.fillStyle = col; g.fillRect(x, y, s, s);
      g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(x, y, s, b); g.fillRect(x, y, b, s);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y + s - b, s, b); g.fillRect(x + s - b, y, b, s);
      g.strokeStyle = '#111'; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, s - 1, s - 1);
    }
    g.globalAlpha = 1;
  }
  function draw() {
    if (cv.width !== Math.round(cv.getBoundingClientRect().width * (devicePixelRatio || 1))) fitCanvas();
    const s = cv.width / W;
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.strokeStyle = MODE === 'teen' ? 'rgba(120,140,255,.08)' : 'rgba(255,255,255,.06)'; ctx.lineWidth = 1;
    for (let x = 1; x < W; x++) { ctx.beginPath(); ctx.moveTo(x * s, 0); ctx.lineTo(x * s, cv.height); ctx.stroke(); }
    for (let y = 1; y < H; y++) { ctx.beginPath(); ctx.moveTo(0, y * s); ctx.lineTo(cv.width, y * s); ctx.stroke(); }
    G.grid.forEach((r, y) => r.forEach((t, x) => { if (t) cell(ctx, x * s, y * s, s, COLORS[t]); }));
    if (G.flash.length && performance.now() - G.flashT < 180) { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(0, 0, cv.width, cv.height); }
    const p = G.piece;
    p.cells.forEach(([cx, cy]) => { if (p.y + cy >= 0) cell(ctx, (p.x + cx) * s, (p.y + cy) * s, s, COLORS[p.t]); });
    // next
    nctx.clearRect(0, 0, nv.width, nv.height);
    const ns = 20, c = SHAPES[G.next], mx = Math.max(...c.map(a => a[0])) + 1, my = Math.max(...c.map(a => a[1])) + 1;
    c.forEach(([x, y]) => cell(nctx, (nv.width - mx * ns) / 2 + x * ns, (nv.height - my * ns) / 2 + y * ns, ns, COLORS[G.next]));
  }

  /* ---------- HUD & screens ---------- */
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function hud() {
    $('#hLevel').textContent = `${G.level + 1} / 3`;
    $('#hRows').textContent = `${G.rows} / ${L().goal}`;
    $('#hScore').textContent = G.score;
    $('#goalBar i').style.width = `${Math.min(100, G.rows / L().goal * 100)}%`;
    $('#hRows').style.color = G.rows >= L().goal ? '#46e08a' : '';
  }
  let lastSec = -1;
  function hudTime(left) { const s = Math.ceil(left); if (s !== lastSec) { lastSec = s; $('#hTime').textContent = fmt(s); $('#hTime').style.color = s <= 15 ? '#ff6b6b' : ''; if (s <= 3 && s > 0) beep('tick'); } }
  const show = id => { ['home', 'game'].forEach(x => { $('#' + x).hidden = x !== id; }); };
  function overlay(html, buttons) {
    const o = $('#overlay'); o.innerHTML = html; o.hidden = false;
    const row = document.createElement('div'); row.className = 'row center';
    buttons.forEach(([t, fn, cls]) => { const b = document.createElement('button'); b.className = 'btn ' + (cls || ''); b.textContent = t; b.onclick = fn; row.appendChild(b); });
    o.appendChild(row); const f = row.querySelector('button'); if (f) f.focus();
  }
  const hideOverlay = () => { $('#overlay').hidden = true; };

  function endLevel() {
    if (G.rows < L().goal) return fail(`Time is up — you cleared ${G.rows} of ${L().goal} rows.`);
    G.over = true; draw(); beep('win');
    if (G.level < 2) {
      say(`Level ${G.level + 1} complete!`);
      overlay(`<h2>🎉 Level ${G.level + 1} complete!</h2><p>${G.rows} rows cleared · score ${G.score}</p><p>Next: Level ${G.level + 2} — faster blocks, target ${CFG.levels[G.level + 1].goal} rows.</p>`,
        [[`▶ Start Level ${G.level + 2}`, () => { G.level++; startLevel(); }]]);
    } else winRun();
  }
  /* a new best score is sent too (0 points): bonus points for a new level come from it */
  const record = () => { if (G.score > (St.sent || 0)) { St.sent = G.score; KX.submit(CFG.app, { once: `best:${G.score}`, points: 0, correct: 0, total: 0, detail: { step: 'best', game: CFG.name.replace(/^\W+/, ''), score: G.score, summary: `New best score ${G.score}` } }); save(); } };
  function winRun() {
    KX.skillLog(CFG.app, G.score); St.wins++; St.best = Math.max(St.best, G.score); record();
    const d = St.days[today()] || (St.days[today()] = {});
    let pts = 0;
    if (!d.won) { d.won = true; pts = POINTS; KX.submit(CFG.app, { once: `${today()}:won`, points: POINTS, correct: 3, total: 3, detail: { game: CFG.name.replace(/^\W+/, ''), score: G.score, summary: `All 3 levels · score ${G.score}` } }); }
    save();
    say('You beat all three levels!');
    overlay(`<h2>🏆 All 3 levels!</h2><p>Final score ${G.score}${G.score >= St.best ? ' — a new best!' : ''}</p><p>${pts ? `+${pts} ⭐ points!` : 'Today’s points are already yours — this was for fun and practice.'}</p>`,
      [['▶ Play again', newRun], ['Home', home, 'ghost']]);
  }
  function fail(why) {
    G.over = true; draw(); beep('fail'); KX.skillLog(CFG.app, G.score);
    St.best = Math.max(St.best, G.score); save(); record();
    overlay(`<h2>💥 Level ${G.level + 1} failed</h2><p>${why}</p><p>Start again from Level 1 — you can do it!</p>`,
      [['↻ Try again', newRun], ['Home', home, 'ghost']]);
  }
  function home() {
    if (G) { G.over = true; cancelAnimationFrame(raf); }
    G = null; show('home'); renderHome();
  }
  function renderHome() {
    $('#title').textContent = CFG.name; $('#sub').textContent = CFG.sub; $('#ptsTxt').textContent = POINTS;
    const won = St.days[today()] && St.days[today()].won;
    $('#levels').innerHTML = CFG.levels.map((l, i) => `<div class="lv ${won ? 'ok' : ''}"><small>Level ${i + 1}</small><b>${l.goal} rows</b><small>${['Warm up', 'Faster', 'Fastest'][i]} · 4½ min</small></div>`).join('');
    $('#best').textContent = `${won ? '✓ Today’s ' + POINTS + ' points earned · ' : ''}Best score: ${St.best} · All-3-level wins: ${St.wins}`;
  }

  /* ---------- controls ---------- */
  function act(k) {
    if (!G || G.over || G.paused) return;
    if (k === 'left') move(-1, 0); else if (k === 'right') move(1, 0); else if (k === 'rot') turn();
    else if (k === 'down') { if (move(0, 1)) G.score += 1; } else if (k === 'drop') hardDrop();
    hud();
  }
  addEventListener('keydown', e => {
    if (!G || $('#game').hidden) return;
    const k = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'rot', ArrowDown: 'down', ' ': 'drop', x: 'rot', z: 'rot' }[e.key];
    if (!k) return;
    e.preventDefault();
    if (k === 'down') G.soft = true; else act(k);
  });
  addEventListener('keyup', e => { if (G && e.key === 'ArrowDown') G.soft = false; });
  document.querySelectorAll('.pad .btn').forEach(b => {
    let rep = null;
    const k = b.dataset.k;
    const stop = () => { clearInterval(rep); rep = null; if (G && k === 'down') G.soft = false; };
    b.addEventListener('pointerdown', e => { e.preventDefault(); if (k === 'down') { if (G) G.soft = true; return; } act(k); if (k === 'left' || k === 'right') rep = setInterval(() => act(k), 110); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, stop));
  });
  $('#quitBtn').onclick = () => { if (confirm('Quit this run? You will need to start again from Level 1.')) home(); };
  $('#startBtn').onclick = newRun;
  if (window.KXNav) KXNav.guard = () => !G || G.over || confirm('Leave the game? This run will end.');

  /* ---------- sound ---------- */
  let A = null;
  function beep(kind) {
    try {
      A = A || new (window.AudioContext || window.webkitAudioContext)();
      const seq = { lock: [[180, .04]], row: [[660, .07], [880, .1]], tetra: [[523, .08], [659, .08], [784, .08], [1046, .2]], tick: [[1000, .05]],
        win: [[523, .1], [659, .1], [784, .1], [1046, .3]], fail: [[300, .15], [220, .15], [150, .3]] }[kind];
      let t = A.currentTime;
      for (const [f, d] of seq) { const o = A.createOscillator(), g = A.createGain(); o.type = MODE === 'kid' ? 'square' : 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(kind === 'lock' ? .03 : .07, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(A.destination); o.start(t); o.stop(t + d); t += d * .9; }
    } catch (e) { /* no audio */ }
  }
  const say = t => { try { KXVoice.speak(t, { lang: 'en-US' }); } catch (e) { /* ignore */ } };

  /* the hourly break: the blocks and the clock stand still, and go on afterwards */
  window.KXRestHook = { stop() { if (G && !G.over && !G.paused) { G.pauseAt = performance.now(); G.paused = true; } }, open() { if (G && G.paused) { G.pausedMs += performance.now() - G.pauseAt; G.paused = false; last = performance.now(); } } };
  if (FAST) window.__bd = { get G() { return G; } };   // test only
  renderHome();
})();
