'use strict';
/* Where the family is — only 雅格, 孔明, Mummy and Daddy (nobody else is ever asked). J&J asks for it by itself on the home page; the device's own question decides.
 * The place shown is that of the device used last: only a device somebody is using now (page in front, touched in the last 10 minutes) sends its place,
 * at most every 5 minutes, to our own database. The last five places are kept, with device and time. Who may see whom is decided there.
 * The name of a place (road, area): in the Mac app from the Mac's map service, elsewhere from OpenStreetMap — asked with the place rounded to about 100 m, never with a person's name. */
(function () {
  if (window.KXPlace || KX.TRY) return;
  const s = KX.session(); if (!s || !['jacobgao', 'joshuagao', 'esther', 'daddy'].includes(s.kid.username) || !(s.kid.apps || []).includes('vcall')) return;
  const me = s.kid.username, K = 'kx-place:' + me, KT = 'kx-place-at:' + me, KN = 'kx-place-no:' + me, NAT = window.KX_NATIVE, EVERY = 5 * 60000, UA = navigator.userAgent;
  const here = () => { const x = KX.session(); return !!x && x.kid.username === me; };
  const device = NAT ? 'mac' : /iPhone/.test(UA) ? 'iphone' : /iPad/.test(UA) || (/Mac/.test(UA) && navigator.maxTouchPoints > 1) ? 'ipad' : /Android.*Mobile/.test(UA) ? 'android' : /Android/.test(UA) ? 'tablet' : 'computer';
  const DEV = { mac: ['Mac app', 'Mac app'], iphone: ['iPhone', 'iPhone'], ipad: ['iPad', 'iPad'], android: ['Android phone', '安卓手机'], tablet: ['Android tablet', '安卓平板'], computer: ['computer (web)', '电脑网页'], phone: ['phone', '手机'] };
  /** → { ok, lat, lng, acc } or { ok: false, why: 'denied' | 'wait' | 'app' | 'none' } */
  async function get() {
    if (NAT) {
      if (!NAT.place) return { ok: false, why: 'app' };
      try { return await window.webkit.messageHandlers.screen.postMessage({ action: 'place' }); } catch (e) { return { ok: false, why: 'none' }; }
    }
    if (!navigator.geolocation) return { ok: false, why: 'none' };
    return new Promise(done => navigator.geolocation.getCurrentPosition(p => done({ ok: true, lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }),
      e => done({ ok: false, why: e.code === 1 ? 'denied' : 'none' }), { enableHighAccuracy: true, timeout: 20000, maximumAge: 60000 }));
  }
  const isOn = () => localStorage.getItem(K) === '1';
  let busy = null, state = isOn() ? 'on' : 'ask'; const set = w => { state = w; dispatchEvent(new CustomEvent('kx:place', { detail: w })); };
  function send(start) {
    if (busy) return busy;
    return busy = (async () => {
      try {
        const p = await get(); if (!p || !p.ok) { set((p && p.why) || 'none'); return p || { ok: false, why: 'none' }; }
        if (!here()) return { ok: false, why: 'none' };
        const kept = await KX.placePut(p.lat, p.lng, p.acc, device, !!start);
        if (!kept) { localStorage.removeItem(K); localStorage.setItem(KN, '1'); set('off'); return { ok: false, why: 'off' }; }   // switched off by himself, or on another device
        localStorage.setItem(K, '1'); localStorage.removeItem(KN); localStorage.setItem(KT, String(Date.now())); set('on'); return p;
      } catch (e) { return { ok: false, why: 'net' }; } finally { busy = null; }
    })();
  }
  let used = Date.now(); ['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { used = Date.now(); }, { capture: true, passive: true }));
  const tick = () => { if (isOn() && here() && document.visibilityState === 'visible' && Date.now() - used < 10 * 60000 && Date.now() - +(localStorage.getItem(KT) || 0) > EVERY) send(); };
  /* names of places */
  const NK = 'kx-place-names'; let saved = {}; try { saved = JSON.parse(localStorage.getItem(NK) || '{}'); } catch (e) { saved = {}; } const asking = new Map(); let line = Promise.resolve();
  async function osm(la, ln, zh) {
    const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=17&lat=${la}&lon=${ln}&accept-language=${zh ? 'zh-CN,zh,en' : 'en'}`); if (!r.ok) return ''; const a = (await r.json()).address || {}, l = [];
    [a.road || a.pedestrian || a.residential, a.neighbourhood || a.suburb || a.quarter || a.city_district || a.district, a.city || a.town || a.village || a.county || a.state, a.city || a.town ? '' : a.country].forEach(x => { if (x && !l.includes(x)) l.push(x); }); return l.slice(0, 3).join(', ');
  }
  function name(p, zh) {
    const la = (+p.lat).toFixed(3), ln = (+p.lng).toFixed(3), k = `${la},${ln},${zh ? 'zh' : 'en'}`; if (saved[k]) return Promise.resolve(saved[k]); if (asking.has(k)) return asking.get(k);
    const ask = line.then(async () => { let t = ''; try { if (NAT && NAT.place) { const r = await window.webkit.messageHandlers.screen.postMessage({ action: 'placeName', lat: p.lat, lng: p.lng, zh: !!zh }); t = (r && r.name) || ''; } if (!t) { t = await osm(la, ln, zh); await new Promise(r => setTimeout(r, 1100)); } } catch (e) { t = ''; }
      if (t) { saved[k] = t; const ks = Object.keys(saved); if (ks.length > 80) delete saved[ks[0]]; localStorage.setItem(NK, JSON.stringify(saved)); } else setTimeout(() => asking.delete(k), 60000); return t; });
    asking.set(k, ask); line = ask.catch(() => 0); return ask;
  }
  window.KXPlace = { isOn, can: !NAT || !!NAT.place, get state() { return state; }, get off() { return localStorage.getItem(KN) === '1'; }, device, dev: (d, zh) => DEV[d] ? DEV[d][zh ? 1 : 0] : '', known: (p, zh) => saved[`${(+p.lat).toFixed(3)},${(+p.lng).toFixed(3)},${zh ? 'zh' : 'en'}`] || '', name,
    start: () => send(true), ask: () => send(false), now: () => (isOn() ? send() : Promise.resolve(null)), stop: async () => { await KX.placeOff(); localStorage.removeItem(K); localStorage.setItem(KN, '1'); set('off'); } };
  setTimeout(tick, 4000); setInterval(tick, 60000);
  document.addEventListener('visibilitychange', tick);
})();
