// The map in your journal: a page you drew yourself, taped in, that folds out a bit bigger than the book. And the card you get when you choose an island.
import { glyph, itemArt } from './icons.js';
import { backBtn, btn, h } from './ui.js';
import { place as where, portrait, topOf, vignette } from './world/chart.js';
import { picture } from './world/paint.js';
import { copy, nameplate, penned } from './world/road.js';
import { sketch } from './world/sketch.js';

const N = 'http://www.w3.org/2000/svg';
export const at = (k, city) => { const [x, z] = where(k, city); return [(x + 128) / 248 * 100, (z + 78) / 150 * 100]; };
/** The roads you draw, in the order the opening draws them. lost: Sandspire is gone. city: two islands have become one. */
export const roads = ({ lost, city } = {}) => (city ? [['highcrown', 'lostisle'], ['lostisle', 'rootholm'], ['rootholm', 'emberfell'], ['emberfell', 'highcrown']] : lost ? [['highcrown', 'rootholm'], ['rootholm', 'emberfell'], ['emberfell', 'highcrown']] : [['highcrown', 'rootholm'], ['rootholm', 'sunspire'], ['sunspire', 'highcrown'], ['highcrown', 'emberfell']]);
/** A point part of the way along a road, on the page, in percent. */
export const along = (a, b, q, city) => { const [x0, y0] = at(a, city), [x1, y1] = at(b, city), p = 1 - q; return [x0 * p * p + (x0 + x1) * p * q + x1 * q * q, y0 * p * p + (y0 + y1 - 10) * p * q + y1 * q * q]; };
const bar = (done, of) => h('i.sf-bar', { style: `--k:${of ? Math.round(done / of * 100) : 0}%` }), kept = new Map();
const line = (d, cls = '', o = {}) => { const p = document.createElementNS(N, 'path'); p.setAttribute('d', d); if (cls) p.setAttribute('class', cls); for (const k in o) p.setAttribute(k, o[k]); return p; };
export const sheet = (cls, box = '0 0 100 100', ...kids) => { const s = document.createElementNS(N, 'svg'); s.setAttribute('viewBox', box); s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true'); s.append(...kids); return s; };
/** An island the way you drew it. One you've never been to is a grey smudge. */
function crayon(k, known, city) {
  const id = `${k}${known}${city}`; let c = kept.get(id); if (!c) {
    const a = (known ? sketch : vignette)(k, known ? .72 : .36, city).canvas; c = document.createElement('canvas'); c.width = a.width; c.height = a.height; const g = c.getContext('2d'), w = c.width;
    if (!known) g.filter = `blur(${Math.round(w / 34)}px) grayscale(1) contrast(.5) brightness(1.15)`; g.drawImage(a, 0, 0); g.filter = 'none'; c.up = topOf(c); kept.set(id, c);
  }
  const v = copy(c, 'sf-isle'); v.up = c.up; return v;
}
/** Somebody has gone over it, hard, until you can't see what was there. */
const scribble = () => {
  const zig = (y0, y1, n, seed, tilt) => { let d = '', s = seed; const R = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i <= n; i++) { const q = i / n, w = 30 + Math.sin(q * 3.14) * 16, y = y0 + (y1 - y0) * q; d += `${i ? 'L' : 'M'}${(50 + (i % 2 ? w : -w) + (R() - .5) * 9).toFixed(1)} ${(y + (i % 2 ? -tilt : tilt) + (R() - .5) * 5).toFixed(1)}`; } return d; };
  return sheet('sf-scribble', '0 0 100 90', line(zig(16, 76, 17, 7, 5), '', { pathLength: 1 }), line(zig(74, 20, 13, 91, -7), 'two', { pathLength: 1 }), line('M50 44m-40 0a40 30 -6 1 0 80 -4a41 31 -4 1 0 -79 8', 'three', { pathLength: 1 }));
};
/** Dark cloud, in soft pencil, heaped up round it. */
const dark = () => { const blob = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r * .78} 0 1 1 ${r * 2} 0a${r} ${r * .78} 0 1 1 ${-r * 2} 0`; return sheet('sf-dark', '-30 -10 160 130', ...[[4, 50, 24], [24, 24, 22], [58, 14, 26], [90, 34, 24], [98, 64, 22], [70, 88, 26], [32, 90, 26], [6, 76, 20], [-10, 62, 14], [114, 50, 13]].map(([x, y, r]) => line(blob(x, y, r)))); };
/** The bank of cloud it sits in, in pen. */
const bank = (k) => { const P = [[4, 60, 7], [13, 67, 8.4], [24, 72, 9], [37, 77, 9.6], [51, 79, 10], [64, 77, 9.4], [76, 72, 9], [87, 67, 8.4], [96, 60, 6.8]].map(([x, y, r], i) => [x, y, r * (.8 + (i * 5 + k.length * 3) % 7 / 15)]), all = (cls, g, dx, dy) => line(P.map(([x, y, r]) => { const q = r + g; return `M${(x + dx - q).toFixed(1)} ${(y + dy).toFixed(1)}a${q} ${q} 0 1 0 ${2 * q} 0a${q} ${q} 0 1 0 ${-2 * q} 0`; }).join(''), cls), curl = (x, y, r) => { let d = ''; for (let j = 0; j <= 14; j++) { const q = j / 14, a = -2.6 + q * 6.2, m = r * (1.15 - q * .9); d += `${j ? 'L' : 'M'}${(x + Math.cos(a) * m).toFixed(1)} ${(y + Math.sin(a) * m).toFixed(1)}`; } return line(d, 'curl'); }; return sheet('sf-nest', '0 0 100 91.2', all('ink', .9, 0, 0), all('low', 0, 0, 0), all('top', -.9, -.6, -1.1), curl(26, 73, 4), curl(66, 77, 4.4)); };
/** Its name, standing over it. */
export const named = (sk, text, o) => { const c = nameplate(text, o), pic = sk.querySelector('.sf-isle'); c.style.setProperty('--up', `${(pic.up ?? 1) * 100}%`); sk.append(c); return sk; };
/** One island on the page. state 'lost' is the one that has been scribbled out. */
export const drawing = (k, { state = 'open', city } = {}) => (state === 'lost' ? h('.sf-sketch', {}, dark(), crayon(k, true, false), scribble()) : ['unknown', 'shut', 'heard'].includes(state) ? h('.sf-sketch', {}, crayon(k, false, city))   : h('.sf-sketch', {}, k === 'lostisle' && !city ? dark() : null, crayon(k, true, city), state === 'gone' ? null : bank(k)));
/** The bits you doodled round the edge. */
export const doodles = () => [
  sheet('sf-doodle rose', '0 0 100 100', line('M50 8L58 42 92 50 58 58 50 92 42 58 8 50 42 42Z'), line('M50 8V92M8 50H92M50 50m-22 0a22 22 0 1 0 44 0a22 22 0 1 0 -44 0')),
];
/** Tape at the corners, and the creases where it folds. */
export const taped = (page, cls = '') => h(`.sf-foldout${cls}`, {}, h('.sf-leaf', {}, page, h('i.sf-crease.a'), h('i.sf-crease.b')), h('.sf-flaps', { 'aria-hidden': 'true' }, h('i'), h('i'), h('i')), h('i.sf-tape.a'), h('i.sf-tape.b'));
/** The wobble of a hand, for everything on the page. */
export const wobble = () => { const s = document.createElementNS(N, 'svg'); s.setAttribute('width', 0); s.setAttribute('height', 0); s.setAttribute('aria-hidden', 'true'); s.style.position = 'absolute'; s.innerHTML = '<filter id="sf-hand" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>'; return s; };

/** places: [{ key, name, note, state: here | open | shut | heard | unknown | gone | lost, done, of }]. pick(place) is called when one is chosen. */
export function atlas({ places, here, city, afloat = true, spans = [], gone = [], hint, pick }) {
  const seen = (k) => places.some((p) => p.key === k && ['here', 'open'].includes(p.state)), lines = sheet('sf-roads', '0 0 100 100'); lines.setAttribute('preserveAspectRatio', 'none');
  for (const [a, b] of roads({ lost: gone.includes('sunspire'), city })) if (seen(a) && seen(b)) { const [x0, y0] = at(a, city), [x1, y1] = at(b, city); lines.append(line(`M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 - 5} ${x1} ${y1}`)); }
  for (const [a, b] of spans) { const [x0, y0] = at(a, city), [x1, y1] = at(b, city); lines.append(line(`M${x0} ${y0}L${x1} ${y1}`, 'span')); }
  const ship = picture('ship', { w: 9, sail: '#fff6e2', stripe: '#2fc4bc' }, .35).canvas; ship.className = 'sf-mapship'; ship.hidden = !afloat; const move = (k) => { const [x, y] = at(k, city); ship.style.left = `${x}%`; ship.style.top = `${y}%`; }; move(here);
  const page = h('.sf-parch', {}, wobble(), doodles(), copy(penned(city), 'sf-way'), lines, places.map((p) => { const [x, y] = at(p.key, city), known = ['here', 'open', 'gone'].includes(p.state); return btn(`sf-spot.${p.state}${where(p.key, city)[2] > 1 ? '.big' : ''}${p.city ? '.city' : ''}${p.hub ? '.hub' : ''}`, [known ? named(drawing(p.key, p), p.name, { struck: p.state === 'gone' }) : drawing(p.key, p), p.state === 'lost' || known ? null : h('b', {}, '?'), p.of ? bar(p.done, p.of) : null, known || p.state === 'lost' ? h('span', {}, p.note) : null].filter(Boolean), () => pick(p), { style: `left:${x}%;top:${y}%`, 'aria-label': `${known ? p.name : p.state === 'lost' ? 'Something scribbled out' : 'Unknown island'}. ${p.note}` }); }), ship);
  /** Slides the ship over to where you're going, then calls back. */
  const go = (k, done, sky) => { if (sky) { const b = picture('balloon', {}, .5).canvas; b.className = 'sf-mapship sky'; b.style.left = ship.style.left; b.style.top = ship.style.top; ship.replaceWith(b); void b.offsetWidth; const [x, y] = at(k, city); b.style.left = `${x}%`; b.style.top = `${y}%`; return setTimeout(done, 1500); } const [x] = at(k, city); ship.classList.toggle('back', x < at(here, city)[0]); move(k); setTimeout(done, 1500); };
  const roll = h('.sf-roll', { tabIndex: -1 }, page), el = taped(roll); if (hint) el.append(h('p.sf-mapinfo', { 'aria-live': 'polite' }, hint)); const centre = () => { roll.scrollLeft = page.clientWidth * at(here, city)[0] / 100 - roll.clientWidth / 2; }; requestAnimationFrame(centre); return { el, go };
}

/** The card for one island. hard: 1 to 5. prize: something from icons.js you win there, and whether you have it. */
export function islandCard({ place, unknown, about, hard, prize, won, label, note, go, close }) {
  return h('.sf-veil', { onclick: (e) => e.target === e.currentTarget && close() }, h(`.sf-card${unknown ? '.unknown' : ''}`, { role: 'dialog', 'aria-label': unknown ? 'Unknown island' : place.name }, h('.sf-poster', {}, place.state === 'lost' ? drawing(place.key, place) : portrait(place.key, .5, place.city)), h('.sf-cardside', {}, h('h2', {}, unknown ? '? ? ?' : place.name),
    !hard ? null : h('.sf-hard', {}, h('span', {}, 'Difficulty'), h('span.sf-pips', { role: 'img', 'aria-label': `${hard} out of 5` }, [1, 2, 3, 4, 5].map((n) => { const g = glyph('sword'); if (n <= hard) g.classList.add('on'); return g; }))), prize ? h(`.sf-prize${won ? '.won' : ''}`, {}, itemArt(prize), h('span', {}, won ? 'Its anchor is safe, and you have its seal' : 'It has a great anchor, and a seal to earn')) : null,
    place.of ? h('.sf-hard', {}, h('span', {}, 'Story'), bar(place.done, place.of), h('span', {}, `${Math.round(place.done / place.of * 100)}%`)) : null, h('p.sf-torn', {}, about), note ? h('p.sf-fine', {}, note) : null, h('.sf-row', {}, backBtn(close), go ? btn('sf-play', label, go) : null))));
}
