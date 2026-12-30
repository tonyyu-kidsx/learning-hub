'use strict';
/* The home page asks by itself for what the family needs on this device: 1) the location, 2) notifications, so that a call arrives while J&J is closed.
 * One card under the navigation bar, only for 雅格, 孔明, Mummy and Daddy, only on the home page. The Mac's or phone's own question follows and decides. */
(function () {
  const s = window.KX && KX.session(), bar = document.querySelector('.kxn'), P = window.KXPlace; if (!s || !bar || !P || window.KXReach) return;
  const me = s.kid.username, ZH = KX.isHost(), DAD = me === 'daddy', NAT = window.KX_NATIVE, L = (en, zh) => ZH ? zh : en, home = /(^|\/)(index\.html)?$/.test(location.pathname) && !/\/(apps|parent)\//.test(location.pathname);
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const PUSH = !NAT && KX.LIVE && 'PushManager' in window && 'Notification' in window && 'serviceWorker' in navigator; let box = null, busy = false, late = +(sessionStorage.getItem('kx-reach-later') || 0), pushOk = false, pushErr = false;
  const raw = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  /** Allowed already: the address of this phone is sent again (it can change; or somebody else logged in here). */
  async function subscribe() {
    const reg = await navigator.serviceWorker.ready, key = (await KX.callPush({ action: 'key' })).key; let sub = await reg.pushManager.getSubscription();
    if (sub && sub.options && sub.options.applicationServerKey) { const a = new Uint8Array(sub.options.applicationServerKey), b = raw(key); if (a.length !== b.length || a.some((x, i) => x !== b[i])) { await sub.unsubscribe(); sub = null; } }
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw(key) }); const j = sub.toJSON(); await KX.pushPut(j.endpoint, j.keys.p256dh, j.keys.auth, P.device); pushOk = true; pushErr = false;
  }
  const needPlace = () => !DAD && !P.off && P.can && !P.isOn() || !DAD && P.isOn() && P.state === 'denied', needPush = () => PUSH && (Notification.permission === 'default' || pushErr && Notification.permission === 'granted');
  function css() { if (document.getElementById('kxrs')) return; const c = mk('style'); c.id = 'kxrs'; c.textContent = `.kxr{all:initial;box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;padding:12px 18px;background:#e8f3ec;border-bottom:1px solid #b9d8c5;color:#12331f;position:relative;z-index:38;font:500 15.5px/1.45 -apple-system,BlinkMacSystemFont,"PingFang SC","Segoe UI",system-ui,sans-serif}
.kxr div{flex:1 1 320px;min-width:0}.kxr b{display:block;font-size:17px;font-weight:700}.kxr p{margin:2px 0 0}.kxr button{all:unset;box-sizing:border-box;min-height:44px;padding:10px 20px;border-radius:10px;font-weight:700;cursor:pointer;background:#14713f;color:#fff}.kxr button.q{background:transparent;color:#12331f;text-decoration:underline;padding:10px 8px}.kxr button:focus-visible{outline:3px solid #1f7ae0;outline-offset:2px}.kxr button[aria-disabled=true]{opacity:.6}`; document.head.append(c); }
  function paint() {
    if (box) { box.remove(); box = null; } if (!home || !KX.session() || KX.session().kid.username !== me || Date.now() - late < 3600000) return; const pl = needPlace(), pu = needPush(); if (!pl && !pu) return; css();
    const den = pl && P.state === 'denied'; box = mk('section', 'kxr'); box.setAttribute('aria-label', L('Family settings on this device', '这台设备的家庭设置')); const t = mk('div');
    if (den) { t.append(mk('b', '', L('J&J is not allowed to use the location', 'J&J 还不能使用位置')), mk('p', '', NAT ? L('Open System Settings → Privacy & Security → Location Services, switch on J&J Learning Space, then press “Try again”. Ask Mummy or Daddy if you need help.', '打开 系统设置 → 隐私与安全性 → 定位服务，打开 J&J Learning Space，再点“再试一次”。')
      : L('Allow the location for J&J in the settings of this device, then press “Try again”. Ask Mummy or Daddy if you need help.', '在这台设备的设置里允许 J&J 使用位置，再点“再试一次”。'))); }
    else t.append(mk('b', '', pl && pu ? L('Turn on location, call and message alerts', '打开位置、来电和信息提醒') : pl ? L('Turn on the location', '打开位置') : L('Turn on call and message alerts', '打开来电和信息提醒')),
      mk('p', '', [pl ? L(`Mummy, Daddy and ${me === 'jacobgao' ? 'Joshua' : 'Jacob'} can then see where this device is while you use J&J.`, '雅格、孔明和爸爸能看到这台设备在哪里（只在使用 J&J 的时候）。') : '', pu ? L('This device tells you when family calls or writes, also when J&J is closed.', '家人打来或发信息时这台设备会提醒你，J&J 关着也可以。') : ''].filter(Boolean).join(' ') + ' ' + L('Press “Turn on”, then “Allow”.', '点“打开”，再点“允许”。')));
    box.append(t);
    const go = mk('button', '', busy ? L('One moment…', '请稍等…') : den ? L('Try again', '再试一次') : L('Turn on', '打开')); go.type = 'button'; go.setAttribute('aria-disabled', String(busy));
    go.onclick = async () => { if (busy) return; busy = true;
      const n = pu ? (Notification.permission === 'granted' ? Promise.resolve('granted') : Notification.requestPermission()) : null; paint();   // the question must follow the tap at once
      if (n) { try { if (await n === 'granted') await subscribe(); } catch (e) { console.error(e); pushErr = true; } } if (pl) await P.start(); busy = false; paint(); };
    if (den && NAT && NAT.place >= 2) { const o = mk('button', '', L('Open System Settings', '打开系统设置')); o.type = 'button'; o.onclick = () => window.webkit.messageHandlers.screen.postMessage({ action: 'placeSettings' }).catch(() => 0); box.append(o); }
    const no = mk('button', 'q', L('Later', '以后再说')); no.type = 'button'; no.onclick = () => { late = Date.now(); sessionStorage.setItem('kx-reach-later', String(late)); paint(); }; box.append(go, no); bar.after(box);
  }
  window.KXReach = { PUSH, get pushOk() { return pushOk; }, paint, leave: async () => { if (!PUSH) return; const r = await navigator.serviceWorker.getRegistration(), q = r && await r.pushManager.getSubscription(); if (q) await KX.pushOff(q.endpoint); } };
  addEventListener('kx:place', () => { if (!busy) paint(); });
  if (PUSH && Notification.permission === 'granted' && (home || /\/vcall\//.test(location.pathname))) subscribe().catch(e => { console.error(e); pushErr = true; paint(); });
  paint(); if (home && NAT && NAT.place && !DAD && !P.off && !P.isOn()) setTimeout(() => P.ask(), 1500);   // the Mac asks right away
})();
