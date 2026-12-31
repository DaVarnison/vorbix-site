// The boxes, bars and buttons on the screen, drawn in Windcut like everything else: a wobbly outline that is heavier
// at the bottom right, warm light at the top left, violet shade at the bottom right, and a curl of wind in the corner.
// Each is one picture. The page cuts it in nine and stretches the middle, so one drawing fits a box of any size.
const INK = '#2b1a33', f1 = (n) => n.toFixed(1), url = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
/** The same wobble every time, for the same number. */
const dice = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
const smooth = (P) => { const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], q = P.length; let d = `M${m(P[q - 1], P[0]).map(f1)}`; for (let i = 0; i < q; i++) d += `Q${P[i].map(f1)} ${m(P[i], P[(i + 1) % q]).map(f1)}`; return `${d}Z`; };
/** A box somebody drew without a ruler. r: how round the corners are, w: how much the hand shakes. */
function box(x, y, wide, high, r, w, seed) {
  const R = dice(seed), j = () => (R() - .5) * 2 * w, P = [], side = (x0, y0, x1, y1) => { for (const k of [0, .33, .67, 1]) P.push([x0 + (x1 - x0) * k + j(), y0 + (y1 - y0) * k + j()]); };
  side(x + r, y, x + wide - r, y); side(x + wide, y + r, x + wide, y + high - r); side(x + wide - r, y + high, x + r, y + high); side(x, y + high - r, x, y + r); return smooth(P);
}
const curl = (x, y, s, col, w = 3) => `<path d="M${x} ${y}c${-14 * s} ${2 * s} ${-26 * s} ${-3 * s} ${-25 * s} ${-13 * s}c${.6 * s} ${-9 * s} ${13 * s} ${-9 * s} ${12.500 * s} ${-1.500 * s}c0 ${4.500 * s} ${-6 * s} ${4.500 * s} ${-6.500 * s} ${1 * s}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
/** @param {{ w?: number, h?: number, r?: number, wob?: number, fill: string, lit?: string, low?: string, ink?: number, curl?: string, extra?: string, seed?: number }} o */
function frame({ w = 160, h = 120, r = 15, wob = 1.4, fill, lit = '#fffdf4', low = '#cfb8d6', ink = 5, curl: c, extra = '', seed = 7 }) {
  const out = box(3, 3, w - 6, h - 6, r + 2, wob, seed), hole = box(3 + ink * .8, 3 + ink * .75, w - 6 - ink * 2, h - 6 - ink * 2.15, r, wob * .7, seed + 4);
  return url(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="${out}" fill="${INK}"/><clipPath id="a"><path d="${hole}"/></clipPath><g clip-path="url(#a)"><rect width="${w}" height="${h}" fill="${low}"/><path d="${box(0, 0, w - ink * 2.4, h - ink * 2.6, r, wob * .7, seed + 9)}" fill="${lit}"/><path d="${box(ink * 1.7, ink * 1.7, w - ink * 4.3, h - ink * 4.5, r - 2, wob * .7, seed + 2)}" fill="${fill}"/>${c ? curl(w - 13, h - 14, .8, c) : ''}${extra}</g></svg>`);
}
/** A round one, for buttons. */
function disc(fill, lit, low, seed) {
  const ring = (cx, cy, r, w, n) => { const R = dice(n); return smooth(Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, q = r * 1.03 + (R() - .5) * w; return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; })); };
  return url(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="${ring(50.5, 51, 47, 2.4, seed)}" fill="${INK}"/><clipPath id="a"><path d="${ring(49, 48.500, 41, 2, seed + 3)}"/></clipPath><g clip-path="url(#a)"><rect width="100" height="100" fill="${low}"/><path d="${ring(45, 43, 41, 2, seed + 5)}" fill="${fill}"/><path d="M13 47C14 27 27 14 46 12" fill="none" stroke="${lit}" stroke-width="6" stroke-linecap="round"/></g></svg>`);
}
/** The trough of a bar, with a brass end on the left for its picture to sit on. */
const trough = (seed) => frame({ w: 220, h: 40, r: 12, wob: 1.1, fill: '#3b2a4c', lit: '#24152f', low: '#5a4670', ink: 4, seed });
const boss = (art) => url(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><path d="M30 2C46 1 58 13 58 30 59 47 47 59 31 58 14 59 1 47 2 30 2 13 14 2 30 2Z" fill="${INK}"/><path d="M29 6.500C43 6 53 16 53 29 53 43 43 53 29 52.500 16 53 6.500 43 6.500 29 6.500 16 16 7 29 6.500Z" fill="#a8641f"/><path d="M27 7C40 6 49 15 49 27 49 40 40 48 27 48 15 48 7 40 7 28 7 16 16 7 27 7Z" fill="#ffc94d"/><path d="M12 26C13 18 18 13 25 12" fill="none" stroke="#fff3c4" stroke-width="4" stroke-linecap="round"/>${art}</svg>`);
const both = (d, col, w = 5, line = false) => `<path d="${d}" fill="${line ? 'none' : INK}" stroke="${INK}" stroke-width="${line ? w + 6.500 : w}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="${line ? 'none' : col}" stroke="${line ? col : 'none'}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;

/** The satchel on the Menu button. */
export const SATCHEL = `<svg viewBox="0 0 120 112" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round"><path d="M37 34C35 8 83 6 84 33" fill="none" stroke="${INK}" stroke-width="15"/><path d="M37 34C35 8 83 6 84 33" fill="none" stroke="#a8602c" stroke-width="6.500"/>
<path d="M18 38C40 31 82 31 103 37 109 58 111 80 107 97 80 106 40 106 14 98 9 78 11 56 18 38Z" fill="${INK}" stroke="${INK}" stroke-width="9"/><path d="M18 38C40 31 82 31 103 37 109 58 111 80 107 97 80 106 40 106 14 98 9 78 11 56 18 38Z" fill="#8a4524"/><path d="M18 40C40 33 80 33 98 38 103 58 104 76 101 92 76 99 40 99 15 94 11 76 12 57 18 40Z" fill="#c9793a"/>
<ellipse cx="59" cy="39" rx="42" ry="7" fill="#3a1d2a" stroke="${INK}" stroke-width="4"/><g class="flap"><path d="M13 35C40 25 82 25 108 34 111 52 103 65 86 69 70 73 48 73 34 69 17 65 9 52 13 35Z" fill="${INK}" stroke="${INK}" stroke-width="6"/><path d="M13 35C40 25 82 25 108 34 111 52 103 65 86 69 70 73 48 73 34 69 17 65 9 52 13 35Z" fill="#b9652f"/><path d="M14 35C40 26 80 26 103 34 105 48 97 59 82 63 68 66 48 66 35 63 20 59 11 49 14 35Z" fill="#e59a4e"/><path d="M20 40C38 33 58 32 72 33" fill="none" stroke="#ffd79a" stroke-width="4.500"/><path d="M24 57C42 66 78 66 96 56" fill="none" stroke="#a8602c" stroke-width="2.600" stroke-dasharray="6 6"/>
<path d="M49 58C56 56 66 56 73 58 75 68 74 78 71 85 65 88 56 88 50 85 47 77 47 67 49 58Z" fill="${INK}" stroke="${INK}" stroke-width="7"/><path d="M49 58C56 56 66 56 73 58 75 68 74 78 71 85 65 88 56 88 50 85 47 77 47 67 49 58Z" fill="#ffc62e"/><path d="M61 86C67 84 71 78 72 62 75 68 74 78 71 85 68 87 64 87 61 86Z" fill="#e8792b"/><path d="M66 78C57 80 53 74 56 69 59 64 67 66 65 71" fill="none" stroke="${INK}" stroke-width="3.400"/></g></g></svg>`;

/** The gust a boss's name comes in on: a hot ribbon of wind with torn ends and a curl at each side. */
const gust = () => { const d = 'M4 70C60 58 96 40 170 30 90 34 66 22 30 26 130 6 300 14 470 9 640 5 790 16 968 12 930 26 890 30 850 34 920 38 962 52 996 64 930 62 900 74 846 82 900 88 930 98 964 100 800 116 640 104 500 111 330 118 170 106 26 112 70 100 110 96 150 90 100 88 50 80 4 70Z', t = 'fill="none" stroke-linecap="round"'; return url(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -4 1020 128" preserveAspectRatio="none"><path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="13" stroke-linejoin="round"/><clipPath id="a"><path d="${d}"/></clipPath><path d="${d}" fill="#c93a45"/><g clip-path="url(#a)"><path d="M0 0H1000V26C760 16 640 34 470 26 300 20 150 40 0 52Z" fill="#ee7c55"/><path d="M0 128V104C200 92 340 104 520 96 700 88 860 96 1000 78V128Z" fill="#8a2a58"/><path d="M120 60C190 52 220 66 280 58M720 64C790 56 830 70 900 60M200 80C230 76 250 82 280 78M730 44C760 40 790 48 830 42" ${t} stroke="#fff6df" stroke-opacity=".5" stroke-width="4"/></g></svg>`); };

/** Every frame, as the page's own colours are: names it can use anywhere. */
const FRAMES = { gust,
  card: () => frame({ fill: '#fff6df', curl: '#e6cfa0', seed: 11 }),
  note: () => frame({ fill: '#f7e6bd', lit: '#fffbe9', low: '#c9a9c0', curl: '#dcbf85', seed: 23 }),
  say: () => frame({ fill: '#ffffff', lit: '#ffffff', low: '#ddd3ee', r: 22, wob: 1.1, seed: 31 }),
  gold: () => frame({ fill: '#ffc93c', lit: '#fff0a8', low: '#e8792b', seed: 43 }),
  plain: () => frame({ fill: '#fff6df', wob: 1.2, seed: 59 }),
  sign: () => frame({ w: 200, h: 120, r: 11, wob: 1.8, fill: '#a9653a', lit: '#dc9a5f', low: '#6d3a45', seed: 71, extra: `<g fill="none" stroke="#83472c" stroke-width="2.500" stroke-linecap="round"><path d="M14 17C70 14 130 19 186 15M16 104C70 107 120 102 184 105"/></g><path d="${box(17, 21, 165, 78, 9, 1.300, 77)}" fill="${INK}"/><path d="${box(20, 24, 159, 71, 8, 1.200, 79)}" fill="#fff6df"/><g fill="${INK}"><circle cx="12.500" cy="60" r="5"/><circle cx="187" cy="60" r="5"/></g><g fill="#ffc94d"><circle cx="12" cy="59.500" r="2.800"/><circle cx="186.500" cy="59.500" r="2.800"/></g>` }),
  bar: () => trough(83), bar2: () => trough(97), pad: () => disc('#fff6df', '#ffffff', '#cfb8d6', 29), hit: () => disc('#e5534c', '#ffc3a8', '#a92b62', 37), sky: () => disc('#4fb0ea', '#d3f0ff', '#3a63b4', 13), glow: () => disc('#ffc93c', '#fff3c4', '#e8792b', 19),
  life: () => boss(both('M24 13.500h9.500v9.500H43v9.500h-9.500V42H24v-9.500h-9.500V23H24z', '#e5404f', 5)), wind: () => boss(both('M43 36C32 40 16 38 16 26 16 14 34 12 34 23 34 30 25 30 25 25', '#4aa8f0', 5.500, true)),
};
/** Puts the frames on the page, once. */
export function hang(root) { for (const [k, draw] of Object.entries(FRAMES)) root.style.setProperty(`--f-${k}`, draw()); }
