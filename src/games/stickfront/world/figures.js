// Stick figures in 3D. Every limb, head and weapon in the scene shares a few instanced
// meshes, so a crowd costs about as much to draw as one person.
import * as THREE from 'three';
import { FACTIONS } from '../data.js';

const PX = .025; // one battlefield unit
const UP = new THREE.Vector3(0, 1, 0), D = new THREE.Vector3(), P = new THREE.Vector3(), S = new THREE.Vector3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), C = new THREE.Color(), E = new THREE.Euler();

class Pool {
  constructor(geo, mat, max) { this.mesh = new THREE.InstancedMesh(geo, mat, max); this.mesh.frustumCulled = false; this.max = max; this.n = 0; this.mesh.setColorAt(0, C.set('#fff')); }
  put(color) { if (this.n >= this.max) return; this.mesh.setMatrixAt(this.n, M); this.mesh.setColorAt(this.n++, C.set(color)); }
  flush() { this.mesh.count = this.n; this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor.needsUpdate = true; this.n = 0; }
}
/** Draw calls for anything made of rods, balls and cones. Call flush() once per frame. */
export class Batch {
  constructor(scene, max = 1400) {
    const lit = new THREE.MeshLambertMaterial(), hot = new THREE.MeshBasicMaterial({ fog: false });
    this.rods = new Pool(new THREE.CylinderGeometry(1, 1, 1, 9), lit, max); this.balls = new Pool(new THREE.SphereGeometry(1, 16, 11), lit, max); this.cones = new Pool(new THREE.ConeGeometry(1, 1, 12), lit, 400); this.sparks = new Pool(new THREE.IcosahedronGeometry(1, 1), hot, 700); this.beams = new Pool(new THREE.CylinderGeometry(1, 1, 1, 6), hot, 60); this.boxes = new Pool(new THREE.BoxGeometry(1, 1, 1), lit, 160);
    this.all = [this.rods, this.balls, this.cones, this.sparks, this.beams, this.boxes];
    for (const p of this.all) { p.mesh.castShadow = p === this.rods || p === this.balls || p === this.cones || p === this.boxes; scene.add(p.mesh); }
  }
  line(pool, a, b, r, color) { D.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = D.length() || .001; M.compose(P.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), Q.setFromUnitVectors(UP, D.divideScalar(L)), S.set(r, L, r)); pool.put(color); }
  rod(a, b, r, color) { this.line(this.rods, a, b, r, color); }
  beam(a, b, r, color) { this.line(this.beams, a, b, r, color); }
  cone(a, b, r, color) { this.line(this.cones, a, b, r, color); }
  ball(p, r, color, ry = r) { M.compose(P.set(...p), Q.identity(), S.set(r, ry, r)); this.balls.put(color); }
  spark(p, r, color) { M.compose(P.set(...p), Q.identity(), S.set(r, r, r)); this.sparks.put(color); }
  box(p, sx, sy, sz, color, ry = 0, rz = 0) { M.compose(P.set(...p), Q.setFromEuler(E.set(0, ry, rz)), S.set(sx, sy, sz)); this.boxes.put(color); }
  flush() { for (const p of this.all) p.flush(); }
}

/**
 * One stick figure with its feet at x, y, z. yaw 0 faces right (+x), PI faces left, -PI/2 faces the viewer.
 * pose: idle talk walk kneel sit cheer point sad wave hold lie aim. hat: helm crown hood cap plume none.
 */
export function figure(b, { x, y, z = 0, yaw = 0, s = 1.1, nation = 'vanguard', ink = '#20263a', pose = 'idle', hat = 'helm', cape = false, weapon = null, el = 0, walk = 0, air = false, tumble = 0, fired = false, calm = false, time = 0 }) {
  const f = FACTIONS[nation], k = PX * s, c = Math.cos(yaw), n = Math.sin(yaw), cr = Math.cos(tumble), sr = Math.sin(tumble);
  // local: +x forward, y up, z to the side, in battlefield units
  const W = (px, py, pz = 0) => { const qy = py - 20, a = px * cr - qy * sr, h = px * sr + qy * cr + 20; return [x + (a * c - pz * n) * k, y + h * k, z + (-a * n - pz * c) * k]; };
  const rod = (p, q, r, col) => b.rod(W(...p), W(...q), r * k, col), ball = (p, r, col) => b.ball(W(...p), r * k, col), cone = (p, q, r, col) => b.cone(W(...p), W(...q), r * k, col);
  const limb = (p, q, len, bend, r = 1.75) => { const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || .01, h = Math.sqrt(Math.max(0, len * len - d * d / 4)) * bend, m = [p[0] + dx / 2 - dy / d * h, p[1] + dy / 2 + dx / d * h, (p[2] + q[2]) / 2]; rod(p, m, r, ink); rod(m, q, r, ink); ball(m, r, ink); ball(q, r * 1.15, ink); };

  const moving = pose === 'walk', kick = fired && weapon === 'kick', breathe = Math.sin(time * 2.4) * .35;
  let hip = 19 + (moving ? -Math.abs(Math.cos(walk)) * 1.3 : breathe), lean = moving ? 3 : kick ? -5 : 0, f1 = [5, 0], f2 = [-5, 0];
  if (moving) { const foot = (a) => [Math.sin(a) * 9, Math.max(0, Math.cos(a)) * 5]; f1 = foot(walk); f2 = foot(walk + Math.PI); }
  if (air) { f1 = [8, 7]; f2 = [-7, 2]; }
  if (tumble && pose !== 'lie') { f1 = [10, 9]; f2 = [-10, 5]; }
  if (kick) f1 = [21, 24];
  if (pose === 'kneel') { hip = 11; f1 = [7, 0]; f2 = [-10, 0]; lean = 2; }
  if (pose === 'sit') { hip = 8; f1 = [15, 0]; f2 = [13, 0]; lean = -1; }
  if (pose === 'sad') lean = 4;
  if (pose === 'cheer') hip += Math.abs(Math.sin(time * 7)) * 5;
  if (pose === 'cheer') { const up = hip - 19; f1[1] = f2[1] = Math.max(0, up); }
  const neck = [lean, hip + 17, 0], sh = [lean, hip + 14, 0], nod = pose === 'talk' ? Math.sin(time * 8) * .7 : 0;
  limb([0, hip, 2.5], [f1[0], f1[1], 3], 10.5, -1); limb([0, hip, -2.5], [f2[0], f2[1], -3], 10.5, -1);
  rod([0, hip - 1, 0], neck, 2.1, ink); ball([0, hip, 0], 2.9, ink);
  cone([lean * .4, hip - 5, 0], [neck[0], neck[1] + 1, 0], 6.2, f.color); // tunic
  rod([lean * .5, hip + 4.6, 0], [lean * .55, hip + 6.4, 0], 4.2, f.dark);

  const arm = (px, py, side, bend = 1) => limb([sh[0], sh[1], side * 3.4], [px, py, side * 4], 9, bend, 1.55);
  const aim = pose === 'aim' || fired, a = aim ? el : -.75, rc = fired ? -3 : 0, at = (d, up = 0) => [sh[0] + Math.cos(a) * d - Math.sin(a) * up, sh[1] - 3 + Math.sin(a) * d + Math.cos(a) * up];
  const swing = moving ? Math.sin(walk) * 7 : 0;
  if (calm || (tumble && pose !== 'lie')) { arm(sh[0] + 11, sh[1] + 11, 1, 1); arm(sh[0] - 9, sh[1] + 10, -1, -1); }
  else if (pose === 'cheer') { arm(sh[0] + 7, sh[1] + 15, 1, 1); arm(sh[0] - 7, sh[1] + 15, -1, -1); }
  else if (pose === 'wave') { arm(sh[0] + 8 + Math.sin(time * 9) * 4, sh[1] + 14, 1, 1); arm(sh[0] - 5, sh[1] - 13, -1); }
  else if (pose === 'point') { arm(sh[0] + 17, sh[1] + 2, 1); arm(sh[0] - 6, sh[1] - 12, -1); }
  else if (pose === 'hold') { arm(sh[0] + 9, sh[1] + 9, 1, -1); arm(sh[0] + 9, sh[1] + 8, -1, -1); b.box(W(sh[0] + 12, sh[1] + 13), .5 * k * 20, .62 * k * 20, .03, '#fff4d2', yaw + Math.PI / 2, .12); }
  else if (pose === 'talk') { arm(sh[0] + 11 + Math.sin(time * 5) * 2, sh[1] - 9 + Math.sin(time * 6.3) * 3, 1); arm(sh[0] + 3, sh[1] - 11 + Math.sin(time * 4) * 2, -1); }
  else if (weapon === 'grenade') { arm(sh[0] + 11, sh[1] - 2, 1); if (fired) arm(sh[0] + 13, sh[1] + 5, -1); else { const h = [sh[0] - 9 * Math.cos(el), sh[1] + 9]; arm(h[0], h[1], -1, -1); ball([h[0], h[1] + 4, -4], 4.8, '#3f6fb5'); b.spark(W(h[0], h[1] + 9, -4), 1.7 * k, '#9ff4ff'); } }
  else if (weapon && weapon !== 'kick') {
    arm(...at(6 + rc, -2), 1); arm(...at(14 + rc, -1), -1); const rk = weapon === 'rocket', L = rk ? 24 : weapon === 'rifle' ? 28 : 21;
    rod([...at(-6 + rc, rk ? 5 : -1), 0], [...at(L + rc, rk ? 5 : 1), 0], rk ? 3.6 : weapon === 'rifle' ? 1.5 : 2.4, rk ? '#8c7b6b' : '#b98a4c');
    rod([...at(L - 5 + rc, rk ? 5 : 1), 0], [...at(L + 2 + rc, rk ? 5 : 1), 0], rk ? 4.3 : 2.4, '#d8dcec'); b.spark(W(...at(L - 9 + rc, rk ? 9 : 3.5)), 2 * k, '#8ff0ff'); // a chip of skystone
    if (weapon === 'rifle') { rod([...at(17 + rc, 1), -7], [...at(20 + rc, 1), 0], 1, '#d8dcec'); rod([...at(17 + rc, 1), 7], [...at(20 + rc, 1), 0], 1, '#d8dcec'); }
  } else { arm(sh[0] + 6 - swing, sh[1] - 12, 1); arm(sh[0] - 5 + swing, sh[1] - 12.5, -1); }

  const hx = neck[0] + 1 + (pose === 'sad' ? 3 : 0) + nod, hy = neck[1] + 6 - (pose === 'sad' ? 2 : 0), wave = Math.sin(time * 7) * 1.6;
  ball([hx, hy, 0], 6.9, ink);
  for (const e of [-2.4, 2.4]) b.spark(W(hx + 6, hy + .8, e), 1.05 * k, ink > '#a' ? '#2b2750' : '#ffffff'); // eyes
  if (hat === 'helm' || hat === 'plume') { cone([hx - .4, hy + 1.6, 0], [hx - .4, hy + 14.5, 0], 9, '#cdd3e4'); rod([hx - .4, hy + 1.2, 0], [hx - .4, hy + 3, 0], 8.7, f.color); if (hat === 'plume') for (let i = 0; i < 4; i++) ball([hx - 1 - i * 3, hy + 13 - i * i * .7 + wave * i * .2, 0], 3 - i * .4, f.color); }
  else if (hat === 'crown') { rod([hx, hy + 3.4, 0], [hx, hy + 7, 0], 7.2, '#ffce4a'); for (let i = 0; i < 5; i++) { const q = i / 5 * 6.283; cone([hx + Math.cos(q) * 5.4, hy + 7, Math.sin(q) * 5.4], [hx + Math.cos(q) * 6, hy + 12, Math.sin(q) * 6], 1.9, '#ffce4a'); } }
  else if (hat === 'hood') { ball([hx - 2.6, hy + .8, 0], 7.9, f.dark); cone([hx - 3, hy + 3, 0], [hx - 9, hy + 15, 0], 6.6, f.dark); }
  else if (hat === 'cap') { cone([hx, hy + 2.5, 0], [hx - 1, hy + 13, 0], 9, f.dark); rod([hx, hy + 2.2, 0], [hx, hy + 3.4, 0], 10.5, f.color); }
  else rod([hx, hy + 1.8, 0], [hx, hy + 4, 0], 7.7, f.color);
  if (cape) { const t = moving ? 9 : 4; cone([neck[0] - 7 - t + wave, 5, 0], [neck[0] - 2, neck[1] + 1, 0], 7.5, f.color); }
  else { rod([hx - 5, hy + 2, 0], [hx - 13, hy + 2.5 + wave, 0], 1.2, f.color); }
}
