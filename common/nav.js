'use strict';
/* J&J Learning Space shared top bar — the same on the hub and inside every app.
 * Shows: Home · child's name · today's date · today's points · total points · streak (tap → points & transactions) · Logout.
 * Every time points are earned a star flies to today's points and the numbers count up.
 * 雅格 also sees his daily no-phone times (KX.NO_PHONE).
 * Include after api.js. Pages may set KXNav.guard = () => true/false to confirm before leaving.
 */
/** One coach at a time (西瓜老师, Coach Jill), on every page. A new coach recording ends the one that is playing, with the rest of its sentences.
 *  In a break only the voice of the break is heard: KXOne.rest(its audio) … KXOne.rest(null). KXOne.busy(mine): another coach is speaking now. */
window.KXOne = (() => {
  const P = HTMLMediaElement.prototype, play0 = P.play, COACH = /\/(xigua|jill)\//, live = new Set(), cut = new WeakMap(), never = () => new Promise(() => {}); let own = null, end = 0, only = null;
  const on = e => !!e && !e.paused && !e.ended;
  P.play = function () {
    if (only && this !== only) return never(); const now = Date.now();
    if (COACH.test(this.currentSrc && !this.src ? this.currentSrc : this.src || '')) { if (now - (cut.get(this) || 0) < 900) return never(); if (own && own !== this) { cut.set(own, now); if (on(own)) own.pause(); } if (own !== this) this.addEventListener('ended', () => { if (own === this) end = Date.now(); }); own = this; }
    live.forEach(e => { if (!on(e)) live.delete(e); }); live.add(this); return play0.apply(this, arguments);
  };
  return { rest(e) { only = e; if (e) live.forEach(x => { if (x !== e && on(x)) x.pause(); }); }, get resting() { return !!only; }, busy: mine => !!only && only !== mine || !!own && own !== mine && (on(own) || Date.now() - end < 700) };
})();
(function () {
  const WEB_VER = '20270101.133342';   // set by mac/release.sh to the website version being published
  const ROOT = new URL('../', document.currentScript.src).href;     // web/ folder (works for http and file://)
  const HOME = ROOT + 'index.html';
  const WD = ['日', '一', '二', '三', '四', '五', '六'];
  /** 雅格 in J&J Chess and Cube Coach: nothing locks him and nothing pops up, at any hour (28 Dec 2026). Cheers, chat messages, lock notes and new levels wait until he leaves. Only a call, and a message that Mum or Dad write to him, still come. rest.js and levelup.js ask this too. */
  const FREE = window.KXFree = (((window.KX && KX.session() || {}).kid || {}).username === 'jacobgao') && /\/apps\/(chess|cube)\//.test(location.pathname);
  const APP_EN = { patience: 'Slow Garden', social: 'SocialX', sls: 'SLS', gclass: 'Google Classroom', browser: 'Jacob Browser', abacus: '珠心算', cnwrite: '每日认读写', huawen: '每日华文', jbible: 'Bible Studies', beatleap: 'Beat Leap', chess: 'J&J Chess', typing: 'Ten Fingers', cube: 'Cube Coach', doudizhu: '斗地主', minecraft: 'Minecraft', blockplanet: (((KX.session() || {}).kid || {}).username === 'jacobgao') ? '雅格的世界' : 'Joshua Minecraft', engstar: 'English Star', jwrite: 'Writing', horrible: 'Horrible Science', jlibrary: 'Jacob Library', pinyin: 'Pinyin', rightbrain: 'Right-brain', reading: 'Daily Reading', cnreading: '每日一读', rbteen: 'Right-brain', jcomp: 'Comprehension', mathmine: 'Speed Math', bible: 'Daily Bible', gridteen: 'Blocks', dropkid: 'Blocks', kmexam: 'Exam Papers', kmgeo: 'Geography', babastory: '讲故事', jg2: 'SSP Studies', joshcomp: 'Comprehension', journal: 'Journal', focus: 'Focus' };

  const css = `
  .kxn{all:initial;display:block;position:relative;z-index:40;font:500 15px/1.3 -apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB","Segoe UI",system-ui,sans-serif;
       background:#ffffff;color:#24214a;border-bottom:1px solid #e7e4f3;box-shadow:0 2px 10px rgba(40,30,90,.06);-webkit-font-smoothing:antialiased;image-rendering:auto}
  .kxn *{box-sizing:border-box;font:inherit;color:inherit;min-width:0}
  .kxu{all:initial;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px 12px;padding:8px 14px;background:#fff6d6;border-bottom:1px solid #f1dc94;
       font:700 14px/1.3 -apple-system,BlinkMacSystemFont,"PingFang SC","Segoe UI",system-ui,sans-serif;color:#5a4300;position:relative;z-index:39}
  .kxu-go{all:unset;cursor:pointer;background:#1f6feb;color:#fff;border-radius:999px;padding:6px 14px;font-weight:800}
  .kxu-x{all:unset;cursor:pointer;padding:4px 8px;border-radius:8px;opacity:.6}
  .kxu-go:focus-visible,.kxu-x:focus-visible{outline:3px solid #ffb703;outline-offset:2px}
  .kxn-in{max-width:1180px;margin:0 auto;display:flex;align-items:center;gap:10px;padding:8px 14px;min-height:58px}
  .kxn a,.kxn button{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:6px;cursor:pointer;border-radius:12px;min-height:42px;padding:0 12px;white-space:nowrap;font-weight:700}
  .kxn a:focus-visible,.kxn button:focus-visible{outline:3px solid #ffb703;outline-offset:2px}
  .kxn-brand{font-weight:800!important;font-size:17px;padding-left:4px!important;letter-spacing:.5px}
  .kxn-brand b{display:grid;place-items:center;width:38px;height:32px;border-radius:10px;background:linear-gradient(135deg,#1f6feb,#ff7ab6);color:#fff;font-size:12.5px;font-weight:900;letter-spacing:-.3px}
  .kxn-home{background:#f2f0fb}
  .kxn-home:hover,.kxn-out:hover{background:#e7e3fa}
  .kxn-sp{flex:1}
  .kxn-who{display:flex;flex-direction:column;align-items:flex-end;line-height:1.15}
  .kxn-name{font-weight:800;font-size:16px}
  .kxn-date{font-size:12.5px;color:#6d6896;font-weight:600;white-space:nowrap}
  .kxn-name{white-space:nowrap}
  @media (max-width:900px){.kxn-pts .l,.kxn-brand span{display:none}}
  .kxn-pts{background:linear-gradient(135deg,#ffd166,#ffb703);color:#4a3000!important;box-shadow:0 2px 0 #e09b00}
  .kxn-pts:hover{filter:brightness(1.05)}
  .kxn-pts .n{font-size:19px;font-weight:900;font-variant-numeric:tabular-nums}
  .kxn-pts .l{font-size:12px;font-weight:700;opacity:.85}
  .kxn-out{background:#f2f0fb}
  .kxn-upd{background:#f2f0fb;font-size:14px!important}
  .kxn-upd.new{background:#ffe08a;animation:kxpulse 1.6s infinite}
  @keyframes kxpulse{50%{box-shadow:0 0 0 5px rgba(255,183,3,.35)}}
  .kxw{all:initial;position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;background:rgba(20,18,50,.55);font:16px/1.45 -apple-system,system-ui,sans-serif}
  .kxw-b{background:#fff;color:#24214a;border-radius:18px;padding:22px 24px;width:min(380px,88vw);box-shadow:0 20px 60px rgba(0,0,0,.3);text-align:center}
  .kxw-b h3{margin:0 0 6px;font-size:21px}.kxw-b p{margin:0 0 14px;color:#5b5870}
  .kxw-bar{height:14px;border-radius:99px;background:#ece9fb;overflow:hidden;margin:6px 0 8px}.kxw-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#1f6feb,#33c27a);transition:width .2s}
  .kxw-row{display:flex;gap:10px;justify-content:center}
  .kxw-go{all:unset;cursor:pointer;background:#1f6feb;color:#fff;border-radius:999px;padding:10px 20px;font-weight:800}.kxw-no{all:unset;cursor:pointer;background:#f2f0fb;color:#24214a;border-radius:999px;padding:10px 18px;font-weight:700}
  .kxw-go:focus-visible,.kxw-no:focus-visible{outline:3px solid #ffb703;outline-offset:2px}
  .kxvc{all:initial;display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;padding:9px 14px;background:linear-gradient(90deg,#e4572e,#f08a24);color:#fff;font:800 15px/1.3 -apple-system,system-ui,sans-serif;text-align:center}
  .kxvc span{all:unset;font:inherit;color:inherit}
  .kxgo{all:initial;position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:99997;box-sizing:border-box;width:min(560px,calc(100vw - 20px));display:grid;grid-template-columns:auto 1fr auto;gap:4px 16px;align-items:center;padding:12px 16px;border-radius:16px;background:#fff;color:#1b2a4a;border:3px solid #f08a24;box-shadow:0 10px 34px rgba(20,30,60,.28);font:600 15px/1.35 -apple-system,system-ui,sans-serif;pointer-events:none}
  .kxgo b{all:unset;font:900 30px/1 -apple-system,system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#c2410c;min-width:74px;text-align:center}
  .kxgo span{all:unset;display:block;font:inherit;color:inherit}.kxgo span strong{all:unset;display:block;font:800 16px/1.3 -apple-system,system-ui,sans-serif}
  .kxgo button{all:unset;box-sizing:border-box;cursor:pointer;pointer-events:auto;min-height:42px;padding:0 16px;display:grid;place-items:center;border-radius:12px;background:#c2410c;color:#fff;font:800 15px -apple-system,system-ui,sans-serif}
  .kxgo button:focus-visible{outline:3px solid #1f6feb;outline-offset:2px}
  .kxgo.soon{background:#c2410c;border-color:#fff;color:#fff}.kxgo.soon b{color:#fff;font-size:40px}.kxgo.soon button{background:#fff;color:#c2410c}
  @media (max-width:480px){.kxgo{grid-template-columns:auto 1fr}.kxgo button{grid-column:1/-1}}
  .kxvc a.kxvc-go{all:unset;display:inline-block;width:auto;flex:0 0 auto;background:#fff;color:#c2410c;border-radius:999px;padding:6px 16px;font:900 14px -apple-system,system-ui,sans-serif;cursor:pointer}
  .kxring{all:initial;position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(10,12,20,.72);font:16px/1.4 -apple-system,system-ui,sans-serif}
  .kxring .box{background:#fff;color:#1f1d2b;border-radius:26px;padding:30px 34px;min-width:300px;max-width:90vw;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.4)}
  .kxring .ic{font-size:64px;animation:kxr 1.1s ease-in-out infinite}
  @keyframes kxr{0%,100%{transform:rotate(0)}20%{transform:rotate(-15deg)}40%{transform:rotate(15deg)}60%{transform:rotate(-8deg)}80%{transform:rotate(8deg)}}
  .kxring .t{font-size:24px;font-weight:900;margin-top:8px}
  .kxring .s{color:#6b6577;margin-top:2px}
  .kxring .row{display:flex;gap:16px;justify-content:center;margin-top:22px}
  .kxring button{all:unset;cursor:pointer;border-radius:999px;padding:14px 30px;font:900 18px -apple-system,system-ui,sans-serif;color:#fff}
  .kxring .yes{background:#22a559}.kxring .no{background:#e5484d}
  .kxring button.say{box-sizing:border-box;display:block;width:100%;max-width:340px;margin:16px auto 0;padding:12px 18px;border-radius:16px;background:#eef3fd;color:#1f3f8f;text-align:center}.kxring .say b,.kxring .say span{display:block}.kxring .say b{font-size:16px}.kxring .say span{font-weight:500;font-size:14px;margin-top:3px}
  .kxring button:focus-visible{outline:3px solid #2f9bff;outline-offset:3px}
  .kxchat{all:initial;position:fixed;right:16px;top:70px;z-index:1300;width:min(360px,calc(100vw - 32px));display:flex;background:#fff;color:#1d2129;border:1px solid #d6dbe3;border-left:4px solid #0a6cff;border-radius:8px;box-shadow:0 8px 28px rgba(0,0,0,.2);font:14px/1.45 -apple-system,BlinkMacSystemFont,"PingFang SC",system-ui,sans-serif}
  .kxnote{all:initial;position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:100000;pointer-events:none;box-sizing:border-box;width:max-content;max-width:min(560px,calc(100vw - 32px));padding:14px 22px 16px;background:#fff8e6;color:#2b2115;border:2px solid #2b2115;border-radius:10px;box-shadow:0 10px 34px rgba(0,0,0,.35);text-align:center;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",system-ui,sans-serif;animation:kxnote .22s ease-out}
  .kxnote.auto{background:#eef5ff;border-color:#12325c;color:#0f2340}.kxnote.auto small{color:#1f4f96}.kxnote small{display:block;font-size:13px;font-weight:600;color:#8a4b12}.kxnote p{margin:4px 0 0;font-size:21px;line-height:1.4;font-weight:650;overflow-wrap:anywhere}.kxnote.out{opacity:0;transition:opacity .3s}@keyframes kxnote{from{opacity:0;transform:translate(-50%,-14px)}}@media(prefers-reduced-motion:reduce){.kxnote{animation:none}}
  .kxchat+.kxchat{top:160px}.kxchat+.kxchat+.kxchat{top:250px}
  .kxchat button{all:unset;cursor:pointer;box-sizing:border-box}.kxchat .go{flex:1;min-width:0;padding:10px 12px;display:flex;flex-direction:column;gap:2px}.kxchat b{font-weight:650}.kxchat span{color:#475467;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}
  .kxchat .x{padding:10px 12px;color:#667085}.kxchat button:focus-visible{outline:2px solid #0a6cff;outline-offset:-3px;border-radius:6px}
  .kxn-toast{all:initial;position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:80;background:#24214a;color:#fff;padding:10px 18px;border-radius:12px;font:700 15px -apple-system,system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.25)}
  .kxn-out i{font-style:normal}
  .kxn-pts.bump,.kxn-float.bump{animation:kxnb .5s}
  @keyframes kxnb{40%{transform:scale(1.15)}}
  @media (max-width:640px){
    .kxn-in{gap:6px;padding:6px 10px;min-height:54px}
    .kxn-brand span,.kxn-home span,.kxn-out span,.kxn-pts .l{display:none}
    .kxn a,.kxn button{padding:0 10px}
    .kxn-name{font-size:15px}
  }
  .kxn-prog{background:#f2f0fb;gap:7px!important}
  .kxn-prog .n{font-size:16px;font-weight:900;font-variant-numeric:tabular-nums}
  .kxn-prog .l{font-size:11.5px;font-weight:700;opacity:.75}
  .kxn-prog.full{background:#e3f4e8;color:#1f6b33!important}
  @media (max-width:1180px){.kxn-prog .l{display:none}}
  @media (max-width:520px){.kxn-prog .n{display:none}}
  .kx-donut-track{stroke:#e4e0f3}
  .kx-donut-fill{stroke:#f4a300;transition:stroke-dasharray .8s cubic-bezier(.3,.7,.3,1)}
  .kx-donut-fill.star{stroke:#1f6feb}
  .kx-donut-fill.full{stroke:#2f9e44}
  .kx-donut-mark{stroke:#24214a;stroke-width:1.6;stroke-linecap:round;opacity:.55}
  @media (prefers-reduced-motion:reduce){.kx-donut-fill{transition:none}}
  .kxn-sum{all:initial;display:block;background:#faf9ff;border-bottom:1px solid #ebe8f7;position:relative;z-index:38;
            font:600 13px/1.35 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;color:#4b4770}
  .kxn-sum-in{max-width:1180px;margin:0 auto;padding:7px 14px;display:flex;flex-wrap:wrap;align-items:center;gap:8px 28px}
  .kxn-sum .grp{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:5px 10px;border-radius:14px}
  .kxn-sum .grp.kxn-td{background:#fff4d6;border:1px solid #f3dc9a}
  .kxn-sum .grp.kxn-yd{background:#e9eefc;border:1px solid #cfd8f5}
  .kxn-sum .kxs-t{font-weight:800;color:#24214a;margin-right:2px}
  .kxn-sum .kxs-c{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;background:#fff;border:1px solid rgba(0,0,0,.06);white-space:nowrap}
  .kxn-sum .kxs-c b{font-weight:900;font-variant-numeric:tabular-nums}
  .kxn-sum .pos b{color:#2f8a3a}.kxn-sum .neg b{color:#c23b3b}
  .kxn-sum .lost small{font-weight:600;opacity:.8}
  .kxn-sum .sep{width:1px;height:20px;background:#e1ddf2}
  .kxn-sum button{all:unset;cursor:pointer;font-weight:800;color:#5b3fd0;padding:3px 6px;border-radius:8px}
  .kxn-sum button:focus-visible{outline:3px solid #ffb703}
  .kxn-sum svg{vertical-align:middle}
  @media (max-width:640px){.kxn-sum .sep{display:none}}
  .kxn-tot{background:#eef7ee;color:#1f5f2a!important}
  .kxn-tot.neg{background:#fde8e8;color:#a12f2f!important}
  .kxn-tot .n,.kxn-stk .n{font-size:17px;font-weight:900;font-variant-numeric:tabular-nums}
  .kxn-tot .l,.kxn-stk .l{font-size:11.5px;font-weight:700;opacity:.8}
  .kxn-stk{background:#fff1e6;color:#9a4300!important}
  .kxn-stk.on{background:linear-gradient(135deg,#ffb36b,#ff7a3d);color:#fff!important}
  @media (max-width:1050px){.kxn-tot .l,.kxn-stk .l{display:none}}
  .kxn-who{flex-shrink:0}
  @media (max-width:1120px){.kxn-home span,.kxn-brand span{display:none}.kxn-in{gap:7px}.kxn a,.kxn button{padding:0 10px}}
  @media (max-width:640px){.kxn-stk{display:none!important}}
  .kxn-phone{all:initial;display:block;text-align:center;padding:5px 12px;background:#eef1ff;color:#2b2f6b;border-bottom:1px solid #d9def7;
             font:700 13.5px/1.35 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;position:relative;z-index:39}
  .kxn-phone.now{background:#c62828;color:#fff;border-color:#a11f1f;font-size:15px;padding:7px 12px}
  .kxn-try{all:initial;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 14px;padding:5px 12px;background:#ffe08a;color:#3a2a00;border-bottom:1px solid #d9b24a;font:500 14px/1.35 -apple-system,BlinkMacSystemFont,"PingFang SC",system-ui,sans-serif;position:relative;z-index:39}
  .kxn-try b{font-weight:700}.kxn-try button{all:unset;box-sizing:border-box;min-height:32px;padding:4px 14px;border-radius:8px;background:#3a2a00;color:#fff;font-weight:700;cursor:pointer}.kxn-try button:focus-visible{outline:3px solid #1f7ae0;outline-offset:2px}
  .kxn-star{all:initial;position:fixed;top:0;left:0;display:block;z-index:2000;pointer-events:none;font:900 30px/1 -apple-system,system-ui,sans-serif;color:#b77900;text-shadow:0 2px 8px rgba(255,183,3,.7);white-space:nowrap}
  .kxn-star small{font-size:20px;margin-left:2px}
  .kxn-orb{all:initial;position:fixed;top:0;left:0;display:block;z-index:2000;pointer-events:none;width:64px;height:64px;filter:drop-shadow(0 0 14px rgba(0,209,255,.85)) drop-shadow(0 0 28px rgba(155,92,255,.6))}
  .kxn-orb svg{width:64px;height:64px;display:block;animation:kxspin .8s linear infinite}
  @keyframes kxspin{to{transform:rotate(360deg)}}
  .kxn-orb b{position:absolute;left:50%;top:100%;transform:translateX(-50%);margin-top:2px;white-space:nowrap;font:900 15px/1 ui-monospace,SFMono-Regular,Menlo,monospace;color:#fff;letter-spacing:1px;
             text-shadow:0 0 8px #00d1ff,0 0 16px #9b5cff}
  .kxn-spark{all:initial;position:fixed;z-index:1999;width:6px;height:6px;border-radius:50%;pointer-events:none;box-shadow:0 0 8px currentColor}
  .kxn-burst{all:initial;position:fixed;z-index:1999;width:40px;height:40px;border-radius:50%;pointer-events:none;border:3px solid #00d1ff;box-shadow:0 0 18px #00d1ff,inset 0 0 12px #9b5cff}
  .kxn-float{all:initial;position:fixed;top:12px;right:16px;z-index:1999;display:flex;align-items:center;gap:6px;padding:8px 14px;border-radius:14px;
             background:linear-gradient(135deg,#ffd166,#ffb703);color:#4a3000;box-shadow:0 6px 18px rgba(0,0,0,.18);font:800 15px/1 -apple-system,system-ui,sans-serif;
             opacity:0;transform:translateY(-12px);transition:opacity .25s,transform .25s;pointer-events:none}
  .kxn-float.on{opacity:1;transform:none}
  .kxn-float .n{font-size:20px;font-weight:900;font-variant-numeric:tabular-nums}
  .kxn-float .l{font-size:12px;font-weight:700;opacity:.85}
  .kxp-st{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:8px}
  .kxp-st div{background:#f8f7fd;border-radius:12px;padding:4px 6px;text-align:center}
  .kxp-st small{display:block;font-size:11.5px;color:#6d6896;font-weight:700}
  .kxp-st b{font-size:21px;font-weight:900;font-variant-numeric:tabular-nums}
  .kxp-st .neg{color:#c23b3b}
  .kxp-apps{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
  .kxp-apps span{font-size:12.5px;font-weight:700;border-radius:999px;padding:3px 9px;background:#f3f1fa;color:#6d6896}
  .kxp-apps span.ok{background:#e3f4e8;color:#1f6b33}
  .kxp-apps span.zero{background:#fde8e8;color:#a12f2f}
  .kxp-apps span.fin{background:#eef1f6;color:#5b6478}
  .kxp-apps span.goal{background:#fff3d6;color:#7a5200}
  .kxp-rules{margin-top:8px;font-size:13px;color:#4b4770}.kxp-rules[open]{max-height:38vh;overflow-y:auto}
  .kxp-rules summary{cursor:pointer;font-weight:800;color:#24214a}
  .kxp-rules ul{margin:6px 0 0;padding-left:18px}.kxp-rules li{margin:3px 0}
  /* points history panel */
  .kxp{all:initial;position:fixed;inset:0;z-index:99960;display:flex;justify-content:flex-end;background:rgba(30,20,60,.42);
       font:500 15px/1.45 -apple-system,BlinkMacSystemFont,"PingFang SC","Segoe UI",system-ui,sans-serif;color:#24214a;image-rendering:auto}
  .kxp *{box-sizing:border-box;font:inherit;color:inherit;min-width:0}
  .kxp-card{background:#fff;width:min(680px,100%);height:100%;display:flex;flex-direction:column;box-shadow:-10px 0 40px rgba(0,0,0,.2);animation:kxpin .22s ease-out}
  @keyframes kxpin{from{transform:translateX(40px);opacity:0}}
  .kxp-hd{flex:none;padding:12px 18px 10px;border-bottom:1px solid #eeeaf8}
  .kxp-top{display:flex;align-items:center;gap:10px}
  .kxp-top h2{margin:0;font-size:20px;font-weight:800;flex:1}
  .kxp button{all:unset;box-sizing:border-box;cursor:pointer;display:inline-grid;place-items:center;min-width:42px;min-height:42px;border-radius:12px;background:#f2f0fb;font-weight:800;padding:0 10px}
  .kxp button:focus-visible,.kxp input:focus-visible{outline:3px solid #ffb703;outline-offset:2px}
  .kxp button:disabled{opacity:.35;cursor:default}
  .kxp-who{color:#6d6896;font-weight:600;font-size:16px}
  .kxp-day{display:flex;gap:8px;align-items:center;margin-top:12px}
  .kxp-day input{all:unset;box-sizing:border-box;flex:1;min-height:42px;border-radius:12px;border:1px solid #dcd7f0;padding:0 12px;font-weight:700;text-align:center}
  .kxp-sum{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;align-items:center}
  .kxp-total{font-size:30px;font-weight:900;color:#b77900;font-variant-numeric:tabular-nums}
  .kxp-chip{background:#f6f4fd;border-radius:999px;padding:4px 10px;font-size:13px;font-weight:700}
  .kxp-list{flex:1;min-height:0;overflow-y:scroll;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:10px 18px 32px}
  .kxp-list::-webkit-scrollbar{width:14px}.kxp-list::-webkit-scrollbar-track{background:#f4f2fb}.kxp-list::-webkit-scrollbar-thumb{background:#b3acd3;border-radius:8px;border:3px solid #f4f2fb}
  .kxp .kxt{gap:8px}.kxp .kxt-sum div{display:flex;align-items:baseline;justify-content:center;gap:8px;padding:5px 10px}.kxp .kxt-sum b{font-size:18px}
  .kxp-row{display:grid;grid-template-columns:52px 1fr auto;gap:10px;align-items:center;padding:12px 0;border-bottom:1px solid #f0edf8}
  .kxp-t{font-size:13px;color:#6d6896;font-weight:700;font-variant-numeric:tabular-nums}
  .kxp-app{font-weight:800}
  .kxp-d{font-size:13px;color:#6d6896}
  .kxp-p{font-size:18px;font-weight:900;color:#2f8a3a;font-variant-numeric:tabular-nums}
  .kxp-wait{display:inline-block;margin-left:6px;font-size:11px;font-weight:800;background:#fff3cd;color:#8a5a00;border-radius:6px;padding:1px 6px}
  .kxp-empty{padding:30px 0;text-align:center;color:#6d6896}
  .kxp-note{font-size:12.5px;color:#6d6896;padding:10px 18px;border-top:1px solid #eeeaf8}
  @media (max-width:640px){
    .kxp{align-items:flex-end}
    .kxp-card{height:88vh;border-radius:20px 20px 0 0;animation-name:kxpup}
    @keyframes kxpup{from{transform:translateY(40px);opacity:0}}
  }
  /* ---------- Top bar: white and blue, one tidy row ---------- */
  .kxn{font:500 13px/1.25 -apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB","Segoe UI",system-ui,sans-serif;background:#fff;color:#1b2a4a;border-bottom:1px solid #e3e9f3;box-shadow:0 1px 4px rgba(16,40,90,.06)}
  .kxn-in{max-width:1280px;gap:6px;padding:0 16px;min-height:54px;flex-wrap:nowrap;overflow:hidden}
  .kxn a,.kxn button{min-height:32px;padding:0 10px;border-radius:8px;gap:6px;font-weight:600;font-size:13px;background:#f4f7fc;border:1px solid #e3e9f3;color:#1b2a4a;flex:none;transition:background .15s,border-color .15s}
  .kxn a:hover,.kxn button:hover{background:#eaf1fd;border-color:#c9daf7}
  .kxn a:focus-visible,.kxn button:focus-visible{outline:2px solid #1f6feb;outline-offset:2px}
  .kxn svg.i{width:15px;height:15px;stroke:#1f6feb;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
  .kxn-brand{background:transparent!important;border-color:transparent!important;padding:0 6px 0 0!important;font-size:15px;font-weight:700!important;letter-spacing:0;color:#0f2350!important;gap:9px!important}
  .kxn-brand b{width:30px;height:30px;border-radius:8px;background:linear-gradient(135deg,#1f6feb,#5aa2ff);font-size:11px;font-weight:800;letter-spacing:-.2px}
  .kxn-sp{flex:1 1 0;min-width:4px}
  .kxn-who{align-items:flex-end;margin:0 6px 0 4px;flex:none}
  .kxn-name{font-size:14px;font-weight:700;color:#0f2350}
  .kxn-date{font-size:11px;color:#6b7a99;font-weight:500}
  .kxn-prog,.kxn-pts,.kxn-tot,.kxn-stk,.kxn-stk.on,.kxn-prog.full,.kxn-tot.neg{background:#f4f7fc!important;color:#1b2a4a!important;box-shadow:none!important;filter:none!important}
  .kxn-prog:hover,.kxn-pts:hover,.kxn-tot:hover,.kxn-stk:hover{background:#eaf1fd!important}
  .kxn-prog .n,.kxn-pts .n,.kxn-tot .n,.kxn-stk .n{font-size:14px;font-weight:700;color:#1f6feb;font-variant-numeric:tabular-nums}
  .kxn-prog .l,.kxn-pts .l,.kxn-tot .l,.kxn-stk .l{font-size:11.5px;font-weight:500;color:#6b7a99;opacity:1}
  .kxn-tot.neg .n{color:#c23b3b}
  .kxn-prog.full .n{color:#0b8a4a}
  .kxn-prog svg:not(.i){width:20px;height:20px}
  .kx-donut-track{stroke:#e3e9f3}.kx-donut-fill,.kx-donut-fill.star{stroke:#1f6feb}.kx-donut-fill.full{stroke:#0b8a4a}.kx-donut-mark{stroke:#0f2350}
  .kxn-upd{font-size:13px!important}
  .kxn-upd.new{background:#1f6feb!important;border-color:#1f6feb!important;color:#fff!important;animation:none;box-shadow:0 0 0 3px rgba(31,111,235,.18)}
  .kxn-upd.new svg.i{stroke:#fff}
  .kxn-out:hover{background:#fdeeee!important;border-color:#f5c9c9!important}
  .kxn-out:hover svg.i{stroke:#c23b3b}
  .kxn-sum{background:#f7f9fd;border-bottom:1px solid #e3e9f3;color:#3b4a68;font-size:12.5px}
  .kxn-sum-in{max-width:1280px;padding:6px 16px;gap:6px 14px}
  .kxn-sum .grp{border-radius:10px;padding:4px 8px}
  .kxn-sum .grp.kxn-td{background:#eef4ff;border:1px solid #d3e2fb}
  .kxn-sum .grp.kxn-yd{background:#fff;border:1px solid #e3e9f3}
  .kxn-sum .kxs-t{color:#0f2350;font-weight:700}
  .kxn-sum .kxn-cur b{font-size:14px;font-weight:800;color:#12303f}
  .kxn-sum .kxs-c{background:#fff;border:1px solid #e3e9f3;padding:2px 8px}
  .kxn-sum button{color:#1f6feb;font-weight:700}
  .kxn-sum .sep{background:#e3e9f3}
  .kxn-phone{background:#eef4ff;color:#1b3a7a;border-bottom-color:#d3e2fb;font-size:12.5px}
  .kxn-phone.now{font-size:13px;padding:6px 12px}
  .kxn-rule{all:initial;display:block;box-sizing:border-box;text-align:center;padding:6px 12px;background:#fff4e5;color:#7a3e00;border-bottom:1px solid #f3d9b4;font:500 13px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;position:relative;z-index:37}
  .kxn-rule b{font-weight:700}.kxn-rule.ok{background:#e9f7ee;color:#1f6b33;border-bottom-color:#c4e6cf}
  @media (max-width:1180px){.kxn-brand span{display:none}}
  .kxn-dl{font-size:12.5px!important;color:#1f6feb!important;white-space:nowrap}
  @media (max-width:1320px){.kxn-in:has(.kxn-dl) :is(.kxn-prog,.kxn-pts,.kxn-tot,.kxn-stk) .l{display:none!important}}   /* room for the words of the Mac app button */
  @media (max-width:1040px){.kxn-prog .l,.kxn-pts .l,.kxn-tot .l,.kxn-stk .l,.kxn-home span{display:none!important}}
  @media (max-width:920px){.kxn-dl span{display:none!important}}
  @media (max-width:820px){.kxn-upd span,.kxn-out span{display:none}.kxn a,.kxn button{padding:0 8px}}
  @media (max-width:640px){.kxn-in{padding:0 10px;gap:5px}.kxn-date{display:none}.kxn-stk{display:none!important}}
  /* ---------- Flat bar: words and numbers on one line, thin rules between the groups, one colour that asks for a click ---------- */
  .kxn{color:#12303f;border-bottom:1px solid #cfd9dd;box-shadow:none}
  .kxn-in{min-height:56px;gap:0}
  .kxn a,.kxn button,.kxn-prog,.kxn-pts,.kxn-tot,.kxn-stk,.kxn-stk.on,.kxn-prog.full,.kxn-tot.neg{background:transparent!important;border-color:transparent;border-radius:6px;color:#12303f!important;min-height:40px;font-size:14px}
  .kxn a:hover,.kxn button:hover,.kxn-prog:hover,.kxn-pts:hover,.kxn-tot:hover,.kxn-stk:hover{background:#e9eff1!important;border-color:transparent!important}
  .kxn a:focus-visible,.kxn button:focus-visible{outline:3px solid #e8622c;outline-offset:-2px}
  .kxn svg.i{stroke:#4d6470;width:16px;height:16px}
  .kxn-brand{font-size:16px;letter-spacing:-.01em;margin-right:10px}.kxn-brand b{width:32px;height:32px;border-radius:4px;background:#12303f;font-size:12px}
  .kxn-name{font-size:15px;color:#12303f}.kxn-date{font-size:12px;color:#4d6470}
  .kxn-who{padding-right:14px;margin-right:6px;border-right:1px solid #cfd9dd}
  .kxn-prog .n,.kxn-pts .n,.kxn-tot .n,.kxn-stk .n{font-size:16px;color:#12303f}.kxn-prog .l,.kxn-pts .l,.kxn-tot .l,.kxn-stk .l{font-size:12.5px;color:#4d6470}
  .kxn-tot.neg .n{color:#a8321f}.kxn-prog.full .n{color:#1c6a4a}
  .kxn-stk{margin-right:6px}.kxn .kxn-out{margin-left:2px}
  .kxn .kxn-dl{color:#1c6a61!important}
  .kxn .kxn-upd.new{background:#e8622c!important;border-color:#e8622c!important;color:#1d0d04!important;box-shadow:none;padding:0 14px}.kxn .kxn-upd.new:hover{background:#f07a48!important}.kxn .kxn-upd.new svg.i{stroke:#1d0d04}
  .kxn .kxn-out:hover{background:#f7e9e5!important}
  .kx-donut-track{stroke:#cfd9dd}.kx-donut-fill,.kx-donut-fill.star{stroke:#2f8f83}.kx-donut-fill.full{stroke:#1c6a4a}.kx-donut-mark{stroke:#12303f}
  .kxn-sum{background:#eef2f3;border-bottom-color:#cfd9dd;color:#33505d;font-size:13px}.kxn-sum .grp,.kxn-sum .grp.kxn-td,.kxn-sum .grp.kxn-yd{background:transparent;border:0;border-radius:0;padding:2px 0}.kxn-sum .kxs-t{color:#12303f}.kxn-sum .kxs-c{background:transparent;border:0;padding:0 6px}.kxn-sum button{color:#1c6a61}.kxn-sum .sep{background:#b9c7cd}
  /* tablets and unfolded phones: yesterday has a line of its own. Phones: the day on one line, its numbers below in equal columns */
  .kxn-sum .kxs-g{display:contents}.kxn-sum .kxs-r .kx-donut{flex:none}
  @media (max-width:1100px){.kxn-sum .grp.kxn-yd{flex:1 0 100%}.kxn-sum .lost small{display:none}.kxn-sum .kxn-yd button{margin-left:auto}}
  @media (max-width:920px){.kxn-sum-in{gap:4px 14px}.kxn-sum .grp.kxn-yd{gap:6px 4px;padding-top:6px;border-top:1px solid #cfd9dd}.kxn-sum .kxs-t{margin-right:0}
    .kxn-sum .kxs-g{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);order:5;flex:1 0 100%;gap:4px}.kxn-sum .kxs-g .kxs-c{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:1px;padding:2px 0;text-align:center}.kxn-sum .kxs-g b{font-size:15px;line-height:1.3}.kxn-sum .kxs-l{white-space:nowrap}}
  @media (max-width:560px){.kxn-sum .grp.kxn-cur,.kxn-sum .grp.kxn-td{flex:1 0 100%}}
  @media (max-width:350px){.kxn-sum .kxs-l{font-size:11.5px}}
  @media (max-width:640px){.kxn-in{gap:0;padding:0 8px}.kxn-brand{margin-right:2px}.kxn-who{padding-right:8px;margin-right:2px}}
  .kxn-pts.pos .n::before{content:'+'}.kxn-pts.pos .n{color:#1c6a4a}.kxn-pts.neg .n{color:#a8321f}
  /* phone: today's points and the total are always there, each with its word under the number */
  @media (max-width:640px){.kxn-in .kxn-pts,.kxn-in .kxn-tot{display:inline-flex!important;flex-direction:column;justify-content:center;gap:0!important;padding:0 6px!important;flex:none;line-height:1.1}.kxn-in :is(.kxn-pts,.kxn-tot) svg{display:none}.kxn-in :is(.kxn-pts,.kxn-tot) .l{display:block!important;font-size:11px;line-height:1.1}.kxn-in :is(.kxn-pts,.kxn-tot) .n{font-size:15.5px;line-height:1.15}}
  @media (max-width:400px){.kxn-in a,.kxn-in button{padding:0 6px}.kxn-in .kxn-who{padding-right:5px;margin-right:0}}
  @media (max-width:360px){.kxn-in .kxn-prog{display:none!important}}`;

  const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const pad = n => String(n).padStart(2, '0');
  const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const EN_ONLY = KX.EN || /\/apps\/(jlibrary|blockplanet|chess)\//.test(location.pathname);   // Jacob Library is English only, its top bar too
  const fmtDay = (k, short) => { const d = parse(k); if (EN_ONLY) return d.toLocaleDateString('en-GB', short ? { day: 'numeric', month: 'short' } : { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); return short ? `${d.getMonth() + 1}/${d.getDate()}` : `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 周${WD[d.getDay()]}`; };
  const shift = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return KX.dayKey(d); };
  const kidName = k => (EN_ONLY ? k.display_name : k.chinese_name) || k.display_name;

  function stopVoice() {
    try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { /* none */ }
    try { const n = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.speech; n && n.postMessage({ action: 'stop' }); } catch (e) { /* none */ }
  }
  function leave(go) {
    if (typeof KXNav.guard === 'function' && !KXNav.guard()) return;
    stopVoice(); go();
  }

  /* Apps that take turns: the page of an app whose turn it is not stays closed until the one of today is finished. A page that was open stays open. */
  (function turns() {
    const s = KX.session(), m = location.pathname.match(/\/apps\/(jg2|focus|reading|joshcomp|engstar)\//); if (!s || !m || !KX.turnFirst) return; let box = null, iv = 0;
    const look = () => { const p = KX.planOf(m[1]); if (!p) return; const f = KX.turnFirst(m[1]); if (!f) { clearInterval(iv); if (box) { box.remove(); box = null; } return; } if (box) return;
      const nm = id => { const a = KX.appsFor(s.kid.username).find(x => x.id === id) || KX.appById(id); return id === 'jg2' ? 'SSP Studies' : id === 'focus' ? 'Focus Training' : a.name; }, mk = (t, x, c) => { const e = document.createElement(t); if (x) e.textContent = x; if (c) e.style.cssText = c; return e; }, up = new URL('../../', location.href).href, link = (x, h, c) => { const a = mk('a', x, 'display:flex;align-items:center;justify-content:center;min-height:54px;padding:6px 18px;border-radius:13px;text-decoration:none;font:800 18px/1.25 Inter,system-ui,sans-serif;' + c); a.href = h; return a; };
      box = mk('div', '', 'position:fixed;inset:0;z-index:99990;display:grid;place-items:center;padding:18px;background:#16202ef2'); box.id = 'kx-turn'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Whose turn it is'); const c = mk('div', '', 'box-sizing:border-box;width:min(520px,100%);background:#fff;color:#1b2430;border-radius:20px;padding:26px 24px;display:grid;gap:12px;text-align:center;font:500 18px/1.5 Inter,system-ui,sans-serif');
      const go = link(`Open ${nm(f)}`, up + KX.appById(f).path, 'background:#1b6e3c;color:#fff'); c.append(mk('h2', `${nm(f)} comes first`, 'margin:0;font:800 25px/1.25 Inter,system-ui,sans-serif;color:#1b2430'), mk('p', `They take turns, and now it is the turn of ${nm(f)}. ${nm(m[1])} opens as soon as ${nm(f)} is finished.`, 'margin:0 0 4px;color:#1b2430'), go, link('Home', up + 'index.html', 'background:#e9eef4;color:#1b2430')); box.append(c); document.body.append(box); go.focus(); };
    const start = () => { look(); iv = setInterval(look, 3000); setInterval(() => { if (!document.hidden && KX.status) KX.status().catch(() => 0); }, 45000); };   // a parent may swap the turn of today
    if (document.body) start(); else addEventListener('DOMContentLoaded', start);
  })();

  let progBtn = null, lastProg = null;
  let bar, ptsBtn, ptsN, totBtn, totN, stkBtn, stkN, phone, lastPts = null, lastTot = null, lastStreak = null, flying = 0;
  // show the last saved numbers at once; the fresh ones replace them when they arrive
  try { const c = KX.cachedStatus && KX.cachedStatus(); if (c) { lastPts = c.today; lastTot = c.total; lastStreak = c.streak || 0; lastProg = c; } } catch (e) { /* none */ }

  // A letter or number that no text box takes makes the Mac app beep (without end while it is held): tell macOS that it was used.
  addEventListener('keydown', e => { const t = e.target || {}; if (e.metaKey || e.ctrlKey || e.altKey || t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || '')) return; if (/^(Key|Digit|Numpad\d)/.test(e.code || '')) e.preventDefault(); });
  /** 孔明's apps get the "Block Base" pixel look (common/blocks.css). Apps that already have their own pixel style keep it. */
  function blockTheme() {
    const s = KX.session(); if (!s || (KX.THEMES || {})[s.kid.username] !== 'blocks') return;
    if (/\/apps\/rightbrain\//.test(location.pathname)) return;   // has its own printed-book look
    if (!/\/apps\//.test(location.pathname) || /\/apps\/(pinyin|mathmine|blockdrop|beatleap|minecraft|blockplanet|vcall|babastory|jlibrary|horrible|kmgeo|kmexam|chess|typing|cube|doudizhu|abacus|cnwrite|huawen|patience|social)\//.test(location.pathname)) return;   // 爸爸讲故事 keeps its own storybook look, World Explorer its atlas look
    if (window.KXFeast && KXFeast.today && /\/apps\/jbible\//.test(location.pathname)) return;   // a feast day has its own look
    document.documentElement.classList.add('kx-blocks');
    const add = (href, media) => { const l = mk('link'); l.rel = 'stylesheet'; l.href = href; if (media) { l.media = 'print'; l.onload = () => { l.media = 'all'; }; } document.head.appendChild(l); };
    add(ROOT + 'common/blocks.css?v=' + WEB_VER);
  }
  /** Daddy sees whether 雅格, 孔明 and Mummy have J&J open (common/dad.js): said every 30 s while the page is in front and used in the last 10 minutes. */
  function seenWatch() {
    const s = KX.session(); if (!s || !['jacobgao', 'joshuagao', 'esther'].includes(s.kid.username) || /\/parent\//.test(location.pathname)) return;
    const app = (location.pathname.match(/\/apps\/([a-z0-9]+)\//) || [])[1] || 'home'; let used = Date.now(); ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'].forEach(n => window.addEventListener(n, () => { used = Date.now(); }, { passive: true, capture: true })); document.addEventListener('timeupdate', () => { used = Date.now(); }, true);
    const tell = () => { if (!document.hidden && KX.session() && (Date.now() - used < 600000 || window.__vcInCall)) KX.familySeen(app, (window.KXPlace || {}).state).catch(() => 0); }; addEventListener('kx:place', tell); tell(); setInterval(tell, 30000); document.addEventListener('visibilitychange', tell);
  }
  /** SLS and Google Classroom lie on the page in the Mac app (mac/school.swift). The app says every 5 seconds which one he uses and the seconds of each day: times only.
   *  Kept as whole-day totals, so sending them twice changes nothing. */
  let schoolAt = 0;
  /** Jacob's Browser (mac/browser.swift) does the same, and also sends the addresses and the bought seconds he used; it gets the rules back. */
  function schoolWatch() {
    const s = KX.session(); if (!s || !(s.kid.apps || []).includes('sls')) return;
    const heard = (tag, told2 = 0, on = '', told = 0, kept = '', busy = false) => async e => {
      const d = e.detail || {}; if (d.kid !== s.kid.username) return; const now = Date.now(); if (d.sync) webSync(d);
      if (d.on) { schoolAt = now; if (d.on !== on || now - told > 15000) { on = d.on; told = now; KX.here(on, true).catch(() => 0); } } else if (on) { KX.here(on, false).catch(() => 0); on = ''; schoolAt = 0; }
      const sig = JSON.stringify(d.days || {}), sum = Object.values(d.days || {}).reduce((a, x) => a + Object.values(x).reduce((p, q) => p + q, 0), 0);
      if (busy || sig === kept || (d.on && sum - told2 < 60 && told2)) return; busy = true;
      try { for (const [day, x] of Object.entries(d.days || {})) { const S = {}; Object.keys(x).forEach(a => { S[a] = { t: Math.round(x[a]) }; }); await KX.quizProgressSave('trace', `${day}:${tag}-${d.dev}`, { v: 2, d: day, it: [], S }); } kept = sig; told2 = sum; } catch (x) { /* offline: the next message has it again */ }
      busy = false;
    }; window.addEventListener('kx:school', heard('school')); window.addEventListener('kx:web', heard('web'));
    let syncing = false; async function webSync(d) {
      if (syncing || !KX.webSync) return; syncing = true; const l = (d.rows || []).slice(0, 200);
      try { const r = await KX.webSync(l, d.useKey, d.use); window.webkit.messageHandlers.screen.postMessage({ action: 'browserRules', rules: { ...r, keys: l.map(x => x.k) } }); window.dispatchEvent(new CustomEvent('kx:websync', { detail: r })); } catch (x) { /* offline: the browser sends them again */ } syncing = false;
    }
  }
  /** Tell the parent page which app is open now: only while it is in front, and used (or playing sound, or in a call) in the last 10 minutes. */
  function hereWatch() {
    const s = KX.session(), m = location.pathname.match(/\/apps\/([a-z0-9]+)\//); if (!s || !m || !KX.here || !['jacobgao', 'joshuagao'].includes(s.kid.username)) return;
    const app = m[1]; let used = Date.now(), said = false; const touch = () => { const idle = Date.now() - used > 600000; used = Date.now(); if (idle) tell(); };
    ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'].forEach(n => window.addEventListener(n, touch, { passive: true, capture: true })); document.addEventListener('timeupdate', touch, true);
    const doing = () => !document.hidden && !(schoolAt > Date.now() - 12000) && (Date.now() - used < 600000 || !!window.__vcInCall || !!(window.speechSynthesis && speechSynthesis.speaking));
    function tell(off) { const on = !off && doing(); if (!on && !said) return; said = on; if (KX.session()) KX.here(app, on).catch(() => 0); }
    tell(); setInterval(() => tell(), 15000); document.addEventListener('visibilitychange', () => tell()); window.addEventListener('pagehide', () => tell(true)); window.addEventListener('pageshow', e => { if (e.persisted) tell(); });
  }
  /** A parent locked or unlocked a game: say so in whichever app the child is, without stopping what they are doing. */
  function lockWatch() {
    const s = KX.session(); if (!s || !KX.locks || !['jacobgao', 'joshuagao'].includes(s.kid.username)) return; const key = 'kx-lock-seen-' + s.kid.username, here = (location.pathname.match(/\/apps\/([a-z0-9]+)\//) || [])[1]; let box = null;
    const say = q => {
      if (!document.getElementById('kx-ln')) { const c = mk('style'); c.id = 'kx-ln'; c.textContent = '.kxln{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99990;display:grid;gap:10px;width:min(440px,calc(100% - 28px))}.kxln>div{display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:14px;background:#16233c;color:#fff;font:600 17px/1.35 -apple-system,BlinkMacSystemFont,"Avenir Next","Segoe UI",sans-serif;box-shadow:0 14px 40px rgba(0,0,0,.35);border-left:7px solid #ffb020}.kxln>div.open{border-left-color:#2fc48a}.kxln span{flex:1}.kxln small{display:block;font-weight:500;opacity:.82;font-size:15px}.kxln button{min-height:42px;padding:0 16px;border:0;border-radius:10px;background:#fff;color:#16233c;font:inherit;cursor:pointer}'; document.head.append(c); }
      if (!box) { box = mk('div', 'kxln'); box.setAttribute('role', 'status'); document.body.append(box); } const name = APP_EN[q.app] || q.app, e = mk('div', q.locked ? '' : 'open'), t = mk('span', '', q.locked ? `Your parent locked ${name}` : `Your parent unlocked ${name}`), b = mk('button', '', 'OK'); t.append(mk('small', '', q.locked ? 'Your game and your play time are saved.' : 'You can play it again.')); b.type = 'button'; b.onclick = () => e.remove(); e.append(t, b); box.append(e); setTimeout(() => e.remove(), 20000);
    };
    const look = async () => { if (FREE || document.hidden || !KX.session()) return; let l; try { l = await KX.locks(); } catch (e) { return; } const old = localStorage.getItem(key), seen = Number(old) || 0, top = l.reduce((a, q) => Math.max(a, Number(q.at)), seen); if (String(top) === old) return; localStorage.setItem(key, top); if (old === null) return; const now = l.filter(q => Number(q.at) > seen && !(q.locked && q.app === here && window.KXLock)); now.slice(-3).forEach(say); };
    look(); setInterval(look, 8000); document.addEventListener('visibilitychange', look);
  }
  /* ---------- Today's reading: after one hour of use in a day one book is suggested, on the home page only, so never in the middle of an app ----------
   * Joshua: a story of 爸爸讲故事 (one he has begun, else a new one of Primary 1-2, another every day). Jacob: Coach Jill tells him (common/jill.js). */
  function readWatch() {
    const s = KX.session(), who = s && s.kid.username, app = { joshuagao: 'babastory' }[who]; if (!app || !(s.kid.apps || []).includes(app) || /\/parent\//.test(location.pathname)) return;
    const K = KX.key('read-today'), get = () => { const d = KX.ls.get(K, null); return d && d.d === KX.dayKey() ? d : { d: KX.dayKey(), s: 0 }; }; let busy = false;
    const src = f => new Promise((ok, no) => { const e = document.createElement('script'); e.src = ROOT + f; e.onload = ok; e.onerror = no; document.head.append(e); });
    const turn = n => { const d = Math.floor(Date.parse(KX.dayKey() + 'T12:00:00Z') / 864e5); return (d * 7) % n; };
    async function pick() {
      if (app === 'babastory') {
        if (!window.BABASTORY_LIBRARY) await src('apps/babastory/stories/index.js'); const E = (KX.ls.get(KX.key('babastory-v1'), {}) || {}).eps || {};
        try { const r = await KX.transactions('2026-12-01', KX.dayKey()); (r && r.rows || []).forEach(x => { if (x.category === app && x.detail && x.detail.ep) E[x.detail.ep] = { listened: true }; }); } catch (e) { /* this computer's record is enough */ }
        const done = e => !!(E[e.n] && (E[e.n].listened || E[e.n].quiz)), begun = e => done(e) || !!(E[e.n] && /1/.test(E[e.n].heard || '')), all = BABASTORY_LIBRARY.flatMap(c => c.stories.map(x => ({ c, x })));
        const going = all.filter(o => o.x.episodes.some(begun) && !o.x.episodes.every(done)), fresh = all.filter(o => !o.x.episodes.some(begun)), easy = fresh.filter(o => o.c.grade <= 2 || /寓言|童话/.test(o.c.kind)), from = going.length ? going : easy.length ? easy : fresh; if (!from.length) return null;
        const o = from[turn(from.length)], e = o.x.episodes.find(q => !done(q)); return { url: `apps/babastory/index.html?ep=${encodeURIComponent(e.n)}`, pic: o.x.cover ? ROOT + 'apps/babastory/' + o.x.cover : '', emoji: o.x.emoji || '🌙', tone: o.x.tone, top: '今日推荐', title: `《${e.title}》`, text: going.length ? `你已经听了一部分，接着听吧。${e.summary || ''}` : e.summary || o.x.blurb, meta: `爸爸讲故事 · ${o.c.name} · ${Math.max(1, Math.round(e.secs / 60))} 分钟`, go: '现在听', no: '等一会儿' };
      }
    }
    function card(p) {
      const b = mk('div'); b.id = 'kx-read'; b.setAttribute('role', 'status'); if (app === 'babastory') b.lang = 'zh';
      const css = mk('style'); css.textContent = '#kx-read{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:9991;width:min(600px,calc(100vw - 24px));box-sizing:border-box;background:#fffdf6;color:#26221a;border-radius:18px;padding:14px;box-shadow:0 18px 50px rgba(20,18,10,.4);display:grid;grid-template-columns:104px minmax(0,1fr);gap:4px 16px;font:500 15.5px/1.5 Inter,system-ui,sans-serif;animation:kxrd .35s ease-out}#kx-read .p{grid-row:1/4;padding:6px;box-sizing:border-box;width:104px;height:132px;border-radius:12px;display:grid;place-items:center;font-size:34px;line-height:1.2;text-align:center;overflow:hidden;color:#fff}#kx-read img{width:100%;height:100%;object-fit:cover;display:block}#kx-read small{color:#6d6350;font-weight:600;font-size:13.5px}#kx-read h2{margin:0;font:800 20px/1.3 Inter,system-ui,sans-serif;color:#26221a}#kx-read p{margin:2px 0 0;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}#kx-read .r{display:flex;gap:10px;margin-top:8px}#kx-read .r>*{min-height:44px;padding:0 18px;border-radius:12px;border:0;display:inline-flex;align-items:center;text-decoration:none;font:700 15.5px Inter,system-ui,sans-serif;cursor:pointer;background:#ece5d3;color:#26221a}#kx-read .r a{background:#1f6b4a;color:#fff}@keyframes kxrd{from{opacity:0;transform:translate(-50%,24px)}}@media(max-width:480px){#kx-read{grid-template-columns:72px minmax(0,1fr)}#kx-read .p{width:72px;height:96px;font-size:24px}}@media(prefers-reduced-motion:reduce){#kx-read{animation:none}}';
      const pic = mk('div', 'p', p.emoji), t = mk('div'), tx = mk('p', '', p.text), r = mk('div', 'r'), go = mk('a', '', p.go), no = mk('button', '', p.no); if (/[A-Za-z]/.test(p.emoji)) pic.style.font = '700 15px/1.25 Georgia,serif'; else if (p.pic) pic.style.padding = 0; pic.style.background = p.tone || '#1f4e79'; if (p.pic) { const i = new Image(); i.alt = ''; i.onload = () => pic.replaceChildren(i); i.src = p.pic; }
      t.append(mk('small', '', `${p.top} · ${p.meta}`), mk('h2', '', p.title)); go.href = ROOT + p.url; no.type = 'button';
      go.onclick = () => { const d = get(); d.ok = 1; KX.ls.set(K, d); }; no.onclick = () => { const d = get(); d.later = (d.later || 0) + 1; d.at = d.s; if (d.later >= 2) d.ok = 1; KX.ls.set(K, d); b.remove(); };   // "later" asks once more, half an hour of use later
      r.append(go, no); b.append(css, pic, t, tx, r); document.body.append(b);
    }
    const STEP = 15, look = async add => { if (document.hidden) return; const d = get(); if (add) { d.s += STEP; KX.ls.set(K, d); } if (busy || d.ok || (KX.must && KX.must()) || !onHome() || !KX.session() || d.s < 3600 || (d.later && d.s < d.at + 1800) || document.getElementById('kx-read') || (KX.quiet && KX.quiet())) return; busy = true; try { const p = await pick(); if (p && onHome()) card(p); } catch (e) { /* no internet: the next look tries again */ } busy = false; };
    setInterval(() => look(true), STEP * 1000); setTimeout(() => look(false), 2500);
  }

  function build() {
    blockTheme(); if (!KX.TRY) { schoolWatch(); hereWatch(); seenWatch(); lockWatch(); readWatch(); } { const u = ((KX.session() || {}).kid || {}).username, f = { jacobgao: 'jill', joshuagao: 'xihome' }[u]; if (f && onHome()) { const j = document.createElement('script'); j.src = ROOT + `common/${f}.js?v=` + WEB_VER; document.head.append(j); } if (u === 'jacobgao') { const i = document.createElement('script'); if (!KX.TRY) i.src = ROOT + 'common/feedback.js?v=' + WEB_VER; document.head.append(i); if (/\/apps\//.test(location.pathname)) { const c = document.createElement('script'); c.src = ROOT + 'common/care.js?v=' + WEB_VER; document.head.append(c); } } if (f) { const z = document.createElement('script'); z.src = ROOT + 'common/schoollist.js?v=' + WEB_VER; document.head.append(z); } if (f) { const v = document.createElement('script'), w = document.createElement('script'); w.src = ROOT + 'common/must.js?v=' + WEB_VER; document.head.append(w); v.src = ROOT + 'common/levelup.js?v=' + WEB_VER; document.head.append(v); addEventListener('kx:levels', levelChip); } } { const r = document.createElement('script'); r.src = ROOT + 'common/rest.js?v=' + WEB_VER; document.head.append(r); if (['jacobgao', 'joshuagao', 'esther', 'daddy'].includes(((KX.session() || {}).kid || {}).username)) { const p = document.createElement('script'); p.src = ROOT + 'common/place.js?v=' + WEB_VER; if (!KX.TRY) p.onload = () => { const x = document.createElement('script'); x.src = ROOT + 'common/reach.js?v=' + WEB_VER; document.head.append(x); }; document.head.append(p); } const q = document.createElement('script'); q.src = ROOT + 'common/bro.js?v=' + WEB_VER; document.head.append(q); { const y = document.createElement('script'); y.src = ROOT + 'common/stay.js?v=' + WEB_VER; document.head.append(y); if (((KX.session() || {}).kid || {}).username === 'joshuagao' && !onHome()) { const c = document.createElement('script'); c.src = ROOT + 'common/care.js?v=' + WEB_VER; document.head.append(c); } } if (!onHome()) { const a = document.createElement('script'); a.src = ROOT + 'common/attn.js?v=' + WEB_VER; document.head.append(a); if (!window.KXTrace && !document.querySelector('script[src*="common/trace.js"]')) { const t = document.createElement('script'); t.src = ROOT + 'common/trace.js?v=' + WEB_VER; document.head.append(t); } } }
    const st = mk('style'); st.textContent = css; document.head.appendChild(st);
    bar = mk('nav', 'kxn'); bar.setAttribute('aria-label', 'J&J Learning Space');
    document.body.prepend(bar);
    render();
    window.addEventListener('kx:changed', () => { if (!flying) refreshPoints(); });
    window.addEventListener('kx:earned', e => flyStar((e.detail && e.detail.points) || 0));
    setInterval(paintPhone, 30000);
    let ptsBusy = false; const ptsLook = async () => { if (ptsBusy || flying || document.hidden || KX.isHost() || !KX.session()) return; ptsBusy = true; try { await KX.pointsWatch(); } catch (e) { /* offline: next time */ } ptsBusy = false; };
    setInterval(ptsLook, 4000); document.addEventListener('visibilitychange', ptsLook); window.addEventListener('focus', ptsLook); window.addEventListener('online', ptsLook);   // points changed anywhere: the bar shows it within seconds
    let lastFocus = 0;   // coming back to the window refreshes the points at most every 30 s
    window.addEventListener('focus', () => { if (Date.now() - lastFocus > 30000) { lastFocus = Date.now(); refreshPoints(); } if (onHome() && Date.now() - appsAt > 30000) checkApps(); });
    window.addEventListener('pageshow', e => { if (e.persisted) render(); });
    window.addEventListener('kx:native', updateBanner);
    updateBanner();
    checkWeb(); if (window.KX_NATIVE && KX_NATIVE.play) playSync();
    if (onHome()) { setInterval(() => { checkWeb(); checkApps(); }, 5 * 60000); let lw = Date.now(); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - lw > 60000) { lw = Date.now(); checkWeb(); } }); }
    const was = sessionStorage.getItem('kx-updated');
    if (was) { sessionStorage.removeItem('kx-updated'); setTimeout(() => toast(WEB_VER >= was ? `🎉 Update complete — you have the newest version (${WEB_VER}).` : 'Almost there — the new files are still arriving. Tap Update again in a minute.', 3500), 300); }
  }

  // Updates are web-only now: the Mac app is a wrapper, so there is never a Mac download to offer.
  function updateBanner() { const old = document.querySelector('.kxu'); if (old) old.remove(); }

  const trainer = () => { const s = KX.session(); return !!s && (KX.THEMES || {})[s.kid.username] === 'trainer' && !/\/apps\/(vcall|babastory|jlibrary|horrible)\//.test(location.pathname); };   // the video call and 爸爸讲故事 keep their own look
  /* small line icons for the top bar */
  const IC = {
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8L12 16.9l-5.3 2.7 1-5.8-4.2-4.1 5.9-.9z"/>',
    total: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
    flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .3 1.6 1 2.5 2 3 0-3 0-5.5.5-8z"/>',
    upd: '<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/>',
    out: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 16l-4-4 4-4M6 12h10"/>',
    dl: '<path d="M12 4v11M7 10l5 5 5-5"/><path d="M5 20h14"/>'
  };
  /** Mac app only: asks the Mac app to look for a newer version of itself (it says so when it is up to date, or offers "Update Now"). */
  /** The home page in a browser on a Mac has the button too (common/appver.js shows the newest version and the download). */
  const MACWEB = () => !!window.KXAppCheck && /Macintosh/.test(navigator.userAgent) && !(navigator.maxTouchPoints > 1);
  const DROID = window.KXDroid;
  function dlBtn() {
    const a = mk('button', 'kxn-dl'); a.type = 'button';
    a.innerHTML = ic('dl') + `<span>${KX.EN ? `Check ${DROID ? 'Android' : 'Mac'} app update` : `检查${DROID ? '安卓' : ' Mac'} app 更新`}</span>`; a.title = DROID ? 'Check for a newer Android app' : (KX.EN ? '' : '检查 Mac app 有没有新版本 · ') + `Check for a newer Mac app${window.KX_NATIVE && KX_NATIVE.version ? ` (this is ${KX_NATIVE.version})` : ''}`; a.setAttribute('aria-label', a.title);
    a.onclick = () => { if (window.KXAppCheck) return KXAppCheck(!KX.EN); try { window.webkit.messageHandlers.native.postMessage({ action: 'checkUpdate' }); } catch (e) { toast('Please open the J&J Learning Space Mac app to check for updates.'); } };
    return a;
  }
  const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
  const icEl = n => { const t = document.createElement('template'); t.innerHTML = ic(n); return t.content.firstChild; };
  function render() {
    const s = KX.session();
    bar.classList.toggle('trainer', trainer());
    const inner = mk('div', 'kxn-in');
    const brand = mk('a', 'kxn-brand'); brand.href = HOME;
    brand.innerHTML = '<b>J&amp;J</b><span>J&amp;J Learning Space</span>';
    brand.onclick = e => { e.preventDefault(); leave(() => { location.href = HOME; }); };
    inner.appendChild(brand);
    if (s) {
      const home = mk('a', 'kxn-home'); home.href = HOME; home.innerHTML = ic('home') + `<span>${KX.isHost() && !EN_ONLY ? '首页' : 'Home'}</span>`;
      home.setAttribute('aria-label', EN_ONLY ? 'Home' : '首页 Home');
      home.onclick = brand.onclick;
      inner.appendChild(home);
      inner.appendChild(mk('div', 'kxn-sp'));
      const who = mk('div', 'kxn-who');
      who.appendChild(mk('span', 'kxn-name', kidName(s.kid)));
      const today = KX.dayKey();
      const dt = mk('span', 'kxn-date'); dt.textContent = fmtDay(today);
      if (matchMedia('(max-width:640px)').matches) dt.textContent = fmtDay(today, true) + (EN_ONLY ? '' : ` 周${WD[new Date().getDay()]}`);
      who.appendChild(dt);
      inner.appendChild(who);
      if (!KX.isHost()) {
      ptsBtn = mk('button', 'kxn-pts'); ptsBtn.type = 'button';
      ptsBtn.setAttribute('aria-label', "Today's points — open points and transactions");
      ptsN = mk('span', 'n', lastPts == null ? '–' : String(lastPts));
      ptsBtn.append(icEl('star'), ptsN, mk('span', 'l', 'Today')); sign(lastPts || 0);
      ptsBtn.onclick = () => openHistory();
      totBtn = mk('button', 'kxn-tot' + (lastTot < 0 ? ' neg' : '')); totBtn.type = 'button';
      totBtn.setAttribute('aria-label', 'Total points — open points and transactions');
      totN = mk('span', 'n', lastTot == null ? '–' : String(lastTot));
      totBtn.append(icEl('total'), totN, mk('span', 'l', 'Total'));
      totBtn.onclick = () => openHistory();
      stkBtn = mk('button', 'kxn-stk' + (lastStreak ? ' on' : '')); stkBtn.type = 'button';
      stkBtn.setAttribute('aria-label', 'Streak (days with 40+ points) and points rules');
      stkN = mk('span', 'n', lastStreak == null ? '–' : String(lastStreak));
      stkBtn.append(icEl('flame'), stkN, mk('span', 'l', 'day streak'));
      stkBtn.onclick = () => openHistory({ rules: true });
      progBtn = mk('button', 'kxn-prog'); progBtn.type = 'button';
      progBtn.onclick = () => openHistory();
      paintProg(lastProg);
      inner.append(progBtn, ptsBtn, totBtn, stkBtn);
      }
      if (window.KX_NATIVE || MACWEB() || DROID && window.KXAppCheck) inner.appendChild(dlBtn());
      inner.appendChild(updBtn());
      const out = mk('button', 'kxn-out'); out.type = 'button'; out.innerHTML = ic('out') + `<span>${KX.isHost() && !EN_ONLY ? '退出' : 'Logout'}</span>`;
      out.setAttribute('aria-label', EN_ONLY ? 'Logout' : '退出 Logout');
      out.onclick = () => leave(async () => { if (window.KXReach && !KX.TRY) await Promise.race([KXReach.leave().catch(() => 0), new Promise(r => setTimeout(r, 1500))]); KX.logout(); location.href = HOME; });
      inner.appendChild(out);
    } else {
      inner.appendChild(mk('div', 'kxn-sp'));
      if (window.KX_NATIVE || MACWEB() || DROID && window.KXAppCheck) inner.appendChild(dlBtn());
      inner.appendChild(updBtn());
    }
    bar.replaceChildren(inner);
    paintPhone(); paintRule(KX.cachedStatus());
    if (lastProg && !KX.isHost()) paintSum(lastProg);
    if (s && !KX.isHost()) refreshPoints();
    if (s && !KX.TRY) { vcWatch(); vcRingListen(); chatWatch(); noteWatch(); }
    if (s && s.kid.username === 'esther' && !KX.TRY && !document.querySelector('.kxm') && !/\/apps\/vcall\//.test(location.pathname)) { const d = document.createElement('script'); d.src = ROOT + 'common/mum.js?v=' + WEB_VER; document.head.append(d); }
    if (s && s.kid.username === 'daddy' && !KX.TRY && !document.querySelector('.kxd') && !/\/apps\/vcall\//.test(location.pathname)) { const d = document.createElement('script'); d.src = ROOT + 'common/dad.js?v=' + WEB_VER; document.head.append(d); }
  }

  /* ---------- Mummy's Video Call reminders (children): banner + sound 30, 15, 5 and 1 minutes before, and while it is open ---------- */
  let vcTimer = 0, vcList = null, vcLoaded = 0, goTimer = 0, goSeen = 0, goBusy = false, goMark = '';
  const VC_ALERTS = [30, 15, 5, 1];
  function vcWatch() {
    const s = KX.session();
    if (!s || KX.isHost() || !(s.kid.apps || []).includes('vcall')) return;
    clearInterval(vcTimer); vcTick(); vcTimer = setInterval(vcTick, 20000);
    clearInterval(goTimer); if (GO_KIDS.includes(s.kid.username)) goTimer = setInterval(vcGo, 1000);
  }
  /* 雅格 / 孔明: the meeting with Mummy takes them in by itself 1 minute before it starts. From 5 minutes before, a timer counts down on
   * every page. Once per invite and time; who opens J&J later (up to 30 minutes after the start) gets 15 seconds. */
  const GO_KIDS = ['jacobgao', 'joshuagao'], goKey = v => `kxvcgo:${v.id}:${v.starts_at}`;
  const goDone = v => { try { return !!localStorage.getItem(goKey(v)); } catch (e) { return false; } };
  function goHide() { const el = document.querySelector('.kxgo'); if (el) el.remove(); }
  function vcGo() {
    if (goBusy) return; const now = Date.now();
    const v = (vcList || []).filter(x => { const t = Date.parse(x.starts_at); return now >= t - 5 * 60000 && now < t + 30 * 60000 && !goDone(x); }).sort((a, b) => a.starts_at.localeCompare(b.starts_at))[0];
    if (!v || window.__vcInCall || ringCur || (window.__vcDialing && window.__vcDialing())) { goHide(); if (!v) goSeen = 0; return; }   // a call that is on is never cut
    if (!goSeen) goSeen = now;
    const left = Math.ceil((Math.max(Date.parse(v.starts_at) - 60000, goSeen + 15000) - now) / 1000);
    if (left <= 0) { goIn(v); return; }
    let el = document.querySelector('.kxgo'); const at = document.fullscreenElement || document.body;
    if (!el) {
      el = mk('div', 'kxgo'); el.setAttribute('role', 'status'); const txt = mk('span'); txt.append(mk('strong', '', 'Meeting with Mummy'), mk('span', 'kxgo-t', ''));
      const b = mk('button', '', 'Go now'); b.type = 'button'; b.onclick = () => goIn(v); el.append(mk('b'), txt, b);
    }
    if (el.parentNode !== at) at.appendChild(el);
    const soon = left <= 60, say = soon ? 'Save your work. You are going in now.' : 'Finish what you are doing. You go in by yourself when the timer ends.';
    el.classList.toggle('soon', soon); el.querySelector('b').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    const t = el.querySelector('.kxgo-t'); if (t.textContent !== say) t.textContent = say;
    if (soon && goMark !== goKey(v)) { goMark = goKey(v); if (!KX.quiet()) vcChime(); natPost({ action: 'front' }); }   // also when he is in a school window
  }
  async function goIn(v) {
    if (goBusy) return; goBusy = true;
    try { const r = await Promise.race([KX.vcallList(), new Promise(f => setTimeout(f, 4000))]); if (r && r.invites) { vcList = r.invites; vcLoaded = Date.now(); if (!vcList.some(x => x.id === v.id && x.starts_at === v.starts_at)) { goBusy = false; goHide(); return; } } } catch (e) { /* offline: go by the list we have */ }
    if (window.__vcInCall) { goBusy = false; return; }
    try { localStorage.setItem(goKey(v), '1'); } catch (e) { /* full */ }
    goHide();
    if (window.__vcJoin) { goBusy = false; window.__vcJoin(v.id); return; }
    enter(v.id);
  }
  /** Leaves whatever page is open for the call: it saves what it can and does not ask. */
  function enter(id) {
    const ask = window.confirm; window.confirm = () => true;   // the page saves what it can; nothing may hold him back
    try { if (typeof KXNav.guard === 'function') KXNav.guard(); } catch (e) { console.error(e); }
    window.confirm = ask; stopVoice();
    window.addEventListener('beforeunload', e => e.stopImmediatePropagation(), true);
    location.href = ROOT + 'apps/vcall/index.html?join=' + encodeURIComponent(id);
  }
  async function vcTick() {
    try {
      if (!vcList || Date.now() - vcLoaded > 2 * 60000) { const r = await KX.vcallList(); vcList = (r && r.invites) || []; vcLoaded = Date.now(); natSchedule(vcList); }
    } catch (e) { return; }
    if (/\/apps\/vcall\//.test(location.pathname)) return;   // there the calls are on the page itself
    const now = Date.now();
    const v = vcList.filter(x => Date.parse(x.starts_at) + 3 * 36e5 > now).sort((a, b) => a.starts_at.localeCompare(b.starts_at))[0];
    let el = document.querySelector('.kxvc');
    if (!v) { if (el) el.remove(); return; }
    const mins = Math.ceil((Date.parse(v.starts_at) - now) / 60000);
    if (mins > 30) { if (el) el.remove(); return; }
    const open = now >= Date.parse(v.starts_at) - 15 * 60000;
    if (!el) { el = mk('div', 'kxvc'); el.setAttribute('role', 'status'); bar.after(el); }
    el.replaceChildren(mk('span', '', mins > 0 ? `📞 Mummy’s Video Call starts in ${mins} minute${mins === 1 ? '' : 's'}` : '📞 Mummy’s Video Call is on now!'));
    if (open) { const b = mk('a', 'kxvc-go', 'Join now ▸'); b.href = ROOT + 'apps/vcall/index.html?join=' + encodeURIComponent(v.id); el.appendChild(b); }
    // one alert per mark (30 / 15 / 5 / 1 min) per invite and start time
    const mark = VC_ALERTS.find(m => mins <= m && mins > (VC_ALERTS[VC_ALERTS.indexOf(m) + 1] || 0));
    const key = `kxvc:${v.id}:${v.starts_at}:${mark}`;
    if (mark && !sessionStorage.getItem(key) && mins > 0) {
      sessionStorage.setItem(key, '1');
      toast(`📞 Mummy’s Video Call in ${mins} minute${mins === 1 ? '' : 's'}!`, 6000); if (!KX.quiet()) vcChime();
      if (!NAT()) try { if ('Notification' in window && Notification.permission === 'granted') new Notification('Mummy’s Video Call', { silent: KX.quiet(), body: `Starts in ${mins} minute${mins === 1 ? '' : 's'}` }); } catch (e) { /* not available */ }
    }
  }
  /* ---------- Mac app bridge: Apple notifications (Mac app 1.5.0+) ---------- */
  const NAT = () => { const n = window.KX_NATIVE; return n && n.notify && window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.native; };
  const natPost = o => { const h = NAT(); if (h) try { h.postMessage(o); } catch (e) { /* old app */ } };
  /** Planned calls: Apple notifications 30, 15, 5 and 1 minutes before (they show even when the app window is closed). */
  /** A Mac notification. In quiet hours it makes no sound (Mac app 1.6.5+; with an older app only the card on the page shows). */
  function natNotify(o, at) {
    const q = KX.quiet(at), can = window.KX_NATIVE && window.KX_NATIVE.sounds;
    if (q && !can) { if (o.ring) natPost({ action: 'front' }); return; }
    natPost({ ...o, silent: q });
  }
  function natSchedule(invites) {
    if (!NAT()) return;
    natPost({ action: 'unschedule', prefix: 'inv-' });
    (invites || []).forEach(v => VC_ALERTS.forEach(m => {
      const at = Date.parse(v.starts_at) - m * 60000; if (at < Date.now() + 5000) return;
      natNotify({ action: 'schedule', id: `inv-${v.id}-${m}`, at, title: '📞 Mummy’s Video Call', body: `${v.title} starts in ${m} minute${m === 1 ? '' : 's'}`,
        url: ROOT + 'apps/vcall/index.html?join=' + encodeURIComponent(v.id) }, at);
    }));
  }
  function speakOut(text, lang) {
    try {
      if (window.KX_NATIVE && window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.speech) { window.webkit.messageHandlers.speech.postMessage({ action: 'speak', text, lang, rate: 1 }); return; }
      if (window.speechSynthesis) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.rate = 0.95; speechSynthesis.speak(u); }
    } catch (e) { /* no voice */ }
  }
  function speakStop() { try { if (window.KX_NATIVE && window.webkit.messageHandlers.speech) window.webkit.messageHandlers.speech.postMessage({ action: 'stop' }); else if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { /* none */ } }

  /* ---------- Incoming calls: ring on every page (Mummy: Chinese · children: English) ---------- */
  let ringRc = null, ringCur = null, ringTick = 0, ringCtx = null; const ringDone = new Set();
  async function vcRingListen() {
    const s = KX.session(); if (!s || !(s.kid.apps || []).includes('vcall') || ringRc) return;
    let ch = null;
    try { ch = JSON.parse(sessionStorage.getItem('kxring') || 'null'); } catch (e) { ch = null; }
    if (!ch || ch.u !== s.kid.username) {
      try { const r = await KX.vcallRing(); ch = { c: r.channel, u: r.username, host: !!r.host }; sessionStorage.setItem('kxring', JSON.stringify(ch)); } catch (e) { return; }
    }
    if (ringRc) return;
    ringRc = KX.channel('vcring-' + ch.c, m => onRing(m, ch));
  }
  function onRing(m, me) {
    if (m && m.t === 'chat') { if (Array.isArray(m.to) && m.to.includes(me.u)) chatPull(); return; }
    if (m && m.t === 'invite') { if (!me.host) { vcLoaded = 0; vcTick(); } return; }   // Mummy made, changed or deleted a meeting
    if (!m || !m.id) return;
    if (m.t === 'ring' && Array.isArray(m.to) && m.to.includes(me.u)) {
      if (ringDone.has(m.id)) return;
      if (ringCur && ringCur.id === m.id) { ringCur.last = Date.now(); return; }
      if (window.__vcInCall) { const g = window.__vcGlare ? window.__vcGlare(m) : ''; if (g === 'wait') return; if (g) { ringDone.add(m.id); if (g === 'take') ringRc.send({ t: 'accept', id: m.id, by: me.u }); return; }   // both call each other
        ringRc.send({ t: 'decline', id: m.id, by: me.u, busy: true }); ringDone.add(m.id); return; }
      showRing(m, me);
    } else if (m.t === 'cancel' && ringCur && ringCur.id === m.id) endRing(true);
    else if ((m.t === 'accept' || m.t === 'decline') && ringCur && ringCur.id === m.id && m.by === me.u) endRing(false);   // answered on my other device
  }
  function ringTone() {
    try { ringCtx = ringCtx || new (window.AudioContext || window.webkitAudioContext)(); if (ringCtx.state === 'suspended') ringCtx.resume();
      const A = ringCtx, t0 = A.currentTime;
      [523, 659, 784, 659, 523, 659, 784, 1047].forEach((f, i) => { const o = A.createOscillator(), g = A.createGain(), t = t0 + i * 0.16;
        o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
        o.connect(g); g.connect(A.destination); o.start(t); o.stop(t + 0.16); });
    } catch (e) { /* no sound */ }
  }
  function showRing(m, me) {
    const dad = me.u === 'daddy', zh = dad || !!me.host || KX.isHost();   // Daddy and Mummy: always a Chinese card
    const who = zh ? (m.fromName || '孩子') : m.fromHost ? 'Mummy' : (m.fromEn || 'Your friend');
    const title = zh ? `${who}正在打${m.voice ? '' : '视频'}电话给你` : `${who} is calling you`;
    const say = dad ? `${({ joshuagao: 'Joshua', jacobgao: 'Jacob' })[m.from] || String(m.fromEn || 'Your child').split(' ')[0]} is calling Daddy` : title, sayLang = dad || !zh ? 'en-US' : 'zh-CN';   // the voice: English for Daddy (his wish)
    const joinUrl = ROOT + 'apps/vcall/index.html?join=' + encodeURIComponent(m.id);
    const auto = !!m.fromHost && !m.voice && ['jacobgao', 'joshuagao'].includes(me.u);   // Mummy calls one of the boys: J&J answers by itself after 5 seconds
    ringCur = { id: m.id, last: Date.now(), who, zh };
    const o = mk('div', 'kxring'); o.setAttribute('role', 'alertdialog'); o.setAttribute('aria-label', title);
    const box = mk('div', 'box');
    box.append(mk('div', 'ic', '📞'), mk('div', 't', title), mk('div', 's', m.voice ? (zh ? '语音通话' : 'Voice call') : zh ? '视频通话' : 'Video call'));
    const row = mk('div', 'row');
    const no = mk('button', 'no', zh ? '拒绝' : 'Decline'); no.type = 'button';
    const yes = mk('button', 'yes', zh ? '接听' : 'Answer'); yes.type = 'button';
    no.onclick = () => { ringRc.send({ t: 'decline', id: m.id, by: me.u }); KX.vcallDecline(m.id).catch(() => {}); ringDone.add(m.id); endRing(false); };
    yes.onclick = () => { ringRc.send({ t: 'accept', id: m.id, by: me.u }); ringDone.add(m.id); endRing(false);
      if (typeof KXNav.guard === 'function') KXNav.guard = null; location.href = joinUrl; };
    if (auto) {
      yes.textContent = 'Answer now'; row.append(yes); box.appendChild(row); const s = box.querySelector('.s'), id = m.id, all = 5000 + Math.random() * 1200;   // two devices never answer at the same moment
      const go = () => { if (!ringCur || ringCur.id !== id) return; ringRc.send({ t: 'accept', id, by: me.u }); endRing(false); setTimeout(() => { if (window.__vcJoin) window.__vcJoin(id); else enter(id); }, 150); };
      let run = 0, was = Date.now(), n = 0; yes.onclick = go; natPost({ action: 'front' });
      const tick = () => { if (!ringCur || ringCur.id !== id) return; const now = Date.now(); if (NAT() || !document.hidden) run += Math.min(1500, now - was); was = now;   // a browser page nobody sees only rings: the camera never starts behind his back
        if (run >= all) return go(); const k = Math.min(5, Math.ceil((all - run) / 1000)); if (k !== n) { n = k; s.textContent = `Video call. You go in by yourself in ${k}…`; } setTimeout(tick, 200); };
      tick();
    } else { row.append(no, yes); box.appendChild(row); }
    if (m.voice && dad) {   // Daddy cannot talk now: one tap sends this to the child's own chat with him, and the child sees it at once
      const note = mk('button', 'say'); note.type = 'button'; note.append(mk('b', '', '💬 发信息，不接电话'), mk('span', '', BUSY));
      note.onclick = () => { ringRc.send({ t: 'decline', id: m.id, by: me.u, msg: true }); KX.vcallDecline(m.id).catch(() => {}); ringDone.add(m.id); endRing(false); busyMsg('dad:' + m.from, who); };
      box.appendChild(note);
    }
    o.appendChild(box);
    (document.fullscreenElement || document.body).appendChild(o); ringCur.el = o; yes.focus();
    natNotify({ action: 'notify', id: 'ring-' + m.id, title: '📞 ' + title, body: zh ? '点这里接听' : 'Click to answer', url: joinUrl, ring: true });
    if (!NAT() && document.hidden) try { if ('Notification' in window && Notification.permission === 'granted') new Notification('📞 ' + title, { silent: KX.quiet() }); } catch (e) { /* none */ }
    let n = 0;
    const cycle = () => { if (!ringCur || KX.quiet()) return; ringTone(); setTimeout(() => { if (ringCur) speakOut(say, sayLang); }, 1400); n++; };
    cycle(); clearInterval(ringTick);
    ringTick = setInterval(() => {
      if (!ringCur) return;
      if (Date.now() - ringCur.last > 10000) { endRing(true); return; }   // the caller stopped ringing
      cycle();
    }, 4500);
  }
  const BUSY = 'Daddy is busy right now, call you shortly';
  async function busyMsg(thread, who) {
    const uid = crypto.randomUUID();   // the same id for every try: it can never arrive twice
    for (let i = 0; i < 4; i++) { try { const r = await KX.chatSend(thread, uid, BUSY); chatSignal(r && r.to); KX.chatPush(uid); toast(`💬 已发给${who}`, 4000); return; } catch (e) { await new Promise(f => setTimeout(f, 2000)); } }
    toast(`信息没有发出去，请在聊天里再发给${who}`, 8000);
  }
  function endRing(missed) {
    if (!ringCur) return;
    const c = ringCur; ringCur = null; clearInterval(ringTick); speakStop();
    ringDone.add(c.id);
    if (c.el) c.el.remove();
    natPost({ action: 'clear', id: 'ring-' + c.id });
    if (!NAT() && 'serviceWorker' in navigator && !missed) navigator.serviceWorker.getRegistration().then(r => r && r.getNotifications({ tag: 'call-' + c.id })).then(l => (l || []).forEach(n => n.close())).catch(() => 0);
    if (missed) {
      const t = c.zh ? `未接来电:${c.who}` : `Missed call from ${c.who}`;
      toast('📞 ' + t, 8000);
      natNotify({ action: 'notify', id: 'missed-' + c.id, title: '📞 ' + t, body: c.zh ? '可以打开“家庭视频通话/聊天”回拨' : 'Open Videocall/Chat to call back' });
    }
  }

  /* ---------- Chat: new messages from Mummy, 雅格 or 孔明 (notification on every page) ----------
   * The live channel only says “look now”; what arrived, and from whom, always comes from the database. */
  let chatT = 0, chatBusy = false, chatAgain = false; const ZH_ = () => KX.isHost();
  function chatWatch() {
    const s = KX.session(); clearInterval(chatT); if (!KX.LIVE || !s || !(s.kid.apps || []).includes('vcall')) return;
    chatPull(); chatT = setInterval(chatPull, 30000);
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && chatT) chatPull(); });
  function chatSignal(to) { if (ringRc && to && to.length) ringRc.send({ t: 'chat', to }); }
  async function chatPull() {
    if (chatBusy) { chatAgain = true; return; } chatBusy = true;
    try { const st = await KX.chatState(); if (KX.session() && KX.session().kid.username === st.me) { window.dispatchEvent(new CustomEvent('kx:chat', { detail: st })); chatNews(st); } }
    catch (e) { /* offline: next time */ }
    finally { chatBusy = false; if (chatAgain) { chatAgain = false; chatPull(); } }
  }
  function chatNews(st) {
    const key = 'kxchat:' + st.me, last = +(localStorage.getItem(key) || 0), zh = ZH_(), group = m => m.thread === 'group';
    st.threads.forEach(t => { if (!t.unread) { natClear('chat-' + t.thread); pushClear('chat-' + t.thread); document.querySelectorAll('.kxchat').forEach(p => { if (p.dataset.t === t.thread) p.remove(); }); } });
    const fresh = st.news.filter(m => m.id > last); if (!fresh.length || FREE) return;
    localStorage.setItem(key, String(fresh[fresh.length - 1].id));
    const tag = m => group(m) && m.kind === 'text' && KX.chatTags(m.body, st.members).some(([, u]) => u === st.me), tagged = fresh.some(tag);   // somebody wrote @me
    const open = window.KXChat ? KXChat.viewing() : [], show = fresh.filter(m => !open.includes(m.thread)); if (!show.length) { if (tagged) tagChime(); return; }
    const by = new Map(); show.forEach(m => { if (!by.has(m.thread) || tag(m) || !tag(by.get(m.thread))) by.set(m.thread, m); });   // one notification per chat: the newest message, or the newest that tags me
    by.forEach((m, thread) => {
      const who = m.host ? (zh ? '妈妈' : 'Mummy') : zh ? m.name : m.en, n = (st.threads.find(t => t.thread === thread) || {}).unread || 1;
      const title = tag(m) ? (zh ? `${who}在群里 @ 了你` : `${who} tagged you in the group chat`) : zh ? `${who}在 J&J Learning Space 发信息了${group(m) ? '（群聊）' : ''}` : `${who} sent a message in J&J Learning Space${group(m) ? ' (group)' : ''}`;
      const what = m.kind === 'text' ? (/^\[sticker:[a-z]+\]$/.test(m.body) ? (zh ? '😄 搞笑动图' : '😄 Funny sticker') : m.body.slice(0, 140)) : m.kind === 'voice' ? (zh ? `语音 ${m.seconds || ''} 秒` : `Voice message, ${m.seconds || ''} s`) : m.kind === 'clip' ? (zh ? `视频 ${m.seconds || ''} 秒` : `Video message, ${m.seconds || ''} s`) : m.kind === 'image' ? (zh ? '图片' : 'Picture') : m.kind === 'draw' ? (zh ? '一幅画' : 'Drawing') : (zh ? '文件：' : 'File: ') + (m.fname || '');
      const body = n > 1 ? `${what} ${zh ? `（共 ${n} 条未读）` : `(${n} unread)`}` : what, url = ROOT + 'apps/vcall/index.html?chat=' + encodeURIComponent(thread);
      const go = () => { if (window.__kxChatOpen && window.__kxChatOpen(thread)) { pop.remove(); return; } leave(() => { location.href = url; }); };
      document.querySelectorAll('.kxchat').forEach(p => { if (p.dataset.t === thread) p.remove(); });
      const pop = mk('div', 'kxchat' + (tag(m) ? ' tag' : '')); pop.dataset.t = thread; pop.setAttribute('role', 'status');
      const b = mk('button', 'go'); b.type = 'button'; b.append(mk('b', '', title), mk('span', '', body)); b.onclick = go;
      const x = mk('button', 'x', '✕'); x.type = 'button'; x.setAttribute('aria-label', zh ? '关闭' : 'Close'); x.onclick = () => pop.remove(); pop.append(b, x);
      document.body.appendChild(pop); setTimeout(() => pop.remove(), 12000);
      sessionStorage.setItem('kxclr:chat-' + thread, '1'); natNotify({ action: 'notify', id: 'chat-' + thread, title, body, url, sound: tag(m) ? 'mention' : '' });
      if (!NAT() && document.visibilityState !== 'visible') try { if ('Notification' in window && Notification.permission === 'granted') { const w = new Notification(title, { body, tag: 'chat-' + thread, silent: true }); w.onclick = () => { window.focus(); w.close(); go(); }; } } catch (e) { /* not available */ }
    });
    if (tagged) { if (!NAT() || !(window.KX_NATIVE && window.KX_NATIVE.sounds)) tagChime(); } else if (!NAT()) chatDing();
  }
  /* ---------- Messages from Mum & Dad (parent page): a Mac notification, and a card on whatever page is open, for 3 seconds ---------- */
  let noteT = 0, noteQ = [], noteOn = false;
  function noteWatch() { const s = KX.session(); clearInterval(noteT); noteQ = []; if (!s || !['jacobgao', 'joshuagao'].includes(s.kid.username)) return; setTimeout(notePull, 1500); noteT = setInterval(notePull, 10000); }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && noteT) { notePull(); noteShow(); } });
  async function notePull() {
    const s = KX.session(); if (!s) return; const me = s.kid.username, get = k => +(localStorage.getItem(`kxnote:${k}:${me}`) || 0), put = (k, v) => localStorage.setItem(`kxnote:${k}:${me}`, String(v));
    try { let l = await KX.kidNotes(); if (FREE) l = l.filter(n => !n.kind && !n.chess); if (!KX.session() || KX.session().kid.username !== me) return;
      l.filter(n => n.chess).forEach(n => { if (localStorage.getItem('kxchess:' + me) === n.chess) return; localStorage.setItem('kxchess:' + me, n.chess); natNotify({ action: 'notify', id: 'chess-' + n.chess, title: '♞ J&J Chess', body: n.text, url: ROOT + 'apps/chess/index.html' }); if (!/\/apps\/chess\//.test(location.pathname)) noteQ.push({ ...n, me }); });
      l.filter(n => n.kind).forEach(n => { if (n.id > get('mac-a')) { put('mac-a', n.id); if (NAT()) { natNotify({ action: 'notify', id: 'cheer-' + n.id, title: '⭐ J&J Learning Space', body: n.text, url: ROOT + 'index.html' }); KX.kidNotes(null, n.id).catch(() => {}); } } if (n.id > get('card-a') && !noteQ.some(q => q.id === n.id)) noteQ.push({ ...n, me, till: Date.now() + 15000 }); });
      l.filter(n => !n.chess && !n.kind).forEach(n => { if (n.id > get('mac')) { put('mac', n.id); natNotify({ action: 'notify', id: 'note-' + n.id, title: '💌 Message from Mum & Dad', body: n.text, url: ROOT + 'index.html' }); } if (n.id > get('card') && !noteQ.some(q => q.id === n.id)) noteQ.push({ ...n, me }); }); noteShow(); } catch (e) { /* offline: next time */ }
  }
  function noteShow() {
    if (noteOn || document.visibilityState !== 'visible') return; const n = noteQ.shift(), key = n && `kxnote:card${n.kind ? '-a' : ''}:${n.me}`; if (!n) return; if (n.till && Date.now() > n.till) return noteShow();   // an old automatic line is asked for again, so it cannot pop up hours late
    if (!n.chess && n.id <= +(localStorage.getItem(key) || 0)) return noteShow(); noteOn = true;
    const c = mk('div', 'kxnote' + (n.kind ? ' auto' : '')); c.setAttribute('role', 'status'); c.append(mk('small', '', n.chess ? 'J&J Chess' : n.kind ? 'J&J Learning Space' : 'Message from Mum & Dad'), mk('p', '', n.text)); (document.fullscreenElement || document.body).append(c); if (n.chess) { c.style.cursor = 'pointer'; c.onclick = () => { location.href = ROOT + 'apps/chess/index.html'; }; } else setTimeout(() => { localStorage.setItem(key, String(n.id)); KX.kidNotes(n.id).catch(() => {}); }, 1500); if (!NAT()) chatDing();
    const T1 = n.chess ? 7000 : 3000; setTimeout(() => c.classList.add('out'), T1); setTimeout(() => { c.remove(); noteOn = false; noteShow(); }, T1 + 300);
  }
  /** Read on any device: the notification of that chat goes away on this phone too. */
  function pushClear(tag) { if (NAT() || !('serviceWorker' in navigator)) return; navigator.serviceWorker.getRegistration().then(r => r && r.getNotifications ? r.getNotifications({ tag }) : []).then(l => (l || []).forEach(n => n.close())).catch(() => 0); }
  /** A chat notification of the phone was tapped while J&J is open (sw.js): answer at once, then go there the normal way (the page may ask before it is left). */
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => {
    const d = e.data || {}; if (d.t !== 'open-chat' || !KX.session()) return; if (e.ports && e.ports[0]) e.ports[0].postMessage(1);
    if (window.__kxChatOpen && window.__kxChatOpen(d.thread)) return; leave(() => { location.href = ROOT + 'apps/vcall/index.html?chat=' + encodeURIComponent(d.thread); });
  });
  function natClear(id) { if (sessionStorage.getItem('kxclr:' + id) === '0') return; sessionStorage.setItem('kxclr:' + id, '0'); natPost({ action: 'clear', id }); }
  /** The sound for “somebody tagged me”: four quick rising notes, unlike the two-note message sound. */
  function tagChime() {
    if (KX.quiet()) return;
    try { const A = new (window.AudioContext || window.webkitAudioContext)(); [988, 1319, 988, 1661].forEach((f, i) => { const o = A.createOscillator(), g = A.createGain(), t = A.currentTime + i * 0.12; o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + (i === 3 ? 0.6 : 0.16)); o.connect(g); g.connect(A.destination); o.start(t); o.stop(t + 0.65); }); setTimeout(() => A.close(), 1600); } catch (e) { /* no sound */ }
  }
  function chatDing() {
    if (KX.quiet()) return;
    try { const A = new (window.AudioContext || window.webkitAudioContext)(); [784, 1047].forEach((f, i) => { const o = A.createOscillator(), g = A.createGain(), t = A.currentTime + i * 0.13; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); o.connect(g); g.connect(A.destination); o.start(t); o.stop(t + 0.32); }); setTimeout(() => A.close(), 1200); } catch (e) { /* no sound */ }
  }

  function vcChime() {
    try { const A = new (window.AudioContext || window.webkitAudioContext)(); [660, 880, 990].forEach((f, i) => { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = f;
      const t = A.currentTime + i * 0.22; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      o.connect(g); g.connect(A.destination); o.start(t); o.stop(t + 0.55); }); } catch (e) { /* no sound */ }
  }

  /* ---------- Update button: get the newest website without reinstalling the Mac app ---------- */
  let newest = null, upd = null;
  function toast(text, ms = 2600) { const d = mk('div', 'kxn-toast'); d.textContent = text; document.body.appendChild(d); setTimeout(() => d.remove(), ms); }
  async function latest() {
    try { const r = await fetch(ROOT + 'version.json?t=' + Date.now(), { cache: 'no-store' }); const j = await r.json(); return (j.web && j.web.version) || null; }
    catch (e) { return null; }
  }
  const isNewer = v => !!v && WEB_VER !== 'dev' && v > WEB_VER;
  function updBtn() {
    upd = mk('button', 'kxn-upd' + (isNewer(newest) ? ' new' : '')); upd.type = 'button';
    upd.innerHTML = ic('upd') + (isNewer(newest) ? '<span>Update ●</span>' : '<span>Update</span>');
    upd.title = isNewer(newest) ? 'A new version is ready — tap to update' : `Check for a newer version (this is ${WEB_VER})`;
    upd.setAttribute('aria-label', upd.title);
    upd.onclick = () => leave(doUpdate);
    return upd;
  }
  async function checkWeb() {
    newest = await latest();
    if (!isNewer(newest)) return;
    if (upd) { upd.classList.add('new'); upd.innerHTML = ic('upd') + '<span>Update ●</span>'; upd.title = 'A new version is ready — tap to update'; upd.setAttribute('aria-label', upd.title); }
    autoUpdate();
  }
  window.KXCheckWeb = checkWeb; window.KXWeb = { ver: WEB_VER, update: () => doUpdate() };   // the break screen has an update button too (rest.js)
  /* A new website installs itself: on the home page, when nothing else is going on. Inside an app (questions, recordings, calls)
   * nothing pops up: it happens when the child is back on the home page. The login stays. */
  const onHome = () => !/\/(apps|parent|share)\//.test(location.pathname);
  /** true = nothing would be interrupted now (the Mac app asks this too before it updates itself). */
  const inBreak = () => !!(window.KXRest && KXRest.covering && KXRest.covering());
  window.KXIdle = () => {
    if (inBreak()) return document.visibilityState === 'visible' && KXRest.safe() && !document.querySelector('.kxring');   // behind the break of an hour (rest.js)
    if (!onHome() || document.visibilityState !== 'visible' || document.querySelector('.kxw,.kxring,[role="dialog"],[role="alertdialog"],.kxho-fly')) return false;
    const a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.value) return false;   // typing a name or password
    return ![...document.querySelectorAll('input[type=password]')].some(x => x.value && x.offsetParent);
  };
  /** The page of the family calls, while nobody calls: it stays open for hours, so it gets the new version by itself, too. */
  const callFree = () => !!(window.__vcFree && __vcFree()) && !document.querySelector('.kxw,.kxring,[role="dialog"],[role="alertdialog"]');
  if (/\/apps\/vcall\//.test(location.pathname)) setInterval(() => { if (callFree()) checkWeb(); }, 60000);
  let autoT = null;
  if (Date.now() < Date.parse('2026-12-31T16:03:00Z')) { const e = document.createElement('script'); e.src = ROOT + 'common/newyear.js'; document.head.append(e); }   // the last minute of 2026 and the fireworks
  async function autoUpdate() {
    clearTimeout(autoT); if (!(onHome() || inBreak() || callFree()) || !isNewer(newest)) return;
    const again = ms => { autoT = setTimeout(autoUpdate, ms); };
    if (!KXIdle() && !callFree()) { again(4000); return; }
    // the new files must really be there (they can arrive a few minutes after version.json), and never try in a circle
    let t = null; try { t = JSON.parse(sessionStorage.getItem('kx-auto') || 'null'); } catch (e) { /* none */ }
    if (t && t.v === newest && (t.n >= 4 || Date.now() - t.at < 180000)) { if (t.n < 4) again(60000); return; }
    try { const js = await (await fetch(ROOT + 'common/nav.js?t=' + Date.now(), { cache: 'no-store' })).text(); if (!js.includes(`WEB_VER = '${newest}'`)) { again(60000); return; } } catch (e) { again(60000); return; }
    if (!KXIdle() && !callFree()) { again(4000); return; }
    sessionStorage.setItem('kx-auto', JSON.stringify({ v: newest, n: t && t.v === newest ? t.n + 1 : 1, at: Date.now() }));
    if (inBreak()) { KXRest.note('A new version is being installed. Your break goes on.'); doUpdate(); return; }
    const [w, b] = dialog(), left = mk('p', '', ''); let n = 5;
    b.append(mk('h3', '', KX.EN ? '🎉 New version' : '🎉 有新版本 New version'), mk('p', '', KX.EN ? 'It updates by itself now. It takes a few seconds, and you stay logged in.' : '现在自动升级，只要几秒钟，不用重新登录。 Updating by itself — you stay logged in.'), left);
    const row = mk('div', 'kxw-row'), go = mk('button', 'kxw-go', KX.EN ? 'Update now' : '马上升级 Update now'); go.type = 'button'; row.appendChild(go); b.appendChild(row); go.focus();
    const start = () => { clearInterval(tm); w.remove(); doUpdate(); };
    const say = () => { left.textContent = KX.EN ? `Starting in ${n}…` : `${n} 秒后开始 Starting in ${n}…`; }; say();
    const tm = setInterval(() => { if (!w.isConnected) { clearInterval(tm); return; } if (document.querySelector('.kxring')) { clearInterval(tm); w.remove(); sessionStorage.removeItem('kx-auto'); again(4000); return; } n--; if (n <= 0) start(); else say(); }, 1000);
    go.onclick = start;
  }
  function dialog() {
    const old = document.querySelector('.kxw'); if (old) old.remove();
    const w = mk('div', 'kxw'), b = mk('div', 'kxw-b'); w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
    w.appendChild(b); document.body.appendChild(w); return [w, b];
  }
  /* ---------- Minecraft time: the Mac app counts it, this page tells the server (one request at a time) ---------- */
  let playQ = Promise.resolve();
  const playPost = m => { try { window.webkit.messageHandlers.native.postMessage(m); } catch (e) { /* not in the Mac app */ } };
  function playSync(owed = 0) {
    playQ = playQ.then(async () => {
      const s = KX.session(); if (!s || !(window.KX_NATIVE && KX_NATIVE.play)) return;
      if (!(s.kid.apps || []).includes('minecraft')) { if (!KX.isHost()) playPost({ action: 'playOff' }); return; }
      const used = Math.min(7200, Math.max(0, Math.round(owed))), r = used ? await KX.playTime.use(used) : await KX.playTime.get();
      playPost({ action: 'playState', kid: s.kid.username, secs: KX.isPaused('minecraft') ? 0 : r.secs, used, edition: s.kid.username === 'jacobgao' ? 'java' : 'edu' });   // 雅格 has the normal Minecraft
      window.dispatchEvent(new CustomEvent('kx:playtime', { detail: r }));
    }).catch(() => { /* offline: the Mac app keeps what is owed and says it again */ });
    return playQ;
  }
  let playBusy = false;   // never two at once: the same seconds would be taken off twice
  window.addEventListener('kx:play', e => { const d = e.detail || {}, o = d.owed || 0; if (playBusy || !(o >= 15 || (o > 0 && d.left <= 0))) return; playBusy = true; playSync(o).then(() => { playBusy = false; }); });
  /** Asks the server for this child's list of apps again. A change (an app just assigned or taken away) shows on the home page at once. Returns the names of new apps. */
  let appsAt = Date.now();
  async function checkApps() {
    const s = KX.session(); if (!s) return []; appsAt = Date.now();
    const old = [...(s.kid.apps || [])];
    try { if (!await KX.home(true)) return []; } catch (e) { return []; }
    const f = KX.session(), now = (f && f.kid.apps) || []; if (!f || f.token !== s.token) return [];
    if (old.length === now.length && old.every(a => now.includes(a))) return [];
    window.dispatchEvent(new Event('kx:apps'));
    return now.filter(a => !old.includes(a)).map(id => (KX.APPS.find(a => a.id === id) || {}).name).filter(Boolean);
  }
  function tell(title, text) {
    const [w, b] = dialog(), row = mk('div', 'kxw-row'), ok = mk('button', 'kxw-go', 'OK'); ok.type = 'button'; ok.onclick = () => w.remove(); row.appendChild(ok);
    b.append(mk('h3', '', title), mk('p', '', text), row); ok.focus();
  }
  async function doUpdate() {
    if (upd) { upd.disabled = true; upd.innerHTML = ic('upd') + '<span>Checking…</span>'; }
    const [v, added] = await Promise.all([latest(), checkApps()]);
    if (!v) { render(); tell(KX.EN ? 'No internet' : '没有网络 No internet', KX.EN ? 'Please try again later.' : '请检查网络后再试。 Please try again later.'); return; }
    if (!isNewer(v)) {
      render();
      if (added.length) tell(KX.EN ? '🎉 New app' : '🎉 有新的 app New app', added.join(', '));
      else tell(KX.EN ? '✓ Up to date' : '✓ 已经是最新版本 Up to date', KX.EN ? `You have the newest version (${WEB_VER}).` : `网页版本 Website version: ${WEB_VER}`);
      return;
    }
    const [, b] = dialog();
    const msg = mk('p', '', 'Updating… please wait'), bar = mk('div', 'kxw-bar'), fill = mk('i'), pct = mk('p', '', '0%');
    bar.appendChild(fill); b.append(mk('h3', '', '⟳ Updating'), msg, bar, pct);
    const set = (f, text) => { fill.style.width = `${Math.round(f * 100)}%`; pct.textContent = text || `${Math.round(f * 100)}%`; };
    // re-download this page's files and the site's core files so the cache holds the new ones
    const urls = new Set([location.href.split('#')[0], ROOT, ROOT + 'index.html']);
    performance.getEntriesByType('resource').forEach(e => { if (e.name.startsWith(ROOT) && !/version\.json/.test(e.name)) urls.add(e.name.split('#')[0]); });
    try {
      const sw = await (await fetch(ROOT + 'sw.js', { cache: 'reload' })).text();
      ((sw.match(/const CORE = \[([\s\S]*?)\];/) || [])[1] || '').replace(/'([^']+)'/g, (_, u) => { urls.add(new URL(u, ROOT).href); return _; });
    } catch (e) { /* keep going */ }
    const list = [...urls]; let done = 0;
    set(0.03);
    // a file that hangs must not hold up the whole update
    await Promise.all(list.map(u => Promise.race([fetch(u, { cache: 'reload' }), new Promise(y => setTimeout(y, 15000))]).catch(() => null).then(() => { done++; set(0.05 + 0.85 * done / list.length); })));
    try { for (const k of await caches.keys()) if (k.startsWith('jj-')) await caches.delete(k); } catch (e) { /* no cache API */ }
    try { const r = await navigator.serviceWorker.getRegistration(ROOT); if (r) await r.update(); } catch (e) { /* none */ }
    set(1, '100%');
    msg.textContent = '✓ Update complete!';
    sessionStorage.setItem('kx-updated', v);
    setTimeout(() => location.reload(), 900);
  }

  let ptsNo = 0;
  const sign = n => { if (!ptsBtn) return; ptsBtn.classList.toggle('pos', n > 0); ptsBtn.classList.toggle('neg', n < 0); };   // + or − today
  async function refreshPoints() {
    if (!KX.session() || !ptsN) return;
    const n = ++ptsNo, st = await KX.status();
    if (!st || n !== ptsNo) return;      // a newer answer is on its way
    sign(st.today); countTo(ptsN, lastPts, st.today); countTo(totN, lastTot, st.total);
    if (lastPts != null && st.today > lastPts && !flying) bump(ptsBtn);
    lastPts = st.today; lastTot = st.total; lastStreak = st.streak || 0;
    totBtn.classList.toggle('neg', st.total < 0);
    lastProg = st; paintProg(st); paintSum(st); paintRule(st);
    stkN.textContent = String(lastStreak); stkBtn.classList.toggle('on', lastStreak > 0);
    stkBtn.title = `Streak: ${lastStreak} day${lastStreak === 1 ? '' : 's'} in a row with 40+ points` + (st.streak_today ? ' (today counts already!)' : st.streak_need ? ` — ${Math.max(0, st.streak_need - (st.streak_pts || 0))} more points today to keep it going` : '');
  }
  /** 雅格: every app page says what is lost tonight when the app is not done, and how many points it has so far. */
  let ruleEl = null;
  function paintRule(st) {
    const s = KX.session(), here = location.pathname, g = new URLSearchParams(location.search).get('g');
    const app = s && s.kid.username === 'jacobgao' && KX.APPS.find(a => { const [f, q] = a.path.split('?'); return here.includes('/' + f.replace('index.html', '')) && (!q || q === 'g=' + g); });
    if (!bar || !app || KX.isOptional(app.id)) { if (ruleEl) { ruleEl.remove(); ruleEl = null; } return; }
    const a = st && (st.apps || []).find(x => x.app === app.id), pts = a ? a.points || 0 : null, need = KX.appNeed(app.id), user = s.kid.username;
    const rule = app.id === 'social' ? 'the session of this week not finished → −10' : app.id === 'jwrite' ? 'today’s piece not at 60 marks → −15' : app.id === 'jg2' && need === 25 ? 'under 20 points → −30 · 20 to 24 points → −15 · 25 or more → no deduction' : `under ${need} points today → ${String(KX.appMiss(app.id, undefined, user)).replace('-', '−')}`;
    const cap = KX.RULES.from1224.cap[app.id];
    if (!ruleEl || !ruleEl.isConnected) { ruleEl = mk('div', 'kxn-rule'); ruleEl.setAttribute('role', 'note'); }
    ruleEl.classList.toggle('ok', pts != null && pts >= need);
    ruleEl.replaceChildren(mk('b', '', pts != null && pts >= need ? '✓ Safe tonight' : '⚠️ Deduction at 23:59'), ` ${rule}${cap ? ` · most points a day: ${cap}` : ''}`);
    if (pts != null) ruleEl.append(' · ', mk('b', '', `so far today: ${pts}`));
    const after = sumEl && sumEl.isConnected ? sumEl : phone && phone.isConnected ? phone : bar; if (after.nextSibling !== ruleEl) after.after(ruleEl);
  }
  /** The app of this page (some apps share one page and differ in ?g=). */
  function curApp() { const g = new URLSearchParams(location.search).get('g'); return KX.APPS.find(a => { const [f, q] = a.path.split('?'); return location.pathname.includes('/' + f.replace('index.html', '')) && (!q || q === 'g=' + g); }) || null; }
  /** Strip under the top bar: the app in use now, today's points from Mum and Dad, and how yesterday went. */
  let sumEl = null;
  function paintSum(st) {
    if (!bar || !KX.session() || !st || !st.yesterday) { if (sumEl && !KX.session()) { sumEl.remove(); sumEl = null; } return; }
    if (!sumEl || !sumEl.isConnected) { sumEl = mk('div', 'kxn-sum'); sumEl.setAttribute('role', 'region'); sumEl.setAttribute('aria-label', "Today's parent points and yesterday's summary"); (phone && phone.isConnected ? phone : bar).after(sumEl); }
    const sg = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
    const chip = (icon, label, n, show0) => { if (!n && !show0) return null; const c = mk('span', 'kxs-c ' + (n > 0 ? 'pos' : n < 0 ? 'neg' : '')); c.append(mk('span', 'kxs-l', `${icon} ${label}`), ' ', mk('b', '', sg(n))); return c; };
    const pt = st.parent_today || {}, y = st.yesterday;
    // Lost = −2 for each app not done + points Parent took away (the breakdown is shown next to the total)
    const lostChip = yy => { const lost = yy.lost != null ? yy.lost : (yy.missed || 0) + (yy.deduct || 0); if (!lost) return null;
      const c = mk('span', 'kxs-c neg lost'); c.append(mk('span', 'kxs-l', '📉 lost'), ' ', mk('b', '', sg(lost)));
      const parts = [yy.missed ? `not done ${sg(yy.missed)}` : '', yy.deduct ? `Parent ${sg(yy.deduct)}` : ''].filter(Boolean).join(' · ');
      if (parts) c.appendChild(mk('small', '', ` (${parts})`)); c.title = 'Points lost yesterday: points for each app not done, plus points Parent took away'; return c; };
    sumEl.classList.toggle('trainer', trainer());
    const inner = mk('div', 'kxn-sum-in');
    const today = mk('div', 'grp kxn-td'); today.appendChild(mk('span', 'kxs-t', 'Today from Parent:'));
    const tc = [chip('🎁', 'added', pt.reward || 0), chip('➖', 'deducted', pt.deduct || 0), chip('💵', 'spent', pt.redeem || 0)].filter(Boolean);
    if (tc.length) tc.forEach(c => today.appendChild(c)); else today.appendChild(mk('span', 'kxs-c', 'nothing yet'));
    const yd = mk('div', 'grp kxn-yd'); yd.appendChild(mk('span', 'kxs-t', 'Yesterday:'));
    const ring = mk('span', 'kxs-c kxs-r'), cells = mk('div', 'kxs-g'); ring.append(KX.donut(y.pct || 0, { size: 18, stroke: 3.5, label: `Yesterday ${y.pct}% of apps done` }), ' ', mk('b', '', `${y.pct || 0}%`), ` (${y.done}/${y.total} apps)`);
    yd.appendChild(ring);
    [chip('⭐', 'apps', y.app_points || 0, true), chip('🌟', 'bonus', y.bonus || 0), chip('🎁', 'Parent', y.reward || 0),
     lostChip(y), chip('💵', 'spent', y.redeem || 0)]
      .filter(Boolean).forEach(c => cells.appendChild(c)); yd.appendChild(cells);
    const net = mk('span', 'kxs-c kxs-n ' + (y.net >= 0 ? 'pos' : 'neg')); net.append('= ', mk('b', '', sg(y.net || 0))); yd.appendChild(net);
    const more = mk('button', '', 'Details ›'); more.type = 'button'; more.onclick = () => openHistory({ mode: 'day' }); yd.appendChild(more);
    const cur = curApp(), bro = sumEl.querySelector('.kxn-bro');
    if (cur) { const g = mk('div', 'grp kxn-cur'); g.append(mk('span', 'kxs-t', 'Now:'), mk('b', '', `${cur.emoji ? cur.emoji + ' ' : ''}${(cur.names && cur.names[KX.session().kid.username]) || APP_EN[cur.id] || cur.name}`)); inner.append(g); const c = window.KXLevel && KXLevel.chip(cur.id); if (c) g.append(c); }
    { const c = window.KXMust && KXMust.chip(); if (c) inner.append(c); }
    if (bro) inner.append(bro);
    inner.append(today, yd);
    const was = sumEl.offsetHeight; sumEl.replaceChildren(inner); if (sumEl.offsetHeight !== was) dispatchEvent(new Event('resize'));
  }

  /** Jacob and Joshua: the small bar to the next level of the app that is open (common/levelup.js). */
  function levelChip() { const g = sumEl && sumEl.querySelector('.kxn-cur'), cur = curApp(); if (!g || !cur || !window.KXLevel) return; const o = g.querySelector('.kxlv-c'), c = KXLevel.chip(cur.id); if (o) o.remove(); if (c) g.append(c); }

  /** Today's progress ring: share of today's apps that are fully done (finished apps left out). */
  function paintProg(st) {
    if (!progBtn) return;
    const p = st && st.apps ? KX.progressOf(st.apps) : null;
    progBtn.replaceChildren(KX.donut(p ? p.pct : 0, { size: 30, stroke: 4, label: p ? `${p.pct}% of today's apps done` : 'Today’s apps' }),
      mk('span', 'n', p ? `${p.pct}%` : '–'), mk('span', 'l', p ? `${p.done}/${p.total} apps` : 'apps'));
    const lab = p ? `Today’s apps: ${p.done} of ${p.total} fully done (${p.pct}%)` : 'Today’s apps';
    progBtn.title = lab; progBtn.setAttribute('aria-label', lab + ' — open details');
    progBtn.classList.toggle('full', !!p && p.total > 0 && p.done === p.total);
  }
  function bump(el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** Animate a number from its old value to the new one. */
  function countTo(el, from, to) {
    if (!el) return;
    if (from == null || from === to || reduced()) { el.textContent = String(to); return; }
    const t0 = performance.now(), dur = Math.min(1200, 300 + Math.abs(to - from) * 40);
    const tick = now => { const f = Math.min(1, (now - t0) / dur); const e = 1 - Math.pow(1 - f, 3); el.textContent = String(Math.round(from + (to - from) * e)); if (f < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  /** A star (+points) flies from the middle of the screen to today's points; then today and total count up. */
  function flyStar(points) {
    if (!ptsBtn || !points) return;
    const go = () => {
      // the top bar may be scrolled away or covered (a game screen, a dialog): then a floating score shows the star landing
      const rb = ptsBtn.getBoundingClientRect();
      const hit = rb.width && rb.bottom > 4 && rb.top < innerHeight ? document.elementFromPoint(rb.left + rb.width / 2, rb.top + rb.height / 2) : null;
      const float = !(hit && ptsBtn.contains(hit)) ? floatScore() : null;
      const to = (float ? float.el : ptsBtn).getBoundingClientRect();
      const T = trainer();
      const star = T ? mk('div', 'kxn-orb') : mk('div', 'kxn-star');
      if (T) { star.innerHTML = ORB_SVG; star.appendChild(mk('b', '', `+${points} XP`)); }
      else { star.textContent = '⭐'; star.appendChild(mk('small', '', `+${points}`)); }
      document.body.appendChild(star);
      let trail = null;
      if (T && !reduced()) trail = setInterval(() => {     // spark trail behind the orb
        const r = star.getBoundingClientRect(); if (!r.width) return;
        const sp = mk('i', 'kxn-spark'); sp.style.left = `${r.left + 22 + (Math.random() * 16 - 8)}px`; sp.style.top = `${r.top + 22 + (Math.random() * 16 - 8)}px`;
        sp.style.background = SPARK[Math.floor(Math.random() * SPARK.length)]; document.body.appendChild(sp);
        sp.animate([{ transform: 'scale(1)', opacity: .95 }, { transform: `translate(${Math.random() * 30 - 15}px,${Math.random() * 30 - 5}px) scale(0)`, opacity: 0 }], { duration: 600, easing: 'ease-out' }).onfinish = () => sp.remove();
      }, 35);
      const sx = innerWidth / 2 - 30, sy = innerHeight / 2 - 20, ex = to.left + 8, ey = to.top + 6;
      flying++;
      const done = () => {
        if (trail) clearInterval(trail);
        if (T && !reduced()) burst(to.left + 10, to.top + 10);
        star.remove(); flying = Math.max(0, flying - 1);
        const t = (lastPts || 0) + points, tt = (lastTot || 0) + points;
        if (float) { countTo(float.n, lastPts || 0, t); bump(float.el); float.hide(); }
        sign(t); countTo(ptsN, lastPts, t); countTo(totN, lastTot, tt); lastPts = t; lastTot = tt; bump(ptsBtn); bump(totBtn);
        totBtn.classList.toggle('neg', tt < 0);
        setTimeout(refreshPoints, 1500);
      };
      if (reduced() || !star.animate) { done(); return; }
      if (T) {   // charge up in the middle, then dash to the score in an arc
        const a2 = star.animate([
          { transform: `translate(${sx}px,${sy}px) scale(.2)`, opacity: 0 },
          { transform: `translate(${sx}px,${sy}px) scale(1.5)`, opacity: 1, offset: .22 },
          { transform: `translate(${sx}px,${sy}px) scale(1.15)`, opacity: 1, offset: .38 },
          { transform: `translate(${(sx + ex) / 2 + 80}px,${Math.min(sy, ey) - 90}px) scale(.95)`, opacity: 1, offset: .7 },
          { transform: `translate(${ex - 12}px,${ey - 12}px) scale(.45)`, opacity: .95 },
        ], { duration: 1500, easing: 'cubic-bezier(.55,.05,.35,1)' });
        a2.onfinish = done;
        return;
      }
      const a = star.animate([
        { transform: `translate(${sx}px,${sy}px) scale(.4)`, opacity: 0 },
        { transform: `translate(${sx}px,${sy - 40}px) scale(1.6)`, opacity: 1, offset: .25 },
        { transform: `translate(${(sx + ex) / 2}px,${Math.min(sy, ey) - 60}px) scale(1.2) rotate(180deg)`, opacity: 1, offset: .65 },
        { transform: `translate(${ex}px,${ey}px) scale(.5) rotate(360deg)`, opacity: .9 },
      ], { duration: 1300, easing: 'cubic-bezier(.45,.05,.4,1)' });
      a.onfinish = done;
    };
    if (lastPts == null) refreshPoints().then(go); else go();
  }

  /* 雅格's energy orb (original design): a glowing core with a spinning ring; a ring burst where it lands. */
  const SPARK = ['#00d1ff', '#9b5cff', '#ff3d7f', '#ffd23f', '#ffffff'];
  const ORB_SVG = `<svg viewBox="0 0 64 64" aria-hidden="true"><defs>
    <radialGradient id="kxo" cx=".38" cy=".32"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#9ef3ff"/><stop offset=".7" stop-color="#00a8ff"/><stop offset="1" stop-color="#5b2bd6"/></radialGradient>
    <linearGradient id="kxr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#00d1ff"/><stop offset=".5" stop-color="#9b5cff"/><stop offset="1" stop-color="#ff3d7f"/></linearGradient></defs>
    <circle cx="32" cy="32" r="30" fill="none" stroke="url(#kxr)" stroke-width="2.5" stroke-dasharray="10 6"/>
    <circle cx="32" cy="32" r="21" fill="url(#kxo)"/>
    <path d="M32 18 L36 29 L47 32 L36 35 L32 46 L28 35 L17 32 L28 29 Z" fill="#fff" opacity=".9"/></svg>`;
  function burst(x, y) {
    const ring = mk('i', 'kxn-burst'); ring.style.left = `${x}px`; ring.style.top = `${y}px`; document.body.appendChild(ring);
    ring.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(2.6)', opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => ring.remove();
    for (let i = 0; i < 14; i++) {
      const sp = mk('i', 'kxn-spark'); sp.style.left = `${x}px`; sp.style.top = `${y}px`; sp.style.background = SPARK[i % SPARK.length]; document.body.appendChild(sp);
      const ang = i / 14 * Math.PI * 2, d = 34 + Math.random() * 26;
      sp.animate([{ transform: 'translate(0,0) scale(1.2)', opacity: 1 }, { transform: `translate(${Math.cos(ang) * d}px,${Math.sin(ang) * d}px) scale(0)`, opacity: 0 }], { duration: 700, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => sp.remove();
    }
  }

  /** A small fixed "⭐ today" score at the top right, shown only while a star lands and the top bar is out of sight. */
  let floatEl = null, floatT = null;
  function floatScore() {
    if (!floatEl) {
      floatEl = mk('div', 'kxn-float'); floatEl.setAttribute('aria-hidden', 'true');
      const n = mk('span', 'n', String(lastPts || 0)); floatEl.append('⭐', n, mk('span', 'l', 'Today'));
      floatEl._n = n; document.body.appendChild(floatEl);
    }
    clearTimeout(floatT);
    floatEl._n.textContent = String(lastPts || 0);
    floatEl.classList.add('on');
    return { el: floatEl, n: floatEl._n, hide: () => { clearTimeout(floatT); floatT = setTimeout(() => floatEl && floatEl.classList.remove('on'), 2200); } };
  }

  /* ---------- no-phone reminder (雅格) ---------- */
  const mins = hm => { const [h, m] = hm.split(':').map(Number); return h * 60 + m; };
  const ampm = hm => { const [h, m] = hm.split(':').map(Number); return `${(h % 12) || 12}:${pad(m)} ${h < 12 ? 'am' : 'pm'}`; };
  /** Daddy tests this app with a child's account: always say whose it is, and the way out. */
  function paintTry() {
    if (document.querySelector('.kxn-try')) return; const t = mk('div', 'kxn-try'), k = KX.TRY.kid, b = mk('button', '', '退出测试'); t.lang = 'zh'; t.setAttribute('role', 'note'); b.type = 'button'; b.onclick = () => leave(() => KX.tryStop());
    t.append(mk('b', '', `测试中：${k.chinese_name || k.display_name}的账号`), mk('span', '', '得分和进度都不会保存'), b); bar.after(t);
  }
  function paintPhone() {
    if (KX.TRY) return paintTry();
    const s = KX.session(); const slots = s && KX.NO_PHONE && KX.NO_PHONE[s.kid.username];
    if (!slots) { if (phone) { phone.remove(); phone = null; } return; }
    if (!phone) { phone = mk('div', 'kxn-phone'); phone.setAttribute('role', 'note'); bar.after(phone); }
    const d = new Date(), now = d.getHours() * 60 + d.getMinutes();
    const cur = slots.find(([a, b]) => mins(a) <= mins(b) ? now >= mins(a) && now < mins(b) : now >= mins(a) || now < mins(b));
    phone.classList.toggle('now', !!cur); phone.classList.toggle('trainer', trainer());
    phone.textContent = cur ? `📵 NO PHONE TIME now — until ${ampm(cur[1])}. Please hand in your phone.`
      : `📵 Daily NO PHONE time: ${slots.map(([a, b]) => `${ampm(a)} – ${ampm(b)}`).join(' and ')}`;
  }

  /* ---------- points history ---------- */
  function describe(r) {
    { const w = r.detail || {}; if (w.wait5) return [describe({ ...r, detail: { ...w, wait5: 0 } }), `${w.wait5} points, only when all 5 parts are finished that day`].filter(Boolean).join(' · '); }
    const d = r.detail || {}; if (d.held || d.nopay) return [describe({ ...r, detail: { ...d, held: 0, nopay: 0 } }), d.held ? `${d.held} points wait` : 'no points: important tasks first'].filter(Boolean).join(' · ');
    if (r.app === 'pinyin') {
      const pct = r.total ? Math.round(r.correct / r.total * 100) : 0;
      return `做对 ${r.correct}/${r.total} 题 (${pct}%)` + (d.wrong && d.wrong.length ? ` · 要再练:${d.wrong.slice(0, 6).join(' ')}` : '');
    }
    if (r.app === 'rightbrain') return [KX.EN ? 'Game done' : '完成游戏', d.game, d.summary].filter(Boolean).join(' · ');
    if (r.app === 'reading') return [d.stepName, d.title && `“${d.title}”`, d.date].filter(Boolean).join(' · ');
    if (r.app === 'engstar') return [{ lesson: 'Lesson', review: 'Mixed review', fix: 'Find and fix', all: 'Everything finished', test: 'Weekly revision test', writing: 'Writing' }[d.step], !['review', 'test', 'fix', 'all'].includes(d.step) && d.title, d.writing && { read: 'read the models', write: 'first version', rewrite: 'rewritten' }[d.writing], r.total ? `${r.correct}/${r.total} right first time` : '', d.rating].filter(Boolean).join(' · ');
    if (r.app === 'jwrite') return [d.title && `“${d.title}”`, `${d.score}/100`, d.first !== d.score ? `first version ${d.first}` : '', d.versions ? `${d.versions} versions` : ''].filter(Boolean).join(' · ');
    if (r.app === 'jg2') return d.summary || '';
    if (r.app === 'kmgeo') return d.summary || '';
    if (r.app === 'babastory' || r.app === 'jlibrary' || r.app === 'horrible') return d.summary || '';
    if (r.app === 'joshcomp') return [d.stepName, d.title && `“${d.title}”`, d.tries > 1 ? `${d.tries} tries` : '', d.date].filter(Boolean).join(' · ');
    if (r.app === 'kmexam') return d.summary || '';
    if (r.app === 'typing' || r.app === 'cnwrite' || r.app === 'huawen' || r.app === 'abacus' || r.app === 'patience' || r.app === 'social' || r.app === 'cube' || r.app === 'doudizhu') return d.summary || '';
    if (r.app === 'chess') return `${d.title || ''}${d.result ? ', ' + d.result : r.total > 1 ? ` · ${r.correct}/${r.total}` : ''}`;
    if (r.app === 'gridteen' || r.app === 'dropkid' || r.app === 'beatleap') return d.summary || '';
    if (r.app === 'bible' || r.app === 'jbible') return [d.stepName, r.app === 'jbible' && d.title, d.ref].filter(Boolean).join(' · ');
    if (r.app === 'mathmine') return [d.mission, d.skill, d.avg ? `avg ${d.avg} s` : ''].filter(Boolean).join(' · ');
    if (r.app === 'rbteen') return [d.game, d.level ? `Level ${d.level}` : '', d.summary].filter(Boolean).join(' · ');
    if (r.app === 'jcomp') return [d.stepName, d.title && `“${d.title}”`, d.tries > 1 ? `${d.tries} tries` : '', d.date].filter(Boolean).join(' · ');
    if (r.app === 'cnreading') return [d.stepName, d.title && `《${d.title}》`, d.tries > 1 ? `做了 ${d.tries} 次` : '', d.date].filter(Boolean).join(' · ');
    return '';
  }

  function loadTx() {
    if (window.KXTx) return Promise.resolve();
    return new Promise((ok, bad) => { const sc = mk('script'); sc.src = ROOT + 'common/tx.js?v=' + WEB_VER; sc.onload = ok; sc.onerror = bad; document.head.appendChild(sc); });
  }
  async function openHistory(opts = {}) {
    const s = KX.session(); if (!s) return;
    const wrap = mk('div', 'kxp'); wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-label', 'Points and transactions');
    const card = mk('div', 'kxp-card'); wrap.appendChild(card);
    const hd = mk('div', 'kxp-hd');
    const top = mk('div', 'kxp-top'); top.appendChild(mk('h2', '', '⭐ Points & Transactions'));
    const close = mk('button', '', '✕'); close.type = 'button'; close.setAttribute('aria-label', 'Close'); top.appendChild(close);
    hd.appendChild(top);
    top.firstChild.append(mk('span', 'kxp-who', ` ${kidName(s.kid)}`));
    const stats = mk('div', 'kxp-st'); hd.appendChild(stats);
    /* the records are what the children look for: the points of each app open with a tap */
    const apps = mk('div', 'kxp-apps'), per = mk('details', 'kxp-rules'); per.append(mk('summary', '', '⭐ Points in each app today'), apps); hd.appendChild(per);
    const rules = mk('details', 'kxp-rules'); rules.open = !!opts.rules;
    rules.appendChild(mk('summary', '', '📜 How points, Star Days and streaks work'));
    const ul = mk('ul'); KX.RULES.text.forEach(t => ul.appendChild(mk('li', '', t))); rules.appendChild(ul);
    hd.appendChild(rules);
    card.appendChild(hd);
    const list = mk('div', 'kxp-list'); card.appendChild(list);
    document.body.appendChild(wrap);
    const lastFocus = document.activeElement;
    close.focus();
    const shut = () => { wrap.remove(); document.removeEventListener('keydown', onKey); lastFocus && lastFocus.focus && lastFocus.focus(); };
    const onKey = e => { if (e.key === 'Escape') shut(); };
    document.addEventListener('keydown', onKey);
    close.onclick = shut;
    wrap.addEventListener('click', e => { if (e.target === wrap) shut(); });

    function paintStatus(st) {
      if (!st) return;
      const cell = (l, v, neg) => { const d = mk('div'); d.append(mk('small', '', l), mk('b', neg ? 'neg' : '', v)); return d; };
      stats.replaceChildren(cell('Today', String(st.today), st.today < 0), cell('Total', String(st.total), st.total < 0),
        cell('🔥 Streak', `${st.streak || 0}`), cell('📔 Journal', `${st.journal_streak || 0}`));
      apps.replaceChildren();
      (st.apps || []).forEach(a => {
        const app = KX.appById(a.app); const nm = app ? `${app.emoji} ${(app.names && app.names[((KX.session() || {}).kid || {}).username]) || APP_EN[a.app] || app.name}` : a.app;
        if (a.done) { apps.appendChild(mk('span', 'fin', `${nm} 🏁 finished`)); return; }
        const mx = KX.dailyMax(a.app, s.kid.settings);
        if (a.optional) { apps.appendChild(mk('span', a.points ? 'ok' : '', `${nm} ${a.points}/${mx} · ${KX.isScheduled(a.app) ? 'scheduled' : 'bonus'}`)); return; }
        apps.appendChild(mk('span', KX.isComplete(a) ? 'ok' : a.points === 0 ? 'zero' : '', `${nm} ${a.points}/${mx}${KX.isComplete(a) ? ' ✓' : ''}`));
      });
      const need = st.star_need, have = st.star_have || 0;
      apps.appendChild(mk('span', st.today_star ? 'ok' : 'goal', st.today_star ? `🌟 Today is a Star Day! (${have} apps with 4+)`
        : need ? `🌟 Star Day: ${have} of ${need} apps with 4+ points — ${need - have} more to go (+20)` : '🌟 4+ points in most apps = Star Day (+20)'));
    }
    try { await loadTx(); } catch (e) { list.appendChild(mk('div', 'kxp-empty', 'Could not load — check the internet connection.')); return; }
    KXTx.mount(list, { mode: opts.mode || 'day', load: (from, to) => KX.transactions(from, to), onLoaded: res => paintStatus(res && res.status) });
  }

  // Installable web app: register the service worker (https or localhost only; not inside the Mac app).
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => navigator.serviceWorker.register(ROOT + 'sw.js', { scope: ROOT }).catch(() => {}));
  }

  const KXNav = { inviteSignal: () => { if (ringRc) ringRc.send({ t: 'invite' }); }, sum: () => { if (lastProg) paintSum(KX.cachedStatus() || lastProg); }, playSync, playPost, chatPull, chatSignal, render, refreshPoints, openHistory, flyStar, guard: null, HOME };
  window.KXNav = KXNav;
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
