// Stick figures in 3D. Every limb, head and weapon in the scene shares a few instanced
// meshes, so a crowd costs about as much to draw as one person.
import * as THREE from 'three';
import { FACTIONS } from '../data.js';
import { sample, secs, stride } from './motion.js';

const PX = .025; // one battlefield unit
const UP = new THREE.Vector3(0, 1, 0), D = new THREE.Vector3(), P = new THREE.Vector3(), S = new THREE.Vector3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), C = new THREE.Color(), E = new THREE.Euler(), V = new THREE.Vector3();

class Pool {
  constructor(geo, mat, max) { this.mesh = new THREE.InstancedMesh(geo, mat, max); this.mesh.frustumCulled = false; this.max = max; this.n = 0; this.mesh.setColorAt(0, C.set('#fff')); }
  put(color) { if (this.n >= this.max) return; this.mesh.setMatrixAt(this.n, M); this.mesh.setColorAt(this.n++, C.set(color)); }
  flush() { this.mesh.count = this.n; this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor.needsUpdate = true; this.n = 0; }
}
/** Draw calls for anything made of rods, balls and cones. Call flush() once per frame. */
export class Batch {
  constructor(scene, max = 1400) {
    const lit = new THREE.MeshLambertMaterial(), hot = new THREE.MeshBasicMaterial({ fog: false });
    this.rods = new Pool(new THREE.CylinderGeometry(1, 1, 1, 9), lit, max); this.balls = new Pool(new THREE.SphereGeometry(1, 16, 11), lit, max); this.cones = new Pool(new THREE.ConeGeometry(1, 1, 12), lit, 400); this.sparks = new Pool(new THREE.IcosahedronGeometry(1, 1), hot, 700); this.beams = new Pool(new THREE.CylinderGeometry(1, 1, 1, 6), hot, 60); this.boxes = new Pool(new THREE.BoxGeometry(1, 1, 1), lit, 160); this.tapers = new Pool(new THREE.CylinderGeometry(1, .68, 1, 14), lit, 300);
    this.all = [this.rods, this.balls, this.cones, this.sparks, this.beams, this.boxes, this.tapers];
    for (const p of this.all) { p.mesh.castShadow = p === this.rods || p === this.balls || p === this.cones || p === this.boxes || p === this.tapers; scene.add(p.mesh); }
  }
  line(pool, a, b, r, color) { D.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = D.length() || .001; M.compose(P.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), Q.setFromUnitVectors(UP, D.divideScalar(L)), S.set(r, L, r)); pool.put(color); }
  rod(a, b, r, color) { this.line(this.rods, a, b, r, color); }
  beam(a, b, r, color) { this.line(this.beams, a, b, r, color); }
  cone(a, b, r, color) { this.line(this.cones, a, b, r, color); }
  ball(p, r, color, ry = r) { M.compose(P.set(...p), Q.identity(), S.set(r, ry, r)); this.balls.put(color); }
  spark(p, r, color) { M.compose(P.set(...p), Q.identity(), S.set(r, r, r)); this.sparks.put(color); }
  box(p, sx, sy, sz, color, ry = 0, rz = 0) { M.compose(P.set(...p), Q.setFromEuler(E.set(0, ry, rz)), S.set(sx, sy, sz)); this.boxes.put(color); }
  /** Cloth and armour: narrow end at a, wide end at b, w across and d deep. side points across. */
  taper(a, b, side, w, d, color) { D.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); S.set(...side).normalize(); V.copy(S).cross(D).normalize(); S.crossVectors(D, V).normalize(); M.makeBasis(S.multiplyScalar(w), D, V.multiplyScalar(d)).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); this.tapers.put(color); }
  flush() { for (const p of this.all) p.flush(); }
}

// Where each recorded bone sits in a frame of motion.js: [forward, up, left] directions.
const LOW = 0, HIGH = 3, HEAD = 6, SHOULDERS = 9, HIPS = 12, ARM = [15, 21], LEG = [27, 36]; // left limb, then right
const THIGH = 10, SHIN = 10, UPPER = 7.6, FORE = 7.4, SIZE = 46, STAND = 21.4; // battlefield units
const A = new Float32Array(SIZE), T = new Float32Array(SIZE);
const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const mix = (a, b, w, from = 0, to = SIZE) => { for (let i = from; i < to; i++) a[i] += (b[i] - a[i]) * w; return a; };
const go = (p, a, o, len) => { const n = Math.hypot(a[o], a[o + 1], a[o + 2]) || 1; return [p[0] + a[o] / n * len, p[1] + a[o + 1] / n * len, p[2] + a[o + 2] / n * len]; };

/** Two-bone reach: the elbow for a hand at `to`, bent toward `pole`. Moves `to` within reach. */
export function reach(p, to, a, b, pole) {
  const d = [to[0] - p[0], to[1] - p[1], to[2] - p[2]], far = Math.hypot(...d) || .01, L = clamp(far, Math.abs(a - b) + .1, a + b - .05), u = d.map((v) => v / far), x = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - x * x));
  const k = pole[0] * u[0] + pole[1] * u[1] + pole[2] * u[2], v = pole.map((q, i) => q - u[i] * k), n = Math.hypot(...v) || 1;
  return [p.map((q, i) => q + u[i] * x + v[i] / n * h), p.map((q, i) => q + u[i] * L)];
}

/**
 * One stick figure that remembers how it was standing, so every change of movement is blended.
 * draw(batch, dt, …) puts its feet at x, y, z. yaw 0 faces right (+x), PI faces left, -PI/2 faces the viewer.
 * speed: world units a second along the ground. vy: battlefield units a second, up. push: -1 knocked backwards, 1 forwards.
 * pose: idle talk walk kneel sit cheer point sad wave hold lie aim. hat: helm crown hood cap plume none.
 */
export class Figure {
  constructor() { this.p = null; this.phase = 0; this.air = 0; this.land = 9; this.spin = 0; this.low = 0; this.arms = [0, 0]; this.hands = [[0, 0, 0], [0, 0, 0]]; this.el = -.7; this.act = null; this.fired = false; this.flow = 0; }

  /** Works out where every joint should be heading and eases the body toward it. */
  move(dt, o, k) {
    const { pose, time, speed = 0, air, vy = 0, weapon, loose } = o, fast = speed / k, armed = weapon && weapon !== 'kick', run = clamp((fast - 45) / 60);
    this.phase += fast * dt / (THIGH + SHIN) / (stride('walk') + (stride('run') - stride('walk')) * run);
    if (o.fired && !this.fired && (weapon === 'kick' || weapon === 'grenade')) this.act = weapon === 'kick' ? ['kick', .34] : ['throw', .5];
    this.fired = o.fired;
    if (air || loose) this.land = 0; else this.land += dt;
    let rate = 15; const loop = (name) => sample(name, time / secs(name), T);
    if (this.act) { sample(this.act[0], this.act[1], T); this.act[1] += dt / secs(this.act[0]); rate = 26; if (this.act[1] >= 1) this.act = null; }
    else if (loose || pose === 'fall') { sample('jump', .45, T); mix(T, sample('happy', .16 + Math.sin(time * 11) * .05, A), 1, ARM[0], LEG[0]); }
    else if (pose === 'lie') { sample('idle', 0, T); rate = 8; }
    else if (air) { sample('jump', .5 - vy / 820, T); mix(T, sample('run', .14 + clamp(-vy / 3000, -.06, .1), A), .7 * clamp(fast / 90)); rate = 22; } // a leap if running, a hop if not
    else if (pose === 'walk' && speed > .05) { sample('walk', this.phase, T); if (run) mix(T, sample('run', this.phase, A), run); rate = 20; }
    else if (this.land < .3) { sample('land', this.land / .35, T); rate = 26; }
    else if (pose === 'aim' && weapon === 'grenade') { sample('throw', .14 + (o.charge ?? 0) * .2, T); rate = 12; }
    else if (pose === 'aim') { loop('idle'); mix(T, sample('ready', time / secs('ready'), A), weapon === 'kick' ? .9 : .55); }
    else loop({ talk: 'talk', kneel: 'kneel', sit: 'sit', cheer: 'happy', sad: 'sad' }[pose] ?? 'idle');
    if (this.p) mix(this.p, T, 1 - Math.exp(-dt * rate)); else this.p = T.slice();

    const ease = (n, to, r) => n + (to - n) * (1 - Math.exp(-dt * r));
    this.air = ease(this.air, air || loose ? 1 : 0, 20);
    this.spin = pose === 'lie' ? ease(this.spin, 1.5, 7) : loose ? clamp(this.spin + (o.push > 0 ? -1 : 1) * dt * 6, -1.45, 1.45) : pose === 'fall' ? this.spin + dt * 1.1 : ease(this.spin, 0, 9);
    this.low = ease(this.low, !air && pose !== 'fall' ? 1 : .2, 12);
    this.el = ease(this.el, pose === 'aim' || o.fired ? o.el ?? 0 : -.62, 24); this.flow = ease(this.flow, clamp(fast / 100) + (air ? .3 : 0), 6);
    // arms leave the recording when they have something to hold
    const want = [null, null], t = time;
    if (this.act || loose || pose === 'fall' || pose === 'lie' || o.calm || pose === 'cheer') { /* the recording moves them */ }
    else if (pose === 'wave') want[1] = (n) => [n[0] + 3, n[1] + 13, -7 - Math.sin(t * 9) * 4];
    else if (pose === 'point') want[1] = (n) => [n[0] + 15, n[1] + 1, -3];
    else if (pose === 'hold') { want[0] = (n) => [n[0] + 10, n[1] - 3, 2.6]; want[1] = (n) => [n[0] + 10, n[1] - 3, -2.6]; }
    else if (armed && weapon !== 'grenade') { const [c, s] = [Math.cos(this.el), Math.sin(this.el)], at = (n, d, up, side) => [n[0] + 1 + c * d - s * up, n[1] - (weapon === 'rocket' ? 1 : 3) + s * d + c * up, side], kick = o.fired ? 3 : 0; want[1] = (n) => at(n, 6 - kick, -2, -2.2); want[0] = (n) => at(n, 13 - kick, -1.4, .6); }
    for (const i of [0, 1]) { this.arms[i] = ease(this.arms[i], want[i] ? 1 : 0, 14); if (want[i]) this.want ??= []; if (want[i]) this.want[i] = want[i]; }
  }

  draw(b, dt, o) {
    const { x, y, z = 0, yaw = 0, s = 1.1, nation = 'vanguard', ink = '#20263a', pose = 'idle', hat = 'helm', cape = false, weapon = null, time = 0 } = o;
    const f = FACTIONS[nation], k = PX * s, c = Math.cos(yaw), n = Math.sin(yaw); this.move(dt, o, k);
    const p = this.p, cr = Math.cos(this.spin), sr = Math.sin(this.spin), sink = sr * sr * 15.5 * this.low;
    // local: [forward, up, left] in battlefield units
    const W = ([px, py, pz]) => { const qy = py - 20, a = px * cr - qy * sr, h = px * sr + qy * cr + 20 - sink; return [x + (a * c - pz * n) * k, y + h * k, z + (-a * n - pz * c) * k]; };
    const dir = (o) => { const a = p[o] * cr - p[o + 1] * sr; return [a * c - p[o + 2] * n, p[o] * sr + p[o + 1] * cr, -a * n - p[o + 2] * c]; };
    const rod = (p, q, r, col = ink) => b.rod(W(p), W(q), r * k, col), ball = (p, r, col = ink) => b.ball(W(p), r * k, col), cone = (p, q, r, col) => b.cone(W(p), W(q), r * k, col);

    const legs = (h) => LEG.map((o, i) => { const hip = go([0, h, 0], p, HIPS, i ? -2.8 : 2.8), knee = go(hip, p, o, THIGH), heel = go(knee, p, o + 3, SHIN); return [hip, knee, heel, go(heel, p, o + 6, 5.4)]; });
    // the lowest point of the body touches the ground, unless we're in the air
    let L = legs(0); const under = Math.min(...L.flatMap(([, knee, heel, toe]) => [knee[1] - 2, heel[1] - 2.4, toe[1] - 1.8])), h = -under + p[45] * (THIGH + SHIN) * (1 - this.air) + (STAND + under) * this.air;
    L = legs(h);
    const waist = go([0, h, 0], p, LOW, 7), neck = go(waist, p, HIGH, 8), chest = go(neck, p, HIGH, -1.6), head = go(neck, p, HEAD, 6.6);
    for (const [hip, knee, heel, toe] of L) { rod(hip, knee, 2.15); ball(knee, 2.1); rod(knee, heel, 1.85); ball(heel, 2.3, f.dark); rod(heel, toe, 1.75, f.dark); ball(toe, 1.75, f.dark); }
    rod([0, h, 0], neck, 2.2);
    const hip = [0, h, 0], hem = L.reduce((a, l) => a.map((v, i) => v + (l[1][i] - hip[i]) * .24), hip);
    b.taper(W(go(hip, p, LOW, 4.2)), W(go(neck, p, HIGH, .4)), dir(SHOULDERS), 5.4 * k, 3.9 * k, f.color); // chest
    b.taper(W(go(hip, p, LOW, 5)), W(hem), dir(HIPS), 6.3 * k, (5.4 + Math.min(4.5, Math.abs(L[0][1][0] - L[1][1][0]) * .3)) * k, f.color); b.taper(W(go(hip, p, LOW, 3.6)), W(go(hip, p, LOW, 5.6)), dir(HIPS), 4.7 * k, 4.2 * k, f.dark); // skirt and belt

    const hands = ARM.map((o, i) => {
      const sh = go(chest, p, SHOULDERS, i ? -4.9 : 4.9), w = this.arms[i]; let elbow = go(sh, p, o, UPPER), hand = go(elbow, p, o + 3, FORE);
      if (w > .02 && this.want?.[i]) { const t = this.want[i](neck); [elbow, hand] = reach(sh, hand.map((v, j) => v + (t[j] - v) * w), UPPER, FORE, [-.35, -1, i ? -.8 : .8]); }
      ball(sh, 2.7, f.dark); rod(sh, elbow, 1.75); ball(elbow, 1.75); rod(elbow, hand, 1.5); ball(hand, 2.15); return hand;
    });
    this.hand = W(hands[1]);

    if (pose === 'sit') rod([-2, 0, 0], [-2, h - 3, 0], 5.5, '#8d6a4b'); // something to sit on
    if (pose === 'hold') b.box(W([hands[0][0] + 1.5, hands[0][1] + 3, 0]), 12 * k, 14 * k, .03, '#fff4d2', yaw + Math.PI / 2, .3);
    if (weapon === 'grenade' && !this.act && !o.fired) { const g = hands[1]; ball([g[0], g[1] + 3.6, g[2]], 4.4, '#3f6fb5'); b.spark(W([g[0], g[1] + 8, g[2]]), 1.7 * k, '#9ff4ff'); }
    else if (weapon && weapon !== 'kick' && weapon !== 'grenade' && !this.act && pose !== 'lie' && !o.loose) this.gun(b, W, k, weapon, neck, o.fired, rod);

    // the head keeps level and looks where the body faces
    const tilt = Math.atan2(p[HEAD], p[HEAD + 1]) * .55 - (pose === 'aim' ? this.el * .35 : 0), ct = Math.cos(tilt), st = Math.sin(tilt), H = (a, u, l = 0) => [head[0] + a * ct + u * st, head[1] - a * st + u * ct, head[2] + l], wave = Math.sin(time * 7) * 1.6;
    ball(head, 6.7);
    if ((time * .23) % 1 > .03) for (const e of [-2.5, 2.5]) b.spark(W(H(5.7, .9, e)), 1.25 * k, ink > '#a' ? '#2b2750' : '#ffffff'); // eyes, with the odd blink
    if (hat === 'helm' || hat === 'plume') { cone(H(-.4, 1.8), H(-1, 13.6), 8.4, '#cdd3e4'); rod(H(-.3, 1.4), H(-.4, 3.2), 8.1, f.color); if (hat === 'plume') for (let i = 0; i < 4; i++) ball(H(-1 - i * 3, 12.6 - i * i * .7 + wave * i * .2), 3 - i * .4, f.color); }
    else if (hat === 'crown') { rod(H(0, 3.4), H(0, 7), 6.9, '#ffce4a'); for (let i = 0; i < 5; i++) { const q = i / 5 * 6.283; cone(H(Math.cos(q) * 5.2, 7, Math.sin(q) * 5.2), H(Math.cos(q) * 5.8, 12, Math.sin(q) * 5.8), 1.9, '#ffce4a'); } }
    else if (hat === 'hood') { ball(H(-2.6, .8), 7.7, f.dark); cone(H(-3, 3), H(-9, 14), 6.4, f.dark); }
    else if (hat === 'cap') { cone(H(0, 2.5), H(-1, 12.5), 8.6, f.dark); rod(H(.6, 2.2), H(.6, 3.4), 9.8, f.color); }
    else { rod(H(0, 1.9), H(-.2, 4.1), 7.3, f.color); }
    const back = go(neck, p, HIGH, -1), trail = this.flow; // cloth streams out behind, so you can always tell front from back
    if (cape) b.taper(W([back[0] - 3, back[1] + 1, back[2]]), W([back[0] - 8 - trail * 14 + wave * .8, Math.max(2, back[1] - 27 + trail * 11), back[2] + wave * .5]), dir(SHOULDERS), 7.5 * k, 1.3 * k, f.color);
    else {
      let q = [back[0] - 3.4, back[1] + 1.6, back[2]]; for (let i = 1; i <= 3; i++) { const r = [q[0] - 2 - trail * 3.2, q[1] - 3.6 + trail * 3 + Math.sin(time * 9 - i * 1.3) * (.4 + trail), q[2] + Math.sin(time * 5 - i) * .5]; rod(q, r, 1.7 - i * .3, f.color); q = r; }
      if (weapon) { const a = go(hip, p, LOW, 3); rod([a[0] - 4.8, a[1], 2.5], [back[0] - 4.8, back[1] + 1, -2], 2, '#8d6a4b'); for (const e of [-1, 1]) cone([back[0] - 5 + e, back[1] + 1, -2 + e], [back[0] - 5.4 + e, back[1] + 5, -2.8 + e], 1, '#8ff0ff'); } // quiver
    }
  }

  gun(b, W, k, weapon, neck, fired, rod) {
    const C = Math.cos(this.el), S = Math.sin(this.el), big = weapon === 'rocket', back = fired ? -3 : 0, at = (d, up = 0, side = 0) => [neck[0] + 1 + C * (d + back) - S * up, neck[1] - (big ? 1 : 3) + S * (d + back) + C * up, side - .8];
    if (big) { rod(at(-9, 3), at(21, 3), 3.2, '#8c7b6b'); rod(at(18, 3), at(22, 3), 4.1, '#d8dcec'); rod(at(-10, 3), at(-7, 3), 4.1, '#d8dcec'); b.spark(W(at(8, 6.8)), 1.8 * k, '#8ff0ff'); return; }
    const long = weapon === 'rifle', L = long ? 25 : 17;
    rod(at(-4, -1.6), at(4, 0), 1.9, '#7d5a34'); rod(at(3, 0), at(L, 0), long ? 1.3 : 1.7, '#b98a4c');
    for (const e of long ? [0] : [-1.6, 1.6]) { // the bow, its string, and a bolt tipped with skystone
      const tip = L - 3, w = long ? 9 : 6.5; rod(at(tip, e), at(tip - 3, e, w), .95, '#d8dcec'); rod(at(tip, e), at(tip - 3, e, -w), .95, '#d8dcec');
      const nock = fired ? tip - 3 : 6; rod(at(tip - 3, e, w), at(nock, e + .8), .32, '#fff4d2'); rod(at(tip - 3, e, -w), at(nock, e + .8), .32, '#fff4d2');
      if (!fired) { rod(at(6, e + 1), at(L + 1, e + 1), .55, '#fff4d2'); b.spark(W(at(L + 2, e + 1)), 1.6 * k, '#8ff0ff'); }
    }
  }
}
