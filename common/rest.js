/* Jacob and Joshua: after 60 minutes of tasks and games in a row, a break of 12 minutes (Joshua: 16). The home page does not count; as many minutes without tasks and games starts the hour again. A child can have no breaks (kids.settings rest = off; Jacob for now). The server keeps the count, so it is one count for every app and every device.
   Games and the home page: a countdown first (the last 5 minutes), then the game saves and the break covers the screen.
   Learning pages: never interrupted, and a break never starts while the child is learning on another computer. It starts when the child is back on the home page or opens a game. Video calls are never covered.
   Mum and Dad can start a break of 15 minutes on the parent page at any time, and end it (S.by). That one covers learning pages too, and chess and the cube; only calls and the school websites stay open.
   Joshua (31 Dec 2026): in the break he picks his next task, and the break ends with a button that opens it. Every page is covered for him, also a learning page left open, the SLS page and the chat. Only a call or a meeting goes through.
   The break screen can also update the lessons, the Mac app and the Android app (updates()).
   Loaded by nav.js. A game may offer  KXLock.rest() → { stop, open, asking }  or  window.KXRestHook = { stop, open }. */
(function () {
  'use strict';
  const JOSH = ((window.KX && KX.session() || {}).kid || {}).username === 'joshuagao', HOUR = 3600, SOON = HOUR - 300, LONG = 'one hour', BREAK = JOSH ? 960 : 720, LEN = `${BREAK / 60}-minute`, MIN = 60000;
  /** The same rule as _rest_step in the database: used without a connection, and by the demo. Times in ms, used in seconds. */
  function step(s, mode, on, now) {
    s = Object.assign({ used: 0, seen: 0, at: 0, until: 0, n: 0, learn: 0 }, s); if (s.until > now) return s;
    const gap = (now - s.seen) / 1000; if (gap >= BREAK) { s.used = 0; s.at = 0; } if (!on) return s;
    if (mode !== 'home') { if (gap <= 45) s.used += Math.max(0, gap); s.seen = now; } else if (s.used < HOUR) s.at = 0;
    if (mode === 'learn') { s.learn = now; return s; }
    if (now - s.learn < 40000) { s.at = 0; return s; }   // learning on another computer: wait
    if (s.at && now >= s.at - 1500 && now <= s.at + 20000) { s.until = now + BREAK * 1000; s.used = 0; s.at = 0; s.n++; }
    else if ((!s.at || now > s.at + 20000) && s.used >= (mode === 'home' ? HOUR : SOON)) s.at = now + Math.max(HOUR - s.used, mode === 'game' ? 60 : 20) * 1000;
    return s;
  }
  window.KXRest = { step }; const FREE = !!window.KXFree;   // 雅格 in chess and with the cube: never a break by itself, only one that Mum or Dad start
  const ses = window.KX && KX.session(), path = location.pathname, app = (path.match(/\/apps\/([a-z0-9]+)\//) || [])[1] || '';
  if (!ses || !KX.restBeat || !['jacobgao', 'joshuagao'].includes(ses.kid.username) || /\/(parent|share)\//.test(path)) return;
  const GAME = ['beatleap', 'blockplanet', 'blockdrop', 'minecraft'].includes(app), CALL = ['vcall', 'sls', 'gclass', 'browser'].includes(app), SCHOOL = app === 'sls' || app === 'gclass',   /* school sites: never covered, and their time does not count */ KEY = 'kx-rest-' + ses.kid.username, mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  let S = Object.assign({ used: 0, seen: 0, at: 0, until: 0, n: 0 }, KX.ls.get(KEY, {})), touched = Date.now(), pill = null, box = null, done = false, busy = false, asked = 0, triedAt = 0, told = false, stopping = null, wait = false, early = false; const opened = Date.now();
  const keep = () => KX.ls.set(KEY, S), hook = () => (window.KXLock && KXLock.rest && KXLock.rest()) || window.KXRestHook || {}, host = () => document.fullscreenElement || document.body;
  ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'].forEach(n => window.addEventListener(n, () => { touched = Date.now(); }, { passive: true, capture: true })); document.addEventListener('timeupdate', () => { touched = Date.now(); }, true);
  const active = () => Date.now() - touched < 5 * MIN || !!window.__vcInCall || !!(window.speechSynthesis && speechSynthesis.speaking);
  /** In a game, a question or a story on the screen is finished first (at most 10 minutes). */
  const asking = () => { const h = hook(); if (GAME && h.film && h.film()) return true;   /* a film at the cinema is seen to its end first */ if (!GAME || !h.asking || !h.asking()) { asked = 0; return false; } asked = asked || Date.now(); return Date.now() - asked < 10 * MIN; };
  /** A learning page that was open before the break began is never covered: finish first, the break is on the home page. */
  const LEN9 = () => S.by ? S.len || 900 : BREAK, spared = () => !JOSH && !S.by && !!app && !GAME && !CALL && opened < S.until - BREAK * 1000;
  const mode = () => GAME ? asking() ? 'learn' : 'game' : app ? 'learn' : 'home';

  /** Pages the break does not cover. Joshua: only a call that is on, or that he has just answered (the page was opened with ?join=). */
  const JOIN = (() => { try { return /[?&]join=/.test(performance.getEntriesByType('navigation')[0].name); } catch (e) { return /[?&]join=/.test(location.search); } })(); let inCall = 0;
  const open9 = () => { if (!CALL) return false; if (!JOSH) return true; if (app !== 'vcall') return false; if (window.__vcInCall) inCall = Date.now(); return Date.now() - inCall < 5000 || JOIN && Date.now() - opened < 60000; };
  /* Joshua's next task: today's tasks that are not finished and whose turn it is; below 50 points the important one stands first. */
  let ends = 0; const until9 = () => (ends = S.until || ends);   // the server forgets the time when the break is over
  const NEXT = KEY + '-next', nextApp = () => { const d = KX.ls.get(NEXT, null); return d && Math.abs(d.until - until9()) < 120000 && tasks().some(a => a.id === d.app) ? d.app : ''; };
  function tasks() {
    const u = ses.kid.username, c = KX.cachedStatus(), m = KX.must && KX.must(), L = c && c.apps || [], day = KX.dayKey();
    const l = KX.appsFor(u).filter(a => { const x = L.find(q => q.app === a.id); return x && (!x.day || x.day === day) && !a.soon && !x.optional && !KX.isOptional(a.id) && !KX.isPaused(a.id, u) && !['beatleap', 'blockplanet', 'dropkid', 'gridteen', 'minecraft', 'vcall'].includes(a.id) && !KX.dayOk(a.id, x.points) && !KX.turnFirst(a.id); });
    return m ? l.sort((a, b) => (b.id === m.now) - (a.id === m.now)) : l;
  }
  const nameOf = a => (a.names || {})[ses.kid.username] || a.name;
  function pickNext(id) { const v = nextApp() === id ? '' : id; KX.ls.set(NEXT, { until: until9(), app: v }); KX.quizProgressSave('home', 'next', { until: until9(), app: v }).catch(() => 0); paintNext(); }
  function paintNext() {
    const w = box && box.querySelector('.kxbk-n'); if (!w) return; const l = tasks(), now = nextApp(), m = KX.must && KX.must(), a = l.find(x => x.id === now), go = box.querySelector('.kxbk-go'); w.hidden = !l.length; w.replaceChildren();
    w.append(mk('h3', '', 'What will you do next?'), mk('p', '', a ? `${nameOf(a)} opens after your break.` : 'Pick one task. It opens after your break.')); const g = mk('div', 'g');
    l.forEach(x => { const b = mk('button', x.id === now ? 'on' : ''), im = x.icon ? mk('img') : mk('i', '', x.emoji), s = mk('span', '', nameOf(x)); b.type = 'button'; b.dataset.app = x.id; b.setAttribute('aria-pressed', String(x.id === now)); if (x.icon) { im.src = new URL('../' + x.icon, ROOT).href; im.alt = ''; } if (m && m.now === x.id) s.append(mk('small', '', 'Do this one first')); b.append(im, s); if (x.id === now) b.append(mk('b', '', '✓')); b.onclick = () => { pickNext(x.id); const e = box && box.querySelector(`.kxbk-n [data-app="${x.id}"]`); if (e) e.focus({ preventScroll: true }); }; g.append(b); });
    w.append(g); go.textContent = a ? `Start: ${nameOf(a)}` : 'Continue';
  }

  const css = `.kxbk-p{position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:99994;display:flex;align-items:center;gap:12px;max-width:calc(100vw - 24px);box-sizing:border-box;padding:9px 18px 9px 11px;border-radius:14px;background:#fff;color:#1d3340;box-shadow:0 3px 0 #b9cbd2,0 10px 26px rgba(12,34,46,.25);font:700 16px/1.25 -apple-system,BlinkMacSystemFont,"Avenir Next","Segoe UI",sans-serif;pointer-events:none}
.kxbk-p b{min-width:62px;padding:6px 9px;border-radius:9px;background:#12716f;color:#fff;font-size:20px;line-height:1.1;text-align:center;font-variant-numeric:tabular-nums}.kxbk-p.low{top:auto!important;bottom:22px}.kxbk-p.last{top:20px;padding:13px 24px 13px 15px;font-size:19px}.kxbk-p.last b{background:#c4481c;font-size:32px;min-width:84px}
.kxbk{position:fixed;inset:0;z-index:99995;overflow:auto;display:grid;grid-template-rows:minmax(150px,38%) 1fr;background:#f3f7f2;color:#1d3340;font:500 18px/1.5 -apple-system,BlinkMacSystemFont,"Avenir Next","Segoe UI",sans-serif;text-align:left;cursor:default}
.kxbk svg{display:block;width:100%;height:100%}.kxbk-m{box-sizing:border-box;width:min(820px,100%);margin:0 auto;padding:26px 24px 34px;display:grid;grid-template-columns:auto 1fr;gap:6px 38px;align-content:center;align-items:center}
.kxbk-t{grid-row:1/3;font-size:clamp(68px,13vw,124px);font-weight:800;line-height:1;letter-spacing:-.03em;color:#12716f;font-variant-numeric:tabular-nums;min-width:2.7em}.kxbk h2{margin:0;align-self:end;font-size:30px;line-height:1.2;font-weight:800;color:#1d3340}.kxbk p{margin:0;align-self:start;color:#47606b}
.kxbk ul{grid-column:1/3;display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:22px 0 0;padding:0;list-style:none}.kxbk li{padding:13px 16px;border-top:4px solid #12716f;background:#fff;color:#47606b;font-size:16px;line-height:1.4}.kxbk li b{display:block;color:#1d3340;font-size:18px}
.kxbk button{grid-column:1/3;justify-self:start;margin-top:20px;min-height:54px;padding:0 34px;border:0;border-radius:14px;background:#12716f;box-shadow:0 4px 0 #0b4d4b;color:#fff;font:800 19px/1 inherit;font-family:inherit;cursor:pointer}.kxbk button:active{transform:translateY(3px);box-shadow:0 1px 0 #0b4d4b}.kxbk button:focus-visible{outline:3px solid #e8a21c;outline-offset:3px}.kxbk [hidden]{display:none}.kxbk .kxbk-u{grid-column:1/3;margin-top:16px;font-size:16px}
.kxbk-x{grid-column:1/3;display:flex;align-items:center;gap:20px;margin-top:20px;padding:14px 18px;border-radius:18px;background:#fff}.kxbk-x .av,.kxbk-x>svg{flex:none;width:128px;height:auto;border-radius:16px}.kxbk-x>div:last-child{display:grid;gap:4px;min-width:0}.kxbk-x b{font-size:19px;color:#1d3340}.kxbk-x span{color:#1d3340;font-size:18px}.kxbk .kxbk-x button{grid-column:auto;margin-top:6px;min-height:44px;padding:0 20px;font-size:16px;box-shadow:none;background:#5a2a45}
.kxbk-n{grid-column:1/3;margin-top:18px}.kxbk-n h3{margin:0;font-size:22px;line-height:1.25;color:#1d3340}.kxbk-n .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;margin-top:12px}.kxbk .kxbk-n .g button{grid-column:auto;justify-self:stretch;margin:0;min-height:60px;padding:8px 14px;display:flex;align-items:center;gap:12px;background:#fff;color:#1d3340;border:2px solid #a9c4c3;box-shadow:none;font-size:16px;line-height:1.25;text-align:left}.kxbk .kxbk-n .g button.on{border-color:#12716f;background:#dff1ec}.kxbk-n img,.kxbk-n i{flex:none;width:38px;height:38px;border-radius:9px;font-size:28px;font-style:normal;line-height:38px;text-align:center}.kxbk-n .g span{flex:1;min-width:0}.kxbk-n small{display:block;color:#a13c12;font-size:14px;font-weight:700}.kxbk-n .g b{color:#12716f;font-size:20px}
.kxbk-v{grid-column:1/3;margin-top:22px;padding-top:16px;border-top:1px solid #c9d8d3}.kxbk-v h3{margin:0 0 6px;font-size:18px;line-height:1.3;color:#1d3340}.kxbk-v p{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;margin:0;padding:6px 0;font-size:16px}.kxbk .kxbk-v button,.kxbk-v a{display:inline-flex;align-items:center;margin:0;min-height:44px;padding:0 18px;border-radius:11px;box-shadow:none;font:700 16px/1.2 inherit;font-family:inherit;text-decoration:none}.kxbk .kxbk-v button.on,.kxbk-v a{background:#12716f;color:#fff}.kxbk .kxbk-v>button{margin-top:6px;background:#fff;color:#12716f;border:2px solid #a9c4c3}.kxbk-v :disabled{opacity:.55}.kxbk-v a:focus-visible{outline:3px solid #e8a21c;outline-offset:3px}
@media(max-width:640px){.kxbk-v{grid-column:1}.kxbk-n{grid-column:1}.kxbk-n .g{grid-template-columns:1fr}.kxbk-x{grid-column:1;padding:12px;gap:12px;align-items:flex-start}.kxbk-x .av,.kxbk-x>svg{width:78px}.kxbk-x span{font-size:16px}.kxbk{grid-template-rows:170px 1fr}.kxbk-m{grid-template-columns:1fr;padding:18px 18px 26px;align-content:start}.kxbk-t,.kxbk ul,.kxbk button{grid-column:1;grid-row:auto}.kxbk ul{grid-template-columns:1fr;gap:8px;margin-top:14px}.kxbk h2{font-size:25px}.kxbk-p{width:max-content;font-size:15px}.kxbk-p.last{font-size:16px}}`;
  const style = () => { if (!document.getElementById('kxbk-css')) { const s = mk('style'); s.id = 'kxbk-css'; s.textContent = css; document.head.append(s); } };
  const clock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; };
  function paintPill(ms, ask, other) {
    style(); if (!pill) { pill = mk('div', 'kxbk-p' + (GAME ? '' : ' low')); pill.append(mk('b'), mk('span')); pill.setAttribute('role', 'status'); } if (pill.parentNode !== host()) host().append(pill);
    const last = ms <= MIN && !ask, t = ask ? 'Break' : clock(ms), x = other ? 'Finish your learning first, then it is time for your break.' : ask ? 'Finish this first, then it is time for your break.' : last ? GAME ? 'Break is starting. Your game saves by itself.' : 'Break is starting.' : `until your ${LEN} break`;
    pill.classList.toggle('last', last); if (pill.firstChild.textContent !== t) { pill.firstChild.textContent = t; pill.firstChild.setAttribute('aria-hidden', 'true'); } if (pill.lastChild.textContent !== x) pill.lastChild.textContent = x;
  }
  const noPill = () => { if (pill) pill.remove(); pill = null; };
  const SCENE = '<svg viewBox="0 0 1200 360" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="#bfe3e6" d="M0 0h1200v360H0z"/><circle class="sun" r="46" fill="#f6b93b"/><path fill="#8fc7b5" d="M0 250C150 150 270 170 400 236S690 130 830 190s250 60 370-20v190H0z"/><path fill="#4f9d86" d="M0 300c190-70 330-60 520-14s400-60 680-26v100H0z"/><path fill="#12716f" d="M0 338c260-34 420-26 640-8s380-14 560-22v52H0z"/><g fill="#0b4d4b"><path d="M930 316v-54h10v54z"/><ellipse cx="935" cy="232" rx="44" ry="50"/><path d="M1010 312v-34h8v34z"/><ellipse cx="1014" cy="258" rx="28" ry="33"/></g><g fill="none" stroke="#1d3340" stroke-width="4" stroke-linecap="round"><path d="M300 92q12-12 22 0 10-12 22 0"/><path d="M366 122q9-9 16 0 8-9 16 0"/></g></svg>';
  /* Joshua: 西瓜老师 is with him in the break: rest, listen to Daddy, speak politely. Another three sentences at each break, once more in the middle. Recordings: content-tools/voice/xigua_rest_lines.json. */
  const XI = [["737fe4f73435", "Joshua, it is break time now. Close your eyes for a moment, drink some water, and stretch your arms."], ["9b6c39659f37", "This is your time to rest. When Daddy asks you to do something, listen to him the first time."], ["f5532e3ac22a", "And speak to Daddy politely. Say please, say thank you, and use a kind voice, even when you are a little upset."], ["a63b2b88df1b", "Well done, Joshua, it is time for a break. Look far away out of the window, and let your eyes rest."], ["b6bc3ffbb6e5", "Remember to listen to Daddy during your break. He loves you, and he wants the best for you."], ["38a4c8d7c58e", "No shouting and no rude words to Daddy, please. A polite boy makes the whole family happy."], ["9cfcae50844d", "Break time, Joshua! Stand up, shake your hands, and take three slow breaths with me."], ["5036099fc9a3", "Is there something you can help Daddy with now? Ask him nicely: Daddy, can I help you?"], ["f81b18b06935", "If Daddy says no, do not argue. Say: okay, Daddy. That is how a strong and good boy talks."]], XV = 'https://tonyyu-kidsx.github.io/learning-hub-horrible1/xigua/', ROOT = (document.querySelector('script[src*="common/rest.js"]') || {}).src;
  let saved = false, since = 0, checked = Date.now(), au = null, tk = 0, mid = 0, tap = null, foc = null, kv = null;
  /** While the break is on the screen, no other voice of this page is heard. */
  let words = 0; const talking = () => !!words;   // from her first word to her last one, with the short rests between
  const alone = on => { const v = window.KXVoice; if (on) { au = au || new Audio(); if (window.KXOne) KXOne.rest(au); if (v && !kv) { v.stop(); kv = v.speak; v.speak = () => {}; } } else { if (window.KXOne) KXOne.rest(null); if (v && kv) v.speak = kv; kv = null; } };
  const lines = () => { const k = (S.n || 0) % 3 * 3; return XI.slice(k, k + 3); };
  function hush() { tk++; words = 0; if (au) au.pause(); if (tap) { removeEventListener('pointerdown', tap, true); tap = null; } if (foc) { removeEventListener('blur', foc); removeEventListener('focus', foc); foc = null; } }
  /** The words of this break were said already (the page or the Mac app was updated in the break and opened again). */
  const SAID = KEY + '-said', said = () => { const s = KX.ls.get(SAID, null); return s && Math.abs(s.until - S.until) < 120000 ? s : null; }, tellAt = m => KX.ls.set(SAID, { until: S.until, mid: m });
  function say(l) {
    hush(); if (KX.quiet && KX.quiet()) return; const my = tk, face = on => { if (box) box.querySelectorAll('.jill').forEach(a => a.classList.toggle('talk', on)); }; let at = -1, now = 0;
    /* the break may be open in two windows (the Mac app and a browser): only the window in use speaks */
    foc = e => { if (e.type === 'focus') { if (at >= 0) go(at); } else if (now < l.length && au && !au.paused) { at = now; words = 0; au.pause(); face(false); } }; addEventListener('blur', foc); addEventListener('focus', foc);
    const go = i => { if (my !== tk || !box) return; if (i < l.length && !document.hasFocus()) { at = i; words = 0; return; } at = -1; now = i; words = i < l.length ? 1 : 0; face(!!words); if (!words) { tellAt(mid); return; } const id = l[i][0]; au = au || new Audio(); au.onended = () => { face(false); setTimeout(() => go(i + 1), 500); }; au.onerror = () => { words = 0; face(false); }; au.src = `${XV}${id.slice(0, 2)}/${id}.m4a`;
      const p = au.play(); if (p) p.catch(() => { if (my !== tk) return; words = 0; face(false); tap = () => { removeEventListener('pointerdown', tap, true); tap = null; go(i); }; addEventListener('pointerdown', tap, true); }); }; go(0);
  }
  async function teacher(m) {
    if (!JOSH) return; if (window.KXXi) KXXi.hush(); const l = lines(), my = box, w = mk('div', 'kxbk-x'), t = mk('div'), b = mk('button', '', 'Hear it again'); b.type = 'button'; b.onclick = () => say(l); t.append(mk('b', '', '西瓜老师'), mk('span', '', l.map(x => x[1]).join(' ')), b); w.append(t); m.append(w); const old = said(); mid = old ? old.mid : 0; if (!old) setTimeout(() => { if (box === my && !done) say(l); }, 900);
    try { if (!window.CAST) { window.CH_XI = 1; const at = f => new URL('../apps/chess/' + f, ROOT).href, c = mk('link'); c.rel = 'stylesheet'; c.href = at('cast.css'); document.head.append(c); await new Promise((ok, no) => { const e = mk('script'); e.src = at('cast.js'); e.onload = ok; e.onerror = no; document.head.append(e); }); } w.prepend(CAST.jill('wave', 'smile')); } catch (e) { /* the words are enough */ }
  }
  /** Updates in the break (1 Jan 2027): the lessons (website), and the app itself: the Mac app, or the file for Android. The break and its clock go on afterwards. */
  const less = (a, b) => { const x = String(a).split('.'), y = String(b).split('.'); for (let i = 0; i < 3; i++) if ((+x[i] || 0) !== (+y[i] || 0)) return (+x[i] || 0) < (+y[i] || 0); return false; };
  function updates(m) {
    const w = mk('div', 'kxbk-v'), head = mk('h3', '', 'Updates'), list = mk('div', 'l'), again = mk('button', '', 'Check again'), my = box, web = new URL('../', ROOT), NAT = window.KX_NATIVE, AND = window.KXDroid, UA = navigator.userAgent, droid = /Android/.test(UA), mac = !NAT && /Macintosh/.test(UA) && !(navigator.maxTouchPoints > 1);
    w.setAttribute('role', 'group'); w.setAttribute('aria-label', 'Updates'); list.setAttribute('role', 'status'); again.type = 'button'; w.append(head, list, again); m.append(w);
    const row = (t, el) => { const r = mk('p', '', ''); r.append(mk('span', '', t)); if (el) r.append(el); list.append(r); return r; }, but = (t, fn) => { const b = mk('button', 'on', t); b.type = 'button'; b.onclick = () => fn(b); return b; }, link = (t, u) => { const a = mk('a', '', t); a.href = new URL(u, web).href; return a; };
    async function look() {
      again.disabled = true; list.replaceChildren(); row('Checking …'); let j = null; try { const r = await fetch(new URL('version.json?t=' + Date.now(), web), { cache: 'no-store' }); if (r.ok) j = await r.json(); } catch (e) { /* offline */ }
      if (box !== my) return; again.disabled = false; list.replaceChildren(); if (!j || !j.version) { row('Cannot check now. Is the internet on?'); return; }
      const W = window.KXWeb, v = j.web && j.web.version, run = GAME && app !== 'blockplanet';
      if (!W || W.ver === 'dev' || !v || v <= W.ver) row('Lessons and games: up to date ✓');
      else if (run) row('Lessons and games: a new version is ready. It installs when you are back on the home page.');
      else row('Lessons and games: a new version is ready.', but('Update now', async b => { b.disabled = true; b.textContent = 'Updating …'; hush(); if (JOSH) tellAt(mid); await stopping; W.update(); setTimeout(() => { if (box === my) look(); }, 30000); }));
      if (NAT) { if (NAT.version && !less(NAT.version, j.version)) row(`Mac app ${NAT.version}: up to date ✓`); else row(`Mac app: version ${j.version} is ready.`, but('Update the Mac app', async () => { hush(); if (JOSH) tellAt(mid); await stopping; try { window.webkit.messageHandlers.native.postMessage({ action: 'checkUpdate' }); } catch (e) { /* an older app */ } })); }
      else if (AND && j.android) { if (!less(AND.version, j.android.version)) row(`Android app ${AND.version}: up to date ✓`); else row(`Android app: version ${j.android.version} is ready. Open the file after the download.`, link('Download the APK', j.android.url)); }
      else if (droid && j.android) row(`J&J Android app, version ${j.android.version}`, link('Download the APK', j.android.url));
      else if (mac && j.mac && /^https:\/\/github\.com\//.test(j.mac.url || '')) row(`J&J Mac app, version ${j.version}`, link('Download the Mac app', j.mac.url));
    }
    again.onclick = look; look();
  }
  function cover() {
    if (box || open9()) return; noPill(); style(); done = false; box = mk('div', 'kxbk'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Break time'); box.tabIndex = -1; box.innerHTML = SCENE;
    const m = mk('div', 'kxbk-m'), t = mk('div', 'kxbk-t'), ul = mk('ul'), b = mk('button', 'kxbk-go', 'Continue'), nx = JOSH ? mk('div', 'kxbk-n') : null; t.setAttribute('role', 'timer');
    [['Eyes', 'Look at something far away.'], ['Water', 'Drink a full glass.'], ['Body', 'Stand up, stretch and walk.']].forEach(([h, x]) => { const li = mk('li'); li.append(mk('b', '', h), x); ul.append(li); });
    b.type = 'button'; b.hidden = true; b.onclick = uncover; m.append(t, mk('h2', '', 'Time for a break'), mk('p', '', S.by ? `Mum or Dad gave you a break. ${GAME ? 'Your game is saved.' : 'Your work stays here.'}` : GAME ? `You had ${LONG} of tasks and games without a break. Your game is saved.` : `You had ${LONG} of tasks and games without a break. Everything opens again when the clock reaches zero.`), ...(nx ? [nx] : []), ul, b); teacher(m); updates(m); box.append(m); host().append(box); alone(true); if (nx) { paintNext(); KX.status().then(paintNext).catch(() => 0); }
    if (document.exitPointerLock) try { document.exitPointerLock(); } catch (e) { /* none */ } if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); box.focus({ preventScroll: true });
    document.querySelectorAll('audio,video').forEach(a => { if (!a.paused) a.pause(); }); if (window.speechSynthesis) speechSynthesis.cancel();
    const h = hook(); saved = false; since = Date.now(); stopping = Promise.resolve().then(() => h.stop && h.stop()).catch(e => console.error(e)); stopping.then(() => { saved = true; }); paintBox(); if (window.KXCheckWeb) KXCheckWeb();
  }
  function paintBox() {
    if (box.parentNode !== host()) host().append(box); until9(); const left = S.until - Date.now(), t = box.querySelector('.kxbk-t'), x = clock(left); if (t.textContent !== x) t.textContent = x;
    const p = Math.min(1, Math.max(0, 1 - left / (LEN9() * 1000))), sun = box.querySelector('.sun'); sun.setAttribute('cx', 120 + 960 * p); sun.setAttribute('cy', 200 - 130 * Math.sin(Math.PI * p));
    if (window.KXCheckWeb && Date.now() - checked > 180000) { checked = Date.now(); KXCheckWeb(); } if (JOSH && !mid && left > MIN && left < LEN9() * 500) { mid = 1; say(lines().slice(1)); }
    if (left <= 0 && !done) { hush(); done = true; box.querySelector('h2').textContent = 'Break finished'; box.querySelector('p').textContent = early ? 'Your parent ended this break early. You can go on now.' : 'Well done. You can go on now.'; early = false; const b = box.querySelector('.kxbk-go'); b.hidden = false; if (JOSH) box.querySelector('p').after(b); b.focus({ preventScroll: true }); }
    else if (left > 0 && done) { box.remove(); box = null; alone(false); cover(); }
  }
  async function uncover() { if (S.until > Date.now()) return; const h = hook(), nx = JOSH && nextApp(), to = nx && KX.appsFor(ses.kid.username).find(a => a.id === nx); await stopping; hush(); if (to) KX.ls.set(NEXT, null); if (to && nx !== app) { if (window.KXNav) KXNav.guard = null; location.href = new URL('../' + to.path, ROOT).href; return; } if (box) box.remove(); box = null; alone(false); touched = Date.now(); if (h.open) h.open(); beat(); }
  ['keydown', 'keyup', 'keypress'].forEach(n => window.addEventListener(n, e => { if (!box || e.metaKey) return; if (box.contains(e.target) && (done || e.target.closest('.kxbk-v')) && ['Enter', ' '].includes(e.key)) { e.stopImmediatePropagation(); return; } e.stopImmediatePropagation(); e.preventDefault(); }, true));

  async function beat() {
    if (busy || document.hidden || !KX.session()) return; busy = true; const md = mode(), on = active() && !SCHOOL && !FREE;
    try { const r = await KX.restBeat(md, on), now = Date.now(); if (r && box && !done && r.left <= 0 && S.until - now > 5000) early = true; if (r) S = { used: r.used, seen: on ? now : S.seen, at: r.at == null ? 0 : now + r.at * 1000, until: r.left > 0 ? now + r.left * 1000 : 0, n: r.n, by: r.by || '', len: r.len || 0, ...(r.off ? { off: true } : {}) }; wait = !!(r && r.wait); }
    catch (e) { if (!S.off && !FREE) S = step(S, md, on, Date.now()); /* no connection: this computer counts */ }
    busy = false; keep(); tick();
  }
  function tick() {
    const now = Date.now(); if (box && JOSH && CALL && !done && open9()) { hush(); box.remove(); box = null; alone(false); return; } if (box) return paintBox(); if (S.until > now && (S.by || !FREE) && !spared()) return cover(); if (document.hidden || FREE) return;
    if (wait && (GAME || !app)) { paintPill(0, true, true); return; }
    const ask = asking(), ms = S.at - now;
    if (S.at && ms > -20000 && (GAME || !app)) { if (ask) { if (ms < MIN) paintPill(0, true); else paintPill(ms); return; } paintPill(ms); if (ms <= 0 && now - triedAt > 1500) { triedAt = now; beat(); } return; }
    noPill();
    if (!GAME && app && !CALL && !told && S.used >= HOUR) { told = true; style(); const p = mk('div', 'kxbk-p low'); p.setAttribute('role', 'status'); p.append(mk('b', '', '1 hour'), mk('span', '', `Finish this first. Then take a ${LEN} break.`)); host().append(p); setTimeout(() => p.remove(), 8000); }
  }
  /** A new version of the website or of the Mac app installs itself behind the break (nav.js KXIdle; the Mac app asks it too): the game is saved, nobody is speaking, and at least 45 seconds are left.
   *  Afterwards the page opens with the same break and the same clock. A run of Block Drop or Beat Leap cannot be kept, so there it waits for the home page. */
  window.KXRest.covering = () => !!box; window.KXRest.safe = () => !!box && !done && saved && Date.now() - since > 6000 && !talking() && S.until - Date.now() > 45000 && !(GAME && app !== 'blockplanet');
  window.KXRest.note = t => { if (!box) return; let n = box.querySelector('.kxbk-u'); if (!n) { n = mk('p', 'kxbk-u'); n.setAttribute('role', 'status'); box.querySelector('.kxbk-m').append(n); } n.textContent = t; };
  window.KXRest.beat = beat; window.KXRest.mode = mode; Object.defineProperty(window.KXRest, 'state', { get: () => S });
  tick(); beat(); setInterval(beat, 15000); setInterval(tick, 250); document.addEventListener('visibilitychange', () => { if (!document.hidden) beat(); });
})();
