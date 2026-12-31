// Fat clouds, and the weather that comes with them. It's all drawn from a clock, on whatever canvas it's given.
import { rand } from './kit.js';
import { INK, mix } from './paint.js';

/** Light, shade and edge of a cloud. */
export const TONES = {
  day: { hi: '#ffffff', lo: '#bccdf2', edge: '#8fa9de' }, storm: { hi: '#8f9cc4', lo: '#525c8c', edge: '#363c66' }, rain: { hi: '#dfe6f6', lo: '#93a3cf', edge: '#6f7fb2' }, snow: { hi: '#ffffff', lo: '#cfdcf4', edge: '#9db3dd' },
  night: { hi: '#b9bff0', lo: '#6d73be', edge: '#4d529c' }, nightstorm: { hi: '#6a6b9e', lo: '#35365f', edge: '#1f1f42' }, gloom: { hi: '#8480ab', lo: '#48436e', edge: '#2a254b' },
};
/** Six shapes of cloud, as balls: across, down, how big. No two next to each other are the same size. */
const HEAPS = [
  [[7.6, 4.6, 2.7], [11.4, 3.7, 3.1], [14.6, 5.6, 2.3], [4.6, 7, 2.2], [8.6, 7.2, 2.9], [12.6, 7.4, 2.6], [16, 7.6, 1.9], [2.6, 8.4, 1.3]],
  [[9.8, 3.6, 2.9], [6.4, 5.4, 2.4], [13.2, 5, 2.7], [3.9, 7.5, 1.9], [7.7, 7.6, 2.5], [11.6, 7.5, 2.8], [15.4, 7.2, 2.3], [17.8, 8.4, 1.2]],
  [[8.2, 5, 2.4], [12, 4.4, 2.8], [5, 7.2, 2.3], [9.2, 7.5, 2.7], [13.4, 7.2, 2.7], [16.7, 8, 1.6]],
  [[6.6, 4.4, 2.6], [10, 5.2, 2.3], [13.4, 3.9, 2.9], [3.6, 7.3, 2], [7.4, 7.5, 2.7], [11.4, 7.6, 2.4], [15.2, 7, 2.7], [18, 8.5, 1.1]],
  [[10.4, 4.9, 3], [6.6, 6.7, 2.4], [14, 6.6, 2.5], [10.3, 7.9, 2.3], [3.9, 8.3, 1.4], [16.8, 8.3, 1.4]],
  [[5.8, 5.5, 2.3], [9.2, 4.2, 2.8], [12.8, 5.3, 2.5], [15.8, 6.5, 2.1], [4, 7.8, 1.8], [7.4, 7.8, 2.3], [11, 7.7, 2.7], [14.4, 8.1, 1.9]],
];
/** How tall a cloud is for its width. */
export const TALL = .58;
/** A fat, round cloud. Every ball of it is lit from the top left, and there's a thin mist round the outside. k: pixels to a unit, twenty units across. */
export function plump(n, { hi, lo, edge } = TONES.day, k = 24) {
  const c = document.createElement('canvas'); c.width = 20 * k; c.height = Math.ceil(20 * TALL * k); const g = c.getContext('2d'), R = rand(n * 131 + 17), P = HEAPS[n % 6]; g.scale(k, k); if (n % 12 > 5) { g.translate(20, 0); g.scale(-1, 1); } const flip = n % 12 > 5 ? -1 : 1;
  const all = (grow, col) => { g.fillStyle = col; g.beginPath(); for (const [x, y, r] of P) { g.moveTo(x + r + grow, y); g.arc(x, y, r + grow, 0, 7); } g.fill(); };
  g.globalAlpha = .34; all(.62, hi); g.globalAlpha = 1; all(.13, edge); all(0, lo); g.globalCompositeOperation = 'source-atop'; const half = mix(lo, hi, .4), soft = mix(lo, hi, .74);
  const body = (dx, dy, q, col) => { g.fillStyle = col; g.beginPath(); for (const [x, y, r] of P) { g.moveTo(x + dx * r * flip + r * q, y + dy * r); g.arc(x + dx * r * flip, y + dy * r, r * q, 0, 7); } g.fill(); };
  body(-.08, -.16, .96, half); body(-.14, -.3, .88, soft); body(-.18, -.4, .76, hi);
  for (const [i, k2] of [[3, .3], [4, .42], [5, .34]]) { const [x, y, r] = P[i]; g.globalAlpha = k2; g.strokeStyle = half; g.lineWidth = r * .16; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r * .9, flip > 0 ? 3.5 : 4.3, flip > 0 ? 5.1 : 5.9); g.stroke(); } g.globalAlpha = 1; // where one billow sits in front of another
  g.globalAlpha = .55; g.fillStyle = lo; g.beginPath(); g.moveTo(0, 12); for (const [x, y, r] of P.filter((p) => p[1] > 6.8).sort((a, b) => a[0] - b[0])) g.arc(x, y + r * 1.45, r * .95, Math.PI, 0); g.lineTo(20, 12); g.fill(); g.globalAlpha = 1; // its flat, darker underneath
  g.lineCap = 'round'; g.strokeStyle = mix(lo, edge, .6); g.lineWidth = .17; for (const i of [1 + Math.floor(R() * 2), 4]) { const [x, y, r] = P[i]; g.beginPath(); for (let j = 0; j <= 20; j++) { const q = j / 20, a = -2.5 + q * 6.2, m = r * .5 * (1.15 - q * .9); g.lineTo(x + .15 * r + Math.cos(a) * m, y + .1 * r + Math.sin(a) * m); } g.stroke(); }
  g.globalCompositeOperation = 'source-over'; return c;
}
const made = new Map(), art = (n, tone) => { const key = `${n} ${tone}`; if (!made.has(key)) made.set(key, plump(n, TONES[tone], 26)); return made.get(key); };
const heap = (g, list, tone, x, y, w, t) => list.forEach(([n, dx, dy, q], i) => { const u = w * q; g.drawImage(art(n, tone), x + dx * w - u / 2 + Math.sin(t * .5 + i * 2) * w * .012, y + dy * w - u * TALL / 2 + Math.sin(t * .7 + i) * w * .006, u, u * TALL); });
const any = (i, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5; return v - Math.floor(v); };
/** Slanting rain, out of the bottom of a cloud. The wind is from the left. */
const rain = (g, x, y, w, t, tall, col) => { g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = Math.max(1, w * .009); g.beginPath(); for (let i = 0; i < 30; i++) { const q = (t * 1.3 + any(i)) % 1, a = x - w * .4 + any(i, 1) * w * .72, l = w * .05 * (1 + i % 3 * .3); g.moveTo(a + q * tall * .3, y + q * tall); g.lineTo(a + q * tall * .3 + l * .3, y + q * tall + l); } g.stroke(); };
const BOLT = [[0, 0], [-.3, .42], [-.06, .4], [-.34, .98], [.24, .3], [.02, .32], [.24, 0]];
/** One lot of weather over (x, y), w wide, at time t. much: how far in it is, 0 to 1. Nothing flashes but the lightning itself. */
export const WEATHER = {
  storm(g, x, y, w, t, much = 1, { night = false, still = false } = {}) {
    if (much <= 0) return; g.save(); g.globalAlpha = .8 * much; rain(g, x, y + w * .1, w, t, w * .34, night ? '#8f97d6' : '#5f73b4');
    const q = (t + 1.1) % 4.6, on = !still && q < .5 && !(q > .16 && q < .24); if (on) { const s = w * .3, a = x + (Math.floor((t + 1.1) / 4.6) % 2 ? .17 : -.12) * w; g.globalAlpha = much; g.lineJoin = 'round'; g.beginPath(); BOLT.forEach(([u, v]) => g.lineTo(a + u * s * .7, y + w * .08 + v * s)); g.closePath(); g.strokeStyle = INK; g.lineWidth = w * .022; g.stroke(); g.fillStyle = '#ffd75e'; g.fill(); g.fillStyle = '#fff6cf'; g.beginPath(); [[0, 0], [-.22, .38], [.02, .36], [.12, 0]].forEach(([u, v]) => g.lineTo(a + u * s * .7, y + w * .08 + v * s)); g.fill(); }
    g.globalAlpha = .9 * much; heap(g, [[1, -.24, -.05, .62], [9, .25, -.06, .6], [3, 0, -.14, .66], [8, -.32, .06, .46], [5, .32, .05, .48], [0, 0, .04, .74]], night ? 'nightstorm' : 'storm', x, y, w, t); g.restore();
  },
  shower(g, x, y, w, t, much = 1, { night = false } = {}) {
    if (much <= 0) return; g.save(); if (!night) { g.globalAlpha = .5 * much; ['#ef7f86', '#ffc36b', '#fff0a0', '#9ddfa0', '#8fc4f4', '#b9a2ea'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = w * .024; g.beginPath(); g.arc(x + w * .34, y + w * .38, w * (.46 - i * .023), Math.PI * 1.04, Math.PI * 1.93); g.stroke(); }); }
    g.globalAlpha = .75 * much; rain(g, x, y + w * .08, w * .8, t, w * .3, night ? '#a5acea' : '#6f93d8'); g.globalAlpha = .82 * much; heap(g, [[2, -.2, -.02, .56], [7, .2, -.04, .56], [4, 0, .02, .66]], night ? 'night' : 'rain', x, y, w, t); g.restore();
  },
  snow(g, x, y, w, t, much = 1, { night = false } = {}) {
    if (much <= 0) return; g.save(); g.globalAlpha = .95 * much; for (let i = 0; i < 26; i++) { const q = (t * .22 + any(i)) % 1, a = x - w * .4 + any(i, 1) * w * .74 + q * w * .12 + Math.sin(t * 1.4 + i) * w * .02, r = w * (.007 + i % 3 * .003); g.fillStyle = '#7fa2dc'; g.beginPath(); g.arc(a, y + w * .06 + q * w * .36, r * 1.45, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(a, y + w * .06 + q * w * .36, r, 0, 7); g.fill(); }
    g.globalAlpha = .86 * much; heap(g, [[3, -.2, -.02, .54], [6, .2, -.03, .54], [1, 0, .01, .68]], night ? 'night' : 'snow', x, y, w, t); g.restore();
  },
};
