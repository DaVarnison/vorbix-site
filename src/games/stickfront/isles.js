// The islands you can walk around: the ground you stand on, and what's painted behind it. No drawing (that's world/paper.js) and no story (that's quest.js).
// Columns run left to right and rows run down; one of each is half a unit in the 3D world. Depth is z: you walk at 0, the street's houses stand at -2.3,
// and tiers are the higher streets behind them.
import { B, CELL, Land } from './land.js';

const rand = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed & 0xffffff) / 0x1000000; };
export const STREET = -2.3, NEAR = -1.5, WALLS = { none: 0, rock: 1, tomb: 2, drain: 3, root: 4 };

export class Isle {
  constructor(o) {
    this.land = new Land({ rows: 56, y0: -400, ...o }); this.wall = new Uint8Array(o.cols * 56); this.top = new Array(o.cols).fill(null); this.R = rand(o.seed ?? 7); this.nation = o.nation; this.canopy = !!o.canopy; this.sky = o.sky ?? 'day';
    this.pics = []; this.torches = []; this.smoke = []; this.beasts = []; // the animals that live here (see world/beasts.js)
    this.notch = null; this.perches = new Map(); this.field = o.field ?? 'grass'; this.under = o.under ?? WALLS.drain; this.earth = o.earth ?? ['#8a5f3e', '#5f5452'];
  }
  box(c0, c1, r0, r1, b) { for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) this.land.set(c, r, b); }
  line(c0, c1, r, b) { this.box(c0, c1, r, r, b); }
  /** Something painted, standing on the ground at column c. o goes to its painter in world/paint.js. */
  art(name, c, o = {}, z = STREET, up = 0, r = this.top[Math.round(c)] ?? 30) { this.pics.push({ name, c, o, z, up, r }); return this; }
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
  perch(c0, c1, r, kind = 'timber', { trunk, wall, h, rail, z, a, b, ropes } = {}) {
    if (kind === 'branch' && trunk > c0 + 1 && trunk < c1 - 1) { this.perch(c0, Math.round(trunk), r, kind, { trunk }); return this.perch(Math.round(trunk) + 1, c1, r, kind, { trunk }); } // one each side of the trunk
    const w = (c1 - c0 + 1) / 2, c = (c0 + c1) / 2, cell = r * this.land.cols + Math.round(c), n = (c0 * 3 + r) % 7, tall = h ?? ((this.top[Math.round(c)] ?? 30) - r) / 2, [top, z0, z1] = { branch: ['bark', .3, -.45], porch: [`roof|${a ?? '#6d63a8'}`, .5, -2.3], awning: [`cloth|${a}|${b}`, .5, -1.5], catwalk: ['metal', .5, -1.3], stone: ['stone', .5, -2.1], arch: ['stone', .4, -.9], timber: ['wood', .5, -1.3] }[kind];
    this.line(c0, c1, r, kind === 'branch' ? B.leaf : B.plank); for (let q = c0; q <= c1; q++) this.land.thin.add(r * this.land.cols + q), this.perches.set(r * this.land.cols + q, { top: a && (kind === 'stone' || kind === 'arch') ? `plain|${a}` : top, z0, z1: z ?? z1 });
    const dir = trunk == null ? 1 : trunk > c ? 1 : -1, put = (name, at, o, d, up) => this.pics.push({ name, c: at, o, z: d, up, r, cell }); put('lip', c, { w, kind, a, b, dir, n }, z0 + .01, -1.5);
    if (kind === 'branch') { put('spray', c + dir * -.6, { w: w * .8, n }, -.75, -.75); const near = dir > 0 ? c1 : c0, l = dir * (trunk - near) / 2 - .2; if (l > .6) put('limb', near + dir * (l - .9), { l: l + 1, dir }, Math.min(-1.5, ...this.pics.filter((p) => ['jungletree', 'rootanchor'].includes(p.name) && Math.abs(p.c - trunk) < 3).map((p) => p.z - .04)), -2.1); } // behind the trunk it grows from, and behind anybody walking under it
    else if (ropes) put('ropebridge', c, { w }, -.9, 0); else if (kind !== 'porch') put('prop', c, { w, h: tall, kind, a, rail, wall }, wall ? -1.15 : -1.42, -tall);
  }
  /** Somewhere to stand that's already part of a picture, like the ridge of a roof. */
  stand(c0, c1, r) { this.line(c0, c1, r, B.plank); for (let q = c0; q <= c1; q++) { this.perches.set(r * this.land.cols + q, {}); this.land.thin.add(r * this.land.cols + q); } }
  /** A whole building, from the street up to a roof you can walk along. Its ridge runs from column c0 to c1 at row r. */
  hall(c0, c1, r, o = {}, z = NEAR, name = 'house') { const c = (c0 + c1) / 2, g = this.top[Math.round(c)] ?? 30; this.stand(c0, c1, r); return this.art(name, c, { w: (c1 - c0 + 1) / 2, ridge: (g - r) / 2, ...o }, z); }
  /** A ladder in column c. It climbs like a rope does. */
  ladder(c, to, from, z = -.3) { this.rope(c, to, from, z); this.pics.pop(); this.pics.push({ name: 'ladder', c, o: { h: (from - to) / 2 + .4 }, z, up: 0, r: from }); }
  /** A hole in the street, from column c0 to c1, with an iron cover you can drop through (down, or a press) and a ladder back up. deep: rows from the street to the floor at the bottom. a, b: how far the space down there runs. */
  hatch(c0, c1, a, b, deep) {
    const c = (c0 + c1) / 2, r = this.top[c0], w = (c1 - c0 + 1) / 2, L = this.land, wood = this.under === WALLS.root; this.room(c0, c1, r + 1, r + deep - 5, this.under); this.room(a, b, r + deep - 5, r + deep - 1, this.under); this.line(a - 1, b + 1, r + deep, this.under === WALLS.tomb ? B.sand_brick : wood ? B.log : B.cobble); this.line(c0, c1, r, B.plank);
    for (let q = c0; q <= c1; q++) { L.thin.add(r * L.cols + q); this.perches.set(r * L.cols + q, { top: wood ? 'wood' : 'metal', z0: .55, z1: -1.55, street: true }); } (this.hatches ??= []).push({ x: c * CELL + 10, y: L.top(r) }); L.ropes.push({ x: c * CELL + 10, y0: L.top(r), y1: L.top(r + deep) - 5, out: true });
    this.pics.push({ name: 'ladder', c, o: { h: deep / 2 + .75, iron: !wood }, z: -1.6, up: 0, r: r + deep }, { name: 'shaft', c, o: { w, h: (deep - 5) / 2, wood }, z: .57, up: -(deep - 5) / 2, r }); return this;
  }
  /** A gap in a floor underground, with an iron grid over it to drop through and a ladder back up. r: the floor it's in, to: the floor below. way: false leaves the ladder out. */
  trap(c0, c1, r, to, ladder = true) {
    const L = this.land, c = (c0 + c1) / 2, wood = this.under === WALLS.root; this.room(c0, c1, r + 1, to - 1, this.under); this.line(c0, c1, r, B.plank); for (let q = c0; q <= c1; q++) { L.thin.add(r * L.cols + q); this.perches.set(r * L.cols + q, this.top[c0] === r ? { top: wood ? 'wood' : 'metal', z0: .55, z1: -1.55, street: true } : { top: wood ? 'wood' : 'metal', z0: .5, z1: -1.7 }); }
    if (ladder) { L.ropes.push({ x: c * CELL + 10, y0: L.top(r), y1: L.top(to) - 5, out: true }); this.pics.push({ name: 'ladder', c, o: { h: (to - r) / 2 + .5, iron: !wood }, z: -1.6, up: 0, r: to }); } else (this.hatches ??= []).push({ x: c * CELL + 10, y: L.top(r) }); return this;
  }
  /** Everything under Highcrown's streets: a hall in the middle that you drop into, a gallery up on each side with its own way out, and fast water underneath all of it. The wheel says which way the water goes, and the water says where you go. */
  drains() {
    const L = this.land, D = WALLS.drain, put = (name, c, r, o = {}, z = -1.72, up = 0, q = {}) => this.pics.push({ name, c, o, z, up, r, ...q });
    this.box(127, 213, 45, 54, B.stone); this.hatch(167, 169, 150, 192, 14); this.hatch(143, 145, 130, 160, 7); this.hatch(205, 207, 174, 210, 7);
    this.room(130, 202, 46, 50, D); this.line(129, 203, 51, B.cobble); 
    this.trap(157, 159, 37, 44); this.trap(177, 179, 37, 44); this.trap(184, 186, 44, 51, false); this.trap(131, 133, 37, 51); this.room(196, 200, 37, 45, D); this.line(135, 195, 50, B.water); // and that last one is the steam
    for (const [a, b] of [[142, 144], [161, 163], [174, 176]]) this.perch(a, b, 48, 'timber', { h: 1.4 });
    L.flows.push({ x0: 134 * CELL, x1: 197 * CELL, y0: L.top(49), y1: L.top(51) + 2, v: 0 }); L.lifts.push({ x0: 196 * CELL + 8, x1: 201 * CELL - 4, y0: L.top(37) - 26, y1: L.top(51) + 2 });
    this.wheel = { c: 173, r: 42, id: 'sluice', label: 'Turn the wheel', done: ['The water turns round', 'It runs to the castle now.', 'It runs to the baths now.'], sound: 'splash', turn: (east) => { for (const f of L.flows) f.v = (east ? 1 : -1) * 205; for (const p of this.pics) if (p.east != null) p.hide = p.east !== east; } };
    for (const east of [true, false]) { put('sluice', 173, 44, { east }, -1.74, 0, { east }); put('outfall', east ? 134.4 : 195.6, 51, { flip: !east }, -1.7, 0, { east }); put('grille', east ? 195.6 : 134.4, 51, {}, -1.71, .2, { east }); }
    put('grate', 163.6, 44, {}, -1.7); put('drip', 153, 44, {}, -1.75, 1); put('steamvent', 198.1, 51, { h: 7.4 }, -1.6); put('drainden', 189.4, 44, {}, -1.72);
    for (const [c, r, w, up] of [[136, 37, 9, 1.7], [152, 37, 9, 1.7], [186, 37, 12, 1.7], [160, 51, 14, 1.75], [181, 44, 8, 1.75]]) put('culvert', c, r, { w }, -1.78, up); put('drip', 139, 37, {}, -1.74, .1); put('drip', 192.5, 37, {}, -1.74, .1);
    put('hammock', 151.6, 37, {}, -1.6); put('ducks', 208.7, 37, {}, -1.4); for (const [c, r] of [[161, 41], [170.4, 41], [152, 41], [181, 41], [137, 34], [148, 34], [155, 34], [183, 34], [193, 34], [203, 34], [146, 47], [168, 47], [189, 47]]) this.torches.push([c, r, -1.6]); this.wheel.turn(true); return this;
  }
  /** Everything under Sandspire: cellars full of jars, sand that runs downhill under the river and takes you with it, and the bellows at the bottom. The wind goes up one shaft or the other, and so do you. */
  cellars() {
    const L = this.land, put = (name, c, r, o = {}, z = -1.72, up = 0, q = {}) => this.pics.push({ name, c, o, z, up, r, ...q }), blow = (c0, r) => ({ x0: c0 * CELL + 2, x1: (c0 + 3) * CELL - 2, y0: L.top(r) - 30, y1: L.top(50) + 2, dust: true, got: c0 > 135 ? 'windeast' : 'windwest' });
    this.box(34, 162, 50, 54, B.sandstone); this.hatch(41, 43, 36, 128, 8); // the long cellar, all the way under the river
    this.room(66, 92, 41, 44, this.under); this.line(65, 92, 45, B.sand); this.room(93, 158, 43, 49, this.under); this.room(93, 97, 41, 42, this.under); this.line(92, 123, 50, B.sand); this.line(124, 159, 50, B.sand_brick);
    this.trap(70, 72, 38, 45, false); this.trap(126, 128, 38, 50, false); this.trap(142, 144, 30, 50, false);
    L.flows.push({ x0: 66 * CELL, x1: 94 * CELL + 14, y0: L.top(44), y1: L.top(45) + 2, v: 205, dust: true }, { x0: 93 * CELL, x1: 124 * CELL, y0: L.top(49), y1: L.top(50) + 2, v: 205, dust: true });
    const up = [blow(126, 38), blow(142, 30)]; this.wheel = { c: 135, r: 47, id: 'bellows', label: 'Pull the big arm', done: ['The bellows breathe the other way', 'The wind is in the pyramid shaft now.', 'The wind is in the cellar shaft now.'], sound: 'lower', turn: (east) => { L.lifts.splice(0, 9, up[east ? 1 : 0]); for (const p of this.pics) if (p.east != null) p.hide = p.east !== east; } };
    for (const east of [true, false]) put('windswitch', 135, 50, { east }, -1.6, 0, { east }); for (const c of [127, 143]) put('windgrate', c, 50, {}, -1.74, .3); put('bellows', 151, 50, {}, -1.7);
    put('sandfall', 67.4, 45, { h: 2 }, -1.5); put('sandfall', 93.8, 50, { h: 3.5, w: 1.2 }, -1.5); for (const c of [50, 62, 80]) put('jars', c, 38, {}, -1.7); for (const c of [94, 112]) put('jars', c, 38, {}, -1.7);
    for (const [c, r] of [[38, 35], [46, 35], [56, 35], [75, 35], [88, 35], [100, 35], [109, 35], [122, 35], [80, 42], [104, 46], [116, 46], [131, 46], [139, 46], [156, 46]]) this.torches.push([c, r, -1.6]); this.wheel.turn(true); return this;
  }
  /** The old workings under Emberfell: a cart that won't stop, a set of points, and the mountain's own chimney. Which way the track is set decides whether you come out on top of the crag or by the great hall. */
  workings() {
    const L = this.land, D = this.under, put = (name, c, r, o = {}, z = -1.72, up = 0, q = {}) => this.pics.push({ name, c, o, z, up, r, ...q }), run = (a, b, r, got) => ({ x0: a, x1: b, y0: L.top(r - 1), y1: L.top(r) + 2, v: 430, cart: true, got });
    this.box(95, 184, 39, 53, B.stone); this.hatch(98, 100, 96, 137, 12); this.room(101, 113, 31, 32, D); // the landing, and the high road
    this.room(100, 182, 41, 45, D); this.room(100, 112, 39, 40, D); this.hatch(177, 179, 174, 182, 16); this.line(99, 183, 46, B.cobble); // the low road
    this.room(118, 121, 38, 40, D); for (let c = 118; c <= 121; c++) { L.thin.add(38 * L.cols + c); this.perches.set(38 * L.cols + c, {}); } // the flap in the track: only there when the points say so
    this.trap(134, 136, 26, 38, false);
    const first = run(112 * CELL, 118 * CELL + 14, 38), high = run(118 * CELL + 14, 134 * CELL + 12, 38), low = run(124 * CELL, 170 * CELL, 46, 'cartdown'), steam = { x0: 134 * CELL + 2, x1: 137 * CELL - 2, y0: L.top(8) - 30, y1: L.top(38) + 2, got: 'cartup' };
    this.wheel = { c: 106, r: 35, id: 'points', label: 'Throw the points', done: ['The points clunk over', 'The track runs up to the chimney now.', 'The track drops to the low road now.'], sound: 'crate', turn: (up) => { for (let c = 118; c <= 121; c++) L.set(c, 38, up ? B.plank : 0); L.flows.splice(0, 9, ...(up ? [first, high, low] : [first, low])); L.lifts.splice(0, 9, ...(up ? [steam] : [])); for (const p of this.pics) if (p.east != null) p.hide = p.east !== up; } };
    for (const up of [true, false]) { put('points', 106.4, 38, { up }, -1.6, 0, { east: up }); for (const c of [118.4, 120.6]) put('trackflap', c, 38, { open: !up }, -.32, -2, { east: up }); }
    put('steamvent', 135, 26, { h: 8 }, -1.2, 0, { east: true }); put('steamvent', 135, 38, { h: 5.6 }, -1.6, 0, { east: true });
    put('rails', 114.6, 38, { w: 3 }, -.35, -.05); put('rails', 127.6, 38, { w: 6 }, -.35, -.05); put('rails', 147, 46, { w: 23 }, -.35, -.05); for (const c of [115, 128]) put('pitprop', c, 38, { h: 2.5 }, -1.5); for (const c of [116, 130, 143, 156, 168]) put('pitprop', c, 46, { h: 2.5 }, -1.5); put('brickedup', 106, 46, {}, -1.7); put('cartbumper', 173, 46, {}, -1.4);
    this.cart = { name: 'orecart', c: 110, o: {}, z: .3, up: 0, r: 38, x0: 110 * CELL + 10, y0: L.top(38) }; this.pics.push(this.cart); for (const [c, r] of [[103, 34], [112, 34], [124, 35], [132, 35], [101, 43], [111, 43], [136, 43], [150, 43], [162, 43], [181, 43]]) this.torches.push([c, r, -1.6]); return this;
  }
  /** Inside the roots of Rootholm, and over the top of its trees. The sap runs one way or the other, end to end, and goes up a hollow tree at whichever end it gets to. The way back is up in the leaves. */
  roots() {
    const L = this.land, D = this.under = WALLS.root, put = (name, c, r, o = {}, z = -1.72, up = 0, q = {}) => this.pics.push({ name, c, o, z, up, r, ...q }), tree = (c, r, to, got) => ({ x0: (c - 1) * CELL + 2, x1: (c + 2) * CELL - 2, y0: L.top(to) - 30, y1: L.top(41) + 2, low: L.top(r) + 26, sap: true, got });
    this.box(126, 150, 42, 50, B.stone); this.room(96, 262, 35, 40, D); this.line(95, 263, 41, B.log); this.hatch(104, 106, 101, 111, 15); this.hatch(258, 260, 252, 262, 11); this.trap(97, 99, 26, 41, false); this.trap(253, 255, 30, 41, false); // a hollow root, from one side to the other
    this.hatch(190, 192, 186, 199, 8); this.room(200, 216, 28, 40, D); this.perch(203, 209, 37, 'timber', { h: 1.8 }); this.perch(212, 216, 33, 'branch'); // the heart of it, under the big tree
    this.room(128, 148, 43, 46, D); this.line(127, 149, 47, B.log); this.trap(138, 140, 41, 47); this.room(220, 233, 29, 33, D); this.line(219, 234, 34, B.log); this.trap(226, 228, 34, 41); // the pool, and somebody's front room
    for (const [a, b] of [[120, 122], [152, 155], [170, 173], [240, 243]]) this.perch(a, b, 38, 'timber', { h: 1.4 });
    const flow = { x0: 108 * CELL, x1: 251 * CELL, y0: L.top(40), y1: L.top(41) + 2, v: 0, sap: true }, west = tree(98, 26, 9, 'sapwest'), far = tree(254, 30, 13, 'sapeast'); L.flows.push(flow);
    this.wheel = { c: 206, r: 35, id: 'saptap', label: 'Turn the tap', done: ['The sap changes its mind', 'It runs to the far side now.', 'It runs to the village now.'], sound: 'splash', turn: (east) => { flow.v = (east ? 1 : -1) * 290; L.lifts.splice(0, 9, east ? far : west); for (const p of this.pics) if (p.east != null) p.hide = p.east !== east; } };
    for (const east of [true, false]) { put('saptap', 206, 37, { east }, -1, 0, { east }); put('hollowtrunk', 98, 26, { h: 8.6, on: !east }, -1.68, 0, { east }); put('hollowtrunk', 254, 30, { h: 8.6, on: east }, -1.68, 0, { east }); }
    for (let c = 116; c < 252; c += 16) put('saprun', c - .5, 41, { w: 8 }, .5, -.06); put('rootheart', 208, 41, {}, -1.8, 1); for (const [c, n] of [[114, 0], [126, 1], [146, 2], [161, 3], [179, 0], [221, 1], [234, 2], [247, 3]]) put('rootrib', c, 41, { n }, -1.74); put('tadpool', 133, 47, {}, -1.3); put('tapperden', 230, 34, {}, -1.7);
    for (const [c, r] of [[103, 38], [131, 44], [145, 44], [195, 30], [188, 30], [224, 31], [262, 38]]) this.torches.push([c, r, -1.6]); for (const [c, n] of [[111, 2], [165, 0], [198, 1]]) put('glowcap', c, c === 198 ? 33 : 41, { n }, -1.5);
    // over the top
    this.perch(101, 105, 9, 'timber', { h: .4, rail: true }); for (const [a, b, r] of [[107, 121, 10], [125, 138, 8], [150, 163, 8], [167, 180, 10], [184, 192, 8]]) this.perch(a, b, r, 'timber', { ropes: true }); this.perch(140, 148, 10, 'timber', { h: .5, rail: true }); put('podhut', 144, 10, { n: 1, l: .4 }, -1.3); this.wheel.turn(true); return this;
  }
  /** Everything under the fifth island: down the well, along the big pipes, and past the thing that breathes. going: the pipes blow, one way or the other, and take you with them. */
  lungs(going) {
    const L = this.land, D = this.under, s = going ? 2 : 0, put = (name, c, r, o = {}, z = -1.72, up = 0, q = {}) => this.pics.push({ name, c, o, z, up, r, ...q });
    this.box(38, 192, 40, 54, B.stone); this.hatch(45, 47, 40, 60, 8); this.trap(56, 58, 38, 50); // the well
    this.room(52, 188, 45, 49, D); this.room(118, 140, 40, 44, D); this.line(51, 189, 50, B.cobble); this.hatch(153, 155, 130, 156, 7); this.trap(147, 149, 29, 50); // the pipes, the big room, and the old store
    for (const [c, w] of [[91, 25], [159, 17]]) put('glasspipe', c + .5, 50, { w, s }, .5, 0, { hand: going ? 'bright' : 'worn' }); put('lungs', 129, 50, { s }, -1.7); put('farhorn', 42.6, 38, {}, -1.7, .4, { hand: 'worn' }); put('tallness', 121.4, 50, {}, -1.64, 0, { hand: 'worn' }); for (const c of [76, 108, 172]) put('shoring', c, 50, {}, -1.74, 0, { hand: 'worn' }); for (const c of [92, 156]) put('fallenbit', c, 50, {}, -1.76, 0, { hand: 'worn' }); put('kit', 131, 29, { name: 'crate' }, -1.7, 0, { hand: 'worn' }); put('kit', 134.6, 29, { name: 'crate' }, -1.6); put('kit', 137, 29, { name: 'barrel' }, -1.6);
    for (const [c, r] of [[50, 35], [54, 47], [120, 42], [138, 42], [134, 26], [144, 26], [186, 47]]) this.torches.push([c, r, -1.6]); if (!going) return this;
    this.trap(63, 65, 27, 50, false); this.trap(184, 186, 30, 50, false); for (const c of [64, 185]) put('windgrate', c, 50, {}, -1.74, .3);
    const pipe = (a, b, v) => ({ x0: a * CELL, x1: b * CELL, y0: L.top(45), y1: L.top(50) + 2, v: v * 430, tint: '#8ff0ff', glide: true }), blow = (c0, r, got) => ({ x0: c0 * CELL + 2, x1: (c0 + 3) * CELL - 2, y0: L.top(r) - 30, y1: L.top(50) + 2, got });
    const way = { true: [[pipe(67, 116, 1), pipe(142, 185, 1)], blow(184, 9, 'windeast')], false: [[pipe(66, 116, -1), pipe(142, 183, -1)], blow(63, 7, 'windwest')] };
    this.wheel = { c: 136, r: 47, id: 'lungs', label: 'Push the long arm', done: ['It breathes the other way', 'The pipes blow to the square now.', 'The pipes blow to the oak now.'], sound: 'lower', turn: (east) => { L.flows.splice(0, 9, ...way[east][0]); L.lifts.splice(0, 9, way[east][1]); for (const p of this.pics) if (p.east != null) p.hide = p.east !== east; } };
    for (const east of [true, false]) put('breatharm', 136, 50, { east }, -1.5, 0, { east }); this.wheel.turn(true); return this;
  }
  /** A washing line you can bounce on, w units long, level with the top of row r. */
  wash(c, w, r, n = 0) { this.land.springs.push({ x0: c * CELL + 10 - w * 20, x1: c * CELL + 10 + w * 20, y: this.land.top(r) }); const g = this.top[Math.round(c)] ?? 30; this.pics.push({ name: 'washing', c, o: { w, n, h: (g - r) / 2 - 1.6 }, z: -.2, up: 0, r: g }); } // the poles stand on the street
  /** A cargo net, slung between two posts. It throws you back up, like a washing line does. */
  net(c, w, r) { this.land.springs.push({ x0: c * CELL + 10 - w * 20, x1: c * CELL + 10 + w * 20, y: this.land.top(r) }); this.pics.push({ name: 'cargonet', c, o: { w }, z: -.2, up: -1, r }); }
  /** A toadstool with its top at row r. It throws you back up, like a washing line does. */
  cap(c, r, n = 0) { const g = this.top[c] ?? 30; this.land.springs.push({ x0: c * CELL - 26, x1: c * CELL + 46, y: this.land.top(r) }); this.pics.push({ name: 'bouncecap', c, o: { h: (g - r) / 2 + .3, n }, z: -.2, up: -.1, r: g }); }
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

// ---------- Highcrown, capital of Aurel: farms, a wall, a market town, and a castle over all of it ----------
/** proud: the Lost Isle is saved, and the city has decided it always believed in you. */
export function highcrown({ proud = false } = {}) {
  const i = new Isle({ nation: 'aurel', cols: 360, seed: 23 }), S = 30, T = S - 5, at = (...a) => i.art(...a);
  i.mass(3, 336, (c) => (c < 5 ? S + 1 : c < 258 ? S : c < 268 ? S - Math.floor((c - 256) / 2) : T), 21); i.bridge(337, 359, T, true); i.pave(5, 78, B.path); i.pave(79, 336, B.cobble); i.pave(232, 256, B.sand);
  // outside the wall: the long house, right on the edge, with the school and the post up the lane
  at('house', 16, { nation: 'farm', n: 1, w: 5.4, floors: 2 }, NEAR); at('fence', 8, { w: 3 }, -1.6); at('kit', 22.5, { name: 'veg', k: 1.1 }, -1.4); at('tree', 5.5, { n: 1, s: .9 }, -3); at('dovecote', 75, {}, NEAR);
  at('house', 34, { nation: 'farm', n: 2, w: 4.4, floors: 1 }, NEAR); at('school', 62, {}, NEAR); at('fence', 26, { w: 3.6 }, -1.6); at('crops', 48, { w: 8 }, -3); at('scarecrow', 48, {}, -2.7); at('kit', 41, { name: 'wagon' }, -1.4); at('kit', 55, { name: 'hay' }, -1.4);
  const out = i.tier(20, 78, 1.5, -8, { wall: '#9c8a6a' }); out('windmill', 28, { nation: 'farm' }); out('crops', 42, { w: 9 }); out('house', 57, { nation: 'farm', n: 4, w: 4, floors: 1 }); out('tree', 68, { n: 1 }); out('tree', 51, { n: 0 });
  at('gatehouse', 86, {}, -1.8); i.torches.push([82, S - 7, -1.6], [90, S - 7, -1.6]);
  // the high street: tall houses shoulder to shoulder, with one lane between them. Every roof you can walk along belongs to one of them
  at('baths', 96, {}, NEAR);
  i.hall(101, 111, S - 12, { n: 0, sign: 'SMITH', a: '#6d7484' }); i.hall(117, 127, S - 10, { n: 4, sign: 'ARMOUR', a: '#5b8fe6' }); i.hall(128, 132, S - 11, { n: 9 }, NEAR - .1); i.hall(133, 143, S - 12, { n: 2, sign: 'POTIONS', a: '#2fa39a' }); i.hall(144, 148, S - 11, { n: 3 }, NEAR - .1); i.hall(149, 159, S - 13, { n: 6, sign: 'TAILOR', a: '#ef8fbd' }); i.hall(160, 166, S - 10, { n: 7 });
  i.rope(114, S - 13, S); i.rope(181, S - 20, S); at('house', 114, { n: 3, w: 3, floors: 2 }, -4.4); at('kit', 100.5, { name: 'barrel' }, -1.35); at('kit', 112.6, { name: 'crate' }, -1.35); at('kit', 133, { name: 'barrel' }, -1.35);
  // over the roofs: up the rope in the lane, along the ridges, past the post loft, and on to the clock
  const roof = (name, c, o, r, z = -1.2, up = 0) => i.pics.push({ name, c, o, z, up, r }); roof('garret', 121, {}, S - 10, -1.42, -1); for (const [c, w, n] of [[129.5, 1.8, 0], [146, 2.2, 2], [163, 1.9, 3]]) i.wash(c, w, S - 6, n);
  // the square: wide and open, with the market hall at one end and the clock tower over it
  at('market', 174, {}, NEAR); i.stand(170, 175, S - 13); i.stand(177, 179, S - 16); at('stall', 174, { k: 0 }, -2.4); i.drains(); at('clock', 190, {}, NEAR); i.stand(183, 197, S - 19); at('well', 184, {}, -1.35);
  at('guardhouse', 203.8, {}, NEAR); at('lamp', 197, {}, -1.3); at('bench', 179, {}, -2);
  at('inn', 217, {}, NEAR); at('house', 228, { n: 5, w: 3.6, floors: 2 }, NEAR); at('fence', 249, { w: 6 }, -3.6); at('training', 237.6, {}, NEAR); for (const c of [247, 253]) at('target', c, {}, -3);
  i.beasts.push({ kind: 'hen', c0: 22, c1: 32, n: 3 }, { kind: 'pigeon', c0: 70, c1: 79, n: 4 }, { kind: 'pigeon', c0: 169, c1: 186, n: 5 }, { kind: 'cat', c0: 208 , z: -1.1 }, { kind: 'dove', c0: 284, c1: 298, n: 4 }, { kind: 'pigeon', c0: 316, c1: 330, n: 3 });
  // the upper town, off a plan: lanes packed tight behind the shops, the chapel over the square with room round it, then the wall coming round, and the dock on the edge
  const a = i.tier(92, 256, 2.6, -8, { stairs: [16, 46, 70] }); i.row(a, 'aurel', [[97, 3.6, 1], [104, 4.2, 2], 113, [122, 4.6, 2], [131, 3.6, 1], [139, 4.4, 2], 148, [156, 3.8, 2]]); a('chapel', 173, {}); i.row(a, 'aurel', [[205, 4.4, 2], 214, [222, 3.6, 2], [232, 4.6, 1]]); for (const [c, n] of [[163, 1], [188, 0], [197, 2], [242, 1], [251, 0]]) a('tree', c, { n, s: .85 }); a('bench', 193, {});
  const b = i.tier(100, 262, 5.4, -14.5); for (const [c, n, at] of [[118, 0, .15], [147, 1], [210, 2], [239, 3, .85]]) i.pics.push({ name: 'ringwall', c, o: { w: 15, n, at }, z: -16.5, up: 5.4, r: S }); i.row(b, 'aurel', [106, [116, 4.6, 2], 127, [134, 3.6, 2], 146, [155, 4.8, 2], [201, 3.6, 2], 211, [220, 4.4, 2], 230, [246, 4.2, 1]]); for (const [c, n] of [[121, 2], [151, 0], [161, 1], [193, 2], [226, 1], [239, 0]]) b('tree', c, { n, s: .9 });
  at('skydock', 266, {}, -7.5, -.6);
  // the castle on its own hill, inside its own wall
  at('bigstone', 302, { h: 15 }, -9.5, 5.5); if (proud) at('middle', 254, {}, -46, 7); else at('buried', 281, {}, -46, 2.5); at('castle', 302, {}, -6.5); at('bandstand', 285, {}, -3.2); at('bench', 277, {}, -2); at('bench', 293, {}, -2); at('wall', 300, { w: 34, h: 2.6 }, -11); for (const c of proud ? [332] : [274, 332]) at('kit', c, { name: 'pine', k: 1.7 }, -3.5); for (const c of [291, 328]) at('hedge', c, { w: 2.6 }, -2.3); for (const c of [279, 296, 330]) at('lamp', c, {}, -2); if (!proud) at('fountain', 324, {}, -3.4);
  // one side of the castle is a hand lower than the other. Nobody has said so
  i.pics.push({ name: 'scaffold', c: 311, o: { w: 8, h: 8 }, z: -1.5, up: 0, r: T }); i.ladder(311, T - 17, T); i.perch(313, 317, T - 7, 'timber', { h: .3 }); i.perch(305, 309, T - 11, 'timber', { h: .3, rail: true }); at('belltower', 315.5, { h: 8 }, -1.6); i.stand(313, 318, T - 16); roof('belfry', 315.8, {}, T - 16, -1.55);
  if (proud) { at('norman', 323, {}, -2.2); at('house', 271, { nation: 'aurel', n: 7, w: 4.6, floors: 1, sign: 'NORMAN', a: '#ffce4a' }); for (const [c, w] of [[100, 9], [120, 10], [200, 12], [226, 11], [284, 12], [298, 13]]) i.pics.push({ name: 'bunting', c, o: { w, h: 4.3 }, z: -1.75, up: 0, r: c < 258 ? S : T }); } i.torches.push([298, T - 6, -6.2]);
  i.green(20, 78, { every: 14 }); i.green(262, 336, { every: 10, trees: ['tree', 'kit:pine'], z: -8, small: false }); return i;
}

// ---------- Rootholm, capital of Veyra: a jungle, and a tree that grew through an anchor ----------
/** fed: the toad has had her fruit. lit: the tree is awake. It has light in its roots, and a road grown out to next door. */
export function rootholm({ lit = false, fed = false } = {}) {
  const i = new Isle({ nation: 'veyra', cols: 332, seed: 47, sky: 'mist', canopy: true, earth: ['#6a4f3a', '#4a4540'], pools: [[118 * CELL, 200, 38 * CELL]] }), S = 30, M = S - 5, H = S - 4, at = (...a) => i.art(...a), hang = (name, c, r, o = {}, z = -1.3, up = 0) => i.pics.push({ name, c, o, z, up, r });
  i.mass(14, 316, (c) => (c < 66 ? S : c < 70 ? S - (c - 65) : c < 107 ? H : c < 110 ? H + (c - 106) : c < 173 ? S : c < 178 ? S - (c - 172) : c < 234 ? M : c < 239 ? M + (c - 233) : S), 20); i.bridge(0, 13, S); i.pave(14, 66, B.path); i.pave(70, 106, B.path); i.pave(178, 233, B.mossy); i.pave(240, 268, B.path); i.flies = lit ? 80 : 34;
  // the landing: a jetty, a board, a stall under a leaf
  at('ship', 7, { w: 10, sail: '#bfe9ea' }, -7, -1.4); at('stall', 31, { a: '#2fc4bc', k: 1 }, -2); at('guilddesk', 26.6, { wood: '#8a6a45', trim: '#3f7a5a' }, -.68); at('mender', 42, {}, NEAR - .2); at('cookhouse', 56, {}, NEAR - .2); at('kit', 49, { name: 'barrel' }, -1.9); at('kit', 26, { name: 'crate' }, -1.9); at('jungletree', 36, { n: 1, h: 15 }, -4.6); at('jungletree', 23, { n: 2, h: 13 }, -6);
  // off a village plan: a fence that was planted, a gate in it, huts crowding in round the big one, and a pond outside the far gate
  for (const [c, n, h, z] of [[29, 3, 1.6, -5.4], [49, 1, 2.4, -6], [60, 4, 1.4, -8.4]]) at('stilthut', c, { n, h }, z); at('rootgate', 66.5, {}, -2.9); const pale = (c, w, n, z = -4.2) => at('palisade', c, { w, n }, z); pale(62, 7, 0, -3.6); pale(109, 4.4, 3, -3.2);
  for (const [c, n, h, z] of [[72, 0, 2.8, -6.2], [80, 2, 1.2, -8.6], [86, 3, 3.6, -9.6], [92, 1, 1.4, -7.4], [99, 4, 3.2, -6.4], [106, 2, 1.8, -8.2]]) at('stilthut', c, { n, h }, z); at('ropewalk', 78.5, { w: 5 }, -7.6, 3.2); at('ropewalk', 93.5, { w: 5 }, -8.6, 3.6); for (const [c, n] of [[70, 5], [80, 1], [90, 2], [100, 6]]) pale(c, 10.4, n, -11);
  // the village: half of it on the ground, and the better half up the trees
  at('jungletree', 78, { n: 0, h: 16 }, -1.75); at('jungletree', 98, { n: 1, h: 15 }, -1.75); at('everyhall', 88, {}, -2.4);
  for (const [a, b, r, t] of [[71, 75, H - 4, 78], [81, 85, H - 8, 78], [71, 75, H - 12, 78], [81, 85, H - 16, 78], [101, 105, H - 4, 98], [91, 95, H - 8, 98], [101, 105, H - 12, 98], [91, 95, H - 15, 98]]) i.perch(a, b, r, 'branch', { trunk: t }); i.perch(86, 90, H - 16, 'timber', { h: .4, rail: true });
  hang('podhut', 73, H - 12, { n: 0 }); hang('podhut', 80.4, H - 10, { n: 1 }, -5.4); hang('podhut', 103, H - 12, { n: 2 }); hang('podhut', 96.4, H - 10, { n: 3 }, -5.4);
  // the bog, with roots to cross it by
  i.lake(118, 156, S); for (const [a, b] of [[121, 126], [130, 134], [138, 143], [147, 153]]) i.perch(a, b, S - 1, 'branch'); at('jungletree', 114, { n: 2, h: 14 }, -3.6); at('jungletree', 160, { n: 0, h: 15 }, -4.4); at('stumphut', 167.6, {}, NEAR - .3);
  i.cap(136, S - 7, 1); i.perch(140, 145, S - 11, 'branch'); i.perch(128, 132, S - 13, 'branch'); for (const [c, n] of [[116, 0], [158, 1], [171, 2]]) at('glowcap', c, { n }, -1.8);
  i.beasts.push({ kind: 'toad', c0: 163.4, z: -1.5, s: 1.25, fed }, { kind: 'frog', c0: 112, c1: 117, n: 2 }, { kind: 'frog', c0: 157, c1: 172, n: 3 }, { kind: 'magpie', c0: 20, c1: 40, n: 2 }, { kind: 'magpie', c0: 180, c1: 190, n: 1 }, { kind: 'frog', c0: 262, c1: 290, n: 3 });
  // the tree
  at('rootanchor', 205.5, { lit }, -2.7, -.1); for (const [a, b, r] of [[194, 200, M - 3], [210, 216, M - 6], [194, 200, M - 9], [210, 215, M - 12], [195, 200, M - 15], [210, 216, M - 17], [200, 210, M - 20]]) i.perch(a, b, r, 'branch', { trunk: 205 }); at('jungletree', 229, { n: 1, h: 16 }, -1.75); i.perch(223, 227, M - 15, 'branch', { trunk: 229 }); i.perch(231, 234, M - 18, 'branch', { trunk: 229 }); hang('podhut', 204, M - 20, { n: 2, l: .4 }); hang('roothole', 184, M, {}, -1.7);
  for (const c of [180, 187, 222, 230]) at('glowcap', c, { n: c, c: lit ? '#9affe6' : '#5fc9b4' }, -1.85);
  // the far side, where people go when they would rather not be asked
  at('budhouse', 245, {}, NEAR - .2); at('budhouse', 238, { c: '#d99a6a' }, -7); at('stilthut', 262, { n: 4, h: 2.2 }, -6.2); at('stilthut', 280, { n: 1, h: 1.4 }, -7.4); at('jungletree', 254, { n: 1, h: 16 }, -1.75); for (const [a, b, r] of [[247, 251, S - 4], [257, 261, S - 8], [247, 251, S - 12]]) i.perch(a, b, r, 'branch', { trunk: 254 }); i.cap(265, S - 6, 0); at('jungletree', 272, { n: 2, h: 14 }, -4.8); at('redcamp', 292, {}, -1.9); at('kit', 284, { name: 'crate' }, -1.9); at('kit', 299, { name: 'barrel' }, -1.9); at('jungletree', 306, { n: 0, h: 15 }, -4.4); i.torches.push([288, S - 4, -1.6], [296, S - 4, -1.6]);
  i.roots(); at('frond', 338, {}, -3.4, lit ? -4 : -7); if (lit) { i.bridge(317, 331, S); at('holdroot', 326, {}, .3, -4.6); for (const c of [52, 74, 112, 164, 240, 280, 310]) at('lamp', c, {}, -1.95); }
  // and behind all of it, more of it
  for (let c = 20, n = 0; c < 314; c += 13 + (n * 5) % 7, n++) at('jungletree', c, { n, h: 15 + n % 3 * 2, far: true }, -9 - (n % 3) * 3, -.5); for (let c = 26, n = 0; c < 312; c += 17, n++) if (Math.abs(c - 205) > 30) at('jungletree', c, { n: n + 1, h: 13 + n % 2 * 2 }, -6.2, -.2);
  i.green(16, 64, { trees: ['palm', 'kit:fern'], every: 14, z: -3.4 }); i.green(72, 104, { every: 12, trees: ['palm'], z: -5 }); i.green(162, 172, { trees: ['palm'], every: 8 }); i.green(240, 314, { trees: ['palm', 'kit:fern'], every: 9, z: -3.4 }); return i;
}

// ---------- Sandspire, capital of Solhaven: a river, a bazaar, and a pyramid you can go inside ----------
/** breaking: the crystal has gone. The sky turns, and the ground starts to come apart. */
export function sunspire({ breaking = false } = {}) {
  const i = new Isle({ nation: 'sun', cols: 302, seed: 67, sky: breaking ? 'doom' : 'dawn', field: 'sand', under: WALLS.tomb, earth: ['#cf9a56', '#94683e'], pools: [[86 * CELL, 200, 22 * CELL]] }), S = 30, K = 40, Q = 48, at = (...a) => i.art(...a), mud = { wall: '#cf9f60', grass: '#e6c078' };
  i.mass(14, 290, () => S, 20, B.sand, B.sand); i.bridge(0, 13, S); i.pave(14, 82, B.sand_block); i.pave(196, 290, B.sand_block); i.lake(86, 107, S);
  // the lower town and the bazaar
  // doors: Tia's 22, the river house 35, Sena's 47, the bazaar 57, bronze 70, the pump 81. You can go over the top of the lot.
  at('tiahouse', 23.4, {}, NEAR); i.stand(19, 27, S - 6); i.stand(21, 26, S - 10); i.stand(22, 25, S - 14); at('reedhouse', 35.6, {}, NEAR); i.wash(35.5, 3.4, S - 10, 2); at('drawoffice', 49.4, {}, NEAR); i.stand(45, 53, S - 10); at('bazaar', 61, {}, NEAR); i.stand(54, 67, S - 8); at('sunforge', 74.1, {}, NEAR - .05); i.stand(68, 76, S - 7); at('pumphouse', 83.3, {}, NEAR + .05); at('littletomb', 205, {}, -2);
  const a = i.tier(17, 82, 2.4, -8, { ...mud, stairs: [18] }); [[21, 4.4], [31, 3.8], [40, 4.2], [57, 4.4], [66, 3.6], [76, 4.2]].forEach(([c, w], n) => a('mudhouse', c, { n, w })); a('palm', 49, { n: 1 }); const b = i.tier(22, 80, 5, -13, { ...mud, wall: '#c08e50' }); [28, 37, 47, 57, 67, 75].forEach((c, n) => b('mudhouse', c, { n: n * 2 + 1, w: 3.8 + (n % 3) * .4 })); const e = i.tier(34, 72, 8, -19, { ...mud, wall: '#b98a55' }); [39, 48, 58, 67].forEach((c, n) => e('mudhouse', c, { n: n * 3 + 2, w: 4 }));
  for (const c of [84, 109]) for (const z of [-2.4, -5]) at('kit', c, { name: 'sprout', k: 1.6 }, z); for (const c of [83, 110, 116]) at('palm', c, { n: c }, -3); at('felucca', 97, {}, -4.6, -.75);
  // the great pyramid: solid where you walk, with rooms cut into it
  for (let q = 0; q < 31; q++) i.line(92 + q + K, 154 - q + K, S - 1 - q, B.sandstone); const room = (x, y, r0, r1) => i.room(x + K, y + K, r0, r1, WALLS.tomb), step = (x, y, r) => i.line(x + K, y + K, r, B.sand_brick);
  room(92, 154, S - 5, S - 1); room(106, 134, S - 12, S - 7); room(112, 133, S - 19, S - 14); room(109, 114, S - 6, S - 6); for (let r = 1; r < 4; r++) step(111, 112, S - r); room(126, 129, S - 13, S - 13); step(130, 132, S - 9); step(127, 128, S - 11); step(119, 121, S - 16);
  for (const [c, r] of [[98, S - 3], [120, S - 3], [142, S - 3], [109, S - 9], [133, S - 10], [115, S - 16], [131, S - 16]]) i.torches.push([c + K, r, -1.7]);
  at('pyramid', 214, { w: 16 }, -16); at('pyramid', 236, { w: 11 }, -13); at('pyramid', 121, { w: 9 }, -15); at('sungate', 118, {}, -5.4); at('sphinx', 113, {}, -2.7); at('obelisk', 199, {}, -2.2); at('tombgate', 131.5, {}, -1.75); at('capstone', 163, {}, -1.2, 0, S - 27);
  // big steps to climb, and the palace of the sun
  for (const [c, h] of [[164, 3], [168, 6], [172, 9], [176, 12], [180, 9], [184, 6], [188, 3]]) { i.box(c + Q, c + Q + 3, S - h, S - 1, B.sandstone); i.pics.push({ name: 'sunpillar', c: c + Q + 1.5, o: { h: h / 2, n: h / 3 }, z: .58, up: 0, r: S }); }
  at('sunpalace', 264, {}, -4.8); for (const c of [247, 281]) at('sphinx', c, { flip: c > 264 }, -2.5); for (const c of [252, 256, 272, 276]) at('hedge', c, { w: 1.6 }, -2.3); for (const c of [240, 288]) at('palm', c, { n: c }, -3);
  const d = i.tier(240, 288, 2.6, -12, mud); [245, 283].forEach((c, n) => d('mudhouse', c, { n: n + 2, w: 4.4 })); for (let c = 18; c < 290; c += 11 + Math.floor(i.R() * 9)) if (c < 82 || (c > 202 && c < 244)) at('palm', c, { n: c }, -4.6 - i.R() * 1.5);
  if (!breaking) i.cellars(); // the way down is full of sand by then
  if (breaking) { for (const [a, b] of [[111, 113], [203, 205], [241, 243]]) i.box(a, b, 0, 55, 0); for (const c of [30, 63, 128, 196, 232, 262]) i.smoke.push([c, 28, -5]); for (const c of [26, 44, 78, 109, 200, 246]) i.torches.push([c, S - 1, -1.8]); }
  i.art('guilddesk', 10.6, { wood: '#c79a5c', trim: '#3f7fc4' }, -.68); if (!breaking) i.beasts.push({ kind: 'sandcat', c0: 52, z: -1.1 }, { kind: 'sandcat', c0: 60, c1: 80 }, { kind: 'ibis', c0: 112, c1: 132, n: 3 }, { kind: 'pigeon', c0: 30, c1: 48, n: 4 }, { kind: 'ibis', c0: 190, c1: 202, n: 2 }); return i;
}

// ---------- Emberfell, capital of Cindral: turf halls and longships under a smoking mountain ----------
export function emberfell({ raised } = {}) {
  const i = new Isle({ nation: 'ember', cols: 304, seed: 83, sky: 'ember', under: WALLS.rock, earth: ['#6b5250', '#463b45'] }), S = 30, at = (...a) => i.art(...a), H = (c, n, w, o = {}, z) => at('house', c, { nation: 'ember', n, w, ...o }, z), dark = { wall: '#6a5d68', grass: '#8a9a4a' };
  i.mass(14, 292, (c) => (c < 88 ? S : c < 94 ? S - ((c - 86) >> 1) : c < 158 ? S - 4 : c < 164 ? S - ((165 - c) >> 1) : c < 232 ? S : c < 240 ? S - ((c - 230) >> 1) : S - 5), 18); i.bridge(0, 13, S); at('guilddesk', 22.6, { wood: '#5f4636', trim: '#a8403f' }, -.68); if (raised) i.bridge(293, 303, S - 5, true); i.pave(14, 292, B.gravel); i.pave(252, 271, B.sand);
  at('firemountain', 135, {}, -14, -1); i.smoke.push([134, 14, -14]); at('longship', 1, {}, -8, -2.4); at('loggate', 19.6, {}, -1.7);
  // the lower village. Doors: smokehouse 27, Eyvind's 43, Skeg's 60, the kitchen 76. The soup throws you back out
  at('smokehouse', 29.7, {}, NEAR); i.stand(25, 34, S - 6); i.stand(26, 33, S - 14); i.land.ropes.push({ x: 34 * CELL + 4, y0: i.land.top(S - 14), y1: i.land.top(S) - 5 }); at('harphouse', 46, {}, NEAR); at('shuthouse', 60.2, {}, NEAR); i.wash(54, 3, S - 9, 1); i.wash(63, 2.6, S - 10, 3);
  at('pothouse', 76, {}, NEAR); i.stand(69, 83, S - 11); i.land.springs.push({ x0: 71 * CELL, x1: 82 * CELL, y: i.land.top(S - 12) + 8 }); at('kit', 86.5, { name: 'cask' }, -1.9);
  const a = i.tier(20, 88, 2.4, -8, { ...dark, stairs: [38] }); [[25, 4.4], [44, 4.2], [55, 4.6], [67, 4], [82, 4.4]].forEach(([c, w], n) => a('northhouse', c, { n: n + 1, w })); for (const c of [33, 50, 61, 75]) a('kit', c, { name: 'pine', k: 1.7 }); const e = i.tier(28, 80, 5, -13, { ...dark, wall: '#5d5260' }); [35, 47, 59, 72].forEach((c, n) => e('northhouse', c, { n: n * 2 + 3, w: 4.4 }));
  // under the mountain: the trader (107), a crag with a chimney beside it, and Thud's front step (150)
  at('tradehall', 107.6, {}, NEAR); at('runestone', 118, { n: 0 }, -1.9); at('crag', 126, {}, -1.55); i.stand(122, 130, 8); i.stand(129, 132, 17); at('runestone', 157, { n: 3 }, -2.2); at('warmdoor', 150, {}, -2.1);
  // the great hall (196), with an empty yard in front of it, and the turf house (222)
  at('barrelhouse', 170, {}, NEAR); i.stand(165, 175, S - 10); at('greathall', 196, {}, -2.2); i.stand(180, 187, S - 8); i.stand(205, 212, S - 8); i.stand(187, 205, S - 12); i.stand(192, 200, S - 20); at('turfhouse', 222, {}, NEAR); i.stand(217, 227, S - 6); i.stand(219, 225, S - 8);
  const b = i.tier(164, 230, 2.4, -10.5, dark); [[170, 4.4], [181, 4], [213, 4.2], [225, 4.4]].forEach(([c, w], n) => b('northhouse', c, { n: n + 6, w }));
  // the ring, Torvald's (281), and the longships
  at('shieldring', 261, { w: 11 }, -2.7); for (const c of [250, 272]) i.torches.push([c, S - 7, -2.4]); at('northhouse', 244, { n: 4, w: 4.4 }, -4); at('gianthouse', 283.7, {}, NEAR); i.stand(277, 290, S - 16); at('longship', 300, { sail: '#3a7f80' }, -9, -3);
  const d = i.tier(240, 288, 2.4, -8.5, dark); [[251, 4.4], [262, 4.6], [272, 4]].forEach(([c, w], n) => d('northhouse', c, { n: n * 2 + 7, w })); for (const c of [96, 161, 212, 238]) i.torches.push([c, i.top[c] - 1, -1.7]); i.workings();
  i.green(16, 290, { every: 13, trees: ['kit:pine'], z: -4.8 }); i.beasts.push({ kind: 'goat', c0: 44, c1: 56, fur: '#a89a94', cross: .4 }, { kind: 'magpie', c0: 20, c1: 34, n: 2 }); return i;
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
  const i = new Isle({ nation: 'aurel', cols: 110, seed: 19 }), S = 30, at = (...a) => i.art(...a); i.mass(8, 100, () => S, 17); i.pave(8, 30, B.cobble); i.pave(31, 72, B.sand); i.box(33, 34, S - 2, S - 1, B.log);
  at('house', 16, { nation: 'aurel', n: 9, w: 6, floors: 2, sign: 'TRAINING', a: '#c94f4f' }); at('lamp', 23, {}, -1.95); at('fence', 30, { w: 4 }, -2.4); for (const c of [40, 46]) at('target', c, {}, -3); at('scarecrow', 56, {}, -1.2); at('kit', 51, { name: 'crate' }, -1.9); at('kit', 62, { name: 'hay' }, -2.1); at('fence', 66, { w: 5 }, -3.2); at('tree', 76, { n: 1, s: 1.15 }, -2.3);
  const t = i.tier(10, 72, 2.4, -8, {}); i.row(t, 'aurel', [22, 31, [40, 4.4, 2], 49, 58, 66]); at('castle', 88, {}, -22, 1); at('wall', 52, { w: 34, h: 2.4 }, -6.4); i.green(74, 98, { every: 12, z: -5 }); return i;
}
export function perch() {
  const i = new Isle({ cols: 60, seed: 5 }); for (const [n, [c, z, up]] of [[26, -5, 7], [38, 1.6, 9.5], [21, 1.2, 14], [34, -4, 18], [27, 1.8, 22]].entries()) i.art('cloud', c, { n: n + 4 }, z, up, 30); i.art('cloudbed', 30, {}, -.8, -3.15, 30); i.art('cloudbed', 30, { front: 1 }, .45, -2.38, 30); return i;
}

// ---------- hidden islands: small, quiet, and each one a puzzle with something worth having at the end ----------
/** A stone vault at the right-hand end, with steps up to its roof. Its door (columns 110 and 111) is shut until the eyes are open. */
const vault = (i, S, wall) => { i.box(110, 131, S - 8, S - 1, wall); i.room(110, 129, S - 5, S - 1, WALLS.tomb); for (const [a, b, r] of [[103, 107, S - 3], [98, 102, S - 6]]) i.perch(a, b, r, 'arch'); for (const c of [114, 121, 127]) i.torches.push([c, S - 4, -1.7]); };
export function crowsrest() {
  const i = new Isle({ nation: 'vanguard', cols: 140, seed: 29, sky: 'dawn', earth: ['#6d6270', '#4a4458'] }), S = 30, at = (...a) => i.art(...a); i.mass(8, 131, () => S, 17); i.bridge(0, 7, S); i.pave(8, 131, B.path);
  at('rune', 18, { n: 0 }); at('nesthouse', 28, {}, NEAR); i.stand(24, 32, S - 8); at('fence', 38, { w: 4 }, -2); at('rune', 42, { n: 2 }); at('crowtower', 52, {}, -2.2); at('oldoak', 72, { bare: true }, -1.8); at('rune', 93, { n: 1 }); at('crowtower', 88, {}, -8, -.4); at('nesthouse', 14, {}, -9, .2);
  for (const [a, b, r, k] of [[18, 20, S - 4, 'timber'], [35, 40, S - 8, 'timber'], [54, 60, S - 5, 'timber'], [63, 68, S - 9, 'branch'], [78, 84, S - 6, 'branch']]) i.perch(a, b, r, k, k === 'branch' ? { trunk: 72 } : { rail: a > 30 });
  i.hatch(44, 46, 40, 84, 8); i.hatch(80, 82, 40, 84, 8); for (const c of [52, 66, 77]) i.torches.push([c, S + 5, -1.6]); i.pics.push({ name: 'crowstone', c: 60, o: {}, z: -1.72, up: 0, r: S + 8 });
  vault(i, S, B.cobble); i.pics.push({ name: 'crowstone', c: 121, o: {}, z: -.6, up: 0, r: S - 8 }); i.green(10, 96, { trees: ['tree', 'kit:pine'], every: 11, z: -5 }); i.beasts.push({ kind: 'magpie', c0: 40, c1: 60, n: 3 }, { kind: 'magpie', c0: 90, c1: 98, n: 1 }); return i;
}
/** Where the job boards' pigeons live. No bridge: the sky ship is the only way here. */
export function pigeonrock() {
  const i = new Isle({ nation: 'vanguard', cols: 120, seed: 61, sky: 'dawn', earth: ['#8f8a78', '#5f5a66'] }), S = 30, at = (...a) => i.art(...a); i.mass(8, 111, (c) => (c > 70 && c < 84 ? S - 1 : S), 16); i.bridge(0, 7, S); i.pave(8, 111, B.path);
  at('lamp', 20, {}, -1.95); at('coophouse', 34, {}, NEAR); i.stand(29, 39, S - 11); at('kit', 44, { name: 'crate' }, -2); at('kit', 47, { name: 'barrel' }, -2.1); at('oldoak', 62, { bare: true }, -1.8); at('hookboard', 78, {}, -2); at('pigeonmill', 94, {}, -2.2); at('coophouse', 74, {}, -9, .2); at('kit', 104, { name: 'hay' }, -2.2);
  i.perch(42, 47, S - 4, 'awning', { a: '#c94f4f', b: '#fff1d8' }); i.perch(50, 55, S - 7, 'timber', { rail: true }); i.perch(57, 66, S - 10, 'branch', { trunk: 62 }); i.perch(70, 75, S - 6, 'timber', { rail: true }); i.perch(84, 88, S - 5, 'timber', { rail: true }); i.perch(92, 97, S - 9, 'timber', { wall: true, rail: true, z: -2 });
  i.hatch(24, 26, 24, 57, 8); i.hatch(53, 55, 24, 57, 8); for (const c of [32, 44]) i.torches.push([c, S + 5, -1.6]); for (const c of [36, 40]) i.pics.push({ name: 'kit', c, o: { name: c > 38 ? 'barrel' : 'crate' }, z: -1.6, up: 0, r: S + 8 });
  i.green(10, 108, { trees: ['tree'], every: 13, z: -5 }); i.beasts.push({ kind: 'pigeon', c0: 14, c1: 60, n: 6 }, { kind: 'dove', c0: 64, c1: 86, n: 3 }); return i;
}
/** All winter, all year. The light is at the far end, and the way up is on the outside. */
export function frostlight() {
  const i = new Isle({ nation: 'vanguard', cols: 130, seed: 83, sky: 'frost', field: 'snow', earth: ['#8ea6c4', '#5d7394'] }), S = 30, at = (...a) => i.art(...a); i.mass(8, 121, (c) => (c > 56 && c < 80 ? S - 1 : S), 17); i.pave(8, 121, B.snow);
  at('fence', 22, { w: 5 }, -2.6); at('frosthouse', 34, {}, NEAR); i.stand(30, 38, S - 10); at('lamp', 24, {}, -1.95); at('shutter', 82, {}, -1.9); at('shutter', 88, { long: true }, -1.9); at('frostlight', 102, {}, -2.2); i.stand(98, 105, S - 21); at('frosthouse', 66, {}, -9, .2); at('frostlight', 14, {}, -24, -1);
  for (const [c, n] of [[12, 0], [47, 1], [56, 2], [76, 0], [116, 1]]) at('snowpine', c, { n }, -2.6 - n * .3); for (const [c, n] of [[20, 1], [42, 0], [52, 2], [62, 1], [72, 0], [86, 2], [112, 0]]) at('snowpine', c, { n }, -5.5 - n);
  i.perch(24, 28, S - 5, 'timber'); for (const [a, b, r] of [[92, 97, S - 4], [106, 111, S - 8], [92, 97, S - 13], [106, 111, S - 17]]) i.perch(a, b, r, 'timber', { rail: true, wall: r < S - 8 });
  i.hatch(43, 45, 41, 74, 8); i.hatch(70, 72, 41, 74, 8); for (const c of [50, 65]) i.torches.push([c, S + 5, -1.6]); for (const [c, w] of [[56, 4], [63, 3]]) i.pics.push({ name: 'icecave', c, o: { w }, z: -1.74, up: 0, r: S + 8 }); return i;
}
/** Sand, once. Something hot went over it, and it stopped where it was. */
export function glass() {
  const i = new Isle({ nation: 'sun', cols: 130, seed: 91, sky: 'day', field: 'sand', under: WALLS.tomb, earth: ['#d8b27c', '#8f7a78'] }), S = 30, at = (...a) => i.art(...a); i.mass(8, 121, (c) => (c > 28 && c < 41 ? S - 1 : S), 17); i.pave(8, 121, B.sand);
  at('glasshut', 24, {}, NEAR); i.stand(20, 28, S - 10); at('glasstree', 42, {}, -2.3); at('glasswave', 57, { n: 0, k: .55 }, -2); i.stand(57, 60, S - 8); at('glasswave', 98, { n: 1, k: .8 }, -2.1); i.stand(99, 104, S - 9); at('glasswave', 112, { n: 2, k: .8 }, -2.6); i.perch(50, 54, S - 4, 'stone'); i.perch(92, 96, S - 5, 'stone'); i.perch(17, 19, S - 5, 'timber');
  for (const [c, h, col] of [[74, 4.2, '#a5e8ee'], [80, 1.9, '#d9a4d6'], [86, 3, '#c4ecd9']]) at('chime', c, { h, c: col }, -1.9); for (const [c, n, k] of [[14, 1, 1], [36, 2, 1], [50, 0, 1.1], [66, 1, 1.2], [84, 2, 1.3], [104, 0, 1.2], [120, 1, 1]]) at('glasswave', c, { n, k }, -7 - n * 2, -.3);
  i.hatch(46, 48, 44, 70, 8); i.hatch(66, 68, 44, 70, 8); for (const c of [52, 63]) i.torches.push([c, S + 5, -1.6]); return i;
}
/**
 * The Lost Isle: small, steep, and further down than anything else. risen: its anchor has woken, and pulled what is left of Sandspire into the end of it.
 * rebuilt: a few weeks later, once eleven hundred people have moved in and somebody has found the drawings.
 */
export function lostisle({ risen = false, rebuilt = false } = {}) {
  const i = new Isle({ nation: 'aurel', cols: 302, seed: 97, sky: rebuilt ? 'neon' : risen ? 'dawn' : 'gloom', earth: rebuilt ? ['#46507c', '#2a2f55'] : ['#7c7f6a', '#4f5566'] }), S = 30, at = (...a) => i.art(...a), jet = ['#ff5fa8', '#2ff0c8', '#ffd24a', '#9a86ff', '#3fb8ff'], s = rebuilt ? 2 : risen ? 1 : 0; i.hand = rebuilt ? 'bright' : 'worn'; // two islands, drawn by two different people
  // three steps up from the landing to the high meadow, and down again to the garden and the stone
  i.mass(8, risen ? 290 : 224, (c) => (c < 50 ? S : c < 56 ? S - ((c - 48) >> 1) : c < 118 ? S - 3 : c < 128 ? S - 3 - ((c - 116) >> 1) : c < 166 ? S - 8 : c < 182 ? S - 8 + ((c - 164) >> 1) : S), 17); i.pave(8, 224, B.path); i.pave(...(rebuilt ? [186, 238] : [204, 220]), B.cobble);
  // the towers are the same towers, broken or whole. n and column never change
  const up = i.tier(12, 116, 2.4, -8, { wall: rebuilt ? '#4a5670' : '#7f8878', grass: rebuilt ? '#5d6b86' : undefined, stairs: [58] }), towers = [[24, 1], [54, 3], [70, 0], [86, 2], [103, 4]]; for (const [c, n] of towers) up('spire', c, { n, s });
  const far = i.tier(30, 112, 5, -14, { wall: rebuilt ? '#3d4766' : '#747c78', grass: rebuilt ? '#505d7c' : undefined }); for (const [c, n] of [[38, 4], [62, 2], [78, 1], [95, 3], [109, 0]]) far('spire', c, { n, s, c: jet[(n + 2) % 5] });
  at('skygate', 14, { s }, -2.6); at('endhouse', 28.8, { s }, NEAR); i.stand(24, 35, S - 6); at('kit', 39, { name: 'barrel' }, -2); at('well', 46, {}, -2);
  // the great oak: in at the roots, or up the outside, with somebody's lookout in the top
  at('oldoak', 72, { bare: true }, -1.7); at('kit', 72, { name: 'door1', k: 1.1 }, -1.6); for (const [a, b, r] of [[60, 67, S - 7], [74, 78, S - 9], [66, 70, S - 12], [74, 78, S - 15], [66, 70, S - 18], [58, 63, S - 21], [66, 70, S - 23]]) i.perch(a, b, r, 'branch', { trunk: 72 });
  // somebody's street, all shut up: the boat, the tank, and the three floors
  at('boathouse', 89.6, { s }, -1.8); i.stand(84, 96, S - 14); at('tankhouse', 101.5, { s }, -1.55); at('threehouse', 111.6, { s }, -1.7); at('lamp', 81, { lit: risen }, -1.95); at('lamp', 106.4, { lit: risen }, -1.95);
  // the high meadow: the watch, with a stair of broken floors, and the room with the lights off
  if (!rebuilt) at('labruin', 126, { n: 3, lit: risen }, -3); at('watchtower', 137.8, { s }, -2.2); i.perch(132, 136, S - 12); i.perch(139, 144, S - 15, 'stone'); i.perch(148, 152, S - 18, 'timber', { rail: true }); i.perch(140, 145, S - 21, 'timber', { h: .7, z: -2 }); i.perch(131, 136, S - 24, 'timber', { rail: true }); i.perch(139, 145, S - 27, 'timber', { h: 3, rail: true });
  at('darklab', 160.6, { s }, -2.4); at('spire', 151, { n: 1, s }, -7); at('spire', 168, { n: 3, s }, -8); at('spire', 124, { n: 0, s }, -7); at('rune', 122, { n: 1 }, -2.4);
  // the garden, very tidy, and the anchor stone at the end of it. Nobody goes near it
  at('sitwall', 173, { s }, -1.9); at('glasshouse', rebuilt ? 176 : 191, { s }, rebuilt ? -5.4 : -3.8); at('spire', 187, { n: 4, s }, rebuilt ? -5.7 : -7.5);
  if (rebuilt) { // nobody finishes a city in one go
    at('scaffold', 97.6, { w: 1.6, n: 1 }, -1.35); at('hoist', 146.5, {}, -4.4); at('newstones', 128, {}, -1.9); at('newstones', 169, {}, -2.1); at('scaffold', 118.6, { w: 2.2, n: 2 }, -2.8);
  }
  if (rebuilt) { // the square. Everything else on the island is built round it
    at('skypost', 192, { c: jet[1] }, -2.9); at('skypost', 234, { c: jet[1], flip: true }, -2.9); for (const c of [198, 228]) { at('skybed', c, { w: 4.6, c: jet[1] }, -3.7); at('hedge', c, { w: 5 }, -4.4); } for (const c of [196, 203, 221, 229]) at('bench', c, {}, -2.4); for (const c of [194, 200, 225, 233]) at('lamp', c, {}, -1.95); at('fountain', 240, {}, -4.6);
  } else for (const c of [185, 197, 201]) at('hedge', c, { w: 2.2 }, -2.3);
  at('bigstone', 212, { h: 11, out: !risen }, -2.6);
  if (risen) { // what came up out of the cloud, and sat down
    i.pave(225, 290, B.sand); i.pave(228, 288, B.sand_block); if (!rebuilt) at('chunk', 226, { n: 2 }, -2.8, -3); for (const c of [20, 42, 98, 124, 160, 204, 220, 236, 258, 280]) i.torches.push([c, i.top[c] - 1, -1.8]); at('stall', 79.5, { a: '#2fa39a', b: '#fff1d0', k: 1 }, -1.95);
    at('sunhill', 250, { s }, -9); for (const c of rebuilt ? [263, 287] : [230, 246, 262, 286]) at('palm', c, { n: c % 3 }, -3.4);
    if (rebuilt) { i.perch(238, 242, S - 4, 'awning', { a: '#ff5fa8', b: '#3b485e' }); i.perch(246, 250, S - 8, 'catwalk', { a: jet[1], rail: true }); i.perch(254, 258, S - 12, 'catwalk', { a: jet[0], wall: true, rail: true, z: -2.2 }); i.perch(262, 267, S - 8, 'catwalk', { a: jet[4], rail: true }); i.ladder(252, S - 9, S); }
    else for (const [a, b, r] of [[238, 242, S - 4], [246, 250, S - 8], [254, 258, S - 12], [262, 267, S - 8]]) i.perch(a, b, r, 'arch', { a: '#d9ae6c' });
  }
  if (risen && !rebuilt) { at('obelisk', 238, {}, -2.6); at('chunk', 264, { n: 1 }, -3, -3); at('statue', 276, {}, -2.6); at('chunk', 284, { n: 0 }, -3, -3); }
  if (rebuilt) {
    at('stall', 240, { a: '#3b485e', b: '#ff5fa8', k: 2 }, -1.95); at('leghouse', 246, { n: 1, c: jet[1], h: 5.4 }, -2.9); at('leghouse', 256, { n: 2, c: jet[0] }, -2.3); at('tramdiner', 273.5, {}, NEAR); i.stand(267, 280, S - 8); at('obelisk', 285, {}, -2.6); at('skyway', 262, { w: 15, h: 8.4 }, -5.4); at('skyway', 178, { w: 15, h: 9, c: jet[0] }, -6.4);
    const b = i.tier(226, 290, 2.6, -10.5, { wall: '#4a5670', grass: '#5d6b86' }); b('spire', 236, { n: 2, s }); b('spire', 266, { n: 0, s }); b('spire', 281, { n: 1, s, c: jet[4] });
    for (const [c, h, z, k, f] of [[92, 9.5, -4, 0, 12], [160, 12, -5, 3, 16], [236, 9.8, -3.2, 2, 11], [262, 12.6, -4.4, 1, 14], [276, 8, -5, 4, 9]]) at('jetcar', c, { c: jet[k], fly: f }, z, h);
    i.perch(188, 192, 9, 'catwalk', { a: jet[1], rail: true, wall: true }); i.perch(180, 183, 14, 'catwalk', { a: jet[0], rail: true, wall: true });
  }
  i.lungs(rebuilt); i.green(40, 180, { every: rebuilt ? 23 : 29, trees: ['tree', 'kit:pine'], z: -5 }); return i;
}
export function halfpenny() {
  const i = new Isle({ nation: 'vanguard', cols: 140, seed: 53, sky: 'gloom', earth: ['#a07a4a', '#5f5452'] }), S = 30, at = (...a) => i.art(...a); i.mass(8, 131, (c) => (c > 40 && c < 62 ? S + 1 : S), 17); i.bridge(0, 7, S); i.pave(8, 131, B.path); i.lake(44, 58, S + 1);
  at('bigpenny', 16, {}, -2.4); at('ropehouse', 26, {}, NEAR); i.stand(22, 30, S - 10); at('kit', 34, { name: 'barrel' }, -2); at('kit', 37, { name: 'crate' }, -2.1); at('winch', 65, {}, -2); at('well', 70, {}, -2.2); at('oldoak', 88, { bare: true }, -1.8); at('ropehouse', 78, {}, -8.5, .2);
  for (const [a, b, r] of [[19, 21, S - 5], [46, 49, S - 4], [53, 56, S - 7], [62, 67, S - 10], [73, 79, S - 7], [84, 90, S - 11]]) i.perch(a, b, r, a > 80 ? 'branch' : a < 40 ? 'timber' : 'arch', { trunk: 88 });
  i.hatch(69, 71, 67, 95, 8); i.hatch(91, 93, 67, 95, 8); for (const c of [75, 86]) i.torches.push([c, S + 5, -1.6]); for (const c of [73, 81, 88]) i.pics.push({ name: 'shells', c, o: {}, z: -1.75, up: .4, r: S + 8 });
  vault(i, S, B.brick); i.pics.push({ name: 'bigpenny', c: 121, o: {}, z: -.6, up: 0, r: S - 8 }); i.green(10, 98, { trees: ['tree'], every: 12, z: -5 }); i.beasts.push({ kind: 'hen', c0: 18, c1: 30, n: 3 }, { kind: 'cat', c0: 40, z: -1 }); return i;
}
