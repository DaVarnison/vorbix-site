// Draws block islands: turns blocks into meshes a strip at a time, so breaking a few only redraws one strip.
import * as THREE from 'three';
import { BLOCKS, B, CELL, TILES } from '../land.js';
import { DEPTH, Isle, PATH } from '../isles.js';
import { Batch } from './figures.js';
import { SKIES, airship, dispose, lights, puffs, rand, sky } from './kit.js';
import { FACTIONS } from '../data.js';
import { X, Y } from './places.js';

const STRIP = 16, ROWS = Math.ceil(TILES.length / 8), G = .5; // G: one block in the 3D world
let paint, glass;
export const materials = () => ({ paint, glass });
/** Loads the block pictures. Call once, before the first island. */
export function loadBlocks(url) {
  const map = new THREE.TextureLoader().load(url); map.magFilter = THREE.NearestFilter; map.minFilter = THREE.NearestFilter; map.generateMipmaps = false; map.colorSpace = THREE.SRGBColorSpace;
  paint = new THREE.MeshLambertMaterial({ map, vertexColors: true, alphaTest: .5, side: THREE.DoubleSide }); glass = new THREE.MeshLambertMaterial({ map, vertexColors: true, transparent: true, opacity: .74, depthWrite: false });
}
// each face: its direction, then its corners as [x, up, z], then the two directions its shading looks in
const FACES = [
  { d: [0, 0, 1], c: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], u: [1, 0, 0], v: [0, 1, 0], t: 'side', l: .92 },
  { d: [0, 1, 0], c: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], u: [1, 0, 0], v: [0, 0, -1], t: 'top', l: 1.06 },
  { d: [1, 0, 0], c: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], u: [0, 0, -1], v: [0, 1, 0], t: 'side', l: .84 },
  { d: [-1, 0, 0], c: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], u: [0, 0, 1], v: [0, 1, 0], t: 'side', l: .8 },
  { d: [0, -1, 0], c: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], u: [1, 0, 0], v: [0, 0, 1], t: 'bottom', l: .66 },
];
class Soup { // loose triangles on their way to becoming a mesh
  p = []; n = []; t = []; c = []; i = [];
  quad(corners, normal, tile, shade) {
    const o = this.p.length / 3, e = .012, u = tile % 8, v = Math.floor(tile / 8), uv = [[e, e], [1 - e, e], [1 - e, 1 - e], [e, 1 - e]];
    corners.forEach((q, j) => { this.p.push(...q); this.n.push(...normal); this.t.push((u + uv[j][0]) / 8, 1 - (v + 1 - uv[j][1]) / ROWS); const s = shade[j]; this.c.push(s, s, s); });
    if (shade[0] + shade[2] < shade[1] + shade[3]) this.i.push(o, o + 1, o + 3, o + 1, o + 2, o + 3); else this.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  mesh(mat, shadow = true) {
    const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.t, 2], ['color', this.c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
    g.setIndex(this.i); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = shadow; return m;
  }
}
/** Meshes columns c0 to c1. at(c, r, k) says which block is where; size is one block; place turns [col, row, k] into world corners. */
export function carveOut(at, c0, c1, rows, depth, size, home) {
  const hard = new Soup(), wet = new Soup(), full = (c, r, k) => { const b = BLOCKS[at(c, r, k)]; return b.solid ? 1 : 0; };
  for (let k = 0; k < depth; k++) for (let r = 0; r < rows; r++) for (let c = c0; c <= c1; c++) {
    const id = at(c, r, k); if (!id) continue;
    const b = BLOCKS[id], [x, y, z] = home(c, r, k);
    for (const f of FACES) {
      const [dx, dy, dz] = f.d, near = at(c + dx, r - dy, k - dz); if (BLOCKS[near].solid || (b.clear && near === id)) continue;
      const drop = b.clear && !at(c, r - 1, k) ? .18 : 0; // water sits a little below the edge
      const shade = f.c.map(([a, h, w]) => {
        if (b.glow) return 1.5; if (b.clear) return 1;
        const su = f.u[0] * (a * 2 - 1) + f.u[2] * (w * 2 - 1), sv = f.v[1] * (h * 2 - 1) + f.v[2] * (w * 2 - 1), n = (p, q) => full(c + dx + f.u[0] * p, r - dy - f.v[1] * q, k - dz - f.u[2] * p - f.v[2] * q);
        const s1 = n(su, 0), s2 = n(0, sv), dark = s1 && s2 ? 3 : s1 + s2 + n(su, sv); return f.l * (1 - dark * .15);
      });
      (b.clear ? wet : hard).quad(f.c.map(([a, h, w]) => [x + a * size, y + h * size - (h ? drop * size : 0), z + w * size]), f.d, b[f.t], shade);
    }
  }
  return { hard, wet };
}

/** Far-off islands made of bigger blocks: every capital, and little villages with nothing but a roof or two. */
function backdrop(kind, seed) {
  const small = kind === 'farm' || kind === 'snow', n = small ? 22 : 44, i = new Isle({ cols: n, seed }), S = 30, wide = (a, b) => [a, b];
  i.mass(2, n - 3, () => S, small ? 9 : 17, { sun: wide(B.sand, B.sand), ember: wide(B.basalt, B.basalt), snow: wide(B.snow, B.dirt) }[kind]);
  if (kind === 'aurel') { i.box(12, 32, S - 7, S - 1, 9, 11, B.brick); for (const [c, h] of [[10, 12], [19, 17], [30, 12]]) i.tower(c, { w: 5, h, k: 8 }); i.house(4, { w: 5, k: 6 }); i.house(36, { w: 5, k: 6, roof: B.red }); }
  if (kind === 'veyra') { for (const [c, w] of [[3, B.white], [12, B.red], [28, B.yellow], [36, B.blue]]) i.board(c, { w: 7, k: 7 + c % 3, wall: w }); i.box(21, 24, S - 16, S - 1, 9, 12, B.white); for (let q = 0; q < 2; q++) i.box(21 + q, 24 - q, S - 19 - q * 2, S - 17 - q * 2, 9 + q, 12 - q, B.teal_roof); }
  if (kind === 'sun') { i.pyramid(4, 23, 8); i.pyramid(25, 15, 10); i.palm(3, 7); i.palm(22, 6); i.palm(40, 7); }
  if (kind === 'ember') { for (let q = 0; q < 16; q++) i.box(10 + q, 40 - q, S - 1 - q, S - 1 - q, 10 + (q >> 1), 27 - (q >> 1), B.basalt); for (let q = 0; q < 16; q++) i.box(24, 26, S - 1 - q, S - 1 - q, 9 + (q >> 1), 9 + (q >> 1), B.lava); i.hall(3, { w: 9, k: 6, d: 4 }); }
  if (small) { const f = kind === 'snow'; i.house(4, { w: 6, roof: f ? B.snow : B.red, k: 7, d: 4 }); if (f) i.tower(13, { w: 4, h: 9, k: 8, d: 4, roof: B.cyan }); else i.house(13, { w: 5, roof: B.hay, k: 8, d: 4 }); }
  if (kind !== 'sun' && kind !== 'ember') i.green(3, n - 4, { trees: .3, back: 13 });
  const g = new THREE.Group(), s = 1.05, { hard, wet } = carveOut((c, r, k) => i.at(c, r, k), 0, n - 1, 56, DEPTH, s, (c, r, k) => [(c - n / 2) * s, (S - r) * s, -k * s]); g.add(hard.mesh(paint, false)); if (wet.i.length) g.add(wet.mesh(glass, false)); return g;
}

/** A whole walkable island, ready for the stage. Also works as the place a battle happens in. */
export function blockPlace(isle) {
  const key = isle.sky, scene = new THREE.Scene(), dome = sky(key), land = isle.land, mid = X(land.w / 2), R = rand(91), list = [];
  const many = isle.drift ? 3600 : 1500, far = []; for (let n = 0; n < many; n++) { const t = n / many, z = 16 - 200 * t ** 1.3, r = 1.6 + t * 6 + R() * 2.5; list.push([Math.round((R() - .5) * (land.w / 40 + 90 + t * 260 + (isle.drift ? 330 : 0))), Math.round((-r * .7 - R()) * 2) / 2, Math.round(z), r]); }
  const sea = new THREE.Group(), fluff = puffs(list, key, { geo: new THREE.BoxGeometry(1.7, 1.2, 1.7) }), floor = new THREE.Mesh(new THREE.PlaneGeometry(1200, 900), new THREE.MeshBasicMaterial({ color: SKIES[key].under }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -3.2; sea.add(floor, fluff); sea.children.forEach((m) => { m.position.x = mid; });
  scene.add(dome, sea); const sun = lights(scene, key, { span: 24, at: [0, 0, 0] }), batch = new Batch(scene, 2200), strips = [], from = sun.position.clone();
  const home = (c, r, k) => [X(c * CELL), Y(land.y0 + (r + 1) * CELL), (PATH - 1) / 2 * G - k * G - G / 2];
  const build = (n) => {
    const c0 = n * STRIP, c1 = Math.min(land.cols, c0 + STRIP) - 1, { hard, wet } = carveOut((c, r, k) => isle.at(c, r, k), c0, c1, land.rows, DEPTH, G, home);
    for (const [kind, c, r, k] of isle.plants) if (c >= c0 && c <= c1 && BLOCKS[isle.at(c, r + 1, k)].solid && !isle.at(c, r, k)) { const [x, y, z] = home(c, r, k), t = TILES.indexOf(kind), a = .07, e = G - .07; for (const q of [[[a, a], [e, e]], [[a, e], [e, a]]]) hard.quad([[x + q[0][0], y, z + q[0][1]], [x + q[1][0], y, z + q[1][1]], [x + q[1][0], y + G, z + q[1][1]], [x + q[0][0], y + G, z + q[0][1]]], [0, 1, .4], t, [1, 1, 1.05, 1.05]); }
    if (strips[n]) { scene.remove(strips[n]); strips[n].children.forEach((m) => m.geometry.dispose()); }
    const g = new THREE.Group(); g.add(hard.mesh(paint)); if (wet.i.length) g.add(wet.mesh(glass, false)); g.children.forEach((m) => { m.receiveShadow = true; }); scene.add(strips[n] = g);
  };
  for (let n = 0; n * STRIP < land.cols; n++) build(n);
  // the rest of the world, in the distance: the other capitals, and small villages closer in
  ['aurel', 'veyra', 'sun', 'ember'].filter((q) => q !== isle.nation).forEach((q, j) => { const g = backdrop(q, 21 + j * 9); g.position.set(mid + (j - 1) * 62 + 8, 5 + j * 3, -92 - (j % 2) * 26); scene.add(g); far.push(g); });
  for (let j = 0; j * 26 < land.w / 40 + (isle.drift ? 300 : 30); j++) { const g = backdrop(j % 3 === 2 ? 'snow' : 'farm', 5 + j * 7); g.position.set(X(0) - 12 + j * 26, 2 + (j * 37 % 9), -40 - (j * 29 % 18)); g.scale.setScalar(.62); scene.add(g); far.push(g); }
  for (const [c, r, k] of isle.mills ?? []) { const m = new THREE.Group(), [x, y, z] = [X(c * CELL) + .25, Y(land.y0 + r * CELL), (2 - k) * G]; for (let q = 0; q < 4; q++) for (let e = 1; e < 7; e++) { const b = new THREE.Mesh(new THREE.BoxGeometry(e > 1 ? 1 : .3, .48, .1), new THREE.MeshLambertMaterial({ color: e % 2 ? '#fff6e2' : '#efe2c4' })), a = q * Math.PI / 2; b.position.set(-Math.sin(a) * e * .5, Math.cos(a) * e * .5, 0); b.rotation.z = a; m.add(b); } m.position.set(x, y, z); scene.add(m); (scene.userData.mills ??= []).push(m); }
  const ships = ['vanguard', 'tide'].map((n, j) => { const m = airship(FACTIONS[n].color, FACTIONS[n].dark); m.scale.setScalar(1.2); if (j) m.rotation.y = Math.PI; scene.add(m); return m; });
  const place = { scene, key, sea, dome, batch, isle, land, focus: 0, far, home,
    /** Blocks changed: redraw the strips they're in, and their neighbours' edges. */
    redraw(cells) { const s = new Set(); for (const n of cells) { const c = n % land.cols; for (const d of [-1, 0, 1]) { const q = Math.floor((c + d) / STRIP); if (q >= 0 && q * STRIP < land.cols) s.add(q); } } s.forEach(build); },
    tick(t, dt, cam) {
      dome.position.copy(cam.position); fluff.tick(t); for (const m of scene.userData.mills ?? []) m.rotation.z = t * .5; const f = Math.round(place.focus / 2) * 2; // the sun's shadows follow you, in steps so they don't crawl
      sun.position.set(from.x + f, from.y + 9, from.z); sun.target.position.set(f, 9, 0); sun.target.updateMatrixWorld();
      ships.forEach((m, j) => { const k = (t * .006 + j * .4) % 1; m.position.set(mid + (j ? .5 - k : k - .5) * (land.w / 40 + 60), 23 + j * 5 + Math.sin(t * .6 + j) * .4, -22 - j * 14); });
      for (const [c, r, k] of isle.torches) { const [x, y, z] = home(c, r, k); if (Math.abs(x - place.focus) > 22) continue; batch.rod([x + .25, y - .05, z + .25], [x + .25, y + .32, z + .25], .045, '#7d5230'); for (let n = 0; n < 3; n++) { const q = (t * 1.6 + n / 3 + c) % 1; batch.spark([x + .25 + Math.sin(t * 7 + n * 2) * .03, y + .36 + q * .3, z + .25], .11 * (1 - q * .8), q < .4 ? '#ffe89a' : '#ff9a3c'); } }
    },
    /** On a ship: the world slides past instead. */
    slide(x) { const dx = x - (place.slid ?? 0); place.slid = x; sea.position.x -= dx; for (const g of far) g.position.x -= dx * (g.position.z < -70 ? .45 : .8); },
    dispose() { scene.traverse((o) => { if (o.material === paint || o.material === glass) { o.geometry.dispose(); o.geometry = o.material = undefined; } }); dispose(scene); } };
  return place;
}
