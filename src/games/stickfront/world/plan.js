// A plan of one island, the way you'd draw it if you had walked it: the ground from side to side, what stands on it, and the ropes and steps between.
import { B, BLOCKS } from '../land.js';
import { picture } from './paint.js';

const P = 10, INK = '#3d2a48', SKIP = /^(bank|far|cloud|cloudbed|spray|bunting|ringwall|skygate|blot|haze|drip|torch)/;
/** Ground, by what it's made of. */
const GROUND = { aurel: '#c99a6b', veyra: '#a98a5e', solhaven: '#e2bd7c', cindral: '#8d7f92', ember: '#8d7f92' }, TURF = { grass: '#a3bf55', snow: '#eef5ff', sand: '#eccb86', ash: '#b9a9b4' };
/** Somebody's hand, never quite straight. */
const shake = (n) => Math.sin(n * 1.7) * .9 + Math.sin(n * .61 + 2) * 1.1;

/**
 * isle: what its build() gives you. deep: you've been under the street, so you know what's there.
 * Gives back the drawing, and at(c, r): where a place is on it, in percent.
 */
export function plan(isle, { deep = false } = {}) {
  const L = isle.land, solid = (c, r) => BLOCKS[L.get(c, r)].solid, tops = isle.top.filter((r) => r != null), street = Math.max(...tops), near = isle.pics.filter((p) => !SKIP.test(p.name) && p.z > -7.2 && p.name !== 'buried' && p.name !== 'middle');
  let low = street + 8; if (deep) for (let r = L.rows - 1; r > street; r--) { let n = 0; for (let c = 0; c < L.cols; c++) n += isle.wall[r * L.cols + c] && !solid(c, r) ? 1 : 0; if (n > 4) { low = Math.max(low, r + 4); break; } }
  low = Math.min(L.rows, low); const c0 = Math.max(0, isle.top.findIndex((r) => r != null) - 4), c1 = Math.min(L.cols, L.cols - [...isle.top].reverse().findIndex((r) => r != null) + 4), high = Math.min(Math.min(...tops) - 24, 4), rows = low - high, cols = c1 - c0;
  const c = document.createElement('canvas'), g = c.getContext('2d'), x = (q) => (q - c0) * P, y = (r) => (r - high) * P, under = (p) => p.r > (isle.top[Math.round(p.c)] ?? street) + 1, made = new Map(); c.width = cols * P; c.height = rows * P; g.lineCap = g.lineJoin = 'round';
  const put = (p) => { const k = p.z > -4 ? .3 : .22, id = `${p.name}${JSON.stringify(p.o)}${k}`; let a = made.get(id); if (!a) { try { a = picture(p.name, p.o, k, p.hand ?? null); } catch { return; } made.set(id, a); } const w = a.w * 2 * P, h = a.h * 2 * P; g.globalAlpha = p.z > -3.4 ? 1 : p.z > -5.5 ? .62 : .4; g.drawImage(a.canvas, x(p.c + .5) - w / 2, y(p.r) - p.up * 2 * P - h + 1, w, h); g.globalAlpha = 1; };
  near.filter((p) => !under(p)).sort((m, n) => m.z - n.z).forEach(put);
  // the ground: one shape, inked round the outside, then coloured in with the side of a crayon
  const cells = (ok) => { g.beginPath(); for (let r = Math.max(0, high); r < low; r++) for (let q = c0; q < c1; q++) if (ok(q, r)) { let e = q; while (e < c1 && ok(e, r)) e++; g.rect(x(q) - .5, y(r) - .5, (e - q) * P + 1, P + 1); q = e; } };
  const known = (q, r) => deep || isle.top[q] == null || r <= isle.top[q] + 6, thin = (q, r) => L.thin.has(r * L.cols + q) || isle.perches.has(r * L.cols + q), rock = (q, r) => solid(q, r) && !thin(q, r) && known(q, r), hole = (q, r) => deep && !solid(q, r) && !!isle.wall[r * L.cols + q], edge = (q) => isle.top[q] + 5 + Math.round(shake(q * .5) * .8);
  const mass = (q, r) => (deep ? rock(q, r) || hole(q, r) || (thin(q, r) && !!isle.wall[r * L.cols + q]) : isle.top[q] != null && r >= isle.top[q] && r <= edge(q) && L.get(q, isle.top[q]) !== 0);
  const shape = document.createElement('canvas'), s = shape.getContext('2d'); shape.width = c.width; shape.height = c.height; s.fillStyle = INK; for (let r = Math.max(0, high); r < low; r++) for (let q = c0; q < c1; q++) if (mass(q, r)) s.fillRect(x(q) - 2.4, y(r) - 2.4 + shake(q + r) * .5, P + 4.8, P + 4.8); g.drawImage(shape, 0, 0);
  g.save(); cells(mass); g.clip(); g.fillStyle = GROUND[isle.nation] ?? '#c99a6b'; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = 'rgba(255, 246, 224, .3)'; g.lineWidth = 5; for (let i = -c.height; i < c.width; i += 15) { g.beginPath(); g.moveTo(i, c.height); g.lineTo(i + c.height * .8 + shake(i) * 3, 0); g.stroke(); } g.restore();
  if (deep) { g.save(); cells(hole); g.clip(); g.fillStyle = '#6b5a78'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = 'rgba(247, 236, 208, .12)'; for (let i = 0; i < c.width; i += 22) g.fillRect(i, 0, 9, c.height); g.restore(); }
  for (const [id, col] of [[B.water, '#6fc0e6'], [B.lava, '#f0803c']]) { g.fillStyle = col; cells((q, r) => L.get(q, r) === id && (deep || known(q, r))); g.fill(); }
  if (deep) near.filter(under).sort((m, n) => m.z - n.z).forEach(put);
  // what you walk on
  const walk = (ok, col, w) => { g.strokeStyle = INK; g.lineWidth = w + 3; for (const pass of [0, 1]) { if (pass) { g.strokeStyle = col; g.lineWidth = w; } for (let r = Math.max(0, high); r < low; r++) for (let q = c0; q < c1; q++) if (ok(q, r)) { let e = q; while (e < c1 && ok(e, r)) e++; g.beginPath(); g.moveTo(x(q) + 2, y(r) + 2 + shake(q + r) * .4); g.lineTo(x(e) - 2, y(r) + 2 + shake(e + r) * .4); g.stroke(); q = e; } } };
  walk((q, r) => isle.top[q] === r && solid(q, r), TURF[isle.field] ?? TURF.grass, 5); walk((q, r) => thin(q, r) && solid(q, r) && isle.top[q] !== r && (deep || isle.top[q] == null || r < isle.top[q]), '#d9a765', 3);
  if (deep) walk((q, r) => solid(q, r) && !thin(q, r) && hole(q, r - 1), '#e9d9b2', 2.4);
  for (const q of L.ropes) { const X = q.x / 20, a = (q.y0 - L.y0) / 20 + 1, b = (q.y1 - L.y0) / 20; if (!deep && b > street + 3) continue; for (const [col, w, dash] of [[INK, 5, []], ['#f3dca4', 2.4, [5, 4]]]) { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash); g.beginPath(); g.moveTo(x(X), y(a)); g.lineTo(x(X) + 1, y(b)); g.stroke(); } g.setLineDash([]); }
  return { canvas: c, w: c.width, h: c.height, at: (q, r) => [(q + .5 - c0) / cols * 100, (r - high) / rows * 100], street, foot: (q, r) => { for (let n = Math.max(0, r ?? isle.top[Math.round(q)] ?? street); n < L.rows; n++) if (solid(Math.round(q), n)) return n; return street; } };
}
