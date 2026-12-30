// What's down the drains, and the kites that hang over every big island with a bell on.
// x goes right, y goes up from the ground, 1 is one unit in the world.
const GOLD = '#ffce4a', PIPE = '#7a7488', RUST = '#b8623f', DARK = '#1c1626', WATER = '#5fb4d8';
const ring = (A, x, y, r, c, w) => { const p = []; for (let i = 0; i <= 20; i++) p.push([x + Math.cos(i * .314) * r, y + Math.sin(i * .314) * r]); A.stroke(p, c, w); };

export const DRAINS = {
  /** The wheel that sends the water one way or the other, and a sign in case you'd forgotten which. */
  sluice(Art, { east = true }) {
    const A = new Art(4.4, 3.4, 5), m = 2.2, s = east ? 1 : -1; A.box(0, .35, 4.4, .5, PIPE, { dots: 0 }); for (const x of [.3, 3.8]) A.box(x, .24, .3, .72, A.dim(PIPE, -1), { dots: 0 }); A.part([[m - .32, .3], [m + .32, .3], [m + .22, 1.1], [m - .22, 1.1]], PIPE, { dots: 0 });
    ring(A, m, 1.05, .54, RUST, .16); for (let i = 0; i < 5; i++) { const a = i * 1.257 + (east ? .3 : .9); A.beam(m, 1.05, m + Math.cos(a) * .52, 1.05 + Math.sin(a) * .52, .1, RUST); } A.round(m, 1.05, .15, .15, GOLD, { dots: 0, line: .03 });
    A.part([[m - 1.25 * s, 1.78], [m + .7 * s, 1.78], [m + .7 * s, 1.62], [m + 1.3 * s, 2.02], [m + .7 * s, 2.42], [m + .7 * s, 2.26], [m - 1.25 * s, 2.26]], '#f4e6bf', { dots: 0 }); A.text(east ? 'CASTLE' : 'BATHS', m - .2 * s, 2.02, .32, '#fff3d2'); return A;
  },
  /** Where it all comes out. */
  outfall(Art, { flip = false }) {
    const A = new Art(3, 2.7, 6), s = flip ? -1 : 1, x = flip ? 3 : 0, q = (v) => x + s * v; A.part([[q(.85), 1.95], [q(1.25), 1.9], [q(1.75), 1.35], [q(2), .55], [q(2.45), .1], [q(.55), .1], [q(.8), .8]], WATER, { lo: 0, dots: 0, line: .04, inside: (g) => { g.strokeStyle = '#d8f4ff'; g.lineWidth = .07; for (const k of [0, .22, .44]) { g.beginPath(); g.moveTo(q(.9 + k * .5), 1.85); g.quadraticCurveTo(q(1.2 + k), 1.3, q(1.15 + k * 1.6), .2); g.stroke(); } } });
    A.part([[q(0), 1.05], [q(1.05), 1.05], [q(1.05), 2.3], [q(0), 2.3]], PIPE, { dots: 0 }); A.part([[q(.85), .95], [q(1.18), .95], [q(1.18), 2.4], [q(.85), 2.4]], A.dim(PIPE, -1.4), { dots: 0 }); for (const [v, r] of [[.75, .24], [1.3, .3], [1.9, .3], [2.45, .22]]) A.curl(q(v), .05, r, v > 1.4 ? s : -s, '#eafaff', .09); return A;
  },
  /** Where it all goes in. The gaps are too small for you. It's been tried. */
  grille(Art) { const A = new Art(1.6, 2, 7); A.round(.8, 1, .78, .9, A.dim(PIPE, -1), { dots: 0 }); A.round(.8, 1, .6, .72, DARK, { dots: 0 }); for (const x of [.42, .8, 1.18]) A.beam(x, .32, x, 1.68, .1, '#4a4458'); A.curl(.4, .2, .2, 1, '#eafaff', .07); A.curl(1, .15, .22, -1, '#eafaff', .07); return A; },
  /** Hot, wet, and going up. h: how far. */
  steamvent(Art, { h = 7 }) {
    const A = new Art(3, h, 8), t = h - .3;
    for (let y = .5, i = 0; y < t - .9; y += .5, i++) A.curl(1.5 + Math.sin(i * 2.1) * .8, y, .2 + (i % 3) * .1, i % 2 ? 1 : -1, i % 3 ? '#ffffff' : '#d4e4f4', .12, .02); A.box(.1, 0, 2.8, .3, '#4a4458', { dots: 0 }); for (let x = .3; x < 2.7; x += .4) A.box(x, .06, .2, .16, '#ff9a5c', { dots: 0, line: .02 }); return A;
  },
  /** A long pipe along a wall. */
  culvert(Art, { w = 8 }) { const A = new Art(w, .8, 3 + w); A.box(0, .16, w, .46, PIPE, { dots: 0 }); for (let x = .5; x < w; x += 2.3) { A.box(x, .06, .28, .66, A.dim(PIPE, -1), { dots: 0 }); A.round(x + .14, .39, .06, .06, GOLD, { dots: 0, line: .02 }); } return A; },
  /** Somebody lives here, and has put up a shelf. */
  drainden(Art) {
    const A = new Art(4.6, 2.9, 11), w = '#8a5a3c'; A.box(.3, 0, 1.5, .62, w, { dots: 0, inside: A.boards(w, .3) }); A.box(.2, .6, 1.7, .14, A.dim(w, -1), { dots: 0 }); A.round(.7, .9, .18, .16, '#f4e6bf', { dots: 0 }); A.box(1.2, .74, .16, .34, '#f4e6bf', { dots: 0, line: .03 }); A.part([[1.2, 1.1], [1.36, 1.1], [1.28, 1.38]], '#ffb44a', { dots: 0, line: .025 });
    A.box(2.2, 1.55, 2.1, .13, w, { dots: 0 }); for (const [x, h, c] of [[2.35, .5, '#c94f4f'], [2.62, .62, '#4f7f94'], [2.86, .46, GOLD], [3.1, .56, '#7a5aa8']]) A.box(x, 1.68, .22, h, c, { dots: 0, line: .03 }); for (const [x, c] of [[3.55, '#ffce4a'], [4, '#ffce4a']]) { A.round(x, 1.85, .2, .15, c, { dots: 0, line: .03 }); A.round(x + .12, 2.03, .11, .11, c, { dots: 0, line: .03 }); }
    A.part([[2.4, 0], [3.7, 0], [3.95, .9], [3.6, 1.25], [2.5, 1.25], [2.2, .9]], '#7a5aa8', { dots: 0 }); A.part([[2.05, 0], [2.5, 0], [2.5, .72], [2.05, .72]], '#8f6cc0', { dots: 0 }); A.part([[3.6, 0], [4.05, 0], [4.05, .72], [3.6, .72]], '#6a4a96', { dots: 0 }); return A;
  },
  /** The best bed in the city, if you don't mind the noise. */
  hammock(Art) { const A = new Art(4.4, 2.6, 12); A.stroke([[.1, 2.4], [.9, 1.5], [1.2, 1.25]], '#d8c69a', .07); A.stroke([[4.3, 2.4], [3.5, 1.5], [3.2, 1.25]], '#d8c69a', .07); A.part([[.85, 1.45], [1.6, 1.15], [2.8, 1.15], [3.55, 1.45], [3.1, .75], [2.2, .5], [1.3, .75]], '#c94f4f', { dots: 0, inside: (g) => { g.fillStyle = '#f4e6bf'; for (const x of [1.5, 2.3, 3.1]) g.fillRect(x, .3, .22, 1.4); } }); A.part([[1.05, 1.35], [1.75, 1.2], [1.85, 1.5], [1.2, 1.68]], '#fff8ea', { dots: 0 }); A.kit('barrel', 3.8, 0, .7); return A; },
  /** Everything anybody ever dropped down a drain, in order of size. */
  ducks(Art) { const A = new Art(2.8, 1.5, 13), w = '#8a5a3c'; A.box(.1, .5, 2.6, .13, w, { dots: 0 }); for (const x of [.3, 2.4]) A.box(x, 0, .14, .5, w, { dots: 0 }); for (const [x, k] of [[.5, .7], [1.15, 1], [2.05, 1.4]]) { const c = GOLD; A.round(x, .62 + k * .16, .24 * k, .17 * k, c, { dots: 0, line: .035 }); A.round(x + .15 * k, .62 + k * .4, .13 * k, .13 * k, c, { dots: 0, line: .035 }); A.part([[x + .26 * k, .62 + k * .42], [x + .42 * k, .62 + k * .37], [x + .26 * k, .62 + k * .33]], '#e8743a', { dots: 0, line: .025 }); } return A; },
  /** A kite with a bell on, and a string that nobody is holding. lit: it's been rung. sign: what's painted on it. */
  bellkite(Art, { lit = false, sign = '', n = 0 }) {
    const A = new Art(3, 5, 4 + n), m = 1.5, y = 3.4, c = lit ? '#fff0b8' : ['#8f7ac8', '#5fa8b0', '#d8785a'][n % 3], d = A.dim(c); A.stroke([[m, y - 1], [m + .25, y - 1.7], [m - .2, y - 2.4], [m + .1, y - 3.2]], '#f4e6bf', .05, .02); for (const [x, k, s] of [[m + .2, 1.65, 1], [m - .16, 2.25, -1], [m + .02, 2.85, 1]]) A.part([[x, y - k], [x + .3 * s, y - k + .16], [x + .3 * s, y - k - .16], [x - .3 * s, y - k + .13], [x - .3 * s, y - k - .13]], s > 0 ? '#e8743a' : GOLD, { dots: 0, line: .03 });
    A.part([[m, y + 1.15], [m + .92, y + .2], [m, y - 1.05]], d, { dots: 0 }); A.part([[m, y + 1.15], [m, y - 1.05], [m - .92, y + .2]], c, { dots: 0 }); A.beam(m, y + 1.1, m, y - 1, .06, '#6b4a30'); A.beam(m - .88, y + .2, m + .88, y + .2, .06, '#6b4a30');
    if (sign === 'sun') { A.round(m, y + .2, .3, .3, GOLD, { dots: 0 }); for (let i = 0; i < 8; i++) A.beam(m + Math.cos(i * .785) * .36, y + .2 + Math.sin(i * .785) * .36, m + Math.cos(i * .785) * .52, y + .2 + Math.sin(i * .785) * .52, .08, GOLD); } else if (sign === 'moon') A.part([[m + .12, y + .62], [m - .22, y + .48], [m - .34, y + .2], [m - .22, y - .08], [m + .12, y - .22], [m - .04, y + .02], [m - .08, y + .2], [m - .04, y + .4]], '#f4f0ff', { dots: 0 }); else if (sign === 'star') A.part(Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * .628, r = i % 2 ? .2 : .46; return [m + Math.cos(a) * r, y + .2 + Math.sin(a) * r]; }), '#fffbe8', { dots: 0 }); else A.curl(m, y - .1, .3, 1, lit ? '#e8743a' : GOLD, .1);
    A.part([[m - .15, y - .72], [m + .15, y - .72], [m + .22, y - 1.02], [m + .36, y - 1.24], [m - .36, y - 1.24], [m - .22, y - 1.02]], GOLD, { dots: 0 }); A.round(m, y - 1.3, .1, .1, '#8a5a34', { dots: 0, line: .03 }); if (lit) for (const s of [-1, 1]) for (const r of [.55, .78]) A.stroke([[m + s * r, y - .86], [m + s * (r + .1), y - 1.08], [m + s * r, y - 1.3]], '#ffffff', .06); return A;
  },
};
