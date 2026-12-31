// The Guild's job boards. The one on the wall and the one you read are the same drawing, so they always match.
// Every island builds its own: oak and slates in Highcrown, living bark in Rootholm, painted sandstone in Sandspire, and dark timber under turf in Emberfell.
import { DOT, Art, mix, shade } from './paint.js';

const O = { dots: 0, line: .035 }, GOLD = '#ffce4a';
/** wood: the boards. frame: what goes round them. tag: the carved tags the jobs hang on. ribbon: what a job you can't have yet is tied up with. */
export const BOARDS = {
  highcrown: { wood: '#a8713f', frame: '#74482c', tag: '#c08a4e', ribbon: '#6d63a8' },
  rootholm: { wood: '#94713f', frame: '#5f4a30', tag: '#b28a52', ribbon: '#2f7a72' },
  sunspire: { wood: '#cf9f5f', frame: '#e8c98e', tag: '#b8793f', ribbon: '#3f6fb0' },
  emberfell: { wood: '#7a5a48', frame: '#4a3634', tag: '#a5764a', ribbon: '#b0483a' },
};
export const boardOf = (isle) => (BOARDS[isle] ? isle : 'highcrown');

const nail = (A, x, y, k = 1) => { A.round(x, y, .07 * k, .07 * k, '#8d95a8', { ...O, line: .03 * k }); A.round(x - .018 * k, y + .02 * k, .022 * k, .022 * k, '#eef2fa', { dots: 0, line: 0, lo: 0, hi: 0 }); };
const flame = (A, x, y, r) => { A.part([[x - r * .55, y - r * .7], [x + r * .55, y - r * .7], [x + r * .62, y], [x + r * .1, y + r * .95], [x - .1 * r, y + r * .35], [x - r * .5, y + r * .5], [x - r * .65, y]], '#f0803c', O); A.part([[x - r * .25, y - r * .6], [x + r * .25, y - r * .6], [x + r * .2, y - r * .1], [x, y + r * .3], [x - r * .28, y - r * .1]], '#ffe08a', { ...O, line: 0 }); };
/** What is carved over the top, in the middle. */
const crest = {
  highcrown: (A, x, y, r) => { A.round(x, y, r, r, GOLD, O); A.round(x, y, r * .76, r * .76, '#5a4c96', O); A.curl(x - r * .24, y - r * .3, r * .34, -1, '#fdfaf2', r * .16, r * .05); A.curl(x + r * .24, y - r * .3, r * .34, 1, '#8fdcf2', r * .16, r * .05); },
  rootholm: (A, x, y, r) => { A.leaves(x, y, r * 1.1, '#6fae5c', 9); A.round(x, y, r * .62, r * .62, '#d8b878', O); A.curl(x, y - r * .34, r * .34, 1, '#5f4a30', r * .13, 0); },
  sunspire: (A, x, y, r) => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; A.part([[x + Math.cos(a - .17) * r * .7, y + Math.sin(a - .17) * r * .7], [x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25], [x + Math.cos(a + .17) * r * .7, y + Math.sin(a + .17) * r * .7]], '#f0a53a', O); } A.round(x, y, r * .78, r * .78, GOLD, O); A.curl(x, y - r * .42, r * .42, 1, '#b9702a', r * .15, 0); },
  emberfell: (A, x, y, r) => { A.part([[x - r, y - r * .5], [x, y - r * 1.1], [x + r, y - r * .5], [x + r, y + r * .6], [x, y + r * 1.15], [x - r, y + r * .6]], '#8a93a5', O); flame(A, x, y, r * .72); },
};
/** What keeps the weather off, along the top. x0, x1: the ends. y: where it sits. t: how tall. */
const roof = {
  highcrown: (A, x0, x1, y, t) => { const c = '#6d63a8'; A.part([[x0 - t * .45, y], [x1 + t * .45, y], [x1 - t * .1, y + t], [x0 + t * .1, y + t]], c, { inside: A.tiles(c, t * .3, t * .45), dots: 0 }); A.box(x0 - t * .02, y + t * .94, x1 - x0 + t * .04, t * .16, GOLD, O); },
  rootholm: (A, x0, x1, y, t) => { const n = Math.max(5, Math.round((x1 - x0) / (t * .8))); A.part([[x0 - t * .2, y], [x1 + t * .2, y], [x1, y + t * .5], [x0, y + t * .5]], '#4f7f45', O); for (let i = 0; i <= n; i++) A.leaves(x0 + (x1 - x0) * i / n, y + t * (.34 + (i % 2) * .14), t * .52, ['#5b9a5a', '#74b25c', '#4f8f56'][i % 3], 7); },
  sunspire: (A, x0, x1, y, t) => { A.box(x0 - t * .1, y + t * .72, x1 - x0 + t * .2, t * .24, '#e8c98e', O); const e = Math.round((x1 - x0) / .46) * .0225 - t * .15; A.awning(x0 + e, y + t * .76, x1 - x0 - e * 2, '#3f7fc4', '#fff3d6', t * .72); },
  emberfell: (A, x0, x1, y, t) => { for (const [x, s] of [[x0, -1], [x1, 1]]) { A.beam(x - s * t * .7, y - t * .3, x + s * t * .3, y + t * 1.02, t * .2, '#4a3634'); A.curl(x + s * t * .32, y + t * .84, t * .2, s, GOLD, t * .09, .02); } const top = [], n = 14; for (let i = 0; i <= n; i++) top.push([x1 - (x1 - x0) * i / n, y + t * (.72 + (i % 2) * .16)]); A.part([[x0 - t * .3, y], [x1 + t * .3, y], ...top], '#6f8f4e', { dots: 1 }); const s = []; for (let i = 0; i <= n; i++) s.push([x0 + (x1 - x0) * i / n, y + t * (.62 - (i % 3) * .12)]); A.part([...s, ...top], '#f2f8ff', O); },
};
/** Round the outside. */
const frame = {
  highcrown: (A, x, y, w, h, t, c) => { for (const q of [y, y + h - t]) A.box(x - t * .3, q, w + t * .6, t, c, O); for (const q of [x, x + w - t]) A.box(q, y, t, h, c, O); for (const [p, q] of [[x + t / 2, y + t / 2], [x + w - t / 2, y + t / 2], [x + t / 2, y + h - t / 2], [x + w - t / 2, y + h - t / 2]]) { A.round(p, q, t * .5, t * .5, GOLD, O); A.round(p, q, t * .18, t * .18, '#a8740f', { ...O, line: 0 }); } },
  rootholm: (A, x, y, w, h, t, c) => { const wob = (x0, y0, x1, y1) => { const p = [], n = 9; for (let i = 0; i <= n; i++) { const k = i / n, d = Math.sin(i * 2.1 + x0) * t * .2; p.push([x0 + (x1 - x0) * k + (y0 === y1 ? 0 : d), y0 + (y1 - y0) * k + (y0 === y1 ? d : 0)]); } A.stroke(p, c, t * 1.05, .04); A.stroke(p.map(([a, b]) => [a - t * .16, b + t * .16]), shade(c, .28), t * .16, 0); }; wob(x, y + t / 2, x + w, y + t / 2); wob(x + t / 2, y - t * .2, x + t / 2, y + h); wob(x + w - t / 2, y - t * .2, x + w - t / 2, y + h); for (const [p, q, r] of [[x + t * .4, y + h * .32, .8], [x + w - t * .3, y + h * .6, .9], [x + w * .9, y + t * .5, .7]]) A.leaves(p, q, t * r, '#74b25c', 5); for (const [p, k] of [[x + w * .1, 1], [x + w * .145, .7]]) { A.box(p - t * .12 * k, y + t * .8, t * .24 * k, t * .5 * k, '#fff0dc', O); A.part([[p - t * .5 * k, y + t * (.8 + .45 * k)], [p + t * .5 * k, y + t * (.8 + .45 * k)], [p + t * .3 * k, y + t * (.8 + .85 * k)], [p - t * .3 * k, y + t * (.8 + .85 * k)]], '#d8543f', O); } },
  sunspire: (A, x, y, w, h, t, c) => { const band = (g, x0, y0, w0, h0) => { const flat = w0 > h0, n = Math.round((flat ? w0 : h0) / (t * .8)); for (let i = 0; i < n; i++) { g.fillStyle = ['#c9523f', '#3f7fc4', '#4f9a7a'][i % 3]; g.beginPath(); if (flat) { const q = x0 + (i + .5) * w0 / n; g.moveTo(q - t * .24, y0 + h0 * .25); g.lineTo(q + t * .24, y0 + h0 * .25); g.lineTo(q, y0 + h0 * .75); } else { const q = y0 + (i + .5) * h0 / n; g.moveTo(x0 + w0 * .25, q - t * .24); g.lineTo(x0 + w0 * .25, q + t * .24); g.lineTo(x0 + w0 * .75, q); } g.fill(); } }; for (const q of [x, x + w - t]) A.box(q, y, t, h, c, { ...O, inside: band }); for (const q of [y, y + h - t]) A.box(x - t * .25, q, w + t * .5, t, c, { ...O, inside: band }); },
  emberfell: (A, x, y, w, h, t, c) => { for (const q of [x, x + w - t]) A.box(q, y - t * .3, t, h + t * .3, c, O); for (const q of [y, y + h - t]) A.box(x - t * .5, q, w + t, t, shade(c, .08), O); const g = A.g; for (const s of [0, 1]) for (let i = 0, n = Math.floor(h / (t * 1.3)); i < n; i++) { const X = x + (s ? w - t * .5 : t * .5), Y = y + t * 1.5 + i * (h - t * 2.6) / n; g.strokeStyle = '#e0a052'; g.lineWidth = t * .1; g.lineCap = 'round'; g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y + t * .7); g.moveTo(X, Y + t * .5); g.lineTo(X + (i % 2 ? -1 : 1) * t * .24, Y + t * .3); if (i % 3) { g.moveTo(X, Y + t * .7); g.lineTo(X + (i % 2 ? -1 : 1) * t * .24, Y + t * .5); } g.stroke(); } for (const q of [x + t / 2, x + w - t / 2]) for (const p of [y + t / 2, y + h - t / 2]) nail(A, q, p, t * 3.4); },
};
/** A carved tag, hanging off a nail by a bit of string, with the job's paper on it. x: its middle. y: its foot. */
export function tag(A, x, y, w, h, color, { paper = '#fff3d6', k = 1, tilt = 0, plain } = {}) {
  const g = A.g; g.save(); g.translate(x, y + h); g.rotate(tilt); g.translate(-x, -y - h); const b = h * .86, l = x - w / 2, r = x + w / 2, c = Math.min(w, h) * .09;
  A.stroke([[x - w * .2, y + b * .97], [x, y + h - .05 * k], [x + w * .2, y + b * .97]], '#e8d3a0', .045 * k, .02 * k);
  const pts = [[l + c, y], [r - c, y], [r, y + c], [r, y + b * .84], [r - c, y + b * .9], [x + w * .24, y + b * .92], [x + w * .12, y + b], [x - w * .12, y + b], [x - w * .24, y + b * .92], [l + c, y + b * .9], [l, y + b * .84], [l, y + c]];
  A.part(pts, color, { line: .045 * k, dots: 0, lo: .2, inside: plain ? undefined : (q) => { q.strokeStyle = shade(color, -.26); q.lineWidth = .022 * k; for (let i = 1; i < 9; i++) { const Y = y + b * i / 9; q.beginPath(); q.moveTo(l, Y); q.quadraticCurveTo(x, Y + (i % 2 ? .05 : -.04) * k, r, Y + .02 * k); q.stroke(); } } });
  if (!plain) { for (const s of [-1, 1]) A.curl(x + s * w * .3, y + b * .855 - w * .035, w * .038, s, shade(color, -.4), .026 * k, 0); A.round(x, y + b * .945, w * .026, w * .026, '#4a2c1c', { ...O, line: 0, lo: 0, hi: 0 }); }
  const m = w * .075, p0 = y + b * .07, p1 = y + b * .835; A.part([[l + m, p0 + .02 * k], [l + w * .4, p0 - .015 * k], [r - m * 2, p0], [r - m, p0 + m], [r - m * .9, p1], [x, p1 + .02 * k], [l + m * 1.1, p1 - .01 * k]], paper, { line: .028 * k, dots: 0, lo: .05 }); A.part([[r - m * 2, p0], [r - m, p0 + m], [r - m * 2, p0 + m]], shade(paper, -.18), { line: .02 * k, dots: 0, lo: 0, hi: 0 }); g.restore();
}
/**
 * The whole board, on any drawing. x: its middle. y: the foot of the boards. w, h: the boards. t: how thick the frame is.
 * legs: how far down its posts go. chains: how far up it hangs from. full: with jobs on it already.
 */
export function jobBoard(A, x, y, { isle, w, h, t = .22, legs = 0, chains = 0, full = true, top = t * 2.6 }) {
  isle = boardOf(isle); const S = BOARDS[isle], l = x - w / 2, r = x + w / 2, g = A.g;
  for (const q of [l + t * .5, r - t * .5]) { if (legs) { A.beam(q, y - legs, q, y + h * .5, t * 1.05, S.frame); if (isle === 'highcrown') A.beam(q, y - .08, x + (q - x) * .72, y - .08, t * .5, S.frame); } for (let u = 0; u < chains; u += .16) A.round(q + (q < x ? t : -t), y + h + u, .035, .09, '#8d95a8', { ...O, line: .025 }); }
  A.box(l, y, w, h, S.wood, { dots: .4, lo: 0, inside: isle === 'sunspire' ? A.boards(S.wood, t * 1.8) : A.boards(S.wood, t * 2.1) }); g.fillStyle = 'rgba(66,34,118,.2)'; g.fillRect(l + t, y + h - t * 1.9, w - t * 2, t);
  if (full) { const R = [[.17, .5, 0], [.39, .53, 1], [.61, .5, 0], [.83, .54, 2], [.17, .06, 0], [.39, .08, 3], [.61, .05, 2], [.83, .08, 0]], W = (w - t * 2) * .19, H = (h - t * 2) * .43; R.forEach(([p, q, n], i) => { const X = l + t + (w - t * 2) * p, Y = y + t + (h - t * 2) * q; tag(A, X, Y, W, H, mix(S.tag, i % 2 ? '#8a5a37' : '#e0b070', .16), { tilt: (i % 3 - 1) * .05, k: .62, plain: true, paper: i % 3 ? '#fff3d6' : '#f6e2b0' }); nail(A, X, Y + H, .75); g.strokeStyle = '#8a745c'; g.lineWidth = .022; for (let j = 0; j < 3; j++) { g.beginPath(); g.moveTo(X - W * .27, Y + H * (.2 + j * .1)); g.lineTo(X + W * (.27 - (j + i) % 3 * .12), Y + H * (.2 + j * .1)); g.stroke(); } if (n === 2) { A.box(X - W * .5, Y + H * .3, W, H * .15, S.ribbon, { ...O, line: .025 }); A.round(X, Y + H * .375, W * .14, W * .14, '#d8493f', { ...O, line: .025 }); } else A.round(X, Y + H * .58, W * .13, W * .12, ['#e0483a', '#c98a4e', '#c9cfdd', '#5b9a5a'][n], { ...O, line: .02 }); }); }
  frame[isle](A, l, y, w, h, t, S.frame); roof[isle](A, l, r, y + h - t * .3, top); crest[isle](A, x, y + h + top * .42, top * .52);
}
/** The board filling a screen, W by H, for hanging real jobs on. */
export function boardPage(isle, W, H, top) { const w = W / 100, h = H / 100, u = top / 100, m = u * .5, A = new Art(w, h, 41, 100); jobBoard(A, w / 2, .1, { isle, w: w - m * 2, h: h - u * 1.02 - .1, t: Math.min(.3, w * .03), top: u * .86, full: false }); return A.contour(.03).canvas; }
/** One tag, W by H. locked: tied shut with a ribbon and a lump of wax. mine: yours already. */
export function tagPage(isle, W, H, { locked, mine, seed = 1 } = {}) {
  const S = BOARDS[boardOf(isle)], w = W / 100, h = H / 100, A = new Art(w, h, seed, 150), k = Math.min(1, w / 1.5), b = mix(S.tag, seed % 2 ? '#8a5a37' : '#e0b070', .14); tag(A, w / 2, .06, w - .16, h - .2, locked ? mix(b, '#5a4a60', .3) : b, { k, paper: locked ? '#d9ccb4' : mine ? '#ffe9a8' : '#fff3d6' }); nail(A, w / 2, h - .15, 1.25 * k);
  if (locked) { const y = h * .16; A.box(.03, y, w - .06, h * .13, S.ribbon, { ...O, line: .035 * k }); }
  return A.contour(.022).canvas;
}
/** For the ones that stand in the street. Sizes are in world units. */
export const STREET = { w: 4.6, h: 3.9 };
export function streetBoard(isle) { const A = new Art(STREET.w, STREET.h, 23, DOT); jobBoard(A, STREET.w / 2, 1.05, { isle, w: 3.5, h: 2, t: .2, legs: 1.05, top: .52 }); return A.contour().canvas; }

// ---------- what a job is about, drawn small ----------
const P = { dots: 0, line: .06 };
const sword = (A, x, y, a, c = '#c9cfdd') => { const g = A.g; g.save(); g.translate(x, y); g.rotate(a); A.part([[-.09, -.1], [.09, -.1], [.09, .85], [0, 1.05], [-.09, .85]], c, P); A.box(-.26, -.2, .52, .13, GOLD, P); A.box(-.07, -.5, .14, .32, '#7a4a30', P); g.restore(); };
/** Each is drawn in a square of 2 by 2. */
export const SKETCH = {
  apples: (A) => { A.round(.72, .7, .5, .48, '#e0483a', P); A.round(1.38, .62, .42, .4, '#c93b3b', P); A.beam(.74, 1.1, .82, 1.42, .09, '#6b4a30'); A.part([[.82, 1.3], [1.3, 1.62], [1.36, 1.3], [1.05, 1.16]], '#6fae5c', P); },
  nettie: (A) => { for (const [x, c] of [[.12, '#9aa3b5'], [.75, '#c98f55']]) { A.part([[x + .1, 1.75], [x + .6, 1.75], [x + .62, .85], [x + 1.02, .55], [x + .95, .25], [x + .2, .25], [x, .62]], c, P); A.box(x + .06, 1.5, .58, .25, '#c94f4f', P); } },
  sacks: (A) => { A.part([[.4, .2], [1.6, .2], [1.74, .9], [1.3, 1.42], [.7, 1.42], [.26, .9]], '#e8d7ae', P); A.part([[.62, 1.4], [1.38, 1.4], [1.55, 1.8], [1, 1.68], [.45, 1.8]], '#f3e7c8', P); A.beam(.66, 1.42, 1.34, 1.42, .12, '#8a5a37'); A.curl(1, .5, .28, 1, '#a8743f', .09, 0); },
  supper: (A) => { A.part([[.2, 1.05], [1.8, 1.05], [1.45, .3], [.55, .3]], '#8f7a6a', P); A.round(1, 1.05, .8, .17, '#e3953a', P); for (const x of [.65, 1.05, 1.42]) A.curl(x, 1.32, .16, x > 1 ? 1 : -1, '#ffffff', .08, .03); },
  tonic: (A) => { A.part([[.6, .2], [1.4, .2], [1.62, .6], [1.5, 1.02], [1.18, 1.3], [1.18, 1.6], [.82, 1.6], [.82, 1.3], [.5, 1.02], [.38, .6]], '#7fcf8a', P); A.box(.78, 1.56, .44, .24, '#a8733f', P); A.box(.62, .55, .76, .36, '#fff3d6', P); },
  field: (A) => { A.box(.15, .2, 1.7, .75, '#a9a0b0', { ...P, inside: A.stones('#a9a0b0', .26, .5) }); for (const [x, c] of [[.6, '#c94f4f'], [1.4, '#3f7fc4']]) { A.part([[x - .24, .95], [x + .24, .95], [x + .16, 1.35], [x - .16, 1.35]], c, P); A.round(x, 1.52, .22, .21, '#f2c9a0', P); } },
  cart: (A) => { A.round(1, .82, .62, .56, '#f6e6f0', P); A.part([[.42, .95], [.62, 1.28], [1, 1.4], [1.38, 1.28], [1.58, .95], [1, 1.08]], '#c98fd0', { ...P, line: 0 }); for (const q of [-.5, 0, .5]) A.part([[.94 + q * .1, 1.34], [1.06 + q * .1, 1.34], [1.12 + q * .8, 1.88 - Math.abs(q) * .3], [.92 + q * .8, 1.84 - Math.abs(q) * .3]], '#6f9a3c', P); },
  best: (A) => { sword(A, .62, .68, -.6, '#d8a868'); sword(A, 1.38, .68, .6, '#d8a868'); },
  oldguard: (A) => { sword(A, .5, .6, .75); sword(A, 1.5, .6, -.75); A.part([[.55, 1.25], [1.45, 1.25], [1.42, .7], [1, .25], [.58, .7]], '#6d63a8', P); A.curl(1, .62, .24, 1, GOLD, .1, 0); },
  pie: (A) => { A.part([[.15, .85], [1.85, .85], [1.55, .3], [.45, .3]], '#c98a4e', P); A.part([[.12, .85], [1.88, .85], [1.5, 1.3], [1, 1.45], [.5, 1.3]], '#eebd6a', P); for (const x of [.65, 1, 1.35]) A.beam(x, 1, x + .04, 1.22, .07, '#8a5a37'); },
  crates: (A) => { A.box(.25, .25, 1.5, 1.35, '#c98f55', P); A.beam(.35, .35, 1.65, 1.5, .2, '#a9743f'); A.box(.25, .25, 1.5, .2, '#b98048', P); A.box(.25, 1.4, 1.5, .2, '#b98048', P); },
  spelling: (A) => { A.box(.35, .2, 1.3, 1.6, '#ffffff', P); for (const [y, x] of [[1.45, 1.4], [1.15, 1.2], [.85, 1.42]]) A.beam(.55, y, x, y, .07, '#7a6650'); A.beam(.7, 1.02, 1.3, 1.32, .08, '#d8493f'); A.beam(.62, .42, .82, .62, .1, '#d8493f'); A.beam(.62, .62, .82, .42, .1, '#d8493f'); },
  mine: (A) => { A.round(1, .85, .85, .75, '#ffe9a0', { ...P, line: 0, lo: 0, hi: 0 }); A.part([[.55, .3], [1.45, .3], [1.35, 1.25], [.65, 1.25]], '#ffd34a', P); A.box(.45, .15, 1.1, .2, '#4a3634', P); A.box(.55, 1.22, .9, .2, '#4a3634', P); A.stroke([[.7, 1.42], [1, 1.9], [1.3, 1.42]], '#4a3634', .09, 0); },
  horn: (A) => { A.part([[.1, 1.7], [.5, 1.15], [1.2, .95], [1.85, 1.02], [1.85, .82], [1.1, .55], [.45, .35], [.12, .3]], '#e6d3a8', P); A.round(.18, 1, .16, .7, '#5a3420', P); A.box(1.05, .52, .16, .48, GOLD, P); },
  kites: (A) => { A.part([[1.1, 1.9], [1.65, 1.2], [1.1, .6], [.55, 1.2]], '#ffce4a', P); A.part([[1.1, 1.9], [1.65, 1.2], [1.1, 1.2]], '#e2563f', { ...P, line: 0 }); A.beam(1.1, .6, 1.1, 1.9, .05); A.beam(.55, 1.2, 1.65, 1.2, .05); A.stroke([[1.1, .6], [.8, .45], [.95, .25], [.5, .12]], '#8b7bff', .08, .03); },
  urns: (A) => { A.part([[.7, .15], [1.3, .15], [1.68, .75], [1.45, 1.25], [1.18, 1.4], [1.3, 1.8], [.7, 1.8], [.82, 1.4], [.55, 1.25], [.32, .75]], '#d0703f', P); A.beam(.42, .92, 1.58, .92, .12, '#ffe0a0'); A.beam(.44, .62, 1.56, .62, .07, '#3f7fc4'); },
  lunch: (A) => { A.part([[1, .15], [1.55, .35], [1.68, .85], [1.25, 1.3], [1.08, 1.75], [.92, 1.75], [.75, 1.3], [.32, .85], [.45, .35]], '#e8b060', P); for (const q of [-.3, 0, .3]) A.stroke([[1 + q * .5, 1.25], [1 + q * 1.4, .8], [1 + q * .6, .2]], '#a8693a', .05, 0); },
  logs: (A) => { for (const [x, y] of [[.55, .5], [1.45, .5], [1, 1.2]]) { A.round(x, y, .42, .4, '#8a5a34', P); A.round(x, y, .3, .28, '#e6c896', { ...P, line: .03 }); A.curl(x, y - .13, .14, 1, '#a8743f', .05, 0); } },
  snow: (A) => { A.round(1, .85, .72, .7, '#eef6fb', P); A.curl(1, .5, .38, 1, '#8fa8c8', .08, 0); for (const [x, y] of [[.2, 1.6], [1.75, 1.7], [1.8, .25]]) A.round(x, y, .1, .1, '#ffffff', P); },
  verse: (A) => { A.part([[.4, .3], [1.5, .3], [1.6, 1.7], [.5, 1.7]], '#fff6e0', P); A.round(.45, 1.68, .16, .16, '#e6cf9c', P); A.round(1.55, .3, .16, .16, '#e6cf9c', P); A.round(.82, .72, .16, .12, '#2b1a33', P); A.beam(.96, .74, .96, 1.32, .07, '#2b1a33'); A.beam(.96, 1.32, 1.28, 1.2, .1, '#2b1a33'); },
};
export function sketch(k) { const A = new Art(2, 2, 9, 72); (SKETCH[k] ?? SKETCH.spelling)(A); return A.canvas; }
