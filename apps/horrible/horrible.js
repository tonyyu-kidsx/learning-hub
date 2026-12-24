'use strict';
/* Horrible Science: read along with the original audiobook on the real book pages. Every word lights up as the narrator says it
 * and the pages turn by themselves. One section at a time, in the order of the book's contents page; after a section, 5 questions
 * (no voice). Section heard + all 5 right = 6 points, once per section; only listening = 0. A wrong answer brings a new set of 5.
 * books/index.js (HS_LIB: books → sections) · one section: books/<book>/NN.js (HS_SEC: p = page numbers, w = [page index, x, y, w, h
 * in 1/10000 of the page, start in 1/100 s], q = question sets). Built by content-tools/horrible (align.py → build.py). */
(function () {
  const APP = 'horrible', PTS = 6, NEED = 0.9;
  const PREVIEW = new URLSearchParams(location.search).has('preview');
  const HUB = PREVIEW ? (KX.session() || { kid: { display_name: 'Reader', username: 'preview' } }) : KX.requireApp(APP);
  if (!HUB) return;
  const NOPTS = PREVIEW || (KX.isHost && KX.isHost());
  const $ = s => document.querySelector(s);
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mmss = s => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const mins = s => `${Math.max(1, Math.round(s / 60))} min`;
  $('#demo').hidden = KX.LIVE && !PREVIEW;
  if (PREVIEW) $('#demo').textContent = 'Preview: no login and no points. Progress is saved in this browser only.';

  const LIB = window.HS_LIB || [];
  const KEY = PREVIEW ? APP + '-v1:preview' : KX.key(APP + '-v1');
  const St = Object.assign({ sec: {}, speed: 1, recent: [], days: {} }, KX.ls.get(KEY, {}));
  const save = () => KX.ls.set(KEY, St);
  const sk = (b, n) => b + '/' + n;
  const peek = (b, n) => St.sec[sk(b, n)] || {};
  const rec = (b, n) => St.sec[sk(b, n)] || (St.sec[sk(b, n)] = { heard: '', pos: 0, listened: false, done: false, set: 0, tries: 0 });
  const bookOf = id => LIB.find(b => b.id === id);
  const img = (b, p) => `${b.base}/${b.id}/p${String(p).padStart(3, '0')}.jpg`;
  const doneN = b => b.sections.filter(s => peek(b.id, s.n).done).length;
  const nextSec = b => b.sections.find(s => !peek(b.id, s.n).done);
  const open = (b, s) => s.n === 1 || !!peek(b.id, s.n - 1).done || !!peek(b.id, s.n).done;
  const secLabel = (b, s) => `Section ${s.n} of ${b.sections.length}`;
  const secName = (b, s) => /^introduction$/i.test(s.title) ? 'Introduction' : `${secLabel(b, s)}: ${s.title}`;
  const today = () => St.days[KX.dayKey()] || 0;

  /* sections already passed on another computer */
  async function syncFromServer() {
    if (NOPTS) return;
    try {
      const res = await KX.transactions('2026-12-01', KX.dayKey());
      (res && res.rows || []).forEach(r => {
        const d = r.detail || {}; if (r.category !== APP || !d.book || !d.section) return;
        const R = rec(d.book, d.section); R.done = R.listened = R.paid = true;
        if (r.day === KX.dayKey() && !R.today) { R.today = true; }
      });
      St.days[KX.dayKey()] = Math.max(today(), (res.rows || []).filter(r => r.category === APP && r.day === KX.dayKey()).reduce((t, r) => t + (r.points || 0), 0));
      save(); if (!$('#library').hidden) renderLibrary(); if (!$('#book').hidden && cur.b) renderBook(cur.b.id);
    } catch (e) { /* offline */ }
  }

  function show(x) { ['library', 'book', 'lesson', 'player', 'quiz'].forEach(v => { $('#' + v).hidden = v !== x; document.body.classList.toggle('on-' + v, v === x); }); document.body.classList.add('hs'); scrollTo(0, 0); if (x === 'player') fit(); }
  const fit = () => { const p = $('#player'); if (!p.hidden) p.style.height = (innerHeight - p.getBoundingClientRect().top) + 'px'; };
  addEventListener('resize', fit);
  function modal(html, btns) {
    const c = $('#mcard'); c.innerHTML = html; const row = mk('div', 'mbtns');
    btns.forEach(([t, cls, fn]) => { const b = mk('button', cls, t); b.type = 'button'; b.onclick = () => { $('#modal').hidden = true; fn(); }; row.appendChild(b); });
    c.appendChild(row); $('#modal').hidden = false; row.lastChild.focus();
  }

  /* a page picture with boxes on it (coordinates in 1/10000 of the page) */
  function pageEl(box, src, ratio) {
    box.innerHTML = ''; box.style.setProperty('--ratio', ratio);
    const i = mk('img'); i.src = src; i.alt = ''; i.draggable = false; box.appendChild(i); return box;
  }
  function mark(box, r, cls) {
    const m = mk('i', cls); const pad = 0.004;
    Object.assign(m.style, { left: (r[0] - pad) * 100 + '%', top: (r[1] - pad) * 100 + '%', width: (r[2] + 2 * pad) * 100 + '%', height: (r[3] + 2 * pad) * 100 + '%' });
    box.appendChild(m); return m;
  }

  /* ---------- the shelf ---------- */
  function renderLibrary() {
    stopAll(); show('library');
    const nm = (HUB.kid && (HUB.kid.display_name || HUB.kid.username)) || '';
    const first = /^[\x20-\x7e]+$/.test(nm) ? nm.split(' ')[0].replace(/^./, c => c.toUpperCase()) : '';
    $('#hello').textContent = `${first ? first + ', p' : 'P'}ick a book and read along with the voice. One section at a time, in the order of the contents page.`;
    const t = today();
    $('#today').innerHTML = NOPTS ? `<b>${PREVIEW ? 'Preview' : 'Mummy’s account'}</b><span>no points</span>`
      : `<b>${t} / ${PTS}</b><span>${t >= PTS ? 'Today is done ✓' : 'points today'}</span><i style="--p:${Math.min(100, t / PTS * 100)}%"></i>`;
    const b0 = St.recent.map(bookOf).find(b => b && nextSec(b)) || null, card = $('#nextCard');
    card.hidden = !b0; card.innerHTML = '';
    if (b0) {
      const s = nextSec(b0), x = mk('button', 'nx'); x.type = 'button';
      x.innerHTML = `<img src="${b0.cover}" alt=""><div><span class="kick">Next for you</span><strong>${esc(b0.title)}</strong><em>${esc(secName(b0, s))} · ${mins(s.secs)}</em></div><span class="gobtn">Go ▶</span>`;
      x.onclick = () => openLesson(b0.id, s.n); card.appendChild(x);
    }
    const sh = $('#shelf'); sh.innerHTML = '';
    LIB.forEach(b => {
      const n = doneN(b), x = mk('button', 'bk'); x.type = 'button';
      x.innerHTML = `<img src="${b.cover}" alt="" loading="lazy"><b>${esc(b.title)}</b><span class="meter"><i style="width:${n / b.sections.length * 100}%"></i></span><em>${n === b.sections.length ? 'Finished ✓' : n ? `${n} of ${b.sections.length} sections` : `${b.sections.length} sections`}</em>`;
      x.onclick = () => renderBook(b.id); sh.appendChild(x);
    });
    $('#rule').textContent = NOPTS ? '' : `Listen to a whole section, then get all 5 questions right: +${PTS} points. Listening alone gives no points. Each day under ${PTS} points loses 2.`;
  }

  /* ---------- one book: its contents page and the sections ---------- */
  const cur = { b: null };
  function renderBook(id) {
    stopAll(); const b = bookOf(id); if (!b) return renderLibrary(); cur.b = b; show('book');
    $('#bCover').src = b.cover; $('#bTitle').textContent = b.title;
    const n = doneN(b), all = b.sections.reduce((t, s) => t + s.secs, 0);
    $('#bInfo').textContent = `${b.sections.length} sections · ${Math.round(all / 60)} minutes of listening · ${n} done`;
    const nx = nextSec(b); $('#bGo').hidden = !nx;
    if (nx) { $('#bGo').textContent = n ? `Go on: ${nx.title} ▶` : `Start with the ${nx.title} ▶`; $('#bGo').onclick = () => openLesson(b.id, nx.n); }
    const pg = pageEl($('#bContents'), img(b, b.contents), b.ratio);
    b.sections.forEach(s => { const R = peek(b.id, s.n); mark(pg, s.row, 'row' + (R.done ? ' done' : s === nx ? ' now' : '')); });
    const ol = $('#bSecs'); ol.innerHTML = '';
    b.sections.forEach(s => {
      const R = peek(b.id, s.n), ok = open(b, s), li = mk('li'), x = mk('button', R.done ? 'done' : s === nx ? 'now' : ok ? '' : 'locked'); x.type = 'button';
      x.innerHTML = `<span class="no">${R.done ? '✓' : ok ? s.n : '🔒'}</span><span class="t"><b>${esc(s.title)}</b><em>pages ${s.from}–${s.to} · ${mins(s.secs)}${R.done ? ' · done' : R.listened ? ' · questions waiting' : ''}</em></span>`;
      x.onclick = () => ok ? (R.listened && !R.done ? openQuiz(b.id, s.n) : openLesson(b.id, s.n))
        : modal(`<h2>Not yet</h2><p>Read the sections in order. First finish <b>${esc(b.sections[s.n - 2].title)}</b> and its 5 questions.</p>`, [['OK', 'go', () => {}]]);
      li.appendChild(x); ol.appendChild(li);
    });
  }
  $('#backLib').onclick = () => renderLibrary();

  /* ---------- today's lesson: which book, which section (on the contents page) ---------- */
  let clip = null;
  function openLesson(id, n) {
    stopAll(); const b = bookOf(id), s = b.sections[n - 1]; cur.b = b; show('lesson');
    St.recent = [id, ...St.recent.filter(x => x !== id)].slice(0, 10); save();
    $('#lBook').textContent = `Horrible Science: ${b.title}`;
    $('#lSec').textContent = secName(b, s);
    $('#lInfo').textContent = `Pages ${s.from}–${s.to} · about ${mins(s.secs)} of listening · then 5 questions`;
    const pg = pageEl($('#lContents'), img(b, b.contents), b.ratio); mark(pg, s.row, 'row now');
    const hear = () => { if (clip) clip.pause(); if (!b.announce) return; clip = new Audio(b.announce); clip.play().catch(() => {}); };
    $('#lHear').hidden = !b.announce; $('#lHear').onclick = hear;
    $('#lStart').onclick = () => openPlayer(id, n);
    hear();
  }
  $('#backBook2').onclick = () => renderBook(cur.b.id);

  /* ---------- the reader ---------- */
  function load(b, n) {
    const k = sk(b, n); if (window.__hs[k]) return Promise.resolve(window.__hs[k]);
    return new Promise((ok, bad) => {
      const s = mk('script'); s.src = `books/${b}/${String(n).padStart(2, '0')}.js?v=${(window.HS_V || '')}`;
      s.onload = () => window.__hs[k] ? ok(window.__hs[k]) : bad(new Error('empty ' + k));
      s.onerror = () => { s.remove(); bad(new Error('load ' + k)); };
      document.head.appendChild(s);
    });
  }
  let audio = null, X = null, B = null, W = [], at = -1, raf = 0, lastT = 0, saveAt = 0, opening = 0;
  const PG = { at: 0, away: false };
  function stopAll() {
    opening++; if (clip) { clip.pause(); clip = null; }
    if (audio) { try { audio.pause(); } catch (e) { /* ignore */ } audio = null; }
    cancelAnimationFrame(raf); raf = 0;
  }
  async function openPlayer(id, n) {
    stopAll(); const me = opening; let S;
    try { S = await load(id, n); } catch (e) { modal('<h2>This section did not load</h2><p>Check the internet connection, then try again.</p>', [['OK', 'go', () => {}]]); return; }
    if (me !== opening) return;
    const b = bookOf(id), sec = b.sections[n - 1], R = rec(id, n); X = S; B = b; cur.b = b; show('player');
    $('#pBook').textContent = b.title; $('#pSec').textContent = secName(b, sec);
    const len = Math.ceil(S.secs) + 1;
    if (!R.heard || R.heard.length !== len) R.heard = (R.listened ? '1' : '0').repeat(len);
    W = S.w.map(w => ({ p: w[0], r: [w[1] / 1e4, w[2] / 1e4, w[3] / 1e4, w[4] / 1e4], s: w[5] * 10 }));
    at = -1; PG.away = false; setPage(0);
    const a = audio = new Audio(S.audio); a.preload = 'auto'; a.playbackRate = a.defaultPlaybackRate = St.speed;
    const resume = R.pos || 0; let ready = false;
    a.addEventListener('loadedmetadata', () => { if (resume && resume < a.duration - 5) { a.currentTime = Math.max(0, resume - 2); lastT = a.currentTime; } ready = true; paintBar(); });
    const btn = $('#playBtn');
    a.addEventListener('play', () => { if (a !== audio) return; btn.textContent = '❚❚'; btn.classList.add('pause'); lastT = a.currentTime; tick(); });
    a.addEventListener('pause', () => { btn.textContent = '▶'; btn.classList.remove('pause'); if (ready && !a.ended) { R.pos = a.currentTime; save(); } });
    a.addEventListener('ended', () => { if (a === audio) finish(); });
    a.addEventListener('error', () => { if (a === audio) $('#pHint').textContent = 'The audio did not load. Check the internet connection, then open the section again.'; });
    btn.textContent = '▶'; btn.classList.remove('pause'); $('#speedBtn').textContent = St.speed.toFixed(1) + '×';
    paintBar(); paintHint();
    a.play().catch(() => { /* needs a tap */ });
  }
  let pageBox = null;
  function setPage(i, turn) {
    i = Math.max(0, Math.min(X.p.length - 1, i));
    const dir = i > PG.at ? 1 : -1; PG.at = i;
    const leaf = $('#leaf');
    if (turn) { leaf.classList.remove('turnL', 'turnR'); void leaf.offsetWidth; leaf.classList.add(dir > 0 ? 'turnL' : 'turnR'); }
    pageBox = pageEl($('#pPage'), img(B, X.p[i]), B.ratio);
    const hi = mk('i', 'hi'); hi.hidden = true; pageBox.appendChild(hi); pageBox.hl = hi;
    $('#pNo').textContent = `page ${X.p[i] - B.shift} · ${i + 1} of ${X.p.length}`;
    $('#prevPage').disabled = i === 0; $('#nextPage').disabled = i === X.p.length - 1;
    if (X.p[i + 1]) { const pre = new Image(); pre.src = img(B, X.p[i + 1]); }
    if (at >= 0 && W[at].p === i) place(W[at]);
  }
  function place(w) {
    const h = pageBox.hl, pad = 0.005, r = w.r;
    Object.assign(h.style, { left: (r[0] - pad) * 100 + '%', top: (r[1] - pad) * 100 + '%', width: (r[2] + 2 * pad) * 100 + '%', height: (r[3] + 2 * pad) * 100 + '%' });
    h.hidden = false;
  }
  const R0 = () => rec(B.id, X.n);
  const maxHeard = () => R0().heard.lastIndexOf('1');
  const canJump = sec => R0().listened || sec <= maxHeard() + 1;
  const heardShare = () => { const h = R0().heard; return R0().listened ? 1 : h ? (h.match(/1/g) || []).length / h.length : 0; };
  function markHeard(a, b) {
    if (b < a || b - a > 1.6) return;
    const R = R0(), i = Math.floor(a), j = Math.min(Math.floor(b), R.heard.length - 1);
    if (R.heard.slice(i, j + 1).includes('0')) R.heard = R.heard.slice(0, i) + '1'.repeat(j - i + 1) + R.heard.slice(j + 1);
  }
  function tick() {
    cancelAnimationFrame(raf);
    const step = () => {
      if (!audio || audio.paused) return;
      const t = audio.currentTime;
      if (t < lastT && lastT - t < 0.4) { raf = requestAnimationFrame(step); return; }
      markHeard(lastT, t); lastT = t; highlight(t * 1000); paintBar();
      if (Date.now() - saveAt > 4000) { saveAt = Date.now(); R0().pos = t; save(); paintHint(); }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  function wordAt(ms) { let lo = 0, hi = W.length - 1, ans = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (W[m].s <= ms + 40) { ans = m; lo = m + 1; } else hi = m - 1; } return ans; }
  function highlight(ms) {
    let i = wordAt(ms);
    if (i >= 0 && ms - W[i].s > 2500 && (!W[i + 1] || W[i + 1].s - W[i].s > 2500)) i = -2;   // a pause or a part not printed: no box
    if (i === at) return; at = i;
    if (i < 0) { if (pageBox) pageBox.hl.hidden = true; return; }
    const w = W[i];
    if (w.p !== PG.at) { if (!PG.away) setPage(w.p, true); else { $('#toVoice').hidden = false; return; } }
    else if (PG.away) { PG.away = false; $('#toVoice').hidden = true; }
    place(w);
  }
  function flip(d) { if (!X) return; const t = PG.at + d; if (t < 0 || t >= X.p.length) return; PG.away = !audio || audio.paused ? false : true; setPage(t, true); if (at >= 0 && W[at].p !== PG.at && PG.away) $('#toVoice').hidden = false; }
  $('#prevPage').onclick = () => flip(-1);
  $('#nextPage').onclick = () => flip(1);
  $('#toVoice').onclick = () => { PG.away = false; $('#toVoice').hidden = true; if (at >= 0) { setPage(W[at].p, true); place(W[at]); } };
  const noSkip = () => { $('#pHint').innerHTML = 'The first time, listen <b>from start to finish</b>. You can go back, but not skip ahead.'; };
  function seek(sec) { if (!canJump(sec)) { noSkip(); return false; } audio.currentTime = sec; lastT = sec; PG.away = false; $('#toVoice').hidden = true; at = -1; highlight(sec * 1000); paintBar(); return true; }
  $('#leaf').addEventListener('click', e => {        // tap a word to listen from there
    if (!audio || !pageBox) return; const r = pageBox.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    let best = null, bd = 0.0004;
    W.forEach(w => { if (w.p !== PG.at) return; const cx = w.r[0] + w.r[2] / 2, cy = w.r[1] + w.r[3] / 2, d = (cx - x) ** 2 + ((cy - y) * 1.3) ** 2; if (d < bd) { bd = d; best = w; } });
    if (best && seek(Math.max(0, best.s / 1000 - 0.05)) && audio.paused) audio.play();
  });
  function paintBar() {
    if (!audio || !X) return;
    const d = audio.duration || X.secs, t = audio.currentTime || 0, p = Math.min(100, t / d * 100) + '%';
    $('#tNow').textContent = mmss(t); $('#tAll').textContent = mmss(d);
    $('#barFill').style.width = p; $('#barKnob').style.left = p;
    $('#barHeard').style.width = R0().listened ? '100%' : Math.min(100, (maxHeard() + 1) / d * 100) + '%';
    $('#fwd10').disabled = !canJump(t + 10);
  }
  function paintHint() {
    if (!X) return; const R = R0();
    $('#pHint').innerHTML = R.done ? 'You finished this section. Tap any word to listen from there.'
      : R.listened ? 'Listened ✓ Now answer the 5 questions.' : `<b>${Math.round(heardShare() * 100)}%</b> heard · then 5 questions${NOPTS ? '' : ` for <b>+${PTS}</b> points`}`;
  }
  $('#bar').addEventListener('click', e => { if (!audio || !audio.duration) return; const r = e.currentTarget.getBoundingClientRect(); seek(Math.max(0, (e.clientX - r.left) / r.width * audio.duration)); });
  $('#playBtn').onclick = () => { if (!audio) return; if (audio.paused) audio.play(); else audio.pause(); };
  $('#back10').onclick = () => { if (audio) seek(Math.max(0, audio.currentTime - 10)); };
  $('#fwd10').onclick = () => { if (audio) seek(Math.min((audio.duration || X.secs) - 0.2, audio.currentTime + 10)); };
  $('#speedBtn').onclick = () => {
    const S = [0.8, 0.9, 1, 1.1, 1.2]; St.speed = S[(S.indexOf(St.speed) + 1) % S.length]; save();
    if (audio) audio.playbackRate = audio.defaultPlaybackRate = St.speed; $('#speedBtn').textContent = St.speed.toFixed(1) + '×';
  };
  addEventListener('keydown', e => {
    if ($('#player').hidden || !$('#modal').hidden || e.target.closest('button,input,textarea')) return;
    if (e.code === 'Space') { e.preventDefault(); $('#playBtn').click(); }
    if (e.code === 'ArrowLeft') flip(-1);
    if (e.code === 'ArrowRight') flip(1);
  });
  $('#backBook').onclick = () => renderBook(B.id);

  function finish() {
    const R = R0(); cancelAnimationFrame(raf); R.pos = 0;
    if (!R.listened && heardShare() < NEED) {
      save(); paintHint();
      return modal(`<h2>Almost there</h2><p>You heard ${Math.round(heardShare() * 100)}% of this section. Go back and listen to the parts you missed.</p>`, [['OK', 'go', () => {}]]);
    }
    R.listened = true; save();
    if (R.done) return modal('<h2>The end of the section</h2><p>You already answered its questions.</p>', [['Contents', 'ghost', () => renderBook(B.id)], ['Listen again', 'go', () => openPlayer(B.id, X.n)]]);
    openQuiz(B.id, X.n);
  }

  /* ---------- 5 questions, no voice ---------- */
  async function openQuiz(id, n) {
    stopAll(); const me = opening; let S;
    try { S = await load(id, n); } catch (e) { modal('<h2>The questions did not load</h2><p>Check the internet connection, then try again.</p>', [['OK', 'go', () => {}]]); return; }
    if (me !== opening) return;
    const b = bookOf(id), sec = b.sections[n - 1], R = rec(id, n); X = S; B = b; cur.b = b; show('quiz');
    const sets = S.q.length, set = S.q[R.set % sets];
    $('#qKick').textContent = `${b.title} · ${secLabel(b, sec)}`;
    $('#qTitle').textContent = sec.title;
    $('#qInfo').textContent = R.done ? 'You already got these right. Try them again for fun.'
      : `${R.tries ? `Try ${R.tries + 1}: a new set of questions. ` : ''}Get all 5 right${NOPTS ? '' : ` for +${PTS} points`}.`;
    const ol = $('#qs'); ol.innerHTML = ''; const pick = [];
    set.forEach((q, i) => {
      const li = mk('li', 'q'); li.appendChild(mk('p', 'qt', q[0])); const opts = mk('div', 'opts');
      q[1].forEach((o, j) => {
        const x = mk('button', 'opt'); x.type = 'button'; x.innerHTML = `<span>${'ABCD'[j]}</span>${esc(o)}`;
        x.onclick = () => { if (li.classList.contains('checked')) return; pick[i] = j; opts.querySelectorAll('.opt').forEach((y, k) => y.classList.toggle('sel', k === j)); paintCheck(); };
        opts.appendChild(x);
      });
      li.appendChild(opts); ol.appendChild(li);
    });
    const paintCheck = () => { $('#qCheck').disabled = pick.filter(x => x != null).length < set.length; };
    paintCheck();
    $('#qListen').onclick = () => openPlayer(id, n);
    $('#qCheck').onclick = () => {
      const right = set.map((q, i) => pick[i] === q[2]);
      [...ol.children].forEach((li, i) => {
        li.classList.add('checked', right[i] ? 'right' : 'wrong');
        const os = li.querySelectorAll('.opt'); os[set[i][2]].classList.add('ans'); if (!right[i]) os[pick[i]].classList.add('bad');
      });
      const k = right.filter(Boolean).length; R.tries++; save();
      if (k === set.length) {
        const first = !R.done; R.done = true; R.set++;
        if (first && !NOPTS) {
          St.days[KX.dayKey()] = today() + PTS;
          KX.submit(APP, { points: PTS, correct: k, total: set.length, detail: { book: id, section: n, title: `${b.title}: ${sec.title}`, tries: R.tries, summary: `${b.title} · ${sec.title}: all 5 right${R.tries > 1 ? ` (try ${R.tries})` : ''}` } });
        }
        save();
        const nx = b.sections[n];
        modal(`<div class="boom">🧪💥</div><h2>All 5 right!</h2><p>${first && !NOPTS ? `<b>+${PTS} points.</b> ` : ''}You finished <b>${esc(sec.title)}</b>.</p>`,
          [['Contents', 'ghost', () => renderBook(id)], nx ? [`Next: ${nx.title}`, 'go', () => openLesson(id, nx.n)] : ['All books', 'go', () => renderLibrary()]]);
      } else {
        R.set++; save();
        $('#qCheck').disabled = true;
        modal(`<h2>${k} of ${set.length} right</h2><p>Look at the answers in green. Then try a new set of 5 questions${NOPTS ? '' : ` to win the ${PTS} points`}.</p>`,
          [['Look at the answers', 'ghost', () => { $('#qCheck').textContent = 'New questions'; $('#qCheck').disabled = false; $('#qCheck').onclick = () => { $('#qCheck').textContent = 'Check my answers'; openQuiz(id, n); }; }],
           ['New questions', 'go', () => openQuiz(id, n)]]);
      }
    };
    $('#qCheck').textContent = 'Check my answers';
  }
  $('#backBook3').onclick = () => renderBook(cur.b.id);

  if (PREVIEW) window.HS_DEBUG = { at: ms => { if (audio) audio.pause(); at = -1; highlight(ms); }, open: openPlayer, quiz: openQuiz };   // for testing in preview only
  renderLibrary(); syncFromServer();
})();
