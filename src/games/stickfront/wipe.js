// Going from one place to another. How it looks says what sort of move it is, so you always know where you are:
//   door     a ring closes round you, and opens round you on the other side
//   bank     two banks of cloud come together, for ships and long ways
//   left, right   one bank blows across, the way you're walking
//   lids     your eyes shut, and open again
//   plain    a pale fade, for menus
// Drawn by the rules in docs/art-style.md: plum ink outside, violet in the shade, a curl of wind.
import { h } from './ui.js';

const INK = '#2b1a33', NS = 'http://www.w3.org/2000/svg';
const svg = (box, inner, cls) => { const e = document.createElementNS(NS, 'svg'); e.setAttribute('viewBox', box); e.setAttribute('preserveAspectRatio', 'none'); e.setAttribute('class', cls); e.setAttribute('aria-hidden', 'true'); e.innerHTML = inner; return e; };
/** The edge of a bank of cloud, top to bottom: lumps of different sizes, none of them round. */
const LUMPS = [128, 70, 176, 96, 60, 150, 84, 190, 66, 118];
const edge = (x, seed) => { let y = -40, d = `L${x} -40`, i = seed; while (y < 940) { const w = LUMPS[i % 10], o = w * .42, dip = ((i * 13) % 5) * 7 - 14; d += ` C${x + o} ${y - w * .1} ${x + o * 1.25} ${y + w * .98} ${x + dip} ${y + w}`; y += w; i++; } return d; };
const curl = (x, y, s) => `<path d="M${x} ${y}c${30 * s} ${-26 * s} ${74 * s} ${-6 * s} ${58 * s} ${22 * s}c${-10 * s} ${17 * s} ${-36 * s} ${6 * s} ${-27 * s} ${-9 * s}" fill="none" stroke="#c9b6e6" stroke-width="5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
const bank = (cls, seed) => svg('0 0 620 900', `<path d="M-40 -20 ${edge(500, seed)} L-40 940Z" fill="#b9a4dc" stroke="${INK}" stroke-width="6" vector-effect="non-scaling-stroke"/><path d="M-40 -20 ${edge(468, seed)} L-40 940Z" fill="#fffaf0"/><path d="M-40 -20 ${edge(330, seed + 3)} L-40 940Z" fill="#f3ecff" opacity=".8"/>${curl(300, 200, 1.3)}${curl(150, 470, 1)}${curl(330, 690, 1.1)}`, `sf-bank ${cls}`);

export const WIPES = ['door', 'bank', 'left', 'right', 'lids', 'plain'];
/** Puts the drawings for every kind behind whatever else is on the layer. Returns a function that gets one ready: how it looks, and where on the screen you are. */
export function createWipe(layer) {
  const ring = h('i.sf-ring'), lids = [h('i.sf-lid.up'), h('i.sf-lid.down')]; layer.prepend(bank('a', 2), bank('b', 9), ring, ...lids);
  return (how, at) => { layer.dataset.how = how; if (how === 'door') { const [x, y] = at ?? [layer.clientWidth / 2, layer.clientHeight / 2]; ring.style.left = `${x}px`; ring.style.top = `${y}px`; } };
}
