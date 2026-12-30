// Every island of Cloudreach as one small painting. The front page, the opening, the travel map and the island cards all use them.
import { settle, shove } from '../float.js';
import * as THREE from 'three';
import { Batch } from './figures.js';
import { SKIES, lights, rand, sky } from './kit.js';
import { Art, INK, mix, picture, shade } from './paint.js';

/** Where everything is, as [x, z, size]. The page in your journal and the opening are drawn from the same numbers. North is -z. */
export const CHART = { highcrown: [-24, -12, 1.6], lostisle: [24, 0, .8], sunspire: [58, 20, 1.5], rootholm: [46, -46, 1.5], emberfell: [-34, 43, 1.5], pigeonrock: [-74, -26, .6], thistledown: [-104, 6, .6], halfpenny: [-82, 46, .6], frostlight: [-30, -56, .7], stair: [-88, -54, .6], crowsrest: [92, -56, .6], glass: [98, -14, .8], cogwater: [22, 52, .7] };
/** Two islands that became one, a good way further out. */
export const RISEN = [52, 8, 1.5];
export const place = (k, city) => (city && k === 'lostisle' ? RISEN : CHART[k]);
/** Small places nobody has written down. They turn up on the map once you've woken enough brass eyes. */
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

/** One soft cloud with a flat bottom. */
function puff(seed, hi, lo) {
  const k = document.createElement('canvas'), g = k.getContext('2d'), R = rand(seed * 31 + 5); k.width = 256; k.height = 128; const list = []; for (let i = 0; i < 9; i++) { const q = (i + .5) / 9; list.push([26 + q * 204, 96 - R() * 12, 16 + Math.sin(q * 3.14) * (26 + R() * 16)]); }
  const all = (dy, s) => { g.beginPath(); for (const [x, y, r] of list) { g.moveTo(x + r, y + dy); g.arc(x, y + dy, r * s, 0, 7); } g.fill(); }; g.save(); g.beginPath(); g.rect(0, 0, 256, 108); g.clip(); g.fillStyle = lo; all(0, 1); g.globalCompositeOperation = 'source-atop'; g.fillStyle = hi; all(-9, .94); g.restore();
  const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; return t;
}

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** The whole world from above, as cut-out paintings that always turn to face you. Built once and kept. */
export function overview() {
  const key = 'day', s = SKIES[key], scene = new THREE.Scene(), dome = sky(key), R = rand(5), batch = new Batch(scene, 900), sun = lights(scene, key, { span: 70 }); sun.castShadow = false; scene.fog.near = 230; scene.fog.far = 480;
  const sea = '#c4d8f1', floor = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshBasicMaterial({ color: sea })); floor.rotation.x = -Math.PI / 2; floor.position.y = -9; scene.add(dome, floor);
  const near = (x, z) => Object.entries(CHART).some(([n, [a, b, q]]) => Math.hypot((x - a) / 1.3, z - b) < (n === 'lostisle' ? 14 : 6 * q)), clouds = [0, 1, 2].map((i) => { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 1), new THREE.MeshBasicMaterial({ map: puff(i + 1, i ? '#ffffff' : '#f4f8ff', mix(s.under, '#ffffff', .35)), alphaTest: .5 }), 150); m.frustumCulled = false; m.userData.at = []; scene.add(m); return m; });
  for (let n = 0; n < 2200 && clouds.some((c) => c.userData.at.length < 150); n++) { const x = (R() - .5) * 420, z = -210 + R() * 330, m = clouds[n % 3].userData.at; if (m.length < 150 && !near(x, z)) m.push([x, -7.5 + R() * 1.5, z, 7 + R() * 9 + Math.max(0, -z) * .05, R() * 9]); }
  const isles = {}; for (const [name, [x, z, size]] of Object.entries(CHART)) { const city = name === 'lostisle'; if ((HIDDEN.includes(name) && !city)) continue; const a = vignette(name, size > 1 || city ? .42 : .26, city), t = new THREE.CanvasTexture(a.canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const w = city ? 36 : (size > 1 ? 23 : 27) * size, m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * HIGH / WIDE).translate(0, w * (HIGH / 2 - G) / WIDE, 0), new THREE.MeshBasicMaterial({ map: t, alphaTest: .12, transparent: true })); m.position.set(...(city ? [RISEN[0], 0, RISEN[1]] : [x, 0, z])); m.userData = { off: [0, 0], go: [0, 0], hide: name === 'highcrown' ? 0 : 1, w, n: Object.keys(isles).length }; scene.add(m); isles[name] = m; }
  // the one that's scratched off every map: you can still see it, sunk in cloud that has gone dark
  const [lx, lz] = CHART.lostisle, sunk = (() => { const a = vignette('lostisle', .3), t = new THREE.CanvasTexture(a.canvas); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(20, 20 * HIGH / WIDE).translate(0, 20 * (HIGH / 2 - G) / WIDE, 0), new THREE.MeshBasicMaterial({ map: t, alphaTest: .4, color: '#8f8cb4' })); m.position.set(lx, -3.4, lz); scene.add(m); return m; })();
  const gloom = ['#5d5a83', '#767399', '#8f8cb0'].map((c, i) => { const list = Array.from({ length: 16 }, (_, j) => { const q = j / 16 * 6.283 + i, d = [7, 11.5, 15.5][i] * (.8 + R() * .35), z = Math.sin(q) * d * .8; return [lx + Math.cos(q) * d, z > 1 ? -8.2 + R() * .8 : -5 + R() * 2.4, lz + z + 1.5, 8 + R() * 5, R() * 9]; }), m = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 1), new THREE.MeshBasicMaterial({ map: puff(i + 11, c, mix(c, '#2c2a4e', .4)), alphaTest: .5 }), 16); m.frustumCulled = false; m.userData.at = list; scene.add(m); return m; });
  // white cloud in front of every place you haven't heard of. It draws apart when you have
  const soft = puff(4, '#ffffff', '#dfe9f8'), veils = Object.entries(isles).filter(([n]) => n !== 'highcrown').map(([n, m]) => { const w = m.userData.w, list = Array.from({ length: 13 }, (_, j) => ({ dx: ((j % 5) / 4 - .5) * w * 1.15 + (R() - .5) * 3, dy: (Math.floor(j / 5) - .35) * w * .24 + (R() - .5) * 2, s: w * (.3 + R() * .16), o: R() * 9 })), v = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 1), new THREE.MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false, opacity: .8 }), list.length); v.frustumCulled = false; v.renderOrder = 2; scene.add(v); return { n, m, v, list }; });
  const art = picture('ship', { w: 9, sail: '#fff6e2', stripe: '#2fc4bc' }, .5), boat = new THREE.Mesh(new THREE.PlaneGeometry(art.w * .8, art.h * .8), new THREE.MeshBasicMaterial({ map: Object.assign(new THREE.CanvasTexture(art.canvas), { colorSpace: THREE.SRGBColorSpace }), alphaTest: .4, side: THREE.DoubleSide })); scene.add(boat);
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), S = new THREE.Vector3(), legs = ['highcrown', 'rootholm', 'sunspire', 'emberfell'];
  const spot = (n) => (isles[n] ? isles[n].position : new THREE.Vector3(CHART[n][0], 0, CHART[n][1]));
  const world = { scene, batch, known: ['highcrown'], // known: the places the cloud has cleared from
    fallen: false, city: false, // city: the Lost Isle is up here with everybody else now
    /** The pointer went from a to b on the screen: anything it hit goes flying, and drifts back. */
    knock(a, b, speed, soft, stage) {
      const px = (v) => { v.project(stage.cam); return [(v.x + 1) / 2 * stage.w, (1 - v.y) / 2 * stage.h]; }; for (const m of Object.values(isles)) {
        const u = m.userData, c = px(P.copy(m.position).add(S.set(0, u.w * .1, 0))), e = px(P.copy(m.position).add(S.set(u.w / 2, u.w * .1, 0))), wide = Math.abs(e[0] - c[0]); if (!(wide > 2) || !m.visible) continue; const f = shove(c, a, b, wide * .85, speed); if (!f) continue;
        const per = u.w / 2 / wide; u.go = [u.go[0] + f[0] * per * 1.3 * soft, u.go[1] + f[1] * per * 2 * soft].map((v) => Math.max(-75, Math.min(75, v))); }
    },
    at(name) { const [x, z, q] = place(name, world.city); return new THREE.Vector3(x, 8 * q + 4, z); },
    tick(t, dt, cam) {
      dome.position.copy(cam.position); for (const [n, m] of Object.entries(isles)) { m.quaternion.copy(cam.quaternion); const u = m.userData, [x, z] = place(n, true), w = still ? 0 : 1; settle(u, dt, 6, 1.9);
        m.position.set(x + u.off[0] + Math.sin(t * .11 + u.n * 2.1) * 2.6 * w, -1.5 + Math.sin(t * .5 + u.n * 1.7) * .5 * w, z + u.off[1] + Math.cos(t * .083 + u.n * 1.3) * 2.1 * w); // nothing up here ever really stays put
        if (n === 'lostisle') m.visible = world.city; if (n === 'sunspire') m.visible = !world.fallen; if (n === 'thistledown') { const q = (t * .012 + .35) % 1; m.position.y -= 1.5 + q * 12; } } // the lost ones slip under. Nobody up here knows what's down there
      for (const c of clouds) { c.userData.at.forEach(([x, y, z, w, o], i) => c.setMatrixAt(i, M.compose(P.set(x + Math.sin(t * .1 + o) * 1.6, y + Math.sin(t * .4 + o) * .2, z), cam.quaternion, S.set(w, w, 1)))); c.count = c.userData.at.length; c.instanceMatrix.needsUpdate = true; }
      for (const { n, m, v, list } of veils) {
        const u = m.userData, to = world.known.includes(n) ? 0 : 1; u.hide = still ? to : u.hide + Math.max(-dt * .45, Math.min(dt * .45, to - u.hide)); m.material.opacity = 1 - u.hide * .5; v.visible = m.visible && u.hide > .01; if (!v.visible) continue; v.material.opacity = .8 * Math.min(1, u.hide * 1.6);
        const k = 1 + (1 - u.hide) * 1.7; list.forEach((c, i) => { P.set(c.dx * k + Math.sin(t * .13 + c.o) * 1.2, c.dy + Math.sin(t * .4 + c.o) * .3 + (1 - u.hide) * 2, 1.2).applyQuaternion(cam.quaternion).add(m.position); v.setMatrixAt(i, M.compose(P, cam.quaternion, S.set(c.s, c.s, 1))); }); v.instanceMatrix.needsUpdate = true;
      }
      sunk.visible = !world.city; sunk.quaternion.copy(cam.quaternion); for (const c of gloom) { c.visible = !world.city; if (c.visible) { c.userData.at.forEach(([x, y, z, w, o], i) => c.setMatrixAt(i, M.compose(P.set(x + Math.sin(t * .16 + o) * 1.3, y + Math.sin(t * .5 + o) * .35, z), cam.quaternion, S.set(w, w, 1)))); c.instanceMatrix.needsUpdate = true; } }
      const ports = legs.filter((n) => world.known.includes(n) && isles[n].visible).map(spot); if (ports.length < 2) ports.push(P.set(CHART.highcrown[0] - 6, 0, CHART.highcrown[1] + 26).clone()); const N = ports.length, q = t * .025 % N, a = ports[Math.floor(q)], b = ports[(Math.floor(q) + 1) % N], e = q % 1; boat.position.set(a.x + (b.x - a.x) * e, 1 + Math.sin(e * 3.14) * 3, a.z + (b.z - a.z) * e + 9); boat.quaternion.copy(cam.quaternion); boat.scale.x = b.x >= a.x ? 1 : -1;
      const m = t % 5; if (m < .2 || (m > .5 && m < .7) || (m > 1 && m < 1.2) || (m > 1.6 && m < 2.6)) { const f = spot('frostlight'); batch.spark([f.x + .9, f.y + 10.6, f.z + 1], 1, '#fff3b0'); } // three short, one long
    }, dispose() {} };
  return world;
}
