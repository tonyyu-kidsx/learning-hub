'use strict';
/* Joshua Daily Reading — one lesson a day, four steps in order:
 *  1. read the story aloud on camera (video saved on this computer, ≤ 7 MB, shareable to WhatsApp)
 *  2. word meanings quiz (6 words; any mistake → redo, shuffled)
 *  3. spelling (hear the word + meaning, type it; hints after a mistake; all 6 right)
 *  4. comprehension (3 multiple choice + 3 written answers checked by AI; any mistake → redo, shuffled)
 * Each step earns its points once per lesson (KX.READING_STEPS). */
(function () {
  const START = '2026-12-20';
  const MAX_BYTES = 7 * 1024 * 1024;           // WhatsApp-friendly video size
  const MAX_SECONDS = 15 * 60;                 // safety stop for a forgotten recording
  const WPM_MIN = 180;                         // reading faster than this means the story was not read fully

  const session = KX.requireApp('reading');
  if (!session) return;
  if (!KX.appsFor(session.kid.username).some(a => a.id === 'reading')) { location.replace('../../index.html'); return; }

  const $ = s => document.querySelector(s);
  const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (text, cls, onclick) => { const b = mk('button', 'btn' + (cls ? ' ' + cls : ''), text); b.type = 'button'; if (onclick) b.onclick = onclick; return b; };
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pretty = (k, long) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-GB', long ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' } : { weekday: 'short', day: 'numeric', month: 'short' }); };
  const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const mb = n => (n / 1024 / 1024).toFixed(1) + ' MB';
  const say = (text, rate = 0.85) => KXVoice.speak(text, { lang: 'en-US', rate });
  const native = () => window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.native && window.KX_NATIVE && window.KX_NATIVE.video;
  const GENRE = { nonfiction: ['🔎', 'Non-fiction'], fiction: ['📖', 'Story'], biography: ['🧑‍🚀', 'Biography'] };

  const STEPS = KX.READING_STEPS;
  const SKEY = KX.key('reading-v1');
  const S = Object.assign({ lessons: {} }, KX.ls.get(SKEY, {}));
  const save = () => KX.ls.set(SKEY, S);
  const prog = d => S.lessons[d] || (S.lessons[d] = {});
  const done = (d, step) => !!(S.lessons[d] && S.lessons[d][step] && S.lessons[d][step].done);
  const allDone = d => STEPS.every(s => done(d, s.id));

  const INDEX = window.READING_INDEX || [];
  const TODAY = KX.dayKey();
  const open = d => d <= TODAY;
  const todayLesson = () => INDEX.find(x => x.date === TODAY) || (TODAY < START ? INDEX[0] : INDEX[INDEX.length - 1]);

  /* ---------- lesson files (script tags work on https and file://) ---------- */
  function loadLesson(date) {
    if (window.__lessons[date]) return Promise.resolve(window.__lessons[date]);
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `lessons/${date}.js`;
      s.onload = () => window.__lessons[date] ? resolve(window.__lessons[date]) : reject(new Error('empty lesson'));
      s.onerror = () => reject(new Error('lesson not found'));
      document.head.appendChild(s);
    });
  }

  /* ---------- steps already finished on another device (from the results table) ---------- */
  async function syncFromServer() {
    try {
      const o = await KX.parentOverview(START, TODAY);
      let changed = false;
      ((o && o.results) || []).forEach(r => {
        const d = r.detail || {};
        if (r.username !== session.kid.username || r.app !== 'reading' || !d.date || !d.step) return;
        if (!done(d.date, d.step)) { prog(d.date)[d.step] = { done: true, at: Date.parse(r.created_at) || 0, fromServer: true }; changed = true; }
      });
      if (changed) { save(); if (!$('#home').hidden) renderHome(); }
    } catch (e) { /* offline: local progress only */ }
  }

  /** Record a finished step: points only the first time. */
  function award(L, stepId, extra = {}) {
    const st = STEPS.find(s => s.id === stepId);
    if (done(L.date, stepId)) return 0;
    prog(L.date)[stepId] = Object.assign({ done: true, at: Date.now() }, extra);
    save();
    KX.submit('reading', { points: st.points, correct: extra.correct || 0, total: extra.total || 0,
      detail: { date: L.date, title: L.title, level: L.level, step: stepId, stepName: st.en, tries: extra.tries || 1,
                minutes: extra.seconds ? Math.round(extra.seconds / 6) / 10 : undefined } });
    return st.points;
  }

  /* ================= home ================= */
  function renderHome() {
    stopEverything();
    $('#lesson').hidden = true; $('#home').hidden = false; window.scrollTo(0, 0);
    const first = session.kid.display_name.split(' ')[0];
    $('#heroSub').textContent = `Hi ${first}! Today is ${pretty(TODAY, true)}.`;
    const t = todayLesson();
    const lb = $('#levelBox'); lb.replaceChildren(mk('span', 'small muted', 'Reading level'), mk('b', '', t ? `GE ${t.level.toFixed(1)}` : '–'));
    const tc = $('#todayCard'); tc.replaceChildren();
    if (t) {
      const card = mk('div', 'today');
      card.appendChild(mk('div', 'big-emoji', (GENRE[t.genre] || ['📖'])[0]));
      const mid = mk('div');
      mid.appendChild(mk('div', 'small muted', `${t.date === TODAY ? 'Today’s story' : 'Story'} · ${pretty(t.date)} · ${(GENRE[t.genre] || ['', t.genre])[1]} · ${t.words} words`));
      mid.appendChild(mk('h2', '', t.title));
      mid.appendChild(stepDots(t.date));
      const n = STEPS.filter(s => done(t.date, s.id)).length;
      card.append(mid, btn(n === 0 ? 'Start ▶' : n < STEPS.length ? 'Continue ▶' : 'Done ✓ Open', 'big', () => openLesson(t.date)));
      tc.appendChild(card);
    } else tc.appendChild(mk('div', 'card', 'No lessons found.'));

    const months = $('#months'); months.replaceChildren();
    const byMonth = {};
    INDEX.forEach(x => { (byMonth[x.date.slice(0, 7)] = byMonth[x.date.slice(0, 7)] || []).push(x); });
    Object.keys(byMonth).forEach(m => {
      const sec = mk('div', 'month');
      const [y, mo] = m.split('-').map(Number);
      sec.appendChild(mk('h3', '', new Date(y, mo - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })));
      const grid = mk('div', 'days');
      byMonth[m].forEach(x => {
        const b = mk('button', 'daybtn' + (allDone(x.date) ? ' done' : '') + (x.date === TODAY ? ' today' : '')); b.type = 'button';
        b.disabled = !open(x.date);
        b.append(mk('span', 'd', pretty(x.date)), mk('span', 't', open(x.date) ? x.title : '🔒 opens on this day'));
        const dots = mk('span', 'dots'); STEPS.forEach(s => dots.appendChild(mk('span', 'dot' + (done(x.date, s.id) ? ' on' : ''))));
        b.appendChild(dots);
        b.setAttribute('aria-label', `${pretty(x.date)}: ${open(x.date) ? x.title : 'locked'}, ${STEPS.filter(s => done(x.date, s.id)).length} of 4 steps done`);
        b.onclick = () => openLesson(x.date);
        grid.appendChild(b);
      });
      sec.appendChild(grid); months.appendChild(sec);
    });
  }
  function stepDots(date) {
    const w = mk('div', 'stepdots');
    STEPS.forEach((s, i) => w.appendChild(mk('span', done(date, s.id) ? 'on' : '', `${done(date, s.id) ? '✓' : i + 1} ${s.en}`)));
    return w;
  }

  /* ================= lesson ================= */
  let cur = null;   // { L, step }
  async function openLesson(date, step) {
    if (!open(date)) return;
    let L;
    try { L = await loadLesson(date); } catch (e) { alert('Sorry, this lesson could not be opened.'); return; }
    stopEverything();
    cur = { L, step: step || (STEPS.find(s => !done(date, s.id)) || STEPS[0]).id };
    $('#home').hidden = true; $('#lesson').hidden = false;
    $('#lTitle').textContent = L.title;
    $('#lMeta').textContent = `${pretty(L.date, true)} · ${(GENRE[L.genre] || ['', L.genre])[1]} · Level GE ${L.level.toFixed(1)}`;
    renderStep();
  }
  const unlocked = (date, i) => STEPS.slice(0, i).every(s => done(date, s.id));
  function renderSteps() {
    const nav = $('#steps'); nav.replaceChildren();
    STEPS.forEach((s, i) => {
      const b = mk('button', 'step' + (cur.step === s.id ? ' cur' : '') + (done(cur.L.date, s.id) ? ' done' : '')); b.type = 'button';
      b.disabled = !unlocked(cur.L.date, i);
      const t = mk('span'); t.append(mk('b', '', s.en), mk('small', '', done(cur.L.date, s.id) ? `✓ +${s.points} points` : b.disabled ? '🔒 finish the step before' : `${s.points} points`));
      b.append(mk('span', 'n', done(cur.L.date, s.id) ? '✓' : String(i + 1)), t);
      b.onclick = () => { if (cur.step !== s.id && !leaveOk()) return; stopEverything(); cur.step = s.id; renderStep(); };
      nav.appendChild(b);
    });
  }
  function renderStep() {
    renderSteps();
    const body = $('#stepBody'); body.replaceChildren();
    ({ read: stepRead, vocab: stepVocab, spell: stepSpell, comp: stepComp })[cur.step](body, cur.L);
    window.scrollTo(0, 0);
  }
  function nextStep() {
    const i = STEPS.findIndex(s => s.id === cur.step);
    if (i < STEPS.length - 1) { cur.step = STEPS[i + 1].id; renderStep(); } else renderHome();
  }
  function celebrate(box, L, points, text) {
    const c = mk('div', 'celebrate');
    c.append(mk('div', 'big', points ? '🎉' : '👍'), mk('h2', '', text), mk('div', 'score', points ? `+${points} points` : 'Points for this step were already counted.'));
    const last = STEPS[STEPS.length - 1].id === cur.step;
    const row = mk('div', 'row'); row.style.justifyContent = 'center'; row.style.marginTop = '12px';
    row.appendChild(btn(last ? 'Back to all lessons' : `Next: ${STEPS[STEPS.findIndex(s => s.id === cur.step) + 1].en} ▶`, 'big green', nextStep));
    c.appendChild(row);
    box.appendChild(c);
    c.scrollIntoView({ behavior: 'smooth', block: 'center' });
    renderSteps();
  }

  /* ================= words: dotted words with a pop-up ================= */
  function wordEntries(L) {
    const list = [];
    L.vocab.forEach(v => list.push(Object.assign({ vocab: true }, v)));
    L.glossary.forEach(g => list.push(Object.assign({ vocab: false }, g)));
    return list;
  }
  function wrapText(L, text, entries) {
    const forms = [];
    entries.forEach((e, i) => (e.forms || [e.word]).forEach(f => forms.push([f, i])));
    forms.sort((a, b) => b[0].length - a[0].length);
    const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp('(?<![A-Za-z])(' + forms.map(f => esc(f[0])).join('|') + ')(?![A-Za-z])', 'gi');
    const frag = document.createDocumentFragment();
    let last = 0, m;
    while ((m = re.exec(text))) {
      frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      const hit = forms.find(f => f[0].toLowerCase() === m[0].toLowerCase());
      const e = entries[hit[1]];
      const s = mk('span', 'word' + (e.vocab ? ' v' : ''), m[0]);
      s.tabIndex = 0; s.dataset.i = hit[1]; s.setAttribute('role', 'button');
      s.setAttribute('aria-label', `${m[0]}: show meaning`);
      frag.appendChild(s);
      last = m.index + m[0].length;
    }
    frag.appendChild(document.createTextNode(text.slice(last)));
    return frag;
  }
  const wikiCache = {};
  function wikiImage(title) {
    if (!title) return Promise.resolve(null);
    if (!(title in wikiCache)) {
      wikiCache[title] = fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title.replace(/ /g, '_')))
        .then(r => r.ok ? r.json() : null).then(j => (j && j.thumbnail && j.thumbnail.source) || null).catch(() => null);
    }
    return wikiCache[title];
  }
  function attachPopups(root, entries) {
    const pop = $('#pop'); let hideT = null, pinned = null, shownFor = null;
    const show = (el) => {
      clearTimeout(hideT);
      if (shownFor === el) return;
      root.querySelectorAll('.word.open').forEach(x => x.classList.remove('open'));
      el.classList.add('open'); shownFor = el;
      const e = entries[+el.dataset.i];
      pop.replaceChildren();
      const img = mk('div', 'img', e.emoji || '📘'); pop.appendChild(img);
      wikiImage(e.image).then(src => {
        if (!src || shownFor !== el) return;
        const im = new Image(); im.alt = e.word; im.onload = () => { if (shownFor === el) img.replaceChildren(im); }; im.src = src;
      });
      const w = mk('div', 'w'); w.append(mk('span', '', e.word));
      const sb = mk('button', 'say', '🔊'); sb.type = 'button'; sb.title = 'Hear it'; sb.setAttribute('aria-label', `Hear ${e.word}`);
      sb.onclick = ev => { ev.stopPropagation(); say(e.word); };
      w.appendChild(sb);
      if (e.pos) w.appendChild(mk('span', 'pos', e.pos));
      pop.appendChild(w);
      pop.appendChild(mk('div', 'def', e.def));
      if (e.example) pop.appendChild(mk('div', 'ex', '“' + e.example + '”'));
      if (e.vocab) pop.appendChild(mk('div', 'small muted', '⭐ Word of the day — it will be in your quizzes'));
      pop.hidden = false;
      const r = el.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
      let x = r.left + window.scrollX + r.width / 2 - pw / 2;
      x = Math.max(window.scrollX + 8, Math.min(x, window.scrollX + document.documentElement.clientWidth - pw - 8));
      let y = r.bottom + window.scrollY + 8;
      if (r.bottom + ph + 16 > window.innerHeight && r.top > ph + 16) y = r.top + window.scrollY - ph - 8;
      pop.style.left = x + 'px'; pop.style.top = y + 'px';
    };
    const hide = (now) => {
      clearTimeout(hideT);
      const go = () => { if (pinned) return; pop.hidden = true; if (shownFor) shownFor.classList.remove('open'); shownFor = null; };
      if (now) go(); else hideT = setTimeout(go, 280);
    };
    root.addEventListener('mouseover', ev => { const el = ev.target.closest('.word'); if (el) show(el); });
    root.addEventListener('mouseout', ev => { if (ev.target.closest('.word')) hide(); });
    root.addEventListener('focusin', ev => { const el = ev.target.closest('.word'); if (el) show(el); });
    root.addEventListener('click', ev => {
      const el = ev.target.closest('.word'); if (!el) return;
      if (pinned === el) { pinned = null; hide(true); } else { pinned = el; show(el); }
    });
    root.addEventListener('keydown', ev => {
      const el = ev.target.closest('.word');
      if (el && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); say(entries[+el.dataset.i].word); }
    });
    pop.onmouseenter = () => clearTimeout(hideT);
    pop.onmouseleave = () => hide();
    document.addEventListener('keydown', ev => { if (ev.key === 'Escape') { pinned = null; hide(true); } });
    document.addEventListener('click', ev => { if (pinned && !ev.target.closest('.word') && !ev.target.closest('#pop')) { pinned = null; hide(true); } });
  }
  function hidePop() { const p = $('#pop'); if (p) p.hidden = true; }

  /* ================= step 1: read aloud on camera ================= */
  let rec = null;   // { stream, recorder, chunks, bytes, t0, timer }
  function stopEverything() {
    hidePop();
    KXVoice.stop();
    if (rec) {
      try { if (rec.recorder && rec.recorder.state !== 'inactive') { rec.recorder.onstop = null; rec.recorder.stop(); } } catch (e) { /* ignore */ }
      if (rec.stream) rec.stream.getTracks().forEach(t => t.stop());
      clearInterval(rec.timer); rec = null;
    }
  }
  const recording = () => rec && rec.recorder && rec.recorder.state === 'recording';
  function leaveOk() { return !recording() || confirm('You are still recording. Stop and leave? The video will not be saved.'); }
  if (window.KXNav) KXNav.guard = leaveOk;
  window.addEventListener('beforeunload', ev => { if (recording()) { ev.preventDefault(); ev.returnValue = ''; } });

  function pickMime() {
    if (!window.MediaRecorder) return null;
    const list = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm'];
    return list.find(m => { try { return MediaRecorder.isTypeSupported(m); } catch (e) { return false; } }) || '';
  }
  function fileName(L, ext) { return `${L.date} Joshua Daily Reading - ${L.title.replace(/[\\/:*?"<>|]/g, '')}.${ext}`; }
  function shareText(L) { return `📖 Joshua Daily Reading — “${L.title}” — ${pretty(L.date, true)}`; }

  function stepRead(box, L) {
    const entries = wordEntries(L);
    const words = L.paragraphs.join(' ').split(/\s+/).length;
    const minSec = Math.round(words / WPM_MIN * 60);
    const grid = mk('div', 'readgrid');
    const art = mk('article', 'article');
    art.appendChild(mk('div', 'pic', (GENRE[L.genre] || ['📖'])[0]));
    L.paragraphs.forEach(p => { const el = mk('p'); el.appendChild(wrapText(L, p, entries)); art.appendChild(el); });
    attachPopups(art, entries);
    const cam = mk('aside', 'cam');
    grid.append(art, cam);
    box.appendChild(mk('p', 'muted', 'Read the whole story out loud. Words with dots are tricky — point at them to see a picture, hear them and read what they mean. Bold words are your 6 words of the day.'));
    box.appendChild(grid);

    const p = prog(L.date).read;
    const lastVideo = p && p.path ? p : null;
    renderCam(cam, L, minSec, lastVideo);
  }

  function renderCam(cam, L, minSec, lastVideo) {
    cam.replaceChildren();
    cam.appendChild(mk('h3', '', '🎥 Read-aloud video'));
    const info = mk('p', 'small muted', `Press Start, then read the whole story out loud. Press Stop when you finish. (About ${mmss(minSec)} or longer.)`);
    cam.appendChild(info);
    if (done(L.date, 'read')) {
      const n = mk('div', 'note ok', '✓ You already read this story.');
      cam.appendChild(n);
      if (lastVideo) cam.appendChild(savedActions(L, lastVideo));
    }
    const go = btn(done(L.date, 'read') ? '● Record again' : '● Start', 'big red', () => startRecording(cam, L, minSec));
    go.style.width = '100%'; go.style.marginTop = '10px';
    cam.appendChild(go);
    if (done(L.date, 'read')) { const nx = btn('Next: Word meanings ▶', 'green', nextStep); nx.style.width = '100%'; nx.style.marginTop = '10px'; cam.appendChild(nx); }
    if (!pickMime() || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      go.disabled = true;
      cam.appendChild(mk('div', 'note bad', 'This browser cannot record video. Please use the J&J Learning Space Mac app, Safari or Chrome.'));
    }
  }

  async function startRecording(cam, L, minSec) {
    const mime = pickMime();
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 480 }, height: { ideal: 360 }, frameRate: { ideal: 15, max: 20 }, facingMode: 'user' },
        audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 },
      });
    } catch (e) {
      cam.appendChild(mk('div', 'note bad', 'The camera or microphone is blocked. Ask Mum or Dad to allow them: System Settings → Privacy & Security → Camera and Microphone → turn on “J&J Learning Space”, then restart the app.'));
      return;
    }
    let recorder;
    try { recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 110000, audioBitsPerSecond: 32000 }); }
    catch (e) { recorder = new MediaRecorder(stream); }
    rec = { stream, recorder, chunks: [], bytes: 0, t0: Date.now(), timer: null };
    cam.replaceChildren();
    const head = mk('div', 'row'); head.append(mk('span', 'rec-dot'), mk('b', '', 'Recording')); const tm = mk('span', 'timer', '0:00'); tm.style.marginLeft = 'auto'; head.appendChild(tm);
    const v = mk('video', 'mirror'); v.muted = true; v.playsInline = true; v.autoplay = true; v.srcObject = stream;
    const sz = mk('div', 'small muted', '');
    const stop = btn('■ I finished reading', 'big', () => recorder.stop()); stop.style.width = '100%'; stop.style.marginTop = '10px';
    cam.append(head, v, sz, stop);
    recorder.ondataavailable = e => { if (e.data && e.data.size) { rec.chunks.push(e.data); rec.bytes += e.data.size; } };
    recorder.onstop = () => finishRecording(cam, L, minSec);
    recorder.start(1000);
    rec.timer = setInterval(() => {
      const s = (Date.now() - rec.t0) / 1000;
      tm.textContent = mmss(s);
      sz.textContent = s < minSec ? `Keep reading… (at least ${mmss(minSec)})` : 'Great — press Stop when you reach the end.';
      if (s >= MAX_SECONDS) recorder.stop();
    }, 500);
  }

  async function finishRecording(cam, L, minSec) {
    const r = rec; if (!r) return;
    clearInterval(r.timer);
    r.stream.getTracks().forEach(t => t.stop());
    const seconds = (Date.now() - r.t0) / 1000;
    const type = r.recorder.mimeType || r.chunks[0] && r.chunks[0].type || 'video/mp4';
    const ext = /mp4/.test(type) ? 'mp4' : 'webm';
    const blob = new Blob(r.chunks, { type });
    rec = null;
    cam.replaceChildren(mk('h3', '', '🎥 Your reading'));
    const v = mk('video'); v.controls = true; v.playsInline = true; v.src = URL.createObjectURL(blob);
    cam.appendChild(v);
    cam.appendChild(mk('div', 'small muted', `Length ${mmss(seconds)}`));
    if (seconds < minSec) {
      cam.appendChild(mk('div', 'note bad', `That was only ${mmss(seconds)}. Please read the whole story out loud — it takes at least ${mmss(minSec)}.`));
      const again = btn('● Try again', 'big red', () => startRecording(cam, L, minSec)); again.style.width = '100%'; again.style.marginTop = '10px';
      cam.appendChild(again);
      return;
    }
    const st = mk('div', 'note info', 'Saving the video on this computer…'); cam.appendChild(st);
    let saved;
    try { saved = await saveVideo(blob, fileName(L, ext), L); }
    catch (e) { st.className = 'note bad'; st.textContent = 'Could not save the video: ' + e.message; return; }
    saved.seconds = Math.round(seconds);
    st.className = 'note ok';
    st.textContent = `✓ Saved (${mb(saved.bytes)})${saved.path ? ': ' + saved.path.replace(/^.*\/(Movies|Downloads)\//, '$1/') : ' to Downloads'}`;
    if (saved.bytes > MAX_BYTES) cam.appendChild(mk('div', 'note bad', `The video is ${mb(saved.bytes)} — bigger than 7 MB. WhatsApp may refuse it; use the Mac app, which makes videos smaller.`));
    const pts = award(L, 'read', { path: saved.path || '', bytes: saved.bytes, seconds: saved.seconds, name: saved.name });
    if (!saved.path) prog(L.date).read.webBlob = true;
    cam.appendChild(savedActions(L, saved, blob));
    celebrate($('#stepBody'), L, pts, 'Great reading!');
  }

  /** Mac app: send the video to the app in pieces; it shrinks it to ≤ 7 MB and saves it in Movies/Joshua Daily Reading.
   *  Browser: download it. */
  function saveVideo(blob, name, L) {
    if (!native()) {
      const a = mk('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
      return Promise.resolve({ path: '', bytes: blob.size, name });
    }
    return new Promise((resolve, reject) => {
      const id = 'v' + Date.now();
      const n = window.webkit.messageHandlers.native;
      window.__kxVideo = window.__kxVideo || {};
      window.__kxVideo[id] = res => { delete window.__kxVideo[id]; res && res.ok ? resolve(res) : reject(new Error((res && res.error) || 'unknown error')); };
      n.postMessage({ action: 'videoBegin', id, name });
      const PART = 3 * 256 * 1024;   // multiple of 3 bytes → clean base64 pieces
      let off = 0;
      const next = () => {
        if (off >= blob.size) { n.postMessage({ action: 'videoEnd', id, name, maxBytes: MAX_BYTES, title: L.title, date: L.date }); return; }
        const fr = new FileReader();
        fr.onload = () => { n.postMessage({ action: 'videoChunk', id, data: String(fr.result).split(',')[1] || '' }); off += PART; setTimeout(next, 0); };
        fr.onerror = () => reject(new Error('could not read the recording'));
        fr.readAsDataURL(blob.slice(off, off + PART));
      };
      next();
    });
  }

  function savedActions(L, saved, blob) {
    const box = mk('div', 'row'); box.style.marginTop = '10px';
    if (native() && saved.path) {
      box.appendChild(btn('📂 Show in Finder', 'ghost small', () => window.webkit.messageHandlers.native.postMessage({ action: 'videoReveal', path: saved.path })));
      box.appendChild(btn('Share on WhatsApp', 'wa small', () => window.webkit.messageHandlers.native.postMessage({ action: 'videoShare', path: saved.path, text: shareText(L) })));
    } else if (blob) {
      const file = new File([blob], saved.name || fileName(L, 'mp4'), { type: blob.type });
      box.appendChild(btn('Share on WhatsApp', 'wa small', async () => {
        const text = shareText(L);
        try {
          if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: L.title, text }); return; }
        } catch (e) { if (e && e.name === 'AbortError') return; }
        try { await navigator.clipboard.writeText(text); } catch (e) { /* ignore */ }
        alert('Opening WhatsApp. The video is in your Downloads folder — attach it in the chat (📎). The message text is copied.');
        window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
      }));
    }
    if (saved.path) box.appendChild(mk('div', 'small muted', 'Share message: ' + shareText(L)));
    return box;
  }

  /* ================= step 2: word meanings ================= */
  function stepVocab(box, L) {
    const p = prog(L.date);
    let tries = (p.vocabTries || 0);
    const intro = mk('p', 'muted', 'Choose the right meaning for each word. Get all 6 right to earn the points. If one is wrong, you will try the whole quiz again.');
    box.appendChild(intro);
    const list = mk('div'); box.appendChild(list);
    const bar = mk('div', 'bar'); box.appendChild(bar);
    function build() {
      list.replaceChildren(); bar.replaceChildren();
      const qs = shuffle(L.vocab).map(v => ({ v, opts: shuffle([v.def, ...v.distractors]), pick: null }));
      qs.forEach((q, i) => {
        const card = mk('div', 'q');
        const h = mk('h3'); h.append(mk('span', 'num', `${i + 1}.`), document.createTextNode(`What does “${q.v.word}” mean? `));
        const sb = mk('button', 'say', '🔊'); sb.type = 'button'; sb.setAttribute('aria-label', `Hear ${q.v.word}`); sb.onclick = () => say(q.v.word); h.appendChild(sb);
        card.appendChild(h);
        const opts = mk('div', 'opts'); opts.setAttribute('role', 'radiogroup');
        q.opts.forEach((o, k) => {
          const b = mk('button', 'opt'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false');
          b.append(mk('span', 'k', 'ABCD'[k]), mk('span', '', o));
          b.onclick = () => { if (q.locked) return; q.pick = o; opts.querySelectorAll('.opt').forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-checked', String(x === b)); }); check.disabled = qs.some(x => !x.pick); };
          opts.appendChild(b);
        });
        card.appendChild(opts); q.card = card; list.appendChild(card);
      });
      const check = btn('Check my answers', 'big', () => {
        tries++; p.vocabTries = tries; save();
        let right = 0;
        qs.forEach(q => {
          q.locked = true;
          const ok = q.pick === q.v.def; if (ok) right++;
          q.card.querySelectorAll('.opt').forEach(o => { const t = o.lastChild.textContent; if (t === q.v.def) o.classList.add('good'); else if (t === q.pick) o.classList.add('badpick'); });
          q.card.classList.add(ok ? 'right' : 'wrong');
          q.card.appendChild(mk('div', 'verdict ' + (ok ? 'ok' : 'bad'), ok ? '✓ Correct!' : `✗ You chose “${q.pick}”. The right meaning: “${q.v.def}”`));
        });
        bar.replaceChildren(mk('span', 'score', `${right} / ${qs.length} right`));
        if (right === qs.length) {
          const pts = award(L, 'vocab', { correct: right, total: qs.length, tries });
          celebrate(box, L, pts, tries === 1 ? 'All 6 right on the first try!' : 'All 6 right!');
        } else {
          bar.appendChild(btn('↻ Try the quiz again', 'big', () => { build(); window.scrollTo(0, 0); }));
          bar.appendChild(mk('span', 'muted small', 'Look at the corrections first, then try again. The questions will be mixed up.'));
        }
      });
      check.disabled = true;
      bar.appendChild(check);
    }
    build();
  }

  /* ================= step 3: spelling ================= */
  function stepSpell(box, L) {
    const p = prog(L.date);
    const order = shuffle(L.vocab);
    const misses = order.map(() => 0);
    let i = 0;
    box.appendChild(mk('p', 'muted', 'Listen to the word and read its meaning, then type it. If you make a mistake you can ask for a hint and try again. Spell all 6 words to earn the points.'));
    const card = mk('div', 'spellcard'); box.appendChild(card);
    const blank = (text, v) => {
      const forms = [...new Set([v.word, ...(v.forms || [])])].sort((a, b) => b.length - a.length);
      let t = text;
      forms.forEach(f => { t = t.replace(new RegExp('(?<![A-Za-z])' + f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-z])', 'gi'), '_____'); });
      return t;
    };
    function show() {
      const v = order[i];
      let hintLevel = 0;
      card.replaceChildren();
      const pg = mk('div', 'prog'); order.forEach((_, k) => pg.appendChild(mk('i', k < i ? 'on' : k === i ? 'cur' : ''))); card.appendChild(pg);
      card.appendChild(mk('div', 'small muted', `Word ${i + 1} of ${order.length}`));
      card.appendChild(mk('div', 'emo', v.emoji || '✏️'));
      card.appendChild(mk('div', 'def', `${v.pos ? '(' + v.pos + ') ' : ''}${v.def}`));
      card.appendChild(mk('div', 'ex', '“' + blank(v.example, v) + '”'));
      const sounds = mk('div', 'row'); sounds.style.justifyContent = 'center'; sounds.style.marginBottom = '14px';
      sounds.append(btn('🔊 Hear it', 'ghost', () => say(v.word)), btn('🐢 Slowly', 'ghost', () => say(v.word, 0.5)));
      card.appendChild(sounds);
      const inp = mk('input', 'spell'); inp.autocomplete = 'off'; inp.spellcheck = false; inp.autocapitalize = 'off'; inp.setAttribute('autocorrect', 'off');
      inp.setAttribute('aria-label', 'Type the word you hear');
      card.appendChild(inp);
      const hint = mk('div', 'hint'); hint.setAttribute('aria-live', 'polite'); card.appendChild(hint);
      const msg = mk('div', 'small', ''); msg.setAttribute('aria-live', 'polite'); card.appendChild(msg);
      const row = mk('div', 'row'); row.style.justifyContent = 'center'; row.style.marginTop = '12px';
      const hintBtn = btn('💡 Hint', 'ghost', () => {
        hintLevel++;
        if (hintLevel === 1) hint.textContent = v.word[0] + ' ' + '_ '.repeat(v.word.length - 1).trim() + `   (${v.word.length} letters)`;
        else {
          hint.textContent = v.word.split('').join(' ');
          hintBtn.disabled = true;
          setTimeout(() => { hint.textContent = v.word[0] + ' ' + '_ '.repeat(v.word.length - 1).trim() + `   (${v.word.length} letters)`; hintBtn.disabled = false; hintLevel = 1; inp.focus(); }, 3000);
        }
        inp.focus();
      });
      hintBtn.hidden = true;
      const check = btn('Check ✓', 'big', () => {
        const typed = inp.value.trim().toLowerCase();
        if (!typed) { inp.focus(); return; }
        if (typed === v.word) {
          inp.className = 'spell ok'; msg.textContent = '✓ Correct!'; msg.style.color = 'var(--ok)'; check.disabled = true; hintBtn.hidden = true;
          say(v.word);
          setTimeout(() => { i++; if (i < order.length) show(); else finish(); }, 1100);
        } else {
          misses[i]++;
          inp.className = 'spell bad'; msg.style.color = 'var(--bad)';
          msg.textContent = `✗ Not quite — “${typed}” is not right. ${misses[i] >= 1 ? 'Press 💡 Hint if you need help, ' : ''}then try again.`;
          hintBtn.hidden = false; hintBtn.textContent = hintLevel === 0 ? '💡 Hint' : '💡 Show the word for 3 seconds';
          inp.select();
        }
      });
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); check.click(); } });
      inp.addEventListener('input', () => { inp.className = 'spell'; });
      row.append(hintBtn, check);
      card.appendChild(row);
      setTimeout(() => { inp.focus(); say(v.word); }, 350);
    }
    function finish() {
      card.replaceChildren(mk('h2', '', 'Your spelling'));
      const list = mk('div'); list.style.textAlign = 'left'; list.style.marginTop = '12px';
      order.forEach((v, k) => {
        const r = mk('div', 'q ' + (misses[k] ? 'wrong' : 'right'));
        r.appendChild(mk('b', '', v.word));
        r.appendChild(mk('div', 'verdict ' + (misses[k] ? 'bad' : 'ok'), misses[k] ? `✗ ${misses[k]} mistake${misses[k] > 1 ? 's' : ''} first — then spelled right.` : '✓ Right first time'));
        list.appendChild(r);
      });
      card.appendChild(list);
      const right = misses.filter(m => !m).length;
      p.spellTries = (p.spellTries || 0) + 1; save();
      const pts = award(L, 'spell', { correct: right, total: order.length, tries: p.spellTries, misses: misses.reduce((a, b) => a + b, 0) });
      celebrate(box, L, pts, right === order.length ? 'Perfect spelling!' : 'All 6 words spelled!');
      const again = btn('↻ Practise spelling again', 'ghost', () => stepSpell((box.replaceChildren(), box), L)); again.style.marginTop = '10px';
      card.appendChild(again);
    }
    show();
  }

  /* ================= step 4: comprehension ================= */
  const STOP = new Set('a an the and or but so of to in on at by for with from is are was were be been being it its this that these those he she they them his her their i you we our your my me do does did not no yes as if then than there here what why how when who which into out up about because can could would should will just very also some any all more most'.split(' '));
  const stem = w => w.toLowerCase().replace(/[^a-z]/g, '').replace(/(ing|ed|es|s|ly)$/, '');
  const content = t => new Set(String(t).toLowerCase().split(/[^a-z']+/).filter(w => w && !STOP.has(w)).map(stem).filter(w => w.length > 2));
  function localCheck(it) {
    const given = content(it.given);
    const want = content((it.key || []).join(' ') + ' ' + it.answer);
    if (given.size < 2) return { ok: false, feedback: 'Please write a full answer in a sentence.' };
    let hit = 0; want.forEach(w => { if (given.has(w)) hit++; });
    const ok = hit / Math.min(want.size, 6) >= 0.45;
    return { ok, feedback: ok ? 'That matches the story.' : 'Your answer is missing the main idea from the story.' };
  }
  async function checkOpen(L, items) {
    const cfg = window.KX_CONFIG || {};
    if (cfg.supabaseUrl && cfg.supabaseAnonKey) {
      const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 30000);
      try {
        const r = await fetch(cfg.supabaseUrl.replace(/\/$/, '') + '/functions/v1/check-answers', {
          method: 'POST', signal: ctl.signal,
          headers: { 'Content-Type': 'application/json', apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` },
          body: JSON.stringify({ title: L.title, level: L.level, passage: L.paragraphs.join('\n\n'),
            items: items.map(it => ({ question: it.q, key: it.key, model: it.answer, answer: it.given })) }),
        });
        if (r.ok) {
          const j = await r.json();
          if (j && Array.isArray(j.results) && j.results.length === items.length)
            return { by: 'ai', results: j.results.map(x => ({ ok: !!x.ok, feedback: String(x.feedback || '') })) };
        }
      } catch (e) { /* fall back */ } finally { clearTimeout(t); }
    }
    return { by: 'local', results: items.map(localCheck) };
  }
  function stepComp(box, L) {
    const p = prog(L.date);
    box.appendChild(mk('p', 'muted', 'Answer all 6 questions. Write the last ones in your own words. If any answer is wrong, the questions are mixed up and you try again.'));
    const rd = btn('📖 Look at the story again', 'ghost small', () => toggleStory()); box.appendChild(rd);
    const story = mk('div', 'article'); story.hidden = true; story.style.margin = '12px 0';
    L.paragraphs.forEach(t => story.appendChild(mk('p', '', t))); box.appendChild(story);
    const toggleStory = () => { story.hidden = !story.hidden; rd.textContent = story.hidden ? '📖 Look at the story again' : 'Hide the story'; };
    const list = mk('div'); list.style.marginTop = '12px'; box.appendChild(list);
    const bar = mk('div', 'bar'); box.appendChild(bar);
    function build() {
      list.replaceChildren(); bar.replaceChildren();
      const qs = shuffle([
        ...L.mcq.map(m => ({ t: 'm', m, opts: shuffle(m.options.map((o, k) => ({ o, right: k === m.answer }))), pick: null })),
        ...L.open.map(o => ({ t: 'o', o, given: '' })),
      ]);
      const ready = () => qs.every(q => q.t === 'm' ? q.pick : q.given.trim().split(/\s+/).length >= 3);
      qs.forEach((q, i) => {
        const card = mk('div', 'q');
        const h = mk('h3'); h.append(mk('span', 'num', `${i + 1}.`), document.createTextNode(q.t === 'm' ? q.m.q : q.o.q));
        card.appendChild(h);
        if (q.t === 'm') {
          const opts = mk('div', 'opts'); opts.setAttribute('role', 'radiogroup');
          q.opts.forEach((o, k) => {
            const b = mk('button', 'opt'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false');
            b.append(mk('span', 'k', 'ABCD'[k]), mk('span', '', o.o));
            b.onclick = () => { if (q.locked) return; q.pick = o; opts.querySelectorAll('.opt').forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-checked', String(x === b)); }); check.disabled = !ready(); };
            opts.appendChild(b);
          });
          card.appendChild(opts);
        } else {
          const ta = mk('textarea'); ta.placeholder = 'Write your answer in a sentence…'; ta.setAttribute('aria-label', q.o.q);
          ta.oninput = () => { q.given = ta.value; check.disabled = !ready(); };
          q.ta = ta; card.appendChild(ta);
        }
        q.card = card; list.appendChild(card);
      });
      const check = btn('Check my answers', 'big', async () => {
        check.disabled = true; check.textContent = 'Checking… ⏳';
        qs.forEach(q => { q.locked = true; if (q.ta) q.ta.readOnly = true; });
        const open = qs.filter(q => q.t === 'o');
        const res = await checkOpen(L, open.map(q => ({ q: q.o.q, key: q.o.key, answer: q.o.answer, given: q.given })));
        open.forEach((q, k) => { q.res = res.results[k]; });
        let right = 0;
        qs.forEach(q => {
          const ok = q.t === 'm' ? q.pick.right : q.res.ok; if (ok) right++;
          if (q.t === 'm') q.card.querySelectorAll('.opt').forEach((o, k) => { if (q.opts[k].right) o.classList.add('good'); else if (q.opts[k] === q.pick) o.classList.add('badpick'); });
          q.card.classList.add(ok ? 'right' : 'wrong');
          let text;
          if (q.t === 'm') text = ok ? `✓ Correct! ${q.m.explain}` : `✗ The right answer: “${q.m.options[q.m.answer]}” — ${q.m.explain}`;
          else text = ok ? `✓ Good answer! ${q.res.feedback}` : `✗ ${q.res.feedback} A good answer: “${q.o.answer}”`;
          q.card.appendChild(mk('div', 'verdict ' + (ok ? 'ok' : 'bad'), text));
        });
        p.compTries = (p.compTries || 0) + 1; save();
        bar.replaceChildren(mk('span', 'score', `${right} / ${qs.length} right`));
        if (res.by === 'local') bar.appendChild(mk('span', 'small muted', '(written answers checked offline)'));
        if (right === qs.length) {
          const pts = award(L, 'comp', { correct: right, total: qs.length, tries: p.compTries });
          celebrate(box, L, pts, 'You understood the whole story!');
        } else {
          bar.appendChild(btn('↻ Try again (mixed up)', 'big', () => { build(); window.scrollTo(0, 0); }));
        }
      });
      check.disabled = true;
      bar.appendChild(check);
    }
    build();
  }

  /* ================= start ================= */
  $('#demo').hidden = KX.LIVE;
  $('#backBtn').onclick = () => { if (leaveOk()) renderHome(); };
  const want = new URLSearchParams(location.search).get('d');
  if (want && byDateOpen(want)) openLesson(want); else renderHome();
  syncFromServer();
  function byDateOpen(d) { return INDEX.some(x => x.date === d) && open(d); }
})();
