'use strict';
/* Ten Fingers: the 24 levels. Drills are made new each time (weak keys come more often); sentences are our own; tunes are old public-domain melodies, notes only. */
window.TF = (() => {
  const HOME_L = 'asdfg', HOME_R = 'hjkl;', TOP_L = 'qwert', TOP_R = 'yuiop', LOW_L = 'zxcvb', LOW_R = 'nm,./';
  const FINGER = {}; [['Lp', 'qaz1'], ['Lr', 'wsx2'], ['Lm', 'edc3'], ['Li', 'rfvtgb45'], ['Ri', 'yhnujm67'], ['Rm', 'ik,8'], ['Rr', 'ol.9'], ['Rp', 'p;/0'], ['T', ' ']].forEach(([f, k]) => [...k].forEach(c => { FINGER[c] = f; }));
  const FNAME = { Lp: 'Left little finger', Lr: 'Left ring finger', Lm: 'Left middle finger', Li: 'Left index finger', Ri: 'Right index finger', Rm: 'Right middle finger', Rr: 'Right ring finger', Rp: 'Right little finger', T: 'Thumb' };
  const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)], hand = c => FINGER[c][0];
  /** One key from a pool; keys that are slow or often missed come up more. */
  const weigh = (pool, w, no) => { const l = [...pool].filter(c => !no.includes(c)); let t = l.reduce((s, c) => s + (w[c] || 1), 0) * Math.random(); for (const c of l) if ((t -= w[c] || 1) <= 0) return c; return l[l.length - 1]; };
  const seq = (n, w, f) => { let s = ''; while (s.length < n) s += f(s.length, s, w); return s.slice(0, n); };
  const drill = (fresh, anchor, n = 36) => w => seq(n, w, (i, s) => i < 9 ? fresh[i < 5 ? i : 8 - i] : weigh(Math.random() < .72 ? fresh : anchor, w, s.slice(-2, -1) === s.slice(-1) ? s.slice(-1) : ''));
  const groups = (sizes, pool) => w => { let s = '', i = 0; while (s.length < 38) { let g = ''; for (let k = 0; k < sizes[i % sizes.length]; k++) g += weigh(pool, w, g.slice(-1)); s += (s ? ' ' : '') + g; i++; } return s; };
  const words = (l, n) => () => { const o = []; let t = 0; while (t < n) { const x = pick(l.filter(q => !o.slice(-6).includes(q))); o.push(x); t += x.length + 1; } return o.join(' '); };
  const JUMP = ['qaz', 'wsx', 'edc', 'rfv', 'tgb', 'yhn', 'ujm', 'ik,', 'ol.', 'qz', 'wx', 'ec', 'rv', 'tb', 'yn', 'um', 'i,', 'o.'];
  const FAR = 'qtaewrzvsgxbdvyphlnmuoj;ip';
  const COMMON = { j: 'the and you that was for are with his they this have from one had but not what all were when your can said there use each which she how their will other about out many then them these some her would make like him into time has look two more write see way who now find long down day did get come made may part over water call first people side been find here thing place year live back give most very after just name good sentence great think say help low line before turn cause same mean move right boy old too does tell set three want air well also play small end put home read hand large add land must big high such follow act why ask men change went light kind off need house try us again animal point mother world near build self earth father'.split(' '),
    t: 'because through people should another between problem without against nothing however question together children important different government company system program number always present around during follow general interest possible public result school second social special student support though toward understand usually water whether within world write young develop increase decision experience knowledge practice progress reason remember suggest training measure purpose balance control discuss explain improve manage perform provide receive require science section several similar strength subject success surface total travel value various'.split(' ') };
  const ALT = { j: 'the and for with make them then when wish fish dish city body lamb work half girl turn duck fork maps snake right shelf land hand they jam big but name cow'.split(' '), t: 'their social island profit eight field sight chair panel visit both rich burn sick torn right shelf world snake height signal formal theme bushel handy laugh chap'.split(' ') };
  const TX = {
    17: { j: ['a small star is up in the dark blue sky tonight', 'we sit on the grass and count the lights above us', 'one bright dot moves slowly past the old moon'], t: ['the light from that star left long before you were born', 'far from the city you can see a thousand stars at once', 'a clear night sky makes every problem feel a little smaller'] },
    18: { j: ['wake up now, the sun is on the kitchen floor', 'the clock says seven and the bus comes at eight', 'my brother is still in bed under a big blanket'], t: ['the alarm rang twice before anyone in the house moved', 'an early start gives you a quiet hour that nobody can take', 'he packed his bag the night before and slept much better'] },
    19: { j: ['the sheep ran after the dog down to the farm gate', 'a white goat ate my hat and then looked very happy', 'we fed the ducks and one of them ate from my hand'], t: ['the farmer counts his sheep each evening before the rain', 'a good dog can move forty sheep without a single bark', 'they walked along the fence until they found the open gate'] },
    20: { j: ['we made a cake with ten candles and red fruit', 'open the box and see what your friends made for you', 'all my family came and we played games till dark'], t: ['a short note written by hand is often the best present', 'they kept the party secret for nearly three whole weeks', 'ask your friends what made them laugh the most this year'] },
    23: { j: ['the bells ring and the horse runs over the snow', 'we built a snow fort and hid behind the thick wall', 'hot soup tastes best when your nose is cold and red'], t: ['fresh snow makes the whole street sound soft and distant', 'we raced down the hill and nobody wanted to stop first', 'cold air, warm gloves and good friends are quite enough'] },
    24: { j: ['the wind is soft and the little boat rocks slowly', 'close your eyes and think of one good thing today', 'the cat curls up by the lamp and falls asleep'], t: ['before you sleep, name one thing that went well today', 'the last light went out and the house was finally quiet', 'rest is part of training, so let the day come to an end'] },
  };
  const TUNE = { 17: [60, 60, 67, 67, 69, 69, 67, 65, 65, 64, 64, 62, 62, 60, 67, 67, 65, 65, 64, 64, 62, 67, 67, 65, 65, 64, 64, 62, 60, 60, 67, 67, 69, 69, 67, 65, 65, 64, 64, 62, 62, 60],
    18: [60, 62, 64, 60, 60, 62, 64, 60, 64, 65, 67, 64, 65, 67, 67, 69, 67, 65, 64, 60, 67, 69, 67, 65, 64, 60, 60, 55, 60, 60, 55, 60],
    19: [64, 62, 60, 62, 64, 64, 64, 62, 62, 62, 64, 67, 67, 64, 62, 60, 62, 64, 64, 64, 64, 62, 62, 64, 62, 60],
    20: [67, 67, 69, 67, 72, 71, 67, 67, 69, 67, 74, 72, 67, 67, 79, 76, 72, 71, 69, 77, 77, 76, 72, 74, 72],
    23: [64, 64, 64, 64, 64, 64, 64, 67, 60, 62, 64, 65, 65, 65, 65, 65, 64, 64, 64, 64, 62, 62, 64, 62, 67, 64, 64, 64, 64, 64, 64, 64, 67, 60, 62, 64, 65, 65, 65, 65, 65, 64, 64, 64, 67, 67, 65, 62, 60],
    24: [64, 64, 67, 64, 64, 67, 64, 67, 72, 71, 69, 69, 67, 62, 64, 65, 62, 62, 64, 65, 62, 65, 71, 69, 67, 71, 72, 60, 60, 72, 69, 65, 67, 64, 60, 65, 67, 69, 67, 60, 60, 72, 69, 65, 67, 64, 60, 65, 64, 62, 60] };
  const song = n => (w, who) => pick(TX[n][who]);
  const HOME = 'asdfjkl;';
  /* [name, what it trains, speed factor against words, maker(weights, 'j' | 't') → text] */
  const LEVELS = [null,
    ['Left Home Row', 'A S D F G with the left hand', .75, drill(HOME_L, 'asdf')],
    ['Right Home Row', 'H J K L ; with the right hand', .75, drill(HOME_R, 'jkl;')],
    ['Left, Right, Left', 'The two hands take turns', .8, w => seq(38, w, (i, s) => weigh(i % 2 ? HOME_R : HOME_L, w, s.slice(-2, -1)))],
    ['Home Row Mix', 'All ten home keys in any order', .75, w => seq(40, w, (i, s) => weigh(HOME_L + HOME_R, w, s.slice(-1)))],
    ['Left Top Row', 'Reach up to Q W E R T', .7, drill(TOP_L, 'asdf')],
    ['Right Top Row', 'Reach up to Y U I O P', .7, drill(TOP_R, 'jkl;')],
    ['Top Row Mix', 'The whole top row', .7, w => seq(38, w, (i, s) => weigh(TOP_L + TOP_R, w, s.slice(-1)))],
    ['Top and Home', 'Up, and back to the home row', .7, w => seq(40, w, (i, s) => weigh(i % 2 ? HOME : TOP_L + TOP_R, w, s.slice(-2, -1)))],
    ['Left Bottom Row', 'Reach down to Z X C V B', .65, drill(LOW_L, 'asdf')],
    ['Right Bottom Row', 'Reach down to N M , . /', .65, drill(LOW_R, 'jkl;')],
    ['Bottom Row Mix', 'The whole bottom row', .65, w => seq(36, w, (i, s) => weigh(LOW_L + LOW_R, w, s.slice(-1)))],
    ['All Three Rows', 'Every letter on the keyboard', .7, w => seq(42, w, (i, s) => weigh('qwertyuiopasdfghjklzxcvbnm', w, s.slice(-1)))],
    ['Groups of Four', 'Four keys, then the space bar', .75, groups([4], 'qwertyuiopasdfghjklzxcvbnm')],
    ['Two and Three', 'Short groups, a light thumb', .75, groups([2, 3], 'qwertyuiopasdfghjklzxcvbnm')],
    ['Row Jumps', 'One finger, top row to bottom row', .65, () => { let s = ''; while (s.length < 42) s += (s ? ' ' : '') + pick(JUMP.filter(x => s.slice(-x.length) !== x)); return s; }],
    ['Common Words', 'The words you type most often', 1, (w, who) => words(COMMON[who], 44)()],
    ['Twinkle, Twinkle', 'Type the sentence, hear the tune', 1, song(17)],
    ['Brother John', 'Type the sentence, hear the tune', 1, song(18)],
    ['Mary’s Lamb', 'Type the sentence, hear the tune', 1, song(19)],
    ['Happy Birthday', 'Type the sentence, hear the tune', 1, song(20)],
    ['Long Reaches', 'Big jumps, hands stay at home', .65, w => seq(40, w, (i, s) => { const a = s.slice(-1), i0 = FAR.indexOf(a); for (let k = 0; k < 30; k++) { const c = weigh(FAR, w, a); if (!a || Math.abs(COL[c] - COL[a]) >= 3) return c; } return FAR[(i0 + 7) % FAR.length]; })],
    ['Hand to Hand', 'Words that switch hands at every key', 1, (w, who) => words(ALT[who], 44)()],
    ['Jingle Bells', 'Type the sentence, hear the tune', 1, song(23)],
    ['Cradle Song', 'Type the sentence, hear the tune', 1, song(24)],
  ];
  const ROWS = ['1234567890', 'qwertyuiop', 'asdfghjkl;', 'zxcvbnm,./'], OFF = [1, 1.5, 1.75, 2.25], COL = {}, ROW = {}; ROWS.forEach((r, y) => [...r].forEach((c, x) => { COL[c] = OFF[y] + x; ROW[c] = y; }));
  const CHECK = { j: 'the red bus is late so we walk to school with dad', t: 'after school the team ran to the field and trained until dark' };
  return { LEVELS, FINGER, FNAME, TUNE, ROWS, OFF, COL, ROW, CHECK, ALT, TX, COMMON, hand };
})();
