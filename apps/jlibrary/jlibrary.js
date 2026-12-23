'use strict';
/* Jacob Library: long classic books, English only. Listen and read along; every word lights up as it is spoken.
 * books/index.js (JLIB: books → sections of 5–6 chapters → chapters) · one chapter: books/<book>/NN.js (JLIB_CH:
 * p = paragraphs, t = word starts in 1/20 s, each counted from the word before; the first `heads` paragraphs are the heading).
 * Points: +2 once per section, when every chapter in it has been heard. Optional app: never a deduction.
 * Built by content-tools/jlibrary/tools (texts.py → align.py → build.py). */
(function () {
  const APP = 'jlibrary', PTS = 2, NEED = 0.9;
  const PREVIEW = new URLSearchParams(location.search).has('preview');   // look around: no login, no points
  const HUB = PREVIEW ? (KX.session() || { kid: { display_name: 'Jacob', username: 'preview' } }) : KX.requireApp(APP);
  if (!HUB) return;
  const NOPTS = PREVIEW || (KX.isHost && KX.isHost());   // Mummy's account listens without points
  const $ = s => document.querySelector(s);
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mmss = s => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
  const long = s => { const m = Math.round(s / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`; };
  $('#demo').hidden = KX.LIVE && !PREVIEW;
  if (PREVIEW) $('#demo').textContent = 'Preview: no login and no points. Progress is saved in this browser only.';

  const LIB = window.JLIB || [];
  const KEY = PREVIEW ? APP + '-v1:preview' : KX.key(APP + '-v1');
  const St = Object.assign({ ch: {}, sec: {}, font: 22, speed: 1, recent: [] }, KX.ls.get(KEY, {}));
  const save = () => KX.ls.set(KEY, St);
  const id = (b, n) => b + '/' + n;
  const peek = (b, n) => St.ch[id(b, n)] || {};
  const rec = (b, n) => St.ch[id(b, n)] || (St.ch[id(b, n)] = { heard: '', pos: 0, done: false });
  const setFont = () => document.documentElement.style.setProperty('--fs', St.font + 'px');
  setFont();

  const bookOf = b => LIB.find(x => x.id === b);
  const chaptersOf = b => b.sections.flatMap(s => s.chapters);
  const sectionOf = (b, n) => b.sections.find(s => s.chapters.some(c => c.n === n));
  const chMeta = (b, n) => chaptersOf(b).find(c => c.n === n);
  const secKey = (b, s) => b.id + '#' + s.n;
  const heard = (b, n) => { const R = peek(b, n); if (R.done) return 1; const h = R.heard; return h ? (h.match(/1/g) || []).length / h.length : 0; };
  const secPaid = (b, s) => !!St.sec[secKey(b, s)];
  const secDone = (b, s) => secPaid(b, s) || s.chapters.every(c => peek(b.id, c.n).done);
  const share = (b, chs) => { const all = chs.reduce((t, c) => t + c.secs, 0); return all ? chs.reduce((t, c) => t + c.secs * heard(b.id, c.n), 0) / all : 0; };
  const nextCh = b => chaptersOf(b).find(c => !peek(b.id, c.n).done);
  const range = s => { const a = s.chapters[0].n, z = s.chapters[s.chapters.length - 1].n; return `Chapters ${a}–${z}`; };
  const chName = c => c.title || `Chapter ${c.n}`;

  /* Sections already finished on another computer: read them back from the server once. */
  async function syncFromServer() {
    if (NOPTS) return;
    try {
      const res = await KX.transactions('2026-12-01', KX.dayKey());
      (res && res.rows || []).forEach(r => {
        if (r.category !== APP || !r.detail || !r.detail.book || !r.detail.section) return;
        const b = bookOf(r.detail.book), s = b && b.sections.find(x => x.n === r.detail.section); if (!s) return;
        St.sec[secKey(b, s)] = true; s.chapters.forEach(c => { rec(b.id, c.n).done = true; });
      });
      save();
      if (!$('#library').hidden) renderLibrary();
      if (!$('#book').hidden && cur.b) renderBook(cur.b.id);
    } catch (e) { /* offline: this computer's record is enough */ }
  }

  function show(x) { ['library', 'book', 'player'].forEach(v => { $('#' + v).hidden = v !== x; }); scrollTo(0, 0); }
  const art = b => `<img src="art/${esc(b.id)}.svg" alt="" loading="lazy">`;
  const cover = b => `<div class="cover" style="--tone:${esc(b.tone)}">${art(b)}<div class="shade"></div><div class="ct">${esc(b.title)}<small>${esc(b.author)}</small></div>
    ${b.sections.every(s => secDone(b, s)) ? '<span class="ribbon">Finished</span>' : ''}</div>`;

  /* ---------- all books ---------- */
  function renderLibrary() {
    stopAll(); show('library');
    const nm = (HUB.kid && (HUB.kid.display_name || HUB.kid.username)) || 'Jacob';
    $('#hello').textContent = `${/^[\x20-\x7e]+$/.test(nm) ? nm.split(' ')[0].replace(/^./, c => c.toUpperCase()) : 'Hello'}, what will you read today?`;
    const secs = LIB.flatMap(b => b.sections.map(s => [b, s])), d = secs.filter(([b, s]) => secDone(b, s)).length;
    const paid = secs.filter(([b, s]) => secPaid(b, s)).length;
    $('#stats').innerHTML = `<div class="stat"><b>${LIB.filter(b => b.sections.every(s => secDone(b, s))).length}<small> / ${LIB.length}</small></b><span>Books finished</span></div>
      <div class="stat"><b>${d}<small> / ${secs.length}</small></b><span>Sections finished</span></div><div class="stat"><b>${paid * PTS}</b><span>Points earned</span></div>`;
    const going = St.recent.map(bookOf).filter(b => b && nextCh(b) && share(b, chaptersOf(b)) > 0).slice(0, 6);
    $('#continueWrap').hidden = !going.length;
    const strip = $('#continue'); strip.innerHTML = '';
    going.forEach(b => {
      const c = nextCh(b), x = mk('button', 'cont'); x.type = 'button';
      x.innerHTML = `<div class="thumb">${art(b)}</div><div><h3>${esc(b.title)}</h3><p>Section ${sectionOf(b, c.n).n} · Chapter ${c.n}</p>
        <div class="pbar"><i style="width:${Math.round(share(b, chaptersOf(b)) * 100)}%"></i></div></div><span class="go">▶</span>`;
      x.onclick = () => openPlayer(b.id, c.n); strip.appendChild(x);
    });
    $('#shelfSub').textContent = `${LIB.length} books. Pick one to see its sections.`;
    const g = $('#grid'); g.innerHTML = '';
    LIB.forEach(b => {
      const n = b.sections.filter(s => secDone(b, s)).length, chs = chaptersOf(b);
      const x = mk('button', 'book'); x.type = 'button'; x.setAttribute('aria-label', `${b.title} by ${b.author}, ${n} of ${b.sections.length} sections finished`);
      x.innerHTML = cover(b) + `<div class="binfo"><p><span>${b.sections.length} sections</span><span>${long(chs.reduce((t, c) => t + c.secs, 0))}</span></p>
        <div class="pbar"><i style="width:${Math.round(share(b, chs) * 100)}%"></i></div>
        <p class="st">${n ? `${n} of ${b.sections.length} sections finished` : share(b, chs) ? 'Started' : 'Not started'}</p></div>`;
      x.onclick = () => renderBook(b.id); g.appendChild(x);
    });
  }

  /* ---------- one book ---------- */
  const cur = { b: null };
  function renderBook(bid) {
    stopAll();
    const b = bookOf(bid); if (!b) return renderLibrary();
    cur.b = b; show('book');
    const chs = chaptersOf(b), nx = nextCh(b);
    $('#bookHero').style.setProperty('--tone', b.tone);
    $('#bookCover').innerHTML = cover(b);
    $('#bookBy').textContent = `${b.author}, ${b.year}`;
    $('#bookTitle').textContent = b.title; $('#bookBlurb').textContent = b.blurb;
    $('#bookChips').innerHTML = `<span class="chip">${chs.length} chapters</span><span class="chip">${b.sections.length} sections</span><span class="chip">${long(chs.reduce((t, c) => t + c.secs, 0))}</span><span class="chip">Up to ${b.sections.length * PTS} points</span>`;
    const go = $('#bookGo'); go.textContent = !nx ? 'Read it again' : share(b, chs) ? `Continue: Chapter ${nx.n}` : 'Start Chapter 1';
    go.onclick = () => openPlayer(b.id, nx ? nx.n : 1);
    const box = $('#sections'); box.innerHTML = '';
    b.sections.forEach(s => {
      const done = secDone(b, s), d = mk('details', 'section' + (done ? ' done' : '')), n = s.chapters.filter(c => peek(b.id, c.n).done).length;
      d.open = nx ? s === sectionOf(b, nx.n) : false;
      d.innerHTML = `<summary><span class="num">${done ? '✓' : s.n}</span><div class="txt"><h3>Section ${s.n}: ${range(s)}</h3>
        <p>${long(s.chapters.reduce((t, c) => t + c.secs, 0))} · ${done ? 'Finished' : n ? `${n} of ${s.chapters.length} chapters finished` : `${s.chapters.length} chapters`}</p>
        <div class="pbar"><i style="width:${Math.round(share(b, s.chapters) * 100)}%"></i></div></div>
        <span class="earn">${secPaid(b, s) ? `+${PTS} points earned` : NOPTS ? 'No points here' : `+${PTS} points`}</span></summary>`;
      const ol = mk('ol', 'chs');
      s.chapters.forEach(c => {
        const R = peek(b.id, c.n), p = Math.round(heard(b.id, c.n) * 100), li = mk('li'), x = mk('button', 'ch' + (R.done ? ' done' : '')); x.type = 'button';
        x.innerHTML = `<span class="n">${R.done ? '✓' : c.n}</span><span class="t">${esc(chName(c))}</span><span class="m">${long(c.secs)}${R.done ? ' · <b>Listen again</b>' : p ? ` · <b>${p}% heard</b>` : ''}</span>`;
        x.onclick = () => openPlayer(b.id, c.n); li.appendChild(x); ol.appendChild(li);
      });
      d.appendChild(ol); box.appendChild(d);
    });
    $('#credit').textContent = `Text and recording are in the public domain. Read by ${b.reader}.`;
  }
  $('#backLib').onclick = () => renderLibrary();

  /* ---------- listen and read ---------- */
  function loadCh(b, n) {
    const k = id(b, n);
    if (window.__jl[k]) return Promise.resolve(window.__jl[k]);
    return new Promise((ok, bad) => {
      const s = document.createElement('script'); s.src = `books/${b}/${String(n).padStart(2, '0')}.js`;
      s.onload = () => window.__jl[k] ? ok(window.__jl[k]) : bad(new Error('empty'));
      s.onerror = () => { s.remove(); bad(new Error('load ' + k)); };
      document.head.appendChild(s);
    });
  }
  let audio = null, C = null, W = [], at = -1, raf = 0, lastT = 0, userScrollAt = 0, saveAt = 0, opening = 0;
  function stopAll() {
    opening++;
    if (audio) { try { audio.pause(); } catch (e) { /* ignore */ } audio = null; }
    cancelAnimationFrame(raf); raf = 0;
  }
  async function openPlayer(bid, n) {
    stopAll(); const me = opening;
    let X; try { X = await loadCh(bid, n); } catch (e) { modal('<h2>This chapter did not load</h2><p>Check the internet connection, then try again.</p>', [['OK', 'gold', () => {}]]); return; }
    if (me !== opening) return;
    const b = bookOf(bid), R = rec(bid, n); C = X; cur.b = b;
    St.recent = [bid, ...St.recent.filter(x => x !== bid)].slice(0, 20); save();
    show('player');
    $('#pBook').textContent = `${b.title} · Section ${sectionOf(b, n).n}`;
    $('#pTitle').textContent = X.title ? `${n}. ${X.title}` : `Chapter ${n}`;
    const len = Math.ceil(X.secs) + 1;
    if (!R.heard || R.heard.length !== len) R.heard = (R.done ? '1' : '0').repeat(len);
    const page = $('#page'); page.innerHTML = ''; page.classList.remove('live'); W = []; at = -1;
    let k = 0, t = 0; const frag = document.createDocumentFragment();
    X.p.forEach((para, pi) => {
      const el = pi === 0 && X.heads > 1 ? mk('p', 'chno') : pi < X.heads ? mk('h2') : mk('p');
      para.match(/[^ \u200b]+[ \u200b]?/g).forEach(w => {   // words end at a space, or at a dash followed by a zero-width space
        t += X.t[k++];
        const z = w.slice(-1), gap = z === ' ' || z === '\u200b';
        const sp = mk('span', 'w', gap ? w.slice(0, -1) : w); sp.dataset.i = W.length; W.push({ el: sp, s: t * 50, p: el }); el.appendChild(sp); if (gap) el.appendChild(document.createTextNode(z));
      });
      frag.appendChild(el);
    });
    page.appendChild(frag);
    const a = audio = new Audio(X.audio); a.preload = 'auto'; a.playbackRate = a.defaultPlaybackRate = St.speed;
    const resume = R.pos || 0; let ready = false;
    a.addEventListener('loadedmetadata', () => {
      if (resume && resume < a.duration - 5) { a.currentTime = Math.max(0, resume - 2); lastT = a.currentTime; }
      ready = true; paintBar();
    });
    const btn = $('#playBtn');
    a.addEventListener('play', () => { if (a !== audio) return; btn.textContent = '❚❚'; btn.classList.add('pause'); btn.setAttribute('aria-label', 'Pause'); page.classList.add('live'); lastT = a.currentTime; tick(); });
    a.addEventListener('pause', () => { btn.textContent = '▶'; btn.classList.remove('pause'); btn.setAttribute('aria-label', 'Play'); if (ready && !a.ended) { R.pos = a.currentTime; save(); } });
    a.addEventListener('ended', () => { if (a === audio) finish(); });
    a.addEventListener('error', () => { if (a === audio) $('#pHint').textContent = 'The audio did not load. Check the internet connection, then open the chapter again.'; });
    btn.textContent = '▶'; btn.classList.remove('pause');
    $('#speedBtn').textContent = St.speed.toFixed(1) + '×';
    paintBar(); paintHint();
    a.play().catch(() => { /* needs a tap */ });
  }
  const R0 = () => rec(C.b, C.n);
  const maxHeard = () => R0().heard.lastIndexOf('1');
  const canJump = sec => R0().done || sec <= maxHeard() + 1;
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
      markHeard(lastT, t); lastT = t; highlight(t * 1000); paintBar();
      if (Date.now() - saveAt > 4000) { saveAt = Date.now(); R0().pos = t; save(); paintHint(); }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  function wordAt(ms) { let lo = 0, hi = W.length - 1, ans = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (W[m].s <= ms + 40) { ans = m; lo = m + 1; } else hi = m - 1; } return ans; }
  function highlight(ms) {
    const i = wordAt(ms); if (i === at) return;
    const old = W[at]; if (old) old.el.classList.remove('on');
    at = i; if (i < 0) return;
    const w = W[i]; w.el.classList.add('on');
    if (!old || w.p !== old.p) { if (old) old.p.classList.remove('cur'); w.p.classList.add('cur'); }
    if (Date.now() - userScrollAt > 5000) {
      const r = w.el.getBoundingClientRect(), H = innerHeight;
      if (r.top < 110 || r.bottom > H - 230) scrollBy({ top: r.top - H * 0.32, behavior: 'smooth' });
    }
  }
  ['wheel', 'touchmove'].forEach(ev => addEventListener(ev, () => { userScrollAt = Date.now(); }, { passive: true }));
  const noSkip = () => { $('#pHint').innerHTML = 'The first time, listen <b>from start to finish</b>. You can go back, but not skip ahead.'; };
  function seek(sec) { if (!canJump(sec)) { noSkip(); return false; } audio.currentTime = sec; lastT = sec; userScrollAt = 0; highlight(sec * 1000); paintBar(); return true; }
  $('#page').addEventListener('click', e => {
    const sp = e.target.closest('.w'); if (!sp || !audio) return;
    if (seek(Math.max(0, W[+sp.dataset.i].s / 1000 - 0.03)) && audio.paused) audio.play();
  });
  function paintBar() {
    if (!audio || !C) return;
    const d = audio.duration || C.secs, t = audio.currentTime || 0, p = Math.min(100, t / d * 100) + '%';
    $('#tNow').textContent = mmss(t); $('#tAll').textContent = mmss(d);
    $('#barFill').style.width = p; $('#barKnob').style.left = p;
    $('#barHeard').style.width = R0().done ? '100%' : Math.min(100, (maxHeard() + 1) / d * 100) + '%';
    $('#fwd10').disabled = !canJump(t + 10);
  }
  function paintHint() {
    if (!C) return; const b = bookOf(C.b), s = sectionOf(b, C.n), left = s.chapters.filter(c => !peek(b.id, c.n).done).length;
    $('#pHint').innerHTML = R0().done ? 'You finished this chapter. Tap any word to listen from there.'
      : `<b>${Math.round(heard(C.b, C.n) * 100)}%</b> heard · ${left === 1 ? `last chapter of this section${NOPTS ? '' : `, then <b>+${PTS}</b> points`}` : `${left} chapters left in this section`}`;
  }
  $('#bar').addEventListener('click', e => {
    if (!audio || !audio.duration) return;
    const r = e.currentTarget.getBoundingClientRect(); seek(Math.max(0, (e.clientX - r.left) / r.width * audio.duration));
  });
  $('#playBtn').onclick = () => { if (!audio) return; if (audio.paused) audio.play(); else audio.pause(); };
  $('#back10').onclick = () => { if (audio) seek(Math.max(0, audio.currentTime - 10)); };
  $('#fwd10').onclick = () => { if (audio) seek(Math.min((audio.duration || C.secs) - 0.2, audio.currentTime + 10)); };
  $('#speedBtn').onclick = () => {
    const S = [0.8, 0.9, 1, 1.1, 1.2]; St.speed = S[(S.indexOf(St.speed) + 1) % S.length]; save();
    if (audio) audio.playbackRate = audio.defaultPlaybackRate = St.speed;
    $('#speedBtn').textContent = St.speed.toFixed(1) + '×';
  };
  $('#fontUp').onclick = () => { St.font = Math.min(34, St.font + 2); save(); setFont(); };
  $('#fontDown').onclick = () => { St.font = Math.max(16, St.font - 2); save(); setFont(); };
  addEventListener('keydown', e => {
    if ($('#player').hidden || !$('#modal').hidden || e.target.closest('button,input,textarea')) return;
    if (e.code === 'Space') { e.preventDefault(); $('#playBtn').click(); }
    if (e.code === 'ArrowLeft') $('#back10').click();
    if (e.code === 'ArrowRight') $('#fwd10').click();
  });
  $('#backBook').onclick = () => C ? renderBook(C.b) : renderLibrary();

  function finish() {
    const b = bookOf(C.b), s = sectionOf(b, C.n), R = R0(), n = C.n, was = R.done;
    cancelAnimationFrame(raf); R.pos = 0;
    if (!was && heard(b.id, n) < NEED) {
      save(); paintHint();
      return modal(`<h2>Almost there</h2><p>You heard ${Math.round(heard(b.id, n) * 100)}% of this chapter. Go back and listen to the parts you missed.</p>`, [['OK', 'gold', () => {}]]);
    }
    R.done = true;
    const nx = chaptersOf(b).find(c => c.n === n + 1), back = ['Back to the book', 'ghost', () => renderBook(b.id)];
    const next = nx ? [`Chapter ${nx.n} ›`, 'gold', () => openPlayer(b.id, nx.n)] : ['Choose another book ›', 'gold', () => renderLibrary()];
    const whole = s.chapters.every(c => peek(b.id, c.n).done);
    if (whole && !secPaid(b, s)) {
      if (!NOPTS) {
        St.sec[secKey(b, s)] = true;
        KX.submit(APP, { points: PTS, detail: { book: b.id, section: s.n, title: b.title, summary: `Finished “${b.title}”, section ${s.n} (${range(s).toLowerCase()})` } });
      }
      save(); paintHint();
      return modal(`<div class="big">${nx ? '📖' : '🏆'}</div><h2>${nx ? `Section ${s.n} finished` : `You finished ${esc(b.title)}`}</h2>${NOPTS ? '' : `<div class="pts">⭐ +${PTS} points</div>`}
        <p>${nx ? `${range(s)} done. ${b.sections.length - s.n} ${b.sections.length - s.n === 1 ? 'section' : 'sections'} to go.` : 'A whole classic, from the first page to the last.'}</p>`, [back, next]);
    }
    save(); paintHint();
    const left = s.chapters.filter(c => !peek(b.id, c.n).done).length;
    modal(`<h2>Chapter ${n} finished</h2><p>${whole ? 'You have already finished this section.' : `${left} more ${left === 1 ? 'chapter' : 'chapters'} to finish section ${s.n}${NOPTS ? '' : ` and earn ${PTS} points`}.`}</p>`, [back, next]);
  }

  function modal(html, buttons) {
    const m = $('#modal'), c = $('#mcard'); c.innerHTML = html; const row = mk('div', 'row');
    buttons.forEach(([label, cls, fn]) => { const x = mk('button', 'btn big ' + (cls || ''), label); x.type = 'button'; x.onclick = () => { m.hidden = true; fn(); }; row.appendChild(x); });
    c.appendChild(row); m.hidden = false; (row.lastChild || c).focus();
  }
  addEventListener('pagehide', () => { if (audio && !audio.paused) audio.pause(); });
  renderLibrary();
  syncFromServer();
})();
