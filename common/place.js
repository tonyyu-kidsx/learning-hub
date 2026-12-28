'use strict';
/* Where the family is — only 雅格, 孔明, Mummy and Daddy (nobody else is ever asked). Everybody switches it on himself, once on each device.
 * The place shown is that of the device used last: only a device somebody is using now (page in front, touched in the last 10 minutes) sends its place,
 * at most every 5 minutes, to our own database. The last five places are kept. Who may see whom is decided there. */
(function () {
  if (window.KXPlace) return;
  const s = KX.session(); if (!s || !['jacobgao', 'joshuagao', 'esther', 'daddy'].includes(s.kid.username) || !(s.kid.apps || []).includes('vcall')) return;
  const me = s.kid.username, K = 'kx-place:' + me, KT = 'kx-place-at:' + me, NAT = window.KX_NATIVE, EVERY = 5 * 60000;
  const here = () => { const x = KX.session(); return !!x && x.kid.username === me; };
  const device = NAT ? 'mac' : /iPhone|Android.*Mobile/.test(navigator.userAgent) ? 'phone' : /iPad|Android/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? 'tablet' : 'computer';
  /** → { ok, lat, lng, acc } or { ok: false, why: 'denied' | 'app' | 'none' } */
  async function get() {
    if (NAT) {
      if (!NAT.place) return { ok: false, why: 'app' };
      try { return await window.webkit.messageHandlers.screen.postMessage({ action: 'place' }); } catch (e) { return { ok: false, why: 'none' }; }
    }
    if (!navigator.geolocation) return { ok: false, why: 'none' };
    return new Promise(done => navigator.geolocation.getCurrentPosition(p => done({ ok: true, lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }),
      e => done({ ok: false, why: e.code === 1 ? 'denied' : 'none' }), { enableHighAccuracy: true, timeout: 20000, maximumAge: 60000 }));
  }
  let busy = null;
  function send(start) {
    if (busy) return busy;
    return busy = (async () => {
      try {
        const p = await get(); if (!p || !p.ok) return p || { ok: false, why: 'none' };
        if (!here()) return { ok: false, why: 'none' };
        const kept = await KX.placePut(p.lat, p.lng, p.acc, device, !!start);
        if (!kept) { localStorage.removeItem(K); return { ok: false, why: 'off' }; }   // switched off on another device
        localStorage.setItem(K, '1'); localStorage.setItem(KT, String(Date.now())); return p;
      } catch (e) { return { ok: false, why: 'net' }; } finally { busy = null; }
    })();
  }
  const isOn = () => localStorage.getItem(K) === '1';
  let used = Date.now(); ['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { used = Date.now(); }, { capture: true, passive: true }));
  const tick = () => { if (isOn() && here() && document.visibilityState === 'visible' && Date.now() - used < 10 * 60000 && Date.now() - +(localStorage.getItem(KT) || 0) > EVERY) send(); };
  window.KXPlace = { isOn, can: !NAT || !!NAT.place, start: () => send(true), now: () => (isOn() ? send() : Promise.resolve(null)), stop: async () => { await KX.placeOff(); localStorage.removeItem(K); } };
  setTimeout(tick, 4000); setInterval(tick, 60000);
  document.addEventListener('visibilitychange', tick);
})();
