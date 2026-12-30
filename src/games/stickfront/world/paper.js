// Draws the walkable islands like a paper theatre: the ground is one painted strip in front, and houses, streets, far islands and clouds are flat pictures standing further and further back.
import * as THREE from 'three';
import { B, BLOCKS, CELL } from '../land.js';
import { Batch } from './figures.js';
import { FACTIONS } from '../data.js';
import { SKIES, airship, dispose, lights, rand, sky } from './kit.js';
import { INK as PLUM, faded, mix, picture, shade } from './paint.js';
let INK = PLUM;
import { X, Y } from './places.js';

const STRIP = 16, FRONT = .55, BACK = -1.9, ROAD = -2.7, DEEP = -16, touch = typeof matchMedia !== 'undefined' && matchMedia('(hover: none)').matches, DOT = touch ? 22 : 32; // DOT: pixels in one block of ground
const hash = (a, b, c = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); };
const SOFT = new Set(['grass', 'dirt', 'stone', 'cobble', 'sand', 'gravel', 'mossy', 'coal', 'skystone', 'gold', 'path', 'sand_block', 'snow', 'basalt', 'red_rock'].map((n) => B[n])), LEAF = new Set([B.leaf, B.blossom]), HULL = new Set([B.plank, B.dark_plank, B.gold]);
const PLAIN = { block: '#b5aca0', brick: '#c3bbb2', sandstone: '#dcae68', sand_brick: '#c98f4e', plank: '#b07c46', dark_plank: '#8a5a34', pine_plank: '#c99a5c', log: '#7a5632', hay: '#e0b04a', gold: '#ffce4a' }, SEEN = Object.fromEntries(Object.entries(PLAIN).map(([k, c]) => [B[k], c]));
const LIP = { [B.grass]: ['#8fb344', 'turf'], [B.sand]: ['#ecc983', 'turf'], [B.snow]: ['#f6fbff', 'turf'], [B.path]: ['#c9a06a', 'turf'], [B.gravel]: ['#8f8290', 'slab'], [B.cobble]: ['#a7a3ad', 'slab'], [B.sand_block]: ['#e9c68a', 'slab'] };
const NEAT = { [B.grass]: '#3f9f8c', [B.sand]: '#c9a878', [B.path]: '#7d86b4', [B.cobble]: '#8f9ac8', [B.sand_block]: '#d8b98a', [B.gravel]: '#6b7196' };
const FLOORS = { [B.grass]: 'grass', [B.sand]: 'sand', [B.snow]: 'snow', [B.path]: 'path', [B.gravel]: 'gravel', [B.cobble]: 'cobble', [B.sand_block]: 'tile' };

// ---------- textures for the ground you see from above ----------
const TOPS = { grass: ['#8fb344', 'blade'], sand: ['#ecc983', 'dot'], snow: ['#f4faff', 'dot'], path: ['#c9a06a', 'dot'], gravel: ['#8f8290', 'stone'], cobble: ['#aaa6b0', 'stone'], tile: ['#e9c68a', 'tile'], ash: ['#7d8a48', 'blade'], wood: ['#b07c46', 'plank'], rock: ['#857a78', 'dot'], leaf: ['#6f9a3c', 'blade'], stone: ['#c3bbb2', 'tile'], sandstone: ['#e3ba78', 'tile'], hay: ['#e8bd5a', 'blade'], bark: ['#7d5836', 'plank'], metal: ['#56657f', 'grate'] };
const TOPOF = { block: 'stone', brick: 'stone', sandstone: 'sandstone', sand_brick: 'sandstone', plank: 'wood', dark_plank: 'wood', pine_plank: 'wood', log: 'wood', hay: 'hay', leaf: 'leaf', blossom: 'leaf', gold: 'sandstone' };
const RULED = { grass: '#3f9f8c', path: '#6d76a6', cobble: '#7f8abb', gravel: '#6b7196', sand: '#c9a878', tile: '#d3b384' };
function topPicture(kind, who) {
  const [name, one, two] = kind.split('|'), [c0, how0] = TOPS[name] ?? [one, name], c = who === 'worn' ? faded(c0) : who ? RULED[name] ?? c0 : c0, how = who === 'bright' && (how0 === 'blade' || how0 === 'dot' || how0 === 'stone') ? 'tile' : how0, n = 256, k = document.createElement('canvas'); k.width = k.height = n; const g = k.getContext('2d'), R = rand(77); g.fillStyle = c; g.fillRect(0, 0, n, n); g.lineCap = 'round';
  const again = (x, y, f) => { for (const a of [0, -n, n]) for (const b of [0, -n, n]) if (x + a > -40 && x + a < n + 40 && y + b > -40 && y + b < n + 40) f(x + a, y + b); };
  if (how === 'blade') for (let i = 0; i < 26; i++) { const x = R() * n, y = R() * n, l = 5 + R() * 7; g.strokeStyle = shade(c, i % 3 ? -.14 : .2); g.lineWidth = 3; again(x, y, (p, q) => { g.beginPath(); g.moveTo(p - 3, q - l); g.quadraticCurveTo(p - 3, q - 2, p, q); g.quadraticCurveTo(p + 3, q - l * .7, p + 9, q - l * 1.1); g.stroke(); }); }
  if (how === 'dot') for (let i = 0; i < 60; i++) { g.fillStyle = shade(c, i % 3 ? -.1 : .2); const r = 2 + R() * 3.4; again(R() * n, R() * n, (p, q) => { g.beginPath(); g.ellipse(p, q, r * 1.5, r, 0, 0, 7); g.fill(); }); }
  if (how === 'stone' || how === 'tile') { const h = how === 'tile' ? 64 : 32, w = how === 'tile' ? 64 : 42.667; for (let y = 0, j = 0; y < n; y += h, j++) for (let x = 0; x < n; x += w) { g.fillStyle = shade(c, (R() - .5) * .14); g.strokeStyle = shade(c, -.2); g.lineWidth = 2.5; for (const o of [0, -n]) { g.beginPath(); g.roundRect(x + (j % 2) * w / 2 + 2 + o, y + 2, w - 4, h - 4, how === 'tile' ? 5 : 11); g.fill(); g.stroke(); } } }
  if (how === 'cloth') for (let x = 0; x < n; x += 32) { g.fillStyle = (x / 32) % 2 ? two : one; g.fillRect(x, 0, 32, n); }
  if (how === 'roof') for (let y = 0, j = 0; y < n; y += 32, j++) for (let x = 0; x < n; x += 32) for (const o of [0, -n]) { g.fillStyle = shade(c, (R() - .5) * .14); g.strokeStyle = shade(c, -.36); g.lineWidth = 2.5; g.beginPath(); g.rect(x + (j % 2) * 16 + o, y, 32, 32); g.fill(); g.stroke(); }
  if (how === 'grate') { g.fillStyle = shade(c, -.3); for (let x = 0; x < n; x += 16) g.fillRect(x, 0, 4, n); for (let y = 0; y < n; y += 32) g.fillRect(0, y, n, 4); }
  if (how === 'plank') for (let x = 0; x < n; x += 32) { g.fillStyle = shade(c, (R() - .5) * .16); g.fillRect(x, 0, 32, n); g.fillStyle = shade(c, -.34); g.fillRect(x, 0, 3, n); }
  const t = new THREE.CanvasTexture(k); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ---------- the ground, painted from the front ----------
/** Follows the outside of every lump of filled cells. Each loop is a list of grid corners. */
function outline(on, c0, c1, r0, r1) {
  const next = new Map(), add = (a, b, c, d) => { const k = `${a},${b}`; (next.get(k) ?? next.set(k, []).get(k)).push([c, d]); }, loops = [];
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (on(c, r)) { if (!on(c, r - 1)) add(c, r, c + 1, r); if (!on(c + 1, r)) add(c + 1, r, c + 1, r + 1); if (!on(c, r + 1)) add(c + 1, r + 1, c, r + 1); if (!on(c - 1, r)) add(c, r + 1, c, r); }
  for (const [k, list] of next) while (list.length) { const s = k.split(',').map(Number), loop = [s]; let at = list.pop(); while (at[0] !== s[0] || at[1] !== s[1]) { loop.push(at); const o = next.get(`${at[0]},${at[1]}`); if (!o?.length) break; at = o.pop(); } loops.push(loop); }
  return loops;
}
const round = (g, loops) => { g.beginPath(); for (const l of loops) { const n = l.length, m = (i) => [(l[i % n][0] + l[(i + 1) % n][0]) / 2, (l[i % n][1] + l[(i + 1) % n][1]) / 2]; g.moveTo(...m(0)); for (let i = 1; i <= n; i++) g.quadraticCurveTo(...l[i % n], ...m(i)); g.closePath(); } };

/** Height of the ground at the left edge, middle and right edge of a cell, so steps turn into slopes. */
function surface(get, soft, c, r) {
  const near = (d) => { for (const q of [r, r - 1, r + 1, r - 2, r + 2]) if (soft(get(c + d, q)) && !BLOCKS[get(c + d, q - 1)].solid) return q; return r; };
  return [(r + near(-1)) / 2, r, (r + near(1)) / 2];
}
/** Paints columns c0 to c1. Returns the canvas and the rows it covers. */
function paintGround(isle, c0, c1) {
  INK = isle.hand === 'worn' ? '#35313d' : isle.hand ? '#141a38' : PLUM; const lipOf = (id) => { const l = LIP[id] ?? [shade(isle.earth[1], .14), 'turf']; return isle.hand === 'worn' ? [faded(l[0]), l[1]] : isle.hand ? [NEAT[id] ?? '#5b6690', 'slab'] : l; };
  const L = isle.land, get = (c, r) => (isle.perches.has(r * L.cols + c) ? 0 : L.get(c, r)), soft = isle.drift ? (b) => HULL.has(b) : (b) => SOFT.has(b), a = c0 - 3, b = c1 + 3; let r0 = 99, r1 = -1;
  for (let r = 0; r < L.rows; r++) for (let c = a; c <= b; c++) if (BLOCKS[get(c, r)].solid) { r0 = Math.min(r0, r); r1 = Math.max(r1, r); } if (r1 < 0) return null; r0 -= 2; r1 += 2;
  const k = document.createElement('canvas'); k.width = (c1 - c0 + 1) * DOT; k.height = (r1 - r0) * DOT; const g = k.getContext('2d'); g.scale(DOT, DOT); g.translate(-c0, -r0); g.lineJoin = g.lineCap = 'round';
  const earth = (c, r) => c >= a && c <= b && soft(get(c, r)), loops = outline(earth, a, b, r0, r1), [e0, e1] = isle.earth, line = .13;
  if (loops.length) {
    round(g, loops); g.save(); g.clip();
    if (isle.drift) { g.fillStyle = '#8a5a34'; g.fillRect(a, r0, b - a, r1 - r0); g.fillStyle = '#a9713f'; g.fillRect(a, 48, b, 1.1); g.fillStyle = '#ffce4a'; g.fillRect(a, 50.1, b, .5); g.strokeStyle = '#5f3b20'; g.lineWidth = .07; for (let y = 49.1; y < r1; y += 1) { g.beginPath(); g.moveTo(a, y); g.lineTo(b, y); g.stroke(); } for (let c = a; c <= b; c++) if (c % 7 === 3) for (let y = 49; y < r1; y += 2) { g.beginPath(); g.moveTo(c, y + .1); g.lineTo(c, y + 1.1); g.stroke(); } }
    else {
      const q = g.createLinearGradient(0, 27, 0, 48); q.addColorStop(0, e0); q.addColorStop(.42, mix(e0, e1, .5)); q.addColorStop(1, e1); g.fillStyle = q; g.fillRect(a, r0, b - a + 1, r1 - r0);
      for (const [d, k] of [[3.2, .1], [7.5, .13], [13, .16]]) { g.fillStyle = `rgba(66, 34, 118, ${k})`; g.beginPath(); g.moveTo(a, r1); for (let c = a; c <= b; c++) g.lineTo(c, (isle.top[c] ?? 30) + d + Math.sin(c * .33 + d) * .55 + Math.sin(c * .81 + d * 3) * .3); g.lineTo(b, r1); g.fill(); } // it goes down in layers, each more violet
      for (let r = r0; r < r1; r++) for (let c = a; c <= b; c++) { // boulders, nicks, and the odd glint of skystone
        if (!earth(c, r)) continue; const v = hash(c, r), x = c + hash(c, r, 1), y = r + hash(c, r, 2), low = r - (isle.top[c] ?? 30);
        if (low > 3 && v < .075) { const w = .7 + hash(c, r, 3) * 1.3, n = 6, col = mix(e1, '#ffffff', .06 + hash(c, r, 4) * .1); g.beginPath(); for (let i = 0; i < n; i++) { const t = i / n * 6.283 + v * 9, u = w * (.72 + hash(c, r, 5 + i) * .5); g.lineTo(x + Math.cos(t) * u, y + Math.sin(t) * u * .66); } g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = shade(e1, -.45); g.lineWidth = .08; g.stroke(); g.fillStyle = 'rgba(255, 244, 206, .3)'; g.beginPath(); g.ellipse(x - w * .2, y - w * .28, w * .38, w * .13, -.2, 0, 7); g.fill(); }
        else if (v > .9) { const l = .5 + hash(c, r, 3) * .9; g.fillStyle = v > .95 ? shade(e0, .16) : shade(e1, -.16); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * .5, y - l * .3, x + l, y - l * .06); g.quadraticCurveTo(x + l * .5, y - l * .1, x, y); g.fill(); } // nicks
        else if (v > .893 && low > 2) { const k = .3 + hash(c, r, 3) * .3, t = hash(c, r, 4) > .5 ? 1 : -1; g.strokeStyle = shade(e1, -.2); g.lineWidth = .1; g.beginPath(); for (let i = 0; i <= 14; i++) { const q = i / 14, z = 1.57 - q * 5.4, u = k * (1 - q * .72); g.lineTo(x + t * Math.cos(z) * u, y + Math.sin(z) * u); } g.stroke(); } // curls, like the ones on the roofs
        const id = get(c, r); if ((id === B.skystone || id === B.gold) && low > 3) { const j = id === B.gold ? '#ffce4a' : '#7fe6f5'; g.fillStyle = j; g.strokeStyle = INK; g.lineWidth = .08; g.beginPath(); g.moveTo(c + .5, r - .1); g.lineTo(c + .95, r + .4); g.lineTo(c + .5, r + 1.1); g.lineTo(c + .05, r + .4); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(c + .4, r + .3, .1, .16, 0, 0, 7); g.fill(); }
      }
    }
    if (isle.hand === 'worn') { g.strokeStyle = 'rgba(53, 49, 61, .5)'; g.lineWidth = .05; for (let c = a - 20; c <= b; c++) for (let j = 0; j < 3; j++) { const r = 30 + j * 7 + hash(c, j) * 6, l = 2 + hash(c, j, 1) * 4; if (hash(c, j, 2) < .55) continue; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(c + i * .28, r + hash(c, i) * .4); g.lineTo(c + i * .28 + l * .6, r - l); g.stroke(); } } } // scratched in, in handfuls
    if (isle.hand === 'bright') { g.lineWidth = .07; for (const [d, col, k] of [[4, '#2ff0c8', .5], [8.5, '#ff5fa8', .36], [13, '#9a86ff', .4]]) { g.strokeStyle = col; g.globalAlpha = k; for (let c = a; c <= b; c++) { const y = (q) => (isle.top[q] ?? 30) + d + (Math.floor(q / 7) % 3) * .8; if (hash(Math.floor(c / 9), d) < .35) continue; g.beginPath(); g.moveTo(c, y(c)); g.lineTo(c + 1, y(c + 1)); g.stroke(); if (hash(c, d) > .93) { g.beginPath(); g.arc(c, y(c), .16, 0, 7); g.stroke(); } } } g.globalAlpha = 1; } // light, running along inside the rock
    g.restore(); round(g, loops); g.strokeStyle = INK; g.lineWidth = line * (isle.hand === 'worn' ? 1.1 : 2); g.stroke(); if (isle.hand === 'worn') { g.save(); g.translate(.09, -.07); g.lineWidth = .06; round(g, loops); g.stroke(); g.restore(); } g.save(); round(g, loops); g.clip();
    // what the top is covered with
    if (!isle.drift) for (let c = a; c <= b; c++) for (let r = r0; r < r1; r++) {
      const id = get(c, r); if (!earth(c, r) || BLOCKS[get(c, r - 1)].solid) continue; const [h0, h1, h2] = surface(get, soft, c, r), lip = lipOf(id); g.fillStyle = lip[0];
      if (lip[1] === 'slab') { if (c % 2 === 0 || !earth(c - 1, r)) { const pair = c % 2 === 0 && earth(c + 1, r) && !BLOCKS[get(c + 1, r - 1)].solid && lipOf(get(c + 1, r))[1] === 'slab', z = pair ? surface(get, soft, c + 1, r) : null, e = pair ? c + 2 : c + 1, he = z ? z[2] : h2, t = .78, f = (hash(c, 5) - .5) * .12; g.fillStyle = shade(lip[0], f); g.beginPath(); g.moveTo(c, h0 - .4); g.lineTo(e, he - .4); g.lineTo(e, he + t); g.lineTo(c, h0 + t); g.closePath(); g.fill(); g.fillStyle = shade(lip[0], .26); g.beginPath(); g.moveTo(c, h0 - .4); g.lineTo(e, he - .4); g.lineTo(e, he + .2); g.lineTo(c, h0 + .2); g.fill(); g.strokeStyle = INK; g.lineWidth = .1; g.beginPath(); g.moveTo(c, h0 - .4); g.lineTo(c, h0 + t); g.lineTo(e, he + t); g.lineTo(e, he - .4); g.stroke(); } }
      else { const d = hash(c, 9) < .3 ? .3 : .5 + hash(c, 9) * .8, lock = () => { g.lineTo(c + 1.03, h2 + .36); g.bezierCurveTo(c + 1.05, h1 + .3 + d * .8, c + .86, h1 + .36 + d * 1.1, c + .7, h1 + .3 + d); g.bezierCurveTo(c + .54, h1 + .3 + d * .86, c + .5, h1 + .4 + d * .4, c + .42, h1 + .42 + d * .2); g.quadraticCurveTo(c + .3, h1 + .5 + d * .5, c + .12, h1 + .34 + d * .5); g.quadraticCurveTo(c, h0 + .5, c - .03, h0 + .36); }; g.beginPath(); g.moveTo(c - .03, h0 - .6); g.lineTo(c + .5, h1 - .6); g.lineTo(c + 1.03, h2 - .6); lock(); g.lineTo(c - .03, h0 - .6); g.fill(); g.strokeStyle = shade(lip[0], -.42); g.lineWidth = .08; g.beginPath(); lock(); g.stroke(); g.strokeStyle = shade(lip[0], .3); g.lineWidth = .14; g.beginPath(); g.moveTo(c, h0 + .24); g.lineTo(c + .5, h1 + .24); g.lineTo(c + 1, h2 + .24); g.stroke(); }
    }
    g.restore();
  }
  // things that have been built: walls, planks, crates
  for (let r = r0; r < r1; r++) for (let c = a; c <= b; c++) { const id = get(c, r), col = SEEN[id]; if (!col || soft(id) || !BLOCKS[id].solid) continue; g.fillStyle = shade(col, (hash(c >> 1, r) - .5) * .12); g.fillRect(c - .01, r - .01, 1.02, 1.02); const wood = /plank|log/.test(BLOCKS[id].name); g.strokeStyle = shade(col, -.32); g.lineWidth = .06; g.beginPath(); if (wood) { g.moveTo(c, r + .5); g.lineTo(c + 1, r + .5); } else if (id === B.hay) { g.moveTo(c + .2, r + .2); g.lineTo(c + .4, r + .7); g.moveTo(c + .7, r + .3); g.lineTo(c + .6, r + .9); } else { g.moveTo(c, r + 1); g.lineTo(c + 1, r + 1); if ((c + (r % 2)) % 2 === 0) { g.moveTo(c, r); g.lineTo(c, r + 1); } } g.stroke(); if (!BLOCKS[get(c, r - 1)].solid) { g.fillStyle = shade(col, .3); g.fillRect(c, r, 1, .24); } if (!BLOCKS[get(c, r + 1)].solid) { g.fillStyle = shade(col, -.28); g.fillRect(c, r + .72, 1, .28); } }
  g.strokeStyle = INK; g.lineWidth = line * 1.5; const hard = (c, r) => SEEN[get(c, r)] && !soft(get(c, r)); g.beginPath(); for (let r = r0; r < r1; r++) for (let c = a; c <= b; c++) if (hard(c, r)) { if (!hard(c, r - 1)) { g.moveTo(c, r); g.lineTo(c + 1, r); } if (!hard(c, r + 1)) { g.moveTo(c, r + 1); g.lineTo(c + 1, r + 1); } if (!hard(c - 1, r)) { g.moveTo(c, r); g.lineTo(c, r + 1); } if (!hard(c + 1, r)) { g.moveTo(c + 1, r); g.lineTo(c + 1, r + 1); } } g.stroke();
  // leaves you can stand on
  const leaf = []; for (let r = r0; r < r1; r++) for (let c = a - 1; c <= b + 1; c++) if (LEAF.has(get(c, r))) for (let i = 0; i < 2; i++) leaf.push([c + .25 + i * .5, r + .62 + (i ? .3 : 0), .66 + hash(c, r, i) * .22]);
  for (const [col, more, dy] of [[INK, .13, 0], ['#5c8a3c', 0, 0], ['#7fae4a', -.2, -.16]]) { g.fillStyle = col; for (const [x, y, q] of leaf) { g.beginPath(); g.arc(x, y + dy, q + more, 0, 7); g.fill(); } }
  return { k, r0, r1 };
}
/** The wall you see through a hole in the ground: in the mine, in the tomb, and after a bomb. */
function paintWall(isle, c0, c1) {
  const L = isle.land, W = (c, r) => (c < 0 || c >= L.cols || r < 0 || r >= L.rows ? 0 : isle.wall[r * L.cols + c]), open = (c, r) => W(c, r) && !BLOCKS[L.get(c, r)].solid; let r0 = 99, r1 = -1;
  for (let r = 0; r < L.rows; r++) for (let c = c0 - 7; c <= c1 + 7; c++) if (open(c, r)) { r0 = Math.min(r0, r); r1 = Math.max(r1, r); } if (r1 < 0) return null; r0 = Math.max(0, r0 - 3); r1 = Math.min(L.rows, r1 + 4);
  const k = document.createElement('canvas'); k.width = (c1 - c0 + 1) * DOT; k.height = (r1 - r0) * DOT; const g = k.getContext('2d'); g.scale(DOT, DOT); g.translate(-c0, -r0); const [e0, e1] = isle.earth, rock = shade(mix(e0, e1, .6), -.38);
  const nearby = (c, r) => { for (let x = -7; x <= 7; x++) for (let y = -3; y <= 3; y++) if (open(c + x, r + y)) return true; return false; }, kindOf = (c, r) => { for (const see of [open, W]) for (let q = 0; q <= 7; q++) for (const [x, y] of [[0, 0], [q, 0], [-q, 0], [0, q], [0, -q], [q, q], [-q, q], [q, -q], [-q, -q]]) if (see(c + x, r + y)) return W(c + x, r + y); return 1; }; // the wall carries on a little way behind the rock, so you never see sky past its edge
  for (let r = r0; r < r1; r++) for (let c = c0 - 1; c <= c1 + 1; c++) { if (!open(c, r) && !(BLOCKS[L.get(c, r)].solid && nearby(c, r))) continue; const kind = kindOf(c, r), t = kind > 1, tomb = kind === 3 ? (isle.hand === 'bright' ? '#4d5789' : isle.hand ? '#6b6975' : '#6f6784') : '#a8763f'; g.fillStyle = t ? shade(tomb, (hash(c >> 1, r) - .5) * .1) : rock; g.fillRect(c - .02, r - .02, 1.04, 1.04); if (t) { g.strokeStyle = shade(tomb, -.22); g.lineWidth = .05; g.beginPath(); g.moveTo(c, r + 1); g.lineTo(c + 1, r + 1); if ((c + r) % 3 === 0) { g.moveTo(c, r); g.lineTo(c, r + 1); } g.stroke(); } }
  for (let r = r0; r < r1; r++) for (let c = c0 - 2; c <= c1 + 2; c++) { if (!open(c, r)) continue; const v = hash(c, r); if (W(c, r) === 2) { if (!open(c, r - 1) || (W(c, r - 1) !== 2)) { g.fillStyle = c % 2 ? '#3f7fc4' : '#e0a93a'; g.fillRect(c, r + .25, 1, .35); } else if (hash(c, 3) < .2 && open(c, r - 2) && open(c, r + 1)) { g.strokeStyle = '#6b4320'; g.lineWidth = .1; g.beginPath(); if (r % 3 === 0) { g.arc(c + .5, r + .5, .24, 0, 7); } else if (r % 3 === 1) { g.moveTo(c + .2, r + .7); g.lineTo(c + .5, r + .2); g.lineTo(c + .8, r + .7); g.closePath(); } else { g.moveTo(c + .2, r + .3); g.lineTo(c + .8, r + .3); g.moveTo(c + .2, r + .6); g.lineTo(c + .8, r + .6); } g.stroke(); } }
    else if (W(c, r) === 3) { if (v < .08 && isle.hand !== 'bright') { g.strokeStyle = '#4c7a4e'; g.lineWidth = .16; g.lineCap = 'round'; g.beginPath(); g.moveTo(c + .3, r); g.quadraticCurveTo(c + .5, r + .5, c + .3, r + .5 + v * 8); g.stroke(); } } else if (v < .1) { g.fillStyle = shade(rock, .1); g.beginPath(); g.ellipse(c + .5, r + .5, .5 + v * 5, .36, 0, 0, 7); g.fill(); g.strokeStyle = shade(rock, -.4); g.lineWidth = .06; g.stroke(); } else if (v > .985) { g.fillStyle = '#7fe6f5'; g.beginPath(); g.moveTo(c + .5, r); g.lineTo(c + .8, r + .5); g.lineTo(c + .5, r + 1); g.lineTo(c + .2, r + .5); g.fill(); } }
  return { k, r0, r1 };
}

const tex = (canvas, o = {}) => Object.assign(new THREE.CanvasTexture(canvas), { colorSpace: THREE.SRGBColorSpace, anisotropy: 4, ...o });
const TINT = { day: '#ffffff', dawn: '#fff0dc', ember: '#ffe6d8', doom: '#ffd3bf', frost: '#f2f8ff', night: '#a9a6d8', neon: '#e4dcf6', gloom: '#cfd6e6', mist: '#e2f2de' }, FAR = { day: ['#8fb9e0', '#a9cbe8'], dawn: ['#c79cb4', '#dab3b8'], ember: ['#a8606a', '#bd7a78'], doom: ['#7d3f52', '#96525c'], frost: ['#9dbbdc', '#b5cde6'], night: ['#3a3778', '#4a4490'], neon: ['#393a80', '#4d4992'], gloom: ['#7c89a6', '#939fb8'], mist: ['#6fa593', '#8dbda8'] };

/** A whole walkable island, ready for the stage. Also works as the place a battle happens in. */
export function paperPlace(isle) {
  isle.pics.sort((p, q) => (q.cell != null) - (p.cell != null)); // what you can stand on is painted first
  const key = isle.sky, s = SKIES[key], scene = new THREE.Scene(), dome = sky(key), land = isle.land, wide = land.w / 40, mid = X(land.w / 2), sun = lights(scene, key, { span: 24, at: [0, 0, 0] }), from = sun.position.clone(), batch = new Batch(scene, 2600), tint = new THREE.Color(TINT[key]); batch.tint = tint; scene.add(dome); scene.fog.near = key === 'mist' ? 23 : 26; scene.fog.far = key === 'mist' ? 95 : 230; batch.lined = true;
  const xc = (c) => X(c * CELL), yr = (r) => Y(land.y0 + r * CELL), soft = isle.drift ? (b) => HULL.has(b) : (b) => SOFT.has(b), get = (c, r) => land.get(c, r), tops = {}, strips = [], cut = (map, o = {}) => new THREE.MeshBasicMaterial({ map, color: tint, alphaTest: .45, side: THREE.DoubleSide, ...o });
  const floorOf = (kind) => (tops[kind] ??= new THREE.MeshLambertMaterial({ map: topPicture(kind, isle.hand), side: THREE.DoubleSide })), ends = [], inside = []; isle.top.forEach((t, c) => { if (t != null && isle.top[c - 1] == null) ends.push(c); if (t != null && isle.top[c + 1] == null) inside.push(c + 1); });
  /** How far back the ground goes behind a column edge: less at the ends of an island, and none where a piece has come off. */
  const depth = (c) => { const d = Math.min(...ends.map((e) => (c >= e ? c - e : 99)), ...inside.map((e) => (c <= e ? e - c : 99))), n = isle.notch, k = Math.min(1, d / 12); let z = -3.2 + (DEEP + 3.2) * Math.sqrt(k); if (n && c >= n[0] && c <= n[1]) z = Math.max(z, n[2]); return z; };
  const water = new THREE.MeshBasicMaterial({ color: new THREE.Color('#58b7e6').multiply(tint), transparent: true, opacity: .55, depthWrite: false, side: THREE.DoubleSide }), shine = new THREE.MeshBasicMaterial({ color: '#a8e2f5', transparent: true, opacity: .62, depthWrite: false, side: THREE.DoubleSide }), under = new THREE.MeshLambertMaterial({ color: shade(isle.earth[1], -.2), side: THREE.DoubleSide });

  /** The row of the first solid cell at or under the surface: the bottom of a lake, not the top of the water. */
  const bed = (c) => { let r = isle.top[c]; if (r == null) return null; while (r < land.rows && !BLOCKS[get(c, r)].solid) r++; return r < land.rows ? r : null; };

  // ---- the ground, a strip at a time, only near where you are ----
  const drop = (n) => { const g = strips[n]; if (!g) return; scene.remove(g); g.traverse((m) => { m.geometry?.dispose(); if (m.userData.own) { m.material.map?.dispose(); m.material.dispose(); } }); strips[n] = null; };
  const build = (n) => {
    drop(n); const c0 = n * STRIP, c1 = Math.min(land.cols, c0 + STRIP) - 1, g = new THREE.Group(), flat = {}, wet = [], sheen = [], side = [];
    const sheet = (p, z) => { if (!p) return; const h = p.r1 - p.r0, m = new THREE.Mesh(new THREE.PlaneGeometry((c1 - c0 + 1) / 2, h / 2), cut(tex(p.k), {})); m.userData.own = true; m.position.set((xc(c0) + xc(c1 + 1)) / 2, (yr(p.r0) + yr(p.r1)) / 2, z); g.add(m); }; sheet(paintGround(isle, c0, c1), FRONT); sheet(paintWall(isle, c0, c1), BACK);
    const quad = (list, a, b, c, d) => list.push(...a, ...b, ...c, ...a, ...c, ...d), slab = (kind, x0, y0, x1, y1, z0, z1, w1 = z1) => quad(flat[kind] ??= [], [x0, y0, z0], [x1, y1, z0], [x1, y1, w1], [x0, y0, z1]);
    for (let c = c0; c <= c1; c++) for (let r = 0; r < land.rows; r++) {
      const id = get(c, r); if (id === B.water && get(c, r - 1) !== B.water) { const y = yr(r) - .1; let q = r; while (get(c, q) === B.water) q++; quad(wet, [xc(c), y, FRONT + .01], [xc(c + 1), y, FRONT + .01], [xc(c + 1), yr(q), FRONT + .01], [xc(c), yr(q), FRONT + .01]); quad(sheen, [xc(c), y, FRONT + .01], [xc(c + 1), y, FRONT + .01], [xc(c + 1), y, depth(c + 1)], [xc(c), y, depth(c)]); }
      if (!BLOCKS[id].solid || BLOCKS[get(c, r - 1)].solid) continue; const P = isle.perches.get(r * land.cols + c); if (P) { if (P.top) slab(P.top, xc(c), yr(r), xc(c + 1), yr(r), P.z0, P.z1); if (P.street) { slab(isle.nation === 'sun' ? 'sand_block' : 'cobble', xc(c), yr(r), xc(c + 1), yr(r), P.z1, ROAD); slab(isle.field === 'sand' ? 'sand' : 'grass', xc(c), yr(r), xc(c + 1), yr(r), ROAD, depth(c), depth(c + 1)); } continue; } const ground = isle.top[c] === r || (get(c, r - 1) === B.water && isle.top[c] != null), kind = FLOORS[id] ?? TOPOF[BLOCKS[id].name] ?? 'rock', h = soft(id) ? surface(get, soft, c, r) : [r, r, r], xs = [xc(c), xc(c) + .25, xc(c + 1)], field = isle.field === 'sand' ? 'sand' : isle.nation === 'ember' ? 'ash' : 'grass';
      for (let q = 0; q < 2; q++) { const [xa, xb] = [xs[q], xs[q + 1]], ya = yr(h[q]), yb = yr(h[q + 1]); if (!ground) slab(kind, xa, ya, xb, yb, FRONT, isle.wall[r * land.cols + c] || isle.drift ? BACK : -1.2); else { const a = depth(c + q / 2), b = depth(c + q / 2 + .5), under2 = get(c, r - 1) === B.water; slab(kind, xa, ya, xb, yb, FRONT, Math.max(a, ROAD), Math.max(b, ROAD)); quad(flat[under2 ? kind : field] ??= [], [xa, ya, Math.max(a, ROAD)], [xb, yb, Math.max(b, ROAD)], [xb, yb, b], [xa, ya, a]); } }
      const beside = ground ? bed(c + 1) : null; if (beside != null && bed(c) === r && Math.abs(beside - r) > 1) { const x = xc(c + 1), hi = Math.min(r, beside), lo = Math.max(r, beside), z = depth(c + 1); quad(side, [x, yr(hi), .3], [x, yr(hi), z], [x, yr(lo), z], [x, yr(lo), .3]); }
      if (ground) for (const [d, e] of [[-1, c], [1, c + 1]]) if (isle.top[c + d] == null) quad(side, [xc(e), yr(r), FRONT], [xc(e), yr(r), depth(e)], [xc(e), yr(r + 2), depth(e)], [xc(e), yr(r + 4), FRONT]);
    }
    const add = (list, mat, uv) => { if (!list.length) return; const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(list, 3)); if (uv) { const t = []; for (let i = 0; i < list.length; i += 3) t.push(list[i] / 4, list[i + 2] / 4); m.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); m.setAttribute('normal', new THREE.Float32BufferAttribute(list.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); } else m.computeVertexNormals(); const o = new THREE.Mesh(m, mat); o.receiveShadow = !!uv; g.add(o); return o; };
    for (const k in flat) add(flat[k], floorOf(k), true); add(side, under); const w = add(wet, water), t = add(sheen, shine); if (w) w.renderOrder = 5; if (t) t.renderOrder = 4; scene.add(strips[n] = g);
  };

  // ---- everything painted ----
  const shared = new Map(), stand = []; const blot = (() => { const k = document.createElement('canvas'); k.width = k.height = 64; const g = k.getContext('2d'), q = g.createRadialGradient(32, 32, 4, 32, 32, 32); q.addColorStop(0, 'rgba(30,20,50,.42)'); q.addColorStop(1, 'rgba(30,20,50,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new THREE.MeshBasicMaterial({ map: tex(k), transparent: true, depthWrite: false }); })();
  const show = (p) => {
    const k = p.z > -4 ? .84 : p.z > -7 ? .72 : p.z > -11 ? .5 : .4, id = `${p.name}${JSON.stringify(p.o)}${k}`; let q = shared.get(id); if (!q) { const a = picture(p.name, p.o, touch ? k * .75 : k, p.name === 'bigstone' && !p.o.out && isle.hand === 'worn' ? null : isle.hand); shared.set(id, q = { mat: cut(tex(a.canvas)), w: a.w, h: a.h }); }
    const m = p.mesh = new THREE.Mesh(new THREE.PlaneGeometry(q.w, q.h), q.mat), y = yr(p.r) + p.up; m.position.set(X(p.c * CELL + 10), y + q.h / 2 - .02, p.z); scene.add(m); p.w = q.w;
    if (!['terrace', 'arches', 'rail', 'plot', 'rig', 'ship', 'volcano', 'wall', 'buried', 'bigstone', 'chunk', 'jetcar', 'rope', 'bunting', 'washing', 'garret', 'belfry', 'shaft', 'drip', 'sluice', 'felucca', 'capstone', 'sunpillar', 'firemountain', 'longship', 'crag', 'orecart', 'rails', 'trackflap', 'points', 'cartbumper', 'brickedup', 'skygate', 'glasspipe', 'lungs', 'breatharm', 'farhorn', 'tallness', 'skyway', 'sunhill', 'windswitch', 'sandfall', 'windgrate', 'jars', 'outfall', 'grille', 'steamvent', 'culvert', 'hammock', 'bellkite', 'tallship', 'wale', 'spar', 'basket', 'cargonet', 'lip', 'prop', 'limb', 'spray', 'ladder'].includes(p.name)) { const b = new THREE.Mesh(new THREE.PlaneGeometry(q.w * 1.05, .9), blot); b.rotation.x = -Math.PI / 2; b.position.set(0, -q.h / 2 + .035, .28); b.renderOrder = 2; m.add(b); }
    if (p.name === 'terrace') { const f = new THREE.Mesh(new THREE.PlaneGeometry(q.w - 1, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(shade(p.o.wall ?? '#b0a896', -.2)).multiply(tint) })); f.position.set(0, -q.h / 2 - 1.95, -.02); m.add(f); }
    if (p.name === 'windmill' || p.name === 'bigmill') { const big = p.name === 'bigmill'; const id2 = 'sails'; let v = shared.get(id2); if (!v) { const a = picture('sails', { c: isle.nation === 'veyra' ? '#ffffff' : '#fff6e2' }, .6); shared.set(id2, v = { mat: cut(tex(a.canvas)), w: a.w, h: a.h }); } const t = p.sails = new THREE.Mesh(new THREE.PlaneGeometry(v.w, v.h), v.mat); t.position.set(0, (big ? 10 : 4.9) - q.h / 2, .12); if (big) t.scale.setScalar(1.3); m.add(t); }
  };
  const reach = (p) => 34 + (p.o.fly ?? 0) + (p.w ?? (p.o.w ?? 5)) / 2 - p.z * .9;

  // ---- the sky beyond: clouds in rows, and other people's islands ----
  const sea = new THREE.Group(), bank = tex(picture('bank', { hi: s.cloud, lo: mix(s.under, s.cloud, .25) }).canvas, { wrapS: THREE.RepeatWrapping }), rows = [];
  for (const [z, y, k] of [[2.6, -1.9, 1], [-3.5, -2.2, 1.1], [-19, -3.2, 1.5], [-26, -3.1, 1.8], [-36, -3, 2.2], [-50, -2.8, 2.8], [-68, -2, 3.6], [-92, -.6, 4.6], [-124, 1.4, 6], [-165, 4, 8]]) { const w = Math.min(900, wide + (isle.drift ? 260 : 90) - z * 3), map = bank.clone(); map.repeat.set(w / 24 / k, 1); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 5 * k), new THREE.MeshBasicMaterial({ map, transparent: false, alphaTest: .5 })); m.position.set(mid, y + 1.2 * k, z); rows.push({ m, map, k, z, v: .0012 + hash(z, 1) * .0016 }); sea.add(m); }
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1600, 500), new THREE.MeshBasicMaterial({ color: mix(s.under, s.cloud, .25) })); floor.rotation.x = -Math.PI / 2; floor.position.set(mid, -1.6, -246); sea.add(floor); scene.add(sea);
  const far = [], away = (kind, n, x, y, z, size, c) => { const a = picture('far', { kind, color: c, n }), m = new THREE.Mesh(new THREE.PlaneGeometry(a.w, a.h), new THREE.MeshBasicMaterial({ map: tex(a.canvas), alphaTest: .5, fog: false })); m.scale.setScalar(size); m.position.set(x, y, z); m.userData.y = y; scene.add(m); far.push(m); }, span = wide + (isle.drift ? 320 : 60);
  ['aurel', 'veyra', 'sun', 'ember'].filter((q) => q !== isle.nation).forEach((q, j) => away(q, j, mid + (j - 1) * (isle.drift ? 60 : wide * .42) + 9, 17 + j * 3, -108 - j * 9, 1.5, FAR[key][1])); for (let j = 0; j * 27 < span; j++) away('farm', j + 1, X(0) - 26 + j * 27 + hash(j, 2) * 9, 9 + hash(j, 4) * 8, -58 - hash(j, 6) * 22, .8 + hash(j, 8) * .4, FAR[key][hash(j, 9) > .5 ? 0 : 1]);
  const ships = ['vanguard', 'tide'].map((n, j) => { const m = airship(FACTIONS[n].color, FACTIONS[n].dark); m.scale.setScalar(1.1); if (j) m.rotation.y = Math.PI; scene.add(m); return m; }); let first = true, fallen = 0;

  const place = { scene, key, sea, dome, batch, isle, land, focus: 0, far, home: (c, r, z) => [xc(c), yr(r + 1), z],
    /** Blocks changed: paint the strips they're in again, and their neighbours' edges. */
    redraw(cells) { const t = new Set(); for (const n of cells) { const c = n % land.cols; for (const d of [-3, 3]) { const q = Math.floor((c + d) / STRIP); if (q >= 0 && q * STRIP < land.cols) t.add(q); } } t.forEach((n) => strips[n] && build(n)); },
    /** Lets go of whatever is only just holding on. */
    collapse() { fallen = .001; },
    /** Puts up pictures that weren't there before, like a new bridge. */
    add(list) { for (const p of list) { isle.pics.push(p); } },
    tick(t, dt, cam) {
      dome.position.copy(cam.position); const f = place.focus, all = first; first = false; let n = all ? 99 : 2, m = 8;
      for (let q = 0; q * STRIP < land.cols; q++) { const d = Math.abs(xc(q * STRIP + 8) - f); if (d < 34 && !strips[q] && n-- > 0) build(q); else if (d > 70 && strips[q]) drop(q); }
      for (const p of isle.pics) { const d = Math.abs(X(p.c * CELL + 10) - f), r = reach(p); if (d < r && !p.mesh && (p.cell != null ? m-- : n--) > 0) show(p); if (p.mesh) { p.mesh.visible = d < r + 12 && !p.hide && (p.cell == null || land.cells[p.cell] > 0); if (p.sails) p.sails.rotation.z = t * .45; if (p.o.fly) { const a = t * .32 + p.c; p.mesh.position.x = X(p.c * CELL + 10) + Math.sin(a) * p.o.fly; p.mesh.position.y += Math.sin(t * 2 + p.c) * .004; p.mesh.scale.x = Math.cos(a) < 0 ? -1 : 1; } if (p.falls && fallen) { p.mesh.position.y -= fallen * dt * 9; p.mesh.rotation.z -= fallen * dt * .12; } } } if (fallen) { fallen += dt; if (fallen > 4) { for (const p of isle.pics) if (p.falls && p.mesh) scene.remove(p.mesh); isle.pics = isle.pics.filter((p) => !p.falls); fallen = 0; } }
      for (const { m, map, k, v } of rows) { map.offset.x = (t * v * 3 + (place.slid ?? 0) / 24 / k) % 1; m.position.y += Math.sin(t * .5 + k * 4) * .0008; } for (const [j, m] of far.entries()) m.position.y = m.userData.y + Math.sin(t * .3 + j * 2) * .35;
      const at = Math.round(f / 2) * 2, high = cam.position.y > 24 ? 9 : cam.position.y - 6; sun.position.set(from.x + at, from.y + high, from.z); sun.target.position.set(at, high, 0); sun.target.updateMatrixWorld(); // shadows follow you, in steps so they don't crawl
      ships.forEach((m, j) => { const q = (t * .006 + j * .4) % 1; m.position.set(mid + (j ? .5 - q : q - .5) * (wide + 60), 25 + j * 5 + Math.sin(t * .6 + j) * .4, -34 - j * 14); });
      for (const [c, r, z] of isle.torches) { const x = xc(c) + .25, y = yr(r + 1); if (Math.abs(x - f) > 24) continue; batch.rod([x, y - .15, z], [x, y + .32, z], .05, '#7d5230'); for (let q = 0; q < 3; q++) { const e = (t * 1.6 + q / 3 + c) % 1; batch.spark([x + Math.sin(t * 7 + q * 2) * .03, y + .38 + e * .34, z + .06], .13 * (1 - e * .8), e < .4 ? '#ffe89a' : '#ff9a3c'); } }
      for (let j = 0; j < (isle.flies ?? 0); j++) { const x = f + ((j * 7.31 + Math.sin(t * .21 + j) * 1.6 - f) % 40 + 60) % 40 - 20, y = yr(30) + .8 + (j * 2.37) % 11 + Math.sin(t * .7 + j * 1.9) * .7, on = Math.max(0, Math.sin(t * 1.3 + j * 2.4)); batch.spark([x, y, -2.4 + (j * 1.7) % 3], .03 + on * .075, j % 5 ? '#e9ff9a' : '#8ffff0'); } // fireflies, in the jungle
      for (const [c, up, z] of isle.smoke) { const x = xc(c); if (Math.abs(x - f) < 60) for (let q = 0; q < 7; q++) { const e = (t * .05 + q / 7) % 1; batch.ball([x + e * 7 + Math.sin(q * 3) * .6, yr(30) + up + 3 + e * 13, z - .3], .7 + e * 2, mix('#7a6570', s.fog, e)); } }
    },
    /** On a ship: the world slides past instead. */
    slide(x) { const dx = x - (place.slid ?? 0); place.slid = x; for (const g of far) { g.position.x -= dx * (g.position.z < -90 ? .35 : .7); if (g.position.x < mid - span * .6) g.position.x += span * 1.15; } },
    dispose() { batch.dispose(); strips.forEach((_, n) => drop(n)); for (const q of shared.values()) { q.mat.map.dispose(); q.mat.dispose(); } for (const q of Object.values(tops)) q.map.dispose(); for (const { map } of rows) map.dispose(); bank.dispose(); for (const m of far) m.material.map.dispose(); blot.map.dispose(); dispose(scene); } };
  return place;
}
