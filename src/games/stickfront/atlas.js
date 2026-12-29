// The travel map: a sheet of old parchment with every island painted on it, and the card you get when you choose one.
import { glyph, itemArt } from './icons.js';
import { btn, h } from './ui.js';
import { CHART, portrait } from './world/chart.js';
import { picture } from './world/paint.js';

export const at = (k) => { const [x, z] = CHART[k]; return [(x + 130) / 246 * 100, (z + 76) / 146 * 100]; };
/** The road between the capitals, in the order the opening draws it. */
export const ROUTES = [['mirrormere', 'highcrown'], ['highcrown', 'quay'], ['quay', 'sunspire'], ['sunspire', 'emberfell'], ['emberfell', 'highcrown']];
/** A point part of the way along a route, on the map, in percent. */
export const along = (a, b, q) => { const [x0, y0] = at(a), [x1, y1] = at(b), p = 1 - q; return [x0 * p * p + (x0 + x1) * p * q + x1 * q * q, y0 * p * p + (y0 + y1 - 10) * p * q + y1 * q * q]; };
const bar = (done, of) => h('i.sf-bar', { style: `--k:${of ? Math.round(done / of * 100) : 0}%` });

/** places: [{ key, name, note, state: here | open | shut | heard | unknown, done, of }]. pick(place) is called when one is chosen. */
export function atlas({ places, here, bridge, spans = [], gone = [], pick }) {
  const N = 'http://www.w3.org/2000/svg', lines = document.createElementNS(N, 'svg'); lines.setAttribute('viewBox', '0 0 100 100'); lines.setAttribute('preserveAspectRatio', 'none'); lines.setAttribute('aria-hidden', 'true');
  for (const [i, [a, b]] of [...ROUTES, ...(!gone.includes('sunspire') ? [] : places.some((p) => p.city) ? [['quay', 'lostisle'], ['lostisle', 'emberfell']] : [['quay', 'emberfell']])].entries()) { if ((!i && !bridge) || gone.includes(a) || gone.includes(b)) continue; const [x0, y0] = at(a), [x1, y1] = at(b), p = document.createElementNS(N, 'path'), mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - 5; p.setAttribute('d', `M${x0} ${y0}Q${mx} ${my} ${x1} ${y1}`); lines.append(p); }
  for (const [a, b] of spans) { const [x0, y0] = at(a), [x1, y1] = at(b), p = document.createElementNS(N, 'path'); p.setAttribute('d', `M${x0} ${y0}L${x1} ${y1}`); p.classList.add('span'); lines.append(p); }
  const ship = picture('ship', { w: 9, sail: '#fff6e2', stripe: '#2fc4bc' }, .35).canvas; ship.className = 'sf-mapship'; const move = (k) => { const [x, y] = at(k); ship.style.left = `${x}%`; ship.style.top = `${y}%`; }; move(here);
  const page = h('.sf-parch', {}, lines, places.map((p) => { const [x, y] = at(p.key), known = p.state !== 'unknown'; return btn(`sf-spot.${p.state}${CHART[p.key][2] > 1 ? '.big' : ''}${p.city ? '.city' : ''}${p.hub ? '.hub' : ''}`, [portrait(p.key, .3, p.city), h('b', {}, known ? p.name : '?'), p.of ? bar(p.done, p.of) : null, h('span', {}, p.note)].filter(Boolean), () => pick(p), { style: `left:${x}%;top:${y}%`, 'aria-label': `${known ? p.name : 'Unknown island'}. ${p.note}` }); }), ship, [0, 1, 2, 3, 4].map((i) => h('i.sf-drift', { style: `--y:${[8, 30, 55, 76, 90][i]}%;--t:${[70, 95, 82, 110, 64][i]}s;--d:-${[10, 60, 35, 90, 20][i]}s;--w:${[190, 260, 150, 230, 170][i]}px` })));
  /** Slides the ship over to where you're going, then calls back. */
  const go = (k, done, sky) => { if (sky) { const b = picture('balloon', {}, .5).canvas; b.className = 'sf-mapship sky'; b.style.left = ship.style.left; b.style.top = ship.style.top; ship.replaceWith(b); void b.offsetWidth; const [x, y] = at(k); b.style.left = `${x}%`; b.style.top = `${y}%`; return setTimeout(done, 1500); } const [x] = at(k); ship.classList.toggle('back', x < at(here)[0]); move(k); setTimeout(done, 1500); };
  const roll = h('.sf-roll', {}, page); requestAnimationFrame(() => { roll.scrollLeft = page.clientWidth * at(here)[0] / 100 - roll.clientWidth / 2; }); return { el: roll, go };
}

/** The card for one island. hard: 1 to 5. prize: something from icons.js you win there, and whether you have it. */
export function islandCard({ place, unknown, about, hard, prize, won, label, note, go, close }) {
  return h('.sf-veil', { onclick: (e) => e.target === e.currentTarget && close() }, h(`.sf-card${unknown ? '.unknown' : ''}`, { role: 'dialog', 'aria-label': unknown ? 'Unknown island' : place.name }, h('.sf-poster', {}, portrait(place.key, .5, place.city)), h('.sf-cardside', {}, h('h2', {}, unknown ? '? ? ?' : place.name),
    !hard ? null : h('.sf-hard', {}, h('span', {}, 'Difficulty'), h('span.sf-pips', { role: 'img', 'aria-label': `${hard} out of 5` }, [1, 2, 3, 4, 5].map((n) => { const g = glyph('sword'); if (n <= hard) g.classList.add('on'); return g; }))), prize ? h(`.sf-prize${won ? '.won' : ''}`, {}, itemArt(prize), h('span', {}, won ? 'Its anchor is safe, and you have its seal' : 'It has a great anchor, and a seal to earn')) : null,
    place.of ? h('.sf-hard', {}, h('span', {}, 'Story'), bar(place.done, place.of), h('span', {}, `${Math.round(place.done / place.of * 100)}%`)) : null, h('p.sf-torn', {}, about), note ? h('p.sf-fine', {}, note) : null, h('.sf-row', {}, btn('sf-small', 'Back', close), go ? btn('sf-play', label, go) : null))));
}
