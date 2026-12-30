// Block islands. A Land is a side-on grid of blocks that you walk on and that bombs can break.
// No drawing here: world/paper.js paints the island, and sim.js only asks what's solid.

export const CELL = 20; // one block in battlefield units (half a unit in the 3D world)

/** The names of the looks a block can have. */
export const TILES = ['grass', 'grass_side', 'dirt', 'stone', 'cobble', 'block', 'brick', 'plank', 'log', 'log_top', 'leaf', 'blossom', 'sand', 'gravel', 'mossy', 'pine_plank',
  'water', 'skystone', 'coal', 'gold', 'purple', 'white', 'blue', 'pink', 'yellow', 'red', 'cyan', 'grey', 'crystal', 'roof', 'dark_plank', 'bedrock',
  'tuft', 'tall_grass', 'dandelion', 'rose', 'viola', 'mushroom', 'wheat', 'torch', 'hay', 'teal_roof', 'plaster', 'path', 'lava', 'sandstone', 'sand_brick', 'sand_block', 'snow', 'snow_side', 'basalt', 'red_rock'];

/** id: [name, top, side, bottom, options]. air 0 is nothing. */
const T = (name, side = name, top = side, bottom = top, o = {}) => ({ name, side: TILES.indexOf(side), top: TILES.indexOf(top), bottom: TILES.indexOf(bottom), solid: true, tough: false, ...o });
export const BLOCKS = [{ name: 'air', solid: false },
  T('grass', 'grass_side', 'grass', 'dirt'), T('dirt'), T('stone'), T('cobble'), T('block'), T('brick'), T('plank'), T('log', 'log', 'log_top'), T('leaf'), T('blossom'), T('sand'), T('gravel'), T('mossy'), T('pine_plank'),
  T('water', 'water', 'water', 'water', { solid: false, clear: true }), T('skystone', 'skystone', 'skystone', 'skystone', { glow: true }), T('coal'), T('gold'), T('purple'), T('white'), T('blue'), T('pink'), T('yellow', 'yellow', 'yellow', 'yellow', { glow: true }), T('red'), T('cyan'), T('grey'),
  T('crystal', 'crystal', 'crystal', 'crystal', { glow: true, tough: true }), T('roof'), T('dark_plank'), T('bedrock', 'bedrock', 'bedrock', 'bedrock', { tough: true }), T('hay'), T('teal_roof'), T('plaster'), T('path', 'dirt', 'path', 'dirt'),
  T('lava', 'lava', 'lava', 'lava', { solid: false, clear: true, glow: true }), T('sandstone'), T('sand_brick'), T('sand_block'), T('snow', 'snow_side', 'snow', 'dirt'), T('basalt'), T('red_rock')];
/** Block numbers by name: B.grass, B.stone… */
export const B = Object.fromEntries(BLOCKS.map((b, i) => [b.name, i]));

export class Land {
  /** y0 is the height of the top row. Rows go down, like the battlefield's y. */
  constructor({ cols, rows, y0 = 0, water = 690, pools = [], gravity = 1, ice = false }) { Object.assign(this, { cols, rows, y0, water, pools, gravity, ice }); this.cells = new Uint8Array(cols * rows); this.w = cols * CELL; this.thin = new Set(); /* cells you can jump up through and land on */ this.ropes = []; this.flows = []; /* running water that carries you: { x0, x1, y0, y1, v } */ this.lifts = []; /* steam that carries you up: { x0, x1, y0, y1 } */ this.springs = []; /* springs: { x0, x1, y }. Fall on one and it throws you back up. ropes: { x, y0: as high as your feet get, y1: as low } */ }
  clone() { const c = Object.create(Land.prototype); Object.assign(c, this, { cells: this.cells.slice() }); return c; }
  get(c, r) { return c < 0 || r < 0 || c >= this.cols || r >= this.rows ? 0 : this.cells[r * this.cols + c]; }
  set(c, r, b) { if (c >= 0 && r >= 0 && c < this.cols && r < this.rows) this.cells[r * this.cols + c] = b; }
  row(y) { return Math.floor((y - this.y0) / CELL); }
  top(r) { return this.y0 + r * CELL; }

  /** The highest solid block touching a rectangle, as [x, y, w, h]. feet: where somebody's feet are, so ledges they're not above don't count. */
  solid(x, y, w, h, feet) {
    const c0 = Math.floor(x / CELL), c1 = Math.ceil((x + w) / CELL), r0 = this.row(y), r1 = Math.ceil((y + h - this.y0) / CELL);
    for (let r = r0; r < r1; r++) for (let c = c0; c < c1; c++) if (BLOCKS[this.get(c, r)].solid && (feet == null || !this.thin.has(r * this.cols + c) || this.top(r) >= feet - .5)) return [c * CELL, this.top(r), CELL, CELL];
    return null;
  }
  /** Ground height under a point (from the sky down if no y is given). */
  floorAt(x, y = this.y0) { const c = Math.floor(x / CELL); for (let r = Math.max(0, this.row(y)); r < this.rows; r++) if (BLOCKS[this.get(c, r)].solid) return this.top(r); return null; }

  /** Break every block within r of a point. Returns the numbers of the cells that went. */
  carve(x, y, r) {
    const gone = [], k = r / CELL, cx = x / CELL, cy = (y - this.y0) / CELL;
    for (let j = Math.max(0, Math.floor(cy - k)); j <= Math.min(this.rows - 1, cy + k); j++) for (let i = Math.max(0, Math.floor(cx - k)); i <= Math.min(this.cols - 1, cx + k); i++) {
      const n = j * this.cols + i, b = BLOCKS[this.cells[n]];
      if (b.solid && !b.tough && Math.hypot(i + .5 - cx, j + .5 - cy) <= k) { this.cells[n] = 0; gone.push(n); }
    }
    return gone;
  }
}

/** Where something in a column stands. r is the row to start looking down from, up lifts it off the ground. */
export const footing = (land, { c, r, up = 0 }) => (land.floorAt(c * CELL + CELL / 2, r == null ? undefined : land.top(r)) ?? 200) - up;
