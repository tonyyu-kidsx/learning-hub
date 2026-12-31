'use strict';
/* 孔明右脑开发 — right-brain training for kids. Plain HTML/CSS/JS, no external deps.
 * Testing: add ?fast=30 to the URL to make every module 30x shorter.
 */
const HUB = KX.requireApp('rightbrain');   // must be logged in to J&J Learning Space
const EN = KX.EN;   // English-only child
const APP_NAME = EN ? KX.appById('rightbrain').name : HUB ? `${HUB.kid.chinese_name || HUB.kid.display_name}右脑开发` : '右脑开发';
document.title = APP_NAME;
const qs = new URLSearchParams(location.search);
const SPEED = qs.has('fast') ? (Number(qs.get('fast')) > 1 ? Number(qs.get('fast')) : 20) : 1;

/* 孔明's speed target in Number Hunt (common/speed.js); the other children play without one. */
const SP = HUB && HUB.kid.username === 'joshuagao' ? KXSpeed.make('rightbrain') : null, TIMED = ['4×4', '5×5'], MAX_WRONG = 8;
const goals = () => SP ? TIMED.map(k => [k, SP.target(k)]).filter(x => x[1]) : [];
const goalText = () => goals().map(([k, t]) => `${k} in <b>${t} s</b>`).join(' or ');
function speedLine(id) { const g = id === 'schulte' ? goals() : []; if (!g.length) return ''; const n = SP.next(g[0][0]); return `Today's target 今天的目标: ${goalText()}. From ${n.day}: ${g.map(([k]) => `${k} in ${SP.next(k).sec} s`).join(', ')}.`; }

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const rand = n => Math.floor(Math.random() * n);
const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (arr, n) => shuffle(arr).slice(0, n);
const fmt = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

const PIC = KXArt.NAMES, pic = (n, o) => KXArt.pic(n, o);   // our own drawings (common/brainart.js)
const PRAISE = ['Awesome!', 'Great job!', 'Sharp eyes!', 'Memory star!', 'Perfect!', 'Super!', 'So smart!'];
const praise = () => PRAISE[rand(PRAISE.length)];

/* ---------------- Storage ---------------- */
const KEY = KX.key('rightbrain-kids-v1');   // separate progress per child
const Store = {
  data: null,
  load() {
    try { this.data = JSON.parse(localStorage.getItem(KEY)); } catch (e) { this.data = null; }
    if (!this.data || !this.data.days) this.data = { days: {}, settings: { voice: true } };
    if (!this.data.settings) this.data.settings = { voice: true };
  },
  save() { localStorage.setItem(KEY, JSON.stringify(this.data)); },
  dayKey(d) { return d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : KX.dayKey(); },   // today = Singapore, server clock
  peekToday() { return this.data.days[this.dayKey()]; },
  today() { const k = this.dayKey(); if (!this.data.days[k]) this.data.days[k] = { modules: {}, finished: false }; return this.data.days[k]; },
  streak() {
    const fin = k => this.data.days[k] && this.data.days[k].finished;
    const d = new Date(); let n = 0;
    if (!fin(this.dayKey(d))) d.setDate(d.getDate() - 1);
    while (fin(this.dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  },
  totalDays() { return Object.values(this.data.days).filter(d => d.finished).length; },
};
Store.load();

/* ---------------- Voice (native Mac voice in the app, Web Speech in a browser) ---------------- */
const Voice = {
  seq: 0, cur: null, webVoice: null,
  native() { return window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.speech; },
  pickWebVoice() {
    if (!('speechSynthesis' in window)) return null;
    const vs = speechSynthesis.getVoices().filter(v => /^en[-_]US/i.test(v.lang));
    const pref = ['Samantha', 'Ava', 'Allison', 'Susan', 'Google US English', 'Microsoft Aria', 'Microsoft Zira'];
    for (const p of pref) { const v = vs.find(x => x.name.includes(p)); if (v) return v; }
    return vs.find(v => v.localService) || vs[0] || null;
  },
  stop() {
    this.seq++; this.cur = null;
    const n = this.native();
    if (n) { try { n.postMessage({ action: 'stop' }); } catch (e) { /* ignore */ } }
    else if ('speechSynthesis' in window) { try { speechSynthesis.cancel(); } catch (e) { /* ignore */ } }
  },
  speak(text, onEnd) {
    this.stop();
    const id = ++this.seq; let fired = false;
    const done = () => { if (fired || id !== this.seq) return; fired = true; if (onEnd) onEnd(); };
    this.cur = { id, done };
    if (!Store.data.settings.voice) { setTimeout(done, 0); return; }
    setTimeout(done, text.split(/\s+/).length * 520 + 2500); // safety net in case "end" never arrives
    const n = this.native();
    if (n) { try { n.postMessage({ action: 'speak', text, id }); } catch (e) { /* ignore */ } return; }
    if (!('speechSynthesis' in window)) return;
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US'; u.rate = 0.9; u.pitch = 1.1;
      this.webVoice = this.webVoice || this.pickWebVoice();
      if (this.webVoice) u.voice = this.webVoice;
      u.onend = done;
      speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  },
};
window.__speechDone = id => { if (Voice.cur && Voice.cur.id === id) Voice.cur.done(); };
if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => { Voice.webVoice = null; };
const speak = (t, onEnd) => Voice.speak(t, onEnd);
const hush = () => { Voice.stop(); coach.stop(); };
/* The coach explains, gives a tip and helps after mistakes (common/brainplus.js). */
const coach = KXBrain.Coach({ who: 'xigua', name: HUB && HUB.kid.username === 'joshuagao' ? '西瓜老师 · Watermelon Teacher' : 'Your coach', on: () => Store.data.settings.voice });

/* ---------------- Sound effects ---------------- */
let actx;
function beep(freq = 660, dur = 0.12, type = 'sine') {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.15, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + dur);
    o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + dur);
  } catch (e) { /* ignore */ }
}
const sfx = {
  good() { coach.heard('ok'); beep(660, 0.1); setTimeout(() => beep(880, 0.15), 100); },
  bad() { coach.heard('no'); beep(200, 0.2, 'triangle'); },
  win() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 0.15), i * 110)); },
  tick() { beep(1200, 0.04); },
};
function toast(text, good = true) {
  const t = document.createElement('div');
  t.className = 'toast ' + (good ? 'good' : 'bad');
  t.textContent = text;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 1400);
}
function shake(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

/* ---------------- Modules ---------------- */
const MODULES = [
  /* 1. Calm breathing — three guided stages (balloon belly · star breathing · rainbow picture breathing) */
  {
    id: 'breathe', name: 'Calm Breathing', emoji: '🫧', minutes: 3, color: '#2f6fb5',
    skill: 'Calm & focus', why: 'Slow breathing calms your body, so your brain is ready to learn and remember.',
    desc: 'Three short breathing exercises with a guide ring: balloon belly, star breathing and rainbow pictures.',
    say: 'Calm breathing. Sit up tall, feet flat on the floor. We will do three short breathing exercises. Follow the ring: breathe in while it fills, hold when it waits, and breathe out slowly while it empties.',
    start(el, api) {
      const STAGES = [
        { id: 'belly', name: 'Balloon belly', icon: '🎈', sec: 50, tip: 'Put one hand on your tummy. Breathe in through your nose and fill your tummy like a balloon. Breathe out slowly through your mouth.',
          pattern: [['in', 4], ['hold', 2], ['out', 6]] },
        { id: 'star', name: 'Star breathing', icon: '', sec: 50, tip: 'Follow the glowing dot around the star. Breathe in as it climbs up a point, breathe out as it slides down.',
          pattern: [['in', 3], ['out', 3]] },
        { id: 'rainbow', name: 'Rainbow pictures', icon: '🌈', sec: 50, tip: 'Close your eyes if you like. Breathe slowly and see the pictures in your mind.',
          pattern: [['in', 4], ['out', 6]],
          pics: ['Breathe in a soft red, like a warm strawberry.', 'Breathe in sunny orange and yellow light.', 'Breathe in fresh green, like a quiet forest.',
                 'Breathe in cool blue, like a calm sea.', 'Breathe in purple, like the evening sky.', 'Your whole body is calm, bright and ready.'] },
      ];
      const WORD = { in: 'Breathe in', hold: 'Hold', out: 'Breathe out' };
      const R = 92, C = 2 * Math.PI * R;
      const starPts = (() => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 42 : 92; p.push([110 + r * Math.cos(a), 110 + r * Math.sin(a)]); } return p; })();
      el.innerHTML = `<div class="cb">
        <div class="cb-stages">${STAGES.map((s, i) => `<div class="cb-st" data-i="${i}"><span>${s.icon}</span><b>${s.name}</b><small>${s.sec} sec</small></div>`).join('')}</div>
        <div class="cb-main">
          <svg class="cb-ring" viewBox="0 0 220 220" aria-hidden="true">
            <circle cx="110" cy="110" r="${R}" class="cb-track"/>
            <circle cx="110" cy="110" r="${R}" class="cb-arc" id="arc" stroke-dasharray="0 ${C}" transform="rotate(-90 110 110)"/>
            <polygon id="star" class="cb-star" points="${starPts.map(p => p.join(',')).join(' ')}"/>
            <circle id="sdot" class="cb-sdot" r="9" cx="110" cy="18"/>
            <circle id="ball" class="cb-ball" cx="110" cy="110" r="46"/>
          </svg>
          <div class="cb-center"><div class="cb-word" id="word">Get ready</div><div class="cb-count" id="cnt"></div></div>
        </div>
        <div class="cb-tip" id="tip"></div>
        <div class="cb-stats"><span id="bn">0 breaths</span><span id="stn"></span></div>
      </div>`;
      const arc = $('#arc', el), ball = $('#ball', el), word = $('#word', el), cnt = $('#cnt', el), tip = $('#tip', el), bn = $('#bn', el), stn = $('#stn', el);
      const star = $('#star', el), sdot = $('#sdot', el);
      let si = 0, breaths = 0, pi = 0, starK = 0, picK = 0, stageEnd = 0, anim = null;
      const setArc = f => arc.setAttribute('stroke-dasharray', `${(f * C).toFixed(1)} ${C}`);
      const animate = (fn, ms) => { const t0 = api.now(); clearInterval(anim); anim = setInterval(() => { const f = Math.min(1, (api.now() - t0) / ms); fn(f); if (f >= 1) clearInterval(anim); }, 40); };
      function stage(i) {
        si = i; pi = 0; const S = STAGES[i];
        stageEnd = api.now() + S.sec * 1000 / SPEED;
        $$('.cb-st', el).forEach((x, k) => { x.classList.toggle('on', k === i); x.classList.toggle('past', k < i); });
        tip.textContent = S.tip; stn.textContent = `Stage ${i + 1} of 3 · ${S.name}`;
        el.querySelector('.cb').dataset.stage = S.id;
        star.style.display = sdot.style.display = S.id === 'star' ? '' : 'none';
        ball.style.display = S.id === 'star' ? 'none' : '';
        api.speak(`${S.name}. ${S.tip}`);
        api.after(S.id === 'belly' ? 9000 : 7000, phase);
      }
      function phase() {
        const S = STAGES[si];
        if (api.now() >= stageEnd && pi % S.pattern.length === 0) {
          if (si + 1 < STAGES.length) { word.textContent = 'Well done'; cnt.textContent = '✓'; sfx.good(); return api.after(1500, () => stage(si + 1)); }
          word.textContent = 'All done'; cnt.textContent = ''; tip.textContent = 'Open your eyes, stretch up high — your brain is ready to play!';
          api.speak('Wonderful. Open your eyes and stretch up high. Your brain is ready to play!');
          return api.after(4000, () => api.done());
        }
        const [kind, sec] = S.pattern[pi % S.pattern.length]; pi++;
        if (kind === 'in' && S.id === 'rainbow' && pi % S.pattern.length === 1) { tip.textContent = S.pics[picK % S.pics.length]; if (picK % 2 === 0) api.speak(S.pics[picK % S.pics.length]); picK++; }
        word.textContent = WORD[kind]; el.querySelector('.cb').dataset.phase = kind;
        beep(kind === 'in' ? 523 : kind === 'out' ? 392 : 440, 0.18);
        let n = 0; const count = () => { n++; cnt.textContent = n <= sec ? String(n) : ''; if (n < sec) api.after(1000, count); }; count();
        const ms = sec * 1000;
        if (S.id === 'star') {
          const a = starPts[(starK + 9) % 10], b = starPts[starK % 10]; starK++;
          animate(f => { sdot.setAttribute('cx', a[0] + (b[0] - a[0]) * f); sdot.setAttribute('cy', a[1] + (b[1] - a[1]) * f); setArc(((starK - 1) % 10 + f) / 10); }, ms);
        } else if (kind === 'in') animate(f => { setArc(f); ball.setAttribute('r', 46 + 30 * f); }, ms);
        else if (kind === 'out') animate(f => { setArc(1 - f); ball.setAttribute('r', 76 - 30 * f); }, ms);
        if (kind === 'out') { breaths++; bn.textContent = plural(breaths, 'slow breath'); }
        api.after(ms, phase);
      }
      stage(0);
      return { stop() { clearInterval(anim); api.score({ summary: `${plural(breaths, 'slow breath')} · ${STAGES.slice(0, si + 1).map(s => s.name).join(', ')}` }); } };
    },
  },

  /* 2. Flash cards */
  {
    id: 'flash', name: 'Flash Cards', emoji: '⚡', minutes: 5, color: '#2f6fb5',
    skill: 'Visual memory', why: 'Remembering pictures in order trains your picture memory — the right brain stores images fast.',
    desc: 'Cards flash by one by one. Remember the order and tap them back!',
    say: 'Flash cards! Pictures will pop up one at a time. Watch carefully and remember the order. Then tap the pictures in the same order. Ready?',
    start(el, api) {
      let len = 3, rounds = 0, correct = 0, best = 0;
      el.innerHTML = `<div class="flash"><div class="hint" id="hint"></div><div class="flash-card" id="card"></div>
        <div class="slots" id="slots"></div><div class="options" id="opts"></div></div>`;
      const hint = $('#hint', el), card = $('#card', el), slots = $('#slots', el), opts = $('#opts', el);
      const upd = () => api.score({ summary: rounds ? `Remembered up to ${plural(best, 'card')}, ${correct}/${rounds} rounds right` : 'No rounds finished yet', best, correct, rounds });
      const round = () => {
        const seq = pick(PIC, len), back = len >= 5 && rounds % 3 === 2;   // sometimes: backwards
        hint.textContent = `Watch ${len} cards. Make a little story with them.`;
        slots.innerHTML = ''; opts.innerHTML = ''; card.style.display = 'flex'; card.innerHTML = ''; card.classList.add('idle');
        let k = 0;
        const show = () => {
          card.classList.remove('idle');
          if (k < seq.length) { card.innerHTML = pic(seq[k]); card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop'); sfx.tick(); k++; api.after(1100, () => { card.innerHTML = ''; api.after(250, show); }); }
          else ask(back ? [...seq].reverse() : seq, back);
        };
        api.after(1500, show);
      };
      const ask = (seq, back) => {
        card.style.display = 'none';
        hint.innerHTML = back ? 'Now tap them <b>backwards</b>: the last card first' : 'Tap the cards in the same order';
        slots.innerHTML = seq.map(() => '<div class="slot"></div>').join('');
        opts.innerHTML = shuffle([...seq, ...pick(PIC.filter(e => !seq.includes(e)), Math.min(4, 12 - seq.length))]).map(e => `<button class="opt" data-n="${e}">${pic(e)}</button>`).join('');
        let pos = 0, locked = false;
        opts.onclick = ev => {
          const b = ev.target.closest('.opt'); if (!b || locked || b.disabled) return;
          if (b.dataset.n === seq[pos]) {
            slots.children[pos].innerHTML = pic(seq[pos]); slots.children[pos].classList.add('ok'); b.disabled = true; pos++; sfx.good();
            if (pos === seq.length) { locked = true; rounds++; correct++; best = Math.max(best, len); toast(praise()); len = Math.min(9, len + 1); upd(); api.after(1500, round); }
          } else {
            locked = true; sfx.bad(); shake(b); rounds++;
            hint.textContent = 'So close! This is the right order';
            seq.forEach((n, i) => { if (i >= pos) { slots.children[i].innerHTML = pic(n); slots.children[i].classList.add('show'); } });
            len = Math.max(2, len - 1); upd(); api.after(3000, round);
          }
        };
      };
      upd(); round();
    },
  },

  /* 3. Photo memory */
  {
    id: 'photo', name: 'Photo Memory', emoji: '📸', minutes: 8, color: '#2f6fb5',
    skill: 'Photographic memory', why: 'Taking a quick ‘photo’ in your mind and recalling details trains your visual memory.',
    desc: 'Snap a picture with your mind, then find where everything was.',
    say: 'Photo memory! Your eyes are a camera. Take a picture of the whole board with your mind. When the pictures hide, tap the box where each one was. Sometimes one picture changes. Find it!',
    start(el, api) {
      const LV = [{ g: 3, n: 3, t: 5000 }, { g: 3, n: 4, t: 5000 }, { g: 4, n: 5, t: 6000 }, { g: 4, n: 6, t: 7000 }, { g: 4, n: 7, t: 8000 }, { g: 5, n: 8, t: 9000 }, { g: 5, n: 10, t: 10000 }];
      let lv = 0, hit = 0, total = 0, rounds = 0, maxLv = 0, perfect = 0;
      el.innerHTML = `<div class="photo" id="ph"><div class="lvl" id="lvl"></div><div class="hint" id="hint"></div>
        <div class="tbar"><div id="tfill"></div></div><div class="pgrid" id="grid"></div></div>`;
      const ph = $('#ph', el), lvl = $('#lvl', el), hint = $('#hint', el), tfill = $('#tfill', el), grid = $('#grid', el);
      const upd = () => api.score({ summary: total ? `Found ${hit}/${total}, ${perfect} perfect rounds, reached level ${maxLv + 1}` : 'No rounds finished yet', hit, total, perfect, maxLevel: maxLv + 1 });
      const round = () => {
        const { g, n, t } = LV[lv]; maxLv = Math.max(maxLv, lv);
        lvl.textContent = `Level ${lv + 1} · ${n} things`;
        const cells = g * g, pos = pick([...Array(cells).keys()], n), items = pick(PIC, n), map = {}, swap = rounds % 3 === 2;
        pos.forEach((p, i) => { map[p] = items[i]; });
        grid.style.setProperty('--g', g); grid.classList.remove('hidden');
        grid.innerHTML = [...Array(cells).keys()].map(c => `<button class="pcell" data-c="${c}">${map[c] ? pic(map[c]) : ''}</button>`).join('');
        grid.onclick = null;
        hint.textContent = 'Click! Take a picture with your mind';
        ph.classList.add('flash-fx'); sfx.tick(); api.after(450, () => ph.classList.remove('flash-fx'));
        const t0 = api.now(); let showing = true;
        const bar = () => { const p = 1 - (api.now() - t0) / t; tfill.style.width = Math.max(0, p * 100) + '%'; if (p > 0 && showing) api.after(100, bar); };
        bar();
        api.after(t, () => { showing = false; tfill.style.width = '0%'; if (swap) changed(items, pos, map); else quiz(items, pos); });
      };
      /** The board goes dark and comes back with one picture different. */
      const changed = (items, pos, map) => {
        const k = rand(pos.length), now = pick(PIC.filter(x => !items.includes(x)), 1)[0]; $$('.pcell', grid).forEach(c => { c.innerHTML = ''; }); grid.classList.add('hidden'); hint.textContent = 'One picture is changing…';
        api.after(1200, () => {
          grid.classList.remove('hidden'); $$('.pcell', grid).forEach((c, i) => { c.innerHTML = i === pos[k] ? pic(now) : map[i] ? pic(map[i]) : ''; }); hint.textContent = 'Which picture is new? Tap it'; let over = false;
          grid.onclick = ev => { const b = ev.target.closest('.pcell'); if (!b || over || !b.innerHTML) return; over = true; const ok = +b.dataset.c === pos[k]; total++; rounds++; grid.children[pos[k]].classList.add('ok'); if (ok) { hit++; sfx.win(); toast('Sharp eyes!'); } else { b.classList.add('bad'); sfx.bad(); hint.innerHTML = `It was here. Before, this box had the <b>${map[pos[k]]}</b>`; } upd(); api.after(ok ? 1500 : 2600, round); };
        });
      };
      const quiz = (items, pos) => {
        $$('.pcell', grid).forEach(c => { c.innerHTML = ''; });
        grid.classList.add('hidden');
        const order = shuffle(items.map((e, i) => ({ e, p: pos[i] })));
        let k = 0, got = 0, busy = false;
        const finish = () => {
          rounds++; hit += got; total += order.length;
          const r = got / order.length;
          if (r === 1) { perfect++; toast('All right! ' + praise()); sfx.win(); lv = Math.min(LV.length - 1, lv + 1); }
          else if (r < 0.5) { toast('That\'s OK, try again!', false); lv = Math.max(0, lv - 1); }
          else toast(`You found ${got} of ${order.length}!`);
          hint.textContent = `You found ${got} of ${order.length}`;
          upd(); grid.classList.remove('hidden'); api.after(2200, round);
        };
        const ask = () => { if (k >= order.length) return finish(); hint.innerHTML = `Where was this? <span class="ask-e">${pic(order[k].e)}</span>`; };
        grid.onclick = ev => {
          const b = ev.target.closest('.pcell'); if (!b || busy || k >= order.length || b.classList.contains('found')) return;
          const want = order[k];
          if (+b.dataset.c === want.p) { b.innerHTML = pic(want.e); b.classList.add('found', 'ok'); got++; sfx.good(); k++; ask(); }
          else {
            sfx.bad(); shake(b); b.classList.add('bad'); busy = true;
            const right = grid.children[want.p]; right.innerHTML = pic(want.e); right.classList.add('found', 'reveal');
            api.after(1000, () => { b.classList.remove('bad'); busy = false; k++; ask(); });
          }
        };
        ask();
      };
      upd(); round();
    },
  },

  /* 4. Schulte table */
  {
    id: 'schulte', name: 'Number Hunt', emoji: '🔢', minutes: 5, color: '#2f6fb5',
    skill: 'Visual speed & attention', why: 'Finding numbers fast trains your eyes to scan wide and keep your focus.',
    desc: 'Scan with your eyes and tap the numbers in order, as fast as you can!',
    say: 'Number hunt! Find the numbers in order. One, two, three, and keep going. Use your eyes to scan the whole board, and tap them as fast as you can!',
    start(el, api) {
      let count = 0; const best = {}, laps = [];
      el.innerHTML = `<div class="schulte"><div class="hint" id="hint"></div>
        <div class="sinfo"><span id="nx"></span><span id="st"></span></div><div class="sgrid" id="grid"></div></div>`;
      const hint = $('#hint', el), nx = $('#nx', el), st = $('#st', el), grid = $('#grid', el);
      const upd = () => api.score({ summary: count ? `Finished ${plural(count, 'board')}. Best: ` + Object.entries(best).map(([k, v]) => `${k} ${v}s`).join(', ') : 'No boards finished yet', count, best, laps });
      const round = () => {
        const n = count < 1 ? 3 : count < 3 ? 4 : 5;
        const nums = shuffle([...Array(n * n)].map((_, i) => i + 1));
        grid.style.setProperty('--g', n);
        grid.innerHTML = nums.map(x => `<button class="scell" data-n="${x}">${x}</button>`).join('');
        hint.textContent = `Look at the middle. Tap 1 to ${n * n} in order, as fast as you can!`;
        let want = 1, running = true, wrong = 0; const t0 = api.now(), key = `${n}×${n}`, goal = SP && TIMED.includes(key) ? SP.target(key) : null;
        if (goal) hint.innerHTML += ` Target: <b>${goal} s</b>`;
        const tickT = () => { if (!running) return; st.textContent = `${((api.now() - t0) / 1000).toFixed(1)}s`; api.after(100, tickT); };
        nx.textContent = 'Find: 1'; tickT();
        grid.onclick = ev => {
          const b = ev.target.closest('.scell'); if (!b || !running || b.classList.contains('hit')) return;
          if (+b.dataset.n === want) {
            b.classList.add('hit'); sfx.tick(); want++; nx.textContent = `Find: ${want}`;
            if (want > n * n) {
              running = false; count++;
              const sec = (api.now() - t0) / 1000, k = `${n}×${n}`, isBest = !best[k] || sec < best[k];
              if (isBest) best[k] = +sec.toFixed(1);
              nx.textContent = 'Done!'; st.textContent = `${sec.toFixed(1)}s`;
              const s1 = Math.round(sec * 10) / 10; laps.push({ k, sec: s1, t: goal, ok: !goal || (s1 <= goal && wrong <= MAX_WRONG), wrong });
              if (goal) toast(s1 <= goal ? (wrong <= MAX_WRONG ? `${s1} seconds! Target reached!` : `${s1} seconds, but ${wrong} wrong taps. At most ${MAX_WRONG}!`) : `${s1} seconds. The target is ${goal}. Faster!`);
              else toast(`${sec.toFixed(1)} seconds! ${isBest ? 'New record!' : praise()}`); sfx.win(); upd();
              api.after(2200, round);
            }
          } else { wrong++; sfx.bad(); shake(b); }
        };
      };
      upd(); round();
    },
  },

  /* 5. Match pairs & spot the difference */
  {
    id: 'match', name: 'Shape Lab', emoji: '', minutes: 6, color: '#2f6fb5',
    skill: 'Shapes & space', why: 'Mirrors, shadows and solid blocks train the part of thinking that turns and builds things in the mind.',
    desc: 'Five puzzles: finish the mirror, find the shadow, count the blocks, spot the odd one, match the pairs.',
    say: 'Welcome to the shape lab! There are five kinds of puzzles. Finish the other half of a mirror picture. Find the right shadow. Count the blocks, even the hidden ones. Spot the one that looks the other way. And find the pairs.',
    start(el, api) {
      let type = -1, tries = 0; const got = { mirror: 0, shadow: 0, blocks: 0, odd: 0, pairs: 0 }, lv = { mirror: 0, shadow: 0, blocks: 0, odd: 0 };
      el.innerHTML = `<div class="match"><div class="hint" id="hint"></div><div id="board"></div></div>`;
      const hint = $('#hint', el), board = $('#board', el), NAME = { mirror: 'mirror', shadow: 'shadow', blocks: 'block', odd: 'odd-one-out', pairs: 'pairs' };
      const upd = () => { const a = Object.entries(got).filter(x => x[1]); api.score({ summary: a.length ? `Solved ${a.map(([k, n]) => `${n} ${NAME[k]}`).join(', ')} ${a.length === 1 && a[0][1] === 1 ? 'puzzle' : 'puzzles'}` : 'No puzzles finished yet', ...got, tries }); };
      const next = () => { type++; board.onclick = null; board.innerHTML = ''; [mirror, shadow, blocks, odd, mirror, shadow, blocks, pairs][type % 8](); };
      const solved = (k, text) => { got[k]++; if (k in lv) lv[k]++; tries++; sfx.win(); toast(text || praise()); upd(); api.after(1500, next); };
      const missed = (k, text) => { tries++; if (k in lv) lv[k] = Math.max(0, lv[k] - 1); sfx.bad(); hint.innerHTML = text; upd(); api.after(3000, next); };
      const mirror = () => {   // the left half is given: build the right half
        const w = 4, h = 6, n = Math.min(12, 4 + lv.mirror), COL = ['#e4572e', '#2f6fb5', '#f2b134'], cols = 1 + Math.min(2, Math.floor(lv.mirror / 2)), left = {}; pick([...Array(w * h).keys()], n).forEach(i => { left[i] = rand(cols); });
        let paint = 0; hint.textContent = cols > 1 ? 'The red line is a mirror. Pick a colour and finish the other half' : 'The red line is a mirror. Tap the boxes to finish the other half';
        board.className = 'mirrorb'; board.innerHTML = `<div class="mir">${Array.from({ length: h }, (_, y) => Array.from({ length: w * 2 }, (_, x) => { const L = x < w, i = y * w + (L ? x : w * 2 - 1 - x); return L ? `<i style="background:${i in left ? COL[left[i]] : ''}"></i>` : `<button data-i="${i}" aria-label="row ${y + 1}, box ${x - w + 1}"></button>`; }).join('')).join('')}</div>${cols > 1 ? `<div class="pots">${COL.slice(0, cols).map((c, i) => `<button class="pot ${i ? '' : 'on'}" data-p="${i}" style="background:${c}" aria-label="colour ${i + 1}"></button>`).join('')}</div>` : ''}`;
        const mine = {}; let over = false, slips = 0;
        board.onclick = ev => { const p = ev.target.closest('.pot'); if (p) { paint = +p.dataset.p; $$('.pot', board).forEach(q => q.classList.toggle('on', q === p)); return; } const b = ev.target.closest('.mir button'); if (!b || over) return; const i = +b.dataset.i; if (mine[i] === paint) { delete mine[i]; b.style.background = ''; } else { mine[i] = paint; b.style.background = COL[paint]; if (left[i] !== paint) slips++; } sfx.tick(); if (Object.keys(left).length === Object.keys(mine).length && Object.keys(left).every(k => left[k] === mine[k])) { over = true; solved('mirror', slips ? 'The mirror is finished!' : 'Perfect mirror!'); } };
      };
      const shadow = () => {   // one picture, several shadows
        const one = KXArt.ONEWAY.filter(n => n !== 'house' && n !== 'moon'), n = one[rand(one.length)], turn = lv.shadow >= 3 ? [90, 180, 270][rand(3)] : 0, o = [{ n, f: 1 }, { n, f: -1 }, ...pick(PIC.filter(x => x !== n), lv.shadow >= 2 ? 3 : 2).map(x => ({ n: x, f: 1 }))]; if (lv.shadow < 1) o.splice(1, 1); const mix = shuffle(o);
        hint.textContent = turn ? 'Which shadow belongs to it? The shadow is turned round' : 'Which shadow belongs to it? Look which way it is facing'; board.className = 'shadowb';
        board.innerHTML = `<div class="whole">${pic(n)}</div><div class="shs">${mix.map((x, i) => `<button data-i="${i}" aria-label="shadow ${i + 1}">${pic(x.n, { label: '', style: `transform:rotate(${turn}deg) scaleX(${x.f})` })}</button>`).join('')}</div>`; let over = false;
        board.onclick = ev => { const b = ev.target.closest('button'); if (!b || over) return; over = true; const w = mix[+b.dataset.i], ok = w.n === n && w.f === 1; board.querySelectorAll('button')[mix.findIndex(x => x.n === n && x.f === 1)].classList.add('ok'); if (ok) solved('shadow'); else { b.classList.add('bad'); missed('shadow', w.n === n ? 'That one is looking the other way' : 'The marked shadow is the right one'); } };
      };
      const blocks = () => {   // count the cubes of a pile, also the hidden ones
        const m = lv.blocks < 2 ? 2 : 3, top = lv.blocks < 1 ? 2 : lv.blocks < 5 ? 3 : 4, H = []; for (let x = 0; x < m; x++) { H.push([]); for (let z = 0; z < m; z++) { const max = Math.min(x ? H[x - 1][z] : top, z ? H[x][z - 1] : top); H[x].push(x + z ? Math.max(0, max - rand(2) * rand(3)) : top); } }
        const list = []; H.forEach((a, x) => a.forEach((h, z) => { for (let y = 0; y < h; y++) list.push([x, y, z]); })); const n = list.length, o = new Set([n]); while (o.size < 4) o.add(Math.max(1, n + rand(7) - 3)); const mix = [...o].sort((a, b) => a - b);
        hint.textContent = 'How many blocks are there? Count the hidden ones too'; board.className = 'blocksb'; board.innerHTML = `<div class="pile">${KXArt.cubes(list, -45, 32, ['#f2b134', '#2f6fb5', '#1f4d80'], 54, 'a pile of blocks')}</div><div class="nums">${mix.map(v => `<button data-v="${v}">${v}</button>`).join('')}</div>`; let over = false;
        board.onclick = ev => { const b = ev.target.closest('button'); if (!b || over) return; over = true; const ok = +b.dataset.v === n; $(`[data-v="${n}"]`, board).classList.add('ok'); if (ok) solved('blocks'); else { b.classList.add('bad'); const rows = Array.from({ length: top }, (_, y) => list.filter(q => q[1] === y).length).filter(Boolean); missed('blocks', `Count the floors from the bottom: ${rows.join(' + ')} = <b>${n}</b>`); } };
      };
      const odd = () => {   // the same picture many times, one of them mirrored
        const g = lv.odd < 1 ? 3 : lv.odd < 3 ? 4 : 5, one = KXArt.ONEWAY.filter(x => x !== 'house'), n = one[rand(one.length)], at = rand(g * g), turns = lv.odd >= 3; hint.textContent = turns ? 'One is a mirror picture of the others, even when you turn it. Find it' : 'One looks the other way. Find it';
        board.className = 'spgrid'; board.style.setProperty('--g', g); board.innerHTML = Array.from({ length: g * g }, (_, i) => `<button class="spcell" data-i="${i}">${pic(n, { label: `picture ${i + 1}`, style: `transform:rotate(${turns ? rand(4) * 90 : 0}deg) scaleX(${i === at ? -1 : 1})` })}</button>`).join(''); const t0 = api.now(); let over = false;
        board.onclick = ev => { const b = ev.target.closest('.spcell'); if (!b || over) return; if (+b.dataset.i === at) { over = true; b.classList.add('ok'); solved('odd', `Found it in ${((api.now() - t0) / 1000).toFixed(1)} s!`); } else { sfx.bad(); shake(b); } };
      };
      const pairs = () => {
        hint.textContent = 'Turn two cards at a time and find the pairs'; const items = pick(PIC, 6), deck = shuffle([...items, ...items]); board.className = 'mgrid'; board.style.removeProperty('--g');
        board.innerHTML = deck.map(e => `<button class="mcard" data-e="${e}" aria-label="card"><span class="front">${pic(e)}</span><span class="back"></span></button>`).join(''); let open = [], matched = 0, moves = 0, busy = false;
        board.onclick = ev => {
          const b = ev.target.closest('.mcard'); if (!b || busy || b.classList.contains('up')) return; b.classList.add('up'); open.push(b);
          if (open.length === 2) { moves++; const [a, c] = open; open = []; if (a.dataset.e === c.dataset.e) { a.classList.add('done'); c.classList.add('done'); sfx.good(); if (++matched === 6) solved('pairs', `Done in ${moves} moves!`); } else { busy = true; api.after(900, () => { a.classList.remove('up'); c.classList.remove('up'); busy = false; }); } }
        };
      };
      upd(); next();
    },
  },

  /* 6. Mandala */
  {
    id: 'mandala', name: 'Mandala', emoji: '🌸', minutes: 8, color: '#2f6fb5',
    skill: 'Creativity & patterns', why: 'Colouring and mirror drawing use shapes, symmetry and colour — great right-brain exercise.',
    desc: 'Color a beautiful mandala, or draw with the magic mirror.',
    say: 'Mandala time! Pick a color you love, then tap the shapes to color them in. Turn on symmetry magic to color a whole ring at once. You can also try the magic mirror. Draw a line and watch it turn into a beautiful pattern!',
    start(el, api) {
      const COLORS = ['#ef4444', '#f97316', '#facc15', '#84cc16', '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#a16207', '#ffffff', '#1f2937'];
      let color = COLORS[0], mode = 'color', sym = false, strokes = 0, brush = 8;
      const filled = new Set();
      el.innerHTML = `<div class="mandala">
        <div class="m-tabs"><button class="tab on" data-m="color">Colour a mandala</button><button class="tab" data-m="mirror">Magic mirror</button></div>
        <div class="m-body">
          <div class="m-canvas"><div id="svgWrap"></div><canvas id="mc" width="600" height="600" hidden></canvas></div>
          <div class="m-tools">
            <div class="palette">${COLORS.map((c, i) => `<button class="sw ${i === 0 ? 'on' : ''}" data-c="${c}" style="background:${c}"></button>`).join('')}</div>
            <label class="toggle color-only"><input type="checkbox" id="symT"> Colour a whole ring at once</label>
            <div class="brushes mirror-only" hidden>Brush: <button class="bs on" data-s="8">Thin</button><button class="bs" data-s="18">Mid</button><button class="bs" data-s="32">Thick</button></div>
            <button class="mid-btn" id="newPat">New pattern</button>
            <button class="mid-btn" id="clear">Start over</button>
          </div>
        </div>
        <div class="hint small" id="hint">Pick a colour, then tap the shapes to colour them in!</div></div>`;
      const wrap = $('#svgWrap', el), cv = $('#mc', el), ctx = cv.getContext('2d'), hint = $('#hint', el);
      const upd = () => api.score({ summary: `Colored ${plural(filled.size, 'shape')}, drew ${plural(strokes, 'mirror stroke')}`, filled: filled.size, strokes });

      const P = (r, a) => [250 + r * Math.cos(a), 250 + r * Math.sin(a)].map(v => v.toFixed(1)).join(' ');
      const circ = (cx, cy, r) => `M ${(cx - r).toFixed(1)} ${cy.toFixed(1)} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
      const makeMandala = () => {
        const A = [8, 10, 12, 16][rand(4)], B = [6, 8, 12][rand(3)], D = [16, 20, 24][rand(3)];
        const out = []; let gid = 0;
        const layer = paths => { gid++; paths.forEach(d => out.push(`<path class="rg" data-g="${gid}" d="${d}"/>`)); };
        const petals = (n, r0, r1, w, off) => [...Array(n)].map((_, k) => {
          const a = off + k * 2 * Math.PI / n, rm = (r0 + r1) / 2;
          return `M ${P(r0, a)} Q ${P(rm, a + w)} ${P(r1, a)} Q ${P(rm, a - w)} ${P(r0, a)} Z`;
        });
        layer([circ(250, 250, 246)]);
        layer([...Array(D)].map((_, k) => { const a = k * 2 * Math.PI / D; return circ(250 + 226 * Math.cos(a), 250 + 226 * Math.sin(a), 13); }));
        layer([circ(250, 250, 205)]);
        layer(petals(A, 95, 205, Math.PI / A * 1.1, 0));
        layer(petals(A, 105, 175, Math.PI / A * 0.7, Math.PI / A));
        layer([circ(250, 250, 105)]);
        layer(petals(B, 28, 104, Math.PI / B * 1.1, 0));
        layer(petals(B, 40, 88, Math.PI / B * 0.6, Math.PI / B));
        layer([circ(250, 250, 32)]);
        layer([circ(250, 250, 14)]);
        filled.clear();
        wrap.innerHTML = `<svg viewBox="0 0 500 500" class="msvg">${out.join('')}</svg>`;
        upd();
      };
      wrap.addEventListener('click', ev => {
        const t = ev.target.closest('.rg'); if (!t) return;
        const targets = sym ? $$(`.rg[data-g="${t.dataset.g}"]`, wrap) : [t];
        targets.forEach(p => { p.style.fill = color; const i = [...p.parentNode.children].indexOf(p); if (color === '#ffffff') filled.delete(i); else filled.add(i); });
        sfx.tick(); upd();
      });
      const clearCanvas = () => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 600, 600); ctx.strokeStyle = '#eee'; ctx.lineWidth = 1; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(300, 300); ctx.lineTo(300 + 300 * Math.cos(i * Math.PI / 6), 300 + 300 * Math.sin(i * Math.PI / 6)); ctx.stroke(); } };
      const seg = (x0, y0, x1, y1) => {
        ctx.strokeStyle = color; ctx.lineWidth = brush; ctx.lineCap = 'round';
        for (let i = 0; i < 6; i++) {
          for (const m of [1, -1]) {
            ctx.save(); ctx.translate(300, 300); ctx.rotate(i * Math.PI / 3); ctx.scale(1, m);
            ctx.beginPath(); ctx.moveTo(x0 - 300, y0 - 300); ctx.lineTo(x1 - 300, y1 - 300); ctx.stroke(); ctx.restore();
          }
        }
      };
      let last = null;
      const pt = ev => { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) * 600 / r.width, (ev.clientY - r.top) * 600 / r.height]; };
      cv.addEventListener('pointerdown', ev => { cv.setPointerCapture(ev.pointerId); last = pt(ev); seg(...last, ...last); strokes++; upd(); });
      cv.addEventListener('pointermove', ev => { if (!last) return; const p = pt(ev); seg(...last, ...p); last = p; });
      const up = () => { last = null; };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

      $('.palette', el).onclick = ev => { const b = ev.target.closest('.sw'); if (!b) return; color = b.dataset.c; $$('.sw', el).forEach(s => s.classList.toggle('on', s === b)); };
      $('#symT', el).onchange = ev => { sym = ev.target.checked; };
      $('.brushes', el).onclick = ev => { const b = ev.target.closest('.bs'); if (!b) return; brush = +b.dataset.s; $$('.bs', el).forEach(s => s.classList.toggle('on', s === b)); };
      $('.m-tabs', el).onclick = ev => {
        const b = ev.target.closest('.tab'); if (!b) return; mode = b.dataset.m;
        $$('.tab', el).forEach(t => t.classList.toggle('on', t === b));
        wrap.hidden = mode !== 'color'; cv.hidden = mode !== 'mirror';
        $$('.color-only', el).forEach(x => { x.hidden = mode !== 'color'; });
        $$('.mirror-only', el).forEach(x => { x.hidden = mode !== 'mirror'; });
        hint.textContent = mode === 'color' ? 'Pick a colour, then tap the shapes to colour them in!' : 'Draw anything on the paper. The magic mirror copies it 12 times!';
        if (mode === 'mirror') api.speak('Draw a line on the paper, and the magic mirror will copy it all around!');
      };
      $('#newPat', el).onclick = () => { if (mode === 'color') makeMandala(); else clearCanvas(); };
      $('#clear', el).onclick = () => { if (mode === 'color') { $$('.rg', wrap).forEach(p => { p.style.fill = ''; }); filled.clear(); upd(); } else clearCanvas(); };
      makeMandala(); clearCanvas();
    },
  },

  /* 7. Imagination trip + reflection */
  {
    id: 'imagine', name: 'Imagination Trip', emoji: '🌈', minutes: 5, color: '#2f6fb5',
    skill: 'Imagination', why: 'Seeing a story in your mind builds imagination and helps you remember what you read.',
    desc: 'Listen to a story and see it in your mind. Then find the pictures that were in it.',
    say: 'Imagination trip! Sit comfortably. Look at each picture, close your eyes and make it move in your mind: the colours, the sounds, the smells. Afterwards I will ask what you saw.',
    start(el, api) {
      // each scene: words, sky, ground, pictures [name, left %, bottom %, width %]
      const STORIES = [
        { t: 'The balloon trip', s: [['You hold the string of a big pink balloon. It gently lifts you up. Feel the wind on your face.', '#bfe3ea', '#7fb77e', [['balloon', 40, 26, 24], ['tree', 6, 14, 26]]], ['You float over a little house. The people wave at you. How small do they look?', '#cfe8f0', '#8cbf7f', [['house', 52, 12, 30], ['balloon', 16, 48, 18]]], ['Below you is the sea. A whale blows water up high. Can you hear the splash?', '#a9d6e5', '#2f6fb5', [['whale', 34, 8, 40]]], ['Rain! A friend flies past with an umbrella and lends it to you. Listen to the drops.', '#9fb4c7', '#5f7f8f', [['cloud', 12, 50, 30], ['umbrella', 48, 16, 34]]], ['The moon comes out. You land softly at home. Take a slow breath and open your eyes.', '#1f2a44', '#2c3a5c', [['moon', 58, 44, 26], ['house', 14, 10, 30]]]], yes: ['balloon', 'whale', 'umbrella', 'moon'] },
        { t: 'The forest walk', s: [['You walk into a green forest. The leaves are soft under your shoes. Smell the fresh air.', '#d6ead0', '#6f9f63', [['tree', 6, 12, 34], ['tree', 56, 14, 36]]], ['A snail crosses the path. It is very slow. What is it carrying in its shell?', '#e3efcf', '#a08b5b', [['snail', 32, 10, 36]]], ['You find a red mushroom as tall as you. Walk around it. What is on the other side?', '#d3e6cf', '#77a063', [['mushroom', 30, 8, 44]]], ['An owl opens one eye and whispers a secret to you. What does it say?', '#3a4a5e', '#2d4034', [['owl', 34, 20, 34]]], ['A butterfly shows you the way home. Its wings shine in the sun. Open your eyes slowly.', '#f6e3b0', '#8cbf7f', [['butterfly', 24, 34, 30], ['sun', 66, 56, 22]]]], yes: ['snail', 'mushroom', 'owl', 'butterfly'] },
        { t: 'The night rocket', s: [['You climb a long ladder up to a rocket. Count the steps in your mind.', '#2b3658', '#4a4a5a', [['rocket', 50, 10, 34], ['ladder', 20, 10, 28]]], ['Three, two, one! Feel the seat shaking under you. The sky turns dark.', '#1f2a44', '#e08a3a', [['rocket', 34, 26, 34]]], ['A star floats right past the window. What colour is its light on your hands?', '#141b30', '#141b30', [['star', 14, 40, 26], ['star', 62, 24, 18]]], ['On the moon a little cat is waiting. It jumps very high and lands very slowly.', '#141b30', '#d9c98f', [['cat', 34, 14, 32]]], ['The clock says it is time to go. You see the Earth, round and blue. Open your eyes.', '#1f2a44', '#2f6fb5', [['clock', 34, 26, 30]]]], yes: ['rocket', 'ladder', 'star', 'cat'] },
        { t: 'The island', s: [['You sit in a small boat. The waves rock you up and down, up and down.', '#bfe3ea', '#2f6fb5', [['boat', 30, 12, 40]]], ['An orange fish swims beside you. Put your hand in the water. Is it cold?', '#8cc7dc', '#1f5a94', [['fish', 28, 14, 42]]], ['On the island you find an old key in the sand. How heavy is it?', '#f6e3b0', '#e0bf7a', [['key', 32, 10, 36]]], ['The key opens a big book. The pictures inside move. What do you see on the first page?', '#efe0c0', '#a9794a', [['book', 26, 14, 46]]], ['You drink something warm from a cup and watch the sun go down. Open your eyes slowly.', '#f3a65a', '#2f6fb5', [['sun', 52, 30, 30], ['cup', 12, 8, 30]]]], yes: ['boat', 'fish', 'key', 'book'] },
        { t: 'The desert train', s: [['A blue train is waiting for you. Hear it: choo, choo! Climb in and sit by the window.', '#cfe8f0', '#b9925a', [['train', 26, 10, 46]]], ['Outside is a hot desert. A cactus wears a flower like a hat. Make it smile.', '#f9e2a7', '#e0a85a', [['cactus', 34, 8, 34]]], ['A kite flies next to the train. You catch the string. Feel how it pulls!', '#bfe3ea', '#e0bf7a', [['kite', 34, 32, 34]]], ['The train stops in a town full of music. Someone lets you play the drum. Boom, boom!', '#f2c9a0', '#8a5a3b', [['drum', 32, 10, 38]]], ['A bell rings softly. The trip is over. Take a slow breath and open your eyes.', '#e8d5e0', '#7a5ea8', [['bell', 34, 18, 32]]]], yes: ['train', 'cactus', 'kite', 'drum'] },
      ];
      const story = STORIES[Math.floor(Date.parse(KX.dayKey()) / 864e5) % STORIES.length], scenes = story.s;
      const per = Math.min(34000, api.realDuration * 0.62 / scenes.length);
      let k = 0, fav = null, mood = null, recall = null;
      el.innerHTML = `<div class="imagine"><h2 class="st-t">${story.t}</h2><div class="scene" id="se"></div><div class="scene-t" id="stx"></div><div class="scene-dots" id="sd"></div></div>`;
      const se = $('#se', el), stx = $('#stx', el), sd = $('#sd', el);
      const remember = () => {
        const mix = shuffle([...story.yes, ...pick(PIC.filter(x => !scenes.some(q => q[3].some(p => p[0] === x))), 4)]), sel = new Set(); el.innerHTML = `<div class="reflect"><h2>Which four pictures were in your trip?</h2><div class="recall">${mix.map(n => `<button data-n="${n}">${pic(n)}</button>`).join('')}</div><p class="hint small" id="rh">Tap four pictures</p></div>`; api.speak('Which four pictures were in your trip?');
        $('.recall', el).onclick = ev => { const b = ev.target.closest('button'); if (!b || recall != null) return; const n = b.dataset.n; if (sel.has(n)) { sel.delete(n); b.classList.remove('on'); } else { sel.add(n); b.classList.add('on'); sfx.tick(); } if (sel.size === 4) { recall = [...sel].filter(x => story.yes.includes(x)).length; $$('.recall button', el).forEach(x => { if (story.yes.includes(x.dataset.n)) x.classList.add('ok'); else if (sel.has(x.dataset.n)) x.classList.add('bad'); }); $('#rh', el).textContent = `You remembered ${recall} of 4`; recall === 4 ? sfx.win() : sfx.good(); api.after(3000, reflect); } };
      };
      const reflect = () => {
        el.innerHTML = `<div class="reflect"><h2>Which game did you like best today?</h2>
          <div class="fav">${MODULES.filter(m => m.id !== 'imagine' && inDay(m)).map(m => `<button class="favb" data-id="${m.id}">${KXArt.icon(m.id)}<small>${m.name}</small></button>`).join('')}</div>
          <h2>How do you feel now?</h2><div class="moods">${['Great', 'Good', 'OK', 'Sleepy'].map(x => `<button class="moodb">${x}</button>`).join('')}</div>
          <button class="big-btn" id="fin" disabled>I'm done for today</button></div>`;
        api.speak('Open your eyes. Which game did you like best today? And how do you feel?');
        const fin = $('#fin', el);
        const check = () => { fin.disabled = !(fav && mood); };
        $('.fav', el).onclick = ev => { const b = ev.target.closest('.favb'); if (!b) return; fav = b.dataset.id; $$('.favb', el).forEach(x => x.classList.toggle('on', x === b)); check(); };
        $('.moods', el).onclick = ev => { const b = ev.target.closest('.moodb'); if (!b) return; mood = b.textContent; $$('.moodb', el).forEach(x => x.classList.toggle('on', x === b)); check(); };
        fin.onclick = () => api.done();
      };
      const show = () => {
        if (k >= scenes.length) return remember();
        const [t, sky, ground, items] = scenes[k];
        se.innerHTML = `<div class="sky" style="background:${sky}"><i style="background:${ground}"></i>${items.map(([n, x, y, w]) => `<b style="left:${x}%;bottom:${y}%;width:${w}%">${pic(n)}</b>`).join('')}</div>`; stx.textContent = t; api.speak(t);
        se.classList.remove('fade'); void se.offsetWidth; se.classList.add('fade');
        sd.innerHTML = scenes.map((_, i) => `<span class="${i <= k ? 'on' : ''}"></span>`).join('');
        k++; api.after(per, show);
      };
      show();
      return {
        stop() {
          const m = MODULES.find(x => x.id === fav);
          api.score({ summary: `${story.t}: ${recall == null ? `heard ${plural(k, 'part')}` : `remembered ${recall}/4 pictures`}${m ? ` · Favourite: ${m.name} · Mood: ${mood}` : ''}`, fav, mood });
        },
      };
    },
  },
  /* The exercises of common/brainplus.js: each takes turns with one of the older games (TURN below), so a day keeps its length. */
  ...[
    ['chain', 'Picture Film', 5, '#a4472e', 'Memory by linking', 'A silly film in your mind holds pictures together much longer than saying their names.', 'Pictures come one by one. Join them into one silly film, then tap them in order.', 'film'],
    ['house', 'Memory House', 6, '#2c7a68', 'Memory with places', 'Your brain is very good at remembering places. Put things into rooms, and the rooms remember for you.', 'Walk through a house, leave something in every room, and find it all again.', 'walk'],
    ['dots', 'Dot Cards', 5, '#b5452a', 'Number sense', 'Seeing groups at one glance makes numbers feel real, and adding gets easier.', 'A card full of dots, only for a moment. How many were there?', 'card'],
    ['route', 'Mind Path', 5, '#6a4a9c', 'Pictures in the mind', 'When you move something in your mind, you train the part of thinking that builds, draws and finds the way.', 'The map goes dark. Follow the arrows in your mind and tap the end.', 'path'],
  ].map(([id, name, minutes, color, skill, why, desc, unit]) => ({ id, name, minutes, color, skill, why, desc, say: desc,
    start(el, api) {
      const lv = Store.data.levels = Store.data.levels || {}, L = KXBrain.Level(lv, id, () => Store.save()), upd = () => api.score({ summary: L.right + L.wrong ? `Level ${L.level} · ${L.right} of ${plural(L.right + L.wrong, unit)} right` : 'No rounds finished yet', level: L.level }), ok = L.ok, no = L.no;
      L.ok = () => { const r = ok(); upd(); if (r === 'up') coach.heard('up'); return r; }; L.no = () => { const r = no(); upd(); return r; }; upd();
      KXBrain.G[id](el, { L, kid: true, after: api.after, good: sfx.good, bad: sfx.bad });
    } })),
];
MODULES.forEach(m => { m.emoji = KXArt.icon(m.id); });
// Parent settings (parent page → Apps & Settings): which games are in the session, voice on/off
const RBSET = KX.appSettings('rightbrain');
const MINE = !!(HUB && HUB.kid.username === 'joshuagao');   // 孔明 picks four of all the games himself; the other children play the plan of the day
{
  const TURN = { flash: 'chain', photo: 'house', mandala: 'dots', imagine: 'route' }, FIRST = ['flash', 'imagine'], odd = Math.floor(Date.parse(KX.dayKey()) / 864e5) % 2;   // two new exercises and two older ones on every day
  /* 孔明: the Mandala Training is in every training; Dot Cards take turns with the two exercises for pictures in the mind, so a training stays as long as before. */
  let dots = null; if (HUB && HUB.kid.username === 'joshuagao' && window.RBRing) { delete TURN.mandala; const at = id => MODULES.findIndex(m => m.id === id); dots = MODULES.splice(at('dots'), 1)[0];
    MODULES[at('mandala')] = { id: 'ring', slot: 'mandala', name: 'Mandala Training', emoji: KXArt.icon('mandala'), minutes: 8, color: '#2f6fb5', skill: 'Pattern memory, symmetry and a calm hand', why: 'A mandala is made of rings. When you see how a ring repeats, you can remember a big picture with one small rule.',
      desc: 'Follow a flower line, remember a mandala, finish a pattern, then colour your own.', say: 'Follow a flower line, remember a mandala, finish a pattern, then colour your own.',
      start(el, api) { const lv = Store.data.levels = Store.data.levels || {}, save = () => Store.save(); return RBRing.start(el, api, KXBrain.Level(lv, 'ring', save), KXBrain.Level(lv, 'ringrule', save), coach); } }; }
  if (MINE) {   // every game is there to choose; a switch of the parent page stands for both games of its pair
    if (dots) MODULES.push(Object.assign(dots, { slot: 'mandala' })); Object.entries({ chain: 'flash', house: 'photo', route: 'imagine' }).forEach(([id, s]) => { const m = MODULES.find(x => x.id === id); if (m) m.slot = s; });
    const ORDER = ['breathe', 'flash', 'chain', 'photo', 'house', 'schulte', 'match', 'ring', 'mandala', 'dots', 'route', 'imagine']; MODULES.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
  } else Object.entries(TURN).forEach(([old, nw]) => { const at = id => MODULES.findIndex(m => m.id === id), nm = MODULES.splice(at(nw), 1)[0]; if (FIRST.includes(old) === !!odd) MODULES[at(old)] = Object.assign(nm, { slot: old }); });
  if (!MINE && dots && Math.floor(Date.parse(KX.dayKey()) / 864e5) % 3 === 0) MODULES[MODULES.findIndex(m => m.id === 'imagine' || m.slot === 'imagine')] = Object.assign(dots, { slot: 'imagine' });
  const keep = new Set(RBSET.games || []);
  const on = m => keep.has(m.slot || m.id);
  if (MODULES.some(on)) for (let i = MODULES.length - 1; i >= 0; i--) if (!on(MODULES[i])) MODULES.splice(i, 1);
}
/* Mind Movie: part of every training of 孔明, straight after the breathing. It cannot be skipped or switched off. */
if (HUB && HUB.kid.username === 'joshuagao' && window.RBMovie) MODULES.splice(MODULES.findIndex(m => m.id === 'breathe') + 1, 0, {
  id: 'movie', must: true, name: 'Mind Movie', emoji: KXArt.icon('movie'), minutes: 6, color: '#a4472e', skill: 'Photo memory and inner pictures', why: 'A row of letters and numbers is hard to keep. A film in your mind holds it, even with your eyes covered.',
  desc: 'Take a photo of a row, turn it into a film, build it again, then cover your eyes and say it.', say: 'Take a photo of the row, turn it into a film, build it again, then cover your eyes and say it.',
  start(el, api) { const lv = Store.data.levels = Store.data.levels || {}; if (!lv.movie) lv.movie = 2; return RBMovie.start(el, api, KXBrain.Level(lv, 'movie', () => Store.save()), coach); },
});
const VOICE_ALLOWED = RBSET.voice !== false;
if (!VOICE_ALLOWED) Store.data.settings.voice = false;
/* 孔明 picks four games for every training (Mind Movie comes on top). At least one of them must be a game that was not in his last two trainings. */
const PICK = MINE ? Math.min(4, MODULES.filter(m => !m.must).length) : 0;
const Recent = {
  days: null, wait: null,
  ids: names => names.map(n => (MODULES.find(m => m.name === n || (n === 'Mandala' && m.id === 'ring') || (n === 'Magic Breathing' && m.id === 'breathe')) || {}).id).filter(Boolean),
  load() { return this.wait = this.wait || Promise.race([KX.rbRecent(), new Promise(r => setTimeout(r, 5000))]).then(l => { if (Array.isArray(l)) this.days = l.map(x => ({ day: x.day, ids: this.ids(x.games || []) })); else this.wait = null; }).catch(() => { this.wait = null; }); },   // no connection: what this device knows
  /** The games of the last two trainings, newest first. Playing again on the same day is a new training. */
  sets() {
    const k = Store.dayKey(), d = Store.peekToday(), done = x => MODULES.filter(m => !m.must && x.modules[m.id] && x.modules[m.id].status === 'done').map(m => m.id);
    const before = this.days ? this.days.filter(x => x.day < k).map(x => x.ids) : Object.keys(Store.data.days).filter(x => x < k).sort().reverse().map(x => done(Store.data.days[x]));
    const away = this.days ? this.days.filter(x => x.day === k && x.ids.length >= PICK).map(x => x.ids) : [], here = [...(d && d.finished ? [done(d)] : []), ...(d && d.sets || [])];
    return [...(here.length ? here : away), ...before].filter(x => x.length).slice(0, 2);
  },
  /** The games that count as new today. */
  fresh() { const s = this.sets(), all = MODULES.filter(m => !m.must).map(m => m.id), not = l => all.filter(id => !l.some(x => x.includes(id))); return not(s).length ? not(s) : not(s.slice(0, 1)); },
};
const noSkip = m => m.must || !!PICK;   // what he picked himself is played, not skipped
const inDay = m => { const d = Store.peekToday(); return m.must || !PICK || !d || !d.pick || d.pick.includes(m.id); };
const PTS_PER_GAME = 3;   // every finished game = 3 points
const TOTAL_MIN = MODULES.reduce((s, m) => s + m.minutes, 0);

/* ---------------- Session runner ---------------- */
function showScreen(name) { ['home', 'run', 'results'].forEach(n => { $('#' + n).hidden = n !== name; }); document.body.classList.toggle('training', name === 'run'); window.scrollTo(0, 0); }

const Runner = {
  i: 0, inst: {}, real: 0, last: 0, paused: false, ended: true, timers: [], tid: 0, gen: 0, loop: null, introIv: null, score: null,
  sessionPts: 0,
  start(from = 0) {
    while (from < MODULES.length - 1 && !inDay(MODULES[from])) from++;
    this.i = from; this.sessionPts = 0; this.one = false; showScreen('run');
    // Warm-up: 3½ minutes of calm music before the games, once a day. Heard already (here or on another device): straight to the games. Left in the middle: only the rest.
    const day = Store.today();
    if (day.music || (Recent.days || []).some(x => x.day === Store.dayKey())) { this.music = null; this.intro(); return; }
    this.music = KXMusic.session($('#run'), {
      minutes: 3.5, style: 'kid', kick: 'Warm-up · Brain music · 3½ minutes', title: 'Brain Music',
      sub: 'Sit comfortably and listen. Let the music paint pictures in your mind. When it ends, the games begin!',
      lines: ['Relax your shoulders. Let your hands rest on your legs.', 'Breathe slowly in through your nose… and out.',
        'Imagine colours floating with the music.', 'Which colour do you see? Let it move slowly.', 'Picture a quiet garden. What is growing there?',
        'Listen to the high bells and the low sounds.', 'Your body is calm. Your mind is clear.', 'Get ready — the games are coming!'],
      heard: day.heard || 0, onHeard: s => { day.heard = Math.round(s); if (s >= 200) day.music = true; Store.save(); },
      canSkip: (day.heard || 0) >= 60, skipText: 'I already heard it. Skip', nextText: 'Start the games',
      onDone: () => { day.music = true; Store.save(); this.music = null; this.intro(); },
    });
  },
  /** One game again, from the home page or the results. */
  solo(i) { this.i = i; this.sessionPts = 0; this.one = true; showScreen('run'); this.intro(); },
  intro() {
    clearInterval(this.introIv);
    const m = MODULES[this.i];
    $('#run').innerHTML = `<div class="intro" style="--c:${m.color}">
      <div class="intro-step">${this.one ? 'One more game' : `Game ${MODULES.slice(0, this.i + 1).filter(inDay).length} of ${MODULES.filter(inDay).length}`}</div>
      ${coach.has(m.id) ? "" : `<div class="intro-emoji">${m.emoji}</div>`}<h2>${m.name}</h2>
      <div id="coachBox">${coach.has(m.id) ? '' : `<p class="intro-say">${m.say}</p>`}</div>
      ${m.skill ? `<div class="intro-skill">Trains: <b>${m.skill}</b></div>` : ''}
      ${m.why ? `<p class="intro-why">${m.why} (${m.minutes} minutes)</p>` : ''}${speedLine(m.id) ? `<p class="spd">${speedLine(m.id)}<br>Reach one of them to earn ${PTS_PER_GAME} points. 达到其中一个就有分。</p>` : ''}
      <div class="listen" id="listen">Listen…</div>
      <button class="big-btn pulse" id="go">Start! <span id="cd"></span></button>
      <div class="row"><button class="ghost" id="again">Hear again</button>${noSkip(m) ? '' : '<button class="ghost" id="skipIntro">Skip this game</button>'}<button class="ghost" id="quit">Finish for today</button></div></div>`;
    if (coach.has(m.id)) $('#coachBox').append(coach.intro(m.id));
    const startCountdown = () => {
      const li = $('#listen'); if (li) li.style.visibility = 'hidden';
      let c = 5; const cd = $('#cd'); if (cd) cd.textContent = `(${c})`;
      clearInterval(this.introIv);
      this.introIv = setInterval(() => { c--; const e = $('#cd'); if (e) e.textContent = `(${c})`; if (c <= 0) { clearInterval(this.introIv); this.begin(); } }, 1000);
    };
    const listen = () => {
      clearInterval(this.introIv);
      const cd = $('#cd'); if (cd) cd.textContent = '';
      const li = $('#listen'); if (li) li.style.visibility = Store.data.settings.voice ? 'visible' : 'hidden';
      if (coach.has(m.id) && !coach.text(m.id)) coach.how(m.id, startCountdown); else if (coach.has(m.id)) speak(coach.text(m.id), startCountdown); else speak(m.say, startCountdown);
    };
    listen();
    $('#go').onclick = () => { clearInterval(this.introIv); this.begin(); };
    $('#again').onclick = listen;
    if (!noSkip(m)) $('#skipIntro').onclick = () => { clearInterval(this.introIv); hush(); this.record('skipped', 0, null); this.next(); };
    $('#quit').onclick = () => { clearInterval(this.introIv); this.finishDay(); };
  },
  begin() {
    const m = MODULES[this.i];
    hush();
    this.gen++; this.real = 0; this.timers = []; this.paused = false; this.ended = false; this.score = null;
    this.dur = m.minutes * 60000; this.realDur = this.dur / SPEED;
    $('#run').innerHTML = `<div class="topbar" style="--c:${m.color}">
        <div class="tb-name">${m.emoji} ${m.name}</div>
        <div class="tb-steps">${MODULES.map((x, k) => !inDay(x) && k !== this.i ? '' : `<span class="dot ${k < this.i ? 'past' : k === this.i ? 'cur' : ''}" title="${x.name}"></span>`).join('')}</div>
        <div class="tb-time"><span id="clock">${fmt(this.dur)}</span><div class="bar"><div id="barfill"></div></div></div>
        <button class="tb-btn" id="pauseBtn">Pause</button>${noSkip(m) ? '' : '<button class="tb-btn" id="skipBtn">Skip</button>'}
      </div><div class="stage" id="stage"></div>`;
    this.stage = $('#stage');
    $('#pauseBtn').onclick = () => this.pause();
    if (!noSkip(m)) $('#skipBtn').onclick = () => this.pause(true);
    window.scrollTo(0, 0); coach.begin(m.id, $('#run'));
    this.last = performance.now();
    clearInterval(this.loop);
    this.loop = setInterval(() => this.tick(), 100);
    try { this.inst = m.start(this.stage, this.api()) || {}; } catch (e) { console.error(e); this.inst = {}; }
  },
  api() {
    const R = this, gen = this.gen;
    return {
      after(ms, fn) { if (R.gen !== gen || R.ended) return 0; const id = ++R.tid; R.timers.push({ id, at: R.real + ms, fn }); return id; },
      cancel(id) { R.timers = R.timers.filter(t => t.id !== id); },
      now() { return R.real; },
      get realDuration() { return R.realDur; },
      score(s) { if (R.gen === gen) R.score = s; },
      speak(t) { if (R.gen === gen && !R.paused) speak(t); },
      done() { if (R.gen === gen) R.end('done'); },
    };
  },
  tick() {
    const now = performance.now(), dt = Math.min(1000, now - this.last); this.last = now;
    if (this.paused || this.ended) return;
    this.real += dt;
    const due = this.timers.filter(t => t.at <= this.real);
    if (due.length) {
      this.timers = this.timers.filter(t => t.at > this.real);
      for (const t of due) { if (this.ended) break; try { t.fn(); } catch (e) { console.error(e); } }
    }
    if (this.ended) return;
    const left = this.dur - this.real * SPEED;
    $('#clock').textContent = fmt(left);
    $('#barfill').style.width = `${Math.min(100, this.real * SPEED / this.dur * 100)}%`;
    $('.tb-time').classList.toggle('ending', left < 30000);
    if (left <= 0) this.end('done');
  },
  pause(skipAsk = false) {
    if (this.paused || this.ended) return;
    this.paused = true; hush(); this.stage.classList.add('paused');
    const m = MODULES[this.i];
    const ov = document.createElement('div'); ov.className = 'overlay'; ov.id = 'pauseOv';
    ov.innerHTML = skipAsk
      ? `<div class="card"><h2>Skip “${m.name}”?</h2><p>This game will be marked as skipped and we'll move on.</p>
         <div class="row"><button class="big-btn" id="ovSkip">Skip</button><button class="big-btn alt" id="ovResume">Keep playing</button></div></div>`
      : `<div class="card"><h2>Take a break</h2><p>The timer is paused. Tap “Continue” when you're ready.</p>
         <button class="big-btn alt" id="ovResume">Continue</button>
         <div class="row">${noSkip(m) ? '' : '<button class="ghost" id="ovSkip">Skip this game</button>'}<button class="ghost" id="ovQuit">Finish for today</button></div></div>`;
    document.body.appendChild(ov);
    $('#ovResume', ov).onclick = () => this.resume();
    if ($('#ovSkip', ov)) $('#ovSkip', ov).onclick = () => { ov.remove(); this.paused = false; this.end('skipped'); };
    const q = $('#ovQuit', ov); if (q) q.onclick = () => { ov.remove(); this.paused = false; this.end('skipped', true); };
  },
  resume() { const ov = $('#pauseOv'); if (ov) ov.remove(); this.paused = false; this.last = performance.now(); this.stage.classList.remove('paused'); },
  end(status, quit = false) {
    if (this.ended) return;
    this.ended = true; clearInterval(this.loop); this.timers = []; hush();
    try { this.inst.stop && this.inst.stop(); } catch (e) { console.error(e); }
    if (status === 'done' || !noSkip(MODULES[this.i])) this.record(status, Math.round(this.real * SPEED / 1000), this.score);   // left in the middle: it still waits for him
    const go = () => { if (quit) this.finishDay(); else this.next(); };
    if (status === 'done' && this.low) { missed(MODULES[this.i], this.low).then(again => { if (again) this.begin(); else go(); }); }
    else if (status === 'done') { this.sessionPts += PTS_PER_GAME; reward(MODULES[this.i], this.sessionPts).then(go); }
    else go();
  },
  record(status, sec, score) {
    const m = MODULES[this.i], day = Store.today();
    const laps = m.id === 'schulte' && SP && score && score.laps || [], T = goals(), judged = laps.filter(l => l.t); this.low = null;
    if (status === 'done' && m.id === 'schulte' && T.length && !judged.some(l => l.ok)) this.low = { best: judged.length ? T.map(([k, t]) => { const a = judged.filter(l => l.k === k); return a.length ? `${k}: ${Math.min(...a.map(l => l.sec))} s (target ${t} s)` : ''; }).filter(Boolean).join(' · ') : 'No 4×4 or 5×5 board finished', wrong: judged.some(l => l.sec <= l.t) };
    const times = {}; laps.forEach(l => (times[l.k] = times[l.k] || []).push(l.sec)); if (laps.length && status === 'done') SP.add(times);
    day.modules[m.id] = { status, sec, score: score || null, low: this.low ? 1 : undefined, at: Date.now() };
    Store.save();
    // J&J Learning Space: every finished game = 3 points (playing again counts again)
    if (status === 'done') {
      KX.submit('rightbrain', { points: this.low ? 0 : PTS_PER_GAME, correct: this.low ? 0 : 1, total: 1,
        detail: { game: m.name, ...(((Store.data.levels || {})[m.id] || (score && score.maxLevel)) ? { level: (Store.data.levels || {})[m.id] || score.maxLevel } : {}), minutes: Math.round(sec / 60), summary: (score && score.summary ? score.summary : '') + (this.low ? ' · target not reached, no points' : ''), ...(laps.length ? { times } : {}), ...(score && score.art ? { mandala: score.art } : {}), ...(score && score.fit ? { rule: score.fit, line: score.trace } : {}) } });
    }
  },
  next() { if (this.one) return this.finishDay(); do this.i++; while (this.i < MODULES.length && !inDay(MODULES[this.i])); if (this.i >= MODULES.length) this.finishDay(); else this.intro(); },
  finishDay() {
    clearInterval(this.introIv); clearInterval(this.loop); this.ended = true; hush();
    const ov = $('#pauseOv'); if (ov) ov.remove();
    const day = Store.today();
    const done = MODULES.filter(m => day.modules[m.id] && day.modules[m.id].status === 'done').length;
    if (MODULES.filter(inDay).every(m => day.modules[m.id]) && done > 0) day.finished = true;
    Store.save();
    showResults(true);
  },
};

/* ---------------- Target not reached: no points this time, try again or go on ---------------- */
function missed(m, low) {
  return new Promise(resolve => {
    window.scrollTo({ top: 0 });
    const ov = document.createElement('div'); ov.className = 'reward-ov';
    ov.innerHTML = `<div class="reward-card" style="--c:${m.color}"><div class="rw-emoji">${m.emoji}</div><h2>So close!</h2><div class="rw-zh">还没达到今天的目标时间</div>
      <p>${low.best}${low.wrong ? `<br>Fast enough, but too many wrong taps (at most ${MAX_WRONG} on a board).` : ''}</p><p><b>No points this time. Try again: reach the target and you get ${PTS_PER_GAME} points!</b><br>再试一次，达到目标就有 ${PTS_PER_GAME} 分。</p>
      <button class="big-btn" id="rwTry">Try again</button> <button class="ghost" id="rwNext">Next</button></div>`;
    document.body.appendChild(ov);
    const end = v => () => { ov.remove(); resolve(v); }; $('#rwTry', ov).onclick = end(true); $('#rwNext', ov).onclick = end(false); $('#rwTry', ov).focus();
  });
}
const againBtns = el => $$('[data-again]', el).forEach(b => { b.onclick = () => Runner.solo(+b.dataset.again); });

/* ---------------- Reward: +3 stars that fly into the points in the top bar ---------------- */
function reward(m, sessionPts) {
  return new Promise(resolve => {
    window.scrollTo({ top: 0 });
    sfx.win();
    const ov = document.createElement('div'); ov.className = 'reward-ov';
    ov.innerHTML = `<div class="reward-card" style="--c:${m.color}">
      <div class="rw-emoji">${m.emoji}</div>
      <h2>${m.name} done!</h2><div class="rw-zh">${coach.end(true)}</div>
      <div class="rw-stars">${`<span class="rw-star">${pic('star', { label: '' })}</span>`.repeat(PTS_PER_GAME)}</div>
      <div class="rw-plus">+<b id="rwN">0</b> ${EN ? 'points' : '分 points'}</div>
      <div class="rw-sess">${EN ? 'This session' : 'This session 这次一共'} <b id="rwSess">${sessionPts - PTS_PER_GAME}</b> ${EN ? 'points' : '分'}</div>
      <button class="big-btn" id="rwNext">Next</button></div>`;
    document.body.appendChild(ov);
    let closed = false;
    const close = () => { if (closed) return; closed = true; ov.classList.add('out'); setTimeout(() => { ov.remove(); resolve(); }, 250); };
    $('#rwNext', ov).onclick = close;
    const stars = $$('.rw-star', ov);
    stars.forEach((st, k) => setTimeout(() => {
      st.classList.add('on'); sfx.tick(); beep(700 + k * 180, 0.12);
      $('#rwN', ov).textContent = k + 1;
    }, 350 + k * 300));
    // then each star flies up to the points in the top bar
    const flyAt = 350 + PTS_PER_GAME * 300 + 350;
    setTimeout(() => {
      const target = document.querySelector('.kxn-pts');
      const tr = target ? target.getBoundingClientRect() : { left: innerWidth - 120, top: 10, width: 60, height: 40 };
      const tx = tr.left + tr.width / 2, ty = tr.top + tr.height / 2;
      stars.forEach((st, k) => setTimeout(() => {
        const r = st.getBoundingClientRect();
        const f = document.createElement('div'); f.className = 'rw-fly'; f.innerHTML = pic('star', { label: '' });
        f.style.left = `${r.left + r.width / 2}px`; f.style.top = `${r.top + r.height / 2}px`;
        document.body.appendChild(f);
        st.classList.add('gone');
        requestAnimationFrame(() => requestAnimationFrame(() => {
          f.style.transform = `translate(${tx - (r.left + r.width / 2)}px, ${ty - (r.top + r.height / 2)}px) scale(.45)`;
          f.style.opacity = '.9';
        }));
        setTimeout(() => {
          f.remove(); beep(1300, 0.05);
          const sEl = $('#rwSess', ov); if (sEl) sEl.textContent = sessionPts - PTS_PER_GAME + k + 1;
          if (target) { target.classList.remove('bump'); void target.offsetWidth; target.classList.add('bump'); }
          if (k === stars.length - 1 && window.KXNav) KXNav.refreshPoints();
        }, 720);
      }, k * 160));
    }, flyAt);
    setTimeout(close, flyAt + PTS_PER_GAME * 160 + 1500);
  });
}

/* ---------------- Screens ---------------- */
function weekStrip() {
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  let html = '';
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const rec = Store.data.days[Store.dayKey(d)];
    const st = rec && rec.finished ? 'ok' : rec && Object.keys(rec.modules).length ? 'part' : '';
    html += `<div class="wd ${st} ${i === 0 ? 'today' : ''}"><div class="wd-ic"></div><div class="wd-n">${i === 0 ? 'Today' : names[d.getDay()]}</div></div>`;
  }
  return html;
}

function showHome() {
  showScreen('home');
  const day = Store.peekToday();
  const recs = day ? day.modules : {};
  const doneIds = Object.keys(recs);
  const nextIdx = MODULES.findIndex(m => inDay(m) && !recs[m.id]);
  const streak = Store.streak();
  let main;
  if (day && day.finished) main = `<div class="done-banner">You finished today's training. Great job!</div><div class="row"><button class="big-btn alt" id="startBtn">Play again</button><button class="ghost" id="viewRes">Today's results</button></div>`;
  else if (doneIds.length && nextIdx >= 0) main = `<button class="big-btn pulse" id="contBtn">Continue today (${MODULES[nextIdx].name})</button><div class="row">${PICK ? '' : '<button class="ghost" id="startBtn">Start over</button>'}<button class="ghost" id="viewRes">Today's results</button></div>`;
  else if (PICK) main = `<button class="big-btn pulse" id="startBtn">Pick my ${PICK} games</button>`;
  else main = `<button class="big-btn pulse" id="startBtn">Start today's training</button>`;
  const picked = PICK && day && day.pick && !day.finished, plan = MODULES.map((m, i) => { if (picked && !inDay(m)) return '';
    const r = recs[m.id];
    const st = !r ? '' : r.low ? `<button class="ghost" data-again="${i}">Try again</button>` : r.status === 'done' ? '<b class="okk">Done</b>' : 'Skipped';
    return `<div class="plan-item" style="--c:${m.color}"><div class="pi-num">${picked ? MODULES.slice(0, i + 1).filter(inDay).length : i + 1}</div><div class="pi-e">${m.emoji}</div>
      <div class="pi-body"><div class="pi-name">${m.name}</div><div class="pi-desc">${m.desc}</div>${speedLine(m.id) ? `<div class="spd">${speedLine(m.id)}</div>` : ''}</div><div class="pi-min">${m.minutes} min<br><span class="pi-pts">+${PTS_PER_GAME}</span></div><div class="pi-st">${st}</div></div>`;
  }).join('');
  $('#home').innerHTML = `<div class="home">
    <h1 class="title">${APP_NAME}</h1>
    <div class="subtitle">Right-brain training · ${PICK ? `you pick ${PICK} games each time, and Mind Movie is always there` : `${TOTAL_MIN} minutes a day`} · look, remember, draw, imagine<br><b>Every finished game = ${PTS_PER_GAME} points</b>${SP ? '<br>Number Hunt: reach today\'s target time to earn the points. 达到目标时间才有分，可以再试。' : ''}</div>
    ${SPEED > 1 ? `<div class="fastnote">Fast test mode: every game is ${SPEED}× shorter</div>` : ''}
    <div class="stats">
      <div class="stat fire"><div class="stat-n">${streak}</div><div class="stat-l">Day streak</div></div>
      <div class="stat star"><div class="stat-n">${Store.totalDays()}</div><div class="stat-l">Days completed</div></div>
    </div>
    <div class="week">${weekStrip()}</div>
    <div class="main-act">${main}</div>
    <h3 class="sec">${PICK && !picked ? 'All the games' : 'Today\'s plan'}</h3>
    <div class="plan">${plan}</div>
    ${VOICE_ALLOWED ? `<div class="settings"><label class="toggle"><input type="checkbox" id="voiceT" ${Store.data.settings.voice ? 'checked' : ''}> Voice instructions</label></div>` : ''}
    <details class="parent"><summary>Notes for parents</summary>
      <ul>
        <li>${PICK ? `He picks ${PICK} games for every training, and Mind Movie comes on top. At least one of the ${PICK} must be a game that was not in his last two trainings, so he does not play the same ones each time.` : `Each day has ${MODULES.length} games, ${TOTAL_MIN} minutes in total.`} Before every game a voice explains what to do. Each game has a timer and moves on by itself when time is up.</li>
        <li>Use “Pause” at the top to stop the timer${PICK ? '. The games he picked cannot be skipped' : ' and “Skip” to skip a game'}. The pause menu can also end today's session early.</li>
        <li>Today counts as done when ${PICK ? `the ${PICK} games are finished` : 'every game is either finished or skipped (at least one finished)'}. The streak counts days in a row. If you leave halfway, “Continue” picks up where you stopped.</li>
        <li>Each finished game earns ${PTS_PER_GAME} points in J&amp;J Learning Space, and playing again earns more. The total shows in the top bar, and parents see it on the parent page.</li>
        ${SP ? '<li>Number Hunt has a target time: the average of his three best times, and 5% faster every Monday from 4 January 2027. No points when it is not reached, but he can try again.</li>' : ''}
        <li>Picture Film, Memory House, Dot Cards and Mind Path ${PICK ? '' : 'take turns with Flash Cards, Photo Memory, Mandala and Imagination Trip. They '}train memory by linking, memory with places, number sense and pictures in the mind, and each has its own level. Training helps most with the skill that is trained; it does not make a child cleverer at everything.</li>
        ${MODULES.some(m => m.id === 'ring') ? '<li>Mandala Training: a slow line to follow, a mandala to build again from memory, a pattern to finish, and an own mandala to colour. Remembering and patterns each have 12 levels. His finished mandala is on the parent page. It trains pattern memory, symmetry and patience.</li>' : ''}
        ${MODULES.some(m => m.must) ? '<li>Mind Movie is part of every training and cannot be skipped: a row of letters and numbers as a photo, as a film, built again, and said with covered eyes. The microphone hears him say it; on the Mac app the words are compared on this Mac only, and no sound is kept.</li>' : ''}
        <li>For the breathing and imagination games, sit with your child and ask, “What did you see?”</li>
      </ul>
      <button class="ghost" id="resetAll">Delete all records</button>
    </details>
  </div>`;
  againBtns($('#home'));
  if ($('#startBtn')) $('#startBtn').onclick = () => { if (PICK) return choose(); const d = Store.today(); d.modules = {}; Store.save(); Runner.start(0); };
  const cb = $('#contBtn'); if (cb) cb.onclick = () => Runner.start(nextIdx);
  const vr = $('#viewRes'); if (vr) vr.onclick = () => showResults(false);
  if ($('#voiceT')) $('#voiceT').onchange = ev => { Store.data.settings.voice = ev.target.checked; Store.save(); if (!ev.target.checked) hush(); };
  $('#resetAll').onclick = () => { if (confirm('Delete all streaks and scores? This cannot be undone.')) { localStorage.removeItem(KEY); Store.load(); showHome(); } };
}

/** Pick the games of this training: exactly PICK, and at least one that was not in the last two trainings. */
async function choose() {
  $('#home').innerHTML = '<div class="home"><h1 class="title">Which games today?</h1><p class="subtitle">One moment…</p></div>'; window.scrollTo(0, 0);
  await Recent.load(); if ($('#home').hidden) return;
  const on = new Set(), all = MODULES.filter(m => !m.must), fresh = Recent.fresh(), rule = fresh.length > 0 && fresh.length < all.length, movie = MODULES.find(m => m.must);
  $('#home').innerHTML = `<div class="home"><h1 class="title">Which ${PICK} games today?</h1><div class="subtitle">Pick ${PICK} games.${rule ? ' <b>At least one must have a ★.</b> These were not in your last two trainings.<br>选 4 个，至少一个是带 ★ 的。' : ''}${movie ? `<br>${movie.name} comes too.` : ''}</div>
    <div class="pickg">${all.map(m => `<button type="button" class="pickb" data-id="${m.id}" aria-pressed="false" style="--c:${m.color}">${rule && fresh.includes(m.id) ? '<span class="pk-new">★ New today</span>' : ''}<span class="pi-e">${m.emoji}</span><b>${m.name}</b><small>${m.minutes} min</small></button>`).join('')}</div>
    <div class="main-act"><p class="pk-say" id="pickSay" role="status"></p><button class="big-btn" id="pickGo" disabled></button><div class="row"><button class="ghost" id="pickNo">Back</button></div></div></div>`;
  const say = t => { $('#pickSay').textContent = t; }, ok = () => !rule || [...on].some(id => fresh.includes(id));
  const draw = () => { const n = PICK - on.size, g = $('#pickGo'); g.disabled = n > 0 || !ok(); g.textContent = n > 0 ? `Pick ${n} more` : ok() ? `Start my ${PICK} games` : 'One must have a ★'; say(n === 0 && !ok() ? 'Take one game out and pick one with a ★.' : n === 1 && !ok() ? 'The last one must have a ★.' : ''); };
  $$('.pickb').forEach(b => { b.onclick = () => { const id = b.dataset.id; if (on.has(id)) on.delete(id); else if (on.size >= PICK) return say(`You have ${PICK} games. Take one out first.`); else on.add(id); b.setAttribute('aria-pressed', on.has(id)); draw(); }; });
  draw(); $('#pickNo').onclick = showHome;
  $('#pickGo').onclick = () => { if (on.size !== PICK || !ok()) return; const d = Store.today(); d.sets = Recent.sets().slice(0, d.finished || d.sets ? 2 : 0); d.modules = {}; d.finished = false; d.pick = [...on]; Store.save(); Runner.start(0); };
}

function showResults(fresh) {
  showScreen('results');
  const day = Store.today();
  const done = MODULES.filter(m => day.modules[m.id] && day.modules[m.id].status === 'done');
  const mins = Math.round(Object.values(day.modules).reduce((s, r) => s + (r.sec || 0), 0) / 60);
  const rows = MODULES.filter(m => inDay(m) || day.modules[m.id]).map(m => {
    const r = day.modules[m.id];
    const s = !r ? 'Not played' : r.low ? `0 points <button class="ghost" data-again="${MODULES.indexOf(m)}">Try again</button>` : r.status === 'done' ? `Done · +${PTS_PER_GAME}` : 'Skipped';
    return `<div class="res-row ${r ? r.status : 'none'}" style="--c:${m.color}"><span class="res-e">${m.emoji}</span><span class="res-n">${m.name}</span>
      <span class="res-s">${s}</span><span class="res-sc">${r && r.score && r.score.summary ? r.score.summary : ''}</span></div>`;
  }).join('');
  $('#results').innerHTML = `<div class="results">
    
    <h1>${day.finished ? 'You did it! Training complete!' : 'That\'s all for now'}</h1>
    <div class="pts-card">
      <div class="pts-title">${(fresh ? 'Points this session' : 'Points today') + (EN ? '' : fresh ? ' · 这次得分' : ' · 今天得分')}</div>
      <div class="pts-big">+<span id="ptsN">0</span> <small>${EN ? 'points' : '分'}</small></div>
      <div class="pts-stars" id="ptsStars"></div>
      <div class="pts-today" id="ptsToday"></div>
    </div>
    <div class="stats">
      <div class="stat"><div class="stat-n">${done.length}/${Math.max(done.length, MODULES.filter(inDay).length)}</div><div class="stat-l">Games done</div></div>
      <div class="stat"><div class="stat-n">${mins} min</div><div class="stat-l">Time trained</div></div>
      <div class="stat fire"><div class="stat-n">${Store.streak()}</div><div class="stat-l">Day streak</div></div>
    </div>
    <div class="res-list">${rows}</div>
    <button class="big-btn alt" id="homeBtn">Back home</button></div>`;
  againBtns($('#results')); $('#homeBtn').onclick = showHome;
  animatePoints(fresh ? Runner.sessionPts : null);
  if (fresh && day.finished) { speak('Hooray! You finished all of today\'s games. Great job!'); sfx.win(); confetti(); }
}

/* Points on the results screen: count up with stars popping in one by one (like the pinyin app). */
async function animatePoints(sessionPts) {
  const today = KX.history ? await KX.history() : null;
  const todayPts = today ? today.rows.filter(r => r.app === 'rightbrain').reduce((s, r) => s + r.points, 0) : 0;
  const n = sessionPts == null ? todayPts : sessionPts;
  const box = $('#ptsStars'), num = $('#ptsN'); if (!box || !num) return;
  const shown = Math.min(n, 30);
  for (let k = 1; k <= shown; k++) {
    await new Promise(r => setTimeout(r, 90));
    if (!$('#ptsStars')) return;
    const st = document.createElement('span'); st.className = 'pts-star'; st.innerHTML = pic('star', { label: '' }); box.appendChild(st);
    num.textContent = Math.round(n * k / shown);
    if (k % 3 === 0) sfx.tick();
  }
  num.textContent = n;
  const t = $('#ptsToday');
  if (t) t.textContent = today && EN ? `Right-brain today: ${todayPts} points · All apps today: ${today.total} points` : today ? `Right-brain today 今天右脑一共: ${todayPts} 分 · All apps today 今天全部: ${today.total} 分` : '';
}

function confetti() {
  const em = ['star', 'balloon', 'flower', 'leaf'];
  for (let i = 0; i < 30; i++) {
    const s = document.createElement('div'); s.className = 'confetti';
    s.innerHTML = pic(em[rand(em.length)], { label: '' }); s.style.left = rand(100) + 'vw'; s.style.animationDelay = (Math.random() * 1.2) + 's';
    document.body.appendChild(s); setTimeout(() => s.remove(), 4000);
  }
}

// shared top bar: confirm before leaving in the middle of a game
if (window.KXNav) KXNav.guard = () => $('#run').hidden || confirm('Leave now? This game will not count.' + (EN ? '' : '\n现在离开,这个游戏不算分哦。'));
if (!KX.LIVE) window.RBK = { Runner, MODULES, Store };
if (HUB) { showHome(); if (MINE) Recent.load(); }
if (SP) SP.load().then(ok => { if (ok && !$('#home').hidden) showHome(); });
