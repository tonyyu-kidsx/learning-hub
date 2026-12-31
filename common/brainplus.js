'use strict';
/* Shared by the two right-brain apps (rightbrain: the younger children, rbteen: Jacob).
 * 1. The coach: explains each exercise in three steps with a recorded voice, gives the technique, helps after mistakes (sentences: brainlines.js).
 * 2. Five exercises of our own, after well-known ways to train memory and imagery: linking pictures into a film, a walk through a house (method of loci),
 *    dot cards at a glance, reading groups of words, and a path followed in the mind.
 * An exercise: start(stage, kit). kit = { after(ms, fn), L (level, ok(), no()), kid, good(), bad() }. It runs until the clock of the app stops it. */
window.KXBrain = (function () {
  const mk = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const rand = n => Math.floor(Math.random() * n), one = a => a[rand(a.length)];
  const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ROOT = new URL('../', document.querySelector('script[src*="common/brainplus.js"]').src).href, VOICE = 'https://tonyyu-kidsx.github.io/learning-hub-horrible1/';

  const css = `.bp{--b-card:#fffdf7;--b-line:#d9cfb8;--b-ink:#1f2a44;--b-soft:#5a6278;--b-hot:#e4572e;--b-ok:#2c8558;--b-gold:#f2b134;color:var(--b-ink);width:100%;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center}
.bp.nt{--b-card:#1c2027;--b-line:#4a505a;--b-ink:#f6efe2;--b-soft:#b4b8bf;--b-ok:#7fc8a0;--b-gold:#f2b134}
.bp-l{font-size:17px;font-weight:600;color:var(--b-soft)}.bp-q{font-size:clamp(20px,2.6vw,27px);font-weight:700;min-height:1.4em;text-wrap:balance;margin:0}.bp-f{order:0;min-height:26px;margin:-8px 0 -4px;font-size:19px;font-weight:700}.bp-f.ok{color:var(--b-ok)}.bp-f.no{color:var(--b-hot)}
.bp-pic{width:min(300px,70vw,40vh);aspect-ratio:1;background:var(--b-card);border:2px solid var(--b-line);border-radius:12px;padding:26px;animation:bpin .3s ease-out}.bp-pic svg{width:100%;height:100%;display:block}@keyframes bpin{from{opacity:0;transform:scale(.86)}}
.bp-film{display:flex;gap:18px;align-items:center;justify-content:center}.bp-film .bp-pic+.bp-pic{animation-delay:.15s}.bp-film.two .bp-pic{width:min(230px,42vw,34vh)}
.bp-g{display:grid;grid-template-columns:repeat(var(--c),minmax(0,112px));gap:10px;justify-content:center}.bp-g button{aspect-ratio:1;background:var(--b-card);border:2px solid var(--b-line);border-radius:10px;padding:12px;position:relative;color:var(--b-ink);cursor:pointer}.bp-g button:hover{border-color:var(--b-gold)}.bp-g button svg{width:100%;height:100%;display:block}.bp-g button.on{border-color:var(--b-ok);opacity:.62}.bp-g button.no{border-color:var(--b-hot);background:#f7c9bb}.bp-g em{position:absolute;right:6px;top:4px;font-family:inherit;font-weight:800;font-size:17px;line-height:1.3;font-style:normal;background:var(--b-ok);color:#fff;border-radius:50%;width:24px;height:24px}
.bp-row{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}.bp-row span{width:58px;height:58px;background:var(--b-card);border:2px solid var(--b-line);border-radius:8px;padding:6px}.bp-row span.bad{border-color:var(--b-hot)}.bp-row svg{width:100%;height:100%}
.bp-h{width:min(860px,96%,calc((100vh - 520px)*2.4));min-width:min(520px,96%);display:grid;grid-template-columns:repeat(5,1fr);gap:5px;padding:5px;background:#7a5a44;border-radius:4px;position:relative;margin-top:44px}.bp-h:before{content:"";position:absolute;left:-3%;right:-3%;bottom:100%;height:44px;background:#b1452a;clip-path:polygon(12% 0,88% 0,100% 100%,0 100%)}
.bp-rm{position:relative;aspect-ratio:1/1.02;background:#f3e3c4;overflow:hidden;border:3px solid transparent}.bp-rm:nth-child(3n+2){background:#d5e6e2}.bp-rm:nth-child(3n){background:#f0d3c6}.bp-rm>svg{position:absolute;inset:0;width:100%;height:100%}.bp-rm small{position:absolute;left:4px;top:3px;font-size:14px;font-weight:700;color:#4a3626}.bp-rm i{position:absolute;left:29%;top:22%;width:46%;height:46%;z-index:2;animation:bpin .3s}.bp-rm i svg{width:100%;height:100%;filter:drop-shadow(0 2px 0 rgba(0,0,0,.25))}.bp-rm.off{filter:grayscale(1) brightness(.62)}.bp-rm.on{border-color:var(--b-hot)}.bp-rm.good{border-color:#2c8558}.bp-rm b{position:absolute;inset:0;display:grid;place-items:center;font-size:44px;color:#e4572e;text-shadow:0 0 6px #fff}
.bp-g.s{grid-template-columns:repeat(4,minmax(0,96px))}.bp-d{display:flex;gap:18px;align-items:center;justify-content:center;min-height:min(300px,36vh);font-size:44px;font-weight:800}.bp-d>div{width:min(300px,36vh,80vw);aspect-ratio:1;background:#fff;border:2px solid var(--b-line);border-radius:12px;position:relative}.bp-d.two>div{width:min(260px,34vh,42vw)}.bp-d u{position:absolute;width:8.500%;height:8.500%;border-radius:50%;background:#e4572e;transform:translate(-50%,-50%)}
.bp-n{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}.bp-n button{min-width:92px;min-height:66px;padding:8px 18px;border-radius:10px;border:2px solid var(--b-line);background:var(--b-card);color:var(--b-ink);font-family:inherit;font-weight:700;font-size:26px;line-height:1.2;font-family:inherit;cursor:pointer}.bp-n.w button{font-size:19px;min-height:58px}.bp-n button:hover{border-color:var(--b-gold)}.bp-n .ok{border-color:var(--b-ok);background:var(--b-ok);color:#0d1f16}.bp-n .no{border-color:var(--b-hot);color:var(--b-hot)}
.bp-r{min-height:210px;display:grid;place-items:center;font-size:clamp(30px,5vw,58px);font-weight:700;line-height:1.2;width:min(900px,94%);text-wrap:balance;position:relative}
.bp-m{position:relative;display:grid;grid-template-columns:repeat(var(--n),1fr);width:min(430px,86vw,44vh);gap:4px}.bp-m button{aspect-ratio:1;border:0;border-radius:6px;background:var(--b-card);box-shadow:inset 0 0 0 2px var(--b-line);padding:0;color:#fff;font-family:inherit;font-weight:800;font-size:18px;line-height:1;cursor:pointer}.bp-m.dim button{background:#12151a;box-shadow:inset 0 0 0 1px #23272e}.bp-m .st{background:var(--b-gold)!important}.bp-m .path{background:#6f9fc9}.bp-m .end{background:var(--b-ok)!important}.bp-m .miss{background:var(--b-hot)!important}.bp-m.dim .st{background:#12151a!important}
.bp-w{height:1.5em;font-size:clamp(34px,6vw,60px);font-weight:800;display:flex;align-items:center;gap:16px;justify-content:center}.bp-w svg{width:1em;height:1em}
.bpc{display:flex;align-items:center;gap:14px;width:min(860px,calc(100% - 24px));margin:14px auto 0;padding:6px 16px 6px 6px;border-radius:14px;background:#fffdf7;color:#1f2a44;border:2px solid #d9cfb8;min-height:62px;box-sizing:border-box}.bpc .av{width:50px;flex:none;border-radius:12px}.bpc b{display:block;font-size:15px;color:#5a6278}.bpc span{font-size:17.500px;font-weight:600;line-height:1.35}.bpc.nt{background:#1c2027;color:#f6efe2;border-color:#2f343c}.bpc.nt b{color:#b4b8bf}
.bpi{display:grid;grid-template-columns:150px 1fr;gap:6px 22px;align-items:start;text-align:left;margin:6px 0 18px}.bpi .av{width:150px;grid-row:1/4}.bpi h3{margin:0;font-size:20px}.bpi ol{margin:4px 0 0;padding:0;list-style:none;display:grid;gap:7px}.bpi li{display:grid;grid-template-columns:32px 1fr;gap:10px;font-size:19px;line-height:1.35;align-items:start}.bpi li i{font-family:inherit;font-weight:800;font-size:17px;line-height:30px;font-style:normal;text-align:center;width:30px;height:30px;border-radius:50%;background:#e4572e;color:#fff}.bpi p{margin:6px 0 0!important;font-size:17.500px!important;padding:9px 13px;border-radius:10px;background:rgba(242,177,52,.2)}
@media(max-width:640px){.bpi{grid-template-columns:84px 1fr;gap:6px 14px}.bpi .av{width:84px;grid-row:1}.bpi h3{align-self:center}.bpi ol,.bpi p{grid-column:1/3}.bp-h{grid-template-columns:repeat(5,1fr);gap:3px}.bp-rm small{font-size:10px}.bp-g{--c:4!important}.bpc span{font-size:16px}}@media(prefers-reduced-motion:reduce){.bp *{animation:none!important}}`;
  document.head.append(Object.assign(mk('style'), { textContent: css }));

  /* ================= the coach ================= */
  const QUIET = { nback: 1, anzan: 1, schulte: 1, flash: 1, movie: 1, breathe: 1, imagine: 1, reader: 1 };   // here a voice in the middle would disturb: words on the screen only
  /** who = jill | xigua, name = what the child calls the coach, on() = voice allowed */
  function Coach({ who, name, on, dark }) {
    const T = (window.KXBrainLines || {})[who] || { g: {}, gen: {} }; let au = null, tk = 0, strip = null, lastAt = 0, streak = 0, miss = 0, id = '', cast = null;
    const ready = () => cast = cast || new Promise((ok, no) => { if (window.CAST) return ok(); if (who === 'xigua') window.CH_XI = 1; const l = mk('link'); l.rel = 'stylesheet'; l.href = ROOT + 'apps/chess/cast.css'; const s = mk('script'); s.src = ROOT + 'apps/chess/cast.js'; s.onload = ok; s.onerror = no; document.head.append(l, s); });
    const face = (box, pose, mood) => ready().then(() => { if (box.isConnected || box.parentNode) { const o = box.querySelector('.av'); if (o) o.remove(); box.prepend(CAST.jill(pose, mood)); } }).catch(() => 0), talk = v => document.querySelectorAll('.bpc .jill,.bpi .jill').forEach(a => a.classList.toggle('talk', v));
    const stop = () => { tk++; if (au) au.pause(); talk(false); };
    function play(ids, end, force) { ids = ids.filter(Boolean);   // '' = not recorded
      stop(); const my = tk, fin = () => { talk(false); if (my === tk && end) end(); }; if (!(force || on()) || KX.quiet && KX.quiet()) return setTimeout(fin, 0);
      const go = i => { if (my !== tk) return; if (i >= ids.length) return fin(); au = au || new Audio(); au.onended = () => { talk(false); setTimeout(() => go(i + 1), 280); }; au.onerror = () => go(i + 1); au.src = `${VOICE}${who}/${ids[i].slice(0, 2)}/${ids[i]}.m4a`; talk(true); const p = au.play(); if (p) p.catch(e => { if (e && e.name === 'NotAllowedError') fin(); }); }; go(0);
    }
    const put = (t, pose, mood) => { if (!strip) return; strip.querySelector('span').textContent = t; if (window.CAST) face(strip, pose, mood); };
    return {
      stop, has: g => !!T.g[g], text: g => { const o = T.g[g]; return o && !o.how[0] ? [...o.how[1], ...(o.tip ? [o.tip[1]] : [])].join(' ') : ''; },
      /** The steps and the technique, for the page before the exercise. */
      intro(g) { const o = T.g[g], b = mk('div', 'bpi'); if (!o) return b; const h = mk('h3'); h.textContent = name; const ol = mk('ol'); o.how[1].forEach((t, i) => { const li = mk('li'); li.append(mk('i', '', i + 1), document.createTextNode(t)); ol.append(li); }); b.append(h, ol); if (o.tip) { const p = mk('p'); p.append(mk('b', '', 'Tip: '), o.tip[1]); b.append(p); } face(b, 'point', 'smile'); return b; },
      how(g, end, force) { const o = T.g[g]; if (!o) return end && end(); play([o.how[0], ...(o.tip ? [o.tip[0]] : [])], end, force); },
      /** The strip under the exercise. */
      begin(g, box) { stop(); id = g; streak = miss = 0; lastAt = 0; const o = T.g[g]; if (!o) { strip = null; return; } strip = mk('div', 'bpc' + (dark ? ' nt' : '')); strip.setAttribute('role', 'status'); const d = mk('div'), n = mk('b'); n.textContent = name; d.append(n, mk('span')); strip.append(d); box.insertBefore(strip, box.querySelector('.stage')); put((o.tip || o.how)[1] + '', 'point', 'smile'); face(strip, 'point', 'smile'); },
      /** right / wrong / a new level */
      heard(k) {
        const o = T.g[id]; if (!o || !strip) return; let l = null, m = ['point', 'smile']; if (k === 'no') { streak = 0; if (++miss >= 2 && o.hard) { miss = 0; l = o.hard; m = ['think', 'flat']; } } else { miss = 0; if (k === 'up') { l = one(T.gen.up); m = ['cheer', 'grin']; } else if (++streak % 4 === 0) { l = one(T.gen.good); m = ['wave', 'grin']; } }
        if (!l) return; put(l[1], ...m); if (!QUIET[id] && Date.now() - lastAt > 12000) { lastAt = Date.now(); play([l[0]]); }
      },
      /** One spoken sentence of a kind (Mind Movie: he cannot read it with covered eyes). */
      tell(k, end) { const l = one(T.gen[k] || [['', '']]); if (l[0]) play([l[0]], end); else if (end) end(); },
      /** After the exercise: one sentence for the card. */
      end(ok) { strip = null; const l = one(T.gen[ok ? 'pass' : 'fail'] || [['', '']]); if (l[0]) play([l[0]]); return l[1]; },
    };
  }

  /* ================= the exercises ================= */
  const pic = n => KXArt.pic(n, { label: n }), frame = (stage, kit, q) => { stage.innerHTML = ''; const b = mk('div', 'bp' + (kit.kid ? '' : ' nt')); b.append(mk('div', 'bp-l', `Level ${kit.L.level}`), mk('p', 'bp-q', q), mk('div', 'bp-f'), mk('div', 'bp-a')); b.children[3].style.cssText = 'width:100%;display:flex;flex-direction:column;align-items:center;gap:14px'; b.children[2].setAttribute('role', 'status'); stage.append(b); return { b, q: t => { b.children[1].textContent = t; }, a: b.children[3], f: (t, ok) => { b.children[2].textContent = t; b.children[2].className = 'bp-f ' + (ok ? 'ok' : 'no'); } }; };
  const close = (kit, ok) => { const r = ok ? kit.L.ok() : kit.L.no(); if (ok) kit.good(); else kit.bad(); return r === 'up' ? ` Level ${kit.L.level}!` : ''; };
  const G = {};

  /* Pictures one after another, joined into one silly film; then tapped in the same order. */
  const LINK = ['The {a} jumps on the {b}!', 'The {a} swallows the {b}!', 'A giant {b} falls out of the {a}!', 'The {a} dances with the {b}!', 'The {a} paints the {b} pink!', 'The {b} chases the {a}!', 'The {a} hides inside the {b}!', 'The {b} grows out of the {a}!', 'The {a} flies away with the {b}!'];
  G.chain = (stage, kit) => {
    const round = () => {
      const lv = kit.L.level, n = Math.min(12, (kit.kid ? 2 : 4) + lv), list = mix(KXArt.NAMES).slice(0, n + (lv > 2 ? 3 : 2)), film = list.slice(0, n), F = frame(stage, kit, 'Watch, and make a silly film'), t = Math.max(1700, (kit.kid ? 3900 : 3200) - lv * 130), help = lv <= (kit.kid ? 8 : 5), w = mix(LINK);
      const show = i => {
        if (i >= n) return ask(); const box = mk('div', 'bp-film' + (i ? ' two' : '')); if (i) box.append(mk('div', 'bp-pic', pic(film[i - 1]))); box.append(mk('div', 'bp-pic', pic(film[i]))); F.a.replaceChildren(box);
        F.q(!i ? `Your film starts with the ${film[0]}` : help ? w[i % w.length].replace('{a}', film[i - 1]).replace('{b}', film[i]) : `What does the ${film[i - 1]} do with the ${film[i]}?`); kit.after(t, () => show(i + 1));
      };
      const ask = () => {
        let k = 0, wrong = 0, over = false; F.q('Play your film again: tap the pictures in order'); const g = mk('div', 'bp-g'); g.style.setProperty('--c', list.length > 10 ? 5 : list.length === 5 ? 5 : list.length === 6 ? 3 : 4);
        mix(list).forEach(x => { const b = mk('button', '', pic(x)); b.type = 'button'; b.onclick = () => { if (over || b.classList.contains('on')) return; if (x === film[k]) { b.classList.add('on'); b.append(mk('em', '', ++k)); if (k === n) end(true); } else { wrong++; b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 500); if (wrong > (n > 6 ? 1 : 0)) end(false); else F.f('Not that one. One more chance.', false); } }; g.append(b); }); F.a.replaceChildren(g);
        const end = ok => { over = true; const up = close(kit, ok); F.f(ok ? `All ${n} in order!${up}` : `This was the film. You had ${k} of ${n}.`, ok); const r = mk('div', 'bp-row'); film.forEach((x, i) => r.append(mk('span', !ok && i === k ? 'bad' : '', pic(x)))); F.a.append(r); kit.after(ok ? 1900 : 3600, round); };
      };
      show(0);
    }; round();
  };

  /* A walk through a house: one thing in every room (method of loci). */
  const f = (d, c) => `<path d="${d}" fill="${c}"/>`, ROOMS = [
    ['Door', f('M34 40h32v62H34z', '#8a4b2c') + f('M58 70h5v5h-5z', '#f2b134')], ['Stairs', f('M10 102V88h20V76h20V64h20V52h22v50z', '#9a7350')], ['Kitchen', f('M6 72h88v30H6z', '#c9b393') + f('M12 66h26v6H12zM60 58h22v14H60z', '#5b6770') + f('M64 80h20v16H64z', '#3d464d')], ['Sofa', f('M10 66h80v26H10zM6 74h12v24H6zM82 74h12v24H82z', '#3a7ca5') + f('M20 76h60v12H20z', '#6fa8cc')], ['Window', f('M22 26h56v54H22z', '#fff') + f('M26 30h22v22H26zM52 30h22v22H52zM26 56h22v20H26zM52 56h22v20H52z', '#8cc7dc')],
    ['Bed', f('M8 74h84v18H8z', '#7a5a9c') + f('M8 56h8v44H8z', '#6b4a2f') + f('M18 64h24v12H18z', '#fff')], ['Bath', f('M10 68h80c0 22-10 28-20 28H30c-10 0-20-6-20-28z', '#fff') + f('M10 66h80v5H10z', '#9fb6bf') + f('M78 46h4v20h-4zM68 46h14v4H68z', '#7d8a90')], ['Desk', f('M10 72h80v6H10zM14 78h6v24h-6zM80 78h6v24h-6z', '#8a5a34') + f('M40 88h22v5H40zM48 93h5v9h-5z', '#3d464d')], ['Shelf', f('M16 24h6v78h-6zM78 24h6v78h-6zM16 24h68v5H16zM16 72h68v5H16zM16 97h68v5H16z', '#8a5a34') + f('M26 80h6v17h-6zM34 78h6v19h-6zM42 82h6v15h-6z', '#b1452a')], ['Balcony', f('M0 0h100v70H0z', '#bfe3ea') + f('M4 74h92v4H4zM8 78h4v24H8zM24 78h4v24h-4zM40 78h4v24h-4zM56 78h4v24h-4zM72 78h4v24h-4zM88 78h4v24h-4z', '#5b6770')]];
  G.palace = G.house = (stage, kit) => {
    const round = () => {
      const lv = kit.L.level, n = Math.min(10, (kit.kid ? 2 : 4) + lv), things = mix(KXArt.NAMES.filter(x => x !== 'house')).slice(0, n), F = frame(stage, kit, 'Walk through the house'), t = Math.max(1500, (kit.kid ? 3600 : 3000) - lv * 130), h = mk('div', 'bp-h'), R = ROOMS.map(([name, art], i) => { const r = mk('div', 'bp-rm' + (i < n ? '' : ' off'), `<svg viewBox="0 0 100 104" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${art}</svg><small>${name}</small>`); h.append(r); return r; }), low = i => ['at the door', 'on the stairs', 'in the kitchen', 'on the sofa', 'at the window', 'on the bed', 'in the bath', 'at the desk', 'on the shelf', 'on the balcony'][i]; F.a.append(h);
      const show = i => { R.forEach(r => { r.classList.remove('on'); const o = r.querySelector('i'); if (o) o.remove(); }); if (i >= n) { F.q('Now walk back…'); return kit.after(900, () => ask(mix([...Array(n).keys()]).slice(0, 6), 0, 0)); } R[i].classList.add('on'); R[i].append(mk('i', '', pic(things[i]))); F.q(`${i + 1}. The ${things[i]} is ${low(i)}. What does it do there?`); kit.after(t, () => show(i + 1)); };
      const ask = (L, k, bad) => {
        if (k >= L.length) { const ok = bad <= (L.length > 4 ? 1 : 0), up = close(kit, ok); R.forEach((r, i) => { r.classList.remove('on'); if (i < n) r.append(mk('i', '', pic(things[i]))); }); F.a.querySelectorAll('.bp-g').forEach(e => e.remove()); F.q('Your walk'); F.f(ok ? `${L.length - bad} of ${L.length} found!${up}` : `${L.length - bad} of ${L.length}. Look at the whole walk once more.`, ok); return kit.after(ok ? 2000 : 3800, round); }
        const at = L[k], o = mix([things[at], ...mix([...things, ...KXArt.NAMES.filter(x => x !== 'house')].filter((x, i, a) => x !== things[at] && a.indexOf(x) === i).slice(0, 7)).slice(0, 3)]), g = mk('div', 'bp-g s'); let over = false; R.forEach(r => r.classList.remove('on')); R[at].classList.add('on'); const qm = mk('b', '', '?'); R[at].append(qm); F.q(`What did you leave ${low(at)}?`); F.f('', true);
        o.forEach(x => { const b = mk('button', '', pic(x)); b.type = 'button'; b.onclick = () => { if (over) return; over = true; const ok = x === things[at]; b.classList.add(ok ? 'on' : 'no'); qm.remove(); const i = mk('i', '', pic(things[at])); R[at].append(i); if (!ok) F.f(`It was the ${things[at]}.`, false); kit.after(ok ? 550 : 1500, () => { i.remove(); g.remove(); ask(L, k + 1, bad + !ok); }); }; g.append(b); }); F.a.append(g);
      }; show(0);
    }; round();
  };

  /* Dot cards: how many, at one glance; later two cards together. */
  G.dots = (stage, kit) => {
    const COL = ['#e4572e', '#2f6fb5', '#2c8558', '#a46a00', '#7a4bb0', '#1f7a80'], card = n => { const c = [], d = mk('div'); for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) c.push([x, y]); const cx = 1 + rand(5), cy = 1 + rand(5), p = (rand(2) ? mix(c) : c.sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy))).slice(0, n); p.sort((a, b) => a[1] - b[1] || a[0] - b[0]).forEach(([x, y]) => { const u = mk('u'); u.style.left = 11 + x * 13 + rand(3) - 1 + '%'; u.style.top = 11 + y * 13 + rand(3) - 1 + '%'; d.append(u); }); return d; };
    const round = () => {
      const lv = kit.L.level, two = lv >= 5 && rand(2), top = Math.min(40, 4 + lv * 3), a = two ? 2 + rand(Math.max(3, top / 2 | 0)) : Math.max(2, Math.ceil(top * .45)) + rand(Math.ceil(top * .55)), b = two ? 2 + rand(Math.max(3, top / 2 | 0)) : 0, sum = a + b, F = frame(stage, kit, 'Ready? Look at the whole card'), box = mk('div', 'bp-d' + (two ? ' two' : '')), step = sum > 20 ? 3 : sum > 12 ? 2 : 1, s = new Set([sum]); while (s.size < 4) { const v = sum + step * (rand(7) - 3); if (v > 0) s.add(v); }
      F.a.append(box); kit.after(1000, () => {
        const c1 = card(a), c2 = two ? card(b) : null; box.append(c1, ...(two ? ['+', c2] : [])); kit.after(Math.max(420, (two ? 1700 : 1150) - lv * 60), () => {
          [c1, c2].forEach(c => c && c.querySelectorAll('u').forEach(u => { u.style.display = 'none'; })); F.q(two ? 'How many dots on both cards together?' : 'How many dots?'); const nb = mk('div', 'bp-n'); let over = false;
          [...s].sort((x, y) => x - y).forEach(v => { const e = mk('button', '', v); e.type = 'button'; e.onclick = () => { if (over) return; over = true; const ok = v === sum, up = close(kit, ok); [...nb.children].forEach(q => { if (+q.textContent === sum) q.classList.add('ok'); }); if (!ok) e.classList.add('no'); let k = 0; [c1, c2].forEach(c => { if (!c) return; k = Math.ceil(k / 5) * 5; c.querySelectorAll('u').forEach(u => { u.style.display = ''; u.style.background = COL[(k++ / 5 | 0) % 6]; }); }); F.f((ok ? `Yes, ${sum}!` : `There were ${two ? `${a} + ${b} = ` : ''}${sum}.`) + (sum > 5 ? ' Each colour is a group of five.' : '') + up, ok); kit.after(ok ? 1700 : 3200, round); }; nb.append(e); }); F.a.append(nb);
        });
      });
    }; round();
  };

  /* Groups of words flash by; then questions about the scene. */
  const WHO = ['Maya', 'Leon', 'Ravi', 'Nora', 'Felix', 'Tessa', 'Omar', 'Ivy', 'Hugo', 'Lena'], COLR = ['red', 'blue', 'green', 'yellow', 'black', 'white', 'purple', 'orange'], OBJ = ['key', 'umbrella', 'notebook', 'lamp', 'jacket', 'suitcase', 'camera', 'racket', 'scarf', 'helmet', 'letter', 'guitar'], PLACE = ['under the old bridge', 'behind the library', 'on the kitchen table', 'inside the bus', 'near the swimming pool', 'at the train station', 'next to the piano', 'on the top shelf', 'beside the lift', 'in the garden shed'], VERB = ['left', 'found', 'hid', 'dropped', 'forgot', 'repaired'], TIME = ['before breakfast', 'late at night', 'during the storm', 'after the match', 'on a quiet Sunday', 'just before noon'], FILL = [['The street', 'was almost empty,', 'and nobody', 'said a word.'], ['It began to rain,', 'and the wind', 'turned cold.'], ['Somewhere', 'a dog barked', 'three times.'], ['The clock', 'on the tower', 'had stopped.']];
  G.reader = (stage, kit) => {
    const round = () => {
      const lv = kit.L.level, n = Math.min(5, 2 + Math.floor(lv / 3)), W = mix(WHO), O = mix(OBJ), C = mix(COLR), P = mix(PLACE), T = mix(TIME), V = mix(VERB), facts = Array.from({ length: n }, (_, i) => ({ w: W[i], o: O[i], c: C[i], p: P[i], t: T[i], v: V[i] })), wpm = 150 + lv * 35, F = frame(stage, kit, `${wpm} words a minute. Look at the middle`), box = mk('div', 'bp-r', '•'), parts = [];
      facts.forEach((x, i) => { parts.push(x.w + ' ' + x.v, `the ${x.c} ${x.o}`, x.p, x.t + '.'); if (lv > 3 && i === 0) parts.push(...one(FILL)); }); F.a.append(box);
      const show = i => { if (i >= parts.length) { box.textContent = '•'; return kit.after(500, () => ask(0, 0)); } box.textContent = parts[i]; kit.after(Math.max(230, parts[i].split(' ').length * 60000 / wpm + (parts[i].endsWith('.') ? 320 : 0)), () => show(i + 1)); };
      const K = mix(['p', 'c', 'w', 't', 'o']), used = mix(facts), qs = [0, 1, 2].slice(0, lv > 5 ? 3 : 2).map(i => { const x = used[i % n], k = K[i], Q = { p: [`Where was the ${x.o}?`, PLACE], c: [`What colour was the ${x.o}?`, COLR], w: [`Who ${x.v} the ${x.o}?`, W.slice(0, Math.max(4, n))], t: [`When was it that ${x.w} ${x.v} the ${x.o}?`, TIME], o: [`What was ${x.p}?`, OBJ] }[k]; const near = facts.map(y => y[k]).filter(v => v !== x[k]); return { q: Q[0], a: x[k], o: mix([x[k], ...[...near, ...mix(Q[1])].filter((v, j, A) => v !== x[k] && A.indexOf(v) === j).slice(0, 3)]) }; });
      const ask = (k, bad) => {
        if (k >= qs.length) { const ok = !bad, up = close(kit, ok); F.f(ok ? `You saw everything.${up}` : `${qs.length - bad} of ${qs.length} right.`, ok); return kit.after(1500, round); }
        const x = qs[k], nb = mk('div', 'bp-n w'); let over = false; F.q(x.q); F.f('', true); x.o.forEach(v => { const e = mk('button', '', v); e.type = 'button'; e.onclick = () => { if (over) return; over = true; const ok = v === x.a; [...nb.children].forEach(q => { if (q.textContent === x.a) q.classList.add('ok'); }); if (!ok) e.classList.add('no'); kit.after(ok ? 600 : 1700, () => ask(k + 1, bad + !ok)); }; nb.append(e); }); F.a.replaceChildren(nb);
      }; kit.after(1400, () => show(0));
    }; round();
  };

  /* A path followed in the mind: the map goes dark, the words go on. */
  const DIR = { up: [0, -1, 270], down: [0, 1, 90], left: [-1, 0, 180], right: [1, 0, 0] }, arrow = a => `<svg viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(${a}deg)"><path d="M3 9.500h10V4l8.500 8L13 20v-5.500H3z" fill="currentColor"/></svg>`;
  G.route = (stage, kit) => {
    const round = () => {
      const lv = kit.L.level, N = lv < 4 ? 4 : lv < 8 ? 5 : 6, n = Math.min(12, (kit.kid ? 2 : 3) + lv), F = frame(stage, kit, 'Look where it starts'), m = mk('div', 'bp-m'), w = mk('div', 'bp-w'), B = []; let x = rand(N), y = rand(N), prev = ''; const path = [[x, y]], steps = [], back = { up: 'down', down: 'up', left: 'right', right: 'left' };
      while (steps.length < n) { const o = Object.keys(DIR).filter(d => d !== back[prev] && x + DIR[d][0] >= 0 && x + DIR[d][0] < N && y + DIR[d][1] >= 0 && y + DIR[d][1] < N), d = one(o), two = lv >= 6 && rand(3) === 0 && x + 2 * DIR[d][0] >= 0 && x + 2 * DIR[d][0] < N && y + 2 * DIR[d][1] >= 0 && y + 2 * DIR[d][1] < N ? 2 : 1; for (let i = 0; i < two; i++) { x += DIR[d][0]; y += DIR[d][1]; path.push([x, y]); } steps.push([d, two]); prev = d; }
      m.style.setProperty('--n', N); for (let i = 0; i < N * N; i++) { const b = mk('button'); b.type = 'button'; b.disabled = true; b.setAttribute('aria-label', `row ${(i / N | 0) + 1}, column ${i % N + 1}`); B.push(b); m.append(b); } const at = ([a, b]) => B[b * N + a]; at(path[0]).classList.add('st'); F.a.append(w, m);
      const show = i => { if (i >= n) { w.textContent = ''; m.classList.remove('dim'); B.forEach(b => { b.disabled = false; }); at(path[0]).classList.add('st'); F.q('Where is it now? Tap the square'); return; } const [d, k] = steps[i]; w.innerHTML = `${lv < 5 ? arrow(DIR[d][2]) : ''}<span>${d}${k > 1 ? ' 2' : ''}</span>`; w.animate && w.animate([{ opacity: 0 }, { opacity: 1 }], 140); kit.after(Math.max(750, (kit.kid ? 1900 : 1500) - lv * 70), () => show(i + 1)); };
      let over = false; B.forEach((b, i) => { b.onclick = () => { if (over) return; over = true; B.forEach(q => { q.disabled = true; }); const end = path[path.length - 1], ok = i === end[1] * N + end[0], up = close(kit, ok); path.forEach(p => at(p).classList.add('path')); at(end).classList.add('end'); if (!ok) b.classList.add('miss'); F.q(ok ? 'Exactly there!' : 'This was the way'); F.f(ok ? `${n} steps in your mind.${up}` : 'Follow the blue squares from the start to the green one.', ok); kit.after(ok ? 1700 : 3400, round); }; });
      kit.after(1900, () => { m.classList.add('dim'); F.q('Follow it in your mind'); show(0); });
    }; round();
  };
  /** A level that is kept: two right in a row = up, two wrong = down. store = an object, save = how to keep it. */
  function Level(store, id, save, max = 12) {
    const L = { level: store[id] || 1, right: 0, wrong: 0, u: 0, d: 0, start: store[id] || 1 }, set = v => { L.level = store[id] = v; L.u = L.d = 0; save(); };
    L.ok = () => { L.right++; L.d = 0; if (++L.u >= 2) { L.u = 0; if (L.level < max) { set(L.level + 1); return 'up'; } } return ''; };
    L.no = () => { L.wrong++; L.u = 0; if (++L.d >= 2) { L.d = 0; if (L.level > 1) { set(L.level - 1); return 'down'; } } return ''; };
    return L;
  }
  return { Coach, G, Level };
})();
