// The opening: your journal, open on a desk. A taped-in page folds out, and the map draws itself in crayon. A dot sets off along the roads and each island appears as it arrives.
// Somebody scribbles out the one with the dark clouds round it, the places you've never been stay grey smudges, and the paper melts into the real sky.
import { along, at, doodles, drawing, roads, taped, wobble } from './atlas.js';
import { WORLD_NAME } from './quest.js';
import { h } from './ui.js';
import { HIDDEN, CHART, place } from './world/chart.js';

const FIRST = 1.25, DRAW = 1, GO = .72, DOTS = 13; // the page takes FIRST seconds to fold out. The dot waits DRAW seconds at each island while it's drawn, and takes GO to reach the next
const sets = (i) => FIRST + DRAW + i * (GO + DRAW), smooth = (e) => e * e * (3 - 2 * e), unsmooth = (y) => .5 - Math.sin(Math.asin(1 - 2 * y) / 3);

/** Plays over the top of everything. names: what you call the places you've been, by key. land() is called as the paper starts to melt; done() at the end, or when it's skipped. */
export function playIntro(root, stage, { land, done, names = {}, city = false, fallen: lost = false }) {
  const ROADS = city ? roads({ city, lost }) : [['highcrown', 'lostisle'], ...(lost ? [['lostisle', 'rootholm'], ['rootholm', 'emberfell']] : [['lostisle', 'sunspire'], ['sunspire', 'rootholm'], ['rootholm', 'emberfell']])]; // the road changes when the world does
  stage.shot([0, 230, 60], [0, 0, 1], { cut: true });
  const when = { highcrown: FIRST }; ROADS.forEach(([, b], i) => { when[b] ??= sets(i) + GO; }); let n = 0;
  const spots = Object.keys(CHART).filter((k) => (!HIDDEN.includes(k) || k === 'lostisle' || names[k]) && !(lost && k === 'sunspire')).map((k) => {
    const [x, y] = at(k, city), state = k === 'lostisle' && !city ? 'lost' : names[k] ? 'open' : 'unknown', t = when[k] ?? FIRST + 1.2 + n++ * .8; return h(`.sf-spot.${state}${place(k, city)[2] > 1 ? '.big' : ''}`, { style: `left:${x}%;top:${y}%;--t:${t}s` }, drawing(k, { state, city: city && k === 'lostisle' }), state === 'lost' ? null : h('b', {}, names[k] ?? '?'));
  });
  const trail = ROADS.flatMap(([a, b], i) => Array.from({ length: DOTS }, (_, j) => { const q = .16 + (j + .5) / DOTS * .68, [x, y] = along(a, b, q, city); return h('i.sf-step', { style: `left:${x.toFixed(2)}%;top:${y.toFixed(2)}%;animation-delay:${(sets(i) + unsmooth(q) * GO).toFixed(2)}s` }); }));
  const dot = h('i.sf-rove'), page = h('.sf-parch', {}, wobble(), doodles(), trail, spots, dot), leaf = taped(page, '.opening'), box = h('.sf-intro', { 'aria-hidden': 'true' }, h('.sf-desk', {}, h('i.sf-bookpage')), leaf, h('p.sf-logo', {}, WORLD_NAME), h('p.sf-skipnote', {}, 'Press any key to skip'));
  const total = sets(ROADS.length - 1) + GO + DRAW * .8; root.append(box); let over = false;
  const clock = dot.animate([{ opacity: 1 }, { opacity: 1 }], 1e6), secs = () => (clock.currentTime ?? 0) / 1000; // the same clock the drawing runs on, so a slow start holds up both
  const go = () => { if (over) return; const T = secs(); if (T > total + 3.4) return finish(); if (T > total + .8 && !box.classList.contains('melt')) { box.classList.add('melt'); land(); }
    const i = Math.max(0, Math.min(ROADS.length - 1, Math.floor((T - sets(0)) / (GO + DRAW)))), e = Math.max(0, Math.min(1, (T - sets(i)) / GO)), [x, y] = along(...ROADS[i], smooth(e), city); dot.style.left = `${x}%`; dot.style.top = `${y}%`; dot.style.visibility = T < FIRST ? 'hidden' : ''; const spare = leaf.offsetWidth - box.clientWidth; leaf.style.left = spare > 0 ? `${-Math.max(0, Math.min(spare, leaf.offsetWidth * x / 100 - box.clientWidth / 2))}px` : ''; requestAnimationFrame(go); }; requestAnimationFrame(go);
  const finish = () => { if (over) return; over = true; removeEventListener('keydown', skip, true); box.remove(); done(); };
  const skip = (e) => { if (e.type === 'keydown') { if (/^(Tab|Shift|Meta|Alt|Control)/.test(e.key)) return; e.preventDefault(); e.stopPropagation(); } if (!box.classList.contains('melt')) land(); finish(); };
  addEventListener('keydown', skip, true); box.onclick = skip;
}
