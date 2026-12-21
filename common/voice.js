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
if ('speechSynthesis' in window) { try { speechSynthesis.getVoices(); } catch (e) { /* warm up */ } }
