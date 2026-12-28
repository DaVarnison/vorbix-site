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
    this.rods = new Pool(new THREE.CylinderGeometry(1, 1, 1, 9), lit, max); this.balls = new Pool(new THREE.SphereGeometry(1, 16, 11), lit, max); this.cones = new Pool(new THREE.ConeGeometry(1, 1, 12), lit, 400); this.sparks = new Pool(new THREE.IcosahedronGeometry(1, 1), hot, 700); this.beams = new Pool(new THREE.CylinderGeometry(1, 1, 1, 6), hot, 60); this.boxes = new Pool(new THREE.BoxGeometry(1, 1, 1), lit, 500); this.tapers = new Pool(new THREE.CylinderGeometry(1, .68, 1, 14), lit, 300);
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
/** The big characters: thick limbs, a big head, and something heavy to swing. */
export const GIANTS = {
  viking: { skin: '#e0a878', color: '#7a4e31', dark: '#4d3222', arms: 'axe' },
  goblin: { skin: '#74b33d', color: '#a9683a', dark: '#5d3a22', arms: 'mace' },
  cave:   { skin: '#cf9668', color: '#e0a52e', dark: '#8a5a1c', arms: 'club' },
};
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
    if (o.fired && !this.fired && (weapon === 'kick' || weapon === 'grenade')) this.act = weapon === 'kick' && !o.giant ? ['kick', .34] : ['throw', .5];
    this.fired = o.fired;
    if (o.hit && !this.hit && !loose) { this.act = ['land', .1]; this.jerk = .5; } this.hit = o.hit; this.jerk = (this.jerk ?? 0) * Math.exp(-dt * 7);
    if (weapon === 'staff' && o.fired && !this.cast) this.act = ['throw', .55]; this.cast = weapon === 'staff' && o.fired;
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
    if (this.jerk > .02 && !loose) this.spin += this.jerk * dt * 5; if (o.edge && !air) this.spin += Math.sin(time * 9) * dt * 1.6 - dt * .5; // reeling from a hit, or wobbling on an edge
    this.low = ease(this.low, !air && pose !== 'fall' ? 1 : .2, 12);
    this.el = ease(this.el, pose === 'aim' || o.fired ? o.el ?? 0 : weapon === 'staff' ? 1.25 : -.62, 24); this.flow = ease(this.flow, clamp(fast / 100) + (air ? .3 : 0), 6);
    // arms leave the recording when they have something to hold
    const want = [null, null], t = time;
    if (this.act || loose || pose === 'fall' || pose === 'lie' || o.calm || pose === 'cheer') { /* the recording moves them */ }
    else if (o.edge && !air) for (const i of [0, 1]) want[i] = (n) => [n[0] + Math.sin(t * 11 + i * 2) * 3, n[1] + 2 + Math.sin(t * 13 + i * 3) * 5, i ? -12 : 12];
    else if (pose === 'wave') want[1] = (n) => [n[0] + 3, n[1] + 13, -7 - Math.sin(t * 9) * 4];
    else if (pose === 'point') want[1] = (n) => [n[0] + 15, n[1] + 1, -3];
    else if (pose === 'hold') { want[0] = (n) => [n[0] + 10, n[1] - 3, 2.6]; want[1] = (n) => [n[0] + 10, n[1] - 3, -2.6]; }
    else if (weapon === 'staff' || o.giant) want[1] = (n) => [n[0] + 9 + Math.cos(this.el) * 3, n[1] - 5 + Math.sin(this.el) * 3, -3.4];
    else if (armed && weapon !== 'grenade') { const [c, s] = [Math.cos(this.el), Math.sin(this.el)], at = (n, d, up, side) => [n[0] + 1 + c * d - s * up, n[1] - (weapon === 'rocket' ? 1 : 3) + s * d + c * up, side], kick = o.fired ? 3 : 0; want[1] = (n) => at(n, 6 - kick, -2, -2.2); want[0] = (n) => at(n, 13 - kick, -1.4, .6); }
    for (const i of [0, 1]) { this.arms[i] = ease(this.arms[i], want[i] ? 1 : 0, 14); if (want[i]) this.want ??= []; if (want[i]) this.want[i] = want[i]; }
  }

  draw(b, dt, o) {
    const { x, y, z = 0, yaw = 0, s = 1.1, nation = 'vanguard', pose = 'idle', hat = 'helm', cape = false, weapon = null, time = 0, armor = 0 } = o;
    const G = GIANTS[o.giant], ink = G?.skin ?? o.ink ?? '#20263a', fat = G ? 1.5 : 1, big = G ? 1.42 : 1, f = G ?? (o.color ? o : FACTIONS[nation]), plate = armor > 1 ? '#ffce6a' : armor ? '#cdd3e4' : f.dark, k = PX * s, c = Math.cos(yaw), n = Math.sin(yaw); this.move(dt, o, k);
    const p = this.p, cr = Math.cos(this.spin), sr = Math.sin(this.spin), sink = sr * sr * 15.5 * this.low;
    // local: [forward, up, left] in battlefield units
    const W = ([px, py, pz]) => { const qy = py - 20, a = px * cr - qy * sr, h = px * sr + qy * cr + 20 - sink; return [x + (a * c - pz * n) * k, y + h * k, z + (-a * n - pz * c) * k]; };
    const dir = (o) => { const a = p[o] * cr - p[o + 1] * sr; return [a * c - p[o + 2] * n, p[o] * sr + p[o + 1] * cr, -a * n - p[o + 2] * c]; };
    const rod = (p, q, r, col = ink) => b.rod(W(p), W(q), r * k * fat, col), ball = (p, r, col = ink) => b.ball(W(p), r * k * fat, col), cone = (p, q, r, col) => b.cone(W(p), W(q), r * k, col);

    const legs = (h) => LEG.map((o, i) => { const hip = go([0, h, 0], p, HIPS, i ? -2.8 : 2.8), knee = go(hip, p, o, THIGH), heel = go(knee, p, o + 3, SHIN); return [hip, knee, heel, go(heel, p, o + 6, 5.4)]; });
    // the lowest point of the body touches the ground, unless we're in the air
    let L = legs(0); const under = Math.min(...L.flatMap(([, knee, heel, toe]) => [knee[1] - 2, heel[1] - 2.4, toe[1] - 1.8])), h = -under + p[45] * (THIGH + SHIN) * (1 - this.air) + (STAND + under) * this.air;
    L = legs(h);
    const waist = go([0, h, 0], p, LOW, 7), neck = go(waist, p, HIGH, 8), chest = go(neck, p, HIGH, -1.6), head = go(neck, p, HEAD, 6.6 * big);
    for (const [hip, knee, heel, toe] of L) { rod(hip, knee, 2.15); ball(knee, 2.1); rod(knee, heel, 1.85); ball(heel, 2.3, f.dark); rod(heel, toe, 1.75, f.dark); ball(toe, 1.75, f.dark); }
    rod([0, h, 0], neck, 2.2);
    const hip = [0, h, 0], hem = L.reduce((a, l) => a.map((v, i) => v + (l[1][i] - hip[i]) * .24), hip);
    b.taper(W(go(hip, p, LOW, 4.2)), W(go(neck, p, HIGH, .4)), dir(SHOULDERS), 5.4 * k * fat, 3.9 * k * fat, f.color); // chest
    b.taper(W(go(hip, p, LOW, 5)), W(hem), dir(HIPS), 6.3 * k * fat, fat * (5.4 + Math.min(4.5, Math.abs(L[0][1][0] - L[1][1][0]) * .3)) * k, f.color); b.taper(W(go(hip, p, LOW, 3.6)), W(go(hip, p, LOW, 5.6)), dir(HIPS), 4.9 * k * fat, 4.4 * k * fat, f.dark); // skirt and belt

    const hands = ARM.map((o, i) => {
      const sh = go(chest, p, SHOULDERS, (i ? -4.9 : 4.9) * (G ? 1.35 : 1)), w = this.arms[i]; let elbow = go(sh, p, o, UPPER), hand = go(elbow, p, o + 3, FORE);
      if (w > .02 && this.want?.[i]) { const t = this.want[i](neck); [elbow, hand] = reach(sh, hand.map((v, j) => v + (t[j] - v) * w), UPPER, FORE, [-.35, -1, i ? -.8 : .8]); }
      ball(sh, armor ? 3.5 : 2.7, plate); rod(sh, elbow, 1.75); ball(elbow, 1.75); rod(elbow, hand, 1.5); ball(hand, 2.15); if (i) this.fore = [hand[0] - elbow[0], hand[1] - elbow[1], hand[2] - elbow[2]]; return hand;
    });
    this.hand = W(hands[1]);

    if (pose === 'sit') rod([-2, 0, 0], [-2, h - 3, 0], 5.5, '#8d6a4b'); // something to sit on
    if (pose === 'hold') b.box(W([hands[0][0] + 1.5, hands[0][1] + 3, 0]), 12 * k, 14 * k, .03, '#fff4d2', yaw + Math.PI / 2, .3);
    if (G) { if (pose !== 'lie') this.heavy(b, W, k, G.arms, hands[1], dir); }
    else if (weapon === 'grenade' && !this.act && !o.fired) { const g = hands[1]; ball([g[0], g[1] + 3.6, g[2]], 4.4, '#3f6fb5'); b.spark(W([g[0], g[1] + 8, g[2]]), 1.7 * k, '#9ff4ff'); }
    else if (weapon && weapon !== 'kick' && weapon !== 'grenade' && !this.act && pose !== 'lie' && !o.loose) weapon === 'staff' ? this.staff(b, W, k, hands[1], rod, o) : this.gun(b, W, k, weapon, neck, o.fired, rod);

    // the head keeps level and looks where the body faces
    const tilt = Math.atan2(p[HEAD], p[HEAD + 1]) * .55 - (pose === 'aim' ? this.el * .35 : 0), ct = Math.cos(tilt), st = Math.sin(tilt), H = (a, u, l = 0) => [head[0] + (a * ct + u * st) * big, head[1] + (u * ct - a * st) * big, head[2] + l * big], wave = Math.sin(time * 7) * 1.6;
    b.ball(W(head), 6.7 * big * k, ink);
    if ((time * .23) % 1 > .03) for (const e of [-2.5, 2.5]) b.spark(W(H(5.7, .9, e)), 1.25 * k * big, ink > '#a' && !G ? '#2b2750' : '#ffffff'); // eyes, with the odd blink
    if (G) this.giantHead(b, W, k, o.giant, H, time);
    else if (hat === 'helm' || hat === 'plume') { cone(H(-.4, 1.8), H(-1, 13.6), 8.4, '#cdd3e4'); rod(H(-.3, 1.4), H(-.4, 3.2), 8.1, f.color); if (hat === 'plume') for (let i = 0; i < 4; i++) ball(H(-1 - i * 3, 12.6 - i * i * .7 + wave * i * .2), 3 - i * .4, f.color); }
    else if (hat === 'crown') { rod(H(0, 3.4), H(0, 7), 6.9, '#ffce4a'); for (let i = 0; i < 5; i++) { const q = i / 5 * 6.283; cone(H(Math.cos(q) * 5.2, 7, Math.sin(q) * 5.2), H(Math.cos(q) * 5.8, 12, Math.sin(q) * 5.8), 1.9, '#ffce4a'); } }
    else if (hat === 'wizard') { rod(H(.2, 2.6), H(.1, 3.8), 11.5, f.dark); cone(H(0, 3.2), H(-4, 20), 8, f.color); rod(H(0, 3.8), H(-.4, 5.6), 7.4, '#ffce4a'); }
    else if (hat === 'straw') { rod(H(.4, 2.6), H(.3, 3.6), 12, '#e8c46a'); cone(H(0, 3), H(-.6, 11), 8, '#d9b052'); }
    else if (hat === 'hood') { ball(H(-2.6, .8), 7.7, f.dark); cone(H(-3, 3), H(-9, 14), 6.4, f.dark); }
    else if (hat === 'cap') { cone(H(0, 2.5), H(-1, 12.5), 8.6, f.dark); rod(H(.6, 2.2), H(.6, 3.4), 9.8, f.color); }
    else { rod(H(0, 1.9), H(-.2, 4.1), 7.3, f.color); }
    const back = go(neck, p, HIGH, -1), trail = this.flow; // cloth streams out behind, so you can always tell front from back
    if (G) return;
    if (cape) b.taper(W([back[0] - 3, back[1] + 1, back[2]]), W([back[0] - 8 - trail * 14 + wave * .8, Math.max(2, back[1] - 27 + trail * 11), back[2] + wave * .5]), dir(SHOULDERS), 7.5 * k, 1.3 * k, f.color);
    else {
      let q = [back[0] - 3.4, back[1] + 1.6, back[2]]; for (let i = 1; i <= 3; i++) { const r = [q[0] - 2 - trail * 3.2, q[1] - 3.6 + trail * 3 + Math.sin(time * 9 - i * 1.3) * (.4 + trail), q[2] + Math.sin(time * 5 - i) * .5]; rod(q, r, 1.7 - i * .3, f.color); q = r; }
      if (weapon && weapon !== 'staff') { const a = go(hip, p, LOW, 3); rod([a[0] - 4.8, a[1], 2.5], [back[0] - 4.8, back[1] + 1, -2], 2, '#8d6a4b'); for (const e of [-1, 1]) cone([back[0] - 5 + e, back[1] + 1, -2 + e], [back[0] - 5.4 + e, back[1] + 5, -2.8 + e], 1, '#8ff0ff'); } // quiver
    }
  }

  /** Beards, ears, horns. Sizes are for a head 9.5 across. */
  giantHead(b, W, k, kind, H, time) {
    const ball = (p, r, c) => b.ball(W(p), r * k, c), cone = (p, q, r, c) => b.cone(W(p), W(q), r * k, c), rod = (p, q, r, c) => b.rod(W(p), W(q), r * k, c), both = [-1, 1], hair = { viking: '#b5532a', goblin: '#3f6d1e', cave: '#2b2d38' }[kind];
    for (const e of both) rod(H(6.3, 2, e * .9), H(5.4, 3.5, e * 4), 1, hair); // cross eyebrows
    if (kind !== 'goblin') { cone(H(3.2, -1.4), H(4.2, -11), 7.4, hair); for (const e of both) ball(H(5.6, -1.9, e * 1.9), 2.7, hair); ball(H(6.8, -.4), 1.9, kind === 'cave' ? '#e0483a' : '#c98a5c'); }
    if (kind === 'viking') { ball(H(-2.4, -1), 9.4, hair); ball(H(-1, 2.6), 9.9, '#8b95a8'); rod(H(-.4, 2.6), H(-.7, 4), 10.1, '#5b6478'); rod(H(5.6, 5), H(-6, 6.4), 1.7, '#5b6478'); for (const e of both) { rod(H(-1, 4, e * 5.6), H(-1, 4.8, e * 8.6), 2.6, '#efe2c4'); cone(H(-1, 4.6, e * 8.4), H(-.6, 11.5, e * 10), 2.7, '#efe2c4'); } }
    else if (kind === 'goblin') { for (let i = 0; i < 8; i++) { const a = .5 + i * .29, c = Math.cos(a), n = Math.sin(a); cone(H(c * 5.6, n * 5.6), H(c * 9.6, n * 9.8), 2.7, '#d8372f'); } for (const e of both) { cone(H(-.6, .4, e * 5), H(-2.6, 3.6, e * 13.5), 4, '#74b33d'); ball(H(-1.4, -.4, e * 9), 1.3, '#ffce4a'); cone(H(6, -3.6, e * 1.9), H(6.9, -1.5, e * 2), 1.1, '#fff4d2'); } cone(H(5.8, -.2), H(9, -1), 2, '#5f9830'); rod(H(5.8, -3.5, -2.6), H(5.8, -3.5, 2.6), .6, '#2f4a17'); }
    else { ball(H(-1.7, 1.6), 10, hair); for (let i = 0; i < 9; i++) { const a = i * 2.4, u = 2 + (i % 3) * 2.2, r = Math.sqrt(Math.max(0, 44 - u * u)); cone(H(-1.7 + Math.cos(a) * r * .8 - 1, u + 1, Math.sin(a) * r * .8), H(-2.6 + Math.cos(a) * r * 1.35, u + 3.4, Math.sin(a) * r * 1.35), 2.8, hair); }
      rod(H(-1.4, 7.6), H(-1.5, 9.4), 5.4, '#8d6a4b'); rod(H(-1.4, 9), H(-1.5, 9.8), 6, '#b98a5c'); const n = Math.sin(time * 1.7) * .4; ball(H(-1.4, 11), 3.2, '#d9a441'); ball(H(.4 + n, 13), 2, '#e8bd62'); cone(H(1.6 + n, 13), H(3.4 + n, 12.8), .8, '#6b5140'); b.spark(W(H(1.5 + n, 13.5, 1)), .6 * k, '#8ff0ff'); } // a brass bird has moved in
  }

  /** An axe, a mace or a club. It follows the arm through a swing. */
  heavy(b, W, k, kind, hand, dir) {
    const f = this.fore, swing = this.act ? 1 : 0, d = [f[0] * swing + 2.2 * (1 - swing), f[1] * swing + 7 * (1 - swing), f[2] * swing * .6], n = Math.hypot(...d) || 1, u = d.map((v) => v / n), at = (l, fwd = 0, side = 0) => [hand[0] + u[0] * l + u[1] * fwd, hand[1] + u[1] * l - u[0] * fwd, hand[2] + u[2] * l + side], rod = (p, q, r, c) => b.rod(W(p), W(q), r * k, c), cone = (p, q, r, c) => b.cone(W(p), W(q), r * k, c);
    if (kind === 'axe') { rod(at(-7), at(22), 1.5, '#8d5f3b'); const a = W(at(16, 1)), z = W(at(16, 11)), s = W(at(17)), t = W(at(16)); b.taper(a, z, [s[0] - t[0], s[1] - t[1], s[2] - t[2]], 9 * k, 1.5 * k, '#c4ccdc'); cone(at(16, -1), at(16, -7), 2.2, '#8b95a8'); }
    else if (kind === 'mace') { rod(at(-7), at(15), 1.4, '#8b95a8'); b.ball(W(at(19)), 6 * k, '#6d788e'); for (let i = 0; i < 12; i++) { const y = 1 - (i + .5) / 6, r = Math.sqrt(1 - y * y), q = i * 2.4; cone(at(19 + y * 5, Math.cos(q) * r * 5, Math.sin(q) * r * 5), at(19 + y * 9, Math.cos(q) * r * 9, Math.sin(q) * r * 9), 1.5, '#c4ccdc'); } }
    else { cone(at(24), at(-14), 5.4, '#7d5230'); b.ball(W(at(24)), 5.4 * k, '#8d5f3b'); for (let i = 0; i < 7; i++) { const q = i * 2.4, l = 12 + i * 2; cone(at(l, Math.cos(q) * 3.6, Math.sin(q) * 3.6), at(l + .5, Math.cos(q) * 8, Math.sin(q) * 8), 1.2, '#efe2c4'); } }
  }

  /** A mage's staff: the crystal points where the spell will go. */
  staff(b, W, k, hand, rod, o) {
    const c = Math.cos(this.el), n = Math.sin(this.el), at = (d, up = 0) => [hand[0] + c * d - n * up, hand[1] + n * d + c * up, hand[2]], big = 2.2 + (o.charge ?? 0) * 2.6 + Math.sin(o.time * 5) * .25;
    rod(at(-13), at(15), .95, '#8d5f3b'); for (const s of [-1, 1]) rod(at(14), at(19, s * 3), .7, '#ffce4a'); b.spark(W(at(19.5)), big * k, '#8ff0ff'); b.spark(W(at(19.5)), big * .55 * k, '#ffffff');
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
