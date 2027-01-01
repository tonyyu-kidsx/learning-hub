'use strict';
/* Mind Movie (28 Dec 2026): what 孔明 did with his private teacher. A row of letters and numbers: 1. take a photo of it, 2. it turns into a film in the mind,
 * 3. put the row together again, 4. cover the eyes and say it out loud. The microphone is only used to hear that he spoke; on the Mac app his words are compared
 * on this Mac (blockplanet/aloud.js). The sound is never saved and never sent. */
window.RBMovie = (function () {
  /* Every sign is always the same picture, so that the pictures become second nature: letters by their first sound, numbers by their shape or count. */
  const PIX = { A: ['apple'], B: ['balloon'], C: ['cat'], D: ['drum'], F: ['fish'], H: ['hat'], K: ['kite'], L: ['ladder'], M: ['moon'], S: ['snail'], T: ['train'], U: ['umbrella'], W: ['whale'],
    0: ['sun', 'round like the sun'], 1: ['rocket', 'tall like a rocket'], 2: ['butterfly', 'two wings'], 3: ['tree', 'three, tree'], 4: ['car', 'four wheels'], 5: ['star', 'five points'], 6: ['flower', 'six petals'], 7: ['cactus', 'an arm that bends'], 8: ['clock', 'bedtime at eight'], 9: ['key', 'a round top and a long leg'] };
  const ABC = 'ABCDFHKLMSTUW'.split(''), NUM = '0123456789'.split(''), N = [3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 9];
  const LINK = ['The {a} jumps on the {b}!', 'The {a} swallows the {b}!', 'The {a} dances with the {b}!', 'The {b} chases the {a}!', 'The {a} hides behind the {b}!', 'The {a} flies away with the {b}!', 'The {a} tickles the {b}!', 'The {a} falls on the {b}!'];
  const ACT = ['hop', 'gulp', 'dance', 'chase', 'hide', 'fly', 'dance', 'hop'];
  /* what a listening Mac may write when a child says a letter or a number */
  const SAY = { zero: '0', oh: '0', o: '0', nought: '0', one: '1', won: '1', two: '2', to: '2', too: '2', three: '3', tree: '3', free: '3', four: '4', for: '4', fore: '4', five: '5', six: '6', sex: '6', seven: '7', eight: '8', ate: '8', nine: '9',
    ay: 'A', hey: 'A', eh: 'A', be: 'B', bee: 'B', see: 'C', sea: 'C', dee: 'D', ef: 'F', eff: 'F', if: 'F', aitch: 'H', age: 'H', each: 'H', haitch: 'H', kay: 'K', okay: 'K', cake: 'K', el: 'L', ell: 'L', em: 'M', am: 'M', es: 'S', ess: 'S', yes: 'S', tea: 'T', tee: 'T', you: 'U', ew: 'U', double: 'W' };
  const signs = t => { const out = []; String(t).replace(/double[\s-]*(you|u)\b/gi, ' W ').split(/[^A-Za-z0-9]+/).filter(Boolean).forEach(w => { const l = w.toLowerCase(); if (SAY[l]) out.push(SAY[l]); else if (/\d/.test(w) || w.length < 2 || w === w.toUpperCase()) w.toUpperCase().split('').forEach(c => out.push(c)); }); return out; };
  /** Did he say the row? Three quarters in the right order are enough, because a Mac mishears single letters. */
  const heard = (row, text) => { const h = signs(text), n = row.length, D = Array.from({ length: n + 1 }, () => new Uint8Array(h.length + 1)); for (let i = n - 1; i >= 0; i--) for (let j = h.length - 1; j >= 0; j--) D[i][j] = row[i] === h[j] ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]); return D[0][0] >= Math.ceil(n * .75) && h.length <= n * 2 + 2; };
  const row = (lv, k) => { const n = N[lv - 1], kind = lv === 1 ? 'n' : lv === 2 ? 'a' : ['m', 'n', 'm', 'a'][k % 4], out = []; let bag = []; while (out.length < n) { if (!bag.length) bag = shuffle(kind === 'n' ? NUM : kind === 'a' ? ABC : [...pick(NUM, 6), ...pick(ABC, 6)]).filter(c => c !== out[out.length - 1]); out.push(bag.pop()); } return out; };

  function start(el, api, L, coach) {
    const V = window.JM && JM.Aloud; let rounds = 0, full = 0, said = 0, best = 0, dead = false, mic = 0, why = 'app', kind = Math.floor(Math.random() * 4), links = [];
    const upd = () => api.score({ summary: rounds ? `Remembered up to ${best} characters, ${full}/${rounds} rows right, said ${said} with eyes covered` : 'No rounds finished yet', best, rounds, right: full, said, level: L.level });
    const page = (step, q) => { el.innerHTML = `<div class="mm"><div class="mm-st">${['Photo', 'Film', 'Build', 'Say it'].map((t, i) => `<span class="${i === step ? 'on' : i < step ? 'was' : ''}"><i>${i + 1}</i>${t}</span>`).join('')}</div><p class="mm-q" aria-live="polite">${q}</p><div class="mm-b"></div></div>`; return el.querySelector('.mm-b'); };
    const q = t => { el.querySelector('.mm-q').textContent = t; };
    const card = c => `<span class="mm-c">${c}</span>`;

    function round() {
      if (dead) return; const lv = L.level, R = row(lv, kind++), b = page(0, 'Click! Take one photo of the whole row.'); b.innerHTML = `<div class="mm-row photo">${R.map(card).join('')}</div>`; sfx.tick();
      api.after(1400 + R.length * Math.max(480, 900 - lv * 40), () => film(R, lv));
    }
    /** Up to level 4 the film is shown with its words; then he makes the story; from level 9 the film runs only in his head. */
    function film(R, lv) {
      if (lv >= 9) { const b = page(1, 'Now run your own film. Close your eyes if you like.'); b.innerHTML = '<div class="mm-dark"></div>'; return api.after(1500 + R.length * 900, () => build(R)); }
      const b = page(1, ''), t = Math.max(2000, 3500 - lv * 170); let i = 0;
      const show = () => {
        if (i >= R.length) return build(R); const c = R[i], [name, how] = PIX[c]; if (!links.length) links = shuffle(LINK.map((_, k) => k)); const k = links.pop();
        if (!i) { b.innerHTML = `<div class="mm-film"><div class="mm-p in">${pic(name)}<b>${c}</b></div></div>`; q(how ? `${c} is the ${name}: ${how}.` : `${c} is the ${name}.`); }
        else { const p = PIX[R[i - 1]][0]; b.innerHTML = `<div class="mm-film ${ACT[k]}"><div class="mm-p a">${pic(p)}<b>${R[i - 1]}</b></div><div class="mm-p b in">${pic(name)}<b>${c}</b></div></div>`; q(lv < 5 ? (p === name ? `Two of them! The ${p} meets another ${name}.` : LINK[k].replace('{a}', p).replace('{b}', name)) : `What does the ${p} do with the ${name}?`); }
        i++; api.after(t, show);
      }; show();
    }
    function build(R) {
      const back = L.level >= 6 && rounds % 3 === 2, W = back ? [...R].reverse() : R, b = page(2, back ? 'Build the row backwards: the last one first.' : 'Play your film again and build the row.'), more = shuffle([...NUM, ...ABC].filter(c => !R.includes(c) && (R.some(x => /\d/.test(x)) || /\D/.test(c)) && (R.some(x => /\D/.test(x)) || /\d/.test(c)))).slice(0, Math.min(3, 10 - R.length > 1 ? 3 : 2));
      b.innerHTML = `<div class="mm-row">${W.map(() => '<span class="mm-c empty"></span>').join('')}</div><div class="mm-keys">${shuffle([...R, ...more]).map(c => `<button type="button" data-c="${c}">${c}</button>`).join('')}</div>`;
      const S = [...b.querySelectorAll('.mm-c')]; let at = 0, over = false;
      b.querySelector('.mm-keys').onclick = ev => { const k = ev.target.closest('button'); if (!k || over || k.disabled) return;
        if (k.dataset.c === W[at]) { S[at].textContent = W[at]; S[at].className = 'mm-c ok'; k.disabled = true; sfx.tick(); if (++at === W.length) { over = true; beep(880, .15); q('That is the row. Look at it once more.'); api.after(1600, () => speakIt(R, true)); } }
        else { over = true; shake(k); beep(200, .2, 'triangle'); q('Almost! This is the row. See your film once more.'); S.forEach((s, i) => { if (i >= at) { s.textContent = W[i]; s.className = 'mm-c miss'; } }); api.after(2200 + R.length * 450, () => speakIt(R, false)); } };
    }
    /** Eyes covered: he says the row. A bell tells him when to look. */
    async function speakIt(R, built) {
      if (dead) return; const b = page(3, 'Cover your eyes. See your film. Say the row out loud.'); b.innerHTML = '<div class="mm-dark"><i class="mm-ear"></i><div class="mm-wv"></div></div><button type="button" class="big-btn" id="mmSaid">I said it</button>'; const done = b.querySelector('#mmSaid'); done.disabled = true; let over = false, talk = 0, quiet = 0, voice = true;
      const wave = () => { const h = b.querySelector('.mm-wv'); if (h) KXWave.on(h, V.an(), { dark: true, gate: () => !over && V.hears() }); }, free = () => { if (!voice) return; voice = false; if (!over && !dead && mic === 1) { V.clear(); V.skip(150); wave(); } }; coach.tell('eyes', free); setTimeout(free, 6000);   // his row is listened to after her sentence, and never later than this
      if (V && !mic) { mic = 2; try { await V.open(); mic = 1; why = await Promise.race([V.ready(false), new Promise(ok => setTimeout(() => ok('net'), 6000))]); } catch (e) { mic = 3; } if (dead) return mic === 1 && V.close(); }
      if (!b.isConnected || over) return; if (mic === 1) { V.clear(); if (!voice) wave(); } const t0 = api.now(), min = 1200 + R.length * 350;
      const end = async () => { if (over || dead) return; over = true; let ok = null; beep(988, .18); setTimeout(() => beep(1319, .3), 170); if (mic === 1 && !why && V.text) { const t = await Promise.race([V.text(), new Promise(z => setTimeout(() => z(null), 6000))]); if (dead) return; if (t != null) ok = heard(R, t) || null; } look(R, built, ok); };
      const tick = () => { if (over || !b.isConnected) return; const s = api.now() - t0; if (s > min) done.disabled = false; if (mic === 1 && !voice) { const on = V.level() > .014; el.querySelector('.mm-ear').classList.toggle('on', on); if (on) { talk += .1; quiet = 0; } else quiet += .1; if (talk > R.length * .16 && quiet > 2.4 && s > min) return end(); } api.after(100, tick); }; tick();
      done.onclick = end;
    }
    /** Eyes open: the Mac heard it, or he compares by himself. */
    function look(R, built, ok) {
      const b = page(3, ok ? 'I heard every one. Open your eyes!' : 'Open your eyes. Is this what you said?'); b.innerHTML = `<div class="mm-row">${R.map(c => `<span class="mm-c pic">${c}${pic(PIX[c][0])}</span>`).join('')}</div>${ok ? '' : '<div class="row"><button type="button" class="big-btn" id="mmY">Yes, all of it</button><button type="button" class="ghost" id="mmN">I missed one</button></div>'}`;
      const fin = good => { const all = built && good; rounds++; if (good) { said++; } if (all) { full++; best = Math.max(best, R.length); } const up = all ? L.ok() : L.no(); upd(); if (up === 'up') { sfx.win(); coach.heard('up'); } else if (all) sfx.good(); else sfx.bad(); q(up === 'up' ? `Level ${L.level}! A harder row comes now.` : all ? praise() : 'Good try. The next row is a new film.'); const r = b.querySelector('.row'); if (r) r.remove(); api.after(all ? 1500 : 2300, round); };
      if (ok) return fin(true); b.querySelector('#mmY').onclick = () => fin(true); b.querySelector('#mmN').onclick = () => fin(false);
    }
    upd(); round();
    return { stop() { dead = true; if (mic === 1 && V) V.close(); mic = 0; upd(); } };
  }
  return { start, heard, signs, row, PIX, N };
})();
