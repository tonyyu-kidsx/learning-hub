'use strict';
/* Mandala Training (31 Dec 2026), 8 minutes, for a child of 7 to 8: 1. follow a flower line slowly (calm hand and eye), 2. look at a mandala and build it again from memory,
 * 3. finish a pattern: turning, taking turns, mirror, finding parts that do not fit, 4. colour an own mandala from the middle to the edge.
 * Steps 2 and 3 have their own levels (1 to 12): two right in a row = harder, two wrong in a row = easier. It trains remembering patterns, symmetry and staying calm; no more is promised. */
window.RBRing = (function () {
  const K = KXMandala, any = a => a[Math.floor(Math.random() * a.length)], num = n => Math.floor(Math.random() * n), mixed = n => shuffle([...Array(n).keys()]);
  /* design, parts to remember, colours, how many times the pattern turns (one place seen = the others known) */
  const MEM = [['p6w6', 3, 2, 1], ['p6w6', 4, 2, 1], ['p6w6', 5, 3, 1], ['p8w8', 6, 3, 1], ['p8k8', 6, 3, 2], ['p8w8', 8, 3, 2], ['p6w6b12', 9, 3, 3], ['p8k8b8', 10, 4, 2], ['p6k6w12', 12, 4, 3], ['p8k8w8', 12, 4, 2], ['p6s6w12', 15, 4, 3], ['p8s8w16', 16, 5, 2]];
  /* design, and for every ring after how many parts the pattern starts again; 'm' = mirror */
  const FIT = [['p4w4', [1, 1]], ['p6w6', [1, 2]], ['p6w6', [2, 3]], ['p6b6', 'm'], ['p6w12', [2, 3]], ['p8w8', 'm'], ['p6k6w12', [2, 3, 2]], ['p8k8w8', [2, 4, 2]], ['p6b6w12', 'm'], ['p6s6w12', [3, 2, 4]], ['p8k8w8', 'm'], ['p8s8w16', [4, 2, 4]]];
  const OWN = ['p8k8w8b16', 's8p8k8w16', 'p6b6w12k12', 'b8s8p8w16', 'p12w12k12b12', 'k6p6s12b12', 'p8w8s16b16', 'b6k6p12w12'];
  /** A mandala to remember. */
  function memory(lv) { const [d, k, c, s] = MEM[lv - 1], rings = K.parse(d).rings, C = K.cells(rings), col = C.map(() => 0), use = shuffle([1, 2, 3, 4, 5]).slice(0, c); const spots = shuffle(C.map((x, i) => [x, i]).filter(([x]) => x.ring && x.i < rings[x.ring - 1].n / s)).slice(0, k / s); spots.forEach(([x, i], q) => { const n = rings[x.ring - 1].n; for (let j = 0; j < s; j++) col[i + j * n / s] = use[q % c]; }); return { rings, col, use, k, s }; }
  /** A mandala with a rule. given = the parts that are there from the start. */
  function pattern(lv) {
    const [d, rule] = FIT[lv - 1], rings = K.parse(d).rings, use = shuffle([1, 2, 3, 4, 5]).slice(0, lv < 3 ? 3 : 4), col = [use[0]], given = [true];
    rings.forEach((g, r) => { const m = rule === 'm', p = m ? g.n / 2 : rule[r]; let seq; do { seq = Array.from({ length: p }, () => any(use)); } while (p > 1 && (new Set(seq).size < 2 || !m && [...Array(p - 1).keys()].some(q => p % (q + 1) === 0 && seq.every((x, i) => x === seq[i % (q + 1)])))); for (let i = 0; i < g.n; i++) { col.push(m && i >= p ? seq[g.n - 1 - i] : seq[i % p]); given.push(i < p); } });
    return { rings, col, given, use, mirror: rule === 'm' };
  }

  function start(el, api, L, F, coach) {
    let dead = false, phase = -1, run = 0, end = 0, near = 0, all = 0, art = '', color = 1, startOwn = 0, full = false, n = { m: 0, mr: 0, f: 0, fr: 0 };
    const T = () => api.now() * 480000 / api.realDuration, PH = [['Slow line', 70], ['Remember', 215], ['Find the rule', 345], ['My mandala', 480]];
    const upd = () => api.score({ art, level: L.level, fit: F.level, trace: all ? Math.round(100 * near / all) : null, summary: [all ? `Slow line ${Math.round(100 * near / all)}%` : '', n.m ? `Remember: level ${L.level}, ${n.mr}/${n.m} right` : '', n.f ? `Rule: level ${F.level}, ${n.fr}/${n.f} right` : '', art ? 'own mandala' + (full ? ' finished' : ' started') : ''].filter(Boolean).join(' · ') || 'Not started yet' });
    const page = (q, sub) => { run++; el.innerHTML = `<div class="mr"><div class="mm-st">${PH.map(([t], i) => `<span class="${i === phase ? 'on' : i < phase ? 'was' : ''}"><i>${i + 1}</i>${t}</span>`).join('')}</div><p class="mm-q" aria-live="polite">${q}</p><div class="mr-b"><div class="mr-c"></div><div class="mr-t"></div></div><p class="mr-s">${sub || ''}</p></div>`; return { my: run, c: $('.mr-c', el), t: $('.mr-t', el), q: x => { $('.mm-q', el).textContent = x; }, s: x => { $('.mr-s', el).textContent = x; } }; };
    const later = (ms, my, fn) => api.after(ms, () => { if (!dead && run === my) fn(); });
    const next = () => { if (dead) return; phase++; end = PH[phase][1] * 1000; upd(); [trace, remember, rule, choose][phase](); };
    /** The next round of this step, or the next step when its time is over. */
    const go = fn => { if (T() >= end) next(); else fn(); };
    const watch = () => { if (dead) return; if (phase < 3 && T() > end + 40000) next(); api.after(1000, watch); };

    /** Colours and painting: a tap, or a finger that slides over the parts. */
    function paint(g, use, cells, can, onto) {
      if (!use.includes(color)) color = use.find(Boolean); g.t.innerHTML = `<div class="mr-p" role="group" aria-label="Colours">${use.map(c => `<button type="button" data-c="${c}" aria-label="${c ? K.NAME[c] : 'white again'}" aria-pressed="${c === color}" style="--k:${K.COL[c]}"></button>`).join('')}</div>`;
      g.t.querySelector('.mr-p').onclick = e => { const b = e.target.closest('button'); if (!b) return; color = +b.dataset.c; $$('.mr-p button', g.t).forEach(x => x.setAttribute('aria-pressed', x === b)); };
      let down = false; const put = e => { const t = document.elementFromPoint(e.clientX, e.clientY), k = t && t.closest('.mr-c') === g.c && t.dataset.k != null ? +t.dataset.k : -1; if (k < 0 || !can(k) || cells[k] === color) return; cells[k] = color; t.setAttribute('fill', K.COL[color]); t.classList.remove('miss'); sfx.tick(); onto(k); };
      g.c.onpointerdown = e => { down = true; put(e); }; g.c.onpointermove = e => { if (down && e.buttons) put(e); else down = false; }; g.c.onpointerup = g.c.onpointercancel = () => { down = false; };
    }
    const btn = (g, t, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'big-btn'; b.textContent = t; b.onclick = () => { if (!dead && run === g.my) fn(b); }; g.t.append(b); return b; };
    const part = (g, k) => g.c.querySelector(`[data-k="${k}"]`);

    /* 1. The ladybird walks along the flower line; it waits when the finger is somewhere else. */
    function trace() {
      const w = any([4, 5, 6, 8]), N = 720, pts = Array.from({ length: N + 1 }, (_, i) => { const a = i * 2 * Math.PI / N, r = 158 + 58 * Math.cos(w * a); return [250 + r * Math.sin(a), 250 - r * Math.cos(a)]; }), path = a => 'M' + a.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L');
      const g = page('Stay on the dot. Slow and soft, all the way around.', 'Breathe in on the way out, breathe out on the way in. The dot waits for you.'); g.c.innerHTML = `<svg viewBox="0 0 500 500" class="mdl-pic" role="img" aria-label="A flower line with a dot that moves"><circle cx="250" cy="250" r="244" fill="#fffdf7" stroke="#1f2a44" stroke-width="3"/><path d="${path(pts)}Z" fill="none" stroke="#d9cfb8" stroke-width="16" stroke-linejoin="round"/><path class="done" fill="none" stroke="#2f6fb5" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/><circle class="dot" r="17" fill="#e4572e" stroke="#fff" stroke-width="4"/></svg>`;
      const S = g.c.firstChild, D = S.querySelector('.dot'), Q = S.querySelector('.done'); let at = 0, px = null, t0 = api.now(), shown = -1, over = false; const step = N / (44000 * api.realDuration / 480000);
      const see = e => { const r = S.getBoundingClientRect(); px = [(e.clientX - r.left) * 500 / r.width, (e.clientY - r.top) * 500 / r.height]; }; S.style.touchAction = 'none'; S.onpointerdown = see; S.onpointermove = see; S.onpointerleave = () => { px = null; }; S.onpointerup = e => { if (e.pointerType !== 'mouse') px = null; };
      const tick = () => { if (over) return; const t = api.now(), dt = Math.min(200, t - t0); t0 = t; const p = pts[Math.min(N, Math.floor(at))], ok = px && Math.hypot(px[0] - p[0], px[1] - p[1]) < 44; if (ok || at) { all += dt; if (ok) near += dt; } if (ok) at = Math.min(N, at + dt * step); const i = Math.floor(at), z = pts[i]; D.setAttribute('cx', z[0]); D.setAttribute('cy', z[1]); D.classList.toggle('wait', !ok); if (i !== shown) { shown = i; Q.setAttribute('d', path(pts.slice(0, i + 1))); }
        if (at >= N || T() >= end) { over = true; upd(); g.q(at >= N ? 'Beautiful. Your hand is calm now.' : 'Good slow work.'); if (at >= N) sfx.good(); return later(1600, g.my, next); } later(40, g.my, tick); }; tick();
    }

    /* 2. Look, then build it again. */
    function remember() {
      const M = memory(L.level), wait = 2600 + M.k / M.s * 800 + (M.s > 1 ? 900 : 0), g = page(M.s > 1 ? 'Look! The pattern goes around. Take a photo of it.' : 'Look at the coloured parts. Take a photo of them.', `Level ${L.level} · ${M.k} coloured parts`); g.c.innerHTML = K.svg(M.rings, M.col, { label: 'A mandala to remember' }); g.t.innerHTML = '<div class="mr-w"><i></i></div>'; g.t.querySelector('i').style.animationDuration = wait + 'ms';
      later(wait, g.my, () => { g.c.innerHTML = ''; g.t.innerHTML = ''; g.q('Close your eyes for a moment. See it in the dark.'); later(1500, g.my, () => {
        const mine = M.col.map(() => 0); g.q('Now build it again.'); g.c.innerHTML = K.svg(M.rings, mine, { label: 'An empty mandala' }); let b, over = false; paint(g, [...M.use, 0], mine, k => k > 0 && !over, () => { const c = mine.filter(Boolean).length; b.disabled = !c; g.s(`Level ${L.level} · ${c} of ${M.k} parts coloured`); });
        b = btn(g, 'Check', () => { over = true; b.remove(); const bad = M.col.map((c, k) => c === mine[k] ? -1 : k).filter(k => k >= 0), ok = bad.length <= (M.k >= 8 ? 1 : 0); n.m++; if (ok) n.mr++; const up = ok ? L.ok() : L.no(); M.col.forEach((c, k) => { part(g, k).setAttribute('fill', K.COL[c]); }); bad.forEach(k => part(g, k).classList.add('miss')); if (up === 'up') { sfx.win(); coach.heard('up'); } else if (ok) sfx.good(); else sfx.bad(); upd();
          g.q(up === 'up' ? `Level ${L.level}! A bigger pattern comes now.` : ok ? bad.length ? 'Very good! Only one part was different.' : praise() : `${bad.length} ${bad.length === 1 ? 'part was' : 'parts were'} different. This is how it looked.`); later(ok ? 1700 : 3400, g.my, () => go(remember)); }); b.disabled = true;
      }); });
    }

    /* 3. Finish the pattern; every third time: which parts do not fit? */
    let turn = 0;
    function rule() {
      const lv = F.level, M = pattern(lv), odd = lv >= 3 && ++turn % 3 === 0 && !M.mirror; if (odd) return wrongOnes(M, lv);
      const mine = M.col.map((c, k) => M.given[k] ? c : 0), g = page(M.mirror ? 'The red line is a mirror. Make the left side match the right side.' : 'Find the rule. Go on with it all the way around.', `Level ${lv} · clockwise, one ring after another`);
      const draw = () => { g.c.innerHTML = K.svg(M.rings, mine, { label: 'A mandala that is not finished', extra: M.mirror ? '<path d="M250 4V496" stroke="#e4572e" stroke-width="5" pointer-events="none"/>' : '' }); }; draw(); let b, tries = 0, over = false;
      paint(g, M.use, mine, k => !M.given[k] && !over, () => { b.disabled = mine.some(c => !c); });
      b = btn(g, 'Check', () => { const bad = M.col.map((c, k) => c === mine[k] ? -1 : k).filter(k => k >= 0); tries++;
        if (bad.length && tries < 2) { sfx.bad(); b.disabled = true; bad.forEach(k => { mine[k] = 0; const p = part(g, k); p.setAttribute('fill', '#fff'); p.classList.add('miss'); }); g.q(`${bad.length} ${bad.length === 1 ? 'part does' : 'parts do'} not fit yet. Say the colours in order: what comes next?`); return; }
        over = true; b.remove(); const ok = !bad.length && tries === 1; done(g, M, ok, bad, !bad.length ? tries === 1 ? praise() : 'Now it fits! You found it yourself.' : 'This is the rule. Follow it once with your eyes.'); }); b.disabled = true;
    }
    function done(g, M, ok, bad, text) { n.f++; if (ok) n.fr++; const up = ok ? F.ok() : F.no(); M.col.forEach((c, k) => { part(g, k).setAttribute('fill', K.COL[c]); }); bad.forEach(k => part(g, k).classList.add('miss')); if (up === 'up') { sfx.win(); coach.heard('up'); } else if (ok) sfx.good(); else if (bad.length) sfx.bad(); upd(); g.q(up === 'up' ? `Level ${F.level}! A new rule comes now.` : text); later(bad.length ? 3200 : 1700, g.my, () => go(rule)); }
    function wrongOnes(M, lv) {
      const w = lv > 9 ? 3 : lv > 6 ? 2 : 1, spots = shuffle(M.col.map((_, k) => k).filter(k => k && !M.given[k])).slice(0, w), bad = new Set(spots), mine = [...M.col]; spots.forEach(k => { mine[k] = any(M.use.filter(c => c !== M.col[k])); });
      const g = page(w === 1 ? 'One part does not fit the rule. Tap it.' : `${w} parts do not fit the rule. Tap them.`, `Level ${lv} · look at one ring after another`); g.c.innerHTML = K.svg(M.rings, mine, { label: 'A mandala with parts that do not fit' }); let miss = 0, over = false;
      g.c.onclick = e => { const k = e.target.dataset.k == null ? -1 : +e.target.dataset.k; if (over || k < 1) return; if (bad.has(k)) { bad.delete(k); e.target.setAttribute('fill', K.COL[M.col[k]]); e.target.classList.add('ok'); beep(880, .12); if (!bad.size) { over = true; done(g, M, !miss, [], miss ? 'You found it in the end. Good searching!' : praise()); } } else if (++miss >= 3) { over = true; done(g, M, false, [...bad], 'Here it was. Say the colours in order, then you hear it.'); } else { shake(g.c); beep(200, .2, 'triangle'); g.q('That one fits. Say the colours of the ring in order.'); } };
    }

    /* 4. His own one, from the middle to the edge. */
    function choose() { const g = page('Which mandala do you want to colour today?', 'It is yours: every choice is right.'); g.c.className = 'mr-o'; shuffle(OWN).slice(0, 3).forEach((d, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `Mandala ${i + 1}`); b.innerHTML = K.show(d); b.onclick = () => { if (run === g.my) own(d); }; g.c.append(b); }); }
    function own(d) {
      const rings = K.parse(d).rings, C = K.cells(rings), mine = C.map(() => 0); let r = 0, fin = null; startOwn = T(); const g = page('Start in the middle. Ring after ring, with calm hands.', 'Choose three to five colours that feel good together.'); g.c.innerHTML = K.svg(rings, mine, { label: 'Your own mandala' });
      const light = () => C.forEach((c, k) => part(g, k).classList.toggle('far', c.ring > r)); light();
      const ready = () => { if (fin || !full) return; if (T() - startOwn < 60000) return later(1000, g.my, ready); fin = btn(g, 'My mandala is finished', () => { hold(); }); };
      paint(g, [1, 2, 3, 4, 5, 6], mine, k => C[k].ring <= r, () => { while (r <= rings.length && C.every((c, k) => c.ring !== r || mine[k])) { r++; if (r <= rings.length) { beep(660, .12); g.q(r === rings.length ? 'The last ring. Take your time.' : 'Now the next ring.'); } } light(); art = `${d}:${mine.join('')}`; if (r > rings.length && !full) { full = true; sfx.good(); g.q('Your mandala is full. Look at it. You can still change colours.'); ready(); } upd(); });
      const hold = () => { g.c.onpointerdown = g.c.onpointermove = null; g.t.innerHTML = ''; g.c.classList.add('turn'); g.q('Look at the middle and breathe out slowly.'); g.s(''); later(5000, g.my, () => api.done()); };
    }
    next(); api.after(1000, watch);
    return { stop() { dead = true; upd(); } };
  }
  return { start, memory, pattern, MEM, FIT, OWN };
})();
