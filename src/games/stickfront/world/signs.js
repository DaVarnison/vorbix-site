// What the opening is carried in on: an airship with a banner, a balloon with a sign, and a sheet of paper for two birds. And the Vorbix Studios logo, drawn again our way.
// Painted by the rules in docs/art-style.md.
import { Art, INK, shade } from './paint.js';

const GOLD = '#ffce4a', O = { dots: 0 }, hex = (x, y, r) => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 3; return [x + Math.cos(a) * r * 1.02, y + Math.sin(a) * r]; });
const done = (A) => A.contour(.045).canvas;
/** The Vorbix Studios logo without its name: a six-sided window on the night sky, two ribbons plaited into a V, and a small world in a glass ball. */
export function vorbix(dot = 96) {
  const A = new Art(6, 6.1, 5, dot), g = A.g, X = 3, Y = 3.05; A.part(hex(X, Y, 2.9), '#3a2c5c', O); A.part(hex(X, Y, 2.66), GOLD, { ...O, line: .035 }); A.part(hex(X, Y, 2.52), '#2c1f55', { ...O, line: .035, lo: 0 });
  g.save(); A.path(hex(X, Y, 2.5)); g.clip(); g.fillStyle = '#4b2f86'; for (const [x, y, r] of [[1.6, 4.3, 1], [2.4, 4.7, .9], [4.6, 2, 1.1], [3.8, 1.4, .8]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.fillStyle = '#fff4d2'; for (let i = 0; i < 34; i++) { g.beginPath(); g.arc(.6 + A.R() * 4.8, .5 + A.R() * 5, .018 + A.R() * .035, 0, 7); g.fill(); } g.fillStyle = '#6b5a94'; for (const [x, y, r] of [[.9, 1.5, .5], [1.5, 1.3, .42], [5.2, 1.7, .5], [4.7, 1.35, .4]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.restore();
  for (const d of [-1, 1]) for (const e of [-1, 1]) { A.curl(X + d * 1.5, Y + e * 1.62, .22, d, GOLD, .07, .025); A.stroke([[X + d * .35, Y + e * 2.24], [X + d * .9, Y + e * 1.96], [X + d * 1.4, Y + e * 1.84]], GOLD, .06, .02); }
  const teal = '#35b5a8', plum = '#8a5cc9', rib = (p, c) => A.part(p, c, { dots: 0, lo: .22, hi: .12 }); // each ribbon folds over at the top and runs down to the point
  rib([[.62, 3.9], [.8, 4.45], [1.5, 4.55], [1.3, 3.95]], shade(teal, -.2)); rib([[5.38, 3.9], [5.2, 4.45], [4.5, 4.55], [4.7, 3.95]], shade(teal, -.2)); rib([[4.5, 4.56], [5.28, 4.5], [3.55, 1.02], [3.05, .8], [2.62, 1.1]], plum); rib([[1.5, 4.56], [2.16, 4.5], [3.75, 1.2], [3.3, .84], [2.78, .9]], teal); rib([[.72, 4.5], [1.48, 4.56], [3.02, 1.24], [3.1, .8], [2.6, .78], [2.3, 1]], plum); rib([[1.86, 2.52], [2.3, 2.88], [3.2, 2.72], [4.1, 3.1], [4.34, 3.6], [4.42, 2.98], [3.9, 2.42], [3, 2.2], [2.24, 2.3], [1.98, 2.06]], plum);
  A.round(3, 3.78, .78, .78, '#9fdcf2', { ...O, lo: .1 }); A.part([[2.4, 3.56], [3.6, 3.56], [3.4, 3.3], [3.08, 3.06], [2.7, 3.24]], '#7a5a42', { ...O, line: .03 }); A.part([[2.34, 3.62], [3.66, 3.62], [3.56, 3.5], [2.44, 3.5]], '#86a83f', { ...O, line: .03 }); A.beam(3, 3.6, 3, 3.95, .1, '#6b4a30'); A.leaves(3, 4.12, .3, '#5f9a4a', 6); for (const [x, s] of [[2.58, .3], [3.42, .34]]) A.part([[x - .09, 3.62], [x + .09, 3.62], [x, 3.62 + s]], '#b08af0', { ...O, line: .025 }); A.stroke([[2.42, 4], [2.56, 4.28], [2.8, 4.44]], '#ffffff', .07, 0);
  for (const [x, y] of hex(X, Y, 2.78)) A.part([[x, y + .2], [x + .15, y], [x, y - .2], [x - .15, y]], '#8ff0ff', O); return done(A);
}
/** An airship, seen from the side. Long ropes hang from it. */
export function towShip(dot = 90) {
  const A = new Art(9, 5.4, 9, dot), c = '#7a68c9', wood = '#8a5a34'; for (const x of [2.7, 6.1]) A.stroke([[x, 1.2], [x + .03, .6], [x, 0]], '#b98a4a', .1, .035); for (const [a, b] of [[2.6, 3.1], [4.3, 4.3], [6.4, 5.8]]) A.stroke([[a, 2.5], [b, 1.5]], '#7a6650', .07, .025);
  A.part([[1.7, 3.7], [.2, 5.1], [.12, 3.9], [.5, 3.3], [.1, 2.5], [.3, 1.6], [1.8, 2.8]], '#4f3f9a', O); A.part([[.8, 3.3], [1.6, 4.2], [3, 4.9], [4.8, 5.1], [6.6, 4.75], [7.9, 4], [8.6, 3.25], [7.8, 2.6], [6.4, 2.1], [4.6, 1.95], [2.8, 2.15], [1.5, 2.7]], c, { ...O, inside: (g) => { g.fillStyle = '#fff6e2'; for (const x of [2.5, 4.5, 6.5]) { g.beginPath(); g.ellipse(x, 3.5, .42, 2, 0, 0, 7); g.fill(); } } });
  A.part([[2.1, 1.42], [3, 1.2], [5.8, 1.2], [6.9, 1.6], [6.3, .55], [5.6, .28], [3.2, .28], [2.4, .6]], wood, { inside: A.boards(wood, .26) }); A.stroke([[2.1, 1.38], [3, 1.18], [5.8, 1.18], [6.9, 1.56]], GOLD, .1, .03); for (const x of [3.2, 4.1, 5]) A.round(x, .78, .15, .15, '#ffdf86', O); A.curl(5.5, 3.55, .42, 1, GOLD, .11, .03); return done(A);
}
/** A length of cloth on a pole, with a fringe. */
export function banner(dot = 80) {
  const A = new Art(6.2, 7.6, 6, dot), p = [[.5, 7.1], [5.7, 7.1], [5.62, 4], [5.74, 1]]; for (let i = 0; i <= 6; i++) { const x = 5.74 - i * .88; p.push([x - .2, i % 2 ? .95 : .42], [x - .44, i % 2 ? .6 : .8]); } p.push([.5, .9], [.6, 4]); A.part(p, '#3b2f78', { dots: .25, lo: .2 }); A.stroke([[.82, 6.9], [.86, 4], [.78, 1.3]], GOLD, .08, 0); A.stroke([[5.38, 6.9], [5.32, 4], [5.42, 1.3]], GOLD, .08, 0); A.beam(.15, 7.15, 6.05, 7.15, .24, '#8a5a34'); for (const x of [.15, 6.05]) A.round(x, 7.15, .15, .2, GOLD, O); return done(A);
}
/** A patched balloon with a basket, and a wooden sign on two chains underneath. */
export function balloon(dot = 84) {
  const A = new Art(8, 9.6, 8, dot), cols = ['#e07a4a', '#fff1d8', '#e07a4a', '#fff1d8', '#e07a4a'], m = 4, top = 9.3; for (let i = 0; i < 5; i++) { const at = (k) => [[m + k * .28, 5.3], [m + k * 1, 6.1], [m + k * 1.9, 7.3], [m + k * 1.7, 8.5], [m + k * .9, 9.15], [m, top]], a = -1 + i * .4, b = a + .4; A.part([...at(a), ...at(b).reverse().slice(1)], cols[i], { ...O, lo: i > 2 ? .24 : .08 }); } A.curl(4, 7.6, .46, 1, '#b8473c', .12, 0);
  for (const d of [-1, 1]) A.stroke([[m + d * .28, 5.3], [m + d * .5, 4.5]], '#7a6650', .07, .025); A.part([[3.4, 4.5], [4.6, 4.5], [4.44, 3.8], [3.56, 3.8]], '#a8743f', { inside: A.boards('#a8743f', .18) }); A.beam(3.3, 4.5, 4.7, 4.5, .14, '#74502f'); for (const d of [-1, 1]) A.stroke([[m + d * .4, 3.84], [m + d * 1.9, 3.2]], '#5f5a6e', .09, .03);
  const w = '#a9713f'; A.part([[.35, 3.3], [4, 3.2], [7.62, 3.34], [7.72, 1.9], [7.58, .4], [4, .5], [.42, .36], [.28, 1.8]], w, { inside: A.boards(w, .74), lo: .2 }); for (const [x, y] of [[.7, 2.95], [7.3, 2.95], [.7, .75], [7.3, .75]]) A.round(x, y, .1, .1, GOLD, { ...O, line: .03 }); return done(A);
}
/** A sheet of paper that has been rolled up, and wants to be again. */
export function noteSheet(dot = 84) {
  const A = new Art(10, 5.2, 7, dot), c = '#fbeecb'; A.part([[.5, 4.5], [3, 4.62], [7, 4.5], [9.5, 4.62], [9.4, 2.6], [9.56, .7], [7, .56], [3.2, .7], [.46, .58], [.6, 2.6]], c, { dots: .35, lo: .16 }); for (const y of [4.56, .62]) { A.part([[.24, y - .26], [9.76, y - .2], [9.8, y + .2], [.2, y + .26]], shade(c, -.1), O); for (const x of [.24, 9.76]) A.curl(x, y, .17, 1, INK, .05, 0); } return done(A);
}
