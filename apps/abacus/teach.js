'use strict';
/* 孔明珠心算: how each step is taught, before he practises it. For every step: the idea in small pictures (n = what the beads show, t = what 西瓜老师 says), the pairs he has to know, and the single finger movements.
 * Also what a training says about him: which movement is weak, and what kind of slip a wrong answer is. Nothing in here touches the page. */
(function (W) {
  const A = W.ABA;
  A.IDEA = [
    [{ n: 0, t: 'This is an abacus. Every rod is one place. Ones are on the right, tens are next to them.' }, { n: 3, t: 'A bead below the bar is worth one. Three beads touch the bar, so this is three.' }, { n: 5, t: 'The bead above the bar is worth five. Push it down to the bar, and you have five.' }, { n: 7, t: 'Five and two together make seven.' }, { n: 42, t: 'Four tens and two ones. This is forty-two.' }],
    [{ n: 2, t: 'Here is two. To add one, just push one more bead up.' }, { n: 3, t: 'Now it is three. That was easy!' }, { n: 8, t: 'To add five, push the five bead down. Three and five make eight.' }, { n: 1, t: 'To take away, move the beads away from the bar.' }],
    [{ n: 4, t: 'Here is four. We want to add one, but there are no more beads below.' }, { n: 9, t: 'So we ask for help. First push the five bead down. That is too much!' }, { n: 5, t: 'We only wanted one, so we give four back. Now it is five.' }, { n: 5, t: 'One and four are friends, because they make five. Two and three are friends too.' }],
    [{ n: 5, t: 'Here is five. We want to take one away, but the five bead is one big piece.' }, { n: 9, t: 'First push the friend up. The friend of one is four.' }, { n: 4, t: 'Then take the five bead away. Four are left. Five take away one is four!' }],
    [{ n: 9, t: 'Here is nine. We want to add one, but this rod is full.' }, { n: 0, t: 'The friend of one is nine, because they make ten. Take nine away.' }, { n: 10, t: 'Then put one bead on the next rod. That is ten!' }, { n: 10, t: 'Friends of ten are one and nine, two and eight, three and seven, four and six, five and five.' }],
    [{ n: 10, t: 'Here is ten. We want to take one away, but the ones rod is empty.' }, { n: 0, t: 'Take the ten away. That is too much!' }, { n: 9, t: 'We only wanted to take one, so we give its friend back. Nine are left.' }],
    [{ n: 6, t: 'Here is six. We want to add seven. The friend of seven is three, so take three away.' }, { n: 8, t: 'But there is only one bead below. So use the friend of five. Push two up first.' }, { n: 3, t: 'Then take the five bead away. Now three are gone.' }, { n: 13, t: 'Last, one more bead on the next rod. Six and seven make thirteen.' }],
    [{ n: 13, t: 'Here is thirteen. We want to take seven away. First take one from the next rod.' }, { n: 3, t: 'Now give back three, the friend of seven. But three more beads do not fit below.' }, { n: 8, t: 'So push the five bead down first.' }, { n: 6, t: 'Then take two away. Six are left.' }],
    [{ n: 23, t: 'Now the numbers have two digits. Here is twenty-three. We add forty-five.' }, { n: 63, t: 'Always start on the left. First add the four tens.' }, { n: 68, t: 'Then add the five ones. The answer is sixty-eight.' }],
    [{ n: 23, t: 'Now there are five numbers in a row. Do not hurry. One number after the other.' }, { n: 68, t: 'Your beads remember the total, so you only think about the next number.' }],
    [{ n: 0, t: 'Now we multiply. Twenty-four times three. Start with the tens.' }, { n: 60, t: 'Twenty times three is sixty. Put sixty on the beads.' }, { n: 72, t: 'Four times three is twelve. Add twelve, and you have seventy-two.' }],
    [{ n: 214, t: 'Three digits work the same way. Here is two hundred and fourteen. We add one hundred and thirty-two.' }, { n: 314, t: 'First the hundreds.' }, { n: 344, t: 'Then the tens.' }, { n: 346, t: 'And last the ones. Always from left to right.' }],
    [{ n: 346, t: 'Now five big numbers in a row. Stay calm, and let the beads remember the total.' }]];
  /** What else 西瓜老师 says in a lesson. */
  A.TALK = {
    check: 'Hello Joshua! You have learned some abacus before. Let us see what you still know, and then we start from the right place.', check2: 'It starts easy, and it gets harder. If you have not learned something yet, just press the button. That is not a mistake.',
    found: 'Thank you! Now I know where we start. Let us learn the next step together.', friends: 'Let us play with the friends first. Which number is the friend?', put: 'Now you put the number on the beads.',
    watch: 'Now watch my beads. I do one small move after the other.', together: 'Now we do it together. One small move at a time.', alone: 'Now try it alone. I am watching!', once: 'This one is tricky. Let us do it together once more.', got: 'You have got it! Now we practise it.', later: 'Good try! We will learn this one again next time. Today we practise what you already know.', short: 'Do you still remember this? One time together, then you alone.'
  };
  A.LINES = [...new Set([...A.IDEA.flat().map(x => x.t), ...Object.values(A.TALK)])];
  /** Questions before the movement: friends of 5 or of 10, or numbers to put on the beads. */
  A.friends = i => { const five = [1, 2, 3, 4], ten = [1, 2, 3, 4, 5, 6, 7, 8, 9], mix = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); return i === 2 || i === 3 ? mix(five).map(n => ({ n, of: 5 })) : i === 4 || i === 5 ? mix(ten).slice(0, 5).map(n => ({ n, of: 10 })) : i === 6 || i === 7 ? [...mix(ten).slice(0, 2).map(n => ({ n, of: 10 })), ...mix(five).slice(0, 2).map(n => ({ n, of: 5 }))] : []; };
  A.puts = (lv, k = 1) => Array.from({ length: k }, (_, j) => { const h = lv + j; return h < 1 ? 1 + Math.floor(Math.random() * 4) : h < 2 ? 6 + Math.floor(Math.random() * 4) : h < 4 ? 11 + Math.floor(Math.random() * 88) : 101 + Math.floor(Math.random() * 898); });
  const ROD = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands'], many = v => v >= 5 ? v === 5 ? 'the 5 bead' : `the 5 bead and ${v - 5}` : `${v} bead${v > 1 ? 's' : ''}`;
  /** A sum as single finger moves: the number the beads show after each move, and what to do. Taking from the next rod comes before giving the friend back. */
  A.moves = (tot, n) => {
    const L = A.steps(tot, n).list, ord = []; for (let i = 0; i < L.length; i++) { const c = []; if (L[i].k[0] === 't' || L[i].k[0] === 'm') while (L[i + 1] && L[i + 1].carry) c.push(L[++i]); const s = L[i - c.length]; if (s.k[1] === '-') ord.push(...c.reverse(), s); else ord.push(s, ...c); }
    let v = tot; const out = [], at = s => Math.floor(v / 10 ** s.rod) % 10, go = (s, d, t) => { v += (d - at(s)) * 10 ** s.rod; out.push({ v, t: `${ROD[s.rod][0].toUpperCase() + ROD[s.rod].slice(1)} rod: ${t}` }); };
    for (const s of ord) { const d = at(s), x = s.n, f = 5 - x, t = 10 - x; ({ 'd+': () => go(s, d + x, `push ${many(x)} to the bar.`), 'd-': () => go(s, d - x, `take ${many(x)} away.`), 'f+': () => { go(s, d + 5, 'push the 5 bead down.'); go(s, d + x, `take ${many(f)} away. ${f} is the friend of ${x}.`); }, 'f-': () => { go(s, d + f, `push ${many(f)} up. ${f} is the friend of ${x}.`); go(s, d - x, 'take the 5 bead away.'); }, 't+': () => go(s, d - t, `take ${many(t)} away. ${t} is the friend of ${x}.`), 't-': () => go(s, d + t, `push ${many(t)} to the bar. ${t} is the friend of ${x}.`), 'm+': () => { go(s, d + 5 - t, `push ${many(5 - t)} up.`); go(s, d - t, `take the 5 bead away. Now ${t} are gone.`); }, 'm-': () => { go(s, d + 5, 'push the 5 bead down.'); go(s, d + t, `take ${many(5 - t)} away. Now ${t} are back.`); } })[s.k](); }
    return out;
  };
  /* ---------- what a training says about him ---------- */
  A.STEP_OF = { 'd+': 1, 'd-': 1, 'f+': 2, 'f-': 3, 't+': 4, 't-': 5, 'm+': 6, 'm-': 7 };
  /** All movements in a sum. */
  A.kinds = q => { const o = new Set(); if (q.x || !q.nums) return []; let t = q.nums[0]; q.nums.slice(1).forEach(n => { A.steps(t, n).list.forEach(s => { if (s.k) o.add(s.k); }); t += n; }); return [...o]; };
  /** Remember how each movement goes: right → all of them went well, wrong → the hardest one in the sum. The last 12 of each. */
  A.learnt = (mv, q, ok) => { const k = A.kinds(q); if (!k.length) return; (ok ? k : [k.sort((a, b) => A.STEP_OF[b] - A.STEP_OF[a])[0]]).forEach(x => { mv[x] = ((mv[x] || '') + (ok ? 1 : 0)).slice(-12); }); };
  const pct = s => [...s].reduce((a, b) => a + +b, 0) / s.length;
  /** The weakest movement that he has already learned, or null. */
  A.weak = (mv, sk) => { const l = Object.keys(mv || {}).filter(k => A.STEP_OF[k] < sk && mv[k].length >= 4 && pct(mv[k]) < .75).sort((a, b) => pct(mv[a]) - pct(mv[b])); return l[0] || null; };
  /** ten = the carry was forgotten, five = the 5 bead, near = counted one or two wrong, other. */
  A.slip = (v, ans) => { const d = Math.abs(v - ans), z = +String(d).replace(/0+$/, ''); return d >= 10 && z === 1 ? 'ten' : z === 5 ? 'five' : d <= 2 ? 'near' : 'other'; };
})(typeof window === 'undefined' ? globalThis : window);
