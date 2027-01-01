// Batch: every small shape in a scene shares a few instanced meshes. Figure: one person, drawn by folk.js onto a card of their own that stands in the scene.
// Who wears what is in wardrobe.js.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { FACTIONS } from '../data.js';
import { HOLD, MOVES, PROUD, READY, REST, windfolk, pose as still, speak } from './folk.js';
import { folk, recipe } from './wardrobe.js';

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
    this.all = [...Object.values(this.plain), ...Object.values(this.inked), this.sparks, this.beams]; this.lined = false; this.scene = scene; this.cards = new Map(); this.tick = 0; this.tint = null;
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
  /** The card a figure is drawn on in this scene. */
  card(who) { let q = this.cards.get(who); if (!q) this.cards.set(who, q = new Card(this.scene, this.cards.size)); q.seen = this.tick; q.mesh.visible = true; return q; }
  flush() { for (const p of this.all) p.flush(); for (const [who, q] of this.cards) if (q.seen !== this.tick) { q.mesh.visible = false; if (this.tick - q.seen > 240) { q.dispose(); this.cards.delete(who); } } this.tick++; }
  dispose() { for (const q of this.cards.values()) q.dispose(); this.cards.clear(); }
}

/** A flat picture standing up in the scene, drawn as finely as it's seen. */
const SHEET = new THREE.PlaneGeometry(1, 1), FINE = [.5, .75, 1, 1.5, 2, 3, 4, 6], SIZE = new THREE.Vector2();
class Card {
  constructor(scene, n) {
    this.canvas = document.createElement('canvas'); this.g = this.canvas.getContext('2d'); this.scene = scene; this.n = n; this.fine = 0; this.want = 1.5; this.next = 0; this.shown = 2;
    this.mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: .02, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true }); this.mesh = new THREE.Mesh(SHEET, this.mat); this.mesh.renderOrder = 1; scene.add(this.mesh);
    this.mesh.onBeforeRender = (gl, s, cam) => { gl.getDrawingBufferSize(SIZE); this.shown = 2; this.want = this.unit * cam.projectionMatrix.elements[5] * SIZE.y / 2 / Math.max(1, -P.copy(this.mesh.position).applyMatrix4(cam.matrixWorldInverse).z); }; // dots of screen for one step of the drawing
  }
  /** Gets the sheet ready: w by h drawing steps, unit: how big one is in the world. */
  size(w, h, unit) {
    this.unit = unit; const f = FINE.find((q) => q >= this.want * .92) ?? 6; if (f === this.fine && w === this.w && h === this.h) return false; this.fine = f; this.w = w; this.h = h; this.canvas.width = Math.ceil(w * f); this.canvas.height = Math.ceil(h * f);
    this.mat.map?.dispose(); this.mat.map = new THREE.CanvasTexture(this.canvas); this.mat.map.colorSpace = THREE.SRGBColorSpace; this.mat.map.generateMipmaps = false; this.mat.map.minFilter = THREE.LinearFilter; this.mat.needsUpdate = true; return true;
  }
  dispose() { this.scene.remove(this.mesh); this.mat.map?.dispose(); this.mat.dispose(); }
}

const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
export const STEP = PX * .53; // one step of the drawing, in the world
const THINGS = { staff: 'staff', holy: 'bell', sword: 'sword', axe: 'axe', spear: 'spear', hammer: 'hammer', bow: 'bow', rifle: 'gun', shotgun: 'gun', rocket: 'tube', grenade: 'bomb', club: 'club', mace: 'mace' }, HOW = { sword: 'swing', axe: 'slam', club: 'slam', mace: 'swing', spear: 'thrust', hammer: 'slam', staff: 'thrust', bell: 'thrust', bow: 'shoot', gun: 'jab', tube: 'jab', bomb: 'throw', rod: 'jab', trowel: 'swing', shears: 'thrust' };
const PUNCH = { len: .5, hit: .1, T: [[0, READY], [.07, { ...READY, hx: -2, ln: -.1, ax: -.2, ay: .4, brow: .8 }], [.1, { hx: 6, hy: 3, ln: .3, ax: .98, ay: .1, bx: -.3, by: .5, fx: .6, gx: -.56, gr: .4, brow: 1, mouth: 1 }, 'snap'], [.22, { hx: 6, hy: 3, ln: .3, ax: .96, ay: .12, bx: -.3, by: .5, fx: .6, gx: -.56, gr: .4, brow: 1, mouth: 1 }], [.5, READY]] };
const THROW = { len: .6, hit: .2, T: [[0, READY], [.14, { hx: -3, ln: -.26, ax: -.7, ay: -.6, bx: .7, by: .1, fx: .3, gx: -.5, wp: -.6, brow: .8 }], [.2, { hx: 6, hy: 3, ln: .36, ax: .9, ay: .1, bx: -.5, by: .4, fx: .7, gx: -.6, gr: .5, wp: .8, brow: 1, mouth: 1 }, 'snap'], [.6, READY]] };
const JAB = { len: .4, hit: .05, T: [[0, { ...READY, ax: .74, ay: .3, bx: .9, by: .26, wp: 0 }], [.05, { ...READY, hx: -2, ln: -.08, ax: .56, ay: .26, bx: .74, by: .2, wp: -.12, brow: 1 }, 'snap'], [.4, { ...READY, ax: .74, ay: .3, bx: .9, by: .26, wp: 0 }]] };
Object.assign(MOVES, { punch: PUNCH, throw: THROW, jab: JAB });
/** Moves made with both hands on it, if it's the sort of thing that wants two. */
const GRASP = new Set(['swing', 'backhand', 'haul', 'finish', 'chop', 'slam', 'thrust', 'rise', 'dive', 'stomp', 'plant', 'cast']);
let babble = null;

/**
 * One person who remembers how they were standing, so every change of movement is blended.
 * draw(batch, dt, …) puts their feet at x, y, z. yaw 0 faces right (+x), PI faces left; facing the viewer keeps whichever way they faced last.
 * speed: world units a second along the ground. vy: battlefield units a second, up. push: -1 knocked backwards, 1 forwards.
 * gaze: [x, y] from -1 to 1, somewhere to look.
 * pose: idle proud talk walk kneel sit cheer point sad wave hold lie aim guard fall spit shake. sit needs something under it: the seat is part of the room. say: the words being said, for the mouth. who: a name from wardrobe.js, or look: a recipe of its own.
 */
export class Figure {
  constructor() { this.p = { ...REST }; this.phase = Math.random(); this.dir = 1; this.flip = 1; this.act = null; this.at = 0; this.spin = 0; this.land = 9; this.lag = 0; this.wind = 0; this.combo = 0; this.el = 0; this.late = 0; }

  /** Works out how the body should be standing now, and eases it there. */
  move(dt, o, held, unit) {
    const { pose = 'idle', time = 0, speed = 0, air, vy = 0, loose } = o, fast = speed / unit, tricky = !!o.trick && air && o.step > .09 && o.step < .49 && !this.act && !loose && o.climb == null && !(o.charge > 0), ease = (n, to, r) => n + (to - n) * (1 - Math.exp(-dt * r)); let T, rate = 16;
    const kind = MOVES[o.prep] ? o.prep : HOW[held] ?? 'punch', M = MOVES[kind], wind = o.charge > 0 && o.charge < 1;
    if (o.fired && !this.fired) { const again = this.act && this.at < this.move1.len; this.combo = again ? this.combo + 1 : 0; this.act = MOVES[o.how] ? o.how : kind === 'swing' ? ['swing', 'backhand', 'finish'][this.combo % 3] : kind; this.move1 = MOVES[this.act]; this.at = this.move1.hit - (this.move1.lead ?? .035); const S0 = still(this.act, this.at, held); if (S0.fl > .5) for (const q of ['fl', 'sw', 's0', 'pt', 'ps', 'tw', 'ax', 'ay']) this.p[q] = S0[q]; } this.fired = o.fired; // the hit lands the moment you press, so the strike starts just before it. how: a move to use instead of the weapon's own
    if (o.hit && !this.hurt && !loose && pose !== 'lie') { this.act = pose === 'guard' || o.up ? 'block' : 'hurt'; this.move1 = MOVES[this.act]; this.at = this.act === 'block' ? .5 : .02; } this.hurt = o.hit;
    if (this.act && pose === 'guard' && this.act !== 'block') this.act = null; if (this.act && fast > 60 && this.act !== 'hurt' && this.at > this.move1.hit + .16) this.act = null;
    if (loose || pose === 'fall') { const w = time * 13; T = { ...REST, ax: -.5 + Math.sin(w) * .3, ay: -.6 + Math.cos(w) * .3, bx: .6 + Math.sin(w + 2) * .3, by: -.5 + Math.cos(w + 2) * .3, fx: .4, fy: -.3 + Math.sin(w) * .15, gx: -.3, gy: -.2 - Math.sin(w) * .15, fr: -.3, gr: .5, mouth: 1, brow: -1, lid: loose ? .5 : 0 }; }
    else if (pose === 'lie') { T = { ...REST, ax: -.5, ay: .5, bx: .5, by: .5, fx: .3, gx: -.1, lid: 1, brow: -.4 }; rate = 9; }
    else if (this.act) { T = still(this.act, this.at, held); this.at += dt; rate = this.at < this.move1.hit + .12 ? 60 : 24; if (this.at >= this.move1.len) this.act = null; }
    else if (wind) { T = still(kind, (M.set ?? M.hit * .94) * o.charge, held); rate = 30; }
    else if (o.climb != null) { // hand over hand. A hand holds still on the rope while you go past it, then reaches; the feet clamp on, push you straight, and tuck up again
      const u = (((-o.climb / 52) % 1) + 1) % 1, grip = (k) => (k < .72 ? -.98 + k / .72 * 1.24 : .26 - Math.sin((k - .72) / .28 * 1.571) * 1.24), n = grip(u), f = grip((u + .5) % 1), push = u < .62 ? u / .62 : 1 - (u - .62) / .38, y = -.7 * (1 - push), out = (q) => .5 + .34 * (1 - q * q); T = { ...REST, hx: -8, ln: .04 + (n - f) * .07, ax: out(n), ay: n, bx: out(f), by: f, fx: .3 + .3 * (1 - push), fy: y, fr: .2 - push * .1, gx: .2 + .3 * (1 - push), gy: y + .06, gr: .4, hr: -.2, sq: (1 - push) * .06 - .03, brow: push > .3 && push < .9 ? .5 : 0 }; rate = 30; }
    else if (air && tricky) { // off a cloud and right over, or right round
      const k = (o.step - .09) / .4, tuck = { hy: 1, ln: .3, hr: .3, ax: .5, ay: .24, bx: .56, by: .2, fx: .46, fy: -.6, gx: .26, gy: -.56, gr: .2, sq: .06, mouth: .8, brow: .5 }, wide = { hy: -4, ax: -.86, ay: -.6, bx: .9, by: -.6, fx: .66, fy: -.1, gx: -.66, gy: -.1, sq: -.06, mouth: 1, brow: .6 };
      T = { ...REST, ...(k > .86 ? { hy: -2, ax: -.7, ay: -.3, bx: .86, by: -.3, fx: .34, fy: -.3, gx: -.34, gy: -.1, mouth: .8 } : o.trick === 'star' ? wide : o.trick === 'twist' ? { ...wide, ax: -.2, ay: -.94, bx: .24, by: -.94, fx: .1, fy: 0, gx: -.1, gy: 0 } : tuck) }; if (held) Object.assign(T, { ax: .5, ay: .34, wp: HOLD[held] }); rate = 34; }
    else if (air && o.step < .34) { const k = o.step; T = k < .09 ? { ...REST, hy: 10, ln: .16, ax: -.62, ay: .5, bx: -.5, by: .62, fx: .34, fy: -.05, gx: -.3, gy: -.05, sq: .2, brow: .4, wp: .9 } : { ...REST, hy: -5, ln: .06, hr: -.18, ax: -.34, ay: -.86, bx: .56, by: -.82, fx: .44, fy: -.5, fr: .2, gx: -.22, gy: .12, gr: 1, sq: -.17, mouth: .9, wp: -.2 }; if (held) Object.assign(T, { ax: .56, ay: k < .09 ? .7 : .3, wp: HOLD[held] }); rate = k < .09 ? 60 : 34; } // off a cloud: sink into it, then spring
    else if (air) { const u = clamp(vy / 420, -1, 1); T = { ...REST, hy: -2, ln: .04 + clamp(fast / 900, 0, .16), ax: -.62 - u * .1, ay: -.1 - u * .5, bx: .88, by: -.02 - u * .36, fx: .3, fy: -.34 - u * .12, fr: u > 0 ? .3 : -.1, gx: -.3, gy: u > 0 ? .06 : -.2, gr: .7 * Math.max(0, u), sq: -.1 * Math.abs(u), wp: .1, mouth: u > .3 ? .5 : 0 }; if (held) { T.ax = .5; T.ay = .4; T.wp = HOLD[held]; } rate = 22; }
    else if (pose === 'walk' && speed > .05) {
      const run = clamp((fast - 62) / 70); this.phase += fast * dt / (31 + run * 42); const a = still('walk', this.phase * .84, held); if (run) { const b = still('run', this.phase * .5, held); for (const q in a) a[q] += (b[q] - a[q]) * run; } T = a; rate = 26;
      if (held) { T.wp = HOLD[held] * (1 - run * .3) + a.ax * .2; T.ax = .42 + a.ax * .3; T.ay = .66; }
    } else if (this.land < .16) { T = { ...REST, hy: 6, ln: .1, ax: -.5, ay: .6, bx: .56, by: .56, fx: .34, gx: -.34, sq: .11, wp: held ? HOLD[held] : .4 }; rate = 30; }
    else if (pose === 'guard') { T = still('block', .3, held); rate = 34; }
    else if (pose === 'aim') { const b = Math.sin(time * 3.4); T = { ...still('idle', time, held), ...READY, hy: 1.8 + b * .6, wp: held ? (HOLD[held] + READY.wp) / 2 : .9, lid: time % 3.1 < .12 ? 1 : 0 }; if (held === 'bow') Object.assign(T, { ax: .96, ay: .1, bx: .74, by: .2, wp: .12 }); if (held === 'gun' || held === 'tube') Object.assign(T, { ax: .74, ay: .3, bx: .9, by: .26, wp: 0 }); if (held === 'staff' || held === 'bell') Object.assign(T, { ax: .56, ay: .52, wp: .3, glow: .35 + b * .15 }); }
    else {
      T = still(pose === 'cheer' ? 'cheer' : 'idle', time, held); const w = Math.sin(time * 9), g = Math.sin(time * 2.6), h = Math.sin(time * 1.7 + 1);
      if (pose === 'proud') { Object.assign(T, PROUD, { hy: 1 + g * .7, hr: PROUD.hr + h * .03, by: PROUD.by + g * .02 }); } else if (pose === 'talk') { T.hr += g * .06; T.bx = .5 + h * .18; T.by = .34 + g * .26; if (!held) { T.ax = .2 + g * .1; T.ay = .8; } T.brow = h * .3; } else if (pose === 'wave') { T.bx = .5 + w * .22; T.by = -.84; T.mouth = .8; T.lid = .9; } else if (pose === 'point') { T.bx = 1; T.by = -.06; T.ln = .08; } else if (pose === 'sad') Object.assign(T, { hy: 3, ln: .14, hr: .24, ax: .2, ay: .9, bx: .26, by: .9, brow: -1, lid: .4 });
      else if (pose === 'kneel') Object.assign(T, { hy: 11, ln: .1, hr: .16, fx: .5, gx: -.62, gr: .9, ax: .5, ay: .62 }); else if (pose === 'sit') Object.assign(T, { hy: 8, fx: 1.02, gx: .8, ax: .5, ay: .66, bx: .56, by: .62 }); else if (pose === 'shake') Object.assign(T, { ln: .1, bx: .98, by: .2 + Math.sin(time * 11) * .13, ax: .1, ay: .86, brow: .4 }); else if (pose === 'spit') Object.assign(T, { ln: .16, hr: .3, bx: .74, by: .1, ax: .5, ay: .4, lid: .8, mouth: .7, brow: -.3 }); else if (pose === 'hold') Object.assign(T, { ax: .62, ay: .3, bx: .66, by: .28, hr: .14 });
      if (o.edge) Object.assign(T, { ax: -.7, ay: -.2 + Math.sin(time * 13) * .5, bx: .76, by: -.2 + Math.cos(time * 12) * .5, ln: Math.sin(time * 9) * .16, fx: .1, gx: -.1, mouth: .9, brow: -.8 });
    }
    if (held && pose === 'proud' && !this.act && !air) Object.assign(T, { ax: .5, ay: .7 }); if (held && (this.act === 'block' || pose === 'guard') && this.act !== 'hurt') Object.assign(T, ['staff', 'bell'].includes(held) ? { ax: .84, ay: .4, bx: .92, by: .16, wp: .4 } : { ax: -.52, ay: .56, wp: -.8 }); // staffs are held out in front; anything else is drawn back behind the shield
    const long = held === 'gun' || held === 'tube'; if ((this.act === 'thrust' || (wind && kind === 'thrust')) && !['staff', 'bell', 'bow', 'gun', 'tube'].includes(held)) { T.wp = 1.52; T.ay = Math.max(T.ay, .14); } // a point goes straight at them
    if (long && !this.act && (pose === 'cheer' || pose === 'guard')) T.wp = pose === 'cheer' ? -1.5 : 2.5; // muzzle up, or down behind you: never across your own face
    if (o.lift && !this.act && !tricky) Object.assign(T, { ax: .22, ay: -.94, bx: .3, by: -.92, wp: -.3, brow: .8, mouth: .5, sq: -.03 }); if (o.up && !this.act) Object.assign(T, { shield: 1, bx: .84, by: .16 }); if ((loose || air) && !o.climb) this.land = 0; else this.land += dt;
    // turn the arms to where they're aiming
    this.el = ease(this.el, pose === 'aim' || o.fired || this.act === 'shoot' ? o.el ?? 0 : 0, 24); if (Math.abs(this.el) > .02 && ['bow', 'gun', 'tube', 'staff', 'bell', 'bomb'].includes(held)) { const c = Math.cos(this.el), s = Math.sin(this.el); T = { ...T, ax: T.ax * c + T.ay * s, ay: T.ay * c - T.ax * s, bx: T.bx * c + T.by * s, by: T.by * c - T.bx * s, wp: T.wp - this.el, hr: T.hr - this.el * .3 }; }
    const k = 1 - Math.exp(-dt * rate), p = this.p; for (const q in REST) p[q] += (T[q] - p[q]) * k; p.arc = this.act ? T.arc : 0; p.draw = this.act === 'shoot' || wind ? T.draw : 0; if (T.lid > .9 && !this.act) p.lid = 1;
    if (this.tricky && !tricky) this.spin = Math.atan2(Math.sin(this.spin), Math.cos(this.spin)); this.tricky = tricky; // cut short: the quickest way back up
    this.spin = pose === 'lie' ? ease(this.spin, -1.5, 8) : loose ? clamp(this.spin + (o.push > 0 ? 1 : -1) * dt * 6, -1.5, 1.5) : pose === 'fall' ? this.spin - dt * 1.4 : ease(this.spin, 0, 11);
    const A = this.act && this.act !== 'hurt' && this.act !== 'block' ? this.act : null, over = clamp((o.step - .09) / .36), turned = 6.283 * over * over * (3 - 2 * over); if (tricky && o.trick !== 'twist') this.spin = o.trick === 'back' ? -turned : turned; if (A === 'flip') this.spin = this.at > .46 ? 0 : -6.283 * clamp((this.at - .08) / .36); if (A === 'roll') this.spin = this.at > .32 ? 0 : 6.283 * clamp((this.at - .03) / .28); this.twirl = A === 'spin' && this.at > .14 && this.at < .56 ? Math.cos((this.at - .14) / .42 * 12.566) : null; if (tricky && o.trick === 'twist') { this.twirl = Math.cos(turned * 2); this.hoop = null; } else if (this.twirl != null && held) { const a = (this.at - .14) / .42 * 12.566, z = -Math.sin(a), m = Math.cos(a) < 0 ? -1 : 1; Object.assign(p, { fl: 1, sw: Math.atan2(z, Math.abs(Math.cos(a))), pt: .04, ps: 0, tw: 0 }); this.hoop = [-a, m, Math.min(3.4, a)]; } else { this.hoop = null; if (A === 'spin' && held) p.arc = 0; } // the turn itself carries the blade round
    this.wind = ease(this.wind, clamp(fast / 190), 6); this.both = ease(this.both ?? 0, (pose === 'aim' || wind || GRASP.has(this.act) || (this.act === 'jab') || (long && (pose === 'idle' || pose === 'walk'))) && this.twirl == null ? 1 : 0, 26); this.lag = ease(this.lag, clamp(vy / 420, -1, 1) * (air ? 1 : 0), 9);
  }

  draw(b, dt, o) {
    const { x, y, z = 0, yaw = 0, s = 1.1, nation = 'vanguard', pose = 'idle', weapon = null, time = 0, armor = 0 } = o, key = `${o.who}|${o.giant}|${o.hat}|${o.color}|${o.cape}|${nation}|${armor}`;
    if (this.key !== key || this.of !== o.look) { this.key = key; this.of = o.look; this.who = folk(recipe({ ...FACTIONS[nation], ...o, color: o.color ?? FACTIONS[nation].color, dark: o.dark ?? FACTIONS[nation].dark, nation }), o.who ?? nation, armor); this.fresh = true; }
    const who = this.who, held = pose === 'lie' || o.loose ? null : who.own ?? THINGS[weapon] ?? null, unit = STEP * s * (who.small ?? 1), c = Math.cos(yaw); this.dir = c > .12 ? 1 : c < -.12 ? -1 : this.dir; this.flip = clamp(this.flip + Math.sign(this.dir - this.flip) * dt * 10, -1, 1); if (Math.abs(this.dir - this.flip) < dt * 5) this.flip = this.dir; if (this.twirl != null) this.flip = this.twirl * this.dir; const about = Math.abs(this.flip), turn = about * about * (3 - 2 * about);
    this.move(dt, o, held, PX * s);
    const q = b.card(this), wide = held || this.act || this.spin || pose === 'lie' || o.up || who.cape || who.back || who.own, w = wide ? 226 : 132, h = wide ? 192 : 136, low = wide ? 42 : 10, busy = this.act || wideAwake(pose) || o.air || o.charge || this.flip !== this.dir; q.next -= dt; q.shown--;
    const flat = this.flip < 0 ? -1 : 1, thin = .86 + .14 * turn, lean = pose === 'lie' ? 30 * clamp(-this.spin / 1.5) : 0; q.mesh.scale.set(w * unit * thin * flat, h * unit, 1); q.mesh.position.set(x + lean * unit * flat, y + (h / 2 - low) * unit, z + q.n % 24 * .0035); q.mat.opacity = b.fade ?? 1; q.mat.color.set(b.tint ?? '#ffffff');
    const redo = q.size(w, h, unit); if (!redo && !this.fresh && (q.next > 0 || q.shown < 0)) return; q.next = busy ? 0 : o.tiny ? .12 : .045; this.fresh = false; // whoever's only standing about is drawn a little less often
    let say = null; if (pose === 'talk' || (pose === 'sit' && o.say)) { if (o.say && o.say !== this.said) { this.said = o.say; this.words = speak(o.say); this.since = time; } const W = o.say ? this.words : babble ??= speak('well now, there was a bridge here once, and nobody ever came back over it to tell us why. '); say = W.at(o.say ? time - this.since : time % W.len); }
    const g = q.g, f = q.fine; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, q.canvas.width, q.canvas.height); g.setTransform(f, 0, 0, f, (w / 2 - lean) * f, (h - low) * f); if (this.spin) { const m = pose === 'lie' ? -9 : -42; g.translate(0, m); g.rotate(this.spin); g.translate(0, -m * (pose === 'lie' ? .6 : 1)); }
    windfolk(g, { ...who, held, look: who.own ? who.ownLook ?? null : o.arms ?? null, shield: o.up || pose === 'guard' || this.act === 'block' ? (['staff', 'bell'].includes(held) ? null : who.guard ?? who.team) : null }, this.p, { t: time, wind: this.wind, lag: this.lag, say, turn, noShadow: o.air || o.loose || this.spin !== 0, plain: true, hoop: this.hoop, both: this.both, door: o.door, paper: pose === 'hold', stow: o.climb != null, look: o.gaze ? o.gaze[0] * flat : pose === 'aim' ? .5 : .2 + Math.sin(time * .7 + q.n) * .3, lookY: o.gaze?.[1] }, flat);
    q.mat.map.needsUpdate = true;
  }
}
const wideAwake = (pose) => pose !== 'idle' && pose !== 'sit' && pose !== 'hold' && pose !== 'sad' && pose !== 'kneel';
