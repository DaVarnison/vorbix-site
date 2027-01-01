// The badges at the front of each chapter, and the long ribbon under its name. Painted by the rules in docs/art-style.md. Six units square, with y going up.
import { Art, INK, shade } from './paint.js';

const GOLD = '#ffce4a', O = { dots: 0 }, ring = (x, y, r, n = 24, q = 0) => Array.from({ length: n }, (_, i) => { const a = q + i / n * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
/** A bit of cloud to stand on. */
const puff = (A, x, y, w, c = '#fffaf0') => { const p = [[x - w / 2, y]]; for (let i = 0; i <= 12; i++) { const q = i / 12, n = Math.abs(Math.sin(q * Math.PI * 3.2 + .4)); p.push([x - w / 2 + w * q, y + .22 + n * .34 * Math.sin(q * Math.PI) + Math.sin(q * Math.PI) * .2]); } p.push([x + w / 2, y], [x + w * .3, y - .2], [x - w * .28, y - .24]); A.part(p, c, O); A.curl(x - w * .16, y + .24, .2, 1, '#c9b6e6', .07, 0); A.curl(x + w * .22, y + .18, .16, -1, '#c9b6e6', .06, 0); };
/** A cut stone. */
const gem = (A, x, y, r, c, turn = 0) => { const p = (pts) => pts.map(([u, v]) => [x + (u * Math.cos(turn) - v * Math.sin(turn)) * r, y + (u * Math.sin(turn) + v * Math.cos(turn)) * r]); A.part(p([[0, 1.25], [.72, .42], [.5, -.9], [0, -1.3], [-.55, -.85], [-.7, .45]]), c, O); A.part(p([[0, 1.1], [.14, .2], [0, -1.1], [-.5, -.75], [-.6, .4]]), shade(c, .3), { ...O, line: 0, lo: 0 }); };

export const EMBLEMS = {
  /** A town on a cloud, with the sun coming up behind it and a road that curls out of the gate. */
  highcrown(A) {
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + .1, k = i % 2 ? 2.35 : 2.8; A.part([[3 + Math.cos(a - .09) * 1.9, 3.3 + Math.sin(a - .09) * 1.9], [3 + Math.cos(a) * k, 3.3 + Math.sin(a) * k], [3 + Math.cos(a + .09) * 1.9, 3.3 + Math.sin(a + .09) * 1.9]], i % 2 ? '#ffdf86' : GOLD, O); } A.round(3, 3.3, 2.1, 2.1, '#ffe9ad', O); A.round(3, 3.3, 1.78, 1.78, '#8fd8fb', { ...O, line: .03 });
    const s = '#d8cfc4'; A.box(1.5, 1.7, 3, 1.5, s, { inside: A.stones(s, .28, .5) }); for (const [x, h, w] of [[1.25, 2.2, .7], [4.05, 2.2, .7], [2.55, 2.9, .9]]) { A.box(x, 1.7, w, h, s, { inside: A.stones(s, .28, .46) }); A.part([[x - .16, 1.68 + h], [x + w + .16, 1.68 + h], [x + w / 2 + .05, 1.7 + h + w * 1.15]], '#8b7bff', O); A.box(x + w / 2 - .09, 1.5 + h * .76, .18, .34, '#ffdf86', { ...O, line: .03 }); }
    A.part([[2.62, 1.7], [3.38, 1.7], [3.36, 2.36], [3, 2.68], [2.64, 2.36]], '#4a3142', O); puff(A, 3, 1.18, 4.9); A.part([[2.66, 1.74], [3.34, 1.74], [3.5, 1.3], [4.3, .92], [3.9, .36], [2.4, .2], [2.5, .5], [3.3, .7], [3.3, .9], [2.7, 1.2]], '#e6c48c', O);
  },
  /** The tree, with four stones in it. Three are up, and one isn't. */
  rootholm(A) {
    A.round(3, 3.3, 2.5, 2.5, '#3f7a55', O); A.round(3, 3.3, 2.2, 2.2, '#bfe0b0', { ...O, line: .03 }); const b = '#8a5f3c';
    for (const [x, y, r] of [[1.55, 4.3, .95], [4.5, 4.35, .95], [3, 5, 1.05]]) A.leaves(x, y, r, '#5f9a4a', 8);
    A.part([[2.5, 1.2], [3.5, 1.2], [3.42, 2.7], [4.5, 3.95], [4.22, 4.12], [3.24, 3.3], [3.2, 4.6], [2.86, 4.6], [2.78, 3.3], [1.8, 4.1], [1.5, 3.92], [2.6, 2.7]], b, { inside: A.boards(b, .32) }); for (const [x, d] of [[2.5, -1], [3.5, 1]]) A.part([[x, 1.5], [x + d * .8, 1.02], [x + d * 1.7, .9], [x + d * 1.5, .66], [x + d * .6, .7], [x - d * .2, 1]], b, O);
    for (const [x, y] of [[1.55, 4.4], [3, 5.2], [4.5, 4.45]]) gem(A, x, y, .46, '#5fd6ff'); gem(A, 4.75, 1.5, .5, '#8a86a6', -.6); for (const [x, y, l] of [[4.5, 2.5, .6], [4.95, 2.6, .9], [5.3, 2.3, .55]]) A.stroke([[x, y], [x + .04, y + l / 2], [x, y + l]], '#fff4d2', .07, .025); A.curl(3, 2.2, .26, 1, GOLD, .08, .025);
  },
  /** A pyramid with an eye in it. The eye is shut. */
  sunspire(A) {
    A.part([[3, 5.9], [5.3, 4.7], [5.6, 2.3], [3.9, .5], [2.1, .5], [.4, 2.3], [.7, 4.7]], '#3f5fb0', O); A.part([[3, 5.6], [5.05, 4.55], [5.3, 2.4], [3.8, .78], [2.2, .78], [.7, 2.4], [.95, 4.55]], '#26336e', { ...O, line: .03 }); for (const [x, y, r] of [[1.5, 4.5, .09], [4.6, 4.2, .11], [4.2, 4.9, .07], [1.3, 3.5, .07], [2.1, 5, .08], [4.9, 3.3, .07]]) A.round(x, y, r, r, '#fff4d2', { ...O, line: 0 });
    const c = '#eec27a'; A.part([[.7, 1.2], [5.3, 1.2], [3, 4.95]], c, { inside: A.stones(c, .44, .9) }); A.part([[3, 1.2], [5.3, 1.2], [3, 4.95]], shade(c, -.16), { ...O, line: 0 }); A.part([[2.42, 4], [3.58, 4], [3, 4.95]], GOLD, O);
    A.part([[1.95, 2.45], [2.5, 2.9], [3, 3.02], [3.5, 2.9], [4.05, 2.45], [3.5, 2.12], [3, 2.02], [2.5, 2.12]], '#fff4d2', O); A.stroke([[1.95, 2.46], [2.5, 2.2], [3, 2.1], [3.5, 2.2], [4.05, 2.46]], INK, .11, 0); for (const [x, d] of [[2.3, -.16], [2.75, -.06], [3.25, .06], [3.7, .16]]) A.stroke([[x, 2.22], [x + d, 1.9]], INK, .08, 0); A.stroke([[4, 2.3], [4.2, 1.9], [4, 1.6]], '#3f5fb0', .12, .03);
    for (const [x, y, r] of [[4.35, 3.7, .2], [4.8, 4.25, .27]]) A.stroke([[x - r, y + r], [x + r, y + r], [x - r, y - r], [x + r, y - r]], '#fff4d2', .08, .03);
  },
  /** A compass that has made its mind up. It's hanging at a slant, and the glass is cracked. */
  lostisle(A) {
    const g = A.g; g.save(); g.translate(3, 2.95); g.rotate(-.2); g.translate(-3, -2.95); A.round(3, 5.55, .38, .38, '#c9973f', O); A.round(3, 5.55, .17, .17, '#3a2c52', { ...O, line: .03 }); A.round(3, 2.95, 2.4, 2.4, '#c9973f', O); A.round(3, 2.95, 1.98, 1.98, '#efe6d2', { ...O, line: .035 });
    for (const [x, y] of ring(3, 2.95, 1.72, 16)) A.round(x, y, .05, .05, INK, { ...O, line: 0 }); A.part([[3, 4.5], [3.24, 3.2], [3, 2.95], [2.76, 3.2]], '#b9aecb', { ...O, line: .03 }); A.part([[3, 1.4], [3.24, 2.7], [3, 2.95], [2.76, 2.7]], '#b9aecb', { ...O, line: .03 });
    A.part([[1.05, 2.95], [2.9, 3.36], [3.2, 2.95], [2.9, 2.54]], '#c9443a', O); A.part([[4.5, 2.95], [3.1, 3.24], [2.95, 2.95], [3.1, 2.66]], '#3b4a78', O); A.round(3, 2.95, .2, .2, GOLD, O); A.stroke([[4.3, 4.35], [3.9, 3.9], [4.1, 3.6], [3.7, 3.4]], '#8f86a8', .05, 0); A.stroke([[3.9, 3.9], [3.5, 4.1]], '#8f86a8', .05, 0); g.restore();
    A.text('W', .62, 3.72, .62, '#ffdf86'); puff(A, 1.5, .62, 2.4, '#b6a6d6'); puff(A, 4.7, .5, 1.9, '#8f7fb8');
  },
  /** A round shield with a fist on it, and a horn of something hot on each side. */
  emberfell(A) {
    for (const d of [-1, 1]) { const q = (p) => p.map(([x, y]) => [3 + d * x, y]); A.part(q([[1.5, 1], [2.1, 1.5], [2.6, 2.6], [2.62, 4], [2.3, 4.6], [1.5, 4.5], [1.7, 3.6], [1.5, 2.4]]), '#efe0bd', O); A.part(q([[1.42, 4.3], [2.42, 4.42], [2.36, 4.82], [1.4, 4.68]]), GOLD, O); A.part(q([[1.5, 4.66], [2.3, 4.78], [2.2, 5.1], [1.9, 5.02], [1.7, 5.2], [1.5, 5]]), '#fffaf0', O); }
    A.round(3, 2.95, 2.1, 2.1, '#6d6875', O); const c = '#b8473c'; A.round(3, 2.95, 1.8, 1.8, c, { ...O, inside: A.boards(c, .5) }); for (const s of [0, 1]) { const a = s * Math.PI; A.part([[3, 2.95], ...ring(3, 2.95, 1.74, 40).filter((_, i) => i / 40 * Math.PI * 2 >= a && i / 40 * Math.PI * 2 <= a + Math.PI / 2)], '#f0dcb4', { ...O, line: .03 }); } for (const [x, y] of ring(3, 2.95, 1.95, 10, .3)) A.round(x, y, .1, .1, GOLD, { ...O, line: .03 });
    const k = '#f0bd90'; A.box(2.5, 1.3, 1, .9, '#7a5632', O); A.part([[2.3, 2.1], [3.7, 2.1], [3.95, 2.7], [3.9, 3.7], [3.5, 3.98], [2.5, 3.98], [2.1, 3.6], [2.05, 2.7]], k, O); for (const x of [2.55, 3, 3.45]) A.stroke([[x, 3.92], [x + .02, 3.3]], INK, .07, 0); A.part([[2.1, 2.55], [3.2, 2.5], [3.5, 2.8], [3.2, 3.16], [2.2, 3.18]], shade(k, .08), O);
  },
};
/** The badge for one chapter. */
export function emblem(k, dot = 96) { const A = new Art(6, 6.2, 5, dot); EMBLEMS[k](A); return A.contour(.05).canvas; }
/** A ribbon with swallow tails, for the number. */
export function ribbon(c, dot = 90) { const A = new Art(6, 1.5, 4, dot); for (const d of [-1, 1]) A.part([[3 + d * 1.9, .3], [3 + d * 2.9, .2], [3 + d * 2.6, .66], [3 + d * 2.92, 1.06], [3 + d * 1.9, 1.06]], shade(c, -.22), O); A.part([[.75, .42], [2, .5], [4, .5], [5.25, .42], [5.3, 1.24], [4, 1.34], [2, 1.34], [.7, 1.24]], c, { dots: .2, lo: .2 }); A.stroke([[.95, .58], [2, .64], [4, .64], [5.05, .58]], GOLD, .045, 0); A.stroke([[.95, 1.1], [2, 1.19], [4, 1.19], [5.05, 1.1]], GOLD, .045, 0); return A.contour(.04).canvas; }
