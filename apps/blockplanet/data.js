'use strict';
/* Joshua's Block Planet — blocks, items, recipes. All code, textures and sounds are our own.
 * BLOCK NUMBERS ARE SAVED IN WORLDS: never change or reuse an id, only add new ones. */
window.JM = {};
/** Jacob's own world: his family and places, and no word lessons. */
window.JM.JAC = typeof KX !== 'undefined' && ((KX.session() || {}).kid || {}).username === 'jacobgao';
(function (J) {
  const blocks = J.blocks = [], items = J.items = {}, K = J.K = {};
  const six = t => typeof t === 'string' ? [t, t, t, t, t, t] : t.length === 2 ? [t[1], t[1], t[0], t[0], t[1], t[1]] : t.length === 3 ? [t[2], t[2], t[0], t[1], t[2], t[2]] : t;   // [top+bottom, side] · [top, bottom, side] · all six
  function B(id, key, name, tex, o) {
    const b = Object.assign({ id, key, name, hard: 1, tool: null, lvl: 0, solid: true, shape: 'cube', snd: 'stone', light: 0, stack: 64, block: true }, o);
    if (b.opaque === undefined) b.opaque = b.shape === 'cube'; if (b.op === undefined) b.op = b.opaque ? 15 : 0;
    b.tex = six(tex); blocks[id] = items[id] = b; K[key] = id;
  }
  const st = (hard, lvl) => ({ hard, tool: 'pick', lvl: lvl || 1 }), wd = (hard, x) => Object.assign({ hard, tool: 'axe', snd: 'wood', fuel: 15 }, x), so = (hard, x) => Object.assign({ hard, tool: 'shovel', snd: 'dirt' }, x);
  const plant = x => Object.assign({ hard: 0, solid: false, shape: 'cross', snd: 'grass', soft: true }, x);
  B(0, 'air', 'Air', 'stone', { solid: false, opaque: false, shape: 'none' });
  B(1, 'stone', 'Stone', 'stone', Object.assign(st(1.5), { drop: 'cobble' }));
  B(2, 'grass', 'Grass', ['grass_top', 'dirt', 'dirt'], so(.6, { drop: 'dirt', snd: 'grass', tintTop: true, fringe: 'grass_side' }));
  B(3, 'dirt', 'Dirt', 'dirt', so(.5));
  B(4, 'cobble', 'Cobblestone', 'cobble', st(2));
  B(5, 'oak_planks', 'Oak Planks', 'oak_planks', wd(2)); B(6, 'birch_planks', 'Birch Planks', 'birch_planks', wd(2)); B(7, 'spruce_planks', 'Spruce Planks', 'spruce_planks', wd(2));
  B(8, 'bedrock', 'Bedrock', 'bedrock', { hard: -1 });
  B(9, 'sand', 'Sand', 'sand', so(.5, { snd: 'sand', falls: true })); B(10, 'gravel', 'Gravel', 'gravel', so(.6, { snd: 'sand', falls: true }));
  B(11, 'oak_log', 'Oak Log', ['oak_top', 'oak_log'], wd(2)); B(12, 'birch_log', 'Birch Log', ['birch_top', 'birch_log'], wd(2)); B(13, 'spruce_log', 'Spruce Log', ['spruce_top', 'spruce_log'], wd(2));
  const lv = { hard: .2, tool: 'shears', snd: 'grass', opaque: false, op: 1, leaves: true, tint: true };
  B(14, 'oak_leaves', 'Oak Leaves', 'oak_leaves', lv); B(15, 'birch_leaves', 'Birch Leaves', 'birch_leaves', lv); B(16, 'spruce_leaves', 'Spruce Leaves', 'spruce_leaves', lv);
  B(17, 'glass', 'Glass', 'glass', { hard: .3, opaque: false, self: true, snd: 'glass', drop: null });
  [['coal', 'Coal', 1, 'coal'], ['iron', 'Iron', 2], ['gold', 'Gold', 3], ['diamond', 'Diamond', 3, 'diamond'], ['redstone', 'Ember', 3, 'redstone', 4], ['lapis', 'Lapis', 2, 'lapis', 5], ['emerald', 'Emerald', 3, 'emerald']]
    .forEach(([k, n, l, d, c], i) => B(18 + i, k + '_ore', n + ' Ore', k + '_ore', Object.assign(st(3, l), d ? { drop: d, dropN: c || 1 } : {})));
  B(25, 'sandstone', 'Sandstone', ['sandstone_top', 'sandstone'], st(.8));
  [['white', 'White'], ['black', 'Black'], ['red', 'Red'], ['orange', 'Orange'], ['yellow', 'Yellow'], ['green', 'Green'], ['blue', 'Blue'], ['pink', 'Pink']].forEach(([k, n], i) => B(26 + i, k + '_wool', n + ' Wool', k + '_wool', { hard: .8, tool: 'shears', snd: 'cloth', fuel: 5 }));
  B(34, 'dandelion', 'Dandelion', 'dandelion', plant()); B(35, 'poppy', 'Poppy', 'poppy', plant());
  B(36, 'tall_grass', 'Grass', 'tall_grass', plant({ tint: true, drop: null, replace: true }));
  B(37, 'brown_mushroom', 'Brown Mushroom', 'brown_mushroom', plant({ light: 1 })); B(38, 'red_mushroom', 'Red Mushroom', 'red_mushroom', plant());
  B(39, 'tnt', 'TNT', ['tnt_top', 'tnt_bottom', 'tnt_side'], { hard: 0, snd: 'grass' });
  B(40, 'bookshelf', 'Bookshelf', ['oak_planks', 'bookshelf'], wd(1.5, { drop: 'book', dropN: 3 }));
  B(41, 'obsidian', 'Obsidian', 'obsidian', st(50, 4));
  B(42, 'torch', 'Torch', 'torch', { hard: 0, solid: false, shape: 'torch', snd: 'wood', light: 14, soft: true });
  B(43, 'chest', 'Chest', ['chest_top', 'chest_top', 'chest_side', 'chest_side', 'chest_front', 'chest_side'], wd(2.5, { shape: 'chest', face: true }));
  B(44, 'crafting_table', 'Crafting Table', ['table_front', 'table_side', 'table_top', 'oak_planks', 'table_front', 'table_side'], wd(2.5));
  const fu = Object.assign(st(3.5), { face: true });
  B(45, 'furnace', 'Furnace', ['furnace_side', 'furnace_side', 'furnace_top', 'furnace_top', 'furnace_front', 'furnace_side'], fu);
  B(46, 'lit_furnace', 'Furnace', ['furnace_side', 'furnace_side', 'furnace_top', 'furnace_top', 'furnace_lit', 'furnace_side'], Object.assign({}, fu, { light: 13, drop: 'furnace', hidden: true }));
  B(47, 'farmland', 'Farmland', ['farmland', 'dirt', 'dirt'], so(.6, { shape: 'farmland', drop: 'dirt', hidden: true, op: 15 }));
  B(48, 'wheat_crop', 'Wheat', 'wheat0', plant({ shape: 'crop', hidden: true }));
  B(49, 'ladder', 'Ladder', 'ladder', wd(.4, { shape: 'ladder', climb: true, solid: true }));
  B(50, 'oak_door', 'Oak Door', 'door_bottom', wd(3, { shape: 'door', flat: 'door_item' }));
  const stairs = (id, k, n, t, o) => B(id, k, n, t, Object.assign({}, o, { shape: 'stairs', face: true })), slab = (id, k, n, t, o) => B(id, k, n, t, Object.assign({}, o, { shape: 'slab' }));
  stairs(51, 'oak_stairs', 'Oak Stairs', 'oak_planks', wd(2)); stairs(52, 'cobble_stairs', 'Cobblestone Stairs', 'cobble', st(2));
  slab(53, 'oak_slab', 'Oak Slab', 'oak_planks', wd(2)); slab(54, 'cobble_slab', 'Cobblestone Slab', 'cobble', st(2));
  B(55, 'oak_fence', 'Oak Fence', 'oak_planks', wd(2, { shape: 'fence' }));
  B(56, 'snow', 'Snow', 'snow', so(.2, { snd: 'cloth', drop: 'snowball', dropN: 4 }));
  B(57, 'snowy_grass', 'Snowy Grass', ['snow', 'dirt', 'snowy_side'], so(.6, { drop: 'dirt', snd: 'cloth', hidden: true }));
  B(58, 'ice', 'Ice', 'ice', { hard: .5, tool: 'pick', opaque: false, op: 2, clear: true, self: true, snd: 'glass', drop: null, slip: true });
  B(59, 'cactus', 'Cactus', ['cactus_top', 'cactus_side'], { hard: .4, shape: 'cactus', snd: 'cloth' });
  B(60, 'sugar_cane', 'Sugar Cane', 'sugar_cane', plant({ soft: false }));
  B(61, 'pumpkin', 'Pumpkin', ['pumpkin_top', 'pumpkin_side'], wd(1, { fuel: 0 })); B(62, 'jack', "Jack o'Lantern", ['pumpkin_side', 'pumpkin_side', 'pumpkin_top', 'pumpkin_top', 'jack_front', 'pumpkin_side'], wd(1, { fuel: 0, light: 15, face: true }));
  B(63, 'melon', 'Melon', ['melon_top', 'melon_side'], wd(1, { fuel: 0, drop: 'melon_slice', dropN: 5 }));
  B(64, 'bed', 'Bed', 'bed_top', { hard: .2, shape: 'bed', snd: 'wood', stack: 1, flat: 'bed_item' });
  B(65, 'water', 'Water', 'water0', { hard: -1, solid: false, opaque: false, op: 2, shape: 'liquid', liquid: true, clear: true, replace: true, hidden: true, drop: null });
  B(66, 'lava', 'Lava', 'lava0', { hard: -1, solid: false, opaque: false, op: 1, shape: 'liquid', liquid: true, light: 15, replace: true, hidden: true, drop: null });
  B(67, 'iron_block', 'Solid Iron', 'iron_block', st(5, 2)); B(68, 'gold_block', 'Solid Gold', 'gold_block', st(3, 3)); B(69, 'diamond_block', 'Solid Diamond', 'diamond_block', st(5, 3)); B(70, 'coal_block', 'Solid Coal', 'coal_block', Object.assign(st(5), { fuel: 800 }));
  B(71, 'bricks', 'Bricks', 'bricks', st(2)); B(72, 'stone_bricks', 'Stone Bricks', 'stone_bricks', st(1.5));
  B(73, 'glowstone', 'Sunstone', 'glowstone', { hard: .3, light: 15, snd: 'glass' }); B(74, 'mossy_cobble', 'Mossy Cobblestone', 'mossy_cobble', st(2)); B(75, 'clay', 'Clay', 'clay', so(.6, { drop: 'clay_ball', dropN: 4 }));
  B(76, 'oak_sapling', 'Oak Sapling', 'oak_sapling', plant({ fuel: 5 })); B(77, 'birch_sapling', 'Birch Sapling', 'birch_sapling', plant({ fuel: 5 })); B(78, 'spruce_sapling', 'Spruce Sapling', 'spruce_sapling', plant({ fuel: 5 }));
  B(79, 'dead_bush', 'Dead Bush', 'dead_bush', plant({ drop: 'stick', replace: true })); B(80, 'fern', 'Fern', 'fern', plant({ tint: true, drop: null, replace: true }));
  B(81, 'lapis_block', 'Solid Lapis', 'lapis_block', st(3, 2)); B(82, 'emerald_block', 'Solid Emerald', 'emerald_block', st(5, 3)); B(83, 'redstone_block', 'Solid Ember', 'redstone_block', st(5, 1));
  B(84, 'smooth_stone', 'Smooth Stone', 'smooth_stone', st(2)); B(85, 'cornflower', 'Cornflower', 'cornflower', plant());
  B(86, 'hay', 'Hay Bale', ['hay_top', 'hay_side'], { hard: .5, tool: 'hoe', snd: 'grass' }); B(87, 'oak_trapdoor', 'Oak Trapdoor', 'trapdoor', wd(3, { shape: 'trapdoor', face: true }));
  stairs(88, 'brick_stairs', 'Brick Stairs', 'bricks', st(2)); stairs(89, 'stone_brick_stairs', 'Stone Brick Stairs', 'stone_bricks', st(1.5)); slab(90, 'stone_brick_slab', 'Stone Brick Slab', 'stone_bricks', st(1.5)); slab(91, 'brick_slab', 'Brick Slab', 'bricks', st(2));
  stairs(92, 'birch_stairs', 'Birch Stairs', 'birch_planks', wd(2)); stairs(93, 'spruce_stairs', 'Spruce Stairs', 'spruce_planks', wd(2)); slab(94, 'birch_slab', 'Birch Slab', 'birch_planks', wd(2)); slab(95, 'spruce_slab', 'Spruce Slab', 'spruce_planks', wd(2));
  B(96, 'lantern', 'Lantern', 'lantern', { hard: 1, tool: 'pick', shape: 'lantern', light: 15 });

  B(97, 'enchanter', 'Enchanting Table', ['ench_top', 'obsidian', 'ench_side'], Object.assign(st(5, 1), { light: 7 }));

  // the town
  B(98, 'white_wall', 'White Wall', 'white_wall', st(1.5)); B(99, 'rink', 'Blue Track', 'rink', st(1.5)); B(100, 'road', 'Road', 'road', st(1.5)); B(101, 'track', 'Red Track', 'track', st(1.5)); B(102, 'promenade', 'Promenade', 'promenade', st(1.5)); B(103, 'bus_green', 'Green Panel', 'bus_green', st(1.5));

  let next = 256;
  const I = (key, name, o) => { const it = Object.assign({ id: next++, key, name, tex: key, stack: 64 }, o); items[it.id] = it; K[key] = it.id; return it; };
  I('stick', 'Stick', { fuel: 5 }); I('coal', 'Coal', { fuel: 80 }); I('charcoal', 'Charcoal', { fuel: 80 }); I('iron_ingot', 'Iron Ingot'); I('gold_ingot', 'Gold Ingot'); I('diamond', 'Diamond'); I('redstone', 'Ember Dust'); I('lapis', 'Lapis'); I('emerald', 'Emerald');
  I('flint', 'Flint'); I('string', 'String'); I('feather', 'Feather'); I('leather', 'Leather'); I('gunpowder', 'Spark Powder'); I('bone', 'Bone'); I('bone_meal', 'Bone Meal'); I('paper', 'Paper'); I('book', 'Book'); I('brick', 'Brick'); I('clay_ball', 'Clay Ball'); I('sugar', 'Sugar'); I('egg', 'Egg', { stack: 16 }); I('snowball', 'Snowball', { stack: 16 }); I('bowl', 'Bowl', { fuel: 5 });
  I('seeds', 'Wheat Seeds'); I('wheat', 'Wheat'); I('arrow', 'Arrow');
  const F = (k, n, food, sat, o) => I(k, n, Object.assign({ food, sat }, o));
  F('apple', 'Apple', 4, 2.4); F('golden_apple', 'Golden Apple', 4, 9.6, { heal: 8 }); F('bread', 'Bread', 5, 6); F('porkchop', 'Raw Trundle Ham', 3, 1.8); F('cooked_porkchop', 'Roast Trundle Ham', 8, 12.8); F('beef', 'Raw Mossback Steak', 3, 1.8); F('steak', 'Grilled Mossback Steak', 8, 12.8); F('chicken', 'Raw Bobbin Wing', 2, 1.2); F('cooked_chicken', 'Roast Bobbin Wing', 6, 7.2); F('mutton', 'Raw Fluffhorn Chop', 2, 1.2); F('cooked_mutton', 'Roast Fluffhorn Chop', 6, 9.6);
  F('rotten_flesh', 'Mud Lump', 4, .8); F('melon_slice', 'Melon Slice', 2, 1.2); F('stew', 'Mushroom Stew', 6, 7.2, { stack: 1, back: 'bowl' }); F('pumpkin_pie', 'Pumpkin Pie', 8, 4.8); F('cookie', 'Cookie', 2, .4);
  I('bucket', 'Bucket', { stack: 16 }); I('water_bucket', 'Water Bucket', { stack: 1 }); I('lava_bucket', 'Lava Bucket', { stack: 1, fuel: 1000 }); I('milk_bucket', 'Milk Bucket', { stack: 1, drink: true });
  I('bow', 'Bow', { stack: 1, dur: 384 }); I('shears', 'Shears', { stack: 1, dur: 238, tool: 'shears', speed: 5 }); I('flint_steel', 'Flint and Steel', { stack: 1, dur: 64 });
  J.MATS = { wood: ['Wooden', '#planks', 1, 2, 59, 0], stone: ['Stone', 'cobble', 2, 4, 131, 1], iron: ['Iron', 'iron_ingot', 3, 6, 250, 2], gold: ['Golden', 'gold_ingot', 1, 12, 32, 0], diamond: ['Diamond', 'diamond', 4, 8, 1561, 3] };
  const recipes = J.recipes = [], R = (out, n, rows, map) => recipes.push({ out: K[out], n, rows: rows.split('/').map(r => [...r].map(c => c === ' ' ? null : map[c])) }), Rs = (out, n, ...list) => recipes.push({ out: K[out], n, list });
  const TAG = J.TAG = { '#planks': ['oak_planks', 'birch_planks', 'spruce_planks'].map(k => K[k]), '#logs': ['oak_log', 'birch_log', 'spruce_log'].map(k => K[k]), '#coal': [K.coal, K.charcoal], '#wool': [26, 27, 28, 29, 30, 31, 32, 33], '#cobble': [K.cobble, K.mossy_cobble] };
  J.fits = (id, want) => want == null ? id == null : id != null && (want[0] === '#' ? TAG[want].includes(id) : K[want] === id);
  J.pickOf = want => want[0] === '#' ? TAG[want] : [K[want]];
  Rs('oak_planks', 4, 'oak_log'); Rs('birch_planks', 4, 'birch_log'); Rs('spruce_planks', 4, 'spruce_log');
  const P = '#planks', S = 'stick';
  R('stick', 4, 'P/P', { P }); R('crafting_table', 1, 'PP/PP', { P }); R('torch', 4, 'C/S', { C: '#coal', S }); R('furnace', 1, 'CCC/C C/CCC', { C: '#cobble' }); R('chest', 1, 'PPP/P P/PPP', { P });
  for (const [m, [nm, mat, lvl, speed, dur, bonus]] of Object.entries(J.MATS)) {
    const t = (k, n, rows, o) => { I(m + '_' + k, nm + ' ' + n, Object.assign({ stack: 1, dur, tool: k, speed, lvl, mat: m, dmg: 1 + bonus }, o)); R(m + '_' + k, 1, rows, { M: mat, S }); };
    t('pick', 'Pickaxe', 'MMM/ S / S ', { dmg: 2 + bonus }); t('axe', 'Axe', 'MM/MS/ S', { dmg: 3 + bonus }); t('shovel', 'Shovel', 'M/S/S', { dmg: 1.5 + bonus }); t('sword', 'Sword', 'M/M/S', { dmg: 4 + bonus }); t('hoe', 'Hoe', 'MM/ S/ S');
  }
  [['leather', 'Leather', 'leather', [1, 3, 2, 1], 80], ['iron', 'Iron', 'iron_ingot', [2, 6, 5, 2], 240], ['gold', 'Golden', 'gold_ingot', [2, 5, 3, 1], 112], ['diamond', 'Diamond', 'diamond', [3, 8, 6, 3], 528]].forEach(([m, nm, mat, a, dur]) => {
    [['helmet', 'Helmet', 'MMM/M M'], ['chestplate', 'Chestplate', 'M M/MMM/MMM'], ['leggings', 'Leggings', 'MMM/M M/M M'], ['boots', 'Boots', 'M M/M M']].forEach(([k, n, rows], i) => { I(m + '_' + k, nm + ' ' + n, { stack: 1, dur, armor: a[i], slot: i, mat: m }); R(m + '_' + k, 1, rows, { M: mat }); });
  });
  [['oak', 'oak_planks'], ['birch', 'birch_planks'], ['spruce', 'spruce_planks'], ['cobble', 'cobble'], ['brick', 'bricks'], ['stone_brick', 'stone_bricks']].forEach(([k, m]) => { R(k + '_stairs', 4, 'M  /MM /MMM', { M: m }); R(k + '_slab', 6, 'MMM', { M: m }); });
  R('oak_door', 3, 'PP/PP/PP', { P }); R('oak_trapdoor', 2, 'PPP/PPP', { P }); R('oak_fence', 3, 'PSP/PSP', { P, S }); R('ladder', 3, 'S S/SSS/S S', { S }); R('bed', 1, 'WWW/PPP', { W: '#wool', P });
  R('bucket', 1, 'I I/ I ', { I: 'iron_ingot' }); R('shears', 1, ' I/I ', { I: 'iron_ingot' }); Rs('flint_steel', 1, 'iron_ingot', 'flint'); R('bow', 1, ' SX/S X/ SX', { S, X: 'string' }); R('arrow', 4, 'F/S/E', { F: 'flint', S, E: 'feather' });
  R('bread', 1, 'WWW', { W: 'wheat' }); R('sugar', 1, 'C', { C: 'sugar_cane' }); R('paper', 3, 'CCC', { C: 'sugar_cane' }); Rs('book', 1, 'paper', 'paper', 'paper', 'leather'); R('bookshelf', 1, 'PPP/BBB/PPP', { P, B: 'book' }); R('bowl', 4, 'P P/ P ', { P }); Rs('stew', 1, 'brown_mushroom', 'red_mushroom', 'bowl'); Rs('pumpkin_pie', 1, 'pumpkin', 'sugar', 'egg'); Rs('cookie', 8, 'wheat', 'wheat', 'sugar');
  R('golden_apple', 1, 'GGG/GAG/GGG', { G: 'gold_ingot', A: 'apple' }); R('tnt', 1, 'GSG/SGS/GSG', { G: 'gunpowder', S: 'sand' }); R('sandstone', 1, 'SS/SS', { S: 'sand' }); R('stone_bricks', 4, 'SS/SS', { S: 'stone' }); R('bricks', 1, 'BB/BB', { B: 'brick' }); R('clay', 1, 'CC/CC', { C: 'clay_ball' }); R('snow', 1, 'SS/SS', { S: 'snowball' }); R('white_wool', 1, 'SS/SS', { S: 'string' }); R('jack', 1, 'P/T', { P: 'pumpkin', T: 'torch' }); R('melon', 1, 'MMM/MMM/MMM', { M: 'melon_slice' }); R('hay', 1, 'WWW/WWW/WWW', { W: 'wheat' }); Rs('wheat', 9, 'hay'); Rs('bone_meal', 3, 'bone'); R('lantern', 2, 'III/ITI/III', { I: 'iron_ingot', T: 'torch' });
  [['red', 'poppy'], ['yellow', 'dandelion'], ['blue', 'cornflower'], ['blue', 'lapis'], ['black', 'coal'], ['green', 'cactus']].forEach(([c, d]) => Rs(c + '_wool', 1, 'white_wool', d)); Rs('orange_wool', 2, 'red_wool', 'yellow_wool'); Rs('pink_wool', 2, 'red_wool', 'white_wool');
  [['iron_block', 'iron_ingot'], ['gold_block', 'gold_ingot'], ['diamond_block', 'diamond'], ['coal_block', 'coal'], ['lapis_block', 'lapis'], ['emerald_block', 'emerald'], ['redstone_block', 'redstone']].forEach(([b, i]) => { R(b, 1, 'III/III/III', { I: i }); Rs(i, 9, b); });
  // newer things: only ever add at the end, the numbers are saved in worlds
  I('shield', 'Shield', { stack: 1, dur: 336, shield: true }); I('fishing_rod', 'Fishing Rod', { stack: 1, dur: 64 }); F('fish', 'Raw Fish', 2, .4); F('cooked_fish', 'Cooked Fish', 5, 6);
  R('shield', 1, 'PIP/PPP/ P ', { P, I: 'iron_ingot' }); R('fishing_rod', 1, '  S/ SX/S X', { S, X: 'string' }); R('enchanter', 1, ' B /DOD/OOO', { B: 'book', D: 'diamond', O: 'obsidian' });
  I('bike', 'Bike', { stack: 1, ride: 'bike' }); I('skates', 'Speed Skates', { stack: 1, ride: 'skates' }); R('bike', 1, ' L /III/S S', { L: 'leather', I: 'iron_ingot', S: 'string' }); R('skates', 1, 'L L/I I', { L: 'leather', I: 'iron_ingot' });
  R('white_wall', 4, 'SW/WS', { S: 'smooth_stone', W: 'white_wool' }); R('road', 4, 'SC/CS', { S: 'smooth_stone', C: 'coal' }); R('rink', 4, 'SB/BS', { S: 'smooth_stone', B: 'blue_wool' }); R('track', 4, 'SR/RS', { S: 'smooth_stone', R: 'red_wool' }); R('promenade', 4, 'SO/OS', { S: 'smooth_stone', O: 'orange_wool' }); R('bus_green', 4, 'SG/GS', { S: 'smooth_stone', G: 'green_wool' });
  // version 4: things for riding, exploring and building in the city (our own ideas)
  const city = (hard, o) => Object.assign(st(hard), o);
  B(104, 'glow_teal', 'Teal Light', 'glow_teal', city(.5, { snd: 'glass', light: 14 })); B(105, 'glow_coral', 'Coral Light', 'glow_coral', city(.5, { snd: 'glass', light: 14 })); B(106, 'glow_sun', 'Sun Light', 'glow_sun', city(.5, { snd: 'glass', light: 15 }));
  B(107, 'shop_tile', 'Shophouse Tile', 'shop_tile', city(1.2)); B(108, 'court_tile', 'Courtyard Tile', 'court_tile', city(1.2)); B(109, 'checker', 'Finish Line', 'checker', city(1.2)); B(110, 'bounce', 'Bounce Pad', ['bounce', 'bounce_side'], city(.6, { snd: 'cloth', tool: null })); B(111, 'boost', 'Speed Strip', ['boost', 'road', 'road'], city(1.2, { face: true }));
  // the Ember Deep (portal.js)
  B(221, 'portal', 'Portal', 'portal0', { hard: -1, solid: false, opaque: false, op: 1, shape: 'portal', light: 11, hidden: true, drop: null, snd: 'glass' }); B(222, 'emberrock', 'Ember Rock', 'emberrock', st(.5)); B(223, 'ember_moss', 'Glow Moss', ['ember_moss', 'emberrock', 'ember_moss_side'], st(.6)); B(224, 'ember_crystal', 'Fire Crystal', 'ember_crystal', plant({ light: 10, snd: 'glass' })); B(225, 'ember_bricks', 'Ember Bricks', 'ember_bricks', st(2));
  // plate.js: step on it, and it lights the TNT
  { const pl = { solid: false, opaque: false, op: 0, shape: 'plate' }; B(226, 'stone_plate', 'Stone Pressure Plate', 'stone', { ...st(.5), ...pl }); B(227, 'oak_plate', 'Oak Pressure Plate', 'oak_planks', wd(.5, pl)); B(228, 'ember_wire', 'Ember Line', 'wire', { hard: 0, solid: false, opaque: false, op: 0, shape: 'wire', hidden: true, drop: 'redstone', snd: 'stone' }); }
  R('stone_plate', 1, 'SS', { S: 'stone' }); R('oak_plate', 1, 'PP', { P: '#planks' });
  R('obsidian', 4, 'CKC/KCK/CKC', { C: 'cobble', K: 'coal' }); R('ember_bricks', 4, 'EE/EE', { E: 'emberrock' });
  I('glider', 'Wind Glider', { stack: 1, dur: 500, explore: 'Hold it, jump from high up and keep Space down to glide.' }); I('hook', 'Climbing Line', { stack: 1, dur: 240, explore: 'Aim at a wall or roof up to 24 m away and press U to swing there.' });
  I('spring_shoes', 'Spring Shoes', { stack: 1, dur: 400, armor: 1, slot: 3, mat: 'spring', explore: 'Wear them: jump twice as high and land softly.' }); I('bike_helmet', 'Bike Helmet', { stack: 1, dur: 300, armor: 2, slot: 0, mat: 'rider', explore: 'Wear it: you ride a little faster and are safer.' });
  I('whistle', 'Family Whistle', { stack: 1, explore: 'Press U and your family comes to you.' }); I('ruler', "Builder's Ruler", { stack: 1, dur: 400, explore: 'Lays a row of up to 8, using what is in the square to its right.' });
  F('sports_drink', 'Sports Drink', 2, 2, { stack: 16, pep: 30 }); F('kaya_toast', 'Kaya Toast', 6, 6); F('chicken_rice', 'Chicken Rice', 10, 14, { stack: 1, back: 'bowl' }); F('satay', 'Satay', 5, 7); F('ice_kacang', 'Ice Kacang', 6, 3, { stack: 1, back: 'bowl', pep: 15 });
  Rs('glow_teal', 4, 'glass', 'torch', 'blue_wool', 'green_wool'); Rs('glow_coral', 4, 'glass', 'torch', 'red_wool', 'orange_wool'); Rs('glow_sun', 4, 'glass', 'torch', 'yellow_wool'); R('shop_tile', 4, 'BW/WB', { B: 'bricks', W: 'white_wall' }); R('court_tile', 4, 'BW/WB', { B: 'blue_wool', W: 'white_wall' }); R('checker', 4, 'BW/WB', { B: 'black_wool', W: 'white_wool' }); R('bounce', 2, 'WWW/SSS', { W: '#wool', S: 'string' }); R('boost', 6, 'RYR', { R: 'road', Y: 'yellow_wool' });
  R('glider', 1, 'WWW/SXS', { W: '#wool', S, X: 'string' }); R('hook', 1, 'I  / X / XS', { I: 'iron_ingot', X: 'string', S }); R('spring_shoes', 1, 'L L/B B', { L: 'leather', B: 'bounce' }); R('bike_helmet', 1, 'WIW/L L', { W: 'white_wool', I: 'iron_ingot', L: 'leather' }); R('whistle', 1, 'II/SI', { I: 'iron_ingot', S: 'string' }); R('ruler', 1, 'SSS/III', { S, I: 'iron_ingot' });
  Rs('sports_drink', 2, 'apple', 'sugar', 'snowball'); Rs('kaya_toast', 2, 'bread', 'egg', 'sugar'); Rs('chicken_rice', 1, 'cooked_chicken', 'wheat', 'wheat', 'bowl'); Rs('satay', 3, 'cooked_mutton', 'stick', 'sugar'); Rs('ice_kacang', 1, 'snowball', 'snowball', 'melon_slice', 'bowl');
  // landmarks and the bay
  const wall = (id, k, n) => B(id, k, n, k, city(1.2)); wall(112, 'wall_pink', 'Pink Wall'); wall(113, 'wall_mint', 'Mint Wall'); wall(114, 'wall_sky', 'Sky Wall'); wall(115, 'wall_yellow', 'Yellow Wall'); wall(116, 'roof_tile', 'Clay Roof'); wall(117, 'glass_blue', 'Tower Glass'); B(118, 'orchid', 'Orchid', 'orchid', plant()); B(119, 'shutter', 'Wooden Shutter', 'shutter', wd(1.2)); B(120, 'deck', 'Boardwalk', 'deck', wd(1.2));
  I('kayak', 'Kayak', { stack: 1, ride: 'kayak', explore: 'Look at water and press U. Hold W to paddle, Shift to get out.' }); I('rocket', 'Festival Rocket', { explore: 'Press U: it flies up and bursts into coloured light. Best at night!' }); I('binoculars', 'Binoculars', { stack: 1, explore: 'Hold U to see far away.' });
  F('laksa', 'Laksa', 9, 12, { stack: 1, back: 'bowl' }); F('curry_puff', 'Curry Puff', 5, 6); F('chendol', 'Chendol', 6, 4, { stack: 1, back: 'bowl', pep: 15 });
  // furniture and toy bricks for the dream room: bought with money he earned (money.js). Boxes are [x0,y0,z0,x1,y1,z1], the front looks south.
  const legs = (h, w = 2) => [[1, 0, 1, 1 + w, h, 1 + w], [15 - w, 0, 1, 15, h, 1 + w], [1, 0, 15 - w, 1 + w, h, 15], [15 - w, 0, 15 - w, 15, h, 15]], FIG = { box: [[5, 10, 5, 11, 16, 11], [4, 4, 5, 12, 10, 11], [4, 0, 5, 7, 4, 10], [9, 0, 5, 12, 4, 10], [2, 5, 6, 4, 10, 10], [12, 5, 6, 14, 10, 10]] };
  const set = (id, k, n, tex, box, o) => B(id, k, n, tex, Object.assign({ hard: .4, snd: 'wood', shape: 'set', box, face: true, solid: true, opaque: false, op: 0 }, o)), one = (f, s = f, t = s) => [s, s, t, t, f, s];
  [['sofa_blue', 'Blue Sofa'], ['sofa_red', 'Red Sofa']].forEach(([k, n], i) => set(121 + i, k, n, k, [[0, 0, 1, 16, 7, 16], [0, 7, 0, 16, 15, 4], [0, 7, 4, 2, 10, 16], [14, 7, 4, 16, 10, 16]], { snd: 'cloth' }));
  set(123, 'chair', 'Wooden Chair', 'birch_planks', [...legs(7), [1, 7, 1, 15, 9, 15], [1, 9, 1, 15, 16, 3]]); set(124, 'table', 'Dining Table', 'oak_planks', [...legs(12), [0, 12, 0, 16, 14, 16]]); set(125, 'desk', 'Study Desk', one('desk', 'birch_planks'), [[0, 0, 1, 6, 12, 15], [13, 0, 1, 15, 12, 15], [0, 12, 0, 16, 14, 16]]);
  set(126, 'floor_lamp', 'Reading Lamp', 'floor_lamp', [[4, 0, 4, 12, 1, 12], [7, 1, 7, 9, 10, 9], [3, 10, 3, 13, 16, 13]], { light: 14 }); set(127, 'tv', 'Television', one('tv', 'tv_side'), [[4, 0, 4, 12, 1, 12], [7, 1, 7, 9, 4, 9], [0, 4, 6, 16, 15, 10]]); set(128, 'wardrobe', 'Wardrobe', one('wardrobe', 'spruce_planks'), [[0, 0, 2, 16, 16, 16]]);
  set(129, 'rug', 'Star Rug', 'rug', [[0, 0, 0, 16, 1, 16]], { snd: 'cloth' }); set(130, 'plant_pot', 'Plant in a Pot', 'plant_pot', [[5, 0, 5, 11, 5, 11], [7, 5, 7, 9, 8, 9], [3, 8, 3, 13, 14, 13], [5, 14, 5, 11, 16, 11]]); set(131, 'bear', 'Teddy Bear', one('bear', 'bear_side'), [...FIG.box, [4, 14, 7, 6, 16, 9], [10, 14, 7, 12, 16, 9]], { snd: 'cloth' }); set(132, 'globe', 'Globe', 'globe', [[5, 0, 5, 11, 1, 11], [7, 1, 7, 9, 4, 9], [3, 4, 3, 13, 14, 13]]);
  ['red', 'blue', 'yellow', 'green', 'white', 'orange'].forEach((c, i) => set(133 + i, 'toy_' + c, c[0].toUpperCase() + c.slice(1) + ' Click Brick', 'toy_' + c, [[0, 0, 0, 16, 13, 16], [2, 13, 2, 7, 16, 7], [9, 13, 2, 14, 16, 7], [2, 13, 9, 7, 16, 14], [9, 13, 9, 14, 16, 14]], { face: false }));
  set(139, 'set_robot', 'Brick Robot', one('set_robot', 'set_robot_side'), FIG.box); set(140, 'set_car', 'Brick Racing Car', 'set_car', [[0, 2, 3, 16, 6, 13], [4, 6, 4, 11, 10, 12], [1, 0, 2, 5, 4, 14], [11, 0, 2, 15, 4, 14], [0, 8, 3, 3, 9, 13], [1, 6, 7, 2, 8, 9]]); set(141, 'set_castle', 'Brick Castle', 'set_castle', [[1, 0, 1, 15, 8, 15], ...[[0, 0], [11, 0], [0, 11], [11, 11]].flatMap(([a, b]) => [[a, 0, b, a + 5, 12, b + 5], [a, 12, b, a + 2, 14, b + 5], [a + 3, 12, b, a + 5, 14, b + 5]])]); set(142, 'set_rocket', 'Brick Rocket', 'set_rocket', [[5, 2, 5, 11, 12, 11], [6, 12, 6, 10, 14, 10], [7, 14, 7, 9, 16, 9], [2, 0, 7, 5, 6, 9], [11, 0, 7, 14, 6, 9], [7, 0, 2, 9, 6, 5], [7, 0, 11, 9, 6, 14]]);
  Rs('wall_pink', 2, 'white_wall', 'pink_wool'); Rs('wall_mint', 2, 'white_wall', 'green_wool'); Rs('wall_sky', 2, 'white_wall', 'blue_wool'); Rs('wall_yellow', 2, 'white_wall', 'yellow_wool'); R('roof_tile', 4, 'CC/CC', { C: 'bricks' }); Rs('glass_blue', 4, 'glass', 'glass', 'iron_ingot', 'blue_wool'); R('shutter', 4, 'SPS/SPS', { S: 'stick', P: '#planks' }); R('deck', 4, 'PP/SS', { P: '#planks', S: 'stick' });
  R('kayak', 1, 'P P/PPP', { P: '#planks' }); Rs('rocket', 3, 'paper', 'gunpowder', 'redstone'); R('binoculars', 1, 'G G/I I', { G: 'glass', I: 'iron_ingot' }); Rs('laksa', 1, 'cooked_fish', 'wheat', 'milk_bucket', 'bowl'); Rs('curry_puff', 3, 'bread', 'cooked_chicken'); Rs('chendol', 1, 'snowball', 'sugar', 'milk_bucket', 'bowl');
  F('burger', 'Burger', 9, 11); F('fries', 'Fries', 5, 5); F('milkshake', 'Milkshake', 4, 4, { stack: 16, pep: 20 }); Rs('burger', 2, 'bread', 'steak', 'wheat');
  F('burger_set', 'Burger Set', 18, 18, { stack: 16, pep: 40 }); F('chicken_set', 'Chicken Set', 18, 18, { stack: 16, pep: 40 }); F('fish_set', 'Fish Set', 18, 18, { stack: 16, pep: 40 }); F('kids_set', 'Kids Set', 13, 13, { stack: 16, pep: 40 }); F('milo', 'Cup of Milo', 7, 7, { stack: 16, pep: 20 }); F('rabbit_meat', 'Raw Rabbit', 3, 1.8); F('cooked_rabbit', 'Roast Rabbit', 6, 7.2); F('venison', 'Raw Deer Meat', 3, 1.8); F('cooked_venison', 'Roast Deer', 9, 13); F('boar_meat', 'Raw Boar Meat', 3, 1.8); F('cooked_boar', 'Roast Boar', 8, 12.8); F('duck_meat', 'Raw Duck', 2, 1.2); F('cooked_duck', 'Roast Duck', 7, 8.4); F('beef_bowl', 'Beef Bowl', 16, 16, { stack: 16, pep: 30 });
  F('roti_prata', 'Roti Prata', 8, 8, { stack: 16, pep: 15 }); F('nasi_lemak', 'Nasi Lemak', 11, 12, { stack: 16, pep: 20 }); F('char_kway_teow', 'Char Kway Teow', 11, 12, { stack: 16, pep: 20 }); F('fishball_noodles', 'Fishball Noodles', 10, 11, { stack: 16, pep: 20 }); F('bak_kut_teh', 'Bak Kut Teh', 13, 14, { stack: 16, pep: 25 }); F('popiah', 'Popiah', 7, 7, { stack: 16, pep: 10 }); F('carrot_cake', 'Fried Carrot Cake', 8, 8, { stack: 16, pep: 10 }); F('chilli_crab', 'Chilli Crab', 18, 18, { stack: 16, pep: 40 }); F('cereal_prawns', 'Cereal Prawns', 15, 15, { stack: 16, pep: 30 }); F('mango_sago', 'Mango Sago', 6, 5, { stack: 16, pep: 15 }); F('pandan_cake', 'Pandan Cake', 6, 6, { stack: 16, pep: 10 }); F('ice_cream_bread', 'Ice Cream Sandwich', 6, 5, { stack: 16, pep: 15 }); F('kueh', 'Rainbow Kueh', 5, 5, { stack: 16, pep: 10 }); F('teh_tarik', 'Teh Tarik', 5, 5, { stack: 16, pep: 15 }); F('bandung', 'Rose Milk Bandung', 5, 5, { stack: 16, pep: 15 }); F('sugar_cane_juice', 'Sugar Cane Juice', 5, 5, { stack: 16, pep: 20 }); F('soya_milk', 'Soya Bean Milk', 6, 6, { stack: 16, pep: 15 }); F('calamansi', 'Calamansi Juice', 5, 5, { stack: 16, pep: 20 });
  // building tools, colours and switches (build.js, plate.js)
  [['red', 'Red'], ['orange', 'Orange'], ['green', 'Green'], ['blue', 'Blue'], ['purple', 'Purple'], ['grey', 'Grey'], ['black', 'Black'], ['brown', 'Brown']].forEach(([k, n], i) => wall(229 + i, 'wall_' + k, n + ' Wall'));
  [['white', 'White'], ['red', 'Red'], ['orange', 'Orange'], ['yellow', 'Yellow'], ['green', 'Green'], ['blue', 'Blue'], ['pink', 'Pink'], ['black', 'Black']].forEach(([k, n], i) => { B(237 + i, k + '_carpet', n + ' Carpet', k + '_wool', { hard: .1, snd: 'cloth', solid: false, opaque: false, op: 0, shape: 'carpet' }); R(k + '_carpet', 3, 'WW', { W: k + '_wool' }); });
  B(245, 'glass_pane', 'Glass Pane', 'glass', { hard: .3, snd: 'glass', shape: 'fence', pane: true }); B(246, 'stone_fence', 'Stone Brick Fence', 'stone_bricks', st(1.5, 1)); blocks[246].shape = 'fence'; blocks[246].opaque = false; blocks[246].op = 0; B(247, 'white_fence', 'White Fence', 'white_wall', wd(1.5, { shape: 'fence' }));
  { const sw = { solid: false, opaque: false, op: 0, shape: 'switch' }; B(248, 'lever', 'Lever', 'spruce_planks', wd(.4, sw)); B(249, 'button', 'Button', 'smooth_stone', { ...st(.4), ...sw }); } B(250, 'lamp', 'Lamp', 'lamp', { hard: .3, snd: 'glass' }); B(251, 'lamp_on', 'Lamp', 'lamp_on', { hard: .3, snd: 'glass', light: 15, hidden: true, drop: 'lamp' });
  { const stair = (id, k, n, t) => B(id, k, n, t, city(1.2, { shape: 'stairs', opaque: false, op: 15 })), slab = (id, k, n, t) => B(id, k, n, t, city(1.2, { shape: 'slab', opaque: false, op: 15 })); stair(252, 'white_stairs', 'White Stairs', 'white_wall'); slab(253, 'white_slab', 'White Slab', 'white_wall'); stair(254, 'roof_stairs', 'Clay Roof Stairs', 'roof_tile'); slab(255, 'roof_slab', 'Clay Roof Slab', 'roof_tile'); wall(143, 'roof_dark', 'Dark Roof'); stair(144, 'dark_stairs', 'Dark Roof Stairs', 'roof_dark'); slab(145, 'dark_slab', 'Dark Roof Slab', 'roof_dark'); }
  [['sea', 'Picture: The Sea'], ['hill', 'Picture: Mountains'], ['bloom', 'Picture: Flowers'], ['space', 'Picture: Rocket']].forEach(([k, n], i) => { B(146 + i, 'pic_' + k, n, 'pic_' + k, wd(.3, { shape: 'ladder', solid: false, opaque: false, op: 0 })); R('pic_' + k, 1, 'SSS/SWS/S' + ' S'.slice(0, 1) + 'S', { S, W: ['blue_wool', 'green_wool', 'pink_wool', 'black_wool'][i] }); });
  [['red', 'red_wool'], ['orange', 'orange_wool'], ['green', 'cactus'], ['blue', 'lapis'], ['black', 'black_wool'], ['grey', 'smooth_stone'], ['brown', 'spruce_planks']].forEach(([k, d]) => Rs('wall_' + k, 2, 'white_wall', d)); Rs('wall_purple', 2, 'wall_red', 'wall_blue');
  R('glass_pane', 16, 'GGG/GGG', { G: 'glass' }); R('stone_fence', 6, 'BBB/BBB', { B: 'stone_bricks' }); R('white_fence', 6, 'WWW/WWW', { W: 'white_wall' }); R('lever', 1, 'S/C', { S, C: 'cobble' }); Rs('button', 1, 'stone'); R('lamp', 1, ' R /RGR/ R ', { R: 'redstone', G: 'glass' }); Rs('roof_dark', 2, 'roof_tile', 'coal');
  [['white', 'white_wall'], ['roof', 'roof_tile'], ['dark', 'roof_dark']].forEach(([k, m]) => { R(k + '_stairs', 4, 'M  /MM /MMM', { M: m }); R(k + '_slab', 6, 'MMM', { M: m }); });
  I('wand', "Builder's Wand", { stack: 1, explore: 'Mark two corners with U. Then fill, build walls, a tower or a roof, or copy and paste.' }); R('wand', 1, '  I/ S /S  ', { I: 'iron_ingot', S });
  I('pup_whistle', 'Puppy Whistle', { stack: 1, explore: 'Press U and your puppy comes.' }); R('pup_whistle', 1, 'IS/B ', { I: 'iron_ingot', S, B: 'bone' }); I('pony_bell', 'Pony Bell', { stack: 1, explore: 'Press U and your pony comes. Press U on it to ride.' }); R('pony_bell', 1, ' S /III', { I: 'iron_ingot', S: 'string' });
  J.smelt = {}; Object.entries({ fish: 'cooked_fish', iron_ore: 'iron_ingot', gold_ore: 'gold_ingot', cobble: 'stone', stone: 'smooth_stone', sand: 'glass', clay_ball: 'brick', porkchop: 'cooked_porkchop', beef: 'steak', chicken: 'cooked_chicken', mutton: 'cooked_mutton', rabbit_meat: 'cooked_rabbit', venison: 'cooked_venison', boar_meat: 'cooked_boar', duck_meat: 'cooked_duck', oak_log: 'charcoal', birch_log: 'charcoal', spruce_log: 'charcoal', cactus: 'green_wool' }).forEach(([a, b]) => { if (a !== 'cactus') J.smelt[K[a]] = K[b]; });
  /** What the crafting grid (w×w array of ids or null) makes. */
  J.craft = function (g, w) {
    let x0 = 9, x1 = -1, y0 = 9, y1 = -1; const have = [];
    g.forEach((id, i) => { if (id == null) return; const x = i % w, y = i / w | 0; have.push(id); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
    if (!have.length) return null;
    for (const r of recipes) {
      if (r.list) { if (r.list.length !== have.length) continue; const left = have.slice(); if (r.list.every(q => { const i = left.findIndex(id => J.fits(id, q)); if (i < 0) return false; left.splice(i, 1); return true; })) return r; continue; }
      const h = r.rows.length, rw = r.rows[0].length; let a0 = 9, a1 = -1; r.rows.forEach(q => q.forEach((c, i) => { if (c) { a0 = Math.min(a0, i); a1 = Math.max(a1, i); } }));
      if (h !== y1 - y0 + 1 || a1 - a0 !== x1 - x0) continue;
      for (const flip of [0, 1]) { let ok = true; for (let y = 0; y < h && ok; y++) for (let x = 0; x <= a1 - a0; x++) { const c = r.rows[y][flip ? a1 - x : a0 + x], id = g[(y0 + y) * w + x0 + x]; if (!J.fits(id, c)) { ok = false; break; } } if (ok) return r; }
      void rw;
    }
    return null;
  };
  /* ---------- shapes: list of boxes in 1/16 of a block, for drawing, walking and pointing ---------- */
  const FULL = [[0, 0, 0, 16, 16, 16]], side = (f, t) => [[0, 0, 16 - t, 16, 16, 16], [0, 0, 0, t, 16, 16], [0, 0, 0, 16, 16, t], [16 - t, 0, 0, 16, 16, 16]][f];
  J.DIR = [[0, 1], [-1, 0], [0, -1], [1, 0]];     // facing 0 south · 1 west · 2 north · 3 east
  J.boxes = function (id, m, near) {
    const b = blocks[id]; switch (b.shape) {
      case 'cube': return FULL; case 'slab': return m & 8 ? [[0, 8, 0, 16, 16, 16]] : [[0, 0, 0, 16, 8, 16]]; case 'chest': return [[1, 0, 1, 15, 14, 15]]; case 'farmland': return [[0, 0, 0, 16, 15, 16]]; case 'cactus': return [[1, 0, 1, 15, 16, 15]];
      case 'stairs': { const h = side((m & 3) + 2 & 3, 8), up = m & 8; return up ? [[0, 8, 0, 16, 16, 16], [h[0], 0, h[2], h[3], 8, h[5]]] : [[0, 0, 0, 16, 8, 16], [h[0], 8, h[2], h[3], 16, h[5]]]; }
      case 'ladder': return [side((m & 3) + 2 & 3, 1)]; case 'door': return [side(((m & 3) + 2 + (m & 4 ? 1 : 0)) & 3, 3)]; case 'trapdoor': return m & 4 ? [side((m & 3) + 2 & 3, 3)] : m & 8 ? [[0, 13, 0, 16, 16, 16]] : [[0, 0, 0, 16, 3, 16]];
      case 'carpet': return [[0, 0, 0, 16, 1, 16]]; case 'switch': { const w = m & 7, on = m & 8, lev = id === K.lever, wal = (x0, y0, x1, y1, t0, t1) => w === 1 ? [x0, y0, t0, x1, y1, t1] : w === 2 ? [16 - t1, y0, x0, 16 - t0, y1, x1] : w === 3 ? [x0, y0, 16 - t1, x1, y1, 16 - t0] : [t0, y0, x0, t1, y1, x1]; if (!w) return lev ? [[5, 0, 4, 11, 3, 12], on ? [7, 3, 10, 9, 10, 12] : [7, 3, 4, 9, 10, 6]] : [[5, 0, 6, 11, on ? 1 : 2, 10]]; return lev ? [wal(5, 4, 11, 12, 0, 3), on ? wal(7, 2, 9, 8, 3, 6) : wal(7, 8, 9, 14, 3, 6)] : [wal(5, 6, 11, 10, 0, on ? 1 : 2)]; }
      case 'plate': return [[0, 0, 0, 16, m & 1 ? .4 : 1, 16]];
      case 'wire': { const o = [[6, 0, 6, 10, .3, 10]]; if (near) { const g = J.DIR.map(d => near(d[0], d[1])); if (g[0] || g[2]) o.push([7, 0, g[2] ? 0 : 7, 9, .3, g[0] ? 16 : 9]); if (g[1] || g[3]) o.push([g[1] ? 0 : 7, 0, 7, g[3] ? 16 : 9, .3, 9]); } return o; }
      case 'bed': return [[0, 3, 0, 16, 9, 16]]; case 'portal': return m & 1 ? [[6, 0, 0, 10, 16, 16]] : [[0, 0, 6, 16, 16, 10]]; case 'lantern': return [[5, 0, 5, 11, 8, 11], [7, 8, 7, 9, 10, 9]];
      case 'torch': { if (!(m & 7)) return [[7, 0, 7, 9, 10, 9]]; const d = J.DIR[(m & 7) - 1]; return [[7 - d[0] * 5, 3, 7 - d[1] * 5, 9 - d[0] * 5, 13, 9 - d[1] * 5]]; }
      case 'fence': { if (b.pane) { const o = [[7, 0, 7, 9, 16, 9]]; if (near) J.DIR.forEach(([dx, dz], i) => { if (near(dx, dz)) o.push([[7, 0, 9, 9, 16, 16], [0, 0, 7, 7, 16, 9], [7, 0, 0, 9, 16, 7], [9, 0, 7, 16, 16, 9]][i]); }); return o; } const o = [[6, 0, 6, 10, 16, 10]]; if (near) J.DIR.forEach(([dx, dz], i) => { if (!near(dx, dz)) return; for (const y of [6, 12]) o.push(i === 0 ? [7, y, 10, 9, y + 3, 16] : i === 2 ? [7, y, 0, 9, y + 3, 6] : i === 1 ? [0, y, 7, 6, y + 3, 9] : [10, y, 7, 16, y + 3, 9]); }); return o; }
      case 'set': { const t = m & 3, L = b.turned || (b.turned = [0, 1, 2, 3].map(t => b.box.map(([a, y, c, d, h, e]) => t === 0 || !b.face ? [a, y, c, d, h, e] : t === 1 ? [16 - e, y, a, 16 - c, h, d] : t === 2 ? [16 - d, y, 16 - e, 16 - a, h, 16 - c] : [c, y, 16 - d, e, h, 16 - a]))); return L[t]; }
      case 'cross': case 'crop': return [[2, 0, 2, 14, b.shape === 'crop' ? 4 + (m & 7) * 1.5 : 12, 14]]; default: return []; }
  };
})(window.JM);
