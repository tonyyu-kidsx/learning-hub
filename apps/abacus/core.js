'use strict';
/* 孔明珠心算: the rules of the abacus (one bead of 5 above the bar, four beads of 1 below) and the course of 13 steps (how each one is taught: teach.js).
 * Order of the course as it is usual for children of 7 and 8: beads that simply move, then the friends of 5, then the friends of 10, then both together, then more digits.
 * Nothing in here touches the page, so that content-tools can check it. */
(function (W) {
  const A = W.ABA = {}, R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), can = (d, n) => (d % 5) + (n % 5) <= 4 && !(d >= 5 && n >= 5), off = (d, n) => (d % 5) >= (n % 5) && (d >= 5 || n < 5);
  /** One digit n is put on (or taken off) a rod that shows d: which movement is it? + straight, 5 friends of five, t friends of ten, m both. */
  A.move = (d, n, sub) => {
    if (!n) return { k: '', d };
    if (!sub) { if (d + n <= 9) return { k: can(d, n) ? 'd+' : 'f+', d: d + n }; const m = 10 - n; return { k: off(d, m) ? 't+' : 'm+', d: d - m, c: 1 }; }
    if (d >= n) return { k: off(d, n) ? 'd-' : 'f-', d: d - n }; const m = 10 - n; return { k: can(d, m) ? 't-' : 'm-', d: d + m, c: 1 };
  };
  /** All movements for total ± n, from the highest digit to the lowest, with the carry on the rod to the left. rod 0 = ones. */
  A.steps = (total, n) => {
    const sub = n < 0, x = String(Math.abs(n)).split('').reverse().map(Number), r = String(total).split('').reverse().map(Number), out = [];
    const go = (i, v, by) => { while (r.length <= i) r.push(0); const q = A.move(r[i], v, sub); if (!q.k) return; const s = { rod: i, n: v, k: q.k, from: r[i], carry: !!by }; out.push(s); r[i] = q.d; if (q.c) go(i + 1, 1, 1); s.to = r[i]; };
    for (let i = x.length - 1; i >= 0; i--) go(i, x[i]); return { list: out, total: total + n, digits: r };
  };
  const ALL = ['d+', 'd-', 'f+', 'f-', 't+', 't-', 'm+', 'm-'];
  /* id, name, the movement that is new, digits of the numbers, how many numbers on the abacus and in the head, highest total */
  A.SK = [
    { n: 'Know the beads', use: ['d+', 'd-'], new: ['d+', 'd-'], dg: 1, rows: 2, head: 2, max: 9, know: 1 },
    { n: 'Beads that just move', use: ['d+', 'd-'], new: ['d+', 'd-'], dg: 1, rows: 3, head: 2, max: 9 },
    { n: 'Friends of 5: adding', use: ['d+', 'd-', 'f+'], new: ['f+'], dg: 1, rows: 3, head: 2, max: 9 },
    { n: 'Friends of 5: taking away', use: ['d+', 'd-', 'f+', 'f-'], new: ['f-'], dg: 1, rows: 4, head: 3, max: 9 },
    { n: 'Friends of 10: adding', use: ['d+', 'd-', 'f+', 'f-', 't+'], new: ['t+'], dg: 1, rows: 3, head: 2, max: 39 },
    { n: 'Friends of 10: taking away', use: ['d+', 'd-', 'f+', 'f-', 't+', 't-'], new: ['t-'], dg: 1, rows: 4, head: 3, max: 39 },
    { n: 'Friends of 5 and 10 together: adding', use: ['d+', 'd-', 'f+', 'f-', 't+', 't-', 'm+'], new: ['m+'], dg: 1, rows: 4, head: 3, max: 59 },
    { n: 'Friends of 5 and 10 together: taking away', use: ALL, new: ['m-'], dg: 1, rows: 5, head: 3, max: 59 },
    { n: 'Two digits, 3 numbers', use: ALL, new: ALL, dg: 2, rows: 3, head: 2, max: 199 },
    { n: 'Two digits, 5 numbers', use: ALL, new: ALL, dg: 2, rows: 5, head: 3, max: 399 },
    { n: 'Two digits times one digit', use: ALL, new: ALL, dg: 2, rows: 2, head: 2, max: 891, times: 1 },
    { n: 'Three digits, 3 numbers', use: ALL, new: ALL, dg: 3, rows: 3, head: 2, max: 1999 },
    { n: 'Three digits, 5 numbers', use: ALL, new: ALL, dg: 3, rows: 5, head: 3, max: 3999 } ];
  /** A sum for one step of the course: every movement in it is one that he has learned, and at least one is the new one. */
  A.sum = (i, o = {}) => {
    const k = A.SK[i], rows = o.rows || k.rows, dg = o.dg || k.dg, lo = dg === 1 ? 1 : 10 ** (dg - 1), hi = 10 ** dg - 1;
    if (k.times && !o.plus) { const a = R(12, 99), b = R(2, 9); return a % 10 ? { a, b, ans: a * b, nums: [a, b], x: 1, i } : A.sum(i, o); }
    const nw = o.want ? [o.want] : k.new;
    for (let t = 0; t < 4000; t++) {
      const nums = [R(lo, hi)]; let tot = nums[0], fresh = 0, bad = false;
      while (nums.length < rows && !bad) {
        let ok = false; for (let q = 0; q < 24 && !ok; q++) { const minus = !o.plus && k.use.some(x => x[1] === '-') && Math.random() < (nw.length === 1 && nw[0][1] === '-' ? .62 : .4), n = R(lo, hi) * (minus ? -1 : 1); if (tot + n <= 0 || tot + n > k.max || n === -nums[nums.length - 1]) continue; const s = A.steps(tot, n).list; if (s.some(x => !k.use.includes(x.k))) continue; fresh += s.filter(x => nw.includes(x.k)).length; nums.push(n); tot += n; ok = true; }
        bad = !ok;
      }
      if (!bad && (fresh || o.any)) return { nums, ans: tot, i };
    }
    return { nums: [2, 1], ans: 3, i };
  };
  /** The one movement that is taught, alone: total and number, so that he sees it again and again. */
  A.one = i => { const k = A.SK[i]; for (let t = 0; t < 4000; t++) { const lo = 10 ** (k.dg - 1), n = R(lo, 10 ** k.dg - 1) * (k.new.some(x => x[1] === '-') && (k.new.every(x => x[1] === '-') || Math.random() < .5) ? -1 : 1), tot = R(n < 0 ? -n : 1, Math.min(k.max, 10 ** k.dg * 2 - 1)); if (tot + n < 0 || tot + n > k.max) continue; const s = A.steps(tot, n).list; if (s.every(x => k.use.includes(x.k)) && s.some(x => k.new.includes(x.k))) return { tot, n, list: s }; } return { tot: 1, n: 2, list: A.steps(1, 2).list }; };
  const W5 = ['no', 'one', 'two', 'three', 'four'];
  /** What the fingers do, in simple words. */
  A.say = s => {
    const n = s.n, rod = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands'][s.rod], f = 5 - n, t = 10 - n, on = v => v >= 5 ? v === 5 ? 'the 5 bead' : `the 5 bead and ${v - 5}` : `${v}`;
    return `${s.carry ? 'Then, on the' : 'On the'} ${rod} rod: ${{ 'd+': () => `push ${on(n)} to the bar.`, 'd-': () => `take ${on(n)} away from the bar.`, 'f+': () => `+${n} is +5 and −${f}. Push the 5 bead down and take ${f} away.`, 'f-': () => `−${n} is −5 and +${f}. Push ${f} up and take the 5 bead away.`, 't+': () => `+${n} is −${t} and +10. Take ${on(t)} away, then 1 more on the next rod.`, 't-': () => `−${n} is −10 and +${t}. Take 1 from the next rod, then push ${on(t)} to the bar.`, 'm+': () => `+${n} is +10 and −${t}, and −${t} is −5 and +${5 - t}. Push ${5 - t} up, take the 5 bead away, then 1 more on the next rod.`, 'm-': () => `−${n} is −10 and +${t}, and +${t} is +5 and −${5 - t}. Take 1 from the next rod, push the 5 bead down and take ${5 - t} away.` }[s.k]()}`;
  };
  /** The grade that goes with the value (0 to 12): Grade 10 is where everybody starts, Grade 1 is high, then Dan 1 to 3. */
  A.grade = v => v >= 12 ? 'Dan 3' : v >= 11 ? 'Dan 2' : v >= 10 ? 'Dan 1' : `Grade ${10 - Math.floor(v)}`;
  /* the flashing numbers: how many, how long each one stays (ms), digits */
  A.FL = [[2, 2000, 1], [3, 1900, 1], [3, 1500, 1], [4, 1500, 1], [4, 1200, 1], [5, 1200, 1], [5, 1000, 1], [6, 1000, 1], [7, 900, 1], [8, 800, 1], [10, 750, 1], [3, 1800, 2], [3, 1500, 2], [4, 1500, 2], [5, 1300, 2], [6, 1200, 2], [8, 1000, 2], [10, 900, 2], [3, 1800, 3], [5, 1500, 3], [8, 1200, 3], [10, 1000, 3]];
  A.flash = (lv, sk) => { const [rows, ms, dg] = A.FL[Math.max(0, Math.min(A.FL.length - 1, lv))]; let i = Math.max(1, Math.min(sk, 7)); if (dg === 2) i = 9; if (dg === 3) i = 12; return { ...A.sum(i, { rows, dg, any: true }), ms }; };
  /** Points for one session: 8 for doing it to the end, up to 12 more for right answers at the first try. */
  A.points = (right, all) => all ? 8 + Math.round(12 * Math.max(0, Math.min(1, (right / all - .4) / .55))) : 0;
  /** After a session: how far he has come in his step of the course. up/down: whole steps; f = abacus, h = in the head. */
  A.grow = (S, f, h) => { const o = { sk: S.sk, m: S.m }, a = f * .55 + h * .45; let d = a >= .93 ? .5 : a >= .8 ? .35 : a >= .65 ? .15 : a >= .5 ? 0 : -.25; o.m = Math.round((o.m + d) * 100) / 100; if (o.m >= .99) { o.sk = Math.min(12, o.sk + 1); o.m = S.sk === 12 ? 1 : 0; } else if (o.m < 0) { if (o.sk && S.low) { o.sk--; o.m = .5; } else o.m = 0; } o.low = d < 0 ? 1 : 0; return o; };
})(typeof window === 'undefined' ? globalThis : window);
