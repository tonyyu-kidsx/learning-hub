'use strict';
/* 西瓜老师: Joshua's chess teacher. Lessons and sentences are the same English ones as Coach Jill's, in her own voice (content-tools/voice/xigua.py). Loaded after jill.js, only for Joshua. */
JILL.name = '西瓜老师';
Object.assign(JILL.V, { hello: ['Hi! I am 西瓜老师, and I am your chess teacher.'], run8: ['Eight in a row! Joshua, that is amazing!'] });
// she gives six puzzles, not eight
JILL.V.puzzlesAll = ['All of them right! Not one mistake. I am impressed.'];
JILL.V.g = JILL.V.g.map(t => t.replace('One idea, eight puzzles', 'One idea, a few puzzles'));
