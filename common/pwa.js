/* J&J on the home screen of a phone or tablet: iPhone (folding ones too), iPad, Android, Huawei (first script in the <head> of every page): it behaves like an app, not like a web page.
 *   kx-touch  a touch screen: no grey flash, no copy menu on buttons, no zoom by a double tap
 *   kx-app    opened from the home screen: nothing under the notch or the home line, no rubber band, soft change from page to page
 * The colour of the status bar follows what is at the top of the page. Nothing here runs on a computer or in the Mac app. */
(function () {
  'use strict';
  const D = document, H = D.documentElement, touch = navigator.maxTouchPoints > 0 && (matchMedia('(pointer:coarse)').matches || /Android|HarmonyOS|OpenHarmony|iP(hone|ad|od)/i.test(navigator.userAgent)), ios = touch && (/iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel');
  const app = touch && (!!window.JJDroid || navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches);
  /* the J&J app for Android (android/): an app window has no reading voice and cannot save files by itself, the app does both */
  const A = window.JJDroid; if (A) {
    window.KXDroid = { version: A.version() };
    if (!window.speechSynthesis) {
      const all = new Map(), ss = new EventTarget(); let n = 0, list = null, now = '';
      window.SpeechSynthesisUtterance = function (t) { this.text = t == null ? '' : String(t); this.lang = ''; this.rate = this.pitch = this.volume = 1; this.voice = null; };
      const fire = (u, k, x) => { const e = Object.assign({ type: k, utterance: u, elapsedTime: 0 }, x), f = u['on' + k]; if (f) try { f.call(u, e); } catch (q) { console.error(q); } };
      Object.assign(ss, { paused: false, onvoiceschanged: null, getVoices() { if (!list || !list.length) try { list = JSON.parse(A.voices()).map((v, i) => ({ name: v.name, lang: v.lang, voiceURI: v.name, localService: true, default: !i })); } catch (e) { list = []; } return list; },
        speak(u) { const id = 'u' + (++n); all.set(id, u); const big = String(u.text).slice(0, 3900); if (!big.trim()) { setTimeout(() => { if (all.delete(id)) fire(u, 'end'); }, 0); return; } A.speak(id, big, u.lang || (u.voice && u.voice.lang) || D.documentElement.lang || 'en-US', (u.voice && u.voice.name) || '', +u.rate || 1, +u.pitch || 1, u.volume == null ? 1 : +u.volume); },
        cancel() { const old = [...all.values()]; all.clear(); now = ''; A.hush(); old.forEach(u => setTimeout(() => fire(u, 'error', { error: 'interrupted' }), 0)); }, pause() {}, resume() {} });
      Object.defineProperties(ss, { speaking: { get: () => all.size > 0 }, pending: { get: () => all.size > 1 } });
      window.JJSpeech = (k, id, a, b) => { if (k === 'voices') { list = null; const e = new Event('voiceschanged'); ss.dispatchEvent(e); if (ss.onvoiceschanged) ss.onvoiceschanged(e); return; } const u = all.get(id); if (!u) return; if (k === 'start') { now = id; fire(u, 'start'); } else if (k === 'word') fire(u, 'boundary', { name: 'word', charIndex: a, charLength: b }); else { all.delete(id); if (k === 'end' || !u.onerror) fire(u, 'end'); else fire(u, 'error', { error: 'synthesis-failed' }); } };
      Object.defineProperty(window, 'speechSynthesis', { value: ss, configurable: true });
    }
    window.open = u => { if (u) A.open(new URL(u, location.href).href); return null; };
    D.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[download][href^="blob:"]'); if (!a) return; e.preventDefault(); const id = 's' + Date.now() + Math.random().toString(36).slice(2, 6), name = a.download || 'JJ-file';
      fetch(a.href).then(r => r.blob()).then(async b => { const N = 393216; for (let i = 0; i === 0 || i < b.size; i += N) { const part = await new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(String(f.result).split(',')[1] || ''); f.onerror = no; f.readAsDataURL(b.slice(i, i + N)); }); if (!A.save(id, name, b.type || '', part, i + N >= b.size)) return; } }).catch(q => console.error(q)); }, true);
  }
  window.KXPwa = { ios, app, touch }; if (!touch) return;
  H.classList.add('kx-touch'); if (app) H.classList.add('kx-app');
  // iPhone and iPad zoom in when a small text box is tapped, and stay zoomed: not with a largest scale of 1
  const vp = D.querySelector('meta[name=viewport]'); if (vp) vp.content = 'width=device-width,initial-scale=1,viewport-fit=cover,' + (ios ? 'maximum-scale=1' : 'interactive-widget=resizes-content');   // Android and Huawei: the page gets shorter above the keyboard
  const s = D.createElement('style'), b = 'env(safe-area-inset-bottom,0px)'; s.id = 'kx-pwa';
  s.textContent = `.kx-touch{-webkit-text-size-adjust:100%;-webkit-tap-highlight-color:transparent}
.kx-touch :is(button,a,summary,label,select,[role=button],[role=radio],[role=tab]){touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.kx-touch :is(button,summary,nav,.kxn,[role=button],[role=radio],[role=tab]){-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.kx-touch :is(a,img){-webkit-touch-callout:none}
.kx-touch :is(input,textarea,[contenteditable]){-webkit-user-select:text;user-select:text}
#kxaskp{margin-bottom:var(--kb,0px)}.kx-kb #kxaskp{max-height:calc(var(--vh) - 12px)}
.kx-app{overscroll-behavior:none;padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px);padding-bottom:${b}}
.kx-app :is(#kxask,#kx-idea,#kx-jill,#kx-xi,#kxcare,#kx-read,.kxln,.kxbg,.toast,.gemc,#todayC){margin-bottom:${b}}
.kx-app :is(#kxask,#kxcare,#kx-idea,.gemc){margin-right:env(safe-area-inset-right,0px)}
.kx-app:not(.kx-kb) #kxaskp{box-sizing:border-box;padding-bottom:${b}}.kx-app .kxp-card{box-sizing:border-box;padding-bottom:${b}}
@media (prefers-reduced-motion:no-preference){${app ? '@view-transition{navigation:auto}::view-transition-group(root){animation-duration:.18s}' : ''}}`;
  D.head.append(s);

  /* the keyboard covers the bottom of the page: what stands there moves up */
  const vv = window.visualViewport; if (ios && vv) { const kb = () => { const k = Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)), on = innerHeight - vv.height > 120; H.classList.toggle('kx-kb', on); H.style.setProperty('--kb', on ? k + 'px' : '0px'); H.style.setProperty('--vh', vv.height + 'px'); }; vv.addEventListener('resize', kb); vv.addEventListener('scroll', kb); }

  /* the status bar takes the colour of the top of the page */
  if (!app) return; let was = '';
  function tint() {
    if (D.hidden) return; let e = D.elementFromPoint(innerWidth / 2, 3), c = '';
    for (; e; e = e.parentElement) { const x = getComputedStyle(e).backgroundColor, m = x.match(/[\d.]+/g); if (m && (m.length < 4 || +m[3] > .85)) { c = x; break; } }
    if (!c || c === was) return; was = c; let m = D.querySelector('meta[name=theme-color]'); if (!m) { m = D.createElement('meta'); m.name = 'theme-color'; D.head.append(m); } m.content = c;
  }
  const go = () => { tint(); setTimeout(tint, 600); setInterval(tint, 2000); }; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', go); else go();
})();
