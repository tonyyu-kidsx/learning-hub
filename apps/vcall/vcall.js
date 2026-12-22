'use strict';
/* Mummy’s Video Call — Esther (host) sends invites; 雅格 and 孔明 join. All times are Singapore time (SGT, UTC+8).
 *  • Host: create / change / delete invites, start a call. Children: see their invites, join from 15 minutes before the
 *    start until 3 hours after it (the database checks this — later the host must change the time or send a new invite).
 *  • The call: camera + microphone for everyone (雅格 cannot turn them off), screen sharing, drawing on the shared screen
 *    (or on a whiteboard), no time limit. No points and never a deduction.
 *  • Video and sound go directly between the devices (WebRTC, free public STUN servers, no relay). The devices find each
 *    other through Supabase Realtime “broadcast” messages on the invite’s secret room id (demo mode: BroadcastChannel). */
(function () {
  const APP = 'vcall';
  const HUB = KX.requireApp(APP);
  if (!HUB) return;
  const $ = (s, el = document) => el.querySelector(s);
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (label, cls, fn) => { const b = mk('button', 'btn ' + (cls || ''), label); b.type = 'button'; if (fn) b.onclick = fn; return b; };
  const list = $('#list'), callEl = $('#call');
  const pad = n => String(n).padStart(2, '0');
  // Singapore time helpers (no daylight saving: always UTC+8)
  const sgParts = (ms = Date.now()) => { const d = new Date(ms + 8 * 36e5); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes() }; };
  const sgDate = ms => { const p = sgParts(ms); return `${p.y}-${pad(p.m)}-${pad(p.d)}`; };
  const sgTime = ms => { const p = sgParts(ms); return `${pad(p.h)}:${pad(p.mi)}`; };
  const fromSg = (date, time) => new Date(`${date}T${time}:00+08:00`).toISOString();
  const nice = iso => new Date(iso).toLocaleString('en-GB', { timeZone: 'Asia/Singapore', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false });
  const until = iso => { const m = Math.round((Date.parse(iso) - Date.now()) / 60000); if (m <= 0) return 'now';
    const d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60), mm = m % 60; return [d ? `${d}d` : '', h ? `${h}h` : '', !d && mm ? `${mm}m` : ''].filter(Boolean).join(' ') || '1m'; };
  const errText = e => { const t = String(e && e.message || e);
    return /expired/.test(t) ? 'This invite has expired (more than 3 hours after the start). Ask Mummy to change the time or send a new invite.'
      : /too early/.test(t) ? 'Too early — you can join 15 minutes before the start.' : /not invited/.test(t) ? 'You are not invited to this call.'
      : /bad time/.test(t) ? 'Please choose a time that is not in the past.' : /choose who/.test(t) ? 'Choose who to invite.' : 'Could not connect — check the internet and try again.'; };
  const STATUS = { upcoming: ['📅', 'Upcoming'], open: ['🔴', 'Open now'], expired: ['⌛', 'Expired'] };
  let data = null, refreshT = 0;

  /* =========================================================== lists */
  async function load() {
    try { data = await KX.vcallList(); } catch (e) { list.replaceChildren(mk('p', 'card err', errText(e))); return; }
    if (data.host) host(); else kid();
  }
  function head(title, sub) {
    const h = mk('header', 'hero'); h.append(mk('div', 'kick', 'J&J Learning Space'), mk('h1', '', title), mk('p', '', sub)); return h;
  }
  function chip(v) { const [i, t] = STATUS[v.status] || STATUS.upcoming; return mk('span', 'chip ' + v.status, `${i} ${t}`); }
  function who(v) { return v.invitees.map(k => k.chinese_name || k.display_name.split(' ')[0]).join(' & '); }

  // ---------- host (Esther) ----------
  let editing = null;
  function host() {
    clearInterval(refreshT); refreshT = setInterval(load, 60000);
    list.replaceChildren(head('📞 Mummy’s Video Call', 'Send a call invite to 雅格 and 孔明. Times are Singapore time (SGT). The children can join from 15 minutes before the start until 3 hours after it.'));
    const f = mk('section', 'card form');
    f.appendChild(mk('h2', '', editing ? '✏️ Change the invite' : '➕ New invite'));
    const now = Date.now() + 30 * 60000, rounded = Math.ceil(now / 9e5) * 9e5;
    const v = editing || { title: 'Video call with Mummy', starts_at: new Date(rounded).toISOString(), invitees: data.kids };
    const row = mk('div', 'grid');
    const t = mk('input'); t.value = v.title; t.maxLength = 80; t.id = 'ti';
    const d = mk('input'); d.type = 'date'; d.value = sgDate(Date.parse(v.starts_at)); d.id = 'dt';
    const tm = mk('input'); tm.type = 'time'; tm.step = 300; tm.value = sgTime(Date.parse(v.starts_at)); tm.id = 'tm';
    const lab = (txt, el) => { const l = mk('label'); l.append(mk('span', '', txt), el); return l; };
    row.append(lab('Title', t), lab('Date (SGT)', d), lab('Time (SGT)', tm));
    f.appendChild(row);
    const kb = mk('div', 'who'); kb.appendChild(mk('span', 'lbl', 'Invite'));
    const chosen = new Set((v.invitees || []).map(k => k.username));
    data.kids.forEach(k => { const l = mk('label', 'pick'); const c = mk('input'); c.type = 'checkbox'; c.value = k.username; c.checked = chosen.has(k.username);
      l.append(c, ` ${k.chinese_name || ''} ${k.display_name.split(' ')[0]}`); kb.appendChild(l); });
    f.appendChild(kb);
    const msg = mk('p', 'msg'); const acts = mk('div', 'row');
    acts.appendChild(btn(editing ? '💾 Save changes' : '📨 Send invite', 'primary', async () => {
      const inv = [...kb.querySelectorAll('input:checked')].map(c => c.value);
      if (!d.value || !tm.value) { msg.textContent = 'Choose a date and time.'; return; }
      try { await KX.vcallSave(editing && editing.id, t.value, fromSg(d.value, tm.value), inv); editing = null; await load(); }
      catch (e) { msg.textContent = errText(e); }
    }));
    if (editing) acts.appendChild(btn('Cancel', 'ghost', () => { editing = null; host(); }));
    f.append(acts, msg);
    list.appendChild(f);

    const sec = mk('section', 'card'); sec.appendChild(mk('h2', '', 'Invites'));
    if (!data.invites.length) sec.appendChild(mk('p', 'muted', 'No invites yet.'));
    data.invites.slice().sort((a, b) => (a.status === 'expired') - (b.status === 'expired') || (a.status === 'expired' ? b.starts_at.localeCompare(a.starts_at) : a.starts_at.localeCompare(b.starts_at)))
      .forEach(v => {
        const it = mk('div', 'inv ' + v.status);
        const l = mk('div', 'grow');
        l.append(mk('div', 'when', nice(v.starts_at) + ' SGT'), mk('div', 'ttl', `${v.title} · with ${who(v)}`));
        l.appendChild(mk('div', 'muted small', v.status === 'expired' ? 'Expired — change the time or send it again.' : v.status === 'open' ? `Open until ${nice(v.closes_at)}` : `Starts in ${until(v.starts_at)}`));
        const r = mk('div', 'acts');
        r.appendChild(chip(v));
        if (v.status !== 'expired') r.appendChild(btn('▶ Start call', 'primary small', () => join(v.id)));
        r.appendChild(btn(v.status === 'expired' ? '🕒 Change time' : '✏️ Change', 'small', () => { editing = v; host(); scrollTo(0, 0); }));
        if (v.status === 'expired') r.appendChild(btn('📨 Send again', 'small', () => { editing = Object.assign({}, v, { id: null, starts_at: new Date(Math.ceil((Date.now() + 18e5) / 9e5) * 9e5).toISOString() }); host(); scrollTo(0, 0); }));
        r.appendChild(btn('🗑 Delete', 'small danger', async () => { if (!confirm(`Delete the call on ${nice(v.starts_at)}?`)) return; try { await KX.vcallDelete(v.id); load(); } catch (e) { alert(errText(e)); } }));
        it.append(l, r); sec.appendChild(it);
      });
    list.appendChild(sec);
  }

  // ---------- children ----------
  function kid() {
    clearInterval(refreshT); refreshT = setInterval(load, 30000);
    list.replaceChildren(head('📞 Mummy’s Video Call', 'When Mummy sends a call, it shows here. You can join from 15 minutes before the start. No points and never a deduction.'));
    const sec = mk('section', 'card');
    const inv = data.invites.slice().sort((a, b) => (a.status === 'expired') - (b.status === 'expired') || a.starts_at.localeCompare(b.starts_at));
    if (!inv.length) sec.appendChild(mk('p', 'muted big', 'No call planned right now. 💛'));
    inv.forEach(v => {
      const it = mk('div', 'inv ' + v.status);
      const l = mk('div', 'grow'); l.append(mk('div', 'when', nice(v.starts_at) + ' SGT'), mk('div', 'ttl', `${v.title} · from ${v.host}`));
      l.appendChild(mk('div', 'muted small', v.status === 'expired' ? 'This invite has expired. Ask Mummy to send a new one.' : v.status === 'open' ? 'Mummy’s call is open — join now!' : `Starts in ${until(v.starts_at)} · you can join 15 minutes before`));
      const r = mk('div', 'acts'); r.appendChild(chip(v));
      const j = btn(v.status === 'open' ? '📞 Join now' : 'Join', 'primary', () => join(v.id)); j.disabled = v.status !== 'open'; r.appendChild(j);
      it.append(l, r); sec.appendChild(it);
    });
    list.appendChild(sec);
    if ('Notification' in window && Notification.permission === 'default' && !window.KX_NATIVE) {
      const n = mk('section', 'card note'); n.append(mk('span', '', '🔔 Get a reminder on this computer 30, 15, 5 and 1 minutes before a call (while J&J is open).'),
        btn('Turn on reminders', 'small', async () => { try { await Notification.requestPermission(); } catch (e) { /* ignore */ } n.remove(); }));
      list.appendChild(n);
    }
    list.appendChild(mk('p', 'muted small center', 'Keep J&J open and you will also see a reminder bar 30, 15, 5 and 1 minutes before the call.'));
  }

  /* =========================================================== signalling */
  function Signal(room, onMsg) {
    let ws = null, ref = 0, hb = 0, closed = false, ready = false; const queue = [];
    const topic = `realtime:vc-${room}`;
    if (!KX.LIVE) {   // demo: other tabs of this browser
      const bc = new BroadcastChannel('vc-' + room); bc.onmessage = e => onMsg(e.data);
      return { send: m => bc.postMessage(JSON.parse(JSON.stringify(m))), close: () => bc.close(), onopen: null };
    }
    const cfg = window.KX_CONFIG || {};
    const api = {
      send(m) { const f = { topic, event: 'broadcast', payload: { type: 'broadcast', event: 'msg', payload: m }, ref: String(++ref), join_ref: '1' };
        if (ready && ws && ws.readyState === 1) ws.send(JSON.stringify(f)); else queue.push(f); },
      close() { closed = true; clearInterval(hb); try { ws && ws.close(); } catch (e) { /* closed */ } },
      onopen: null,
    };
    function connect() {
      const url = cfg.supabaseUrl.replace(/^http/, 'ws').replace(/\/$/, '') + `/realtime/v1/websocket?apikey=${encodeURIComponent(cfg.supabaseAnonKey)}&vsn=1.0.0`;
      ws = new WebSocket(url); ready = false;
      ws.onopen = () => {
        ws.send(JSON.stringify({ topic, event: 'phx_join', ref: String(++ref), join_ref: '1',
          payload: { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: false }, access_token: cfg.supabaseAnonKey } }));
        clearInterval(hb); hb = setInterval(() => { try { ws.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(++ref) })); } catch (e) { /* reconnects */ } }, 25000);
      };
      ws.onmessage = e => {
        let m; try { m = JSON.parse(e.data); } catch (er) { return; }
        if (m.event === 'phx_reply' && m.topic === topic && m.payload && m.payload.status === 'ok' && !ready) {
          ready = true; while (queue.length) ws.send(JSON.stringify(queue.shift())); api.onopen && api.onopen(); return;
        }
        if (m.event === 'broadcast' && m.payload && m.payload.event === 'msg') onMsg(m.payload.payload);
      };
      ws.onclose = () => { clearInterval(hb); ready = false; if (!closed) setTimeout(connect, 2000); };
      ws.onerror = () => { try { ws.close(); } catch (e) { /* closed */ } };
    }
    connect();
    return api;
  }

  /* =========================================================== the call */
  const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }, { urls: 'stun:stun.cloudflare.com:3478' }];
  let C = null;   // the current call
  async function join(id) {
    let j;
    try { j = await KX.vcallJoin(id); } catch (e) { alert(errText(e)); load(); return; }
    clearInterval(refreshT);
    list.hidden = true; callEl.hidden = false; document.body.classList.add('incall');
    const nb = document.querySelector('nav'); callEl.style.top = Math.max(0, nb ? nb.getBoundingClientRect().bottom : 56) + 'px';
    callEl.replaceChildren(mk('div', 'connecting', '📷 Turning on your camera and microphone…'));
    let local;
    try { local = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (e) {
      callEl.replaceChildren(mk('div', 'connecting', '⚠️ The camera or microphone could not be turned on. Please allow them for J&J (System Settings → Privacy & Security → Camera / Microphone) and try again.'));
      callEl.firstChild.appendChild(btn('Back', 'primary', leave)); return;
    }
    C = { id: `${j.me.username}-${Math.random().toString(36).slice(2, 8)}`, me: j.me, invite: j.invite, local, peers: new Map(), screen: null,
          mic: true, cam: true, draw: false, color: j.me.host ? '#ff3b6b' : j.me.username === 'jacobgao' ? '#2f9bff' : '#2ec27e', strokes: [] };
    buildCall();
    if (!KX.LIVE) window.__vc = C;   // demo mode only: lets tests look inside the call
    C.sig = Signal(j.room, onSignal);
    const hello = () => C && C.sig.send({ t: 'hello', from: C.id, name: C.me.name, host: C.me.host, locked: C.me.locked, mic: C.mic, cam: C.cam, screen: C.screen && C.screen.id });
    C.sig.onopen = hello; if (!KX.LIVE) hello();
    C.helloT = setInterval(hello, 15000);   // late joiners and reconnects find everyone
    addEventListener('beforeunload', bye);
  }
  function bye() { if (C && C.sig) C.sig.send({ t: 'bye', from: C.id }); }

  function peer(pid, info) {
    let p = C.peers.get(pid);
    if (p) { Object.assign(p.info, info || {}); paintTile(p); return p; }
    const pc = new RTCPeerConnection({ iceServers: ICE });
    p = { id: pid, pc, info: Object.assign({}, info), polite: C.id > pid, making: false, ignore: false, streams: new Map(), tile: null };
    C.peers.set(pid, p);
    C.local.getTracks().forEach(t => pc.addTrack(t, C.local));
    if (C.screen) C.screen.getTracks().forEach(t => pc.addTrack(t, C.screen));
    pc.onnegotiationneeded = async () => {
      // the first offer always comes from the “impolite” side, so the two never start at the same moment
      if (p.polite && !pc.remoteDescription) return;
      try { p.making = true; await pc.setLocalDescription(); C.sig.send({ t: 'sdp', from: C.id, to: pid, sdp: pc.localDescription }); }
      catch (e) { console.error(e); } finally { p.making = false; }
    };
    pc.onicecandidate = e => { if (e.candidate) C.sig.send({ t: 'ice', from: C.id, to: pid, c: e.candidate }); };
    pc.ontrack = e => { const s = e.streams[0]; if (!s) return; p.streams.set(s.id, s); s.onremovetrack = () => { if (!s.getTracks().length) p.streams.delete(s.id); layout(); }; layout(); };
    pc.onconnectionstatechange = () => {
      paintTile(p);
      if (pc.connectionState === 'failed') { try { pc.restartIce(); } catch (e) { /* old browser */ } }
    };
    layout();
    return p;
  }
  async function onSignal(m) {
    if (!C || !m || m.from === C.id || (m.to && m.to !== C.id)) return;
    if (m.t === 'hello') {
      const known = C.peers.has(m.from), user = String(m.from).split('-')[0];
      if (!known) C.peers.forEach(p => { if (p.id !== m.from && p.id.split('-')[0] === user) dropPeer(p.id); });   // the same person came back (reload / reconnect)
      peer(m.from, { name: m.name, host: m.host, locked: m.locked, mic: m.mic, cam: m.cam, screen: m.screen || null });
      if (!known) C.sig.send({ t: 'hello', from: C.id, to: m.from, name: C.me.name, host: C.me.host, locked: C.me.locked, mic: C.mic, cam: C.cam, screen: C.screen && C.screen.id });
      if (!known && C.strokes.length && C.me.host) C.sig.send({ t: 'strokes', from: C.id, to: m.from, s: C.strokes.slice(-400) });
      layout(); return;
    }
    const p = C.peers.get(m.from) || (m.t === 'sdp' || m.t === 'ice' ? peer(m.from, {}) : null);
    if (m.t === 'sdp') {
      const pc = p.pc, offer = m.sdp.type === 'offer';
      const collision = offer && (p.making || pc.signalingState !== 'stable');
      p.ignore = !p.polite && collision; if (p.ignore) return;
      try {
        await pc.setRemoteDescription(m.sdp);
        if (offer) { await pc.setLocalDescription(); C.sig.send({ t: 'sdp', from: C.id, to: m.from, sdp: pc.localDescription }); }
      } catch (e) { console.error(e); }
    } else if (m.t === 'ice') {
      try { await p.pc.addIceCandidate(m.c); } catch (e) { if (!p.ignore) console.warn(e); }
    } else if (m.t === 'state') { Object.assign(p.info, { mic: m.mic, cam: m.cam }); paintTile(p); }
    else if (m.t === 'share') { p.info.screen = m.screen || null; layout(); }
    else if (m.t === 'draw') { const first = !C.strokes.length; C.strokes.push(m.s); if (first) layout(); else drawStroke(m.s); }
    else if (m.t === 'strokes') { if (!C.strokes.length) { C.strokes = m.s || []; layout(); redraw(); } }
    else if (m.t === 'clear') { C.strokes = []; redraw(); layout(); }
    else if (m.t === 'bye') { dropPeer(m.from); }
  }
  function dropPeer(pid) { const p = C && C.peers.get(pid); if (!p) return; try { p.pc.close(); } catch (e) { /* closed */ } if (p.tile) p.tile.remove(); C.peers.delete(pid); layout(); }

  /* ---------- call screen ---------- */
  function buildCall() {
    const top = mk('div', 'ctop');
    top.append(mk('div', 'ctitle', `📞 ${C.invite.title}`), mk('div', 'ctime', ''));
    const stage = mk('div', 'stage'); const board = mk('div', 'board'); const sv = mk('video'); sv.autoplay = true; sv.playsInline = true; sv.muted = true; sv.onresize = () => redraw();
    const cv = mk('canvas', 'ink'); board.append(sv, cv); stage.appendChild(board);
    const tiles = mk('div', 'tiles');
    const bar = mk('div', 'cbar');
    C.ui = { top, stage, board, sv, cv, tiles, bar };
    C.ui.micB = btn('', 'cb', toggleMic); C.ui.camB = btn('', 'cb', toggleCam);
    C.ui.shareB = btn('🖥️ Share screen', 'cb', toggleShare);
    C.ui.drawB = btn('✏️ Draw', 'cb', () => { C.draw = !C.draw; paintBar(); layout(); });
    C.ui.colors = mk('div', 'colors');
    ['#ff3b6b', '#2f9bff', '#2ec27e', '#ffb020', '#111111'].forEach(c => { const s = mk('button', 'sw'); s.type = 'button'; s.style.background = c; s.setAttribute('aria-label', 'Pen colour');
      s.onclick = () => { C.color = c; paintBar(); }; s.dataset.c = c; C.ui.colors.appendChild(s); });
    C.ui.clearB = btn('🧽 Clear', 'cb', () => { C.strokes = []; redraw(); layout(); C.sig.send({ t: 'clear', from: C.id }); });
    C.ui.leaveB = btn('Leave', 'cb leave', leave);
    bar.append(C.ui.micB, C.ui.camB, C.ui.shareB, C.ui.drawB, C.ui.colors, C.ui.clearB, C.ui.leaveB);
    const main = mk('div', 'cmain'); main.append(stage, tiles);
    callEl.replaceChildren(top, main, bar);
    // my own tile
    C.selfTile = mk('div', 'tile me'); const v = mk('video'); v.autoplay = true; v.playsInline = true; v.muted = true; v.srcObject = C.local;
    C.selfTile.append(v, mk('div', 'nm', `${C.me.name} (you)`)); tiles.appendChild(C.selfTile);
    if (C.me.locked) C.selfTile.appendChild(mk('div', 'lock', '🔒 camera & mic stay on'));
    inkSetup(cv);
    const t0 = Date.now(); C.clock = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); C.ui.top.querySelector('.ctime').textContent = `${Math.floor(s / 3600) ? Math.floor(s / 3600) + ':' : ''}${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`; }, 1000);
    // 雅格: camera and microphone must stay on — if something turns them off, turn them straight back on
    if (C.me.locked) C.lockT = setInterval(() => { C.local.getTracks().forEach(t => { if (!t.enabled) t.enabled = true; }); if (C.local.getTracks().some(t => t.readyState === 'ended')) relock(); }, 1000);
    paintBar(); layout();
  }
  async function relock() {
    clearInterval(C.lockT);
    try { const s = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      s.getTracks().forEach(t => { const old = C.local.getTracks().find(x => x.kind === t.kind); if (old) C.local.removeTrack(old); C.local.addTrack(t);
        C.peers.forEach(p => { const snd = p.pc.getSenders().find(x => x.track && x.track.kind === t.kind && (!C.screen || !C.screen.getTracks().includes(x.track))); if (snd) snd.replaceTrack(t); }); });
      C.selfTile.querySelector('video').srcObject = C.local;
    } catch (e) { alert('Please turn your camera and microphone back on — they must stay on during Mummy’s call.'); }
    C.lockT = setInterval(() => { C.local.getTracks().forEach(t => { if (!t.enabled) t.enabled = true; }); if (C.local.getTracks().some(t => t.readyState === 'ended')) relock(); }, 1000);
  }
  function paintBar() {
    const u = C.ui;
    u.micB.textContent = C.mic ? '🎤 Mic on' : '🔇 Mic off'; u.micB.classList.toggle('off', !C.mic);
    u.camB.textContent = C.cam ? '📷 Camera on' : '🚫 Camera off'; u.camB.classList.toggle('off', !C.cam);
    u.micB.disabled = u.camB.disabled = !!C.me.locked;
    if (C.me.locked) { u.micB.title = u.camB.title = 'Camera and microphone stay on during Mummy’s call'; }
    u.shareB.textContent = C.screen ? '⏹ Stop sharing' : '🖥️ Share screen'; u.shareB.classList.toggle('on', !!C.screen);
    u.drawB.classList.toggle('on', C.draw);
    u.colors.hidden = u.clearB.hidden = !C.draw;
    [...u.colors.children].forEach(s => s.classList.toggle('on', s.dataset.c === C.color));
  }
  function toggleMic() { if (C.me.locked) return; C.mic = !C.mic; C.local.getAudioTracks().forEach(t => { t.enabled = C.mic; }); paintBar(); C.sig.send({ t: 'state', from: C.id, mic: C.mic, cam: C.cam }); }
  function toggleCam() { if (C.me.locked) return; C.cam = !C.cam; C.local.getVideoTracks().forEach(t => { t.enabled = C.cam; }); paintBar(); C.sig.send({ t: 'state', from: C.id, mic: C.mic, cam: C.cam }); }
  async function toggleShare() {
    if (C.screen) return stopShare();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      alert(window.KX_NATIVE ? 'Screen sharing is not available inside the Mac app. Open J&J Learning Space in Chrome or Safari to share your screen.' : 'This browser cannot share the screen. Please use Chrome or Safari on a computer.');
      return;
    }
    let s; try { s = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 15 }, audio: false }); } catch (e) { return; }
    C.screen = s;
    s.getVideoTracks()[0].onended = stopShare;
    C.peers.forEach(p => s.getTracks().forEach(t => p.pc.addTrack(t, s)));
    C.sig.send({ t: 'share', from: C.id, screen: s.id });
    paintBar(); layout();
  }
  function stopShare() {
    if (!C || !C.screen) return;
    const tr = C.screen.getTracks(); tr.forEach(t => t.stop());
    C.peers.forEach(p => p.pc.getSenders().forEach(snd => { if (snd.track && tr.includes(snd.track)) { try { p.pc.removeTrack(snd); } catch (e) { /* closed */ } } }));
    C.screen = null; C.sig.send({ t: 'share', from: C.id, screen: null });
    paintBar(); layout();
  }

  /* ---------- layout: a shared screen (or the whiteboard while drawing) goes on the big stage, faces in the tiles ---------- */
  function camStream(p) { for (const [id, s] of p.streams) if (id !== p.info.screen) return s; return null; }
  function layout() {
    if (!C || !C.ui) return;
    const sharer = C.screen ? { me: true, s: C.screen, name: 'You' } : [...C.peers.values()].map(p => p.info.screen && p.streams.get(p.info.screen) ? { s: p.streams.get(p.info.screen), name: p.info.name } : null).find(Boolean);
    const u = C.ui;
    const showStage = !!sharer || C.draw || C.strokes.length > 0;   // drawings stay visible for everyone until cleared
    callEl.classList.toggle('staged', showStage);
    u.board.classList.toggle('white', !sharer);
    if (sharer) { if (u.sv.srcObject !== sharer.s) u.sv.srcObject = sharer.s; u.sv.hidden = false; u.top.querySelector('.ctitle').textContent = `🖥️ ${sharer.name} ${sharer.me ? 'are' : 'is'} sharing the screen`; }
    else { u.sv.srcObject = null; u.sv.hidden = true; u.top.querySelector('.ctitle').textContent = `📞 ${C.invite.title}`; }
    u.cv.classList.toggle('active', C.draw);
    C.peers.forEach(p => { if (!p.tile) { p.tile = mk('div', 'tile'); const v = mk('video'); v.autoplay = true; v.playsInline = true; p.tile.append(v, mk('div', 'nm', ''), mk('div', 'st', '')); u.tiles.appendChild(p.tile); }
      const v = p.tile.querySelector('video'), s = camStream(p); if (s && v.srcObject !== s) v.srcObject = s; paintTile(p); });
    u.tiles.dataset.n = String(C.peers.size + 1);
    requestAnimationFrame(() => { sizeInk(); redraw(); });
    if (!C.peers.size) { if (!u.wait) { u.wait = mk('div', 'waiting', C.me.host ? 'Waiting for 雅格 and 孔明 to join…' : 'Waiting for Mummy…'); u.tiles.appendChild(u.wait); } }
    else if (u.wait) { u.wait.remove(); u.wait = null; }
  }
  function paintTile(p) {
    if (!p.tile) return;
    const i = p.info, st = p.pc.connectionState;
    p.tile.querySelector('.nm').textContent = `${i.name || '…'}${i.host ? ' · Mummy' : ''}${i.mic === false ? ' 🔇' : ''}`;
    p.tile.querySelector('.st').textContent = st === 'connected' ? (i.cam === false ? '🚫 camera off' : '') : st === 'failed' ? '⚠️ could not connect' : '⏳ connecting…';
    p.tile.classList.toggle('camoff', i.cam === false);
  }

  /* ---------- drawing (shared, in coordinates 0–1 of the stage) ---------- */
  function inkSetup(cv) {
    let cur = null, buf = [], sendT = 0;
    const pt = e => { const r = cv.getBoundingClientRect(), a = area(r.width, r.height); return [+((e.clientX - r.left - a.x) / a.w).toFixed(4), +((e.clientY - r.top - a.y) / a.h).toFixed(4)]; };
    const flush = () => { if (!cur || buf.length < 2) return; const s = { c: cur.c, w: cur.w, p: buf.slice() }; C.strokes.push(s); C.sig.send({ t: 'draw', from: C.id, s }); buf = [buf[buf.length - 1]]; };
    cv.addEventListener('pointerdown', e => { if (!C.draw) return; cv.setPointerCapture(e.pointerId); cur = { c: C.color, w: 4 }; buf = [pt(e)]; });
    cv.addEventListener('pointermove', e => { if (!cur) return; const p = pt(e); const a = buf[buf.length - 1]; buf.push(p); drawStroke({ c: cur.c, w: cur.w, p: [a, p] });
      if (Date.now() - sendT > 70) { sendT = Date.now(); flush(); } });
    const up = () => { flush(); cur = null; buf = []; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    addEventListener('resize', sizeInk);
  }
  /** Where the shared picture sits inside the stage (letterboxed); drawings are stored relative to it, so they line up on every screen size. */
  function area(W, H) {
    const v = C && C.ui && C.ui.sv;
    if (!v || v.hidden || !v.videoWidth) return { x: 0, y: 0, w: W, h: H };
    const k = Math.min(W / v.videoWidth, H / v.videoHeight), w = v.videoWidth * k, h = v.videoHeight * k;
    return { x: (W - w) / 2, y: (H - h) / 2, w, h };
  }
  function sizeInk() { if (!C || !C.ui) return; const cv = C.ui.cv, r = cv.getBoundingClientRect(); if (!r.width) return;
    const w = Math.round(r.width * devicePixelRatio), h = Math.round(r.height * devicePixelRatio); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; redraw(); } }
  function drawStroke(s) {
    if (!C || !C.ui) return; const cv = C.ui.cv, g = cv.getContext('2d'); if (!cv.width) return;
    g.strokeStyle = s.c; g.lineWidth = s.w * devicePixelRatio; g.lineCap = g.lineJoin = 'round';
    const a = area(cv.width, cv.height);
    g.beginPath(); s.p.forEach(([x, y], i) => { const X = a.x + x * a.w, Y = a.y + y * a.h; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); }); g.stroke();
  }
  function redraw() { if (!C || !C.ui) return; const cv = C.ui.cv; cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); C.strokes.forEach(drawStroke); }

  function leave() {
    if (C) {
      bye(); clearInterval(C.helloT); clearInterval(C.clock); clearInterval(C.lockT);
      if (C.screen) C.screen.getTracks().forEach(t => t.stop());
      if (C.local) C.local.getTracks().forEach(t => t.stop());
      C.peers.forEach(p => { try { p.pc.close(); } catch (e) { /* closed */ } });
      if (C.sig) C.sig.close();
      removeEventListener('beforeunload', bye);
      C = null;
    }
    callEl.hidden = true; callEl.replaceChildren(); list.hidden = false; document.body.classList.remove('incall');
    history.replaceState(null, '', location.pathname);
    load();
  }
  if (window.KXNav) KXNav.guard = () => !C || confirm('Leave the video call?');

  /* =========================================================== start */
  const want = new URLSearchParams(location.search).get('join');
  load().then(() => { if (want) join(want); });
})();
