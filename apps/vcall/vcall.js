'use strict';
/* Mummy’s Video Call — Esther (host) and 雅格 / 孔明. All times are Singapore time (SGT, UTC+8).
 *  • Mummy’s side is in Chinese, the children’s side in English.
 *  • Planned calls: Mummy sends / changes / deletes invites; children join from 15 minutes before the start until 3 hours
 *    after it (the database checks this — later Mummy must change the time or send a new invite).
 *  • Direct calls (no invite): a child calls Mummy, or Mummy calls one or both children. The other side rings on any page
 *    of J&J (ring sound + spoken “雅格正在打视频电话给你” for Mummy / “Mummy is calling you” for the children, and an Apple
 *    notification in the Mac app); see common/nav.js. Unanswered after 60 seconds → “no answer”.
 *  • In the call: camera + microphone for everyone (雅格 cannot turn them off), screen sharing, drawing on the shared
 *    screen (or a whiteboard), no time limit. No points and never a deduction.
 *  • Video and sound go directly between the devices (WebRTC, free public STUN servers, no relay). The devices find each
 *    other through KX.channel (Supabase Realtime broadcast) on the call’s secret room id. */
(function () {
  const APP = 'vcall';
  const HUB = KX.requireApp(APP);
  if (!HUB) return;
  const $ = (s, el = document) => el.querySelector(s);
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (label, cls, fn) => { const b = mk('button', 'btn ' + (cls || ''), label); b.type = 'button'; if (fn) b.onclick = fn; return b; };
  const list = $('#list'), callEl = $('#call');
  const ZH = KX.isHost();                       // Mummy’s side is in Chinese
  const L = (en, zh) => (ZH ? zh : en);
  document.documentElement.lang = ZH ? 'zh-CN' : 'en';
  document.title = L('Mummy’s Video Call', '妈妈视频通话');
  const pad = n => String(n).padStart(2, '0');
  // Singapore time helpers (no daylight saving: always UTC+8)
  const sgParts = (ms = Date.now()) => { const d = new Date(ms + 8 * 36e5); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes() }; };
  const sgDate = ms => { const p = sgParts(ms); return `${p.y}-${pad(p.m)}-${pad(p.d)}`; };
  const sgTime = ms => { const p = sgParts(ms); return `${pad(p.h)}:${pad(p.mi)}`; };
  const fromSg = (date, time) => new Date(`${date}T${time}:00+08:00`).toISOString();
  const WD = ['日', '一', '二', '三', '四', '五', '六'];
  const nice = iso => { if (!ZH) return new Date(iso).toLocaleString('en-GB', { timeZone: 'Asia/Singapore', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false });
    const ms = Date.parse(iso), p = sgParts(ms), wd = new Date(ms + 8 * 36e5).getUTCDay(); return `${p.m}月${p.d}日 周${WD[wd]} ${pad(p.h)}:${pad(p.mi)}`; };
  const until = iso => { const m = Math.round((Date.parse(iso) - Date.now()) / 60000); if (m <= 0) return L('now', '现在');
    const d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60), mm = m % 60;
    return ZH ? ([d ? `${d}天` : '', h ? `${h}小时` : '', !d && mm ? `${mm}分钟` : ''].join('') || '1分钟') : ([d ? `${d}d` : '', h ? `${h}h` : '', !d && mm ? `${mm}m` : ''].filter(Boolean).join(' ') || '1m'); };
  const errText = e => { const t = String(e && e.message || e);
    return /expired/.test(t) ? L('This invite has expired (more than 3 hours after the start). Ask Mummy to change the time or send a new invite.', '这个邀请已过期(开始后超过 3 小时)。请修改时间或重新发送。')
      : /too early/.test(t) ? L('Too early — you can join 15 minutes before the start.', '还没到时间。')
      : /not invited/.test(t) ? L('You are not invited to this call.', '没有被邀请。')
      : /bad time/.test(t) ? L('Please choose a time that is not in the past.', '请选择一个还没过去的时间。')
      : /choose who/.test(t) ? L('Choose who to call.', '请选择要邀请/呼叫的孩子。')
      : /no host/.test(t) ? L('Mummy’s account is not set up yet.', '还没有设置妈妈的账号。')
      : L('Could not connect — check the internet and try again.', '连接失败,请检查网络后再试。'); };
  const STATUS = { upcoming: ['📅', L('Upcoming', '未开始')], open: ['🔴', L('Open now', '可以进入')], expired: ['⌛', L('Expired', '已过期')] };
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
  const kname = k => (ZH ? (k.chinese_name || k.display_name.split(' ')[0]) : (k.display_name.split(' ')[0]));
  function who(v) { return v.invitees.map(kname).join(ZH ? '、' : ' & '); }

  // ---------- host (Esther) — Chinese ----------
  let editing = null;
  function host() {
    clearInterval(refreshT); refreshT = setInterval(() => { if (!C) load(); }, 60000);
    list.replaceChildren(head('📞 妈妈视频通话', '可以直接呼叫孩子,也可以预约通话。时间都是新加坡时间。预约的通话,孩子可以在开始前 15 分钟到开始后 3 小时内进入。'));
    // call now
    const now = mk('section', 'card callnow');
    now.appendChild(mk('h2', '', '📞 现在呼叫'));
    const row = mk('div', 'row');
    data.kids.forEach(k => row.appendChild(btn(`📞 呼叫${kname(k)}`, 'primary big', () => callNow([k.username]))));
    if (data.kids.length > 1) row.appendChild(btn('📞 同时呼叫两个孩子', 'big', () => callNow(data.kids.map(k => k.username))));
    now.append(row, mk('p', 'muted small', '孩子那边会响铃(打开 J&J 时)。60 秒没人接就自动挂断。'));
    list.appendChild(now);

    const f = mk('section', 'card form');
    f.appendChild(mk('h2', '', editing ? '✏️ 修改邀请' : '➕ 预约通话'));
    const rounded = Math.ceil((Date.now() + 30 * 60000) / 9e5) * 9e5;
    const v = editing || { title: '和妈妈视频', starts_at: new Date(rounded).toISOString(), invitees: data.kids };
    const grid = mk('div', 'grid');
    const t = mk('input'); t.value = v.title; t.maxLength = 80; t.id = 'ti';
    const d = mk('input'); d.type = 'date'; d.value = sgDate(Date.parse(v.starts_at)); d.id = 'dt';
    const tm = mk('input'); tm.type = 'time'; tm.step = 300; tm.value = sgTime(Date.parse(v.starts_at)); tm.id = 'tm';
    const lab = (txt, el) => { const l = mk('label'); l.append(mk('span', '', txt), el); return l; };
    grid.append(lab('标题', t), lab('日期(新加坡时间)', d), lab('时间(新加坡时间)', tm));
    f.appendChild(grid);
    const kb = mk('div', 'who'); kb.appendChild(mk('span', 'lbl', '邀请'));
    const chosen = new Set((v.invitees || []).map(k => k.username));
    data.kids.forEach(k => { const l = mk('label', 'pick'); const c = mk('input'); c.type = 'checkbox'; c.value = k.username; c.checked = chosen.has(k.username);
      l.append(c, ` ${kname(k)}`); kb.appendChild(l); });
    f.appendChild(kb);
    const msg = mk('p', 'msg'); const acts = mk('div', 'row');
    acts.appendChild(btn(editing && editing.id ? '💾 保存修改' : '📨 发送邀请', 'primary', async () => {
      const inv = [...kb.querySelectorAll('input:checked')].map(c => c.value);
      if (!d.value || !tm.value) { msg.textContent = '请选择日期和时间。'; return; }
      try { await KX.vcallSave(editing && editing.id, t.value, fromSg(d.value, tm.value), inv); editing = null; await load(); }
      catch (e) { msg.textContent = errText(e); }
    }));
    if (editing) acts.appendChild(btn('取消', 'ghost', () => { editing = null; host(); }));
    f.append(acts, msg);
    list.appendChild(f);

    const sec = mk('section', 'card'); sec.appendChild(mk('h2', '', '预约的通话'));
    if (!data.invites.length) sec.appendChild(mk('p', 'muted', '还没有预约。'));
    data.invites.slice().sort((a, b) => (a.status === 'expired') - (b.status === 'expired') || (a.status === 'expired' ? b.starts_at.localeCompare(a.starts_at) : a.starts_at.localeCompare(b.starts_at)))
      .forEach(v => {
        const it = mk('div', 'inv ' + v.status);
        const l = mk('div', 'grow');
        l.append(mk('div', 'when', nice(v.starts_at)), mk('div', 'ttl', `${v.title} · ${who(v)}`));
        l.appendChild(mk('div', 'muted small', v.status === 'expired' ? '已过期 — 修改时间或重新发送。' : v.status === 'open' ? `可以进入,直到 ${nice(v.closes_at)}` : `${until(v.starts_at)}后开始`));
        const r = mk('div', 'acts');
        r.appendChild(chip(v));
        if (v.status !== 'expired') r.appendChild(btn('▶ 开始通话', 'primary small', () => join(v.id)));
        r.appendChild(btn(v.status === 'expired' ? '🕒 修改时间' : '✏️ 修改', 'small', () => { editing = v; host(); scrollTo(0, 0); }));
        if (v.status === 'expired') r.appendChild(btn('📨 重新发送', 'small', () => { editing = Object.assign({}, v, { id: null, starts_at: new Date(Math.ceil((Date.now() + 18e5) / 9e5) * 9e5).toISOString() }); host(); scrollTo(0, 0); }));
        r.appendChild(btn('🗑 删除', 'small danger', async () => { if (!confirm(`删除 ${nice(v.starts_at)} 的通话?`)) return; try { await KX.vcallDelete(v.id); load(); } catch (e) { alert(errText(e)); } }));
        it.append(l, r); sec.appendChild(it);
      });
    list.appendChild(sec);
    notifyCard();
  }

  // ---------- children — English ----------
  function kid() {
    clearInterval(refreshT); refreshT = setInterval(() => { if (!C) load(); }, 30000);
    list.replaceChildren(head('📞 Mummy’s Video Call', 'Call Mummy any time, or join a call Mummy has planned. No points and never a deduction.'));
    const now = mk('section', 'card callnow');
    now.append(mk('h2', '', '📞 Call Mummy now'), mk('p', 'muted small', 'Mummy’s phone or computer rings (when J&J is open there). If she doesn’t answer in 60 seconds, try again later.'));
    now.appendChild(btn('📞 Call Mummy', 'primary big', () => callNow([])));
    list.appendChild(now);
    const sec = mk('section', 'card'); sec.appendChild(mk('h2', '', 'Planned calls'));
    const inv = data.invites.slice().sort((a, b) => (a.status === 'expired') - (b.status === 'expired') || a.starts_at.localeCompare(b.starts_at));
    if (!inv.length) sec.appendChild(mk('p', 'muted', 'No call planned right now. 💛'));
    inv.forEach(v => {
      const it = mk('div', 'inv ' + v.status);
      const l = mk('div', 'grow'); l.append(mk('div', 'when', nice(v.starts_at) + ' SGT'), mk('div', 'ttl', `${v.title} · from ${v.host}`));
      l.appendChild(mk('div', 'muted small', v.status === 'expired' ? 'This invite has expired. Ask Mummy to send a new one.' : v.status === 'open' ? 'Mummy’s call is open — join now!' : `Starts in ${until(v.starts_at)} · you can join 15 minutes before`));
      const r = mk('div', 'acts'); r.appendChild(chip(v));
      const j = btn(v.status === 'open' ? '📞 Join now' : 'Join', 'primary', () => join(v.id)); j.disabled = v.status !== 'open'; r.appendChild(j);
      it.append(l, r); sec.appendChild(it);
    });
    list.appendChild(sec);
    notifyCard();
    list.appendChild(mk('p', 'muted small center', 'Keep J&J open and you will see a reminder 30, 15, 5 and 1 minutes before a planned call.'));
  }
  function notifyCard() {
    if (window.KX_NATIVE || !('Notification' in window) || Notification.permission !== 'default') return;
    const n = mk('section', 'card note'); n.append(mk('span', '', L('🔔 Get call rings and reminders as notifications on this computer (while J&J is open).', '🔔 在这台电脑上用通知提醒来电和预约(J&J 打开时)。')),
      btn(L('Turn on notifications', '打开通知'), 'small', async () => { try { await Notification.requestPermission(); } catch (e) { /* ignore */ } n.remove(); }));
    list.appendChild(n);
  }

  /* =========================================================== direct call: ring the other side */
  let ringer = null;   // { rc, id, to, t0, timer, answered, declined: Set }
  async function callNow(to) {
    let r, ch;
    try { r = await KX.vcallCall(to); ch = await KX.vcallRing(); } catch (e) { alert(errText(e)); return; }
    const rc = KX.channel('vcring-' + ch.channel, m => {
      if (!ringer || !m || m.id !== ringer.id) return;
      if (m.t === 'accept') { ringer.answered = true; ringStop(false); }
      if (m.t === 'decline') { ringer.declined.add(m.by); if (ringer.declined.size >= ringer.to.length && !ringer.answered) ringEnd(m.busy ? 'busy' : 'declined'); }
    });
    ringer = { rc, id: r.id, to: r.to || [], t0: Date.now(), answered: false, declined: new Set() };
    const msg = { t: 'ring', id: r.id, to: ringer.to, from: ch.username, fromName: ch.name, fromHost: ch.host };
    const send = () => { if (ringer) rc.send(Object.assign({}, msg, { at: Date.now() })); };
    rc.onopen = send; send();
    ringer.timer = setInterval(() => { if (!ringer) return; if (Date.now() - ringer.t0 > 60000) ringEnd('noanswer'); else send(); }, 3000);
    join(r.id, true);
  }
  function ringStop(cancel) {
    if (!ringer) return;
    clearInterval(ringer.timer); ringback(false);
    if (cancel) ringer.rc.send({ t: 'cancel', id: ringer.id });
    const rc = ringer.rc; setTimeout(() => rc.close(), 1500);
    ringer = null;
    if (C && C.ui && C.ui.ringing) { C.ui.ringing.remove(); C.ui.ringing = null; }
  }
  function ringEnd(why) {
    const toName = ZH ? '孩子' : 'Mummy';
    ringStop(true);
    if (!C || !C.ui) return;
    const o = mk('div', 'ringing'); o.append(mk('div', 'big', why === 'noanswer' ? L('😴 Mummy didn’t answer', `😴 ${toName}没有接听`) : why === 'busy' ? L('📵 Mummy is busy in another call', '📵 对方正在通话中') : L('📵 Mummy can’t answer right now', `📵 ${toName}现在不方便接听`)),
      mk('p', '', L('Try again a bit later.', '请稍后再试。')), btn(L('OK', '好的'), 'primary', leave));
    callEl.appendChild(o); C.ui.ringing = o;
  }
  // gentle ring-back tone while waiting (the person being called hears the ring)
  let rbT = 0, rbCtx = null;
  function ringback(on) {
    clearInterval(rbT); if (!on) return;
    const beep = () => { try { rbCtx = rbCtx || new (window.AudioContext || window.webkitAudioContext)(); const A = rbCtx, t = A.currentTime;
      [0, 0.5].forEach(dt => { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = 440; const o2 = A.createOscillator(); o2.frequency.value = 480;
        g.gain.setValueAtTime(0.0001, t + dt); g.gain.exponentialRampToValueAtTime(0.06, t + dt + 0.03); g.gain.setValueAtTime(0.06, t + dt + 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.42);
        o.connect(g); o2.connect(g); g.connect(A.destination); o.start(t + dt); o2.start(t + dt); o.stop(t + dt + 0.45); o2.stop(t + dt + 0.45); }); } catch (e) { /* no sound */ } };
    beep(); rbT = setInterval(beep, 3000);
  }

  /* =========================================================== the call */
  // Fallback only (when Agora is not set up): direct device-to-device. No Google servers (blocked in mainland China).
  const STUN = [{ urls: ['stun:stun.miwifi.com:3478', 'stun:stun.qq.com:3478'] }, { urls: 'stun:stun.cloudflare.com:3478' }];
  let ICE = STUN, relayOn = false;
  /* Picture quality: the camera is light (640×360, smooth movement, ≤ 600 kbit/s) so the call stays fluid on slow
   * networks; a shared screen stays sharp (full resolution, text detail, up to 2.5 Mbit/s, fewer frames if needed). */
  const CAM_Q = { width: { ideal: 640 }, height: { ideal: 360 }, frameRate: { ideal: 24, max: 30 } };
  function tune(snd, screen) {
    const t = snd.track; if (!t || t.kind !== 'video') return;
    try { t.contentHint = screen ? 'detail' : 'motion'; } catch (e) { /* old browser */ }
    try {
      const prm = snd.getParameters(); if (!prm.encodings || !prm.encodings.length) prm.encodings = [{}];
      prm.encodings[0].maxBitrate = screen ? 2500000 : 600000;
      prm.encodings[0].scaleResolutionDownBy = 1;
      prm.degradationPreference = screen ? 'maintain-resolution' : 'maintain-framerate';
      snd.setParameters(prm).catch(() => { /* applied after connecting */ });
    } catch (e) { /* old browser */ }
  }
  function tuneAll(pc) { const scr = C && C.screen ? C.screen.getTracks() : []; pc.getSenders().forEach(snd => tune(snd, scr.includes(snd.track))); }
  /** Relay (TURN) servers from the Supabase function "turn", when one is set up — needed when the two devices
   *  can't reach each other directly (different countries, strict home / school / mobile networks). */
  async function loadRelay() {
    const cfg = window.KX_CONFIG || {}, s = KX.session();
    if (!KX.LIVE || !s) return;
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 5000);
    try {
      const r = await fetch(`${cfg.supabaseUrl.replace(/\/$/, '')}/functions/v1/turn`, { method: 'POST', signal: ctl.signal,
        headers: { 'Content-Type': 'application/json', apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` },
        body: JSON.stringify({ token: s.token }) });
      const j = await r.json();
      if (j && j.ok && j.iceServers && j.iceServers.length) { ICE = STUN.concat(j.iceServers); relayOn = true; }
    } catch (e) { /* no relay: direct only */ } finally { clearTimeout(t); }
  }
  /* ---------- Agora (声网): carries video + sound between mainland China and Singapore without a VPN ----------
   * The Supabase function "agora" checks that this person may join the call and returns keys for its channel.
   * Without Agora set up (or in demo mode) the call falls back to direct device-to-device (WebRTC). */
  const fnUrl = name => `${(window.KX_CONFIG || {}).supabaseUrl.replace(/\/$/, '')}/functions/v1/${name}`;
  async function agoraKeys(id) {
    const cfg = window.KX_CONFIG || {}, s = KX.session();
    if (!KX.LIVE || !s) return null;
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 8000);
    try {
      const r = await fetch(fnUrl('agora'), { method: 'POST', signal: ctl.signal,
        headers: { 'Content-Type': 'application/json', apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` },
        body: JSON.stringify({ token: s.token, id }) });
      const j = await r.json(); return j && j.ok ? j : null;
    } catch (e) { return null; } finally { clearTimeout(t); }
  }
  let sdkP = null;
  function loadSdk() {
    if (window.AgoraRTC) return Promise.resolve(window.AgoraRTC);
    return sdkP || (sdkP = new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'vendor/AgoraRTC_N-4.24.10.min.js';
      sc.onload = () => { try { AgoraRTC.setLogLevel(3); AgoraRTC.disableLogUpload && AgoraRTC.disableLogUpload(); } catch (e) { /* ok */ } res(window.AgoraRTC); };
      sc.onerror = () => { sdkP = null; rej(new Error('sdk')); }; document.head.appendChild(sc); }));
  }
  /** Join the Agora channel, publish camera + microphone, and show what the others publish. */
  async function agoraStart(k) {
    const A = await loadSdk();
    A.onAutoplayFailed = () => showTap();
    const client = A.createClient({ mode: 'rtc', codec: 'vp8' });
    const ag = C.ag = { A, client, k, users: new Map(), joined: new Set(), sc: null, st: 'connecting' };
    client.on('connection-state-change', st => { ag.st = st === 'CONNECTED' ? 'connected' : st === 'DISCONNECTED' ? 'failed' : 'connecting'; C && C.peers.forEach(paintTile); });
    client.on('user-joined', u => { ag.joined.add(u.uid); C.peers.forEach(paintTile); });
    client.on('user-left', u => { ag.joined.delete(u.uid); ag.users.delete(u.uid); layout(); });
    client.on('user-published', async (u, kind) => {
      if (u.uid === k.suid) return;   // my own screen share
      try { await client.subscribe(u, kind); } catch (e) { console.warn(e); return; }
      const e = ag.users.get(u.uid) || {}; ag.users.set(u.uid, e);
      if (kind === 'video' && u.videoTrack) e.video = new MediaStream([u.videoTrack.getMediaStreamTrack()]);
      if (kind === 'audio' && u.audioTrack) { e.audio = u.audioTrack; try { u.audioTrack.play(); } catch (er) { showTap(); } }
      layout();
    });
    client.on('user-unpublished', (u, kind) => { const e = ag.users.get(u.uid); if (!e) return; if (kind === 'video') e.video = null; if (kind === 'audio') e.audio = null; layout(); });
    client.on('token-privilege-will-expire', async () => { const n = await agoraKeys(C.invite.id); if (n && n.channel === k.channel) { /* new ids would differ: keep going until the call ends */ } });
    await client.join(k.appId, k.channel, k.token, k.uid);
    ag.st = 'connected';
    const at = C.local.getAudioTracks()[0], vt = C.local.getVideoTracks()[0];
    ag.at = A.createCustomAudioTrack({ mediaStreamTrack: at });
    ag.vt = A.createCustomVideoTrack({ mediaStreamTrack: vt, bitrateMin: 150, bitrateMax: 600, optimizationMode: 'motion' });
    await client.publish([ag.at, ag.vt]);
  }
  async function agoraShare(track) {
    const ag = C.ag, A = ag.A, k = ag.k;
    const sc = ag.sc = A.createClient({ mode: 'rtc', codec: 'vp8' });
    await sc.join(k.appId, k.channel, k.stoken, k.suid);
    ag.st_v = A.createCustomVideoTrack({ mediaStreamTrack: track, bitrateMin: 600, bitrateMax: 2500, optimizationMode: 'detail' });
    await sc.publish(ag.st_v);
  }
  async function agoraUnshare() {
    const ag = C && C.ag; if (!ag || !ag.sc) return;
    try { ag.st_v && ag.st_v.close(); await ag.sc.leave(); } catch (e) { /* closed */ }
    ag.sc = null; ag.st_v = null;
  }
  function agoraStop(ag) {
    try { ag.at && ag.at.close(); ag.vt && ag.vt.close(); ag.st_v && ag.st_v.close(); } catch (e) { /* closed */ }
    try { ag.client.leave(); ag.sc && ag.sc.leave(); } catch (e) { /* closed */ }
  }
  let C = null;   // the current call
  async function join(id, calling) {
    let j;
    try { j = await KX.vcallJoin(id); } catch (e) { ringStop(true); alert(errText(e)); load(); return; }
    clearInterval(refreshT);
    list.hidden = true; callEl.hidden = false; document.body.classList.add('incall');
    const nb = document.querySelector('nav'); callEl.style.top = Math.max(0, nb ? nb.getBoundingClientRect().bottom : 56) + 'px';
    callEl.replaceChildren(mk('div', 'connecting', L('📷 Turning on your camera and microphone…', '📷 正在打开摄像头和麦克风…')));
    let local;
    const keysP = agoraKeys(id);
    try { local = await navigator.mediaDevices.getUserMedia({ video: CAM_Q, audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    catch (e) {
      ringStop(true);
      callEl.replaceChildren(mk('div', 'connecting', L('⚠️ The camera or microphone could not be turned on. Please allow them for J&J (System Settings → Privacy & Security → Camera / Microphone) and try again.',
        '⚠️ 无法打开摄像头或麦克风。请在 系统设置 → 隐私与安全性 → 摄像头 / 麦克风 里允许 J&J,然后再试。')));
      callEl.firstChild.appendChild(btn(L('Back', '返回'), 'primary', leave)); return;
    }
    C = { id: `${j.me.username}-${Math.random().toString(36).slice(2, 8)}`, me: j.me, invite: j.invite, local, peers: new Map(), screen: null,
          mic: true, cam: true, draw: false, color: j.me.host ? '#ff3b6b' : j.me.username === 'jacobgao' ? '#2f9bff' : '#2ec27e', strokes: [] };
    buildCall();
    if (!KX.LIVE) window.__vc = C;   // demo mode only: lets tests look inside the call
    window.__vcInCall = true;
    if (calling && ringer) {   // ringing the other side: show “Calling …” until someone joins, declines, or 60 s pass
      const o = mk('div', 'ringing'); const names = ZH ? '孩子' : 'Mummy';
      o.append(mk('div', 'pulse', '📞'), mk('div', 'big', L(`Calling ${names}…`, '正在呼叫…')), mk('p', '', L('Ringing — wait for Mummy to answer.', '正在响铃,等待孩子接听。')), btn(L('Cancel', '取消'), 'cb leave', leave));
      callEl.appendChild(o); C.ui.ringing = o; ringback(true);
    }
    C.invite.id = C.invite.id || id;
    const keys = await keysP;
    if (keys) {
      try { await agoraStart(keys); }
      catch (e) { console.warn('Agora failed, using direct connection', e); if (C.ag) { agoraStop(C.ag); C.ag = null; } }
    }
    if (!C) return;
    if (!C.ag) await loadRelay();
    C.sig = KX.channel('vc-' + j.room, onSignal);
    const hello = () => C && C.sig.send(helloMsg());
    C.sig.onopen = hello;
    C.helloT = setInterval(hello, 15000);   // late joiners and reconnects find everyone
    addEventListener('beforeunload', bye);
  }
  // direct calls: “Call with Mummy” for the children, “视频通话” for Mummy; planned calls keep their title
  function callTitle() { return /^Call from /.test(C.invite.title) ? L('📞 Call with Mummy', '📞 视频通话') : `📞 ${C.invite.title}`; }
  function helloMsg(to) {
    return { t: 'hello', from: C.id, to, name: C.me.name, host: C.me.host, locked: C.me.locked, mic: C.mic, cam: C.cam, screen: C.screen ? (C.ag ? 'ag' : C.screen.id) : null,
      ag: !!C.ag, uid: C.ag ? C.ag.k.uid : null, suid: C.ag ? C.ag.k.suid : null };
  }
  function bye() { if (C && C.sig) C.sig.send({ t: 'bye', from: C.id }); }

  function peer(pid, info) {
    let p = C.peers.get(pid);
    if (p) { Object.assign(p.info, info || {}); paintTile(p); return p; }
    if (C.ag) {   // Agora carries the media; this entry only holds the name / state / which Agora ids are theirs
      p = { id: pid, pc: null, info: Object.assign({}, info), streams: new Map(), tile: null, t0: Date.now(), kinds: new Set() };
      C.peers.set(pid, p);
      p.dog = setInterval(() => { if (!C || !C.peers.has(pid)) { clearInterval(p.dog); return; } p.slow = !camStream(p) && Date.now() - p.t0 > 25000; paintTile(p); }, 5000);
      layout(); return p;
    }
    const pc = new RTCPeerConnection({ iceServers: ICE });
    p = { id: pid, pc, info: Object.assign({}, info), polite: C.id > pid, making: false, ignore: false, streams: new Map(), tile: null, pending: [], t0: Date.now(), kinds: new Set() };
    C.peers.set(pid, p);
    C.local.getTracks().forEach(t => tune(pc.addTrack(t, C.local), false));
    if (C.screen) C.screen.getTracks().forEach(t => tune(pc.addTrack(t, C.screen), true));
    pc.onnegotiationneeded = async () => {
      // the first offer always comes from the “impolite” side, so the two never start at the same moment
      if (p.polite && !pc.remoteDescription) return;
      try { p.making = true; await pc.setLocalDescription(); C.sig.send({ t: 'sdp', from: C.id, to: pid, sdp: pc.localDescription }); }
      catch (e) { console.error(e); } finally { p.making = false; }
    };
    pc.onicecandidate = e => { if (e.candidate) { C.sig.send({ t: 'ice', from: C.id, to: pid, c: e.candidate }); const m = / typ (\w+)/.exec(e.candidate.candidate || ''); if (m) p.kinds.add(m[1]); } };
    pc.ontrack = e => { const s = e.streams[0]; if (!s) return; p.streams.set(s.id, s); s.onremovetrack = () => { if (!s.getTracks().length) p.streams.delete(s.id); layout(); }; layout(); };
    pc.onconnectionstatechange = () => {
      paintTile(p);
      if (pc.connectionState === 'failed') { try { pc.restartIce(); } catch (e) { /* old browser */ } }
      if (pc.connectionState === 'connected') { p.ok = true; tuneAll(pc); }
    };
    // watchdog: not connected after 15 s → try again with fresh network routes (the side that makes offers does it)
    p.dog = setInterval(() => {
      if (!C || !C.peers.has(pid)) { clearInterval(p.dog); return; }
      const st = pc.connectionState;
      if (st === 'connected') { p.slow = false; return; }
      const waited = Date.now() - p.t0;
      if (waited > 15000 && !p.polite && Date.now() - (p.lastRestart || 0) > 15000) { p.lastRestart = Date.now(); try { pc.restartIce(); } catch (e) { /* old browser */ } }
      p.slow = waited > 25000; paintTile(p);
    }, 5000);
    layout();
    return p;
  }
  async function onSignal(m) {
    if (!C || !m || m.from === C.id || (m.to && m.to !== C.id)) return;
    if (m.t === 'hello') {
      const known = C.peers.has(m.from), user = String(m.from).split('-')[0];
      if (!known) C.peers.forEach(p => { if (p.id !== m.from && p.id.split('-')[0] === user) dropPeer(p.id); });   // the same person came back (reload / reconnect)
      peer(m.from, { name: m.name, host: m.host, locked: m.locked, mic: m.mic, cam: m.cam, screen: m.screen || null, uid: m.uid || null, suid: m.suid || null, ag: !!m.ag });
      if (ringer) ringStop(false);   // the person we called is here
      if (!known) C.sig.send(helloMsg(m.from));
      if (!known && C.strokes.length && C.me.host) C.sig.send({ t: 'strokes', from: C.id, to: m.from, s: C.strokes.slice(-400) });
      layout(); return;
    }
    if (C.ag && (m.t === 'sdp' || m.t === 'ice')) return;   // Agora call: no direct connection set-up
    const p = C.peers.get(m.from) || (m.t === 'sdp' || m.t === 'ice' ? peer(m.from, {}) : null);
    if (!p) return;
    if (m.t === 'sdp') {
      const pc = p.pc, offer = m.sdp.type === 'offer';
      const collision = offer && (p.making || pc.signalingState !== 'stable');
      p.ignore = !p.polite && collision; if (p.ignore) return;
      try {
        await pc.setRemoteDescription(m.sdp);
        const q = p.pending.splice(0); for (const c of q) { try { await pc.addIceCandidate(c); } catch (e) { console.warn(e); } }
        if (offer) { await pc.setLocalDescription(); C.sig.send({ t: 'sdp', from: C.id, to: m.from, sdp: pc.localDescription }); }
      } catch (e) { console.error(e); }
    } else if (m.t === 'ice') {
      if (!p.pc.remoteDescription) { p.pending.push(m.c); return; }   // arrived before the offer/answer: keep it for later
      try { await p.pc.addIceCandidate(m.c); } catch (e) { if (!p.ignore) console.warn(e); }
    } else if (m.t === 'state') { Object.assign(p.info, { mic: m.mic, cam: m.cam }); paintTile(p); }
    else if (m.t === 'share') { p.info.screen = m.screen || null; layout(); }
    else if (m.t === 'draw') { const first = !C.strokes.length; C.strokes.push(m.s); if (first) layout(); else drawStroke(m.s); }
    else if (m.t === 'strokes') { if (!C.strokes.length) { C.strokes = m.s || []; layout(); redraw(); } }
    else if (m.t === 'clear') { C.strokes = []; redraw(); layout(); }
    else if (m.t === 'bye') { dropPeer(m.from); }
  }
  function dropPeer(pid) { const p = C && C.peers.get(pid); if (!p) return; clearInterval(p.dog); try { p.pc && p.pc.close(); } catch (e) { /* closed */ } if (p.tile) p.tile.remove(); C.peers.delete(pid); layout(); }

  /* ---------- call screen ---------- */
  function buildCall() {
    const top = mk('div', 'ctop');
    top.append(mk('div', 'ctitle', callTitle()), mk('div', 'ctime', ''));
    const stage = mk('div', 'stage'); const board = mk('div', 'board'); const sv = mk('video'); sv.autoplay = true; sv.playsInline = true; sv.muted = true; sv.onresize = () => redraw();
    const cv = mk('canvas', 'ink'); board.append(sv, cv); stage.appendChild(board);
    const tiles = mk('div', 'tiles');
    const bar = mk('div', 'cbar');
    C.ui = { top, stage, board, sv, cv, tiles, bar };
    C.ui.micB = btn('', 'cb', toggleMic); C.ui.camB = btn('', 'cb', toggleCam);
    C.ui.shareB = btn('', 'cb', toggleShare);
    C.ui.drawB = btn(L('✏️ Draw', '✏️ 画笔'), 'cb', () => { C.draw = !C.draw; paintBar(); layout(); });
    C.ui.colors = mk('div', 'colors');
    ['#ff3b6b', '#2f9bff', '#2ec27e', '#ffb020', '#111111'].forEach(c => { const s = mk('button', 'sw'); s.type = 'button'; s.style.background = c; s.setAttribute('aria-label', L('Pen colour', '画笔颜色'));
      s.onclick = () => { C.color = c; paintBar(); }; s.dataset.c = c; C.ui.colors.appendChild(s); });
    { const er = mk('button', 'sw eraser', '🩹'); er.type = 'button'; er.title = L('Eraser', '橡皮擦'); er.setAttribute('aria-label', L('Eraser', '橡皮擦'));
      er.textContent = ''; er.append(mk('span', '', L('Eraser', '橡皮擦'))); er.onclick = () => { C.color = 'erase'; paintBar(); }; er.dataset.c = 'erase'; C.ui.colors.appendChild(er); }
    C.ui.clearB = btn(L('🧽 Clear', '🧽 清除'), 'cb', () => { C.strokes = []; redraw(); layout(); C.sig.send({ t: 'clear', from: C.id }); });
    C.ui.leaveB = btn(L('Leave', '挂断'), 'cb leave', leave);
    bar.append(C.ui.micB, C.ui.camB, C.ui.shareB, C.ui.drawB, C.ui.colors, C.ui.clearB, C.ui.leaveB);
    const main = mk('div', 'cmain'); main.append(stage, tiles);
    callEl.replaceChildren(top, main, bar);
    // my own tile
    C.selfTile = mk('div', 'tile me'); const v = mk('video'); v.autoplay = true; v.playsInline = true; v.muted = true; v.srcObject = C.local;
    C.selfTile.append(v, mk('div', 'nm', `${C.me.name} ${L('(you)', '(我)')}`)); tiles.appendChild(C.selfTile);
    if (C.me.locked) C.selfTile.appendChild(mk('div', 'lock', '🔒 camera & mic stay on'));
    inkSetup(cv);
    const t0 = Date.now(); C.clock = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); C.ui.top.querySelector('.ctime').textContent = `${Math.floor(s / 3600) ? Math.floor(s / 3600) + ':' : ''}${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`; }, 1000);
    // 雅格: camera and microphone must stay on — if something turns them off, turn them straight back on
    if (C.me.locked) C.lockT = setInterval(() => { C.local.getTracks().forEach(t => { if (!t.enabled) t.enabled = true; }); if (C.local.getTracks().some(t => t.readyState === 'ended')) relock(); }, 1000);
    paintBar(); layout();
  }
  async function relock() {
    clearInterval(C.lockT);
    try { const s = await navigator.mediaDevices.getUserMedia({ video: CAM_Q, audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      s.getTracks().forEach(t => { const old = C.local.getTracks().find(x => x.kind === t.kind); if (old) C.local.removeTrack(old); C.local.addTrack(t);
        if (C.ag) { try { if (t.kind === 'video' && C.ag.vt) C.ag.vt.replaceTrack(t, false); if (t.kind === 'audio' && C.ag.at) C.ag.at.replaceTrack(t, false); } catch (er) { /* ignore */ } }
        C.peers.forEach(p => { if (!p.pc) return; const snd = p.pc.getSenders().find(x => x.track && x.track.kind === t.kind && (!C.screen || !C.screen.getTracks().includes(x.track))); if (snd) snd.replaceTrack(t); }); });
      C.selfTile.querySelector('video').srcObject = C.local;
    } catch (e) { alert('Please turn your camera and microphone back on — they must stay on during Mummy’s call.'); }
    C.lockT = setInterval(() => { C.local.getTracks().forEach(t => { if (!t.enabled) t.enabled = true; }); if (C.local.getTracks().some(t => t.readyState === 'ended')) relock(); }, 1000);
  }
  function paintBar() {
    const u = C.ui;
    u.micB.textContent = C.mic ? L('🎤 Mic on', '🎤 麦克风开') : L('🔇 Mic off', '🔇 麦克风关'); u.micB.classList.toggle('off', !C.mic);
    u.camB.textContent = C.cam ? L('📷 Camera on', '📷 摄像头开') : L('🚫 Camera off', '🚫 摄像头关'); u.camB.classList.toggle('off', !C.cam);
    u.micB.disabled = u.camB.disabled = !!C.me.locked;
    if (C.me.locked) { u.micB.title = u.camB.title = 'Camera and microphone stay on during Mummy’s call'; }
    u.shareB.textContent = C.screen ? L('⏹ Stop sharing', '⏹ 停止共享') : L('🖥️ Share screen', '🖥️ 共享屏幕'); u.shareB.classList.toggle('on', !!C.screen);
    u.drawB.classList.toggle('on', C.draw);
    u.colors.hidden = u.clearB.hidden = !C.draw;
    [...u.colors.children].forEach(s => s.classList.toggle('on', s.dataset.c === C.color));
    if (u.cv) u.cv.classList.toggle('erasing', C.draw && C.color === 'erase');
  }
  function toggleMic() { if (C.me.locked) return; C.mic = !C.mic; C.local.getAudioTracks().forEach(t => { t.enabled = C.mic; }); paintBar(); C.sig.send({ t: 'state', from: C.id, mic: C.mic, cam: C.cam }); }
  function toggleCam() { if (C.me.locked) return; C.cam = !C.cam; C.local.getVideoTracks().forEach(t => { t.enabled = C.cam; }); paintBar(); C.sig.send({ t: 'state', from: C.id, mic: C.mic, cam: C.cam }); }
  async function toggleShare() {
    if (C.screen) return stopShare();
    let s = null;
    const nat = window.KX_NATIVE, nh = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.screen;
    if (nat && nat.screen && nh) s = await nativeScreen(nh);           // Mac app: macOS picker — a whole screen or one window
    else if (nat && !(nat.screen && nh)) {
      alert(L('To share your screen from the Mac app, please update the app (Update button at the top). It needs macOS 14 or newer — or open J&J in Chrome or Safari.',
        '要在 Mac app 里共享屏幕,请先更新 app(顶部的 Update 按钮),需要 macOS 14 或以上;也可以用 Chrome 或 Safari 打开 J&J。')); return;
    } else if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      alert(L('This browser cannot share the screen. Please use Chrome or Safari on a computer.', '这个浏览器不能共享屏幕。请在电脑上用 Chrome 或 Safari 打开 J&J。')); return;
    } else {
      // Browser: let the person choose — entire screen, a window, (Chrome) or a tab. Start on “entire screen”, not on this page.
      try { s = await navigator.mediaDevices.getDisplayMedia({
        video: { displaySurface: 'monitor', width: { ideal: 1920, max: 2560 }, height: { ideal: 1080, max: 1440 }, frameRate: { ideal: 10, max: 15 } }, audio: false,
        selfBrowserSurface: 'exclude', surfaceSwitching: 'include', monitorTypeSurfaces: 'include', preferCurrentTab: false }); } catch (e) { return; }
    }
    if (!s || !C) return;
    C.screen = s;
    const vt = s.getVideoTracks()[0];
    vt.onended = stopShare;
    try { vt.contentHint = 'detail'; } catch (e) { /* old browser */ }
    if (C.ag) { try { await agoraShare(vt); } catch (e) { console.warn(e); s.getTracks().forEach(t => t.stop()); C.screen = null; alert(L('Screen sharing could not start. Please try again.', '共享屏幕没有成功,请再试一次。')); paintBar(); return; } }
    else C.peers.forEach(p => s.getTracks().forEach(t => tune(p.pc.addTrack(t, s), true)));
    C.sig.send({ t: 'share', from: C.id, screen: C.ag ? 'ag' : s.id });
    paintBar(); layout();
  }
  /** Mac app (1.6+): the macOS screen picker (ScreenCaptureKit) chooses a display or a window; the app sends the
   *  picture here frame by frame and we turn it into a video track (canvas → captureStream). */
  async function nativeScreen(h) {
    let r; try { r = await h.postMessage({ action: 'start' }); } catch (e) { r = null; }
    if (!r || !r.ok) return null;
    const cv = document.createElement('canvas'); cv.width = r.w || 1280; cv.height = r.h || 720;
    const g = cv.getContext('2d'); const st = cv.captureStream(12);
    let on = true, seq = 0;
    const stop = () => { if (!on) return; on = false; try { h.postMessage({ action: 'stop' }); } catch (e) { /* closed */ } };
    st._stopNative = stop;
    (async () => {
      while (on) {
        let f = null; try { f = await h.postMessage({ action: 'frame', seq }); } catch (e) { f = null; }
        if (!on) break;
        if (f && f.ended) { on = false; stopShare(); break; }
        if (f && f.data) {
          seq = f.seq; const img = new Image(); img.src = 'data:image/jpeg;base64,' + f.data;
          try { await img.decode(); if (cv.width !== img.naturalWidth || cv.height !== img.naturalHeight) { cv.width = img.naturalWidth; cv.height = img.naturalHeight; } g.drawImage(img, 0, 0); } catch (e) { /* skip frame */ }
        }
        await new Promise(res => setTimeout(res, f && f.data ? 40 : 90));
      }
    })();
    return st;
  }
  function stopShare() {
    if (!C || !C.screen) return;
    const tr = C.screen.getTracks(); tr.forEach(t => t.stop());
    if (C.screen._stopNative) C.screen._stopNative();
    if (C.ag) agoraUnshare();
    else C.peers.forEach(p => p.pc && p.pc.getSenders().forEach(snd => { if (snd.track && tr.includes(snd.track)) { try { p.pc.removeTrack(snd); } catch (e) { /* closed */ } } }));
    C.screen = null; C.sig.send({ t: 'share', from: C.id, screen: null });
    paintBar(); layout();
  }

  /* ---------- layout: a shared screen (or the whiteboard while drawing) goes on the big stage, faces in the tiles ---------- */
  function camStream(p) {
    if (C.ag) { const e = p.info.uid && C.ag.users.get(p.info.uid); return (e && e.video) || null; }
    for (const [id, s] of p.streams) if (id !== p.info.screen) return s; return null;
  }
  function scrStream(p) {
    if (!p.info.screen) return null;
    if (C.ag) { const e = p.info.suid && C.ag.users.get(p.info.suid); return (e && e.video) || null; }
    return p.streams.get(p.info.screen) || null;
  }
  function peerState(p) {
    if (!C.ag) return p.pc ? p.pc.connectionState : 'new';
    if (C.ag.st === 'failed') return 'failed';
    return camStream(p) || (p.info.uid && C.ag.joined.has(p.info.uid)) ? 'connected' : 'connecting';
  }
  function layout() {
    if (!C || !C.ui) return;
    const sharer = C.screen ? { me: true, s: C.screen, name: L('You', '你') } : [...C.peers.values()].map(p => scrStream(p) ? { s: scrStream(p), name: p.info.name } : null).find(Boolean);
    const u = C.ui;
    const showStage = !!sharer || C.draw || C.strokes.length > 0;   // drawings stay visible for everyone until cleared
    callEl.classList.toggle('staged', showStage);
    u.board.classList.toggle('white', !sharer);
    if (sharer) { if (u.sv.srcObject !== sharer.s) { u.sv.srcObject = sharer.s; playIt(u.sv); } u.sv.hidden = false; u.top.querySelector('.ctitle').textContent = ZH ? `🖥️ ${sharer.name}正在共享屏幕` : `🖥️ ${sharer.name} ${sharer.me ? 'are' : 'is'} sharing the screen`; }
    else { u.sv.srcObject = null; u.sv.hidden = true; u.top.querySelector('.ctitle').textContent = callTitle(); }
    u.cv.classList.toggle('active', C.draw);
    u.cv.classList.toggle('erasing', C.draw && C.color === 'erase');
    C.peers.forEach(p => { if (!p.tile) { p.tile = mk('div', 'tile'); const v = mk('video'); v.autoplay = true; v.playsInline = true; p.tile.append(v, mk('div', 'nm', ''), mk('div', 'st', '')); u.tiles.appendChild(p.tile); }
      const v = p.tile.querySelector('video'), s = camStream(p); if (s && v.srcObject !== s) { v.srcObject = s; playIt(v); } paintTile(p); });
    u.tiles.dataset.n = String(C.peers.size + 1);
    requestAnimationFrame(() => { sizeInk(); redraw(); });
    if (!C.peers.size) { if (!u.wait) { u.wait = mk('div', 'waiting', C.me.host ? '等待孩子进入…' : 'Waiting for Mummy…'); u.tiles.appendChild(u.wait); } }
    else if (u.wait) { u.wait.remove(); u.wait = null; }
  }
  /** Start a video; if the browser blocks playing with sound, show one big “tap to start” button. */
  function playIt(v) {
    const pr = v.play && v.play(); if (!pr || !pr.catch) return;
    pr.catch(() => showTap());
  }
  function showTap() {
    if (!C || !C.ui || C.ui.tap) return;
    const b = btn(L('▶ Tap here to see and hear the call', '▶ 点这里开始看到和听到对方'), 'tapplay', () => {
      callEl.querySelectorAll('video').forEach(x => { try { x.play(); } catch (e) { /* ignore */ } });
      if (C && C.ag) C.ag.users.forEach(e => { try { e.audio && e.audio.play(); } catch (er) { /* ignore */ } });
      b.remove(); C.ui.tap = null; });
    C.ui.tap = b; callEl.appendChild(b);
  }
  function paintTile(p) {
    if (!p.tile) return;
    const i = p.info, st = peerState(p);
    p.tile.querySelector('.nm').textContent = `${i.host && !ZH ? 'Mummy' : i.name || '…'}${i.mic === false ? ' 🔇' : ''}`;
    p.tile.querySelector('.st').textContent = st === 'connected' ? (i.cam === false ? L('🚫 camera off', '🚫 摄像头关') : '') : (st === 'failed' || p.slow) ? (C.ag || relayOn ? L('⚠️ Can’t connect — trying again…', '⚠️ 连不上,正在重试…')
        : L('⚠️ The network can’t connect directly. Ask Daddy to turn on the call relay.', '⚠️ 两边网络无法直接连接,需要开启中转服务器(请告诉爸爸)。')) : L('⏳ connecting…', '⏳ 连接中…');
    p.tile.title = C.ag ? `Agora · ${C.ag.st} · ${st}` : `direct · ICE: ${[...p.kinds].join(', ') || '—'} · relay ${relayOn ? 'on' : 'off'} · ${st}`;
    p.tile.classList.toggle('camoff', i.cam === false);
  }

  /* ---------- drawing (shared, in coordinates 0–1 of the stage) ---------- */
  function inkSetup(cv) {
    let cur = null, buf = [], sendT = 0;
    const pt = e => { const r = cv.getBoundingClientRect(), a = area(r.width, r.height); return [+((e.clientX - r.left - a.x) / a.w).toFixed(4), +((e.clientY - r.top - a.y) / a.h).toFixed(4)]; };
    const flush = () => { if (!cur || buf.length < 2) return; const s = { c: cur.c, w: cur.w, p: buf.slice() }; C.strokes.push(s); C.sig.send({ t: 'draw', from: C.id, s }); buf = [buf[buf.length - 1]]; };
    cv.addEventListener('pointerdown', e => { if (!C.draw) return; cv.setPointerCapture(e.pointerId); cur = { c: C.color, w: C.color === 'erase' ? 28 : 4 }; buf = [pt(e)]; });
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
    const er = s.c === 'erase';
    g.globalCompositeOperation = er ? 'destination-out' : 'source-over';   // eraser: rub out ink, never the shared screen
    g.strokeStyle = er ? '#000' : s.c; g.lineWidth = s.w * devicePixelRatio; g.lineCap = g.lineJoin = 'round';
    const a = area(cv.width, cv.height);
    g.beginPath(); s.p.forEach(([x, y], i) => { const X = a.x + x * a.w, Y = a.y + y * a.h; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); }); g.stroke();
    g.globalCompositeOperation = 'source-over';
  }
  function redraw() { if (!C || !C.ui) return; const cv = C.ui.cv; cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); C.strokes.forEach(drawStroke); }

  function leave() {
    if (ringer) ringStop(true);
    window.__vcInCall = false;
    if (C) {
      bye(); clearInterval(C.helloT); clearInterval(C.clock); clearInterval(C.lockT);
      if (C.screen) C.screen.getTracks().forEach(t => t.stop());
      if (C.local) C.local.getTracks().forEach(t => t.stop());
      if (C.screen && C.screen._stopNative) C.screen._stopNative();
      if (C.ag) agoraStop(C.ag);
      C.peers.forEach(p => { clearInterval(p.dog); try { p.pc && p.pc.close(); } catch (e) { /* closed */ } });
      if (C.sig) C.sig.close();
      removeEventListener('beforeunload', bye);
      C = null;
    }
    callEl.hidden = true; callEl.replaceChildren(); list.hidden = false; document.body.classList.remove('incall');
    history.replaceState(null, '', location.pathname);
    load();
  }
  if (window.KXNav) KXNav.guard = () => !C || confirm(L('Leave the video call?', '要挂断视频通话吗?'));

  /* =========================================================== start */
  const want = new URLSearchParams(location.search).get('join');
  load().then(() => { if (want) join(want); });
})();
