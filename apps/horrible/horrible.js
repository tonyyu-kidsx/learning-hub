'use strict';
/* Horrible Science: read along with the original audiobook on the real book pages. Every word lights up as the narrator says it
 * and the pages turn by themselves. Any section can be opened, in any order, and as many a day as you like.
 * Points: listen to a section to the end, then get all 5 questions right (no voice) = 6, once per section. A wrong answer
 * brings a new set of 5. Listening alone = no points ("Incomplete"). The Introduction has no questions: listening finishes it.
 * The daily goal is 6 points (under 6 loses 2); there is no daily maximum.
 * books/index.js (HS_LIB: books → sections) · one section: books/<book>/NN.js (HS_SEC: p = page numbers, pt = when each page
 * comes up (1/100 s), w = [page index, x, y, w, h in 1/10000 of the page, start in 1/100 s], q = question sets).
 * Built by content-tools/horrible (align.py → build.py). */
(function () {
  const APP = 'horrible', PTS = 6, GOAL = 6, NEED = 0.9;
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
  document.body.classList.add('hs');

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
  const chapters = b => b.sections.filter(x => !x.intro);
  const secName = s => s.intro ? 'Introduction' : s.title;
  const partOf = (b, s) => s.intro ? 'Introduction' : `Chapter ${chapters(b).indexOf(s) + 1} of ${chapters(b).length}`;
  const today = () => St.days[KX.dayKey()] || 0;
  const heardOf = R => { if (R.listened) return 1; const h = R.heard; return h ? (h.match(/1/g) || []).length / h.length : 0; };
  /* where a section stands: done / incomplete (opened, no points yet) / new */
  function state(b, s) {
    const R = peek(b.id, s.n);
    if (R.done) return { k: 'done', label: 'Done', note: s.intro ? 'listened' : (NOPTS ? 'all 5 right' : `+${PTS} points`) };
    if (R.listened) return { k: 'inc', label: 'Incomplete', note: 'questions not done · no points yet' };
    if (R.opened) return { k: 'inc', label: 'Incomplete', note: `${Math.round(heardOf(R) * 100)}% listened${s.intro ? '' : ' · no points yet'}` };
    return { k: 'new', label: 'Not started', note: '' };
  }

  /* sections finished on another computer */
  async function syncFromServer() {
    if (NOPTS) return;
    try {
      const res = await KX.transactions('2026-12-01', KX.dayKey()); const rows = (res && res.rows) || [];
      rows.forEach(r => {
        const d = r.detail || {}; if (r.category !== APP || !d.book || !d.section) return;
        const R = rec(d.book, d.section); R.done = R.listened = R.opened = true;
      });
      St.days[KX.dayKey()] = Math.max(today(), rows.filter(r => r.category === APP && r.day === KX.dayKey()).reduce((t, r) => t + (r.points || 0), 0));
      save(); if (!$('#library').hidden) renderLibrary(); if (!$('#book').hidden && cur.b) renderBook(cur.b.id);
    } catch (e) { /* offline */ }
  }

  function show(x) {
    ['library', 'book', 'lesson', 'player', 'quiz'].forEach(v => { $('#' + v).hidden = v !== x; document.body.classList.toggle('on-' + v, v === x); });
    $('#mast').hidden = x === 'player'; scrollTo(0, 0); if (x === 'player') fit();
  }
  const fit = () => { const p = $('#player'); if (!p.hidden) p.style.height = (innerHeight - p.getBoundingClientRect().top - scrollY) + 'px'; };
  addEventListener('resize', fit);
  function modal(html, btns) {
    const c = $('#mcard'); c.innerHTML = html; const row = mk('div', 'mbtns');
    btns.forEach(([t, cls, fn]) => { const b = mk('button', cls, t); b.type = 'button'; b.onclick = () => { $('#modal').hidden = true; fn(); }; row.appendChild(b); });
    c.appendChild(row); $('#modal').hidden = false; row.lastChild.focus();
  }
  const tint = b => { document.documentElement.style.setProperty('--book', b ? b.accent : '#c3d630'); };

  /* a page picture with boxes on it (coordinates in 1/10000 of the page) */
  function pageEl(box, src, ratio) {
    box.innerHTML = ''; box.style.setProperty('--ratio', ratio);
    const i = mk('img'); i.src = src; i.alt = ''; i.draggable = false; box.appendChild(i); return box;
  }
  function mark(box, r, cls) {
    const m = mk('i', cls); const pad = 0.006;
    Object.assign(m.style, { left: (r[0] - pad) * 100 + '%', top: (r[1] - pad) * 100 + '%', width: (r[2] + 2 * pad) * 100 + '%', height: (r[3] + 2 * pad) * 100 + '%' });
    box.appendChild(m); return m;
  }

  /* ---------- the shelf ---------- */
  function renderLibrary() {
    stopAll(); tint(null); show('library');
    const nm = (HUB.kid && (HUB.kid.display_name || HUB.kid.username)) || '';
    const first = /^[\x20-\x7e]+$/.test(nm) ? nm.split(' ')[0].replace(/^./, c => c.toUpperCase()) : '';
    $('#hello').textContent = `${first ? first + ', here is science' : 'Science'} with the nasty bits left in. Listen to the real audiobooks and read along.`;
    const t = today();
    $('#today').innerHTML = NOPTS ? `<b>${PREVIEW ? 'Preview' : 'Mum'}</b><span>no points</span>`
      : `<b>${t}</b><span>${t === 1 ? 'point' : 'points'} today</span><em class="${t >= GOAL ? 'ok' : ''}">${t >= GOAL ? 'Goal ✓' : `Goal ${GOAL}`}</em>`;
    const b0 = St.recent.map(bookOf).find(b => b && nextSec(b)) || null, card = $('#nextCard');
    card.hidden = !b0; card.innerHTML = '';
    if (b0) {
      const s = nextSec(b0), st = state(b0, s), x = mk('button', 'nx'); x.type = 'button'; x.style.setProperty('--book', b0.accent);
      x.innerHTML = `<img src="${b0.cover}" alt=""><div><span class="kick">${st.k === 'inc' ? 'Carry on' : 'Up next'}</span><strong>${esc(secName(s))}</strong><em>${esc(b0.title)} · ${esc(partOf(b0, s))} · ${mins(s.secs)}</em></div><span class="cta sm">${st.k === 'inc' ? 'Continue' : 'Read'} ▶</span>`;
      x.onclick = () => go(b0, s); card.appendChild(x);
    }
    const sh = $('#shelf'); sh.innerHTML = '';
    LIB.forEach(b => {
      const n = doneN(b), all = b.sections.length, x = mk('button', 'bk'); x.type = 'button'; x.style.setProperty('--book', b.accent);
      x.innerHTML = `<span class="vol"><img src="${b.cover}" alt="" loading="lazy">${n === all ? '<span class="flag">Finished</span>' : ''}</span>
        <b>${esc(b.title)}</b><span class="meter"><i style="width:${n / all * 100}%"></i></span><em>${n ? `${n} of ${all} done` : `${all} sections · ${Math.round(b.sections.reduce((t, s) => t + s.secs, 0) / 360) / 10} h`}</em>`;
      x.onclick = () => renderBook(b.id); sh.appendChild(x);
    });
    $('#rule').textContent = NOPTS ? '' : `Listen to a chapter to the end and get all 5 questions right: +${PTS} points for each chapter. Read as many as you like. Get at least ${GOAL} a day, or lose 2.`;
  }
  const go = (b, s) => { const R = peek(b.id, s.n); return R.listened && !R.done && !s.intro ? openQuiz(b.id, s.n) : openLesson(b.id, s.n); };

  /* ---------- one book: contents (every section can be opened) ---------- */
  const cur = { b: null };
  function renderBook(id) {
    stopAll(); const b = bookOf(id); if (!b) return renderLibrary(); cur.b = b; tint(b); show('book');
    $('#bCover').src = b.cover; $('#heroBg').style.backgroundImage = `url("${b.cover}")`; $('#bTitle').textContent = b.title;
    const n = doneN(b), all = b.sections.reduce((t, s) => t + s.secs, 0), earned = chapters(b).filter(s => peek(b.id, s.n).done).length * PTS;
    $('#bInfo').innerHTML = `<span>${b.sections.length} sections</span><span>${Math.round(all / 60)} min of listening</span><span>${n} done</span>${NOPTS ? '' : `<span>${earned} points earned</span>`}`;
    const nx = nextSec(b); $('#bGo').hidden = !nx;
    if (nx) { const st = state(b, nx); $('#bGo').textContent = `${st.k === 'inc' ? 'Continue' : n ? 'Next' : 'Start'}: ${secName(nx)} ▶`; $('#bGo').onclick = () => go(b, nx); }
    const pg = pageEl($('#bContents'), img(b, b.contents), b.ratio);
    b.sections.forEach(s => mark(pg, s.row, 'row ' + state(b, s).k));
    const ol = $('#bSecs'); ol.innerHTML = '';
    b.sections.forEach(s => {
      const st = state(b, s), li = mk('li'), x = mk('button', 'sec ' + st.k); x.type = 'button';
      x.innerHTML = `<span class="t"><b>${esc(secName(s))}</b><em>${s.intro ? 'No questions' : partOf(b, s)} · ${mins(s.secs)}${st.note ? ` · ${st.note}` : ''}</em></span><span class="dots" aria-hidden="true"></span><span class="pp">${s.from}</span><span class="st ${st.k}">${st.label}</span>`;
      x.onclick = () => go(b, s); li.appendChild(x); ol.appendChild(li);
    });
  }
  $('#backLib').onclick = () => renderLibrary();

  /* ---------- today's lesson ---------- */
  let clip = null;
  function openLesson(id, n) {
    stopAll(); const b = bookOf(id), s = b.sections[n - 1]; cur.b = b; tint(b); show('lesson');
    St.recent = [id, ...St.recent.filter(x => x !== id)].slice(0, 10); save();
    $('#lCover').src = b.cover; $('#lBook').textContent = `Horrible Science: ${b.title}`; $('#lPart').textContent = partOf(b, s);
    $('#lSec').textContent = secName(s);
    const st = state(b, s);
    $('#lInfo').innerHTML = `<span>Pages ${s.from}–${s.to}</span><span>${mins(s.secs)} of listening</span><span>${s.intro ? 'No questions' : `Then 5 questions${NOPTS ? '' : ` · +${PTS} points`}`}</span>${st.k !== 'new' ? `<span class="st ${st.k}">${st.label}</span>` : ''}`;
    const pg = pageEl($('#lContents'), img(b, b.contents), b.ratio); mark(pg, s.row, 'row now');
    const hear = () => { if (clip) clip.pause(); if (!b.announce) return; clip = new Audio(b.announce); clip.play().catch(() => {}); };
    $('#lHear').hidden = !b.announce; $('#lHear').onclick = hear;
    $('#lStart').textContent = peek(id, n).pos ? 'Carry on reading ▶' : 'Start reading ▶';
    $('#lStart').onclick = () => openPlayer(id, n);
    hear();
  }
  $('#backBook2').onclick = () => renderBook(cur.b.id);

  /* ---------- the reader ---------- */
  function load(b, n) {
    const k = sk(b, n); if (window.__hs[k]) return Promise.resolve(window.__hs[k]);
    return new Promise((ok, bad) => {
      const s = mk('script'); s.src = `books/${b}/${String(n).padStart(2, '0')}.js`;
      s.onload = () => window.__hs[k] ? ok(window.__hs[k]) : bad(new Error('empty ' + k));
      s.onerror = () => { s.remove(); bad(new Error('load ' + k)); };
      document.head.appendChild(s);
    });
  }
  let audio = null, X = null, B = null, W = [], PT = [], at = -1, raf = 0, lastT = 0, saveAt = 0, opening = 0;
  const PG = { at: 0, voice: 0, away: false };
  function stopAll() {
    opening++; if (clip) { clip.pause(); clip = null; }
    if (audio) { try { audio.pause(); } catch (e) { /* ignore */ } audio = null; }
    cancelAnimationFrame(raf); raf = 0;
  }
  async function openPlayer(id, n) {
    stopAll(); const me = opening; let S;
    try { S = await load(id, n); } catch (e) { modal('<h2>This section did not load</h2><p>Check the internet connection, then try again.</p>', [['OK', 'cta', () => {}]]); return; }
    if (me !== opening) return;
    const b = bookOf(id), sec = b.sections[n - 1], R = rec(id, n); X = S; B = b; cur.b = b; tint(b); show('player');
    R.opened = true; save();
    $('#pBook').textContent = `${b.title} · ${partOf(b, sec)}`; $('#pSec').textContent = secName(sec);
    const len = Math.ceil(S.secs) + 1;
    if (!R.heard || R.heard.length !== len) R.heard = (R.listened ? '1' : '0').repeat(len);
    W = S.w.map(w => ({ p: w[0], r: [w[1] / 1e4, w[2] / 1e4, w[3] / 1e4, w[4] / 1e4], s: w[5] * 10 }));
    PT = (S.pt || S.p.map((_, i) => i ? Infinity : 0)).map(x => x * 10);
    at = -1; PG.away = false; PG.voice = 0; PG.at = 0; $('#toVoice').hidden = true; setPage(0);
    const a = audio = new Audio(S.audio); a.preload = 'auto'; a.playbackRate = a.defaultPlaybackRate = St.speed;
    const resume = R.pos || 0; let ready = false;
    a.addEventListener('loadedmetadata', () => { if (resume && resume < a.duration - 5) { a.currentTime = Math.max(0, resume - 2); lastT = a.currentTime; follow(a.currentTime * 1000); } ready = true; paintBar(); });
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
    const dir = i >= PG.at ? 1 : -1; PG.at = i;
    const leaf = $('#leaf');
    if (turn) { leaf.classList.remove('turnL', 'turnR'); void leaf.offsetWidth; leaf.classList.add(dir > 0 ? 'turnL' : 'turnR'); }
    pageBox = pageEl($('#pPage'), img(B, X.p[i]), B.ratio);
    const hi = mk('i', 'hi'); hi.hidden = true; pageBox.appendChild(hi); pageBox.hl = hi;
    $('#pNo').textContent = `Page ${X.p[i] - B.shift} · ${i + 1} of ${X.p.length}`;
    $('#prevPage').disabled = i === 0; $('#nextPage').disabled = i === X.p.length - 1;
    if (X.p[i + 1]) { const pre = new Image(); pre.src = img(B, X.p[i + 1]); }
    at = -1;
  }
  function place(w) {
    const h = pageBox.hl, pad = 0.005, r = w.r;
    Object.assign(h.style, { left: (r[0] - pad) * 100 + '%', top: (r[1] - pad) * 100 + '%', width: (r[2] + 2 * pad) * 100 + '%', height: (r[3] + 2 * pad) * 100 + '%' });
    h.hidden = false;
  }
  const R0 = () => rec(B.id, X.n);
  const maxHeard = () => R0().heard.lastIndexOf('1');
  const canJump = sec => R0().listened || sec <= maxHeard() + 1;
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
      markHeard(lastT, t); lastT = t; follow(t * 1000); paintBar();
      if (Date.now() - saveAt > 4000) { saveAt = Date.now(); R0().pos = t; save(); paintHint(); }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  function wordAt(ms) { let lo = 0, hi = W.length - 1, ans = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (W[m].s <= ms + 40) { ans = m; lo = m + 1; } else hi = m - 1; } return ans; }
  function pageAt(ms) { let i = 0; for (let k = 0; k < PT.length; k++) if (PT[k] <= ms) i = k; return i; }
  /* the page follows the voice; the word box shows only on the page being read, and only for printed words the narrator reads */
  function follow(ms) {
    const p = pageAt(ms);
    if (p !== PG.voice) { PG.voice = p; if (!PG.away) setPage(p, true); }
    if (PG.away) { $('#toVoice').hidden = PG.at === PG.voice; if (PG.at === PG.voice) PG.away = false; }
    let i = wordAt(ms);
    if (i >= 0 && (W[i].p !== PG.at ||PG.at !== PG.voice || (ms - W[i].s > 2500 && (!W[i + 1] || W[i + 1].s - W[i].s > 2500)))) i = -2;
    if (i === at) return; at = i;
    if (i < 0) { if (pageBox) pageBox.hl.hidden = true; return; }
    place(W[i]);
  }
  function flip(d) {
    if (!X) return; const t = PG.at + d; if (t < 0 || t >= X.p.length) return;
    setPage(t, true); PG.away = !!audio && !audio.paused && t !== PG.voice; $('#toVoice').hidden = !PG.away;
  }
  $('#prevPage').onclick = () => flip(-1);
  $('#nextPage').onclick = () => flip(1);
  $('#toVoice').onclick = () => { PG.away = false; $('#toVoice').hidden = true; setPage(PG.voice, true); if (audio) follow(audio.currentTime * 1000); };
  const noSkip = () => { $('#pHint').innerHTML = 'The first time, listen <b>from start to finish</b>. You can go back, but not skip ahead.'; };
  function seek(sec) { if (!canJump(sec)) { noSkip(); return false; } audio.currentTime = sec; lastT = sec; PG.away = false; $('#toVoice').hidden = true; PG.voice = -1; follow(sec * 1000); paintBar(); return true; }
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
    if (!X) return; const R = R0(), sec = B.sections[X.n - 1];
    $('#pHint').innerHTML = R.done ? 'Finished. Tap any word to listen from there.'
      : R.listened ? (sec.intro ? 'Listened ✓' : 'Listened ✓ Now answer the 5 questions.')
      : `<b>${Math.round(heardOf(R) * 100)}%</b> listened · ${sec.intro ? 'no questions for the Introduction' : `then 5 questions${NOPTS ? '' : ` for <b>+${PTS}</b>`}`}`;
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
    const R = R0(), b = B, sec = b.sections[X.n - 1]; cancelAnimationFrame(raf); R.pos = 0;
    if (!R.listened && heardOf(R) < NEED) {
      save(); paintHint();
      return modal(`<h2>Almost there</h2><p>You listened to ${Math.round(heardOf(R) * 100)}% of this section. Go back and listen to the parts you missed.</p>`, [['OK', 'cta', () => {}]]);
    }
    R.listened = true; save();
    const nx = b.sections[X.n], next = nx ? [`Next: ${secName(nx)}`, 'cta', () => go(b, nx)] : ['All books', 'cta', () => renderLibrary()];
    if (sec.intro) {
      R.done = true; save();
      return modal(`<div class="splatres"><b>✓</b></div><h2>Introduction done</h2><p>The questions start with the first chapter.</p>`, [['Contents', 'ghost', () => renderBook(b.id)], next]);
    }
    if (R.done) return modal('<h2>The end of the chapter</h2><p>You already got its questions right.</p>', [['Contents', 'ghost', () => renderBook(b.id)], next]);
    openQuiz(b.id, X.n);
  }

  /* ---------- 5 questions, no voice ---------- */
  async function openQuiz(id, n) {
    stopAll(); const me = opening; let S;
    try { S = await load(id, n); } catch (e) { modal('<h2>The questions did not load</h2><p>Check the internet connection, then try again.</p>', [['OK', 'cta', () => {}]]); return; }
    if (me !== opening) return;
    const b = bookOf(id), sec = b.sections[n - 1], R = rec(id, n); X = S; B = b; cur.b = b; tint(b);
    if (!S.q.length) return renderBook(id);
    show('quiz');
    const set = S.q[R.set % S.q.length];
    $('#qKick').textContent = `${b.title} · ${partOf(b, sec)}`;
    $('#qTitle').textContent = sec.title;
    $('#qInfo').textContent = R.done ? 'You already got these right. Try them again for fun.'
      : `${R.tries ? `Try ${R.tries + 1}: a new set of questions. ` : ''}Get all 5 right${NOPTS ? '' : ` for +${PTS} points`}.`;
    const ol = $('#qs'); ol.innerHTML = ''; const pick = [];
    set.forEach((q, i) => {
      const li = mk('li', 'q'); li.appendChild(mk('span', 'qn', String(i + 1))); const body = mk('div', 'qb');
      body.appendChild(mk('p', 'qt', q[0])); const opts = mk('div', 'opts');
      q[1].forEach((o, j) => {
        const x = mk('button', 'opt'); x.type = 'button'; x.innerHTML = `<span class="ab">${'abcd'[j]})</span><span>${esc(o)}</span>`;
        x.onclick = () => { if (li.classList.contains('checked')) return; pick[i] = j; opts.querySelectorAll('.opt').forEach((y, k) => y.classList.toggle('sel', k === j)); paintCheck(); };
        opts.appendChild(x);
      });
      body.appendChild(opts); li.appendChild(body); ol.appendChild(li);
    });
    const btn = $('#qCheck'); btn.textContent = 'Check my answers';
    const paintCheck = () => { btn.disabled = pick.filter(x => x != null).length < set.length; };
    paintCheck();
    $('#qListen').onclick = () => openPlayer(id, n);
    btn.onclick = () => {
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
        modal(`<div class="splatres"><b>5/5</b></div><h2>Horribly brilliant!</h2><p>${first && !NOPTS ? `<b>+${PTS} points.</b> ` : ''}You finished <b>${esc(sec.title)}</b>.</p>`,
          [['Contents', 'ghost', () => renderBook(id)], nx ? [`Next: ${secName(nx)}`, 'cta', () => go(b, nx)] : ['All books', 'cta', () => renderLibrary()]]);
      } else {
        R.set++; save();
        btn.textContent = 'Try 5 new questions'; btn.disabled = false; btn.onclick = () => openQuiz(id, n);
        modal(`<div class="splatres bad"><b>${k}/${set.length}</b></div><h2>So close!</h2><p>The right answers are in green. Look at them, then try a new set of 5${NOPTS ? '' : ` to win the ${PTS} points`}.</p>`,
          [['Look at the answers', 'ghost', () => {}], ['New questions', 'cta', () => openQuiz(id, n)]]);
      }
    };
  }
  $('#backBook3').onclick = () => renderBook(cur.b.id);

  if (PREVIEW) window.HS_DEBUG = { at: ms => { if (audio) audio.pause(); follow(ms); }, open: openPlayer, quiz: openQuiz, book: renderBook, lesson: openLesson };   // testing in preview only
  renderLibrary(); syncFromServer();
})();
