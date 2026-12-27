'use strict';
/* Jacob Library: long classic books, English only. Listen and read along; every word lights up as it is spoken.
 * books/index.js (JLIB: books → sections of up to 50 minutes → chapters) · one chapter: books/<book>/NN.js (JLIB_CH:
 * p = paragraphs, t = word starts in 1/20 s, each counted from the word before; the first `heads` paragraphs are the heading).
 * Points: +2 once per section, when every chapter in it has been heard. Jacob: one finished chapter a day, or −5 (settle_one in the database).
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
  const St = Object.assign({ ch: {}, sec: {}, font: innerWidth < 640 ? 19 : 20, speed: 1, recent: [] }, KX.ls.get(KEY, {}));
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
  const range = s => { const a = s.chapters[0].n, z = s.chapters[s.chapters.length - 1].n; return a === z ? `Chapter ${a}` : `Chapters ${a}–${z}`; };
  const chName = c => c.title || `Chapter ${c.n}`;

  /* ---------- this week's plan: 3 chapters of one book, Monday to Sunday ---------- */
  const PLAN = !NOPTS && HUB.kid.username === 'jacobgao'; let Week = PLAN ? KX.ls.get('kx-libweek', null) : null;
  /** Tell the server about finished chapters; what could not be sent (no internet) goes next time. */
  async function syncWeek() {
    if (!PLAN) return;
    try { for (const x of (St.send || []).slice()) { Week = await KX.libraryWeek(x) || Week; St.send = St.send.filter(y => y !== x); save(); } Week = await KX.libraryWeek() || Week; } catch (e) { /* kept for next time */ }
    if (!$('#library').hidden) paintWeek();
  }
  function paintWeek() {
    const box = $('#week'), w = Week, p = PLAN && w && KX.libraryPlan(w); box.hidden = !p; if (!p) return; box.innerHTML = '';
    const b = bookOf(w.book) || St.recent.map(bookOf).find(x => x && nextCh(x)) || bookOf('peterpan') || LIB[0];
    const got = w.chapters.filter(c => c.book === b.id).sort((x, y) => x.n - y.n), todo = chaptersOf(b).filter(c => !peek(b.id, c.n).done && !got.some(g => g.n === c.n)), days = ['by Tuesday', 'by Thursday', 'by Saturday'];
    const hd = mk('div', 'wk-h'); hd.append(mk('h2', '', 'This week’s reading plan'), mk('p', '', `${w.today ? '✓ Today’s chapter is read. No points lost tonight.' : `Finish one chapter by 23:59 today, or lose ${-w.miss} points.`} ${p.left ? `This week: ${w.have} of ${w.need} chapters of one book.` : 'The goal of this week is reached.'}`)); box.append(hd);
    const row = mk('ol', 'wk-r');
    for (let i = 0; i < w.need; i++) {
      const g = got[i], c = g ? chMeta(b, g.n) : todo[i - got.length], li = mk('li', g ? 'ok' : i < p.due ? 'late' : ''); if (!c) break;
      const x = mk('button'); x.type = 'button'; x.append(mk('span', 'st', g ? '✓ Read' : i < p.due ? `Behind plan (${days[i]})` : `Read ${days[i]}`), mk('b', '', `${b.title}, chapter ${c.n}`), mk('span', '', `${c.title ? c.title + ' · ' : ''}${long(c.secs)}`)); x.onclick = () => openPlayer(b.id, c.n); li.append(x); row.append(li);
    }
    box.append(row, mk('p', 'wk-n', got.length ? 'Three chapters of the same book count. You can also read other books.' : 'You can pick a different book from the shelves: any three chapters of one book count.'));
  }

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

  function show(x) { ['library', 'book', 'player'].forEach(v => { $('#' + v).hidden = v !== x; }); document.body.classList.toggle('reading', x === 'player'); document.body.classList.toggle('home', x === 'library'); scrollTo(0, 0); }
  /* ---------- the books: cloth covers stamped with a gilt emblem (original drawings) ---------- */
  const FLYER = '<circle cx="0" cy="-15" r="6"/><path d="M-5-9h10l4 20h-18zM5-7l15-6 1 3-14 9zM-5-7l-15 4v3l14 2zM-4 10l-6 15h4l5-13zM3 10l9 13h-5l-7-11z"/>';
  const EMBLEM = {
    peterpan: `<circle cx="50" cy="48" r="38"/><circle cx="50" cy="48" r="34" stroke-width=".7"/><g class="f" transform="translate(56 40) rotate(28) scale(1.05)">${FLYER}</g><g class="f" transform="translate(30 60) rotate(32) scale(.55)">${FLYER}</g><path class="f" d="M24 20l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.600zM76 70l1.3 3.3 3.3 1.3-3.3 1.3-1.3 3.3-1.3-3.3-3.3-1.3 3.3-1.300z"/><path d="M14 98h72M24 104h52" stroke-width="1"/>`,
    crusoe: `<path d="M8 84c16-10 66-12 84 0"/><path d="M4 92c8-5 14 5 22 0s14 5 22 0 14 5 22 0 14 5 22 0M14 101c8-5 14 5 22 0s14 5 22 0 14 5 22 0" stroke-width="1.2"/><path d="M57 78c-3-18 0-34 6-48M62 79c-2-18 0-34 4-47"/><path class="f" d="M64 30c-12-12-28-10-36 2 13-4 25-4 36-2zM64 30C58 15 44 11 34 16c13 1 22 6 30 14zM64 30c1-15 12-22 22-20-10 4-16 11-22 20zM64 30c11-7 20-4 24 6-9-5-16-6-24-6zM64 30c-9 4-15 13-13 23 3-10 7-16 13-23z"/><path d="M14 74l3 4h16l4-5M24 74V58l9 12h-9M22 60l-6 11h6" stroke-width="1.2"/>`,
    alice: `<circle cx="50" cy="60" r="36"/><circle cx="50" cy="60" r="31" stroke-width=".8"/><path d="M45 24v-6h10v6"/><circle cx="50" cy="11" r="6"/><path d="M50 33v4M50 83v4M23 60h4M73 60h4M31 41l3 3M69 41l-3 3M31 79l3-3M69 79l-3-3"/><path d="M50 60V42M50 60l14 8" stroke-width="2.4"/><circle class="f" cx="50" cy="60" r="2.6"/><path class="f" d="M38 70c-1.5 2-5 4-5 7a2.7 2.7 0 0 0 4.5 2l-1 3h3l-1-3a2.7 2.7 0 0 0 4.5-2c0-3-3.5-5-5-7z"/>`,
    tom: `<circle cx="50" cy="54" r="24"/><circle cx="50" cy="54" r="19" stroke-width=".8"/><circle cx="50" cy="54" r="6"/><path d="M50 48V16M50 60v32M44 54H12M56 54h32M45.8 49.800L23 27M54.2 58.200L77 81M54.2 49.800L77 27M45.8 58.200L23 81" stroke-width="2.2"/><g class="f"><circle cx="50" cy="15" r="3.2"/><circle cx="50" cy="93" r="3.2"/><circle cx="11" cy="54" r="3.2"/><circle cx="89" cy="54" r="3.2"/><circle cx="22.5" cy="26.5" r="3.2"/><circle cx="77.5" cy="81.5" r="3.2"/><circle cx="77.5" cy="26.5" r="3.2"/><circle cx="22.5" cy="81.5" r="3.2"/></g>`,
    journey: `<path d="M6 40l24-24 6 5h22l7-6 29 25"/><path d="M36 21c4 10 4 16 1 24M58 21c-4 10-3 16 0 24M37 45c-8 8 6 14-2 24M58 45c8 8-6 14 3 24"/><path d="M12 62c10 30 66 30 76 0M22 60c8 20 48 20 56 0" stroke-width=".9"/><circle cx="48" cy="92" r="10"/><path d="M48 76v-9M48 108v5M32 92h-6M64 92h6M37 81l-5-5M59 81l5-5"/><path class="f" d="M48 26l3 6h-6z"/><path d="M40 12c-6-6 6-8 0-14M50 10c-6-6 6-8 0-14" transform="translate(2 4)" stroke-width="1.1"/>`,
    beauty: `<path d="M30 98C8 74 10 20 50 12c40 8 42 62 20 86l-9-5c16-22 16-64-11-70-27 6-27 48-11 70z"/><g class="f"><circle cx="27" cy="38" r="1.7"/><circle cx="22.5" cy="54" r="1.7"/><circle cx="24" cy="70" r="1.7"/><circle cx="73" cy="38" r="1.7"/><circle cx="77.5" cy="54" r="1.7"/><circle cx="76" cy="70" r="1.7"/><path d="M47 40l3-7 3 6c7 2 10 8 13 16l5 10c1.5 3-.5 6-3.5 6-2.5 0-4-2-6.5-3.5-3.5-1.5-6.5-2-8.5-1.5 1 9 4 13 8 20H38c-2-16 0-33 9-46z"/></g>`,
    island: `<path d="M50 6c20 0 28 15 24 29-3 10-12 16-15 24H41c-3-8-12-14-15-24C22 21 30 6 50 6z"/><path d="M50 6c9 8 11 34 5 53M50 6c-9 8-11 34-5 53" stroke-width="1"/><path d="M43 59l2 9M57 59l-2 9M44 68h12v7H44z"/><path d="M12 100c10-4 18-20 24-20 5 0 6 7 13 7s8-5 13-5c7 0 14 15 26 18M4 108c8-4 14 4 22 0s14 4 22 0 14 4 22 0 14 4 22 0"/>`,
  };
  const CLOTH = { peterpan: '#23456b', crusoe: '#7a4a1e', alice: '#5a2f63', tom: '#2f5540', journey: '#7c2a20', beauty: '#2a2a2e', island: '#1f5558' };
  const SHELVES = [['Islands and the sea', ['peterpan', 'crusoe', 'island']], ['Strange journeys', ['alice', 'journey']], ['Growing up', ['tom', 'beauty']]];
  const tone = b => CLOTH[b.id] || '#4a3a2a';
  const started = b => share(b, chaptersOf(b)) > 0;
  const finished = b => b.sections.every(s => secDone(b, s));
  const vol = (b, rib) => `<div class="vol" style="--tone:${tone(b)}"><div class="face"><b>${esc(b.title)}</b><svg viewBox="0 -4 100 120" aria-hidden="true">${EMBLEM[b.id] || ''}</svg><em>${esc(b.author)}</em></div>${rib ? '<i class="rib"></i>' : ''}</div>`;
  const SETS = [[['#1f3a5f', 5, 34, 206], ['#efe6d2', 4, 27, 190], ['#6e2a2f', 5, 30, 214]], [['#3f5b4c', 6, 32, 210], ['#1f3a5f', 4, 38, 222], ['#efe6d2', 6, 25, 188], ['#8a6a3a', 3, 34, 204]], [['#6e2a2f', 6, 32, 208], ['#3f5b4c', 5, 29, 194], ['#efe6d2', 4, 30, 212], ['#1f3a5f', 4, 34, 200]]];
  const oldBooks = i => SETS[i % 3].map(([c, n, w, h]) => `<i style="--c:${c};width:${w}px;height:${h}px"></i>`.repeat(n)).join('');

  /* ---------- the reading room ---------- */
  function renderLibrary() {
    stopAll(); show('library');
    const nm = (HUB.kid && (HUB.kid.display_name || HUB.kid.username)) || 'Jacob', first = /^[\x20-\x7e]+$/.test(nm) ? nm.split(' ')[0].replace(/^./, c => c.toUpperCase()) : 'Reader';
    $('#hello').textContent = `Welcome, ${first}. Take a book from the shelves and read along with the voice.`;
    const secs = LIB.flatMap(b => b.sections.map(s => [b, s])), d = secs.filter(([b, s]) => secDone(b, s)).length, paid = secs.filter(([b, s]) => secPaid(b, s)).length;
    $('#card').textContent = d ? `You have read ${d} of ${secs.length} sections${NOPTS ? '' : ` and earned ${paid * PTS} points`}.` : `${LIB.length} classics, ${secs.length} sections.${NOPTS ? '' : ` Each section you finish earns ${PTS} points.`}`;
    const b0 = St.recent.map(bookOf).find(b => b && nextCh(b) && started(b)), desk = $('#lectern');
    desk.hidden = !b0; desk.innerHTML = '';
    if (b0) {
      const c = nextCh(b0), x = mk('button'); x.type = 'button';
      x.innerHTML = `<div class="mini">${vol(b0, true)}</div><div><strong>${esc(b0.title)}</strong>Your bookmark is at chapter ${c.n}${c.title ? `, ${esc(c.title)}` : ''}<br><span class="go">Keep reading</span></div>`;
      x.onclick = () => openPlayer(b0.id, c.n); desk.appendChild(x);
    }
    paintWeek();
    const all = $('#shelves'); all.innerHTML = ''; const box = mk('div', 'case'); all.appendChild(box);
    const placed = new Set(SHELVES.flatMap(s => s[1])), more = LIB.filter(b => !placed.has(b.id)).map(b => b.id);
    [...SHELVES, ...(more.length ? [['More classics', more]] : [])].forEach(([label, ids], i) => {
      const books = ids.map(bookOf).filter(Boolean); if (!books.length) return;
      const sh = mk('section', 'shelf'), row = mk('div', 'row'), bd = mk('div', 'board'); sh.setAttribute('aria-label', label);
      books.forEach(b => {
        const n = b.sections.filter(s => secDone(b, s)).length, x = mk('button', 'pick'); x.type = 'button';
        const state = finished(b) ? 'Finished' : n ? `${n} of ${b.sections.length} sections read` : started(b) ? 'Started' : `${b.sections.length} ${b.sections.length === 1 ? 'section' : 'sections'}`;
        x.innerHTML = vol(b, started(b) && !finished(b)); x.setAttribute('aria-label', `${b.title} by ${b.author}. ${state}`);
        x.onclick = () => renderBook(b.id); row.appendChild(x); bd.appendChild(mk('span', '', state));
      });
      const old = mk('div', 'old'); old.setAttribute('aria-hidden', 'true'); old.innerHTML = oldBooks(i); row.appendChild(old);
      bd.appendChild(mk('h2', '', label)); sh.append(row, bd); box.appendChild(sh);
    });
  }

  /* ---------- an open book: title page and contents ---------- */
  const cur = { b: null };
  function renderBook(bid) {
    stopAll();
    const b = bookOf(bid); if (!b) return renderLibrary();
    cur.b = b; show('book');
    const chs = chaptersOf(b), nx = nextCh(b);
    $('#plate').innerHTML = vol(b, started(b) && !finished(b));
    $('#bookBy').textContent = b.author; $('#bookTitle').textContent = b.title; $('#bookBlurb').textContent = b.blurb;
    $('#bookChips').innerHTML = `First published ${b.year}<br>${chs.length} chapters, ${long(chs.reduce((t, c) => t + c.secs, 0))} of listening`;
    const go = $('#bookGo'); go.textContent = !nx ? 'Read it again' : started(b) ? `Open at chapter ${nx.n}` : 'Begin chapter 1';
    go.onclick = () => openPlayer(b.id, nx ? nx.n : 1);
    const box = $('#sections'); box.innerHTML = '';
    b.sections.forEach(s => {
      const done = secDone(b, s), d = mk('details', 'sec' + (done ? ' done' : '')), n = s.chapters.filter(c => peek(b.id, c.n).done).length;
      d.open = nx ? s === sectionOf(b, nx.n) : false;
      d.innerHTML = `<summary><h3>Section ${s.n}, ${range(s).toLowerCase()}</h3><p class="info">${long(s.chapters.reduce((t, c) => t + c.secs, 0))}${done ? '' : n ? `, ${n} of ${s.chapters.length} chapters read` : ''}</p>
        <span class="earn">${done ? 'Read' : NOPTS ? '' : `${PTS} points`}</span></summary>`;
      const ol = mk('ol', 'chs');
      s.chapters.forEach(c => {
        const R = peek(b.id, c.n), p = Math.round(heard(b.id, c.n) * 100), li = mk('li'), x = mk('button', 'ch' + (R.done ? ' done' : '')); x.type = 'button';
        x.innerHTML = `<span class="n">${R.done ? '✓' : c.n}</span><span class="t">${esc(chName(c))}</span><span class="dots"></span><span class="m">${!R.done && p ? `${p}% read` : long(c.secs)}</span>`;
        x.onclick = () => openPlayer(b.id, c.n); li.appendChild(x); ol.appendChild(li);
      });
      d.appendChild(ol); box.appendChild(d);
    });
    $('#credit').textContent = `Read aloud by ${b.reader}. Text and recording are in the public domain.`;
  }
  $('#backLib').onclick = () => renderLibrary();

  /* ---------- printed pages ---------- */
  const PG = { two: false, w: 0, step: 0, n: 1, at: 0, away: false };   // `at` = first page showing · `away` = the reader turned the page by hand
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  function layout() {
    if (!C || $('#player').hidden) return;
    const D = $('#desk'), W0 = D.clientWidth, H0 = D.clientHeight, small = W0 < 640, flow = $('#page'), tome = $('#tome');
    const h = H0 - (small ? 14 : 38), two = W0 >= 860 && W0 / H0 > 1.05;
    const pw = Math.floor(two ? Math.min((W0 - 70) / 2, h * 0.8) : small ? W0 - 12 : Math.min(W0 - 60, h * 0.86));
    const mt = small ? 40 : Math.max(46, h * 0.085), mb = small ? 32 : Math.max(44, h * 0.08), mo = small ? 22 : Math.max(40, pw * 0.105), mi = small ? 22 : Math.round(mo * 1.05);
    PG.two = two; PG.w = pw;
    tome.style.width = (two ? pw * 2 : pw) + 'px'; tome.style.height = h + 'px';
    tome.style.setProperty('--mt', mt + 'px'); tome.style.setProperty('--mb', mb + 'px'); tome.style.setProperty('--mo', mo + 'px');
    $('#paperL').hidden = !two; $('#paperL').style.cssText = `left:0;width:${pw}px`; $('#paperR').style.cssText = `left:${two ? pw : 0}px;width:${pw}px`;
    const tw = Math.floor(pw - mo - mi), gap = two ? mi * 2 : 40, lh = parseFloat(getComputedStyle(flow).lineHeight) || 30, th = Math.floor((h - mt - mb) / lh) * lh;
    flow.style.cssText = `left:${mo}px;top:${mt}px;width:${two ? tw * 2 + gap : tw}px;height:${th + 2}px;column-width:${tw}px;column-gap:${gap}px`;
    PG.step = tw + gap; flow.scrollLeft = 0;
    const x0 = flow.getBoundingClientRect().left;
    // a word at the start of a line sits exactly on the page edge: half a gap of tolerance, and pages only ever go up
    let pg = 0; W.forEach(w => { const r = w.el.getClientRects()[0]; if (r) pg = Math.max(pg, Math.floor((r.left - x0 + gap / 2) / PG.step)); w.pg = pg; });
    PG.n = W.length ? W[W.length - 1].pg + 1 : 1; PG.away = false;
    setPage(at >= 0 ? W[at].pg : 0, false);
  }
  const lead = p => PG.two ? p - p % 2 : p;
  function setPage(p, turn) {
    p = Math.max(0, Math.min(lead(PG.n - 1), lead(p)));
    const from = PG.at, flow = $('#page'), b = bookOf(C.b); PG.at = p;
    const put = () => {
      flow.scrollLeft = p * PG.step;
      const fill = (el, i, head) => { el.children[0].textContent = i === 0 || i >= PG.n ? '' : head; el.children[1].textContent = i < PG.n ? i + 1 : ''; };
      fill($('#paperL'), p, b.title); fill($('#paperR'), PG.two ? p + 1 : p, C.title || (PG.two ? `Chapter ${C.n}` : b.title));
      $('#prevPage').disabled = p === 0; $('#nextPage').disabled = p >= lead(PG.n - 1);
      $('#toVoice').hidden = !(PG.away && at >= 0 && lead(W[at].pg) !== p);
    };
    const leaf = $('#turning');
    if (!turn || p === from || calm.matches || !leaf.animate) return put();
    const fwd = p > from, L = PG.two ? PG.w : 0;   // one blank leaf sweeps across; the next page is already underneath
    leaf.getAnimations().forEach(a => a.cancel());
    leaf.style.cssText = `display:block;left:${L}px;width:${PG.w}px`;
    put(); flow.animate([{ opacity: 0 }, { opacity: 0, offset: .35 }, { opacity: 1 }], { duration: 520 });
    const A = fwd ? 0 : PG.two ? -180 : -112, B = fwd ? (PG.two ? -180 : -112) : 0;
    leaf.animate([{ transform: `rotateY(${A}deg)`, opacity: 1 }, { transform: `rotateY(${B}deg)`, opacity: 1, offset: .86 }, { transform: `rotateY(${B}deg)`, opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.45,.05,.35,1)' })
      .onfinish = () => { leaf.style.display = 'none'; };
  }
  const flip = d => { PG.away = true; setPage(PG.at + d * (PG.two ? 2 : 1), true); if (at >= 0 && lead(W[at].pg) === PG.at) PG.away = false; };
  $('#prevPage').onclick = () => flip(-1); $('#nextPage').onclick = () => flip(1);
  $('#toVoice').onclick = () => { PG.away = false; if (at >= 0) setPage(W[at].pg, true); };
  let touch = null;
  $('#tome').addEventListener('touchstart', e => { touch = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  $('#tome').addEventListener('touchend', e => { if (!touch) return; const x = e.changedTouches[0].clientX - touch[0], y = e.changedTouches[0].clientY - touch[1]; touch = null; if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) flip(x < 0 ? 1 : -1); }, { passive: true });
  let sizing = 0; const relayout = () => { clearTimeout(sizing); sizing = setTimeout(layout, 120); };
  if (window.ResizeObserver) new ResizeObserver(relayout).observe($('#desk')); else addEventListener('resize', relayout);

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
  let audio = null, C = null, W = [], at = -1, raf = 0, lastT = 0, saveAt = 0, opening = 0;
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
    $('#pBook').textContent = b.title; $('#tome').style.setProperty('--tone', tone(b));
    $('#pTitle').textContent = `Chapter ${n}`;
    const len = Math.ceil(X.secs) + 1;
    if (!R.heard || R.heard.length !== len) R.heard = (R.done ? '1' : '0').repeat(len);
    const page = $('#page'); page.innerHTML = ''; W = []; at = -1; PG.at = 0; PG.away = false;
    let k = 0, t = 0; const frag = document.createDocumentFragment();
    X.p.forEach((para, pi) => {
      const el = pi === 0 && X.heads > 1 ? mk('p', 'chno') : pi < X.heads ? mk('h2') : mk('p', pi === X.heads ? 'first' : '');
      para.match(/[^ \u200b]+[ \u200b]?/g).forEach(w => {   // words end at a space, or at a dash followed by a zero-width space
        t += X.t[k++];
        const z = w.slice(-1), gap = z === ' ' || z === '\u200b';
        const sp = mk('span', 'w', gap ? w.slice(0, -1) : w); sp.dataset.i = W.length; W.push({ el: sp, s: t * 50, p: el }); el.appendChild(sp); if (gap) el.appendChild(document.createTextNode(z));
      });
      frag.appendChild(el);
    });
    page.appendChild(frag); layout();
    const a = audio = new Audio(X.audio); a.preload = 'auto'; a.playbackRate = a.defaultPlaybackRate = St.speed;
    const resume = R.pos || 0; let ready = false;
    a.addEventListener('loadedmetadata', () => {
      if (resume && resume < a.duration - 5) { a.currentTime = Math.max(0, resume - 2); lastT = a.currentTime; }
      ready = true; paintBar();
    });
    const btn = $('#playBtn');
    a.addEventListener('play', () => { if (a !== audio) return; btn.textContent = '❚❚'; btn.classList.add('pause'); btn.setAttribute('aria-label', 'Pause'); lastT = a.currentTime; tick(); });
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
      if (t < lastT && lastT - t < 0.4) { raf = requestAnimationFrame(step); return; }   // the clock can slip back a hair: never step back a word for that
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
    const here = lead(w.pg) === PG.at;
    if (here) { if (PG.away) { PG.away = false; $('#toVoice').hidden = true; } } else if (!PG.away) setPage(w.pg, true); else $('#toVoice').hidden = false;
  }
  const noSkip = () => { $('#pHint').innerHTML = 'The first time, listen <b>from start to finish</b>. You can go back, but not skip ahead.'; };
  function seek(sec) { if (!canJump(sec)) { noSkip(); return false; } audio.currentTime = sec; lastT = sec; PG.away = false; highlight(sec * 1000); paintBar(); return true; }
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
      : `<b>${Math.round(heard(C.b, C.n) * 100)}%</b> heard · ${left === 1 ? `last chapter of section ${s.n}${NOPTS ? '' : `, then <b>+${PTS}</b> points`}` : `${left} chapters left<span class="wide"> in section ${s.n}</span>`}`;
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
  $('#fontUp').onclick = () => { St.font = Math.min(34, St.font + 2); save(); setFont(); layout(); };
  $('#fontDown').onclick = () => { St.font = Math.max(16, St.font - 2); save(); setFont(); layout(); };
  addEventListener('keydown', e => {
    if ($('#player').hidden || !$('#modal').hidden || e.target.closest('button,input,textarea')) return;
    if (e.code === 'Space') { e.preventDefault(); $('#playBtn').click(); }
    if (e.code === 'ArrowLeft') flip(-1);
    if (e.code === 'ArrowRight') flip(1);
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
    if (PLAN && !was) { (St.send = St.send || []).push({ book: b.id, n, day: KX.dayKey(), title: b.title }); save(); syncWeek(); }
    const nx = chaptersOf(b).find(c => c.n === n + 1), back = ['Contents', 'ghost', () => renderBook(b.id)];
    const next = nx ? [`Go on to chapter ${nx.n}`, 'gold', () => openPlayer(b.id, nx.n)] : ['Back to the shelves', 'gold', () => renderLibrary()];
    const whole = s.chapters.every(c => peek(b.id, c.n).done);
    if (whole && !secPaid(b, s)) {
      if (!NOPTS) {
        St.sec[secKey(b, s)] = true;
        KX.submit(APP, { once: `${b.id}:${s.n}`, points: PTS, detail: { book: b.id, section: s.n, title: b.title, summary: `Finished “${b.title}”, section ${s.n} (${range(s).toLowerCase()})` } });
      }
      save(); paintHint();
      return modal(`<h2>${nx ? `Section ${s.n} finished` : `You finished ${esc(b.title)}`}</h2>${NOPTS ? '' : `<div class="pts">+${PTS} points</div>`}
        <p>${nx ? `${range(s)} done. ${b.sections.length - s.n} ${b.sections.length - s.n === 1 ? 'section' : 'sections'} to go.` : 'A whole classic, from the first page to the last.'}</p>`, [back, next]);
    }
    save(); paintHint();
    const left = s.chapters.filter(c => !peek(b.id, c.n).done).length;
    modal(`<h2>Chapter ${n} finished</h2><p>${whole ? 'You have already finished this section.' : `${left} more ${left === 1 ? 'chapter' : 'chapters'} to finish section ${s.n}${NOPTS ? '' : ` and earn ${PTS} points`}.`}</p>`, [back, next]);
  }

  function modal(html, buttons) {
    const m = $('#modal'), c = $('#mcard'); c.innerHTML = html; const row = mk('div', 'row2');
    buttons.forEach(([label, cls, fn]) => { const x = mk('button', cls || '', label); x.type = 'button'; x.onclick = () => { m.hidden = true; fn(); }; row.appendChild(x); });
    c.appendChild(row); m.hidden = false; (row.lastChild || c).focus();
  }
  addEventListener('pagehide', () => { if (audio && !audio.paused) audio.pause(); });
  renderLibrary();
  const syncing = syncFromServer(); syncWeek();
  { const q = new URLSearchParams(location.search), b = q.get('book'), n = +q.get('ch'); if (b && bookOf(b) && chMeta(bookOf(b), n)) { history.replaceState(null, '', location.pathname); Promise.race([syncing, new Promise(r => setTimeout(r, 4000))]).then(() => { if (!$('#library').hidden) openPlayer(b, n); }); } }   // today's suggestion opens its chapter
  addEventListener('online', syncWeek);
})();
