'use strict';
/* World Explorer — 12 geography lessons for Joshua (8), all English.
 * Each lesson: picture cards read aloud with word-by-word highlighting → Explorer Quiz (8 of 14 questions;
 * any wrong answer = a new set, until all 8 are right) → passport stamp. Lessons open one after another.
 * Points (once per lesson): Learn 2 + Quiz 8.  Content: lessons/index.js (GEO_INDEX) + lessons/NN.js (GEO_LESSON). */
(function () {
  const APP = 'kmgeo';
  const STEPS = [{ id: 'learn', en: 'Learn', points: 2 }, { id: 'quiz', en: 'Quiz', points: 8 }];
  const HUB = KX.requireApp(APP);
  if (!HUB) return;
  const $ = s => document.querySelector(s);
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  $('#demo').hidden = KX.LIVE;
  const INDEX = window.GEO_INDEX || [];
  const KEY = KX.key(APP + '-v1');
  const St = Object.assign({ done: {} }, KX.ls.get(KEY, {}));      // done: { "1": { learn: true, quiz: true, tries: 2 } }
  const save = () => KX.ls.set(KEY, St);
  const rec = n => St.done[n] || (St.done[n] = {});
  const passed = n => !!rec(n).quiz;
  const unlocked = n => n === 1 || passed(n - 1);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const say = t => { try { KXVoice.speak(t, { lang: 'en-US' }); } catch (e) { /* ignore */ } };

  function show(id) { ['home', 'lesson'].forEach(x => { $('#' + x).hidden = x !== id; }); scrollTo(0, 0); }

  /* ---------- home ---------- */
  function renderHome() {
    stopVoice(); show('home');
    const stamps = INDEX.filter(l => passed(l.n)).length;
    $('#passport').innerHTML = `🛂 Passport<b>${stamps} / ${INDEX.length}</b>stamps`;
    const box = $('#journey'); box.innerHTML = '';
    const next = INDEX.find(l => !passed(l.n));
    INDEX.forEach(l => {
      const open = unlocked(l.n), ok = passed(l.n);
      const b = mk('button', 'stop' + (ok ? ' done' : open ? '' : ' locked') + (next && next.n === l.n ? ' next' : '')); b.type = 'button';
      b.innerHTML = `${ok ? '<span class="stamp">STAMP<br>✓</span>' : ''}<span class="n">Lesson ${l.n}</span><span class="em">${l.emoji}</span>
        <h3>${esc(l.title)}</h3><span class="tg">${esc(l.tagline)}</span>
        <span class="st">${ok ? '✓ Stamp earned · tap to review' : open ? (rec(l.n).learn ? 'Quiz time ▶' : 'Start lesson ▶') : `🔒 Finish Lesson ${l.n - 1} first`}</span>`;
      if (open) b.onclick = () => openLesson(l.n); else b.disabled = true;
      box.appendChild(b);
    });
  }

  /* ---------- loading ---------- */
  function load(n) {
    if (window.__geo[n]) return Promise.resolve(window.__geo[n]);
    const meta = INDEX.find(l => l.n === n) || {};
    return new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = `lessons/${String(n).padStart(2, '0')}.js?v=${meta.v || 1}`;
      s.onload = () => (window.__geo[n] ? res(window.__geo[n]) : rej(new Error('empty'))); s.onerror = rej; document.head.appendChild(s);
    });
  }

  /* ---------- a lesson ---------- */
  let L = null, ci = 0;
  async function openLesson(n) {
    try { L = await load(n); } catch (e) { alert('Could not open this lesson. Check the internet and try again.'); return; }
    show('lesson');
    $('#lNum').textContent = `Lesson ${L.n} of ${INDEX.length}`;
    $('#lTitle').textContent = `${L.emoji} ${L.title}`;
    if (rec(L.n).learn && !passed(L.n)) startQuiz(); else startLearn();
  }
  function drawSteps(on) {
    const r = rec(L.n);
    $('#steps').innerHTML = STEPS.map(s => `<span class="${r[s.id] ? 'ok' : s.id === on ? 'on' : ''}">${r[s.id] ? '✓ ' : ''}${s.en}</span>`).join('');
  }
  function section(id) { ['learn', 'quiz', 'done'].forEach(x => { $('#' + x).hidden = x !== id; }); drawSteps(id); }

  // cards: 0 = intro (goals), 1..n = lesson cards, n+1 = key words
  const pages = () => 2 + L.cards.length;
  function startLearn() { ci = 0; section('learn'); drawCard(); }
  function drawCard() {
    stopVoice();
    const box = $('#cardBox'); box.innerHTML = ''; box.className = 'card scard';
    $('#cardBar').style.width = `${(ci + 1) / pages() * 100}%`;
    let speakText = '';
    if (ci === 0) {
      box.classList.add('noimg');
      const d = mk('div');
      d.innerHTML = `<div class="em">${L.emoji}</div><h2>${esc(L.title)}</h2><p class="txt">${esc(L.tagline)}</p><h3>In this lesson you will learn:</h3>`;
      const ul = mk('ul', 'goals'); L.goals.forEach(g => ul.appendChild(mk('li', '', g))); d.appendChild(ul);
      box.appendChild(d);
      speakText = `${L.title}. ${L.tagline}. In this lesson you will learn: ${L.goals.join('. ')}.`;
    } else if (ci === pages() - 1) {
      box.classList.add('noimg');
      const d = mk('div'); d.innerHTML = `<div class="em">📒</div><h2>Explorer Words</h2><p class="muted">Remember these words — they help you in the quiz!</p>`;
      const w = mk('div', 'words'); L.words.forEach(x => { const c = mk('div'); c.innerHTML = `<b>${esc(x.word)}</b>${esc(x.meaning)}`; w.appendChild(c); }); d.appendChild(w);
      box.appendChild(d);
      speakText = L.words.map(x => `${x.word}: ${x.meaning}.`).join(' ');
    } else {
      const c = L.cards[ci - 1];
      if (!c.img) box.classList.add('noimg');
      const d = mk('div');
      d.innerHTML = `<div class="em">${c.emoji}</div><h2>${esc(c.title)}</h2>`;
      const p = mk('p', 'txt'); d.appendChild(p);
      // wrap words for highlighting; remember each word's character range in the spoken text
      const text = c.text; let at = 0;
      text.split(/(\s+)/).forEach(tok => {
        if (/^\s+$/.test(tok) || !tok) { p.appendChild(document.createTextNode(tok)); at += tok.length; return; }
        const s = mk('span', 'w', tok); s.dataset.a = at; s.dataset.b = at + tok.length; p.appendChild(s); at += tok.length;
      });
      if (c.fact) { const f = mk('div', 'fact'); f.innerHTML = `<b>💡 Did you know?</b> ${esc(c.fact)}`; d.appendChild(f); }
      box.appendChild(d);
      if (c.img) {
        const fig = mk('figure', 'pic'); const im = new Image(); im.alt = c.img.caption; im.loading = 'lazy'; im.src = c.img.src;
        im.onerror = () => { fig.remove(); box.classList.add('noimg'); };
        fig.append(im, mk('figcaption', '', c.img.caption)); box.appendChild(fig);
      }
      speakText = text;
    }
    $('#prevCard').disabled = ci === 0;
    $('#nextCard').textContent = ci === pages() - 1 ? (rec(L.n).learn ? 'Go to the quiz ›' : '✓ I learned it! Quiz ›') : 'Next ›';
    $('#listenBtn').textContent = '🔊 Listen';
    $('#listenBtn').onclick = () => (speaking ? stopVoice() : speak(speakText));
  }

  /* read aloud with word highlighting (real word events when the voice gives them, estimated timing otherwise) */
  let speaking = false, timers = [], token = 0;
  function stopVoice() { token++; speaking = false; timers.forEach(clearTimeout); timers = []; try { KXVoice.stop(); } catch (e) { /* ignore */ } document.querySelectorAll('.w.hl').forEach(x => x.classList.remove('hl')); const b = $('#listenBtn'); if (b) b.textContent = '🔊 Listen'; }
  function speak(text) {
    stopVoice(); const tok = token; speaking = true; $('#listenBtn').textContent = '⏸ Stop';
    const spans = [...document.querySelectorAll('#cardBox .w')];
    const light = s => { spans.forEach(x => x.classList.remove('hl')); if (s) s.classList.add('hl'); };
    let got = false;
    const estimate = () => {
      let k = 0;
      const step = () => { if (tok !== token || got || k >= spans.length) return; light(spans[k]); const w = spans[k].textContent; k++;
        timers.push(setTimeout(step, (60000 / 160) * Math.max(0.6, Math.min(2.2, w.length / 5.5)) + (/[,;:]$/.test(w) ? 220 : /[.?!]$/.test(w) ? 380 : 0))); };
      step();
    };
    KXVoice.speak(text, { lang: 'en-US', rate: 0.95,
      onWord: at => { if (tok !== token) return; got = true; light(spans.find(s => at >= +s.dataset.a && at < +s.dataset.b) || spans.find(s => +s.dataset.a >= at)); },
      onEnd: () => { if (tok !== token) return; speaking = false; light(null); $('#listenBtn').textContent = '🔊 Listen again'; } });
    if (spans.length) { if (!KXVoice.wordEvents) estimate(); else timers.push(setTimeout(() => { if (!got && tok === token) estimate(); }, 1400)); }
  }
  $('#prevCard').onclick = () => { if (ci > 0) { ci--; drawCard(); } };
  $('#nextCard').onclick = () => {
    if (ci < pages() - 1) { ci++; drawCard(); return; }
    stopVoice(); award('learn'); startQuiz();
  };
  $('#backBtn').onclick = renderHome;

  /* ---------- quiz ---------- */
  let set = [], tries = 0;
  function startQuiz() { tries = 0; section('quiz'); newSet(); }
  function newSet() {
    tries++;
    const prev = new Set(set.map(q => q.q));
    const fresh = shuffle(L.mcq.filter(q => !prev.has(q.q)));
    set = fresh.concat(shuffle(L.mcq.filter(q => prev.has(q.q)))).slice(0, 8)
      .map(q => { const order = shuffle([0, 1, 2, 3]); return { q: q.q, options: order.map(i => q.options[i]), answer: order.indexOf(q.answer), explain: q.explain, pick: null }; });
    const box = $('#qList'); box.innerHTML = '';
    set.forEach((q, i) => {
      const d = mk('div', 'q'); d.appendChild(mk('h3', '', `${i + 1}. ${q.q}`));
      const o = mk('div', 'opts'); o.setAttribute('role', 'radiogroup');
      q.options.forEach((t, k) => {
        const b = mk('button', 'opt', t); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false');
        b.onclick = () => { if (q.locked) return; q.pick = k; [...o.children].forEach((x, j) => x.setAttribute('aria-checked', String(j === k))); };
        o.appendChild(b);
      });
      d.appendChild(o); box.appendChild(d); q.el = d;
    });
    $('#qScore').textContent = tries > 1 ? `Try ${tries} — new questions!` : '';
    $('#checkBtn').textContent = 'Check my answers'; $('#checkBtn').onclick = check;
    scrollTo(0, 0);
  }
  function check() {
    const miss = set.findIndex(q => q.pick == null);
    if (miss >= 0) { set[miss].el.scrollIntoView({ block: 'center', behavior: 'smooth' }); $('#qScore').textContent = `Please answer question ${miss + 1} too.`; return; }
    let right = 0;
    set.forEach(q => {
      q.locked = true; const bs = [...q.el.querySelectorAll('.opt')];
      bs[q.answer].classList.add('right');
      if (q.pick === q.answer) right++; else { bs[q.pick].classList.add('wrong'); q.el.appendChild(mk('div', 'ex', '💡 ' + q.explain)); }
    });
    $('#qScore').textContent = `${right} / 8 right`;
    if (right === 8) { award('quiz', { correct: 8, total: 8 }); finish(); }
    else { say('Almost! Read the tips, then try new questions.'); $('#checkBtn').textContent = '↻ Try new questions'; $('#checkBtn').onclick = newSet; }
  }

  /* ---------- points ---------- */
  function award(step, extra = {}) {
    const r = rec(L.n); if (r[step]) return;
    r[step] = true; if (step === 'quiz') r.tries = tries; save();
    const S = STEPS.find(s => s.id === step);
    KX.submit(APP, { points: S.points, correct: extra.correct || 0, total: extra.total || 0,
      detail: { lesson: L.n, title: L.title, step, stepName: S.en, tries: step === 'quiz' ? tries : undefined, summary: `Lesson ${L.n} ${L.title}: ${S.en}` } });
  }
  function finish() {
    section('done');
    const nx = INDEX.find(l => l.n === L.n + 1);
    $('#stampCard').innerHTML = `<div class="bigstamp"><div><span>${L.emoji}</span>LESSON ${L.n}</div></div>
      <h2>Stamp earned: ${esc(L.title)}!</h2><div class="pts">+${STEPS.reduce((s, x) => s + x.points, 0)} ⭐ for this lesson</div>
      <p class="muted">${tries === 1 ? 'All 8 right on the first try — amazing explorer!' : `You got them all right on try ${tries}. Never giving up — that’s a real explorer!`}</p>`;
    const row = mk('div', 'row'); row.style.justifyContent = 'center';
    if (nx) { const b = mk('button', 'btn big', `Next: ${nx.emoji} ${nx.title} ›`); b.type = 'button'; b.onclick = () => openLesson(nx.n); row.appendChild(b); }
    else { $('#stampCard').insertAdjacentHTML('beforeend', '<h2>🏆 You finished the whole World Explorer course!</h2>'); }
    const h = mk('button', 'btn ghost big', 'Back to the map'); h.type = 'button'; h.onclick = renderHome; row.appendChild(h);
    $('#stampCard').appendChild(row);
    say(`Stamp earned! Well done, explorer!`);
  }

  if (window.KXNav) KXNav.guard = () => { stopVoice(); return true; };

  /* ---------- progress from other devices ---------- */
  async function syncFromServer() {
    try {
      const o = await KX.parentOverview('2026-12-01', KX.dayKey());
      let changed = false;
      ((o && o.results) || []).forEach(x => {
        const d = x.detail || {};
        if (x.username !== HUB.kid.username || x.app !== APP || !d.lesson || !d.step) return;
        const r = rec(d.lesson); if (!r[d.step]) { r[d.step] = true; changed = true; }
      });
      if (changed) { save(); if (!$('#home').hidden) renderHome(); }
    } catch (e) { /* offline */ }
  }
  renderHome();
  syncFromServer();
})();
