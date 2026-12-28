// The opening: an old map inks itself in, somebody scratches out the middle, and the paper melts into the real thing.
// It uses the world's own coordinates (CHART), so the drawing lines up with the 3D world underneath.
import { WORLD_NAME } from './quest.js';
import { h } from './ui.js';
import { CHART } from './world/chart.js';

const NS = 'http://www.w3.org/2000/svg', HIGH = 150, NAMES = { highcrown: 'Highcrown', quay: 'Liberty Quay', sunspire: 'Sunspire', emberfell: 'Emberfell', mirrormere: 'Mirrormere', evermade: 'Evermade' };
const el = (n, a = {}, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t) e.textContent = t; return e; };
const coast = (x, z, rx, rz, seed) => { let d = ''; for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283, w = 1 + Math.sin(i * 2.3 + seed) * .05 + Math.sin(i * 5.1 + seed * 3) * .05; d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * rx * w).toFixed(1)} ${(z + Math.sin(a) * rz * w).toFixed(1)}`; } return `${d}Z`; };
const MARK = { // little ink drawings, about 14 across
  highcrown: 'M-6 4V-3h2v2h2v-6l2-3 2 3v6h2v-2h2v7zM-1 4V1h2v3', quay: 'M-7 2H7l-2 3H-5zM0 2V-7M0-6l5 6H0M0-5l-4 5h4', sunspire: 'M-8 4 0-7 8 4zM0-7l2 11', emberfell: 'M-8 4-2-5H2L8 4zM-2-5q2 2 4 0M-1-7q-2-2 0-4M2-7q2-2 0-4', mirrormere: 'M-4 1a4 1.7 0 1 0 8 0 4 1.7 0 1 0-8 0M-4-2v-2l2-2 2 2v2', evermade: 'M0-6V6M-6 0H6M-4-4 4 4M4-4-4 4M-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0' };

/** Straight down on the world, from the height that matches the drawing. */
export function above(stage) { const up = HIGH * Math.max(1, 1.45 / (stage.w / stage.h)); stage.shot([0, up, 1.05], [0, 0, 1], { cut: true }); return up; }

/** Plays over the top of everything. land() is called as the paper starts to melt; done() at the end, or when it's skipped. */
export function playIntro(root, stage, { land, done }) {
  const up = above(stage), tall = 2 * up * Math.tan(Math.PI / 9), wide = tall * stage.w / stage.h, svg = el('svg', { viewBox: `${-wide / 2} ${1 - tall / 2} ${wide} ${tall}`, 'aria-hidden': 'true' });
  const at = (e, s) => { e.style.animationDelay = `${s}s`; svg.append(e); }, ink = (d, s, cls = 'ink', o = {}) => at(el('path', { d, class: cls, pathLength: 1, ...o }), s);
  for (const m of [3, 5]) ink(`M${m - wide / 2} ${1 - tall / 2 + m}H${wide / 2 - m}V${1 + tall / 2 - m}H${m - wide / 2}Z`, 0, 'ink');
  ink(`M${-wide / 2} 1H${wide / 2}`, .1, 'ink faint'); ink(`M0 ${-tall / 2}V${tall / 2}`, .1, 'ink faint');
  Object.keys(CHART).forEach((k, i) => {
    const [x, z, s] = CHART[k], t = k === 'evermade' ? 1.9 : .25 + i * .15, rx = (s < 1 ? 8 : 15) * s; ink(coast(x, z, rx, 7.6 * s, i), t); if (NAMES[k]) ink(coast(x, z, rx + 1.4, 7.6 * s + 1.4, i), t + .1, 'ink faint');
    if (MARK[k]) ink(MARK[k], t + .35, 'ink', { transform: `translate(${x} ${z - .5}) scale(${s < 1 ? .55 : .8})` }); if (NAMES[k]) at(el('text', { x, y: z + 7.6 * s + 5.4, 'text-anchor': 'middle', class: k === 'evermade' ? 'gone' : '' }, NAMES[k]), t + .5);
  });
  for (const [a, b, t] of [['mirrormere', 'highcrown', 1.2], ['highcrown', 'quay', 1.35], ['quay', 'sunspire', 1.5], ['sunspire', 'emberfell', 1.65], ['emberfell', 'highcrown', 1.75]]) { const [x0, z0] = CHART[a], [x1, z1] = CHART[b], p = (q) => `${x0 + (x1 - x0) * q} ${z0 + (z1 - z0) * q}`; at(el('path', { d: `M${p(.32)}L${p(.68)}`, class: 'route' }), t); }
  const [ex, ez] = CHART.evermade; let cut = `M${ex - 17} ${ez - 8}`; for (let i = 0; i < 17; i++) cut += `L${ex + (i % 2 ? -18 + i * .5 : 18 - i * .4)} ${ez - 7 + i * 1.35}`; ink(cut, 3, 'scratch'); // somebody didn't want you to see that
  const box = h('.sf-intro', {}, svg, h('p.sf-logo', { 'aria-hidden': 'true' }, WORLD_NAME), h('p.sf-skipnote', {}, 'Press any key to skip'));
  root.append(box); let over = false; const timers = [];
  const finish = () => { if (over) return; over = true; timers.forEach(clearTimeout); removeEventListener('keydown', skip, true); box.remove(); done(); };
  const skip = (e) => { if (e.type === 'keydown') { if (/^(Tab|Shift|Meta|Alt|Control)/.test(e.key)) return; e.preventDefault(); e.stopPropagation(); } if (!box.classList.contains('melt')) land(); finish(); };
  addEventListener('keydown', skip, true); box.onclick = skip;
  timers.push(setTimeout(() => { box.classList.add('melt'); land(); }, 4300), setTimeout(finish, 6900));
}
