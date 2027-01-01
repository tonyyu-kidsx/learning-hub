'use strict';
/* "Is there a newer Mac app?" for the top bar of the home page and the parent page.
 * In the Mac app: the app itself looks, says when it is up to date, or offers "Update Now". In a browser: a small window with the newest version and the download
 * (a web page cannot see which version is installed on the computer, so it says so). KXAppCheck(zh) opens it; zh true = Chinese, false = English. */
(function () {
  const ROOT = new URL('../', document.currentScript.src).href, DL = 'https://github.com/tonyyu-kidsx/learning-hub/releases/latest/download/JJ-Learning-Space.dmg';
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const cmp = (a, b) => { const x = String(a).split('.'), y = String(b).split('.'); for (let i = 0; i < 3; i++) { const d = (+x[i] || 0) - (+y[i] || 0); if (d) return d; } return 0; }; window.KXVerCmp = cmp;
  let box = null;
  window.KXAppCheck = async zh => {
    const AND = window.KXDroid; if (window.KX_NATIVE) try { window.webkit.messageHandlers.native.postMessage({ action: 'checkUpdate' }); return; } catch (e) { /* an older app */ }
    if (box) return; const L = (c, e) => zh ? c : e, from = document.activeElement;
    if (!document.getElementById('kxav-css')) { const s = mk('style'); s.id = 'kxav-css'; s.textContent = `.kxav{position:fixed;inset:0;z-index:100000;display:grid;place-items:center;padding:16px;background:rgba(15,20,30,.5);font:500 16px/1.5 Inter,"PingFang SC",system-ui,sans-serif}.kxav>div{width:min(430px,100%);box-sizing:border-box;padding:22px 24px;border-radius:16px;background:#fff;color:#1b2430;box-shadow:0 20px 60px rgba(0,0,0,.35)}
.kxav h2{margin:0 0 6px;font:800 21px/1.3 inherit;font-family:inherit}.kxav p{margin:0 0 10px}.kxav .v{font-size:28px;font-weight:800;line-height:1.2}.kxav .s{color:#4d5866;font-size:14.5px}.kxav .r{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}.kxav a,.kxav button{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 18px;border:0;border-radius:10px;background:#e7ebf0;color:#1b2430;font:700 16px/1.2 inherit;font-family:inherit;text-decoration:none;cursor:pointer}.kxav a{background:#1c6a61;color:#fff}.kxav :focus-visible{outline:3px solid #f2b134;outline-offset:2px}`; document.head.append(s); }
    box = mk('div', 'kxav'); const d = mk('div'), v = mk('p', 'v', L('正在检查…', 'Checking…')), i = mk('p', 's'), n = mk('p', 's'), r = mk('div', 'r'), a = mk('a', '', L('下载最新版', 'Download it')), x = mk('button', '', L('关闭', 'Close'));
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', AND ? L('安卓 app 更新', 'Android app update') : L('最新 Mac app', 'Newest Mac app')); a.href = DL; x.type = 'button';
    const shut = () => { box.remove(); box = null; removeEventListener('keydown', key, true); if (from && from.focus) from.focus(); }, key = e => { if (e.key === 'Escape') { e.stopPropagation(); shut(); } };
    x.onclick = shut; box.onclick = e => { if (e.target === box) shut(); }; addEventListener('keydown', key, true);
    r.append(a, x); d.append(mk('h2', '', AND ? L('J&J 安卓 app', 'J&J Android app') : L('最新的 J&J Mac app', 'Newest J&J Mac app')), v, i, n, r); box.append(d); document.body.append(box); x.focus();
    let j = null; try { const q = await fetch(ROOT + 'version.json?t=' + Date.now(), { cache: 'no-store' }); if (q.ok) j = await q.json(); } catch (e) { /* offline */ }
    if (!box) return;
    if (!j || !j.version) { v.textContent = L('现在查不到', 'Cannot check now'); i.textContent = L('请检查网络，等一下再试。', 'Please check the internet and try again.'); a.hidden = true; a.style.display = 'none'; return; }
    if (AND) { const d = j.android, newer = d && d.version && cmp(d.version, AND.version) > 0; v.textContent = L('版本 ', 'Version ') + AND.version; i.textContent = newer ? L(`有新版本 ${d.version}。`, `There is a newer version, ${d.version}.`) : L('这是最新的版本。课程内容每次打开都会自动更新。', 'This is the newest version. The lessons update by themselves.');
      if (newer) { a.href = new URL(d.url, ROOT).href; n.textContent = L('下载后打开文件，按“更新”。登录和进度都会留着。', 'Open the file after the download and press Update. Your login and progress stay.'); } else a.style.display = 'none'; return; }
    v.textContent = L('版本 ', 'Version ') + j.version; if (j.mac && /^https:\/\/github\.com\//.test(j.mac.url || '')) a.href = j.mac.url;
    const t = new Date(j.released); if (!isNaN(t)) i.textContent = L('发布时间 ', 'Released ') + t.toLocaleString(zh ? 'zh-CN' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });
    n.textContent = L('网页看不到电脑上装的是哪个版本。在 J&J Mac app 里按同一个按钮，它会直接告诉你是不是最新，有新版就马上更新。', 'A web page cannot see which version is on your computer. Press the same button inside the J&J Mac app: it tells you if it is up to date, and updates itself.');
  };
})();
