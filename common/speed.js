'use strict';
/* Speed targets for the right-brain games that are about time (孔明: Number Hunt · 雅格: Schulte Table, Mental Rotation).
 * Start = the average of the child's three best times; that stays the target until Sunday 3 Jan 2027. From Monday 4 Jan
 * it gets 5% faster every Monday, down to a floor that a person can still reach. The times are kept in the results
 * themselves (detail.times), so every computer works out the same target.
 * A game without three times yet has no target: its first three times set it. */
(function () {
  const RISE = '2027-01-04', RATE = 0.05;
  const FLOOR = { '3×3': 4, '4×4': 9, '5×5': 18, '6×6': 32, '7×7': 50, '7×7 A': 65, rotate: 1.5, rotate3d: 2 };
  const SLOWEST = { '5×5': 90, '6×6': 130, '7×7': 170, '7×7 A': 170, rotate: 8, rotate3d: 12 };      // a first target is never easier than this
  const r1 = n => Math.round(n * 10) / 10, mean3 = a => a.reduce((t, x) => t + x, 0) / 3;
  const weeks = day => day < RISE ? 0 : Math.floor((Date.parse(day) - Date.parse(RISE)) / 6048e5) + 1;
  const nextMonday = day => { if (day < RISE) return RISE; const d = new Date(day + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + ((8 - d.getUTCDay()) % 7 || 7)); return d.toISOString().slice(0, 10); };

  /** rows of one app, oldest first → { key: base seconds } */
  function bases(rows) {
    const old = {}, now = {}, put = (o, k, v) => { if (v > 0) (o[k] = o[k] || []).push(+v); };
    rows.forEach(d => {
      if (d.times) Object.entries(d.times).forEach(([k, a]) => a.forEach(v => put(now, k, v)));
      else if (/Best: /.test(d.summary || '')) for (const m of d.summary.matchAll(/(\d×\d) ([\d.]+)s/g)) put(old, m[1], m[2]);   // before the targets: the best time of each day's game
    });
    const out = {};
    new Set([...Object.keys(old), ...Object.keys(now)]).forEach(k => {
      const a = (old[k] || []).length >= 3 ? [...old[k]].sort((x, y) => x - y).slice(0, 3) : [...(old[k] || []), ...(now[k] || [])].slice(0, 3);
      if (a.length === 3) out[k] = Math.min(mean3(a), SLOWEST[k] || Infinity);
    });
    return out;
  }

  /** get(from, to) → { rows }: only for the parent page, which reads another child's results and keeps nothing on the computer. */
  function make(app, get) {
    const K = get ? '' : KX.key('speed-' + app); let S = Object.assign({ rows: [] }, get ? {} : KX.ls.get(K, {}));
    const at = (k, day) => { const b = bases(S.rows)[k]; return b ? r1(Math.max(Math.min(b, FLOOR[k] || 0), b * Math.pow(1 - RATE, weeks(day)))) : null; };
    return {
      /** Past results of this app, from any computer. */
      async load() {
        try { const t = await (get || KX.transactions)('2026-12-18', KX.dayKey()); if (!t || !t.rows) return false;
          const rows = t.rows.filter(r => r.kind === 'app' && r.category === app && r.detail && (r.detail.times || (r.day <= '2026-12-25' && /Best: /.test(r.detail.summary || '')))).sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at)).map(r => ({ times: r.detail.times, summary: r.detail.times ? undefined : r.detail.summary }));
          if (rows.length >= S.rows.length) { S.rows = rows; if (!get) KX.ls.set(K, S); } return true;
        } catch (e) { return false; }      // offline: the times known on this computer
      },
      add(times) { S.rows.push({ times }); KX.ls.set(K, S); },
      /** Today's target in seconds, or null while the first three times are still being collected. */
      target: k => at(k, KX.dayKey()),
      /** What it will be from next Monday. */
      next: k => { const d = nextMonday(KX.dayKey()); return { day: new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }), sec: at(k, d) }; },
    };
  }
  window.KXSpeed = { make, bases, weeks, nextMonday };
})();
