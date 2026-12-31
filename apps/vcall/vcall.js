'use strict';
/* Family Videocall/Chat (the chat is in chat.js) — Mummy (host), Daddy and 雅格 / 孔明. All times are Singapore time (SGT, UTC+8).
 *  • Daddy ↔ children: voice calls only (no camera on either side), ringing for two minutes. Mummy and Daddy cannot call each other.
 *    They work like a telephone: when one side hangs up the call is over for both, with a “Call again” button.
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
  /* Toolbar icons (simple line icons, meeting-app style) */
  const ICON = {
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>',
    micOff: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8M4 4l16 16"/>',
    cam: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>',
    camOff: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3zM3 3l18 18"/>',
    share: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 14V8M9 11l3-3 3 3M8 21h8"/>',
    stop: '<rect x="3" y="4" width="18" height="13" rx="2"/><rect x="9" y="8" width="6" height="5" rx="1"/><path d="M8 21h8"/>',
    pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 7l3 3"/>',
    clear: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    pts: '<path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.7l5.8-.8z"/>',
    snap: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',
    fx: '<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
    leave: '<path d="M3 14.5c5-4.5 13-4.5 18 0l-2.2 3-4-1.2v-3c-2-.6-3.6-.6-5.6 0v3l-4 1.2z"/>'
  };
  /** A toolbar button: icon on top, short label below (our own fixed strings only). */
  const tb = (b, ic, txt) => { b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[ic]}</svg><span class="lb">${txt}</span>`; b.setAttribute('aria-label', txt); return b; };
  const btn = (label, cls, fn) => { const b = mk('button', 'btn ' + (cls || ''), label); b.type = 'button'; if (fn) b.onclick = fn; return b; };
  const list = $('#list'), callEl = $('#call');
  const ZH = KX.isHost(), DAD = KX.isDad();     // the parents’ side is in Chinese
  const L = (en, zh) => (ZH ? zh : en);
  document.documentElement.lang = ZH ? 'zh-CN' : 'en';
  const PAL = KX.palOnly();                     // April, Natalie: only Joshua, never Mummy or a group
  const other = () => (C && C.me.pal) || (ringer && ringer.name) || PAL || 'Mummy';   // the person on the other side (children’s pages)
  const myThread = () => C.me.thread || 'dm:' + C.me.username;
  document.title = PAL ? `Videocall/Chat with ${PAL}` : L('Family Videocall/Chat', '家庭视频通话/聊天');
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
  /* ---------- two tabs: Video call | Chat ---------- */
  const tabsEl = $('#vtabs'), chatEl = $('#chat'), placeEl = $('#place'); let tab = 'call', chat = null, place = null, unread = 0;
  const badge = (b, n) => { const o = b.querySelector('.kxc-n'); if (o) o.remove(); if (n) b.appendChild(mk('i', 'kxc-n', n > 99 ? '99+' : String(n))); };
  function paintTabs() {
    tabsEl.replaceChildren(...[['call', DAD ? '语音通话' : PAL ? 'Video call' : L('Calls', '通话')], ...(KX.LIVE ? [['chat', L('Chat', '聊天')]] : []), ...(window.KXPlace ? [['place', L('Where we are', '位置')]] : [])].map(([id, t]) => {
      const b = mk('button', tab === id ? 'on' : '', t); b.type = 'button'; b.setAttribute('aria-pressed', String(tab === id)); b.onclick = () => showTab(id); if (id === 'chat' && tab !== 'chat') badge(b, unread); return b; }));
  }
  function showTab(id, thread) {
    tab = id; tabsEl.hidden = false; list.hidden = id !== 'call'; chatEl.hidden = id !== 'chat'; placeEl.hidden = id !== 'place';
    if (id === 'place') { if (!place) place = KXMap.mount(placeEl, { ZH, DAD, L }); } else if (place) { place.close(); place = null; }
    if (id === 'chat') { chatEl.style.setProperty('--chat-top', Math.round(chatEl.getBoundingClientRect().top + scrollY) + 'px'); if (!chat) chat = KXChat.mount(chatEl, { thread }); else if (thread) chat.open(thread); else chat.wake(); }
    paintTabs();
  }
  addEventListener('kx:chat', e => { unread = e.detail.threads.reduce((t, x) => t + x.unread, 0); if (C && C.ui) callBadge(e.detail); else if (!tabsEl.hidden) paintTabs(); });
  /** A notification was tapped while this page is open: show that chat here (true = done). */
  window.__kxChatOpen = thread => { if (C && C.ui) { if (!ZH && thread !== myThread()) return true; openCallChat(true, thread); return true; } if (tabsEl.hidden) return false; showTab('chat', thread); return true; };
  // in the call: the children write only to Mummy; Mummy chooses 雅格, 孔明 or the group
  function openCallChat(on, thread) {
    const u = C.ui; if (!u.chatP) { u.chatP = mk('div', 'cchat'); u.main.appendChild(u.chatP); }
    if (on == null) on = !u.chat; u.chatP.hidden = !on;
    if (on && !u.chat) { const inCall = [...C.peers.values()].map(p => String(p.id || '').replace(/-[a-z0-9]+$/, '')).filter(u2 => u2 && u2 !== 'daddy');
      u.chat = KXChat.mount(u.chatP, { dark: true, lock: !ZH, thread: !ZH ? myThread() : thread || (inCall.length === 1 ? (DAD ? 'dad:' : 'dm:') + inCall[0] : 'group'),
        mic: () => { const s = new MediaStream(C.local.getAudioTracks().map(t => t.clone())); s.getTracks().forEach(t => { t.enabled = true; }); return s; },
        cam: () => { const g = k => { const t = C && C.local && C.local[k]().find(x => x.readyState === 'live'); if (!t) return null; const c = t.clone(); c.enabled = true; return c; }, v = g('getVideoTracks'); return v ? { v, a: g('getAudioTracks') } : null; } }); }
    else if (on && thread) u.chat.open(thread); else if (!on && u.chat) { u.chat.close(); u.chat = null; }
    u.chatB.classList.toggle('on', on); if (on) badge(u.chatB, 0); layout();
  }
  function callBadge(s) { badge(C.ui.chatB, C.ui.chat ? 0 : s.threads.reduce((t, x) => t + (ZH || x.thread === myThread() ? x.unread : 0), 0)); }

  /* =========================================================== lists */
  async function load() {
    try { data = await KX.vcallList(); } catch (e) { list.replaceChildren(mk('p', 'card err', errText(e))); return; }
    if (data.dad) dad(); else if (data.host) host(); else kid();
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
    list.replaceChildren(head('📞 视频通话', '可以直接呼叫孩子,也可以预约通话。时间都是新加坡时间。预约的通话,孩子可以在开始前 15 分钟到开始后 3 小时内进入。雅格和孔明开着 J&J 时，开始前 5 分钟会看到倒计时，开始前 1 分钟自动进入。直接呼叫他们也一样：只要开着 J&J，响 5 秒就自动接通。爸爸可以加入你和他们的视频通话，他在听的时候，画面上会写“爸爸在听”。通话里可以按“加分 / 减分”给他们加 2 分或减 2 分。'));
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
      try { await KX.vcallSave(editing && editing.id, t.value, fromSg(d.value, tm.value), inv); if (window.KXNav) KXNav.inviteSignal(); editing = null; await load(); }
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
        r.appendChild(btn('🗑 删除', 'small danger', async () => { if (!confirm(`删除 ${nice(v.starts_at)} 的通话?`)) return; try { await KX.vcallDelete(v.id); if (window.KXNav) KXNav.inviteSignal(); load(); } catch (e) { alert(errText(e)); } }));
        it.append(l, r); sec.appendChild(it);
      });
    list.appendChild(sec);
    notifyCard();
  }

  // ---------- Daddy — Chinese, voice only ----------
  function dad() {
    clearInterval(refreshT); refreshT = setInterval(() => { if (!C) load(); }, 60000);
    list.replaceChildren(head('📞 语音通话', '和雅格、孔明打语音电话，不开摄像头。妈妈和他们视频通话时，你也可以加入。'));
    const on = mk('section', 'card callnow'); on.hidden = true; list.appendChild(on); dadNow(on);
    const now = mk('section', 'card callnow'), row = mk('div', 'row'); now.appendChild(mk('h2', '', '📞 现在呼叫'));
    data.kids.forEach(k => row.appendChild(btn(`📞 打给${kname(k)}`, 'primary big', () => callNow([k.username]))));
    if (data.kids.length > 1) row.appendChild(btn('📞 同时打给两个孩子', 'big', () => callNow(data.kids.map(k => k.username))));
    now.append(row, mk('p', 'muted small', '孩子那边会响铃 2 分钟（要打开 J&J）。没人接就自动挂断，孩子会看到未接来电。'));
    list.appendChild(now); notifyCard();
  }

  /** Mummy's video call with 雅格 or 孔明 that is on now: Daddy can go in. He starts without camera and microphone, and everybody sees “Daddy is listening”. */
  let dadT = 0, dadSig = '';
  function dadNow(box) {
    clearInterval(dadT); dadSig = '';
    const look = async () => {
      if (C || !box.isConnected) { clearInterval(dadT); return; } if (document.hidden) return;
      let l; try { l = await KX.vcallNow(); } catch (e) { return; } const sig = JSON.stringify(l.map(v => [v.id, v.who])); if (sig === dadSig) return; dadSig = sig;
      box.hidden = false; if (!l.length) { box.replaceChildren(mk('h2', '', '📹 妈妈和孩子的视频通话'), mk('p', 'muted small', '现在没有看到正在进行的通话。他们一接通，几秒内这里就会出现“加入，先听”。')); return; } box.replaceChildren(...l.flatMap(v => { const who = v.who.map(u => data.kids.find(k => k.username === u)).filter(Boolean).map(kname).join('、') || '孩子', r = mk('div', 'row'); r.append(btn('加入，先听', 'primary big', () => join(v.id)));
        return [mk('h2', '', `📹 妈妈正在和${who}视频通话`), r, mk('p', 'muted small', '进去时摄像头和麦克风都关着，你看得到、听得到他们。他们的画面上会有一行小字“爸爸在听”。想说话时，再打开麦克风或摄像头。')]; }));
    };
    look(); dadT = setInterval(look, 8000);
  }

  // ---------- children — English ----------
  function kid() {
    clearInterval(refreshT); refreshT = setInterval(() => { if (!C) load(); }, 30000);
    const pals = data.pals || [];
    if (data.mummy === false) list.replaceChildren(head(`📞 Video call with ${PAL}`, `Call ${PAL} any time. No points and never a deduction.`));
    else { list.replaceChildren(head('📞 Family calls', data.daddy ? 'Video call Mummy or voice call Daddy any time, or join a call Mummy has planned. No points and never a deduction.' : 'Call Mummy any time, or join a call Mummy has planned. No points and never a deduction.'));
    const now = mk('section', 'card callnow');
    now.append(mk('h2', '', '📞 Call Mummy now'), mk('p', 'muted small', 'Mummy’s phone or computer rings (when J&J is open there). If she doesn’t answer in 60 seconds, try again later.'));
    now.appendChild(btn('📞 Call Mummy', 'primary big', () => callNow([])));
    list.appendChild(now);
    if (data.daddy) { const c = mk('section', 'card callnow'); c.append(mk('h2', '', '📞 Call Daddy now'), mk('p', 'muted small', 'A voice call, without cameras. Daddy’s phone or computer rings for 2 minutes (when J&J is open there).'),
      cool(btn('📞 Call Daddy', 'primary big', () => callNow(['daddy'], 'Daddy')))); list.appendChild(c); } }
    pals.forEach(p => { const c = mk('section', 'card callnow'); c.append(mk('h2', '', `📞 Call ${p.name} now`), mk('p', 'muted small', `${p.name}’s phone or computer rings (when J&J is open there). If nobody answers in 60 seconds, try again later.`),
      btn(`📞 Call ${p.name}`, 'primary big', () => callNow([p.username], p.name))); list.appendChild(c); });
    if (data.mummy === false) { if (!pals.length) list.appendChild(mk('p', 'card muted', `${PAL} is not available right now.`)); notifyCard(); return; }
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
    list.appendChild(mk('p', 'muted small center', 'Keep J&J open and you will see a reminder 30, 15, 5 and 1 minutes before a planned call.' + (['jacobgao', 'joshuagao'].includes(((KX.session() || {}).kid || {}).username) ? ' A timer starts 5 minutes before, and you go in by yourself 1 minute before. When Mummy calls you, J&J answers by itself after 5 seconds. Daddy can join a call with Mummy. You always see it when he is there.' : '')));
  }
  /** Missed calls of the last 7 days: on top of the page, each with a call-back button. */
  function missedCard() {
    const M = data.missed || []; if (!M.length) return; const fresh = new Set(KX.missedNew(M).map(m => m.id)); if (tab === 'call' && document.visibilityState === 'visible') KX.missedSeen(M);
    const c = mk('section', 'card missed'); c.append(mk('h2', '', L('Missed calls', '未接来电')), mk('p', 'muted small', L('The last 7 days', '最近 7 天')));
    M.forEach(m => { const nm = ZH ? m.name : m.host ? 'Mummy' : m.en, it = mk('div', 'inv' + (fresh.has(m.id) ? ' open' : '')), l = mk('div', 'grow'); l.append(mk('div', 'when', nm), mk('div', 'muted small', nice(m.at)));
      const b = btn(L('Call back', '回拨'), 'small', () => (m.host ? callNow([]) : callNow([m.username], ZH ? undefined : m.en))); b.setAttribute('aria-label', L(`Call ${nm} back`, `回拨${nm}`)); if (m.username === 'daddy') cool(b); it.append(l, b); c.append(it); });
    const h = list.querySelector('.hero'); if (h) h.after(c); else list.prepend(c);
  }
  function notifyCard() {
    missedCard();
    if (window.KXPlace && KXPlace.can && !KXPlace.isOn()) { const n = mk('section', 'card note'); n.append(mk('span', '', DAD ? '📍 打开位置，就能在地图上看到自己（别人看不到你）。' : ZH ? '📍 打开位置，雅格、孔明和爸爸就能看到你在哪里。' : '📍 Turn on location so that Mummy, Daddy and your brother can see where you are.'), btn(L('Open the map', '打开地图'), 'small', () => showTab('place'))); list.appendChild(n); }
    if (window.KX_NATIVE || !('Notification' in window) || Notification.permission !== 'default') return;
    const n = mk('section', 'card note'); n.append(mk('span', '', L('🔔 Get call rings and reminders as notifications on this computer (while J&J is open).', '🔔 在这台电脑上用通知提醒来电和预约(J&J 打开时)。')),
      btn(L('Turn on notifications', '打开通知'), 'small', async () => { try { await Notification.requestPermission(); } catch (e) { /* ignore */ } n.remove(); }));
    list.appendChild(n);
  }

  /* =========================================================== direct call: ring the other side */
  let ringer = null;   // { rc, id, to, t0, timer, answered, declined: Set }
  let dialing = false;
  /* 雅格 / 孔明: when Daddy did not answer or declined, the next call to him is possible after 8 seconds (counted down on every call button). */
  const COOL = 'kx-dad-cool', coolLeft = () => (DAD ? 0 : Math.max(0, Math.ceil(((+sessionStorage.getItem(COOL) || 0) - Date.now()) / 1000)));
  const coolStart = () => { if (!DAD) sessionStorage.setItem(COOL, String(Date.now() + 8000)); };
  function cool(b) { const t = b.textContent, tick = () => { const n = coolLeft(); b.disabled = n > 0; b.textContent = n ? `${t} (${n} s)` : t; if (n) setTimeout(tick, 200); }; if (coolLeft()) tick(); return b; }
  async function callNow(to, name) {
    if (to.includes('daddy') && coolLeft()) return;
    if (dialing || ringer || C || document.querySelector('.kxring')) return; dialing = window.__vcInCall = true;
    let r, ch;
    try { r = await KX.vcallCall(to); ch = await KX.vcallRing(); } catch (e) { window.__vcInCall = false; alert(errText(e)); return; } finally { dialing = false; }

    const rc = KX.channel('vcring-' + ch.channel, m => {
      if (!ringer || !m || m.id !== ringer.id) return;
      if (m.t === 'accept') { ringer.answered = true; ringStop(false); if (C) { C.since = Date.now(); layout(); } }
      if (m.t === 'decline') { ringer.declined.add(m.by); if (ringer.declined.size >= ringer.to.length && !ringer.answered) ringEnd(m.msg && !DAD ? 'message' : m.busy ? 'busy' : 'declined'); }
    });
    ringer = { rc, id: r.id, to: r.to || [], t0: Date.now(), name, max: r.voice ? 120000 : 60000, answered: false, declined: new Set() };
    const msg = { t: 'ring', id: r.id, to: ringer.to, from: ch.username, fromName: ch.name, fromHost: ch.host, fromEn: ch.en, voice: !!r.voice };
    const send = () => { if (ringer) rc.send(Object.assign({}, msg, { at: Date.now() })); };
    rc.onopen = send; send(); let pushAt = 0; const push = () => { if (ringer && Date.now() - pushAt > 9500) { pushAt = Date.now(); ringer.pushed = true; KX.callPushFor(r.id, 'ring').catch(() => 0); } }; push();   // phones where J&J is closed
    ringer.timer = setInterval(() => { if (!ringer) return; if (Date.now() - ringer.t0 > ringer.max) ringEnd('noanswer'); else { send(); push(); } }, 3000);
    join(r.id, true);
  }
  function ringStop(cancel) {
    if (!ringer) return;
    clearInterval(ringer.timer); ringback(false);
    if (cancel) { ringer.rc.send({ t: 'cancel', id: ringer.id }); if (ringer.pushed && !ringer.answered) KX.callPushFor(ringer.id, 'missed').catch(() => 0); }
    const rc = ringer.rc; setTimeout(() => rc.close(), 1500);
    ringer = null;
    if (C && C.ui && C.ui.ringing) { C.ui.ringing.remove(); C.ui.ringing = null; }
  }
  function ringEnd(why) {
    if (C && C.voice) { endCall(why); return; }
    const toName = ZH ? '孩子' : other();
    ringStop(true);
    if (!C || !C.ui) return;
    const o = mk('div', 'ringing'); o.append(mk('div', 'big', why === 'noanswer' ? L(`😴 ${toName} didn’t answer`, `😴 ${toName}没有接听`) : why === 'busy' ? L(`📵 ${toName} is busy in another call`, '📵 对方正在通话中') : L(`📵 ${toName} can’t answer right now`, `📵 ${toName}现在不方便接听`)),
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
  // Direct device-to-device first. No Google servers (blocked in mainland China): Xiaomi, Tencent and Cloudflare STUN.
  const STUN = [{ urls: ['stun:stun.miwifi.com:3478', 'stun:stun.qq.com:3478'] }, { urls: 'stun:stun.cloudflare.com:3478' }];
  const ICE = STUN;
  /* Picture quality on the direct route: the camera is light (640×360, smooth movement, ≤ 600 kbit/s); a shared
   * screen stays sharp (full resolution, text detail, up to 4 Mbit/s, fewer frames if needed).
   * While anyone shares a screen, nobody sends camera pictures (faces freeze on the last picture; sound keeps going),
   * so all the bandwidth goes to the shared screen. */
  const CAM_Q = { width: { ideal: 640 }, height: { ideal: 360 }, frameRate: { ideal: 24, max: 30 } };
  function tune(snd, screen) {
    const t = snd.track; if (!t || t.kind !== 'video') return;
    try { t.contentHint = screen ? 'detail' : 'motion'; } catch (e) { /* old browser */ }
    try {
      const prm = snd.getParameters(); if (!prm.encodings || !prm.encodings.length) prm.encodings = [{}];
      prm.encodings[0].maxBitrate = screen ? 4000000 : 600000;
      prm.encodings[0].priority = prm.encodings[0].networkPriority = screen ? 'high' : 'low';
      if (!screen) prm.encodings[0].active = !(C && C.camPaused);   // camera paused while a screen is shared
      prm.encodings[0].scaleResolutionDownBy = 1;
      prm.degradationPreference = screen ? 'maintain-resolution' : 'maintain-framerate';
      snd.setParameters(prm).catch(() => { /* applied after connecting */ });
    } catch (e) { /* old browser */ }
  }
  const anyShare = () => !!(C && (C.screen || [...C.peers.values()].some(p => p.info && p.info.screen)));
  /** Pause / resume sending the camera picture to everyone, depending on whether a screen is being shared. */
  function camPause() {
    if (!C) return; const pause = anyShare(); if (C.camPaused === pause) return;
    C.camPaused = pause;
    if (!C.relay) C.peers.forEach(p => p.pc && tuneAll(p.pc));
    C.peers.forEach(paintTile);
  }
  function tuneAll(pc) { const scr = C && C.screen ? C.screen.getTracks() : []; pc.getSenders().forEach(snd => tune(snd, scr.includes(snd.track))); }

  /* ---------- Backup route (no sign-up, no extra service) ----------
   * When the direct link can't connect within 12 seconds (e.g. mainland China ↔ Singapore), everyone in the call
   * switches to sending small pictures + sound through the Supabase connection the call already uses:
   * camera 256×144 about 4 times a second, sound 12 kHz (phone quality), a shared screen up to 1280 px wide when it
   * changes. One bundle every 250 ms per person keeps well inside Supabase's limits (100 messages/s, 256 KB each). */
  const RELAY_MS = 250, AR = 12000;
  const b64 = u8 => { let t = ''; for (let i = 0; i < u8.length; i += 0x8000) t += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(t); };
  const LN256 = Math.log(256);
  const enc = f => { const o = new Uint8Array(f.length); for (let i = 0; i < f.length; i++) { const x = Math.max(-1, Math.min(1, f[i])); o[i] = (x < 0 ? 0x80 : 0) | Math.round(Math.log(1 + 255 * Math.abs(x)) / LN256 * 127); } return o; };
  const dec = b => { const v = (Math.pow(256, (b & 0x7f) / 127) - 1) / 255; return b & 0x80 ? -v : v; };
  function relayOn(why) {
    if (!C || C.relay) return;
    const R = C.relay = { peers: new Map(), abuf: [], lastScr: 0, scrSig: '' };
    C.peers.forEach(p => { try { p.pc && p.pc.close(); } catch (e) { /* closed */ } p.pc = null; p.streams.clear(); p.t0 = Date.now(); });
    if (why !== 'remote') C.sig.send({ t: 'relay', from: C.id });
    R.mic = () => { if (R.src || !R.ac || !R.sp || !C.local.getAudioTracks().length) return; R.src = R.ac.createMediaStreamSource(C.local); R.src.connect(R.sp); };
    try {   // microphone → 12 kHz samples
      const A = R.ac = new (window.AudioContext || window.webkitAudioContext)();
      const sp = R.sp = A.createScriptProcessor(4096, 1, 1), ratio = A.sampleRate / AR;
      sp.onaudioprocess = e => {
        if (!C || !C.relay) return; const d = e.inputBuffer.getChannelData(0);
        if (!C.mic) return;
        for (let x = 0; x < d.length; x += ratio) { let a = 0, n = 0; for (let k = Math.floor(x), e2 = Math.min(d.length, Math.floor(x + ratio)); k < e2; k++) { a += d[k]; n++; } R.abuf.push(n ? a / n : 0); }
        if (R.abuf.length > AR) R.abuf.splice(0, R.abuf.length - AR);
      };
      const mute = A.createGain(); mute.gain.value = 0; sp.connect(mute); mute.connect(A.destination); R.mic(); 
      if (A.state === 'suspended') showTap();
    } catch (e) { console.warn(e); }
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 144; const g = cv.getContext('2d');
    const scv = document.createElement('canvas'), sg = scv.getContext('2d'), tcv = document.createElement('canvas'); tcv.width = 32; tcv.height = 18; const tg = tcv.getContext('2d', { willReadFrequently: true });
    let n = 0;
    R.tick = setInterval(() => {
      if (!C || !C.relay) return;
      const m = { t: 'm', from: C.id }; n++;
      const cam = C.selfTile && C.selfTile.querySelector('video');
      if (C.cam && !C.camPaused && cam && cam.videoWidth) { g.drawImage(cam, 0, 0, 256, 144); m.v = cv.toDataURL('image/jpeg', 0.55).slice(23); }
      if (R.abuf.length) m.a = b64(enc(R.abuf.splice(0)));
      if (C.screen && n % 2 === 0) {   // shared screen: twice a second, only when the picture changed (or every 4 s)
        const v = R.sv || (R.sv = Object.assign(document.createElement('video'), { muted: true, playsInline: true }));
        if (v.srcObject !== C.screen) { v.srcObject = C.screen; v.play().catch(() => {}); }
        if (v.videoWidth) {
          tg.drawImage(v, 0, 0, 32, 18); const px = tg.getImageData(0, 0, 32, 18).data; let h = 0; for (let k = 0; k < px.length; k += 4) h = (h * 31 + px[k] + px[k + 1] * 3 + px[k + 2] * 7) >>> 0;
          const sig = String(h);
          if (sig !== R.scrSig || Date.now() - R.lastScr > 4000) {
            // as sharp as fits in one message: 1600 px wide at high quality, smaller/softer only if needed
            let d = '';
            for (const [w, q] of [[1600, 0.86], [1600, 0.74], [1440, 0.66], [1280, 0.58], [1024, 0.55]]) {
              const k = Math.min(1, w / v.videoWidth); scv.width = Math.round(v.videoWidth * k); scv.height = Math.round(v.videoHeight * k);
              sg.drawImage(v, 0, 0, scv.width, scv.height); d = scv.toDataURL('image/jpeg', q); if (d.length < 240000) break;
            }
            if (d.length < 245000) { m.s = d.slice(23); R.scrSig = sig; R.lastScr = Date.now(); }
          }
        }
      }
      if (m.v || m.a || m.s) C.sig.send(m);
    }, RELAY_MS);
    layout(); C.peers.forEach(paintTile);
  }
  function relayIn(p, m) {
    const R = C.relay; let e = R.peers.get(p.id);
    if (!e) {
      e = { cv: document.createElement('canvas'), scv: document.createElement('canvas'), next: 0 };
      e.cv.width = 256; e.cv.height = 144; e.g = e.cv.getContext('2d'); e.g.fillRect(0, 0, 256, 144); e.stream = e.cv.captureStream(8);
      e.scv.width = 1280; e.scv.height = 720; e.sg = e.scv.getContext('2d'); e.sstream = e.scv.captureStream(4);
      R.peers.set(p.id, e);
    }
    e.got = Date.now();
    if (m.v) { const img = new Image(); img.onload = () => e.g.drawImage(img, 0, 0, 256, 144); img.src = 'data:image/jpeg;base64,' + m.v; if (!e.cam) { e.cam = true; layout(); } }
    if (m.s) { const img = new Image(); img.onload = () => { if (e.scv.width !== img.naturalWidth || e.scv.height !== img.naturalHeight) { e.scv.width = img.naturalWidth; e.scv.height = img.naturalHeight; } e.sg.drawImage(img, 0, 0); if (!e.scr) { e.scr = true; layout(); } }; img.src = 'data:image/jpeg;base64,' + m.s; }
    if (m.a && R.ac) {
      const A = R.ac, bin = atob(m.a), len = bin.length, out = Math.max(1, Math.round(len * A.sampleRate / AR));
      const buf = A.createBuffer(1, out, A.sampleRate), ch = buf.getChannelData(0);
      for (let k = 0; k < out; k++) { const x = k * AR / A.sampleRate, i0 = Math.floor(x), f = x - i0; const a = dec(bin.charCodeAt(Math.min(len - 1, i0))), b = dec(bin.charCodeAt(Math.min(len - 1, i0 + 1))); ch[k] = a + (b - a) * f; }
      const src = A.createBufferSource(); src.buffer = buf; src.connect(A.destination);
      const now = A.currentTime; if (e.next < now + 0.05 || e.next > now + 1.2) e.next = now + 0.25;   // small buffer against network jitter
      src.start(e.next); e.next += buf.duration;
    }
    paintTile(p);
  }
  function relayStop() {
    const R = C && C.relay; if (!R) return;
    clearInterval(R.tick); try { R.sp && (R.sp.onaudioprocess = null); R.ac && R.ac.close(); } catch (e) { /* closed */ }
    if (R.sv) R.sv.srcObject = null;
  }
  let C = null;   // the current call
  async function join(id, calling) {
    let j;
    try { j = await KX.vcallJoin(id); } catch (e) { ringStop(true); window.__vcInCall = false; alert(errText(e)); load(); return; }
    clearInterval(refreshT);
    if (chat) { chat.close(); chat = null; } if (place) { place.close(); place = null; } tabsEl.hidden = chatEl.hidden = placeEl.hidden = true;
    list.hidden = true; callEl.hidden = false; document.body.classList.add('incall');
    callEl.style.top = '0';   // the meeting fills the whole window, like a meeting app
    callEl.replaceChildren(mk('div', 'connecting', j.me.guest ? L('Joining…', '正在加入，不开摄像头和麦克风…') : j.voice ? L('🎙️ Turning on your microphone…', '🎙️ 正在打开麦克风…') : L('📷 Turning on your camera and microphone…', '📷 正在打开摄像头和麦克风…')));
    // the line to the other side opens while the microphone starts (on a slow network it needs several seconds)
    let openAt = 0; const sig = KX.channel('vc-' + j.room, onSignal); sig.onopen = () => { openAt = openAt || Date.now(); if (C) { C.openAt = openAt; C.sig.send(helloMsg()); } };
    let local; const guest = !!j.me.guest;   // Daddy in Mummy's call: no camera, no microphone; everybody sees that he is listening
    try { local = guest ? new MediaStream() : await navigator.mediaDevices.getUserMedia({ video: j.voice ? false : CAM_Q, audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    catch (e) {
      sig.close(); ringStop(true); window.__vcInCall = false;
      callEl.replaceChildren(mk('div', 'connecting', j.voice ? L('⚠️ The microphone could not be turned on. Please allow it for J&J (System Settings → Privacy & Security → Microphone) and try again.', '⚠️ 无法打开麦克风。请在 系统设置 → 隐私与安全性 → 麦克风 里允许 J&J，然后再试。') : L('⚠️ The camera or microphone could not be turned on. Please allow them for J&J (System Settings → Privacy & Security → Camera / Microphone) and try again.',
        '⚠️ 无法打开摄像头或麦克风。请在 系统设置 → 隐私与安全性 → 摄像头 / 麦克风 里允许 J&J,然后再试。')));
      callEl.firstChild.appendChild(btn(L('Back', '返回'), 'primary', leave)); return;
    }
    C = { id: `${j.me.username}-${Math.random().toString(36).slice(2, 8)}`, me: j.me, invite: j.invite, local, peers: new Map(), screen: null,
          guest, mic: !guest, cam: !guest && !j.voice, voice: !!j.voice, draw: false, color: j.me.host ? '#ff3b6b' : j.me.username === 'jacobgao' ? '#2f9bff' : j.me.username === 'april' ? '#f59e0b' : j.me.username === 'natalie' ? '#e879b9' : '#2ec27e', strokes: [] };
    C.sig = sig; C.openAt = openAt; C.caller = !!calling; C.since = Date.now();
    C.to = !C.voice ? [] : DAD ? (j.invite.invitees || []).map(k => k.username || k) : ['daddy'];
    buildCall();
    if (!KX.LIVE) { window.__vc = C; window.__vcRelay = () => relayOn('local'); }   // demo mode only: lets tests look inside the call
    window.__vcInCall = true;
    if (!C.voice && !guest && !C.me.pal) { const id2 = j.invite.id, beat = () => KX.vcallBeat(id2).catch(() => 0); beat(); C.beatT = setInterval(beat, 20000); }   // so Daddy can see that this call is on
    if (calling && ringer) {   // ringing the other side: show “Calling …” until someone joins, declines, or 60 s pass
      const o = mk('div', 'ringing'); const names = C.voice ? partner() : ZH ? '孩子' : other();
      o.append(mk('div', 'pulse', '📞'), mk('div', 'big', L(`Calling ${names}…`, C.voice ? `正在打给${names}…` : '正在呼叫…')), mk('p', '', L(`Ringing — wait for ${names} to answer.`, C.voice ? '对方正在响铃。' : '正在响铃,等待孩子接听。')), btn(C.voice ? L('Hang up', '挂断') : L('Cancel', '取消'), 'cb leave', leave));
      callEl.appendChild(o); C.ui.ringing = o; ringback(true);
    }
    const hello = () => C && C.sig.send(helloMsg());
    if (openAt) hello(); let hn = 0;
    C.helloT = setInterval(() => { hn++; if (openAt && (C.peers.size ? hn % 4 === 0 : !ringer || hn % 4 === 0)) hello(); }, 1500);   // nobody found yet: ask again every 1.5 s; afterwards every 6 s   // late joiners and reconnects find everyone
    addEventListener('beforeunload', bye); addEventListener('pagehide', bye);
  }
  // direct calls: “Call with Mummy” for the children, “视频通话” for Mummy; planned calls keep their title
  function callTitle() { if (C.voice) return L(`📞 Voice call with ${other()}`, '📞 语音通话'); return /^Call from /.test(C.invite.title) ? L(`📞 Call with ${other()}`, '📞 视频通话') : `📞 ${C.invite.title}`; }
  const hears = () => !!C.guest && !C.mic && !C.cam;   // Daddy without camera and microphone
  const talkers = () => [...C.peers.values()].filter(p => !p.info.listen);
  function helloMsg(to) {
    return { t: 'hello', from: C.id, to, name: C.me.name, host: C.me.host, locked: C.me.locked, mic: C.mic, cam: C.cam, screen: C.screen ? (C.relay ? 'relay' : C.screen.id) : null,
      relay: !!C.relay, shareAt: C.screen ? C.screenAt : null, listen: hears() };
  }
  function bye() { if (ringer && C && C.voice) ringer.rc.send({ t: 'cancel', id: ringer.id }); if (C && C.sig) C.sig.send({ t: 'bye', from: C.id }); }

  function peer(pid, info) {
    let p = C.peers.get(pid);
    if (p) { Object.assign(p.info, info || {}); paintTile(p); return p; }
    if (C.relay) {   // backup route: pictures + sound come through the message channel, no direct connection
      p = { id: pid, pc: null, info: Object.assign({}, info), streams: new Map(), tile: null, t0: Date.now(), kinds: new Set() };
      C.peers.set(pid, p);
      p.dog = setInterval(() => { if (!C || !C.peers.has(pid)) { clearInterval(p.dog); return; } paintTile(p); }, 3000);
      layout(); return p;
    }
    const pc = new RTCPeerConnection({ iceServers: ICE });
    p = { id: pid, pc, info: Object.assign({}, info), polite: C.id > pid, making: false, ignore: false, streams: new Map(), tile: null, pending: [], t0: Date.now(), kinds: new Set() };
    C.peers.set(pid, p);
    C.local.getTracks().forEach(t => tune(pc.addTrack(t, C.local), false));
    if (C.screen) C.screen.getTracks().forEach(t => tune(pc.addTrack(t, C.screen), true));
    if (C.guest && !p.polite) ['audio', 'video'].forEach(k => { if (!C.local.getTracks().some(t => t.kind === k)) pc.addTransceiver(k, { direction: 'recvonly' }); });   // only receive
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
      if (C.relay || !p.pc) { paintTile(p); return; }
      const st = pc.connectionState;
      if (st === 'connected') { p.slow = false; return; }
      // not connected after 12 s → the direct route doesn't work between these networks: use the backup route
      if (Date.now() - p.t0 > 12000) { relayOn('local'); return; }
      paintTile(p);
    }, 5000);
    layout();
    return p;
  }
  async function onSignal(m) {
    if (!C || !m || m.from === C.id || (m.to && m.to !== C.id)) return;
    { const q = C.peers.get(m.from); if (q) q.seen = Date.now(); }
    if (m.t === 'hello') {
      const known = C.peers.has(m.from), user = String(m.from).split('-')[0];
      if (!known) C.peers.forEach(p => { if (p.id !== m.from && p.id.split('-')[0] === user) dropPeer(p.id); });   // the same person came back (reload / reconnect)
      peer(m.from, { name: m.name, host: m.host, locked: m.locked, mic: m.mic, cam: m.cam, screen: m.screen || null, shareAt: m.shareAt || null, listen: !!m.listen });
      if (m.screen) yieldShare(m);
      if (m.relay && !C.relay) relayOn('remote');
      if (ringer && !/^daddy-/.test(m.from)) ringStop(false);   // the person we called is here
      if (C.voice) { const q = C.peers.get(m.from); q.seen = Date.now(); if (!C.t0) C.t0 = Date.now(); }
      if (!known) C.sig.send(helloMsg(m.from));
      if (!known && C.strokes.length && (C.me.host || C.me.pal)) C.sig.send({ t: 'strokes', from: C.id, to: m.from, s: C.strokes.slice(-400) });
      layout(); return;
    }
    if (m.t === 'relay') { relayOn('remote'); return; }
    if (m.t === 'm') { if (!C.relay) relayOn('remote'); const q = C.peers.get(m.from); if (q) relayIn(q, m); return; }
    if (C.relay && (m.t === 'sdp' || m.t === 'ice')) return;   // backup route: no direct connection set-up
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
    } else if (m.t === 'state') { Object.assign(p.info, { mic: m.mic, cam: m.cam, listen: !!m.listen }); layout(); }
    else if (m.t === 'share') { p.info.screen = m.screen || null; p.info.shareAt = m.screen ? (m.at || Date.now()) : null; if (m.screen) yieldShare(m); layout(); }
    else if (m.t === 'draw') { const first = !C.strokes.length; C.strokes.push(m.s); if (first) layout(); else drawStroke(m.s); }
    else if (m.t === 'strokes') { if (!C.strokes.length) { C.strokes = m.s || []; layout(); redraw(); } }
    else if (m.t === 'pts') { if (p.info.host && !C.me.host && m.user === C.id.split('-')[0]) ptsShow(m); }   // Mummy gave or took points
    else if (m.t === 'clear') { C.strokes = []; redraw(); layout(); }
    else if (m.t === 'bye') { dropPeer(m.from); if (C.voice && (!C.peers.size || /^daddy-/.test(m.from))) endCall('bye'); }   // like a telephone: one side hangs up, the call is over
  }
  function dropPeer(pid) { const p = C && C.peers.get(pid); if (!p) return; clearInterval(p.dog); try { p.pc && p.pc.close(); } catch (e) { /* closed */ } if (p.tile) p.tile.remove(); C.peers.delete(pid); layout(); }

  /* ---------- points in the meeting: Mummy gives or takes them, he sees it at once on his screen ----------
   * The database writes the record (category mumcall); the message to his screen only shows it, sent three times under one key in case one is lost. */
  const PTS_WHY = { up: [['听讲很认真', 'You listened very well'], ['回答得好', 'Great answer'], ['肯动脑筋', 'You thought hard'], ['有礼貌', 'Good manners'], ['作业完成', 'Homework done'], ['进步很大', 'You got much better']],
    down: [['不专心', 'Not paying attention'], ['没礼貌', 'Not polite'], ['作业没完成', 'Homework not done'], ['一直在玩', 'Playing during the lesson']] };
  const ptsKids = () => (C.invite.invitees || []).filter(k => ['jacobgao', 'joshuagao'].includes(k.username || k)).map(k => k.username ? k : ((data && data.kids) || []).find(x => x.username === k) || { username: k, display_name: k });
  const ptsHere = u => [...C.peers.keys()].some(id => id.split('-')[0] === u);
  function ptsPanel(on) {   // always 2 points, up or down
    const u = C.ui; if (on == null) on = !u.ptsP; if (u.ptsP) { u.ptsP.remove(); u.ptsP = null; } u.ptsB.classList.toggle('on', on); if (!on) return;
    const kids = ptsKids(), here = kids.filter(k => ptsHere(k.username)); let who = here.length === 1 ? here[0].username : kids.length === 1 ? kids[0].username : '', why = '', busy = false, key = '', keyOf = '';
    const P = u.ptsP = mk('section', 'ptsp'); P.setAttribute('aria-label', '加分 / 减分'); u.main.appendChild(P);
    const note = mk('input'); note.maxLength = 120; note.placeholder = '自己写原因（可以不写）'; note.setAttribute('aria-label', '原因');
    const msg = mk('p', 'pm'); msg.setAttribute('role', 'status');
    const row = (...x) => { const r = mk('div', 'pr'); r.append(...x); return r; }, pick = (t, on2, f) => { const b = btn(t, 'pk' + (on2 ? ' on' : ''), f); b.setAttribute('aria-pressed', String(!!on2)); return b; };
    const name = x => kname(kids.find(k => k.username === x));
    function paint() {
      const h = mk('div', 'ph'); h.append(mk('b', '', '加分 / 减分'), btn('关闭', 'pk', () => ptsPanel(false)));
      P.replaceChildren(h);
      if (kids.length > 1) P.append(row(...kids.map(k => pick(kname(k), who === k.username, () => { who = k.username; msg.textContent = ''; paint(); }))));
      [['up', 2], ['down', -2]].forEach(([d, n]) => { const b = btn(who ? `${name(who)} ${n > 0 ? '+2' : '−2'}` : `${n > 0 ? '+2' : '−2'}（先选孩子）`, 'pgo ' + d, () => send(d, n)); b.disabled = busy || !who;
        P.append(row(...PTS_WHY[d].map((w, i) => pick(w[0], why === d + i, () => { why = why === d + i ? '' : d + i; paint(); }))), b); });
      P.append(note, msg);
    }
    async function send(d, n) {
      if (busy) return; busy = true;
      const w = why.startsWith(d) ? PTS_WHY[d][+why.slice(d.length)] : null, own = note.value.trim(), say = [w && w[1], own].filter(Boolean).join(' · '), to = who, c = C, id = [to, n, say].join('|');
      if (keyOf !== id) { key = crypto.randomUUID(); keyOf = id; } const k = key;   // pressed again after a failed save: the same key, so it counts once
      msg.className = 'pm'; msg.textContent = '正在保存…'; paint();
      try {
        const r = await KX.vcallPoints(c.invite.id, to, n, [w && `${w[1]} ${w[0]}`, own].filter(Boolean).join(' · '), k);
        keyOf = ''; if (C !== c) return; const m = { t: 'pts', from: c.id, user: to, key: k, n: r.points, why: say, total: r.total };
        [0, 1500, 4000].forEach(ms => setTimeout(() => { if (C === c) c.sig.send(m); }, ms));
        msg.className = 'pm ok'; msg.textContent = `${name(to)} ${r.points > 0 ? '+' : '−'}2 分，已记下。现在一共 ${r.total} 分。${ptsHere(to) ? '' : '他现在不在会议里，看不到弹窗。'}`; note.value = ''; why = '';
      } catch (e) { console.error(e); if (C !== c) return; msg.className = 'pm err'; msg.textContent = /too many/.test(e.message || e) ? '今天在会议里已经加减 40 次了。' : '没有确认保存成功，请再按一次，同一次不会重复算。'; }
      busy = false; paint();
    }
    paint();
  }
  /** His side: a reward with stars and falling paper; a deduction is a quiet card. It closes by itself and never covers the buttons. */
  const ptsSeen = new Set();
  function ptsShow(m) {
    if (!m.key || ptsSeen.has(m.key) || Math.abs(m.n) !== 2) return; ptsSeen.add(m.key);
    const old = callEl.querySelector('.ptsw'); if (old) old.remove();
    const good = m.n > 0, jac = /^jacobgao/.test(C.id), W = mk('div', `ptsw ${good ? 'good' : 'less'} ${jac ? 'j' : 'k'}`); W.setAttribute('role', 'status');
    const card = mk('div', 'pc'); if (good) card.append(mk('div', 'pstar', '⭐'));
    card.append(mk('div', 'pn', `${good ? '+' : '−'}${Math.abs(m.n)}`), mk('div', 'pt', good ? 'Reward from Mummy!' : 'Points taken away by Mummy'));
    if (m.why) card.append(mk('div', 'pw', String(m.why).slice(0, 160)));
    card.append(mk('div', 'ps', `${good ? '' : 'You can earn them back. '}Total: ${m.total}`)); const cv = good ? mk('canvas') : null; if (cv) W.append(cv); W.append(card); callEl.appendChild(W);
    if (cv && !matchMedia('(prefers-reduced-motion: reduce)').matches) ptsPaper(cv, 120, jac); if (good && !KX.quiet()) ptsSound();
    setTimeout(() => W.classList.add('out'), good ? 5200 : 4600); setTimeout(() => W.remove(), good ? 5700 : 5100);
    if (window.KXNav && KXNav.refreshPoints) KXNav.refreshPoints();
  }
  function ptsPaper(cv, count, jac) {
    const g = cv.getContext('2d'), w = cv.width = cv.clientWidth, h = cv.height = cv.clientHeight, col = jac ? ['#00d1ff', '#9b5cff', '#ffd166', '#ffffff'] : ['#5fbf4a', '#ffb703', '#e4572e', '#2f9bff'];
    const P = Array.from({ length: count }, (_, i) => { const a = Math.random() * Math.PI * 2, s = 180 + Math.random() * 520; return { x: w / 2, y: h * .42, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 260, r: Math.random() * 6, vr: (Math.random() - .5) * 12, z: 6 + Math.random() * 9, c: col[i % col.length] }; });
    let t0 = performance.now(), last = t0;
    (function step(t) { const dt = Math.min(.05, Math.max(0, (t - last) / 1000)); last = t; if (!cv.isConnected) return; g.clearRect(0, 0, w, h);
      P.forEach(p => { p.vy += 620 * dt; p.vx *= 1 - 1.1 * dt; p.vy *= 1 - .5 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.z / 2, -p.z / 2, p.z, p.z * (jac ? .45 : 1)); g.restore(); });
      if (t - t0 < 5600) requestAnimationFrame(step); })(t0);
  }
  function ptsSound() {
    try { const A = new (window.AudioContext || window.webkitAudioContext)(); [523, 659, 784, 1047, 1319].forEach((f, i) => { const o = A.createOscillator(), g = A.createGain(), t = A.currentTime + i * .1; o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + (i === 4 ? .9 : .22)); o.connect(g); g.connect(A.destination); o.start(t); o.stop(t + 1); }); setTimeout(() => A.close(), 2000); } catch (e) { /* no sound */ }
  }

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
    C.ui.drawB = tb(btn('', 'cb', null), 'pen', L('Draw', '画笔')); C.ui.drawB.onclick = () => { C.draw = !C.draw; paintBar(); layout(); };
    C.ui.colors = mk('div', 'colors');
    ['#ff3b6b', '#2f9bff', '#2ec27e', '#ffb020', '#111111'].forEach(c => { const s = mk('button', 'sw'); s.type = 'button'; s.style.background = c; s.setAttribute('aria-label', L('Pen colour', '画笔颜色'));
      s.onclick = () => { C.color = c; paintBar(); }; s.dataset.c = c; C.ui.colors.appendChild(s); });
    { const er = mk('button', 'sw eraser', '🩹'); er.type = 'button'; er.title = L('Eraser', '橡皮擦'); er.setAttribute('aria-label', L('Eraser', '橡皮擦'));
      er.textContent = ''; er.append(mk('span', '', L('Eraser', '橡皮擦'))); er.onclick = () => { C.color = 'erase'; paintBar(); }; er.dataset.c = 'erase'; C.ui.colors.appendChild(er); }
    C.ui.clearB = btn('', 'cb', () => { C.strokes = []; redraw(); layout(); C.sig.send({ t: 'clear', from: C.id }); });
    tb(C.ui.clearB, 'clear', L('Clear', '清除'));
    C.ui.snapB = btn('', 'cb snap', sendDrawing); tb(C.ui.snapB, 'snap', SNAP());
    C.ui.leaveB = tb(btn('', 'cb leave', leave), 'leave', L('Leave', '离开'));
    bar.append(C.ui.micB, C.ui.camB, C.ui.shareB, C.ui.drawB, C.ui.colors, C.ui.clearB); if (KX.LIVE) bar.append(C.ui.snapB);
    if (!C.voice && window.KX_NATIVE && window.KX_NATIVE.effects) bar.append(tb(btn('', 'cb', openEffects), 'fx', L('Effects', '镜头效果')));
    C.ui.chatB = tb(btn('', 'cb chat', () => openCallChat()), 'chat', L('Chat', '聊天')); if (KX.LIVE) bar.append(C.ui.chatB);
    if (C.me.host && !C.voice && ptsKids().length) { C.ui.ptsB = tb(btn('', 'cb pts', () => ptsPanel()), 'pts', '加分 / 减分'); bar.append(C.ui.ptsB); }
    bar.append(C.ui.leaveB);
    if (!C.voice) setTimeout(checkEffects, 1500);
    if (C.voice) { tb(C.ui.leaveB, 'leave', L('Hang up', '挂断')); C.ui.leaveB.onclick = () => endCall('me'); }
    if (C.voice) [C.ui.camB, C.ui.shareB, C.ui.drawB, C.ui.colors, C.ui.clearB, C.ui.snapB].forEach(b => b.remove());   // a call with Daddy: sound only
    if (C.guest) [C.ui.shareB, C.ui.drawB, C.ui.colors, C.ui.clearB, C.ui.snapB, C.ui.chatB].forEach(b => b.remove());   // Daddy: only microphone, camera, leave
    callEl.classList.toggle('voice', C.voice);
    C.ui.ear = mk('div', 'ear'); C.ui.ear.hidden = true; C.ui.ear.setAttribute('role', 'status');
    const main = mk('div', 'cmain'); main.append(stage, tiles); C.ui.main = main;
    callEl.replaceChildren(top, C.ui.ear, main, bar);
    // my own tile
    C.selfTile = mk('div', 'tile me'); const v = mk('video'); v.autoplay = true; v.playsInline = true; v.muted = true; v.srcObject = C.local;
    C.selfTile.append(v, mk('div', 'nm', `${C.guest ? '爸爸' : C.me.name} ${L('(you)', '(我)')}`)); tiles.appendChild(C.selfTile);
    if (C.me.locked) C.selfTile.appendChild(mk('div', 'lock', '🔒 camera & mic stay on'));
    inkSetup(cv);
    const t0 = Date.now(); C.clock = setInterval(() => { if (C.voice && !phoneCheck()) return; const s = Math.floor((Date.now() - (C.voice ? C.t0 || Date.now() : t0)) / 1000); C.ui.top.querySelector('.ctime').textContent = `${Math.floor(s / 3600) ? Math.floor(s / 3600) + ':' : ''}${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`; }, 1000);
    // 雅格: camera and microphone must stay on — if something turns them off, turn them straight back on
    if (C.me.locked) C.lockT = setInterval(() => { C.local.getTracks().forEach(t => { if (!t.enabled) t.enabled = true; }); if (C.local.getTracks().some(t => t.readyState === 'ended')) relock(); }, 1000);
    paintBar(); layout();
  }
  async function relock() {
    clearInterval(C.lockT);
    try { const s = await navigator.mediaDevices.getUserMedia({ video: CAM_Q, audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      s.getTracks().forEach(t => { const old = C.local.getTracks().find(x => x.kind === t.kind); if (old) C.local.removeTrack(old); C.local.addTrack(t);
        C.peers.forEach(p => { if (!p.pc) return; const snd = p.pc.getSenders().find(x => x.track && x.track.kind === t.kind && (!C.screen || !C.screen.getTracks().includes(x.track))); if (snd) snd.replaceTrack(t); }); });
      C.selfTile.querySelector('video').srcObject = C.local;
    } catch (e) { alert('Please turn your camera and microphone back on — they must stay on during Mummy’s call.'); }
    C.lockT = setInterval(() => { C.local.getTracks().forEach(t => { if (!t.enabled) t.enabled = true; }); if (C.local.getTracks().some(t => t.readyState === 'ended')) relock(); }, 1000);
  }
  function paintBar() {
    const u = C.ui;
    tb(u.micB, C.mic ? 'mic' : 'micOff', C.mic ? L('Mute', C.guest ? '关麦克风' : '静音') : L('Unmute', C.guest ? '打开麦克风' : '解除静音')); u.micB.classList.toggle('off', !C.mic);
    tb(u.camB, C.cam ? 'cam' : 'camOff', C.cam ? L('Stop video', '关闭视频') : L('Start video', C.guest ? '打开摄像头' : '开启视频')); u.camB.classList.toggle('off', !C.cam);
    u.micB.disabled = u.camB.disabled = !!C.me.locked;
    if (C.me.locked) { u.micB.title = u.camB.title = 'Camera and microphone stay on during Mummy’s call'; }
    tb(u.shareB, C.screen ? 'stop' : 'share', C.screen ? L('Stop share', '停止共享') : L('Share screen', '共享屏幕')); u.shareB.classList.toggle('on', !!C.screen);
    u.drawB.classList.toggle('on', C.draw);
    u.colors.hidden = u.clearB.hidden = !C.draw;
    [...u.colors.children].forEach(s => s.classList.toggle('on', s.dataset.c === C.color));
    if (u.cv) u.cv.classList.toggle('erasing', C.draw && C.color === 'erase');
  }
  /** Daddy turns his microphone or camera on: only now the device is asked. From then on he is a normal person in the call. */
  async function guestOn(kind) {
    const B = kind === 'audio' ? C.ui.micB : C.ui.camB, c0 = C; if (B.disabled) return false; B.disabled = true; let s = null;
    try { s = await navigator.mediaDevices.getUserMedia(kind === 'audio' ? { audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } } : { video: CAM_Q }); } catch (e) { alert(kind === 'audio' ? '无法打开麦克风。请在 系统设置 → 隐私与安全性 → 麦克风 里允许 J&J，然后再试。' : '无法打开摄像头。请在 系统设置 → 隐私与安全性 → 摄像头 里允许 J&J，然后再试。'); }
    B.disabled = false; if (!s) return false; if (C !== c0) { s.getTracks().forEach(t => t.stop()); return false; }
    s.getTracks().forEach(t => { C.local.addTrack(t); C.peers.forEach(p => { if (p.pc) tune(p.pc.addTrack(t, C.local), false); }); });
    if (C.relay && kind === 'audio') C.relay.mic(); C.selfTile.querySelector('video').srcObject = C.local; return true;
  }
  /** Daddy turns it off again: the device really stops (the camera light goes out). */
  function guestOff(kind) {
    C.local.getTracks().filter(t => t.kind === kind).forEach(t => { t.stop(); C.local.removeTrack(t);
      C.peers.forEach(p => { const snd = p.pc && p.pc.getSenders().find(x => x.track === t); if (snd) { try { p.pc.removeTrack(snd); } catch (e) { /* closed */ } } }); });
    if (C.relay && kind === 'audio') { if (C.relay.src) C.relay.src.disconnect(); C.relay.src = null; C.relay.abuf = []; }
  }
  const sayState = () => { paintBar(); layout(); C.sig.send({ t: 'state', from: C.id, mic: C.mic, cam: C.cam, listen: hears() }); };
  async function toggleMic() { if (C.me.locked) return; if (C.guest && !C.mic && !C.local.getAudioTracks().length && !await guestOn('audio')) return; C.mic = !C.mic; if (C.guest && !C.mic) guestOff('audio'); C.local.getAudioTracks().forEach(t => { t.enabled = C.mic; }); sayState(); }
  async function toggleCam() { if (C.me.locked) return; if (C.guest && !C.cam && !C.local.getVideoTracks().length && !await guestOn('video')) return; C.cam = !C.cam; if (C.guest && !C.cam) guestOff('video'); C.local.getVideoTracks().forEach(t => { t.enabled = C.cam; }); sayState(); }
  async function toggleShare() {
    if (C.screen) return stopShare();
    let s = null;
    const nat = window.KX_NATIVE, nh = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.screen;
    if (nat && nat.screen && nat.screenModes && nh) {   // Mac app: always the whole screen (macOS asks once to confirm)
      s = await nativeScreen(nh, 'display');
    } else if (nat && !(nat.screen && nat.screenModes && nh)) {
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
    C.screen = s; C.screenAt = Date.now();
    facesOn();
    const vt = s.getVideoTracks()[0];
    vt.onended = stopShare;
    try { vt.contentHint = 'detail'; } catch (e) { /* old browser */ }
    if (!C.relay) C.peers.forEach(p => p.pc && s.getTracks().forEach(t => tune(p.pc.addTrack(t, s), true)));
    C.sig.send({ t: 'share', from: C.id, screen: C.relay ? 'relay' : s.id, at: C.screenAt });
    paintBar(); layout();
  }
  /** Mac app (1.6+): the macOS screen picker (ScreenCaptureKit) chooses a display or a window; the app sends the
   *  picture here frame by frame and we turn it into a video track (canvas → captureStream). */
  /** macOS camera effects (Portrait blur, Studio Light, Center Stage…) are turned on/off by macOS, not by J&J. */
  async function checkEffects() {
    const h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.screen;
    if (!h || !(window.KX_NATIVE && window.KX_NATIVE.effects) || !C) return;
    let r; try { r = await h.postMessage({ action: 'effects' }); } catch (e) { return; }
    if (!r || !r.on || !r.on.length || !C || C.ui.fxNote) return;
    const names = { portrait: L('Portrait (blur)', '人像(背景虚化)'), studioLight: L('Studio Light', '影棚灯光'), centerStage: L('Center Stage', '人物居中'), background: L('Background', '背景替换') };
    const n = mk('div', 'fxnote');
    n.append(mk('span', '', L('📷 Mac camera effects are on: ', '📷 Mac 镜头效果开着:') + r.on.map(k => names[k] || k).join(', ') + L(' — this makes the picture foggy or glowing.', ' —— 画面会雾化或有光圈。')),
      btn(L('Turn them off', '去关掉'), 'cb', openEffects), btn('✕', 'cb', () => { n.remove(); }));
    C.ui.fxNote = n; callEl.appendChild(n);
  }
  function openEffects() {
    const h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.screen;
    if (h && window.KX_NATIVE && window.KX_NATIVE.effects) { try { h.postMessage({ action: 'effectsPanel' }); } catch (e) { /* old app */ } }
    alert(L('In the Video Effects panel (camera icon in the menu bar, top right), turn OFF: Portrait, Studio Light, Edge Light and Background. Then the picture is clear.',
      '在“视频效果”面板(屏幕右上角菜单栏的摄像头图标)里,把“人像”“影棚灯光”“边缘光 Edge Light”“背景”都关掉,画面就清楚了,也没有光圈。'));
  }
  async function nativeScreen(h, mode) {
    let r; try { r = await h.postMessage({ action: 'start', mode }); } catch (e) { r = null; }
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
  /** Someone else started sharing after me: stop mine so everybody sees the newest screen. */
  function yieldShare(m) {
    if (!C || !C.screen) return;
    const theirs = m.at || m.shareAt || 0, mine = C.screenAt || 0;
    if (theirs > mine || (theirs === mine && m.from > C.id)) {
      stopShare();
      const p = C.peers.get(m.from), who = p ? (p.info.host && !ZH ? 'Mummy' : p.info.name) : '';
      const n = mk('div', 'ctoast', L(`${who} started sharing — your sharing stopped.`, `${who}开始共享屏幕了,你的共享已自动停止。`));
      callEl.appendChild(n); setTimeout(() => n.remove(), 4500);
    }
  }
  /* ---------- Mac app: floating faces while I share (visible over other apps and desktops) ---------- */
  function facesOn() {
    const h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.screen;
    if (!h || !(window.KX_NATIVE && window.KX_NATIVE.faces) || C.facesT) return;
    const cv = document.createElement('canvas'), g = cv.getContext('2d'), W = 320, H = 180;
    C.facesT = setInterval(() => {
      if (!C || !C.screen) return facesOff();
      const list = talkers().map(p => ({ v: p.tile && p.tile.querySelector('video'), name: p.info.host && !ZH ? 'Mummy' : (p.info.name || ''), off: p.info.cam === false }));
      list.push({ v: C.selfTile && C.selfTile.querySelector('video'), name: L('You', '我'), off: !C.cam, me: true });
      const n = Math.min(list.length, 3); cv.width = W; cv.height = H * n;
      g.fillStyle = '#1e1f23'; g.fillRect(0, 0, W, H * n);
      list.slice(0, n).forEach((f, i) => {
        const y = i * H, v = f.v;
        if (v && v.videoWidth && !f.off) {
          const k = Math.max(W / v.videoWidth, H / v.videoHeight), w = v.videoWidth * k, hh = v.videoHeight * k;
          g.save(); g.beginPath(); g.rect(0, y, W, H); g.clip();
          if (f.me) { g.translate(W, 0); g.scale(-1, 1); }
          g.drawImage(v, (W - w) / 2, y + (H - hh) / 2, w, hh); g.restore();
        } else { g.fillStyle = '#9aa0ab'; g.font = '600 15px -apple-system,sans-serif'; g.textAlign = 'center'; g.fillText(L('camera off', '摄像头关'), W / 2, y + H / 2); g.textAlign = 'left'; }
        if (i) { g.fillStyle = '#1e1f23'; g.fillRect(0, y, W, 2); }
        g.font = '600 13px -apple-system,"PingFang SC",sans-serif'; const tw = g.measureText(f.name).width;
        g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(6, y + H - 26, tw + 14, 20);
        g.fillStyle = '#fff'; g.fillText(f.name, 13, y + H - 11);
      });
      try { h.postMessage({ action: 'faces', data: cv.toDataURL('image/jpeg', 0.72).slice(23) }); } catch (e) { /* app closing */ }
    }, 120);
  }
  function facesOff() {
    if (!C || !C.facesT) return;
    clearInterval(C.facesT); C.facesT = null;
    const h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.screen;
    try { h && h.postMessage({ action: 'facesHide' }); } catch (e) { /* closing */ }
  }
  function stopShare() {
    facesOff();
    if (!C || !C.screen) return;
    const tr = C.screen.getTracks(); tr.forEach(t => t.stop());
    if (C.screen._stopNative) C.screen._stopNative();
    if (!C.relay) C.peers.forEach(p => p.pc && p.pc.getSenders().forEach(snd => { if (snd.track && tr.includes(snd.track)) { try { p.pc.removeTrack(snd); } catch (e) { /* closed */ } } }));
    C.screen = null; C.sig.send({ t: 'share', from: C.id, screen: null });
    paintBar(); layout();
  }

  /* ---------- layout: a shared screen (or the whiteboard while drawing) goes on the big stage, faces in the tiles ---------- */
  function camStream(p) {
    if (C.relay) { const e = C.relay.peers.get(p.id); return e && e.cam ? e.stream : null; }
    for (const [id, s] of p.streams) if (id !== p.info.screen) return s; return null;
  }
  function scrStream(p) {
    if (!p.info.screen) return null;
    if (C.relay) { const e = C.relay.peers.get(p.id); return e && e.scr ? e.sstream : null; }
    return p.streams.get(p.info.screen) || null;
  }
  function peerState(p) {
    if (!C.relay) return p.pc ? p.pc.connectionState : 'new';
    const e = C.relay.peers.get(p.id);
    return e && Date.now() - e.got < 4000 ? 'connected' : Date.now() - p.t0 > 20000 ? 'failed' : 'connecting';
  }
  function layout() {
    if (!C || !C.ui) return;
    camPause();
    // only one screen at a time: the newest share is the one everybody sees
    const cands = [...C.peers.values()].map(p => scrStream(p) ? { s: scrStream(p), name: p.info.host && !ZH ? 'Mummy' : p.info.name, at: p.info.shareAt || 0 } : null).filter(Boolean);
    if (C.screen) cands.push({ me: true, s: C.screen, name: L('You', '你'), at: C.screenAt || 0 });
    const sharer = cands.sort((a, b) => b.at - a.at)[0];
    const u = C.ui;
    const showStage = !!sharer || C.draw || C.strokes.length > 0;   // drawings stay visible for everyone until cleared
    callEl.classList.toggle('staged', showStage);
    u.board.classList.toggle('white', !sharer);
    if (sharer) { if (u.sv.srcObject !== sharer.s) { u.sv.srcObject = sharer.s; playIt(u.sv); } u.sv.hidden = false; u.top.querySelector('.ctitle').textContent = ZH ? `🖥️ ${sharer.name}正在共享屏幕` : `🖥️ ${sharer.name} ${sharer.me ? 'are' : 'is'} sharing the screen`; }
    else { u.sv.srcObject = null; u.sv.hidden = true; u.top.querySelector('.ctitle').textContent = callTitle(); }
    u.cv.classList.toggle('active', C.draw); u.snapB.hidden = !(C.draw || C.strokes.length);
    u.cv.classList.toggle('erasing', C.draw && C.color === 'erase');
    C.selfTile.hidden = hears();
    { const daddy = [...C.peers.values()].some(p => p.info.listen), t = C.guest ? (hears() ? '👂 你在听，摄像头和麦克风都关着。他们的画面上写着“爸爸在听”。想说话就打开麦克风或摄像头。' : '') : daddy ? L('👂 Daddy is listening', '👂 爸爸在听') : ''; if (u.ear.textContent !== t) u.ear.textContent = t; u.ear.hidden = !t; }
    C.peers.forEach(p => { if (!p.tile) { p.tile = mk('div', 'tile'); const v = mk('video'); v.autoplay = true; v.playsInline = true; p.tile.append(v, mk('div', 'nm', ''), mk('div', 'st', '')); u.tiles.appendChild(p.tile); }
      const v = p.tile.querySelector('video'), s = camStream(p); if (s && v.srcObject !== s) { v.srcObject = s; playIt(v); } p.tile.hidden = !!p.info.listen; paintTile(p); });
    const seen = talkers().length; u.tiles.dataset.n = String(seen + (hears() ? 0 : 1));
    requestAnimationFrame(() => { sizeInk(); redraw(); });
    if (!seen) { if (!u.wait) { u.wait = mk('div', 'waiting', C.voice ? L('Connecting…', '正在接通…') : ZH ? '等待孩子进入…' : `Waiting for ${other()}…`); u.tiles.appendChild(u.wait); } }
    else if (u.wait) { u.wait.remove(); u.wait = null; }
  }
  /** Start a video; if the browser blocks playing with sound, show one big “tap to start” button. */
  function playIt(v) {
    const pr = v.play && v.play(); if (!pr || !pr.catch) return;
    pr.catch(() => showTap());
  }
  function showTap() {
    if (!C || !C.ui || C.ui.tap) return;
    const b = btn(C.voice ? L('▶ Tap here to hear the call', '▶ 点这里开始听到对方') : L('▶ Tap here to see and hear the call', '▶ 点这里开始看到和听到对方'), 'tapplay', () => {
      callEl.querySelectorAll('video').forEach(x => { try { x.play(); } catch (e) { /* ignore */ } });
      if (C && C.relay && C.relay.ac) C.relay.ac.resume().catch(() => {});
      b.remove(); C.ui.tap = null; });
    C.ui.tap = b; callEl.appendChild(b);
  }
  function paintTile(p) {
    if (!p.tile) return;
    const i = p.info, st = peerState(p);
    p.tile.querySelector('.nm').textContent = `${i.host && !ZH ? 'Mummy' : /^daddy-/.test(p.id) ? L('Daddy', '爸爸') : i.name || '…'}${i.mic === false ? ' 🔇' : ''}`;
    p.tile.querySelector('.st').textContent = st === 'connected'
      ? (C.voice ? (C.relay ? L('🛟 backup route', '🛟 备用线路') : '') : i.cam === false ? L('🚫 camera off', '🚫 摄像头关') : C.camPaused ? L('⏸ picture paused while sharing', '⏸ 共享屏幕时暂停画面') : C.relay ? L('🛟 backup route', '🛟 备用线路') : '')
      : st === 'failed' ? C.voice ? L('⚠️ No sound yet — check the internet', '⚠️ 还收不到声音，请检查网络') : L('⚠️ No picture or sound yet — check the internet', '⚠️ 还收不到画面和声音,请检查网络')
      : C.relay ? L('🛟 switching to the backup route…', '🛟 正在切换到备用线路…') : C.voice ? L('Connecting…', '正在接通…') : L('⏳ connecting…', '⏳ 连接中…');
    p.tile.title = C.relay ? `backup route · ${st}` : `direct · ICE: ${[...p.kinds].join(', ') || '—'} · ${st}`;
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

  /* ---------- the drawing (with the shared screen behind it) as a picture into the chat ---------- */
  function SNAP() { return L(`Send to ${other()}`, '发到聊天'); }
  function snapshot() {
    const u = C.ui, cv = u.cv, a = area(cv.width, cv.height), video = !u.sv.hidden && u.sv.videoWidth > 0;
    const k = Math.min(1, 1600 / Math.max(a.w, a.h)), o = mk('canvas'); o.width = Math.max(1, Math.round(a.w * k)); o.height = Math.max(1, Math.round(a.h * k));
    const g = o.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, o.width, o.height);
    if (video) g.drawImage(u.sv, 0, 0, o.width, o.height);
    g.drawImage(cv, a.x, a.y, a.w, a.h, 0, 0, o.width, o.height);
    return new Promise(r => o.toBlob(r, video ? 'image/jpeg' : 'image/png', 0.88));
  }
  async function sendDrawing() {
    const u = C.ui, b = u.snapB; if (b.disabled) return;
    const show = (t, ms) => { tb(b, 'snap', t); clearTimeout(b._t); if (ms) b._t = setTimeout(() => tb(b, 'snap', SNAP()), ms); };
    if (!C.strokes.length) { show(L('Draw first', '先画一画'), 2000); return; }
    // the children: always their own chat with Mummy; Mummy: the child in the call, or the group when both are there
    const kids = [...C.peers.values()].map(p => String(p.id || '').replace(/-[a-z0-9]+$/, '')).filter(u2 => u2 && u2 !== 'daddy');
    const thread = !ZH ? myThread() : kids.length === 1 ? 'dm:' + kids[0] : 'group';
    b.disabled = true; show(L('Sending…', '发送中…'));
    try { const pic = await snapshot(); if (!pic) throw new Error('no picture'); await KXChat.post(thread, pic); show(L('✓ Sent', '✓ 已发送'), 2500); }
    catch (e) { show(L('Not sent, try again', '没发出去，再试'), 4000); }
    b.disabled = false;
  }

  /* ---------- a voice call with Daddy ends like a telephone call ---------- */
  function partner() { if (!DAD) return 'Daddy'; const n = C.to.map(u => ((data && data.kids) || []).find(k => k.username === u)).filter(Boolean).map(kname); return n.join('和') || '孩子'; }
  /** Every second: nobody came although the call was answered, or the other device has disappeared → the call is over. */
  function phoneCheck() {
    if (ringer) return true; const now = Date.now();
    if (!C.t0) { if (C.caller || !C.openAt ? now - C.since > 45000 : now - Math.max(C.since, C.openAt) > 15000) { endCall(C.caller ? 'lost' : 'gone'); return false; } return true; }
    [...C.peers.values()].forEach(p => { if (p.seen && now - p.seen > 40000 && !(p.pc && p.pc.connectionState === 'connected')) dropPeer(p.id); });
    if (!C.peers.size) { endCall('lost'); return false; } return true;
  }
  function endCall(why) {
    if (!C) return; const to = C.to, name = partner(), met = !!C.t0, s = C.t0 ? Math.round((Date.now() - C.t0) / 1000) : 0;
    if (!met) coolStart();   // it never connected
    hangUp(); callEl.classList.remove('voice', 'staged');
    const o = mk('div', 'ringing ended'), row = mk('div', 'row'), T = { noanswer: L(`${name} didn’t answer`, `${name}没有接听`), busy: L(`${name} is in another call`, `${name}正在通话中`), declined: L(`${name} can’t answer right now`, `${name}现在不方便接听`), lost: L('The connection was lost', '连接断了') };
    const again = btn(L('📞 Call again', '📞 重拨'), 'primary big', () => { again.disabled = true; callNow(to, DAD ? undefined : name).finally(() => { again.disabled = false; }); });
    cool(again); row.append(again, btn(L('Close', '关闭'), 'big', closeCall));
    if (why === 'message') {   // Daddy could not answer and wrote instead
      const open = btn('💬 Open chat', 'primary big', () => { closeCall(); showTab('chat', 'dad:' + KX.session().kid.username); }); again.classList.remove('primary'); row.prepend(open);
      o.append(mk('div', 'big', 'Message from Daddy'), mk('p', 'say', 'Daddy is busy right now, call you shortly'), row); o.setAttribute('role', 'status'); callEl.replaceChildren(o); open.focus(); return;
    }
    o.setAttribute('role', 'status'); o.append(mk('div', 'big', T[why] || L('Call ended', '通话结束')), mk('p', '', (T[why] || why === 'gone') && !s ? (why === 'gone' ? L(`${name} has already hung up.`, `${name}已经挂断了。`) : '') : `${name} · ${Math.floor(s / 60)}:${pad(s % 60)}`), row);
    callEl.replaceChildren(o); (again.disabled ? row.lastChild : again).focus();
  }
  /** Both dial each other at the same moment: Daddy’s call stands and the child goes straight into it. → 'mine' | 'take' | 'wait' | '' */
  window.__vcGlare = m => {
    if (!m.voice || (ringer && !ringer.to.includes(m.from)) || (!ringer && !dialing && C) || (ringer && ringer.answered)) return '';
    if (!ringer || !C) return 'wait';
    if (DAD) { KX.vcallDecline(m.id).catch(() => 0); return 'mine'; }
    ringer.pushed = false; hangUp(); window.__vcInCall = true; join(m.id); return 'take';
  };

  function hangUp() {
    if (ringer) ringStop(true);
    window.__vcInCall = false;
    if (C) {
      if (C.ui && C.ui.chat) C.ui.chat.close();
      facesOff();
      bye(); clearInterval(C.helloT); clearInterval(C.clock); clearInterval(C.lockT);
      if (C.beatT) { clearInterval(C.beatT); KX.vcallBeat(C.invite.id, true).catch(() => 0); }
      if (C.screen) C.screen.getTracks().forEach(t => t.stop());
      if (C.local) C.local.getTracks().forEach(t => t.stop());
      if (C.screen && C.screen._stopNative) C.screen._stopNative();
      relayStop();
      C.peers.forEach(p => { clearInterval(p.dog); try { p.pc && p.pc.close(); } catch (e) { /* closed */ } });
      if (C.sig) C.sig.close();
      removeEventListener('beforeunload', bye); removeEventListener('pagehide', bye);
      C = null;
    }
  }
  function leave() { if (ringer && C && C.voice) coolStart(); hangUp(); closeCall(); }
  function closeCall() {
    callEl.hidden = true; callEl.replaceChildren(); showTab(tab); document.body.classList.remove('incall');
    history.replaceState(null, '', location.pathname);
    load();
  }
  if (window.KXNav) KXNav.guard = () => !C || confirm(L('Leave the call?', '要挂断通话吗?'));

  /** Nothing is going on here for a minute: a new version may come in now (common/nav.js), so that the next call has everything new. */
  let hand = Date.now(); ['pointerdown', 'keydown', 'touchstart'].forEach(n => addEventListener(n, () => { hand = Date.now(); }, { passive: true, capture: true }));
  window.__vcFree = () => !C && !ringer && !dialing && !window.__vcInCall && !list.hidden && !editing && Date.now() - hand > 60000 && !/[?&]join=/.test(location.search);
  window.__vcDialing = () => !!ringer || !!C; window.__vcJoin = id => { if (!C && !ringer) join(id); };   // the planned meeting starts while this page is open (common/nav.js)

  /* =========================================================== start */
  const qs = new URLSearchParams(location.search), want = qs.get('join');
  showTab(qs.get('tab') === 'place' && window.KXPlace && !want ? 'place' : KX.LIVE && qs.get('chat') && !want ? 'chat' : 'call', qs.get('chat') || undefined);
  load().then(() => { if (want) join(want); });
})();
