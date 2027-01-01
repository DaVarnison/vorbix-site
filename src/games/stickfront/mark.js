// The Windloft logo: the name, and our mark under it. The mark is the curl of wind from our roofs, clothes and hair, twice: a white one and a sky blue one, dancing.
import { h } from './ui.js';
import { Art } from './world/paint.js';

const CLOUD = '#f4fbff', SKY = '#8fd8fb', INKED = '#2b1a33', TAIL = 12, ROLL = 44, WIDE = 5, HIGH = 3;
/** One curl. It starts as a point, swells, and rolls up on itself. Gives its middle line, its two edges, and the whole outline. */
function curl(x, y, r, { tail, rise, fat, start, turn = 6, close, belly = .4 }) {
  const mid = [], from = [Math.cos(start) * r, Math.sin(start) * r], way = [Math.sin(start), -Math.cos(start)];
  for (let i = 0; i < TAIL; i++) { const q = 1 - i / TAIL; mid.push([x + from[0] - way[0] * tail * q, y + from[1] - way[1] * tail * q + rise * q * q]); }
  for (let i = 0; i <= ROLL; i++) { const q = i / ROLL, a = start - q * turn, k = r * (1 - q * close); mid.push([x + Math.cos(a) * k, y + Math.sin(a) * k]); }
  const n = mid.length - 1, left = [], right = [];
  mid.forEach((p, i) => { const a = mid[Math.max(0, i - 1)], b = mid[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = i / n, w = fat * r / 2 * (q < belly ? Math.sin(q / belly * Math.PI / 2) ** .9 : 1 - (q - belly) / (1 - belly) * .52), u = -(b[1] - a[1]) / l * w, v = (b[0] - a[0]) / l * w; left.push([p[0] + u, p[1] + v]); right.push([p[0] - u, p[1] - v]); });
  const end = mid[n], was = mid[n - 1], a0 = Math.atan2(end[1] - was[1], end[0] - was[0]), tip = Array.from({ length: 6 }, (_, i) => { const a = a0 + Math.PI / 2 - (i + 1) / 7 * Math.PI; return [end[0] + Math.cos(a) * fat * r * .24, end[1] + Math.sin(a) * fat * r * .24]; });
  return { left, right, outline: [...left, ...tip, ...[...right].reverse()] };
}
/** The same curl, turned half way round the middle of the picture. */
const turned = (c) => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v.map(([x, y]) => [WIDE - x, HIGH - y])]));
/** Paints a curl: the shape, two thin lines the wind has cut along it, and a bit of light. */
function paint(A, c, color) {
  A.part(c.outline, color, { line: .11, lo: .14, hi: .1, dots: 0 });
  const along = (o, from, to, ink, w) => { const g = A.g, n = c.left.length; g.beginPath(); for (let i = Math.floor(n * from); i < n * to; i++) g.lineTo(c.left[i][0] + (c.right[i][0] - c.left[i][0]) * o, c.left[i][1] + (c.right[i][1] - c.left[i][1]) * o); g.strokeStyle = ink; g.lineWidth = w; g.stroke(); };
  along(.62, .2, .5, INKED, .028); along(.36, .42, .7, INKED, .022); along(.3, .16, .38, '#f4fcff', .045);
}
/** A sliver of wind that has come loose. */
const sliver = (A, x, y, l, a, color) => A.part([[0, 0], [l * .4, l * .13], [l, .02], [l * .45, -l * .09]].map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]), color, { line: .055, lo: 0, hi: .1, dots: 0 });

/** The mark on its own. dot: how many pixels to one unit (it's 5 by 3). a, b: its two colours. It goes in the corner of our videos too. */
export function mark(dot = 110, a = CLOUD, b = SKY) {
  const A = new Art(WIDE, HIGH, 5, dot), c = curl(1.76, 1.16, .78, { tail: .95, rise: .5, fat: .62, start: 1.9, close: .7 });
  paint(A, c, a); paint(A, turned(c), b); sliver(A, .62, 1.52, .42, .1, a); sliver(A, 4.38, 1.44, .42, Math.PI + .1, b); return A.canvas;
}
/** The mark for very small pictures, such as the journal on the Menu's tag: fatter, and nothing fine in it. x, y: its middle. w: how wide. */
export function small(A, x, y, w) {
  const k = w / WIDE, c = curl(1.76, 1.16, .78, { tail: .95, rise: .5, fat: .8, start: 1.9, turn: 5.2, close: .62 });
  for (const [q, color] of [[c, CLOUD], [turned(c), SKY]]) A.part(q.outline.map(([u, v]) => [x + (u - WIDE / 2) * k, y + (v - HIGH / 2) * k]), color, { line: .035, lo: 0, hi: 0, dots: 0 });
}
/** The two curls stretched down a page, for the Windborn skills to hang on. Gives the picture, and n places along each curl as [across, down] out of 100. */
export function gusts(n = 7, dot = 90) {
  const W = 5, H = 6.3, A = new Art(W, H, 5, dot), c = curl(2.15, 1.74, 1.5, { tail: 1.62, rise: .6, fat: .4, start: 1.85, turn: 6.9, close: .66 }), flip = (P) => P.map(([x, y]) => [W - x, H - y]), d = { left: flip(c.left), right: flip(c.right), outline: flip(c.outline) }; paint(A, c, CLOUD); paint(A, d, SKY);
  const mid = c.left.map(([x, y], i) => [(x + c.right[i][0]) / 2, (y + c.right[i][1]) / 2]), far = [0]; for (let i = 1; i < mid.length; i++) far.push(far[i - 1] + Math.hypot(mid[i][0] - mid[i - 1][0], mid[i][1] - mid[i - 1][1]));
  const spot = (q) => { const t = q * far.at(-1), i = Math.max(1, far.findIndex((v) => v >= t)), k = (t - far[i - 1]) / (far[i] - far[i - 1] || 1); return [0, 1].map((e) => mid[i - 1][e] + (mid[i][e] - mid[i - 1][e]) * k); }, one = Array.from({ length: n }, (_, i) => spot(i < 2 ? .05 + i * .1 : .43 + (i - 2) / (n - 3) * .52)), pc = ([x, y]) => [x / W * 100, 100 - y / H * 100];
  return { canvas: A.canvas, one: one.map(pc), two: flip(one).map(pc) };
}
/** Puts the mark under a word, or over it if `over` is in the class. The styles for .sf-logo size it from the letters. */
export function windy(tag, props, ...kids) { return h(tag, props, ...kids, h('i.sf-wind', { 'aria-hidden': 'true' }, mark())); }
