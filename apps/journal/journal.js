'use strict';
/* Daily Journal — 孔明 (30 words) and 雅格 (68 words, a blank page without any ideas or prompts). English UI.
 * Or a voice journal instead of typing (at least 75% of the given time). 雅格 only writes: no new recordings since 1 Jan 2027, his old ones can still be played.
 * 雅格's typed journal goes to his teacher first (common/writing.js + function mark-writing): marked at once, he types it again below with the corrections,
 * and only then it is saved and gives the points. Both versions and the marks are kept in quiz_progress (journal, w:<day>).
 * 孔明 does the same at the level of Primary 2 (20 words, English or Chinese), every second day; on the days between he records his voice. 1 Jan 2027 is a writing day.
 * Words: every Chinese character counts as one word, and every English word counts as one (KX.countWords, same as the database).
 * First save of the day: +10 points, 雅格 +14 (given by the database). Old entries can be read and edited any time.
 * Journal streak rewards (database, after each day): every 7th day in a row +15, every 30th day +50 more. */
(function () {
  const APP = 'journal';
  const HUB = KX.requireApp(APP);
  if (!HUB) return;
  const $ = s => document.querySelector(s);
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  $('#demo').hidden = KX.LIVE;
  const user = HUB.kid.username;
  const DRAFT = `journal-draft:${user}`;
  const today = KX.dayKey();
  let min = (KX.JOURNAL_MIN || {})[user] || 30;
  const max = (KX.JOURNAL_MAX || {})[user] || 0;   // set = short English journal: typing only, no recordings
  const NOT_EN = /[^\P{L}\p{Script=Latin}]/u;   // a letter that is not A–Z / é / ñ
  const KM = user === 'joshuagao', TEACH = (KM || user === 'jacobgao') && !!window.KXWriting, JG = user === 'jacobgao';
  const writeDay = d => Math.round((Date.parse(d) - Date.parse('2027-01-01')) / 864e5) % 2 === 0; let noMic = false;   // noMic: the microphone does not work on a recording day, so he may write
  let teacher = null, tdone = false, loaded = false;
  let entries = [], day = today, saved = '', busy = false;
  let voiceMax = user === 'jacobgao' ? 90 : 60; const PTS = KX.dailyMax('journal');
  const voiceMin = () => Math.floor(voiceMax * 0.75);
  const mmss = n => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`;

  const pretty = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); };
  // 雅格 gets no ideas: he thinks of his day himself. The old prompts do not count as his words if he types them.
  const OLD = /(what happened at school today|something with a classmate or teacher|my class or training outside school today|what i talked about at home with dad, mum or carina|something i saw outside today|my mood today|what i gained or learned today|a goal for tomorrow) *[?:]/gi;
  const own = t => KX.countWords(JG ? String(t || '').replace(OLD, ' ') : t);
  const least = d => JG && d < '2027-01-02' ? Math.min(min, 40) : min;   // entries from before the 68-word rule can still be corrected
  const IDEAS = JG ? [] : max ? [
    'What did I do today?', 'Something I played', 'Something I ate', 'My family', 'My friends', 'How I feel today', 'What I learned today',
  ] : [
    'What happened at school today? (学校里发生了什么)', 'My classmates and teachers (同学和老师)', 'My class or training outside (课外班 / 训练)',
    'What I said at home with Dad, Mum or Carina (在家里说了什么)', 'Something I saw outside (在外面看到的事)',
    'My mood today (今天的心情)', 'What I learned today (今天的收获)',
  ];
  $('#sub').innerHTML = '';
  if (KM) { const w = writeDay(today); $('#sub').append(mk('b', '', w ? '✏️ Today is a writing day.' : '🎙️ Today is a recording day.'), w ? ` Write at least ${min} words. Your teacher marks it, you improve it, and then you get ` : ' Tell us about your day and get ', mk('b', '', `${PTS} points`), w ? '. Tomorrow you record your voice.' : '. Tomorrow you write.'); }
  else $('#sub').append(max ? 'Write about your day in English — ' : JG ? 'A blank page for your day. Think back and write one whole piece in your own words — at least ' : 'Write about your day — at least ', mk('b', '', max ? `${min} to ${max} words` : `${min} words`), '. ', TEACH ? 'Your teacher marks it, you improve it, and then you get ' : 'Your first entry each day earns ', mk('b', '', `${PTS} points`), '.');

  const tip = document.createElement('p'); tip.className = 'tipline';
  tip.textContent = max ? 'Not sure what to write? Tap an idea to start.'
    : 'Not sure what to write? 写今天发生的任何事: school, classmates and teachers, your class or training outside, what you said at home with Dad, Mum or Carina, something you saw outside, your mood, or what you learned today. Tap an idea to start.';
  document.querySelector('#ideas').before(tip); tip.hidden = JG; if (JG) { document.body.classList.add('blank'); $('#body').placeholder = ''; }
  if (['jacobgao', 'joshuagao'].includes(user)) tip.after(mk('p', 'tipline', user === 'jacobgao' ? 'Mum and Dad can read your journal. They also see a short note on how your writing is growing.' : 'Mum and Dad can read and hear your journal. 爸爸妈妈可以看和听你的日记。'));
  const body = $('#body'), save = $('#save');
  function paintIdeas() {
    const box = $('#ideas'); box.replaceChildren();
    if (day !== today) return;
    IDEAS.forEach(t => { const b = mk('button', '', '💡 ' + t); b.type = 'button'; b.onclick = () => { if (teacher) { const e = $('#tw textarea'); if (!e) return; e.value += (e.value && !/\s$/.test(e.value) ? '\n\n' : '') + t.replace(/ \(.*\)$/, '').replace(/\?$/, '') + ': '; e.focus(); e.selectionStart = e.selectionEnd = e.value.length; e.oninput(); return; } const sep = body.value && !/\s$/.test(body.value) ? '\n\n' : ''; body.value += sep + t.replace(/ \(.*\)$/, '').replace(/\?$/, '') + ': '; body.focus(); body.selectionStart = body.selectionEnd = body.value.length; paintCount(); }; box.appendChild(b); });
  }
  function paintCount() {
    const w = own(body.value), min = least(day);
    const pct = Math.min(100, Math.round(w / min * 100));
    const bar = $('#bar'); bar.style.width = pct + '%'; bar.classList.toggle('full', w >= min);
    const c = $('#count'); c.replaceChildren();
    const over = max && w > max, foreign = max && NOT_EN.test(body.value);
    c.append(mk('b', '', String(w)), max ? ` words (${min} to ${max}) ` : ` / ${min} words `);
    bar.classList.toggle('over', !!over);
    c.appendChild(foreign ? mk('span', 'over', '— please write in English only') : over ? mk('span', 'over', `— too long: take out ${w - max} word${w - max === 1 ? '' : 's'}`) : w >= min ? mk('span', 'ok', '✓ enough to save') : mk('span', '', `— ${min - w} more to go`));
    const changed = body.value !== saved;
    const cur = entries.find(e => e.day === day);
    save.disabled = busy || over || foreign || (w < min && !(cur && cur.has_audio && w > 0)) || !changed;
    save.textContent = !entries.some(e => e.day === day) ? (day === today ? `Save (+${PTS} points)` : 'Save') : changed ? 'Save changes' : 'Saved ✓';
    if (day === today && !teaching(day)) try { localStorage.setItem(DRAFT, JSON.stringify({ day, body: body.value })); } catch (e) { /* storage full */ }
  }
  body.addEventListener('input', paintCount);

  /* ---------- the teacher (雅格) ---------- */
  async function finish(st, text) {   // the improved version becomes the journal of the day, with the points
    if (tdone) return; tdone = true; const msg = $('#msg'); msg.className = 'msg'; msg.textContent = 'Saving…'; const w = KX.countWords(text);
    try {
      const r = await KX.journalSave(today, text), now = new Date().toISOString(), e = entries.find(x => x.day === today);
      if (e) Object.assign(e, { body: text, words: w, updated_at: now }); else entries.unshift({ day: today, body: text, words: w, created_at: now, updated_at: now });
      saved = text; localStorage.removeItem(DRAFT); badge(); paintList(); $('#ideas').replaceChildren(); steps(3);
      msg.className = 'msg ok'; msg.textContent = r && r.points ? `Saved! ⭐ +${r.points} points. You improved your own writing.` : 'Saved ✓'; KX.status().then(paintStreak);
    } catch (e) {
      console.warn(e); tdone = false; msg.className = 'msg err'; msg.textContent = 'Not saved yet. Check the internet connection. Your writing is kept. '; const b = mk('button', 'save', 'Save again'); b.type = 'button'; b.onclick = () => finish(st, text); msg.append(b);
    }
  }
  function steps(n) { const s = $('#tsteps'); if (s) s.querySelectorAll('li').forEach((x, i) => { x.className = i < n ? 'done' : i === n ? 'now' : ''; }); }
  function mountTeacher() {
    const box = $('#tw'); box.replaceChildren(); const key = KX.key(`journal-w:${today}`), had = KX.ls.get(key, null); let dr = null; try { dr = JSON.parse(localStorage.getItem(DRAFT) || 'null'); } catch (e) { /* bad draft */ }
    const ol = mk('ol', 'tsteps'); ol.id = 'tsteps'; [JG ? 'Write your own piece' : 'Write about your day', 'Your teacher marks it', 'Improve it and write it again', `Get ${PTS} points`].forEach(t => ol.append(mk('li', '', t))); box.append(ol, mk('p', 'trule', `You get the points only after you improve it. Finish before midnight.`));
    const n = had && had.v ? had.v.length : 0; if (n) $('#ideas').replaceChildren();
    teacher = KXWriting.mount(box, { app: APP, key: today, level: KM ? 'journal-p' : 'journal', stage: KM ? 'Primary 2, age 7' : 'Secondary 3 to 4, G2 English', count: KM ? KX.countWords : JG ? own : undefined, blank: JG, last: KM ? 3 : 4, form: 'Personal journal', title: `Journal of ${pretty(today)}`, task: JG ? 'Write one whole connected piece about your own day, in full sentences, on a blank page without any prompts. Labels with short answers behind them (such as "My mood today: Happy") or a list are not on task: then ask in "next" for full sentences that belong together. Never offer headings or a list of topics.' : 'Write about your own day: what happened, what you thought and how you felt.', min, max: KM ? 120 : 250, target: 0, showScore: false, strict: true, stack: true,
      start: dr && dr.day === today ? dr.body : '', words: c => c >= min ? `${c} words ✓ enough` : KM ? `${c} of ${min} words (English or 中文)` : `${c} of ${min} words`,
      onDraft: () => { $('#ideas').replaceChildren(); steps(2); },
      onPass: (fb, k, st) => { if (!entries.some(e => e.day === today && e.body)) finish(st, st.v[k - 1].text); else steps(3); },
      onAway: text => { if ($('#tskip')) return; const b = mk('button', 'ghost', 'Save it without the teacher today'); b.type = 'button'; b.id = 'tskip'; b.onclick = () => { b.remove(); finish(null, text).then(() => { if (tdone) open(today); }); }; box.append(b); } });
    steps(n ? 2 : 0); if (had && had.passed) finish(had, had.v[had.v.length - 1].text);
  }
  const teaching = d => TEACH && d === today && !entries.some(x => x.day === d) && (!KM || writeDay(d) || noMic);
  async function marked(d) {   // an older entry: his first version with the teacher's marks
    const x = $('#told'); x.replaceChildren(); if (!TEACH) return; const s = KX.ls.get(KX.key(`journal-w:${d}`), null) || await KX.quizProgress(APP, 'w:' + d).catch(() => null);
    if (day !== d || !s || !s.v || !s.v.length) return; const t = mk('details', 'told'); t.append(mk('summary', '', 'My first version and what my teacher marked'), KXWriting.paper(s.v[0].text, s.v[0].fb), KXWriting.notes(s.v[0].fb, {})); x.replaceChildren(t);
  }
  function badge() { const e = entries.find(x => x.day === day), b = $('#pgBadge'); b.className = 'badge' + (e ? ' done' : ''); if (e && day === today) b.textContent = `✓ Done today · +${PTS} points earned`; }

  function open(d) {
    if (body.value !== saved && day !== d && body.value.trim() && !confirm('You have changes that are not saved. Leave them?')) return;
    day = d;
    const e = entries.find(x => x.day === d);
    saved = e ? e.body : '';
    let text = saved;
    if (!e && d === today) { try { const dr = JSON.parse(localStorage.getItem(DRAFT) || 'null'); if (dr && dr.day === today) text = dr.body; } catch (er) { /* bad draft */ } }
    body.value = text;
    $('#pgDate').textContent = d === today ? `Today · ${pretty(d)}` : pretty(d);
    const b = $('#pgBadge'); b.className = 'badge' + (e ? ' done' : '');
    b.textContent = e ? (d === today ? `✓ Done today · +${PTS} points earned` : `✓ ${[e.words ? `${e.words} words` : '', e.has_audio ? `🎙️ ${mmss(e.seconds || 0)}` : ''].filter(Boolean).join(' · ')}`) : '✏️ Not written yet';
    resetVoice();
    setMode((e ? e.has_audio && !e.body : KM && d === today && !writeDay(d) && !noMic) ? 'voice' : 'write');
    $('#back').hidden = d === today;
    if (teacher) { teacher.close(); teacher = null; } $('#tw').replaceChildren(); $('#told').replaceChildren(); const tch = teaching(d); $('#plain').hidden = tch;
    $('#msg').textContent = ''; $('#msg').className = 'msg';
    paintIdeas(); paintCount(); paintList();
    if (tch) { if (loaded) mountTeacher(); } else marked(d);
  }
  $('#back').onclick = () => open(today);

  function paintList() {
    const box = $('#list'); box.replaceChildren();
    $('#pastSub').textContent = entries.length ? `${entries.length} entr${entries.length === 1 ? 'y' : 'ies'} · tap one to read or edit it` : '';
    if (!entries.length) { box.appendChild(mk('div', 'empty', 'Your entries will appear here.')); return; }
    let mon = '';
    entries.forEach(e => {
      const [y, m, d] = e.day.split('-').map(Number); const dt = new Date(y, m - 1, d);
      const mn = dt.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
      if (mn !== mon) { mon = mn; box.appendChild(mk('div', 'mon', mn)); }
      const b = mk('button', 'ent' + (e.day === day ? ' on' : '')); b.type = 'button';
      const h = mk('div', 'd'); h.append(mk('span', '', e.day === today ? 'Today' : dt.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })), mk('small', '', [e.words ? `${e.words} words` : '', e.has_audio ? `🎙️ ${mmss(e.seconds || 0)}` : ''].filter(Boolean).join(' · ')));
      b.append(h, mk('div', 'x', e.body ? e.body.slice(0, 160) : '🎙️ Voice journal'));
      b.onclick = () => open(e.day);
      box.appendChild(b);
    });
  }
  function paintStreak(st) {
    const box = $('#streak'); box.replaceChildren();
    const js = (st && st.journal_streak) || 0;
    const nxt = 7 - (js % 7 || 7) || 7;
    const a = mk('span'); a.append(mk('b', '', String(js)), `day journal streak 📔`);
    const b = mk('span'); b.textContent = js % 7 === 0 && js ? '🎉 7-day reward reached!' : `🎁 ${7 - (js % 7)} more day${7 - (js % 7) === 1 ? '' : 's'} to +15`;
    box.append(a, b);
    box.title = 'Journal streak: every 7th day in a row +15 points, every 30th day +50 more (added after the day ends).';
    void nxt;
  }

  save.onclick = async () => {
    const w = own(body.value), min = least(day);
    if (w < min || (max && (w > max || NOT_EN.test(body.value)))) return;
    busy = true; paintCount();
    const msg = $('#msg'); msg.className = 'msg'; msg.textContent = 'Saving…';
    try {
      const r = await KX.journalSave(day, body.value);
      const now = new Date().toISOString();
      const e = entries.find(x => x.day === day);
      if (e) Object.assign(e, { body: body.value, words: w, updated_at: now });
      else entries.unshift({ day, body: body.value, words: w, created_at: now, updated_at: now });
      entries.sort((a, b) => b.day.localeCompare(a.day));
      saved = body.value;
      if (day === today) localStorage.removeItem(DRAFT);
      msg.className = 'msg ok';
      msg.textContent = r && r.points ? `Saved! ⭐ +${r.points} points. Great writing!` : 'Saved ✓';
      busy = false; open(day);
      msg.className = 'msg ok'; msg.textContent = r && r.points ? `Saved! ⭐ +${r.points} points. Great writing!` : 'Saved ✓';
      KX.status().then(paintStreak);
    } catch (e) {
      console.warn(e); busy = false; paintCount();
      msg.className = 'msg err';
      const m = String(e && e.message || e);
      msg.textContent = /too short/.test(m) ? `Please write at least ${min} words.` : /too long/.test(m) && max ? `Please write no more than ${max} words.` : /english only/.test(m) ? 'Please write in English only.' : /only for today/.test(m) ? 'You can only start a new entry for today.' : 'Not saved — check the internet connection and try again. Your writing is kept on this computer.';
    }
  };
  window.addEventListener('beforeunload', e => { if ((body.value !== saved && day !== today) || rec) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- Write / Record ---------- */
  if (max || KM) document.querySelector('.modes').hidden = true;   // 孔明: the day decides
  if (max) $('#voice').hidden = true;
  function micOut(t) { msgErr(t); if (!KM || noMic || entries.some(x => x.day === today)) return; const b = mk('button', 'ghost', 'Write today instead'); b.type = 'button'; b.onclick = () => { noMic = true; open(today); }; $('#msg').append(' ', b); }
  function setMode(m) {
    if (max) m = 'write';
    if (JG) { const e = entries.find(x => x.day === day), a = !!(e && e.has_audio); if (!a) m = 'write'; document.querySelector('.modes').hidden = !(a && e.body); if (m === 'voice') $('#voice').append($('#back')); else $('#save').before($('#back')); }   // the way back to today stays in sight
    $('#write').hidden = m !== 'write'; $('#voice').hidden = m !== 'voice';
    [['#mWrite', 'write'], ['#mVoice', 'voice']].forEach(([id, k]) => { $(id).classList.toggle('on', m === k); $(id).setAttribute('aria-selected', String(m === k)); });
    $('#mVoice').textContent = `🎙️ Record (${voiceMax >= 120 ? voiceMax / 60 + ' min' : voiceMax === 60 ? '1 min' : voiceMax + ' s'})`;
    if (m === 'voice' || JG) paintVoice();
  }
  $('#mWrite').onclick = () => { if (!rec) setMode('write'); };
  $('#mVoice').onclick = () => setMode('voice');

  let rec = null, chunks = [], stream = null, startAt = 0, tick = null, secs = 0, blob = null;
  function pickMime() {
    if (!window.MediaRecorder) return null;
    return ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus']
      .find(m => { try { return MediaRecorder.isTypeSupported(m); } catch (e) { return false; } }) || '';
  }
  function resetVoice() {
    if (rec) stopRec(true);
    blob = null; secs = 0; $('#vPlay').replaceChildren();
    const e = entries.find(x => x.day === day);
    if (e && e.has_audio) {
      const lb = mk('button', 'ghost', '▶ Listen to your recording'); lb.type = 'button';
      lb.onclick = async () => {
        lb.disabled = true; lb.textContent = 'Loading…';
        try {
          const a = await KX.journalAudio(e.day); if (!a) { lb.textContent = 'Recording not found'; return; }
          const au = mk('audio'); au.controls = true; au.src = a.src; lb.replaceWith(au); au.play().catch(() => {});
        } catch (er) { lb.disabled = false; lb.textContent = '▶ Listen (try again)'; }
      };
      $('#vPlay').appendChild(lb);
    }
    paintVoice();
  }
  function paintVoice() {
    if (JG) { document.querySelectorAll('#voice .vrow,#voice .meter,#voice .foot').forEach(x => { x.style.display = 'none'; }); $('#vTip').textContent = 'Your recording of this day.'; $('#mVoice').textContent = '🎙️ Recording'; return; }
    const e = entries.find(x => x.day === day);
    const canRecord = day === today || !!e;
    $('#vTip').textContent = `Tell the story of your day in your own voice — school, classmates and teachers, your class or training, ${KM ? 'home with Dad, Mum and Carina' : 'your family'}, something you saw, your mood, what you learned. Record up to ${mmss(voiceMax)} (at least ${mmss(voiceMin())}).` + (e && e.has_audio ? ' Recording again replaces your saved recording.' : '');
    $('#vMax').textContent = mmss(voiceMax);
    $('#vTime').textContent = mmss(secs);
    const bar = $('#vBar'); bar.style.width = Math.min(100, secs / voiceMax * 100) + '%'; bar.classList.toggle('full', secs >= voiceMin());
    $('#vRec').classList.toggle('on', !!rec); $('#vRec').disabled = !canRecord || busy;
    $('#vRecL').textContent = rec ? 'Stop' : blob ? 'Record again' : 'Start recording';
    $('#vRec').setAttribute('aria-label', $('#vRecL').textContent);
    const c = $('#vCount');
    c.textContent = rec ? (secs < voiceMin() ? `Keep going — ${mmss(voiceMin() - secs)} more to reach ${mmss(voiceMin())}` : '✓ Long enough — keep talking or press Stop')
      : blob ? (secs >= voiceMin() ? '✓ Ready to save' : `Too short — record at least ${mmss(voiceMin())}`) : '';
    const vs = $('#vSave'); vs.disabled = busy || !blob || rec || secs < voiceMin();
    vs.textContent = !e && day === today ? `Save recording (+${PTS} points)` : 'Save recording';
  }
  async function startRec() {
    if (max || JG) return;
    const mime = pickMime();
    if (mime === null || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { micOut('Recording is not supported here. Please use the J&J Mac app or Chrome.'); return; }
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (e) { micOut('Please allow the microphone to record your journal (System Settings → Privacy & Security → Microphone).'); return; }
    chunks = []; blob = null; $('#vPlay').replaceChildren();
    try { rec = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 24000 } : { audioBitsPerSecond: 24000 }); }
    catch (e) { rec = new MediaRecorder(stream); }
    rec.ondataavailable = ev => { if (ev.data && ev.data.size) chunks.push(ev.data); };
    rec.onstop = () => {
      const type = (rec && rec.mimeType) || (chunks[0] && chunks[0].type) || 'audio/mp4';
      blob = new Blob(chunks, { type: type.split(';')[0] });
      const au = mk('audio'); au.controls = true; au.src = URL.createObjectURL(blob);
      $('#vPlay').replaceChildren(mk('div', 'vtip', 'Listen before you save:'), au);
      rec = null; paintVoice();
    };
    rec.start(1000); startAt = Date.now(); secs = 0; KXWave.on($('#vWave'), stream);
    $('#msg').textContent = '';
    tick = setInterval(() => { secs = Math.min(voiceMax, (Date.now() - startAt) / 1000); if (secs >= voiceMax) stopRec(); else paintVoice(); }, 250);
    paintVoice();
  }
  function stopRec(discard) {
    clearInterval(tick); tick = null;
    secs = Math.min(voiceMax, (Date.now() - startAt) / 1000);
    if (discard && rec) { rec.onstop = null; rec = null; }
    try { if (rec && rec.state !== 'inactive') rec.stop(); } catch (e) { /* already stopped */ }
    KXWave.off($('#vWave')); if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
    paintVoice();
  }
  function msgErr(t) { const m = $('#msg'); m.className = 'msg err'; m.textContent = t; }
  $('#vRec').onclick = () => { if (rec) stopRec(); else startRec(); };
  $('#vSave').onclick = async () => {
    if (!blob || secs < voiceMin()) return;
    if (blob.size < 2000) { msgErr('The recording is empty — check the microphone and record again.'); return; }
    busy = true; paintVoice();
    const msg = $('#msg'); msg.className = 'msg'; msg.textContent = 'Saving your recording…';
    try {
      const r = await KX.journalSaveVoice(day, blob, Math.floor(secs));
      const now = new Date().toISOString();
      const e = entries.find(x => x.day === day);
      if (e) Object.assign(e, { has_audio: true, seconds: r.seconds, heard: false, updated_at: now });
      else entries.unshift({ day, body: '', words: 0, has_audio: true, seconds: r.seconds, heard: false, created_at: now, updated_at: now });
      entries.sort((a, b) => b.day.localeCompare(a.day));
      busy = false; open(day); setMode('voice');
      msg.className = 'msg ok'; msg.textContent = r && r.points ? `Saved! ⭐ +${r.points} points. Great job telling your day!` : 'Recording saved ✓'; setTimeout(writeDown, 1500);
      KX.status().then(paintStreak);
    } catch (e) {
      console.warn(e); busy = false; paintVoice();
      const m = String(e && e.message || e);
      msgErr(/too short/.test(m) ? `Please record at least ${mmss(voiceMin())}.` : /too big/.test(m) ? 'The recording is too big — please record again.' : /empty/.test(m) ? 'The recording is empty — check the microphone and record again.' : 'Not saved — check the internet connection and try again.');
    }
  };

  /* A voice journal is also written down, so that Mum and Dad can see how he tells things. His own Mac listens to the recording (mac/listen.swift);
   * nobody knows beforehand which language he spoke, so it listens for English and for Chinese. Nothing is played. */
  let hearing = false;
  const hears = m => Promise.race([webkit.messageHandlers.screen.postMessage(m), new Promise(ok => setTimeout(() => ok(null), 60000))]).catch(() => null);
  async function writeDown() {
    if (hearing || !['joshuagao', 'jacobgao'].includes(user) || !(window.KX_NATIVE && window.KX_NATIVE.hear >= 2) || !(window.webkit && webkit.messageHandlers && webkit.messageHandlers.screen)) return;
    hearing = true;
    try {
      for (const e of entries.filter(x => x.has_audio && x.heard === false).slice(0, 5)) {
        if (rec) break;
        const a = await KX.journalAudio(e.day); if (!a) continue;
        const raw = await (await fetch(a.src)).arrayBuffer(), OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, snd = await new OC(1, 16000, 16000).decodeAudioData(raw);
        const oc = new OC(1, Math.min(16000 * 200, Math.ceil(snd.duration * 16000)), 16000), n = oc.createBufferSource(); n.buffer = snd; n.connect(oc.destination); n.start();
        const f = (await oc.startRendering()).getChannelData(0), p = new Int16Array(f.length); for (let i = 0; i < f.length; i++) p[i] = Math.max(-1, Math.min(1, f[i])) * 32767;
        const b = new Uint8Array(p.buffer); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); s = btoa(s);
        const got = {};
        for (const lang of ['en', 'zh']) { const rd = await hears({ action: 'hearReady', lang }); if (!rd || !rd.ok) continue; const r = await hears({ action: 'hear', lang, page: '', data: s }); if (r && r.ok) got[lang] = String(r.text || '').trim(); }
        if (got.en == null && got.zh == null) break;   // this Mac cannot listen now: another day
        await KX.journalHeard(e.day, [got.en && `[heard as English] ${got.en}`, got.zh && `[heard as Chinese] ${got.zh}`].filter(Boolean).join('\n')); e.heard = true;
      }
    } catch (e) { console.warn('journal not written down', e); }
    hearing = false;
  }

  (async () => {
    open(today);
    try {
      const res = await KX.journalList();
      if (res) { min = res.min || min; entries = res.entries || []; if (res.voice_secs) voiceMax = res.voice_secs; }
      loaded = true;
    } catch (e) { $('#msg').className = 'msg err'; $('#msg').textContent = 'Could not load your journal — check the internet connection.'; }
    open(today);
    KX.status().then(paintStreak);
    setTimeout(writeDown, 4000);
  })();
})();
