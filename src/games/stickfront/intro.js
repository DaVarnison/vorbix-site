// The opening. The people who made this say hello, one at a time, while you drift down towards a table with a closed journal on it.
// Once they're done you're close enough to read the name on the cover. The cover turns, the book slides along until both pages are in front of you, and the map taped into it folds out across them.
// The map draws itself in crayon: first the places you know, then grey smudges behind the clouds. Then the paper melts into the real sky.
import { along, at, doodles, drawing, named, roads, taped, wobble } from './atlas.js';
import { shut } from './book.js';
import { windy } from './mark.js';
import { WORLD_NAME } from './quest.js';
import { h, ink } from './ui.js';
import { HIDDEN, CHART, place } from './world/chart.js';
import { copy, penned } from './world/road.js';

const SHOWS = 5, NEAR = SHOWS * 2, OPENS = NEAR + 3.6, LAID = 1.35, FIRST = 1.25, DOTS = 13, ENDS = OPENS + LAID + 9.85; // seconds: how long each name is up, when they're done and the journal is close, when the cover turns, how long that takes, how long the page takes to fold out, and when the world takes over
const smooth = (e) => e * e * (3 - 2 * e), unsmooth = (y) => .5 - Math.sin(Math.asin(1 - 2 * y) / 3);

/** Who made it. The Credits page shows them all; the opening leaves Varnison out. */
export const makers = (assets) => [
  h('figure.sf-maker1', {}, h('img', { src: `${assets}logos/vorbix.webp`, alt: 'Vorbix Studios' })),
  h('figure.sf-maker1', {}, h('img.round', { src: `${assets}logos/varnison.webp`, alt: '' }), h('figcaption', {}, 'Varnison')),
  h('figure.sf-maker1.words', {}, h('figcaption', {}, h('small', {}, 'with the help of'), 'Claude'), ink('swirl')),
];

/** What else is on the table, seen from above: a map somebody was drawing, a compass, a candle, a pen and its ink. */
const clutter = () => { const o = h('.sf-tabletop'); o.innerHTML = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet" fill="none" stroke="#2a1a22" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
<g transform="rotate(-9 420 300)"><path d="M250 178q160-14 330 4q8 110-3 236q-170 16-328 0q9-120 1-240z" fill="#efdcae"/><path d="M250 178q24 6 26 32l-26-6zM577 418q-26-4-30-30l31 5z" fill="#cfb582" stroke-width="3"/><path d="M300 300q26-46 74-34q40-22 62 14q44 6 30 40q-30 26-80 16q-52 14-86-36z" stroke="#8a6a4a" stroke-width="4"/><path d="M470 260q30-16 44 6M330 376h70M330 392h44" stroke="#8a6a4a" stroke-width="4"/><path d="M400 300l14 14m0-14l-14 14" stroke="#c4483a" stroke-width="6"/></g>
<g transform="translate(1130 300)"><circle r="74" fill="#c9973f"/><circle r="56" fill="#f7ecd0"/><path d="M0-48L12 0L0 48L-12 0z" fill="#c4483a" transform="rotate(32)"/><path d="M-12 0L0 48L12 0z" fill="#3b4a78" transform="rotate(32)"/><circle r="6" fill="#2a1a22"/><path d="M-46-44q18-24 44-26" stroke="#ffe39a" stroke-width="8"/></g>
<g transform="translate(1180 620)"><circle r="62" fill="#7d5a3c"/><circle r="40" fill="#fff3d6"/><circle r="15" fill="#ffce4a" stroke="none"/><circle r="7" fill="#fff" stroke="none"/></g>
<g transform="translate(395 640)"><circle r="42" fill="#3b4a78"/><circle r="25" fill="#17162e"/><path d="M4-4q80-150 220-204q-20 60-66 92l24-6q-40 60-96 74l22 2q-40 34-104 42z" fill="#fff8e6"/><path d="M4-4q90-110 190-176" stroke-width="3"/></g></svg>`; return o; };

/** Plays over the top of everything. names: what you call the places you've been, by key. land() is called as the paper starts to melt; done() at the end, or when it's skipped. */
export function playIntro(root, stage, { land, done, names = {}, city = false, fallen: lost = false }) {
  const ROADS = city ? roads({ city, lost }) : [['highcrown', 'emberfell'], ['emberfell', 'rootholm'], ...(lost ? [['rootholm', 'lostisle']] : [['rootholm', 'sunspire'], ['sunspire', 'lostisle']])]; // the road changes when the world does
  const pace = Math.min(1, (ENDS - OPENS - LAID - FIRST + .05) / (1.8 + ROADS.length * 1.72)), DRAW = pace, GO = .72 * pace, sets = (i) => FIRST + DRAW + i * (GO + DRAW); // the dot waits DRAW seconds at each island while it's drawn, and takes GO to reach the next
  stage.shot([0, 230, 60], [0, 0, 1], { cut: true });
  const when = { highcrown: FIRST }; ROADS.forEach(([, b], i) => { when[b] ??= sets(i) + GO; }); let n = 0;
  const all = Object.keys(CHART).filter((k) => (!HIDDEN.includes(k) || k === 'lostisle' || names[k]) && !(lost && k === 'sunspire')), dim = all.filter((k) => !names[k] && k !== 'lostisle').length, late = FIRST + DRAW * .6, gap = (ENDS - OPENS - LAID - 2.2 - late) / Math.max(1, dim);
  const spots = all.map((k) => {
    const [x, y] = at(k, city), state = k === 'lostisle' && !city ? 'lost' : names[k] ? 'open' : 'unknown', t = state === 'unknown' ? late + n++ * gap : when[k] ?? late; return h(`.sf-spot.${state}${place(k, city)[2] > 1 ? '.big' : ''}`, { style: `left:${x}%;top:${y}%;--t:${t.toFixed(2)}s` }, names[k] && state === 'open' ? named(drawing(k, { state, city: city && k === 'lostisle' }), names[k]) : drawing(k, { state }), state === 'unknown' ? h('b', {}, '?') : null);
  });
  const trail = ROADS.flatMap(([a, b], i) => Array.from({ length: DOTS }, (_, j) => { const q = .16 + (j + .5) / DOTS * .68, [x, y] = along(a, b, q, city); return h('i.sf-step', { style: `left:${x.toFixed(2)}%;top:${y.toFixed(2)}%;animation-delay:${(sets(i) + unsmooth(q) * GO).toFixed(2)}s` }); }));
  const dot = h('i.sf-rove'), page = h('.sf-parch', {}, wobble(), doodles(), copy(penned(city), 'sf-way'), trail, spots, dot), leaf = taped(page, '.opening'), tome = shut(leaf), inner = tome.firstChild, box = h('.sf-intro', { 'aria-hidden': 'true', style: `--shows:${SHOWS}s;--near:${NEAR}s;--opens:${OPENS}s` }, h('.sf-desk', {}, clutter()), tome, h('.sf-hello', {}, makers(root.dataset.assets).filter((_, i) => i !== 1)), h('p.sf-logo', {}, windy('b', {}, h('span', { 'data-c': WORLD_NAME }, WORLD_NAME))), h('p.sf-skipnote', {}, 'Press any key to skip'));
  root.append(box); let over = false, out = null, slid = 0; leaf.hidden = true;
  const tick = (el) => el.animate([{ opacity: 1 }, { opacity: 1 }], 1e6), clock = tick(box.lastChild), secs = (c) => (c?.currentTime ?? 0) / 1000; // the same clocks the drawings run on, so a slow start holds up both
  const go = () => {
    if (over) return; const now = secs(clock); if (now > ENDS + 2.6) return finish(); if (now > ENDS && !box.classList.contains('melt')) { box.classList.add('melt'); land(); }
    if (now > OPENS && !out) { tome.classList.add('open'); if (now > OPENS + LAID) { leaf.hidden = false; tome.classList.add('laid'); out = tick(dot); } }
    if (out) { const T = secs(out), i = Math.max(0, Math.min(ROADS.length - 1, Math.floor((T - sets(0)) / (GO + DRAW)))), e = Math.max(0, Math.min(1, (T - sets(i)) / GO)), [x, y] = along(...ROADS[i], smooth(e), city); dot.style.left = `${x}%`; dot.style.top = `${y}%`; dot.style.visibility = T < FIRST ? 'hidden' : ''; const spare = (leaf.offsetWidth * 1.06 - box.clientWidth) / 2, to = spare > 0 ? Math.max(-spare, Math.min(spare, leaf.offsetWidth * (.5 - x / 100))) : 0; slid += (to - slid) * .07; inner.style.translate = `${slid.toFixed(1)}px`; }
    requestAnimationFrame(go);
  }; requestAnimationFrame(go);
  const finish = () => { if (over) return; over = true; removeEventListener('keydown', skip, true); box.remove(); done(); };
  const skip = (e) => { if (e.type === 'keydown') { if (/^(Tab|Shift|Meta|Alt|Control)/.test(e.key)) return; e.preventDefault(); e.stopPropagation(); } if (!box.classList.contains('melt')) land(); finish(); };
  addEventListener('keydown', skip, true); box.onclick = skip;
}
