// The islands you can walk around: the ground you stand on, and what's painted behind it. No drawing (that's world/paper.js) and no story (that's quest.js).
// Columns run left to right and rows run down; one of each is half a unit in the 3D world. Depth is z: you walk at 0, the street's houses stand at -2.3,
// and tiers are the higher streets behind them.
import { B, CELL, Land } from './land.js';

const rand = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed & 0xffffff) / 0x1000000; };
export const STREET = -2.3, WALLS = { none: 0, rock: 1, tomb: 2 };

export class Isle {
  constructor(o) {
    this.land = new Land({ rows: 56, y0: -400, ...o }); this.wall = new Uint8Array(o.cols * 56); this.top = new Array(o.cols).fill(null); this.R = rand(o.seed ?? 7); this.nation = o.nation; this.sky = o.sky ?? 'day';
    this.pics = []; this.torches = []; this.smoke = []; this.notch = null; this.perches = new Map(); this.field = o.field ?? 'grass'; this.earth = o.earth ?? ['#8a5f3e', '#5f5452'];
  }
  box(c0, c1, r0, r1, b) { for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) this.land.set(c, r, b); }
  line(c0, c1, r, b) { this.box(c0, c1, r, r, b); }
  /** Something painted, standing on the ground at column c. o goes to its painter in world/paint.js. */
  art(name, c, o = {}, z = STREET, up = 0) { this.pics.push({ name, c, o, z, up, r: this.top[Math.round(c)] ?? 30 }); return this; }
  /** A higher street behind this one: h units up, from c0 to c1. Returns a function that stands things on it. */
  tier(c0, c1, h, z, o = {}) { const r = this.top[Math.round((c0 + c1) / 2)] ?? 30; this.pics.push({ name: 'terrace', c: (c0 + c1) / 2, o: { w: (c1 - c0) / 2, h, ...o }, z, up: 0, r }); return (name, c, q = {}, up = 0) => { this.pics.push({ name, c, o: q, z: z - .5 - (this.pics.length % 3) * .15, up: h + up, r }); }; }
  /** A floating mass of ground from c0 to c1. top(c) is its surface row. */
  mass(c0, c1, top, deep = 18, skin = B.grass, under = B.dirt) {
    const R = this.R; let j = 0;
    for (let c = c0; c <= c1; c++) {
      const t = (c - c0 + .5) / (c1 - c0 + 1), s = top(c); if (c % 5 === 0) j = Math.max(-3, Math.min(3, j + Math.round((R() - .5) * 5))); this.top[c] = s;
      const low = Math.min(54, Math.round(s + 2 + deep * Math.sin(Math.PI * t) ** .4 + j * Math.min(1, t * 9, (1 - t) * 9)));
      for (let r = s; r <= low; r++) { const d = r - s, q = R(); this.land.set(c, r, d === 0 ? skin : d < 3 ? under : q < .02 ? B.coal : q < .03 ? B.skystone : q < .038 ? B.gold : B.stone); this.wall[r * this.land.cols + c] = 1; }
    }
  }
  /** Changes what the ground is covered with. */
  pave(c0, c1, b) { for (let c = c0; c <= c1; c++) if (this.top[c] != null) this.land.set(c, this.top[c], b); }
  /** A room cut into something solid, with a painted wall behind it. */
  room(c0, c1, r0, r1, kind = WALLS.rock) { this.box(c0, c1, r0, r1, 0); for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) this.wall[r * this.land.cols + c] = kind; }
  /** Water two deep, with sand under it. */
  lake(c0, c1, r) { for (let c = c0; c <= c1; c++) { const d = c === c0 || c === c1 ? 1 : 2; this.box(c, c, r, r + d - 1, B.water); this.land.set(c, r + d, B.sand); } }
  /** A rope to climb: in column c, from row `to` (as high as it takes your feet) down to just over row `from`. Leave a free column on each side. */
  rope(c, to, from, z = -.3) { this.land.ropes.push({ x: c * CELL + 10, y0: this.land.top(to), y1: this.land.top(from) - 5 }); this.pics.push({ name: 'rope', c, o: { h: (from - to) / 2 + 1.5 }, z, up: .15, r: from }); }
  /** Something to stand on, from column c0 to c1 with its top at row r, that is part of whatever is there. kind is what it's made of (see lip and prop in world/paint.js).
   *  trunk: the column of the tree a branch grows from. wall: it's fixed to a building, and has no legs. h: how far down its legs go. rail: it has one. z: how far back it reaches. */
  perch(c0, c1, r, kind = 'timber', { trunk, wall, h, rail, z, a, b } = {}) {
    if (kind === 'branch' && trunk > c0 + 1 && trunk < c1 - 1) { this.perch(c0, Math.round(trunk), r, kind, { trunk }); return this.perch(Math.round(trunk) + 1, c1, r, kind, { trunk }); } // one each side of the trunk
    const w = (c1 - c0 + 1) / 2, c = (c0 + c1) / 2, cell = r * this.land.cols + Math.round(c), n = (c0 * 3 + r) % 7, tall = h ?? ((this.top[Math.round(c)] ?? 30) - r) / 2, [top, z0, z1] = { branch: ['bark', .3, -.45], porch: [`roof|${a ?? '#6d63a8'}`, .5, -2.3], awning: [`cloth|${a}|${b}`, .5, -1.5], catwalk: ['metal', .5, -1.3], stone: ['stone', .5, -2.1], arch: ['stone', .4, -.9], timber: ['wood', .5, -1.3] }[kind];
    this.line(c0, c1, r, kind === 'branch' ? B.leaf : B.plank); for (let q = c0; q <= c1; q++) this.perches.set(r * this.land.cols + q, { top: a && (kind === 'stone' || kind === 'arch') ? `plain|${a}` : top, z0, z1: z ?? z1 });
    const dir = trunk == null ? 1 : trunk > c ? 1 : -1, put = (name, at, o, d, up) => this.pics.push({ name, c: at, o, z: d, up, r, cell }); put('lip', c, { w, kind, a, b, dir, n }, z0 + .01, -1.5);
    if (kind === 'branch') { put('spray', c + dir * -.6, { w: w * .8, n }, -.75, -.75); const near = dir > 0 ? c1 : c0, l = dir * (trunk - near) / 2 - .2; if (l > .6) put('limb', near + dir * (l + .1), { l, dir }, -.6, -2.1); }
    else if (kind !== 'porch') put('prop', c, { w, h: tall, kind, a, rail, wall }, kind === 'arch' ? -.35 : wall ? -1.15 : -1, -tall);
  }
  /** A ladder in column c. It climbs like a rope does. */
  ladder(c, to, from, z = -.3) { this.rope(c, to, from, z); this.pics.pop(); this.pics.push({ name: 'ladder', c, o: { h: (from - to) / 2 + .4 }, z, up: 0, r: from }); }
  /** A washing line you can bounce on, w units long, level with the top of row r. */
  wash(c, w, r, n = 0) { this.land.springs.push({ x0: c * CELL + 10 - w * 20, x1: c * CELL + 10 + w * 20, y: this.land.top(r) }); this.pics.push({ name: 'washing', c, o: { w, n }, z: -.2, up: -1.6, r }); }
  /** A cargo net, slung between two posts. It throws you back up, like a washing line does. */
  net(c, w, r) { this.land.springs.push({ x0: c * CELL + 10 - w * 20, x1: c * CELL + 10 + w * 20, y: this.land.top(r) }); this.pics.push({ name: 'cargonet', c, o: { w }, z: -.2, up: -1, r }); }
  /** A bridge over open sky. */
  bridge(c0, c1, r, stone) {
    this.line(c0, c1, r, stone ? B.block : B.plank); const w = (c1 - c0 + 1) / 2, c = (c0 + c1) / 2;
    this.pics.push({ name: 'rail', c, o: { w, stone }, z: -1.35, up: 0, r }); if (stone) this.pics.push({ name: 'arches', c, o: { w }, z: .35, up: -2.75, r });
  }
  /** Trees, bushes and grass on open ground between the houses. */
  green(c0, c1, { trees = ['tree'], every = 9, z = -4.6, small = true } = {}) {
    for (let c = c0; c <= c1; c += every * (.6 + this.R() * .8)) { const q = Math.round(c); if (this.top[q] == null || q > c1) continue; const n = Math.floor(this.R() * 6), k = trees[n % trees.length]; k.startsWith('kit:') ? this.art('kit', q, { name: k.slice(4), k: 1.7 + Math.round(this.R() * 2) * .3 }, z - this.R() * 3) : this.art(k, q, { n, s: .95 + Math.round(this.R() * 3) * .12 }, z - this.R() * 3); }
    if (small) for (let c = c0; c <= c1; c += 3 + this.R() * 5) { const q = Math.round(c); if (this.top[q] != null) this.art('kit', q, { name: ['bush1s', 'bush4s', 'fern', 'bush6s', 'plant', 'bush8s'][Math.floor(this.R() * 6)], k: .9 }, -1.95 - this.R() * .2); }
  }
  /** Houses side by side along a stretch, with the gaps you ask for: a column, or [column, width, floors]. put is a tier. */
  row(put, nation, cs) { cs.forEach((q, i) => { const [c, w, floors] = Array.isArray(q) ? q : [q]; put('house', c, { nation, n: (c * 7 + i) % 11, w: w ?? 4 + (c % 3) * .5, floors: floors ?? 1 + ((c + i) % 2) }); }); }
}

// ---------- Mirrormere: one lake, one bridge, and a village of six roofs ----------
/** fell: the corner of the field has dropped off. raised: the castle has sent its bridge. */
export function mirrormere({ fell = false, raised = false } = {}) {
  const i = new Isle({ cols: 311, seed: 11, pools: [[76 * CELL, 200, 31 * CELL]] }), S = 30, K = 41, at = (...a) => i.art(...a);
  const hill = (c) => (c < 100 ? S : c < 104 ? S - (c - 99) * 2 : c < 126 ? S - 9 - Math.round(Math.sin((c - 104) / 21 * Math.PI) * 2) : c < 132 ? S - 9 + Math.round((c - 125) * 1.3) : S - 1);
  i.mass(3, 180, (c) => (c < 8 ? S - 1 : hill(c - K)), 19); i.mass(193, 287, (c) => (c > 274 ? S - 2 : S), 17); i.pave(8, 72, B.path); i.pave(108, 139, B.path); i.pave(193, 287, B.path);
  i.lake(76, 106, S); i.line(80, 88, S - 1, B.plank); at('rail', 84, { w: 4.5 }, -1.3, .5);
  // the hill, and the old mine under it
  for (const [a, b, r0, r1] of [[100, 107, 24, 29], [105, 114, 25, 31], [112, 122, 27, 34], [120, 128, 25, 31], [126, 135, 25, 28]]) i.room(a + K, b + K, r0, r1);
  for (const [a, b, r] of [[110, 111, 31], [108, 109, 30], [119, 119, 34], [120, 121, 32], [122, 123, 31], [125, 126, 30], [127, 129, 29]]) i.line(a + K, b + K, r, B.stone); i.line(115 + K, 117 + K, 30, B.dark_plank); for (const c of [103, 109, 116, 124, 131]) i.torches.push([c + K, 26, -1.7]);
  // Moss's hut on top of the hill, with a lookout built up the pines behind it, and the miners' door down below
  at('cabin', 155, {}, -2); for (const [a, b, r] of [[160, 163, S - 15], [165, 168, S - 19], [160, 163, S - 23]]) i.perch(a, b, r, 'timber', { rail: r < S - 16 }); i.pics.push({ name: 'kit', c: 145, o: { name: 'door1' }, z: -1.5, up: 0, r: S });
  // the big oak you can climb, by the shrine, and what the children built in it
  at('oldoak', 167 + K, { bare: true }, -1.7); for (const [a, b, r] of [[161, 164, 27], [169, 173, 25], [162, 166, 22], [168, 172, 19], [161, 165, 16], [156, 160, 13]]) i.perch(a + K, b + K, r, 'branch', { trunk: 167 + K }); i.pics.push({ name: 'treehouse', c: 199, o: {}, z: -1.4, up: 0, r: 13 });
  // the village: homes set well apart along one lane, a well in the middle, the shop by the water
  at('house', 17, { nation: 'farm', n: 1, w: 4.6, floors: 1 }); at('house', 30, { nation: 'farm', n: 2, w: 4.4, floors: 2 }); at('fence', 23.5, { w: 3 }, -2.1); at('well', 43, {}, -2.2); at('kit', 38, { name: 'veg', k: 1.1 }, -2); at('kit', 47, { name: 'cart', k: 1.1 }, -2.1); at('bigmill', 53, {}, -2.2); at('house', 65, { nation: 'farm', n: 0, w: 5, floors: 2, sign: "HOB'S", a: '#c94f4f' }); at('kit', 72.6, { name: 'crate' }, -1.9);
  const up = i.tier(4, 74, 1.5, -7.5, { stairs: [19.5], wall: '#9c8a6a' }); up('house', 13, { nation: 'farm', n: 3, w: 3.6, floors: 1 }); i.row(up, 'farm', [[27, 4, 1]]); up('crops', 39, { w: 7 }); up('tree', 62, { n: 1 }); up('tree', 69, { n: 2 }); up('scarecrow', 44); // the mill, with a stair of landings up the outside
  for (const [a, b, r] of [[46, 49, S - 5], [56, 60, S - 8], [46, 49, S - 12], [56, 60, S - 15], [50, 55, S - 19]]) i.perch(a, b, r, 'timber', { wall: true, rail: true, z: -2 }); up('tree', 7, { n: 0 });
  // the boat hut, on legs in the lake
  i.line(91, 100, S - 1, B.plank); at('cabin', 96, {}, -1.7, .5); i.perch(93, 99, S - 9, 'timber', { h: .4, z: -1.6 }); i.perch(101, 104, S - 5, 'timber', { h: 3.4 });
  // orchard and wheat, on the far side of the lake, and Lena's pigeon loft
  at('dovecote', 109, {}, -2.1); at('tree', 118, { n: 1, s: 1.75 }, -1.6); at('tree', 126, { n: 0, s: 1.3 }, -1.7); at('tree', 113, { n: 2, s: .9 }, -4);
  for (const r of [S - 5, S - 13]) i.perch(117, 119, r, 'timber', { wall: true, z: -1 }); i.perch(123, 124, S - 9, 'branch', { trunk: 126 }); i.perch(111, 112, S - 16, 'stone', { z: -1.8 }); i.perch(107, 108, S - 19, 'timber', { h: 1 }); at('fence', 134, { w: 4 }, -2); at('kit', 130, { name: 'hay' }, -2.2);
  i.notch = [111, 135, -4.4]; if (!fell) i.pics.push({ name: 'plot', c: 123, o: { w: 11 }, z: -5.2, up: -6.1, r: S, falls: true });
  // the anchor shrine and the old gate
  at('shrine', 192 + K, {}, -2.1); i.torches.push([187 + K, S - 6, -1.8], [197 + K, S - 6, -1.8]); i.bridge(181, 192, S - 1); at('gatehouse', 281, {}, -2.6);
  if (raised) { i.bridge(288, 310, S - 2, true); for (const c of [24, 46, 74, 110, 136, 196, 244, 262]) i.torches.push([c, S - 1, -1.8]); at('stall', 249, { a: '#6d63a8', b: '#fff1d0', k: 1 }, -1.95); at('lamp', 25.5, {}, -1.95); at('lamp', 58.8, {}, -1.95); at('bench', 38, {}, -2); at('bench', 243, {}, -2); } i.line(0, 2, S - 1, B.plank);
  i.green(8, 60, { every: 13, z: -5 }); i.green(145, 180, { trees: ['tree', 'kit:pine', 'kit:pine'], every: 5, z: -2.6 }); i.green(194, 272, { trees: ['tree', 'tree', 'kit:pine'], every: 9, z: -4 }); return i;
}

// ---------- Highcrown, capital of Aurel: farms, a wall, a market town, and a castle over all of it ----------
/** proud: the Lost Isle is saved, and the city has decided it always believed in you. */
export function highcrown({ proud = false } = {}) {
  const i = new Isle({ nation: 'aurel', cols: 360, seed: 23 }), S = 30, T = S - 5, at = (...a) => i.art(...a);
  i.mass(18, 336, (c) => (c < 258 ? S : c < 268 ? S - Math.floor((c - 256) / 2) : T), 21); i.bridge(0, 17, S, true); i.bridge(337, 359, T, true); i.pave(18, 78, B.path); i.pave(79, 336, B.cobble); i.pave(232, 256, B.sand);
  // outside the wall: fields, with a cottage here and there
  at('house', 34, { nation: 'farm', n: 2, w: 4.4, floors: 1 }); at('house', 62, { nation: 'farm', n: 1, w: 4.4, floors: 1 }); at('fence', 25, { w: 5 }, -2); at('crops', 48, { w: 8 }, -3); at('scarecrow', 48, {}, -2.7); at('kit', 41, { name: 'wagon' }, -2); at('kit', 71, { name: 'hay' }, -2);
  const out = i.tier(20, 78, 1.5, -8, { wall: '#9c8a6a' }); out('windmill', 28, { nation: 'farm' }); out('crops', 42, { w: 9 }); out('house', 57, { nation: 'farm', n: 4, w: 4, floors: 1 }); out('tree', 68, { n: 1 }); out('tree', 51, { n: 0 });
  at('gatehouse', 86, {}, -2.5); i.torches.push([82, S - 7, -2.2], [90, S - 7, -2.2]);
  // the high street: tight rows, one shop to a corner, lanes between them
  at('house', 106, { n: 0, w: 5.2, sign: 'SMITH', a: '#6d7484' }); at('house', 122, { n: 4, w: 5, sign: 'ARMOUR', a: '#5b8fe6' }); at('house', 138, { n: 2, w: 5, sign: 'POTIONS', a: '#2fa39a' }); at('house', 154, { n: 6, w: 5.2, sign: 'TAILOR', a: '#ef8fbd' });
  at('house', 96, { n: 8, w: 4.2, floors: 1, sign: 'BATHS', a: '#58b7e6' }); for (const [c, w] of [ [114, 3], [130, 3], [146, 3], [163, 3.4]]) at('house', c, { n: c % 11, w, floors: 2 }, -2.7); at('kit', 101.5, { name: 'barrel' }, -1.9); at('kit', 111, { name: 'crate' }, -1.9); at('kit', 134, { name: 'barrel' }, -1.9);
  // over the roofs: up the rope in the lane, along the ridges, past the post loft, and on to the clock
  i.rope(114, S - 13, S); for (const [a, b, r] of [[103, 112, S - 12], [116, 127, S - 10], [131, 133, S - 11], [136, 141, S - 12], [145, 148, S - 11], [152, 157, S - 12], [161, 165, S - 10], [170, 172, S - 13], [176, 178, S - 16], [182, 196, S - 19]]) a < 168 ? i.perch(a, b, r, 'porch', { a: ['#6d63a8', '#5f6f9c', '#7a5f9c'][a % 3] }) : a < 180 ? i.perch(a, b, r, 'timber', { rail: true }) : i.perch(a, b, r, 'stone', { rail: true, z: -3.8, a: '#c3bbb2' }); i.rope(180, S - 20, S); const roof = (name, c, o, r, z = -1.2) => i.pics.push({ name, c, o, z, up: 0, r });
  roof('garret', 121, {}, S - 10); for (const [c, w, n] of [[129, 1.8, 0], [143, 2.2, 2], [150, 1.8, 1], [159, 1.9, 3], [167.5, 2, 4]]) i.wash(c, w, S - 8, n);
  // the square: wide and open, with the clock tower over it
  at('clock', 190, {}, -4.4); at('well', 184, {}, -2.1); at('stall', 174, { k: 0 }, -2.2); at('house', 203, { n: 7, w: 6, floors: 2, sign: 'GUARD', a: '#6d63a8' }); at('lamp', 166.6, {}, -1.95); at('grate', 169, {}, -1.5); at('lamp', 178, {}, -1.95);
  at('house', 215, { n: 3, w: 6.4, floors: 2, sign: 'INN', a: '#8b7bff' }); at('house', 226, { n: 5, w: 3.8, floors: 2 }); at('fence', 249, { w: 6 }, -3.6); at('house', 236, { n: 9, w: 5.4, floors: 1, sign: 'TRAINING', a: '#c94f4f' }); for (const c of [247, 253]) at('target', c, {}, -3);
  // the upper town: two more streets, higher and higher
  const a = i.tier(92, 256, 2.6, -8, { stairs: [16, 46, 70] }); i.row(a, 'aurel', [[97, 4, 1], 104, 113, [129, 4.4, 2], 137, 145, [152, 4, 1], 160, 168, [205, 4.2, 2], 213, 221, [236, 4.4, 1], 246]); a('tree', 121, { n: 2, s: .8 }); a('tree', 199, { n: 1, s: .8 }); a('tree', 229, { n: 0, s: .8 });
  const b = i.tier(104, 262, 5.4, -14.5); i.row(b, 'aurel', [110, 118, [127, 4.4, 2], 136, 144, 153, 162, 171, 180, 189, 198, 207, 216, 225, 235, 245, 254]);
  // the castle on its own hill, inside its own wall
  at('bigstone', 302, { h: 15 }, -9.5, 5.5); if (proud) at('middle', 254, {}, -46, 7); else at('vortex', 250, {}, -46, 15); at('castle', 302, {}, -6.5); at('bandstand', 285, {}, -3.2); at('bench', 277, {}, -2); at('bench', 293, {}, -2); at('bench', 176, {}, -2); at('wall', 302, { w: 44, h: 2.6 }, -11); for (const c of proud ? [332] : [274, 332]) at('kit', c, { name: 'pine', k: 1.7 }, -3.5); for (const c of [291, 328]) at('hedge', c, { w: 2.6 }, -2.3); for (const c of [279, 296, 330]) at('lamp', c, {}, -2); if (!proud) at('fountain', 324, {}, -3.4);
  // one side of the castle is a hand lower than the other. Nobody has said so
  i.pics.push({ name: 'scaffold', c: 311, o: { w: 8, h: 8 }, z: -1.5, up: 0, r: T }); i.ladder(311, T - 17, T); i.perch(313, 317, T - 7, 'timber', { h: .3 }); i.perch(305, 309, T - 11, 'timber', { h: .3, rail: true }); i.perch(313, 318, T - 16, 'stone', { a: '#c3bbb2' }); roof('belfry', 316, {}, T - 16);
  if (proud) { at('norman', 323, {}, -2.2); at('house', 271, { nation: 'aurel', n: 7, w: 4.6, floors: 1, sign: 'NORMAN', a: '#ffce4a' }); for (const [c, w] of [[100, 9], [120, 10], [200, 12], [226, 11], [284, 12], [298, 13]]) i.pics.push({ name: 'bunting', c, o: { w }, z: -1.75, up: 4.3, r: c < 258 ? S : T }); } i.torches.push([298, T - 6, -6.2]);
  i.green(20, 78, { every: 14 }); i.green(262, 336, { every: 10, trees: ['tree', 'kit:pine'], z: -8, small: false }); return i;
}

// ---------- Liberty Quay, capital of Veyra: painted boards, a green on the hill, and a harbour ----------
/** lit: the lamps are back. */
export function libertyQuay({ raised, lit } = {}) {
  const i = new Isle({ nation: 'veyra', cols: 320, seed: 41, pools: [[252 * CELL, 200, 40 * CELL]] }), S = 30, at = (...a) => i.art(...a), V = (c, n, w, o = {}, z) => at('house', c, { nation: 'veyra', n, w, floors: 2, ...o }, z), brick = { wall: '#a8705c' };
  i.mass(14, 308, (c) => (c < 114 ? S : c < 118 ? S - (c - 113) : c < 214 ? S - 4 : c < 218 ? S - (218 - c) : S), 19); i.bridge(0, 13, S); if (raised) i.bridge(309, 319, S, true); i.pave(14, 246, B.cobble); i.pave(14, 34, B.path);
  i.lake(252, 291, S); for (const [a, b] of [[254, 262], [268, 276], [282, 289]]) { i.line(a, b, S - 1, B.plank); at('rail', (a + b) / 2, { w: (b - a + 1) / 2 }, -1.3, .5); } at('ship', 287, { w: 9, sail: '#bfe9ea' }, -11, -.6);
  // the Second Thoughts, tied up at the docks: a deck, two yards, and a very long way up to the crow's nest
  i.pics.push({ name: 'tallship', c: 270, o: {}, z: -1.15, up: -.7, r: S }); i.rope(265, S - 10, S - 1); i.rope(274, S - 26, S - 8); for (const [a, b, r] of [[255, 263, S - 8], [267, 284, S - 8], [267, 272, S - 16], [276, 281, S - 18], [276, 280, S - 25]]) { i.line(a, b, r, B.dark_plank); const w = (b - a + 1) / 2, [name, up] = r === S - 8 ? ['wale', -.6] : r === S - 25 ? ['basket', -.7] : ['spar', -1.1]; i.pics.push({ name, c: (a + b) / 2, o: { w }, z: 1.02, up, r }); } i.net(288, 1.7, S - 6);
  // the lower town
  V(24, 0, 4.4, { floors: 1 }); at('fence', 33, { w: 4 }, -2); V(46, 5, 4.8); V(60, 3, 4.4, { sign: 'BAKER', a: '#e3a53a' }); V(75, 2, 5.4, { sign: 'SCHOOL', a: '#5b8fe6' }); V(89, 1, 4.4, { floors: 1 }); V(101, 9, 4.6); at('kit', 53, { name: 'barrel' }, -1.9); at('kit', 82, { name: 'cart' }, -2);
  // the green at the top of the hill, with the meeting house alone on it
  at('meeting', 160, {}, -4.6); at('stall', 131, { a: '#2fc4bc', k: 1 }, -2.2); V(140, 4, 4.4); V(122.5, 6, 3.8); V(184, 7, 4.6); V(196, 8, 4.6); at('stall', 206, { a: '#c94f4f', k: 0 }, -2.2);
  for (const c of [40, 67, 95, 127, 148, 172, 190, 211, 230]) at('lamp', c, { lit: lit || ![67, 95, 148, 230].includes(c) }, -1.95); if (lit) for (const [c, w] of [[54, 11], [82, 10], [131, 11], [196, 12], [231, 10]]) i.pics.push({ name: 'bunting', c, o: { w }, z: -1.8, up: 4, r: i.top[c] }); for (const c of [152, 168]) at('hedge', c, { w: 2.4 }, -2.4);
  // down to the docks
  V(224, 3, 4.6, { sign: 'NETS', a: '#7fb8c4' }); V(238, 1, 5.4, { sign: 'ROPE & SAIL', a: '#5b8fe6' }); for (const [c, n] of [[231, 'barrel'], [246, 'crate'], [248.4, 'cask']]) at('kit', c, { name: n }, -1.9); at('lighthouse', 303, {}, -3); V(295, 0, 3.4, { floors: 1 }, -3.4);
  const a = i.tier(20, 112, 2.4, -8, { stairs: [9, 34], ...brick }); i.row(a, 'veyra', [[27, 4, 1], [36, 4.4, 2], 52, 66, [82, 4.4, 2], 93, [106, 4, 1]]); a('windmill', 59, {}); a('tree', 44, { n: 1, s: .8 }); a('tree', 74, { n: 0, s: .8 }); a('tree', 99, { n: 2, s: .8 });
  const b = i.tier(119, 212, 2.4, -10, brick); i.row(b, 'veyra', [[125, 4.4, 2], 135, 144, [179, 4.2, 2], 189, 208]); b('windmill', 199, {}); b('tree', 173, { n: 1, s: .8 }); const d = i.tier(32, 250, 5, -15.5, brick); i.row(d, 'veyra', [40, 51, 63, 74, 86, 97, 109, 121, 133, 187, 199, 211, 223, 235]);
  i.green(16, 40, { every: 12 }); i.green(292, 308, { every: 6, trees: ['tree', 'kit:pine'], z: -5 }); return i;
}

// ---------- Sunspire, capital of Solhaven: a river, a bazaar, and a pyramid you can go inside ----------
/** breaking: the crystal has gone. The sky turns, and the ground starts to come apart. */
export function sunspire({ breaking = false } = {}) {
  const i = new Isle({ nation: 'sun', cols: 302, seed: 67, sky: breaking ? 'doom' : 'dawn', field: 'sand', earth: ['#cf9a56', '#94683e'], pools: [[86 * CELL, 200, 22 * CELL]] }), S = 30, K = 40, Q = 48, at = (...a) => i.art(...a), H = (c, n, w, floors, o = {}) => at('house', c, { nation: 'sun', n, w, floors, ...o }), mud = { wall: '#cf9f60', grass: '#e6c078' };
  i.mass(14, 290, () => S, 20, B.sand, B.sand); i.bridge(0, 13, S); i.pave(14, 82, B.sand_block); i.pave(196, 290, B.sand_block); i.lake(86, 107, S);
  // the lower town and the bazaar
  H(22, 0, 4.6, 2); H(35, 3, 4.4, 1); H(47, 5, 5, 2); H(60, 1, 5.2, 2, { sign: 'BAZAAR' }); H(73, 2, 5, 2, { sign: 'BRONZE' }); H(80.4, 4, 2.8, 1, { sign: 'PUMP' }); at('pyramid', 205, { w: 4 }, -2.6); at('stall', 53.5, { a: '#7a4fd0', b: '#ffce4a', k: 2 }, -1.95); at('stall', 66.6, { a: '#5b8fe6', k: 1 }, -1.95); at('kit', 41, { name: 'pot' }, -1.9); at('kit', 29, { name: 'cart' }, -2);
  const a = i.tier(17, 82, 2.4, -8, { ...mud, stairs: [18] }); i.row(a, 'sun', [[23, 4.4, 2], 32, 41, [58, 4.4, 2], 67, 76]); a('palm', 50, { n: 1 }); const b = i.tier(22, 80, 5, -13, { ...mud, wall: '#c08e50' }); i.row(b, 'sun', [29, 38, 48, 58, 68, 75]);
  for (const c of [84, 109]) for (const z of [-2.4, -5]) at('kit', c, { name: 'sprout', k: 1.6 }, z); for (const c of [83, 110, 116]) at('palm', c, { n: c }, -3); at('ship', 97, { w: 6, sail: '#ffe3b0' }, -5, -.7);
  // the great pyramid: solid where you walk, with rooms cut into it
  for (let q = 0; q < 31; q++) i.line(92 + q + K, 154 - q + K, S - 1 - q, q > 26 ? B.gold : B.sandstone); const room = (x, y, r0, r1) => i.room(x + K, y + K, r0, r1, WALLS.tomb), step = (x, y, r) => i.line(x + K, y + K, r, B.sand_brick);
  room(92, 154, S - 5, S - 1); room(106, 134, S - 12, S - 7); room(112, 133, S - 19, S - 14); room(109, 114, S - 6, S - 6); for (let r = 1; r < 4; r++) step(111, 112, S - r); room(126, 129, S - 13, S - 13); step(130, 132, S - 9); step(127, 128, S - 11); step(119, 121, S - 16);
  for (const [c, r] of [[98, S - 3], [120, S - 3], [142, S - 3], [109, S - 9], [133, S - 10], [115, S - 16], [131, S - 16]]) i.torches.push([c + K, r, -1.7]);
  at('pyramid', 214, { w: 16 }, -16); at('pyramid', 236, { w: 11 }, -13); at('pyramid', 121, { w: 9 }, -15); for (const c of [126, 200]) at('obelisk', c, {}, -2.2); at('statue', 119, {}, -2.6);
  // big steps to climb, and the palace of the sun
  for (const [c, h] of [[164, 3], [168, 6], [172, 9], [176, 12], [180, 9], [184, 6], [188, 3]]) i.box(c + Q, c + Q + 3, S - h, S - 1, B.sandstone);
  at('palace', 264, {}, -4.6); for (const c of [248, 280]) at('statue', c, {}, -2.2); for (const c of [252, 256, 272, 276]) at('hedge', c, { w: 1.6 }, -2.3); for (const c of [245, 259, 269, 285]) at('palm', c, { n: c }, -3);
  const d = i.tier(240, 288, 2.6, -12, mud); i.row(d, 'sun', [246, 282]); for (let c = 18; c < 290; c += 11 + Math.floor(i.R() * 9)) if (c < 82 || (c > 202 && c < 244)) at('palm', c, { n: c }, -4.6 - i.R() * 1.5);
  if (breaking) { for (const [a, b] of [[111, 113], [203, 205], [241, 243]]) i.box(a, b, 0, 55, 0); for (const c of [30, 63, 128, 196, 232, 262]) i.smoke.push([c, 28, -5]); for (const c of [26, 44, 78, 109, 200, 246]) i.torches.push([c, S - 1, -1.8]); }
  return i;
}

// ---------- Emberfell, capital of Cindral: turf halls and longships under a smoking mountain ----------
export function emberfell({ raised } = {}) {
  const i = new Isle({ nation: 'ember', cols: 304, seed: 83, sky: 'ember', earth: ['#6b5250', '#463b45'] }), S = 30, at = (...a) => i.art(...a), H = (c, n, w, o = {}, z) => at('house', c, { nation: 'ember', n, w, ...o }, z), dark = { wall: '#6a5d68', grass: '#8a9a4a' };
  i.mass(14, 292, (c) => (c < 88 ? S : c < 94 ? S - ((c - 86) >> 1) : c < 158 ? S - 4 : c < 164 ? S - ((165 - c) >> 1) : c < 232 ? S : c < 240 ? S - ((c - 230) >> 1) : S - 5), 18); i.bridge(0, 13, S); if (raised) i.bridge(293, 303, S - 5, true); i.pave(14, 292, B.gravel); i.pave(252, 271, B.sand);
  at('volcano', 134, {}, -13, -1); i.smoke.push([134, 18, -13]); at('ship', 6, { w: 8, head: true, stripe: '#c94f4f' }, -8, -2.4);
  // the lower village
  H(27, 1, 5.4); H(43, 0, 4.4); H(60, 2, 5.4); H(76, 3, 6, { sign: 'KITCHEN' }); at('kit', 35, { name: 'barrel' }, -1.9); at('kit', 51, { name: 'cart' }, -2); at('kit', 68, { name: 'meat' }, -1.9); at('kit', 85, { name: 'cask' }, -1.9);
  const a = i.tier(18, 86, 2.2, -8, { ...dark, stairs: [16] }); i.row(a, 'ember', [[26, 5, 1], 37, [51, 5.4, 1], 65, [77, 5, 1]]); for (const c of [32, 44, 58, 71]) a('kit', c, { name: 'pine', k: 1.7 });
  // under the mountain: the trader, and stones older than anyone
  H(107, 4, 5, { sign: 'TRADE' }); for (const [c, n] of [[118, 0], [127, 1], [156, 3]]) at('rune', c, { n }, -2.2); at('cavedoor', 150, {}, -2.1); at('kit', 100, { name: 'crate' }, -1.9);
  // the great hall, with an empty yard in front of it
  H(196, 1, 12, { floors: 3 }, -4.4); H(172, 2, 5); H(222, 0, 5.4); for (const c of [188, 204]) i.torches.push([c, S - 1, -1.8]);
  const b = i.tier(166, 230, 2.2, -10.5, dark); i.row(b, 'ember', [[172, 5, 1], 181, 211, [222, 5, 1]]);
  // the ring, and the longships
  at('fence', 261, { w: 11 }, -2.8); for (const c of [250, 261, 272]) i.torches.push([c, S - 7, -2.6]); H(243, 5, 4.4, {}, -4); H(284, 3, 5); at('ship', 298, { w: 9, head: true, stripe: '#c94f4f' }, -9, -3);
  const d = i.tier(240, 288, 2.2, -8.5, dark); i.row(d, 'ember', [[250, 5, 1], [262, 5.4, 1], [276, 5, 1]]); for (const c of [30, 96, 164, 212, 238]) i.torches.push([c, i.top[c] - 1, -1.7]);
  i.green(16, 290, { every: 13, trees: ['kit:pine'], z: -4.8 }); return i;
}

// ---------- the Second Thoughts: a ship that sails on the clouds ----------
export function skyship() {
  const i = new Isle({ cols: 66, seed: 3 }), S = 48, L = i.land, put = (name, c, o, z, up = 0) => i.pics.push({ name, c, o, z, up, r: S }); i.drift = true;
  for (let q = 0; q < 6; q++) i.line(8 + q, 55 - q + (q ? 0 : 3), S + q, q === 2 ? B.gold : q ? B.dark_plank : B.plank);
  put('cabin', 11.5, {}, -1.7); put('rail', 36, { w: 19 }, -1.6); put('rig', 34, {}, -1.45); put('kit', 21, { name: 'barrel' }, -1.2); put('kit', 47, { name: 'crate' }, -1.2);
  i.line(29, 32, S - 3, B.hay); i.line(33, 34, S - 1, B.pine_plank); for (const c of [29, 32]) { L.set(c, S - 2, B.pine_plank); L.set(c, S - 1, B.pine_plank); } // cargo to climb
  i.torches.push([17, S - 3, -1.5], [54, S - 3, -1.5]); return i;
}

// ---------- a very small island, where you're made before the story starts ----------
/** The field behind the long house, the year before. A log to jump, a straw man, and a kite in a tree you can't reach in one jump. */
export function practice() {
  const i = new Isle({ cols: 110, seed: 19 }), S = 30, at = (...a) => i.art(...a); i.mass(8, 100, () => S, 17); i.pave(12, 70, B.path); i.box(33, 34, S - 2, S - 1, B.log);
  at('house', 16, { nation: 'farm', n: 1, w: 5, floors: 2 }); at('fence', 26, { w: 5 }, -2.2); at('crops', 40, { w: 6 }, -3.4); at('scarecrow', 56, {}, -1.2); at('kit', 45, { name: 'crate' }, -1.9); at('kit', 62, { name: 'hay' }, -2.1); at('tree', 76, { n: 1, s: 1.15 }, -2.3); at('ship', 88, { w: 9, stripe: '#6d63a8' }, -16, 8);
  const t = i.tier(10, 60, 1.5, -8, { wall: '#9c8a6a' }); t('windmill', 30, { nation: 'farm' }); t('tree', 47, { n: 2 }); i.green(20, 98, { every: 12, z: -5 }); return i;
}
export function perch() {
  const i = new Isle({ cols: 60, seed: 5 }), S = 30; i.mass(22, 38, (c) => (c < 24 || c > 36 ? S + 1 : S), 9);
  i.art('tree', 24.5, { n: 1, s: 1 }, -2.4); i.art('kit', 35, { name: 'bush4s', k: 1.1 }, -1.8); i.art('kit', 27.5, { name: 'fern', k: .9 }, -1.7); i.art('fence', 34, { w: 2.6 }, -2.2); return i;
}

// ---------- hidden islands: small, quiet, and each one a puzzle with something worth having at the end ----------
/** A stone vault at the right-hand end, with steps up to its roof. Its door (columns 110 and 111) is shut until the eyes are open. */
const vault = (i, S, wall) => { i.box(110, 131, S - 8, S - 1, wall); i.room(110, 129, S - 5, S - 1, WALLS.tomb); for (const [a, b, r] of [[103, 107, S - 3], [98, 102, S - 6]]) i.perch(a, b, r, 'arch'); for (const c of [114, 121, 127]) i.torches.push([c, S - 4, -1.7]); };
export function crowsrest() {
  const i = new Isle({ nation: 'vanguard', cols: 140, seed: 29, sky: 'dawn', earth: ['#6d6270', '#4a4458'] }), S = 30, at = (...a) => i.art(...a); i.mass(8, 131, () => S, 17); i.bridge(0, 7, S); i.pave(8, 131, B.path);
  at('rune', 18, { n: 0 }); at('rune', 30, { n: 2 }); at('gatehouse', 47, {}, -5); at('oldoak', 72, { bare: true }, -1.8); at('statue', 90); at('fence', 38, { w: 4 }, -2); for (const [a, b, r] of [[26, 31, S - 4], [34, 39, S - 8], [54, 60, S - 5], [63, 68, S - 9], [78, 84, S - 6]]) i.perch(a, b, r, a > 60 ? 'branch' : 'arch', { trunk: 72 });
  vault(i, S, B.cobble); i.green(10, 96, { trees: ['tree', 'kit:pine'], every: 11, z: -5 }); return i;
}
/** Where the job boards' pigeons live. No bridge: the sky ship is the only way here. */
export function pigeonrock() {
  const i = new Isle({ nation: 'vanguard', cols: 120, seed: 61, sky: 'dawn', earth: ['#8f8a78', '#5f5a66'] }), S = 30, at = (...a) => i.art(...a); i.mass(8, 111, (c) => (c > 70 && c < 84 ? S - 1 : S), 15); i.bridge(0, 7, S); i.pave(8, 111, B.path);
  at('house', 34, { nation: 'farm', n: 4, w: 5, floors: 2 }); at('lamp', 20, {}, -1.95); at('oldoak', 62, { bare: true }, -1.8); at('windmill', 92, {}, -2.3); at('kit', 44, { name: 'crate' }, -2); at('kit', 47, { name: 'barrel' }, -2.1); at('fence', 78, { w: 5 }, -3);
  i.perch(42, 47, S - 4, 'awning', { a: '#c94f4f', b: '#fff1d8' }); i.perch(50, 55, S - 7, 'timber', { rail: true }); i.perch(57, 66, S - 10, 'branch', { trunk: 62 }); i.perch(70, 75, S - 6, 'timber', { rail: true }); i.perch(84, 89, S - 5, 'timber', { rail: true }); i.perch(92, 98, S - 9, 'timber', { wall: true, rail: true, z: -2 }); i.green(10, 108, { trees: ['tree'], every: 13, z: -5 }); return i;
}
/**
 * The Lost Isle: small, steep, and further down than anything else. risen: its anchor has woken, and pulled what is left of Sunspire into the end of it.
 * rebuilt: a few weeks later, once eleven hundred people have moved in and somebody has found the drawings.
 */
export function lostisle({ risen = false, rebuilt = false } = {}) {
  const i = new Isle({ nation: 'aurel', cols: 302, seed: 97, sky: rebuilt ? 'neon' : risen ? 'dawn' : 'gloom', earth: ['#7c7f6a', '#4f5566'] }), S = 30, at = (...a) => i.art(...a), jet = ['#ff5fa8', '#2ff0c8', '#ffd24a', '#9a86ff', '#3fb8ff'];
  // three steps up from the landing to the high meadow, and down again to the garden and the stone
  i.mass(8, risen ? 290 : 224, (c) => (c < 50 ? S : c < 56 ? S - ((c - 48) >> 1) : c < 118 ? S - 3 : c < 128 ? S - 3 - ((c - 116) >> 1) : c < 166 ? S - 8 : c < 182 ? S - 8 + ((c - 164) >> 1) : S), 17); i.pave(8, 224, B.path); i.pave(...(rebuilt ? [186, 238] : [204, 220]), B.cobble);
  at('house', 30, { nation: 'farm', n: 5, w: 5.4, floors: 2 }); at('fence', 20, { w: 5 }, -2.8); at('kit', 38, { name: 'bucket' }, -1.9); at('kit', 41, { name: 'barrel' }, -2); at('well', 46, {}, -2.2); at('shrine', 14, {}, -2.4);
  // the great oak: in at the roots, or up the outside, with somebody's lookout in the top
  at('oldoak', 72, { bare: true }, -1.7); for (const [a, b, r] of [[64, 67, S - 7], [74, 78, S - 9], [66, 70, S - 12], [74, 78, S - 15], [66, 70, S - 18], [58, 63, S - 21], [66, 70, S - 23]]) i.perch(a, b, r, 'branch', { trunk: 72 });
  // somebody's street, all shut up
  at('house', 90, { nation: 'aurel', n: 3, w: 4.6, floors: 2 }); at('house', 101, { nation: 'veyra', n: 1, w: 4.4, floors: 1 }); at('house', 111, { nation: 'sun', n: 2, w: 4.6, floors: 2 }); at('lamp', 84, { lit: risen }, -1.95); at('lamp', 106, { lit: risen }, -1.95); at('bench', 96, {}, -2);
  const up = i.tier(60, 116, 2.4, -8, { wall: '#7f8878', stairs: [14] });
  if (rebuilt) { up('jethome', 66, { c: jet[0], h: 4 }); up('jettower', 80, { c: jet[1] }); up('jethome', 94, { c: jet[3], h: 5 }); up('jethome', 109, { c: jet[2], h: 3.6 }); }
  else { up('labruin', 64, { n: 2, lit: risen }); up('labruin', 82, { n: 1, lit: risen }); up('labruin', 98, { n: 0, lit: risen }); up('labruin', 111, { n: 2, lit: risen }); }
  // it was all laboratories once. People have patched up what they could, and the rest is as it fell
  at('labruin', 160, { n: 0, lit: risen }, -3); for (const [c, n] of rebuilt ? [[131, 3]] : [[22, 1], [50, 0], [121, 2], [177, 1], [199, 0]]) at('labruin', c, { n, lit: risen }, n === 3 ? -2.4 : -5.6); for (const c of [57, 126, 173]) at('labruin', c, { n: 3, lit: risen }, -2.5);
  // the watch tower on the high meadow, with a stair of broken floors, and the old store dug out underneath it
  at('gatehouse', 142, {}, -2.2); i.perch(132, 136, S - 12); i.perch(139, 144, S - 15, 'stone'); i.perch(148, 152, S - 18, 'timber', { rail: true }); i.perch(140, 145, S - 21, 'timber', { h: .7, z: -2 }); i.perch(131, 136, S - 24, 'timber', { rail: true }); i.perch(139, 145, S - 27, 'timber', { h: 3, rail: true });
  i.room(130, 156, S - 5, S - 2); i.room(148, 156, S - 8, S - 6); i.box(153, 154, S - 4, S - 2, B.stone); i.box(155, 156, S - 6, S - 2, B.stone); for (const c of [134, 146]) i.torches.push([c, S - 4, -1.7]);
  // the garden, very tidy, and the anchor stone at the end of it. Nobody goes near it
  at('rune', 122, { n: 1 }, -2.4); if (rebuilt) { // the square. Everything else on the island is built round it
    at('skypost', 190, { c: jet[1] }, -2.9); at('skypost', 234, { c: jet[1], flip: true }, -2.9); for (const c of [196, 228]) { at('skybed', c, { w: 4.6, c: jet[1] }, -3.7); at('hedge', c, { w: 5 }, -4.4); } for (const c of [195, 203, 221, 229]) at('bench', c, {}, -2.4); for (const c of [191, 199, 225, 233]) at('lamp', c, {}, -1.95); at('fountain', 184, {}, -4.2); at('fountain', 240, {}, -4.6);
  } else { for (const c of [188, 194, 200]) at('hedge', c, { w: 2.2 }, -2.3); at('crops', 192, { w: 7 }, -3.6); at('fountain', 183, {}, -3.6); }
  at('bigstone', 212, { h: 11, out: !risen }, -2.6);
  if (risen) { // what came up out of the cloud, and sat down
    i.pave(225, 290, B.sand); i.pave(228, 288, B.sand_block); if (!rebuilt) at('chunk', 226, { n: 2 }, -2.8, -3); for (const c of [20, 42, 86, 98, 124, 160, 190, 204, 220, 236, 258, 280]) i.torches.push([c, i.top[c] - 1, -1.8]); at('stall', 80, { a: '#2fa39a', b: '#fff1d0', k: 1 }, -1.95); at('bench', 38, {}, -2);
    at('pyramid', 250, { w: rebuilt ? 17 : 15, cap: rebuilt }, -9); for (const c of rebuilt ? [248, 263, 287] : [230, 246, 262, 286]) at('palm', c, { n: c % 3 }, -3.4);
    if (rebuilt) { i.perch(238, 242, S - 4, 'awning', { a: '#ff5fa8', b: '#3b485e' }); i.perch(246, 250, S - 8, 'catwalk', { a: jet[1], rail: true }); i.perch(254, 258, S - 12, 'catwalk', { a: jet[0], wall: true, rail: true, z: -2.2 }); i.perch(262, 267, S - 8, 'catwalk', { a: jet[4], rail: true }); i.ladder(252, S - 9, S); }
    else for (const [a, b, r] of [[238, 242, S - 4], [246, 250, S - 8], [254, 258, S - 12], [262, 267, S - 8]]) i.perch(a, b, r, 'arch', { a: '#d9ae6c' });
  }
  if (risen && !rebuilt) { at('obelisk', 238, {}, -2.6); at('chunk', 264, { n: 1 }, -3, -3); at('statue', 276, {}, -2.6); at('chunk', 284, { n: 0 }, -3, -3); }
  if (rebuilt) {
    at('stall', 240, { a: '#3b485e', b: '#ff5fa8', k: 2 }, -1.95); at('jethome', 246, { c: jet[1], h: 5.4 }, -2.9); at('neonsign', 267, { n: 0, c: jet[0] }, -2); at('neonsign', 236, { n: 1, c: jet[3] }, -2.2); at('neonsign', 78, { n: 1, c: jet[4] }, -2.2); at('jethome', 256, { c: jet[0] }, -2.3); at('jethome', 274, { c: jet[3], h: 3.8 }, -2.3); at('jettube', 265, { w: 13, h: 7 }, -3.6); at('obelisk', 284, {}, -2.6);
    const b = i.tier(226, 290, 2.6, -9.5, { wall: '#4a5670', grass: '#5d6b86' }); b('jettower', 238, { c: jet[4] }); b('jettower', 270, { c: jet[0] }); b('jethome', 282, { c: jet[2], h: 6 }); at('jettower', 178, { c: jet[3] }, -6.5); at('jethome', 120, { c: jet[0], h: 4.4 }, -5.5); at('jettower', 163, { c: jet[4] }, -7); at('jethome', 172, { c: jet[2], h: 6.4 }, -5.2);
    for (const [c, h, z, k, f] of [[92, 9.5, -4, 0, 12], [160, 12, -5, 3, 16], [236, 9.8, -3.2, 2, 11], [262, 12.6, -4.4, 1, 14], [276, 8, -5, 4, 9]]) at('jetcar', c, { c: jet[k], fly: f }, z, h);
  }
  i.green(10, 180, { every: rebuilt ? 11 : 29, trees: ['tree', 'kit:pine'], z: rebuilt ? -5 : -4.6 }); return i;
}
export function halfpenny() {
  const i = new Isle({ nation: 'vanguard', cols: 140, seed: 53, sky: 'gloom', earth: ['#a07a4a', '#5f5452'] }), S = 30, at = (...a) => i.art(...a); i.mass(8, 131, (c) => (c > 40 && c < 62 ? S + 1 : S), 17); i.bridge(0, 7, S); i.pave(8, 131, B.path); i.lake(44, 58, S + 1);
  at('house', 24, { nation: 'farm', n: 2, w: 4.4, floors: 1 }); at('well', 68, {}, -2.2); at('oldoak', 88, { bare: true }, -1.8); at('kit', 33, { name: 'barrel' }, -2); at('kit', 36, { name: 'crate' }, -2.1); for (const [a, b, r] of [[46, 49, S - 4], [53, 56, S - 7], [62, 67, S - 10], [73, 79, S - 7], [84, 90, S - 11]]) i.perch(a, b, r, a > 80 ? 'branch' : 'arch', { trunk: 88 });
  vault(i, S, B.brick); i.green(10, 98, { trees: ['tree'], every: 12, z: -5 }); return i;
}
