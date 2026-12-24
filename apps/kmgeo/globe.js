'use strict';
/* Globe — a small canvas globe that can also unroll into a flat map. No outside code.
 * Map shapes: Natural Earth (public domain) through world-atlas (atlas/world110.json, atlas/world50.json).
 *   const g = new Globe(canvas, { onTap(feature, lonlat), idleSpin });
 *   g.fly({ lon, lat, zoom, flat, ms }) → Promise ;  g.set({ focus, tint, lines, pts, labels, paths, areas, arrows, capitals })
 * Projection: k = 1 is a globe seen from far away, k → 0 is a flat map (x = sin kλ cos kφ / k, y = sin kφ / k). */
window.Globe = (function () {
  const D = Math.PI / 180, BASE = new URL('atlas/', document.currentScript.src).href;
  const COL = { as: '#f2b04b', af: '#e2794f', eu: '#7d8fe0', na: '#5fb878', sa: '#3fae9f', oc: '#c86fb0', aq: '#eaf2f8' };
  const OTHER = { '158': ['as', 'Taiwan'], '304': ['na', 'Greenland'], '732': ['af', 'Western Sahara'], '540': ['oc', 'New Caledonia'], '630': ['na', 'Puerto Rico'], '010': ['aq', 'Antarctica'], '238': ['sa', 'Falkland Islands'], '260': ['aq', 'French Southern Lands'], '344': ['as', 'Hong Kong'], '446': ['as', 'Macau'], '234': ['eu', 'Faroe Islands'], '248': ['eu', 'Åland'], '833': ['eu', 'Isle of Man'], '832': ['eu', 'Jersey'], '831': ['eu', 'Guernsey'],
    '239': ['aq', 'South Georgia'], '334': ['aq', 'Heard Island'], '086': ['as', 'British Indian Ocean Territory'], '654': ['af', 'Saint Helena'], '258': ['oc', 'French Polynesia'], '876': ['oc', 'Wallis and Futuna'], '580': ['oc', 'Northern Mariana Islands'], '316': ['oc', 'Guam'], '016': ['oc', 'American Samoa'], '612': ['oc', 'Pitcairn Islands'], '570': ['oc', 'Niue'], '184': ['oc', 'Cook Islands'], '574': ['oc', 'Norfolk Island'] };
  const NAMED = { Kosovo: 'eu', Somaliland: 'af', 'N. Cyprus': 'as', 'Siachen Glacier': 'as', 'Indian Ocean Ter.': 'as' };
  let C = {}, byId = {};
  const W = {};
  const vec = (lo, la) => { const c = Math.cos(la * D); return [c * Math.cos(lo * D), c * Math.sin(lo * D), Math.sin(la * D)]; };
  const sphArea = r => { let a = 0; for (let i = 0, n = r.length; i < n; i++) { const p = r[i], q = r[(i + 1) % n]; a += (q[0] - p[0]) * D * (2 + Math.sin(p[1] * D) + Math.sin(q[1] * D)); } return Math.abs(a / 2); };
  function clipLon(r, m, east) {   // the part of a ring east (or west) of meridian m
    const inn = p => east ? p[0] >= m : p[0] < m, o = [];
    for (let i = 0, n = r.length; i < n; i++) { const a = r[i], b = r[(i + 1) % n], A = inn(a), B = inn(b); if (A) o.push(a); if (A !== B) { const t = (m - a[0]) / (b[0] - a[0]); o.push([m, a[1] + t * (b[1] - a[1])]); } }
    return o;
  }
  // a ring that crosses 180 degrees becomes two rings, one on each edge of the flat map
  function split(r) {
    let off = 0; const u = r.map((p, i) => { if (i) { const d = p[0] - r[i - 1][0]; if (d > 180) off -= 360; else if (d < -180) off += 360; } return [p[0] + off, p[1]]; });
    if (!off && !u.some(p => p[0] > 180.01 || p[0] < -180.01)) return [r];
    const out = [], hi = Math.max(...u.map(p => p[0])), lo = Math.min(...u.map(p => p[0]));
    if (hi > 180) { out.push(clipLon(u, 180, false), clipLon(u, 180, true).map(p => [p[0] - 360, p[1]])); } else if (lo < -180) { out.push(clipLon(u, -180, true), clipLon(u, -180, false).map(p => [p[0] + 360, p[1]])); } else out.push(u);
    return out.filter(x => x.length > 2);
  }
  function decode(T) {
    const [sx, sy] = T.transform.scale, [tx, ty] = T.transform.translate;
    const arcs = T.arcs.map(a => { let x = 0, y = 0; return a.map(p => { x += p[0]; y += p[1]; return [x * sx + tx, y * sy + ty]; }); });
    const ring = ids => { const o = []; ids.forEach(i => { const a = i < 0 ? arcs[~i].slice().reverse() : arcs[i]; for (let j = o.length ? 1 : 0; j < a.length; j++) o.push(a[j]); }); return o; };
    const F = [], seen = new Map();
    const add = (id, cc, name, ct, polys) => {
      const rings = []; let big = null, ba = 0, area = 0;
      polys.forEach(p => p.forEach((r, i) => { if (r.length < 3) return; const a = i ? 0 : sphArea(r); area += a; if (a > ba) { ba = a; big = r; } rings.push(mkRing(r, ct)); }));
      if (!rings.length) return;
      let s = [0, 0, 0]; big.forEach((p, i) => { const q = big[(i + 1) % big.length], u = vec(p[0], p[1]), v = vec(q[0], q[1]), w = Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]); for (let k = 0; k < 3; k++) s[k] += (u[k] + v[k]) * w; });
      const m = Math.hypot(...s) || 1; const at = [Math.atan2(s[1], s[0]) / D, Math.asin(s[2] / m) / D];
      F.push({ id, cc, name, ct, rings, area, at });
    };
    T.objects.countries.geometries.forEach(g => {
      const polys = (g.type === 'Polygon' ? [g.arcs] : g.type === 'MultiPolygon' ? g.arcs : []).map(p => p.map(ring)).flatMap(p => g.id === '010' ? [p] : split(p[0]).map((r, i) => i ? [r] : [r, ...p.slice(1)]));
      const c = byId[g.id], o = OTHER[g.id], nm = g.properties.name;
      if (g.id === '250') { const far = p => p[0][0][0] < -40 || p[0][0][1] < 20; add('250', 'fr', 'France', 'eu', polys.filter(p => !far(p))); polys.filter(far).forEach(p => { const lo = p[0][0][0]; add('x250', null, lo < -58 ? 'a French island' : lo < -40 ? 'French Guiana' : 'a French island', lo < -58 ? 'na' : lo < -40 ? 'sa' : 'af', [p]); }); return; }
      if (g.id === '643') { add('643', 'ru', 'Russia', 'eu', polys.map(p => p.map(r => r))); const f = F[F.length - 1]; f.rings = []; polys.forEach(p => p.forEach(r => { const far = r.every(q => q[0] < 0); if (far) f.rings.push(mkRing(r, 'as')); else { const w = clipLon(r, 60, false), e = clipLon(r, 60, true); if (w.length > 2) f.rings.push(mkRing(w, 'eu')); if (e.length > 2) f.rings.push(mkRing(e, 'as')); } })); f.at = [95, 62]; return; }
      if (nm === 'Ashmore and Cartier Is.') return;
      add(g.id || nm, c ? c.cc : null, c ? c.name : o ? o[1] : nm, c ? c.ct : o ? o[0] : NAMED[nm] || 'na', polys);
    });
    // borders and coasts: every arc once, without the cut along 180° and the bottom edge of the map
    const lines = arcs.map(a => { const o = []; let cur = []; for (let i = 0; i < a.length; i++) { const p = a[i], q = a[i - 1]; if (q && (Math.abs(p[0] - q[0]) > 180 || (Math.abs(p[0]) > 179.98 && Math.abs(q[0]) > 179.98) || (p[1] < -89 || q[1] < -89) || (p[1] < -84 && Math.abs(p[0]) > 179.9))) { if (cur.length > 1) o.push(cur); cur = []; } cur.push(p); } if (cur.length > 1) o.push(cur); return o.map(l => mkRing(l)); }).flat();
    return { F, lines };
  }
  function mkRing(r, ct) {   // lon/lat plus unit vectors in typed arrays, and a cap (middle + radius) for culling
    const n = r.length, v = new Float32Array(n * 3), l = new Float32Array(n * 2); let s = [0, 0, 0];
    for (let i = 0; i < n; i++) { const u = vec(r[i][0], r[i][1]); v.set(u, i * 3); l[i * 2] = r[i][0]; l[i * 2 + 1] = r[i][1]; s[0] += u[0]; s[1] += u[1]; s[2] += u[2]; }
    const m = Math.hypot(...s); let cap = [0, 0, 1], rad = Math.PI;
    if (m > 1e-6) { cap = s.map(x => x / m); let d = 1; for (let i = 0; i < n; i++) d = Math.min(d, v[i * 3] * cap[0] + v[i * 3 + 1] * cap[1] + v[i * 3 + 2] * cap[2]); rad = Math.acos(Math.max(-1, Math.min(1, d))); }
    return { v, l, n, cap, rad, ct };
  }
  const get = f => W[f] || (W[f] = fetch(BASE + f + '.json?v=1').then(r => { if (!r.ok) throw new Error(f); return r.json(); }).then(decode).catch(e => { delete W[f]; throw e; }));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  class G {
    constructor(cv, o = {}) {
      this.cv = cv; this.x = cv.getContext('2d'); this.o = o; this.lon = o.lon != null ? o.lon : 104; this.lat = o.lat != null ? o.lat : 12; this.zoom = o.zoom || 1; this.k = 1; this.s = {}; this.spin = !!o.idleSpin && !reduce(); this.dead = false; this.fade = 1;
      this.stars = Array.from({ length: 90 }, (_, i) => [((i * 97.13) % 100) / 100, ((i * 57.77) % 100) / 100, .5 + (i % 5) / 4]);
      this.ro = new ResizeObserver(() => { this.size(); this.draw(); }); this.ro.observe(cv); this.size(); if (!o.still) this.bind();
      get('world110').then(d => { this.lo = d; this.draw(); if (o.onReady) o.onReady(); }).catch(() => { this.err = true; this.draw(); });
      if (o.still) return; this.last = 0; const loop = t => { if (this.dead) return; if (!cv.isConnected) return this.destroy(); this.tick(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    }
    destroy() { this.dead = true; this.ro.disconnect(); }
    size() { const r = this.cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return; this.w = r.width; this.h = r.height; this.cv.width = r.width * d; this.cv.height = r.height * d; this.d = d; }
    get R() { const k = this.k, globe = Math.min(this.w, this.h) * .46, flat = Math.min(this.w / (2 * Math.PI), this.h / Math.PI) * .98; return (globe * k + flat * (1 - k)) * this.zoom; }
    set(s) { this.s = s || {}; this.fade = 0; this.dirty = true; }
    stop() { this.spin = false; }
    fly(v) {
      this.spin = !!v.spin && !reduce(); if (this.an && this.an.res) this.an.res(false);
      const to = { lon: v.lon != null ? v.lon : this.lon, lat: v.lat != null ? v.lat : this.lat, zoom: v.zoom || this.zoom, k: v.flat == null ? (this.k > .5 ? 1 : 0) : v.flat ? 0 : 1 };
      let dl = ((to.lon - this.lon + 540) % 360) - 180; if (to.k === 0 && this.k < .5) dl = to.lon - this.lon;
      const from = { lon: this.lon, lat: this.lat, zoom: this.zoom, k: this.k };
      const far = Math.min(1, Math.hypot(dl, to.lat - from.lat) / 90), ms = reduce() ? 1 : v.ms || 700 + 1100 * far + Math.abs(Math.log2(to.zoom / from.zoom)) * 180 + (to.k !== from.k ? 900 : 0);
      return new Promise(res => { this.an = { from, to, dl, ms, dip: Math.min(from.zoom, to.zoom) > 1.6 && far > .15 ? .5 * far : 0, res }; });
    }
    tick(t) {
      const dt = Math.min(60, t - (this.last || t)); this.last = t; let go = this.dirty; this.dirty = false;
      if (this.an) {
        const a = this.an; a.t = (a.t || 0) + dt; const p = Math.min(1, a.t / a.ms), e = ease(p); this.lon = a.from.lon + a.dl * e; this.lat = a.from.lat + (a.to.lat - a.from.lat) * e;
        this.zoom = Math.exp(Math.log(a.from.zoom) + (Math.log(a.to.zoom) - Math.log(a.from.zoom)) * e) * (1 - a.dip * Math.sin(Math.PI * p)); this.k = a.from.k + (a.to.k - a.from.k) * e; go = true;
        if (p >= 1) { this.lon = ((this.lon + 540) % 360) - 180; this.an = null; a.res(true); }
      } else if (this.spin && !this.drag) { this.lon -= dt * .006; if (this.lon < -180) this.lon += 360; go = true; }
      else if (this.vx && !this.drag) { this.lon -= this.vx * dt; this.lat = Math.max(-85, Math.min(85, this.lat + this.vy * dt)); this.vx *= .94; this.vy *= .94; if (Math.abs(this.vx) + Math.abs(this.vy) < .002) this.vx = 0; go = true; }
      if (this.fade < 1) { this.fade = Math.min(1, this.fade + dt / 500); go = true; }
      if ((this.s.arrows || this.s.pulse) && !reduce()) go = true;
      if (go) this.draw();
      const busy = this.an || this.spin || this.drag || this.vx;
      if (!busy && this.zoom >= 2.2 && this.k > .98 && !this.hi && !this.asked) { this.asked = true; get('world50').then(d => { this.hi = d; this.draw(); }).catch(() => { this.asked = false; }); }
      if (!busy && this.was) this.draw(); this.was = busy;
    }
    /* screen position; .z < 0 = on the far side */
    prep() { const a = this.lon * D, b = this.lat * D; this.m = [-Math.sin(a), Math.cos(a), -Math.sin(b) * Math.cos(a), -Math.sin(b) * Math.sin(a), Math.cos(b), Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b)]; this.cx = this.w / 2; this.cy = this.h / 2; this.r = this.R; }
    p(lo, la) {
      if (this.k > .999) { const v = vec(lo, la), m = this.m; return { x: this.cx + this.r * (m[0] * v[0] + m[1] * v[1]), y: this.cy - this.r * (m[2] * v[0] + m[3] * v[1] + m[4] * v[2]), z: m[5] * v[0] + m[6] * v[1] + m[7] * v[2] }; }
      let l = lo - this.lon; if (this.k > .02) l = ((l + 540) % 360) - 180; return this.pl(l, la);
    }
    pl(l, la) {   // l = degrees east of the middle
      const k = Math.max(this.k, 1e-3); l *= D; const f = (la - this.lat) * D, H = Math.PI / 2, kl = Math.max(-H, Math.min(H, k * l)), kf = k * f;
      return { x: this.cx + this.r * Math.sin(kl) * Math.cos(kf) / k, y: this.cy - this.r * Math.sin(kf) / k, z: Math.abs(k * l) >= H ? -1 : 1 };
    }
    inv(x, y) {
      if (this.k < .5) return [this.lon + (x - this.cx) / this.r / D, this.lat - (y - this.cy) / this.r / D];
      const X = (x - this.cx) / this.r, Y = (this.cy - y) / this.r, q = X * X + Y * Y; if (q > 1) return null; const z = Math.sqrt(1 - q), m = this.m;
      const v = [m[0] * X + m[2] * Y + m[5] * z, m[1] * X + m[3] * Y + m[6] * z, m[4] * Y + m[7] * z]; return [Math.atan2(v[1], v[0]) / D, Math.asin(Math.max(-1, Math.min(1, v[2]))) / D];
    }
    vis(r) { const m = this.m, c = m[5] * r.cap[0] + m[6] * r.cap[1] + m[7] * r.cap[2], a = Math.acos(Math.max(-1, Math.min(1, c))); const view = this.zoom > 1.2 ? Math.min(Math.PI / 2, Math.asin(Math.min(1, Math.hypot(this.w, this.h) / 2 / this.r))) : Math.PI / 2; return a - r.rad < view + .02; }
    ring(x, r, close) {
      if (this.k > .999) {
        const m = this.m, v = r.v, R = this.r, cx = this.cx, cy = this.cy; let pa = null, on = false;
        for (let i = 0, j = 0; i < r.n; i++, j += 3) {
          const a = v[j], b = v[j + 1], c = v[j + 2], z = m[5] * a + m[6] * b + m[7] * c; let X = m[0] * a + m[1] * b, Y = m[2] * a + m[3] * b + m[4] * c;
          if (z < 0) {
            if (!close) { on = false; continue; }
            const h = Math.hypot(X, Y) || 1; X /= h; Y /= h; const an = Math.atan2(Y, X);
            if (pa != null) { let d = an - pa; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; const n = Math.floor(Math.abs(d) / .12); for (let q = 1; q <= n; q++) { const t = pa + d * q / (n + 1); x.lineTo(cx + R * Math.cos(t), cy - R * Math.sin(t)); } }
            pa = an;
          } else pa = null;
          const sx = cx + R * X, sy = cy - R * Y; if (on) x.lineTo(sx, sy); else { x.moveTo(sx, sy); on = true; }
        }
      } else {   // flat or unrolling: up to three copies side by side, so shapes that cross the edge show on both sides
        let lo = 1e9, hi = -1e9; for (let i = 0; i < r.n; i++) { const l = r.l[i * 2] - this.lon; if (l < lo) lo = l; if (l > hi) hi = l; }
        for (const o of [-360, 0, 360]) {
          if (lo + o > 180 || hi + o < -180) continue; let on = false;
          for (let i = 0; i < r.n; i++) { const l = r.l[i * 2] - this.lon + o, q = this.pl(l, r.l[i * 2 + 1]); if (!close && (q.z < 0 || Math.abs(l) > 180)) { on = false; continue; } if (on) x.lineTo(q.x, q.y); else { x.moveTo(q.x, q.y); on = true; } }
          if (close) x.closePath();
        }
        return;
      }
      if (close) x.closePath();
    }
    line(x, pts) { let on = false; for (const [lo, la] of pts) { const q = this.p(lo, la); if (q.z < 0) { on = false; continue; } if (on) x.lineTo(q.x, q.y); else { x.moveTo(q.x, q.y); on = true; } } }
    draw() {
      if (!this.w) return; const x = this.x, s = this.s, f = ease(this.fade); this.prep(); x.setTransform(this.d, 0, 0, this.d, 0, 0); x.clearRect(0, 0, this.w, this.h);
      if (this.o && this.o.bare) x.clearRect(0, 0, this.w, this.h); else { const g = x.createLinearGradient(0, 0, 0, this.h); g.addColorStop(0, '#071a33'); g.addColorStop(1, '#0f3357'); x.fillStyle = g; x.fillRect(0, 0, this.w, this.h); }
      x.fillStyle = '#fff'; for (const [a, b, r] of this.stars) { x.globalAlpha = .25 + r * .25; x.fillRect(a * this.w, b * this.h, r, r); } x.globalAlpha = 1;
      const R = this.r, cx = this.cx, cy = this.cy, globe = this.k > .999;
      if (globe) {
        const h = x.createRadialGradient(cx, cy, R * .97, cx, cy, R * 1.12); h.addColorStop(0, 'rgba(120,200,255,.55)'); h.addColorStop(1, 'rgba(120,200,255,0)'); x.fillStyle = h; x.beginPath(); x.arc(cx, cy, R * 1.12, 0, 7); x.fill();
        const o = x.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R); o.addColorStop(0, '#3f9fe0'); o.addColorStop(1, '#1b62a5'); x.fillStyle = o; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill();
      } else { x.fillStyle = '#2b80c4'; x.beginPath(); const N = 40, e = this.k > .02 ? 1 : 0; for (let i = 0; i <= N; i++) { const q = this.pl(e ? -180 : -180 - this.lon, 90 - i * 180 / N); i ? x.lineTo(q.x, q.y) : x.moveTo(q.x, q.y); } for (let i = 0; i <= N; i++) { const q = this.pl(e ? 180 : 180 - this.lon, -90 + i * 180 / N); x.lineTo(q.x, q.y); } x.closePath(); x.fill(); }
      const moving = this.an || this.spin || this.drag || this.vx, M = this.hi && !moving && this.zoom >= 2.2 && this.k > .98 ? this.hi : this.lo;
      if (!M) { x.fillStyle = '#fff'; x.font = '600 16px -apple-system,sans-serif'; x.textAlign = 'center'; x.fillText(this.err ? 'The map could not load. Check the internet.' : 'Loading the map…', cx, cy); return; }
      x.save(); if (globe) { x.beginPath(); x.arc(cx, cy, R, 0, 7); } x.clip();
      if (s.grid !== false) { x.strokeStyle = 'rgba(255,255,255,.13)'; x.lineWidth = 1; x.beginPath(); for (let lo = -180; lo < 180; lo += 30) this.line(x, Array.from({ length: 35 }, (_, i) => [lo, -85 + i * 5])); for (let la = -60; la <= 60; la += 30) this.line(x, Array.from({ length: 73 }, (_, i) => [-180 + i * 5, la])); x.stroke(); }
      const only = s.tint && new Set(s.tint), foc = s.focus && new Set([].concat(s.focus));
      const byc = {}; for (const F of M.F) for (const r of F.rings) { if (globe && !this.vis(r)) continue; const hot = foc && F.cc && foc.has(F.cc); const dim = (only && !only.has(r.ct)) || (foc && !hot); const key = hot ? '!hot' : dim ? (only && only.has(r.ct) ? r.ct + '~' : '~') : r.ct; (byc[key] || (byc[key] = [])).push(r); }
      const mix = (c, a) => { const n = parseInt(c.slice(1), 16), b = [0x5c, 0x7f, 0x95]; return `rgb(${[n >> 16, n >> 8 & 255, n & 255].map((v, i) => Math.round(v * (1 - a) + b[i] * a)).join()})`; };
      for (const key in byc) { x.beginPath(); byc[key].forEach(r => this.ring(x, r, true)); const c = key.slice(0, 2); x.fillStyle = key === '!hot' ? mix('#ffd23f', .75 * (1 - f)) : key === '~' ? mix(COL.oc.length ? '#8fa9b8' : '', .25) : key[2] === '~' ? mix(COL[c], .5 * f) : COL[c]; if (key === '~') x.fillStyle = '#8aa5b5'; x.fill('evenodd'); }
      x.beginPath(); const zb = this.zoom > 1.5; for (const r of M.lines) if (!globe || this.vis(r)) this.ring(x, r, false); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = zb ? 1.1 : .6; x.lineJoin = 'round'; x.stroke();
      if (foc) { x.beginPath(); for (const F of M.F) if (F.cc && foc.has(F.cc)) for (const r of F.rings) if (!globe || this.vis(r)) this.ring(x, r, true); x.strokeStyle = '#7a4b00'; x.lineWidth = 2; x.stroke(); }
      if (s.half) { x.globalAlpha = .42 * f; x.fillStyle = '#ffe36e'; x.beginPath(); const up = s.half === 'n'; if (globe) { const o = []; for (let i = 0; i <= 72; i++) o.push([-180 + i * 5, 0]); const rr = mkRing(o.concat(up ? [[180, 89.9], [-180, 89.9]] : [[180, -89.9], [-180, -89.9]])); this.ring(x, rr, true); } x.fill(); x.globalAlpha = 1; }
      if (s.night != null && globe) {   // night: the half turned away from the Sun (overhead at longitude s.night)
        const c = vec(s.night, 0), m = this.m, X = m[0] * c[0] + m[1] * c[1], Y = m[2] * c[0] + m[3] * c[1] + m[4] * c[2], Z = m[5] * c[0] + m[6] * c[1] + m[7] * c[2];
        x.save(); x.translate(cx, cy); x.rotate(Math.atan2(-Y, X)); x.fillStyle = 'rgba(2,8,30,.36)';
        for (const e of [-.09, 0, .09]) { const z = Math.max(-1, Math.min(1, Z + e)); x.beginPath(); x.arc(0, 0, R, Math.PI / 2, 3 * Math.PI / 2); x.ellipse(0, 0, R * Math.abs(z), R, 0, 3 * Math.PI / 2, Math.PI / 2, z > 0); x.fill(); }
        x.restore();
      }
      (s.areas || []).forEach(a => { x.globalAlpha = .55 * f; x.fillStyle = a.c; x.beginPath(); const o = [], t = (a.rot || 0) * D; for (let i = 0; i < 48; i++) { const q = i * Math.PI / 24, u = a.rx * Math.cos(q), v = a.ry * Math.sin(q); o.push([a.at[0] + u * Math.cos(t) - v * Math.sin(t), a.at[1] + u * Math.sin(t) + v * Math.cos(t)]); } this.ring(x, mkRing(o), true); x.fill(); x.globalAlpha = 1; });
      (s.lines || []).forEach(l => { const pts = l.lat != null ? Array.from({ length: 121 }, (_, i) => [-180 + i * 3, l.lat]) : Array.from({ length: 61 }, (_, i) => [l.lon, -90 + i * 3]); x.beginPath(); this.line(x, pts); x.strokeStyle = l.c || '#ffe36e'; x.lineWidth = l.w || 4; x.setLineDash(l.dash ? [8, 7] : []); x.globalAlpha = f; x.stroke(); x.setLineDash([]); x.globalAlpha = 1; });
      (s.paths || []).forEach(p => { const n = Math.max(2, Math.ceil(p.d.length * f)); const pts = smooth(p.d).slice(0, Math.ceil(f * (p.d.length - 1) * 8) + 1); x.beginPath(); this.line(x, pts); x.lineCap = 'round'; x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = (p.w || 4) + 3; x.setLineDash([]); if (!p.plain) x.stroke(); x.strokeStyle = p.c || '#1769d1'; x.lineWidth = p.w || 4; if (p.dash) x.setLineDash([2, 9]); x.stroke(); x.setLineDash([]); if (p.peaks && n) for (let i = 0; i < pts.length; i += 5) { const q = this.p(pts[i][0], pts[i][1]); if (q.z < 0) continue; x.fillStyle = '#6b4a35'; x.beginPath(); x.moveTo(q.x - 9, q.y + 6); x.lineTo(q.x, q.y - 10); x.lineTo(q.x + 9, q.y + 6); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(q.x - 3.4, q.y - 4); x.lineTo(q.x, q.y - 10); x.lineTo(q.x + 3.4, q.y - 4); x.fill(); } });
      if (globe) { const o = x.createRadialGradient(cx - R * .3, cy - R * .35, R * .3, cx, cy, R); o.addColorStop(0, 'rgba(255,255,255,.10)'); o.addColorStop(.6, 'rgba(0,0,0,0)'); o.addColorStop(1, 'rgba(0,12,40,.38)'); x.fillStyle = o; x.fillRect(cx - R, cy - R, 2 * R, 2 * R); }
      x.restore();
      const now = performance.now();
      (s.arrows || []).forEach(a => { const pts = smooth(a.d), t = reduce() ? .5 : (now / (a.ms || 2600)) % 1; x.strokeStyle = a.c || 'rgba(255,255,255,.9)'; x.lineWidth = a.w || 3; x.setLineDash([10, 10]); x.lineDashOffset = -now / 40; x.beginPath(); this.line(x, pts); x.globalAlpha = f; x.stroke(); x.setLineDash([]); const i = Math.min(pts.length - 2, Math.floor(t * (pts.length - 1))), u = t * (pts.length - 1) - i, q = this.p(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u); if (q.z > 0 && a.icon) { x.font = '26px "Apple Color Emoji","Segoe UI Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(a.icon, q.x, q.y); } x.globalAlpha = 1; });
      const used = []; const hit = (a, b, c, d) => used.some(u => a < u[2] && c > u[0] && b < u[3] && d > u[1]);
      const text = (t, X, Y, o = {}) => { x.font = `${o.i ? 'italic ' : ''}${o.b || 700} ${o.s || 14}px ui-rounded,-apple-system,"Segoe UI",sans-serif`; x.textAlign = o.a || 'center'; x.textBaseline = 'middle'; const w = x.measureText(t).width, h = (o.s || 14) * 1.15, L = o.a === 'left' ? X : o.a === 'right' ? X - w : X - w / 2; if (o.fit && (hit(L - 2, Y - h / 2, L + w + 2, Y + h / 2) || L < 2 || L + w > this.w - 2 || Y - h / 2 < 2 || Y + h / 2 > this.h - 2)) return false; used.push([L - 2, Y - h / 2, L + w + 2, Y + h / 2]); x.globalAlpha = o.al != null ? o.al : f; x.lineWidth = 4; x.lineJoin = 'round'; x.strokeStyle = o.o || 'rgba(6,22,44,.88)'; x.strokeText(t, X, Y); x.fillStyle = o.c || '#fff'; x.fillText(t, X, Y); x.globalAlpha = 1; return true; };
      (s.pts || []).forEach(p => {
        const q = this.p(p.at[0], p.at[1]); if (q.z < .02) return; x.globalAlpha = f;
        if (s.pulse && p.hot && !reduce()) { const t = (now % 1600) / 1600; x.beginPath(); x.arc(q.x, q.y, 6 + 20 * t, 0, 7); x.strokeStyle = `rgba(255,210,63,${1 - t})`; x.lineWidth = 3; x.stroke(); }
        const r = p.star ? 7 : 5; if (p.icon) { x.font = `${p.is || 26}px "Apple Color Emoji","Segoe UI Emoji",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(p.icon, q.x, q.y); used.push([q.x - 14, q.y - 14, q.x + 14, q.y + 14]); }
        else if (p.star) star(x, q.x, q.y, 9); else { x.beginPath(); x.arc(q.x, q.y, r, 0, 7); x.fillStyle = p.c || '#e33b3b'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 2; x.stroke(); }
        x.globalAlpha = 1; q.r = p.icon ? 16 : 10; q.ps = p; if (!p.icon) used.push([q.x - 8, q.y - 8, q.x + 8, q.y + 8]); p._q = q;
      });
      (s.pts || []).forEach(p => { const q = p._q; p._q = null; if (!q || !p.t) return; const o = { s: p.s || 14, fit: true }; const T = [[q.r, 0, 'left'], [-q.r, 0, 'right'], [0, q.r + 9, 'center'], [0, -q.r - 9, 'center']]; if (p.pos) T.unshift(T[p.pos]); for (const [a, b, c] of T) if (text(p.t, q.x + a, q.y + b, Object.assign({ a: c }, o))) return; if (p.hot) text(p.t, q.x, q.y + q.r + 9, { s: o.s }); });
      (s.labels || []).forEach(l => { const q = this.p(l.at[0], l.at[1]); if (q.z < .12) return; const parts = l.t.split('\n'), sz = l.s || 17; parts.forEach((t, i) => text(t, q.x, q.y + (i - (parts.length - 1) / 2) * sz * 1.1, { s: sz, b: 800, c: l.c || (l.sea ? '#d5efff' : '#fff'), i: l.sea })); });
      if (s.names) { const A = 9 / (R * R); M.F.filter(F => F.cc && (!only || only.has(F.ct)) && F.area > A * 90).sort((a, b) => b.area - a.area).slice(0, 90).forEach(F => { const q = this.p(F.at[0], F.at[1]); if (q.z < .2 || (globe && Math.hypot(q.x - cx, q.y - cy) > R)) return; const w = Math.sqrt(F.area) * R; const z = Math.max(11, Math.min(17, w / 7)); if (F.name.length * z * .5 < w * 1.7) text(F.name, q.x, q.y, { s: z, fit: true }); }); }
      if (s.small) for (const c of s.small) { const q = this.p(c.at[1], c.at[0]); if (q.z < .1) continue; x.beginPath(); x.arc(q.x, q.y, 4.5, 0, 7); x.fillStyle = COL[c.ct]; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 1.6; x.stroke(); if (this.zoom > 3) text(c.name, q.x + 8, q.y, { s: 12, a: 'left', fit: true }); }
      if (this.onDraw) this.onDraw();
    }
    /* which country is at this place of the screen */
    at(X, Y) {
      this.prep(); const near = (this.s.small || []).map(c => { const q = this.p(c.at[1], c.at[0]); return [q.z > 0 ? Math.hypot(q.x - X, q.y - Y) : 1e9, c]; }).sort((a, b) => a[0] - b[0])[0];
      if (near && near[0] < 16) return { f: { cc: near[1].cc, name: near[1].name, ct: near[1].ct }, ll: near[1].at };
      const ll = this.inv(X, Y); if (!ll) return null; const M = (this.zoom >= 2.2 && this.hi) || this.lo; if (!M) return null; let lo = ll[0]; while (lo > 180) lo -= 360; while (lo < -180) lo += 360;
      for (const F of M.F) { let inn = false; for (const r of F.rings) { const l = r.l; for (let i = 0, j = r.n - 1; i < r.n; j = i++) { const xi = l[i * 2], yi = l[i * 2 + 1], xj = l[j * 2], yj = l[j * 2 + 1]; if ((yi > ll[1]) !== (yj > ll[1]) && lo < (xj - xi) * (ll[1] - yi) / (yj - yi) + xi) inn = !inn; } } if (inn) return { f: F, ll: [lo, ll[1]] }; }
      return { f: null, ll: [lo, ll[1]] };
    }
    bind() {
      const cv = this.cv, P = new Map(); let sx, sy, moved, pinch, t0;
      const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * this.w / r.width, (e.clientY - r.top) * this.h / r.height]; };
      cv.style.touchAction = this.o.scroll ? 'pan-y' : 'none';
      cv.addEventListener('pointerdown', e => { P.set(e.pointerId, pos(e)); try { cv.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ } [sx, sy] = pos(e); if (P.size === 1) { moved = 0; t0 = e.timeStamp; } this.vx = this.vy = 0; if (P.size === 2) { const a = [...P.values()]; pinch = [Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]), this.zoom]; moved = 99; } });
      cv.addEventListener('pointermove', e => {
        if (!P.has(e.pointerId)) return; const [X, Y] = pos(e), dx = X - sx, dy = Y - sy; P.set(e.pointerId, [X, Y]);
        if (P.size === 2 && pinch) { const a = [...P.values()]; this.zoomTo(pinch[1] * Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]) / pinch[0]); return; }
        moved += Math.abs(dx) + Math.abs(dy); if (moved < 6) return; if (this.an) { this.an.res(false); this.an = null; this.k = this.k > .5 ? 1 : 0; } this.spin = false; this.drag = true; sx = X; sy = Y; const q = 1 / (this.R * D), dt = Math.max(8, e.timeStamp - t0); t0 = e.timeStamp;
        this.lon -= dx * q; this.lat = Math.max(-85, Math.min(85, this.lat + dy * q)); if (this.k > .5) this.lon = ((this.lon + 540) % 360) - 180; else this.lon = Math.max(-180, Math.min(180, this.lon)); this.vx = dx * q / dt; this.vy = dy * q / dt; this.dirty = true;
      });
      const up = e => { if (!P.delete(e.pointerId)) return; if (P.size) return; const was = this.drag; this.drag = false; pinch = null; if (e.timeStamp - t0 > 90) this.vx = this.vy = 0; if (reduce()) this.vx = 0; this.dirty = true; if (!was && moved < 6 && e.type === 'pointerup' && this.o.onTap) { const [X, Y] = pos(e), h = this.at(X, Y); this.o.onTap(h && h.f, h && h.ll); } };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      if (!this.o.scroll) cv.addEventListener('wheel', e => { e.preventDefault(); this.spin = false; this.zoomTo(this.zoom * Math.exp(-e.deltaY * .0022)); }, { passive: false });
    }
    zoomTo(z) { this.zoom = Math.max(this.o.min || .8, Math.min(this.o.max || 40, z)); this.dirty = true; }
  }
  function star(x, X, Y, r) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; x[i ? 'lineTo' : 'moveTo'](X + q * Math.cos(a), Y + q * Math.sin(a)); } x.closePath(); x.fillStyle = '#e33b3b'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 2; x.stroke(); }
  function smooth(d) { const o = []; for (let i = 0; i < d.length - 1; i++) { const a = d[i - 1] || d[i], b = d[i], c = d[i + 1], e = d[i + 2] || c; for (let j = 0; j < 8; j++) { const t = j / 8, q = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t * t * t); o.push([q(0), q(1)]); } } o.push(d[d.length - 1]); return o; }
  G.countries = list => { C = {}; byId = {}; list.forEach(c => { C[c.cc] = c; byId[c.id] = c; }); };
  G.COL = COL; G.load = get;
  /* how close to look at a country: its shape's angular size → zoom */
  const FIX = { jp: { lon: 137.5, lat: 38, zoom: 4.6 }, us: { lon: -98, lat: 41, zoom: 1.9 }, id: { lon: 118, lat: -2.5, zoom: 2.4 }, ph: { lon: 122, lat: 12.3, zoom: 5 }, nz: { lon: 172.5, lat: -41, zoom: 5 }, cl: { lon: -71, lat: -37, zoom: 2.3 }, no: { lon: 16, lat: 65, zoom: 4 }, dk: { lon: 10.6, lat: 56, zoom: 12 }, ru: { lon: 95, lat: 62, zoom: 1.6 }, my: { lon: 109.5, lat: 3.6, zoom: 5 }, fj: { lon: 178.4, lat: -17.7, zoom: 14 } };
  // a view that shows the whole country and all its marked cities
  G.view = cc => get('world110').then(d => { if (FIX[cc]) return { ...FIX[cc] }; const F = d.F.find(f => f.cc === cc), c = C[cc]; if (!F) return { lon: c.at[1], lat: c.at[0], zoom: 14 }; const lon = F.at[0], lat = F.at[1], v = vec(lon, lat); let far = 0; [c.at, ...(c.cities || []).map(x => [x[1], x[2]])].forEach(p => { const q = vec(p[1], p[0]); far = Math.max(far, Math.acos(Math.min(1, v[0] * q[0] + v[1] * q[1] + v[2] * q[2]))); }); return { lon, lat, zoom: Math.max(1.3, Math.min(14, .85 / Math.sqrt(F.area), far > .001 ? .8 / Math.sin(Math.min(1.5, far)) : 14)) }; });
  return G;
})();
