// The cloud road the islands lie along: the same curl that's on everything else we draw, with skystone riding in it. The front page, the opening and the page in your journal all follow it from here.
import { rand } from './kit.js';
import { INK } from './paint.js';

/** The page everything is laid out on, in dots. */
export const PAGE = [2400, 1440];
/** A place on the road, on the page. arm: which of the two it is. f: how far out, from about 1 to 6. o: how far off the middle of it. */
export const road = (arm, f, o = 0) => { const r = 232 * Math.exp(.26 * f) + o, t = f + (arm ? 0 : Math.PI); return [1200 + Math.cos(t) * r * 1.15, 710 + Math.sin(t) * r * .62]; };
/** The same place in the world, as [x, z]. */
export const spread = ([x, y]) => [x * 248 / 2400 - 128, y * 150 / 1440 - 78];
/** The bit of it that has gone grey. */
export const spent = (arm, f) => arm === 1 && f < 2.6;

export const layer = (w, h, f) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); f(c.getContext('2d'), c.width, c.height); return c; };
/** Loose skystone is small. It's a thin chip on its own, or a chip with crumbly little stones grown round it. Only pressed into an anchor is it ever big. */
export const chip = (g, k, out, line = INK, w = 2.6) => {
  const shape = (P, c, l) => { g.beginPath(); P.forEach(([x, y], n) => g[n ? 'lineTo' : 'moveTo'](x * k, y * k)); g.closePath(); g.fillStyle = c; g.fill(); if (l) { g.strokeStyle = line; g.lineWidth = l; g.stroke(); } };
  shape([[0, -14], [3.6, -3], [2.2, 10], [-1.4, 13], [-3.8, 0]], out ? '#8f879c' : '#9beef5', w); shape([[0, -14], [3.6, -3], [2.2, 10], [.4, 2]], out ? '#6b6379' : '#45b0cd'); shape([[0, -11], [.4, 2], [-2.4, 0]], out ? '#b9b2c4' : '#f2ffff');
};
/** Both kinds of it: the chip, and the lump. out: with nothing left in it. */
export const stone = (out, line, w) => [layer(64, 104, (g) => { g.translate(32, 52); g.scale(3.4, 3.4); chip(g, 1, out, line, w); }), layer(104, 104, (g) => {
  g.translate(52, 52); g.scale(3.6, 3.6); g.lineJoin = 'round'; 
  const poly = (P, c, w) => { g.beginPath(); P.forEach(([x, y], n) => g[n ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fillStyle = c; g.fill(); if (w) { g.strokeStyle = INK; g.lineWidth = w; g.stroke(); } };
  g.save(); g.translate(2.5, -4); g.rotate(.42); chip(g, .85, out, line, w); g.restore();
  poly([[-10, 2], [-8, -3], [-4, -2], [-1, -5], [3, -1], [7, -3], [10, 2], [8, 7], [3, 9], [-2, 11], [-7, 8]], out ? '#827a89' : '#b09c80', 2.2); poly([[7, -3], [10, 2], [8, 7], [3, 9], [-2, 11], [1, 5], [6, 2]], out ? '#655f6f' : '#857262');
  poly([[-1.5, .5], [1.6, 2.5], [.4, 6], [-3, 4]], out ? '#6b6379' : '#9beef5'); g.strokeStyle = INK; g.lineWidth = 1.1; g.beginPath(); for (const P of [[[-4, -2], [-3, 4], [-7, 8]], [[3, -1], [1.6, 2.5], [6, 4], [8, 7]], [[.4, 6], [-2, 11]]]) P.forEach(([x, y], n) => g[n ? 'lineTo' : 'moveTo'](x, y)); g.stroke();
})];
/** A four-pointed glint. */
export const spark = () => layer(64, 64, (g) => { g.translate(32, 32); g.fillStyle = 'rgba(190,248,255,.5)'; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.strokeStyle = '#3fb4dc'; g.lineWidth = 1.6; g.beginPath(); [[0, -28], [4, -4], [20, 0], [4, 4], [0, 28], [-4, 4], [-20, 0], [-4, -4]].forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fill(); g.stroke(); });

/** An island's name, standing over it: cream above and gold below, a black edge, and a thick black side. Every letter leans its own way. struck: with a line through it. */
export function nameplate(text, { size = 72, struck = false } = {}) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), font = `700 ${size}px 'Grenze Gotisch', serif`, LEAN = [-.05, .035, -.02, .05, -.035, .018]; c.className = 'sf-plate'; c.setAttribute('aria-hidden', 'true');
  const draw = () => {
    g.font = font; const wide = [...text].map((_, i) => g.measureText(text.slice(0, i + 1)).width + i * size * .015), W = wide.at(-1), edge = size * .16, up = Math.min(size * .26, W * .035), w = Math.ceil(W + edge * 2 + 8), h = Math.ceil(size * 1.3 + up + edge * 2); c.width = w; c.height = h; g.font = font; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    const each = (dy, f) => [...text].forEach((ch, i) => { const a = i ? wide[i - 1] : 0, x = (a + wide[i]) / 2, q = x / W * 2 - 1; g.save(); g.translate(edge + 4 + x, edge + size * .86 + up * q * q + dy); g.rotate(LEAN[i % 6] + q * up / W * 3); f(ch); g.restore(); });
    g.strokeStyle = g.fillStyle = '#120c18'; g.lineWidth = edge * 2; for (let d = 4; d >= 0; d--) each(d * size * .028, (ch) => { g.strokeText(ch, 0, 0); });
    const gold = g.createLinearGradient(0, -size * .64, 0, size * .1); gold.addColorStop(.55, '#fffaf0'); gold.addColorStop(.55, '#ffdf96'); g.fillStyle = gold; each(0, (ch) => g.fillText(ch, 0, 0));
    if (struck) for (const [col, l] of [['#120c18', .17], ['#e0664a', .09]]) { g.strokeStyle = col; g.lineWidth = size * l; g.lineCap = 'round'; g.beginPath(); g.moveTo(edge, h * .5); g.quadraticCurveTo(w * .5, h * .4, w - edge, h * .52); g.stroke(); }
    c.ready?.();
  };
  draw(); if (!document.fonts.check(font, text)) document.fonts.load(font, text).then(draw, () => {}); return c;
}

const inked = new Map();
/** The road the way you'd draw it in your journal: puffs of cloud in pen and crayon, and blue chips. quiet: with the grey bit coloured in again. */
export function penned(quiet = false) {
  if (inked.has(quiet)) return inked.get(quiet); const R = rand(23), P = [], K = .7, clump = (x, y, k) => { for (const [dx, dy, r] of [[-1.7, .3, .75], [-.6, -.35, 1.05], [.7, -.2, .95], [1.8, .35, .7]]) P.push([x + dx * k, y + dy * k, r * k * (.9 + R() * .2)]); };
  for (const w of [0, 1]) for (let i = 0; i < 40; i++) { const f = .8 + i / 39 * 5.5, [x, y] = road(w, f, (R() - .5) * (30 + f * 11)); clump(x, y + 10, (10 + f * 2) * (.75 + R() * .6)); }
  const lit = stone(false, '#1d6f9c', 1.6), grey = stone(true), glint = spark(), c = layer(PAGE[0] * K, PAGE[1] * K, (g) => {
    g.scale(K, K); const all = (grow, dx, dy, col) => { g.fillStyle = col; g.beginPath(); for (const [x, y, r] of P) { const q = Math.max(1, r + grow); g.moveTo(x + dx + q, y + dy); g.arc(x + dx, y + dy, q, 0, 7); } g.fill(); }; all(2.2, 0, 0, '#6a5c78'); all(0, 0, 0, '#cfd7ee'); all(-2.4, -1.8, -2.8, '#fffdf6');
    g.strokeStyle = '#8f97c4'; g.lineWidth = 2.6; g.lineCap = 'round'; for (const w of [0, 1]) for (const f of [1.3, 2.1, 3, 3.9, 4.6, 5.3, 5.9]) { const [x, y] = road(w, f); g.beginPath(); for (let j = 0; j <= 18; j++) { const q = j / 18, a = -2.6 + q * 6.2, m = 11 * (1.15 - q * .9); g.lineTo(x + Math.cos(a) * m, y + 8 + Math.sin(a) * m); } g.stroke(); }
    for (const w of [0, 1]) for (let i = 0; i < 230; i++) { const f = .9 + i / 230 * 5.3, [x, y] = road(w, f, (R() + R() + R() - 1.5) * (17 + f * 9)), out = !quiet && spent(w, f), crust = R() < .12, s = 4 + R() * 3.4, a = (R() - .5) * 1.4, [img, q] = crust ? [(out ? grey : lit)[1], [2.8, 2.8]] : [(out ? grey : lit)[0], [1.83, 2.97]]; g.save(); g.translate(x, y); g.rotate(a); g.drawImage(img, -s * q[0] / 2, -s * q[1] / 2, s * q[0], s * q[1]); g.restore(); if (!out && i % 11 === 4) { const r = 10 + R() * 8; g.drawImage(glint, x - r, y - r, r * 2, r * 2); } }
  }); inked.set(quiet, c); return c;
}
/** Another copy of a picture, to put on a page. */
export const copy = (src, cls) => { const c = layer(src.width, src.height, (g) => g.drawImage(src, 0, 0)); c.className = cls; c.setAttribute('aria-hidden', 'true'); return c; };
