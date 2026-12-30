// The places you see: the whole sky (menu), the battlefields, and the story sets.
import * as THREE from 'three';
import { MAPS, islesOf, poolsOf } from '../data.js';
import { Build, SKIES, Water, airship, cloudSea, dispose, glow, island, lights, put, rand, sky, shapes, town } from './kit.js';
import { Batch, Figure } from './figures.js';
import { FACTIONS } from '../data.js';

const { box, cyl, cone, ball } = shapes;
export const X = (x) => (x - 800) / 40, Y = (y) => (690 - y) / 40; // battlefield → world

function base(key, o = {}) {
  const scene = new THREE.Scene(), dome = sky(key), sea = cloudSea(key, o.sea);
  scene.add(dome, sea); lights(scene, key, o);
  const place = { scene, key, sea, dome, batch: new Batch(scene, o.max), ships: [], spin: [], smoke: [], water: [], tick(t, dt, cam) {
    for (const w of place.water) w.flow(t);
    dome.position.copy(cam.position); sea.tick(t);
    for (const s of place.ships) { const k = ((t * s.v + s.o) % 1 + 1) % 1, x = s.x0 + (s.x1 - s.x0) * k; s.mesh.position.set(x, s.y + Math.sin(t * .6 + s.o * 9) * .5, s.z); }
    for (const m of place.spin) m.rotation.z = t * .7;
    for (const [i, [x, y0, z, g]] of place.smoke.entries()) { const y = y0 + (g ? g.position.y : 0); for (let n = 0; n < 4; n++) { const k = (t * .16 + n / 4 + i * .37) % 1; place.batch.ball([x + k * 1.6, y + k * 4.5, z], .25 + k * .7 * (1 - k * .5), SKIES[key].cloud); }
    }
  }, dispose() { place.batch.dispose(); dispose(scene); } };
  return place;
}
function ship(place, nation, { x0, x1, y, z, v = .01, o = 0, s = 1 }) {
  const f = FACTIONS[nation], mesh = airship(f.color, f.dark); mesh.scale.setScalar(s); if (x1 < x0) mesh.rotation.y = Math.PI;
  place.scene.add(mesh); place.ships.push({ mesh, x0, x1, y, z, v, o }); return mesh;
}
function sails(place, live, g) {
  for (const [x, y, z, r] of live.mills) {
    const b = new Build(); for (let i = 0; i < 4; i++) b.add(box, '#fff6e2', Math.cos(i * Math.PI / 2) * r * .55, Math.sin(i * Math.PI / 2) * r * .55, 0, { sx: r, sy: r * .3, sz: .06, rz: i * Math.PI / 2 });
    const m = b.mesh(); m.position.set(x, y, z); g.add(m); place.spin.push(m);
  }
  for (const [x, y, z] of live.smoke) place.smoke.push([x + g.position.x, y, z + g.position.z, g]);
}
/** Adds moving water (or lava) to a place, or to a group in it. */
function wet(place, water, o = {}, to = place.scene) { const m = water.mesh(place.key, o); to.add(m); place.water.push(m); }
// where each nation keeps its lake: [x, z, width, depth] as parts of the island's size
const LAKES = { vanguard: [-.16, .235, .3, .15], tide: [.17, .245, .3, .13], sunforge: [-.18, .25, .24, .12], ember: [.16, .24, .22, .13], frost: [.02, .24, .36, .16] };
function nationIsle(place, nation, o, seed) {
  const b = new Build(), R = rand(seed * 53 + 7), theme = { vanguard: 'meadow', tide: 'terrace', sunforge: 'gold', ember: 'ember', frost: 'snow' }[nation], lava = nation === 'ember';
  island(b, { ...o, theme, seed, x: 0, y: 0, z: 0 });
  const [lx, lz, lw, ld] = LAKES[nation].map((v, i) => v * (i % 2 ? o.d : o.w)), front = (x) => o.d / 2 * Math.sqrt(Math.max(0, 1 - (2 * x / o.w) ** 2)) * 1.03;
  const live = town(b, nation, { x: 0, y: 0, z: 0, w: o.w, d: o.d, keep: (x, z) => (Math.abs(x - lx) < lw / 2 + 1.1 && Math.abs(z - lz) < ld / 2 + 1.1) || (Math.abs(x - lx) < 1.5 && z > lz) }, rand(seed * 31 + 5)), g = new THREE.Group(), water = new Water();
  water.pond(lx, 0, lz, lw, ld, { seed, bank: b, shore: { ember: '#3a2430', frost: '#cfe4f4' }[nation], lift: .09 }).spill(lx, .04, lz + ld * .44, front(lx), 1.25, o.h * .95);
  put.archBridge(b, lx, .05, o.d / 2 * .825 * Math.sqrt(1 - (lx / (o.w * .4125)) ** 2), 2.9, { wide: 1.1, rise: .5, stone: lava ? '#7d5560' : undefined, dark: lava ? '#573743' : undefined });
  // a small island off to one side, tied on with a rope bridge
  const side = lx < 0 ? 1 : -1, sx = side * (o.w / 2 + 5.6), sy = -1.1, sw = 5.4 + R() * 1.6;
  island(b, { x: sx, y: sy, z: 2.4, w: sw, d: sw * .85, h: 4.5, theme, seed: seed + 3 });
  if (lava) put.tower(b, sx, sy, 1.8, .6, 2.4, { wall: '#7d5560', roof: '#d9482f' }); else if (nation === 'frost') put.crystal(b, sx, sy, 1.8, 2.2); else put.house(b, sx, sy, 1.6, 1.25, { roof: { vanguard: '#c56a86', tide: '#2fb3ab', sunforge: '#d8743a' }[nation] });
  for (let i = 0; i < 4; i++) put.tree(b, sx + (R() - .5) * sw * .7, sy, 1.4 + R() * 2.4, .8 + R() * .4, { ember: 'dead', frost: 'snowpine' }[nation] ?? (R() > .5 ? 'blossom' : 'round'), R);
  put.ropeBridge(b, [side * o.w * .485, .05, 1.6], [sx - side * sw * .47, sy + .05, 2.2], { wide: 1, sag: .55, post: .8 }); wet(place, water, { lava }, g);
  g.position.set(o.x, o.y, o.z); g.add(b.mesh()); place.scene.add(g);
  sails(place, live, g);
  return g;
}
function islets(place, n, seed, { x = 150, z = [-30, -150], y = [3, 24], themes = ['meadow', 'terrace', 'stone'] } = {}) {
  const b = new Build(), R = rand(seed);
  for (let i = 0; i < n; i++) {
    const w = 3 + R() * 7, o = { x: (R() - .5) * x, y: y[0] + R() * (y[1] - y[0]), z: z[0] + R() * (z[1] - z[0]), w, d: w * .8, h: w * .8, theme: themes[i % themes.length], seed: seed + i };
    island(b, o); for (let k = 0; k < 4; k++) put.tree(b, o.x + (R() - .5) * w * .55, o.y, o.z + (R() - .5) * w * .4, .8 + R() * .5, o.theme === 'snow' ? 'snowpine' : R() > .7 ? 'blossom' : 'round', R);
  }
  place.scene.add(b.mesh(undefined, false));
}

// ---------- the whole sky ----------
export const ISLES = {
  vanguard: { x: -25, y: 7, z: -10, w: 31, d: 23, h: 17 },
  tide:     { x: 29, y: 6, z: -20, w: 28, d: 21, h: 15 },
  sunforge: { x: 3, y: 11, z: -66, w: 27, d: 21, h: 14 },
  ember:    { x: -52, y: 7, z: -76, w: 28, d: 22, h: 14 },
  frost:    { x: 58, y: 13, z: -84, w: 26, d: 20, h: 14 },
};
export function theSky() {
  const p = base('day', { span: 62, at: [2, 6, -22], sea: { width: 330, count: 1300, near: 40, far: -230, fogNear: 70, fogFar: 250 } });
  p.isles = {}; Object.entries(ISLES).forEach(([k, o], i) => { p.isles[k] = nationIsle(p, k, o, 11 + i * 5); });
  islets(p, 16, 42, { x: 230, z: [-28, -170], y: [2, 32] });
  ship(p, 'vanguard', { x0: -45, x1: 60, y: 19, z: -2, v: .009, o: .32 }); ship(p, 'tide', { x0: 60, x1: -60, y: 23, z: -34, v: .008, o: .5, s: 1.2 }); ship(p, 'sunforge', { x0: -80, x1: 80, y: 28, z: -58, v: .006, o: .2, s: 1.3 }); ship(p, 'ember', { x0: 70, x1: -90, y: 21, z: -70, v: .007, o: .7, s: 1.2 });
  const R = rand(77), folk = [];
  for (const n of ['vanguard', 'tide', 'sunforge', 'ember']) for (let i = 0; i < (n === 'vanguard' || n === 'tide' ? 13 : 7); i++) folk.push({ n, a: R() * 6.283, v: (R() > .5 ? 1 : -1) * (.018 + R() * .014), r: .81 + R() * .035, hat: R() > .6 ? 'helm' : R() > .5 ? 'cap' : 'none', o: R() * 9, body: new Figure() });
  const tick = p.tick;
  p.sink = p.sinkTo = 0; // how far the islands have dropped toward the cloud
  p.tick = (t, dt, cam) => {
    p.sink += (p.sinkTo - p.sink) * Math.min(1, dt * .5);
    for (const [k, o] of Object.entries(ISLES)) p.isles[k].position.y = o.y - p.sink;
    tick(t, dt, cam);
    for (const f of folk) {
      const o = ISLES[f.n], g = p.isles[f.n].position, a = f.a + t * f.v, stop = Math.sin(t * .25 + f.o) > .75;
      const dx = -Math.sin(a) * o.w * Math.sign(f.v), dz = Math.cos(a) * o.d * Math.sign(f.v);
      const off = Math.cos(a) * o.w / 2 * f.r - LAKES[f.n][0] * o.w, hump = Math.sin(a) > 0 && Math.abs(off) < 1.45 ? .2 + Math.cos(off / 1.45 * Math.PI / 2) * .5 : 0; // over the stream by the bridge
      f.body.draw(p.batch, dt, {  tiny: true, x: g.x + Math.cos(a) * o.w / 2 * f.r, y: g.y + hump, z: g.z + Math.sin(a) * o.d / 2 * f.r, yaw: Math.atan2(-dz, dx), nation: f.n, hat: f.hat, pose: stop ? 'wave' : 'walk', speed: 1.5, time: t + f.o, s: 1.25 });
    }
  };
  return p;
}

// ---------- battlefields ----------
const FIELD = {
  meadow: { sky: 'day', theme: 'meadow', trees: ['round', 'blossom', 'round'], back: ['vanguard', 'tide'], ink: '#20263a', step: 'step-grass' },
  terrace:{ sky: 'day', theme: 'terrace', trees: ['blossom', 'round'], back: ['tide', 'vanguard'], ink: '#20263a', step: 'step-grass' },
  snow:   { sky: 'frost', theme: 'snow', trees: ['snowpine'], back: ['frost', 'frost'], ink: '#1b2338', step: 'step-snow' },
  ember:  { sky: 'ember', theme: 'ember', trees: ['dead'], back: ['ember', 'ember'], ink: '#1c1420', step: 'step-hard' },
  lantern:{ sky: 'night', theme: 'night', trees: ['blossom'], back: ['sunforge', 'sunforge'], ink: '#eef0ff', step: 'step-hard' },
  chain:  { sky: 'dawn', theme: 'stone', trees: ['round'], back: ['vanguard', 'tide'], ink: '#231c33', step: 'step-hard' },
};
export const fieldOf = (map) => FIELD[MAPS[map].look];

export function battlefield(map) {
  const look = MAPS[map].look, L = FIELD[look], p = base(L.sky, { span: 25, at: [0, 5, -1], sea: { count: 850, near: 13, far: -200 } }), b = new Build(), R = rand(map.length * 977 + 3), lit = new Build(), water = new Water(), lava = new Water();
  for (const [i, [x, y, w, h, kind]] of islesOf(map).entries()) {
    const thin = h < 40, W = w / 40, cx = X(x + w / 2), top = Y(y);
    if (kind === 'bridge') { put.ropeBridge(b, [cx - W / 2, top, 0], [cx + W / 2, top, 0], { wide: 2.3, sag: 0, post: 1.15 }); continue; }
    if (kind === 'pier') { const under = islesOf(map).find((q) => q[3] >= 100 && q[0] <= x && q[0] + q[2] >= x + w && q[1] > y); put.pier(b, cx, top, -.1, W, 2.1, under ? Y(under[1]) - .3 : top - 1); continue; }
    if (look === 'chain' && thin) {
      for (let k = 0; k < Math.round(W / .42); k++) b.add(box, k % 2 ? '#a87b4f' : '#94683f', cx - W / 2 + .21 + k * .42, top - .16, 0, { sx: .38, sy: .3, sz: 3 + R() * .5, rz: (R() - .5) * .05 });
      for (const z of [-1.5, 1.5]) for (let k = 0; k < 7; k++) b.add(box, '#6f6a80', cx - W / 2 + (k + .5) * W / 7, top - .42 - Math.sin((k + .5) / 7 * Math.PI) * .25, z, { sx: W / 9, sy: .16, sz: .16 });
      continue;
    }
    const d = thin ? 2.8 : Math.min(7.5, 3.4 + W * .42), z = thin ? 0 : -1;
    island(b, { x: cx, y: top, z, w: W, d, h: thin ? 1.1 : 5.2, theme: L.theme, seed: i + 3, square: 7 });
    if (thin) { if (look !== 'lantern') put.rock(b, cx + W * .3, top, -.9, .3, '#a9a1b5'); continue; }
    const n = Math.round(W * .75), pools = poolsOf(map).filter((q) => q[1] === y && q[0] >= x && q[0] + q[2] <= x + w);
    for (const [px, , pw, what = 'water'] of pools) {
      const mid = X(px + pw / 2), P = pw / 40, front = z + d / 2;
      if (what === 'ice') { const ice = new Water(); ice.pond(mid, top, .1, P, 3.4, { seed: i, bank: b, shore: '#dcedf8', square: 3 }); wet(p, ice, { ice: true }); continue; }
      const back = what === 'lava'; // people can't stand in lava, so it stays behind them
      (back ? lava : water).pond(mid, top, back ? z - d * .28 : .1, P, back ? d * .26 : Math.min(d * .72, 4), { seed: i, bank: b, shore: back ? '#3a2430' : L.theme === 'terrace' ? '#efe3bd' : undefined, square: 3.4 });
      if (!back) { water.spill(mid + (px < 800 ? -1 : 1) * P * .2, top, 1.7, front, Math.min(1.5, P * .4), 7); for (const s of [-1, 1]) for (let k = 0; k < 2; k++) put.reeds(b, mid + s * P * (.5 - k * .06), top, -1.6 + k * .5, R); }
      else { const e = mid + P * .1; lava.run([[e, top + .06, z - d * .2], [e + .3, top + .06, .75], [e + .2, top + .05, front - .1], [e + .2, top - .3, front + .22], [e + .2, top - 1.6, front + .4], [e + .2, top - 6, front + .6]], .5); }
    }
    for (let k = 0; k < n; k++) {
      const tx = cx + ((k + .5 + (R() - .5) * .6) / n - .5) * W * .86, tz = z - d * (pools.length ? .34 + R() * .1 : .2 + R() * .2), roll = R();
      if (pools.some(([px, , pw, what]) => what === 'lava' && Math.abs(tx - X(px + pw / 2)) < pw / 80 + .5)) continue;
      if (look === 'lantern' ? roll < .75 : roll < .16) put.house(b, tx, top, tz, 1.15, look === 'lantern' ? { wall: '#4c4a86', roof: R() > .5 ? '#d8743a' : '#8b5bd0', tall: 1 + R() } : look === 'ember' ? { wall: '#7d5560', roof: '#c2432d' } : look === 'terrace' ? { wall: '#fffaf0', roof: R() > .4 ? '#2fb3ab' : '#4f8fd6', ry: .2 } : { ry: .2 });
      else if (roll < .28) put.rock(b, tx, top, tz, .5 + R() * .4, look === 'ember' ? '#3d2836' : '#a9a1b5');
      else if (look === 'snow' && roll < .4) put.crystal(b, tx, top, tz, 1);
      else put.tree(b, tx, top, tz, 1 + R() * .7, L.trees[Math.floor(R() * L.trees.length)], R);
      if (R() > .45 && look !== 'chain') { const fx = cx + (R() - .5) * W * .85, fz = 1 + R() * .6; if (pools.some(([px, , pw]) => Math.abs(fx - X(px + pw / 2)) < pw / 80 + .2)) continue; look === 'meadow' || look === 'terrace' ? b.add(ball, ['#fff', '#ffd257', '#f59ac0'][Math.floor(R() * 3)], fx, top + .12, fz, { sx: .09, sy: .09, sz: .09 }) : put.rock(b, fx, top, fz, .16, look === 'ember' ? '#5a3a48' : '#c9d6e6'); }
    }
    if (look === 'lantern') for (let k = 0; k < 4; k++) { const lx = cx + (k / 3 - .5) * W * .9, ly = top + 2.6 - Math.sin(k / 3 * Math.PI) * .45; lit.add(ball, ['#ffc65c', '#ff8a5c', '#ffd98a'][k % 3], lx, ly, -1.5, { sx: .2, sy: .26, sz: .2 }); if (k === 0 || k === 3) b.add(cyl, '#5d4a6b', lx, top + 1.35, -1.5, { sx: .05, sy: 2.7, sz: .05 }); }
    if (look === 'ember') lit.add(box, '#ff8a3a', cx + W * .2, top - 2.1, z + d * .37, { sx: .16, sy: 1.7, sz: .1, rz: .3 });
    if (x < 200 || x + w > 1400) put.banner(b, cx + (x < 200 ? -W * .38 : W * .38), top, -1.3, x < 200 ? '#6d56d8' : '#d3c9ba', 3);
  }
  if (look === 'chain') for (const s of [-1, 1]) { put.tower(b, s * 15.6, Y(500), -3, 1.3, 5.5, { roof: s < 0 ? '#6d56d8' : '#2b9d97' }); for (let k = 0; k < 6; k++) put.house(b, s * (18 + (k % 3) * 2.1), Y(500), -2.6 - Math.floor(k / 3) * 2, 1, { roof: s < 0 ? '#8b6bd6' : '#2fb3ab' }); }
  p.scene.add(b.mesh(), lit.mesh(glow, false)); wet(p, water); wet(p, lava, { lava: true });
  nationIsle(p, L.back[0], { x: -34, y: 6, z: -62, w: 27, d: 20, h: 14 }, 21); nationIsle(p, L.back[1], { x: 33, y: 9, z: -74, w: 27, d: 20, h: 14 }, 26);
  islets(p, 9, map.length * 13, { x: 150, z: [-26, -110], y: [5, 25], themes: [L.theme, 'stone'] });
  ship(p, 'vanguard', { x0: -46, x1: 46, y: 15, z: -22, v: .008, o: .15 }); ship(p, L.back[1] === 'frost' ? 'tide' : L.back[1] === 'vanguard' ? 'tide' : L.back[1], { x0: 50, x1: -50, y: 18, z: -32, v: .007, o: .3, s: 1.2 });
  return p;
}

// ---------- story sets: the ground is at y = 0 and people stand near the middle ----------
export function set(name, key = 'day') {
  const p = base(key, { span: 22, at: [0, 1, -3], sea: { count: 700, near: 16, far: -190 } }), b = new Build(), lit = new Build(), R = rand(name.length * 331 + 9);
  p.sea.position.y = -6;
  const ground = (theme, w = 30, d = 19) => island(b, { x: 0, y: 0, z: -3, w, d, h: 12, theme, seed: 5, square: 3 });
  const trees = (n, kind, lo = 5) => { for (let i = 0; i < n; i++) put.tree(b, (i / (n - 1) - .5) * 25 + R(), 0, -lo - R() * 4, 1 + R() * .8, kind, R); };
  const water = new Water(), shore = (z, w) => { water.spill(-8.5, 0, z, 5.4, w, 9); };
  if (name === 'home' || name === 'muster') { // Mirrormere, where Ash grew up
    ground('meadow'); water.pond(-1.5, 0, -5.4, 13, 5, { seed: 4, bank: b }); water.run([[-6.6, .05, -4.4], [-8.2, .05, -2.6], [-9, .05, 0], [-9.4, .05, 3], [-9.6, .05, 5.2], [-9.7, -.1, 5.7], [-9.8, -1.2, 6.1], [-9.8, -9, 6.4]], 1.5);
    put.archBridge(b, -8.95, 0, -.2, 3.4, { rise: .6, wide: 1.5 }); put.ropeBridge(b, [12.4, 0, -4.6], [18.4, -.9, -7], { wide: 1.3, sag: .8 }); island(b, { x: 21, y: -.95, z: -8, w: 6.4, d: 5.6, h: 5, theme: 'meadow', seed: 31 }); put.house(b, 21, -.95, -8.6, 1.4, { roof: '#c56a86' });
    for (const [x, z, s, roof, ry] of [[-11.5, -5.5, 1.7, '#c56a86', .4], [7.6, -7.6, 1.8, '#8b6bd6', -.2], [10.6, -5.8, 1.6, '#c56a86', -.4], [4.6, -9.4, 1.6, '#5f9ad0', 0], [-4, -9.8, 1.7, '#8b6bd6', 0]]) put.house(b, x, 0, z, s, { roof, ry });
    for (const [x, z, k] of [[-12.6, -2.6, 'round'], [-7.6, -9, 'blossom'], [.4, -10, 'round'], [2, -9.4, 'blossom'], [12.6, -8, 'round'], [9, -10, 'pine'], [-10, -9, 'round'], [13, -1.6, 'blossom']]) put.tree(b, x, 0, z, 1.2 + R() * .5, k, R);
    for (let i = 0; i < 7; i++) put.reeds(b, -7 + i * 1.75 + R(), 0, -2.95 - Math.sin(i * .5) * .1, R);
    for (let i = 0; i < 6; i++) b.add(box, i % 2 ? '#a87b4f' : '#94683f', 1.2, .16, -3.1 - i * .4, { sx: 1.3, sy: .1, sz: .37 }); // jetty, and Pip's marking post
    b.add(cyl, '#8d6a4b', 2.6, .75, -3.3, { sx: .09, sy: 1.5, sz: .09 }); for (let i = 0; i < 5; i++) b.add(box, i < 2 ? '#e4574c' : '#fff4d2', 2.6, .5 + i * .2, -3.2, { sx: .24, sy: .045, sz: .05 });
    b.add(cyl, '#a99fb5', 6.4, .25, -3.4, { sx: 1.25, sy: .5, sz: 1.25 }); b.add(cyl, '#cfc6d6', 6.4, .6, -3.4, { sx: .95, sy: .3, sz: .95 }); put.crystal(b, 6.4, .7, -3.4, 2); for (const a of [0, 2.1, 4.2]) b.add(cyl, '#6f6a80', 6.4 + Math.cos(a) * 1.1, 1, -3.4 + Math.sin(a) * 1.1, { sx: .05, sy: 1.5, sz: .05, rz: Math.cos(a) * .5, rx: -Math.sin(a) * .5 }); // the anchor stone
    { const g = [-6.2, -1.7]; b.add(box, '#fdf8ee', g[0], .62, g[1], { sx: .8, sy: .42, sz: .36 }); b.add(box, '#fdf8ee', g[0] + .5, .95, g[1], { sx: .34, sy: .28, sz: .26, rz: -.3 }); for (const [a, c] of [[-.3, -.12], [-.3, .12], [.3, -.12], [.3, .12]]) b.add(cyl, '#d9cfc0', g[0] + a, .2, g[1] + c, { sx: .04, sy: .42, sz: .04 }); for (const c of [-.08, .08]) b.add(cone, '#8d7a66', g[0] + .42, 1.2, g[1] + c, { sx: .04, sy: .26, sz: .04, rz: .5 }); } // a goat nobody owns
    if (name === 'muster') { // the army has arrived
      const s = airship('#8b7bff', '#5546d6'); s.scale.setScalar(1.3); p.scene.add(s); p.ships.push({ mesh: s, x0: 15, x1: 15, y: 3.4, z: -9, v: 0, o: 0 });
      for (const x of [-1.7, 1.7]) b.add(cyl, '#6b4a30', x, .85, -2.1, { sx: .08, sy: 1.7, sz: .08 }); for (const y of [.55, 1.45]) b.add(box, '#8d5f3b', 0, y, -2.1, { sx: 3.6, sy: .1, sz: .14 }); // the weapon rack
      for (const x of [-1.2, -.35]) { b.add(cyl, '#b98a4c', x, .95, -1.95, { sx: .045, sy: 1.5, sz: .045, rz: .08 }); b.add(box, '#d8dcec', x - .06, 1.5, -1.92, { sx: x < -1 ? .75 : .5, sy: .07, sz: .07 }); } b.add(cyl, '#8c7b6b', .5, .95, -1.95, { sx: .13, sy: 1.5, sz: .13, rz: -.08 }); b.add(cyl, '#d8dcec', .56, 1.68, -1.95, { sx: .17, sy: .2, sz: .17, rz: -.08 }); for (const [x, y] of [[1.05, .2], [1.45, .2], [1.25, .52]]) b.add(ball, '#3f6fb5', x, y, -1.75, { sx: .2, sy: .2, sz: .2 });
      put.crate(b, 3.1, 0, -2, 1.3, .3); put.crate(b, 3.9, 0, -2.3, 1.1, .1); put.banner(b, -3, 0, -2.2, '#6d56d8', 3.2);
    }
  } else if (name === 'court') {
    ground('stone'); put.castle(b, 0, 0, -8.5, 1.1); for (const s of [-1, 1]) water.pond(s * 9.4, 0, -2.6, 5, 3, { seed: 2, bank: b, shore: '#e8dff0', square: 5 }).spill(s * 9.6, 0, -1.4, 5.6, 1, 9);
    for (const x of [-6, -3, 3, 6]) put.banner(b, x, 0, -2.4, '#6d56d8', 3.4);
    b.add(box, '#6d56d8', 0, .04, .2, { sx: 2.2, sy: .08, sz: 6 }); b.add(box, '#e8dff0', 0, .16, -2.5, { sx: 3.2, sy: .32, sz: 1.6 }); b.add(box, '#ffce4a', 0, 1, -3, { sx: .9, sy: 1.6, sz: .2 }); b.add(box, '#8b5bd0', 0, .6, -2.65, { sx: .8, sy: .25, sz: .7 });
  } else if (name === 'dock') {
    ground('meadow'); trees(9, 'round'); water.pond(-9.6, 0, -1.6, 5.6, 3.6, { seed: 2, bank: b }); shore(-.4, 1.2); for (let i = 0; i < 16; i++) b.add(box, i % 2 ? '#a87b4f' : '#94683f', 7.6 + i * .45, -.05, -.4, { sx: .42, sy: .2, sz: 2.4 });
    for (const x of [8, 11, 14]) b.add(cyl, '#6b4a30', x, .3, .75, { sx: .1, sy: 1.2, sz: .1 });
    put.crate(b, 5, 0, -1.6, 1.3, .3); put.crate(b, 5.8, 0, -1.8, 1.1); put.barrel(b, 4.2, 0, -1.9, 1.2); put.house(b, -7, 0, -4, 1.7, { ry: .3 }); put.house(b, -3.6, 0, -5, 1.5, { roof: '#c56a86' }); put.banner(b, 7, 0, -1.6, '#6d56d8');
    const s = airship('#8b7bff', '#5546d6'); s.scale.setScalar(1.25); p.scene.add(s); p.ships.push({ mesh: s, x0: 12, x1: 12, y: -.9, z: -3.2, v: 0, o: 0 });
  } else if (name === 'camp') {
    ground('meadow'); trees(10, 'pine', 6); water.pond(9.4, 0, -4.4, 7, 4, { seed: 6, bank: b }); water.run([[9.4, .05, -2.8], [9.8, .05, 0], [10, .05, 5], [10, -.2, 5.7], [10, -9, 6.3]], 1.2); put.archBridge(b, 9.9, 0, .8, 3, { rise: .5, wide: 1.4 }); put.tent(b, -5, 0, -3.4, 1.7, '#8b7bff'); put.tent(b, 5.4, 0, -3.8, 1.5, '#7466d8'); put.tent(b, 1.2, 0, -5.2, 1.5, '#8b7bff'); put.crate(b, 3.4, 0, -2, 1); put.barrel(b, -2.7, 0, -2.4, 1.1); put.banner(b, -7, 0, -2.6, '#6d56d8');
    for (const a of [0, 1.05, 2.1]) b.add(cyl, '#6b4a30', 0, .12, -.6, { sx: .09, sy: 1.1, sz: .09, rz: Math.PI / 2, ry: a }); p.fire = [0, .2, -.6];
  } else if (name === 'well') {
    ground('ember'); for (let i = 0; i < 9; i++) put.rock(b, (i / 8 - .5) * 25, 0, -5.5 - R() * 3, 1.2 + R() * 1.6, '#4d3140');
    b.add(cyl, '#8f8088', 0, .4, -2.4, { sx: 1.3, sy: .8, sz: 1.3 }); lit.add(cyl, '#8ff0ff', 0, .82, -2.4, { sx: 1.05, sy: .06, sz: 1.05 }); for (const x of [-1.2, 1.2]) b.add(cyl, '#6b4a30', x, 1.4, -2.4, { sx: .08, sy: 2.8, sz: .08 }); b.add(cone, '#b8573a', 0, 3.1, -2.4, { sx: 1.8, sy: 1, sz: 1.5 });
  } else if (name === 'snow') { ground('snow'); trees(12, 'snowpine'); { const ice = new Water(); ice.pond(-1, 0, -4.4, 10, 3.4, { seed: 3, bank: b, shore: '#dcedf8' }); wet(p, ice, { ice: true }); } put.crystal(b, 5, 0, -3.4, 1.8); put.crystal(b, -7, 0, -4, 1.4); lit.add(box, '#fff4d2', .9, .03, .6, { sx: .34, sy: .03, sz: .24, ry: .4 }); }
  else if (name === 'ledge') { island(b, { x: -2, y: 0, z: -3, w: 27, d: 15, h: 12, theme: 'stone', seed: 5, square: 3 }); const edge = new Build(); island(edge, { x: 0, y: 0, z: 0, w: 5.6, d: 9, h: 5, theme: 'stone', seed: 12, square: 3 }); put.rock(edge, 1, 0, -2.6, .8, '#75697d'); p.edge = edge.mesh(); p.edge.position.set(13.4, -.02, -1.6); p.scene.add(p.edge); for (let i = 0; i < 8; i++) put.rock(b, (i / 7 - .5) * 24, 0, -4.6 - R() * 2, .8 + R(), '#75697d'); put.crystal(b, 6, 0, -3, 2.1); put.crystal(b, -6, 0, -3.8, 1.7); }
  else if (name === 'city') {
    ground('night'); for (let i = 0; i < 9; i++) put.house(b, (i / 8 - .5) * 23, 0, -5.4 - (i % 2) * 2, 1.7, { wall: '#4c4a86', roof: i % 3 ? '#8b5bd0' : '#d8743a', tall: 1.2 + R() }); put.dome(b, 3.4, 0, -9, 2.6);
    for (let i = 0; i < 13; i++) lit.add(ball, ['#ffc65c', '#ff8a5c', '#ffd98a'][i % 3], (i / 12 - .5) * 21, 3.4 - Math.abs(Math.sin(i / 12 * Math.PI * 3)) * .7, -3.4, { sx: .18, sy: .24, sz: .18 });
    for (const [x, z, s] of [[-5, -2.4, 1.5], [-6.1, -2.5, 1.5], [-5.5, -3.2, 1.6], [5.2, -2.5, 1.5], [6.2, -2.6, 1.3]]) put.crate(b, x, 0, z, s, R()); b.add(box, '#8a5b30', 1.8, .45, -1.5, { sx: 1.9, sy: .9, sz: .8 }); b.add(box, '#fff4d2', 1.8, .93, -1.5, { sx: .7, sy: .06, sz: .5, ry: .2 });
  } else if (name === 'chain') {
    for (const s of [-1, 1]) { island(b, { x: s * 16, y: 0, z: -2, w: 17, d: 15, h: 11, theme: s < 0 ? 'meadow' : 'terrace', seed: 8 + s, square: 3 }); put.tower(b, s * 9.7, 0, -3, .95, 4.4, { roof: s < 0 ? '#6d56d8' : '#2b9d97' }); for (let i = 0; i < 5; i++) put.house(b, s * (12.3 + i * 1.8), 0, -4.4 - (i % 2) * 1.5, 1.2, { roof: s < 0 ? '#8b6bd6' : '#2fb3ab' }); }
    island(b, { x: 0, y: 0, z: 0, w: 5.4, d: 4.8, h: 5, theme: 'stone', seed: 4 });
    const planks = []; for (const s of [-1, 1]) for (let i = 0; i < 12; i++) planks.push({ x: s * (2.75 + i * .44), i, r: R() });
    p.chain = 'broken'; p.fell = 0; const tick = p.tick;
    p.tick = (t, dt, cam) => { // whole, falling, or broken with a few planks left hanging
      tick(t, dt, cam); if (p.chain === 'falling' && !p.fell) p.fell = t;
      for (const k of planks) {
        const a = p.chain === 'falling' ? Math.max(0, t - p.fell - k.i * .07 - k.r * .3) : 0, sag = Math.sin(k.i / 11 * Math.PI) * .35;
        if (p.chain === 'broken' && k.i > 1 && k.i < 10) continue;
        if (a < 4) p.batch.box([k.x, -.1 - sag - 5 * a * a, 0], .38, .16, 2.2, k.i % 2 ? '#a87b4f' : '#94683f', 0, a * (k.r - .5) * 5);
        if (a < 4 && k.i % 2) for (const z of [-1, 1]) p.batch.box([k.x, .45 - sag - 5 * a * a, z * 1.05], .1, 1.1, .1, '#6f6a80', 0, a * 2);
      }
    };
  }
  p.scene.add(b.mesh(), lit.mesh(glow, false)); wet(p, water);
  if (name !== 'chain') { nationIsle(p, 'vanguard', { x: -36, y: 4, z: -66, w: 27, d: 20, h: 14 }, 21); nationIsle(p, 'tide', { x: 36, y: 6, z: -78, w: 27, d: 20, h: 14 }, 26); }
  islets(p, 8, 55, { x: 150, z: [-34, -110], y: [2, 22] }); ship(p, 'tide', { x0: 50, x1: -50, y: 13, z: -30, v: .008, o: .35 });
  return p;
}
