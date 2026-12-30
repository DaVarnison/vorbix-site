// The people: big heads, small bodies, thick dark outlines. Every limb, hat and weapon in the scene
// shares a few instanced meshes, so a crowd costs about as much to draw as one person.
// Who wears what is in wardrobe.js.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { FACTIONS } from '../data.js';
import { sample, secs, stride } from './motion.js';
import { shade } from './paint.js';
import { recipe } from './wardrobe.js';

const BLADES = ['sword', 'axe', 'spear', 'hammer'], WANDS = ['staff', 'holy'];
const PX = .025; // one battlefield unit
const UP = new THREE.Vector3(0, 1, 0), D = new THREE.Vector3(), P = new THREE.Vector3(), S = new THREE.Vector3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), C = new THREE.Color(), E = new THREE.Euler(), V = new THREE.Vector3();

const OUTLINE = '#1d1626', WIDE = .021; // the dark line around every part of a person
let edge, shades;
/** Draws the inside of a slightly fatter copy of each shape, which leaves a line around its edge. */
const edging = () => edge ??= Object.assign(new THREE.MeshBasicMaterial({ color: OUTLINE, side: THREE.BackSide }), { onBeforeCompile(s) { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `mat3 im = mat3(instanceMatrix); vec3 nn = im * (normal / vec3(dot(im[0], im[0]), dot(im[1], im[1]), dot(im[2], im[2])));
  vec4 mvPosition = instanceMatrix * vec4(transformed, 1.); mvPosition.xyz += normalize(nn) * ${WIDE}; mvPosition = modelViewMatrix * mvPosition; gl_Position = projectionMatrix * mvPosition;`); } });
const toon = () => { if (!shades) { shades = new THREE.DataTexture(new Uint8Array([150, 150, 222, 255]), 4, 1, THREE.RedFormat); shades.minFilter = shades.magFilter = THREE.NearestFilter; shades.needsUpdate = true; } return new THREE.MeshToonMaterial({ gradientMap: shades, side: THREE.DoubleSide }); };
/** The same shape with its corners smoothed over, so its outline has no gaps. */
const smooth = (geo) => { const g = geo.clone(); g.deleteAttribute('uv'); g.deleteAttribute('normal'); const m = mergeVertices(g, 1e-4); m.computeVertexNormals(); return m; };

class Pool {
  constructor(geo, mat, max, lined) { this.mesh = new THREE.InstancedMesh(geo, mat, max); this.mesh.frustumCulled = false; this.max = max; this.n = 0; this.mesh.setColorAt(0, C.set('#fff')); if (lined) { this.edge = new THREE.InstancedMesh(smooth(geo), edging(), max); this.edge.instanceMatrix = this.mesh.instanceMatrix; this.edge.frustumCulled = false; } }
  put(color) { if (this.n >= this.max) return; this.mesh.setMatrixAt(this.n, M); this.mesh.setColorAt(this.n++, C.set(color)); }
  flush() { this.mesh.count = this.n; if (this.edge) this.edge.count = this.n; this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor.needsUpdate = true; this.n = 0; }
}
const lathe = (pts, seg = 16) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
/** A skirt torn into points along the bottom. */
const ragged = () => { const g = new THREE.CylinderGeometry(.8, 1, 1, 18, 1, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) { const n = Math.round(Math.atan2(p.getX(i), p.getZ(i)) / (Math.PI / 9)); if (n % 2) p.setY(i, -.24); } g.computeVertexNormals(); return g; };
/** A horn or a feather: a cone that curls toward +x. */
const curled = () => { const g = new THREE.ConeGeometry(1, 1, 10, 7), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) + .5; p.setX(i, p.getX(i) + t * t * 2.1); } g.computeVertexNormals(); return g; };

/** Draw calls for anything made of rods, balls and cones. Call flush() once per frame. While lined is on, everything gets an outline. */
export class Batch {
  constructor(scene, max = 1400) {
    const lit = new THREE.MeshLambertMaterial(), hot = new THREE.MeshBasicMaterial({ fog: false }), ink = toon(), shape = { rods: new THREE.CylinderGeometry(1, 1, 1, 12), balls: new THREE.SphereGeometry(1, 20, 14), cones: new THREE.ConeGeometry(1, 1, 14), boxes: new THREE.BoxGeometry(1, 1, 1), tapers: new THREE.CylinderGeometry(1, .68, 1, 16) };
    this.plain = Object.fromEntries(Object.entries(shape).map(([k, g]) => [k, new Pool(g, lit, k === 'rods' || k === 'balls' ? max : 500)]));
    this.inked = Object.fromEntries(Object.entries({ ...shape, trunks: lathe([[0, -.5], [.86, -.5], [1, -.4], [1, -.18], [.86, .16], [.68, .4], [.42, .5], [0, .5]]), rags: ragged(), domes: new THREE.SphereGeometry(1, 20, 9, 0, Math.PI * 2, 0, Math.PI / 2), horns: curled() }).map(([k, g]) => [k, new Pool(g, ink, k === 'balls' || k === 'rods' ? max : 420, true)]));
    this.sparks = new Pool(new THREE.IcosahedronGeometry(1, 1), hot, 900); this.beams = new Pool(new THREE.CylinderGeometry(1, 1, 1, 6), hot, 60);
    this.all = [...Object.values(this.plain), ...Object.values(this.inked), this.sparks, this.beams]; this.lined = false;
    for (const p of this.all) { p.mesh.castShadow = p !== this.sparks && p !== this.beams; scene.add(p.mesh); if (p.edge) scene.add(p.edge); }
  }
  pool(k) { return (this.lined ? this.inked : this.plain)[k] ?? this.inked[k]; } // trunks, rags, domes and horns only come outlined
  line(pool, a, b, r, color) { D.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = D.length() || .001; M.compose(P.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), Q.setFromUnitVectors(UP, D.divideScalar(L)), S.set(r, L, r)); pool.put(color); }
  rod(a, b, r, color) { this.line(this.pool('rods'), a, b, r, color); }
  beam(a, b, r, color) { this.line(this.beams, a, b, r, color); }
  cone(a, b, r, color) { this.line(this.pool('cones'), a, b, r, color); }
  ball(p, r, color, ry = r) { M.compose(P.set(...p), Q.identity(), S.set(r, ry, r)); this.pool('balls').put(color); }
  spark(p, r, color) { M.compose(P.set(...p), Q.identity(), S.set(r, r, r)); this.sparks.put(color); }
  box(p, sx, sy, sz, color, ry = 0, rz = 0) { M.compose(P.set(...p), Q.setFromEuler(E.set(0, ry, rz)), S.set(sx, sy, sz)); this.pool('boxes').put(color); }
  /** Any shape stretched from a to b, w across and d deep. side points across. */
  form(kind, a, b, side, w, d, color) { D.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); S.set(...side).normalize(); V.copy(S).cross(D).normalize(); S.crossVectors(D, V).normalize(); M.makeBasis(S.multiplyScalar(w), D, V.multiplyScalar(d)).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); this.pool(kind).put(color); }
  /** Cloth: narrow end at a, wide end at b. */
  taper(a, b, side, w, d, color) { this.form('tapers', a, b, side, w, d, color); }
  flush() { for (const p of this.all) p.flush(); }
}

// Where each recorded bone sits in a frame of motion.js: [forward, up, left] directions.
const LOW = 0, HIGH = 3, HEAD = 6, SHOULDERS = 9, HIPS = 12, ARM = [15, 21], LEG = [27, 36]; // left limb, then right
const THIGH = 4.6, SHIN = 4.4, UPPER = 5.6, FORE = 5.4, SIZE = 46, STAND = 12.4, HR = 10.6; // battlefield units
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
 * One person who remembers how it was standing, so every change of movement is blended.
 * draw(batch, dt, …) puts its feet at x, y, z. yaw 0 faces right (+x), PI faces left, -PI/2 faces the viewer.
 * speed: world units a second along the ground. vy: battlefield units a second, up. push: -1 knocked backwards, 1 forwards.
 * pose: idle talk walk kneel sit cheer point sad wave hold lie aim. who: a name from wardrobe.js, or look: a recipe of its own.
 */
export class Figure {
  constructor() { this.r = null; this.p = null; this.phase = 0; this.air = 0; this.land = 9; this.spin = 0; this.low = 0; this.arms = [0, 0]; this.hands = [[0, 0, 0], [0, 0, 0]]; this.el = -.7; this.act = null; this.fired = false; this.flow = 0; }

  /** Works out where every joint should be heading and eases the body toward it. */
  move(dt, o, k) {
    const { pose, time, speed = 0, air, vy = 0, weapon, loose } = o, fast = speed / k, armed = weapon && weapon !== 'kick', run = clamp((fast - 45) / 60);
    this.phase += fast * dt / 15 / (stride('walk') + (stride('run') - stride('walk')) * run);
    if (o.fired && !this.fired && (weapon === 'kick' || weapon === 'grenade')) this.act = weapon === 'kick' && !this.r?.arms ? ['kick', .34] : ['throw', .5];
    this.fired = o.fired;
    if (o.hit && !this.hit && !loose) { this.act = ['land', .1]; this.jerk = .5; } this.hit = o.hit; this.jerk = (this.jerk ?? 0) * Math.exp(-dt * 7);
    const wand = WANDS.includes(weapon), blade = BLADES.includes(weapon); if (wand && o.fired && !this.cast) this.act = ['throw', .55]; this.cast = wand && o.fired; if (blade && o.fired && !this.cut) this.act = ['throw', .42]; this.cut = blade && o.fired;
    if (air || loose) this.land = 0; else this.land += dt;
    let rate = 15; const loop = (name) => sample(name, time / secs(name), T);
    if (this.act) { sample(this.act[0], this.act[1], T); this.act[1] += dt / secs(this.act[0]); rate = 26; if (this.act[1] >= 1) this.act = null; }
    else if (loose || pose === 'fall') { sample('jump', .45, T); mix(T, sample('happy', .16 + Math.sin(time * 11) * .05, A), 1, ARM[0], LEG[0]); }
    else if (pose === 'lie') { sample('idle', 0, T); rate = 8; }
    else if (o.climb != null) { sample('jump', .42 + Math.sin(o.climb / 9) * .1, T); rate = 14; }
    else if (air) { sample('jump', .5 - vy / 820, T); mix(T, sample('run', .14 + clamp(-vy / 3000, -.06, .1), A), .7 * clamp(fast / 90)); rate = 22; } // a leap if running, a hop if not
    else if (pose === 'walk' && speed > .05) { sample('walk', this.phase, T); if (run) mix(T, sample('run', this.phase, A), run); rate = 20; }
    else if (this.land < .3) { sample('land', this.land / .35, T); rate = 26; }
    else if (pose === 'guard') { loop('idle'); mix(T, sample('ready', .2, A), .9); rate = 22; }
    else if (pose === 'aim' && weapon === 'grenade') { sample('throw', .14 + (o.charge ?? 0) * .2, T); rate = 12; }
    else if (pose === 'aim') { loop('idle'); mix(T, sample('ready', time / secs('ready'), A), weapon === 'kick' ? .9 : .55); }
    else loop({ talk: 'talk', kneel: 'kneel', sit: 'sit', cheer: 'happy', sad: 'sad' }[pose] ?? 'idle');
    if (this.p) mix(this.p, T, 1 - Math.exp(-dt * rate)); else this.p = T.slice();

    const ease = (n, to, r) => n + (to - n) * (1 - Math.exp(-dt * r));
    this.air = ease(this.air, air || loose ? 1 : 0, 20);
    this.spin = pose === 'lie' ? ease(this.spin, 1.5, 7) : loose ? clamp(this.spin + (o.push > 0 ? -1 : 1) * dt * 6, -1.45, 1.45) : pose === 'fall' ? this.spin + dt * 1.1 : ease(this.spin, 0, 9);
    if (this.jerk > .02 && !loose) this.spin += this.jerk * dt * 5; if (o.edge && !air) this.spin += Math.sin(time * 9) * dt * 1.6 - dt * .5; // reeling from a hit, or wobbling on an edge
    this.low = ease(this.low, !air && pose !== 'fall' ? 1 : .2, 12);
    this.el = ease(this.el, pose === 'guard' ? 1.35 : pose === 'aim' || o.fired ? o.el ?? 0 : wand ? 1.25 : -.62, 24); this.flow = ease(this.flow, clamp(fast / 100) + (air ? .3 : 0), 6);
    // arms leave the recording when they have something to hold
    const want = [null, null], t = time;
    if (this.act || loose || pose === 'fall' || pose === 'lie' || o.calm || pose === 'cheer') { /* the recording moves them */ }
    else if (o.edge && !air) for (const i of [0, 1]) want[i] = (n) => [n[0] + Math.sin(t * 11 + i * 2) * 3, n[1] + 2 + Math.sin(t * 13 + i * 3) * 5, i ? -12 : 12];
    else if (o.climb != null) for (const i of [0, 1]) want[i] = (n) => [n[0] + 2, n[1] + 11 + Math.sin(o.climb / 9 + i * Math.PI) * 5, i ? -1.5 : 1.5]; // hand over hand
    else if (pose === 'wave') want[1] = (n) => [n[0] + 3, n[1] + 13, -7 - Math.sin(t * 9) * 4];
    else if (pose === 'point') want[1] = (n) => [n[0] + 15, n[1] + 1, -3];
    else if (pose === 'guard' || o.up) { const j = o.hit ? -3 : 0; want[0] = (n) => [n[0] + 10 + j, n[1] + 3, 3.4]; want[1] = (n) => [n[0] + 12 + j, n[1] - 4, -2.4]; } // both arms up in front
    else if (pose === 'hold') { want[0] = (n) => [n[0] + 10, n[1] - 3, 2.6]; want[1] = (n) => [n[0] + 10, n[1] - 3, -2.6]; }
    else if (wand || blade || this.r?.arms) want[1] = (n) => pose === 'aim' || o.fired ? [n[0] + 9 + Math.cos(this.el) * 3, n[1] - 5 + Math.sin(this.el) * 3, -4] : [n[0] + 5, n[1] - 8, -13];
    else if (armed && weapon !== 'grenade') { const [c, s] = [Math.cos(this.el), Math.sin(this.el)], at = (n, d, up, side) => [n[0] + 1 + c * d - s * up, n[1] - (weapon === 'rocket' ? 1 : 3) + s * d + c * up, side], kick = o.fired ? 3 : 0; want[1] = (n) => at(n, 6 - kick, -2, -2.2); want[0] = (n) => at(n, 13 - kick, -1.4, .6); }
    for (const i of [0, 1]) { this.arms[i] = ease(this.arms[i], want[i] ? 1 : 0, 14); if (want[i]) this.want ??= []; if (want[i]) this.want[i] = want[i]; }
  }

  draw(b, dt, o) {
    const { x, y, z = 0, yaw = 0, s = 1.1, nation = 'vanguard', pose = 'idle', weapon = null, time = 0, armor = 0 } = o, key = `${o.who}|${o.giant}|${o.hat}|${o.color}|${o.cape}|${nation}`;
    if (this.key !== key || this.of !== o.look) { this.key = key; this.of = o.look; this.r = recipe({ ...FACTIONS[nation], ...o, color: o.color ?? FACTIONS[nation].color, dark: o.dark ?? FACTIONS[nation].dark, nation }); }
    const R = this.r, skin = R.skin, k = PX * s, c = Math.cos(yaw), n = Math.sin(yaw), fat = R.stout ?? (R.arms ? 1.12 : 1), out = pose === 'lie' || o.loose; this.move(dt, o, k);
    const p = this.p, cr = Math.cos(this.spin), sr = Math.sin(this.spin), sink = sr * sr * 10.5 * this.low;
    // local: [forward, up, left] in battlefield units
    const W = ([px, py, pz]) => { const qy = py - 20, a = px * cr - qy * sr, h = px * sr + qy * cr + 20 - sink; return [x + (a * c - pz * n) * k, y + h * k, z + (-a * n - pz * c) * k]; };
    const turn = ([dx, dy, dz]) => { const a = dx * cr - dy * sr; return [a * c - dz * n, dx * sr + dy * cr, -a * n - dz * c]; }, dir = (o) => turn([p[o], p[o + 1], p[o + 2]]);
    const rod = (p, q, r, col) => b.rod(W(p), W(q), r * k, col), ball = (p, r, col, ry) => b.ball(W(p), r * k, col, ry ? ry * k : undefined), cone = (p, q, r, col) => b.cone(W(p), W(q), r * k, col), form = (kind, p, q, side, w, d, col) => b.form(kind, W(p), W(q), side, w * k, d * k, col);
    b.lined = !o.tiny;

    const legs = (h) => LEG.map((o, i) => { const hip = go([0, h, 0], p, HIPS, (i ? -3.7 : 3.7) * fat), knee = go(hip, p, o, THIGH), heel = go(knee, p, o + 3, SHIN); return [hip, knee, heel, go(heel, p, o + 6, 2.6)]; });
    // the lowest point of the body touches the ground, unless we're in the air
    let L = legs(0); const under = Math.min(...L.flatMap(([, knee, heel, toe]) => [knee[1] - 3.2, heel[1] - 2.7, toe[1] - 2.5])), h = -under + p[45] * (THIGH + SHIN) * (1 - this.air) + (STAND + under) * this.air;
    L = legs(h);
    const hip = [0, h, 0], waist = go(hip, p, LOW, 5), neck = go(waist, p, HIGH, 6), chest = go(neck, p, HIGH, -2.6), head = go(neck, p, HEAD, 8.4), pants = R.legs ?? skin, shoe = R.boots ?? skin, side = dir(SHOULDERS), hips = dir(HIPS);
    for (const [hip, knee, heel, toe] of L) { rod(hip, knee, 3.3 * fat, pants); ball(knee, 3.2, pants); rod(knee, heel, 3, R.boots ? shoe : pants); ball(heel, 3.05, shoe); ball(toe, 3, shoe, 2.6); }

    // the body, and what's worn over it
    const up = [neck[0] - hip[0], neck[1] - hip[1], neck[2] - hip[2]].map((v) => v / 11), S = [p[SHOULDERS], p[SHOULDERS + 1], p[SHOULDERS + 2]], F = [up[1] * S[2] - up[2] * S[1], up[2] * S[0] - up[0] * S[2], up[0] * S[1] - up[1] * S[0]];
    const at = (f, u, l = 0) => [hip[0] + F[0] * f + up[0] * u + S[0] * l, hip[1] + F[1] * f + up[1] * u + S[1] * l, hip[2] + F[2] * f + up[2] * u + S[2] * l], wide = (u, w, d, t, col) => form('rods', at(0, u), at(0, u + t), side, w * fat, d * fat, col);
    const sway = Math.max(-2.4, Math.min(2.4, (L[0][1][0] + L[1][1][0]) * .16)), hem = (u) => { const q = at(0, u); return [q[0] + sway, q[1], q[2]]; }, W2 = 8.6 * fat, D2 = 7.3 * fat, bare = R.wear === 'hide' || R.wear === 'kilt', metal = armor > 1 ? '#ffce6a' : armor || R.wear === 'plate' || R.wear === 'mail' ? '#c3cbdc' : null, long = { robe: -7.4, dress: -6.8, coat: -5.4 }[R.wear] ?? -2.4;
    form('trunks', at(0, -2), at(0, 12), side, W2, D2, bare ? skin : (R.wear === 'plate' && metal) || R.top);
    if (bare) { form('rags', hem(R.wear === 'kilt' ? -5.4 : -5), at(0, 5), hips, W2 * 1.16, D2 * 1.18, R.top); if (R.wear === 'hide') { form('tapers', at(5.6, 4, 3), at(4.6, 11, -5), side, 2.8, 1.4, R.top); form('tapers', at(-5.6, 4, 3), at(-4, 11, -5), side, 2.8, 1.4, R.top); if (R.spots) for (const [a, u] of [[-.9, 1], [-.1, -2], [.75, 1.6], [1.6, -1.4], [2.6, 1]]) ball(at(Math.cos(a) * D2 * 1.03, u, Math.sin(a) * W2 * 1.02), 1.2, R.spots); } }
    else if (R.wear !== 'plate') { form('tapers', at(0, 5), hem(long), hips, W2 * (long < -3 ? 1.24 : 1.1), D2 * (long < -3 ? 1.24 : 1.1), R.top); form('rods', hem(long), hem(long + 1.5), hips, W2 * (long < -3 ? 1.28 : 1.14), D2 * (long < -3 ? 1.28 : 1.14), R.wear === 'fur' ? '#e8dcc4' : R.trim); }
    else form('tapers', at(0, 4), hem(-3.4), hips, W2 * 1.12, D2 * 1.12, R.team);
    if (R.wear === 'apron') form('boxes', at(D2 * .62, -5), at(D2 * .55, 9), side, 9.5 * fat, 5.4, '#f6ead0');
    if (R.wear === 'coat') { form('boxes', at(D2 * .72, -4), at(D2 * .5, 10.4), side, 5, 4.4, '#fff8ea'); for (const u of [1, 4.4, 7.6]) ball(at(D2 * (1.06 - u * .022), u), .85, '#ffce4a'); }
    if (R.wear === 'mail' || (metal && R.wear !== 'plate')) form('trunks', at(0, 2.6), at(0, 12.3), side, W2 * 1.05, D2 * 1.07, armor > 1 ? '#ffce6a' : '#c3cbdc');
    if (R.wear === 'wraps') for (const u of [-1, 2, 5, 8]) form('rods', at(0, u), at(.6, u + 1), side, W2 * (1.03 - u * .024), D2 * (1.03 - u * .024), R.trim);
    if (R.wear !== 'dress' && R.wear !== 'hide') { wide(2.2, 9, 7.8, 2, R.wear === 'fur' ? R.trim : bare ? R.trim : '#6b4630'); form('boxes', at(D2 * .98, 2), at(D2 * .98, 4.4), side, 3.4, 1.8, '#dfe4ee'); }

    const hands = ARM.map((o, i) => {
      const sh = go(chest, p, SHOULDERS, (i ? -7 : 7) * fat), w = this.arms[i]; let elbow = go(sh, p, o, UPPER), hand = go(elbow, p, o + 3, FORE);
      if (w > .02 && this.want?.[i]) { const t = this.want[i](neck); [elbow, hand] = reach(sh, hand.map((v, j) => v + (t[j] - v) * w), UPPER, FORE, [-.35, -1, i ? -.8 : .8]); }
      const sleeve = bare ? skin : R.wear === 'plate' ? '#c3cbdc' : R.wear === 'mail' ? R.team : R.top, m = (t) => elbow.map((v, j) => v + (hand[j] - v) * t), full = R.wear === 'coat' || R.wear === 'robe' || R.wear === 'wraps';
      if (metal && !bare) ball(sh, 4.2, metal, 3.8); else ball(sh, 3.1, sleeve); rod(sh, elbow, 2.7, sleeve); ball(elbow, 2.7, sleeve); rod(elbow, hand, 2.6, full ? sleeve : skin); rod(m(.42), m(.78), 3.05, R.cuffs ?? (full ? R.trim : '#8a6244')); ball(hand, 3.25, skin);
      if (i) this.fore = [hand[0] - elbow[0], hand[1] - elbow[1], hand[2] - elbow[2]]; return hand;
    });
    this.hand = W(hands[1]);

    if (pose === 'sit') rod([-1, 0, 0], [-1, h - 3, 0], 6.5, '#8d6a4b'); // something to sit on
    if (o.door) this.door(b, W, k, yaw, o.up || pose === 'guard' ? hands[1] : null, at(-9, 5));
    else if (o.up && !R.arms) this.buckler(b, W, k, hands[1], 1.5); else if (pose === 'guard' && !R.arms && !['staff', 'holy', 'rifle', 'shotgun', 'rocket', 'bow', 'sword', 'axe', 'spear'].includes(weapon)) this.buckler(b, W, k, weapon === 'hammer' ? hands[0] : hands[1], weapon === 'hammer' ? 1.5 : 1);
    if (pose === 'hold') b.box(W([hands[0][0] + 1.5, hands[0][1] + 3, 0]), 12 * k, 14 * k, .03, '#fff4d2', yaw + Math.PI / 2, .3);
    if (R.arms) { if (pose !== 'lie') this.heavy(b, W, k, R.arms, hands[1]); }
    else if (weapon === 'grenade' && !this.act && !o.fired) { const g = hands[1]; ball([g[0], g[1] + 5, g[2]], 4.6, '#3f6fb5'); b.spark(W([g[0], g[1] + 9.6, g[2]]), 1.8 * k, '#9ff4ff'); }
    else if (BLADES.includes(weapon)) { if (pose !== 'lie' && !o.loose) this.heavy(b, W, k, weapon, hands[1]); if (weapon === 'hammer' && pose !== 'guard' && !o.up && pose !== 'lie') { const q = hands[0]; b.rod(W([q[0] - 1, q[1], q[2] + 2]), W([q[0] + .6, q[1], q[2] + 3.6]), 6 * k, '#c4ccdc'); b.rod(W([q[0] - .4, q[1], q[2] + 3]), W([q[0] + 1, q[1], q[2] + 4.4]), 4.4 * k, R.team); b.ball(W([q[0] + 1, q[1], q[2] + 4.6]), 1.8 * k, '#ffce4a'); } }
    else if (weapon && weapon !== 'kick' && weapon !== 'grenade' && !this.act && pose !== 'lie' && !o.loose) weapon === 'bow' ? this.bow(b, W, k, pose === 'guard' ? [hands[1][0] + 2, hands[1][1] - 7, 0] : neck, o, rod) : WANDS.includes(weapon) ? this.staff(b, W, k, hands[1], rod, o) : this.gun(b, W, k, weapon, pose === 'guard' ? [hands[1][0] + 2, hands[1][1] - 7, 0] : neck, o.fired, rod);

    // the head keeps level and looks where the body faces
    const tilt = Math.atan2(p[HEAD], p[HEAD + 1]) * .4 - (pose === 'aim' ? this.el * .25 : 0), ct = Math.cos(tilt), st = Math.sin(tilt), H = (a, u, l = 0) => [head[0] + a * ct + u * st, head[1] + u * ct - a * st, head[2] + l], wave = Math.sin(time * 7) * 1.6;
    this.face({ b, k, W, H, rod, ball, cone, R, o, time, out, wave, flat: turn([0, 0, 1]), fore: turn([ct, -st, 0]) });

    // around the neck, and down the back
    const back = at(-6.4, 10), trail = this.flow, chestAt = (u, l = 0) => at(D2 * (.98 - u * .035), u, l);
    if (R.neck === 'skull') { ball(chestAt(7.4), 2.5, '#f2ecd8'); for (const e of [-1, 1]) b.spark(W(chestAt(7.7, e).map((v, i) => v + F[i] * 1.9)), .7 * k, OUTLINE); }
    else if (R.neck === 'bone') { rod(chestAt(7, -3), chestAt(7, 3), .9, '#f2ecd8'); for (const e of [-3.2, 3.2]) for (const q of [-.7, .7]) ball(chestAt(7 + q, e), 1.1, '#f2ecd8'); }
    else if (R.neck === 'beads' || R.neck === 'collar') { const wide = R.neck === 'collar'; for (let i = -3; i <= 3; i++) ball(at(D2 * .86 * Math.cos(i * .36), 9.4 + i * i * .16 - (wide ? .6 : 0), W2 * .8 * Math.sin(i * .36)), wide ? 1.7 : 1.05, i % 2 ? '#ffce4a' : '#3f9fd6'); }
    if (R.medal || R.neck === 'medal') { ball(chestAt(6.4, R.neck === 'medal' ? 0 : 3), 1.7, '#ffce4a'); rod(chestAt(7.6, R.neck === 'medal' ? 0 : 3), chestAt(9.8, R.neck === 'medal' ? 0 : 3), .8, '#d8493f'); }
    if (R.cape) b.taper(W(at(-5.6, 11)), W([back[0] - 5 - trail * 11 + wave * .8, Math.max(1.6, back[1] - 18 + trail * 7), back[2] + wave * .5]), side, 11 * k, 2 * k, R.team);
    else if (R.neck === 'scarf') { form('rods', at(0, 10.2), at(0, 12.4), side, 6.6, 6, R.team); let q = back; for (let i = 1; i <= 3; i++) { const r = [q[0] - 2.4 - trail * 2.6, q[1] - 3 + trail * 2.6 + Math.sin(time * 9 - i * 1.3) * (.4 + trail), q[2] + Math.sin(time * 5 - i) * .5]; rod(q, r, 2 - i * .3, R.team); q = r; } }
    if (weapon && ![...WANDS, ...BLADES].includes(weapon) && !R.arms && !R.cape) { rod(at(-7.6, 2, 3), at(-7.6, 11, -3), 2.2, '#8d6a4b'); for (const e of [-1, 1]) cone(at(-7.8 + e, 11, -3 + e), at(-8.2 + e, 15, -4 + e), 1.1, '#8ff0ff'); } // quiver
    b.lined = false;
  }

  /** Eyes, brows, nose, beard, hair and hat. H gives a point on the head as [forward, up, left] of its middle. */
  face({ b, k, W, H, rod, ball, cone, R, o, time, out, wave, flat, fore }) {
    const both = [-1, 1], hair = R.hair, form = (kind, p, q, w, d, col, side = flat) => b.form(kind, W(p), W(q), side, w * k, d * k, col), covered = ['helm', 'plume', 'horns', 'hood', 'nemes', 'pharaoh', 'turban', 'cap', 'fur', 'bonnet'].includes(R.hat), blink = !out && ((time * .23) % 1) > .97;
    ball(H(0, 0), HR, R.skin);
    if (o.tiny) { ball(H(-1.6, 1.8), HR + .4, covered ? R.top : hair); return; }
    // ears
    if (R.ears === 'long') for (const e of both) { form('horns', H(-.6, .6, e * 8), H(-1.6, 4.4, e * 18.5), 2.6, 3.4, R.skin, W(H(-1, 1)).map((v, i) => v - W(H(0, 0))[i])); if (R.rings) form('rods', H(-1.2, -1.6, e * 11.6), H(-.6, -1.6, e * 11.6), 2, 2, '#ffb13a'); }
    else if (R.ears === 'bolt') for (const e of both) { rod(H(-.6, 0, e * 9.4), H(-.6, 0, e * 12.6), 2.6, R.trim); }
    else for (const e of both) ball(H(-.8, -.6, e * 10.1), 2.5, R.skin);
    // eyes: whites with a pupil, blank when knocked out, a glow for things that aren't alive
    for (const e of both) {
      if (R.patch && e > 0) { ball(H(8.4, 1.2, e * 4), 2.9, '#2b2736'); continue; }
      if (blink) { rod(H(9.9, .8, e * 2.2), H(8.8, .8, e * 5.8), .5, OUTLINE); continue; }
      if (R.eyes) { ball(H(8.2, 1, e * 3.9), 2.5, '#2b2736'); b.spark(W(H(10, 1, e * 4.1)), 1.35 * k, R.eyes); continue; }
      const big = out ? 3.1 : R.lids === 'wide' ? 3.05 : R.iris ? 2.75 : 2.55; ball(H(8, 1, e * 3.9), big, '#fffdf6'); if (!out) { if (R.iris) { b.spark(W(H(9.75, .8, e * 3.8)), (R.lids === 'wide' ? 1.95 : 1.6) * k, R.iris); b.spark(W(H(10.75, .8, e * 3.8)), 1 * k, '#2a1d1a'); b.spark(W(H(11.6, 1.5, e * 3.4)), .42 * k, '#ffffff'); } else { b.spark(W(H(10.15, .8, e * 3.8)), 1.12 * k, '#2a1d1a'); b.spark(W(H(11, 1.4, e * 3.5)), .36 * k, '#ffffff'); }
        if (R.lids === 'sleepy') ball(H(8.7, 2.9, e * 3.9), 2.6, shade(R.skin, -.1), 1.5); if (R.lids === 'lash') for (const q of [0, 1]) rod(H(9.6 - q * .7, 2.7 - q * .3, e * (5.2 + q)), H(9.9 - q * .8, 3.9 - q * .7, e * (6.6 + q * 1.3)), .42, OUTLINE); }
    }
    if (R.glasses) { for (const e of both) form('rods', H(10, 1, e * 4.1), H(10.6, 1, e * 4.1), 3.5, 3.5, '#d9a441'), ball(H(9.6, 1, e * 4.1), 2.7, '#e6f6ff'), b.spark(W(H(12, .8, e * 4)), 1.05 * k, '#2a1d1a'); }
    // brows set the mood: [inner height, outer height]
    const [bi, bo] = out ? [6, 5.4] : { cross: [3.5, 5.7], sad: [6.2, 4.2], up: [6.4, 6], flat: [4.8, 4.8] }[R.brow] ?? [4.8, 4.8], talk = o.pose === 'talk' ? Math.sin(time * 11) * .35 : 0, brow = R.cut === 'bald' && R.beard === 'none' && R.eyes ? null : R.kind === 'goblin' ? '#4f7f22' : hair;
    if (brow) for (const e of both) rod(H(9.7, bi + talk, e * 1.5), H(8, bo + talk, e * 6.4), 1.15, brow);
    if (R.nose !== null) ball(H(10.4, -1.7), R.nose ? 2.2 : 1.75, R.nose ?? R.skin, 1.5);
    if (R.freckles) for (const e of both) for (const q of [0, 1]) b.spark(W(H(9.3 - q * .8, -2.4 - q * .5, e * (4.4 + q * 1.6))), .42 * k, '#c4714a');
    if (R.scar) { rod(H(9.4, 4.6, 5.4), H(9.1, -3, 3.4), .4, '#c2705a'); }
    // mouth
    const open = out ? 1.5 : o.pose === 'talk' ? .5 + Math.abs(Math.sin(time * 10)) * 1.1 : o.pose === 'cheer' ? 1.5 : 0, low = R.beard === 'full' || R.beard === 'long' ? 1.6 : 0;
    // beard first, then the mouth sits on top of it
    if (R.beard === 'full' || R.beard === 'long') {
      ball(H(2.8, -5.4), 7.6, hair); for (const e of both) ball(H(1.2, -3.4, e * 6), 4.4, hair); const l = R.beard === 'long' ? 9 : 3.6;
      form('cones', H(4.6, -8), H(5, -13.4 - l), 6.4, 4.6, hair); for (const e of both) cone(H(4, -8, e * 3.6), H(4.6, -13.6 - l * .4, e * 4.6), 3, hair);
      for (const e of both) { form('horns', H(10.6, -3.8, e * .8), H(9.6, -4.4, e * 7.4), 1.5, 1.8, hair, W(H(0, -1)).map((v, i) => v - W(H(0, 0))[i])); }
    } else if (R.beard === 'point') { form('cones', H(7, -6.4), H(8.6, -14.5), 3.4, 2.4, hair); for (const e of both) rod(H(10.4, -4, e * .5), H(9, -4.8, e * 4.4), .9, hair); }
    else if (R.beard === 'stubble') for (const e of both) form('horns', H(10.4, -3.7, e * .6), H(9.6, -3.4, e * 6.4), 1.4, 1.6, hair, W(H(0, 1)).map((v, i) => v - W(H(0, 0))[i]));
    if (open) ball(H(9.1 + low * .5, -5 - low * .7), 1.5 + open * .5, '#6b1f2a', open + .4); else if (!low) rod(H(9.6, -5.1, -1.9), H(9.6, -5.1 + (R.brow === 'cross' ? -.2 : .2), 1.9), .45, OUTLINE);
    if (R.tusks) for (const e of both) cone(H(9.1, -5.6, e * 3), H(10.2, -2.6, e * 3.3), 1.1, '#fff4d2');
    if (R.kind === 'goblin') for (const [a, u, l] of [[7, 6, 3.4], [3, 9, -3], [-2, 4, 9.2], [5, -1, -8.8]]) ball(H(a, u, l), 1.05, '#a4d64f');

    // hair
    const cap = (r = HR + (covered ? .1 : .75)) => ball(H(-2, 1.9), r, hair), tuft = (list, r) => { for (const [a, u, l, x, y, z] of list) cone(H(a, u, l), H(x, y, z), r, hair); };
    if (R.cut !== 'bald' && R.cut !== 'mohawk') cap();
    if (R.cut === 'messy' && !covered) { for (let i = 0; i < 11; i++) { const a = i * 2.4, u = 4.4 + (i % 4) * 1.7, r = Math.sqrt(Math.max(0, 118 - u * u)); tuft([[-2 + Math.cos(a) * r * .72, u + .6, Math.sin(a) * r * .72, -3.4 + Math.cos(a) * r * 1.18, u + 5, Math.sin(a) * r * 1.18]], 3.7); } tuft([[5, 7.4, 3, 9.6, 5.4, 4.6], [5.4, 7.8, -1, 10.4, 6, -1.6], [4.6, 7.4, -4.4, 8.6, 4.8, -6.2]], 2.8); }
    if (R.cut === 'short' && !covered) tuft([[4.6, 7.6, 2.4, 9.6, 6.6, 4.6], [5, 8, -1.6, 10.2, 7.6, -1], [4.2, 7.6, -5, 8.6, 6, -6]], 2.8);
    if (R.cut === 'long' || R.kind === 'viking') { ball(H(-4, -4.4), 9.2, hair); for (const e of both) form('cones', H(-1.4, -2, e * 7.4), H(-1.6, -13.6, e * 8.2), 3.6, 4.4, hair); }
    if (R.cut === 'bob') { form('rods', H(-2.6, -8.4), H(-2, 3), 11.4, 9.4, hair); form('boxes', H(8.2, 5), H(6.4, 8.6), 14, 4.4, hair); }
    if (R.cut === 'bun') { if (!covered) { ball(H(-5.4, 12), 4.6, hair); form('rods', H(-4.6, 9), H(-4.8, 10.4), 3.8, 3.8, R.trim ?? '#ffce4a'); } tuft([[3.6, 8, 3.6, 8.2, 4.4, 7.4], [3.6, 8, -3.6, 8.2, 4.4, -7.4]], 3); }
    if (R.cut === 'pony') { let q = H(-10, 5); for (let i = 1; i <= 4; i++) { const r = H(-10 - i * 2.4 - this.flow * i, 5.4 - i * i * .9 + this.flow * i, Math.sin(time * 6 - i) * (.3 + this.flow)); rod(q, r, 3.4 - i * .55, hair); ball(r, 3.4 - i * .55, hair); q = r; } tuft([[4.6, 7.8, 2, 9.4, 5, 5.6], [4.6, 7.8, -2, 9.4, 5, -5.6]], 2.8); }
    if (R.cut === 'braids') { for (const e of both) { for (let i = 0; i < 4; i++) ball(H(1.4 + i * .5, -3.6 - i * 3.2, e * (9.6 - i * .2)), 2.7 - i * .25, hair); ball(H(3.2, -15.4, e * 8.9), 1.6, R.trim ?? R.team); } if (!covered) tuft([[4.6, 7.8, 2, 8.6, 4.6, 6.6], [4.6, 7.8, -2, 8.6, 4.6, -6.6]], 2.8); }
    if (R.cut === 'mohawk' && !covered) for (let i = 0; i < 7; i++) { const a = .62 + i * .33, q = Math.cos(a), n = Math.sin(a); form('tapers', H(q * 9.4, n * 9.4), H(q * 15.4, n * 15.6), 2.5, 3.2, hair); }

    // hats
    const steel = '#9aa6bb', band = (lo, hi, r, col, a = -.5) => form('rods', H(a, lo), H(a, hi), r, r, col);
    const /* a dome's shape starts at the middle */ domed = (u, h, r, col, a = -.6) => { const s = H(a, u - h * .5), t = H(a, u + h * .5); form('domes', s, t, r, r, col); };
    if (R.hat === 'helm' || R.hat === 'plume') {
      domed(2.6, 10, 11.9, steel); band(2, 4.4, 12.2, '#6d788e'); for (const [q, w] of [[9.6, 1], [6, 1], [1, 1], [-5, 1]]) { const u = 2.6 + Math.sqrt(Math.max(0, 1 - ((q + .6) / 11.9) ** 2)) * 10; ball(H(q, u), 1.5 * w, R.team); }
      form('boxes', H(11.2, -2.4), H(11.4, 4.4), 2.4, 1.4, '#6d788e'); if (R.hat === 'plume') for (let i = 0; i < 5; i++) ball(H(1 - i * 3.4, 15.4 - i * i * .55 + wave * i * .14), 4 - i * .35, R.team); else cone(H(-.6, 12.4), H(-.6, 18), 1.8, '#ffce4a');
    } else if (R.hat === 'horns' || R.hat === 'horncrown') {
      if (R.hat === 'horns') { domed(2.6, 10.4, 12, steel); form('boxes', H(11, 3), H(4, 12.6), 3.4, 1.6, '#6d788e'); for (const [a, u] of [[10.9, 5.4], [8.6, 9], [4.6, 12]]) ball(H(a, u), .8, '#dfe4ee'); } band(2, 4.6, 12.3, R.hat === 'horns' ? '#6d788e' : '#ffce4a');
      for (const e of both) { rod(H(-.6, 6, e * 9.4), H(-.6, 6.6, e * 12.4), 3.1, '#8a6244'); form('horns', H(-.6, 5.6, e * 11.4), H(-.6, 11.4, e * 19), 3.7, 3.2, '#f0e4c0', W(H(0, 1)).map((v, i) => v - W(H(0, 0))[i])); }
    } else if (R.hat === 'crown') { band(5.6, 9, 9.9, '#ffce4a'); for (let i = 0; i < 7; i++) { const q = i / 7 * 6.283; cone(H(-.5 + Math.cos(q) * 8.6, 8.8, Math.sin(q) * 8.6), H(-.5 + Math.cos(q) * 9.8, 14.6, Math.sin(q) * 9.8), 2.5, '#ffce4a'); } ball(H(9.6, 7.4), 1.7, '#e2544a'); }
    else if (R.hat === 'pharaoh' || R.hat === 'nemes') { // striped headcloth, and for a queen the tall crown on top
      const gold = '#ffce4a', blue = '#3f6fd6'; domed(3.4, 8.6, 12, R.hat === 'pharaoh' ? gold : R.trim ?? gold); band(3, 5.2, 12.2, blue); for (const e of both) { form('tapers', H(-1, 3, e * 9.8), H(1.4, -13, e * 10.6), 3, 4.4, gold); for (let i = 0; i < 3; i++) form('rods', H(-.4 + i * .6, -1 - i * 4, e * 10), H(-.2 + i * .6, -2.6 - i * 4, e * 10.2), 3.2, 4.4, blue); }
      if (R.hat === 'pharaoh') { form('tapers', H(-1.6, 9), H(-4.4, 21), 7, 7, gold); ball(H(-4.6, 21), 6.9, '#e2544a'); cone(H(10.6, 5), H(12.4, 12), 1.8, gold); } }
    else if (R.hat === 'wizard') { form('rods', H(0, 4.6), H(0, 6), 17, 17, R.trim); form('cones', H(-.4, 5.6), H(-5.4, 28), 10.6, 10.6, R.top); band(6, 8.4, 10.2, '#ffce4a', -.6); ball(H(9.6, 7.4), 1.5, '#8ff0ff'); }
    else if (R.hat === 'straw') { form('rods', H(-.2, 4.8), H(-.4, 6), 17, 17, '#e8c46a'); domed(5.4, 7.6, 10.2, '#e8c46a'); band(6, 8, 10.4, R.team); }
    else if (R.hat === 'hood') { ball(H(-3, 2), HR + 1.6, R.trim); form('cones', H(-5, 6), H(-14, 14), 8.4, 8.4, R.trim); for (const e of both) form('cones', H(-1, -3, e * 7.8), H(1, -13, e * 8), 4.4, 4.6, R.trim); }
    else if (R.hat === 'cap') { domed(4, 8.4, 11.7, R.team, -1.4); form('tapers', H(-1, 6), H(.6, 3.6), 13.4, 13.6, R.trim ?? '#5546d6'); form('horns', H(-3, 9, 8), H(-13, 15, 9.4), 1.8, .7, '#fff4e0', W(H(0, 1)).map((v, i) => v - W(H(0, 0))[i])); }
    else if (R.hat === 'tricorn') { const dark = '#3b3350'; domed(5, 7, 10.6, dark); form('rods', H(-.4, 4.4), H(-.4, 5.8), 14, 14, dark); for (const a of [2.1, -2.1, 0]) { const q = Math.cos(a), n = Math.sin(a), side = [-n, 0, q]; if (a) form('boxes', H(q * 9.5 + side[0] * 0, 5, n * 9.5), H(q * 12.6, 12, n * 12.6), 21, 1.6, dark, W(H(side[0], 0, side[2])).map((v, i) => v - W(H(0, 0))[i])); } form('cones', H(8, 5), H(18.6, 7), 8.4, 2, dark); ball(H(3.4, 9.6, -11.2), 2, '#ffce4a'); ball(H(3.4, 9.6, 11.2), 2, '#ffce4a'); }
    else if (R.hat === 'bonnet') { domed(2.4, 11, 12.2, '#fffaf0', -1.8); for (let i = 0; i < 11; i++) { const a = -.2 + i * .354; ball(H(3.6, 1.8 + Math.sin(a) * 11.4, Math.cos(a) * 11.6), 2.3, '#fffaf0'); } }
    else if (R.hat === 'turban') { ball(H(-1, 7), 11.6, R.trim ?? '#fff4e0', 7.4); form('rods', H(-.6, 3.4), H(-.6, 5.4), 11.9, 11.9, R.team); ball(H(9.8, 8.4), 1.9, '#e2544a'); form('horns', H(9, 10), H(7, 18), 1.6, .8, '#fff4e0'); }
    else if (R.hat === 'fur') { domed(5, 8, 11.4, R.top); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; ball(H(-.6 + Math.cos(a) * 11, 4.8, Math.sin(a) * 11), 3.2, '#e8dcc4'); } }
    else if (R.hat === 'goggles') { band(5, 7.4, 11.4, '#5d4330'); for (const e of both) { form('rods', H(9, 7, e * 3.8), H(11.6, 7.4, e * 4), 3.2, 3.2, '#d9a441'); b.spark(W(H(11.8, 7.5, e * 4)), 2.2 * k, '#8ff0ff'); } }
    else if (R.hat === 'mask') { band(-.6, 3, 10.9, '#3f4658', .1); for (const e of both) { ball(H(9.2, 1, e * 3.9), 2, '#fffdf6'); b.spark(W(H(11, .9, e * 3.8)), 1 * k, '#2a1d1a'); } rod(H(-9.4, 1), H(-15, -1.6 + wave * .3), 1.4, '#3f4658'); }
    else if (R.hat === 'bandana') { domed(4.2, 7.6, 11.6, R.team); band(3.6, 5.4, 11.7, R.trim); ball(H(-11.4, 4), 2.2, R.team); }
    else if (R.hat === 'nest') { form('rods', H(-1.4, 11), H(-1.5, 14), 6.6, 6.6, '#b98a5c'); form('rods', H(-1.4, 13.4), H(-1.5, 14.6), 7.4, 7.4, '#d8ab6a'); const n = Math.sin(time * 1.7) * .5; ball(H(-1.4, 16.4), 3.8, '#d9a441'); ball(H(1 + n, 19), 2.5, '#e8bd62'); cone(H(2.6 + n, 19), H(5.4 + n, 18.7), 1.1, '#6b5140'); b.spark(W(H(2.6 + n, 19.8, -1.4)), .8 * k, '#8ff0ff'); } // a brass bird has moved in
    else if (R.hat === 'cog') { form('rods', H(-.4, 9.4), H(-.4, 12), 6, 6, '#6b4a1a'); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + time * .6; ball(H(-.4 + Math.cos(a) * 6.6, 10.7, Math.sin(a) * 6.6), 1.6, '#8a5f1c'); } b.spark(W(H(-.4, 14)), (1.6 + Math.sin(time * 4) * .3) * k, '#8ff0ff'); }
    else if (R.hat === 'band') { band(4.2, 6.6, 11.5, R.team, -1); rod(H(-11.6, 5), H(-17, 2 + wave * .5), 1.3, R.team); rod(H(-11.6, 5), H(-16, .4 + wave * .3, 1.6), 1.2, R.team); }
  }

  /** An axe, a mace or a club. It follows the arm through a swing. */
  /** For anybody with nothing long enough to hide behind: a small round shield, strapped on. */
  buckler(b, W, k, hand, big = 1) {
    const at = (d, up = 0, side = 0) => W([hand[0] + 2.5 + d, hand[1] + up, hand[2] + side]); b.rod(at(0), at(2), 8.6 * big * k, '#8b95a8'); b.rod(at(1.4), at(2.6), 7 * big * k, '#a8713f'); b.ball(at(3), 2.6 * k, '#ffce4a');
  }
  /** The front door of the long house, with handles on. In front of him if somebody is about to hit it, and on his back if not. */
  door(b, W, k, yaw, hand, back) {
    const [x, y, z] = hand ? [hand[0] + 4, hand[1] - 2, 0] : back, on = hand ? 1 : -1, face = yaw + Math.PI / 2, box = (fwd, up, side, w, h2, col) => b.box(W([x + fwd * on, y + up, z + side]), w * k, h2 * k, 1.6 * k, col, face, .3);
    box(0, 0, 0, 21, 35, '#a8713f'); for (const s of [-5.2, 0, 5.2]) box(.5, 0, s, .8, 34, '#7d5230'); for (const u of [-11, 11]) box(1.2, u, 0, 21, 3, '#6b4630'); b.ball(W([x + 2.6 * on, y - 1, z + 7]), 1.5 * k, '#ffce4a'); box(1.3, 4.4, 0, 8, 1.8, '#3f4658');
  }
  heavy(b, W, k, kind, hand) {
    const f = this.fore, swing = this.act ? 1 : 0, d = [f[0] * swing + 2.6 * (1 - swing), f[1] * swing + 6.4 * (1 - swing), f[2] * swing * .6 - 3.4 * (1 - swing)], n = Math.hypot(...d) || 1, u = d.map((v) => v / n), at = (l, fwd = 0, side = 0) => [hand[0] + u[0] * l + u[1] * fwd, hand[1] + u[1] * l - u[0] * fwd, hand[2] + u[2] * l + side], rod = (p, q, r, c) => b.rod(W(p), W(q), r * k, c), cone = (p, q, r, c) => b.cone(W(p), W(q), r * k, c);
    if (kind === 'sword') { rod(at(-5), at(2), 1.1, '#6b4630'); b.ball(W(at(-6)), 1.7 * k, '#ffce4a'); rod(at(3, -4.4), at(3, 4.4), 1.1, '#d9a441'); const a = W(at(3.5)), z = W(at(25)), s = W(at(17, 1)), t = W(at(17)); b.taper(a, z, [s[0] - t[0], s[1] - t[1], s[2] - t[2]], 4.4 * k, 1.2 * k, '#dfe6f2'); rod(at(5), at(20), .5, '#ffffff'); return; }
    if (kind === 'spear') { rod(at(-16), at(25), 1, '#8d5f3b'); cone(at(24), at(34), 2.4, '#dfe6f2'); for (const q of [21, 23]) rod(at(q, -1.2), at(q, 1.2), 1.4, '#d8493f'); return; }
    if (kind === 'hammer') { rod(at(-6), at(17), 1.4, '#6b4630'); rod(at(18, -6), at(18, 6.5), 4.4, '#8b95a8'); for (const q of [-6.4, 6.4]) rod(at(18, q), at(18, q + Math.sign(q)), 5, '#ffce4a'); b.spark(W(at(18, 0, 0)), 2.4 * k, '#ffe89a'); return; }
    if (kind === 'axe') { rod(at(-7), at(22), 1.5, '#8d5f3b'); const a = W(at(16, 1)), z = W(at(16, 11)), s = W(at(17)), t = W(at(16)); b.taper(a, z, [s[0] - t[0], s[1] - t[1], s[2] - t[2]], 9 * k, 1.5 * k, '#c4ccdc'); cone(at(16, -1), at(16, -7), 2.2, '#8b95a8'); }
    else if (kind === 'mace') { rod(at(-7), at(15), 1.4, '#8b95a8'); b.ball(W(at(19)), 6 * k, '#6d788e'); for (let i = 0; i < 12; i++) { const y = 1 - (i + .5) / 6, r = Math.sqrt(1 - y * y), q = i * 2.4; cone(at(19 + y * 5, Math.cos(q) * r * 5, Math.sin(q) * r * 5), at(19 + y * 9, Math.cos(q) * r * 9, Math.sin(q) * r * 9), 1.5, '#c4ccdc'); } }
    else { cone(at(24), at(-14), 5.4, '#7d5230'); b.ball(W(at(24)), 5.4 * k, '#8d5f3b'); for (let i = 0; i < 7; i++) { const q = i * 2.4, l = 12 + i * 2; cone(at(l, Math.cos(q) * 3.6, Math.sin(q) * 3.6), at(l + .5, Math.cos(q) * 8, Math.sin(q) * 8), 1.2, '#efe2c4'); } }
  }

  /** A mage's staff: the crystal points where the spell will go. */
  staff(b, W, k, hand, rod, o) {
    const c = Math.cos(this.el), n = Math.sin(this.el), at = (d, up = 0) => [hand[0] + c * d - n * up, hand[1] + n * d + c * up, hand[2]], big = 2.2 + (o.charge ?? 0) * 2.6 + Math.sin(o.time * 5) * .25;
    rod(at(-13), at(15), .95, '#8d5f3b'); const holy = o.weapon === 'holy'; if (holy) for (let i = 0; i < 9; i++) { const q = i * .698, r = (i + 1) * .698; rod(at(19.5 + Math.cos(q) * 4.6, Math.sin(q) * 4.6), at(19.5 + Math.cos(r) * 4.6, Math.sin(r) * 4.6), .8, '#ffce4a'); } else for (const s of [-1, 1]) rod(at(14), at(19, s * 3), .7, '#ffce4a'); b.spark(W(at(19.5)), big * k, holy ? '#ffe89a' : '#8ff0ff'); b.spark(W(at(19.5)), big * .55 * k, '#ffffff');
  }

  /** A longbow: held out in front, and the other hand draws the string. */
  bow(b, W, k, neck, o, rod) {
    const C = Math.cos(this.el), S = Math.sin(this.el), at = (d, up = 0) => [neck[0] + 1 + C * d - S * up, neck[1] - 3 + S * d + C * up, -.8], pts = [-15, -10.5, -5, 0, 5, 10.5, 15].map((u) => at(14 - (u / 15) ** 2 * 6, u)), nock = at(o.fired ? 8 : o.pose === 'aim' ? 1.5 : 7.4, 0);
    for (let i = 1; i < 7; i++) rod(pts[i - 1], pts[i], i === 3 || i === 4 ? 1.3 : .95, i === 3 || i === 4 ? '#6b4630' : '#b98a4c'); rod(pts[0], nock, .3, '#fff4d2'); rod(pts[6], nock, .3, '#fff4d2');
    if (!o.fired && o.pose === 'aim') { rod(nock, at(19), .5, '#fff4d2'); b.spark(W(at(20)), 1.5 * k, '#8ff0ff'); }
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
