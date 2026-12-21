'use strict';
/* Daily Journal — 孔明 (30 words) and 雅格 (80 words). English UI.
 * Words: every Chinese character counts as one word, and every English word counts as one (KX.countWords, same as the database).
 * First save of the day: +10 points (given by the database). Old entries can be read and edited any time.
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
  let entries = [], day = today, saved = '', busy = false;

  const pretty = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); };
  const IDEAS = user === 'jacobgao' ? [
    'What happened at school today?', 'Something with a classmate or teacher', 'My class or training outside school today',
    'What I talked about at home with Dad, Mum or the helper', 'Something I saw outside today', 'My mood today',
    'What I gained or learned today', 'A goal for tomorrow',
  ] : [
    'What happened at school today? (学校里发生了什么)', 'My classmates and teachers (同学和老师)', 'My class or training outside (课外班 / 训练)',
    'What I said at home with Dad, Mum or the helper (在家里说了什么)', 'Something I saw outside (在外面看到的事)',
    'My mood today (今天的心情)', 'What I learned today (今天的收获)',
  ];
  $('#sub').innerHTML = '';
  $('#sub').append('Write about your day — at least ', mk('b', '', `${min} words`), user === 'joshuagao' ? ' (Chinese characters and English words both count). ' : '. ', 'Your first entry each day earns ', mk('b', '', '10 points'), '.');

  const tip = document.createElement('p'); tip.className = 'tipline';
  tip.textContent = user === 'jacobgao'
    ? 'Not sure what to write? Anything from your day works: school, classmates and teachers, your classes or training outside, what you talked about at home with Dad, Mum or the helper, something you saw outside, your mood, or what you gained today. Tap an idea to start.'
    : 'Not sure what to write? 写今天发生的任何事: school, classmates and teachers, your class or training outside, what you said at home with Dad, Mum or the helper, something you saw outside, your mood, or what you learned today. Tap an idea to start.';
  document.querySelector('#ideas').before(tip);
  const body = $('#body'), save = $('#save');
  function paintIdeas() {
    const box = $('#ideas'); box.replaceChildren();
    if (day !== today) return;
    IDEAS.forEach(t => { const b = mk('button', '', '💡 ' + t); b.type = 'button'; b.onclick = () => { const sep = body.value && !/\s$/.test(body.value) ? '\n\n' : ''; body.value += sep + t.replace(/ \(.*\)$/, '').replace(/\?$/, '') + ': '; body.focus(); body.selectionStart = body.selectionEnd = body.value.length; paintCount(); }; box.appendChild(b); });
  }
  function paintCount() {
    const w = KX.countWords(body.value);
    const pct = Math.min(100, Math.round(w / min * 100));
    const bar = $('#bar'); bar.style.width = pct + '%'; bar.classList.toggle('full', w >= min);
    const c = $('#count'); c.replaceChildren();
    c.append(mk('b', '', String(w)), ` / ${min} words `);
    c.appendChild(w >= min ? mk('span', 'ok', '✓ enough to save') : mk('span', '', `— ${min - w} more to go`));
    const changed = body.value !== saved;
    save.disabled = busy || w < min || !changed;
    save.textContent = !entries.some(e => e.day === day) ? (day === today ? 'Save (+10 points)' : 'Save') : changed ? 'Save changes' : 'Saved ✓';
    if (day === today) try { localStorage.setItem(DRAFT, JSON.stringify({ day, body: body.value })); } catch (e) { /* storage full */ }
  }
  body.addEventListener('input', paintCount);

  function open(d) {
    if (body.value !== saved && day !== d && body.value.trim() && !confirm('You have changes that are not saved. Leave them?')) return;
    day = d;
    const e = entries.find(x => x.day === d);
    saved = e ? e.body : '';
    let text = saved;
    if (!e && d === today) { try { const dr = JSON.parse(localStorage.getItem(DRAFT) || 'null'); if (dr && dr.day === today) text = dr.body; } catch (er) { /* bad draft */ } }
    body.value = text;
    $('#pgDate').textContent = d === today ? `Today · ${pretty(d)}` : pretty(d);
    const b = $('#pgBadge'); b.className = 'badge' + (e ? ' done' : ''); b.textContent = e ? (d === today ? '✓ Written today · +10 points earned' : `✓ ${e.words} words`) : '✏️ Not written yet';
    $('#back').hidden = d === today;
    $('#msg').textContent = ''; $('#msg').className = 'msg';
    paintIdeas(); paintCount(); paintList();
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
      const h = mk('div', 'd'); h.append(mk('span', '', e.day === today ? 'Today' : dt.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })), mk('small', '', `${e.words} words`));
      b.append(h, mk('div', 'x', e.body.slice(0, 160)));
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
    const w = KX.countWords(body.value);
    if (w < min) return;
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
      msg.textContent = /too short/.test(m) ? `Please write at least ${min} words.` : /only for today/.test(m) ? 'You can only start a new entry for today.' : 'Not saved — check the internet connection and try again. Your writing is kept on this computer.';
    }
  };
  window.addEventListener('beforeunload', e => { if (body.value !== saved && day !== today) { e.preventDefault(); e.returnValue = ''; } });

  (async () => {
    open(today);
    try {
      const res = await KX.journalList();
      if (res) { min = res.min || min; entries = res.entries || []; }
    } catch (e) { $('#msg').className = 'msg err'; $('#msg').textContent = 'Could not load your journal — check the internet connection.'; }
    open(today);
    KX.status().then(paintStreak);
  })();
})();
