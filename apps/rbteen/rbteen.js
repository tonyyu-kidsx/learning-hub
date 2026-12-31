'use strict';
/* 雅格右脑开发 — right-brain training for a teenager (Jacob, 15). Same idea and scoring as 孔明右脑开发:
 * a daily session of timed games, points only for real work: 3 different exercises passed = 9 points, then 3 for each new one (EFFORT and OPEN below; Box Breathing is a warm-up without points). Each game has its own level (1–12) that goes up
 * after 2 right answers in a row and down after 2 wrong ones, and is remembered, so training starts easy and gets harder.
 * A day = Box Breathing, Schulte Table and Mental Rotation, plus four exercises that take turns (planFor below).
 * Testing: add ?fast=20 to the URL to make every game's clock run 20× faster (the game itself plays at normal speed). */
(function () {
  const APP = 'rbteen';
  const HUB = KX.requireApp(APP);
  if (!HUB) return;
  if (!KX.appsFor(HUB.kid.username).some(a => a.id === APP)) { location.replace('../../index.html'); return; }
  const q = new URLSearchParams(location.search);
  const SPEED = q.has('fast') ? Math.max(2, Number(q.get('fast')) || 20) : 1;
  const PTS = 3, MAXL = 12;

  const $ = (s, el = document) => el.querySelector(s);
  const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const rand = n => Math.floor(Math.random() * n);
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmt = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const day = () => KX.dayKey();

  /* ---------- storage: levels, best scores, days ---------- */
  const KEY = KX.key('rbteen-v1');
  const St = Object.assign({ levels: {}, best: {}, days: {}, voice: true }, KX.ls.get(KEY, {}));
  const save = () => KX.ls.set(KEY, St);
  const today = () => St.days[day()] || (St.days[day()] = { games: {} });
  const streak = () => { let n = 0; const d = new Date(); const fin = k => St.days[k] && St.days[k].finished; if (!fin(KX.dayKey(d))) d.setDate(d.getDate() - 1); while (fin(KX.dayKey(d))) { n++; d.setDate(d.getDate() - 1); } return n; };

  function speak(t) { if (St.voice) KXVoice.speak(t, { lang: 'en-US', rate: 1 }); }
  const coach = KXBrain.Coach({ who: 'jill', name: 'Coach Jill', on: () => St.voice, dark: true });
  let actx = null;
  function beep(f = 660, d = 0.1) { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.08, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + d); o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + d); } catch (e) { /* ignore */ } }
  const good = () => beep(880, 0.09), bad = () => beep(220, 0.18);

  /** Adaptive level for one game: 2 right in a row → up, 2 wrong in a row → down. */
  function Level(id) {
    const L = { start: St.levels[id] || 1, level: St.levels[id] || 1, up: 0, down: 0, right: 0, wrong: 0, peak: St.levels[id] || 1, x: {} };
    L.ok = () => { L.right++; L.down = 0; if (++L.up >= 2) { L.up = 0; if (L.level < MAXL) { L.level++; L.peak = Math.max(L.peak, L.level); return 'up'; } } return ''; };
    L.no = () => { L.wrong++; L.up = 0; if (++L.down >= 2) { L.down = 0; if (L.level > 1) { L.level--; return 'down'; } } return ''; };
    L.save = () => { St.levels[id] = L.level; save(); };
    L.summary = () => `Level ${L.start} → ${L.level} · ${L.right}/${L.right + L.wrong} right`;
    return L;
  }

  /** Was the game really played? Running down the clock or pressing at random earns nothing. One rule per game, from what was answered:
   *  test(L, x) with L = right / wrong answers, x = what the game counted; need = what the child is told. */
  const share = (L, n, p) => L.right + L.wrong >= n && L.right / (L.right + L.wrong) >= p;
  const EFFORT = {
    flash: { need: 'answer at least 8 rows and get half or more right', test: L => share(L, 8, 0.5) },
    schulte: { need: 'finish 2 whole tables (1 from level 8), each with no more than 8 wrong taps', test: (L, x) => (x.tables || 0) >= (L.start >= 8 ? 1 : 2) },
    nback: { need: 'spot at least half of the matches, with no more than 1 false alarm for every 2 matches found', test: (L, x) => x.hits > 0 && x.hits >= x.misses && x.falses * 2 <= x.hits },
    rotate: { need: 'answer at least 10 shapes and get 65% or more right', test: L => share(L, 10, 0.65) },
    anzan: { need: 'answer at least 4 sums and get half or more right', test: L => share(L, 4, 0.5) },
    corsi: { need: 'try at least 4 paths and get half or more right', test: L => share(L, 4, 0.5) },
    fold: { need: 'answer at least 6 papers and get half or more right', test: L => share(L, 6, 0.5) },
    closure: { need: 'answer at least 10 pictures and get 65% or more right', test: L => share(L, 10, 0.65) },
    change: { need: 'answer at least 10 boards and get 65% or more right', test: L => share(L, 10, 0.65) },
    chain: { need: 'play back at least 4 films and get half or more right', test: L => share(L, 4, 0.5) },
    palace: { need: 'finish at least 3 walks and get half or more right', test: L => share(L, 3, 0.5) },
    reader: { need: 'read at least 5 texts and get half or more fully right', test: L => share(L, 5, 0.5) },
    route: { need: 'follow at least 6 paths and get half or more right', test: L => share(L, 6, 0.5) },
    matrix: { need: 'answer at least 5 puzzles and get half or more right', test: L => share(L, 5, 0.5) },
  };
  /** One exercise alone earns nothing (27 Dec 2026): the points open when 3 different exercises are passed (9 points), then 3 more for each new one.
   *  The same exercise counts once a day, also after "Start over". */
  const OPEN = 3, passed = () => { const d = today(); if (!d.pass) { d.pass = {}; Object.entries(d.games).forEach(([k, r]) => { if (r.pts > 0) d.pass[k] = 1; }); } return d.pass; }, nPass = () => Object.keys(passed()).length;
  const owed = () => { const n = nPass(), cap = KX.dailyMax(APP), left = KX.capLeft(APP); return n < OPEN ? 0 : Math.max(0, Math.min(left, Math.min(cap, n * PTS) - (left === Infinity ? 0 : cap - left))); };
  const gate = () => { const n = nPass(); return n < OPEN ? `${n} of ${OPEN} exercises passed. The first ${OPEN * PTS} points come when you have passed ${OPEN} different ones.` : `${n} exercises passed. Each new one you pass is ${PTS} points more, up to ${KX.dailyMax(APP)} a day.`; };
  const paid = id => !!EFFORT[id];

  /* Speed targets (common/speed.js): Schulte Table and Mental Rotation also have a time to reach, a little faster every week. */
  const SP = KXSpeed.make(APP);
  const sizeOf = lv => lv >= 10 ? '7×7 A' : lv <= 3 ? '5×5' : lv <= 7 ? '6×6' : '7×7';
  const speedKey = id => id === 'schulte' ? sizeOf(St.levels.schulte || 1) : id === 'rotate' ? 'rotate3d' : null;
  /** One line about today's time for the child, or ''. */
  function speedLine(id) {
    const k = speedKey(id); if (!k) return ''; const t = SP.target(k), n = SP.next(k), what = id === 'schulte' ? `one ${k.replace(' A', ' (numbers and letters)')} table in` : 'an average answer time of';
    return t ? `Today's target: ${what} <b>${t} s</b> or less. From ${n.day}: ${n.sec} s.` : `No time target yet: your first three ${id === 'schulte' ? `${k.replace(' A', ' (numbers and letters)')} tables` : 'games'} set it.`;
  }
  /** null = reached (or no target yet), otherwise why not. */
  function tooSlow(id, x) {
    if (id === 'schulte') { const a = x.laps || [], judged = a.filter(l => l.t); return !judged.length || judged.length < a.length || judged.some(l => l.sec <= l.t) ? null : `Your best table took ${Math.min(...judged.map(l => l.sec))} s. Today's target is ${judged[judged.length - 1].t} s.`; }
    if (id === 'rotate') { const t = x.t; return !t || x.avg <= t ? null : `Your average answer took ${x.avg} s. Today's target is ${t} s.`; }
    return null;
  }

  /* ================= games ================= */
  // api: after(ms, fn) runs on the game clock (paused when the game is paused); score(summary); level badge set via setLevel
  let keysOn = null;
  const offKeys = () => { if (keysOn) document.removeEventListener('keydown', keysOn); keysOn = null; }, onKeys = f => { offKeys(); keysOn = f; document.addEventListener('keydown', f); };
  /** One right answer among buttons (.opt, data-i): click it or press its number. */
  function pickOne(stage, api, L, right, next, reveal) {
    let over = false;
    const judge = i => { const all = [...stage.querySelectorAll('.opt')]; if (over || !all[i]) return; over = true; offKeys(); const ok = i === right, ch = (window.KXAttn && KXAttn.answer({ ok, skip: true }), ok ? L.ok() : L.no()), fb = $('#fb', stage); all[right].classList.add('yes'); if (!ok) all[i].classList.add('no'); if (reveal) reveal(); fb.textContent = ok ? `Right${ch === 'up' ? ', level up' : ''}` : `The marked one is right${ch === 'down' ? '. A little easier next' : ''}`; fb.className = 'fb ' + (ok ? 'good' : 'bad'); ok ? good() : bad(); api.after(ok ? 900 : 2200, next); };
    stage.querySelectorAll('.opt').forEach(b => { b.onclick = () => judge(+b.dataset.i); }); onKeys(e => { const n = Number(e.key); if (n) judge(n - 1); });
  }
  const ALL = [
    {
      id: 'breathe', name: 'Box Breathing', minutes: 2,
      desc: 'Calm, steady breathing to focus the mind before training.',
      say: 'Box breathing. Breathe in, hold, breathe out, hold — each for the same count. Follow the square and keep your shoulders relaxed.',
      start(stage, api, L) {
        const count = Math.min(7, 3 + Math.ceil(L.level / 3));   // 4 s at level 1 … 7 s at level 10+
        stage.innerHTML = `<div class="breathe"><div class="box"><div class="dot" id="bd"></div></div><div class="phase" id="ph">Breathe in</div><div class="small">${count} seconds each side · <span id="cyc">0</span> rounds</div></div>`;
        const phases = ['Breathe in', 'Hold', 'Breathe out', 'Hold'];
        let k = 0, cycles = 0;
        const step = () => {
          $('#ph', stage).textContent = phases[k % 4];
          const dot = $('#bd', stage); dot.style.transitionDuration = `${count}s`; dot.className = 'dot p' + (k % 4);
          if (k % 4 === 3) { cycles++; $('#cyc', stage).textContent = cycles; }
          k++;
          api.after(count * 1000, step);
        };
        step();
        return { stop() { if (cycles >= 4) L.ok(), L.ok(); api.score(`${cycles} calm rounds · ${count}-second count`); } };
      },
    },
    {
      id: 'flash', name: 'Flash Memory', minutes: 3,
      desc: 'A row of digits flashes for a moment. Type it back from the picture in your mind.',
      say: 'Flash memory. A row of digits appears for a split second. Photograph it with your mind, then type it back. The rows get longer and faster as you improve.',
      start(stage, api, L) {
        let busy = false;
        const round = () => {
          const len = 3 + L.level;                               // 4 … 15 digits
          const ms = Math.max(400, 1600 - L.level * 100);        // 1.5 s … 0.4 s
          const digits = Array.from({ length: len }, () => rand(10)).join('');
          stage.innerHTML = `<div class="center"><div class="lvl">Level ${L.level} · ${len} digits</div><div class="flash" id="fl">${digits.replace(/(\d{3})(?=\d)/g, '$1 ')}</div></div>`;
          api.after(ms, () => {
            stage.innerHTML = `<div class="center"><div class="lvl">Level ${L.level} · type the ${len} digits</div><input class="answer" id="ans" inputmode="numeric" autocomplete="off" aria-label="Digits you saw"><div><button class="big-btn" id="ok">Check</button></div><div class="fb" id="fb"></div></div>`;
            const inp = $('#ans', stage); inp.focus(); busy = false;
            const check = () => {
              if (busy) return; busy = true;
              const got = inp.value.replace(/\D/g, '');
              const right = got === digits;
              const ch = right ? L.ok() : L.no();
              $('#fb', stage).innerHTML = right ? `✓ Perfect${ch === 'up' ? ' — level up!' : ''}` : `✗ It was <b>${digits}</b>${ch === 'down' ? ' — a little easier next' : ''}`;
              $('#fb', stage).className = 'fb ' + (right ? 'good' : 'bad'); right ? good() : bad();
              api.after(right ? 900 : 1800, round);
            };
            $('#ok', stage).onclick = check;
            inp.onkeydown = e => { if (e.key === 'Enter') check(); };
          });
        };
        round();
        return { stop() { api.score(L.summary()); } };
      },
    },
    {
      id: 'schulte', name: 'Schulte Table', minutes: 3,
      desc: 'Find the numbers in order as fast as you can, keeping your eyes on the centre.',
      say: 'Schulte table. Keep your eyes on the centre of the grid and use your side vision to find the numbers in order. Beat the target time to level up.',
      start(stage, api, L) {
        let t0 = 0, next = 1, best = St.best.schulte || null, mistakes = 0;
        const round = () => {
          const size = L.level <= 3 ? 5 : L.level <= 7 ? 6 : 7;
          const n = size * size;
          const letters = L.level >= 10, key = sizeOf(L.level);      // 1 A 2 B … at the top levels
          const mine = SP.target(key), target = mine || Math.round(n * (2.4 - L.level * 0.08));    // today's own target; before there is one, a time by level
          const seq = letters ? Array.from({ length: n }, (_, i) => i % 2 === 0 ? String(i / 2 + 1) : String.fromCharCode(65 + (i - 1) / 2)) : Array.from({ length: n }, (_, i) => String(i + 1));
          next = 0; mistakes = 0; t0 = api.now();
          stage.innerHTML = `<div class="center"><div class="lvl">Level ${L.level} · ${size}×${size}${letters ? ' · 1 A 2 B 3 C…' : ''} · target ${target}s</div><div class="find">Find: <b id="nx">${seq[0]}</b> <span id="tm"></span></div><div class="grid" id="g" style="--n:${size}"></div></div>`;
          const g = $('#g', stage);
          shuffle(seq).forEach(v => {
            const b = mk('button', 'cell', v); b.type = 'button';
            b.onclick = () => {
              if (v === seq[next]) {
                b.classList.add('hit'); next++; good();
                if (next >= n) {
                  const sec = Math.round((api.now() - t0) / 100) / 10;
                  const ok = sec <= target && mistakes <= 2;
                  const ch = ok ? (L.ok(), L.ok()) : L.no(); if (mistakes <= 8) { L.x.tables = (L.x.tables || 0) + 1; (L.x.laps = L.x.laps || []).push({ k: key, sec, t: mine }); }
                  if (!best || sec < best) { best = sec; if (size === 5 && !letters) { St.best.schulte = sec; save(); } }
                  $('.find', stage).innerHTML = ok ? `✓ ${sec}s — under the target!${ch === 'up' ? ' Level up!' : ''}` : `${sec}s (${mistakes} wrong taps) — target was ${target}s`;
                  api.after(1600, round);
                } else $('#nx', stage).textContent = seq[next];
              } else { mistakes++; bad(); b.classList.add('miss'); setTimeout(() => b.classList.remove('miss'), 250); }
            };
            g.appendChild(b);
          });
        };
        round();
        return { stop() { api.score(L.summary()); } };
      },
    },
    {
      id: 'nback', name: 'N-Back', minutes: 4,
      desc: 'Hold the last few places in mind and spot when one comes back. From level 4, watch the shape as well.',
      say: 'N-back. Shapes appear one after another. Press Place when the place is the same as N steps back. From level four, also press Shape when the shape is the same as N steps back. N grows as you get better.',
      start(stage, api, L) {
        const SH = ['<circle cx="50" cy="50" r="34"/>', '<path d="M50 14 88 82H12Z"/>', '<path d="M18 18h64v64H18Z"/>', '<path d="M36 12h28v24h24v28H64v24H36V64H12V36h24Z"/>'];
        let hist = [], pressed = [false, false], hits = 0, misses = 0, falses = 0, blockRight = 0, blockTotal = 0, two = false;
        const N = () => 1 + Math.floor((L.level - 1) / 3), gap = () => Math.max(1700, 2900 - (L.level - 1) % 3 * 400);   // 1-back … 4-back
        stage.innerHTML = `<div class="center"><div class="lvl" id="lv"></div><div class="nb" id="nb">${'<div></div>'.repeat(9)}</div><div class="row"><button class="big-btn" id="m0">Place <kbd>F</kbd></button><button class="big-btn alt" id="m1">Shape <kbd>J</kbd></button></div><div class="fb" id="fb"></div></div>`;
        const cells = [...$('#nb', stage).children], btn = [$('#m0', stage), $('#m1', stage)];
        const press = i => { if (pressed[i] || hist.length <= N() || (i && !two)) return; pressed[i] = true; btn[i].classList.add('on'); };
        btn.forEach((b, i) => { b.onclick = () => press(i); });
        const key = e => { const i = e.code === 'KeyF' || e.code === 'Space' ? 0 : e.code === 'KeyJ' ? 1 : -1; if (i >= 0) { e.preventDefault(); press(i); } };
        document.addEventListener('keydown', key);
        const tick = () => {
          const n0 = N();
          if (hist.length > n0) {   // judge the one before
            const said = [], was = [0, 1].map(k => hist[hist.length - 1][k] === hist[hist.length - 1 - n0][k]); let allRight = true;
            for (let k = 0; k < (two ? 2 : 1); k++) { const ok = was[k] === pressed[k]; if (was[k] && pressed[k]) hits++; else if (was[k]) misses++; else if (pressed[k]) falses++; blockTotal++; if (ok) blockRight++; else allRight = false; const nm = k ? 'shape' : 'place'; if (was[k]) said.push(pressed[k] ? `${nm} found` : `${nm} missed`); else if (pressed[k]) said.push(`${nm} was different`); }
            const fb = $('#fb', stage); fb.textContent = said.join(' · '); fb.className = 'fb ' + (allRight ? 'good' : 'bad');
            if (blockTotal >= (two ? 20 : 10)) { const pct = blockRight / blockTotal; if (pct >= 0.85) { L.ok(); L.ok(); } else if (pct < 0.6) { L.no(); L.no(); } blockRight = blockTotal = 0; hist = hist.slice(-1); }
          }
          pressed = [false, false]; btn.forEach(b => b.classList.remove('on')); two = L.level >= 4; btn[1].hidden = !two;
          const n = N(), back = hist.length >= n ? hist[hist.length - n] : null, pos = back && Math.random() < 0.3 ? back[0] : rand(9), sh = !two ? 0 : back && Math.random() < 0.3 ? back[1] : rand(4);
          hist.push([pos, sh]);
          $('#lv', stage).textContent = `Level ${L.level} · the same ${two ? 'place or shape' : 'place'} as ${n} step${n > 1 ? 's' : ''} ago?`;
          cells[pos].innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${SH[sh]}</svg>`; cells[pos].classList.add('on');
          api.after(700, () => cells.forEach(c => { c.classList.remove('on'); c.innerHTML = ''; }));
          api.after(gap(), tick);
        };
        tick();
        return { stop() { document.removeEventListener('keydown', key); L.x = { hits, misses, falses }; api.score(`${L.summary().split(' · ')[0]} · ${hits} matches found, ${misses} missed, ${falses} false alarms`); } };
      },
    },
    {
      id: 'rotate', name: 'Mental Rotation', minutes: 3,
      desc: 'Two solids built from cubes. Is the second one the first turned round, or its mirror image?',
      say: 'Mental rotation. Turn the first solid in your mind until it lines up with the second. Is it the same solid, or a mirror image? Answer with the buttons, or the S and M keys.',
      start(stage, api, L) {
        // the 24 ways to turn a solid, to be sure that the mirror image really is a different one
        const T1 = ([x, y, z]) => [x, -z, y], T2 = ([x, y, z]) => [z, y, -x], T3 = ([x, y, z]) => [-y, x, z];
        const norm = c => { const m = [0, 1, 2].map(i => Math.min(...c.map(p => p[i]))); return c.map(p => p.map((v, i) => v - m[i]).join()).sort().join('|'); };
        const all = c => { const seen = new Set([norm(c)]), todo = [c]; while (todo.length) { const q = todo.pop(); [T1, T2, T3].forEach(t => { const z = q.map(t), k = norm(z); if (!seen.has(k)) { seen.add(k); todo.push(z); } }); } return seen; };
        const mir = c => c.map(([x, y, z]) => [-x, y, z]), AX = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
        const make = arms => { for (;;) { const c = [[0, 0, 0]]; let last = null, ok = true, used = new Set(); for (let a = 0; a < arms && ok; a++) { const ds = AX.filter(d => !last || d.every((v, i) => !(v && last[i]))), d = ds[rand(ds.length)], len = 1 + rand(a && a < arms - 1 ? 2 : 3); last = d; used.add(d.findIndex(v => v)); for (let i = 0; i < len; i++) { const p = c[c.length - 1].map((v, k) => v + d[k]); if (c.some(q => q.join() === p.join())) ok = false; c.push(p); } } if (!ok || used.size < 3 || c.length < arms + 2 || c.length > arms * 2 + 3) continue; if (!all(c).has(norm(mir(c)))) return c; } };
        let answer = null, t0 = 0, keyH = null; const took = [], goal = SP.target('rotate3d');
        const round = () => {
          const arms = L.level <= 6 ? 3 : 4, a = make(arms), mirror = Math.random() < 0.5, turn = (L.level <= 3 ? 40 + rand(50) : 70 + rand(110)) * (rand(2) ? 1 : -1);
          let b = mirror ? mir(a) : a; if (L.level >= 5) b = b.map([T1, T3, q => T1(T3(q))][rand(3)]);   // from level 5 it is also tipped over
          // a view in which no cube hides behind another one
          const clear = (c, deg) => { const t = deg * Math.PI / 180, p = 26 * Math.PI / 180, q = c.map(([x, y, z]) => [x * Math.cos(t) + z * Math.sin(t), y * Math.cos(p) - (z * Math.cos(t) - x * Math.sin(t)) * Math.sin(p)]); return Math.min(...q.flatMap((u, i) => q.slice(i + 1).map(v => Math.hypot(u[0] - v[0], u[1] - v[1])))); };
          let yaw = 45, best = -1; for (let k = 0; k < 40 && best < .55; k++) { const w = rand(360), m = Math.min(clear(a, w), clear(b, w + turn)); if (m > best) { best = m; yaw = w; } }
          answer = mirror ? 'mirror' : 'same'; t0 = api.now();
          const limit = Math.max(5, 16 - L.level);                  // seconds to answer
          stage.innerHTML = `<div class="center"><div class="lvl">Level ${L.level} · ${a.length} cubes · ${limit} s${goal ? ` · average so far ${took.length ? (took.reduce((x, y) => x + y, 0) / took.length).toFixed(1) : '–'} s, target ${goal} s` : ''}</div><div class="shapes"><div>${KXArt.cubes(a, yaw, 26, ['#f6efe2', '#e4572e', '#a93a1c'], 48)}</div><div>${KXArt.cubes(b, yaw + turn, 26, ['#f6efe2', '#e4572e', '#a93a1c'], 48)}</div></div>
            <div class="row"><button class="big-btn" id="s">Same <kbd>S</kbd></button><button class="big-btn alt" id="m">Mirror <kbd>M</kbd></button></div><div class="fb" id="fb"></div></div>`;
          let doneR = false;
          const judge = pick => {
            if (doneR) return; doneR = true;
            const secs = (api.now() - t0) / 1000;
            const right = pick === answer && secs <= limit;
            const ch = right ? L.ok() : L.no(); if (right) took.push(secs);
            $('#fb', stage).textContent = right ? `✓ ${secs.toFixed(1)}s${ch === 'up' ? ' — level up!' : ''}` : (pick === answer ? `Right, but too slow (${secs.toFixed(1)}s)` : `✗ It was ${answer === 'same' ? 'the same shape' : 'a mirror image'}`);
            $('#fb', stage).className = 'fb ' + (right ? 'good' : 'bad'); right ? good() : bad();
            api.after(right ? 800 : 1500, round);
          };
          $('#s', stage).onclick = () => judge('same'); $('#m', stage).onclick = () => judge('mirror');
          if (keyH) document.removeEventListener('keydown', keyH);
          keyH = e => { if (e.key === 's' || e.key === 'S') judge('same'); if (e.key === 'm' || e.key === 'M') judge('mirror'); };
          document.addEventListener('keydown', keyH);
        };
        round();
        return { stop() { if (keyH) document.removeEventListener('keydown', keyH); if (took.length) L.x = { avg: Math.round(took.reduce((x, y) => x + y, 0) / took.length * 10) / 10, t: goal }; api.score(L.summary() + (took.length ? ` · average ${L.x.avg} s` : '')); } };
      },
    },
    {
      id: 'anzan', name: 'Flash Anzan', minutes: 3,
      desc: 'Numbers flash one after another. Add them up in your head.',
      say: 'Flash anzan. Numbers flash one at a time, with the same number on an abacus. Move the beads in your mind and type the total. One top bead is five, each lower bead is one.',
      start(stage, api, L) {
        const round = () => {
          const k = 3 + Math.floor(L.level / 2);                                 // 3 … 9 numbers
          const digits = L.level <= 4 ? 1 : L.level <= 9 ? 2 : 3;
          const ms = Math.max(350, 1100 - L.level * 60);
          const lo = digits === 1 ? 1 : 10 ** (digits - 1), hi = 10 ** digits - 1;
          const nums = Array.from({ length: k }, () => lo + rand(hi - lo + 1));
          stage.innerHTML = `<div class="center"><div class="lvl">Level ${L.level} · ${k} numbers · ${digits} digit${digits > 1 ? 's' : ''}</div><div class="anzan" id="az"></div></div>`;
          const az = $('#az', stage);
          const beads = n => `<svg class="soroban" viewBox="0 0 ${String(n).length * 44 + 12} 128" aria-hidden="true"><path d="M0 40h${String(n).length * 44 + 12}" class="bar"/>${[...String(n)].map((d, i) => { const x = i * 44 + 28, five = d >= 5, k = d % 5; return `<path d="M${x} 4v122" class="rod"/><rect x="${x - 18}" y="${five ? 21 : 5}" width="36" height="15" rx="7" class="${five ? 'in' : ''}"/>` + [0, 1, 2, 3].map(j => `<rect x="${x - 18}" y="${j < k ? 44 + j * 17 : 60 + j * 17}" width="36" height="15" rx="7" class="${j < k ? 'in' : ''}"/>`).join(''); }).join('')}</svg>`;
          nums.forEach((n, i) => {
            api.after(400 + i * ms, () => { az.innerHTML = `<b>${n}</b>${beads(n)}`; az.classList.remove('blink'); void az.offsetWidth; az.classList.add('blink'); });
            api.after(400 + i * ms + ms * 0.75, () => { az.textContent = ''; });
          });
          api.after(400 + k * ms + 200, () => {
            stage.innerHTML = `<div class="center"><div class="lvl">Level ${L.level} · what is the total?</div><input class="answer" id="ans" inputmode="numeric" autocomplete="off" aria-label="Total"><div><button class="big-btn" id="ok">Check</button></div><div class="fb" id="fb"></div></div>`;
            const inp = $('#ans', stage); inp.focus(); let doneR = false;
            const check = () => {
              if (doneR) return; doneR = true;
              const sum = nums.reduce((a, b) => a + b, 0), right = +inp.value === sum;
              const ch = right ? L.ok() : L.no();
              $('#fb', stage).innerHTML = right ? `✓ ${sum}${ch === 'up' ? ' — level up!' : ''}` : `✗ ${nums.join(' + ')} = <b>${sum}</b>`;
              $('#fb', stage).className = 'fb ' + (right ? 'good' : 'bad'); right ? good() : bad();
              api.after(right ? 900 : 2200, round);
            };
            $('#ok', stage).onclick = check; inp.onkeydown = e => { if (e.key === 'Enter') check(); };
          });
        };
        round();
        return { stop() { api.score(L.summary()); } };
      },
    },
    {
      id: 'corsi', name: 'Block Path', minutes: 3,
      desc: 'Blocks light up in a path. Tap them in the same order — at high levels, backwards.',
      say: 'Block path. Watch the blocks light up, then tap them in the same order. From level six you tap the path backwards.',
      start(stage, api, L) {
        const spots = [[8, 12], [42, 6], [76, 14], [20, 40], [58, 34], [86, 46], [10, 74], [44, 66], [74, 80]];
        const round = () => {
          const len = 2 + Math.min(L.level, 5) + Math.max(0, L.level - 8);   // 3 … 11
          const back = L.level >= 6;
          const path = []; while (path.length < len) { const s = rand(9); if (s !== path[path.length - 1]) path.push(s); }
          stage.innerHTML = `<div class="center"><div class="lvl">Level ${L.level} · ${len} blocks${back ? ' · tap BACKWARDS' : ''}</div><div class="corsi" id="cs"></div><div class="fb" id="fb">Watch…</div></div>`;
          const cs = $('#cs', stage);
          const blocks = spots.map(([x, y], i) => { const b = mk('button', 'blk'); b.type = 'button'; b.style.left = x + '%'; b.style.top = y + '%'; b.disabled = true; b.setAttribute('aria-label', `block ${i + 1}`); cs.appendChild(b); return b; });
          const gap = Math.max(450, 900 - L.level * 35);
          path.forEach((s, i) => { api.after(500 + i * gap, () => blocks[s].classList.add('lit')); api.after(500 + i * gap + gap * 0.65, () => blocks[s].classList.remove('lit')); });
          api.after(500 + len * gap, () => {
            $('#fb', stage).textContent = back ? 'Now tap the path backwards' : 'Now tap the path';
            const want = back ? [...path].reverse() : path; let i = 0, over = false;
            blocks.forEach((b, s) => { b.disabled = false; b.onclick = () => {
              if (over) return;
              b.classList.add('lit'); setTimeout(() => b.classList.remove('lit'), 180);
              if (s !== want[i]) { over = true; const ch = L.no(); bad(); $('#fb', stage).textContent = `✗ Not that one${ch === 'down' ? ' — a shorter path next' : ''}`; $('#fb', stage).className = 'fb bad'; api.after(1400, round); return; }
              if (++i === want.length) { over = true; const ch = L.ok(); good(); $('#fb', stage).textContent = `✓ Perfect path${ch === 'up' ? ' — level up!' : ''}`; $('#fb', stage).className = 'fb good'; api.after(900, round); }
            }; });
          });
        };
        round();
        return { stop() { api.score(L.summary()); } };
      },
    },
    {
      id: 'fold', name: 'Paper Folding', minutes: 3,
      desc: 'A square of paper is folded and punched. Work out where the holes are when it is opened.',
      say: 'Paper folding. Watch the paper being folded, then punched. Unfold it in your mind and choose where the holes are. Every hole goes through all the layers.',
      start(stage, api, L) {
        const key = p => [...new Set(p.map(q => q.join()))].sort().join('|');
        const paper = (z, holes, was) => `<svg viewBox="-2 -2 84 84" class="paper" aria-hidden="true">${was ? `<rect width="80" height="80" class="ghosted"/>` : ''}<rect x="${z.x0 * 20}" y="${z.y0 * 20}" width="${(z.x1 - z.x0) * 20}" height="${(z.y1 - z.y0) * 20}" class="sheet"/>${z.line ? `<path d="${z.line}" class="crease"/>` : ''}${holes.map(([x, y]) => `<circle cx="${x * 20 + 10}" cy="${y * 20 + 10}" r="5"/>`).join('')}</svg>`;
        const round = () => {
          const folds = L.level <= 3 ? 1 : L.level <= 7 ? 2 : 3, punch = L.level === 1 || L.level === 4 || L.level === 8 ? 1 : 2, z = { x0: 0, x1: 4, y0: 0, y1: 4 }, steps = [{ ...z }], F = [];
          for (let i = 0; i < folds; i++) { const w = z.x1 - z.x0, h = z.y1 - z.y0, v = w > 1 && (h < 2 || w > h || (w === h && rand(2))); if (v) { const m = z.x0 + w / 2; F.push(['x', m]); rand(2) ? z.x0 = m : z.x1 = m; z.line = `M${m * 20} ${z.y0 * 20}V${z.y1 * 20}`; } else { const m = z.y0 + h / 2; F.push(['y', m]); rand(2) ? z.y0 = m : z.y1 = m; z.line = `M${z.x0 * 20} ${m * 20}H${z.x1 * 20}`; } steps.push({ ...z }); }
          const spots = []; for (let x = z.x0; x < z.x1; x++) for (let y = z.y0; y < z.y1; y++) spots.push([x, y]); const holes = shuffle(spots).slice(0, Math.min(punch, Math.max(1, spots.length - 1)));
          const open = (h, skip, slide) => { let p = h.map(q => [...q]); [...F].reverse().forEach(([ax, m], i) => { if (skip === i) return; p = p.concat(p.map(([x, y]) => ax === 'x' ? [slide === i ? (x + m) % 4 : 2 * m - 1 - x, y] : [x, slide === i ? (y + m) % 4 : 2 * m - 1 - y])); }); return p.filter(([x, y]) => x >= 0 && x < 4 && y >= 0 && y < 4); };
          const right = open(holes), opts = [right], seen = new Set([key(right)]), add = p => { const k = key(p); if (p.length && !seen.has(k) && opts.length < 4) { seen.add(k); opts.push(p); } };
          const wrong = []; for (let i = 0; i < folds; i++) { wrong.push(open(holes, -1, i)); wrong.push(open(holes, i)); } shuffle(wrong).forEach(add);
          for (let k = 0; opts.length < 4 && k < 60; k++) add(open(shuffle(spots).slice(0, holes.length), rand(3) - 1, rand(4) - 1)); for (let k = 0; opts.length < 4 && k < 200; k++) { const q = right.map(p => [...p]); q[rand(q.length)] = [rand(4), rand(4)]; add(q); }
          const show = shuffle(opts), full = { x0: 0, x1: 4, y0: 0, y1: 4 };
          stage.innerHTML = `<div class="center"><div class="lvl">Level ${L.level} · ${folds} fold${folds > 1 ? 's' : ''}</div><div class="steps">${steps.map((q, i) => paper(q, [], i)).join('')}${paper(z, holes, 1)}</div><p class="askq">Which one is it when you open it?</p><div class="opts">${show.map((p, i) => `<button class="opt" data-i="${i}" aria-label="answer ${i + 1}">${paper(full, p)}<kbd>${i + 1}</kbd></button>`).join('')}</div><div class="fb" id="fb"></div></div>`;
          pickOne(stage, api, L, show.indexOf(right), round);
        };
        round();
        return { stop() { offKeys(); api.score(L.summary()); } };
      },
    },
    {
      id: 'closure', name: 'Broken Pictures', minutes: 3,
      desc: 'Most of the picture is missing. See the whole thing from the pieces that are left.',
      say: 'Broken pictures. Only pieces of a dark picture are left. Do not look at the pieces. Look at the whole, and say what it is.',
      start(stage, api, L) {
        let bag = [];
        const round = () => {
          if (bag.length < 4) bag = shuffle(KXArt.NAMES); const n = bag.pop(), o = shuffle([n, ...shuffle(KXArt.NAMES.filter(x => x !== n)).slice(0, 3)]), holes = 8 + L.level * 3, size = 9 + L.level * .35;
          const spots = Array.from({ length: holes }, () => `<circle cx="${rand(100)}" cy="${rand(100)}" r="${(size * (.6 + Math.random() * .7)).toFixed(1)}"/>`).join('');
          stage.innerHTML = `<div class="center"><div class="lvl">Level ${L.level}</div><div class="broken">${KXArt.pic(n, { label: 'a broken picture', style: `transform:rotate(${L.level >= 7 ? rand(4) * 90 : 0}deg)` })}<svg viewBox="0 0 100 100" class="gone" aria-hidden="true">${spots}</svg></div><div class="opts words">${o.map((x, i) => `<button class="opt" data-i="${i}">${x}<kbd>${i + 1}</kbd></button>`).join('')}</div><div class="fb" id="fb"></div></div>`;
          pickOne(stage, api, L, o.indexOf(n), round, () => { $('.gone', stage).remove(); $('.broken', stage).classList.add('whole'); });
        };
        round();
        return { stop() { offKeys(); api.score(L.summary()); } };
      },
    },
    {
      id: 'change', name: 'What Changed', minutes: 3,
      desc: 'A board shows for a moment, goes dark and comes back. Did one thing change?',
      say: 'What changed. Take in the whole board at once. It goes dark for a moment and comes back. Tap the one that changed, or press No change.',
      start(stage, api, L) {
        const COL = ['#e4572e', '#f2b134', '#3a9d6e', '#4f8fd6', '#c86bb0', '#f6efe2'], SH = ['<circle cx="50" cy="50" r="36"/>', '<path d="M50 12 90 84H10Z"/>', '<path d="M16 16h68v68H16Z"/>', '<path d="M50 6 94 50 50 94 6 50Z"/>'];
        const round = () => {
          const n = 2 + L.level, spots = shuffle([...Array(16).keys()]).slice(0, n), it = spots.map(() => [rand(COL.length), rand(SH.length)]), mod = Math.random() < .7 ? rand(n) : -1;
          const board = (list, live) => `<div class="cells">${Array.from({ length: 16 }, (_, i) => { const k = spots.indexOf(i); return `<button class="cc" data-i="${k}" ${live && k >= 0 ? '' : 'disabled'} aria-label="${k >= 0 ? 'thing ' + (k + 1) : ''}">${k >= 0 ? `<svg viewBox="0 0 100 100" fill="${COL[list[k][0]]}">${SH[list[k][1]]}</svg>` : ''}</button>`; }).join('')}</div>`;
          const frame = (b, t) => { stage.innerHTML = `<div class="center"><div class="lvl">Level ${L.level} · ${n} things</div>${b}<div class="row"><button class="big-btn alt" id="none" ${t ? '' : 'disabled'}>No change <kbd>N</kbd></button></div><div class="fb" id="fb">${t || 'Look at the whole board'}</div></div>`; };
          frame(board(it), ''); const show = Math.max(700, 1900 - L.level * 90);
          api.after(show, () => { frame('<div class="cells dark"></div>', ''); $('#fb', stage).textContent = ''; });
          api.after(show + 900, () => {
            const two = it.map(x => [...x]); if (mod >= 0) { const w = L.level >= 6 ? rand(2) : 0; const m = w ? SH.length : COL.length; two[mod][w] = (two[mod][w] + 1 + rand(m - 1)) % m; }
            frame(board(two, true), 'Which one changed?'); let over = false;
            const judge = k => { if (over) return; over = true; offKeys(); const right = k === mod, ch = right ? L.ok() : L.no(), fb = $('#fb', stage); if (mod >= 0) stage.querySelector(`[data-i="${mod}"]`).classList.add('it'); fb.textContent = right ? `Right${ch === 'up' ? ', level up' : ''}` : mod < 0 ? 'Nothing had changed' : 'It was this one'; fb.className = 'fb ' + (right ? 'good' : 'bad'); right ? good() : bad(); api.after(right ? 800 : 1600, round); };
            stage.querySelectorAll('.cc:not([disabled])').forEach(b => { b.onclick = () => judge(+b.dataset.i); }); $('#none', stage).onclick = () => judge(-1); onKeys(e => { if (e.code === 'KeyN') judge(-1); });
          });
        };
        round();
        return { stop() { offKeys(); api.score(L.summary()); } };
      },
    },
    {
      id: 'matrix', name: 'Pattern Matrix', minutes: 3,
      desc: 'Nine boxes follow hidden rules across and down. Work out what belongs in the empty one.',
      say: 'Pattern matrix. The boxes follow rules across the rows and down the columns: shape, number, shade and direction. Find the rules and choose the missing box.',
      start(stage, api, L) {
        const SH = ['M50 12 88 82H12Z', 'M50 8 60 40H92L66 60 76 92 50 72 24 92 34 60 8 40H40Z', 'M14 30H60V10L92 50 60 90V70H14Z', 'M20 14H80V42H52V86H20Z', 'M50 10A40 40 0 1 1 10 50H50Z'], FILL = ['none', 'rgba(246,239,226,.38)', '#f6efe2'];
        const tile = v => { const k = v.count + 1, s = k === 1 ? 56 : k === 2 ? 40 : 34, at = k === 1 ? [[22, 22]] : k === 2 ? [[8, 30], [52, 30]] : [[33, 6], [10, 56], [56, 56]]; return `<svg viewBox="0 0 100 100" aria-hidden="true">${at.map(([x, y]) => `<g transform="translate(${x} ${y}) scale(${s / 100}) rotate(${v.turn * 90} 50 50)"><path d="${SH[v.shape]}" fill="${FILL[v.shade]}" stroke="#f6efe2" stroke-width="${600 / s}" stroke-linejoin="round"/></g>`).join('')}</svg>`; };
        const round = () => {
          const A = ['shape', 'count', 'shade', 'turn'], live = shuffle(A).slice(0, Math.min(4, 1 + Math.floor((L.level + 1) / 3))), set = { shape: shuffle(live.includes('turn') ? [0, 2, 3, 4] : [0, 1, 2, 3, 4]).slice(0, 3), count: shuffle([0, 1, 2]), shade: shuffle([0, 1, 2]), turn: shuffle([0, 1, 2, 3]).slice(0, 3) }, rule = {}, still = {};
          A.forEach(a => { rule[a] = L.level < 4 ? rand(2) : rand(4); still[a] = set[a][0]; }); if (!live.includes('shape') && live.includes('turn') && still.shape === 1) still.shape = 2;
          if (live.length === 1 && rule[live[0]] === 1 && rand(2)) rule[live[0]] = 0;
          const at = (y, x) => { const v = {}; A.forEach(a => { v[a] = live.includes(a) ? set[a][[x, y, (x + y) % 3, (x + 2 * y) % 3][rule[a]]] : still[a]; }); return v; }, id = v => A.map(a => v[a]).join(), look = v => tile(v);
          const right = at(2, 2), opts = [right], seen = new Set([look(right)]), add = v => { const k = look(v); if (!seen.has(k) && opts.length < 6) { seen.add(k); opts.push(v); } };
          for (let k = 0; opts.length < 6 && k < 300; k++) { const v = { ...right }, n = 1 + (k > 20 ? rand(2) : 0); for (let j = 0; j < n; j++) { const a = k < 60 ? live[rand(live.length)] : A[rand(4)]; v[a] = a === 'shape' ? (k < 60 ? set.shape[rand(3)] : rand(5)) : a === 'turn' ? rand(4) : rand(3); } add(v); }
          const show = shuffle(opts);
          stage.innerHTML = `<div class="center"><div class="lvl">Level ${L.level} · ${live.length} rule${live.length > 1 ? 's' : ''}</div><div class="mx"><div class="m9">${Array.from({ length: 9 }, (_, i) => i === 8 ? '<div class="q">?</div>' : `<div>${tile(at(Math.floor(i / 3), i % 3))}</div>`).join('')}</div><div class="opts six">${show.map((v, i) => `<button class="opt" data-i="${i}" aria-label="answer ${i + 1}">${tile(v)}<kbd>${i + 1}</kbd></button>`).join('')}</div></div><div class="fb" id="fb"></div></div>`;
          pickOne(stage, api, L, show.indexOf(right), round, () => { $('.q', stage).innerHTML = tile(right); $('.q', stage).className = ''; });
        };
        round();
        return { stop() { offKeys(); api.score(L.summary()); } };
      },
    },
    /* 12–15: common/brainplus.js */
    ...[
      ['chain', 'Linking Film', 6, 'Turn a row of unrelated pictures into one absurd film, then play it back in order.', 'The pictures come one at a time. Link each one to the next with something strange and moving, then tap them all in order.'],
      ['palace', 'Memory Palace', 6, 'The method of memory champions: a house, ten rooms, one thing in each.', 'Walk through the house and leave one thing in each room. Then go back and say what is where.'],
      ['reader', 'Word Groups', 5, 'Read groups of words at one glance, faster and faster, and still see the scene.', 'Short groups of words flash in the middle. Take each one in at a glance, see the scene, then answer the questions.'],
      ['route', 'Mind Path', 5, 'The map goes dark. Follow the directions and know where you are.', 'Look at the start, then the map goes dark. Follow each direction in your mind and tap the square where it ends.'],
    ].map(([id, name, minutes, desc, say]) => ({ id, name, minutes, desc, say, emoji: KXArt.icon(id), start(stage, api, L) { KXBrain.G[id](stage, { L, kid: false, after: api.after, good, bad }); return { stop() { api.score(L.summary()); } }; } })),
  ];
  const ABILITY = { breathe: 'Calm', flash: 'Visual memory', schulte: 'Wide attention', nback: 'Working memory', rotate: 'Space', anzan: 'Mental images', corsi: 'Spatial memory', fold: 'Space', closure: 'Seeing the whole', change: 'Visual memory', matrix: 'Patterns', chain: 'Memory by linking', palace: 'Memory with places', reader: 'Reading in pictures', route: 'Mental images' };
  const PROFILE = [['Space', ['rotate', 'fold']], ['Visual memory', ['flash', 'corsi', 'change']], ['Attention', ['schulte', 'nback']], ['Patterns and wholes', ['matrix', 'closure']], ['Memory methods', ['chain', 'palace']], ['Mental images', ['anzan', 'route', 'reader']]];
  ALL.forEach(g => { g.emoji = KXArt.icon(g.id); });
  /** Today's seven: three every day, four that take turns. The same on every computer. */
  function planFor(k) { const n = Math.floor(Date.parse(k) / 864e5), ids = ['breathe', 'schulte', ...[['flash', 'corsi'], ['chain', 'palace'], ['nback', 'anzan']][n % 3], 'rotate', ...[['closure', 'fold'], ['reader', 'route'], ['change', 'matrix']][(n + Math.floor(n / 3)) % 3]]; return ids.map(id => ALL.find(g => g.id === id)); }
  const GAMES = planFor(day());
  const TOTAL_MIN = GAMES.reduce((s, g) => s + g.minutes, 0);

  /* ================= session runner ================= */
  const R = {
    cur() { return this.one || GAMES[this.i]; },
    i: 0, gen: 0, real: 0, last: 0, paused: false, ended: true, timers: [], loop: null, sessionPts: 0, inst: null, L: null, score: '',
    start(from) {
      this.i = from; this.sessionPts = 0; this.one = false; show('run');
      // Warm-up: 3½ minutes of calm, original music before the games (once a day: heard already, straight to the games; left in the middle, only the rest).
      const t = today(); if (t.music) { this.intro(); return; }
      KXMusic.session($('#run'), {
        minutes: 3.5, style: 'teen', kick: 'Warm-up · Focus music · 3½ minutes', title: 'Focus Music',
        sub: 'Phone away, sit tall, and just listen. Let your mind slow down and make pictures with the sound. The games start when the music ends.',
        lines: ['Drop your shoulders. Unclench your jaw.', 'Breathe in for 4… and out for 6.', 'Notice the low notes, then the high bells.',
          'Picture a wide, calm ocean at night.', 'Let one image grow clearer: a place you love.', 'Thoughts can come and go — bring your attention back to the music.',
          'Your mind is clear and switched on.', 'Ready. The first game is next.'],
        heard: t.heard || 0, onHeard: s => { t.heard = Math.round(s); if (s >= 200) t.music = true; save(); },
        canSkip: (t.heard || 0) >= 60, skipText: 'I already heard it. Skip', nextText: 'Start the exercises',
        onDone: () => { t.music = true; save(); this.intro(); },
      });
    },
    intro() {
      const g = this.cur(); const lv = St.levels[g.id] || 1;
      $('#run').innerHTML = `<div class="intro"><div class="small">${this.one ? 'One exercise' : `Exercise ${this.i + 1} of ${GAMES.length}`} · ${ABILITY[g.id]}</div><div class="ie">${g.emoji}</div><h2>${g.name}</h2>
        <div class="lvlpill">Your level: ${lv} / ${MAXL}</div><p>${g.desc}</p><div id="coachBox"></div><p class="small">${g.minutes} minutes · ${paid(g.id) ? `To pass: ${EFFORT[g.id].need}` : "Warm-up, no points"}</p>${speedLine(g.id) ? `<p class="spd">${speedLine(g.id)}</p>` : ""}${paid(g.id) ? `<p class="small gate">${passed()[g.id] ? 'You have already passed this one today. A different exercise counts for the points.' : gate()}</p>` : ""}
        <button class="big-btn" id="go">Start</button>
        <div class="row"><button class="ghost" id="hear">Hear it</button><button class="ghost" id="skip">Skip</button><button class="ghost" id="quit">Finish for today</button></div></div>`;
      if (coach.has(g.id)) { $('#coachBox').append(coach.intro(g.id)); coach.how(g.id); } else speak(g.say);
      $('#go').onclick = () => this.begin();
      $('#hear').onclick = () => coach.how(g.id, null, true);
      $('#skip').onclick = () => { coach.stop(); KXVoice.stop(); this.record('skipped', 0); this.next(); };
      $('#quit').onclick = () => { coach.stop(); KXVoice.stop(); this.finish(); };
      $('#go').focus();
    },
    begin() {
      KXVoice.stop();
      const g = this.cur();
      this.gen++; this.real = 0; this.timers = []; this.paused = false; this.ended = false; this.score = '';
      this.dur = g.minutes * 60000;
      $('#run').innerHTML = `<div class="top"><b>${g.emoji} ${g.name}</b><div class="dots">${GAMES.map((x, k) => `<i class="${k < this.i ? 'past' : k === this.i ? 'cur' : ''}"></i>`).join('')}</div>
        <span class="clock" id="clock">${fmt(this.dur)}</span><div class="pbar"><div id="pf"></div></div><button class="tb" id="pause">Pause</button><button class="tb" id="skipG">Skip</button></div><div class="stage" id="stage"></div>`;
      $('#pause').onclick = () => this.pause(); $('#skipG').onclick = () => this.pause(true);
      this.last = performance.now(); clearInterval(this.loop); this.loop = setInterval(() => this.tick(), 50);
      window.scrollTo(0, 0); this.L = Level(g.id); coach.begin(g.id, $('#run'));
      { const L = this.L, ok = L.ok, no = L.no; L.ok = () => { const r = ok(); coach.heard(r || 'ok'); return r; }; L.no = () => { const r = no(); coach.heard('no'); return r; }; }
      const gen = this.gen, self = this;
      const api = {
        after(ms, fn) { if (self.gen !== gen || self.ended) return; self.timers.push({ at: self.real + ms, fn, gen }); },
        now() { return self.real; },
        score(s) { if (self.gen === gen) self.score = s; },
      };
      try { this.inst = g.start($('#stage'), api, this.L) || {}; } catch (e) { console.error(e); this.inst = {}; }
    },
    tick() {
      const now = performance.now(), dt = Math.min(500, now - this.last); this.last = now;
      if (this.paused || this.ended) return;
      this.real += dt;
      const due = this.timers.filter(t => t.at <= this.real && t.gen === this.gen);
      if (due.length) { this.timers = this.timers.filter(t => !due.includes(t)); due.forEach(t => { if (!this.ended) try { t.fn(); } catch (e) { console.error(e); } }); }
      const left = this.dur - this.real * SPEED;
      const c = $('#clock'); if (c) c.textContent = fmt(left);
      const pf = $('#pf'); if (pf) pf.style.width = `${Math.min(100, this.real * SPEED / this.dur * 100)}%`;
      if (left <= 0) this.end('done');
    },
    pause(skip) {
      if (this.paused || this.ended) return;
      this.paused = true; coach.stop(); KXVoice.stop();
      const g = this.cur();
      const ov = mk('div', 'overlay', skip
        ? `<div class="card"><h2>Skip “${g.name}”?</h2><p>It will be marked as skipped (no points).</p><div class="row"><button class="big-btn" id="oS">Skip</button><button class="big-btn alt" id="oR">Keep going</button></div></div>`
        : `<div class="card"><h2>Paused</h2><p>The timer is stopped.</p><button class="big-btn alt" id="oR">Continue</button><div class="row"><button class="ghost" id="oS">Skip this one</button><button class="ghost" id="oQ">Finish for today</button></div></div>`);
      ov.id = 'ov'; document.body.appendChild(ov);
      $('#oR', ov).onclick = () => { ov.remove(); this.paused = false; this.last = performance.now(); };
      $('#oS', ov).onclick = () => { ov.remove(); this.paused = false; this.end('skipped'); };
      const qb = $('#oQ', ov); if (qb) qb.onclick = () => { ov.remove(); this.paused = false; this.end('skipped', true); };
    },
    end(status, quit) {
      if (this.ended) return; offKeys(); coach.stop();
      this.ended = true; clearInterval(this.loop); this.timers = [];
      try { this.inst && this.inst.stop && this.inst.stop(); } catch (e) { console.error(e); }
      if (this.L) this.L.save();
      this.record(status, Math.round(this.real * SPEED / 1000));
      if (status === 'done') { this.sessionPts += this.got; this.reward(() => (quit ? this.finish() : this.next())); }
      else if (quit) this.finish(); else this.next();
    },
    record(status, sec) {
      const g = this.cur(), d = today(); this.low = status === 'done' && paid(g.id) && !EFFORT[g.id].test(this.L, this.L.x);
      this.slow = status === 'done' && !this.low ? tooSlow(g.id, this.L.x) : null;
      const times = {}; if (status === 'done' && !this.low) { if (g.id === 'schulte') this.L.x.laps.forEach(l => (times[l.k] = times[l.k] || []).push(l.sec)); if (g.id === 'rotate') times.rotate3d = [this.L.x.avg]; }
      const timed = Object.keys(times).length > 0; if (timed) SP.add(times); if (this.slow) this.low = true;
      if (g.id === 'schulte' && timed) this.score += ` · best ${Math.min(...this.L.x.laps.map(l => l.sec))} s`;
      d.games[g.id] = { status, low: this.low || undefined, sec, level: St.levels[g.id] || 1, summary: this.score || '', at: Date.now() };
      const win = status === 'done' && paid(g.id) && !this.low; this.old = win && !!passed()[g.id]; if (win) passed()[g.id] = 1; this.got = win ? owed() : 0; d.games[g.id].pts = this.got; d.games[g.id].win = win || undefined;   // at most 17 points a day
      save();
      if (status === 'done') KX.submit(APP, { points: this.got, correct: 1, total: 1, detail: { game: g.name, level: St.levels[g.id] || 1, minutes: Math.round(sec / 60), summary: `${this.score || ''}${this.slow ? ' · slower than the target, no points' : this.low ? ' · too few right answers, no points' : win ? this.old ? ' · passed again' : ` · passed, ${nPass()} today${nPass() < OPEN ? ` (points open at ${OPEN})` : ''}` : ''}`, ...(paid(g.id) ? { pass: win ? 1 : 0, passes: nPass() } : {}), ...(timed ? { times } : {}) } });
    },
    reward(then) {
      const g = this.cur();
      const ov = mk('div', 'overlay', `<div class="card reward"><div class="ie">${g.emoji}</div><h2>${g.name}</h2><div class="plus">${this.got ? `+${this.got} points` : !paid(g.id) ? "Warm-up done" : this.low ? "Not passed yet" : this.old ? "Passed again" : nPass() < OPEN ? `Passed · ${nPass()} of ${OPEN}` : "Passed"}</div>${this.slow ? `<p>${this.slow} Try again: reach it and the exercise is passed.</p>` : this.low ? `<p>To pass, ${EFFORT[g.id].need}. You can try again.</p>` : paid(g.id) ? `<p>${gate()}</p>` : ""}${coach.has(g.id) ? `<p><b>Coach Jill:</b> ${coach.end(!this.low)}</p>` : ''}<p class="small">${this.score || ''}</p>${this.low ? `<button class="big-btn" id="oT">Try again</button> <button class="ghost" id="oN">Next</button>` : `<button class="big-btn" id="oN">Next</button>`}</div>`);
      document.body.appendChild(ov); good(); setTimeout(() => beep(1175, 0.12), 120);
      const go = () => { if (!ov.isConnected) return; ov.remove(); then(); };
      $('#oN', ov).onclick = go; if (this.low) { $('#oT', ov).onclick = () => { ov.remove(); this.begin(); }; $('#oT', ov).focus(); } else { $('#oN', ov).focus(); setTimeout(go, 4000); }
    },
    /** One game again, from the home page or the results. */
    solo(id) { this.i = Math.max(0, GAMES.findIndex(g => g.id === id)); this.sessionPts = 0; this.one = ALL.find(g => g.id === id); show('run'); this.intro(); },
    next() { if (this.one) return this.finish(); this.i++; if (this.i >= GAMES.length) this.finish(); else this.intro(); },
    finish() {
      clearInterval(this.loop); this.ended = true; this.one = false; coach.stop(); KXVoice.stop();
      const d = today();
      if (GAMES.every(g => d.games[g.id]) && GAMES.some(g => d.games[g.id].status === 'done')) d.finished = true;
      save(); results(true);
    },
  };

  /* ================= screens ================= */
  function show(n) { ['home', 'run', 'results'].forEach(x => { $('#' + x).hidden = x !== n; }); document.body.classList.toggle('training', n === 'run'); window.scrollTo(0, 0); }
  function home() {
    show('home');
    const d = St.days[day()] || { games: {} };
    const nextI = GAMES.findIndex(g => !d.games[g.id]);
    const started = Object.keys(d.games).length > 0;
    const sc = ALL.filter(g => paid(g.id)), avg = sc.reduce((s, g) => s + (St.levels[g.id] || 1), 0) / sc.length;
    const rank = avg < 3 ? 'Beginner' : avg < 5 ? 'Developing' : avg < 7 ? 'Skilled' : avg < 9 ? 'Advanced' : avg < 11 ? 'Expert' : 'Master';
    const row = (g, extra) => { const r = d.games[g.id], lv = St.levels[g.id] || 1, i = GAMES.indexOf(g), st = extra ? `<button class="ghost" data-again="${g.id}">Train</button>` : !r ? `<span class="todo">${g.minutes} min</span>` : r.status !== 'done' ? '<span class="todo">Skipped</span>' : r.low ? `<button class="ghost" data-again="${g.id}">Try again</button>` : `<span class="ok">${paid(g.id) ? 'Passed' : 'Done'}${r.pts ? ` +${r.pts}` : ''}</span>`;
      return `<li class="pi${!extra && i === nextI ? ' next' : ''}"><span class="pe">${g.emoji}</span><div class="pb"><b>${g.name}</b><span>${g.desc}</span>${!extra && speedLine(g.id) ? `<span class="spd">${speedLine(g.id)}</span>` : ''}</div><div class="lv" aria-label="Level ${lv} of ${MAXL}"><b>${lv}</b><i>${Array.from({ length: MAXL }, (_, k) => `<u class="${k < lv ? 'f' : ''}"></u>`).join('')}</i></div><div class="ps">${st}</div></li>`; };
    $('#home').innerHTML = `<div class="home">
      <header class="hd"><div><h1>雅格右脑开发</h1><p class="sub">${TOTAL_MIN} minutes: seven exercises for space, visual memory, attention and patterns. Pass ${OPEN} different exercises for the first ${OPEN * PTS} points, then ${PTS} more for each new one, up to ${KX.dailyMax(APP)} a day.</p>
        <p class="gate"><b>Today:</b> ${gate()}</p>
        ${SPEED > 1 ? `<div class="fast">Fast test mode: games are ${SPEED}× shorter</div>` : ''}
        <div class="act">${d.finished ? `<button class="big-btn alt" id="again">Train again</button><span class="donebar">Today's training is complete.</span>` : started && nextI >= 0 ? `<button class="big-btn" id="cont">Continue: ${GAMES[nextI].name}</button><button class="ghost" id="again">Start over</button>` : `<button class="big-btn" id="again">Start today's training</button>`}</div></div>
        <div class="prof"><h2>Your profile</h2>${PROFILE.map(([n, ids]) => { const v = ids.reduce((t, x) => t + (St.levels[x] || 1), 0) / ids.length; return `<div class="pr"><span>${n}</span><i><u style="width:${v / MAXL * 100}%"></u></i><b>${v.toFixed(1)}</b></div>`; }).join('')}<p>${rank}, level ${avg.toFixed(1)} of ${MAXL}. ${streak()} day${streak() === 1 ? '' : 's'} in a row, ${Object.values(St.days).filter(x => x.finished).length} completed.</p></div></header>
      <h2>Today</h2><ol class="plan">${GAMES.map(g => row(g)).join('')}</ol>
      <h2>Not in today's plan</h2><ul class="plan">${ALL.filter(g => !GAMES.includes(g)).map(g => row(g, true)).join('')}</ul>
      <label class="tog"><input type="checkbox" id="vo" ${St.voice ? 'checked' : ''}> Read the instructions aloud</label>
      <details class="notes"><summary>How it works</summary><ul>
        <li>Box Breathing, Schulte Table and Mental Rotation come every day. The other four take turns, so every exercise comes back every few days.</li>
        <li>Two right answers in a row move you up a level, two wrong ones move you down. Your level is saved.</li>
        <li>The exercises come from the tasks psychologists use to measure spatial and visual thinking: turning solids in the mind, folding paper, block paths, N-back, change detection, broken pictures and pattern matrices. You get better at the kind of thinking you practise.</li>
        <li>An exercise is passed when its timer has run out and you reached its goal. One exercise alone earns no points: pass ${OPEN} different ones. The same exercise counts once a day. You can train again any time, up to ${KX.dailyMax(APP)} points a day.</li>
        <li>Schulte Table and Mental Rotation have a time target. It starts from the average of your three best times and gets 5% faster every Monday from 4 January 2027. Slower than the target = no points, but you can try again as often as you like.</li>
        <li>To pass: ${ALL.filter(g => paid(g.id)).map(g => `<b>${g.name}</b>: ${EFFORT[g.id].need}`).join('; ')}.</li></ul></details>
    </div>`;
    again($('#home'));
    $('#again').onclick = () => { const t = today(); t.games = {}; t.finished = false; save(); R.start(0); };
    const c = $('#cont'); if (c) c.onclick = () => R.start(nextI);
    $('#vo').onchange = e => { St.voice = e.target.checked; save(); if (!St.voice) KXVoice.stop(); };
  }
  const again = el => el.querySelectorAll('[data-again]').forEach(b => { b.onclick = () => R.solo(b.dataset.again); });
  function results(fresh) {
    show('results');
    const d = today();
    const list = ALL.filter(g => GAMES.includes(g) || d.games[g.id]).sort((a, b) => (GAMES.indexOf(a) + 1 || 99) - (GAMES.indexOf(b) + 1 || 99)), done = list.filter(g => d.games[g.id] && d.games[g.id].status === 'done');
    $('#results').innerHTML = `<div class="home"><h1>${d.finished ? 'Training complete' : 'That is all for now'}</h1>
      <div class="ptsbig">+${fresh ? R.sessionPts : done.reduce((t, g) => t + (d.games[g.id].pts != null ? d.games[g.id].pts : PTS), 0)} <small>points ${fresh ? 'this session' : 'today'}</small></div><p class="gate">${gate()}</p>
      <ul class="plan">${list.map(g => { const r = d.games[g.id]; return `<li class="pi res"><span class="pe">${g.emoji}</span><div class="pb"><b>${g.name}</b><span>${r && r.summary ? r.summary : !r ? 'Not played' : r.status === 'skipped' ? 'Skipped' : ''}</span></div><div class="ps">${!r || r.status !== 'done' ? '' : r.low ? `<button class="ghost" data-again="${g.id}">Try again</button>` : `<span class="ok">${paid(g.id) ? 'Passed' : 'Done'}${r.pts ? ' +' + r.pts : ''}</span>`}</div></li>`; }).join('')}</ul>
      <button class="big-btn" id="hm">Back</button></div>`;
    again($('#results')); $('#hm').onclick = home;
  }
  if (!KX.LIVE) window.RBT = { R, St, ALL, GAMES, planFor };
  home();
  SP.load().then(ok => { if (ok && !$('#home').hidden) home(); });
})();
