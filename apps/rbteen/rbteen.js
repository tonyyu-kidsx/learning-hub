'use strict';
/* 雅格右脑开发 — right-brain training for a teenager (Jacob, 15). Same idea and scoring as 孔明右脑开发:
 * a daily session of timed games, every game really played = 3 points (EFFORT below; Box Breathing is a warm-up without points). Each game has its own level (1–12) that goes up
 * after 2 right answers in a row and down after 2 wrong ones, and is remembered, so training starts easy and gets harder.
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
  const EFFORT = {
    flash: { need: 'answer at least 5 rows and get 2 or more right', test: L => L.right + L.wrong >= 5 && L.right >= 2 },
    schulte: { need: 'finish at least 1 whole table with no more than 8 wrong taps', test: (L, x) => (x.tables || 0) >= 1 },
    nback: { need: 'spot at least half of the matches, with no more false alarms than matches found', test: (L, x) => x.hits > 0 && x.hits >= x.misses && x.falses <= x.hits },
    rotate: { need: 'answer at least 8 shapes and get 60% or more right', test: L => L.right + L.wrong >= 8 && L.right / (L.right + L.wrong) >= 0.6 },
    anzan: { need: 'answer at least 3 sums and get 2 or more right', test: L => L.right + L.wrong >= 3 && L.right >= 2 },
    corsi: { need: 'try at least 3 paths and get 2 or more right', test: L => L.right + L.wrong >= 3 && L.right >= 2 },
  };
  const paid = id => !!EFFORT[id];

  /* Speed targets (common/speed.js): Schulte Table and Mental Rotation also have a time to reach, a little faster every week. */
  const SP = KXSpeed.make(APP);
  const sizeOf = lv => lv >= 10 ? '7×7 A' : lv <= 3 ? '5×5' : lv <= 7 ? '6×6' : '7×7';
  const speedKey = id => id === 'schulte' ? sizeOf(St.levels.schulte || 1) : id === 'rotate' ? 'rotate' : null;
  /** One line about today's time for the child, or ''. */
  function speedLine(id) {
    const k = speedKey(id); if (!k) return ''; const t = SP.target(k), n = SP.next(k), what = id === 'schulte' ? `one ${k.replace(' A', ' (numbers and letters)')} table in` : 'an average answer time of';
    return t ? `⏱ Today's target: ${what} <b>${t} s</b> or less. From ${n.day}: ${n.sec} s.` : `⏱ No time target yet: your first three ${id === 'schulte' ? `${k.replace(' A', ' (numbers and letters)')} tables` : 'games'} set it.`;
  }
  /** null = reached (or no target yet), otherwise why not. */
  function tooSlow(id, x) {
    if (id === 'schulte') { const a = x.laps || [], judged = a.filter(l => l.t); return !judged.length || judged.length < a.length || judged.some(l => l.sec <= l.t) ? null : `Your best table took ${Math.min(...judged.map(l => l.sec))} s. Today's target is ${judged[judged.length - 1].t} s.`; }
    if (id === 'rotate') { const t = x.t; return !t || x.avg <= t ? null : `Your average answer took ${x.avg} s. Today's target is ${t} s.`; }
    return null;
  }

  /* ================= games ================= */
  // api: after(ms, fn) runs on the game clock (paused when the game is paused); score(summary); level badge set via setLevel
  const GAMES = [
    {
      id: 'breathe', emoji: '🫁', name: 'Box Breathing', minutes: 2, color: '#5b8def',
      desc: 'Calm, steady breathing to focus the mind before training.',
      say: 'Box breathing. Breathe in, hold, breathe out, hold — each for the same count. Follow the square and keep your shoulders relaxed.',
      start(stage, api, L) {
        const count = Math.min(7, 3 + Math.ceil(L.level / 3));   // 4 s at level 1 … 7 s at level 10+
        stage.innerHTML = `<div class="breathe"><div class="box"><div class="dot" id="bd"></div></div><div class="phase" id="ph">Breathe in</div><div class="small">${count} seconds each side · <span id="cyc">0</span> boxes</div></div>`;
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
        return { stop() { if (cycles >= 4) L.ok(), L.ok(); api.score(`${cycles} calm boxes · ${count}-second count`); } };
      },
    },
    {
      id: 'flash', emoji: '⚡', name: 'Flash Memory', minutes: 3, color: '#f0a020',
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
      id: 'schulte', emoji: '🔢', name: 'Schulte Table', minutes: 3, color: '#2fae7a',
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
      id: 'nback', emoji: '🧩', name: 'N-Back', minutes: 4, color: '#8a5cf6',
      desc: 'A square lights up on a 3×3 grid. Press MATCH when it is in the same place as N steps ago.',
      say: 'N-back. Squares light up one after another. Press Match, or the space bar, when the square is in the same place as the one N steps back. N grows as you get better.',
      start(stage, api, L) {
        let hist = [], pressed = false, hits = 0, misses = 0, falses = 0, trial = 0, blockRight = 0, blockTotal = 0;
        const N = () => 1 + Math.floor((L.level - 1) / 3);          // 1-back … 4-back
        const gap = () => Math.max(1600, 2800 - (L.level - 1) % 3 * 400);
        stage.innerHTML = `<div class="center"><div class="lvl" id="lv"></div><div class="nb" id="nb">${'<div></div>'.repeat(9)}</div><button class="big-btn" id="m">MATCH (space)</button><div class="fb" id="fb"></div></div>`;
        const cells = [...$('#nb', stage).children];
        const press = () => { if (pressed || hist.length <= N()) return; pressed = true; $('#m', stage).classList.add('on'); };
        $('#m', stage).onclick = press;
        const key = e => { if (e.code === 'Space') { e.preventDefault(); press(); } };
        document.addEventListener('keydown', key);
        const tick = () => {
          // judge the previous square
          if (hist.length > N()) {
            const was = hist[hist.length - 1] === hist[hist.length - 1 - N()];
            const right = was === pressed;
            if (was && pressed) hits++; else if (was) misses++; else if (pressed) falses++;
            blockTotal++; if (right) blockRight++;
            const fb = $('#fb', stage);
            fb.textContent = was ? (pressed ? '✓ match spotted' : '✗ that was a match') : (pressed ? '✗ not a match' : '');
            fb.className = 'fb ' + (right ? 'good' : 'bad');
            if (blockTotal >= 10) {   // every 10 judged squares: ≥ 85% → up, < 60% → down
              const pct = blockRight / blockTotal;
              if (pct >= 0.85) { L.ok(); L.ok(); } else if (pct < 0.6) { L.no(); L.no(); }
              blockRight = blockTotal = 0; hist = hist.slice(-1);
            }
          }
          pressed = false; $('#m', stage).classList.remove('on');
          const n = N();
          // about 30% matches
          const pos = hist.length >= n && Math.random() < 0.3 ? hist[hist.length - n] : rand(9);
          hist.push(pos); trial++;
          $('#lv', stage).textContent = `Level ${L.level} · ${n}-back · is it where it was ${n} step${n > 1 ? 's' : ''} ago?`;
          cells.forEach((c, i) => c.classList.toggle('on', i === pos));
          api.after(500, () => cells.forEach(c => c.classList.remove('on')));
          api.after(gap(), tick);
        };
        tick();
        return { stop() { document.removeEventListener('keydown', key); L.x = { hits, misses, falses }; api.score(`${L.summary().split(' · ')[0]} · ${hits} matches found, ${misses} missed, ${falses} false alarms`); } };
      },
    },
    {
      id: 'rotate', emoji: '🔄', name: 'Mental Rotation', minutes: 3, color: '#e0567a',
      desc: 'Is the second shape the same shape turned around, or its mirror image?',
      say: 'Mental rotation. Turn the second shape in your mind. Is it the same shape rotated, or a mirror image? Answer with the buttons or the S and M keys.',
      start(stage, api, L) {
        const makeShape = n => {   // random connected polyomino
          const cells = [[0, 0]]; const has = (x, y) => cells.some(c => c[0] === x && c[1] === y);
          while (cells.length < n) { const [x, y] = cells[rand(cells.length)]; const [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]][rand(4)]; if (!has(x + dx, y + dy)) cells.push([x + dx, y + dy]); }
          return cells;
        };
        const rot = (c, k) => c.map(([x, y]) => { for (let i = 0; i < k; i++) [x, y] = [-y, x]; return [x, y]; });
        const mir = c => c.map(([x, y]) => [-x, y]);
        const norm = c => { const mx = Math.min(...c.map(p => p[0])), my = Math.min(...c.map(p => p[1])); return c.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
        const same = (a, b) => JSON.stringify(norm(a)) === JSON.stringify(norm(b));
        const svg = (c, color) => { const n = norm(c); const w = Math.max(...n.map(p => p[0])) + 1, h = Math.max(...n.map(p => p[1])) + 1; const s = 30;
          return `<svg viewBox="-4 -4 ${w * s + 8} ${h * s + 8}" width="${Math.min(260, (w * s + 8) * 1.2)}" role="img" aria-label="shape">${n.map(([x, y]) => `<rect x="${x * s}" y="${y * s}" width="${s - 2}" height="${s - 2}" rx="4" fill="${color}"/>`).join('')}</svg>`; };
        let answer = null, t0 = 0, keyH = null; const took = [], goal = SP.target('rotate');
        const round = () => {
          const n = 4 + Math.floor(L.level / 2);                   // 4 … 10 squares
          let a = makeShape(n); let tries = 0;
          const chiral = c => [0, 1, 2, 3].every(k => !same(rot(c, k), mir(c)));   // its mirror image is not just a rotation of it
          while (!chiral(a) && tries++ < 200) a = makeShape(n);
          const mirror = Math.random() < 0.5;
          const b = rot(mirror ? mir(a) : a, 1 + rand(3));
          answer = mirror ? 'mirror' : 'same'; t0 = api.now();
          const limit = Math.max(3, 12 - L.level);                  // seconds to answer
          stage.innerHTML = `<div class="center"><div class="lvl">Level ${L.level} · ${n} squares · ${limit}s${goal ? ` · average so far ${took.length ? (took.reduce((x, y) => x + y, 0) / took.length).toFixed(1) : '–'} s, target ${goal} s` : ''}</div><div class="shapes"><div>${svg(a, '#e0567a')}</div><div>${svg(b, '#4f6bd8')}</div></div>
            <div class="row"><button class="big-btn" id="s">Same (S)</button><button class="big-btn alt" id="m">Mirror (M)</button></div><div class="fb" id="fb"></div></div>`;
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
      id: 'anzan', emoji: '🧮', name: 'Flash Anzan', minutes: 3, color: '#d9822b',
      desc: 'Numbers flash one after another. Add them up in your head.',
      say: 'Flash anzan. Numbers flash one at a time. Add them up in your head — picture an abacus if it helps — then type the total.',
      start(stage, api, L) {
        const round = () => {
          const k = 3 + Math.floor(L.level / 2);                                 // 3 … 9 numbers
          const digits = L.level <= 4 ? 1 : L.level <= 9 ? 2 : 3;
          const ms = Math.max(350, 1100 - L.level * 60);
          const lo = digits === 1 ? 1 : 10 ** (digits - 1), hi = 10 ** digits - 1;
          const nums = Array.from({ length: k }, () => lo + rand(hi - lo + 1));
          stage.innerHTML = `<div class="center"><div class="lvl">Level ${L.level} · ${k} numbers · ${digits} digit${digits > 1 ? 's' : ''}</div><div class="anzan" id="az"></div></div>`;
          const az = $('#az', stage);
          nums.forEach((n, i) => {
            api.after(400 + i * ms, () => { az.textContent = n; az.classList.remove('blink'); void az.offsetWidth; az.classList.add('blink'); });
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
      id: 'corsi', emoji: '🟦', name: 'Block Path', minutes: 3, color: '#1f9bb4',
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
  ];
  const TOTAL_MIN = GAMES.reduce((s, g) => s + g.minutes, 0);

  /* ================= session runner ================= */
  const R = {
    i: 0, gen: 0, real: 0, last: 0, paused: false, ended: true, timers: [], loop: null, sessionPts: 0, inst: null, L: null, score: '',
    start(from) {
      this.i = from; this.sessionPts = 0; this.one = false; show('run');
      // Warm-up: 3½ minutes of calm, original music before the games (once a day; after that it can be skipped).
      const t = today();
      KXMusic.session($('#run'), {
        minutes: 3.5, style: 'teen', kick: 'Warm-up · Focus music · 3½ minutes', title: '🎧 Focus Music',
        sub: 'Phone away, sit tall, and just listen. Let your mind slow down and make pictures with the sound. The games start when the music ends.',
        lines: ['Drop your shoulders. Unclench your jaw.', 'Breathe in for 4… and out for 6.', 'Notice the low notes, then the high bells.',
          'Picture a wide, calm ocean at night.', 'Let one image grow clearer: a place you love.', 'Thoughts can come and go — bring your attention back to the music.',
          'Your mind is clear and switched on.', 'Ready. The first game is next.'],
        canSkip: !!t.music, skipText: '⏭ Skip music (already heard today)', nextText: 'Start the games ▸',
        onDone: () => { t.music = true; save(); this.intro(); },
      });
    },
    intro() {
      const g = GAMES[this.i]; const lv = St.levels[g.id] || 1;
      $('#run').innerHTML = `<div class="intro" style="--c:${g.color}"><div class="small">Game ${this.i + 1} of ${GAMES.length}</div><div class="ie">${g.emoji}</div><h2>${g.name}</h2>
        <div class="lvlpill">Your level: ${lv} / ${MAXL}</div><p>${g.say}</p><p class="small">⏱ ${g.minutes} minutes · ${paid(g.id) ? `⭐ +${PTS} points: ${EFFORT[g.id].need}` : "Warm-up, no points"}</p>${speedLine(g.id) ? `<p class="spd">${speedLine(g.id)}</p>` : ""}
        <button class="big-btn" id="go">Start ▶</button>
        <div class="row"><button class="ghost" id="hear">🔊 Hear it</button><button class="ghost" id="skip">⏭ Skip this game</button><button class="ghost" id="quit">🏁 Finish for today</button></div></div>`;
      speak(g.say);
      $('#go').onclick = () => this.begin();
      $('#hear').onclick = () => KXVoice.speak(g.say, { lang: 'en-US' });
      $('#skip').onclick = () => { KXVoice.stop(); this.record('skipped', 0); this.next(); };
      $('#quit').onclick = () => { KXVoice.stop(); this.finish(); };
      $('#go').focus();
    },
    begin() {
      KXVoice.stop();
      const g = GAMES[this.i];
      this.gen++; this.real = 0; this.timers = []; this.paused = false; this.ended = false; this.score = '';
      this.dur = g.minutes * 60000;
      $('#run').innerHTML = `<div class="top" style="--c:${g.color}"><b>${g.emoji} ${g.name}</b><div class="dots">${GAMES.map((x, k) => `<i class="${k < this.i ? 'past' : k === this.i ? 'cur' : ''}"></i>`).join('')}</div>
        <span class="clock" id="clock">${fmt(this.dur)}</span><div class="pbar"><div id="pf"></div></div><button class="tb" id="pause">⏸ Pause</button><button class="tb" id="skipG">⏭ Skip</button></div><div class="stage" id="stage"></div>`;
      $('#pause').onclick = () => this.pause(); $('#skipG').onclick = () => this.pause(true);
      this.last = performance.now(); clearInterval(this.loop); this.loop = setInterval(() => this.tick(), 50);
      this.L = Level(g.id);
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
      this.paused = true; KXVoice.stop();
      const g = GAMES[this.i];
      const ov = mk('div', 'overlay', skip
        ? `<div class="card"><h2>Skip “${g.name}”?</h2><p>It will be marked as skipped (no points).</p><div class="row"><button class="big-btn" id="oS">Skip</button><button class="big-btn alt" id="oR">Keep going</button></div></div>`
        : `<div class="card"><h2>⏸ Paused</h2><p>The timer is stopped.</p><button class="big-btn alt" id="oR">▶ Continue</button><div class="row"><button class="ghost" id="oS">⏭ Skip this game</button><button class="ghost" id="oQ">🏁 Finish for today</button></div></div>`);
      ov.id = 'ov'; document.body.appendChild(ov);
      $('#oR', ov).onclick = () => { ov.remove(); this.paused = false; this.last = performance.now(); };
      $('#oS', ov).onclick = () => { ov.remove(); this.paused = false; this.end('skipped'); };
      const qb = $('#oQ', ov); if (qb) qb.onclick = () => { ov.remove(); this.paused = false; this.end('skipped', true); };
    },
    end(status, quit) {
      if (this.ended) return;
      this.ended = true; clearInterval(this.loop); this.timers = [];
      try { this.inst && this.inst.stop && this.inst.stop(); } catch (e) { console.error(e); }
      if (this.L) this.L.save();
      this.record(status, Math.round(this.real * SPEED / 1000));
      if (status === 'done') { this.sessionPts += this.got; this.reward(() => (quit ? this.finish() : this.next())); }
      else if (quit) this.finish(); else this.next();
    },
    record(status, sec) {
      const g = GAMES[this.i], d = today(); this.low = status === 'done' && paid(g.id) && !EFFORT[g.id].test(this.L, this.L.x);
      this.slow = status === 'done' && !this.low ? tooSlow(g.id, this.L.x) : null;
      const times = {}; if (status === 'done' && !this.low) { if (g.id === 'schulte') this.L.x.laps.forEach(l => (times[l.k] = times[l.k] || []).push(l.sec)); if (g.id === 'rotate') times.rotate = [this.L.x.avg]; }
      const timed = Object.keys(times).length > 0; if (timed) SP.add(times); if (this.slow) this.low = true;
      if (g.id === 'schulte' && timed) this.score += ` · best ${Math.min(...this.L.x.laps.map(l => l.sec))} s`;
      d.games[g.id] = { status, low: this.low || undefined, sec, level: St.levels[g.id] || 1, summary: this.score || '', at: Date.now() };
      this.got = status === 'done' && paid(g.id) && !this.low ? Math.min(PTS, KX.capLeft(APP)) : 0; d.games[g.id].pts = this.got;   // at most 17 points a day
      save();
      if (status === 'done') KX.submit(APP, { points: this.got, correct: 1, total: 1, detail: { game: g.name, level: St.levels[g.id] || 1, minutes: Math.round(sec / 60), summary: `${this.score || ''}${this.slow ? ' · slower than the target, no points' : this.low ? ' · too few right answers, no points' : ''}`, ...(timed ? { times } : {}) } });
    },
    reward(then) {
      const g = GAMES[this.i];
      const ov = mk('div', 'overlay', `<div class="card reward"><div class="ie">⭐</div><h2>${g.name} done!</h2><div class="plus">${this.got ? `+${this.got} points` : !paid(g.id) ? "Warm-up done" : this.low ? "No points this time" : "Daily limit reached — no more points today"}</div>${this.slow ? `<p>${this.slow} Try again: reach it and you earn ⭐ ${PTS} points.</p>` : this.low ? `<p>To earn points, ${EFFORT[g.id].need}. You can try again.</p>` : ""}<p class="small">${this.score || ''}</p>${this.low ? `<button class="big-btn" id="oT">🔁 Try again</button> <button class="ghost" id="oN">Next ▶</button>` : `<button class="big-btn" id="oN">Next ▶</button>`}</div>`);
      document.body.appendChild(ov); good(); setTimeout(() => beep(1175, 0.12), 120);
      if (this.low) $('.ie', ov).textContent = '💪';
      const go = () => { if (!ov.isConnected) return; ov.remove(); then(); };
      $('#oN', ov).onclick = go; if (this.low) { $('#oT', ov).onclick = () => { ov.remove(); this.begin(); }; $('#oT', ov).focus(); } else { $('#oN', ov).focus(); setTimeout(go, 4000); }
    },
    /** One game again, from the home page or the results. */
    solo(i) { this.i = i; this.sessionPts = 0; this.one = true; show('run'); this.intro(); },
    next() { if (this.one) return this.finish(); this.i++; if (this.i >= GAMES.length) this.finish(); else this.intro(); },
    finish() {
      clearInterval(this.loop); this.ended = true; this.one = false; KXVoice.stop();
      const d = today();
      if (GAMES.every(g => d.games[g.id]) && GAMES.some(g => d.games[g.id].status === 'done')) d.finished = true;
      save(); results(true);
    },
  };

  /* ================= screens ================= */
  function show(n) { ['home', 'run', 'results'].forEach(x => { $('#' + x).hidden = x !== n; }); window.scrollTo(0, 0); }
  function home() {
    show('home');
    const d = St.days[day()] || { games: {} };
    const nextI = GAMES.findIndex(g => !d.games[g.id]);
    const started = Object.keys(d.games).length > 0;
    const avg = GAMES.reduce((s, g) => s + (St.levels[g.id] || 1), 0) / GAMES.length;
    const rank = avg < 3 ? 'Beginner' : avg < 5 ? 'Developing' : avg < 7 ? 'Skilled' : avg < 9 ? 'Advanced' : avg < 11 ? 'Expert' : 'Master';
    $('#home').innerHTML = `<div class="home">
      <h1>🧠 雅格右脑开发</h1>
      <p class="sub">Right-brain training · ${TOTAL_MIN} minutes a day · memory, speed, visualisation and focus.<br><b>Every game you really play = ⭐ ${PTS} points, up to ${KX.dailyMax(APP)} a day.</b> Letting the clock run or pressing at random earns nothing; Box Breathing is a warm-up without points. Each game gets harder as you improve.</p>
      ${SPEED > 1 ? `<div class="fast">⚡ Fast test mode: games are ${SPEED}× shorter</div>` : ''}
      <div class="stats"><div class="stat"><b>🔥 ${streak()}</b><span>day streak</span></div><div class="stat"><b>${avg.toFixed(1)}</b><span>average level · ${rank}</span></div>
        <div class="stat"><b>${Object.values(St.days).filter(x => x.finished).length}</b><span>days completed</span></div></div>
      <div class="act">${d.finished ? `<div class="donebar">🎉 Today's training is complete.</div><button class="big-btn alt" id="again">🔁 Train again</button>`
        : started && nextI >= 0 ? `<button class="big-btn" id="cont">▶ Continue (game ${nextI + 1})</button> <button class="ghost" id="again">Start over</button>`
        : `<button class="big-btn" id="again">▶ Start today's training</button>`}</div>
      <h3>Today's games</h3>
      <div class="plan">${GAMES.map((g, i) => { const r = d.games[g.id]; const lv = St.levels[g.id] || 1;
        return `<div class="pi" style="--c:${g.color}"><span class="pe">${g.emoji}</span><div class="pb"><b>${i + 1}. ${g.name}</b><span>${g.desc}</span>${speedLine(g.id) ? `<span class="spd">${speedLine(g.id)}</span>` : ''}
          <div class="meter" title="Level ${lv} of ${MAXL}"><i style="width:${lv / MAXL * 100}%"></i></div></div><div class="pm">Level ${lv}<br><small>${g.minutes} min · ${paid(g.id) ? `⭐${PTS}` : 'warm-up'}</small></div><div class="ps">${!r ? '' : r.status === 'done' ? (r.low ? `<button class="ghost" data-again="${i}">🔁 Try again</button>` : '✅') : '⏭'}</div></div>`; }).join('')}</div>
      <label class="tog"><input type="checkbox" id="vo" ${St.voice ? 'checked' : ''}> 🔊 Read the instructions aloud</label>
      <details class="notes"><summary>How the levels work</summary><ul>
        <li>Every game starts at level 1. Two right answers in a row move you up a level; two wrong answers in a row move you down. Your level is saved, so tomorrow starts where you finished.</li>
        <li>Flash Memory: more digits, shorter flashes. Schulte Table: bigger grids, tighter targets, then numbers and letters mixed. N-Back: from 1-back up to 4-back, faster. Mental Rotation: bigger shapes, less time. Flash Anzan: more and longer numbers, flashed faster. Block Path: longer paths, then backwards.</li>
        <li>A game counts as finished when its timer runs out (⏸ pauses the timer). Skipped games earn no points. Playing again earns points again, up to ${KX.dailyMax(APP)} points a day.</li>
        <li>Schulte Table and Mental Rotation have a time target. It starts from the average of your three best times and gets 5% faster every Monday from 4 January 2027. Slower than the target = no points, but you can try again as often as you like.</li>
        <li>To earn the ${PTS} points: ${GAMES.filter(g => paid(g.id)).map(g => `<b>${g.name}</b>: ${EFFORT[g.id].need}`).join('; ')}.</li></ul></details>
    </div>`;
    again($('#home'));
    $('#again').onclick = () => { const t = today(); t.games = {}; t.finished = false; save(); R.start(0); };
    const c = $('#cont'); if (c) c.onclick = () => R.start(nextI);
    $('#vo').onchange = e => { St.voice = e.target.checked; save(); if (!St.voice) KXVoice.stop(); };
  }
  const again = el => el.querySelectorAll('[data-again]').forEach(b => { b.onclick = () => R.solo(+b.dataset.again); });
  function results(fresh) {
    show('results');
    const d = today();
    const done = GAMES.filter(g => d.games[g.id] && d.games[g.id].status === 'done');
    $('#results').innerHTML = `<div class="home"><div class="ie">${d.finished ? '🏆' : '🌱'}</div><h1>${d.finished ? 'Training complete!' : 'That\'s all for now'}</h1>
      <div class="ptsbig">+${fresh ? R.sessionPts : done.reduce((t, g) => t + (d.games[g.id].pts != null ? d.games[g.id].pts : PTS), 0)} <small>points ${fresh ? 'this session' : 'today'}</small></div>
      <div class="plan">${GAMES.map(g => { const r = d.games[g.id]; return `<div class="pi" style="--c:${g.color}"><span class="pe">${g.emoji}</span><div class="pb"><b>${g.name}</b><span>${r && r.summary ? r.summary : !r ? 'Not played' : r.status === 'skipped' ? 'Skipped' : ''}</span></div><div class="ps">${!r ? '⬜' : r.status === 'done' ? (r.low ? `0 <button class="ghost" data-again="${GAMES.indexOf(g)}">🔁 Try again</button>` : !paid(g.id) ? '✅' : `✅ +${r.pts != null ? r.pts : PTS}`) : '⏭'}</div></div>`; }).join('')}</div>
      <button class="big-btn" id="hm">🏠 Back</button></div>`;
    again($('#results')); $('#hm').onclick = home;
  }
  home();
  SP.load().then(ok => { if (ok && !$('#home').hidden) home(); });
})();
