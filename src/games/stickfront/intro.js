// The opening: the travel map draws itself like a sketch. A dot sets off along the routes, each island is penciled in and then coloured as it arrives,
// somebody scratches out the middle, and the paper melts into the real sky.
import { WORLD_NAME } from './quest.js';
import { ROUTES, at, along } from './atlas.js';
import { h } from './ui.js';
import { CHART, HIDDEN, portrait } from './world/chart.js';

const NAMES = { highcrown: 'Highcrown', quay: 'Liberty Quay', sunspire: 'Sunspire', emberfell: 'Emberfell', mirrormere: 'Mirrormere' }, FIRST = .5, LEG = .78, DOTS = 13;

/** Plays over the top of everything. land() is called as the paper starts to melt; done() at the end, or when it's skipped. */
export function playIntro(root, stage, { land, done }) {
  stage.shot([0, 230, 60], [0, 0, 1], { cut: true });
  const when = { mirrormere: .15 }; ROUTES.forEach(([, b], i) => { when[b] ??= FIRST + (i + 1) * LEG - .25; }); let n = 0;
  const spots = Object.keys(CHART).filter((k) => k !== 'evermade' && !HIDDEN.includes(k)).map((k) => { const [x, y] = at(k), big = CHART[k][2] > 1, t = when[k] ?? 1.1 + n++ * .7; return h(`.sf-spot${big ? '.big' : ''}`, { style: `left:${x}%;top:${y}%;--t:${t}s` }, portrait(k, .3), NAMES[k] ? h('b', {}, NAMES[k]) : null); });
  const trail = ROUTES.flatMap(([a, b], i) => Array.from({ length: DOTS }, (_, j) => { const q = .16 + (j + .5) / DOTS * .68, [x, y] = along(a, b, q); return h('i.sf-step', { style: `left:${x.toFixed(2)}%;top:${y.toFixed(2)}%;animation-delay:${(FIRST + (i + q) * LEG).toFixed(2)}s` }); }));
  const [ex, ez] = at('evermade'), N = 'http://www.w3.org/2000/svg', svg = document.createElementNS(N, 'svg'), cut = document.createElementNS(N, 'path'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); let d = `M${ex - 6} ${ez - 7}`; for (let i = 0; i < 15; i++) d += `L${ex + (i % 2 ? -6 + i * .15 : 6 - i * .12)} ${ez - 6 + i * 1.05}`; cut.setAttribute('d', d); cut.setAttribute('pathLength', 1); svg.append(cut);
  const dot = h('i.sf-rove'), page = h('.sf-parch', {}, h('i.sf-frame'), svg, trail, spots, dot), box = h('.sf-intro', { 'aria-hidden': 'true' }, page, h('p.sf-logo', {}, WORLD_NAME), h('p.sf-skipnote', {}, 'Press any key to skip'));
  const total = FIRST + ROUTES.length * LEG, born = performance.now(); cut.style.animationDelay = `${total + .1}s`; root.append(box); let over = false; const timers = [];
  const go = (now) => { if (over) return; const q = Math.max(0, ((now - born) / 1000 - FIRST) / LEG), i = Math.min(ROUTES.length - 1, Math.floor(q)), e = Math.min(1, q - i), [x, y] = along(...ROUTES[i], e * e * (3 - 2 * e)); dot.style.left = `${x}%`; dot.style.top = `${y}%`; const spare = page.offsetWidth - box.clientWidth; page.style.left = spare > 0 ? `${-Math.max(0, Math.min(spare, page.offsetWidth * x / 100 - box.clientWidth / 2))}px` : "0"; requestAnimationFrame(go); }; requestAnimationFrame(go);
  const finish = () => { if (over) return; over = true; timers.forEach(clearTimeout); removeEventListener('keydown', skip, true); box.remove(); done(); };
  const skip = (e) => { if (e.type === 'keydown') { if (/^(Tab|Shift|Meta|Alt|Control)/.test(e.key)) return; e.preventDefault(); e.stopPropagation(); } if (!box.classList.contains('melt')) land(); finish(); };
  addEventListener('keydown', skip, true); box.onclick = skip;
  timers.push(setTimeout(() => { box.classList.add('melt'); land(); }, (total + 1.2) * 1000), setTimeout(finish, (total + 3.8) * 1000));
}
