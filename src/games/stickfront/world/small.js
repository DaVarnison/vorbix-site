// The small islands. A handful of buildings each, and every one of them is somebody's.
// x goes right, y goes up from the ground, 1 is one unit in the world.
const INK = '#2b1a33', OAK = '#7d5638', CREAM = '#fff1d0', GOLD = '#ffce4a', STONE = '#9a97a8', PLUM = '#6d63a8', RED = '#c4564a', TEAL = '#2fa39a', GLOW = '#ffc46a', DARK = '#33232c', MOSS = '#6f9450', SLATE = '#5b6684', SNOW = '#f6fbff', ICE = '#a9d6ee', SAND = '#dcb476', GLASS = '#a5e8ee', FEATHER = '#3f3656', ROPE = '#d9b98a';
const swoop = (A, x0, x1, y, h, c, o = {}) => { const m = (x0 + x1) / 2, w = (x1 - x0) / 2; A.part([[x0 - .15, y + .22], [x0 + w * .25, y - .1], [m, y + .02], [x1 - w * .25, y - .1], [x1 + .15, y + .22], [m + w * .62, y + h * .36], [m + w * .27, y + h * .74], [m, y + h], [m - w * .27, y + h * .74], [m - w * .62, y + h * .36]], c, { dots: .2, lo: .24, inside: A.tiles(c, .34, .5), ...o }); };
const pane = (A, x, y, r = .3, c = GLOW) => { A.round(x, y, r * 1.35, r * 1.35, OAK, { dots: 0 }); A.round(x, y, r, r, c, { dots: 0, lo: 0, line: .03 }); A.beam(x - r, y, x + r, y, .06, OAK); A.beam(x, y - r, x, y + r, .06, OAK); };
const smoke = (A, x, y, k = 1) => [[0, 0, .2], [.16, .5, .28], [-.02, 1.1, .22]].forEach(([a, b, r], i) => A.curl(x + a * k, y + b * k, r * k, i % 2 ? -1 : 1, '#fbf6ea', .11 * k, .03));
/** Sticks, every way at once, in the shape of a bowl. */
const nest = (A, x, y, w, h, c = '#7a5a44') => { A.part([[x - w, y + h], [x + w, y + h], [x + w * .8, y + h * .3], [x + w * .4, y], [x - w * .4, y], [x - w * .8, y + h * .3]], c, { dots: 0 }); for (let i = 0; i < 16; i++) { const q = -1 + i / 7.5, u = (i * 7 % 5) / 5; A.beam(x + q * w * .9, y + h * (.25 + u * .7), x + q * w * .9 + (i % 2 ? .7 : -.7) * w * .4, y + h * (.35 + (1 - u) * .7), .09, i % 3 ? A.dim(c) : '#a98660', .02); } };
const crow = (A, x, y, s, k = 1) => { A.part([[x - s * .5 * k, y + .1 * k], [x + s * .1 * k, y], [x + s * .35 * k, y + .35 * k], [x + s * .2 * k, y + .62 * k], [x - s * .05 * k, y + .5 * k]], FEATHER, { dots: 0 }); A.part([[x + s * .3 * k, y + .5 * k], [x + s * .62 * k, y + .42 * k], [x + s * .3 * k, y + .36 * k]], GOLD, { dots: 0, line: .03 }); A.round(x + s * .2 * k, y + .48 * k, .05 * k, .05 * k, CREAM, { dots: 0, lo: 0, line: .015 }); };
const icicles = (A, x0, x1, y, k = 1) => { for (let x = x0, i = 0; x < x1; x += .34, i++) A.part([[x - .12, y], [x + .12, y], [x, y - k * (.25 + (i * 5 % 4) * .13)]], '#dff2fc', { dots: 0, lo: 0, line: .03 }); };
const bird = (A, x, y, s, c = '#aab3c9') => { A.part([[x - s * .34, y + .12], [x + s * .06, y], [x + s * .24, y + .2], [x + s * .22, y + .46], [x + s * .06, y + .48], [x, y + .3]], c, { dots: 0 }); A.part([[x + s * .22, y + .4], [x + s * .36, y + .36], [x + s * .22, y + .32]], GOLD, { dots: 0, line: .02 }); };

export const SMALL = {
  // ---------- the Crow's Rest ----------
  /** An old watchtower. The crows have the top floor. It has been leaning on nothing for a very long time. */
  crowtower(Art) {
    const A = new Art(8.4, 13.6, 141), c = '#8b8498'; A.g.save(); A.g.translate(4, 0); A.g.transform(1, 0, .07, 1, 0, 0); A.g.translate(-4, 0); A.part([[2.2, 0], [5.8, 0], [5.3, 6], [5.6, 9.4], [2.3, 9.4], [2.7, 6]], c, { dots: .3, lo: .22, inside: A.stones(c, .5, 1) }); A.box(1.8, 9.2, 4.3, .4, OAK, { dots: 0 }); for (const x of [2.2, 5.7]) A.beam(x, 9.5, x - (x < 4 ? .3 : -.3), 11, .2, OAK);
    A.kit('door1', 4, 0, 1.1); pane(A, 4, 4.3, .34, DARK); pane(A, 3.9, 6.9, .34); A.leaves(2.5, 1, .5, MOSS, 5); A.leaves(5.5, 3.2, .4, MOSS, 4); A.g.restore(); nest(A, 4.6, 10.6, 2.5, 1.6); swoop(A, 2.6, 6.8, 12, 1.4, PLUM); crow(A, 2.7, 12.1, -1, 1.1); crow(A, 6.6, 12.1, 1, .9); return A;
  },
  /** Magpie Jo's: a nest, the right way up for rain, with everything shiny that was ever put down for a moment. */
  nesthouse(Art) {
    const A = new Art(8.4, 6.6, 142), c = '#7a5a44', m = 4.2; A.part([[1.2, 0], [7.2, 0], [7.4, 1.7], [6.6, 3.5], [m, 4.6], [1.8, 3.5], [1, 1.7]], c, { dots: 0 }); for (let i = 0; i < 34; i++) { const a = i / 33 * 2.7 + .22, r = 2.6 + (i * 7 % 5) * .13, x = m + Math.cos(a) * r, y = 1.3 + Math.sin(a) * r; A.beam(x - .8, y - .25 + (i % 3) * .1, x + .8, y + (i % 2 ? .22 : -.3), .1, i % 3 ? A.dim(c) : '#a98660', .02); }
    for (const [x, y, q] of [[2, 1.7, GOLD], [2.7, 3.3, '#c9d3e2'], [5.7, 3.4, GOLD], [6.5, 1.9, '#c9d3e2'], [3.5, 3.9, RED], [6.1, 1, TEAL]]) A.round(x, y, .16, .16, q, { dots: 0, line: .035 }); A.kit('door4', m, 0, 1.05, PLUM); pane(A, 2.7, 1.5, .32); pane(A, 5.8, 1.9, .3); A.beam(6.1, 3.7, 6.5, 5.5, .3, SLATE); smoke(A, 6.6, 5.6, .5); crow(A, m, 4.55, -1, 1); return A;
  },
  /** What's on top of the vault, so that nobody mistakes it for a hill: a bird with a key. */
  crowstone(Art) { const A = new Art(6, 5.2, 143), c = '#8d879c'; A.box(1.2, 0, 3.6, .7, c, { dots: 0, inside: A.stones(c) }); A.part([[1.3, .7], [3.5, .7], [4.4, 1.6], [4.5, 3.1], [3.9, 4], [3, 4], [2.6, 3.1]], c, { dots: .3, lo: .24 }); A.part([[4.4, 3.5], [5.5, 3.1], [4.4, 2.9]], GOLD, { dots: 0 }); A.round(3.8, 3.4, .16, .16, GOLD, { dots: 0, line: .04 }); A.curl(3, 2, .5, -1, A.dim(c), .12, .03); A.beam(5.1, 3, 5.1, 2, .1, GOLD); A.round(5.1, 1.85, .2, .2, GOLD, { dots: 0 }); return A; },
  /** The front of a vault. */
  vaultfront(Art, { c = '#8b8498', n = 0 }) { const A = new Art(12, 4.8, 144 + n); A.part([[.4, 0], [11.6, 0], [11.4, 3.6], [6, 4.6], [.6, 3.6]], c, { dots: 0, lo: .2, inside: A.stones(c, .5, 1) }); for (const x of [1.4, 4.4, 7.6, 10.6]) A.box(x - .3, 0, .6, 3.4, A.dim(c), { dots: 0 }); A.curl(6, 2.9, .5, 1, GOLD, .14); return A; },
  // ---------- Pigeon Rock ----------
  /** Mabel's. The upstairs is let. */
  coophouse(Art) {
    const A = new Art(8, 8.6, 151), c = '#e9d3a4', m = 3.8; A.part([[1.4, 0], [6.3, 0], [6.5, 2.7], [1.2, 2.7]], c, { dots: .3 }); for (const x of [1.4, 6.3]) A.beam(x, 0, x + (x < m ? -.18 : .18), 2.7, .2, OAK); A.box(.9, 2.6, 5.9, .24, OAK, { dots: 0 }); A.part([[1.4, 2.8], [6.2, 2.8], [6.4, 5.2], [1.2, 5.2]], '#8fb0b8', { dots: 0, inside: A.boards('#8fb0b8', .3) }); swoop(A, .5, 7.1, 5.1, 2.6, RED);
    for (const y of [3.1, 4.2]) for (const x of [2, 3.2, 4.4, 5.6]) { A.part([[x - .32, y], [x + .32, y], [x + .32, y + .42], [x, y + .76], [x - .32, y + .42]], DARK, { dots: 0, lo: 0, line: .05 }); A.beam(x - .4, y - .05, x + .4, y - .05, .08, OAK); if ((x * 10 + y * 10) % 3 < 1.2) bird(A, x, y, x < 4 ? 1 : -1); } A.kit('door3', m, 0, 1.05, TEAL); pane(A, 2.2, 1.4, .32); pane(A, 5.4, 1.4, .32); bird(A, 2.2, 6.6, -1, '#f4efe6'); bird(A, 5.6, 6.7, 1); A.curl(m, 7.75, .22, 1, GOLD, .09); return A;
  },
  /** The mill. It has not ground anything since the pigeons found it. */
  pigeonmill(Art) {
    const A = new Art(9.6, 11.4, 152), c = CREAM, m = 4.8; A.part([[2.6, 0], [7, 0], [6.3, 6.4], [3.3, 6.4]], c, { dots: .4, lo: .2 }); swoop(A, 2.6, 7, 6.3, 2.2, PLUM); for (const [x, y] of [[4, 4.8], [5.5, 4.8], [4.75, 3.7]]) { A.round(x, y, .28, .34, DARK, { dots: 0, lo: 0 }); A.beam(x - .4, y - .42, x + .4, y - .42, .08, OAK); } bird(A, 5.5, 4.45, 1); A.box(2.9, 2.6, 3.8, .22, OAK, { dots: 0 }); A.kit('door3', m, 0, 1.1, OAK); pane(A, 3.6, 1.6, .26); pane(A, 6, 1.6, .26);
    for (let i = 0; i < 4; i++) { const a = i * 1.571 + .5, X = Math.cos(a), Y = Math.sin(a); A.beam(m, 7, m + X * 3.9, 7 + Y * 3.9, .16, OAK); const p = (r, o) => [m + X * r - Y * o, 7 + Y * r + X * o]; A.part([p(1, .1), p(3.8, .1), p(3.7, .95), p(1.2, .8)], i === 2 ? '#d8bd8a' : '#f4e3bf', { dots: 0, line: .05 }); for (const r of [1.9, 2.8]) A.beam(...p(r, .1), ...p(r, .86), .05, OAK, 0); } A.round(m, 7, .3, .3, GOLD, { dots: 0 }); return A;
  },
  /** Little hooks, one for every bird, and where it goes. */
  hookboard(Art) { const A = new Art(6, 3.6, 153); for (const x of [.8, 5.2]) A.beam(x, 0, x, 3.1, .18, OAK); A.box(.4, 1.1, 5.2, 1.8, '#b98a5a', { dots: 0, inside: A.boards('#b98a5a', .45) }); for (let i = 0; i < 9; i++) { const x = .95 + (i % 5) * 1.02, y = i < 5 ? 2.55 : 1.75; A.curl(x, y - .1, .12, 1, i === 8 ? GOLD : SLATE, .06, .02); if (i < 8 && i % 3) A.box(x - .15, y - .42, .3, .2, CREAM, { dots: 0, line: .025 }); } swoop(A, .2, 5.8, 2.9, .6, TEAL); return A; },
  // ---------- Halfpenny Rock ----------
  /** Pell's: four hundred feet of rope, and a door. */
  ropehouse(Art) {
    const A = new Art(8, 6.8, 161), m = 3.8; A.box(1, 0, 5.6, .4, OAK, { dots: 0 }); A.part([[1.5, .4], [6.1, .4], [6.1, 3.8], [1.5, 3.8]], ROPE, { dots: 0, inside: (g) => { g.strokeStyle = '#a5804f'; g.lineWidth = .06; for (let y = .55; y < 3.8; y += .26) { g.beginPath(); g.moveTo(1.4, y); g.quadraticCurveTo(m, y - .16, 6.2, y + .04); g.stroke(); } } }); A.box(.8, 3.7, 6, .4, OAK, { dots: 0 }); swoop(A, .9, 6.7, 4, 1.9, '#4f7f8f'); A.kit('door1', m, .1, 1.05); pane(A, 2.4, 2.1, .32); pane(A, 5.2, 2.1, .32);
    A.stroke([[6.1, 1.4], [6.8, 1], [7, .3], [7.6, .1]], ROPE, .14); A.curl(m, 5.95, .2, 1, GOLD, .09); return A; // a very big cotton reel, really
  },
  /** One halfpenny, as big as a cart. Whoever carved it was very proud of the island. */
  bigpenny(Art) { const A = new Art(5.4, 5.4, 162), c = '#c9824a'; A.box(1.2, 0, 3, .6, STONE, { dots: 0, inside: A.stones(STONE) }); A.round(2.7, 2.8, 2.2, 2.2, c, { dots: .4 }); A.round(2.7, 2.8, 1.8, 1.8, A.dim(c, .92), { dots: 0, line: .05 }); A.text('½', 2.7, 2.75, 2.2, CREAM); A.leaves(1.4, .7, .3, MOSS, 4); return A; },
  /** A thing for winding rope down a hole. */
  winch(Art) { const A = new Art(5, 4, 163); for (const x of [.9, 4]) { A.beam(x - .5, 0, x, 3, .2, OAK); A.beam(x + .5, 0, x, 3, .2, OAK); } A.beam(.6, 3, 4.4, 3, .2, OAK); A.round(2.4, 3, .95, .62, ROPE, { dots: 0 }); for (const x of [1.9, 2.4, 2.9]) A.beam(x, 2.45, x + .1, 3.55, .06, '#a5804f', 0); A.beam(2.4, 2.4, 2.4, 0, .1, ROPE, .02); A.beam(4.4, 3, 4.4, 2.2, .12, SLATE); return A; },
  /** Shells, in a rock, a long way up in the sky. */
  shells(Art) { const A = new Art(4, 2.6, 164); for (const [x, y, r] of [[.7, .8, .3], [1.5, 1.6, .24], [2.3, .7, .34], [3, 1.7, .28], [3.4, .6, .2], [1.4, .4, .2]]) { A.part([[x - r, y], [x - r * .7, y + r], [x, y + r * 1.3], [x + r * .7, y + r], [x + r, y], [x, y - r * .4]], CREAM, { dots: 0, line: .04 }); for (const q of [-.5, 0, .5]) A.beam(x, y - r * .3, x + q * r, y + r, .025, '#c9a99a', 0); } return A; },
  // ---------- Frostlight Isle ----------
  /** The light. Three short, one long. */
  frostlight(Art) {
    const A = new Art(9, 16.4, 171), m = 4.5; for (let i = 0; i < 5; i++) { const y = i * 2.05, w = 2 - i * .18; A.part([[m - w, y], [m + w, y], [m + w - .18, y + 2.05], [m - w + .18, y + 2.05]], i % 2 ? RED : SNOW, { dots: 0, lo: .2 }); } A.box(m - 1.9, 10.2, 3.8, .4, SLATE, { dots: 0 }); for (let x = m - 1.8; x < m + 1.9; x += .6) A.beam(x, 10.6, x, 11.3, .07, SLATE, .02); A.beam(m - 1.9, 11.3, m + 1.9, 11.3, .1, SLATE);
    A.part([[m - 1.05, 10.6], [m + 1.05, 10.6], [m + 1.15, 12.9], [m - 1.15, 12.9]], '#ffe89a', { dots: 0, lo: 0 }); A.round(m, 11.7, .5, .6, '#fff8dc', { dots: 0, lo: 0, line: .04 }); for (const x of [-.55, .55]) A.beam(m + x, 10.6, m + x, 12.9, .09, SLATE); swoop(A, m - 1.9, m + 1.9, 12.8, 2.3, RED); A.part([[m - 1.5, 13.3], [m, 15.1], [m + .7, 13.9], [m + .2, 14], [m - .4, 13.6]], SNOW, { dots: 0, line: .04 }); A.curl(m, 15.4, .22, 1, GOLD, .09); icicles(A, m - 1.8, m + 1.9, 10.2);
    A.kit('door1', m, 0, 1.15); for (const y of [3.4, 5.5, 7.6]) pane(A, m + (y === 5.5 ? .5 : -.4), y, .3); A.part([[1.2, 0], [3, 0], [2.6, .5], [1.9, .8]], SNOW, { dots: 0 }); A.part([[6, 0], [8, 0], [7.2, .7], [6.5, .5]], SNOW, { dots: 0 }); return A;
  },
  /** The keeper's: only the roof sticks out, most winters. */
  frosthouse(Art) {
    const A = new Art(9, 6.6, 172), m = 4.4, c = '#7f8fae'; A.part([[1.7, 0], [7, 0], [7.2, 2.5], [1.5, 2.5]], c, { dots: 0, inside: A.boards(c, .34) }); swoop(A, .5, 8.3, 2.4, 3, '#4f6d8f'); A.part([[1.2, 3.1], [2.6, 3.9], [3.7, 5], [m, 5.45], [5.4, 4.7], [6.6, 3.8], [7.7, 3.2], [6.8, 3.2], [5.9, 3.5], [5, 3.9], [m, 3.8], [3.4, 3.9], [2.5, 3.3]], SNOW, { dots: 0, line: .05 }); icicles(A, .9, 8, 2.55, .8);
    A.kit('door3', m, 0, 1.05, RED); pane(A, 2.7, 1.25, .34); pane(A, 6, 1.25, .34); A.box(6, 4.2, .6, 1.2, STONE, { dots: 0, inside: A.stones(STONE) }); A.box(5.9, 5.3, .8, .2, SNOW, { dots: 0, line: .04 }); smoke(A, 6.4, 5.5, .5); A.part([[0, 0], [2.4, 0], [1.9, .7], [1.1, .95], [.5, .5]], SNOW, { dots: 0 }); A.part([[6.6, 0], [8.9, 0], [8.2, .8], [7.4, .6]], SNOW, { dots: 0 }); return A;
  },
  /** A pine that has given up pushing the snow off. */
  snowpine(Art, { n = 0 }) { const A = new Art(4.6, 7, 173 + n), m = 2.3, c = ['#4f7f78', '#5f8a86', '#456f74'][n % 3]; A.beam(m, 0, m, 1.4, .34, OAK); for (let i = 0; i < 3; i++) { const y = .9 + i * 1.55, w = 1.95 - i * .45; A.part([[m - w, y], [m - w * .3, y + .15], [m + w * .3, y + .1], [m + w, y], [m + w * .4, y + 1.2], [m, y + 2.2], [m - w * .4, y + 1.2]], c, { dots: 0, lo: .22 }); A.part([[m - w * .8, y + .35], [m, y + 2.2], [m + w * .4, y + 1.2], [m + w * .1, y + 1], [m - w * .2, y + 1.1], [m - w * .4, y + .6]], SNOW, { dots: 0, line: .04 }); } return A; },
  /** A shutter in front of a lamp, with a cord. */
  shutter(Art, { long = false }) { const A = new Art(3.4, 4.2, 176); A.beam(1.7, 0, 1.7, 1.6, .22, OAK); A.box(.5, 1.5, 2.4, 1.8, SLATE, { dots: 0 }); if (long) A.box(.75, 1.75, 1.9, 1.3, '#ffe89a', { dots: 0, lo: 0 }); else for (const x of [.75]) A.box(x, 1.75, .6, 1.3, '#ffe89a', { dots: 0, lo: 0 }); for (let y = 1.95; y < 3; y += .3) A.beam(.7, y, 2.7, y, .05, SLATE, 0); A.box(.35, 3.25, 2.7, .3, SNOW, { dots: 0, line: .04 }); return A; },
  /** Ice, hanging down and standing up. */
  icecave(Art, { w = 5 }) { const A = new Art(w + 1, 2.8, 177); for (let i = 0; i < w * 1.5; i++) { const x = .6 + i * .66, h = .4 + (i * 7 % 5) * .24; A.part([[x - .22, 2.7], [x + .22, 2.7], [x + .03, 2.7 - h]], ICE, { dots: 0, line: .04 }); if (i % 3 === 1) A.part([[x - .26, 0], [x + .26, 0], [x - .04, h * .7]], '#c9e8f7', { dots: 0, line: .04 }); } return A; },
  // ---------- the Glass Desert ----------
  /** Sand that got hot, once, all at the same time, while it was still moving. */
  glasswave(Art, { n = 0, k = 1 }) { const w = [7, 9, 6][n % 3] * k, h = [8, 6, 10][n % 3] * k, A = new Art(w + 1.4, h + .8, 181 + n), c = [GLASS, '#b9dcf2', '#c4ecd9'][n % 3]; const s = (q, z) => [.5 + q * w, z * h]; A.part([s(0, 0), s(1, 0), s(.86, .3), s(.72, .52), s(.7, .72), s(.86, .9), s(1, .86), s(.86, 1), s(.62, .97), s(.45, .78), s(.34, .5), s(.16, .22)], c, { dots: 0, lo: .22 }); A.part([s(.3, .02), s(.55, .02), s(.56, .4), s(.55, .7), s(.46, .62), s(.4, .4)], '#e6fbff', { dots: 0, lo: 0, line: 0 }); A.curl(...s(.86, .82), .3 * k, 1, '#ffffff', .1, .03); return A; },
  /** Orrin's: every window anybody could want, and one wall. */
  glasshut(Art) {
    const A = new Art(8.6, 6.8, 185), m = 4.2, c = '#c98f6a'; A.part([[1.4, 0], [6.9, 0], [7.1, 2.7], [1.2, 2.7]], c, { dots: .4 }); for (const [x, y, w, h, q] of [[1.7, .7, .8, 1.5, GLASS], [2.6, .7, .6, 1.5, GOLD], [5.2, .7, .7, 1.5, '#d9a4d6'], [6, .7, .8, 1.5, GLASS]]) A.box(x, y, w, h, q, { dots: 0, lo: 0 }); A.part([[.6, 2.7], [7.7, 2.7], [6.9, 4.1], [5.6, 5.1], [m, 5.6], [2.7, 5.1], [1.4, 4.1]], GLASS, { dots: 0, lo: .16 }); for (const q of [-2.1, 0, 2.1]) A.stroke([[m + q, 2.8], [m + q * .8, 4.2], [m, 5.5]], OAK, .14, .03); A.box(.5, 2.55, 7.3, .3, OAK, { dots: 0 }); A.kit('door3', m - .1, 0, 1.05, TEAL); A.curl(m, 5.75, .22, 1, GOLD, .09); return A;
  },
  /** What is left of a tree that was in the way. Every leaf is still on it. */
  glasstree(Art) { const A = new Art(6, 7.4, 186); A.stroke([[3, 0], [3.2, 1.8], [2.8, 3.4], [3, 4.6]], '#8fbccb', .42); A.stroke([[3, 2.6], [4.2, 3.8], [4.7, 4.8]], '#8fbccb', .24); A.stroke([[2.9, 3], [1.8, 4], [1.4, 5]], '#8fbccb', .24); for (const [x, y, r] of [[1.4, 5.2, .9], [3, 5.9, 1.15], [4.7, 5.1, .9]]) for (let i = 0; i < 7; i++) { const a = i * .898 + x, q = i ? r * .62 : 0; A.part([[x + Math.cos(a) * q - .34, y + Math.sin(a) * q], [x + Math.cos(a) * q, y + Math.sin(a) * q + .46], [x + Math.cos(a) * q + .34, y + Math.sin(a) * q], [x + Math.cos(a) * q, y + Math.sin(a) * q - .4]], i % 2 ? GLASS : '#d6f4ec', { dots: 0, lo: .12, line: .04 }); } return A; },
  /** A tall glass that sings if you hit it. The taller it is, the lower it sings. */
  chime(Art, { h = 2, c = GLASS }) { const A = new Art(3, h + 1, 187); A.box(.6, 0, 1.8, .4, STONE, { dots: 0 }); A.part([[.95, .4], [2.05, .4], [2, h * .7], [1.7, h + .4], [1.2, h + .1], [1, h * .6]], c, { dots: 0, lo: .22 }); A.beam(1.3, .7, 1.35, h * .8, .12, '#ffffff', 0); return A; },
};
