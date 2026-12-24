'use strict';
/* World Explorer — 12 geography lessons for Joshua (8), all English.
 * Each lesson: picture cards read aloud with word-by-word highlighting → Explorer Quiz (8 of 14 questions;
 * any wrong answer = a new set, until all 8 are right) → passport stamp. Any lesson can be opened (no locks); each shows
 * Completed / Incomplete / Not started, and a completed lesson shows the answers chosen in its quiz.
 * Progress comes from the server (KX.transactions), so it is the same on every computer.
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
  const state = n => passed(n) ? 'done' : (rec(n).learn || rec(n).opened) ? 'inc' : 'new';
  const LABEL = { done: 'Completed', inc: 'Incomplete', new: 'Not started' };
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
      const k = state(l.n), ok = k === 'done';
      const b = mk('button', 'stop' + (ok ? ' done' : '') + (next && next.n === l.n ? ' next' : '')); b.type = 'button';
      b.innerHTML = `${ok ? '<span class="stamp">STAMP<br>✓</span>' : ''}<span class="n">Lesson ${l.n}</span><span class="em">${l.emoji}</span>
        <h3>${esc(l.title)}</h3><span class="tg">${esc(l.tagline)}</span>
        <span class="lstate ${k}">${LABEL[k]}</span>
        <span class="st">${ok ? 'Tap to see your answers' : rec(l.n).learn ? 'Lesson read · quiz next ▶' : k === 'inc' ? 'Carry on ▶' : 'Start lesson ▶'}</span>`;
      b.onclick = () => openLesson(l.n);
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
    if (!rec(L.n).opened) { rec(L.n).opened = true; save(); }
    if (passed(L.n)) review(); else if (rec(L.n).learn) startQuiz(); else startLearn();
  }
  function drawSteps(on) {
    const r = rec(L.n);
    $('#steps').innerHTML = STEPS.map(s => `<span class="${r[s.id] ? 'ok' : s.id === on ? 'on' : ''}">${r[s.id] ? '✓ ' : ''}${s.en}</span>`).join('');
  }
  function section(id) { ['learn', 'quiz', 'done'].forEach(x => { $('#' + x).hidden = x !== id; }); drawSteps(id); }

  /* ---------- a completed lesson: the answers chosen in its quiz ---------- */
  function review() {
    stopVoice(); section('done'); const r = rec(L.n), box = $('#stampCard'); box.innerHTML = '';
    box.insertAdjacentHTML('beforeend', `<div class="bigstamp"><div><span>${L.emoji}</span>LESSON ${L.n}</div></div>
      <h2>Completed: ${esc(L.title)}</h2><p class="muted">${r.tries ? (r.tries === 1 ? 'All 8 right on the first try.' : `All 8 right on try ${r.tries}.`) : 'All 8 right.'}</p>`);
    const list = mk('div', 'review');
    if (r.answers && r.answers.length) {
      list.appendChild(mk('h3', 'rvh', 'Your answers'));
      r.answers.forEach((q, i) => {
        const d = mk('div', 'q'); d.appendChild(mk('h3', '', `${i + 1}. ${q.q}`)); const o = mk('div', 'opts');
        q.options.forEach((t, k) => { const b = mk('div', 'opt' + (k === q.answer ? ' right' : k === q.pick ? ' wrong' : ''), (k === q.pick ? '👉 ' : '') + t); o.appendChild(b); });
        d.appendChild(o); list.appendChild(d);
      });
    } else {
      list.appendChild(mk('h3', 'rvh', 'The quiz questions and answers'));
      list.appendChild(mk('p', 'muted', 'This lesson was finished before answers were saved, so here are all its questions with the right answers in green.'));
      L.mcq.forEach((q, i) => {
        const d = mk('div', 'q'); d.appendChild(mk('h3', '', `${i + 1}. ${q.q}`)); const o = mk('div', 'opts');
        q.options.forEach((t, k) => o.appendChild(mk('div', 'opt' + (k === q.answer ? ' right' : ''), t)));
        d.appendChild(o); list.appendChild(d);
      });
    }
    box.appendChild(list);
    const row = mk('div', 'row'); row.style.justifyContent = 'center';
    const a = mk('button', 'btn ghost big', '📖 Read the lesson again'); a.type = 'button'; a.onclick = startLearn; row.appendChild(a);
    const nx = INDEX.find(l => l.n > L.n && !passed(l.n)) || INDEX.find(l => !passed(l.n));
    if (nx) { const b = mk('button', 'btn big', `${rec(nx.n).learn ? 'Quiz' : 'Next'}: ${nx.emoji} ${nx.title} ›`); b.type = 'button'; b.onclick = () => openLesson(nx.n); row.appendChild(b); }
    const h = mk('button', 'btn ghost big', 'Back to the map'); h.type = 'button'; h.onclick = renderHome; row.appendChild(h);
    box.appendChild(row);
  }

  // cards: 0 = intro (goals), 1..n = lesson cards, n+1 = key words
  const pages = () => 2 + L.cards.length;
  function startLearn() { ci = 0; $('#toQuiz').hidden = true; section('learn'); drawCard(); }
  /* from the quiz: look at a card again, the quiz (questions and picks) waits */
  function peek(card) { stopVoice(); qY = scrollY; ci = card; $('#toQuiz').hidden = false; section('learn'); drawCard(); scrollTo(0, 0); }
  $('#toQuiz').onclick = () => { stopVoice(); startQuiz(true); };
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
    $('#nextCard').textContent = ci === pages() - 1 ? (passed(L.n) ? 'See my answers ›' : rec(L.n).learn ? 'Go to the quiz ›' : '✓ I learned it! Quiz ›') : 'Next ›';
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
    stopVoice(); if (passed(L.n)) return review(); award('learn'); startQuiz(true);
  };
  $('#backBtn').onclick = renderHome;

  /* ---------- quiz ---------- */
  let set = [], tries = 0, qY = 0;
  /* the set being answered is kept (this computer + the server), so leaving and coming back — here or on another
   * computer or app — shows the same questions with the answers already picked */
  let pushT = 0;
  function keepCur() {
    const r = rec(L.n); r.cur = { tries, done: !!set.done, at: Date.now(), set: set.map(({ el, locked, ...q }) => q) }; save();
    clearTimeout(pushT); const n = L.n, c = r.cur;
    if (KX.quizProgressSave) pushT = setTimeout(() => KX.quizProgressSave(APP, String(n), { cur: c }).catch(() => {}), 1200);
  }
  function restore(c) {
    tries = c.tries || 1; set = c.set.map(q => Object.assign({}, q)); set.n = L.n;
    if (c.done) { set.done = true; newSet(); } else drawSet();
  }
  function startQuiz(keep) {
    $('#toQuiz').hidden = true; section('quiz');
    if (keep && set.n === L.n && set.length && !set.done) { scrollTo(0, qY); return; }
    const c = rec(L.n).cur, n = L.n, have = !!(c && c.set && c.set.length);
    if (have) restore(c); else { set = []; $('#qList').innerHTML = '<p class="muted">⏳ Getting your questions…</p>'; $('#qScore').textContent = ''; }
    const fresh = () => { if (!have && L && L.n === n && !set.length) { tries = 0; newSet(); } };
    if (!KX.quizProgress) return fresh();
    KX.quizProgress(APP, String(n)).then(d => {      // answered on another computer (or in the other app) more recently?
      const s2 = d && d.cur, mine = rec(n).cur;
      if (!s2 || !s2.set || !s2.set.length || !L || L.n !== n || $('#quiz').hidden || passed(n) || (have && (s2.at || 0) <= ((mine && mine.at) || 0))) return fresh();
      rec(n).cur = s2; save(); restore(s2);
    }).catch(fresh);
  }
  $('#relearn').onclick = () => peek(0);
  /* which page of the lesson helps with a question: the card sharing the most words with it (never the answer itself) */
  const STOP = new Set('the a an and or of to in on is are was were be it its this that which what who how why when where does do did with for from at by as has have can most more than there their they them you your our we not all one some many very into about'.split(' '));
  const toks = t => (t.toLowerCase().match(/[a-z]+/g) || []).filter(w => w.length > 2 && !STOP.has(w)).map(w => w.replace(/(ies|es|s)$/, ''));
  function helpCard(q) {
    const want = new Set(toks(q.q + ' ' + q.options[q.answer] + ' ' + (q.explain || '')));
    const score = t => { const h = new Set(toks(t)); let n = 0; want.forEach(w => { if (h.has(w)) n++; }); return n; };
    let best = 1, bs = -1;
    L.cards.forEach((c, i) => { const s = score(c.title + ' ' + c.text + ' ' + (c.fact || '')); if (s > bs) { bs = s; best = i + 1; } });
    const ws = score(L.words.map(x => x.word + ' ' + x.meaning).join(' '));
    if (ws > bs + 1) best = pages() - 1;
    return best;
  }
  const cardName = k => k === pages() - 1 ? '📒 Explorer Words' : `${L.cards[k - 1].emoji} ${L.cards[k - 1].title}`;
  function newSet() {
    tries++;
    const prev = new Set(set.map(q => q.q));
    const fresh = shuffle(L.mcq.filter(q => !prev.has(q.q)));
    set = fresh.concat(shuffle(L.mcq.filter(q => prev.has(q.q)))).slice(0, 8)
      .map(q => { const order = shuffle([0, 1, 2, 3]); return { q: q.q, options: order.map(i => q.options[i]), answer: order.indexOf(q.answer), explain: q.explain, pick: null, card: helpCard(q) }; });
    set.n = L.n; qY = 0; keepCur(); drawSet(); scrollTo(0, 0);
  }
  function drawSet() {
    const box = $('#qList'); box.innerHTML = '';
    set.forEach((q, i) => {
      const d = mk('div', 'q'); d.appendChild(mk('h3', '', `${i + 1}. ${q.q}`));
      const o = mk('div', 'opts'); o.setAttribute('role', 'radiogroup');
      q.options.forEach((t, k) => {
        const b = mk('button', 'opt', t); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false');
        b.onclick = () => { if (q.locked) return; q.pick = k; [...o.children].forEach((x, j) => x.setAttribute('aria-checked', String(j === k))); keepCur(); };
        b.setAttribute('aria-checked', String(q.pick === k));
        o.appendChild(b);
      });
      const hb = mk('button', 'hintbtn', '💡 Hint'); hb.type = 'button'; hb.setAttribute('aria-expanded', 'false');
      const hint = mk('div', 'hint'); hint.hidden = true;
      hint.append(mk('span', '', `The answer is in the lesson card “${cardName(q.card)}”. Read it again, then come back!`));
      const go = mk('button', 'btn small', `📖 Open card ${q.card} of ${pages() - 1}`); go.type = 'button'; go.onclick = () => peek(q.card); hint.append(go);
      hb.onclick = () => { hint.hidden = !hint.hidden; hb.setAttribute('aria-expanded', String(!hint.hidden)); };
      d.append(o, hb, hint); box.appendChild(d); q.el = d;
    });
    $('#qScore').textContent = tries > 1 ? `Try ${tries} — new questions!` : '';
    $('#checkBtn').textContent = 'Check my answers'; $('#checkBtn').onclick = check;
  }
  function check() {
    const miss = set.findIndex(q => q.pick == null);
    if (miss >= 0) { set[miss].el.scrollIntoView({ block: 'center', behavior: 'smooth' }); $('#qScore').textContent = `Please answer question ${miss + 1} too.`; return; }
    let right = 0;
    set.forEach(q => {
      q.locked = true; q.el.querySelectorAll('.hintbtn,.hint').forEach(x => x.remove()); const bs = [...q.el.querySelectorAll('.opt')];
      bs[q.answer].classList.add('right');
      if (q.pick === q.answer) right++; else { bs[q.pick].classList.add('wrong'); q.el.appendChild(mk('div', 'ex', '💡 ' + q.explain)); }
    });
    $('#qScore').textContent = `${right} / 8 right`;
    if (right === 8) {
      const ans = set.map(q => ({ q: q.q, options: q.options, answer: q.answer, pick: q.pick }));
      set.done = true; rec(L.n).answers = ans; delete rec(L.n).cur; save(); award('quiz', { correct: 8, total: 8, answers: ans }); finish();
    }
    else { set.done = true; keepCur(); say('Almost! Read the tips, then try new questions.'); $('#checkBtn').textContent = '↻ Try new questions'; $('#checkBtn').onclick = newSet; }
  }

  /* ---------- points ---------- */
  function award(step, extra = {}) {
    const r = rec(L.n); if (r[step]) return;
    r[step] = true; if (step === 'quiz') r.tries = tries; save();   // the quiz answers go to the server too, for reviewing on any computer
    const S = STEPS.find(s => s.id === step);
    KX.submit(APP, { once: `${L.n}:${step}`, points: S.points, correct: extra.correct || 0, total: extra.total || 0,
      detail: { lesson: L.n, title: L.title, step, stepName: S.en, tries: step === 'quiz' ? tries : undefined, answers: extra.answers, summary: `Lesson ${L.n} ${L.title}: ${S.en}` } });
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
    const v = mk('button', 'btn ghost big', 'See my answers'); v.type = 'button'; v.onclick = review; row.appendChild(v);
    const h = mk('button', 'btn ghost big', 'Back to the map'); h.type = 'button'; h.onclick = renderHome; row.appendChild(h);
    $('#stampCard').appendChild(row);
    say(`Stamp earned! Well done, explorer!`);
  }

  if (window.KXNav) KXNav.guard = () => { stopVoice(); return true; };

  /* ---------- progress from other devices ---------- */
  async function syncFromServer() {
    try {
      const o = await KX.transactions('2026-12-01', KX.dayKey());     // this child's own points rows (works on a child's login)
      let changed = false;
      ((o && o.rows) || []).forEach(x => {
        const d = x.detail || {};
        if (x.category !== APP || !d.lesson || !d.step) return;
        const r = rec(d.lesson); if (!r[d.step]) { r[d.step] = true; changed = true; }
        if (d.step === 'quiz') { if (d.tries && !r.tries) { r.tries = d.tries; changed = true; } if (d.answers && !r.answers) { r.answers = d.answers; changed = true; } }
      });
      if (changed) { save(); if (!$('#home').hidden) renderHome(); }
    } catch (e) { /* offline */ }
  }
  renderHome();
  syncFromServer();
})();
