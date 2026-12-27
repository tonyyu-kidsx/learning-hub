'use strict';
/* Speech: the Mac app's native voice when available (window.webkit.messageHandlers.speech),
 * otherwise the browser's Web Speech API. */
window.KXVoice = (function () {
  let seq = 0; const cbs = {}, wcb = {};
  window.__speechDone = id => { const f = cbs[id]; delete cbs[id]; delete wcb[id]; if (f) f(); };
  window.__speechWord = (id, at, len) => { const f = wcb[id]; if (f) f(at, len); };
  const native = () => window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.speech;
  function pick(lang) {
    if (!('speechSynthesis' in window)) return null;
    const vs = speechSynthesis.getVoices().filter(v => v.lang.replace('_', '-').toLowerCase().startsWith(lang.toLowerCase()));
    const pref = lang.startsWith('zh') ? ['Tingting', 'Ting-Ting', 'Google 普通话', 'Microsoft Xiaoxiao', 'Lili']
                                       : ['Samantha', 'Ava', 'Allison', 'Google US English', 'Microsoft Aria'];
    for (const p of pref) { const v = vs.find(x => x.name.includes(p)); if (v) return v; }
    return vs[0] || null;
  }
  return {
    /** rate: 1 = normal, 0.5 = slow */
    /** onWord(charIndex, length) is called as each word is spoken (Mac app 1.4+ and most browsers). */
    speak(text, { lang = 'en-US', rate = 1, onEnd, onWord } = {}) {
      const id = ++seq;
      const n = native();
      if (n) {
        if (onEnd) cbs[id] = onEnd;
        if (onWord) wcb[id] = onWord;
        try { n.postMessage({ action: 'speak', text, id, lang, rate }); } catch (e) { onEnd && onEnd(); }
        return;
      }
      if (!('speechSynthesis' in window)) { onEnd && setTimeout(onEnd, 300); return; }
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = lang; u.rate = rate * (lang.startsWith('zh') ? 0.85 : 0.95);
        const v = pick(lang); if (v) u.voice = v;
        if (onEnd) u.onend = () => onEnd();
        if (onWord) u.onboundary = e => { if (!e.name || e.name === 'word') onWord(e.charIndex, e.charLength || 0); };
        speechSynthesis.speak(u);
      } catch (e) { onEnd && onEnd(); }
    },
    /** true when word positions are reported (otherwise pages should estimate). */
    get wordEvents() { return native() ? !!(window.KX_NATIVE && window.KX_NATIVE.words) : 'speechSynthesis' in window; },
    stop() {
      seq++;
      for (const k in wcb) delete wcb[k];
      const n = native();
      if (n) { try { n.postMessage({ action: 'stop' }); } catch (e) { /* ignore */ } }
      else if ('speechSynthesis' in window) { try { speechSynthesis.cancel(); } catch (e) { /* ignore */ } }
    },
  };
})();
/* Recorded sentences (content-tools/voice): a natural voice, English and Chinese. Every sentence that has a recording plays it;
 * anything else (and no internet) still uses the voice above. The list of recordings is one small file per app. */
(function () {
  const BASE = window.KX_VOICE_BASE || 'https://tonyyu-kidsx.github.io/learning-hub-audio3/v/', app = (location.pathname.match(/\/apps\/([^/]+)\//) || [])[1];
  if (!app) return;
  const old = { speak: KXVoice.speak, stop: KXVoice.stop }, oldEvents = Object.getOwnPropertyDescriptor(KXVoice, 'wordEvents').get;
  const MORE = window.KX_VOICE_MORE || 'https://tonyyu-kidsx.github.io/learning-hub-horrible1/v/', MORE_APPS = ['bible', 'focus', 'blockplanet', 'chess', 'cube'], more = {};   // the first site is full: newer clips are on this one (content-tools/voice/put2.py)
  let list = null, el = null, seq = 0, raf = 0, clip = false;
  const get = base => fetch(`${base}list/${app}.json?d=${Math.floor(Date.now() / 36e5)}`).then(r => (r.ok ? r.json() : null)).catch(() => null);
  const ready = Promise.all([get(BASE), MORE_APPS.includes(app) ? get(MORE) : null]).then(([a, b]) => { list = { ...(b || {}), ...(a || {}) }; Object.keys(b || {}).forEach(i => { if (!a || !a[i]) more[i] = 1; }); });
  const vid = (lang, text) => {   // the same sum as content-tools/voice/vid.py
    const s = lang + ':' + String(text).replace(/\s+/g, ' ').trim(); let a = 0xdeadbeef, b = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507); a ^= Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507); b ^= Math.imul(a ^ (a >>> 13), 3266489909);
    return ((b >>> 0) & 0xffff).toString(16).padStart(4, '0') + (a >>> 0).toString(16).padStart(8, '0');
  };
  // when each word is said: sentence starts are known, words inside a sentence are placed by their length
  function marks(text, m) {
    const words = []; text.replace(/\S+/g, (w, at) => { words.push({ at, len: w.length, w: Math.max(2, w.replace(/[^\w]/g, '').length + 1.5) + (/[,—]$/.test(w) ? 2.5 : 0), end: /[.!?;:]["”’)]*$/.test(w) }); return w; });
    const parts = [[]]; words.forEach((w, i) => { parts[parts.length - 1].push(w); if (w.end && i < words.length - 1) parts.push([]); });
    const starts = [0, ...m.slice(1)], one = parts.length !== starts.length;
    (one ? [words] : parts).forEach((p, k) => { const t0 = one ? 0 : starts[k], t1 = !one && k + 1 < starts.length ? starts[k + 1] - 0.3 : m[0] - 0.12, sum = p.reduce((a, w) => a + w.w, 0); let u = 0; p.forEach(w => { w.t = t0 + (t1 - t0) * u / sum; u += w.w; }); });
    return words;
  }
  function halt() { seq++; clip = false; cancelAnimationFrame(raf); if (el) { el.onended = el.onerror = null; el.pause(); } }
  function play(text, o, id, my) {
    old.stop(); clip = true; el = el || new Audio(); el.preload = 'auto'; el.src = `${more[id] ? MORE : BASE}${id.slice(0, 2)}/${id}.m4a`; el.preservesPitch = el.webkitPreservesPitch = true;
    const rate = Math.max(0.6, Math.min(1.5, o.rate || 1)); el.defaultPlaybackRate = el.playbackRate = rate; let over = false, begun = false;
    const fail = () => { if (over || my !== seq) return; over = true; clip = false; cancelAnimationFrame(raf); el.pause(); old.speak.call(KXVoice, text, o); };
    const slow = setTimeout(() => { if (!begun) fail(); }, 5000);
    el.onplaying = () => { begun = true; clearTimeout(slow); };
    el.onerror = () => { clearTimeout(slow); fail(); };
    el.onended = () => { if (over || my !== seq) return; over = true; clip = false; cancelAnimationFrame(raf); if (o.onEnd) o.onEnd(); };
    if (o.onWord) { const W = marks(text, list[id]); let k = -1; const tick = () => { if (over || my !== seq) return; const t = el.currentTime; let n = k; while (n + 1 < W.length && W[n + 1].t <= t) n++; if (begun && n !== k) { k = n; o.onWord(W[k].at, W[k].len); } raf = requestAnimationFrame(tick); }; tick(); }
    const p = el.play(); if (p) p.catch(() => { clearTimeout(slow); fail(); });
  }
  KXVoice.speak = (text, o = {}) => {
    halt(); const my = seq, id = vid(/^zh/.test(o.lang || '') ? 'zh' : 'en', text), go = () => { if (my !== seq) return; if (list[id]) play(text, o, id, my); else old.speak.call(KXVoice, text, o); };
    if (list) go(); else Promise.race([ready, new Promise(r => setTimeout(r, 1200))]).then(() => { list = list || {}; go(); });
  };
  KXVoice.stop = () => { halt(); return old.stop.call(KXVoice); };
  Object.defineProperty(KXVoice, 'wordEvents', { get: () => clip || !list || oldEvents.call(KXVoice) });
  KXVoice.has = (text, lang = 'en') => !!(list && list[vid(lang, text)]); KXVoice.ready = ready; KXVoice.vid = vid;
})();
if ('speechSynthesis' in window) { try { speechSynthesis.getVoices(); } catch (e) { /* warm up */ } }
