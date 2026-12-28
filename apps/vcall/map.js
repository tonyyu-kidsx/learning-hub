'use strict';
/* Family Videocall/Chat — the “Where we are” tab: a small map of our own. Map pictures: OpenStreetMap, the whole world, no account; no names are sent,
 * only which part of the map is looked at. */
window.KXMap = (function () {
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const COLOR = { jacobgao: '#1f7ae0', joshuagao: '#16945a', esther: '#d6457a', daddy: '#5b4bc4' };
  const TS = 256, wx = (lng, z) => (lng + 180) / 360 * TS * 2 ** z, wy = (lat, z) => { const r = Math.max(-85, Math.min(85, lat)) * Math.PI / 180; return (1 - Math.asinh(Math.tan(r)) / Math.PI) / 2 * TS * 2 ** z; };
  const lngOf = (x, z) => x / TS / 2 ** z * 360 - 180, latOf = (y, z) => Math.atan(Math.sinh(Math.PI * (1 - 2 * y / TS / 2 ** z))) * 180 / Math.PI;
  const NAMES = !!(window.KX_NATIVE && window.KX_NATIVE.place), nat = m => window.webkit.messageHandlers.screen.postMessage(m);
  function map(box, L) {
    const v = mk('div', 'mp-view'), tiles = mk('div', 'mp-tiles'), pins = mk('div', 'mp-pins'), zb = mk('div', 'mp-zoom'), by = mk('a', 'mp-by', '© OpenStreetMap'); by.href = 'https://www.openstreetmap.org/copyright'; by.target = '_blank'; by.rel = 'noopener';
    const err = mk('p', 'mp-err', L('The map pictures could not load. Check the internet.', '地图图片加载不了，请检查网络。')); err.hidden = true;
    v.append(tiles, pins, zb, by, err); box.appendChild(v);
    let z = 12, c = { lat: 1.3521, lng: 103.8198 }, P = [], moved = false; const have = new Map();
    function draw() {
      const W = v.clientWidth, H = v.clientHeight; if (!W) return; const ox = wx(c.lng, z) - W / 2, oy = wy(c.lat, z) - H / 2, n = 2 ** z, keep = new Set();
      for (let x = Math.floor(ox / TS); x <= Math.floor((ox + W) / TS); x++) for (let y = Math.max(0, Math.floor(oy / TS)); y <= Math.min(n - 1, Math.floor((oy + H) / TS)); y++) {
        const k = `${z}/${x}/${y}`; keep.add(k); let i = have.get(k);
        if (!i) { i = mk('img'); i.alt = ''; i.draggable = false; i.referrerPolicy = 'strict-origin-when-cross-origin'; i.onload = () => { err.hidden = true; }; i.onerror = () => { if (![...have.values()].some(q => q.naturalWidth)) err.hidden = false; };
          i.src = `https://tile.openstreetmap.org/${z}/${((x % n) + n) % n}/${y}.png`; have.set(k, i); tiles.appendChild(i); }
        i.style.transform = `translate(${Math.round(x * TS - ox)}px,${Math.round(y * TS - oy)}px)`;
      }
      have.forEach((i, k) => { if (!keep.has(k)) { i.remove(); have.delete(k); } });
      pins.replaceChildren(); const spots = [];
      P.forEach(p => { const x = wx(p.lng, z) - ox, y = wy(p.lat, z) - oy, r = Math.min(4000, (p.acc || 0) / (156543.03 * Math.cos(p.lat * Math.PI / 180) / n)), col = COLOR[p.username] || '#555';
        if (r > 14) { const o = mk('i', 'mp-acc'); o.style.cssText = `left:${x - r}px;top:${y - r}px;width:${2 * r}px;height:${2 * r}px;background:${col}22;border-color:${col}66`; pins.appendChild(o); }
        const same = spots.filter(q => Math.hypot(q[0] - x, q[1] - y) < 30).length; spots.push([x, y]);   // people in the same place: names one above the other
        const b = mk('div', 'mp-pin' + (p.old ? ' old' : ''), p.label); b.style.cssText = `left:${x}px;top:${y - same * 30}px;background:${col}`; pins.appendChild(b); });
    }
    const clamp = () => { c.lat = Math.max(-84, Math.min(84, c.lat)); c.lng = ((c.lng + 540) % 360) - 180; };
    function zoom(d, px, py) { const nz = Math.max(3, Math.min(18, z + d)); if (nz === z) return; const W = v.clientWidth, H = v.clientHeight, dx = (px ?? W / 2) - W / 2, dy = (py ?? H / 2) - H / 2;
      const la = latOf(wy(c.lat, z) + dy, z), ln = lngOf(wx(c.lng, z) + dx, z); z = nz; c = { lat: latOf(wy(la, z) - dy, z), lng: lngOf(wx(ln, z) - dx, z) }; clamp(); moved = true; draw(); }
    const zbtn = (t, d, lab) => { const b = mk('button', '', t); b.type = 'button'; b.setAttribute('aria-label', lab); b.onclick = () => zoom(d); zb.appendChild(b); };
    zbtn('+', 1, L('Zoom in', '放大')); zbtn('−', -1, L('Zoom out', '缩小'));
    const F = new Map(); let gap = 0, wh = 0;
    v.onpointerdown = e => { if (e.target.closest('button,a')) return; v.setPointerCapture(e.pointerId); F.set(e.pointerId, [e.clientX, e.clientY]); gap = 0; };
    v.onpointermove = e => { const o = F.get(e.pointerId); if (!o) return; const q = [e.clientX, e.clientY]; F.set(e.pointerId, q);
      if (F.size === 1) { c = { lng: lngOf(wx(c.lng, z) - (q[0] - o[0]), z), lat: latOf(wy(c.lat, z) - (q[1] - o[1]), z) }; clamp(); moved = true; draw(); }
      else { const [a, b] = [...F.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]), r = v.getBoundingClientRect(); if (!gap) gap = g; else if (g > gap * 1.5 || g < gap / 1.5) { zoom(g > gap ? 1 : -1, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); gap = g; } } };
    v.onpointerup = v.onpointercancel = e => { F.delete(e.pointerId); gap = 0; };
    v.addEventListener('wheel', e => { e.preventDefault(); wh += e.deltaY; if (Math.abs(wh) > 40) { const r = v.getBoundingClientRect(); zoom(wh < 0 ? 1 : -1, e.clientX - r.left, e.clientY - r.top); wh = 0; } }, { passive: false });
    const ro = new ResizeObserver(draw); ro.observe(v);
    function fit() { if (!P.length) return draw(); const la = P.map(p => p.lat), ln = P.map(p => p.lng), W = v.clientWidth - 120, H = v.clientHeight - 120; c = { lat: (Math.min(...la) + Math.max(...la)) / 2, lng: (Math.min(...ln) + Math.max(...ln)) / 2 };
      for (z = 16; z > 3 && (wx(Math.max(...ln), z) - wx(Math.min(...ln), z) > W || wy(Math.min(...la), z) - wy(Math.max(...la), z) > H); z--); moved = false; draw(); }
    return { set(l) { P = l; if (moved) draw(); else fit(); }, go(p) { c = { lat: p.lat, lng: p.lng }; z = 16; moved = true; draw(); }, fit, close() { ro.disconnect(); v.remove(); } };
  }
  /** The whole tab. → { close } */
  function mount(el, { ZH, DAD, L }) {
    const me = KX.session().kid.username, card = mk('section', 'card mp'), top = mk('div', 'mp-top'), ppl = mk('div', 'mp-ppl'), past = mk('div', 'mp-past'), box = mk('div', 'mp-box'), foot = mk('p', 'muted small'), msg = mk('p', 'msg');
    const bro = me === 'jacobgao' ? 'Joshua' : 'Jacob';
    top.append(mk('h2', '', L('Where we are', '全家的位置')), mk('p', 'muted small', DAD ? '你能看到雅格、孔明和妈妈。你自己的位置只有你看得到。' : ZH ? '雅格、孔明和爸爸能看到你的位置。你能看到雅格和孔明，看不到爸爸。' : `Mummy, Daddy and ${bro} can see where you are. You can see Mummy and ${bro}. Daddy’s place is not shown.`));
    const act = mk('div', 'row'); top.append(act, msg); card.append(top, ppl, box, past, foot); el.replaceChildren(card);
    foot.textContent = L('You see where each person last used J&J. Tap a person for the last 5 places.', '显示每个人最后使用 J&J 的设备在哪里。点名字可以看最近 5 个地方。');
    const M = map(box, L); let list = [], closed = false, wait = false, who = null, spot = null; const names = new Map();
    const at = iso => new Date(iso).toLocaleString(ZH ? 'zh-CN' : 'en-GB', { timeZone: 'Asia/Singapore', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false }), hm = iso => new Date(iso).toLocaleTimeString('en-GB', { timeZone: 'Asia/Singapore', hour: '2-digit', minute: '2-digit' });
    // the name of a place (Mac app only): asked from Apple once for each place
    async function nameOf(p, el) { const k = p.lat.toFixed(3) + ',' + p.lng.toFixed(3); if (!NAMES) return; if (!names.has(k)) names.set(k, nat({ action: 'placeName', lat: p.lat, lng: p.lng, zh: ZH }).then(r => (r && r.name) || '').catch(() => '')); const t = await names.get(k); if (t) el.textContent = t; }
    const b = (t, c, f) => { const x = mk('button', 'btn ' + c, t); x.type = 'button'; x.onclick = f; return x; };
    const ago = at => { const m = Math.floor((Date.now() - Date.parse(at)) / 60000); return m < 2 ? L('just now', '刚刚') : m < 60 ? L(`${m} min ago`, `${m} 分钟前`) : m < 1440 ? L(`${Math.floor(m / 60)} h ago`, `${Math.floor(m / 60)} 小时前`) : L(`${Math.floor(m / 1440)} days ago`, `${Math.floor(m / 1440)} 天前`); };
    const name = p => p.me ? L('Me', '我') : ZH ? p.name : p.role === 'host' ? 'Mummy' : p.en, DEV = { mac: L('Mac', 'Mac'), phone: L('phone', '手机'), tablet: L('tablet', '平板'), computer: L('computer', '电脑') };
    const WHY = { denied: L('Location is not allowed yet. Allow it for J&J (on a Mac: System Settings → Privacy & Security → Location Services; in a browser: the site settings), then try again.', '还没有允许定位。请允许 J&J 使用位置（Mac：系统设置 → 隐私与安全性 → 定位服务；浏览器：网站设置），然后再试。'),
      app: L('Please update the Mac app first (it updates by itself on the home page).', '请先更新 Mac app（停在首页时会自动更新）。'), net: L('Check the internet and try again.', '请检查网络后再试。'), off: '', none: L('This device could not find its place. Try again in a moment.', '这台设备暂时找不到位置，请稍后再试。') };
    function paint() {
      act.replaceChildren(); const on = KXPlace.isOn();
      if (!on) act.append(b(wait ? L('Finding this device…', '正在定位…') : L('📍 Turn on my location', '📍 打开我的位置'), 'primary', async () => { if (wait) return; wait = true; msg.textContent = ''; paint(); const r = await KXPlace.start(); wait = false; if (closed) return; if (!r.ok) msg.textContent = WHY[r.why] ?? WHY.none; paint(); load(); }));
      else if (ZH) act.append(b('关闭我的位置', 'small', async () => { try { await KXPlace.stop(); } catch (e) { msg.textContent = WHY.net; } paint(); load(); }));
      else act.append(mk('span', 'mp-on', '✓ Your location is on. To turn it off, ask Mummy or Daddy.'));
      ppl.replaceChildren(...list.map(p => { const x = mk('button', 'mp-p'), ok = p.lat != null; x.type = 'button'; x.disabled = !ok; const d = mk('i'); d.style.background = COLOR[p.username] || '#555';
        const t = mk('span'); t.append(mk('b', '', name(p)), mk('small', '', ok ? `${ago(p.at)}${DEV[p.device] ? ' · ' + DEV[p.device] : ''}` : p.sharing === false ? L('turned off', '已关闭') : L('not turned on yet', '还没打开'))); x.append(d, t); x.setAttribute('aria-pressed', String(who === p.username)); x.onclick = () => { who = p.username; spot = null; pins(); M.go(p); paint(); }; return x; }));
      paintPast();
      if (list.filter(p => p.lat != null).length > 1) ppl.append(b(L('Show all', '看全部'), 'small', () => { who = spot = null; pins(); M.fit(); paint(); }));
    }
    function paintPast() {
      const p = list.find(x => x.username === who); past.replaceChildren(); if (!p || p.lat == null) return;
      const a = mk('a', 'btn small', L('Open in Apple Maps', '在 Apple 地图打开')), s = spot || p; a.href = `https://maps.apple.com/?ll=${s.lat},${s.lng}&q=${s.lat},${s.lng}`; a.target = '_blank'; a.rel = 'noopener';
      const h = mk('div', 'mp-ph'); h.append(mk('b', '', ZH ? `${name(p)}最近的 ${(p.past || []).length} 个地方` : `${p.me ? 'My' : name(p) + '’s'} last places`), a); past.append(h);
      (p.past || []).forEach((q, i) => { const x = mk('button', 'mp-row' + (spot && spot.since === q.since ? ' on' : '')), t = mk('b', '', L(`Place ${i + 1}`, `地方 ${i + 1}`)); x.type = 'button'; nameOf(q, t);
        const same = at(q.since).split(/[ ,]/)[0] === at(q.until).split(/[ ,]/)[0]; x.append(t, mk('small', '', (q.since === q.until || Date.parse(q.until) - Date.parse(q.since) < 60000 ? at(q.since) : `${at(q.since)} – ${same ? hm(q.until) : at(q.until)}`) + (DEV[q.device] ? ' · ' + DEV[q.device] : '')));
        x.onclick = () => { spot = i ? q : null; pins(); M.go(q); paintPast(); }; past.append(x); });
    }
    const pins = () => M.set([...list.filter(p => p.lat != null).map(p => ({ ...p, label: name(p) })), ...(spot ? [{ ...spot, old: true, username: who, label: at(spot.until) }] : [])]);
    async function load() { try { const l = await KX.placeList(); if (closed) return; list = l; } catch (e) { if (!closed) msg.textContent = WHY.net; return; } pins(); paint(); }
    paint(); load(); KXPlace.now().then(r => { if (r && !closed) load(); }); const t = setInterval(() => { if (document.visibilityState === 'visible') load(); }, 30000);
    return { close() { closed = true; clearInterval(t); M.close(); el.replaceChildren(); } };
  }
  return { mount };
})();
