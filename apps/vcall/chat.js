'use strict';
/* Family Videocall/Chat — the chat part (used on the app's Chat tab and inside a video call).
 *  • Threads: each child ↔ Mummy (private), each child ↔ Daddy (private), and the group (雅格, 孔明, Mummy, Daddy). Mummy and Daddy have no chat of their own. The database decides who may read what.
 *  • Text, voice messages, pictures, files and drawings. Pictures and files are in private storage (function "chat").
 *  • Everybody can recall their own messages; Mummy can also delete the children's messages (gone for everyone).
 *  • Mummy's side is in Chinese, the children's side in English. common/nav.js pulls the news and shows the notifications.
 *  KXChat.mount(el, { thread, lock, dark, mic }) → { open(thread), close() } */
(function () {
  const ZH = KX.isHost(), L = (en, zh) => (ZH ? zh : en), ME = KX.session() && KX.session().kid.username;
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const P = {
    img: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',
    file: '<path d="M20 11l-8.5 8.5a5 5 0 0 1-7-7L13 4a3.3 3.3 0 0 1 4.7 4.7L9.5 17a1.7 1.7 0 0 1-2.4-2.4L14 7.7"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.6"/>', flip: '<path d="M4 11a8 8 0 0 1 14-5l2 2M20 13a8 8 0 0 1-14 5l-2-2M20 4v4h-4M4 20v-4h4"/>',
    pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 7l3 3"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14a4.5 4.5 0 0 0 8 0M9 9.500v.01M15 9.500v.01"/>',
    at: '<circle cx="12" cy="12" r="4"/><path d="M16 8v5.5a2.5 2.5 0 0 0 5 0V12a9 9 0 1 0-3.6 7.2"/>',
    send: '<path d="M4 12l16-8-6 17-3-7z"/>', play: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14"/>',
  };
  const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`;
  const ib = (k, label, fn, cls) => { const b = mk('button', 'kxc-ib ' + (cls || '')); b.type = 'button'; b.innerHTML = icon(k); b.title = label; b.setAttribute('aria-label', label); b.onclick = fn; return b; };
  const tbtn = (label, cls, fn) => { const b = mk('button', cls, label); b.type = 'button'; b.onclick = fn; return b; };
  const pad = n => String(n).padStart(2, '0'), mmss = s => `${Math.floor(s / 60)}:${pad(Math.floor(s) % 60)}`;
  const uuid = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
  const human = n => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round((n || 0) / 1024)) + ' KB';
  const sg = (iso, o) => new Date(iso).toLocaleString(ZH ? 'zh-CN' : 'en-GB', Object.assign({ timeZone: 'Asia/Singapore', hour12: false }, o));
  const when = iso => { const o = { hour: '2-digit', minute: '2-digit' }, d = { day: 'numeric', month: 'short' }; return sg(iso, d) === sg(Date.now(), d) ? sg(iso, o) : sg(iso, Object.assign({}, d, o)); };
  const nm = p => p.host ? L('Mummy', '妈妈') : ZH ? p.name : p.en;
  const MAXB = 20 * 1048576;
  const errText = e => { const t = String(e && e.message || e);
    return /too big/.test(t) ? L('This file is too big (20 MB at most).', '文件太大了（最多 20 MB）。') : /storage full/.test(t) ? L('The chat storage is full. Recall some old files first.', '聊天空间满了，请先撤回或删除一些旧文件。')
      : /not logged in|not allowed/.test(t) ? L('Please log in again.', '请重新登录。') : L('Not sent — check the internet.', '没有发出去，请检查网络。'); };
  const live = new Set();
  const seen = i => i.root.isConnected && i.root.offsetParent !== null && document.visibilityState === 'visible';

  /** One picture, at most 1600 px, as JPEG (a file the browser cannot open as a picture → null). */
  async function shrink(f) {
    const u = URL.createObjectURL(f);
    try {
      const im = new Image(); im.src = u; await im.decode();
      const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)); if (!im.naturalWidth) return null;
      const c = mk('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
      return await new Promise(r => c.toBlob(r, 'image/jpeg', 0.85));
    } catch (e) { return null; } finally { URL.revokeObjectURL(u); }
  }
  function overlay(cls, label) {
    const o = mk('div', 'kxc-ov ' + cls); o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', label);
    const key = e => { if (e.key === 'Escape') { e.stopPropagation(); o.shut(); } }; o.shut = () => { removeEventListener('keydown', key, true); o.remove(); };
    addEventListener('keydown', key, true); document.body.appendChild(o); return o;
  }
  function zoom(url) { const o = overlay('pic', L('Picture', '图片')), i = mk('img'); i.src = url; i.alt = ''; const x = tbtn(L('Close', '关闭'), 'kxc-x', () => o.shut()); o.append(i, x); o.onclick = e => { if (e.target === o) o.shut(); }; x.focus(); }

  /** The camera: take one photo, or record a round HD video message of up to 7 seconds; look at it, then send or do it again.
   *  own: () => {v, a} tracks of a running call (a second camera request would stop the call's picture on phones). done({kind, blob, seconds}). */
  function camera(own, done, note) {
    const LONG = 7, o = overlay('cam', L('Camera', '相机')), box = mk('div', 'kxc-cam'), stage = mk('div', 'scene'), v = mk('video'), still = mk('img'), back = mk('video'), info = mk('p', 'inf'), bar = mk('div', 'kxc-tools cb1');
    const ring = '<svg class="rg" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48.5"/><circle class="p" cx="50" cy="50" r="48.5" pathLength="100"/></svg>';
    let mode = 'photo', st = null, face = 'user', R = null, tick = 0, t0 = 0, got = null, over = false, busy = false, many = false, asks = 0;
    v.muted = true; v.playsInline = back.playsInline = true; v.autoplay = true; v.setAttribute('playsinline', ''); back.setAttribute('playsinline', ''); back.loop = true; info.setAttribute('role', 'status');
    const stopCam = () => { if (st) st.getTracks().forEach(t => t.stop()); st = null; v.srcObject = null; };
    const shut = o.shut; o.shut = () => { if (over) return; over = true; clearInterval(tick); if (R && R.state !== 'inactive') { R.onstop = null; R.stop(); } stopCam(); back.pause(); if (got && !got.sent) URL.revokeObjectURL(got.url); document.removeEventListener('visibilitychange', hid); shut(); };
    const hid = () => { if (document.visibilityState === 'hidden' && R && R.state === 'recording') R.stop(); }; document.addEventListener('visibilitychange', hid);
    async function start() {
      const me = ++asks; stopCam(); info.textContent = L('Starting the camera …', '正在打开相机…'); let s = null;
      try { const c = own && own(); if (c && c.v) { await c.v.applyConstraints({ width: { ideal: 1280 }, height: { ideal: 720 } }).catch(() => {}); s = new MediaStream(c.a && mode === 'clip' ? [c.v, c.a] : [c.v]); }
        else s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: face, width: { ideal: 1280 }, height: { ideal: mode === 'clip' ? 720 : 960 }, frameRate: { ideal: 30 } }, audio: mode === 'clip' ? { echoCancellation: true, noiseSuppression: true } : false }); many = !(c && c.v) && (await navigator.mediaDevices.enumerateDevices().catch(() => [])).filter(d => d.kind === 'videoinput').length > 1; }
      catch (e) { if (me === asks && !over) { info.textContent = mode === 'clip' ? L('The camera or microphone is off. Allow both for J&J, then try again.', '相机或麦克风打不开，请允许 J&J 使用后再试。') : L('The camera is off. Allow it for J&J, then try again.', '相机打不开，请允许 J&J 使用相机后再试。'); paint(true); } return; }
      if (over || me !== asks) { s.getTracks().forEach(t => t.stop()); return; }
      st = s; v.srcObject = s; v.classList.toggle('mir', face === 'user'); v.play().catch(() => {}); info.textContent = ''; paint();
    }
    function paint(bad) {
      const rec = R && R.state === 'recording'; stage.className = 'scene ' + mode + (got ? ' got' : '') + (rec ? ' rec' : ''); v.hidden = !!got; still.hidden = !(got && got.kind === 'image'); back.hidden = !(got && got.kind === 'clip'); bar.replaceChildren();
      if (got) { bar.append(tbtn(L('Again', '重来'), 'kxc-b', () => { back.pause(); URL.revokeObjectURL(got.url); got = null; start(); paint(); }), mk('span', 'gap'), tbtn(L('Cancel', '取消'), 'kxc-b', () => o.shut()), tbtn(L('Send', '发送'), 'kxc-b pri', () => { got.sent = true; const g = got; o.shut(); done(g); })); bar.lastChild.focus(); return; }
      if (rec) { bar.append(tbtn(L('Cancel', '取消'), 'kxc-b', () => { R.onstop = null; R.stop(); R = null; clearInterval(tick); start(); paint(); }), mk('span', 'gap'), tbtn(L('Stop', '停止'), 'kxc-b stop', () => R && R.state === 'recording' && R.stop())); return; }
      const seg = mk('span', 'seg'); [['photo', L('Photo', '拍照')], ['clip', L('Round video', '圆形视频')]].forEach(([k, t]) => { const b = tbtn(t, k === mode ? 'on' : '', () => { if (k === mode) return; mode = k; start(); paint(); }); b.setAttribute('aria-pressed', String(k === mode)); seg.append(b); });
      const sh = tbtn('', 'shot ' + mode, () => (mode === 'photo' ? snap() : record())); sh.disabled = !st; sh.setAttribute('aria-label', mode === 'photo' ? L('Take the photo', '拍照') : L('Start recording', '开始录像')); sh.title = sh.getAttribute('aria-label');
      const fl = ib('flip', L('Other camera', '换镜头'), () => { face = face === 'user' ? 'environment' : 'user'; start(); }, 'flip'); fl.hidden = !many || !matchMedia('(pointer:coarse)').matches;
      bar.append(seg, bad ? tbtn(L('Try again', '再试一次'), 'kxc-b pri', start) : sh, fl, tbtn(L('Cancel', '取消'), 'kxc-b', () => o.shut()));
    }
    async function snap() {
      if (busy || !v.videoWidth) return; busy = true; const k = Math.min(1, 1600 / Math.max(v.videoWidth, v.videoHeight)), c = mk('canvas'); c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
      const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .88)); busy = false; if (!b || over) return; stopCam(); got = { kind: 'image', blob: b, url: URL.createObjectURL(b) }; still.src = got.url; still.alt = L('Your photo', '你拍的照片'); paint();
    }
    function record() {
      if (!st) return; const type = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.4D0028,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)); if (!type) { info.textContent = L('This browser cannot record a video. You can send a photo.', '这个浏览器不能录像，可以拍照发送。'); return; }
      const parts = []; try { R = new MediaRecorder(st, { mimeType: type, videoBitsPerSecond: 4000000, audioBitsPerSecond: 96000 }); } catch (e) { info.textContent = L('The recording could not start. Try again.', '录不了，请再试一次。'); return; }
      R.ondataavailable = e => { if (e.data.size) parts.push(e.data); }; const my = R; t0 = Date.now(); const p = stage.querySelector('.p'); p.style.strokeDashoffset = 100;
      my.onstop = () => { clearInterval(tick); const s = (Date.now() - t0) / 1000; R = null; if (over) return; info.textContent = ''; if (s < 1 || !parts.length) { info.textContent = L('That was too short.', '录得太短了。'); paint(); return; } stopCam(); const b = new Blob(parts, { type: type.split(';')[0] }); got = { kind: 'clip', blob: b, url: URL.createObjectURL(b), seconds: Math.max(1, Math.min(LONG, Math.round(s))) }; back.src = got.url; back.play().catch(() => { back.muted = true; back.play().catch(() => {}); }); paint(); };
      my.start(1000); tick = setInterval(() => { const s = (Date.now() - t0) / 1000; p.style.strokeDashoffset = 100 - Math.min(100, s / LONG * 100); info.textContent = `● ${mmss(Math.min(LONG, s))} / ${mmss(LONG)}`; if (s >= LONG && my.state === 'recording') my.stop(); }, 100); paint();
    }
    back.onclick = () => { back.muted = false; if (back.paused) back.play().catch(() => {}); else back.pause(); };
    stage.append(v, still, back); stage.insertAdjacentHTML('beforeend', ring); box.append(stage, info, bar); o.append(box); paint(); start(); return o;
  }

  /** Drawing pad → PNG */
  function pad2(done) {
    const o = overlay('pad', L('Draw a picture', '画画')), box = mk('div', 'kxc-pad'), cv = mk('canvas'), g = cv.getContext('2d'); cv.width = 1200; cv.height = 800;
    let col = '#1d2129', w = 6, cur = null; const strokes = [];
    const line = s => { g.strokeStyle = s.c; g.lineWidth = s.w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); s.p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (s.p.length === 1) g.lineTo(s.p[0][0] + .1, s.p[0][1]); g.stroke(); };
    const paint = () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 1200, 800); strokes.forEach(line); send.disabled = undo.disabled = !strokes.length; };
    const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1200, (e.clientY - r.top) / r.height * 800]; };
    cv.onpointerdown = e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); cur = { c: col, w: col === '#ffffff' ? w * 5 : w, p: [at(e)] }; strokes.push(cur); paint(); };
    cv.onpointermove = e => { if (!cur) return; cur.p.push(at(e)); line({ c: cur.c, w: cur.w, p: cur.p.slice(-2) }); };
    cv.onpointerup = cv.onpointercancel = () => { cur = null; };
    const tools = mk('div', 'kxc-tools'), sw = [];
    [['#1d2129', L('Black', '黑色')], ['#e5484d', L('Red', '红色')], ['#f59e0b', L('Orange', '橙色')], ['#16a34a', L('Green', '绿色')], ['#0a6cff', L('Blue', '蓝色')], ['#8b5cf6', L('Purple', '紫色')], ['#ffffff', L('Eraser', '橡皮擦')]].forEach(([c, t]) => {
      const b = tbtn(c === '#ffffff' ? t : '', c === '#ffffff' ? 'er' : 'sw', () => { col = c; sw.forEach(x => x.classList.toggle('on', x === b)); }); if (c !== '#ffffff') b.style.background = c; b.title = t; b.setAttribute('aria-label', t); sw.push(b); tools.appendChild(b); });
    sw[0].classList.add('on');
    const sz = mk('input'); sz.type = 'range'; sz.min = 2; sz.max = 24; sz.value = w; sz.setAttribute('aria-label', L('Pen size', '画笔粗细')); sz.oninput = () => { w = +sz.value; };
    const undo = tbtn(L('Undo', '撤销一笔'), 'kxc-b', () => { strokes.pop(); paint(); }), clr = tbtn(L('Clear', '清空'), 'kxc-b', () => { strokes.length = 0; paint(); });
    const no = tbtn(L('Cancel', '取消'), 'kxc-b', () => o.shut()), send = tbtn(L('Send', '发送'), 'kxc-b pri', () => cv.toBlob(b => { o.shut(); done(b); }, 'image/png'));
    tools.append(sz, undo, clr, mk('span', 'gap'), no, send); box.append(cv, tools); o.appendChild(box); paint();
  }

  function mount(el, opt = {}) {
    const I = { root: mk('div', 'kxc' + (opt.dark ? ' dark' : '')) };
    const tabs = mk('div', 'kxc-tabs'), log = mk('div', 'kxc-log'), comp = mk('div', 'kxc-comp'), msg = mk('p', 'kxc-err'); tabs.setAttribute('role', 'tablist'); log.setAttribute('aria-live', 'polite'); msg.setAttribute('role', 'alert');
    I.root.append(tabs, log, msg, comp); el.replaceChildren(I.root); live.add(I);
    let st = null, cur = null, rec = null, player = null, closed = false;
    const T = {};   // thread → { msgs, out (being sent), rev, more, read, draft }
    const th = t => T[t] = T[t] || { msgs: [], out: [], rev: undefined, more: false, read: 0, draft: '' };
    const nodes = new Map();
    const say = t => { msg.textContent = t || ''; };
    const title = t => t.thread === 'group' ? L('Group', '群聊') : ZH ? t.name : t.pal || t.thread.startsWith('dad:') ? t.en : 'Mummy';

    /* ---------- threads ---------- */
    function paintTabs() {
      tabs.replaceChildren(); if (!st) return;
      if (opt.lock) { const t = st.threads.find(x => x.thread === cur); tabs.appendChild(mk('div', 'kxc-one', t ? L(`Chat with ${title(t)}`, '聊天') : '')); tabs.appendChild(mk('small', '', t ? L(`Only ${title(t)} can see this`, '') : '')); return; }
      st.threads.forEach(t => {
        const b = tbtn('', 'kxc-tab' + (t.thread === cur ? ' on' : ''), () => open(t.thread)); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(t.thread === cur));
        const sub = t.thread === 'group' ? st.members.map(nm).join(ZH ? '、' : ', ') : L('Only you two', '只有你们两个人');
        const x = mk('span', 'tx'); x.append(mk('b', '', title(t)), mk('small', '', sub)); b.appendChild(x);
        if (t.unread && t.thread !== cur) { const n = mk('i', 'kxc-n', t.unread > 99 ? '99+' : String(t.unread)); n.setAttribute('aria-label', L(`${t.unread} unread`, `${t.unread} 条未读`)); b.appendChild(n); }
        tabs.appendChild(b);
      });
    }
    async function open(t) {
      if (cur) th(cur).draft = ta.value; if (cur !== t) stopVoice();
      cur = t; pop.hidden = true; atB.hidden = t !== 'group'; ta.value = th(t).draft; grow(); say(''); paintTabs(); paint(true); await load(true);
    }
    /* ---------- messages ---------- */
    async function load(bottom) {
      const t = cur, d = th(t), seq = d.seq = (d.seq || 0) + 1, rev = st && (st.threads.find(x => x.thread === t) || {}).rev;
      try {
        let page = await KX.chatFn({ action: 'list', thread: t }), got = page.messages; const oldest = d.msgs.length ? d.msgs[0].id : Infinity; d.more = got.length === 40;
        while (page.messages.length === 40 && got[0].id > oldest) { page = await KX.chatFn({ action: 'list', thread: t, before: got[0].id }); got = page.messages.concat(got); d.more = page.messages.length === 40; }
        if (seq !== d.seq) return;   // a newer list is on its way
        // keep the links we already have, so pictures and sounds do not load again
        const old = new Map(d.msgs.map(m => [m.id, m])); d.msgs = got.map(m => { const o = old.get(m.id); return o && o.recalled === m.recalled && Date.now() - o.t0 < 10 * 36e5 ? o : Object.assign(m, { t0: Date.now() }); });
        d.out = d.out.filter(o => !d.msgs.some(m => m.uid === o.uid)); d.rev = rev; d.loaded = true;
      } catch (e) { if (t === cur && !d.loaded) say(L('Could not load the messages — check the internet.', '信息加载不了，请检查网络。')); return; }
      if (closed || t !== cur) return; paint(bottom); read();
    }
    async function older() { const t = cur, d = th(t); try { const p = await KX.chatFn({ action: 'list', thread: t, before: d.msgs[0].id }); p.messages.forEach(m => { m.t0 = Date.now(); }); d.msgs = p.messages.concat(d.msgs); d.more = p.messages.length === 40; } catch (e) { say(errText(e)); return; }
      if (t !== cur) return; const h = log.scrollHeight; paint(); log.scrollTop += log.scrollHeight - h; }
    function read() {
      const d = th(cur), last = d.msgs.length ? d.msgs[d.msgs.length - 1].id : 0; if (!last || last <= d.read || !seen(I)) return;
      d.read = last; const x = st && st.threads.find(y => y.thread === cur); if (x) x.unread = 0;
      KX.chatRead(cur, last).then(() => { if (x && x.reads) KXNav.chatSignal(Object.keys(x.reads)); if (window.KXNav && KXNav.chatPull) KXNav.chatPull(); }).catch(() => { d.read = 0; });
    }
    /* have the others seen my message? → { all, n, of } (null: nobody else in this chat) */
    function seenBy(m) { const x = st && st.threads.find(y => y.thread === cur), v = x && x.reads && Object.values(x.reads); return v && v.length && m.id ? { n: v.filter(i => i >= m.id).length, of: v.length, who: Object.keys(x.reads).filter(u => x.reads[u] >= m.id) } : null; }
    function receipt(m) {
      const s = seenBy(m); if (!s) return null; const all = s.n === s.of, g = cur === 'group', e = mk('span', 'rd' + (all ? ' ok' : ''), all ? (g ? L('✓✓ Read by everyone', '✓✓ 所有人已读') : L('✓✓ Read', '✓✓ 已读')) : g && s.n ? L(`✓ Read by ${s.n} of ${s.of}`, `✓ ${s.n}/${s.of} 人已读`) : L('✓ Not read yet', '✓ 未读'));
      if (g && s.n) e.title = L('Read by ', '已读：') + s.who.map(u => { const p = st.members.find(k => k.username === u); return p ? nm(p) : u; }).join(ZH ? '、' : ', '); return e;
    }
    function paint(bottom) {
      const d = th(cur), near = bottom || log.scrollHeight - log.scrollTop - log.clientHeight < 120, out = []; let prev = 0;
      if (d.more) out.push(tbtn(L('Show earlier messages', '看更早的信息'), 'kxc-more', older));
      if (d.loaded && !d.msgs.length && !d.out.length) out.push(mk('p', 'kxc-empty', L('No messages yet. Say hello!', '还没有信息，发一条吧。')));
      if (!d.loaded && !d.msgs.length) out.push(mk('p', 'kxc-empty', L('Loading…', '加载中…')));
      d.msgs.concat(d.out).forEach(m => {
        const at = Date.parse(m.at); if (at - prev > 6e5) out.push(mk('div', 'kxc-when', when(m.at))); prev = at;
        const sig = `${cur}|${m.uid}|${m.id || 0}|${m.recalled}|${m.state || ''}|${m.from === ME && m.id ? (seenBy(m) || { n: '' }).n : ''}`; let n = nodes.get(m.uid); if (!n || n.sig !== sig) { n = bubble(m); n.sig = sig; nodes.set(m.uid, n); } out.push(n);
      });
      log.replaceChildren(...out); if (near) { log.scrollTop = log.scrollHeight; }
    }
    function bubble(m) {
      const mine = m.from === ME, r = mk('div', 'kxc-m ' + (mine ? 'me' : 'you'));
      if (m.recalled) { r.className = 'kxc-gone'; r.textContent = mine ? L('You recalled a message', '你撤回了一条信息') : L(`${nm(m)} recalled a message`, `${nm(m)}撤回了一条信息`); return r; }
      if (!mine && cur === 'group') r.appendChild(mk('div', 'who', nm(m)));
      const b = mk('div', 'bub ' + m.kind);
      const sk = m.kind === 'text' && KXStick.parse(m.body); if (sk) { b.classList.add('stick'); b.appendChild(KXStick.el(sk)); } else if (m.kind === 'text' && KXStick.onlyEmoji(m.body)) { b.classList.add('big'); b.textContent = m.body; }
      else if (m.kind === 'text') m.body.split(/(https?:\/\/[^\s<>"'，。）]+)/).forEach((s, i) => { if (i % 2) { const a = mk('a', '', s); a.href = s; a.target = '_blank'; a.rel = 'noopener noreferrer'; b.appendChild(a); } else if (s) (m.thread === 'group' || cur === 'group' ? KX.chatTags(s, st && st.members) : [[s, null]]).forEach(([t, u]) => b.appendChild(u ? mk('span', 'at' + (u === ME ? ' mine' : ''), t) : document.createTextNode(t))); });
      else if (m.kind === 'image' || m.kind === 'draw') { const p = tbtn('', 'ph', () => zoom(m.url)), i = mk('img'); i.alt = m.kind === 'draw' ? L('Drawing', '画') : L('Picture', '图片'); p.title = L('Open', '放大'); i.onload = () => { if (log.scrollHeight - log.scrollTop - log.clientHeight < 460) log.scrollTop = log.scrollHeight; }; i.src = m.url; p.appendChild(i); b.appendChild(p); }
      else if (m.kind === 'voice') b.appendChild(voice(m)); else if (m.kind === 'clip') b.appendChild(clip(m));
      else { const a = mk('a', 'fl'); a.href = m.id ? `${m.url}&download=${encodeURIComponent(m.fname || 'file')}` : m.url; a.target = '_blank'; a.rel = 'noopener'; a.innerHTML = icon('file'); const x = mk('span'); x.append(mk('b', '', m.fname || 'file'), mk('small', '', human(m.size))); a.appendChild(x); b.appendChild(a); }
      r.appendChild(b);
      const f = mk('div', 'ft');
      if (m.state === 'sending') f.appendChild(mk('span', '', L('Sending…', '发送中…')));
      else if (m.state === 'failed') f.append(tbtn(L('Not sent — try again', '没发出去，重试'), 'bad', () => push(m)), tbtn(L('Discard', '不发了'), '', () => { const d = th(m.thread); d.out = d.out.filter(x => x !== m); paint(); }));
      else { f.appendChild(mk('span', '', sg(m.at, { hour: '2-digit', minute: '2-digit' }))); const rd = mine && receipt(m); if (rd) f.appendChild(rd); if (mine) f.appendChild(tbtn(L('Recall', '撤回'), '', () => recall(m))); else if (ZH && !KX.isDad()) f.appendChild(tbtn('删除', '', () => recall(m))); }
      r.appendChild(f); return r;
    }
    async function recall(m) {
      const mine = m.from === ME;
      if (!confirm(mine ? L('Recall this message? Nobody will be able to see it any more.', '撤回这条信息？撤回后所有人都看不到。') : `删除${nm(m)}的这条信息？删除后所有人都看不到，不能恢复。`)) return;
      try { const r = await KX.chatFn({ action: 'recall', id: m.id }); KXNav.chatSignal(r.to); const d = th(m.thread); if (mine) d.msgs = d.msgs.map(x => x.id === m.id ? Object.assign(r.msg, { t0: Date.now() }) : x); else d.msgs = d.msgs.filter(x => x.id !== m.id); if (cur === m.thread) paint(); }
      catch (e) { say(L('Could not recall it — check the internet.', '操作没成功，请检查网络。')); }
    }
    function voice(m) {
      const b = tbtn('', 'vo', () => {
        if (player && player.m === m) { stopVoice(); return; } stopVoice();
        const a = new Audio(m.url); player = { m, a, off: () => { b.classList.remove('on'); ic.innerHTML = icon('play'); n.textContent = mmss(m.seconds || 0); bar.style.width = '0'; } };
        b.classList.add('on'); ic.innerHTML = icon('pause'); a.ontimeupdate = () => { n.textContent = mmss(a.currentTime); bar.style.width = Math.min(100, a.currentTime / (m.seconds || 1) * 100) + '%'; };
        a.onended = stopVoice; a.onerror = () => { stopVoice(); say(L('This voice message could not be played.', '这条语音播放不了。')); }; a.play().catch(() => stopVoice());
      });
      const ic = mk('span', 'ic'), tr = mk('span', 'tr'), bar = mk('i'), n = mk('span', 'n', mmss(m.seconds || 0)); ic.innerHTML = icon('play'); tr.appendChild(bar); b.append(ic, tr, n); b.style.width = Math.min(240, 120 + (m.seconds || 0) * 3) + 'px';
      b.setAttribute('aria-label', L(`Voice message, ${m.seconds} seconds`, `语音 ${m.seconds} 秒`)); return b;
    }
    /** A round video message: tap = play with sound, tap again = pause. */
    function clip(m) {
      const b = tbtn('', 'clip', () => { if (player && player.m === m) { stopVoice(); return; } stopVoice(); if (v.ended) v.currentTime = 0; v.muted = false; if (log.scrollHeight) setTimeout(() => b.scrollIntoView({ block: 'nearest' }), 220); player = { m, a: v, off: () => { b.classList.remove('on'); n.textContent = mmss(m.seconds || 0); } }; b.classList.add('on'); v.play().catch(() => { stopVoice(); say(L('This video could not be played.', '这段视频播放不了。')); }); });
      const v = mk('video'), n = mk('span', 'n', mmss(m.seconds || 0)), ic = mk('span', 'ic'); ic.innerHTML = icon('play'); v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'metadata'; v.src = m.url + '#t=0.1'; b.append(v); b.insertAdjacentHTML('beforeend', '<svg class="rg" viewBox="0 0 100 100" aria-hidden="true"><circle class="p" cx="50" cy="50" r="48.5" pathLength="100"/></svg>'); b.append(ic, n); const p = b.querySelector('.p');
      v.ontimeupdate = () => { if (!player || player.m !== m) return; n.textContent = mmss(v.currentTime); p.style.strokeDashoffset = 100 - Math.min(100, v.currentTime / (m.seconds || 1) * 100); }; v.onended = () => { p.style.strokeDashoffset = 100; stopVoice(); };
      b.setAttribute('aria-label', L(`Video message, ${m.seconds} seconds`, `视频 ${m.seconds} 秒`)); return b;
    }
    function shoot() { if (rec || camO) return; stopVoice(); say(''); const to = cur; const o = camera(opt.cam, g => { if (closed) return; if (cur !== to) open(to); cur = to; add({ kind: g.kind, blob: g.blob, url: g.url, seconds: g.seconds, size: g.blob.size }); }), sh = o.shut; camO = o; o.shut = () => { camO = null; sh(); }; }
    let camO = null;
    function stopVoice() { if (!player) return; const p = player; player = null; p.a.pause(); p.off(); }

    /* ---------- sending ---------- */
    function add(o) { const d = th(cur); const m = Object.assign({ uid: uuid(), thread: cur, from: ME, at: new Date().toISOString(), recalled: false }, o); d.out.push(m); push(m); }
    async function push(m) {
      m.state = 'sending'; say(''); if (cur === m.thread) paint(true);
      try {
        const r = m.kind === 'text' ? await KX.chatSend(m.thread, m.uid, m.body) : await KX.chatFn({ action: 'send', thread: m.thread, uid: m.uid, kind: m.kind, seconds: m.seconds || 0, name: m.fname || '', file: m.blob });
        const d = th(m.thread); d.out = d.out.filter(x => x !== m); r.msg.t0 = Date.now(); if (m.url && m.kind !== 'file') r.msg.url = m.url;
        if (!d.msgs.some(x => x.id === r.msg.id)) d.msgs.push(r.msg); d.msgs.sort((a, b) => a.id - b.id); KXNav.chatSignal(r.to); KX.chatPush(m.uid);
      } catch (e) { m.state = 'failed'; say(errText(e)); }
      if (cur === m.thread && !closed) paint(true);
    }
    async function files(list, asFile) {
      for (const f of list) {
        if (!asFile && /^image\//.test(f.type)) { const b = await shrink(f); if (b) { add({ kind: 'image', blob: b, url: URL.createObjectURL(b), size: b.size }); continue; } }
        if (f.size > MAXB) { say(errText('too big')); continue; } if (!f.size) continue;
        add({ kind: 'file', blob: f, url: URL.createObjectURL(f), fname: f.name || 'file', size: f.size });
      }
    }
    function pick(accept) {
      if (window.KX_NATIVE && !window.KX_NATIVE.files) { say(L('To choose files, update the Mac app first (Check for Updates). You can also copy a picture and paste it here.', '要选择文件，请先更新 Mac app（检查更新）。也可以复制图片后在这里粘贴。')); return; }
      const i = mk('input'); i.type = 'file'; i.multiple = true; if (accept) i.accept = accept; i.style.display = 'none'; I.root.appendChild(i); i.onchange = () => { files([...i.files], !accept); i.remove(); }; i.oncancel = () => i.remove(); i.click();
    }
    async function record() {
      if (rec) return; stopVoice(); say(''); const to = cur;
      const type = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
      if (!type) { say(L('This browser cannot record.', '这个浏览器不能录音。')); return; }
      rec = { }; let s; try { s = opt.mic ? opt.mic() : await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch (e) { rec = null; say(L('The microphone is off. Allow it for J&J and try again.', '麦克风打不开，请允许 J&J 使用麦克风后再试。')); return; }
      if (closed) { s.getTracks().forEach(t => t.stop()); return; }
      const R = new MediaRecorder(s, { mimeType: type, audioBitsPerSecond: 48000 }), parts = [], t0 = Date.now(); R.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
      const bar = mk('div', 'kxc-rec'), wv = mk('div'), n = mk('b', '', '0:00'); let send = false, secs = 0, asked = false;
      const stop = ok => { if (!rec) return; asked = true; send = ok; secs = Math.round((Date.now() - t0) / 1000); clearInterval(tick); R.state !== 'inactive' && R.stop(); };
      R.onstop = () => { s.getTracks().forEach(t => t.stop()); rec = null; bar.remove(); wv.remove(); row.hidden = false; clearInterval(tick); if (!asked) say(L('The recording stopped by itself — please record again.', '录音中断了，请再录一次。')); if (!send) return; if (Date.now() - t0 < 800 || !parts.length) { say(L('That was too short.', '录音太短了。')); return; }
        const b = new Blob(parts, { type: type.split(';')[0] }); if (cur !== to && !closed) open(to); cur = to; add({ kind: 'voice', blob: b, url: URL.createObjectURL(b), seconds: Math.max(1, secs), size: b.size }); };
      bar.append(mk('i', 'dot'), n, mk('span', 'gap', L('Recording…', '正在录音…')), tbtn(L('Cancel', '取消'), 'kxc-b', () => stop(false)), tbtn(L('Send', '发送'), 'kxc-b pri', () => stop(true)));
      const tick = setInterval(() => { const x = (Date.now() - t0) / 1000; n.textContent = mmss(x); if (x >= 180) stop(true); }, 250);
      rec = { stop }; R.start(1000); row.hidden = true; comp.append(wv, bar); if (window.KXWave) KXWave.on(wv, s, { zh: ZH });
    }
    const row = mk('div', 'kxc-row'), ta = mk('textarea'); ta.rows = 1; ta.maxLength = 4000; ta.placeholder = L('Type a message', '输入信息'); ta.setAttribute('aria-label', ta.placeholder);
    const grow = () => { ta.style.height = 'auto'; ta.style.height = Math.min(120, ta.scrollHeight + 2) + 'px'; sendB.disabled = !ta.value.trim(); };
    const sendText = () => { const v = ta.value.trim(); if (!v || !cur) return; ta.value = ''; grow(); shutEmo(); add({ kind: 'text', body: v }); ta.focus(); };
    let emo = null; const emoB = ib('smile', L('Emoji and funny stickers', '表情和动图'), () => { if (emo) { shutEmo(); return; } emo = KXStick.panel(ZH, t => { if (!cur) return; shutEmo(); add({ kind: 'text', body: t }); }, c => { const i = ta.selectionStart; ta.setRangeText(c, i, ta.selectionEnd, 'end'); grow(); }); comp.prepend(emo); emoB.setAttribute('aria-expanded', 'true'); }), shutEmo = () => { if (emo) emo.remove(); emo = null; emoB.setAttribute('aria-expanded', 'false'); };
    const sendB = ib('send', L('Send', '发送'), sendText, 'go');
    // @ in the group: pick who gets the special notification sound
    const pop = mk('div', 'kxc-pop'); pop.hidden = true; pop.setAttribute('role', 'listbox'); pop.setAttribute('aria-label', L('Tag somebody', '提醒谁')); let hot = 0;
    const label = u => ZH ? u.name : u.host ? 'Mummy' : u.en;
    const query = () => { if (cur !== 'group') return null; const x = /(^|[^A-Za-z0-9_])@([^\s@]{0,20})$/.exec(ta.value.slice(0, ta.selectionStart)); return x ? x[2].toLowerCase() : null; };
    const put = u => { const e = ta.selectionStart, q = query(), a = q == null ? e : e - q.length - 1, t = '@' + label(u) + ' '; ta.setRangeText((q == null && a && !/\s$/.test(ta.value.slice(0, a)) ? ' ' : '') + t, a, e, 'end'); pop.hidden = true; grow(); ta.focus(); };
    const paintPop = () => {
      const q = query(), all = st ? st.members.filter(u => u.username !== ME) : [], hits = q == null ? [] : all.filter(u => [u.name, u.en, u.host ? 'mummy' : ''].some(n => n && n.toLowerCase().startsWith(q)));
      pop.hidden = !hits.length; hot = Math.min(hot, Math.max(0, hits.length - 1)); pop._hits = hits;
      pop.replaceChildren(...hits.map((u, i) => { const b = tbtn('@' + label(u), i === hot ? 'on' : '', () => put(u)); b.setAttribute('role', 'option'); b.setAttribute('aria-selected', String(i === hot)); b.onmousedown = e => e.preventDefault(); return b; }));
    };
    const atB = ib('at', L('Tag somebody', '@ 提醒某人'), () => { ta.focus(); if (query() == null) { const i = ta.selectionStart; ta.setRangeText((i && !/\s$/.test(ta.value.slice(0, i)) ? ' ' : '') + '@', i, ta.selectionEnd, 'end'); grow(); } hot = 0; paintPop(); }); atB.hidden = true;
    ta.onblur = () => setTimeout(() => { if (document.activeElement !== ta) pop.hidden = true; }, 150); ta.onclick = paintPop;
    ta.oninput = () => { grow(); hot = 0; paintPop(); }; ta.onkeydown = e => { e.stopPropagation();
      if (!pop.hidden && !e.isComposing && e.keyCode !== 229) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = pop._hits.length; hot = (hot + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; paintPop(); return; }
        if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); put(pop._hits[hot]); return; }
        if (e.key === 'Escape') { pop.hidden = true; return; }
      } if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); sendText(); } };
    ta.onpaste = e => { const f = [...(e.clipboardData && e.clipboardData.files || [])]; if (f.length) { e.preventDefault(); files(f); } };
    I.root.ondragover = e => e.preventDefault(); I.root.ondrop = e => { e.preventDefault(); if (e.dataTransfer.files.length) files([...e.dataTransfer.files]); };
    row.append(emoB, ib('mic', L('Voice message', '发语音'), record), ib('cam', L('Camera: photo or round video', '相机：拍照或圆形视频'), shoot), ib('img', L('Picture', '发图片'), () => pick('image/*')), ib('file', L('File', '发文件'), () => pick('')), ib('pen', L('Draw', '画画'), () => pad2(b => add({ kind: 'draw', blob: b, url: URL.createObjectURL(b), size: b.size }))), atB, ta, sendB); comp.append(pop, row); grow();

    I.state = s => {
      const first = !st; st = s;
      if (first) { const want = opt.thread, ok = s.threads.some(t => t.thread === want), un = s.threads.find(t => t.unread); open(ok ? want : un && !opt.lock ? un.thread : s.threads[0].thread); return; }
      if (!s.threads.some(t => t.thread === cur)) { if (rec || camO || ta.value.trim() || !s.threads.length) return; open(s.threads[0].thread); return; }   // a friend's chat was hidden again
      paintTabs(); const x = s.threads.find(t => t.thread === cur); if (x && x.rev !== th(cur).rev && th(cur).loaded) load(); else if (x && th(cur).loaded && !player) { const rk = JSON.stringify(x.reads || 0); if (rk !== th(cur).rk) { th(cur).rk = rk; paint(); } } if (x && x.rev === th(cur).rev && x.unread) { th(cur).read = 0; read(); }
    };
    I.viewing = () => seen(I) ? cur : null;
    I.open = t => { if (!opt.lock && st && st.threads.some(x => x.thread === t)) open(t); else if (!st) opt.thread = t; };
    I.refresh = t => { if (st && t === cur) load(true); };
    I.wake = () => { if (st && seen(I)) { th(cur).read = 0; read(); } };
    I.close = () => { closed = true; if (camO) camO.shut(); stopVoice(); if (rec && rec.stop) rec.stop(false); live.delete(I); I.root.remove(); };
    log.appendChild(mk('p', 'kxc-empty', L('Loading…', '加载中…')));
    KX.chatState().then(s => { if (!closed && !st) I.state(s); }).catch(e => { log.replaceChildren(mk('p', 'kxc-empty', L('The chat could not be opened — check the internet.', '聊天打不开，请检查网络。'))); });
    return I;
  }
  addEventListener('kx:chat', e => live.forEach(i => i.state(e.detail)));
  document.addEventListener('visibilitychange', () => live.forEach(i => i.wake()));
  /** Send one picture to a chat from outside the chat box (the call's drawing). Shows at once in an open chat; resolves when it has arrived. */
  async function post(thread, blob) {
    const r = await KX.chatFn({ action: 'send', thread, uid: uuid(), kind: 'draw', seconds: 0, name: '', file: blob });
    KXNav.chatSignal(r.to); live.forEach(i => i.refresh(thread));
  }
  window.KXChat = { mount, post, errText, viewing: () => [...live].map(i => i.viewing()).filter(Boolean) };
})();
