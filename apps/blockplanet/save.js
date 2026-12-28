'use strict';
/* Joshua's Block Planet — saving. Everything is kept twice: on this computer (IndexedDB, at once) and on the server (every 20 s), in pieces under 100 000 letters.
 * index = list of planets · <id> = player, bag, creatures, clock · <id>r<x>_<z> = changed blocks, chests and kilns of 4×4 chunks. The newer copy of each piece wins. */
(function (J) {
  const APP = 'blockplanet', who = (((KX.session() || {}).kid) || {}).username || 'x', TRYDB = KX.TRY ? '~try' : ''; let dbp = null; const mem = {};
  const db = () => dbp = dbp || new Promise((y, n) => { const r = indexedDB.open('blockplanet-' + who + TRYDB, 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => y(r.result); r.onerror = () => n(r.error); });
  const L = { get: async k => { try { const d = await db(); return await new Promise((y, n) => { const r = d.transaction('s').objectStore('s').get(k); r.onsuccess = () => y(r.result || null); r.onerror = () => n(r.error); }); } catch (e) { return mem[k] || null; } }, put: async o => { try { const d = await db(); await new Promise((y, n) => { const t = d.transaction('s', 'readwrite'), s = t.objectStore('s'); for (const k in o) s.put(o[k], k); t.oncomplete = y; t.onerror = () => n(t.error); }); } catch (e) { Object.assign(mem, o); } } };
  const enc = m => { const a = []; let p = 0; for (const j of [...m.keys()].sort((x, y) => x - y)) { let d = j - p; p = j; while (d > 127) { a.push(d & 127 | 128); d >>= 7; } a.push(d); const v = m.get(j); a.push(v & 255, v >> 8); } let s = ''; for (let i = 0; i < a.length; i += 8000) s += String.fromCharCode.apply(null, a.slice(i, i + 8000)); return btoa(s); };
  const dec = t => { const s = atob(t), m = new Map(); let i = 0, p = 0; while (i < s.length) { let d = 0, h = 0, c; do { c = s.charCodeAt(i++); d |= (c & 127) << h; h += 7; } while (c & 128); p += d; m.set(p, s.charCodeAt(i) | s.charCodeAt(i + 1) << 8); i += 2; } return m; };
  J.enc = enc; J.dec = dec;
  const up = async (k, v) => { const s = JSON.stringify(v); if (s.length < 90000) return KX.quizProgressSave(APP, k, v); const n = Math.ceil(s.length / 60000); for (let i = 0; i < n; i++) await KX.quizProgressSave(APP, k + '.' + i, { s: s.slice(i * 60000, (i + 1) * 60000), t: v.t }); return KX.quizProgressSave(APP, k, { t: v.t, n }); };
  const down = async k => { const v = await KX.quizProgress(APP, k); if (!v || !v.n) return v; let s = ''; for (let i = 0; i < v.n; i++) { const q = await KX.quizProgress(APP, k + '.' + i); if (!q || q.t !== v.t) throw new Error('piece missing'); s += q.s; } return JSON.parse(s); };
  const reg = (cx, cz) => `${cx >> 2}_${cz >> 2}`; J.reg = reg;
  J.Save = {
    status: () => {},
    async index() { const a = await L.get('index') || { list: [] }; let b = null; try { b = await down('index'); this.online = true; } catch (e) { this.online = false; } const m = new Map(); for (const w of [...((b || {}).list || []), ...a.list]) if (!m.has(w.id) || w.t > m.get(w.id).t) m.set(w.id, w); const o = { list: [...m.values()].sort((x, y) => y.t - x.t) }; await L.put({ index: o }); return o.list; },
    async list(w) { const l = (await L.get('index') || { list: [] }).list.filter(x => x.id !== w.id); l.unshift(w); await L.put({ index: { list: l } }); try { await up('index', { list: l }); } catch (e) { /* later */ } },
    /** Open a planet: the newest copy of every piece, from here or from the server. */
    async open(id) {
      const a = await L.get(id); let b = null, net = true; try { b = await down(id); } catch (e) { net = false; } if (!a && !b) { if (!net) throw new Error('offline'); return null; }
      const head = !b || a && a.t >= b.t ? a : b, A = (a || {}).regs || {}, B = (b || {}).regs || {}, regs = {}, W = { head, edits: new Map(), be: {}, regs, sent: Object.assign({}, B), net }; const names = new Set([...Object.keys(A), ...Object.keys(B)]), store = {};
      await Promise.all([...names].map(async n => { let r = null; if (!(B[n] > (A[n] || 0))) r = await L.get(id + 'r' + n); if (!r && B[n]) { r = await down(id + 'r' + n); if (r) store[id + 'r' + n] = r; } if (!r) return; regs[n] = r.t; for (const k in r.c) { const [x, z] = k.split(',').map(Number); W.edits.set(J.ckey(x, z), dec(r.c[k])); } Object.assign(W.be, r.be || {}); }));
      await L.put(store); return W;
    },
    /** A saver for the running game. */
    run(G, sent, regs) {
      const dirty = new Set(); let busy = false, timer = 0, sentHead = 0, fails = 0;
      const pack = (n, t) => { const [rx, rz] = n.split('_').map(Number), c = {}, be = {}; for (let z = rz * 4; z < rz * 4 + 4; z++) for (let x = rx * 4; x < rx * 4 + 4; x++) { const e = G.W.edits.get(J.ckey(x, z)); if (e && e.size) c[x + ',' + z] = enc(e); } for (const k in G.be) { const [x, , z] = k.split(',').map(Number); if (reg(x >> 4, z >> 4) === n) be[k] = G.be[k]; } return { t, c, be }; };
      const me = {
        touch: (cx, cz) => dirty.add(reg(cx, cz)), get waiting() { return dirty.size > 0; },
        async local() { const t = Date.now(), o = {}; for (const n of dirty) { regs[n] = t; o[G.id + 'r' + n] = pack(n, t); } dirty.clear(); o[G.id] = Object.assign(G.head(), { t, regs: Object.assign({}, regs) }); await L.put(o); me.head = o[G.id]; },
        async push() { if (busy) return; busy = true; try { await me.local(); const h = me.head; J.Save.status('Saving…'); for (const n of Object.keys(h.regs)) if (!(sent[n] >= h.regs[n])) { const r = await L.get(G.id + 'r' + n) || pack(n, h.regs[n]); await up(G.id + 'r' + n, r); sent[n] = r.t; } if (h.t > sentHead) { await up(G.id, h); sentHead = h.t; } fails = 0; J.Save.status('✓ Saved'); } catch (e) { fails++; J.Save.status('Saved on this computer · waiting for internet'); } finally { busy = false; } },
        tick(dt) { timer += dt; if (timer > 20 * Math.min(4, 1 + fails)) { timer = 0; me.push(); } else if (Math.floor(timer / 5) !== Math.floor((timer - dt) / 5) && !busy) me.local(); },
      }; return me;
    },
  };
})(window.JM);
