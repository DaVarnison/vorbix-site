// Day, night and the weather. Change the first two numbers to make them longer or shorter: everything else works itself out from them.
import { SKIES } from './world/kit.js';
import { DAY } from './days.js';
import * as THREE from 'three';

/** How many seconds the day lasts, and then the night. */
export const LIGHT = 15 * 60, DARK = 15 * 60;
/** How many seconds it takes to get dark, or light again. */
export const DUSK = 50;
/** How many seconds each bit of weather lasts. */
export const SPELL = 4 * 60;

export const WHOLE = LIGHT + DARK, clamp = (n) => Math.max(0, Math.min(1, n)), within = (t) => ((t % WHOLE) + WHOLE) % WHOLE;
export const dark = (t) => within(t) >= LIGHT;
/** The next time the sun comes up, or goes down. */
export const sunrise = (t) => t - within(t) + WHOLE, sunset = (t) => t - within(t) + LIGHT + (dark(t) ? WHOLE : 0);
/** night: 0 at noon to 1 at midnight. dusk: how orange it is. */
export function lightAt(t) {
  const q = within(t), d = Math.min(DUSK, LIGHT / 3, DARK / 3), night = q < LIGHT ? clamp((q - LIGHT + d * .6) / d) + clamp((d * .4 - q) / d) : clamp((q - LIGHT + d * .6) / d) - clamp((q - WHOLE + d * .6) / d), edge = Math.min(Math.abs(q - LIGHT), q, WHOLE - q);
  return { night: clamp(night), dusk: clamp(1 - edge / (d * 1.3)) };
}
/** People only have a daytime. At night they have all gone home. */
export const routine = (t) => { const q = within(t); return q < LIGHT ? q * DAY / LIGHT : DAY - .5; };
/** Six in the morning is when it gets light, and six in the evening is when it stops. */
export const hourAt = (t) => { const q = within(t); return q < LIGHT ? 6 + q / LIGHT * 12 : (18 + (q - LIGHT) / DARK * 12) % 24; };
const NUM = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'], PAST = ['', 'ten past ', 'twenty past ', 'half past ', 'twenty to ', 'ten to '];
/** The time, the way somebody would say it. */
export function timeWords(t) {
  const h = hourAt(t), six = Math.floor((h % 1) * 6 + 1e-6), at = Math.floor(h) + (six > 3 ? 1 : 0), part = h < 5 ? 'in the middle of the night' : h < 12 ? 'in the morning' : h < 17 ? 'in the afternoon' : h < 21 ? 'in the evening' : 'at night'; return `${PAST[six]}${NUM[at % 12]}${six ? '' : " o'clock"} ${part}`;
}

/** What the weather does on each island: [kind, how likely]. Nothing at all is what's left over. */
export const CLIMATE = {
  highcrown: [['rain', .2], ['heavy', .1], ['storm', .07], ['mist', .08]], rootholm: [['rain', .28], ['heavy', .16], ['storm', .06], ['mist', .14]], sunspire: [['sand', .22], ['rain', .03]], emberfell: [['snow', .3], ['blizzard', .14], ['storm', .05]], lostisle: [['mist', .26], ['rain', .2], ['storm', .1]],
  pigeonrock: [['rain', .3], ['heavy', .1], ['mist', .1]], frostlight: [['snow', .45], ['blizzard', .2]], glass: [['sand', .2]], crowsrest: [['mist', .25], ['rain', .15], ['storm', .15]], halfpenny: [['rain', .25], ['mist', .2]],
};
const roll = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
/** What it's doing on an island just now, and how much. It comes in slowly, and it goes out slowly. */
export function weatherAt(isle, t) {
  const n = Math.floor(t / SPELL), q = t - n * SPELL, seed = [...isle].reduce((m, c) => (m * 31 + c.charCodeAt(0)) % 9973, 7); let r = roll(n, seed), kind = null; if (n > 0) for (const [k, w] of CLIMATE[isle] ?? []) if ((r -= w) < 0) { kind = k; break; }
  return { kind, much: kind ? clamp(q / 14) * clamp((SPELL - q) / 14) : 0 };
}

/** Shops with a door, which close when the sun goes down, and what they say about it. Anything that isn't here is a stand, or a Guild hall, and those never close. */
export const SHUT = {
  smith: 'At this hour the fire is for my benefit, not yours. Come back when the sun is up, and bring the same money with you.', armour: 'We\'re closed. Nobody has ever bought a breastplate in the dark and gone home happy about it.', potion: 'Not at night. I have a strict rule against pouring anything I can\'t see.', tailor: 'Everything looks blue after dark. Come back in the morning, when you\'ll be able to tell whether it really is.', sunsmith: 'Gold ought to be looked at in daylight. Come back when there is some.',
};
export const shutAt = (shop, t) => dark(t) && !!SHUT[shop];
/** Where the clock posts stand, more or less. Each one finds itself a clear bit of street near there. */
export const POSTS = { highcrown: 194, rootholm: 56, sunspire: 84, emberfell: 96, lostisle: 120 };

const BLUE = new THREE.Color(), SKY = {};
/** Turns a sky (the big round one from kit.js) towards night. k: 0 is what it was, 1 is stars. */
export function darken(dome, key, k) {
  if (dome.userData.night === k) return; dome.userData.night = k; const u = dome.material.uniforms, S = SKIES[key], N = SKIES.night; if (S.stars) return; const c = (SKY[key] ??= { top: new THREE.Color(S.top), low: new THREE.Color(S.low), sun: new THREE.Color(S.sun) });
  u.top.value.copy(c.top).lerp(BLUE.set('#4a58b8'), k); u.low.value.copy(c.low).lerp(BLUE.set('#b9a4ea'), k); u.sun.value.copy(c.sun).lerp(BLUE.set(N.sun), k); u.stars.value = Math.max(0, k * 2 - 1) * 3;
}

const INKED = '#2b1a33', f1 = (i, s = 0) => roll(i + 1, s + 3);
/** The light and the weather, laid over the picture of the world and under everything you press. */
export class Hours {
  constructor(still) { this.still = still; this.el = document.createElement('div'); this.el.className = 'sf-hours'; this.el.setAttribute('aria-hidden', 'true'); this.shade = document.createElement('i'); this.dusk = document.createElement('i'); this.dusk.className = 'dusk'; this.grey = document.createElement('i'); this.grey.className = 'grey'; this.c = document.createElement('canvas'); this.el.append(this.dusk, this.grey, this.shade, this.c); this.was = ''; }
  /** lights: [x, y, how big] on the screen, in pixels. x: how far along the street you are, so the rain stays where it is when you walk. */
  draw({ night = 0, dusk = 0, kind = null, much = 0, lights = [], w, h, t = 0, x = 0, soft = 1 }) {
    const set = [night * soft, dusk * .5 * soft, kind ? much * (1 - night * .7) * { rain: .3, heavy: .48, storm: .6, mist: .12, snow: .1, blizzard: .28, sand: .1 }[kind] * soft : 0].map((n) => n.toFixed(2)), key = set.join(); if (key !== this.was) { this.was = key; [this.shade, this.dusk, this.grey].forEach((el, i) => { el.style.opacity = set[i]; }); }
    const on = (night > .02 && lights.length) || much > .01; this.c.hidden = !on; if (!on) return; const k = Math.min(1, 1100 / w), W = Math.round(w * k), H = Math.round(h * k), c = this.c; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h);
    if (night > .02) for (const [a, b, r, warm = 1] of lights) { if (a < -r || a > w + r || b < -r || b > h + r) continue; const q = g.createRadialGradient(a, b, 0, a, b, r); q.addColorStop(0, warm ? 'rgba(255,214,120,.62)' : 'rgba(150,230,255,.5)'); q.addColorStop(.3, warm ? 'rgba(255,186,90,.27)' : 'rgba(120,200,255,.22)'); q.addColorStop(1, 'rgba(255,170,80,0)'); g.globalAlpha = night * soft; g.fillStyle = q; g.fillRect(a - r, b - r, r * 2, r * 2); }
    g.globalAlpha = 1; if (much > .01) this[kind === 'heavy' || kind === 'storm' ? 'rain' : kind === 'blizzard' ? 'snow' : kind](g, { w, h, t: this.still ? 3 : t, x, much, hard: ['heavy', 'storm', 'blizzard'].includes(kind), storm: kind === 'storm' });
  }
  /** Slanting strokes, each with a dark edge, and a splash where some of them land. */
  rain(g, { w, h, t, x, much, hard, storm }) {
    const u = h / 700, N = Math.round((hard ? 150 : 70) * Math.min(1.5, w / h / 1.4)), lean = hard ? .34 : .2; g.lineCap = 'round';
    for (const pass of [0, 1]) { g.beginPath(); for (let i = 0; i < N; i++) { const near = .6 + f1(i, 1) * .8, q = (t * (hard ? 1.5 : 1.15) * near + f1(i)) % 1, l = (hard ? 34 : 22) * near * u, y = q * (h + l * 2) - l, a = ((f1(i, 2) * (w + 200) + y * lean - x * near) % (w + 200) + w + 200) % (w + 200) - 100; g.moveTo(a, y); g.lineTo(a + l * lean, y + l); } g.globalAlpha = much * (pass ? .78 : .3); g.lineWidth = (pass ? 1.9 : 4) * u; g.strokeStyle = pass ? '#dceaff' : INKED; g.stroke(); }
    g.globalAlpha = much * .7; g.strokeStyle = '#eef5ff'; g.lineWidth = 1.7 * u; g.beginPath(); for (let i = 0; i < N / 5; i++) { const q = (t * 2.1 + f1(i, 5)) % 1, n = Math.floor(t * 2.1 + f1(i, 5)), a = ((f1(i + n * 7, 6) * w - x) % w + w) % w, b = h * (.74 + f1(i + n, 7) * .22), r = (2 + q * 9) * u; g.moveTo(a - r, b - q * 5 * u); g.lineTo(a - r * 1.5, b - q * 10 * u); g.moveTo(a + r, b - q * 5 * u); g.lineTo(a + r * 1.5, b - q * 10 * u); } g.stroke();
    // lightning is only ever a drawing of some: the sky never flashes
    if (storm && !this.still) { const q = t % 9, n = Math.floor(t / 9); if (q < .55) { const a = w * (.12 + f1(n, 8) * .76), s = h * .34; g.globalAlpha = much * (q < .1 ? q * 10 : 1 - (q - .1) / .45); g.beginPath(); for (const [u2, v] of [[0, 0], [-.3, .42], [-.06, .4], [-.34, .98], [.24, .3], [.02, .32], [.24, 0]]) g.lineTo(a + u2 * s * .6, v * s); g.closePath(); g.lineJoin = 'round'; g.strokeStyle = INKED; g.lineWidth = 7 * u; g.stroke(); g.fillStyle = '#ffe48a'; g.fill(); } }
    g.globalAlpha = 1;
  }
  snow(g, { w, h, t, x, much, hard }) {
    const u = h / 700, N = Math.round((hard ? 150 : 75) * Math.min(1.5, w / h / 1.4)); for (let i = 0; i < N; i++) { const near = .5 + f1(i, 1), q = (t * (hard ? .32 : .12) * near + f1(i)) % 1, y = q * (h + 30) - 15, a = ((f1(i, 2) * (w + 80) + y * (hard ? .9 : .12) + Math.sin(t * 1.3 + i) * 12 * u - x * near) % (w + 80) + w + 80) % (w + 80) - 40, r = (2.1 + f1(i, 3) * 2.8) * near * u; g.globalAlpha = much * .34; g.fillStyle = '#4b5d9a'; g.beginPath(); g.arc(a + .6 * u, y + .9 * u, r * 1.35, 0, 7); g.fill(); g.globalAlpha = much * .95; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(a, y, r, 0, 7); g.fill(); }
    if (hard) this.wind(g, { w, h, t, x, much, col: '#ffffff' }); g.globalAlpha = 1;
  }
  /** Long lines that curl over at the end, the way the wind is always drawn here. */
  wind(g, { w, h, t, x, much, col }) { const u = h / 700; g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const q = (t * .34 + f1(i, 4)) % 1, n = Math.floor(t * .34 + f1(i, 4)), a = q * (w + 500) - 350, b = h * (.12 + f1(i + n * 5, 5) * .7), l = (120 + f1(i, 6) * 130) * u, r = (9 + f1(i, 7) * 9) * u; for (const p of [0, 1]) { g.globalAlpha = much * Math.sin(q * 3.14) * (p ? .85 : .22); g.strokeStyle = p ? col : INKED; g.lineWidth = (p ? 2.4 : 5) * u; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + l * .5, b + 10 * u, a + l, b); for (let j = 0; j <= 14; j++) { const s = j / 14, z = r * (1 - s * .7), o = 1.57 - s * 5.4; g.lineTo(a + l + Math.cos(o) * z, b - r + Math.sin(o) * z); } g.stroke(); } } }
  sand(g, { w, h, t, x, much }) { const u = h / 700; this.wind(g, { w, h, t: t * 1.4, x, much: much * .8, col: '#f6d79a' }); for (let i = 0; i < 90; i++) { const near = .6 + f1(i, 1) * .8, a = ((f1(i, 2) * w + t * 420 * near * u - x * near) % (w + 40) + w + 40) % (w + 40) - 20, b = h * f1(i, 3) + Math.sin(t * 2 + i) * 8 * u; g.globalAlpha = much * .7; g.fillStyle = i % 3 ? '#e9bf77' : '#fbe3b0'; g.beginPath(); g.ellipse(a, b, 4.4 * near * u, 1.7 * near * u, .1, 0, 7); g.fill(); } g.globalAlpha = 1; }
  /** Banks of it, fat at the bottom, that slide past at different speeds. */
  mist(g, { w, h, t, x, much }) { const u = h / 700; for (let j = 0; j < 3; j++) { const y = h * (.56 + j * .15), v = (t * (7 + j * 6) + x * (.3 + j * .3)) * u; g.globalAlpha = much * (.2 + j * .05); g.fillStyle = ['#dfe6f6', '#edf1fb', '#ffffff'][j]; g.beginPath(); g.moveTo(0, h); const s = 150 * u, off = ((v % s) + s) % s, n0 = Math.floor(v / s); for (let i = -1; i < w / s + 2; i++) { const a = i * s - off + s / 2, r = s * (.62 + f1(((i + n0) % 97 + 97) % 97, j + 9) * .34); g.moveTo(a + r, y + r * .5); g.arc(a, y + r * .5, r, 0, 7); } g.rect(0, y + s * .4, w, h); g.fill(); } g.globalAlpha = 1; }
}
/** A clock face: the day on the top half, the night on the bottom, and one hand that goes right round. */
export function dial(t, size = 168) {
  const c = document.createElement('canvas'), k = 2, g = c.getContext('2d'); c.width = c.height = size * k; c.className = 'sf-dial'; c.setAttribute('aria-hidden', 'true'); g.scale(k * size / 100, k * size / 100); g.translate(50, 50); g.lineJoin = g.lineCap = 'round'; const a = (hourAt(t) - 12) / 24 * 6.2832 - 1.5708;
  const ring = (r, col) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const q = i / 40 * 6.2832, z = r + Math.sin(q * 5 + 1) * .5 + Math.sin(q * 3) * .4; g.lineTo(Math.cos(q) * z, Math.sin(q) * z); } g.closePath(); g.fillStyle = col; g.fill(); };
  ring(48, INKED); ring(44.5, '#d9a441'); ring(39, INKED); g.save(); g.beginPath(); g.arc(0, 0, 37, 0, 7); g.clip(); g.fillStyle = '#9fd6f2'; g.fillRect(-40, -40, 80, 80); g.fillStyle = '#3b3f86'; g.beginPath(); g.moveTo(-40, 1); g.quadraticCurveTo(-20, -3, 0, 1); g.quadraticCurveTo(20, 4, 40, -1); g.lineTo(40, 40); g.lineTo(-40, 40); g.fill(); g.strokeStyle = INKED; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-40, 1); g.quadraticCurveTo(-20, -3, 0, 1); g.quadraticCurveTo(20, 4, 40, -1); g.stroke();
  g.fillStyle = '#ffd45e'; g.beginPath(); for (let i = 0; i < 16; i++) { const q = i / 16 * 6.2832, r = i % 2 ? 7.4 : 11; g.lineTo(Math.cos(q) * r, -20 + Math.sin(q) * r); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#f3ecff'; g.beginPath(); g.arc(0, 20, 8.5, .9, 5.4); g.quadraticCurveTo(-1, 20, 5.3, 26.6); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff2c4'; for (const [x, y] of [[-20, 12], [19, 11], [-15, 25], [18, 24]]) { g.beginPath(); g.arc(x, y, 1.3, 0, 7); g.fill(); } g.restore();
  for (let i = 0; i < 8; i++) { const q = i / 8 * 6.2832; g.fillStyle = INKED; g.beginPath(); g.arc(Math.cos(q) * 41.8, Math.sin(q) * 41.8, i % 2 ? 1 : 1.7, 0, 7); g.fill(); }
  g.rotate(a); for (const [l, col] of [[6.4, INKED], [3, '#fff6df']]) { g.strokeStyle = col; g.lineWidth = l; g.beginPath(); g.moveTo(-7, 0); g.lineTo(29, 0); g.stroke(); } g.fillStyle = INKED; g.beginPath(); g.arc(0, 0, 5.4, 0, 7); g.fill(); g.fillStyle = '#d9a441'; g.beginPath(); g.arc(0, 0, 3, 0, 7); g.fill(); return c;
}
