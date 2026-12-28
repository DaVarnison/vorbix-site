// All of Cloudreach seen from above: the front page, the opening flyover and the world map.
import * as THREE from 'three';
import { DEPTH, Isle } from '../isles.js';
import { B } from '../land.js';
import { carveOut, materials } from './blocks.js';
import { Batch } from './figures.js';
import { SKIES, lights, puffs, rand, sky } from './kit.js';

/** Where everything is, as [x, z, size]. The opening's parchment map (intro.js) is drawn from the same numbers. North is -z. */
export const CHART = { highcrown: [-36, -20, 1.5], quay: [35, -21, 1.5], sunspire: [37, 21, 1.5], emberfell: [-33, 23, 1.5], mirrormere: [-66, 1, .9], thistledown: [-84, 12, .5], frostlight: [4, -45, .7], glass: [71, 4, .9], cogwater: [3, 30, .7], stair: [-4, -23, .6], evermade: [0, 3, 1.4] };
const S = 30, SMALL = ['mirrormere', 'thistledown', 'frostlight', 'glass', 'cogwater', 'stair'];

/** A whole town with streets, made to be seen from above. k runs north. */
function town(kind) {
  const i = new Isle({ cols: 60, seed: 17 }), small = SMALL.includes(kind), lo = small ? 14 : 1, hi = small ? 45 : 58;
  const skin = { sunspire: [B.sand, B.sand], emberfell: [B.basalt, B.basalt], frostlight: [B.snow, B.dirt], glass: [B.white, B.sand], cogwater: [B.gravel, B.dirt], stair: [B.block, B.stone] }[kind];
  i.mass(lo, hi, () => S, small ? 9 : 17, skin);
  const top = (a, b, k0, k1, b2) => i.box(a, b, S, S, k0, k1, b2), street = (b) => { top(lo + 2, hi - 2, 12, 13, b); top(29, 31, 5, 28, b); };
  if (kind === 'highcrown') {
    street(B.cobble); i.box(14, 46, S - 5, S - 1, 20, 21, B.brick); i.box(28, 32, S - 4, S - 1, 20, 21, B.dark_plank); for (const c of [12, 44]) i.tower(c, { w: 5, h: 13, k: 19, d: 5 }); i.tower(26, { w: 8, h: 19, k: 23, d: 6 });
    for (const [c, k] of [[4, 6], [13, 6], [21, 6], [35, 6], [44, 6], [4, 15], [51, 15], [51, 6]]) i.house(c, { w: 6, k, d: 4, roof: c % 2 ? B.roof : B.red }); top(20, 25, 14, 17, B.sand); i.green(3, 57, { trees: .12, back: 24 });
  } else if (kind === 'quay') {
    street(B.brick); for (const [c, k, w] of [[4, 6, B.white], [13, 6, B.red], [21, 6, B.yellow], [4, 16, B.blue], [12, 16, B.white], [20, 16, B.pink], [34, 16, B.white]]) i.board(c, { w: 7, k, d: 4, wall: w });
    i.board(25, { w: 11, k: 22, d: 4, wall: B.red }); i.box(29, 32, S - 18, S - 10, 23, 26, B.white); i.box(30, 31, S - 22, S - 19, 24, 25, B.teal_roof);
    i.box(38, 58, S, S + 1, 4, 14, B.water); i.box(38, 58, S + 2, S + 2, 4, 14, B.sand); for (const c of [40, 47]) i.box(c, c + 1, S - 1, S - 1, 9, 14, B.plank); i.ship(41, S - 1, 5, { w: 15 }); i.tower(53, { w: 4, h: 14, k: 17, d: 4, wall: B.white, roof: B.red }); i.green(3, 36, { trees: .08, back: 24 });
  } else if (kind === 'sunspire') {
    top(3, 56, 10, 12, B.sand_block); i.box(1, 58, S, S, 14, 16, B.water); i.pyramid(18, 27, 17); i.pyramid(3, 15, 19); i.pyramid(45, 13, 18);
    for (const [c, a] of [[4, B.blue], [13, B.red], [22, B.cyan], [36, B.purple], [46, B.blue]]) i.flat(c, { w: 7, h: 5, k: 6, d: 3, band: a }); for (const c of [11, 20, 31, 44, 55]) i.palm(c, 8 + c % 3); i.obelisk(33, 13, 8);
  } else if (kind === 'emberfell') {
    top(3, 56, 9, 11, B.gravel); for (let q = 0; q < 17; q++) i.box(19 + q, 55 - q, S - 1 - q, S - 1 - q, 13 + (q >> 1), 29 - (q >> 1), q > 13 ? B.red_rock : B.basalt);
    for (let q = 0; q < 17; q++) i.box(36, 38, S - 1 - q, S - 1 - q, 12 + (q >> 1), 12 + (q >> 1), B.lava); i.box(35, 39, S - 18, S - 18, 21, 23, B.lava); top(36, 38, 5, 12, B.lava);
    i.hall(4, { w: 13, k: 13, d: 7 }); i.hall(6, { w: 9, k: 6, d: 2, roof: B.leaf }); i.hall(21, { w: 9, k: 6, d: 2 }); i.hall(44, { w: 10, k: 6, d: 3 }); top(5, 14, 23, 28, B.sand);
  } else if (kind === 'mirrormere') {
    i.box(24, 34, S, S, 8, 15, B.water); i.house(16, { w: 5, k: 7, d: 3, roof: B.red }); i.house(17, { w: 5, k: 15, d: 3 }); i.box(36, 43, S - 1, S - 1, 7, 12, B.hay); i.box(33, 42, S - 3, S - 1, 19, 26, B.stone); i.box(39, 40, S - 6, S - 1, 15, 16, B.crystal); i.green(16, 44, { trees: .2, back: 17 });
  } else if (kind === 'thistledown') { // what's left
    for (let c = 14; c < 46; c++) for (let r = S; r < 56; r++) for (let k = 0; k < DEPTH; k++) if (Math.hypot((c - 30) / 9, (k - 16) / 8) > 1 && (c * 7 + k * 5 + (r >> 1) * 3) % 11) i.put(c, r, k, 0); i.box(27, 31, S - 3, S - 1, 15, 17, B.brick); i.box(28, 28, S - 6, S - 4, 16, 16, B.brick);
  } else if (kind === 'frostlight') { i.tower(27, { w: 5, h: 17, k: 14, d: 5, wall: B.white, roof: B.cyan }); i.house(17, { w: 6, k: 9, d: 3, roof: B.snow }); }
  else if (kind === 'glass') for (const [c, k, h] of [[20, 9, 5], [27, 16, 9], [34, 11, 7], [39, 20, 4], [23, 22, 6]]) i.box(c, c + 1, S - h, S - 1, k, k + 1, B.crystal);
  else if (kind === 'cogwater') { // sheds made of whatever floated up
    for (const [c, k, w, a] of [[16, 7, 8, B.grey], [27, 6, 7, B.dark_plank], [36, 9, 7, B.gold], [18, 17, 7, B.basalt], [34, 19, 8, B.grey]]) i.flat(c, { w, h: 4 + c % 3, k, d: 4, wall: a, band: B.cyan }); i.box(29, 31, S - 13, S - 1, 16, 18, B.grey); i.box(24, 36, S - 14, S - 14, 17, 17, B.gold); i.box(30, 30, S - 20, S - 8, 17, 17, B.gold);
  } else if (kind === 'stair') { i.box(23, 37, S, S + 3, 9, 23, 0); for (let q = 0; q < 22; q++) i.box(23 + q % 14, 25 + q % 14, S + (q >> 3), S + (q >> 3), 22, 23, B.brick); i.box(23, 37, S + 4, S + 4, 9, 23, B.basalt); i.box(29, 31, S + 3, S + 3, 15, 17, B.yellow); for (const [c, k] of [[20, 7], [39, 7], [20, 24], [39, 24]]) i.box(c, c + 1, S - 8, S - 1, k, k + 1, B.brick); }
  return i;
}

/** Built once and kept. at(name) is a point above an island, for labels. bridge: does Mirrormere have one yet? */
export function overview() {
  const key = 'day', scene = new THREE.Scene(), dome = sky(key), R = rand(5), list = [], batch = new Batch(scene, 900), { paint, glass } = materials(), sun = lights(scene, key, { span: 70 }); sun.castShadow = false; scene.fog.near = 170; scene.fog.far = 420;
  for (let n = 0; n < 1700; n++) { const a = R() * 6.283, d = 16 + 230 * R() ** .8; list.push([Math.round(Math.cos(a) * d), Math.round((-4 - R() * 3) * 2) / 2, Math.round(3 + Math.sin(a) * d * .8), 2 + d / 34 + R() * 3]); }
  const fluff = puffs(list, key, { geo: new THREE.BoxGeometry(1.7, 1.1, 1.7), fogNear: 150, fogFar: 380 }), floor = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshBasicMaterial({ color: SKIES[key].under })); floor.rotation.x = -Math.PI / 2; floor.position.y = -10;
  const [hx, hz] = CHART.evermade, deep = new THREE.Mesh(new THREE.CircleGeometry(17, 40), new THREE.MeshBasicMaterial({ color: '#2c2a5e' })); deep.rotation.x = -Math.PI / 2; deep.position.set(hx, -9, hz); scene.add(dome, fluff, floor, deep); // the hole in the map
  const isles = {};
  for (const [name, [x, z, size]] of Object.entries(CHART)) {
    if (name === 'evermade') continue;
    const i = town(name), g = new THREE.Group(), s = .5, { hard, wet } = carveOut((c, r, k) => i.at(c, r, k), 0, 59, 56, DEPTH, s, (c, r, k) => [(c - 30) * s, (S - r) * s, (DEPTH / 2 - k) * s]);
    g.add(hard.mesh(paint, false)); if (wet.i.length) g.add(wet.mesh(glass, false)); g.position.set(x, 0, z); g.scale.setScalar(size); scene.add(g); isles[name] = g;
  }
  const rail = (a, b) => { const [x0, z0] = CHART[a], [x1, z1] = CHART[b]; for (let q = .25; q < .72; q += .04) batch.box([x0 + (x1 - x0) * q, .6 + Math.sin(q * 3.14) * .8, z0 + (z1 - z0) * q], 1.5, .3, 1, '#a99cc9', -Math.atan2(z1 - z0, x1 - x0)); };
  const place = { scene, batch, bridge: false,
    at(name) { const [x, z, s] = CHART[name]; return new THREE.Vector3(x, name === 'evermade' ? -4 : 6 * s + 3, z); },
    tick(t, dt, cam) {
      dome.position.copy(cam.position); fluff.tick(t); for (const [n, g] of Object.entries(isles)) g.position.y = Math.sin(t * .5 + g.position.x) * .25 - (n === 'thistledown' ? 4 : 0);
      if (place.bridge) rail('mirrormere', 'highcrown');
      for (let q = 0; q < 30; q++) { const a = q * 2.4 + t * (.1 + q % 3 * .05), d = 16 - q % 10; batch.box([hx + Math.cos(a) * d, -7.5 + Math.sin(t + q) * .5, hz + Math.sin(a) * d], 2, .8, 2, q % 2 ? '#8d86c9' : '#b9b3e6', a); } // cloud turning round the hole, and something moving in it
      batch.spark([hx + Math.cos(t * .4) * 5, -6.5, hz + Math.sin(t * .4) * 5], .55 + Math.sin(t * 6.283) * .2, '#8ff0ff');
      const m = t % 5; if (m < .2 || (m > .5 && m < .7) || (m > 1 && m < 1.2) || (m > 1.6 && m < 2.6)) batch.spark([CHART.frostlight[0], 14, CHART.frostlight[1]], .9, '#fff3b0'); // three short, one long
    }, dispose() {} };
  return place;
}
