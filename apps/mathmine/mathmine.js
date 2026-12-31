'use strict';
/* Speed Math Mine — fast-facts practice for Joshua (7), all in English.
 *
 * Four tunnels a day (3 points each): Add & Subtract · Times Tables (0–12) · Division · Zero Power.
 * Each tunnel is a ladder of skills. Every skill has 5 depths — Stone, Iron, Gold, Emerald, Diamond — and each depth
 * has a time limit per question (Stone = 3× the Diamond goal … Diamond = the goal, e.g. 3 s for a times-table fact).
 * A round is 20 questions: mostly the newest skill, plus review. Wrong or too-slow facts come back later in the round
 * and must be answered again. A skill digs one depth deeper after a round with ≥90% right first time and ≥80% inside
 * the time limit; reaching Gold opens the next skill; reaching Diamond earns a +2 bonus.
 * Every fact remembers how well it is known (box 0–5), so slow or forgotten facts are asked more often.
 * An answer is checked only when Enter (✓) is pressed, so a slip of the finger can be fixed first.
 * After the 4 tunnels: Match-Up (3 points) — match 8 mixed + − × ÷ facts to their answers in 64 s; a wrong match or
 * running out of time starts a new set, until 2 sets are done.
 * Testing: ?fast=1 shows the answer under the question. */
(function () {
  const APP = 'mathmine';
  const HUB = KX.requireApp(APP);
  if (!HUB) return;
  const QS = new URLSearchParams(location.search);
  const CHEAT = QS.has('fast');
  const FIVE = HUB.kid.username === 'joshuagao';   // Dad's rule: points only when all five parts are finished (the server keeps them waiting, _math_release)
  const PTS = 3, BONUS = 2, ROUND = 20, START = '2026-12-21';

  const $ = (s, el = document) => el.querySelector(s);
  const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const rand = n => Math.floor(Math.random() * n);
  const pick = a => a[rand(a.length)];
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const today = () => KX.dayKey();
  const s1 = x => (Math.round(x * 10) / 10).toFixed(1);

  /* ---------- storage ---------- */
  const KEY = KX.key('mathmine-v1');
  const St = Object.assign({ stage: {}, facts: {}, days: {}, hist: {}, seen: {}, voice: true, diamonds: 0 }, KX.ls.get(KEY, {}));
  const save = () => KX.ls.set(KEY, St);
  const dayRec = () => St.days[today()] || (St.days[today()] = { done: {} });

  /* ---------- facts ---------- */
  const OPS = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b };
  const F = (a, op, b) => ({ k: `${a}${op}${b}`, a, op, b, ans: OPS[op](a, b) });
  const WORD = { '+': 'plus', '−': 'minus', '×': 'times', '÷': 'divided by' };
  const said = f => `${f.a} ${WORD[f.op]} ${f.b} is ${f.ans}`;
  const both = (a, b) => (a === b ? [F(a, '×', b)] : [F(a, '×', b), F(b, '×', a)]);
  const timesFacts = ts => { const m = new Map(); ts.forEach(t => range(0, 12).forEach(n => both(t, n).forEach(f => m.set(f.k, f)))); return [...m.values()]; };
  const divFacts = ds => { const out = []; ds.forEach(d => range(0, 12).forEach(q => { if (d * q <= 99) out.push(F(d * q, '÷', d)); })); return out; };
  const tens = n => Math.round(n / 10) % 10, ones = n => n % 10;

  /* Special rhymes for the hardest facts (said in both orders). */
  const RHYME = {
    '3×4': '1, 2, 3, 4 — 12 is 3 × 4!', '6×6': '6 × 6 = 36, pick up sticks!', '6×7': '6 × 7 = 42, tie your shoe!',
    '6×8': '6 × 8 = 48, don\'t be late!', '7×7': '7 × 7 = 49, feeling fine!', '7×8': '5, 6, 7, 8 — 56 is 7 × 8!',
    '8×8': '8 × 8 = 64, shut the door!', '6×9': '6 × 9 = 54, knock on the door!', '7×9': '7 × 9 = 63, climb the tree!',
    '8×9': '8 × 9 = 72, glue the shoe!', '9×9': '9 × 9 = 81, now we\'re done!', '4×8': '4 × 8 = 32, shut the door and tie your shoe!',
    '12×12': '12 × 12 = 144 — a "gross" of things!', '3×8': '3 × 8 = 24, close the door!', '4×7': '4 × 7 = 28, open the gate!',
  };
  const rhymeFor = (a, b) => RHYME[`${a}×${b}`] || RHYME[`${b}×${a}`] || '';

  /** One short "how to think about it" line for this exact fact. */
  function hintFor(f) {
    const { a, b, op, ans } = f;
    const z = n => n >= 10 && n % 10 === 0;
    if (op === '+') {
      if (a < 10 && b < 10 && ans > 10) { const big = Math.max(a, b), sm = Math.min(a, b), need = 10 - big; return `Make a ten: ${big} + ${need} = 10, then 10 + ${sm - need} = ${ans}.`; }
      if (a >= 10 && b < 10) return ones(a) + b >= 10 ? `Ones: ${ones(a)} + ${b} = ${ones(a) + b}, so the tens go up one → ${ans}.` : `Keep the tens, add the ones: ${ones(a)} + ${b} = ${ones(a) + b} → ${ans}.`;
      if (a >= 10 && b >= 10) return `Tens first: ${a - ones(a)} + ${b - ones(b)} = ${a - ones(a) + b - ones(b)}, then add ${ones(a)} + ${ones(b)} → ${ans}.`;
      return `Start with the big number and count on: ${Math.max(a, b)} … ${ans}.`;
    }
    if (op === '−') {
      if (a > 10 && a < 20 && b < 10 && ans < 10) { const d = a - 10; return `Back to ten: ${a} − ${d} = 10, then 10 − ${b - d} = ${ans}.`; }
      if (a >= 20 && b < 10) return ones(a) >= b ? `Take from the ones: ${ones(a)} − ${b} = ${ones(a) - b} → ${ans}.` : `Jump to the ten: ${a} − ${ones(a)} = ${a - ones(a)}, then − ${b - ones(a)} more → ${ans}.`;
      if (b >= 10) return `Take away the tens: ${a} − ${b - ones(b)} = ${a - b + ones(b)}, then the ones: − ${ones(b)} → ${ans}.`;
      return `Think addition: ${b} + ? = ${a}. The answer is ${ans}.`;
    }
    if (op === '×') {
      if (a === 0 || b === 0) return `Anything times 0 is 0 — zero groups means nothing!`;
      if ((z(a) && a % 100 && b < 10) || (z(b) && b % 100 && a < 10) || (z(a) && z(b)) || a % 100 === 0 || b % 100 === 0) {
        if (a === 10 || b === 10) return `Times 10: put one zero on the end → ${ans}.`;
        if (a === 100 || b === 100) return `Times 100: put two zeros on the end → ${ans}.`;
        const za = String(a).match(/0*$/)[0].length, zb = String(b).match(/0*$/)[0].length;
        const sa = a / 10 ** za, sb = b / 10 ** zb;
        return `Hide the zeros: ${sa} × ${sb} = ${sa * sb}, then put back ${za + zb} zero${za + zb > 1 ? 's' : ''} → ${ans}.`;
      }
      const r = rhymeFor(a, b); if (r) return r;
      const t = [a, b].includes(1) ? 1 : [a, b].includes(2) ? 2 : [a, b].includes(5) ? 5 : [a, b].includes(11) ? 11 : [a, b].includes(9) ? 9 : [a, b].includes(12) ? 12 : [a, b].includes(4) ? 4 : [a, b].includes(3) ? 3 : [a, b].includes(6) ? 6 : [a, b].includes(8) ? 8 : 7;
      const n = a === t ? b : a;
      return {
        1: `Times 1 stays the same: ${ans}.`, 2: `Double it: ${n} + ${n} = ${ans}.`, 5: `Half of ${n} × 10: half of ${n * 10} = ${ans}.`,
        11: n <= 9 ? `Times 11: write ${n} twice → ${ans}.` : `11 × ${n} = 10 × ${n} + ${n} = ${ans}.`,
        9: `Times 10, take one away: ${n * 10} − ${n} = ${ans}.`, 12: `Times 10 plus times 2: ${n * 10} + ${n * 2} = ${ans}.`,
        4: `Double, double: ${n} → ${n * 2} → ${ans}.`, 3: `Double, then one more: ${n * 2} + ${n} = ${ans}.`,
        6: `Five ${n}s plus one more: ${n * 5} + ${n} = ${ans}.`, 8: `Double, double, double: ${n} → ${n * 2} → ${n * 4} → ${ans}.`,
        7: `Five ${n}s plus two ${n}s: ${n * 5} + ${n * 2} = ${ans}.`,
      }[t];
    }
    // ÷
    if (a === 0) return `0 shared into any groups is 0.`;
    const za = String(a).match(/0*$/)[0].length, zb = String(b).match(/0*$/)[0].length;
    if (zb > 0) return `Cross out ${zb} zero${zb > 1 ? 's' : ''} on both: ${a / 10 ** zb} ÷ ${b / 10 ** zb} = ${ans}.`;
    if (za > 0 && a >= 100 || (za > 0 && a / 10 > 9 && (a / 10) % b === 0 && b > 1 && a % (b * 10) === 0 && za)) {
      const sa = a / 10 ** za; if (sa % b === 0) return `Hide the zeros: ${sa} ÷ ${b} = ${sa / b}, then put back ${za} zero${za > 1 ? 's' : ''} → ${ans}.`;
      return `${a} is ${a / 10} tens. ${a / 10} ÷ ${b} = ${a / 10 / b} → ${a / 10 / b} tens = ${ans}.`;
    }
    if (b === 1) return `Divided by 1 stays the same: ${ans}.`;
    if (a === b) return `A number divided by itself is 1.`;
    if (b === 2) return `Halve it: half of ${a} is ${ans}.`;
    return `Times backwards: ${b} × ? = ${a} → ${b} × ${ans} = ${a}.`;
  }

  /* ---------- skills ---------- */
  const rx = (lo, hi) => lo + rand(hi - lo + 1);
  const T = {
    as: { emoji: '➕', name: 'Add & Subtract', tip: 'Count on, make a ten, think addition.' },
    mul: { emoji: '✖️', name: 'Times Tables', tip: 'Learn one table at a time — then mix them.' },
    div: { emoji: '➗', name: 'Division', tip: 'Division is times backwards.' },
    zero: { emoji: '0️⃣', name: 'Zero Power', tip: 'Hide the zeros, work it out, put the zeros back.' },
  };
  const SKILLS = [
    { id: 'a10', g: 'as', name: 'Add to 10', goal: 3, all: () => range(1, 9).flatMap(a => range(1, 10 - a).map(b => F(a, '+', b))),
      how: 'Start with the bigger number, then count on the smaller one. Learn the friends of 10.', rhyme: '1+9, 2+8, 3+7, 4+6, 5+5 — friends of ten!', ex: '3 + 6 → start at 6: 7, 8, 9 → 9' },
    { id: 's10', g: 'as', name: 'Take away within 10', goal: 3, all: () => range(1, 10).flatMap(a => range(0, a).map(b => F(a, '−', b))),
      how: 'Think addition: 9 − 4 = ? is the same as 4 + ? = 9.', rhyme: 'Take away? Add the other way!', ex: '8 − 5 → 5 + 3 = 8 → 3' },
    { id: 'a20', g: 'as', name: 'Add to 20 (make a ten)', goal: 3, all: () => range(2, 9).flatMap(a => range(2, 9).map(b => F(a, '+', b))).filter(f => f.ans > 10),
      how: 'Fill up to 10 first, then add what is left. Doubles help too: 6 + 7 = 6 + 6 + 1.', rhyme: 'Fill the ten, then add again!', ex: '8 + 5 → 8 + 2 = 10, 10 + 3 = 13' },
    { id: 's20', g: 'as', name: 'Take away from teens', goal: 3, all: () => range(11, 18).flatMap(a => range(2, 9).map(b => F(a, '−', b))).filter(f => f.ans <= 9),
      how: 'Go back to 10 first, then take away the rest.', rhyme: 'Back to ten, then down again!', ex: '14 − 6 → 14 − 4 = 10, 10 − 2 = 8' },
    { id: 'a21', g: 'as', name: '2-digit + 1-digit', goal: 4, gen: () => { const b = rx(1, 9); const a = rx(1, 8) * 10 + rx(0, 9 - b); return F(a, '+', b); },
      how: 'Add the ones. The tens stay the same.', rhyme: 'Ones with ones, tens stay put!', ex: '43 + 5 → 3 + 5 = 8 → 48' },
    { id: 's21', g: 'as', name: '2-digit − 1-digit', goal: 4, gen: () => { const b = rx(1, 9); const a = rx(1, 9) * 10 + rx(b, 9); return F(a, '−', b); },
      how: 'Take away from the ones. The tens stay the same.', rhyme: 'Ones from ones, tens stay put!', ex: '58 − 3 → 8 − 3 = 5 → 55' },
    { id: 'a21c', g: 'as', name: '2-digit + 1-digit across 10', goal: 5, gen: () => { const o = rx(2, 9); const b = rx(10 - o, 9); return F(rx(1, 8) * 10 + o, '+', b); },
      how: 'If the ones make more than 10, the tens go up by one.', rhyme: 'Over ten? Tens go up again!', ex: '47 + 6 → 7 + 6 = 13 → 53' },
    { id: 's21c', g: 'as', name: '2-digit − 1-digit across 10', goal: 5, gen: () => { const o = rx(0, 7); const b = rx(o + 1, 9); return F(rx(2, 9) * 10 + o, '−', b); },
      how: 'Not enough ones? Jump down to the ten first, then take the rest.', rhyme: 'Jump to the ten, then down again!', ex: '52 − 7 → 52 − 2 = 50, 50 − 5 = 45' },
    { id: 'a22', g: 'as', name: '2-digit + 2-digit', goal: 7, gen: () => { const a = rx(11, 89); let b = rx(11, 99 - a); if (b < 10) b = 10 + rx(0, 9); return F(a, '+', Math.min(b, 99 - a)); },
      how: 'Tens first, then ones, then put them together.', rhyme: 'Tens with tens, ones with ones!', ex: '34 + 25 → 30 + 20 = 50, 4 + 5 = 9 → 59' },
    { id: 's22', g: 'as', name: '2-digit − 2-digit', goal: 8, gen: () => { const a = rx(30, 99); const b = rx(11, a - 10); return F(a, '−', b); },
      how: 'Take away the tens, then the ones.', rhyme: 'Tens go first, ones go last!', ex: '75 − 32 → 75 − 30 = 45, 45 − 2 = 43' },

    { id: 'x01', g: 'mul', name: '× 0 and × 1', goal: 3, all: () => timesFacts([0, 1]), how: 'Times 0 is always 0. Times 1 stays the same.', rhyme: 'Zero groups? Zero! One group? Same!', ex: '0 × 8 = 0 · 1 × 8 = 8' },
    { id: 'x2', g: 'mul', name: '× 2', goal: 3, all: () => timesFacts([2]), how: 'Times 2 means double it.', rhyme: 'Two times? Double it!', ex: '7 × 2 = 7 + 7 = 14' },
    { id: 'x10', g: 'mul', name: '× 10', goal: 3, all: () => timesFacts([10]), how: 'Times 10: write a zero on the end.', rhyme: 'Times ten? Add a zero, then!', ex: '6 × 10 = 60' },
    { id: 'x5', g: 'mul', name: '× 5', goal: 3, all: () => timesFacts([5]), how: 'Fives end in 5 or 0, like minutes on a clock. Or take half of times 10.', rhyme: 'Five, ten, fifteen, twenty — fives tick like a clock!', ex: '5 × 7 = half of 70 = 35' },
    { id: 'x11', g: 'mul', name: '× 11', goal: 3, all: () => timesFacts([11]), how: 'Up to 9, write the number twice. Then: 11 × 10 = 110, 11 × 11 = 121, 11 × 12 = 132.', rhyme: 'Eleven makes twins: 3 → 33!', ex: '11 × 7 = 77' },
    { id: 'x3', g: 'mul', name: '× 3', goal: 3, all: () => timesFacts([3]), how: 'Double it, then add one more.', rhyme: '3, 6, 9 — 12, 15, 18 — 21, 24, 27, 30!', ex: '3 × 7 = 14 + 7 = 21' },
    { id: 'x4', g: 'mul', name: '× 4', goal: 3, all: () => timesFacts([4]), how: 'Double, then double again.', rhyme: 'Four? Double, double more!', ex: '4 × 6 → 12 → 24' },
    { id: 'x9', g: 'mul', name: '× 9', goal: 3, all: () => timesFacts([9]), how: 'Times 10, take one away. The two digits always add up to 9.', rhyme: 'Nines: ten times, minus one time!', ex: '9 × 7 = 70 − 7 = 63 (6 + 3 = 9)' },
    { id: 'x6', g: 'mul', name: '× 6', goal: 3, all: () => timesFacts([6]), how: 'Five times, plus one more group. With an even number, 6 × it ends in that number.', rhyme: '6 × 6 = 36, pick up sticks! 6 × 8 = 48, don\'t be late!', ex: '6 × 7 = 35 + 7 = 42' },
    { id: 'x8', g: 'mul', name: '× 8', goal: 3, all: () => timesFacts([8]), how: 'Double, double, double!', rhyme: '8 × 8 = 64, shut the door!', ex: '8 × 7 → 14 → 28 → 56' },
    { id: 'x7', g: 'mul', name: '× 7', goal: 3, all: () => timesFacts([7]), how: 'Five times plus two times.', rhyme: '5, 6, 7, 8 — 56 is 7 × 8! 7 × 7 = 49, feeling fine!', ex: '7 × 6 = 30 + 12 = 42' },
    { id: 'x12', g: 'mul', name: '× 12', goal: 3, all: () => timesFacts([12]), how: 'Times 10 plus times 2.', rhyme: '12 × 12 = 144!', ex: '12 × 7 = 70 + 14 = 84' },
    { id: 'xmix', g: 'mul', name: 'All tables mixed', goal: 3, all: () => timesFacts(range(0, 12)), how: 'Every table from 0 to 12, all mixed up. Use your favourite trick for each one.', rhyme: 'Know them fast, make them last!', ex: '7 × 8, 9 × 6, 12 × 4 …' },

    { id: 'd2', g: 'div', name: '÷ 1 and ÷ 2', goal: 3, all: () => divFacts([1, 2]), how: 'Divided by 1 stays the same. Divided by 2 means halve it.', rhyme: 'Share by two? Half for me, half for you!', ex: '16 ÷ 2 = 8' },
    { id: 'd5', g: 'div', name: '÷ 5', goal: 3, all: () => divFacts([5]), how: 'Think of the 5 times table: 5 × ? = the number. Or double it and drop the zero.', rhyme: 'Fives: double, then drop the zero!', ex: '35 ÷ 5 → 70 → 7' },
    { id: 'd3', g: 'div', name: '÷ 3', goal: 3.5, all: () => divFacts([3]), how: 'Times backwards: 3 × ? = the number.', rhyme: 'Division is times in reverse!', ex: '24 ÷ 3 → 3 × 8 = 24 → 8' },
    { id: 'd4', g: 'div', name: '÷ 4', goal: 3.5, all: () => divFacts([4]), how: 'Halve it, then halve again.', rhyme: 'Four? Half, and half once more!', ex: '28 ÷ 4 → 14 → 7' },
    { id: 'd9', g: 'div', name: '÷ 9', goal: 3.5, all: () => divFacts([9]), how: 'Times backwards with the 9 table. From 18 to 90, the answer is the tens digit plus one.', rhyme: 'Nines: tens digit, plus one — done! (99 ÷ 9 = 11)', ex: '63 ÷ 9 → 6 + 1 = 7' },
    { id: 'd6', g: 'div', name: '÷ 6', goal: 3.5, all: () => divFacts([6]), how: 'Times backwards: 6 × ? = the number.', rhyme: 'Division is times in reverse!', ex: '42 ÷ 6 → 6 × 7 = 42 → 7' },
    { id: 'd8', g: 'div', name: '÷ 8', goal: 3.5, all: () => divFacts([8]), how: 'Halve it three times.', rhyme: 'Eight? Half, half, half — great!', ex: '56 ÷ 8 → 28 → 14 → 7' },
    { id: 'd7', g: 'div', name: '÷ 7', goal: 3.5, all: () => divFacts([7]), how: 'Times backwards with the 7 table.', rhyme: '56 ÷ 7 = 8: 5, 6, 7, 8!', ex: '49 ÷ 7 = 7' },
    { id: 'dmix', g: 'div', name: 'All division mixed', goal: 3.5, all: () => divFacts(range(1, 9)), how: 'Every division fact, all mixed. Ask yourself the times question.', rhyme: 'Division is times in reverse!', ex: '72 ÷ 8 = 9 · 54 ÷ 6 = 9' },

    { id: 'z10', g: 'zero', name: '× 0, × 10, × 100, ÷ 10', goal: 3.5,
      all: () => [...range(1, 12).flatMap(n => [F(n, '×', 10), F(10, '×', n), F(n * 10, '÷', 10)]), ...range(1, 9).map(n => F(n, '×', 100)),
        F(0, '×', 37), F(58, '×', 0), F(100, '×', 0), F(0, '×', 250), F(99, '×', 0), F(0, '×', 1000)],
      how: 'Times 10: add one zero. Times 100: add two zeros. Divided by 10: take one zero off. Times 0: always 0!', rhyme: 'Big or small, times zero — zero for all!', ex: '7 × 100 = 700 · 80 ÷ 10 = 8 · 345 × 0 = 0' },
    { id: 'zt', g: 'zero', name: 'Tens × 1-digit', goal: 5, gen: () => { const a = rx(2, 9) * 10, b = rx(2, 9); return Math.random() < .5 ? F(a, '×', b) : F(b, '×', a); },
      how: 'Cover the zero, multiply the small numbers, then put the zero back.', rhyme: 'Hide the zero, times, then show the zero!', ex: '30 × 4 → 3 × 4 = 12 → 120' },
    { id: 'zh', g: 'zero', name: 'Hundreds × 1-digit', goal: 5, gen: () => { const a = rx(2, 9) * 100, b = rx(2, 9); return Math.random() < .5 ? F(a, '×', b) : F(b, '×', a); },
      how: 'Cover both zeros, multiply, then put both zeros back.', rhyme: 'Count the zeros, keep the zeros!', ex: '300 × 3 → 3 × 3 = 9 → 900' },
    { id: 'ztt', g: 'zero', name: 'Tens × tens', goal: 6, gen: () => F(rx(1, 9) * 10, '×', rx(2, 9) * 10),
      how: 'Multiply the small numbers, then add BOTH zeros. Careful: 4 × 5 = 20 already has its own zero!', rhyme: 'One zero plus one zero makes two zeros!', ex: '20 × 30 → 2 × 3 = 6 → 600 · 40 × 50 → 20 → 2000' },
    { id: 'zd', g: 'zero', name: 'Zeros ÷ 1-digit', goal: 6, gen: () => { const b = rx(2, 9), q = rx(1, 9), m = Math.random() < .7 ? 10 : 100; return F(b * q * m, '÷', b); },
      how: 'Hide the zeros, divide, then put the zeros back.', rhyme: 'Hide the zero, share, then show the zero!', ex: '600 ÷ 3 → 6 ÷ 3 = 2 → 200 · 120 ÷ 4 → 12 ÷ 4 = 3 → 30' },
    { id: 'zdd', g: 'zero', name: 'Zeros ÷ tens', goal: 7, gen: () => { const b = rx(2, 9), q = rx(1, 9), m = Math.random() < .5 ? 1 : 10; return F(b * q * 10 * m, '÷', b * 10); },
      how: 'Cross out the same number of zeros on both numbers, then divide.', rhyme: 'Cross a zero here, cross a zero there!', ex: '600 ÷ 30 → 60 ÷ 3 = 20 · 240 ÷ 60 → 24 ÷ 6 = 4' },
  ];
  const SK = Object.fromEntries(SKILLS.map(s => [s.id, s]));
  SKILLS.forEach(s => { if (s.all) s.list = s.all(); });
  const inGroup = g => SKILLS.filter(s => s.g === g);

  /* depths */
  const DEPTH = [
    { name: 'Stone', mult: 3, ore: null }, { name: 'Iron', mult: 2.2, ore: '#e3b99a' }, { name: 'Gold', mult: 1.6, ore: '#fcee4b' },
    { name: 'Emerald', mult: 1.25, ore: '#41f384' }, { name: 'Diamond', mult: 1, ore: '#5decf5' },
  ];
  const oreCache = {};
  function oreURL(d) {   // 16×16 stone block with specks of ore colour
    if (oreCache[d]) return oreCache[d];
    const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); const r = Blocks.rng(77 + d * 13);
    const st = ['#7f7f7f', '#747474', '#8f8f8f', '#686868'];
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { g.fillStyle = st[Math.floor(r() * 4)]; g.fillRect(x, y, 1, 1); }
    const col = d === 'x' ? '#c0392b' : DEPTH[d] && DEPTH[d].ore;
    if (col) for (let i = 0; i < 6; i++) { const x = 1 + Math.floor(r() * 12), y = 1 + Math.floor(r() * 12); g.fillStyle = '#222'; g.fillRect(x + 1, y + 1, 2, 2); g.fillStyle = col; g.fillRect(x, y, 2, 2); }
    return (oreCache[d] = c.toDataURL());
  }
  const oreImg = (d, size = 22) => `<img alt="" src="${oreURL(d)}" width="${size}" height="${size}" style="image-rendering:pixelated;border:2px solid #000">`;
  const stageOf = id => St.stage[id] || 0;
  const digits = n => String(n).length;
  const ENTER_T = 0.5;   // extra time for pressing Enter
  const limitFor = (s, f, d = stageOf(s.id)) => s.goal * DEPTH[d].mult + 0.6 * (digits(f.ans) - 1) + ENTER_T;
  const goalFor = (s, f) => s.goal + 0.6 * (digits(f.ans) - 1) + ENTER_T;

  /** Opened skills: the first one, and each next one once the one before reached Gold. */
  function opened(g) {
    const list = inGroup(g), out = [];
    for (const s of list) { out.push(s); if (stageOf(s.id) < 2) break; }
    return out;
  }
  const frontier = g => opened(g).filter(s => stageOf(s.id) < 4).slice(-1)[0] || opened(g).slice(-1)[0];

  /* fact memory: box 0 (new/wrong) … 5 (lightning fast every time) */
  const box = k => (St.facts[k] ? St.facts[k].b : 0);
  function remember(f, ok, ms, s) {
    const r = St.facts[f.k] || (St.facts[f.k] = { b: 0, n: 0 });
    r.n++; r.t = Math.round(ms);
    if (!ok) r.b = 0;
    else if (ms / 1000 <= goalFor(s, f)) r.b = Math.min(5, r.b + 1);
    else if (ms / 1000 <= limitFor(s, f)) r.b = Math.min(3, r.b + 1);
    else r.b = Math.max(0, r.b - 1);
  }

  /** Pick n facts from a skill, preferring ones that are not known yet. */
  function draw(s, n, avoid) {
    const out = [];
    if (s.list) {
      for (let i = 0; i < n; i++) {
        const pool = s.list.filter(f => !avoid.has(f.k));
        if (!pool.length) break;
        const w = pool.map(f => 1 + (5 - box(f.k)) * 2);
        let x = Math.random() * w.reduce((a, b) => a + b, 0), j = 0;
        while (x > w[j]) { x -= w[j]; j++; }
        out.push(pool[j]); avoid.add(pool[j].k);
      }
    } else {
      let tries = 0;
      while (out.length < n && tries++ < 200) { const f = s.gen(); if (!avoid.has(f.k)) { avoid.add(f.k); out.push(f); } }
    }
    return out.map(f => ({ f, s }));
  }

  function buildRound(g, focusId) {
    const avoid = new Set();
    const focus = focusId ? SK[focusId] : frontier(g);
    const older = focusId ? [] : opened(g).filter(s => s !== focus);
    const nReview = older.length ? 6 : 0;
    let qs = draw(focus, ROUND - nReview, avoid);
    for (let i = 0; i < nReview; i++) qs = qs.concat(draw(pick(older), 1, avoid));
    if (qs.length < ROUND) qs = qs.concat(draw(focus, ROUND - qs.length, new Set()));
    return { g, focus, qs: shuffle(qs).slice(0, ROUND), practice: !!focusId };
  }

  /* ---------- voice & sounds ---------- */
  const speak = t => { if (St.voice) KXVoice.speak(t, { lang: 'en-US', rate: 0.95 }); };
  const snd = k => Blocks.sound(k);

  /* ---------- screens ---------- */
  const SCREENS = ['home', 'run', 'results', 'book', 'pick', 'match'];
  const show = id => { SCREENS.forEach(x => { $('#' + x).hidden = x !== id; }); scrollTo(0, 0); };
  $('#demo').hidden = KX.LIVE;

  function streak() {
    let n = 0; const d = new Date(); const hit = k => St.days[k] && Object.keys(St.days[k].done || {}).length;
    if (!hit(KX.dayKey(d))) d.setDate(d.getDate() - 1);
    while (hit(KX.dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  const mastered = () => Object.values(St.facts).filter(r => r.b >= 5).length;

  function renderHome() {
    show('home');
    $('#voice').checked = !!St.voice;
    const rec = dayRec(); const doneN = Object.keys(rec.done).length;
    const stats = $('#stats'); stats.replaceChildren();
    const stat = (icon, n, t) => { const d = mk('div', 'stat panel dark', `<span style="font-size:30px">${icon}</span><div><b>${n}</b><small>${t}</small></div>`); stats.append(d); };
    const waits = FIVE && doneN < 5 ? rec.wait || 0 : 0;
    stat('⭐', `${doneN * PTS + (rec.bonus || 0) - waits}`, `points today (${doneN}/5 done)`);
    { const o = $('#five'); if (o) o.remove(); if (FIVE) { const f = mk('div', 'five panel dark', doneN >= 5 ? '<b>All 5 are finished. The points are yours!</b>'
      : `<b>${doneN ? `${doneN} of 5 finished. ${5 - doneN} more to go!` : 'Finish all 5 to get your points.'}</b><span>${doneN ? `${waits ? `${waits} points are waiting. ` : ''}You get them when all 5 are finished. Stop now, and there are no points.` : 'The points come at the end, all together. Stop before, and there are no points.'}</span>`);
      f.id = 'five'; stats.after(f); } }
    stat(oreImg(4, 30), mastered(), 'facts at lightning speed');
    stat('🔥', streak(), 'day streak');
    stat('💎', St.diamonds || 0, 'skills dug to Diamond');

    const box = $('#tunnels'); box.replaceChildren();
    for (const g of Object.keys(T)) {
      const s = frontier(g), d = stageOf(s.id), done = rec.done[g];
      const b = mk('button', `tun panel ${done ? 'dark done' : 'planks'}`);
      b.type = 'button';
      b.innerHTML = `<span class="ic">${T[g].emoji}</span><span class="nm">${T[g].name}</span>
        <span class="sk">Now digging: ${s.name}</span>
        <span class="st">${oreImg(d)} ${DEPTH[d].name} layer</span>
        <span class="depth">${DEPTH.map((x, i) => `<i style="background-image:url(${oreURL(i)});opacity:${i <= d ? 1 : .25}"></i>`).join('')}</span>
        <span class="goal">⏱ ${s1(s.goal * DEPTH[d].mult)} s per answer · goal ${s1(s.goal)} s</span>
        <span class="badge ${done ? 'ok' : 'go'}">${done ? (FIVE && doneN < 5 ? '✓ Finished · points wait' : '✓ +3 ⭐ — dig again') : FIVE ? '▶ Dig' : '▶ Dig · +3 ⭐'}</span>`;
      b.onclick = () => startRound(g);
      box.append(b);
    }
    // Match-Up: opens after today's 4 tunnels
    const ready = Object.keys(T).every(g => rec.done[g]), mdone = rec.done.match;
    const m = mk('button', `tun panel ${mdone ? 'dark done' : ready ? 'planks' : 'dark'}`);
    m.type = 'button';
    m.innerHTML = `<span class="ic">🔗</span><span class="nm">Match-Up</span>
      <span class="sk">8 mixed facts: + − × ÷</span>
      <span class="goal">⏱ ${MATCH_T} s per set · ${MATCH_NEED} sets with no mistakes</span>
      <span class="badge ${mdone ? 'ok' : 'go'}">${mdone ? '✓ +3 ⭐ — play again' : ready ? (FIVE ? '▶ Match · the last one' : '▶ Match · +3 ⭐') : '🔒 After the 4 tunnels'}</span>`;
    if (ready || mdone) m.onclick = () => startMatch(); else { m.disabled = true; m.classList.add('locked'); }
    box.append(m);

    const sp = $('#speed'); sp.replaceChildren();
    for (const g of Object.keys(T)) {
      const h = (St.hist[g] || []).slice(-12);
      const c = mk('div', 'sp panel dark');
      const max = Math.max(4, ...h.map(x => x.avg));
      c.innerHTML = `<div class="t">${T[g].emoji} ${T[g].name}</div>` + (h.length
        ? `<div class="bars">${h.map(x => `<i title="${x.d}: ${s1(x.avg)} s" style="height:${Math.round(x.avg / max * 100)}%"></i>`).join('')}</div>
           <div class="n">Last: ${s1(h[h.length - 1].avg)} s${h.length > 1 ? ` · first: ${s1(h[0].avg)} s` : ''}</div>`
        : '<div class="n">No rounds yet</div>');
      sp.append(c);
    }
  }

  /** Points that wait until all five parts are finished: what he sees, hears, and what flies to his total now. */
  function wait5(rec, pts) {
    if (!FIVE || !pts) return {}; const n = Object.keys(rec.done).length, sum = (rec.wait || 0) + pts, one = 5 - n === 1;
    if (n < 5) { rec.wait = sum; return { show: 0, line: `<b>${n} of 5 finished.</b> ${sum} points are waiting. Finish ${one ? 'the last one' : `${5 - n} more`} to get them. Stop now, and there are no points.`, say: `${one ? 'One more' : `${5 - n} more`} to go. The points come when all five are finished.` }; }
    rec.wait = 0; return { show: sum, line: `<b>All 5 finished! +${sum} ⭐ points!</b>`, say: `All five are finished! You got ${sum} points.` };
  }
  if (FIVE && window.KXNav) KXNav.guard = () => { const e = window.event, rec = dayRec(), n = Object.keys(rec.done).length;   // only when he presses a button himself, never for a call or a break
    return !(e && e.isTrusted && e.type === 'click' && n > 0 && n < 5) || confirm(`You have finished ${n} of 5. There are no points until all 5 are finished. Leave now?`); };

  /* ---------- a round ---------- */
  let R = null;
  /* Keypad like a phone/calculator: digits 7-8-9 on top, 0 wide at the bottom, ⌫ top right,
     a tall green ✓ Enter on the right, ❓ "show me" bottom left. */
  function buildPad() {
    const p = $('#pad'); p.replaceChildren();
    const add = (label, k, cls, area) => {
      const b = mk('button', 'btn ' + cls, label); b.type = 'button'; b.style.gridArea = area; b.dataset.k = k;
      b.addEventListener('pointerdown', e => { e.preventDefault(); key(k); b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 120); });
      p.append(b); return b;
    };
    ['7', '8', '9', '4', '5', '6', '1', '2', '3'].forEach(d => add(d, d, 'dg', 'd' + d));
    add('0', '0', 'dg', 'd0');
    add('⌫', 'Backspace', 'red del', 'del');
    add('✓<small>Enter</small>', 'Enter', 'green ent', 'ent');
    add('❓<small>Show me</small>', '?', 'blue help', 'help');
    padState();
  }
  function padState() {
    const e = $('#pad [data-k="Enter"]'); if (e) e.classList.toggle('off', !(R && R.typed));
  }

  function startRound(g, focusId) {
    R = buildRound(g, focusId);
    R.queue = R.qs.map(x => ({ ...x, first: true, tries: 0 }));
    R.done = []; R.combo = 0; R.best = 0; R.ores = [];
    const f = R.focus;
    if (!St.seen[f.id]) { St.seen[f.id] = 1; save(); showRecipe(f, true, () => runRound()); }
    else runRound();
  }
  function runRound() {
    show('run'); buildPad();
    $('#rName').textContent = `${T[R.g].emoji} ${R.focus.name}`;
    $('#rOres').replaceChildren();
    next();
  }

  function next() {
    if (!R.queue.length) return finish();
    R.cur = R.queue.shift();
    R.typed = ''; R.fixing = false; R.busy = false; R.t0 = performance.now(); padState();
    const { f } = R.cur;
    $('#qText').textContent = `${f.a} ${f.op} ${f.b} =`;
    $('#ansBox').textContent = CHEAT ? `(${f.ans})` : '?'; $('#ansBox').className = 'ansbox';
    $('#block').className = 'block'; $('#crack').style.backgroundImage = '';
    $('#msg').innerHTML = R.cur.first ? '' : '<span class="hint">This one came back — you can do it!</span>';
    const firstDone = R.done.filter(x => x.first).length;
    $('#rCount').textContent = `${Math.min(ROUND, firstDone + 1)} / ${ROUND}${R.queue.length + 1 > ROUND - firstDone ? ' +' + (R.queue.length + 1 - (ROUND - firstDone)) : ''}`;
    $('#rCombo').textContent = R.combo >= 3 ? `🔥 ×${R.combo}` : '⛏️';
    R.limit = limitFor(R.cur.s, f); R.slowShown = false;
    cancelAnimationFrame(R.raf); tick();
  }
  function tick() {
    if (!R || R.fixing || $('#run').hidden) return;
    const t = (performance.now() - R.t0) / 1000;
    const left = Math.max(0, R.limit - t);
    const bar = $('#bar'); bar.style.width = `${(left / R.limit) * 100}%`; bar.className = left > 0 ? '' : 'out';
    $('#secs').textContent = `${s1(t)} s`;
    $('#torchIcon').textContent = left > 0 ? '🔥' : '🪨';
    if (!left && !R.slowShown) { R.slowShown = true; $('#block').classList.add('slow'); $('#msg').innerHTML = 'Torch is out — keep going!<span class="hint">Tap ❓ if you don\'t know it.</span>'; }
    R.raf = requestAnimationFrame(tick);
  }

  /** Typing only fills the box; the answer is checked when Enter (✓) is pressed. */
  function key(k) {
    if (!R || !R.cur || R.busy || $('#run').hidden) return;
    if (k === 'Backspace') { R.typed = R.typed.slice(0, -1); }
    else if (k === 'Clear') { R.typed = ''; }
    else if (k === '?') { if (!R.fixing) wrong(true); return; }
    else if (k === 'Enter') { if (R.typed) check(); else { const b = $('#ansBox'); b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); } return; }
    else if (/^\d$/.test(k)) { if (R.typed.length < 6) R.typed = (R.typed === '0' ? '' : R.typed) + k; }
    else return;
    $('#ansBox').textContent = R.typed || (R.fixing ? '…' : '?');
    padState();
  }
  addEventListener('keydown', e => {
    if (!$('#recipe').hidden) return;
    if (!$('#match').hidden) return;
    if ($('#run').hidden) return;
    const k = e.key === 'Escape' ? 'Clear' : e.key === 'Delete' ? 'Backspace' : e.key;
    if (/^\d$/.test(k) || k === 'Backspace' || k === 'Enter' || k === 'Clear') { e.preventDefault(); key(k); }
  });

  function check() {
    const { f, s } = R.cur;
    const ok = Number(R.typed) === f.ans; if (window.KXAttn) KXAttn.answer({ ok, first: !R.fixing, q: `${f.a} ${f.op} ${f.b}`, skip: ok || R.fixing });
    if (R.fixing) {
      if (ok) { snd('pop'); R.fixing = false; R.busy = true; setTimeout(next, 250); }
      else { snd('bad'); R.typed = ''; $('#ansBox').textContent = '…'; padState(); }
      return;
    }
    if (!ok) return wrong(false);
    const ms = performance.now() - R.t0; const sec = ms / 1000;
    cancelAnimationFrame(R.raf); R.busy = true;
    const grade = sec <= goalFor(s, f) ? 4 : sec <= R.limit ? Math.max(1, stageOf(s.id)) : 0;
    if (R.cur.first) { remember(f, true, ms, s); R.done.push({ f, s, ok: true, ms, first: true, grade }); }
    R.combo++; R.best = Math.max(R.best, R.combo);
    const slow = sec > R.limit;
    if (slow && R.cur.tries < 1) requeue();
    $('#block').className = 'block ok'; $('#crack').style.backgroundImage = `url(${oreURL(grade)})`;
    $('#rOres').insertAdjacentHTML('beforeend', `<img alt="" src="${oreURL(grade)}">`);
    snd(grade === 4 ? 'ok' : 'tink');
    $('#msg').innerHTML = grade === 4 ? `⚡ ${s1(sec)} s — lightning! Diamond!` : slow ? `✓ Right, but slow (${s1(sec)} s). It will come back.` : `✓ ${s1(sec)} s`;
    setTimeout(next, grade === 4 ? 420 : 520);
  }

  function requeue() {
    const back = { ...R.cur, first: false, tries: R.cur.tries + 1 };
    R.queue.splice(Math.min(R.queue.length, 3 + rand(2)), 0, back);
  }

  function wrong(gaveUp) {
    const { f, s } = R.cur;
    cancelAnimationFrame(R.raf);
    const ms = performance.now() - R.t0;
    if (R.cur.first) { remember(f, false, ms, s); R.done.push({ f, s, ok: false, ms, first: true, grade: 'x' }); }
    R.combo = 0;
    if (R.cur.tries < 2) requeue();
    R.fixing = true; R.typed = ''; padState();
    snd('bad');
    $('#block').className = 'block bad';
    $('#rOres').insertAdjacentHTML('beforeend', '<i class="x"></i>');
    $('#qText').textContent = `${f.a} ${f.op} ${f.b} = ${f.ans}`;
    $('#ansBox').textContent = '…'; $('#ansBox').className = 'ansbox fix';
    $('#msg').innerHTML = `${gaveUp ? 'Here it is:' : 'Not quite!'} <b>${f.a} ${f.op} ${f.b} = ${f.ans}</b> — type ${f.ans} and press ✓ Enter to keep digging.<span class="hint">💡 ${hintFor(f)}</span>`;
    speak(said(f));
  }

  $('#quitBtn').onclick = () => { if (confirm(FIVE ? 'Stop this tunnel? You get points only when all 5 are finished.' : 'Stop this tunnel? You will not get the points for it.')) { cancelAnimationFrame(R.raf); R = null; renderHome(); } };

  /* ---------- end of a round ---------- */
  function finish() {
    cancelAnimationFrame(R.raf);
    const first = R.done.filter(x => x.first);
    const right = first.filter(x => x.ok);
    const avg = right.length ? right.reduce((a, x) => a + x.ms, 0) / right.length / 1000 : 0;
    const counts = [0, 0, 0, 0, 0, 0]; first.forEach(x => { counts[x.ok ? x.grade : 5]++; });
    // dig deeper?
    const notes = []; let bonus = 0;
    const bySkill = {};
    first.forEach(x => { (bySkill[x.s.id] = bySkill[x.s.id] || []).push(x); });
    for (const [id, xs] of Object.entries(bySkill)) {
      if (xs.length < 6) continue;
      const s = SK[id], d = stageOf(id);
      const acc = xs.filter(x => x.ok).length / xs.length;
      const inT = xs.filter(x => x.ok && x.ms / 1000 <= limitFor(s, x.f, d)).length / xs.length;
      if (d < 4 && acc >= 0.9 && inT >= 0.8) {
        St.stage[id] = d + 1;
        notes.push(`${oreImg(d + 1, 26)} <b>${s.name}</b> dug down to the <b>${DEPTH[d + 1].name}</b> layer!` + (d + 1 === 2 && inGroup(s.g)[inGroup(s.g).indexOf(s) + 1] ? ` A new tunnel opened: <b>${inGroup(s.g)[inGroup(s.g).indexOf(s) + 1].name}</b>.` : ''));
        if (d + 1 === 4) { St.diamonds = (St.diamonds || 0) + 1; bonus += BONUS; notes.push(`💎 Diamond! You know <b>${s.name}</b> at lightning speed. +${BONUS} bonus ⭐`); }
      } else if (id === R.focus.id) {
        const need = [];
        if (acc < 0.9) need.push(`right first time: ${Math.round(acc * 100)}% (need 90%)`);
        if (inT < 0.8) need.push(`inside the ${s1(s.goal * DEPTH[d].mult)} s torch: ${Math.round(inT * 100)}% (need 80%)`);
        notes.push(d < 4 ? `To dig deeper in <b>${s.name}</b> — ${need.join(' · ')}` : `<b>${s.name}</b> is at Diamond. Keep it shiny!`);
      }
    }
    // history and points
    (St.hist[R.g] = St.hist[R.g] || []).push({ d: today(), avg: Math.round(avg * 100) / 100, acc: right.length / Math.max(1, first.length) });
    St.hist[R.g] = St.hist[R.g].slice(-40);
    const rec = dayRec();
    let pts = 0, base = false;
    if (!R.practice && !rec.done[R.g]) { rec.done[R.g] = true; pts = PTS; base = true; }
    pts += bonus; rec.bonus = (rec.bonus || 0) + bonus; const w5 = wait5(rec, pts);
    save(); pushProg();
    const focusStage = stageOf(R.focus.id);
    if (pts > 0) KX.submit(APP, { once: base && !bonus ? `${today()}:${R.g}` : null, points: pts, show: w5.show, correct: right.length, total: first.length, detail: {
      mission: T[R.g].name, group: R.g, skill: R.focus.name, skillId: R.focus.id, stage: DEPTH[focusStage].name, stageIdx: focusStage,
      avg: Math.round(avg * 10) / 10, fast: counts[4], bonus, practice: R.practice } });

    // screen
    show('results');
    const hist = St.hist[R.g]; const prev = hist.length > 1 ? hist[hist.length - 2].avg : null;
    $('#resTitle').textContent = right.length === first.length ? 'Perfect tunnel!' : 'Tunnel cleared!';
    $('#loot').innerHTML = [[4, 'Lightning'], [3, 'Emerald'], [2, 'Gold'], [1, 'Iron'], [0, 'Slow'], [5, 'Missed']]
      .filter(([i]) => counts[i]).map(([i, n]) => `<div><img alt="" src="${oreURL(i === 5 ? 'x' : i)}"><b>${counts[i]}</b>${n}</div>`).join('');
    $('#resLine').innerHTML = `${right.length}/${first.length} right first time · average ${s1(avg)} s` +
      (prev ? (avg < prev ? ` · <span style="color:#7dff9b">${s1(prev - avg)} s faster than last time! 🚀</span>` : ` · last time ${s1(prev)} s`) : '') +
      ` · best combo ${R.best}<br>${w5.line ? w5.line : pts ? `+${pts} ⭐ points!` : R.practice ? 'Practice round — great for speed!' : 'Points for this tunnel are already yours today.'}`;
    $('#resStage').innerHTML = `<div style="font-weight:800;font-size:18px;margin-bottom:6px">⛏️ Digging</div>` + notes.map(n => `<div style="margin:4px 0">${n}</div>`).join('');
    const miss = R.done.filter(x => x.first && (!x.ok || x.grade === 0));
    $('#resFix').innerHTML = miss.length
      ? `<div style="font-weight:900;font-size:18px">Practise these — say them out loud 3 times:</div><div class="fixlist">${miss.map(x => `<div><b>${x.f.a} ${x.f.op} ${x.f.b} = ${x.f.ans}</b><small>${hintFor(x.f)}</small></div>`).join('')}</div>`
      : '<div style="font-weight:900;font-size:18px">No slow or missed facts. Amazing! 🏆</div>';
    $('#resFix').hidden = false;
    snd('win');
    const nextG = Object.keys(T).find(g => !dayRec().done[g]);
    const toMatch = !nextG && !dayRec().done.match;
    $('#nextBtn').textContent = nextG ? `Next: ${T[nextG].name} ▶` : toMatch ? 'Last one: 🔗 Match-Up ▶' : 'Dig again ▶';
    $('#nextBtn').onclick = () => (nextG ? startRound(nextG) : toMatch ? startMatch() : startRound(R.g, R.practice ? R.focus.id : undefined));
    speak(w5.say ? 'Tunnel cleared! ' + w5.say : pts ? `Tunnel cleared! You got ${pts} points.` : 'Tunnel cleared!');
  }
  $('#resHome').onclick = () => renderHome();

  /* ---------- Match-Up: 8 mixed facts → their answers, 64 s, 2 clean sets ---------- */
  const MATCH_N = 8, MATCH_T = 64, MATCH_NEED = 2;
  let M = null;
  function poolFor(groups, op, base) {
    const out = [];
    const skills = [...new Set([...groups.flatMap(g => opened(g)), ...base.map(id => SK[id])])];
    skills.forEach(s => (s.list || Array.from({ length: 14 }, () => s.gen())).forEach(f => { if (f.op === op) out.push(f); }));
    return out;
  }
  function matchSet() {
    const want = [['+', ['as'], ['a10', 'a20']], ['−', ['as'], ['s10', 's20']], ['×', ['mul', 'zero'], ['x2', 'x5', 'x10']], ['÷', ['div', 'zero'], ['d2', 'd5']]];
    for (let t = 0; t < 60; t++) {
      const out = [], keys = new Set(), answers = new Set();
      for (const [op, gs, base] of want) {
        const pool = shuffle(poolFor(gs, op, base).filter(f => !(op === '×' && (f.a === 0 || f.b === 0)) && !(op === '÷' && f.a === 0)));
        let n = 0;
        for (const f of pool) { if (n === 2) break; if (keys.has(f.k) || answers.has(f.ans)) continue; keys.add(f.k); answers.add(f.ans); out.push(f); n++; }
      }
      if (out.length === MATCH_N) return shuffle(out);
    }
    return null;
  }
  function startMatch() {
    M = { sets: 0, tries: 0, t0s: [] };
    show('match');
    newSet();
  }
  function newSet() {
    cancelAnimationFrame(M.raf);
    const facts = matchSet(); if (!facts) { renderHome(); return; }
    M.facts = facts; M.answers = shuffle(facts.map(f => f.ans)); M.pairs = []; M.sel = null; M.over = false; M.t0 = performance.now(); M.tries++;
    $('#mSets').textContent = `Sets: ${M.sets} / ${MATCH_NEED}`;
    $('#mMsg').innerHTML = 'Tap a question, then tap its answer.<span class="hint">One wrong match starts a new set — be quick and careful!</span>';
    $('#mNext').hidden = true;
    const L = $('#mLeft'), Rt = $('#mRight'); L.replaceChildren(); Rt.replaceChildren();
    facts.forEach((f, i) => { const b = mk('button', 'mq', `${f.a} ${f.op} ${f.b}`); b.type = 'button'; b.dataset.i = i; b.onclick = () => pickM('q', i); L.append(b); });
    M.answers.forEach((a, i) => { const b = mk('button', 'ma', String(a)); b.type = 'button'; b.dataset.i = i; b.onclick = () => pickM('a', i); Rt.append(b); });
    drawLines(); mtick();
  }
  function mtick() {
    if (!M || M.over || $('#match').hidden) return;
    const t = (performance.now() - M.t0) / 1000, left = Math.max(0, MATCH_T - t);
    $('#mBar').style.width = `${left / MATCH_T * 100}%`; $('#mBar').className = left < 10 ? 'low' : '';
    $('#mSecs').textContent = `${Math.ceil(left)} s`;
    if (!left) return setFail(`⏰ Time's up! ${M.pairs.length} of ${MATCH_N} matched.`);
    M.raf = requestAnimationFrame(mtick);
  }
  function pickM(side, i) {
    if (!M || M.over) return;
    const usedQ = M.pairs.some(p => p.q === i && side === 'q'), usedA = M.pairs.some(p => p.a === i && side === 'a');
    if (usedQ || usedA) return;
    if (!M.sel || M.sel.side === side) { M.sel = { side, i }; markSel(); return; }
    const q = side === 'q' ? i : M.sel.i, a = side === 'a' ? i : M.sel.i;
    M.sel = null; markSel();
    const f = M.facts[q], ok = M.answers[a] === f.ans;
    M.pairs.push({ q, a, ok });
    $(`#mLeft [data-i="${q}"]`).classList.add(ok ? 'ok' : 'bad'); $(`#mRight [data-i="${a}"]`).classList.add(ok ? 'ok' : 'bad');
    drawLines();
    if (!ok) { speak(said(f)); return setFail(`Oops — <b>${f.a} ${f.op} ${f.b} = ${f.ans}</b>, not ${M.answers[a]}.<span class="hint">💡 ${hintFor(f)}</span>`); }
    snd('tink');
    if (M.pairs.length === MATCH_N) setWin();
  }
  function markSel() {
    document.querySelectorAll('#mBoard .sel').forEach(e => e.classList.remove('sel'));
    if (M.sel) $(`#${M.sel.side === 'q' ? 'mLeft' : 'mRight'} [data-i="${M.sel.i}"]`).classList.add('sel');
  }
  function setFail(html) {
    M.over = true; cancelAnimationFrame(M.raf); snd('bad');
    $('#mMsg').innerHTML = html;
    $('#mNext').textContent = 'Try a new set ▶'; $('#mNext').hidden = false; $('#mNext').onclick = newSet;
  }
  function setWin() {
    M.over = true; cancelAnimationFrame(M.raf);
    const secs = (performance.now() - M.t0) / 1000; M.t0s.push(secs);
    M.sets++; $('#mSets').textContent = `Sets: ${M.sets} / ${MATCH_NEED}`;
    if (M.sets < MATCH_NEED) {
      snd('ok'); $('#mMsg').innerHTML = `🔗 All 8 matched in ${s1(secs)} s! One more set to go.`;
      $('#mNext').textContent = 'Next set ▶'; $('#mNext').hidden = false; $('#mNext').onclick = newSet; return;
    }
    const rec = dayRec(); let pts = 0;
    if (!rec.done.match) { rec.done.match = true; pts = PTS; }
    const w5 = wait5(rec, pts); save();
    const avg = M.t0s.reduce((a, b) => a + b, 0) / M.t0s.length;
    if (pts) KX.submit(APP, { once: `${today()}:match`, points: pts, show: w5.show, correct: M.sets, total: M.tries, detail: { mission: 'Match-Up', group: 'match', skill: 'Mixed + − × ÷', avg: Math.round(avg / MATCH_N * 10) / 10, sets: M.sets, tries: M.tries, practice: false } });
    snd('win'); speak(w5.say ? 'Match-Up done! ' + w5.say : pts ? `Match-Up done! You got ${pts} points.` : 'Match-Up done!');
    $('#mMsg').innerHTML = `🏆 Match-Up done! ${MATCH_NEED} sets in ${M.tries} tr${M.tries > 1 ? 'ies' : 'y'} · ${w5.line ? w5.line : pts ? `+${pts} ⭐ points!` : 'Points for Match-Up are already yours today.'}`;
    $('#mNext').textContent = '⛏️ Mine home'; $('#mNext').hidden = false; $('#mNext').onclick = () => { M = null; renderHome(); };
  }
  function drawLines() {
    const svg = $('#mLines'), bd = $('#mBoard'); if (!M || !svg) return;
    const r0 = bd.getBoundingClientRect(); svg.setAttribute('width', r0.width); svg.setAttribute('height', r0.height);
    svg.innerHTML = M.pairs.map(p => {
      const a = $(`#mLeft [data-i="${p.q}"]`).getBoundingClientRect(), b = $(`#mRight [data-i="${p.a}"]`).getBoundingClientRect();
      return `<line x1="${a.right - r0.left}" y1="${a.top + a.height / 2 - r0.top}" x2="${b.left - r0.left}" y2="${b.top + b.height / 2 - r0.top}" stroke="${p.ok ? '#41f384' : '#ff4d4d'}" stroke-width="5" stroke-linecap="round"/>`;
    }).join('');
  }
  addEventListener('resize', () => { if (M && !$('#match').hidden) drawLines(); });
  $('#mQuit').onclick = () => { if (!M || M.over && M.sets >= MATCH_NEED || confirm(FIVE ? 'Stop Match-Up? You get points only when all 5 are finished.' : 'Stop Match-Up? You will not get the points for it.')) { if (M) cancelAnimationFrame(M.raf); M = null; renderHome(); } };

  /* ---------- recipe card ---------- */
  function recipeHTML(s) {
    return `<h3>${oreImg(stageOf(s.id))} ${s.name}</h3><div class="how">${s.how}</div><div class="rhyme">🎵 ${s.rhyme}</div><div class="ex">e.g. ${s.ex}</div>`;
  }
  function showRecipe(s, isNew, then) {
    const m = $('#recipe'); m.hidden = false;
    $('#recipeBody').innerHTML = `${isNew ? '<span class="newtag">NEW TUNNEL</span>' : ''}<h2>📜 ${s.name}</h2>
      <div class="card">${recipeHTML(s).replace(/^<h3>.*?<\/h3>/, '')}</div>
      <div class="row" style="margin-top:12px"><button class="btn blue small" id="rcSay">🔊 Listen</button><span class="grow"></span><button class="btn green" id="rcGo">${then ? 'Start digging ▶' : 'Close'}</button></div>`;
    $('#rcSay').onclick = () => KXVoice.speak(`${s.how} ${s.rhyme.replace(/×/g, 'times').replace(/÷/g, 'divided by').replace(/—/g, ',')}`, { lang: 'en-US', rate: 0.9 });
    $('#rcGo').onclick = () => { KXVoice.stop(); m.hidden = true; if (then) then(); };
  }

  /* ---------- recipe book ---------- */
  let bookTab = 'mul';
  function renderBook() {
    show('book');
    const tabs = $('#bookTabs'); tabs.replaceChildren();
    Object.keys(T).forEach(g => { const b = mk('button', 'btn ' + (g === bookTab ? 'green' : ''), `${T[g].emoji} ${T[g].name}`); b.onclick = () => { bookTab = g; renderBook(); }; tabs.append(b); });
    const body = $('#bookBody'); body.replaceChildren();
    body.append(mk('div', 'panel dark', `<b>${T[bookTab].emoji} ${T[bookTab].name}:</b> ${T[bookTab].tip}`));
    const cards = mk('div', 'cards'); body.append(cards);
    const open = new Set(opened(bookTab).map(s => s.id));
    inGroup(bookTab).forEach((s, i, arr) => {
      const c = mk('div', 'card panel paper' + (open.has(s.id) ? '' : ' locked'), recipeHTML(s));
      const row = mk('div', 'row');
      const say = mk('button', 'btn small blue', '🔊 Listen');
      say.onclick = () => KXVoice.speak(`${s.name.replace(/×/g, 'times').replace(/÷/g, 'divided by')}. ${s.how} ${s.rhyme.replace(/×/g, 'times').replace(/÷/g, 'divided by')}`, { lang: 'en-US', rate: 0.9 });
      row.append(say);
      if (open.has(s.id)) { const go = mk('button', 'btn small green', '⛏️ Practise'); go.onclick = () => startRound(s.g, s.id); row.append(go); }
      else row.append(mk('span', '', `🔒 Opens when <b>${arr[i - 1].name}</b> reaches Gold`));
      c.append(row); cards.append(c);
    });
    if (bookTab === 'mul') {
      const wrap = mk('div', 'panel dark'); wrap.style.marginTop = '14px';
      wrap.innerHTML = '<div style="font-weight:800;font-size:18px;text-align:center">Times table map — tap a square to hear it. Colours show how fast you know each fact.</div>';
      const ch = mk('div', 'chart');
      ch.append(mk('div', 'hd', '×'));
      range(0, 12).forEach(n => ch.append(mk('div', 'hd', n)));
      range(0, 12).forEach(a => {
        ch.append(mk('div', 'hd', a));
        range(0, 12).forEach(b => {
          const k = `${a}×${b}`; const c = mk('div', `b${St.facts[k] ? box(k) : 0}`, a * b);
          c.title = `${a} × ${b} = ${a * b}`;
          c.onclick = () => KXVoice.speak(`${a} times ${b} is ${a * b}. ${rhymeFor(a, b).replace(/×/g, 'times')}`, { lang: 'en-US', rate: 0.9 });
          ch.append(c);
        });
      });
      wrap.append(ch);
      wrap.append(mk('div', 'legend', ['new', 'learning', 'getting there', 'in time', 'quick', 'lightning ⚡'].map((t, i) => `<span><i class="b${i}" style="background:${['#555', '#7f7f7f', '#a8835a', '#c9a227', '#2fb35f', '#5decf5'][i]}"></i>${t}</span>`).join('')));
      body.append(wrap);
    }
  }
  $('#bookBtn').onclick = renderBook;
  $('#bookHome').onclick = renderHome;

  /* ---------- free practice ---------- */
  function renderPick() {
    show('pick');
    const body = $('#pickBody'); body.replaceChildren();
    Object.keys(T).forEach(g => {
      body.append(mk('h2', 'h ts', `${T[g].emoji} ${T[g].name}`));
      const row = mk('div', 'row');
      opened(g).forEach(s => { const b = mk('button', 'btn', `${oreImg(stageOf(s.id), 20)} ${s.name}`); b.onclick = () => startRound(g, s.id); row.append(b); });
      body.append(row);
    });
  }
  $('#practiceBtn').onclick = renderPick;
  $('#pickHome').onclick = renderHome;
  $('#voice').onchange = e => { St.voice = e.target.checked; save(); if (!St.voice) KXVoice.stop(); };

  /* ---------- tunnels finished on another device (from the results table) ---------- */
  /* Depth progress (every skill's layer, diamonds, fact boxes, history) is kept on the server too, so every
   * computer and the Mac app dig on from the same place. Merging keeps the further-on value of each part. */
  const progOf = () => ({ stage: St.stage, diamonds: St.diamonds || 0, facts: St.facts, hist: St.hist, seen: St.seen, at: Date.now() });
  let progT = 0;
  function pushProg() { clearTimeout(progT); if (KX.quizProgressSave) progT = setTimeout(() => KX.quizProgressSave(APP, 'progress', progOf()).catch(() => {}), 800); }
  async function pullProg() {
    if (!KX.quizProgress) return;
    const d = await KX.quizProgress(APP, 'progress').catch(() => null); if (!d) { pushProg(); return; }
    let changed = false, mine = false;
    Object.entries(d.stage || {}).forEach(([id, v]) => { if (SK[id] && v > stageOf(id)) { St.stage[id] = v; changed = true; } });
    Object.entries(St.stage).forEach(([id, v]) => { if (v > ((d.stage || {})[id] || 0)) mine = true; });
    if ((d.diamonds || 0) > (St.diamonds || 0)) { St.diamonds = d.diamonds; changed = true; } else if ((St.diamonds || 0) > (d.diamonds || 0)) mine = true;
    Object.entries(d.facts || {}).forEach(([k, v]) => { const m = St.facts[k]; if (v && (!m || (v.n || 0) > (m.n || 0))) { St.facts[k] = v; changed = true; } });
    Object.entries(d.hist || {}).forEach(([g, h]) => { if (Array.isArray(h) && h.length > (St.hist[g] || []).length) { St.hist[g] = h; changed = true; } });
    Object.keys(d.seen || {}).forEach(k => { if (!St.seen[k]) { St.seen[k] = 1; changed = true; } });
    if (Object.keys(St.facts).some(k => !(d.facts || {})[k] || (St.facts[k].n || 0) > ((d.facts[k] || {}).n || 0))) mine = true;
    if (changed) { save(); if (!$('#home').hidden) renderHome(); }
    if (mine) pushProg();
  }

  async function syncFromServer() {
    try {
      // this child's own points rows (KX.parentOverview needs a parent login and always failed here), in the old shape
      const tx = await KX.transactions(START, today()), me = (KX.session() || { kid: {} }).kid.username;
      const o = { results: ((tx && tx.rows) || []).filter(r => r.kind === 'app').map(r => ({ username: me, app: r.category, day: r.day, detail: r.detail || {}, created_at: r.created_at })) };
      let changed = false;
      ((o && o.results) || []).forEach(r => {
        const d = r.detail || {};
        if (r.username !== HUB.kid.username || r.app !== APP) return;
        if (d.skillId && SK[d.skillId] && (d.stageIdx || 0) > stageOf(d.skillId)) { St.stage[d.skillId] = d.stageIdx; changed = true; }
        if (r.day === today() && d.group && !d.practice && !dayRec().done[d.group]) { dayRec().done[d.group] = true; if (FIVE && d.wait5) dayRec().wait = (dayRec().wait || 0) + d.wait5; changed = true; }
      });
      if (changed) { save(); if (!$('#home').hidden) renderHome(); }
    } catch (e) { /* offline: this device's progress only */ }
  }

  if (CHEAT) window.__mm = { SKILLS, hintFor, matchSet, get M() { return M; }, get R() { return R; } };   // testing only
  renderHome();
  syncFromServer();
  pullProg();
})();
