'use strict';
/* The Christian year for the two Bible apps and their cards on the home page: on a feast day the look changes by itself
 * (Singapore date), and the day after it is back to normal. Easter and the days that hang on it are worked out for every year.
 * To look at a day before it comes: add ?feast=2027-03-28 to the address. */
window.KXFeast = (function () {
  const key = d => d.toISOString().slice(0, 10), at = k => new Date(k + 'T00:00:00Z'), plus = (d, n) => new Date(+d + n * 864e5);
  function easter(y) {   // Western churches
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4,
      l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
    return new Date(Date.UTC(y, Math.floor(n / 31) - 1, n % 31 + 1));
  }
  // look: [name, greeting, line, sky top, sky middle, sky low, page, brand, brand dark, brand light, accent, quiet?]
  const F = {
    advent: ['Advent Sunday', 'Come, Lord Jesus', 'We get ready to celebrate the coming of Jesus.', '#1d1440', '#3d2a75', '#7c5aa6', '#f6f3fb', '#5b3f97', '#3d2a6d', '#ece5f8', '#f3c65f'],
    christmaseve: ['Christmas Eve', 'A holy night', 'Tonight we wait for the birth of Jesus.', '#07152f', '#15355f', '#3d6a8f', '#f3f6f8', '#1f6a4c', '#124731', '#e2f1e9', '#ffd977'],
    christmas: ['Christmas Day', 'Merry Christmas!', 'Today we remember and celebrate the birth of our Lord Jesus Christ.', '#07152f', '#15355f', '#4b7a98', '#f5f8f4', '#1f6a4c', '#124731', '#e2f1e9', '#ffd977'],
    epiphany: ['Epiphany', 'They followed the star', 'The wise men came to worship Jesus, the King.', '#1a1147', '#43307f', '#b87f5c', '#fbf7ee', '#8a5a14', '#5f3c08', '#f8ecd2', '#ffd45e'],
    ash: ['Ash Wednesday', 'Turn back to God', 'We say sorry to God and begin to get ready for Easter.', '#2b2833', '#4b4457', '#827789', '#f4f2f5', '#5a4a6b', '#3d3249', '#ebe6ef', '#c9bcd3', 1],
    palm: ['Palm Sunday', 'Hosanna!', 'Jesus rode into Jerusalem and the people welcomed him as King.', '#2c86b5', '#7cc0d2', '#f5dfa0', '#f6faf0', '#3d7a2b', '#28551b', '#e5f2dc', '#ffe48a'],
    maundy: ['Maundy Thursday', 'Love one another', 'We remember the last supper, and how Jesus washed his friends’ feet.', '#1c1210', '#4a2a1d', '#8d5733', '#faf5ef', '#7d4524', '#562d15', '#f5e7da', '#f0c27a', 1],
    goodfriday: ['Good Friday', 'He gave his life for us', 'We remember quietly that Jesus died on the cross for our sins.', '#0e0c10', '#2a1a20', '#5e2a2e', '#f1efee', '#6b2530', '#47161e', '#f1e2e3', '#f6d9cf', 1],
    saturday: ['Holy Saturday', 'A day of waiting', 'Jesus was laid in the tomb. We wait with hope.', '#0f1520', '#26324a', '#59657d', '#f2f3f6', '#40506f', '#29364f', '#e4e8f0', '#b8c4da', 1],
    easter: ['Easter Sunday', 'He is risen!', 'Jesus is alive! Today we celebrate with great joy.', '#5aa9dd', '#ffd79a', '#fff2c4', '#fffaf0', '#c0701a', '#8b4c0a', '#fff0d6', '#fff6cf'],
    ascension: ['Ascension Day', 'Jesus is King', 'Jesus went up to heaven, and he is with us always.', '#3b7fc4', '#8fc3ea', '#fdf3d3', '#f4f9fd', '#2f6ea8', '#1e4a75', '#e1eefa', '#fff0b8'],
    pentecost: ['Pentecost', 'Come, Holy Spirit', 'God sent the Holy Spirit to live in all who follow Jesus.', '#7a1616', '#c8401f', '#f6a540', '#fff7f0', '#b8371a', '#7f210c', '#fde6dc', '#ffe08a'],
  };
  function idOf(k) {
    const d = at(k), y = d.getUTCFullYear(), md = k.slice(5), n = Math.round((d - easter(y)) / 864e5);
    const e = { '-46': 'ash', '-7': 'palm', '-3': 'maundy', '-2': 'goodfriday', '-1': 'saturday', 0: 'easter', 39: 'ascension', 49: 'pentecost' }[n]; if (e) return e;
    if (md === '12-24') return 'christmaseve'; if (md === '12-25') return 'christmas'; if (md === '01-06') return 'epiphany';
    if (d.getUTCDay() === 0 && md >= '11-27' && md <= '12-24') return 'advent';
    return null;
  }
  const of = k => { const id = idOf(k); if (!id) return null; const f = F[id]; return { id, date: k, name: f[0], greet: f[1], line: f[2], c: f.slice(3, 11), quiet: !!f[11] }; };

  /* ---- the pictures: 1200 × 300, the main thing stands between x = 780 and 1160 ---- */
  const cross = (x, y, h, c, w = h / 8) => `<path d="M${x - w / 2} ${y - h}h${w}v${h}h${-w}zM${x - h * .3} ${y - h * .74}h${h * .6}v${w}h${-h * .6}z" fill="${c}"/>`;
  const star = (x, y, r, c, long = 1) => `<path d="M${x} ${y - r}l${r * .16} ${r * .84} ${r * .84} ${r * .16} ${-r * .84} ${r * .16} ${-r * .16} ${r * .84 * long} ${-r * .16} ${-r * .84 * long} ${-r * .84} ${-r * .16} ${r * .84} ${-r * .16}z" fill="${c}"/>`;
  const sky = seed => { let s = '', a = seed; const r = () => (a = (a * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 70; i++) s += `<circle cx="${(r() * 1200).toFixed(0)}" cy="${(r() * 190).toFixed(0)}" r="${(.6 + r() * 1.5).toFixed(1)}" fill="#fff" opacity="${(.25 + r() * .6).toFixed(2)}"${i % 6 ? '' : ' class="tw"'}/>`; return s; };
  const hills = (a, b) => `<path d="M0 232C180 190 330 214 520 222S860 176 1200 214V300H0Z" fill="${a}"/><path d="M0 262C240 232 420 262 640 256S980 226 1200 250V300H0Z" fill="${b}"/>`;
  const town = c => [[30, 34, 40], [74, 26, 56], [104, 40, 34], [150, 30, 48], [560, 34, 30], [598, 26, 44], [628, 38, 28]].map(([x, w, h]) => `<path d="M${x} ${236 - h}h${w}v${h + 20}h${-w}z" fill="${c}"/><path d="M${x + w / 2 - 3} ${246 - h}h6v8h-6z" fill="#ffd977" opacity=".8"/>`).join('');
  const glow = (x, y, r, c, o = .8) => `<radialGradient id="G${x}${y}"><stop stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><circle cx="${x}" cy="${y}" r="${r}" fill="url(#G${x}${y})"/>`;
  const tomb = open => `<path d="M800 262C806 170 870 128 960 130s160 48 168 132Z" fill="${open ? '#8d7a63' : '#38435a'}"/><path d="M800 262C806 170 870 128 960 130c-60 14-104 60-110 132Z" fill="#000" opacity=".12"/><path d="M905 262v-44a47 47 0 0 1 94 0v44z" fill="${open ? '#fff3c2' : '#1d2536'}"/>${open ? glow(952, 226, 90, '#fff6cf', .95) + '<circle cx="1052" cy="222" r="42" fill="#6f5f4b"/><circle cx="1046" cy="217" r="32" fill="#7f6d57"/>' : '<circle cx="952" cy="220" r="52" fill="#4a5670"/><circle cx="945" cy="213" r="40" fill="#56637f"/>'}`;
  const lily = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 60C-2 30 0 20 0 4" stroke="#4d8a3a" stroke-width="4" fill="none"/><path d="M0 46c-16-4-22-16-24-26 12 4 22 12 24 26zM0 38c14-4 20-14 22-24-12 4-20 12-22 24z" fill="#5c9c46"/><path d="M0 8C-16 4-20-10-18-22c6 2 10 6 12 10C-6-18-4-24 0-30c4 6 6 12 6 18 2-4 6-8 12-10C20-10 16 4 0 8z" fill="#fff" stroke="#f0dfc0"/><path d="M0 2v-14" stroke="#f0b52e" stroke-width="3"/></g>`;
  const frond = (x, y, r, s, c) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0C10-60 6-120-10-190" stroke="${c}" stroke-width="5" fill="none"/>${[...Array(11)].map((_, i) => { const yy = -20 - i * 15, l = 62 - Math.abs(i - 4) * 5; return `<path d="M${5 - i * .9} ${yy}q${l * .6}-22 ${l}-4q${-l * .5} 2 ${-l} 14zM${5 - i * .9} ${yy}q${-l * .6}-22 ${-l}-4q${l * .5} 2 ${l} 14z" fill="${c}"/>`; }).join('')}</g>`;
  const flame = (x, y, s, c1 = '#ffd45e', c2 = '#fff3c4') => `<g transform="translate(${x} ${y}) scale(${s})"><path class="fl" d="M0 0C-16-8-16-26-4-44c0 10 6 12 8 4C14-28 16-8 0 0z" fill="${c1}"/><path d="M0-2c-8-4-8-14-2-22 2 6 4 6 5 2 5 8 5 16-3 20z" fill="${c2}"/></g>`;
  const cloud = (x, y, s, o) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity="${o}"><circle r="34"/><circle cx="42" cy="8" r="28"/><circle cx="-42" cy="10" r="26"/><circle cx="78" cy="18" r="18"/><path d="M-66 14H94v20H-66z" /></g>`;
  const rays = (x, y, c, o) => `<g fill="${c}" opacity="${o}">${[...Array(13)].map((_, i) => { const a = Math.PI + i * Math.PI / 12; return `<path d="M${x} ${y}L${(x + 900 * Math.cos(a - .045)).toFixed(0)} ${(y + 900 * Math.sin(a - .045)).toFixed(0)}L${(x + 900 * Math.cos(a + .045)).toFixed(0)} ${(y + 900 * Math.sin(a + .045)).toFixed(0)}z"/>`; }).join('')}</g>`;
  const stable = `${glow(965, 214, 130, '#ffcf6b', .75)}<path d="M868 262v-62h14v62zM1048 262v-62h14v62z" fill="#5b3a1f"/><path d="M846 206L965 142l119 64-7 12-112-60-112 60z" fill="#7a4e29"/><path d="M940 236h50l-8 24h-34z" fill="#8a5a30"/><path d="M936 262l14-20M994 262l-14-20" stroke="#6b4423" stroke-width="5"/><path d="M936 236q29-18 58 0z" fill="#f4d58a"/><ellipse cx="965" cy="229" rx="17" ry="7" fill="#fffdf4"/><circle cx="953" cy="227" r="6" fill="#e9b98d"/>
    <path d="M900 262c0-34 6-46 16-46s15 12 17 46z" fill="#2f6fae"/><circle cx="917" cy="210" r="8" fill="#e9b98d"/><path d="M907 212c0-16 20-16 20 0l3 14h-26z" fill="#2f6fae"/><circle cx="917" cy="212" r="6.500" fill="#e9b98d"/><path d="M998 262c2-40 8-54 18-54s18 14 20 54z" fill="#8b5a35"/><circle cx="1016" cy="202" r="8.500" fill="#d9a479"/><path d="M1007 203q9 20 18 0l-2 12q-7 8-14 0z" fill="#4a2f1b"/><path d="M1044 262V190" stroke="#4a2f1b" stroke-width="3"/>`;
  const sheep = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 8v9M9 8v9" stroke="#2c2a33" stroke-width="3"/><ellipse rx="16" ry="11" fill="#f5f1e6"/><circle cx="-16" cy="-4" r="6" fill="#2c2a33"/></g>`;
  const ART = {
    christmas: () => sky(7) + '<path class="beam" d="M965 58L905 262h120z" fill="#ffe9a8" opacity=".22"/>' + hills('#1c3b45', '#12302f') + town('#0f2836') + glow(965, 58, 90, '#fff2c0', .8) + '<g class="tw">' + star(965, 58, 40, '#fff6d6', 1.9) + '</g>' + stable + sheep(790, 258) + sheep(826, 268, .8) + sheep(1120, 262, .9),
    epiphany: () => sky(11) + hills('#5a3f63', '#3a2850') + glow(965, 60, 80, '#fff2c0') + star(965, 60, 42, '#fff6d6', 1.6) + [[860, 214, '#e8a93a'], [965, 200, '#f6c851'], [1070, 214, '#dd9430']].map(([x, y, c]) => `<path d="M${x - 40} ${y + 34}l-8-50 26 24 22-38 22 38 26-24-8 50z" fill="${c}"/><path d="M${x - 40} ${y + 38}h80v10h-80z" fill="${c}"/><circle cx="${x}" cy="${y + 22}" r="6" fill="#b3262e"/><circle cx="${x - 22}" cy="${y + 24}" r="4" fill="#2f6fae"/><circle cx="${x + 22}" cy="${y + 24}" r="4" fill="#2f8f4e"/>`).join(''),
    advent: n => sky(3) + `<ellipse cx="965" cy="262" rx="170" ry="26" fill="#2f5e3a"/><ellipse cx="965" cy="256" rx="150" ry="18" fill="#3f7a4a"/>` + [0, 1, 2, 3].map(i => { const x = 860 + i * 70, on = i < n; return (on ? glow(x, 132, 60, '#ffd45e', .7) : '') + `<path d="M${x - 13} 158h26v94h-26z" fill="${i === 2 ? '#d98aa8' : '#7a56b8'}"/><path d="M${x} 158v-9" stroke="#222" stroke-width="2"/>` + (on ? flame(x, 150, .8) : ''); }).join(''),
    ash: () => hills('#575063', '#3f394a') + glow(965, 150, 170, '#d9cfe0', .25) + cross(965, 246, 190, '#1d1a22', 26),
    palm: () => glow(965, 70, 150, '#fff6cf', .9) + '<circle cx="965" cy="70" r="34" fill="#fffbe6"/>' + hills('#c9b777', '#a8954f') + '<path d="M880 300C920 260 950 230 958 214h16c10 20 50 50 100 86z" fill="#e8d9a4"/>' + frond(820, 300, 24, 1, '#2f7a34') + frond(1110, 300, -22, 1.05, '#2f7a34') + frond(760, 306, 6, .8, '#4c9a40') + frond(1165, 306, -6, .8, '#4c9a40'),
    maundy: () => glow(965, 150, 260, '#ffb65c', .45) + '<path d="M700 244h560v60H700z" fill="#3a2115"/><path d="M700 240h560v10H700z" fill="#6d4025"/><path d="M1012 152h72c0 40-14 56-30 60v18h18v10h-48v-10h18v-18c-16-4-30-20-30-60z" fill="#d9a441"/><ellipse cx="1048" cy="153" rx="36" ry="7" fill="#6b1420"/><ellipse cx="900" cy="222" rx="74" ry="26" fill="#c98744"/><ellipse cx="900" cy="214" rx="70" ry="22" fill="#dda05c"/><path d="M864 210l16 12M890 204l16 14M918 206l14 12" stroke="#a9682d" stroke-width="5" stroke-linecap="round"/>',
    goodfriday: () => glow(965, 130, 250, '#d98a72', .85) + '<path d="M560 300C720 250 820 214 965 206s280 40 420 94z" fill="#120c0f"/>' + cross(965, 214, 160, '#120c0f', 15) + cross(866, 230, 104, '#1a1115', 10) + cross(1064, 230, 104, '#1a1115', 10),
    saturday: () => sky(21) + hills('#26324a', '#1c2639') + tomb(false),
    easter: () => rays(952, 226, '#fff', .3) + hills('#a9c47a', '#7ba653') + tomb(true) + cross(728, 206, 44, '#7d6238', 5) + cross(700, 210, 32, '#7d6238', 4) + cross(756, 210, 32, '#7d6238', 4) + lily(824, 226, .9) + lily(862, 240, .7) + lily(1108, 224, .95) + lily(1146, 238, .75),
    ascension: () => rays(965, 330, '#fff', .28) + glow(965, 110, 170, '#fff6cf', .95) + cloud(840, 226, 1.3, .9) + cloud(1050, 240, 1.4, .95) + cloud(950, 262, 1.5, 1) + cloud(620, 90, .7, .5) + '<path d="M925 132l-8-44 24 20 24-34 24 34 24-20-8 44z" fill="#e8b23a"/><path d="M925 137h80v9h-80z" fill="#e8b23a"/>',
    pentecost: () => glow(965, 110, 210, '#fff0b8', .75) + '<g transform="translate(965 104)" fill="#fff"><path d="M-6 30C-26 22-34 6-30-10-60-4-96-22-112-54c34 6 62 4 84 16C-18-48-6-52 0-52s18 4 28 14c22-12 50-10 84-16C96-22 60-4 30-10 34 6 26 22 6 30l12 26H-18z"/><circle cy="-52" r="12"/></g>' + [820, 868, 916, 965, 1014, 1062, 1110].map((x, i) => flame(x, 282 - (i % 2) * 10, 1.35, '#ffb02e')).join(''),
  };
  ART.christmaseve = ART.christmas;
  let uid = 0;
  function art(f, box) {   // box: the part of the picture that is shown
    const id = 'kf' + (++uid), wk = 4 - Math.ceil((at(f.date.slice(0, 4) + '-12-24') - at(f.date)) / 864e5 / 7 - .999);
    return `<svg viewBox="${box}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${f.c[0]}"/><stop offset=".55" stop-color="${f.c[1]}"/><stop offset="1" stop-color="${f.c[2]}"/></linearGradient></defs><path d="M-600 -300h2400v900h-2400z" fill="url(#${id})"/>${ART[f.id](Math.max(1, Math.min(4, wk))).replace(/(id="|url\(#)G/g, `$1${id}G`)}</svg>`;
  }
  const CSS = `.kf-art{position:absolute;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none;z-index:0}.kf-art svg{width:100%;height:100%;display:block}
    @media (prefers-reduced-motion:no-preference){.kf-art .tw{animation:kftw 3.6s ease-in-out infinite alternate}.kf-art .fl{animation:kffl 1.6s ease-in-out infinite alternate}.kf-quiet .kf-art *{animation:none!important}}
    @keyframes kftw{from{opacity:.55}to{opacity:1}}@keyframes kffl{from{transform:scaleY(.94)}to{transform:scaleY(1.05)}}
    html.kf body{background:var(--kf-page)!important}
    html.kf{--brand:var(--kf-b);--brand-d:var(--kf-bd);--brand-l:var(--kf-bl)}
    html.kf .hero{position:relative;min-height:290px;border-radius:24px;padding:26px 28px;color:#fff;overflow:hidden;align-content:space-between;box-shadow:0 14px 34px -16px rgba(0,0,0,.5)}
    html.kf .hero>*:not(.kf-art){position:relative;z-index:1}
    html.kf .hero::before{content:"";position:absolute;inset:0;z-index:1;border-radius:inherit;background:linear-gradient(90deg,rgba(0,0,0,.55),rgba(0,0,0,.3) 45%,transparent 72%);pointer-events:none}
    html.kf .hero h1{color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.45);font-size:clamp(26px,3.6vw,38px)}html.kf .hero .muted{color:#fff;opacity:.95;text-shadow:0 1px 6px rgba(0,0,0,.6)}
    html.kf .hero .levelbox{display:none}
    .kf-greet{font:800 clamp(24px,3.4vw,36px)/1.15 var(--read,Georgia,serif);color:var(--kf-a);text-shadow:0 2px 10px rgba(0,0,0,.5);margin:22px 0 4px}.kf-line{max-width:470px;font-weight:600;font-size:17px;text-shadow:0 1px 6px rgba(0,0,0,.65);margin:0}
    html.kf .today{background:linear-gradient(135deg,#fff,var(--kf-bl))!important;border-color:var(--kf-b)!important}
    html.kf .step.cur{background:var(--kf-bl)}html.kf .opt.sel{background:var(--kf-bl)}
    .kf-ban{position:relative;overflow:hidden;border-radius:18px;padding:16px 20px;margin:0 0 16px;color:#fff;min-height:104px;display:flex;flex-direction:column;justify-content:center}
    .kf-ban::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(90deg,rgba(0,0,0,.6),rgba(0,0,0,.35) 55%,transparent 85%)}.kf-ban b,.kf-ban span{position:relative;z-index:2;max-width:640px;text-shadow:0 1px 6px rgba(0,0,0,.6)}
    .kf-ban b{font:800 22px/1.25 var(--read,Georgia,serif);color:var(--kf-a)}.kf-ban span{font-weight:600}
    @media (max-width:640px){html.kf .hero{padding:18px;min-height:390px;align-content:flex-start}html.kf .hero::before{background:linear-gradient(180deg,rgba(0,0,0,.6),rgba(0,0,0,.25) 60%,transparent)}}
    .tile.kf-tile{background:var(--kf-t)!important;color:#fff!important}.tile.kf-tile>*:not(.kf-art){z-index:2}.tile.kf-tile>*:not(.kf-art):not(.torb):not(.pts){position:relative}
    .tile.kf-tile>.kf-art{z-index:0}.tile.kf-tile::after{display:block!important;content:"";position:absolute;inset:0!important;left:0!important;right:0!important;top:0!important;width:auto!important;height:auto!important;border-radius:0;z-index:1;opacity:1!important;background:linear-gradient(180deg,rgba(0,0,0,.42),rgba(0,0,0,.18) 40%,rgba(0,0,0,.62))!important}
    .tile.kf-tile :is(.n,.en,.d,.bmat,.bhp-top,.bstatus,.tstatus,.thp-top){color:#fff!important;text-shadow:0 1px 5px rgba(0,0,0,.75)}.tile.kf-tile .kf-day{color:var(--kf-a);font:800 17px/1.3 Georgia,serif;text-shadow:0 1px 5px rgba(0,0,0,.8);margin-top:8px}`;
  function css(f) {
    if (!document.getElementById('kfcss')) { const s = document.createElement('style'); s.id = 'kfcss'; s.textContent = CSS; document.head.appendChild(s); }
    const r = document.documentElement.style; [['page', 3], ['b', 4], ['bd', 5], ['bl', 6], ['a', 7], ['t', 1]].forEach(([n, i]) => r.setProperty('--kf-' + n, f.c[i]));
    document.documentElement.classList.toggle('kf-quiet', f.quiet);
  }
  const div = (c, h) => { const d = document.createElement('div'); d.className = c; if (h != null) d.innerHTML = h; return d; };
  const q = new URLSearchParams(location.search).get('feast'), today = of(/^\d{4}-\d\d-\d\d$/.test(q || '') ? q : KX.dayKey());
  /** Inside a Bible app: the page colours and the picture at the top. */
  function page() {
    const h = today && document.querySelector('#home .hero'); if (!h) return; css(today); document.documentElement.classList.add('kf');
    const pic = div('kf-art'), phone = matchMedia('(max-width:640px)'), draw = () => { pic.innerHTML = art(today, phone.matches ? '735 -130 460 430' : '0 0 1200 300'); };
    draw(); if (phone.addEventListener) phone.addEventListener('change', draw); h.prepend(pic);
    const g = div('kf-greet'), l = document.createElement('p'); g.textContent = today.greet; l.className = 'kf-line'; l.textContent = `${today.name} · ${today.line}`; h.querySelector('div:not(.kf-art):not(.levelbox)').append(g, l);
  }
  /** The band above a lesson. */
  function banner(f) { css(today || f); const b = div('kf-ban'); b.append(div('kf-art', art(f, '0 60 1200 200')), Object.assign(document.createElement('b'), { textContent: f.greet }), Object.assign(document.createElement('span'), { textContent: f.line })); b.style.setProperty('--kf-a', f.c[7]); return b; }
  /** The Bible card on the home page. */
  function tile(box) {
    if (!today) return;
    box.querySelectorAll('.tile[data-app="bible"],.tile[data-app="jbible"]').forEach(t => { css(today); t.classList.add('kf-tile'); t.prepend(div('kf-art', art(today, '735 0 460 300'))); const d = t.querySelector('.d'), k = div('kf-day'); k.textContent = `${today.name} · ${today.greet}`; if (d) { d.textContent = today.line; d.before(k); } });
  }
  return { today, of, page, banner, tile };
})();
