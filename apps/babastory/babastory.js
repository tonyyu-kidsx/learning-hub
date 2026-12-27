'use strict';
/* 爸爸讲故事 (孔明) — listen to a story while every word lights up as it is spoken, then 4 multiple-choice questions.
 * Library: stories/index.js (BABASTORY_LIBRARY: categories → stories → episodes). One episode: stories/NN.js
 * (BABASTORY_EP: words with start/end ms, 12 questions with their read-aloud audio and word timings).
 * Points, once per episode: first time heard to the end +1 · first time all 4 questions right +4 (wrong → a new set of 4).
 * Built by content-tools/babastory/build.py. */
(function () {
  const APP = 'babastory';
  // ?preview = look around without a login or points (for parents trying the app before giving it to a child)
  const PREVIEW = new URLSearchParams(location.search).has('preview');
  const HUB = PREVIEW ? (KX.session() || { kid: { chinese_name: '孔明', username: 'preview' } }) : KX.requireApp(APP);
  if (!HUB) return;
  const NOPTS = PREVIEW || (KX.isHost && KX.isHost());   // preview and Mummy's account: listen and answer, no points
  const MUST = !NOPTS && !!KX.strictApp && KX.strictApp('babastory');   // 孔明: the day counts only with the 4 questions right
  const submit = (app, r) => NOPTS ? Promise.resolve(false) : KX.submit(app, r);
  const $ = s => document.querySelector(s);
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mmss = s => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  $('#demo').hidden = KX.LIVE && !PREVIEW;
  if (PREVIEW) $('#demo').textContent = '预览模式 — 不用登录，也不加分。进度只保存在这个浏览器里。';

  const LIB = window.BABASTORY_LIBRARY || [];
  const NEED = 0.9;                       // share of the episode that must be heard before the questions open
  const KEY = PREVIEW ? APP + '-v1:preview' : KX.key(APP + '-v1');
  const St = Object.assign({ eps: {}, font: 27, speed: 1, auto: true, py: true, cat: LIB[0] && LIB[0].id }, KX.ls.get(KEY, {}));
  const save = () => KX.ls.set(KEY, St);
  const rec = n => St.eps[n] || (St.eps[n] = { heard: '', pos: 0, listened: false, quiz: false, round: 0, tries: 0, pL: false, pQ: false });
  const name = (HUB.kid && (HUB.kid.chinese_name || (HUB.kid.display_name || '').split(' ')[0])) || '孔明';
  { const a = !PREVIEW && KX.appById(APP); if (a && a.name !== '爸爸讲故事') { document.title = a.name; document.getElementById('kick').textContent = a.name; } }   // April sees 孔明的故事
  document.documentElement.style.setProperty('--fs', St.font + 'px');

  const allStories = () => LIB.flatMap(c => c.stories.map(s => Object.assign({ cat: c }, s)));
  const storyOf = n => allStories().find(s => s.episodes.some(e => e.n === n));
  const epMeta = n => { for (const s of allStories()) { const e = s.episodes.find(x => x.n === n); if (e) return e; } return null; };
  const heardPct = n => { const h = rec(n).heard; return h ? (h.match(/1/g) || []).length / h.length : 0; };

  /* Points already earned on another computer: read them back from the server once. */
  async function syncFromServer() {
    if (NOPTS) return;
    try {
      const res = await KX.transactions('2026-12-01', KX.dayKey());
      (res && res.rows || []).forEach(r => {
        if (r.category !== APP || !r.detail || !r.detail.ep) return;
        const R = rec(r.detail.ep);
        if (r.detail.step === 'listen') { R.listened = true; R.pL = true; }
        if (r.detail.step === 'quiz') { R.listened = true; R.quiz = true; R.pQ = true; }
      });
      save();
      if (!$('#library').hidden) renderLibrary();
      if (!$('#story').hidden && curStory) renderStory(curStory.id);
    } catch (e) { /* offline: this computer's record is enough */ }
  }

  function show(id) { ['library', 'book', 'story', 'player', 'quiz'].forEach(x => { $('#' + x).hidden = x !== id; }); scrollTo(0, 0); }

  /* ---------------- 书架 ---------------- */
  const GRADES = ['', '一年级', '二年级', '三年级', '四年级', '五年级', '六年级'];
  const STATES = [['', '全部'], ['new', '没听过'], ['going', '正在听'], ['done', '读完了']];
  const peek = n => St.eps[n] || {};
  const epState = n => { const R = peek(n); return R.quiz ? 'done' : (R.listened || (R.heard || '').includes('1')) ? 'going' : 'new'; };
  const groupState = eps => { const s = eps.map(e => epState(e.n)); return s.every(x => x === 'done') ? 'done' : s.some(x => x !== 'new') ? 'going' : 'new'; };
  const storyState = s => groupState(s.episodes);
  const bookEps = c => c.stories.flatMap(s => s.episodes);
  const bookLabel = c => `${GRADES[c.grade] || ''}${c.term || ''} · ${c.kind}`;
  const mins = eps => Math.round(eps.reduce((t, e) => t + e.secs, 0) / 60);
  const pill = st => st === 'done' ? '<span class="pill done">✓ 读完了</span>' : st === 'going' ? '<span class="pill going">正在听</span>' : '<span class="pill">没听过</span>';
  const textCover = (title, tone) => `<div class="tcover" style="--tone:${esc(tone || '#2f80ed')}"><b>${esc(title)}</b></div>`;
  // a story's picture: its own illustration, else its book's real cover
  const art = s => s.cover ? `<img src="${esc(s.cover)}" alt="" loading="lazy" style="object-position:${esc(s.pos || 'center')}">`
    : s.cat.cover ? `<img src="${esc(s.cat.cover)}" alt="" loading="lazy">` : textCover(s.cat.name, s.tone);

  function cover(s) {
    const own = !!s.cover;
    return `<div class="cover${own ? '' : ' plain'}">${art(s)}${own ? `<div class="shade"></div><div class="ct">${esc(s.title)}</div>` : ''}
      ${storyState(s) === 'done' ? '<span class="ribbon">读完了</span>' : ''}</div>`;
  }
  function bookCoverHTML(c) {
    return `<div class="cover bk">${c.cover ? `<img src="${esc(c.cover)}" alt="" loading="lazy">` : textCover(c.name, '#2f80ed')}
      ${groupState(bookEps(c)) === 'done' ? '<span class="ribbon">读完了</span>' : ''}</div>`;
  }
  function chipRow(el, items, val, set) {
    el.innerHTML = '';
    items.forEach(([v, label]) => {
      const b = mk('button', 'chip2' + (v === val ? ' on' : ''), label); b.type = 'button';
      b.onclick = () => { set(v); save(); renderLibrary(); };
      el.appendChild(b);
    });
  }
  function storyRow(s, withBook) {
    const st = storyState(s), eps = s.episodes, done = eps.filter(e => epState(e.n) === 'done').length;
    const li = mk('li'); const b = mk('button', 'srow'); b.type = 'button';
    b.innerHTML = `<div class="thumb">${art(s)}</div>
      <div class="sinfo"><h3>${esc(s.title)}</h3>
        <p class="sub">${withBook ? esc(s.cat.name) + ' · ' : ''}${eps.length > 1 ? eps.length + ' 集 · ' : ''}${mins(eps)} 分钟${eps.length > 1 && done && done < eps.length ? ` · 读完 ${done}/${eps.length}` : ''}</p>
        <p class="sum">${esc(s.blurb || (eps[0] && eps[0].summary) || '')}</p></div>
      <div class="sstat">${pill(st)}</div>`;
    b.onclick = () => renderStory(s.id);
    li.appendChild(b); return li;
  }
  const match = (q, ...xs) => xs.some(x => (x || '').includes(q));

  function renderLibrary() {
    stopAll(); show('library');
    $('#hello').textContent = `${name}，今天想听哪个故事？`;
    const eps = allStories().flatMap(s => s.episodes);
    const done = eps.filter(e => peek(e.n).quiz).length;
    const doneStories = allStories().filter(s => storyState(s) === 'done').length;
    const pts = eps.reduce((t, e) => t + (peek(e.n).pL ? 1 : 0) + (peek(e.n).pQ ? 4 : 0), 0);
    $('#stats').innerHTML = `<div class="stat"><b>${doneStories}</b><span>读完的故事</span></div>
      <div class="stat"><b>${done}<small style="font-size:15px;opacity:.6"> / ${eps.length}</small></b><span>读完的集数</span></div><div class="stat"><b>${pts}</b><span>听故事得的分</span></div>`;

    // 继续听: stories opened lately that are not finished yet
    const going = (St.recent || []).map(id => allStories().find(s => s.id === id)).filter(s => s && storyState(s) === 'going').slice(0, 8);
    $('#continueWrap').hidden = !going.length;
    const strip = $('#continue'); strip.innerHTML = '';
    going.forEach(s => {
      const d = s.episodes.filter(e => epState(e.n) === 'done').length;
      const nx = s.episodes.find(e => epState(e.n) !== 'done');
      const b = mk('button', 'cont'); b.type = 'button';
      b.innerHTML = `<div class="thumb">${art(s)}</div><div><h3>${esc(s.title)}</h3><p>${esc(s.cat.name)}${s.episodes.length > 1 ? ` · 第 ${nx ? nx.part : 1} 集` : ''}</p>
        <div class="pbar"><i style="width:${Math.round(((d + (nx ? heardPct(nx.n) : 0)) / s.episodes.length) * 100)}%"></i></div></div><span class="go">▶</span>`;
      b.onclick = () => nx ? openPlayer(nx.n) : renderStory(s.id);
      strip.appendChild(b);
    });

    // filters
    const grades = [...new Set(LIB.map(c => c.grade))].sort();
    if (!grades.includes(St.fGrade)) St.fGrade = 0;
    const kinds = [...new Set(LIB.filter(c => !St.fGrade || c.grade === St.fGrade).map(c => c.kind))];
    if (St.fKind && !kinds.includes(St.fKind)) St.fKind = '';
    chipRow($('#fGrade'), [[0, '全部'], ...grades.map(g => [g, GRADES[g]])], St.fGrade || 0, v => { St.fGrade = v; });
    chipRow($('#fKind'), [['', '全部'], ...kinds.map(k => [k, k])], St.fKind || '', v => { St.fKind = v; });
    chipRow($('#fState'), STATES, St.fState || '', v => { St.fState = v; });

    const q = $('#q').value.trim();
    const books = LIB.filter(c => (!St.fGrade || c.grade === St.fGrade) && (!St.fKind || c.kind === St.fKind));
    const g = $('#grid'), sl = $('#slist'); g.innerHTML = ''; sl.innerHTML = '';
    let n = 0;
    if (q) {   // searching: show matching stories from every book that passes the filters
      g.hidden = true; sl.hidden = false;
      books.forEach(c => c.stories.forEach(s0 => {
        const s = Object.assign({ cat: c }, s0);
        if (!match(q, s.title, c.name, ...s.episodes.map(e => e.title))) return;
        if (St.fState && storyState(s) !== St.fState) return;
        sl.appendChild(storyRow(s, true)); n++;
      }));
      $('#shelfTitle').textContent = `找到 ${n} 个故事`; $('#shelfSub').textContent = `“${q}”`;
    } else {
      g.hidden = false; sl.hidden = true;
      books.forEach(c => {
        const be = bookEps(c), st = groupState(be);
        if (St.fState && st !== St.fState) return;
        const d = c.stories.filter(s => groupState(s.episodes) === 'done').length;
        const b = mk('button', 'book'); b.type = 'button';
        b.innerHTML = bookCoverHTML(c) + `<div class="binfo"><h3>${esc(c.name)}</h3>
          <p><span>${esc(bookLabel(c))}</span><span>${c.stories.length} 个故事</span></p>
          <div class="pbar"><i style="width:${Math.round(d / c.stories.length * 100)}%"></i></div>
          <p class="st">${st === 'new' ? '还没开始' : `读完 ${d} / ${c.stories.length}`}</p></div>`;
        b.setAttribute('aria-label', `${c.name}，${c.stories.length} 个故事，读完 ${d} 个`);
        b.onclick = () => renderBook(c.id);
        g.appendChild(b); n++;
      });
      const parts = [St.fGrade ? GRADES[St.fGrade] : '', St.fKind, (STATES.find(x => x[0] === (St.fState || '')) || [])[1]].filter(x => x && x !== '全部');
      $('#shelfTitle').textContent = parts.length ? parts.join(' · ') : '全部图书';
      $('#shelfSub').textContent = `${n} 本书 · 点一本书，挑里面的故事`;
    }
    $('#empty').hidden = n > 0;
    if (window.PicBook && PicBook.ready) PicBook.paint();
  }
  let qTimer = 0;
  $('#q').addEventListener('input', () => { clearTimeout(qTimer); qTimer = setTimeout(renderLibrary, 200); });

  /* ---------------- 一本书 ---------------- */
  let curBook = null;
  function renderBook(id) {
    stopAll();
    const c = LIB.find(x => x.id === id); if (!c) return renderLibrary();
    if (curBook !== id) { $('#bq').value = ''; }
    curBook = id; St.book = id; save(); show('book');
    $('#bookCover').innerHTML = bookCoverHTML(c);
    $('#bookSub').textContent = `快乐读书吧 · ${bookLabel(c)}`;
    $('#bookTitle').textContent = c.name;
    $('#bookBlurb').textContent = c.blurb || '';
    const be = bookEps(c), d = c.stories.filter(s => groupState(s.episodes) === 'done').length;
    $('#bookChips').innerHTML = `<span class="chip">📚 ${c.stories.length} 个故事</span><span class="chip">🎧 共 ${Math.round(mins(be) / 60 * 10) / 10} 小时</span><span class="chip">✓ 读完 ${d} 个</span>`;
    renderBookList();
  }
  function renderBookList() {
    const c = LIB.find(x => x.id === curBook); if (!c) return;
    chipRow($('#bState'), STATES, St.bState || '', v => { St.bState = v; });
    // chipRow re-renders the library; on the book page re-render the list instead
    [...$('#bState').children].forEach((b, i) => { b.onclick = () => { St.bState = STATES[i][0]; save(); renderBookList(); }; });
    const q = $('#bq').value.trim(), ul = $('#bList'); ul.innerHTML = ''; let n = 0;
    c.stories.forEach(s0 => {
      const s = Object.assign({ cat: c }, s0);
      if (q && !match(q, s.title, ...s.episodes.map(e => e.title))) return;
      if (St.bState && storyState(s) !== St.bState) return;
      ul.appendChild(storyRow(s, false)); n++;
    });
    $('#bEmpty').hidden = n > 0;
  }
  $('#bq').addEventListener('input', () => { clearTimeout(qTimer); qTimer = setTimeout(renderBookList, 200); });
  $('#backLib2').onclick = () => renderLibrary();

  /* ---------------- 一个故事 ---------------- */
  let curStory = null;
  function renderStory(id) {
    stopAll();
    const s = allStories().find(x => x.id === id); if (!s) return renderLibrary();
    curStory = s; show('story');
    $('#storyHero').style.setProperty('--tone', s.tone || '#2b3a63');
    $('#backLib').textContent = '‹ ' + s.cat.name;
    $('#storyCover').innerHTML = cover(s);
    $('#storyCat').textContent = `${s.cat.name} · ${bookLabel(s.cat)}`;
    $('#storyTitle').textContent = s.title;
    $('#storyBlurb').textContent = s.blurb;
    const mins = Math.round(s.episodes.reduce((t, e) => t + e.secs, 0) / 60);
    $('#storyChips').innerHTML = `<span class="chip">🎧 ${s.episodes.length} 集 · 共 ${mins} 分钟</span><span class="chip">每集 4 道题</span><span class="chip">每集最多 5 分</span>`;
    const ol = $('#eps'); ol.innerHTML = '';
    s.episodes.forEach(e => {
      const R = rec(e.n), pct = Math.round(heardPct(e.n) * 100);
      const li = mk('li', 'ep' + (R.quiz ? ' done' : ''));
      const status = R.quiz ? `<span class="g">✓ 读完了 · 得了 ${(R.pL ? 1 : 0) + (R.pQ ? 4 : 0)} 分</span>`
        : R.listened ? '<span class="g">✓ 听完了 · 去答题吧</span>' : pct ? `已听 ${pct}%` : '还没听';
      li.innerHTML = `<div class="num">${R.quiz ? '✓' : e.parts > 1 ? e.part : '▶'}</div>
        <div class="txt"><h3>${esc(e.title)}</h3><p class="sum">${esc(e.summary)}</p>
        <p class="meta"><span>🎧 ${Math.round(e.secs / 60)} 分钟</span><span>${status}</span></p></div><div class="acts"></div>`;
      const acts = li.querySelector('.acts');
      const listen = mk('button', 'btn' + (R.listened ? ' ghost' : ' gold'), R.listened ? '↺ 再听一遍' : pct ? `▶ 继续听` : '▶ 开始听');
      listen.type = 'button'; listen.onclick = () => openPlayer(e.n);
      acts.appendChild(listen);
      if (R.listened) {
        const q = mk('button', 'btn' + (R.quiz ? ' ghost' : ''), R.quiz ? '✏️ 再做一次' : '✏️ 答题');
        q.type = 'button'; q.onclick = () => openQuiz(e.n); acts.appendChild(q);
      }
      ol.appendChild(li);
    });
  }

  /* ---------------- 载入一集 ---------------- */
  function loadEp(n) {
    if (window.__bbEp[n]) return Promise.resolve(window.__bbEp[n]);
    return new Promise((ok, bad) => {
      const s = document.createElement('script'); s.src = `stories/${n}.js`;
      s.onload = () => window.__bbEp[n] ? ok(window.__bbEp[n]) : bad(new Error('empty'));
      s.onerror = () => bad(new Error('load ' + n));
      document.head.appendChild(s);
    });
  }

  /* ---------------- 听故事 ---------------- */
  let audio = null, ep = null, W = [], cur = -1, raf = 0, lastT = 0, userScrollAt = 0, saveAt = 0;
  function stopAll() {
    // pausing saves this episode's place (the 'pause' handler); then let go of the old audio
    if (audio) { try { audio.pause(); } catch (e) { /* ignore */ } audio = null; }
    cancelAnimationFrame(raf); raf = 0;
    stopQ();
  }
  async function openPlayer(n) {
    stopAll();
    let E; try { E = await loadEp(n); } catch (e) { alert('故事没有载入，请检查网络后再试。'); return; }
    ep = E; const R = rec(n), S = storyOf(n);
    if (S) { St.recent = [S.id, ...(St.recent || []).filter(x => x !== S.id)].slice(0, 20); save(); }
    show('player');
    $('#pStory').textContent = S ? `${S.cat.name} · ${S.title}` : '';
    $('#pTitle').textContent = E.title;
    if (!R.heard || R.heard.length !== Math.ceil(E.secs) + 1) R.heard = '0'.repeat(Math.ceil(E.secs) + 1);
    const page = $('#page'); page.innerHTML = ''; page.classList.remove('live'); W = []; cur = -1;
    // the title is the first short line: usually paragraph 0, or 1 when the narrator opens with a longer introduction
    const plen = para => para.reduce((t, x) => t + x[0].length, 0);
    const head = plen(E.paras[0]) <= 20 ? 0 : E.paras[1] && plen(E.paras[1]) <= 20 ? 1 : -1;
    E.paras.forEach((para, pi) => {
      const el = mk(pi === head ? 'h2' : 'p');
      para.forEach(t => {
        if (t.length < 3) { el.appendChild(document.createTextNode(t[0])); return; }
        const sp = mk('span', 'w'); fillWord(sp, t[0], t[3]); sp.dataset.i = W.length;
        W.push({ el: sp, s: t[1], e: t[2], p: el });
        el.appendChild(sp);
      });
      page.appendChild(el);
      (E.pics || []).filter(x => x.after === pi).forEach(x => {   // the book's own illustration, at the same moment of the story
        const f = mk('figure', 'pic'); const im = mk('img'); im.src = x.src; im.alt = x.alt; im.loading = 'lazy'; im.decoding = 'async';
        f.style.setProperty('--r', x.ratio); f.append(im, mk('figcaption', '', x.alt)); page.appendChild(f);
      });
    });
    const a = audio = new Audio(E.audio); audio.preload = 'auto';
    a.playbackRate = St.speed; a.defaultPlaybackRate = St.speed;
    const resume = R.pos || 0;   // read now: the play loop saves the position as soon as it starts
    let ready = false;
    a.addEventListener('loadedmetadata', () => {
      if (resume && resume < a.duration - 5) { a.currentTime = Math.max(0, resume - 2); lastT = a.currentTime; }
      ready = true; paintBar();
    });
    a.addEventListener('play', () => { $('#playBtn').textContent = '❚❚'; $('#playBtn').classList.add('pause'); $('#playBtn').setAttribute('aria-label', '暂停'); page.classList.add('live'); lastT = a.currentTime; tick(); });
    a.addEventListener('pause', () => { $('#playBtn').textContent = '▶'; $('#playBtn').classList.remove('pause'); $('#playBtn').setAttribute('aria-label', '播放'); if (ready) { R.pos = a.currentTime; save(); } });
    a.addEventListener('ended', () => finishListen(true));
    a.addEventListener('error', () => { $('#pHint').textContent = '音频没有载入，请检查网络。'; });
    $('#speedBtn').textContent = St.speed.toFixed(1) + '×';
    paintBar(); paintHint();
    a.play().catch(() => { /* needs a tap */ });
  }
  const maxHeard = () => { const h = rec(ep.n).heard; let m = 0; for (let i = 0; i < h.length; i++) if (h[i] === '1') m = i; return m; };
  const canJump = sec => rec(ep.n).listened || sec <= maxHeard() + 1;
  function markHeard(a, b) {
    const R = rec(ep.n); if (b < a || b - a > 1.6) return;
    let h = R.heard.split('');
    for (let s = Math.floor(a); s <= Math.floor(b) && s < h.length; s++) h[s] = '1';
    R.heard = h.join('');
  }
  function tick() {
    cancelAnimationFrame(raf);
    const step = () => {
      if (!audio || audio.paused) return;
      const t = audio.currentTime;
      markHeard(lastT, t); lastT = t;
      highlight(t * 1000);
      paintBar();
      if (audio.readyState >= 1 && Date.now() - saveAt > 4000) { saveAt = Date.now(); rec(ep.n).pos = t; save(); paintHint(); }
      if (audio.duration && t >= audio.duration - 0.4) finishListen(false);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  function wordAt(ms) {   // last word that has started
    let lo = 0, hi = W.length - 1, ans = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (W[m].s <= ms + 40) { ans = m; lo = m + 1; } else hi = m - 1; }
    return ans;
  }
  function highlight(ms) {
    const i = wordAt(ms);
    if (i === cur) return;
    if (cur >= 0 && W[cur]) W[cur].el.classList.remove('on');
    const prevP = cur >= 0 && W[cur] ? W[cur].p : null;
    cur = i;
    if (i < 0) return;
    const w = W[i]; w.el.classList.add('on');
    if (w.p !== prevP) { if (prevP) prevP.classList.remove('cur'); w.p.classList.add('cur'); }
    if (Date.now() - userScrollAt > 5000) {
      const r = w.el.getBoundingClientRect(), H = innerHeight;
      if (r.top < 110 || r.bottom > H - 130) scrollBy({ top: r.top - H * 0.36, behavior: 'smooth' });
    }
  }
  ['wheel', 'touchmove'].forEach(ev => addEventListener(ev, () => { userScrollAt = Date.now(); }, { passive: true }));
  $('#page').addEventListener('click', e => {
    const sp = e.target.closest('.w'); if (!sp || !audio) return;
    const w = W[+sp.dataset.i]; const sec = w.s / 1000;
    if (!canJump(sec)) { $('#pHint').innerHTML = '第一次听要<b>从头听到尾</b>，还没听到的地方不能跳过去哦。'; return; }
    audio.currentTime = Math.max(0, sec - 0.05); lastT = audio.currentTime; userScrollAt = 0;
    highlight(w.s + 1); if (audio.paused) audio.play();
  });
  function paintBar() {
    if (!audio || !ep) return;
    const d = audio.duration || ep.secs, t = audio.currentTime || 0;
    $('#tNow').textContent = mmss(t); $('#tAll').textContent = mmss(d);
    const p = Math.min(100, t / d * 100);
    $('#barFill').style.width = p + '%'; $('#barKnob').style.left = p + '%';
    $('#barHeard').style.width = rec(ep.n).listened ? '100%' : Math.min(100, (maxHeard() + 1) / d * 100) + '%';
    $('#fwd10').disabled = !canJump(t + 10);
  }
  function paintHint() {
    if (!ep) return; const R = rec(ep.n);
    const pct = Math.round(heardPct(ep.n) * 100);
    $('#pHint').innerHTML = R.listened ? (R.quiz ? '这一集已经读完了，可以随时再听。点任何一个词，就从那里开始听。' : '听完了！听完后就可以<b>去答题</b>。点任何一个词，就从那里开始听。')
      : `已听 <b>${pct}%</b> · 从头听到尾就能答题，还能得 <b>+1</b> 分`;
  }
  $('#bar').addEventListener('click', e => {
    if (!audio || !audio.duration) return;
    const r = e.currentTarget.getBoundingClientRect(), sec = (e.clientX - r.left) / r.width * audio.duration;
    if (!canJump(sec)) { $('#pHint').innerHTML = '第一次听要<b>从头听到尾</b>，还没听到的地方不能跳过去哦。'; return; }
    audio.currentTime = sec; lastT = sec; userScrollAt = 0; highlight(sec * 1000); paintBar();
  });
  $('#playBtn').onclick = () => { if (!audio) return; if (audio.paused) audio.play(); else audio.pause(); };
  $('#back10').onclick = () => { if (!audio) return; audio.currentTime = Math.max(0, audio.currentTime - 10); lastT = audio.currentTime; userScrollAt = 0; highlight(audio.currentTime * 1000); paintBar(); };
  $('#fwd10').onclick = () => { if (!audio) return; const t = audio.currentTime + 10; if (!canJump(t)) return; audio.currentTime = t; lastT = t; userScrollAt = 0; highlight(t * 1000); paintBar(); };
  $('#speedBtn').onclick = () => {
    const S = [0.8, 0.9, 1, 1.1]; St.speed = S[(S.indexOf(St.speed) + 1) % S.length] || 1; save();
    if (audio) { audio.playbackRate = St.speed; audio.defaultPlaybackRate = St.speed; }
    $('#speedBtn').textContent = St.speed.toFixed(1) + '×';
  };
  const paintPy = () => { document.documentElement.classList.toggle('nopy', !St.py); $('#pyBtn').setAttribute('aria-pressed', String(!!St.py)); };
  $('#pyBtn').onclick = () => { St.py = !St.py; save(); paintPy(); };
  paintPy();
  $('#fontUp').onclick = () => { St.font = Math.min(38, St.font + 2); save(); document.documentElement.style.setProperty('--fs', St.font + 'px'); };
  $('#fontDown').onclick = () => { St.font = Math.max(19, St.font - 2); save(); document.documentElement.style.setProperty('--fs', St.font + 'px'); };
  addEventListener('keydown', e => {
    if ($('#player').hidden || e.target.closest('button,input,textarea')) return;
    if (e.code === 'Space') { e.preventDefault(); $('#playBtn').click(); }
    if (e.code === 'ArrowLeft') $('#back10').click();
    if (e.code === 'ArrowRight') $('#fwd10').click();
  });
  $('#backStory').onclick = () => { const S = storyOf(ep.n); S ? renderStory(S.id) : renderLibrary(); };

  let finishing = false;
  function finishListen(ended) {
    if (finishing || !ep) return;
    const R = rec(ep.n);
    const enough = heardPct(ep.n) >= NEED;
    if (!ended && !enough && !R.listened) return;
    finishing = true; setTimeout(() => { finishing = false; }, 1500);
    if (audio && !audio.paused) audio.pause();
    R.pos = 0;
    const n = ep.n, first = !R.listened && enough;
    if (!R.listened && !enough) {
      save(); paintHint();
      modal(`<div class="big">🎧</div><h2>还差一点点</h2><p>这一集你听了 ${Math.round(heardPct(n) * 100)}%。要听到 ${NEED * 100}% 以上才能答题哦，再从没听到的地方听一听吧。</p>`,
        [['好的', 'gold', () => {}]]);
      return;
    }
    let pts = 0;
    if (first) { R.listened = true; if (!R.pL) { R.pL = true; pts = 1; submit(APP, { once: `${n}:listen`, points: 1, detail: { ep: n, step: 'listen', title: ep.title, summary: `听完《${ep.title}》` } }); } }
    save(); paintHint();
    const S = storyOf(n);
    if (R.quiz) {
      modal(`<div class="big">🌙</div><h2>又听完一遍啦</h2><p>《${esc(ep.title)}》你已经读完了。想再做一次题吗？（复习不加分）</p>`,
        [['回到故事', 'ghost', () => renderStory(S.id)], ['再做一次题', '', () => openQuiz(n)]]);
    } else {
      modal(`<div class="big">🎉</div><h2>听完了《${esc(ep.title)}》</h2>${pts ? `<div class="pts">⭐ +1 分${NOPTS ? '（不计分）' : ''}</div>` : ''}
        <p>现在回答 4 个小问题。全部答对，再得 <b>+4</b> 分${MUST ? '，今天的故事才算完成' : ''}！</p>`,
        [...(MUST ? [] : [['等一下再做', 'ghost', () => renderStory(S.id)]]), ['开始答题 ›', 'gold', () => openQuiz(n)]]);
    }
  }

  /* ---------------- 选择题 ---------------- */
  let qAudio = null, qQueue = [], qGen = 0, qRaf = 0, qTick = 0;
  const Q = { n: null, set: [], i: 0, results: [] };
  function clearHi() { cancelAnimationFrame(qRaf); document.querySelectorAll('.w.on').forEach(x => x.classList.remove('on')); document.querySelectorAll('.say.on').forEach(x => x.classList.remove('on')); }
  /** Where to stop a line. The first recordings mark the end of a line at the very start of the next one (0.9 s of silence before it),
   *  the new ones at the end of the last word. Stop in the silence, well before the next line. */
  const stopAt = (q, L) => { const a = q.lines[0], b = q.lines[1]; return b && b.at - a.to < 300 ? Math.max(L.at + 300, L.to - 600) : L.to + 180; };
  /** Play parts of a question's audio one after another, lighting up each word: segs = [{from, to, toks: [{el, s}], btn}] (ms). */
  function playSegs(src, segs) {
    stopQ();
    const gen = ++qGen; qQueue = segs.slice();
    if (!qAudio || qAudio.dataset.src !== src) { qAudio = new Audio(src); qAudio.dataset.src = src; qAudio.preload = 'auto'; }
    const a = qAudio;
    const next = () => {
      if (gen !== qGen) return;
      clearHi();
      const sg = qQueue.shift(); if (!sg) return;
      if (sg.btn) sg.btn.classList.add('on');
      let over = false;
      const end = () => { if (over || gen !== qGen) return; over = true; clearInterval(qTick); a.pause(); setTimeout(next, 260); };
      const go = () => {
        if (gen !== qGen) return;
        a.currentTime = sg.from / 1000;
        a.play().catch(() => {});
        clearInterval(qTick); qTick = setInterval(() => { if (gen !== qGen) clearInterval(qTick); else if (a.currentTime * 1000 >= sg.to || a.ended) end(); }, 40);   // also when the screen is not being redrawn
        const loop = () => {
          if (gen !== qGen) return;
          const ms = a.currentTime * 1000;
          let k = -1; for (let j = 0; j < sg.toks.length; j++) if (sg.toks[j].s <= ms + 40) k = j;
          sg.toks.forEach((t, j) => t.el.classList.toggle('on', j === k));
          if (over) return; if (ms >= sg.to || a.ended) { end(); return; }
          qRaf = requestAnimationFrame(loop);
        };
        qRaf = requestAnimationFrame(loop);
      };
      if (a.readyState >= 1) go(); else a.addEventListener('loadedmetadata', go, { once: true });
    };
    next();
  }
  function stopQ() { qGen++; clearInterval(qTick); qQueue = []; if (qAudio) qAudio.pause(); clearHi(); }

  async function openQuiz(n) {
    stopAll();
    let E; try { E = await loadEp(n); } catch (e) { alert('题目没有载入，请检查网络后再试。'); return; }
    ep = E; const R = rec(n);
    if (!R.listened) return openPlayer(n);
    const S = storyOf(n);
    show('quiz');
    $('#qStory').textContent = S ? `${S.title} · 阅读小问题` : '阅读小问题';
    $('#qTitle').textContent = E.title;
    paintAuto();
    // the round being answered is kept here and on the server: leaving, or another computer / the other app, carries on
    if (!R.quiz && !NOPTS && KX.quizProgress) {
      const me = ep, d = await KX.quizProgress(APP, String(n)).catch(() => null);
      if (ep !== me || $('#quiz').hidden) return;
      if (d && d.round != null && (d.at || 0) > ((R.qp && R.qp.at) || 0)) { R.round = d.round; R.qp = d; save(); }
    }
    Q.again = null; startRound();
  }
  let qpT = 0;
  const ONE = HUB.kid.username === 'jacobgao';   // 雅格: only the wrong questions are replaced, 1 new one for each
  /** New questions for the wrong ones of this round: never one just asked, the least used first. */
  function replaceWrong(R) {
    const now = Q.set.map(x => x.qi), used = ((R.qp && R.qp.used) || []).concat(now), n = i => used.filter(x => x === i).length, w = Q.results.filter(x => !x).length;
    const free = shuffle(ep.questions.map((_, i) => i).filter(i => !now.includes(i))).sort((a, b) => n(a) - n(b)).slice(0, w);
    return { used, set: free.map(qi => ({ qi, order: shuffle([0, 1, 2, 3]) })) };
  }
  if (PREVIEW) window.BS_DEBUG = { quiz: n => { rec(n).listened = true; return openQuiz(n); } };   // testing in preview only
  function keepRound(R, used) {
    used = used || (R.qp && R.qp.used); R.qp = { round: R.round || 0, set: Q.set, ...(used ? { used } : {}), results: Q.results.slice(), at: Date.now() }; save();
    clearTimeout(qpT); const n = ep.n, d = R.qp;
    if (KX.quizProgressSave && !NOPTS) qpT = setTimeout(() => KX.quizProgressSave(APP, String(n), d).catch(() => {}), 800);
  }
  function startRound() {
    const R = rec(ep.n), k = R.round % 3;
    Q.n = ep.n; Q.i = 0; Q.results = [];
    Q.set = shuffle([0, 1, 2, 3].map(j => k * 4 + j)).map(qi => ({ qi, order: shuffle([0, 1, 2, 3]) }));
    const P = R.qp;
    if (!R.quiz && P && P.set && (P.set.length === 4 || ONE && P.set.length) && P.round === (R.round || 0) && P.results.length < P.set.length) { Q.set = P.set; Q.results = P.results.slice(); Q.i = Q.results.length; }   // carry on where it stopped
    else if (Q.again) Q.set = Q.again;
    Q.again = null; const L = Q.set.length, All = L === 1 ? '答对' : '全部答对';
    $('#qRound').textContent = R.quiz ? '复习模式 · 不加分' : R.tries ? `第 ${R.tries + 1} 次 · ${L < 4 ? `${L} 道新题，` : ''}${All}得 +4 分` : '4 道题全部答对，得 +4 分';
    renderQ();
  }
  function paintDots() {
    const d = $('#qDots'); d.innerHTML = '';
    Q.set.forEach((_, j) => { const i = mk('i'); if (j < Q.results.length) i.className = Q.results[j] ? 'ok' : 'no'; else if (j === Q.i) i.className = 'cur'; d.appendChild(i); });
  }
  /** Fill a word's span: characters with pinyin get it floating above them (it sits in the line gap, so spacing never changes). */
  function fillWord(sp, text, py) {
    if (!py) { sp.textContent = text; return; }
    [...text].forEach((ch, k) => {
      if (py[k]) { const r = mk('span', 'py', ch); r.dataset.py = py[k]; sp.appendChild(r); } else sp.appendChild(document.createTextNode(ch));
    });
  }
  function lineEls(line, into) {   // a line of the question audio → spans (for highlighting) inside `into`
    const toks = [];
    line.tok.forEach(([t, s, py]) => {
      if (s < 0) { into.appendChild(document.createTextNode(t)); return; }
      const sp = mk('span', 'w locked'); fillWord(sp, t, py); into.appendChild(sp); toks.push({ el: sp, s });
    });
    return toks;
  }
  function renderQ() {
    stopQ(); paintDots();
    const { qi, order } = Q.set[Q.i], q = ep.questions[qi];
    const card = $('#qCard'); card.innerHTML = '';
    card.appendChild(mk('div', 'qn', `第 ${Q.i + 1} 题 / 共 ${Q.set.length} 题`));
    const qq = mk('div', 'qq'); const h = mk('h2'); const qToks = lineEls(q.lines[0], h);
    const qSay = mk('button', 'say', '🔊'); qSay.type = 'button'; qSay.setAttribute('aria-label', '听题目');
    qq.append(h, qSay); card.appendChild(qq);
    const opts = mk('div', 'opts'); card.appendChild(opts);
    const qSeg = [{ from: q.lines[0].at, to: stopAt(q, q.lines[0]), toks: qToks, btn: qSay }];   // the question only: answers are read when their own 🔊 is pressed
    const optEls = [];
    order.forEach((oi, pos) => {
      const L = q.lines[oi + 1];
      const o = mk('div', 'opt'); o.setAttribute('role', 'button'); o.tabIndex = 0;
      const k = mk('span', 'k', 'ABCD'[pos]); const t = mk('span', 't'); const toks = lineEls(L, t);
      const sy = mk('button', 'say', '🔊'); sy.type = 'button'; sy.setAttribute('aria-label', '听这个答案');
      o.append(k, t, sy); opts.appendChild(o); optEls.push(o);
      const seg = { from: L.at, to: stopAt(q, L), toks, btn: sy };
      sy.onclick = ev => { ev.stopPropagation(); playSegs(q.audio, [seg]); };
      const pick = () => answer(pos, oi, optEls, opts);
      o.onclick = pick; o.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(); } };
    });
    qSay.onclick = () => playSegs(q.audio, qSeg);
    if (St.auto) setTimeout(() => { if (!$('#quiz').hidden && Q.set[Q.i] && Q.set[Q.i].qi === qi) playSegs(q.audio, qSeg); }, 350);
  }
  function answer(pos, oi, optEls, opts) {
    if (opts.classList.contains('done')) return;
    stopQ(); opts.classList.add('done');
    const { qi, order } = Q.set[Q.i], q = ep.questions[qi];
    const ok = oi === q.answer; if (window.KXTrace) KXTrace.ans({ ok, q: $('#qCard h2').textContent, k: ep.title });
    Q.results.push(ok); paintDots(); if (!rec(ep.n).quiz) keepRound(rec(ep.n));
    optEls.forEach((el, p) => { const o = order[p]; if (o === q.answer) el.classList.add('right'); else if (p === pos) el.classList.add('wrong'); else el.classList.add('dim'); });
    const fb = mk('div', 'fb ' + (ok ? 'ok' : 'no'));
    fb.innerHTML = ok ? `<b>✓</b><div><strong>答对了！</strong> ${esc(q.why)}</div>`
      : `<b>✗</b><div><strong>不对哦。</strong>正确答案是 <strong>${'ABCD'[order.indexOf(q.answer)]}</strong>。${esc(q.why)}</div>`;
    $('#qCard').appendChild(fb);
    const foot = mk('div', 'qfoot'); const nx = mk('button', 'btn gold big', Q.i < Q.set.length - 1 ? '下一题 ›' : '看结果 ›'); nx.type = 'button';
    nx.onclick = () => { if (Q.i < Q.set.length - 1) { Q.i++; renderQ(); } else endRound(); };
    foot.appendChild(nx); $('#qCard').appendChild(foot); nx.focus();
  }
  function endRound() {
    const R = rec(ep.n), right = Q.results.filter(Boolean).length, all = right === Q.set.length, w = Q.set.length - right, S = storyOf(ep.n), nx = ONE && !all ? replaceWrong(R) : null;
    R.round = (R.round || 0) + 1; Q.set = nx && !R.quiz ? nx.set : []; Q.results = []; keepRound(R, nx ? nx.used : []); Q.again = nx && nx.set;      // the next round starts fresh, everywhere
    if (all) {
      let pts = 0;
      if (!R.quiz) { R.quiz = true; if (!R.pQ) { R.pQ = true; pts = 4; submit(APP, { once: `${ep.n}:quiz`, points: 4, correct: 4, total: 4, detail: { ep: ep.n, step: 'quiz', title: ep.title, tries: R.tries + 1, summary: `《${ep.title}》4 题全对${R.tries ? `（第 ${R.tries + 1} 次）` : ''}` } }); } }
      save();
      const nextEp = S && S.episodes.find(e => !rec(e.n).quiz);
      modal(`<div class="big">🏆</div><h2>4 道题全部答对！</h2>${pts ? `<div class="pts">⭐ +4 分${NOPTS ? '（不计分）' : ''}</div>` : ''}
        <p>${pts ? `《${esc(ep.title)}》已经收进你的书架啦。` : '复习得真好！'}</p>`,
        [['回到这本书', 'ghost', () => renderBook(storyOf(ep.n).cat.id)], nextEp ? [`听下一集 ›`, 'gold', () => openPlayer(nextEp.n)] : ['选下一个故事 ›', 'gold', () => renderBook(storyOf(ep.n).cat.id)]]);
    } else {
      if (!R.quiz) R.tries = (R.tries || 0) + 1;
      save();
      modal(`<div class="big">💪</div><h2>答对了 ${right} 题</h2><p>没关系！${ONE ? `答错的 ${w} 题换成 <b>${w} 道新题</b>，再试一次。${w === 1 ? '答对' : '全部答对'}` : '换一组<b>新的问题</b>，再试一次。全部答对'}就能得 +4 分。</p>`,
        [['再听一遍故事', 'ghost', () => openPlayer(ep.n)], [ONE ? `做 ${w} 道新题 ›` : '换一组新题 ›', 'gold', () => startRound()]]);
    }
  }
  function paintAuto() { const b = $('#autoRead'); b.textContent = St.auto ? '🔊 自动读题：开' : '🔇 自动读题：关'; b.setAttribute('aria-pressed', St.auto ? 'true' : 'false'); }
  $('#autoRead').onclick = () => { St.auto = !St.auto; save(); paintAuto(); if (!St.auto) stopQ(); };
  $('#backQuiz').onclick = () => { stopQ(); const S = storyOf(ep.n); S ? renderStory(S.id) : renderLibrary(); };

  /* ---------------- 弹窗 ---------------- */
  function modal(html, buttons) {
    const m = $('#modal'), c = $('#mcard');
    c.innerHTML = html; const row = mk('div', 'row');
    buttons.forEach(([label, cls, fn]) => { const b = mk('button', 'btn big ' + (cls || ''), label); b.type = 'button'; b.onclick = () => { m.hidden = true; fn(); }; row.appendChild(b); });
    c.appendChild(row); m.hidden = false; (row.lastChild || c).focus();
  }

  $('#backLib').onclick = () => curStory ? renderBook(curStory.cat.id) : renderLibrary();
  addEventListener('pagehide', () => { if (audio && !audio.paused) audio.pause(); });
  renderLibrary();
  /* 绘本讲故事 (picbook.js): files are in private storage; the server checks the unlocks */
  const picApi = KX.LIVE && !PREVIEW && KX.session() && KX.session().token ? async b => {
    const c = window.KX_CONFIG || {}, ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 15000);
    try { return await (await fetch(`${c.supabaseUrl.replace(/\/$/, '')}/functions/v1/picbook`, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', apikey: c.supabaseAnonKey, Authorization: `Bearer ${c.supabaseAnonKey}` }, body: JSON.stringify(Object.assign({ token: KX.session().token }, b)) })).json(); }
    catch (e) { return null; } finally { clearTimeout(t); }
  } : null;
  const PB_BASE = PREVIEW && location.hostname === '127.0.0.1' ? '/_pic' : '';      // local testing only
  function tab(pic) { $('#tabStory').hidden = pic; $('#tabPic').hidden = !pic; $('#tStory').setAttribute('aria-selected', String(!pic)); $('#tPic').setAttribute('aria-selected', String(pic)); }
  $('#tStory').onclick = () => tab(false); $('#tPic').onclick = () => tab(true);
  $('#bigTabs').hidden = !(window.PicBook && (picApi || PB_BASE));
  if (window.PicBook) PicBook.init({ into: $('#tabPic'), key: KEY + ':pic', modal, onOpen: stopAll, api: picApi,
    base: PB_BASE, onPaint: n => { $('#tPicN').hidden = n == null; $('#tPicN').textContent = `能力值 ${n}`; $('#tPic').title = n ? `Unlock now：可以解锁 ${n} 本` : '读完一本纸质书，解锁能力值 +1'; },
    finished: () => LIB.filter(c => c.stories.every(x => storyState(x) === 'done')).length,   // whole paper books, every quiz done
    next: () => { const o = LIB.map(c => { const e = bookEps(c); return [c.name, e.filter(x => epState(x.n) !== 'done').length, e.length]; }).filter(x => x[1] && x[1] < x[2]).sort((a, b) => a[1] - b[1])[0]; return o ? { left: o[1], total: o[2], text: `《${o[0]}》还差 ${o[1]} 段就读完了` } : null; } });
  const syncing = syncFromServer();
  { const n = new URLSearchParams(location.search).get('ep'), s = n && storyOf(n); if (s) { history.replaceState(null, '', location.pathname); Promise.race([syncing, new Promise(r => setTimeout(r, 4000))]).then(() => { if ($('#library').hidden) return; renderStory(s.id); openPlayer(n); }); } }   // today's suggestion opens its story
})();
