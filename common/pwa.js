/* J&J on the home screen of a phone or tablet: iPhone (folding ones too), iPad, Android, Huawei (first script in the <head> of every page): it behaves like an app, not like a web page.
 *   kx-touch  a touch screen: no grey flash, no copy menu on buttons, no zoom by a double tap
 *   kx-app    opened from the home screen: nothing under the notch or the home line, no rubber band, soft change from page to page
 * The colour of the status bar follows what is at the top of the page. Nothing here runs on a computer or in the Mac app. */
(function () {
  'use strict';
  const D = document, H = D.documentElement, touch = navigator.maxTouchPoints > 0 && (matchMedia('(pointer:coarse)').matches || /Android|HarmonyOS|OpenHarmony|iP(hone|ad|od)/i.test(navigator.userAgent)), ios = touch && (/iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel');
  const app = touch && (navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches);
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
