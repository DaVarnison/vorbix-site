// Every island of Windloft as one small painting, for the travel map and the island cards. And all of them together from high up, for the front page.
import * as THREE from 'three';
import { Batch } from './figures.js';
import { FRAME, above, cloud, gust } from './aloft.js';
import { SKIES, lights, rand, sky } from './kit.js';
import { Art, INK, mix, picture, shade } from './paint.js';

/** Where everything is, as [x, z, size]. The page in your journal and the opening are drawn from the same numbers. North is -z. */
export const CHART = { highcrown: [-24, -12, 1.6], lostisle: [24, 0, .8], sunspire: [58, 20, 1.5], rootholm: [46, -46, 1.5], emberfell: [-34, 43, 1.5], pigeonrock: [-74, -26, .6], thistledown: [-104, 6, .6], halfpenny: [-82, 46, .6], frostlight: [-52, -58, .7], stair: [-88, -54, .6], crowsrest: [92, -56, .6], glass: [87, -14, .8], cogwater: [22, 52, .7] };
/** Two islands that became one, a good way further out. */
export const RISEN = [52, 8, 1.5];
export const place = (k, city) => (city && k === 'lostisle' ? RISEN : CHART[k]);
/** Small places nobody has written down. They turn up on the map once you've rung enough bell kites. */
export const HIDDEN = ['crowsrest', 'halfpenny', 'pigeonrock', 'lostisle'];
const WIDE = 34, HIGH = 31, G = 12; // a painting is 34 by 31, with the ground 12 up
const EARTH = { lostisle: ['#7f9f6a', '#7c7f6a', '#4f5566'], pigeonrock: ['#9dae62', '#8f8a78', '#5f5a66'], highcrown: ['#8fb344', '#8a5f3c', '#6d5646'], rootholm: ['#4c8a4a', '#6a5138', '#40483c'], sunspire: ['#ecc983', '#d59a52', '#9a6238'], emberfell: ['#8a7d74', '#5d5058', '#3d3542'], thistledown: ['#a39a58', '#7d6148', '#54443c'], frostlight: ['#f4faff', '#8ea6c4', '#5d7394'], glass: ['#e9d7a8', '#c9a978', '#8f7a78'], cogwater: ['#a89a78', '#7a6450', '#50444a'], stair: ['#a3a2a8', '#77737e', '#4f4c5c'], evermade: ['#7a74b8', '#4d4890', '#312e66'], crowsrest: ['#7f9a5a', '#6d6270', '#4a4458'], halfpenny: ['#a9b86a', '#a07a4a', '#6d5646'] };

/** Paints one island. k: how finely. city: the Lost Isle, once it has one. */
export function vignette(name, k = .4, city = false) {
  const a = new Art(WIDE, HIGH, name.length * 7 + name.charCodeAt(1), 96 * k), g = a.g, R = a.R, [turf, soil, rock] = EARTH[name], small = !city && !['highcrown', 'rootholm', 'sunspire', 'emberfell'].includes(name), x0 = small ? 5 : 1.4, x1 = WIDE - x0, mid = WIDE / 2, deep = small ? 7 : 10.4;
  const put = (n, o, x, y, s = .5) => { const p = picture(n, o, Math.min(1, k * s * 1.6)); g.save(); g.translate(x - p.w * s / 2, y + p.h * s); g.scale(1, -1); g.imageSmoothingQuality = 'high'; g.drawImage(p.canvas, 0, 0, p.w * s, p.h * s); g.restore(); };
  const row = (list) => list.forEach((l) => put(...l)), house = (nation, x, s, o = {}, y = G) => put('house', { nation, w: 5, floors: 1, ...o, n: Math.round(x) }, x, y, s), tree = (x, s = .5, n = 1) => put('tree', { n }, x, G - .1, s);
  // what stands at the back
  if (name === 'highcrown') row([['castle', {}, mid, G, .82], ['wall', {}, 5.5, G, .5], ['wall', {}, 28.5, G, .5]]);
  if (name === 'rootholm') { for (const [x, n, s] of [[4.6, 0, .62], [10.4, 2, .5], [24.4, 1, .54], [30, 2, .64]]) put('jungletree', { n }, x, G - .1, s); put('rootanchor', { lit: true }, 17.4, G - .1, .68); }
  if (name === 'sunspire') { put('pyramid', {}, 13, G, .66); put('palace', {}, 26, G, .6); put('obelisk', {}, 20.4, G, .8); }
  if (name === 'emberfell') put('volcano', {}, 18.5, G, .84);
  if (name === 'crowsrest') { put('gatehouse', {}, 19, G, .9); put('rune', { n: 1 }, 10, G, .9); tree(26.4, .6, 5); }
  if (name === 'halfpenny') { put('well', {}, 13, G, 1); put('oldoak', {}, 22, G, .5); }
  if (name === 'pigeonrock') { put('windmill', {}, 21, G, .9); house('farm', 13, .8, { floors: 2 }); }
  if (city) { put('jettower', { c: '#2ff0c8' }, 8, G, .8); put('pyramid', { w: 15, cap: true }, 24.4, G, .62); put('jettower', { c: '#9a86ff' }, 28.6, G, .62); put('oldoak', {}, 4.8, G, .4); put('bigstone', { h: 11 }, 16.6, G + .2, 1.15); put('jetcar', { c: '#ff5fa8' }, 12.4, G + 11.5, .7); put('jetcar', { c: '#ffd24a' }, 23, G + 9.6, .6); } else if (name === 'lostisle') { put('oldoak', {}, 13, G, .7); put('gatehouse', {}, 23, G, .8); house('farm', 18, .8, { floors: 2 }); }
  if (name === 'frostlight') put('lighthouse', {}, 19, G, 1);
  if (name === 'glass') for (const [x, h, w, l] of [[10, 6, 1.4, -.8], [13.6, 11, 2, .6], [17.4, 7.6, 1.7, -.4], [21, 13, 2.1, 1.2], [24.6, 6, 1.4, 1]]) { a.part([[x - w, G - .2], [x + w, G - .2], [x + w * .8 + l, G + h * .74], [x + l * 1.3, G + h], [x - w * .8 + l, G + h * .7]], '#a5e8ee', { lo: .2, dots: 0 }); a.part([[x + w * .2, G], [x + w * .9, G], [x + w * .7 + l, G + h * .72], [x + l * 1.2, G + h * .92]], '#dcfbff', { line: 0, lo: 0, hi: 0, dots: 0 }); }
  if (name === 'cogwater') { const cog = (x, y, r, c) => { for (let i = 0; i < 10; i++) { const q = i * .6283; a.box(x + Math.cos(q) * r - .32, y + Math.sin(q) * r - .32, .64, .64, c, { dots: 0 }); } a.round(x, y, r, r, c); a.round(x, y, r * .42, r * .42, '#5d4a3a', { dots: 0 }); }; cog(22.5, G + 6.5, 3, '#d9a441'); cog(12, G + 4.6, 2.1, '#b98030'); for (const [x, w, h, c] of [[7, 5, 4, '#8f97a8'], [13, 5.5, 5.5, '#9a6a44'], [19.5, 5, 4, '#7f8f98'], [24, 4, 5, '#b98030']]) { a.box(x, G, w, h, c, { inside: a.boards(c, .5) }); a.box(x - .4, G + h, w + .8, .5, shade(c, -.3)); a.glass(x + w * .3, G + h * .4, 1.3, 1.3, '#5d4a3a', '#8ff0ff'); } }
  if (name === 'thistledown') { put('house', { nation: 'farm', w: 5, floors: 1 }, 21, G - .3, .8); tree(11.4, .5, 3); g.save(); g.globalCompositeOperation = 'destination-out'; a.path([[17, G + 9], [30, G + 9], [30, G + 2.4], [24, G + 3.6], [22, G + 2.2], [19, G + 3.4], [17.4, G + 2.2]]); g.fill(); g.restore(); }
  // the chunk of ground itself
  const bottom = [], n = 17; for (let i = 0; i <= n; i++) { const q = i / n, w = Math.sin(q * Math.PI) ** .72; bottom.push([x1 - (x1 - x0) * q, G - .5 - deep * w * (.78 + R() * .24)]); }
  const shape = [[x0, G], [x1, G], ...bottom]; g.save(); a.path(shape); const q = g.createLinearGradient(0, G, 0, G - deep); q.addColorStop(0, soil); q.addColorStop(1, rock); g.fillStyle = q; g.fill(); g.clip();
  for (let i = 0; i < (small ? 12 : 26); i++) { const x = x0 + R() * (x1 - x0), y = G - 1.6 - R() * deep * .8, w = .6 + R() * 1.1, c = mix(rock, '#ffffff', .08 + R() * .1); a.part(Array.from({ length: 6 }, (_, j) => { const t = j / 6 * 6.283 + i, u = w * (.75 + R() * .4); return [x + Math.cos(t) * u, y + Math.sin(t) * u * .65]; }), c, { line: .07, lo: .3, hi: .12, dots: 0 }); }
  g.fillStyle = 'rgba(20,14,40,.16)'; g.fillRect(0, 0, WIDE, G - deep * .5); g.restore(); a.path(shape); g.lineWidth = .16; g.strokeStyle = INK; g.stroke();
  const lip = [[x0 - .5, G + .35], [x1 + .5, G + .35]]; for (let x = x1 + .5; x > x0 - .5; x -= .62) lip.push([x, G - .5 - R() * .5]); a.part(lip, turf, { line: .11, lo: 0, hi: .3, dots: .1 });
  for (const [x, l] of [[x0 + 2, .8], [mid - 3, 1.6], [mid + 5, 1.1]]) if (!['sunspire', 'emberfell', 'glass', 'stair'].includes(name)) { g.strokeStyle = shade(turf, -.35); g.lineWidth = .14; g.beginPath(); g.moveTo(x, G - .7); g.quadraticCurveTo(x + .5, G - 1.4 - l, x - .1, G - 2 - l); g.stroke(); }
  // and what stands in front
  if (name === 'highcrown') { [[3.6, .62, { sign: 'POTIONS' }], [8.2, .7, { floors: 2 }], [25.6, .7, { floors: 2 }], [30.4, .62, {}]].forEach(([x, s, o]) => house('aurel', x, s, o)); tree(11.8, .42, 2); tree(22.4, .42, 4); }
  if (name === 'rootholm') { for (const [x, n] of [[7.4, 1], [26.8, 3]]) put('leafhut', { n }, x, G, .62); put('glowcap', { n: 1 }, 12, G, .8); put('glowcap', { n: 2 }, 22.6, G, .7); put('palm', { n: 2 }, 3, G, .5); }
  if (name === 'sunspire') { [[4, .62, {}], [8.6, .66, { floors: 2 }], [20.4, .56, {}], [30.4, .6, {}]].forEach(([x, s, o]) => house('sun', x, s, o)); for (const x of [2.4, 11.6, 17.4, 24.4]) put('palm', { n: Math.round(x) }, x, G, .66); }
  if (name === 'emberfell') { [[5, .72, {}], [10.4, .62, {}], [28.6, .72, {}]].forEach(([x, s, o]) => house('ember', x, s, o)); put('rune', {}, 14.6, G, .8); put('rune', {}, 23.6, G, .7); }
  if (city) { put('jethome', { c: '#ff5fa8', h: 3.6 }, 11.6, G, .62); put('jethome', { c: '#3fb8ff' }, 21.4, G, .66); put('jethome', { c: '#ffd24a', h: 3.8 }, 30.2, G, .56); house('farm', 4.4, .56, { floors: 2 }); put('palm', { n: 1 }, 25.6, G, .5); }
  if (name === 'frostlight') { house('aurel', 12.4, .7); tree(24.6, .5, 5); g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(225,240,255,.4)'; g.fillRect(0, G, WIDE, 20); g.restore(); }
  if (name === 'stair') { for (const [x, h] of [[8, 5], [11.4, 7], [22.6, 7], [26, 4]]) a.box(x - .6, G, 1.2, h, '#b9b5c2', { inside: a.stones('#b9b5c2', .5, 1) }); a.part([[12.6, G + .3], [21.4, G + .3], [20, G - 5.4], [14, G - 5.4]], '#2c2a5e', { lo: 0, hi: 0, dots: 0 }); for (let i = 0; i < 7; i++) a.box(12.8 + (i % 2 ? 3.4 : 0) + i * .15, G - .6 - i * .7, 4.2, .5, '#b9b5c2', { dots: 0 }); a.round(mid, G - 4.6, .7, .5, '#ffe89a', { line: 0, dots: 0, lo: 0 }); }
  if (name === 'evermade') { for (const [x, w, h] of [[8, 3, 7], [12, 3.4, 12], [16.4, 3.6, 16], [21, 3, 10], [25, 2.6, 6]]) { a.box(x - w / 2, G, w, h, '#8a83cc', { dots: 0 }); a.part([[x - w * .7, G + h], [x + w * .7, G + h], [x, G + h + 2.6]], '#5d57a8', { dots: 0 }); a.glass(x - .5, G + h * .6, 1, 1.4, '#312e66', '#8ff0ff'); } }
  return a;
}

/** A page that already has the island painted on it, for the menus. */
export function portrait(name, k = .3, city) { const c = vignette(name, k, city).canvas; c.className = 'sf-isle'; c.setAttribute('aria-hidden', 'true'); return c; }

const still = matchMedia('(prefers-reduced-motion: reduce)').matches, SPAN = 620;
const paper = (canvas) => Object.assign(new THREE.CanvasTexture(canvas), { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 });
/** How hard it's blowing: always from the left, never quite the same twice. */
const blow = (t, o = 0) => .62 + Math.sin(t * .31 + o) * .24 + Math.sin(t * .83 + o * 1.7) * .14;
/** The whole world from high up, all of it going gently downwind. Built once and kept. */
export function overview() {
  const key = 'day', s = SKIES[key], scene = new THREE.Scene(), dome = sky(key), R = rand(5), batch = new Batch(scene, 900), sun = lights(scene, key, { span: 70 }); sun.castShadow = false; scene.fog.near = 190; scene.fog.far = 470; scene.fog.color.set('#c4defa');
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshBasicMaterial({ color: '#86b2ea', depthWrite: false })); floor.rotation.x = -Math.PI / 2; floor.position.y = -34; floor.renderOrder = -5; scene.add(dome, floor);
  /** A lot of clouds in one go, the far ones first so the near ones lie over them. looks: the different clouds. list: [x, y, z, size, own beat, speed] */
  const flock = (looks, list, { opacity = 1, order = 1 } = {}) => {
    const arts = looks.map((l) => cloud(l.n, l).canvas), N = arts.length, { width: w, height: h } = arts[0], sheet = document.createElement('canvas'); sheet.width = w; sheet.height = h * N; const g = sheet.getContext('2d'); arts.forEach((c, i) => g.drawImage(c, 0, h * i));
    const own = [...list].sort((a, b) => a[2] - b[2]), geo = new THREE.PlaneGeometry(2, 2 * h / w); geo.setAttribute('look', new THREE.InstancedBufferAttribute(new Float32Array(own.map((_, i) => (i * 5 + Math.floor(i / N)) % N)), 1));
    const mat = new THREE.MeshBasicMaterial({ map: paper(sheet), transparent: true, depthWrite: false, opacity }); mat.onBeforeCompile = (p) => { p.vertexShader = p.vertexShader.replace('#include <common>', '#include <common>\nattribute float look;').replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv.y = (${N}. - 1. - look + mix(.012, .988, vMapUv.y)) / ${N}.;`); }; mat.customProgramCacheKey = () => `flock${N}`;
    const m = new THREE.InstancedMesh(geo, mat, own.length); m.frustumCulled = false; m.userData.at = own; m.renderOrder = order; scene.add(m); return m;
  };
  const rows = (n, y0, y1, z0, z1, w0, w1, v) => Array.from({ length: n }, (_, i) => { const z = z0 + (z1 - z0) * ((i + R() * .8) / n); return [(i * .618 % 1 - .5) * SPAN, y0 + R() * (y1 - y0), z, w0 + R() * (w1 - w0), R() * 9, v * (.8 + R() * .4)]; });
  const deep = flock([1, 2, 3].map((n) => ({ n, hi: '#b4d3f7', lo: '#94bbee', edge: '#86aee6', k: 16 })), rows(220, -33, -29, -290, 110, 13, 26, 1.1), { order: -1 }), sea = flock([4, 5, 6, 7, 14, 17].map((n) => ({ n, k: 36 })), rows(120, -27, -17, -270, 104, 9, 20, 2.1)), high = flock([8, 9].map((n) => ({ n, k: 26 })), rows(8, 26, 44, -70, 40, 12, 20, 6), { opacity: .5, order: 6 });
  const isles = {}; for (const [name, [x, z, size]] of Object.entries(CHART)) {
    const city = name === 'lostisle'; if (HIDDEN.includes(name) && !city) continue; const F = FRAME(name), big = size > 1 || city, w = city ? 48 : big ? 31 * size : 28 * size + 6, a = above(name, big ? .36 : .26, city), m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * F.h / F.w).translate(0, w * (F.h / 2 - F.y) / F.w, 0), new THREE.MeshBasicMaterial({ map: paper(a.canvas), alphaTest: .12, transparent: true }));
    m.position.set(...(city ? [RISEN[0], 0, RISEN[1]] : [x, 0, z])); m.userData = { hide: name === 'highcrown' ? 0 : 1, w, n: Object.keys(isles).length }; scene.add(m); isles[name] = m; }
  // the one that's scratched off every map: you can still see it, sunk in cloud that has gone dark
  const [lx, lz] = CHART.lostisle, sunk = (() => { const F = FRAME('lostisle'), a = above('lostisle', .3), m = new THREE.Mesh(new THREE.PlaneGeometry(26, 26 * F.h / F.w).translate(0, 26 * (F.h / 2 - F.y) / F.w, 0), new THREE.MeshBasicMaterial({ map: paper(a.canvas), alphaTest: .4, color: '#7f7ca6' })); m.position.set(lx, -13, lz); scene.add(m); return m; })();
  const gloom = flock([[11, '#8b88b4', '#5a5786'], [12, '#7572a0', '#47446f'], [13, '#a09dc4', '#6d6a98']].map(([n, hi, lo]) => ({ n, hi, lo, edge: '#393660', k: 22 })), Array.from({ length: 36 }, (_, i) => { const q = i / 36 * 6.283, d = [9, 14, 18][i % 3] * (.85 + R() * .3), z = Math.sin(q) * d * .8; return [lx + Math.cos(q) * d, z > 2 ? -17 + R() * 2 : -13 + R() * 4, lz + z + 2, 7 + R() * 5, R() * 9, 0]; }), { order: 1.5 });
  // white cloud over every place you haven't heard of. It blows away when you have
  const soft = paper(cloud(4, { k: 26 }).canvas), veils = Object.entries(isles).filter(([n]) => n !== 'highcrown').map(([n, m]) => { const w = m.userData.w, list = Array.from({ length: 15 }, (_, j) => ({ dx: ((j % 5) / 4 - .5) * w * .8 + (R() - .5) * w * .16, dy: (Math.floor(j / 5) - .45) * w * .2 + (R() - .5) * w * .16, s: w * (.15 + R() * .17), o: R() * 9 })), v = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, .9), new THREE.MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false, opacity: .92 }), list.length); v.frustumCulled = false; v.renderOrder = 2; scene.add(v); return { n, m, v, list }; });
  const art = picture('ship', { w: 9, sail: '#fff6e2', stripe: '#2fc4bc' }, .5), boat = new THREE.Mesh(new THREE.PlaneGeometry(art.w * .9, art.h * .9), new THREE.MeshBasicMaterial({ map: paper(art.canvas), alphaTest: .4, side: THREE.DoubleSide })); scene.add(boat);
  // the wind itself: a line that draws itself, curls over, and is gone
  const winds = [0, 1, 2, 3, 4, 5].map((n) => { const a = gust(n), m = new THREE.Mesh(new THREE.PlaneGeometry(1, a.h / a.w), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: paper(a.canvas) }, at: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; uniform sampler2D map; uniform float at; void main(){ vec4 c = texture2D(map, u); float a = c.a * smoothstep(0., .12, at * 1.9 - u.x) * smoothstep(0., .3, u.x - (at * 1.9 - .95)) * .8; if (a < .01) discard; gl_FragColor = vec4(c.rgb, a);\n#include <colorspace_fragment>\n}' })); m.renderOrder = 7; m.frustumCulled = false; m.visible = false; scene.add(m); return { m, o: n * 2.3, turn: -1 }; });
  // going down through it: cloud that comes up past you
  const RUSH = 34, rush = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, .9), new THREE.MeshBasicMaterial({ map: soft, transparent: true, depthTest: false, depthWrite: false, fog: false }), RUSH), rushing = Array.from({ length: RUSH }, () => ({ q: R(), a: R() * 6.283, d: .5 + R() * .9, s: 5 + R() * 6 })); rush.frustumCulled = false; rush.renderOrder = 20; rush.visible = false; scene.add(rush);
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), S = new THREE.Vector3(), legs = ['highcrown', 'rootholm', 'sunspire', 'emberfell'], tilt = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1);
  const spot = (n) => (isles[n] ? isles[n].position : new THREE.Vector3(CHART[n][0], 0, CHART[n][1]));
  /** Everything in a flock, a little further downwind than last time. */
  const drift = (m, t, cam) => { m.userData.at.forEach(([x, y, z, w, o, v], i) => { const X = v ? ((x + t * v + SPAN * 1.5) % SPAN) - SPAN / 2 : x + Math.sin(t * .16 + o) * 1.3; m.setMatrixAt(i, M.compose(P.set(X, y + Math.sin(t * .4 + o) * .35, z), cam.quaternion, S.set(w, w, 1))); }); m.instanceMatrix.needsUpdate = true; };
  const world = { scene, batch, known: ['highcrown'], // known: the places the cloud has cleared from
    fallen: false, city: false, // city: the Lost Isle is up here with everybody else now
    fall: 0, // fall: 0 when you're only looking, up to 1 when you're dropping through the cloud
    tick(now, dt, cam) {
      const t = still ? 0 : now; dome.position.copy(cam.position); for (const [n, m] of Object.entries(isles)) { const u = m.userData, [x, z] = place(n, true), b = blow(t, u.n * 1.9);
        m.quaternion.copy(cam.quaternion).multiply(tilt.setFromAxisAngle(Z, still ? 0 : (.55 - b) * .034 + Math.sin(t * .7 + u.n) * .006)); m.position.set(x + (b - .6) * 5, -1.5 + Math.sin(t * .47 + u.n * 1.7) * .9, z + Math.sin(t * .13 + u.n * 1.3) * 1.2); // they give with the wind, and come back when it drops
        if (n === 'lostisle') m.visible = world.city; if (n === 'sunspire') m.visible = !world.fallen; if (n === 'thistledown') { const q = (now * .012 + .35) % 1; m.position.y -= 1.5 + q * 12; } } // the lost ones slip under. Nobody up here knows what's down there
      drift(deep, t, cam); drift(sea, t, cam); drift(high, t, cam);
      for (const { n, m, v, list } of veils) {
        const u = m.userData, to = world.known.includes(n) ? 0 : 1; u.hide = still ? to : u.hide + Math.max(-dt * .45, Math.min(dt * .45, to - u.hide)); m.material.opacity = 1 - u.hide * .3; v.visible = m.visible && u.hide > .01; if (!v.visible) continue; v.material.opacity = .92 * Math.min(1, u.hide * 1.6);
        list.forEach((c, i) => { P.set(c.dx + (1 - u.hide) * (26 + c.o * 4) + Math.sin(t * .23 + c.o) * 1.6, c.dy + Math.sin(t * .4 + c.o) * .4 + (1 - u.hide) * 3, 1.2).applyQuaternion(cam.quaternion).add(m.position); v.setMatrixAt(i, M.compose(P, cam.quaternion, S.set(c.s, c.s, 1))); }); v.instanceMatrix.needsUpdate = true;
      }
      sunk.visible = !world.city; sunk.quaternion.copy(cam.quaternion); gloom.visible = !world.city; if (!world.city) drift(gloom, t, cam);
      for (const w of winds) { const q = (t + w.o) / 6.5, turn = Math.floor(q), k = (q - turn) * 1.5; w.m.visible = !still && k < 1; if (turn !== w.turn) { w.turn = turn; const f = (n) => Math.abs(Math.sin((turn * 7.3 + w.o * 3.1 + n) * 91.7)); w.x = -100 + f(1) * 150; w.y = 6 + f(2) * 16; w.z = -110 + f(3) * 165; w.s = 34 + f(4) * 24; } w.m.position.set(w.x + k * 9, w.y, w.z); w.m.quaternion.copy(cam.quaternion); w.m.scale.set(w.s, w.s, 1); w.m.material.uniforms.at.value = k; }
      rush.visible = world.fall > 0; if (rush.visible) { rushing.forEach((c, i) => { c.q = (c.q + dt * (.35 + world.fall * 1.5)) % 1; const near = 4 + (1 - c.q) * 46, wide = c.d * (9 + 10 * (1 - world.fall)); P.set(Math.cos(c.a) * wide * 1.5, Math.sin(c.a) * wide * .9 - 9 + c.q * 13, -near).applyQuaternion(cam.quaternion).add(cam.position); const w = c.s * Math.min(1, c.q * 4) * Math.min(1, world.fall * 3); rush.setMatrixAt(i, M.compose(P, cam.quaternion, S.set(w, w, 1))); }); rush.instanceMatrix.needsUpdate = true; }
      const ports = legs.filter((n) => world.known.includes(n) && isles[n].visible).map(spot); if (ports.length < 2) ports.push(P.set(CHART.highcrown[0] + 40, 0, CHART.highcrown[1] + 40).clone()); const N = ports.length, q = t * .025 % N, a = ports[Math.floor(q)], b = ports[(Math.floor(q) + 1) % N], e = q % 1, L = Math.hypot(b.x - a.x, b.z - a.z) || 1, off = Math.min(27, L * .4), k = (off + (L - off * 2) * e) / L; boat.position.set(a.x + (b.x - a.x) * k, 1 + Math.sin(e * 3.14) * 6 + Math.sin(t * .9) * .5, a.z + (b.z - a.z) * k + 5); boat.quaternion.copy(cam.quaternion); boat.scale.x = b.x >= a.x ? 1 : -1;
    }, dispose() {} };
  return world;
}
