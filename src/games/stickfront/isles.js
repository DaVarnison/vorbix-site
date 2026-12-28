// The islands you can walk around: what they're built of and where things stand. No drawing, no story (that's quest.js).
// Columns run left to right, rows top to bottom, and k runs away from you. You walk on k 0–4; the scenery starts at k 5.
import { B, CELL, Land } from './land.js';

export const DEPTH = 30, PATH = 5;
const rand = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed & 0xffffff) / 0x1000000; };

export class Isle {
  constructor(o) { this.land = new Land({ rows: 56, y0: -400, ...o }); this.deep = new Uint8Array(o.cols * 56 * (DEPTH - PATH)); this.plants = []; this.torches = []; this.R = rand(o.seed ?? 7); this.sky = o.sky ?? 'day'; this.nation = o.nation; this.top = new Array(o.cols).fill(null); }
  at(c, r, k) { return k < 0 ? 0 : k < PATH ? this.land.get(c, r) : c < 0 || r < 0 || c >= this.land.cols || r >= 56 || k >= DEPTH ? 0 : this.deep[((k - PATH) * 56 + r) * this.land.cols + c]; }
  put(c, r, k, b) { if (k < PATH) return this.land.set(c, r, b); if (c >= 0 && r >= 0 && c < this.land.cols && r < 56 && k < DEPTH) this.deep[((k - PATH) * 56 + r) * this.land.cols + c] = b; }
  box(c0, c1, r0, r1, k0, k1, b) { for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) { if (k0 < PATH) this.land.set(c, r, b); for (let k = Math.max(PATH, k0); k <= k1; k++) this.put(c, r, k, b); } }
  /** On the walking layer only. */
  line(c0, c1, r, b) { for (let c = c0; c <= c1; c++) this.land.set(c, r, b); }
  /** Lets go of everything in this.fall. Returns the blocks that went, for the ones you see tumbling. */
  drop() { const out = []; for (const [c, r, k] of this.fall) { const b = this.at(c, r, k); if (b) { this.put(c, r, k, 0); if (out.length < 90 && this.R() < .2) out.push([c, r, k, b]); } } this.plants = this.plants.filter(([, c, r, k]) => this.at(c, r + 1, k)); return out; }
  plant(kind, c, r, k) { this.plants.push([kind, c, r, k]); }

  /** A floating mass of ground from c0 to c1. top(c) is its surface row. */
  mass(c0, c1, top, deep = 18, skin = [B.grass, B.dirt]) {
    const R = this.R; let j = 0;
    for (let c = c0; c <= c1; c++) {
      const t = (c - c0 + .5) / (c1 - c0 + 1), s = top(c); j = Math.max(-2, Math.min(2, j + Math.round((R() - .5) * 2.4))); this.top[c] = s;
      const low = Math.min(54, Math.round(s + 3 + deep * Math.sin(Math.PI * t) ** .55 + j));
      for (let r = s; r <= low; r++) for (let k = PATH - 1; k < DEPTH; k++) {
        if (r > low - (k - 14) * .5 && k > 14) continue; // rounder at the back
        const d = r - s, q = R(); this.put(c, r, k, d === 0 ? skin[0] : d < 3 ? skin[1] : q < .03 ? B.coal : q < .042 ? B.skystone : q < .05 ? B.gold : B.stone);
      }
    }
  }
  tree(c, k, h = 5, leaf = B.leaf, wide = 2) {
    const s = this.top[c]; if (s == null) return;
    this.box(c, c, s - h, s - 1, k, k, B.log);
    for (let r = -2; r <= 1; r++) for (let x = -wide; x <= wide; x++) for (let z = -wide; z <= wide; z++) { const y = s - h + r - 1; if (Math.abs(x) + Math.abs(z) + Math.max(0, -r) * 1.2 <= wide + .8 + (this.R() < .35) && k + z >= PATH && !this.at(c + x, y, k + z)) this.put(c + x, y, k + z, leaf); }
  }
  /** Grass, flowers and trees along a stretch of open ground. */
  green(c0, c1, { trees = .1, leaves = [B.leaf, B.leaf, B.blossom], flowers = .3, back = 13 } = {}) {
    for (let c = c0; c <= c1; c++) {
      const s = this.top[c]; if (s == null) continue;
      for (let k = PATH; k < 24; k++) if (this.R() < flowers * .4 && this.at(c, s, k) === B.grass && !this.at(c, s - 1, k)) this.plant(['tuft', 'tall_grass', 'tuft', 'dandelion', 'rose', 'viola'][Math.floor(this.R() * 6)], c, s - 1, k);
      if (this.R() < trees) this.tree(c, back + Math.floor(this.R() * (27 - back)), 4 + Math.floor(this.R() * 4), leaves[Math.floor(this.R() * leaves.length)], 2 + (this.R() > .6));
    }
  }
  /** An old English house: plaster and dark beams, gable to the front. */
  house(c, { w = 7, h = 5, k = 8, d = 6, roof = B.roof, wall = B.plaster, beam = B.dark_plank, floors = 1, door = Math.floor(w / 2) } = {}) {
    const s = this.top[c + Math.floor(w / 2)], H = h * floors, r0 = s - H;
    this.box(c, c + w - 1, r0, s - 1, k, k + d, wall); this.box(c, c + w - 1, s, s, PATH, k, B.path); for (let x = c; x < c + w; x++) this.plants = this.plants.filter((p) => p[1] !== x || p[3] > k);
    for (const x of [c, c + w - 1]) this.box(x, x, r0, s - 1, k, k, beam);
    for (let f = 0; f < floors; f++) { const r = s - f * h; this.box(c, c + w - 1, r - h, r - h, k, k, beam); if (f) this.box(c, c + w - 1, r - h, r - 1, k - 1, k, wall); if (f) for (const x of [c, c + w - 1]) this.box(x, x, r - h, r - 1, k - 1, k - 1, beam); // upper floors lean out over the street
      const z = f ? k - 1 : k; for (let x = 1; x < w - 1; x++) if (x !== door || f) { if (x % 2 === 1) { this.put(c + x, r - 3, z, B.yellow); if (h > 4) this.put(c + x, r - 2, z, f ? B.yellow : wall); } } }
    this.box(c + door, c + door, s - 3, s - 1, k, k, B.plank);
    const f = floors > 1 ? 1 : 0; for (let i = 0; i <= Math.ceil(w / 2); i++) { const a = c - 1 + i, b = c + w - i; if (a > b) break; this.box(a, b, r0 - 1 - i, r0 - 1 - i, k - 1 - f, k + d + 1, roof); if (b - a > 3) this.box(a + 1, b - 1, r0 - 1 - i, r0 - 1 - i, k - f, k - f, wall); if (b - a > 3) this.box(a + 1, b - 1, r0 - 1 - i, r0 - 1 - i, k - 1 - f, k - 1 - f, 0); }
    this.box(c + w - 2, c + w - 2, r0 - 5, r0 - 1, k + 3, k + 3, B.brick);
    return c + door;
  }
  /** A house with a striped awning, a counter and a sign. */
  shop(c, a, b, o = {}) { const w = o.w ?? 8, door = this.house(c, { w, floors: 2, door: 1, ...o }), s = this.top[door], k = o.k ?? 8; for (let x = 2; x < w; x++) { this.put(c + x, s - 4, k - 1, x % 2 ? a : b); this.put(c + x, s - 4, k - 2, x % 2 ? a : b); } this.box(c + 3, c + w - 1, s - 1, s - 1, k - 1, k - 1, B.plank); this.torches.push([c, s - 3, k - 1]); return c + 5; }
  tower(c, { w = 5, h = 16, k = 12, d = 5, roof = B.purple, wall = B.brick, spire = true } = {}) {
    const s = this.top[c] ?? this.top[c + 2]; this.box(c, c + w - 1, s - h, s + 2, k, k + d - 1, wall);
    for (let r = s - h + 3; r < s - 3; r += 5) this.box(c + (w >> 1), c + (w >> 1), r, r + 1, k, k, B.yellow);
    for (let x = -1; x <= w; x++) for (let z = -1; z <= d; z++) if (x < 0 || z < 0 || x === w || z === d) { this.put(c + x, s - h, k + z, B.block); if ((x + z) % 2 === 0) this.put(c + x, s - h - 1, k + z, B.block); }
    if (spire) for (let i = 0; i <= w >> 1; i++) for (const q of [0, 1]) this.box(c + i, c + w - 1 - i, s - h - 2 - i * 2 - q, s - h - 2 - i * 2 - q, k + i, k + d - 1 - i, roof);
  }
  // ---- building styles from around the world ----
  /** Solhaven: flat mud-brick, a painted band, and a roof you could sleep on. */
  flat(c, { w = 8, h = 6, k = 8, d = 6, band = B.blue, wall = B.sandstone } = {}) {
    const s = this.top[c + (w >> 1)], r = s - h; this.box(c, c + w - 1, r, s - 1, k, k + d, wall); this.box(c, c + w - 1, r + 1, r + 1, k, k, band); for (let x = c; x < c + w; x += 2) this.put(x, r - 1, k, wall);
    this.box(c + (w >> 1), c + (w >> 1), s - 3, s - 1, k, k, B.dark_plank); for (const x of [c + 1, c + w - 2]) this.put(x, s - 3, k, B.yellow); this.box(c, c + w - 1, s, s, PATH, k, B.sand_block); return c + (w >> 1);
  }
  /** Veyra: painted boards, rows of sash windows, a brick chimney at each end. */
  board(c, { w = 9, floors = 2, k = 8, d = 6, wall = B.white, roof = B.grey, trim = B.pine_plank } = {}) {
    const s = this.top[c + (w >> 1)], h = floors * 4 + 1, r = s - h; this.box(c, c + w - 1, r, s - 1, k, k + d, wall); for (const x of [c, c + w - 1]) this.box(x, x, r, s - 1, k, k, trim); this.box(c, c + w - 1, s, s, PATH, k, B.brick);
    for (let f = 0; f < floors; f++) for (let x = 1; x < w - 1; x += 2) { this.put(c + x, s - 3 - f * 4, k, B.yellow); this.put(c + x, s - 2 - f * 4, k, f || x !== (w >> 1) ? B.yellow : wall); }
    const m = c + (w >> 1); this.box(m, m, s - 3, s - 1, k, k, B.blue); this.box(m - 1, m + 1, s - 4, s - 4, k - 1, k - 1, trim);
    for (let q = 0; q <= d >> 1; q++) this.box(c - 1, c + w, r - 1 - q, r - 1 - q, k - 1 + q, k + d + 1 - q, roof); for (const x of [c, c + w - 1]) this.box(x, x, r - 6, r, k + 3, k + 4, B.red); return m;
  }
  /** Cindral: a long timber hall with a turf roof down to its knees and crossed beams. */
  hall(c, { w = 14, k = 8, d = 7, roof = B.hay } = {}) {
    const s = this.top[c + (w >> 1)]; this.box(c, c + w - 1, s - 4, s - 1, k, k + d, B.dark_plank); this.box(c, c + w - 1, s, s, PATH, k, B.gravel);
    for (let i = 0; i <= w >> 1; i++) { const a = c - 1 + i, b = c + w - i; if (a > b) break; const r = s - 4 - i; this.box(a, b, r, r, k - 1, k + d + 1, roof); if (b - a > 2) { this.box(a + 1, b - 1, r, r, k, k, B.log); this.box(a + 1, b - 1, r, r, k - 1, k - 1, 0); } }
    const m = c + (w >> 1), t = s - 5 - (w >> 1); this.box(m, m, s - 3, s - 1, k, k, B.plank); for (const x of [m - 3, m + 3]) this.put(x, s - 3, k, B.yellow); for (const q of [-1, 1]) for (let n = 0; n < 3; n++) this.put(m + q * n, t + 1 - n, k - 1, B.log); this.torches.push([m - 1, s - 3, k - 1], [m + 1, s - 3, k - 1]); return m;
  }
  stall(c, a, b, k = 7) { const s = this.top[c]; for (const x of [c, c + 4]) this.box(x, x, s - 3, s - 1, k + 1, k + 1, B.log); for (let x = 0; x < 5; x++) this.box(c + x, c + x, s - 4, s - 4, k - 1, k + 2, x % 2 ? a : b); this.box(c, c + 4, s - 1, s - 1, k, k, B.plank); return c + 2; }
  pyramid(c, w, k, { b = B.sandstone, cap = B.gold, steps = 1 } = {}) { const s = this.top[c + (w >> 1)]; for (let q = 0; q * 2 < w; q++) this.box(c + q, c + w - 1 - q, s - 1 - q * steps, s - 1 - q * steps, k + (q >> 1), Math.max(k + (q >> 1), Math.min(29, k + (w >> 1) - (q >> 1))), w - q * 2 < 7 ? cap : b); }
  obelisk(c, h = 14, k = 9) { const s = this.top[c]; this.box(c - 1, c + 1, s - 1, s - 1, k - 1, k + 1, B.sand_block); this.box(c, c, s - h, s - 2, k, k, B.sand_brick); this.put(c, s - h - 1, k, B.yellow); }
  palm(c, k = 12, h = 7) { const s = this.top[c]; if (s == null) return; this.box(c, c, s - h, s - 1, k, k, B.log); for (const [x, y, z] of [[0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 1, 0], [-1, 0, 0], [-2, 0, 0], [-3, 1, 0], [0, 0, 1], [0, 0, 2], [0, 1, 3], [0, 0, -1], [0, 0, -2], [0, 1, -3]]) if (k + z >= PATH) this.put(c + x, s - h - 1 + y, k + z, B.leaf); }
  /** A sailing ship, seen side-on. */
  ship(c, r, k, { w = 24, sail = B.white, hull = B.dark_plank, head = false } = {}) {
    for (let q = 0; q < 4; q++) this.box(c + q, c + w - 1 - q, r + q, r + q, k + (q > 2), k + 5 - (q > 2), q ? hull : B.plank); this.box(c - 2, c, r - 1, r, k + 2, k + 3, hull); this.box(c + w - 4, c + w - 1, r - 3, r - 1, k, k + 5, hull); if (head) { this.box(c - 3, c - 3, r - 5, r - 1, k + 2, k + 3, hull); this.box(c - 5, c - 3, r - 6, r - 6, k + 2, k + 3, B.red); }
    for (const [x, h] of head ? [[w >> 1, 12]] : [[w >> 2, 15], [(w * 5) >> 3, 18]]) { this.box(c + x, c + x, r - h, r - 1, k + 2, k + 2, B.log); this.box(c + x - 4, c + x + 4, r - h + 1, r - h + (head ? 7 : 5), k + 1, k + 1, sail); if (head) for (let y = 0; y < 7; y += 2) this.box(c + x - 4, c + x + 4, r - h + 1 + y, r - h + 1 + y, k + 1, k + 1, B.red); else this.box(c + x - 5, c + x + 5, r - h + 8, r - h + 12, k + 1, k + 1, sail); }
  }
  /** A plank bridge over open sky, on the walking layer, with rails behind it. */
  bridge(c0, c1, r, b = B.plank) { this.line(c0, c1, r, b); for (let c = c0; c <= c1; c++) { this.top[c] ??= null; if (c % 3 === 0) this.box(c, c, r - 2, r, PATH, PATH, B.log); this.put(c, r - 2, PATH, B.pine_plank); } }
}

// ---------- Mirrormere: one lake, one bridge ----------
/** fell: the corner of the field has dropped off. raised: the castle has sent its bridge. */
export function mirrormere({ fell = false, raised = false } = {}) {
  const i = new Isle({ cols: 250, seed: 11, pools: [[46 * CELL, 200, 31 * CELL]] }), S = 30, L = i.land;
  const hill = (c) => (c < 100 ? S : c < 104 ? S - (c - 99) * 2 : c < 126 ? S - 9 - Math.round(Math.sin((c - 104) / 21 * Math.PI) * 2) : c < 132 ? S - 9 + Math.round((c - 125) * 1.3) : S - 1);
  i.mass(3, 139, (c) => (c < 8 ? S - 1 : hill(c)), 19); i.mass(152, 226, (c) => (c > 214 ? S - 2 : S), 17);
  // the lake, two deep, with a jetty and a stepped shore
  for (let c = 46; c <= 76; c++) { const d = c === 46 || c === 76 ? 1 : 2; i.box(c, c, S, S + d - 1, 0, 16, B.water); i.box(c, c, S + d, S + d, 0, 16, B.sand); }
  i.line(50, 58, S - 1, B.plank); for (const c of [50, 54, 58]) i.box(c, c, S, S + 1, PATH, PATH, B.log); i.box(50, 58, S - 1, S - 1, PATH, PATH, B.pine_plank);
  i.box(68, 70, S - 6, S + 1, 17, 18, B.stone); i.box(69, 69, S - 5, S - 1, 16, 16, B.water); // a spring feeds it
  for (const c of [47, 62, 75]) for (const k of [17, 18]) i.plant('tall_grass', c, S - 1, k);
  // the hill, and the old mine under it
  const cave = [[100, 107, 24, 29], [105, 114, 25, 31], [112, 122, 27, 34], [120, 128, 25, 31], [126, 135, 25, 28]];
  for (const [a, b, r0, r1] of cave) for (let c = a; c <= b; c++) for (let r = r0; r <= r1; r++) L.set(c, r, 0);
  for (let c = 99; c <= 135; c++) for (let r = 21; r < 40; r++) if (!L.get(c, r)) i.put(c, r, PATH, i.R() < .06 ? B.skystone : i.R() < .1 ? B.coal : i.R() < .3 ? B.cobble : B.stone);
  i.line(110, 111, 31, B.stone); i.line(108, 109, 30, B.stone); i.line(119, 119, 34, B.stone); i.line(120, 121, 32, B.stone); i.line(122, 123, 31, B.stone); i.line(125, 126, 30, B.stone); i.line(127, 129, 29, B.stone); i.line(115, 117, 30, B.dark_plank); // steps, and a ledge
  for (const c of [103, 109, 116, 124, 131]) { i.box(c, c, 25, 25, PATH, PATH, B.log); i.torches.push([c, 26, PATH - .4]); }
  // the big oak you can climb, by the shrine
  i.box(166, 168, 9, S - 1, 6, 8, B.log); for (const [a, b, r] of [[161, 164, 27], [169, 173, 25], [162, 166, 22], [168, 172, 19], [161, 165, 16], [156, 160, 13]]) { i.line(a, b, r, B.leaf); i.box(a - 1, b + 1, r - 1, r, PATH, 10, B.leaf); }
  for (let r = 5; r < 12; r++) for (let c = 153; c < 175; c++) for (let k = 5; k < 14; k++) if (Math.hypot((c - 164) / 10, (r - 8.5) / 4, (k - 8) / 6) < 1) i.put(c, r, k, B.leaf);
  // houses, orchard, wheat
  i.house(10, { w: 7 }); i.house(20, { w: 8, floors: 2, roof: B.red }); i.shop(32, B.red, B.white, { w: 8, floors: 1, roof: B.teal_roof });
  for (const c of [82, 87, 92]) i.tree(c, 8, 5, B.leaf, 2); for (let c = 80; c < 97; c++) for (let k = 14; k < 19; k++) { i.put(c, S, k, B.dirt); i.plant('wheat', c, S - 1, k); }
  i.fall = []; for (let c = 85; c <= 97; c++) for (let k = 15; k < DEPTH; k++) if (k - 15 > Math.abs(c - 92) * .8 - i.R() * 2) for (let r = S - 1; r < 56; r++) i.fall.push([c, r, k]);
  // the shrine with the anchor stone
  i.box(186, 198, S, S, 5, 14, B.block); i.box(189, 195, S - 1, S - 1, 7, 12, B.brick); i.box(191, 193, S - 6, S - 2, 9, 10, B.crystal); i.box(192, 192, S - 8, S - 7, 9, 10, B.crystal);
  for (const c of [187, 197]) { i.box(c, c, S - 7, S - 1, 7, 7, B.block); i.torches.push([c, S - 8, 7]); }
  i.bridge(140, 151, S - 1); i.box(215, 226, S - 2, S - 2, 5, 9, B.block); i.box(226, 226, S - 7, S - 3, 5, 6, B.block); i.box(218, 218, S - 7, S - 3, 5, 6, B.block); i.box(218, 226, S - 8, S - 8, 5, 6, B.purple); // the gate where the castle's bridge used to be
  if (raised) i.bridge(227, 249, S - 2, B.block);
  // a smaller island to the west, behind a barrier
  i.line(0, 2, S - 1, B.plank);
  i.green(4, 45, { trees: .13, back: 17 }); i.green(77, 99, { trees: .1, back: 20 }); i.green(100, 139, { trees: .22, back: 9 }); i.green(152, 226, { trees: .16, back: 16 });
  if (fell) i.drop();
  return i;
}

// ---------- Highcrown, capital of Aurel: an old English town under a castle ----------
export function highcrown() {
  const i = new Isle({ nation: 'aurel', cols: 230, seed: 23 }), S = 30;
  i.mass(18, 214, (c) => (c < 150 ? S : c < 158 ? S - Math.floor((c - 148) / 2) : S - 5), 21, [B.grass, B.dirt]);
  i.bridge(0, 17, S, B.block); for (let c = 18; c <= 214; c++) { i.box(c, c, i.top[c], i.top[c], 0, 7, c < 24 ? B.block : c > 157 ? B.brick : B.cobble); }
  // the town wall and its gate
  i.box(22, 30, S - 11, S - 1, 9, 13, B.brick); i.box(25, 27, S - 5, S - 1, 9, 13, B.dark_plank); i.tower(19, { w: 4, h: 14, k: 9, d: 4 }); i.tower(30, { w: 4, h: 14, k: 9, d: 4 });
  // the high street
  const spots = { smith: i.shop(37, B.grey, B.red, { w: 9, roof: B.dark_plank, wall: B.brick }), armour: i.shop(49, B.blue, B.white, { w: 8 }), potion: i.shop(60, B.teal_roof, B.yellow, { w: 8, roof: B.teal_roof }), tailor: i.shop(71, B.pink, B.white, { w: 8, roof: B.red }) };
  i.house(83, { w: 7, floors: 2, roof: B.red }); // the market square, with a well
  i.box(98, 102, S - 1, S - 1, 9, 12, B.block); i.box(99, 101, S - 1, S - 1, 10, 11, B.water); for (const c of [98, 102]) i.box(c, c, S - 4, S - 2, 10, 10, B.log); i.box(97, 103, S - 5, S - 5, 9, 12, B.roof); i.box(98, 102, S - 6, S - 6, 10, 11, B.roof);
  for (const [c, a] of [[92, B.red], [106, B.blue]]) { i.box(c, c + 3, S - 1, S - 1, 9, 9, B.hay); i.box(c, c + 3, S - 4, S - 4, 8, 10, a); for (const x of [c, c + 3]) i.box(x, x, S - 3, S - 1, 10, 10, B.log); }
  i.house(112, { w: 10, floors: 2, roof: B.roof, d: 8 }); i.house(125, { w: 6, roof: B.red }); // the inn
  i.box(134, 147, S, S, 5, 12, B.sand); i.box(134, 147, S - 1, S - 1, 13, 13, B.log); for (const c of [136, 141, 146]) { i.box(c, c, S - 2, S - 1, 8, 8, B.log); i.box(c, c, S - 3, S - 3, 8, 8, B.hay); i.box(c - 1, c + 1, S - 2, S - 2, 8, 8, B.hay); } // the practice yard
  for (const [c, k] of [[34, 20], [45, 19], [57, 21], [68, 19], [80, 20], [90, 19], [104, 21], [122, 20], [131, 21]]) i.house(c, { w: 7, floors: 1 + (c % 2), k, d: 5, roof: [B.roof, B.red, B.dark_plank][c % 3] });
  // the castle
  const T = S - 5; i.box(162, 208, T - 13, T - 1, 14, 18, B.brick); for (let c = 162; c <= 208; c += 2) i.put(c, T - 14, 14, B.block); i.box(182, 187, T - 7, T - 1, 12, 14, B.dark_plank); i.box(181, 188, T - 8, T - 8, 11, 14, B.block);
  for (const [c, w, h, k] of [[158, 6, 20, 12], [174, 6, 25, 11], [189, 6, 25, 11], [205, 6, 20, 12]]) i.tower(c, { w, h, k, d: 6 }); i.tower(180, { w: 9, h: 28, k: 20, d: 8 });
  for (const c of [178, 191]) { i.box(c, c, T - 14, T - 8, 10, 10, B.purple); i.torches.push([c, T - 4, 10]); }
  i.box(183, 186, T, T, 5, 11, B.purple); i.bridge(215, 229, T, B.block);
  i.green(28, 157, { trees: .05, back: 24, flowers: .2 }); i.green(158, 214, { trees: .12, back: 24, flowers: .3 });
  i.spots = spots; return i;
}

// ---------- Liberty Quay, capital of Veyra: a harbour town of painted boards and brick ----------
export function libertyQuay() {
  const i = new Isle({ nation: 'veyra', cols: 216, seed: 41, pools: [[150 * CELL, 200, 40 * CELL]] }), S = 30;
  i.mass(14, 204, (c) => (c < 62 ? S : c < 66 ? S - (c - 61) : c < 122 ? S - 4 : c < 126 ? S - (126 - c) : S), 19); i.bridge(0, 13, S);
  for (let c = 14; c <= 146; c++) i.box(c, c, i.top[c], i.top[c], 0, 7, B.path);
  for (let c = 150; c <= 189; c++) { const d = c === 150 || c === 189 ? 1 : 2; i.box(c, c, S, S + d - 1, 0, 29, B.water); i.box(c, c, S + d, S + d, 0, 29, B.sand); }
  for (const [a, b] of [[152, 160], [166, 174], [180, 187]]) { i.line(a, b, S - 1, B.plank); i.box(a, b, S - 1, S - 1, PATH, 6, B.plank); for (const c of [a, b]) i.box(c, c, S - 2, S + 1, 7, 7, B.log); }
  i.ship(154, S - 1, 11, { w: 26 }); i.ship(186, S - 1, 20, { w: 16, sail: B.cyan });
  const spots = { a: i.board(20, { w: 9, wall: B.white }), b: i.board(33, { w: 11, wall: B.red, roof: B.dark_plank, trim: B.white }), c: i.board(48, { w: 9, wall: B.yellow }), hall: 86 };
  // the meeting house, with its steeple
  i.board(76, { w: 21, floors: 2, wall: B.red, trim: B.white, roof: B.grey, d: 8 }); i.box(84, 88, S - 24, S - 14, 9, 13, B.white); i.box(86, 86, S - 22, S - 19, 9, 9, B.yellow); for (let q = 0; q < 3; q++) i.box(84 + q, 88 - q, S - 27 - q * 3, S - 25 - q * 3, 9 + q, 13 - q, B.teal_roof);
  i.board(104, { w: 9, wall: B.blue, trim: B.white }); i.board(128, { w: 9, wall: B.pink, trim: B.white }); i.stall(68, B.cyan, B.white); i.stall(116, B.red, B.white); i.stall(141, B.blue, B.white);
  for (const [c, k, w] of [[18, 20, B.yellow], [30, 21, B.white], [44, 20, B.blue], [58, 21, B.white], [70, 21, B.pink], [100, 21, B.white], [112, 21, B.yellow], [124, 20, B.white], [136, 21, B.red]]) i.board(c, { w: 7, k, d: 5, wall: w, floors: 1 + (c % 4 > 1) });
  i.tower(196, { w: 5, h: 18, k: 9, wall: B.white, roof: B.red }); i.mills = [[62, S - 15, 14], [122, S - 16, 14]]; for (const [c, r] of i.mills) { i.box(c - 2, c + 2, r, S - 2, 15, 19, B.plaster); i.box(c - 1, c + 1, r - 2, r - 1, 16, 18, B.teal_roof); }
  i.box(98, 98, S - 14, S - 5, 7, 7, B.log); i.box(99, 103, S - 14, S - 12, 7, 7, B.cyan); i.spots = spots; i.green(16, 146, { trees: .07, back: 25 }); i.green(190, 204, { trees: .2, back: 15 }); return i;
}

// ---------- Sunspire, capital of Solhaven: a river, a market, and a pyramid you can go inside ----------
export function sunspire() {
  const i = new Isle({ nation: 'sun', cols: 236, seed: 67, sky: 'dawn', pools: [[60 * CELL, 200, 22 * CELL]] }), S = 30, L = i.land; i.mass(14, 224, () => S, 20, [B.sand, B.sand]); i.bridge(0, 13, S, B.sand_block);
  for (let c = 14; c <= 224; c++) i.box(c, c, S, S, 0, 7, c < 58 || c > 86 ? B.sand_block : B.sand);
  for (let c = 60; c <= 81; c++) { const d = c === 60 || c === 81 ? 1 : 2; i.box(c, c, S, S + d - 1, 0, 29, B.water); i.box(c, c, S + d, S + d, 0, 29, B.sand); } for (const c of [58, 59, 82, 83]) for (let k = 8; k < 28; k += 2) i.plant('tall_grass', c, S - 1, k);
  const spots = { a: i.flat(19, { w: 9, band: B.blue }), b: i.flat(31, { w: 8, h: 8, band: B.red }), s1: i.stall(41, B.gold, B.purple), s2: i.stall(48, B.blue, B.white) };
  for (const [c, k, h, a] of [[17, 18, 9, B.cyan], [28, 19, 7, B.red], [39, 18, 10, B.blue], [50, 19, 7, B.purple]]) i.flat(c, { w: 9, k, h, band: a });
  // the great pyramid: solid on the walking layer too, with rooms cut into it
  for (let q = 0; q < 31; q++) i.box(92 + q, 154 - q, S - 1 - q, S - 1 - q, 0, Math.min(29, 28 - (q >> 1)), q > 26 ? B.gold : q % 6 === 5 ? B.sand_brick : B.sandstone);
  const room = (a, b, r0, r1) => { for (let c = a; c <= b; c++) for (let r = r0; r <= r1; r++) { L.set(c, r, 0); i.put(c, r, PATH, (c + r) % 7 === 0 ? B.sand_brick : r === r0 + 1 && c % 2 ? B.blue : B.sand_block); } };
  room(92, 154, S - 5, S - 1); room(106, 134, S - 12, S - 7); room(112, 133, S - 19, S - 14); // corridor, treasury, star room
  room(109, 114, S - 6, S - 6); for (let r = 1; r < 4; r++) i.line(111, 112, S - r, B.sand_block); /* a step right under the gap, so there's room to jump */ room(126, 129, S - 13, S - 13); i.line(130, 132, S - 9, B.sand_block); i.line(127, 128, S - 11, B.sand_block); i.line(119, 121, S - 16, B.sand_block);
  for (const [c, r] of [[98, S - 4], [120, S - 4], [142, S - 4], [109, S - 10], [131, S - 11], [115, S - 17], [128, S - 17]]) i.torches.push([c, r, PATH - .4]); i.box(104, 104, S - 4, S - 1, PATH, PATH, B.gold); i.box(140, 140, S - 4, S - 1, PATH, PATH, B.gold);
  i.pyramid(158, 25, 14); i.pyramid(196, 19, 15); for (const c of [88, 157]) i.obelisk(c, 16);
  // big steps you can climb from both sides, and the palace of the sun
  for (const [c, h] of [[164, 3], [168, 6], [172, 9], [176, 12], [180, 9], [184, 6], [188, 3]]) { i.box(c, c + 3, S - h, S - 1, 0, PATH, B.sand_brick); i.box(c, c + 3, S - h, S - h, 0, PATH, B.sand_block); }
  i.box(190, 218, S - 12, S - 1, 9, 14, B.sandstone); i.box(188, 220, S - 13, S - 13, 8, 15, B.gold); for (let c = 190; c <= 218; c += 4) i.box(c, c + 1, S - 12, S - 1, 7, 8, c % 8 ? B.white : B.sand_brick); i.box(203, 206, S - 6, S - 1, 9, 9, B.dark_plank); i.box(200, 209, S - 18, S - 14, 10, 14, B.sandstone); i.box(203, 206, S - 17, S - 16, 10, 10, B.yellow);
  for (let c = 16; c < 224; c += 5 + Math.floor(i.R() * 6)) if (c < 88 || c > 158) i.palm(c, 16 + Math.floor(i.R() * 6), 6 + Math.floor(i.R() * 4)); i.spots = spots; return i;
}

// ---------- Emberfell, capital of Cindral: turf halls and longships under a smoking mountain ----------
export function emberfell() {
  const i = new Isle({ nation: 'ember', cols: 210, seed: 83, sky: 'ember' }), S = 30;
  i.mass(14, 198, (c) => (c < 50 ? S : c < 56 ? S - ((c - 48) >> 1) : c < 96 ? S - 4 : c < 102 ? S - ((103 - c) >> 1) : c < 150 ? S : c < 158 ? S - ((c - 148) >> 1) : S - 5), 18, [B.grass, B.dirt]); i.bridge(0, 13, S);
  for (let c = 14; c <= 198; c++) for (let k = 0; k < DEPTH; k++) if (k < 7 || i.R() < .45) i.put(c, i.top[c], k, k < 7 ? B.gravel : B.basalt);
  // the mountain, split by a river of lava
  for (let q = 0; q < 26; q++) { const r = S - 5 - q; i.box(58 + q, 112 - q, r, r, 17 + (q >> 2), 29, q > 21 ? B.red_rock : B.basalt); } for (let q = 0; q < 26; q++) { const k = 16 + (q >> 2); i.box(84, 87, S - 5 - q, S - 5 - q, k, k, B.lava); } i.box(81, 90, S - 31, S - 31, 23, 28, B.lava);
  const spots = { hall: i.hall(20, { w: 15 }), b: i.hall(40, { w: 9, roof: B.leaf }), s1: i.stall(62, B.red, B.white), big: i.hall(110, { w: 21, d: 9 }), d: i.hall(136, { w: 9 }) };
  for (const [c, k, w] of [[34, 20, 11], [128, 20, 11], [146, 21, 9], [164, 20, 13], [180, 19, 9]]) i.hall(c, { w, k, d: 6, roof: c % 3 ? B.hay : B.leaf });
  for (const c of [70, 78, 92, 100]) { i.box(c, c, i.top[c] - 6, i.top[c] - 1, 8, 9, B.stone); i.box(c - 1, c + 1, i.top[c] - 7, i.top[c] - 7, 8, 9, B.block); i.put(c, i.top[c] - 4, 8, B.yellow); } // rune stones
  i.box(160, 178, S - 5, S - 5, 5, 13, B.sand); i.box(160, 178, S - 6, S - 6, 14, 14, B.log); for (const c of [160, 169, 178]) i.torches.push([c, S - 7, 14]); // the ring
  i.ship(182, S + 1, 24, { w: 18, head: true }); i.ship(2, S + 2, 16, { w: 14, head: true }); for (const c of [30, 60, 108, 134, 158]) i.torches.push([c, i.top[c] - 1, 6]);
  i.spots = spots; i.green(16, 198, { trees: .1, back: 14, flowers: .1 }); return i;
}

// ---------- the Second Thoughts: a ship that sails on the clouds ----------
export function skyship() {
  const i = new Isle({ cols: 66, seed: 3 }), S = 48, L = i.land; i.drift = true;
  const hull = (k0, k1, cut) => { for (let q = 0; q < 6; q++) i.box(8 + q + cut, 55 - q - cut + (q ? 0 : 3), S + q, S + q, k0, k1, q ? (q === 2 ? B.gold : B.dark_plank) : B.plank); };
  hull(0, 7, 0); hull(8, 9, 2); i.box(8, 15, S - 4, S - 1, 5, 9, B.dark_plank); i.box(7, 15, S - 5, S - 5, 5, 9, B.plank); for (const c of [9, 11, 13]) i.put(c, S - 3, 5, B.yellow); // the cabin at the stern
  for (let q = 0; q < 6; q++) i.box(56 + q, 57 + q, S - 1 - (q >> 1), S - 1 - (q >> 1), 2, 3, B.log); for (let c = 17; c < 55; c += 3) { i.put(c, S - 1, 9, B.log); i.put(c, S - 2, 9, B.log); } i.box(17, 54, S - 2, S - 2, 9, 9, B.pine_plank);
  for (const [c, h] of [[25, 24], [41, 28]]) { i.box(c, c, S - h, S - 1, 6, 6, B.log); for (const [a, b, w] of [[h - 1, h - 9, 6], [h - 11, h - 18, 8]]) { i.box(c - w, c + w, S - a, S - a, 6, 6, B.dark_plank); for (let r = S - a + 1; r <= S - b; r++) i.box(c - w + 1, c + w - 1, r, r, 5 + (r % 3 ? 0 : 1), 5 + (r % 3 ? 0 : 1), (r >> 1) % 4 ? B.white : B.cyan); } i.box(c, c + 3, S - h - 2, S - h - 1, 6, 6, B.red); }
  i.line(29, 32, S - 3, B.hay); i.box(29, 32, S - 3, S - 1, PATH, 6, B.hay); i.line(33, 34, S - 1, B.pine_plank); for (const c of [29, 32]) { L.set(c, S - 2, B.pine_plank); L.set(c, S - 1, B.pine_plank); } // cargo to climb
  i.torches.push([16, S - 4, 5], [54, S - 3, 8]); return i;
}
