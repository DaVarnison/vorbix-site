// The opening: the travel map draws itself like a sketch. A dot sets off along the routes, each island is penciled in and then coloured as it arrives,
// somebody scratches out the middle, and the paper melts into the real sky.
import { WORLD_NAME } from './quest.js';
import { ROUTES, at, along } from './atlas.js';
import { h } from './ui.js';
import { CHART, HIDDEN, portrait } from './world/chart.js';

const NAMES = { highcrown: 'Highcrown', quay: 'Liberty Quay', sunspire: 'Sunspire', emberfell: 'Emberfell', mirrormere: 'Mirrormere', lostisle: 'The Lost Isle' }, FIRST = .2, DRAW = 1, GO = .72, DOTS = 13; // the dot waits DRAW seconds at each island while it's drawn, and takes GO to reach the next
const sets = (i) => FIRST + DRAW + i * (GO + DRAW), smooth = (e) => e * e * (3 - 2 * e), unsmooth = (y) => .5 - Math.sin(Math.asin(1 - 2 * y) / 3);

/** Plays over the top of everything. land() is called as the paper starts to melt; done() at the end, or when it's skipped. */
export function playIntro(root, stage, { land, done, city = false, fallen = false }) {
  const ROADS = fallen ? [['mirrormere', 'highcrown'], ['highcrown', 'quay'], ...(city ? [['quay', 'lostisle'], ['lostisle', 'emberfell']] : [['quay', 'emberfell']]), ['emberfell', 'highcrown']] : ROUTES; // the road changes when the world does
  stage.shot([0, 230, 60], [0, 0, 1], { cut: true });
  const when = { mirrormere: FIRST }; ROADS.forEach(([, b], i) => { when[b] ??= sets(i) + GO; }); let n = 0;
  const spots = Object.keys(CHART).filter((k) => k !== 'middle' && (!HIDDEN.includes(k) || (city && k === 'lostisle')) && !(fallen && k === 'sunspire')).map((k) => { const mine = city && k === 'lostisle'; const [x, y] = at(k), big = CHART[k][2] > 1, t = when[k] ?? 1.6 + n++ * 1.3; return h(`.sf-spot${big ? '.big' : ''}${mine ? '.city' : ''}`, { style: `left:${x}%;top:${y}%;--t:${t}s` }, portrait(k, .3, mine), NAMES[k] ? h('b', {}, NAMES[k]) : null); });
  const trail = ROADS.flatMap(([a, b], i) => Array.from({ length: DOTS }, (_, j) => { const q = .16 + (j + .5) / DOTS * .68, [x, y] = along(a, b, q); return h('i.sf-step', { style: `left:${x.toFixed(2)}%;top:${y.toFixed(2)}%;animation-delay:${(sets(i) + unsmooth(q) * GO).toFixed(2)}s` }); }));
  const [ex, ez] = at('middle'), N = 'http://www.w3.org/2000/svg', svg = document.createElementNS(N, 'svg'), cut = document.createElementNS(N, 'path'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); let d = `M${ex - 6} ${ez - 7}`; for (let i = 0; i < 15; i++) d += `L${ex + (i % 2 ? -6 + i * .15 : 6 - i * .12)} ${ez - 6 + i * 1.05}`; cut.setAttribute('d', d); cut.setAttribute('pathLength', 1); svg.append(cut);
  const dot = h('i.sf-rove'), page = h('.sf-parch', {}, h('i.sf-frame'), city ? null : svg, trail, spots, dot), box = h('.sf-intro', { 'aria-hidden': 'true' }, page, h('p.sf-logo', {}, WORLD_NAME), h('p.sf-skipnote', {}, 'Press any key to skip'));
  const total = sets(ROADS.length - 1) + GO; cut.style.animationDelay = `${total + .1}s`; root.append(box); let over = false;
  const clock = dot.animate([{ opacity: 1 }, { opacity: 1 }], 1e6), secs = () => (clock.currentTime ?? 0) / 1000; // the same clock the drawing runs on, so a slow start holds up both
  const go = () => { if (over) return; const T = secs(); if (T > total + 3.8) return finish(); if (T > total + 1.2 && !box.classList.contains('melt')) { box.classList.add('melt'); land(); }
    const i = Math.max(0, Math.min(ROADS.length - 1, Math.floor((T - sets(0)) / (GO + DRAW)))), e = Math.max(0, Math.min(1, (T - sets(i)) / GO)), [x, y] = along(...ROADS[i], smooth(e)); dot.style.left = `${x}%`; dot.style.top = `${y}%`; const spare = page.offsetWidth - box.clientWidth; page.style.left = spare > 0 ? `${-Math.max(0, Math.min(spare, page.offsetWidth * x / 100 - box.clientWidth / 2))}px` : "0"; requestAnimationFrame(go); }; requestAnimationFrame(go);
  const finish = () => { if (over) return; over = true; removeEventListener('keydown', skip, true); box.remove(); done(); };
  const skip = (e) => { if (e.type === 'keydown') { if (/^(Tab|Shift|Meta|Alt|Control)/.test(e.key)) return; e.preventDefault(); e.stopPropagation(); } if (!box.classList.contains('melt')) land(); finish(); };
  addEventListener('keydown', skip, true); box.onclick = skip;
}
