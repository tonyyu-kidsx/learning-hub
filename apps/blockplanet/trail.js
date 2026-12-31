'use strict';
/* What he does in his world, for Mum and Dad's page: how long, where, with whom, what he picked and which questions he knew.
 * Counts, short notes, and a log: every flight, ride and train trip (from where, to where, with whom), every place and every meal.
 * Jacob: his talks with the friends in the game are kept word by word for his parents, and the game says so under every talk. Joshua: only a one-line summary and a feeling, and the words of his meals with the skating team (the table says so).
 * One sitting (= one open page on one day) is one row on the server; it is sent again as a whole, so nothing is counted twice. */
(function (J) {
  const T = J.Trail = {}, R = Math.random, now = () => Math.round(Date.now() / 1000), day = () => new Date(Date.now() + 288e5).toISOString().slice(0, 10), mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const fresh = () => ({ v: 1, sec: 0, act: {}, at: {}, n: {}, call: {}, two: 0, tl: [], ev: [] });
  let A = {}, D = fresh(), run = '', on = day(), dirty = false, cur = null, win = {}, wn = 0, built = 0, asked = 0;
  const newRun = () => { run = 'r' + now().toString(36) + R().toString(36).slice(2, 8); }; newRun();
  T.on = a => { A = a; }; T.data = () => D;
  const add = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; dirty = true; };
  T.n = k => { add(D.n, k); if (k === 'put' || k === 'dig') built = Date.now(); };
  /** He is in the middle of building or digging: nobody talks to him until he pauses. */
  T.calm = () => Date.now() - built < 12000;
  /** Somebody called him; whether he came shows in the talks. */
  T.call = who => add(D.call, who);
  /** A little learning on the way (bits.js): t = its title, ok 1 / 0, nothing = he only saw it. */
  T.bit = o => { (D.bits = D.bits || []).push(Object.assign({ at: now() }, o)); dirty = true; };
  /** The log: k = fly / train / bus / bike / skates / kayak / at / eat, w = with whom, f and t = from and to (or the place, the food), s = seconds, m = metres. */
  T.log = o => { const x = Object.assign({ at: now() }, o); (D.log = D.log || []).push(x); if (D.log.length > 300) D.log.shift(); dirty = true; return x; };
  /** Who stands beside him: a friend, the family, or his brother in the same world. */
  const beside = () => { const G = A.G && A.G(); if (!G || !G.ents) return ''; const L = G.ents.filter(e => !e.gone && !e.dead && (J.PEOPLE[e.kind] || {}).name && (!J.PEOPLE[e.kind].folk || e.treat || e.post && !e.post.cash && ['chloe', 'saff', 'joy', 'ethan', 'gohsheen', 'steven'].includes(e.kind)) && Math.hypot(e.x - G.p.x, e.y - G.p.y, e.z - G.p.z) < 7).map(e => J.PEOPLE[e.kind].name === 'Sapph' ? 'Sapphire' : J.PEOPLE[e.kind].name), q = G.duo && G.duo.peer; if (q && Math.hypot(q.x - G.p.x, q.z - G.p.z) < 9) L.unshift(J.Duo.mate); return [...new Set(L)].slice(0, 3).join('、'); };
  T.eat = o => { if (!o.w) { const w = beside(); if (w) o = Object.assign({ w, nr: 1 }, o); } const l = D.log || [], z = l.filter(x => x.k === 'eat').pop(); if (z && z.t === o.t && z.w === o.w && !o.d && now() - z.at < 600) { z.n = (z.n || 1) + 1; dirty = true; return; } const G = A.G && A.G(), p = G && near(G, 0); T.log(Object.assign({ k: 'eat' }, p ? { pl: p } : {}, o)); };
  /** One talk of Jacob's, word by word (Joshua: only his meals with the skating team = all; the table says so): l is the living list [{ who, text }] of the talk; id ties it to the note in ev. */
  const TK = []; let pend = null; T.talk = (w, l, t, on, pre, all) => { if (!J.JAC && !all) return ''; const id = now().toString(36) + R().toString(36).slice(2, 6); TK.push({ id, at: now(), w, t: t || '', on: on || '', l, pre }); if (TK.length > 60) TK.shift(); if (!on) pend = { id, t: t || '' }; dirty = true; return id; };
  const said = () => TK.map(k => ({ id: k.id, at: k.at, w: k.w, t: k.t, on: k.on, l: [...(k.pre ? [{ who: 'x', text: k.pre }] : []), ...k.l].filter(m => m && m.text).slice(0, 90).map(m => [m.who === 'jacob' || m.who === 'joshua' ? 1 : 0, String(m.text).slice(0, 400)]) })).filter(k => k.l.length);
  /** Adventures (adv.js): did, rock, built, race = lists; lvl = the dragon's level. */
  T.adv = (k, v) => { const o = D.adv = D.adv || {}; if (k === 'lvl') o.lvl = v; else { const l = o[k] = o[k] || []; if (l.length < 60) l.push(v); } dirty = true; };
  /** A story read to Natalie at the library: name, pages, pages where a voice was heard (-1 = no microphone), said = pages whose words he really read (-1 = not checked), d = dollars, must = one of the two of the day. */
  T.read = o => { (D.read = D.read || []).push(Object.assign({ at: now() }, o)); dirty = true; };
  /** A treasure from the sky vault: t = what, c = how many, r = right at the first try (of 4), no = questions missed at first. */
  /** A film at the cinema: t = film, w = who came along, s = seconds watched, d = length, p = how far in percent, end = seen to the end. The entry grows while he watches. */
  T.tan = o => { (D.tan = D.tan || []).push(Object.assign({ at: now() }, o)); dirty = true; };
  T.church = o => { (D.church = D.church || []).push(Object.assign({ at: now() }, o)); dirty = true; };
  T.film = o => { const x = Object.assign({ at: now() }, o); (D.films = D.films || []).push(x); dirty = true; return x; }; T.touch = () => { dirty = true; };
  /** The roller coaster: w = who came along, d = dollars, s = seconds, end = ridden to the end. */
  T.ride = o => { const x = Object.assign({ at: now() }, o); (D.rides = D.rides || []).push(x); dirty = true; return x; };
  /** Portals: k = built / in / out. */
  T.gate = o => { (D.gates = D.gates || []).push(Object.assign({ at: now() }, o)); dirty = true; };
  T.vault = o => { (D.vault = D.vault || []).push(Object.assign({ at: now() }, o)); dirty = true; };
  const ev = o => { D.ev.push(o); if (D.ev.length > 220) D.ev.splice(0, D.ev.length - 220); dirty = true; };
  T.meet = o => ev(JSON.parse(JSON.stringify(o)));
  /* ---------- what he is doing, second by second ---------- */
  function kind(G) {
    if (G.sky) return J.JAC ? G.sky.who ? 'flymate' : 'fly' : 'dragon'; if (G.train) return G.train.bus ? 'bus' : 'train'; if (G.spin) return 'wheel'; if (G.toy) return 'play'; if (G.foe) return 'fight'; if (J.Mates && J.Mates.riding && J.Mates.riding()) return 'ridechloe'; if (J.Road.on()) return 'roadtalk'; if (G.ride) return G.ride; if (G.fish) return 'fish';
    if (G.bag) return 'bag'; if (Date.now() - built < 15000) return 'build'; if (J.Saff && J.Saff.active && J.Saff.active() && G.ents.some(e => e.kind === 'saff' && !e.gone)) return 'saff'; return Math.hypot(G.p.vx, G.p.vz) > .6 ? 'walk' : 'stand';
  }
  /* ---------- the log: trips and places, seen from where he is each second ---------- */
  let trip = null, stay = null, last = null; const YES = { fly: 5, train: 5, bus: 5, bike: 10, skates: 10, kayak: 10 };
  function near(G, more) { const l = G.W && G.W.town && G.W.town.places; if (!l) return ''; const p = G.p, q = l.map(o => [Math.hypot(o.x - p.x, o.z - p.z) - (o.r || 20), o.name]).sort((a, b) => a[0] - b[0])[0]; return q && q[0] <= more ? q[1] : ''; }
  function tripEnd(G) { const t = trip; trip = null; if (!t || t.s < YES[t.k]) { if (t && D.log) D.log = D.log.filter(x => x !== t.o); return; } t.o.t = near(G, 160) || undefined; dirty = true; }
  function stayEnd() { const a = stay; stay = null; if (a && a.s < 20 && D.log) D.log = D.log.filter(x => x !== a); }
  function follow(G) {
    const p = G.p, k = G.sky ? 'fly' : G.train ? G.train.bus ? 'bus' : 'train' : G.ride && YES[G.ride] ? G.ride : '', NM = { chloe: 'Chloe', saff: 'Sapphire' };
    if (trip && trip.k !== k) { if (k || ++trip.off > 3) tripEnd(G); } else if (trip) trip.off = 0;
    if (!trip && k) { stayEnd(); trip = { k, s: 0, off: 0, o: T.log({ k, s: 0, m: 0, f: last && last.pl || near(G, 160) || undefined }) }; }
    if (trip && trip.k === k) {
      const o = trip.o, w = G.sky ? NM[G.sky.who] || G.sky.who : J.Mates && J.Mates.riding && J.Mates.riding() ? 'Chloe' : J.Road.on() && J.Road.who ? J.Road.who() : ''; if (w && !(o.w || '').split(', ').includes(w)) o.w = o.w ? `${o.w}, ${w}` : w; trip.s++; o.s = trip.s; const m = last ? Math.hypot(p.x - last.x, p.z - last.z) : 0; if (m < 80) o.m = Math.round(o.m + m);
      if (G.sky) { o.h = Math.max(o.h || 0, Math.round(p.y)); const v = near(G, 10); if (v && v !== o.f && !(o.v || []).includes(v) && (o.v || []).length < 10) (o.v = o.v || []).push(v); } dirty = true;
    }
    if (!k && !trip) { const n = near(G, 4); if (stay && stay.t !== n) stayEnd(); if (n) { if (!stay) stay = T.log({ k: 'at', t: n, s: 0 }); stay.s++; dirty = true; } }
    last = { x: p.x, z: p.z, pl: k ? last && last.pl : near(G, 160) };
  }
  function flush() { const l = Object.entries(win).sort((a, b) => b[1] - a[1])[0]; if (l) { const z = D.tl[D.tl.length - 1], t = now(); if (z && z[1] === l[0] && t - z[0] - z[2] < 75) z[2] = t - z[0]; else D.tl.push([t - wn, l[0], wn]); if (D.tl.length > 300) D.tl.shift(); } win = {}; wn = 0; }
  let hand = Date.now(); ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'].forEach(n => addEventListener(n, () => { hand = Date.now(); }, { passive: true, capture: true }));
  /** '' = playing, otherwise what he is learning. */
  function study(G, veil) {
    if (!veil) return G.state === 'play' && J.Bits.asking && J.Bits.asking() ? J.JAC ? 'note' : 'sky' : ''; const p = document.querySelector('#panel'), h = p.querySelector('h2'), t = h ? h.textContent.trim() : '', has = q => !!p.querySelector(q); if (J.Cinema && J.Cinema.busy() || J.Park && J.Park.busy() || /^Lunch/.test(t)) return ''; if (J.JAC && (has('.rtext') || p.classList.contains('saff') && has('.four4'))) return 'saff'; if (J.JAC && p.classList.contains('mates') && has('.four4')) return 'friend';
    if (has('.page') || /^Natalie asks about (the story|a word)|^You taught Natalie/.test(t)) return 'read'; if (/^Natalie asks about science/.test(t) || has('.lab')) return 'lab'; if (/^Natalie asks/.test(t)) return 'ask';
    if (/^Ms Tan|^Listen and find|^Match the words|^Spell/.test(t) && has('.wboard, .qs, .four, .four4, input')) return 'tan'; if (p.classList.contains('sunday') && has('.four4')) return 'church'; if (has('.vhead') && has('.four4')) return 'vault'; if (has('.art') || t === 'Pinyin' || p.classList.contains('cash') && has('.four4')) return 'job'; return has('.four4, .four, .opts, .qs input') ? 'word' : '';
  }
  T.study = () => { const G = A.G && A.G(); return G ? study(G, !document.querySelector('#veil').hidden) : ''; };
  function second() {
    if (day() !== on) { close(); on = day(); D = fresh(); newRun(); win = {}; wn = 0; TK.length = 0; trip = stay = null; } const G = A.G && A.G(); if (!G || document.hidden) return; const veil = !document.querySelector('#veil').hidden; if (veil || G.state === 'play') follow(G);
    if (cur) { if (veil) { cur.s++; cur.seen = Date.now(); } else if (Date.now() - cur.seen > 20000) close(); }
    /* Learning is not play, for both boys. It is counted by itself, and only while he is really there. */
    const st = study(G, veil); if (st) { if (Date.now() - hand < (st === 'read' || st === 'job' || st === 'saff' ? 24e4 : 12e4)) { D.lrn = D.lrn || {}; add(D.lrn, st); } return; }
    if (veil && !cur || G.state !== 'play' && !veil) return; const k = veil ? 'talk' : kind(G); D.sec++; add(D.act, k); win[k] = (win[k] || 0) + 1; if (++wn >= 30) flush(); if (G.duo && G.duo.peer) D.two++; if (!veil && G.place && G.place.name && Math.hypot(G.place.x - G.p.x, G.place.z - G.p.z) < (G.place.r || 20) + 4) add(D.at, G.place.name);
  }
  setInterval(second, 1000);
  /* ---------- talks, questions and choices: read from the panels, so that new people are noted too ---------- */
  const DO = [[/^Natalie asks/, 'Natalie'], [/^(The magnet table|The water tank|Living or not\?|The light table)$/, 'Science Centre'], [/^(Workplace|My money|Brick Corner|Furniture shop|Hawker centre|Yoshinoya|Saizeriya|Golden Prata House|Harbour Seafood|Kampong Sweets|Service Corner|Carousel|Splash River|Bumper cars|Dino Dig|River cruise|Night safari|Trishaw ride|Photo booth|Weapon Shop|Kitten Corner|Dragon Den|Star Cinema|Universal Studio|Mount Faber Cable Car|Singapore Flyer)$/, ''], [/^You taught Natalie/, 'Natalie'], [/^You protected Natalie/, 'Natalie'], [/^Praying together/, 'Sapphire'], [/^Lunch with your friends/, 'Church friends'], [/^Mighty Burger|^(Rice|Drinks|Market) stall|^Bakery|^Minimart|^Bookshop/, ''], [/^Bible$/, ''], [/^Listen and find|^Match the words|^Spell/, 'words'], [/needs help$|^Thank you! –/, 'job'], [/^Your own dragon/, '']], ALIAS = { Sapph: 'Sapphire' };
  const people = () => new Set([...Object.values(J.PEOPLE || {}).map(p => p.name), 'Natalie', 'Chloe', 'Teacher Yiling', 'Goh Sheen', 'Joy', 'Anson', 'Church friend', 'Sapphire', 'Sapph']);
  let names = null; const who = p => { if (p.classList.contains('swp')) return null; /* swift.js notes its own talks */ const h = p.querySelector('h2'), t = h ? h.textContent.trim() : ''; if (p.classList.contains('saff')) return ['Sapphire', /^Sapph/.test(t) ? '' : t]; const d = DO.find(r => r[0].test(t)); if (d) return [d[1] === 'job' ? t.replace(/ needs help$|^Thank you! – /, '') : d[1] === 'words' ? 'Word game' : d[1] || t, d[1] ? t : '']; names = names || people(); return names.has(t) ? [ALIAS[t] || t, ''] : null; };
  function close() { const c = cur; cur = null; if (!c) return; delete c.seen; delete c.miss; if (!c.a && !c.q && c.x && !c.c.length) c.skip = 1; delete c.x; if (!c.c.length) delete c.c; if (!c.t) delete c.t; ev(c); }
  function open(w, t) { const quiz = x => /^Natalie asks|^You taught/.test(x || ''); if (cur && cur.w === w && (cur.t === t || (!t || !cur.t) && (w !== 'Natalie' || quiz(t) === quiz(cur.t) || !cur.a && !cur.q))) { if (t) cur.t = t; cur.seen = Date.now(); return; } close(); cur = { at: now(), w, t, s: 0, a: 0, q: 0, r: 0, c: [], x: 0, miss: false, seen: Date.now() }; dirty = true; }
  T.panel = p => { setTimeout(() => { if (!p.isConnected) return; const l = who(p), k = pend; pend = null; if (l) { if (k && cur && cur.id) close(); open(l[0], k && k.t || l[1]); if (k && cur) cur.id = k.id; } if (p.querySelector('.log') && !p.querySelector('.seenby')) { const n = mk('p', 'seenby', J.JAC ? 'Mum and Dad can read this talk.' : 'Mum and Dad can see a short summary of this talk, not your exact words.'); p.querySelector('.log').after(n); } }, 0); };
  const LEAVE = /^(Later|Skip|Bye|In five minutes|Another day|Stop$|I will think)/;
  addEventListener('DOMContentLoaded', () => { const P = document.querySelector('#panel'); if (P) P.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !cur) return; const t = b.textContent.trim().slice(0, 60), c = cur; if (b.closest('.chips')) { c.c.push(t); if (c.c.length > 8) c.c.shift(); dirty = true; return; }
    const f = b.closest('.four4, .four'); if (!f) { if (b.closest('.acts') && LEAVE.test(t)) c.x++; return; } const was = b.matches('.yes, .ok'); if (/^Lunch/.test(c.t || '')) { if (!c.c.length) c.c.push(t); return; }
    setTimeout(() => { if (was) return; if (b.matches('.yes, .ok')) { c.q++; if (!c.miss) c.r++; c.miss = false; dirty = true; } else if (b.disabled) c.miss = true; }, 0);
  }, true); });
  /** The friend's answer brings a feeling and a one-line summary of the talk. */
  if (window.KX && KX.gameFriend) { const ask = KX.gameFriend; KX.gameFriend = async (i, o) => { if (i && i.topic && cur && cur.t !== i.topic) { if (cur.a) { const w = cur.w; close(); open(w, i.topic); } else cur.t = i.topic; } const c = cur; if (c) { c.a++; dirty = true; } const r = await ask.call(KX, i, o); if (c && r) { if (r.mood) c.m = r.mood; if (r.gist) c.g = String(r.gist).slice(0, 90); if (r.care) c.care = 1; dirty = true; } return r; }; }
  /* ---------- saving ---------- */
  T.send = async () => { if (!dirty || D.sec < 20 || !KX.gameTrail) return; dirty = false; const o = JSON.parse(JSON.stringify(D)); if (cur) { const c = Object.assign({}, cur); delete c.seen; delete c.miss; delete c.x; o.ev.push(c); } if (TK.length) o.talks = said(); try { await KX.gameTrail(run, o); } catch (e) { dirty = true; } };
  setInterval(() => T.send(), 45000); document.addEventListener('visibilitychange', () => { if (document.hidden) T.send(); }); T.end = () => { const G = A.G && A.G(); if (G) { if (trip) tripEnd(G); stayEnd(); } last = null; close(); flush(); return T.send(); };
  /* ---------- before he leaves: two taps, what was best and how he feels ---------- */
  const NICE = { build: 'Building', walk: 'Exploring', bike: 'Riding my bike', ridechloe: 'Riding with Chloe', skates: 'Skating', dragon: 'Flying my dragon', fly: 'Flying', flymate: 'Flying with a friend', train: 'The train', bus: 'The bus', play: 'The playground', wheel: 'The big wheel', fish: 'Fishing', roadtalk: 'Going along with a friend', fight: 'Being brave', kayak: 'The kayak' },
    FEEL = [['happy', '😄', 'Happy'], ['calm', '🙂', 'Calm'], ['proud', '💪', 'Proud'], ['tired', '😴', 'Tired'], ['worried', '😟', 'Worried'], ['sad', '😢', 'Sad'], ['angry', '😠', 'Angry']];
  T.bye = then => {
    const K = KX.key('bp-bye'), o = KX.ls.get(K, {}) || {}, n = o.day === day() ? o.n : 0; if (D.sec < 300 || n >= 3 || Date.now() - asked < 12e5) { T.end(); return then(); } asked = Date.now(); close();
    const did = Object.entries(D.act).filter(([k]) => NICE[k]).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k]) => NICE[k]), met = {}; D.ev.forEach(e => { if (e.w && (e.a || e.q)) met[e.w] = (met[e.w] || 0) + e.s; }); const ppl = Object.entries(met).filter(([w]) => w !== 'Word game').sort((a, b) => b[1] - a[1]).slice(0, 3).map(([w]) => `Talking with ${w}`), list = [...new Set([...did, ...ppl, 'Something else'])];
    let best = ''; const go = f => { ev({ at: now(), w: 'bye', best, feel: f || '' }); KX.ls.set(K, { day: day(), n: n + 1 }); T.end(); then(); }, p = A.panel('<h2>Before you go</h2><p class="say">What did you like best today?</p><div class="chips byes"></div><p class="seenby">Mum and Dad can see your two answers.</p>', [['Skip', '', () => go('')]], () => go('')), box = p.querySelector('.byes'), say = p.querySelector('.say'); p.classList.add('wide', 'chat7');
    const feel = () => { say.textContent = 'And how do you feel now?'; box.textContent = ''; FEEL.forEach(([k, i, t]) => { const b = mk('button', '', `${i} ${t}`); b.type = 'button'; b.onclick = () => { if (!['worried', 'sad', 'angry'].includes(k)) return go(k); say.textContent = 'Thank you for telling me. It gets lighter when you share it. Tell Mum or Dad about it today, just one sentence is enough.'; box.textContent = ''; const a = p.querySelector('.acts'); a.textContent = ''; const c = mk('button', 'b gold', 'Okay'); c.onclick = () => go(k); a.append(c); c.focus(); }; box.append(b); }); };
    list.forEach(t => { const b = mk('button', '', t); b.type = 'button'; b.onclick = () => { best = t; feel(); }; box.append(b); });
  };
})(window.JM);
