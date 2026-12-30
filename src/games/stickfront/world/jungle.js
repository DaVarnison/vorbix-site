// Rootholm's buildings. Nobody here builds a house: they find something that's growing, ask it nicely, and put a door in it. No two are alike.
// x goes right, y goes up from the ground, 1 is one unit in the world.
const GOLD = '#ffce4a', BARK = '#6b4a30', GLOW = '#ffe08a', DARK = '#1f1a24';
const weave = (c) => (g, x0, y0, w, h) => { g.lineWidth = .03; g.strokeStyle = c; for (let y = y0, j = 0; y < y0 + h; y += .24, j++) for (let x = x0 + (j % 2) * .24 - .2; x < x0 + w; x += .48) { if ((j * 7 + Math.round(x * 9)) % 5 > 2) continue; g.beginPath(); g.moveTo(x, y + .06); g.quadraticCurveTo(x + .22, y + .19, x + .44, y + .06); g.stroke(); } };
const veins = (c, m, y, w, h, n = 5) => (g) => { g.lineWidth = .04; g.strokeStyle = c; for (const d of [-1, 1]) for (let i = 1; i <= n; i++) { g.beginPath(); g.moveTo(m, y + h); g.quadraticCurveTo(m + d * w * i / n * .6, y + h * .9, m + d * w * i / n, y - .3); g.stroke(); } };
/** One huge leaf for a roof, folded over the middle, with drooping tips and a stalk that ends in a curl. */
const leafroof = (A, m, y, w, h, c, s = 1) => {
  A.stroke([[m, y + h - .1], [m + s * .1, y + h + .45], [m + s * .5, y + h + .62]], '#4f8a50', .13); A.curl(m + s * .5, y + h + .28, .17, s, '#6fae5a', .08);
  for (const d of [-1, 1]) A.part([[m, y - .12], [m + d * w * .3, y - .3], [m + d * w * .52, y - .12], [m + d * w * .8, y - .36], [m + d * w * 1.06, y - .5], [m + d * w * .94, y + h * .16], [m + d * w * .62, y + h * .52], [m + d * w * .26, y + h * .85], [m, y + h]], d < 0 ? c : A.dim(c), { lo: .12, dots: 0, inside: veins(A.dim(c, 2), m, y, w, h) });
};
const door = (A, m, w = .58, h = 1.95, c = '#7a5232') => { const p = (k) => [[m - w * k, 0], [m + w * k, 0], [m + w * k * 1.06, h * .55 * k], [m + w * .7 * k, h * .88 * k], [m, h * k], [m - w * .7 * k, h * .88 * k], [m - w * k * 1.06, h * .55 * k]]; A.part(p(1.24), BARK, { dots: 0 }); A.part(p(1), c, { dots: 0, inside: A.boards(c, .32) }); A.round(m + w * .55, h * .44, .075, .075, GOLD, { dots: 0, line: .025 }); A.curl(m - w * .5, h * .55, .12, 1, '#3f3444', .05); };
const pane = (A, x, y, r) => { A.round(x, y, r * 1.28, r * 1.28, BARK, { dots: 0 }); A.round(x, y, r, r, GLOW, { dots: 0, lo: 0, line: .03 }); A.beam(x, y - r, x, y + r, .05, BARK); A.beam(x - r, y, x + r, y, .05, BARK); };
const cap = (A, x, y, r, c) => { A.part([[x - r * .22, y], [x + r * .22, y], [x + r * .16, y + r], [x - r * .16, y + r]], '#eadfc8', { dots: 0, line: .03 }); A.part([[x - r, y + r * .85], [x + r, y + r * .85], [x + r * .76, y + r * 1.4], [x, y + r * 1.7], [x - r * .76, y + r * 1.4]], c, { dots: 0, line: .035 }); };
const steam = (A, x, y, k) => { for (const [a, b, r] of [[0, 0, .2], [.22, .5, .28], [-.06, 1.1, .36]]) A.curl(x + a * k, y + b * k, r * k, a > .1 ? -1 : 1, '#fbf6ea', .1 * k, .03); };

export const JUNGLE = {
  /** Juno's: a gourd as big as a cottage, hollowed out. Bandages on the line, herbs under the eaves. */
  mender(Art) {
    const A = new Art(7, 7.2, 12), m = 3.4, c = '#e6b56a'; A.stroke([[m + .1, 3.9], [m + .3, 5], [m + 1, 5.7], [m + 1.7, 5.6]], '#8fa04a', .46); A.curl(m + 1.7, 4.95, .33, 1, '#8fa04a', .2, .035);
    A.part([[m - 1.7, 0], [m + 1.7, 0], [m + 2.35, .8], [m + 2.3, 1.9], [m + 1.55, 2.9], [m + .95, 3.5], [m + .55, 4.3], [m - .4, 4.3], [m - .95, 3.5], [m - 1.6, 2.9], [m - 2.35, 1.9], [m - 2.4, .8]], c, { lo: .26, inside: (g) => { g.strokeStyle = '#b97f3c'; g.lineWidth = .05; for (const k of [-1.7, -.9, 0, .9, 1.7]) { g.beginPath(); g.moveTo(m + k * .8, 0); g.quadraticCurveTo(m + k * 1.55, 1.5, m + k * .22, 4.3); g.stroke(); } g.fillStyle = 'rgba(255,250,220,.4)'; g.beginPath(); g.ellipse(m - 1.4, 2.1, .22, .6, .3, 0, 7); g.fill(); } });
    A.part([[m - 1, 3.55], [m - 1.5, 3.3], [m - .5, 4.5], [m - .1, 3.7], [m + .4, 4.55], [m + 1.55, 3.25], [m + .7, 3.6], [m + .2, 3.1]], '#5f9a4a', { dots: 0 }); door(A, m); pane(A, m - 1.5, 1.35, .32); pane(A, m + 1.5, 1.35, .32); A.sign(m, 2.55, 1.2, 'JUNO', '#7a5632');
    A.beam(m + 2.9, 0, m + 2.95, 2.5, .12, BARK); A.stroke([[m + 1.95, 2.45], [m + 2.45, 2.2], [m + 2.95, 2.4]], '#d8c69a', .05, .02); for (const [x, h, k] of [[m + 2.2, .7, '#fff8ea'], [m + 2.55, .95, '#fff8ea'], [m + 2.8, .55, '#f0b0a0']]) A.part([[x - .1, 2.3], [x + .1, 2.3], [x + .13, 2.3 - h], [x - .06, 2.26 - h]], k, { dots: 0, line: .03 });
    for (const [x, k] of [[m - 2.1, '#7fae4a'], [m - 1.7, '#b48ad0']]) { A.beam(x, 2.65, x, 2.35, .03, '#d8c69a'); A.leaves(x, 2.15, .2, k, 5); } return A;
  },
  /** The kitchen: a clay oven with a house built on to keep the rain off. */
  cookhouse(Art) {
    const A = new Art(7.4, 7.6, 14), m = 3.7, clay = '#c8794f', w = '#dcc08a'; A.part([[1.05, 2.1], [1.95, 2.1], [1.8, 5.1], [2.05, 5.4], [1.1, 5.4], [1.25, 5.1]], clay, { inside: A.stones(clay, .3, .4) }); steam(A, 1.6, 5.5, 1.1);
    A.part([[2.3, 0], [6.3, 0], [6.45, 1.3], [6.25, 2.6], [2.4, 2.6]], w, { inside: weave('#a8854c') }); A.part([[.35, 0], [2.75, 0], [2.7, 1.2], [2.2, 2.05], [1.5, 2.35], [.85, 2.05], [.4, 1.2]], clay, { lo: .26, inside: A.stones(clay, .3, .5) }); A.part([[.9, .35], [2.1, .35], [2.05, .95], [1.5, 1.35], [.95, .95]], DARK, { dots: 0 });
    A.part([[1.1, .37], [1.9, .37], [1.75, .75], [1.6, .6], [1.5, 1.05], [1.36, .62], [1.2, .8]], '#ff9a3c', { dots: 0, line: .025 }); A.part([[1.32, .37], [1.68, .37], [1.52, .72]], '#ffe07a', { dots: 0, line: 0 }); door(A, m); leafroof(A, 4.25, 2.6, 2.75, 1.75, '#7fae4a'); A.sign(m + .5, 2.42, 1.9, 'KITCHEN', '#7a5632');
    A.part([[4.75, 1], [6.15, 1], [6.15, 1.95], [4.75, 1.95]], DARK, { dots: 0 }); A.box(4.6, .84, 1.7, .18, '#8a5a34', { dots: 0 }); A.part([[5, 1.02], [5.7, 1.02], [5.82, 1.4], [5.7, 1.55], [5, 1.55], [4.88, 1.4]], '#6a6478', { dots: 0 }); steam(A, 5.4, 1.5, .4);
    for (const [x, c] of [[4.95, '#d8665a'], [5.35, '#d98a3f'], [5.75, '#d8665a'], [6.2, '#e8d8a8']]) { A.beam(x, 2.45, x, 2.24, .03, '#d8c69a'); cap(A, x, 1.98, .15, c); } return A;
  },
  /** The Everybody Hut: a ring of young trees, tied together at the top when they were small. There's always another door. */
  everyhall(Art) {
    const A = new Art(9, 8.6, 21), m = 4.5, teal = '#3f8f82', w = '#cfae72'; A.part([[1.1, 0], [7.9, 0], [8.05, 1.5], [7.8, 3], [1.2, 3], [.95, 1.5]], w, { inside: weave('#a07a40') });
    for (const [x, d] of [[1.15, -1], [2.75, 1], [6.25, -1], [7.85, 1]]) { A.part([[x - .42, 0], [x + .42, 0], [x + .2, .7], [x + .16 + d * .1, 2], [x + .24, 3.2], [x - .24, 3.2], [x - .16 + d * .1, 2], [x - .2, .7]], BARK, { dots: 0 }); A.curl(x + d * .3, .05, .16, d, BARK, .1); }
    A.part([[m - 1.3, 0], [m + 1.3, 0], [m + 1.35, 1.6], [m + .8, 2.45], [m, 2.7], [m - .8, 2.45], [m - 1.35, 1.6]], BARK, { dots: 0 }); A.part([[m - 1.02, 0], [m + 1.02, 0], [m + 1.05, 1.5], [m + .62, 2.18], [m, 2.4], [m - .62, 2.18], [m - 1.05, 1.5]], '#ffcf7a', { dots: 0, lo: .3, inside: (g) => { g.fillStyle = 'rgba(80,40,90,.45)'; for (const [x, h] of [[-.7, .9], [-.3, 1.15], [.15, .85], [.6, 1.1]]) { g.beginPath(); g.ellipse(m + x, h, .19, .2, 0, 0, 7); g.fill(); g.fillRect(m + x - .22, 0, .44, h - .1); } } });
    pane(A, 1.95, 1.6, .36); pane(A, 7.05, 1.6, .36); leafroof(A, m, 3, 4.05, 1.9, teal, -1); A.part([[m - 1.35, 4.35], [m + 1.35, 4.35], [m + 1.25, 5.3], [m - 1.25, 5.3]], w, { inside: weave('#a07a40') }); for (const x of [-.7, 0, .7]) A.round(m + x, 4.85, .22, .26, GLOW, { dots: 0, lo: 0 }); leafroof(A, m, 5.25, 2.15, 1.7, '#54a391', 1); A.sign(m, 3.06, 2.5, 'EVERYBODY', '#7a5632');
    for (const [x, d, c] of [[.7, 1, GOLD], [8.3, -1, '#e0705a']]) { A.beam(x, 2.3, x - d * .1, 4.3, .07, BARK); A.part([[x - d * .1, 4.25], [x + d * .75, 4.05], [x - d * .08, 3.75]], c, { dots: 0 }); } return A;
  },
  /** Moss's: the stump of the second biggest tree there ever was, counted all the way in. */
  stumphut(Art) {
    const A = new Art(6.8, 6.4, 9), m = 3.4, b = '#8a6440'; A.part([[.4, 0], [6.4, 0], [5.5, .5], [5.15, 1.6], [5.3, 3], [1.5, 3], [1.65, 1.6], [1.3, .5]], b, { lo: .24, inside: (g) => { g.strokeStyle = '#5f4228'; g.lineWidth = .05; for (const x of [-1.5, -.95, .9, 1.45]) { g.beginPath(); g.moveTo(m + x * 1.35, 0); g.quadraticCurveTo(m + x * .9, 1.4, m + x * 1.05, 3); g.stroke(); } } });
    A.round(m, 3.02, 1.95, .52, '#e8c88e', { dots: 0, lo: .1, inside: (g) => { g.strokeStyle = '#b98a50'; g.lineWidth = .035; for (const r of [.25, .5, .72, .88]) { g.beginPath(); g.ellipse(m + .12, 3.02, 1.95 * r, .52 * r, 0, 0, 7); g.stroke(); } } }); door(A, m); pane(A, m - 1.2, 1.7, .27); pane(A, m + 1.2, 1.7, .27);
    A.beam(m - 1.05, 3.05, m - 1.05, 4.6, .1, BARK); A.beam(m + 1.05, 3.05, m + 1.05, 4.6, .1, BARK); A.part([[m - .75, 3.1], [m + .7, 3.1], [m + .7, 3.55], [m - .75, 3.55]], '#a8703f', { dots: 0 }); for (const [x, r] of [[-.5, .1], [-.2, -.12], [.3, .08]]) A.part([[m + x - .16, 3.55], [m + x + .16, 3.55 + r * .3], [m + x + .14, 3.95], [m + x - .17, 3.92]], '#fff6dc', { dots: 0, line: .025 }); leafroof(A, m, 4.5, 1.75, 1.05, '#8fae52', -1);
    A.beam(m + 1.6, 3.1, m + 1.85, 3.9, .07, BARK); A.beam(m + 1.45, 3.65, m + 2.45, 4.25, .22, '#c98f3a'); A.round(m + 2.45, 4.25, .15, .15, '#8fe0ee', { dots: 0, lo: 0, line: .03 }); // for looking at the tree
    A.box(.5, 0, .28, 3.4, '#f4e6bf', { dots: 0 }); for (let i = 1; i < 11; i++) A.beam(.52, i * .3, i % 5 ? .64 : .76, i * .3, .035, '#a03f3a'); A.sign(m, 2.3, 1.2, 'MOSS', '#7a5632'); return A;
  },
  /** The leaf house: a flower that hasn't opened yet. */
  budhouse(Art, { c = '#a688cc' } = {}) {
    const A = new Art(6, 7, 17), m = 3, d = A.dim(c), petal = (x, w, h, k, t) => A.part([[x - w * .55, .2], [x + w * .55, .2], [x + w, h * .3], [x + w * .8, h * .62], [x + t * .5, h], [x - w * .8, h * .62], [x - w, h * .3]], k, { lo: .16, dots: 0, inside: (g) => { g.strokeStyle = A.dim(k, 2); g.lineWidth = .04; for (const q of [-.5, 0, .5]) { g.beginPath(); g.moveTo(x + q * w, .2); g.quadraticCurveTo(x + q * w * 1.7, h * .45, x + t * .4, h); g.stroke(); } } });
    petal(m - 1.05, 1.15, 4.6, d, -.8); petal(m + 1.05, 1.15, 4.4, d, .9); petal(m, 1.75, 5.5, c, .35); for (const s of [-1, 1]) A.part([[m, .1], [m + s * 1.7, .1], [m + s * 2.55, .7], [m + s * 2.75, 1.7], [m + s * 1.8, 1.15], [m + s * .8, .8]], s < 0 ? '#5f9a4a' : '#4f8a45', { dots: 0 }); door(A, m, .56, 1.9, '#8a5a34'); pane(A, m, 3, .4); A.curl(m + .32, 5.3, .22, 1, GOLD, .08); return A;
  },
  /** The red camp: half of somebody's ship, the wrong way up, with the sail for a front porch. */
  redcamp(Art) {
    const A = new Art(8.6, 6.6, 23), m = 4.3, h = '#7a5238', r = '#c4483a'; A.beam(6.4, 1, 6.9, 6.1, .2, BARK); A.part([[6.88, 6], [8.3, 5.7], [7.6, 5.35], [8.1, 4.9], [6.8, 5.05]], r, { dots: 0 }); A.round(7.35, 5.45, .17, .17, '#fff3d6', { dots: 0, line: .02 });
    A.part([[.5, 0], [8, 0], [7.9, 1.4], [7, 2.7], [5.3, 3.6], [3.2, 3.7], [1.5, 2.9], [.6, 1.5]], h, { lo: .24, inside: (g) => { g.strokeStyle = '#4f3322'; g.lineWidth = .05; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(.3, i * .5 - .3); g.quadraticCurveTo(m, i * .85 - .2, 8.2, i * .5 - .3); g.stroke(); } } }); A.beam(1.35, 2.8, 5.4, 3.68, .26, '#9a6a44'); A.beam(5.3, 3.68, 7.1, 2.7, .26, '#9a6a44');
    A.part([[m - .95, 0], [m + .95, 0], [m + 1, 1.4], [m, 2.35], [m - 1, 1.4]], DARK, { dots: 0 }); for (const s of [-1, 1]) A.part([[m, 3.15], [m + s * .55, 2.95], [m + s * 1.7, 1.35], [m + s * 2.15, 0], [m + s * .95, 0], [m + s * .8, 1.3]], s < 0 ? r : A.dim(r), { dots: 0, inside: (g) => { g.fillStyle = '#f0dcb8'; for (const q of [.55, 1.35]) { g.beginPath(); g.moveTo(m, 3.3); g.lineTo(m + s * q, 0); g.lineTo(m + s * (q + .36), 0); g.fill(); } } });
    A.beam(m, 2.4, m, 3.5, .14, BARK); for (const [x, y] of [[1.7, .8], [6.9, .9]]) { A.round(x, y, .52, .52, r, { dots: 0 }); A.round(x, y, .17, .17, GOLD, { dots: 0 }); } A.beam(7.6, 0, 8.1, 2.1, .1, '#a9713f'); A.part([[8, 2], [8.24, 2], [8.2, 2.6]], '#c9d2de', { dots: 0 }); return A;
  },
  /** The way into the village: two trees that have been holding hands for a century. */
  rootgate(Art) {
    const A = new Art(8, 8.4, 19), b = '#7a5638'; for (const s of [-1, 1]) { const x = 4 + s * 2.4; A.part([[x - .8, 0], [x + .8, 0], [x + .42, 1.2], [x + .36 - s * .2, 3.4], [4 + s * 1.1, 5.4], [4, 6.1], [4, 5.4], [4 + s * .8, 4.8], [x - .36 - s * .3, 3.2], [x - .42, 1.2]].map(([a, c]) => [a, c]), s < 0 ? b : A.dim(b), { lo: .2, inside: A.boards(b, .5) }); A.curl(x + s * .75, .02, .24, s, b, .16); }
    for (const [x, y, r, c] of [[1.4, 5, .95, '#4c8a4a'], [6.6, 5.1, 1, '#3f7f45'], [2.6, 6.2, 1.05, '#5f9a4a'], [5.3, 6.4, 1.1, '#4c8a4a'], [4, 7, 1, '#6faa52']]) A.leaves(x, y, r, c, 8); A.beam(3.1, 5.2, 3.1, 4.7, .04, '#d8c69a'); A.beam(4.9, 5.2, 4.9, 4.7, .04, '#d8c69a'); A.sign(4, 4.15, 2.4, 'ROOTHOLM', '#7a5632'); for (const x of [2.35, 5.65]) { A.beam(x, 4.3, x, 3.75, .04, '#d8c69a'); A.round(x, 3.5, .24, .3, GLOW, { dots: 0, lo: 0 }); } return A;
  },
  /** The village fence. It was planted, so it's getting taller. */
  palisade(Art, { w = 8, n = 0 }) { const A = new Art(w, 3.6, n + 4), R = A.R; for (let x = .3, i = 0; x < w - .2; x += .44, i++) { const h = 1.7 + R() * .8, c = ['#8a6440', '#7a5638', '#94704a'][i % 3]; A.part([[x - .2, 0], [x + .2, 0], [x + .19, h], [x, h + .34], [x - .19, h]], c, { dots: 0 }); if (R() < .3) A.leaves(x + .1, h + .3, .3, '#6faa52', 5); } for (const y of [.7, 1.45]) A.stroke([[0, y], [w / 2, y - .12], [w, y]], '#d2b070', .09); return A; },
  /** A house on legs, a street back. h: how long its legs are. */
  stilthut(Art, { n = 0, h = 2 }) {
    const A = new Art(4.8, h + 4.6, n + 2, 72), m = 2.4, c = ['#c9a86a', '#b8965c', '#d6b88a', '#c08a66'][n % 4], roof = ['#4f8a4a', '#6a9a48', '#3f8a78', '#93a84a', '#8a6fae'][n % 5]; for (const x of [.95, 3.85]) A.beam(x, 0, x + (x < m ? .15 : -.15), h + .1, .17, BARK); A.beam(1, h * .3, 3.8, h * .75, .09, BARK); for (const x of [m - .22, m + .22]) A.beam(x, 0, x, h, .07, '#a9713f'); for (let y = .25; y < h; y += .35) A.beam(m - .22, y, m + .22, y, .06, '#c08a4c');
    A.box(.5, h, 3.8, .2, '#8a5a34', { dots: 0 }); A.part([[.95, h + .2], [3.85, h + .2], [3.95, h + 1.2], [3.8, h + 2.1], [1, h + 2.1], [.85, h + 1.2]], c, { inside: weave('#8f6a38') }); A.part([[m - .42, h + .2], [m + .42, h + .2], [m + .4, h + 1.2], [m, h + 1.6], [m - .4, h + 1.2]], '#5a3c28', { dots: 0 }); A.round(m + (n % 2 ? .98 : -.98), h + 1.2, .25, .25, GLOW, { dots: 0, lo: 0 }); leafroof(A, m, h + 2.05, 1.95, 1.3 + (n % 3) * .2, roof, n % 2 ? 1 : -1); return A;
  },
  /** A rope walk between two of them. */
  ropewalk(Art, { w = 4 }) { const A = new Art(w, 1.9, 6, 72), y = (x) => .5 + ((x / w - .5) * 2) ** 2 * .45; for (let x = .1; x < w - .1; x += .26) A.box(x, y(x), .2, .1, '#a9713f', { dots: 0, line: .03 }); for (const d of [0, .8]) A.stroke(Array.from({ length: 9 }, (_, i) => [i / 8 * w, y(i / 8 * w) + d + .06]), '#d2b070', .07); for (let x = .5; x < w; x += .75) A.beam(x, y(x) + .05, x, y(x) + .85, .04, '#d2b070'); return A; },
};
