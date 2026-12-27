'use strict';
/* Star Cinema: he buys a ticket with his game money (12 dollars, 20 for two), sits down in the dark hall and watches a film on the giant screen.
 * The films are the child's own mp4 files in one folder on his Mac. They are played from there: nothing is copied, uploaded or part of this website.
 *   J&J Mac app: the app opens the folder by itself (mac/films.swift). Chrome: he chooses the folder once. Other browsers: once per visit.
 * While a film runs the world stands still, so no play time is used; the 13-minute break waits for the end of the film.
 * A ticket is good for its film until the end of the day: he may leave at any moment and come back to the same place in the film. */
(function (J) {
  const V = J.Cinema = {}, JAC = J.JAC, ONE = 12, TWO = 20, R = Math.random, F = Math.floor, mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, pick = l => l[R() * l.length | 0], $$ = n => '$' + n;
  const SHH = { natalie: ['Shh, it is starting! I am so excited, Joshua!', 'The lights are going out! Give me your hand, Joshua!'], chloe: ['Shh, it is starting! Best seats in the house!'], saff: ['Here we go. Lean back and enjoy it, Jacob.'] };
  const END = { natalie: ['That was the best film ever! Thank you for taking me, Joshua!', 'I love the cinema with you! Which part did you like best?'], chloe: ['That was so good! Thank you for the ticket, Jacob!'], saff: ['Thank you for inviting me, Jacob. I really enjoyed that.'] };
  /** Said quietly from the next seat while the film goes on: thank you for bringing me. */
  const NICE = {"natalie": ["Thank you for taking me to the cinema, Joshua. You are so kind!", "You always think of me, Joshua. I am so lucky to have you!", "This is so much fun! You chose a really good film, Joshua.", "You worked hard for these tickets. I am so proud of you!", "I learned something new just now! Thank you for bringing me, Joshua.", "You are the best person to watch a film with!"], "chloe": ["Thanks for asking me to come, Jacob. That was really kind of you.", "Good choice of film, Jacob! I am having a great time.", "You earned these tickets yourself. That is impressive, Jacob.", "It is nice to just sit and relax with a good friend."], "saff": ["Thank you for treating me, Jacob. That was very thoughtful.", "You are good company, Jacob. I am glad that I came.", "You saved up for this and shared it. I am proud of you, Jacob.", "What a nice idea, coming here. Thank you, Jacob."]};
  V.lines = () => Object.fromEntries(Object.keys(SHH).map(k => [k, [...SHH[k], ...NICE[k], ...END[k]]]));
  const PAIR = JAC ? { chloe: 'Chloe', saff: 'Sapphire' } : { natalie: 'Natalie' }, FOLDER = JAC ? 'Jacob Movies' : 'The Magic School Bus Rides Again', KID = JAC ? 'jacob' : 'joshua', ME = JAC ? { hair: [.13, .11, .11], top: [.16, .3, .58], skin: [.93, .73, .56] } : { hair: [.17, .14, .125], top: [.94, .54, .24], skin: [.91, .7, .55] };
  let A = {}, films = null, title9 = FOLDER, hall = null; V.on = a => { A = a; }; V.busy = () => !!hall; if (!document.querySelector) return;
  const KEY = KX.key('bp-cinema'), today = () => new Date(J.clock() + 288e5).toISOString().slice(0, 10), st = () => Object.assign({ seen: {}, count: 0, tick: null }, KX.ls.get(KEY, {}) || {}), keep = s => KX.ls.set(KEY, s);
  const N = () => window.KX_NATIVE, reply = () => N() && window.webkit && webkit.messageHandlers && webkit.messageHandlers.screen, clock = s => `${F(s / 60)}:${String(F(s % 60)).padStart(2, '0')}`;
  /** Is there something to see? Friends only ask then. */
  V.ready = () => st().count > 0 || !JAC && !!(N() && N().films);
  /* ---------- the films ---------- */
  /** Season, episode and a name with the show in it: "Magic School Bus - Episode 1" (Joshua). f.k = the name without the show. */
  function film(id, get) {
    const parts = id.split('/'), base = parts[parts.length - 1].replace(/\.[a-z0-9]+$/i, ''), m = /s(\d+)\s*e(\d+)\s*[-–.]?\s*(.*)$/i.exec(base), only = !m && /^(?:episode|ep|e)?[\s._-]*0*(\d{1,3})(?:\s*[-–.:]\s*(.+))?$/i.exec(base), fs = parts.map(p => /season\s*0*(\d+)/i.exec(p)).find(Boolean), se = m ? +m[1] : fs ? +fs[1] : 0, ep = m ? +m[2] : only ? +only[1] : 0;
    const own = (m ? m[3] : only ? only[2] || '' : base).replace(/_/g, ' ').replace(/^the magic school bus( rides again)?\s*[-–:]?\s*/i, '').replace(/^episode\s*\d+\s*[-–:]?\s*/i, m || only ? '' : '$&').trim(), k = own || (ep ? `Episode ${ep}` : base), t = JAC ? k : `Magic School Bus - ${ep ? `Episode ${ep}${own ? `: ${own}` : ''}` : k}`; return { id, get, se, ep, k, t };
  }
  function take(list) { const ok = /\.(mp4|m4v|mov|webm)$/i, seen = new Set(); films = list.filter(f => ok.test(f.id) && !/(^|\/)\./.test(f.id)).sort((a, b) => a.se - b.se || a.ep - b.ep || a.t.localeCompare(b.t, 'en', { numeric: true })).filter(f => { const k = f.se && f.ep ? `${f.se}/${f.ep}/${f.t}` : f.id; if (seen.has(k)) return false; seen.add(k); return true; }); const s = st(); s.count = films.length; keep(s); return films; }
  let slot = null;
  /** The Mac app answers the file question by itself with the film that was named just before. */
  const viaApp = id => new Promise(ok => { const i = mk('input'); i.type = 'file'; i.accept = 'video/*'; i.hidden = true; slot = i; document.body.append(i); const t = setTimeout(() => done(null), 8000), done = f => { clearTimeout(t); i.remove(); ok(f); }; i.onchange = () => done(i.files[0] || null); i.oncancel = () => done(null); webkit.messageHandlers.native.postMessage({ action: 'filmArm', kid: KID, id }); i.click(); });
  const box9 = (mode, f) => new Promise((ok, no) => { const q = indexedDB.open('jj-cinema', 1); q.onupgradeneeded = () => q.result.createObjectStore('h'); q.onerror = () => no(q.error); q.onsuccess = () => { try { const r = f(q.result.transaction('h', mode).objectStore('h')); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } }; });
  async function walk(dir, path = '', out = [], deep = 0) { for await (const [n, h] of dir.entries()) { if (out.length > 500) break; if (h.kind === 'file') out.push(film(path + n, () => h.getFile())); else if (deep < 3) await walk(h, `${path}${n}/`, out, deep + 1); } return out; }
  /** → { films } or { why: 'none' | 'denied' | 'old' | 'choose' | 'here' }. ask = he has just clicked "Choose the folder". */
  async function find(ask) {
    if (N()) {
      if (!N().films || !reply()) return { why: 'old' }; const r = await reply().postMessage({ action: ask ? 'filmsPick' : 'films', kid: KID }); if (!r || !r.ok) return { why: (r && r.why) || 'none' };
      title9 = r.name || FOLDER; return { films: take(r.films.map(f => Object.assign(film(f.id, () => viaApp(f.id)), { cloud: f.cloud }))) };
    }
    if (window.showDirectoryPicker) {
      let h = null; try { h = ask ? await showDirectoryPicker({ id: 'jj-cinema', startIn: 'desktop' }) : await box9('readonly', s => s.get(KID)); } catch (e) { return { why: 'choose' }; } if (!h) return { why: 'choose' };
      if (ask) await box9('readwrite', s => s.put(h, KID)).catch(() => 0); else if (await h.queryPermission({ mode: 'read' }) !== 'granted' && await h.requestPermission({ mode: 'read' }).catch(() => '') !== 'granted') return { why: 'choose' };
      title9 = h.name; try { return { films: take(await walk(h)) }; } catch (e) { return { why: 'choose' }; }
    }
    if (!('webkitdirectory' in mk('input')) || matchMedia('(pointer:coarse)').matches) return { why: 'here' }; if (!ask) return films && films.length ? { films } : { why: 'choose' };
    return new Promise(ok => { const i = mk('input'); i.type = 'file'; i.webkitdirectory = true; i.multiple = true; i.hidden = true; document.body.append(i); i.oncancel = () => { i.remove(); ok({ why: 'choose' }); }; i.onchange = () => { const L = [...i.files]; i.remove(); if (L[0]) title9 = L[0].webkitRelativePath.split('/')[0] || FOLDER; ok({ films: take(L.map(f => film(f.webkitRelativePath.split('/').slice(1).join('/') || f.name, async () => f))) }); }; i.click(); });
  }
  /* ---------- the ticket counter ---------- */
  const over = () => { A.hush(); A.resume(); }, talk = (t, who) => { if (A.read()) A.say(t, JAC ? who : undefined); };
  V.open = async (who = '', again) => {
    J.snd.cinema(1); A.stop(); const p = A.panel('<h2>Star Cinema</h2><p class="who"></p><p class="say">One moment …</p>', [['Back to the city', '', over]], over); p.classList.add('wide', 'cash', 'cine'); let r; try { r = await find(again); } catch (e) { r = { why: 'none' }; } if (!p.isConnected || !p.classList.contains('cine') || hall) return;
    if (!r.films || !r.films.length) return empty(p, r.films ? 'none' : r.why, who); counter(p, who);
  };
  function empty(p, why, who) {
    const T = { old: ['The cinema needs the newest J&J app.', 'Click "Update the app". It takes about a minute, then come back.'], denied: ['Your Mac does not let the app open the film folder yet.', 'Ask Mum or Dad: System Settings, Privacy & Security, Files and Folders, J&J Learning Space, Desktop Folder.'], choose: ['Where are your films?', `Click "Choose the folder" and pick “${FOLDER}” on the Desktop.`], here: ['The films are on your Mac.', 'Open the game on your own MacBook to watch them.'], none: JAC ? ['Coming soon', 'There is no film here yet. When Dad puts films into a folder called “Jacob Movies” on your Desktop, they will be shown here. You do not pay anything today.'] : ['There are no films here yet.', `Put the folder “${FOLDER}” on the Desktop of this Mac, or choose it here.`] }[why] || ['There are no films here yet.', ''];
    p.querySelector('.say').textContent = T[0]; const m = mk('p', 'tell', T[1]); p.querySelector('.say').after(m); const a = p.querySelector('.acts'), b = mk('button', 'b gold');
    if (why === 'old') { b.textContent = 'Update the app'; b.onclick = () => { try { webkit.messageHandlers.native.postMessage({ action: 'checkUpdate' }); } catch (e) { /* not in the app */ } }; a.prepend(b); } else if (why !== 'here') { b.textContent = 'Choose the folder'; b.className = JAC && why === 'none' ? 'b' : 'b gold'; b.onclick = () => V.open(who, true); if (N() || window.showDirectoryPicker || 'webkitdirectory' in mk('input')) a.prepend(b); }
  }
  function counter(p, who) {
    const s = st(), C = J.Cash, last = s.tick && s.tick.d === today() && !s.tick.end ? films.find(f => f.id === s.tick.id) : null; let on = last || null, mate = PAIR[who] ? who : JAC ? '' : 'natalie', se = (last || films.find(f => !(s.seen[f.id] || {}).done) || films[0]).se; const say = p.querySelector('.say'), acts = p.querySelector('.acts');
    const W = mk('div', 'who4'), tabs = mk('div', 'seas'), grid = mk('div', 'tix'); say.before(mk('p', 'show', title9), W, tabs, grid); say.setAttribute('aria-live', 'polite');
    const valid = f => s.tick && s.tick.d === today() && s.tick.id === f.id && !s.tick.end, price = () => mate ? TWO : ONE;
    [['', `Just me ${$$(ONE)}`], ...Object.entries(PAIR).map(([k, n]) => [k, `With ${n} ${$$(TWO)}`])].forEach(([k, t]) => { const b = mk('button', k === mate ? 'on' : '', t); b.onclick = () => { mate = k; [...W.children].forEach(x => x.classList.toggle('on', x === b)); foot(); }; W.append(b); });
    const seas = [...new Set(films.map(f => f.se))]; if (seas.length > 1) seas.forEach(n => { const b = mk('button', n === se ? 'on' : '', n ? `Season ${n}` : 'Others'); b.onclick = () => { se = n; [...tabs.children].forEach(x => x.classList.toggle('on', x === b)); list(); }; tabs.append(b); }); else tabs.hidden = true;
    function list() { grid.replaceChildren(...films.filter(f => f.se === se).map(f => { const q = s.seen[f.id], b = mk('button', f === on ? 'on' : ''), d = mk('span'); d.append(mk('b', '', f.t), mk('small', '', valid(f) ? 'Your ticket is still good' : q && q.done ? 'Seen' : q && q.p > 30 ? `Seen up to ${clock(q.p)}` : f.cloud ? 'In iCloud, it may take a while' : 'New for you')); b.append(mk('i', '', f.ep || '★'), d); b.onclick = () => { on = f; J.snd.play('click', .5); [...grid.children].forEach(x => x.classList.toggle('on', x === b)); foot(); }; return b; })); }
    function foot(msg) {
      p.querySelector('.who').textContent = `You have ${$$(C.wallet())}`; const good = on && valid(on); W.hidden = !!good; say.textContent = msg || (!on ? 'Choose a film.' : good ? `Your ticket for “${on.t}” is good for today.` : `“${on.t}”: ${mate ? `two tickets, ${$$(TWO)}` : `one ticket, ${$$(ONE)}`}.`); acts.textContent = '';
      if (on) { const b = mk('button', 'b gold', good ? 'Go in' : C.wallet() >= price() ? `Pay ${$$(price())} and go in` : `You need ${$$(price() - C.wallet())} more`); b.onclick = () => good || mate || C.wallet() < ONE ? enter(b, good) : ask(); acts.append(b); } const x = mk('button', 'b', 'Back to the city'); x.onclick = over; acts.append(x);
    }
    /** Is he sure that nobody comes along? Asked once more before he pays for one. */
    function ask() {
      const add = (t, c, fn) => { const b = mk('button', c, t); b.onclick = () => fn(b); acts.append(b); return b; }; say.textContent = `Would you like to bring a friend? It is more fun together: two tickets are ${$$(TWO)}, not ${$$(ONE * 2)}.`; acts.textContent = ''; J.snd.play('click', .5);
      Object.entries(PAIR).forEach(([k, n], i) => add(C.wallet() >= TWO ? `Bring ${n} ${$$(TWO)}` : `Bring ${n}: ${$$(TWO - C.wallet())} more needed`, i ? 'b' : 'b gold', b => { mate = k; [...W.children].forEach((x, j) => x.classList.toggle('on', j === i + 1)); enter(b, false); }));
      add(`No, just me ${$$(ONE)}`, 'b', b => enter(b, false)); add('Back', 'b', () => foot());
    }
    async function enter(b, good) {
      const f = on, m = good ? s.tick.who || '' : mate, cost = price(); if (!good && C.wallet() < cost) { C.want({ k: 'film', what: m ? 'two cinema tickets' : 'a cinema ticket', price: cost, who: m || undefined }); return C.short(m || (JAC ? 'chloe' : 'natalie'), cost); }
      b.disabled = true; b.textContent = 'One moment …'; let file = null; try { file = await f.get(); } catch (e) { /* below */ } if (!p.isConnected) return;
      const v = file && await load(file); if (!v) return foot('This film does not open. Please choose another one. You have not paid.');
      if (!good) { C.add(m ? 'treat' : 'spend', cost, m ? 'Cinema tickets' : 'Cinema ticket', m ? PAIR[m] : ''); C.filmDone(); s.tick = { d: today(), id: f.id, who: m }; keep(s); J.snd.play('make', .8); } A.hush(); show(f, v, m, s);
    }
    list(); foot();
  }
  /** The film is opened before he pays: a broken file costs nothing. */
  const load = file => new Promise(ok => { const v = mk('video'); v.playsInline = true; v.preload = 'auto'; v.disablePictureInPicture = true; const t = setTimeout(() => end(false), 25000), end = good => { clearTimeout(t); v.onloadeddata = v.onerror = null; if (good) return ok(v); URL.revokeObjectURL(v.src); ok(null); }; v.onloadeddata = () => end(v.videoWidth > 0); v.onerror = () => end(false); v.src = URL.createObjectURL(file); v.load(); });
  /* ---------- the hall ---------- */
  const rgb = (c, k = 1) => `rgb(${c.map(x => Math.min(255, x * 255 * k) | 0)})`;
  /** The people in front of us, seen from behind: three rows, he and his friend in the middle of the nearest full row. */
  function crowd(cv, mate) {
    const P = J.PEOPLE, TOP = [[.3, .5, .75], [.75, .35, .3], [.35, .6, .4], [.7, .6, .3], [.5, .4, .65], [.85, .85, .85]], HAIR = [[.13, .11, .1], [.3, .19, .12], [.09, .08, .08], [.45, .42, .4]], SK = [[.93, .74, .58], [.62, .43, .31], [.85, .65, .48]];
    const row = [[13, .8, [1, 2, 5, 8, 11]], [11, 1.05, [1, 8]]], who = [];   /* two low rows: the film is the big thing */ row.forEach(([n, k, L], r) => { for (let i = 0; i < n; i++) { let p = null; if (r === 1 && i === (mate ? 4 : 5)) p = Object.assign({ me: 1 }, ME); else if (r === 1 && mate && i === 5) p = Object.assign({ me: 1, long: 1 }, P[mate]); else if (L.includes(i)) p = { hair: HAIR[(i + r) % 4], top: TOP[(i * 2 + r) % 6], skin: SK[(i + r) % 3], long: (i + r) % 2 }; who.push({ r, i, n, k, p, ph: R() * 9 }); } });
    return (t, lit) => {
      const w = cv.width = cv.clientWidth, h = cv.height = cv.clientHeight, x = cv.getContext('2d'), u = Math.min(h / 1.72, w / 13), L = .24 + lit * .5; if (!w) return;
      const rr = (a, b, c, d, q, f) => { x.fillStyle = f; x.beginPath(); if (x.roundRect) x.roundRect(a, b, c, d, q); else x.rect(a, b, c, d); x.fill(); };
      who.forEach(o => { const s = u * o.k, cx = w / 2 + (o.i - (o.n - 1) / 2) * s * 1.5, base = o.r ? h + s * .12 : h - s * .42, q = o.p, k = L * (o.r ? 1 : .8), by = q ? Math.sin(t * .7 + o.ph) * s * .012 : 0, tilt = q ? Math.sin(t * .23 + o.ph * 2) * .05 : 0;
        if (q) { x.save(); x.translate(cx, base - s * .98 + by); x.rotate(tilt); const H = s * .27; x.fillStyle = rgb(q.skin, k); x.fillRect(-H * .45, H * .7, H * .9, H * .6); x.fillRect(-H * 1.12, -H * .05, H * 2.24, H * .4); x.fillStyle = rgb(q.hair, k * 1.25); x.fillRect(-H, -H, H * 2, H * 1.75); if (q.long || q.cut === 'long' || q.cut === 'pony') x.fillRect(-H * .8, H * .6, H * 1.6, H * 1.1); x.fillStyle = `rgba(190,215,255,${.12 + lit * .35})`; x.fillRect(-H, -H, H * 2, H * .12); x.restore(); x.fillStyle = rgb(q.top, k); x.fillRect(cx - s * .46, base - s * .68, s * .92, s * .4); }
        rr(cx - s * .62, base - s * .58, s * 1.24, s * 1.5, s * .13, rgb([.55, .07, .11], k)); rr(cx - s * .5, base - s * .46, s, s * 1.3, s * .09, rgb([.68, .1, .15], k)); rr(cx - s * .62, base - s * .58, s * 1.24, s * .05, s * .02, `rgba(255,190,190,${.1 + lit * .3})`);
        if (q && q.me) { const a = cx + s * .5, b = base - s * .74; x.fillStyle = rgb([.95, .93, .88], k); x.fillRect(a, b, s * .24, s * .28); x.fillStyle = rgb([.8, .15, .15], k); x.fillRect(a + s * .05, b, s * .045, s * .28); x.fillRect(a + s * .145, b, s * .045, s * .28); x.fillStyle = rgb([.98, .86, .5], k); for (const z of [0, .07, .14]) x.fillRect(a + s * (.01 + z), b - s * .05, s * .06, s * .06); } });
    };
  }
  function show(f, v, mate, s) {
    const root = mk('div'), scr = mk('div', 'cn-scr'), cur = mk('div', 'cn-cur'), msg = mk('p', 'cn-msg'), cv = mk('canvas', 'cn-seats'), bar = mk('div', 'cn-bar'), time = mk('span', 'cn-time'), line = mk('div', 'cn-line'), fill = mk('i'); root.id = 'cinema'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Star Cinema'); line.append(fill); cur.append(mk('i'), mk('i')); scr.append(v, cur, msg);
    const btn = (t, l, fn) => { const b = mk('button', '', t); b.type = 'button'; b.setAttribute('aria-label', l); b.onclick = () => { fn(); wake(); b.blur(); }; bar.append(b); return b; }, bPlay = btn('Pause', 'Pause or play', () => toggle()); btn('−10 s', 'Ten seconds back', () => skip(-10)); btn('+10 s', 'Ten seconds forward', () => skip(10)); bar.append(line, time); const bBig = btn('Big screen', 'Bigger picture', () => big()); btn('Leave', 'Leave the cinema', () => leave()).className = 'out';
    root.append(mk('div', 'cn-room'), scr, cv, bar); document.body.append(root); document.querySelector('#veil').hidden = true;
    const old = s.seen[f.id] || {}, d = v.duration || 0, from = old.p > 20 && !old.done && old.p < d - 20 ? old.p : 0, paint = crowd(cv, mate), one = mk('canvas'), ox = one.getContext('2d', { willReadFrequently: true }), rec = J.Trail.film({ t: (JAC ? '' : 'Magic School Bus ') + (f.se ? `S${f.se}${f.ep ? `E${f.ep}` : ''}${/^Episode \d+$/.test(f.k) ? '' : ` ${f.k}`}` : f.k), w: mate ? PAIR[mate] : '', s: 0, d: Math.round(d), p: 0 }); one.width = one.height = 1; if (from) v.currentTime = from;
    let lit = 1, glow = .05, begun = false, ended = false, idle = 0, lastT = 0, n = 0; hall = { root }; still();
    const wake = () => { idle = 0; root.classList.add('awake'); }, save9 = () => { const S = st(); S.seen[f.id] = { p: Math.round(v.currentTime), d: Math.round(d), done: ended || (S.seen[f.id] || {}).done || undefined }; if (ended) S.seen[f.id].p = 0; if (S.tick && S.tick.id === f.id && ended) S.tick.end = 1; keep(S); rec.p = d ? Math.round(100 * (ended ? 1 : v.currentTime / d)) : 0; if (ended) rec.end = 1; J.Trail.touch(); };
    const play = () => v.play().then(() => { msg.hidden = true; }).catch(() => { bPlay.textContent = 'Play'; msg.textContent = 'Press Play'; msg.hidden = false; wake(); });
    /** Some files lie on their side, turned to the right: they are turned back (a quarter to the left) and fill the screen again. The two buttons above the screen turn it a quarter to the left or right; the choice stays for the season. */
    const wide = v.videoWidth >= v.videoHeight, sea = `s${f.se}${wide ? 'w' : 't'}`; let side = (st().turn || {})[sea]; if (side === undefined) side = !wide || !JAC && (f.se === 1 || f.se === 2) ? 3 : 0;
    function face() { const W = scr.clientWidth, H = scr.clientHeight, q = side % 2, c = v.style; c.position = 'absolute'; c.left = '50%'; c.top = '50%'; c.width = (q ? H : W) + 'px'; c.height = (q ? W : H) + 'px'; let k = 1; if (q && wide) { const a = v.videoWidth / v.videoHeight; k = Math.min(W * a / H, a * a); } c.transform = `translate(-50%,-50%) rotate(${side * 90}deg) scale(${k.toFixed(4)})`; }
    function turn(k = 1) { side = (side + k + 4) % 4; face(); const S = st(); S.turn = Object.assign({}, S.turn, { [sea]: side }); keep(S); } face();
    const spin = mk('div', 'cn-turn'); [[-1, '↺ Turn left', 'Turn the picture left'], [1, 'Turn right ↻', 'Turn the picture right']].forEach(([k, t, l]) => { const b = mk('button', '', t); b.type = 'button'; b.setAttribute('aria-label', l); b.onclick = () => { turn(k); wake(); b.blur(); }; spin.append(b); }); root.append(spin);
    const nice = mate ? NICE[mate].slice().sort(() => R() - .5) : [], bub = mk('p', 'cn-nice'); bub.hidden = true; root.append(bub); let niceAt = V.quick ? 1 : 50;
    /** The film gets quieter while she speaks. */
    function thank() { const t = nice.shift(); if (!t) return; bub.textContent = ''; bub.append(mk('b', '', PAIR[mate]), t); bub.hidden = false; const v0 = v.volume; v.volume = v0 * .3; talk(t, mate); setTimeout(() => { bub.hidden = true; v.volume = v0; }, 6500); }
    function toggle() { if (open9) return open9.skip(); if (!begun || ended) return; if (v.paused) play(); else { v.pause(); save9(); } } function skip(k) { if (begun && !ended) v.currentTime = Math.max(0, Math.min(d - 1, v.currentTime + k)); } function big() { bBig.textContent = root.classList.toggle('big') ? 'See the hall' : 'Big screen'; face(); }
    v.onplay = () => { bPlay.textContent = 'Pause'; }; v.onpause = () => { bPlay.textContent = 'Play'; wake(); }; v.onclick = toggle; root.onpointermove = wake;
    v.onended = () => { ended = true; save9(); root.classList.add('light'); wake(); bar.replaceChildren(); msg.hidden = false; const t = mate ? pick(END[mate]) : 'The end. Well done for watching to the end!'; msg.textContent = t; if (mate) talk(t, mate); [['Another film', () => { shut(); V.open(mate); }], ['Back to the city', () => { shut(); over(); }]].forEach(([x, fn], i) => { const b = mk('button', i ? '' : 'gold', x); b.onclick = fn; bar.append(b); }); };
    v.onerror = () => { msg.hidden = false; msg.textContent = 'The film stopped. Your ticket is still good.'; wake(); };
    function leave() { save9(); shut(); over(); if (mate && A.G()) J.Cash.goodbye(mate); }
    function shut() { if (!hall) return; clearInterval(id); if (open9) { open9.off(); open9 = null; } if (!ended) save9(); hall = null; v.onpause = v.onerror = null; v.pause(); const u = v.src; v.removeAttribute('src'); v.load(); URL.revokeObjectURL(u); removeEventListener('resize', draw); removeEventListener('resize', face); root.remove(); }
    /** The opening of a real cinema: countdown, our studio's star, the title card; then the film. */
    let open9 = null, sk = null; function intro() {
      const c = mk('canvas', 'cn-open'); scr.insertBefore(c, cur); sk = mk('button', '', 'Skip'); sk.type = 'button'; sk.onclick = () => open9 && open9.skip(); bar.prepend(sk); bar.classList.add('pre'); const name = JAC && /^Episode \d+$/.test(f.t) ? title9 : f.t;
      open9 = J.cineOpen(c, [f.se ? `${!JAC || title9.toUpperCase() === name.toUpperCase() ? '' : `${title9}  ·  `}Season ${f.se}${f.ep ? `, Episode ${f.ep}` : ''}` : 'Our film today', name], () => { open9 = null; begun = true; sk.remove(); bar.classList.remove('pre'); wake(); idle = -60; c.classList.add('gone'); setTimeout(() => c.remove(), 900); play(); }); hall.intro = open9; hall.pic = c;
    }
    const draw = () => paint(performance.now() / 1000, Math.min(1, glow + lit * .6)); hall.close = shut; hall.key = c => { if (c === 'Space') toggle(); else if (c === 'ArrowLeft') skip(-10); else if (c === 'ArrowRight') skip(10); else if (c === 'KeyF') big(); else if (c === 'KeyT') turn(); else if (c === 'Escape') { if (root.classList.contains('big')) big(); else leave(); return; } wake(); }; hall.playing = () => begun && !ended && !v.paused; hall.v = v;
    const id = setInterval(() => {
      n++; if ((begun || open9) && lit > 0 && !ended) lit = Math.max(0, lit - .07); if (ended) lit = Math.min(1, lit + .05);
      if (n % 2 === 0 && (open9 || v.readyState > 1)) { try { ox.imageSmoothingQuality = 'high'; ox.drawImage(open9 ? hall.pic : v, 0, 0, 1, 1); const [a, b, c] = ox.getImageData(0, 0, 1, 1).data; glow += ((a + b + c) / 765 - glow) * .5; root.style.setProperty('--glow', `rgba(${a},${b},${c},${begun || open9 ? .55 : 0})`); } catch (e) { /* no picture yet */ } }
      if (n % 2 === 0 && !root.classList.contains('big')) draw(); if (!v.paused && !ended) { const t = v.currentTime, q = t - lastT; if (q > 0 && q < 2) { rec.s += q; if (nice.length && begun && (niceAt -= q) <= 0) { niceAt = 270; thank(); } } lastT = t; } else lastT = v.currentTime;
      if (n % 5 === 0) { time.textContent = `${clock(v.currentTime)} / ${clock(d)}`; fill.style.width = d ? 100 * v.currentTime / d + '%' : 0; } if (n % 60 === 0 && begun && !ended) { rec.s = Math.round(rec.s); save9(); } if (++idle > 30 && (open9 || begun && !v.paused) && !ended) root.classList.remove('awake');
    }, 100); addEventListener('resize', draw); addEventListener('resize', face);
    wake(); draw(); msg.textContent = from ? `Welcome back. The film goes on at ${clock(from)}.` : 'Find your seat. The film starts now.'; if (mate) { const t = pick(SHH[mate]); setTimeout(() => hall && talk(t, mate), 700); } setTimeout(() => { if (!hall || hall.root !== root) return; if (from || V.quick || !J.cineOpen) begun = true; root.classList.add('open'); msg.hidden = true; if (from || V.quick || !J.cineOpen) return setTimeout(() => { if (hall && hall.root === root) play(); }, V.quick ? 50 : 1500); intro(); }, V.quick ? 100 : 2600);
  }
  /** The music of the game is silent from the foyer to the end of the film, and comes back outside. */
  const still = () => { const G = A.G && A.G(), p = document.querySelector('#panel.cine'); J.snd.cinema(hall ? 2 : p && p.offsetParent || G && G.place && G.place.name === 'Star Cinema' ? 1 : 0); }; V.still = still; setInterval(still, 250);
  V.close = () => { if (hall) hall.close(); }; V.playing = () => !!hall && hall.playing(); V.hall = () => hall;
  /* the world below hears no keys while the film is on */
  ['keydown', 'keyup', 'keypress'].forEach(n => window.addEventListener(n, e => { if (!hall || e.metaKey || document.querySelector('.kxr,.kxl')) return; const b = e.target.closest && e.target.closest('#cinema button'); if (b && ['Enter', 'Tab'].includes(e.key) || e.key === 'Tab') { e.stopImmediatePropagation(); return; } e.stopImmediatePropagation(); e.preventDefault(); if (n === 'keydown' && !e.repeat) hall.key(e.code); }, true));
})(window.JM);
