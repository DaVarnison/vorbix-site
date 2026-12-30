// Building blocks for the sky world: low-poly shapes, islands, towns, clouds and sky.
// Everything is generated in code. 1 unit here = 40 battlefield units.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const rand = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed & 0xffffff) / 0x1000000; };
const TAU = Math.PI * 2, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), C = new THREE.Color();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const solid = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
export const glow = new THREE.MeshBasicMaterial({ vertexColors: true });

/** Collects coloured shapes and bakes them into a single mesh, so a whole town is one draw call. */
export class Build {
  parts = [];
  add(geo, color, x = 0, y = 0, z = 0, { sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0 } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k);
    g.applyMatrix4(M.compose(V(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), V(sx, sy, sz)));
    if (!g.attributes.color) {
      C.set(color); const n = g.attributes.position.count, a = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) C.toArray(a, i * 3);
      g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    }
    this.parts.push(g); return this;
  }
  mesh(material = solid, shadow = true) {
    if (!this.parts.length) return new THREE.Group();
    const m = new THREE.Mesh(mergeGeometries(this.parts), material);
    for (const p of this.parts) p.dispose();
    m.castShadow = m.receiveShadow = shadow; return m;
  }
}
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 10), taper = new THREE.CylinderGeometry(.72, 1, 1, 10);
const cone = new THREE.ConeGeometry(1, 1, 10), pyramid = new THREE.ConeGeometry(.78, 1, 4, 1).rotateY(Math.PI / 4), ball = new THREE.IcosahedronGeometry(1, 1), dome = new THREE.SphereGeometry(1, 12, 6, 0, TAU, 0, Math.PI / 2), rock = new THREE.DodecahedronGeometry(1, 0), crystal = new THREE.OctahedronGeometry(1, 0);
export const shapes = { box, cyl, taper, cone, pyramid, ball, dome, rock, crystal };

export const THEMES = {
  meadow:  { top: '#7cc25b', top2: '#94d16c', soil: '#9a6f4a', rock: '#8a7f93', deep: '#5f5673' },
  terrace: { top: '#a5d17c', top2: '#d9e7b0', soil: '#d8c7a4', rock: '#a9b9c4', deep: '#64839a' },
  gold:    { top: '#e6c377', top2: '#f2d893', soil: '#c98f4d', rock: '#a76f49', deep: '#6b4a4c' },
  ember:   { top: '#7a5358', top2: '#935f58', soil: '#6a3c42', rock: '#4d3140', deep: '#2e2030' },
  snow:    { top: '#f5fbff', top2: '#ffffff', soil: '#b9d2e8', rock: '#87a6c6', deep: '#55719a' },
  stone:   { top: '#b6a99d', top2: '#c7bbac', soil: '#8f8088', rock: '#75697d', deep: '#4c4560' },
  night:   { top: '#5a6fa3', top2: '#6c83b6', soil: '#5c4f80', rock: '#453d6b', deep: '#2b2750' },
};

/** A floating island. The top is flat at y, w × d across, with rock hanging `h` below it. */
export function island(b, { x = 0, y = 0, z = 0, w, d, h, theme, seed = 1, square = 2.4 }) {
  const t = THEMES[theme], R = rand(seed * 7919 + 13), seg = Math.max(18, Math.min(40, Math.round(w * 1.3))), rings = [[0, .985], [.05, 1], [.13, .985], [.28, .9], [.46, .76], [.64, .56], [.82, .33], [1, .07]];
  const noise = rings.map((_, i) => Array.from({ length: seg }, () => (i < 2 ? 0 : (R() - .5) * (i < 3 ? .04 : .2))));
  const drop = Array.from({ length: seg }, () => R());
  const at = (i, j) => {
    j %= seg; const a = j / seg * TAU, c = Math.cos(a), s = Math.sin(a), r = 1 / (Math.abs(c) ** square + Math.abs(s) ** square) ** (1 / square);
    const [f, q] = rings[i], k = r * q * (1 + noise[i][j]);
    return V(c * k * w / 2, -f * h * (i > 3 ? .82 + drop[j] * .34 : 1), s * k * d / 2);
  };
  const pos = [], col = [], tri = (p, q, r, c, shade = 1) => { for (const v of [p, q, r]) { pos.push(v.x, v.y, v.z); C.set(c).multiplyScalar(shade).toArray(col, col.length); } };
  const mid = V(0, 0, 0), low = V(0, -h * 1.02, 0), color = [t.top, t.top, t.soil, t.soil, t.rock, t.rock, t.deep];
  for (let j = 0; j < seg; j++) {
    const patch = R() > .6 ? t.top2 : t.top, m1 = at(0, j).multiplyScalar(.55), m2 = at(0, j + 1).multiplyScalar(.55);
    tri(mid, m2, m1, t.top, .985 + (j % 2) * .02); tri(m1, m2, at(0, j), t.top, .97 + R() * .05); tri(m2, at(0, j + 1), at(0, j), patch);
    for (let i = 0; i < rings.length - 1; i++) {
      const p = at(i, j), q = at(i, j + 1), r = at(i + 1, j), s = at(i + 1, j + 1), k = .92 + R() * .16;
      tri(p, q, r, color[i], k); tri(q, s, r, color[i], k * .98);
    }
    tri(at(rings.length - 1, j), at(rings.length - 1, j + 1), low, t.deep);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  b.add(g, null, x, y, z);
}

// ---------- things to put on islands ----------
export const put = {
  tree(b, x, y, z, s = 1, kind = 'round', R = Math.random) {
    b.add(taper, '#7a5236', x, y + .5 * s, z, { sx: .11 * s, sy: 1 * s, sz: .11 * s });
    if (kind === 'pine' || kind === 'snowpine') { const c = kind === 'pine' ? ['#3f8a5c', '#4b9a66', '#5cab72'] : ['#5f8fae', '#a9cbe0', '#f3faff']; [[.72, .7], [.56, 1.15], [.36, 1.6]].forEach(([r, h], i) => b.add(cone, c[i], x, y + (h + .15) * s, z, { sx: r * s, sy: .85 * s, sz: r * s, ry: i })); }
    else { const c = kind === 'blossom' ? ['#f3a6c8', '#f9c3da', '#e88ab5'] : kind === 'dead' ? ['#c4572f', '#e8803a', '#a34129'] : ['#5fb055', '#74c263', '#4b9a50']; [[0, 1.35, 0, .62], [.38, 1.1, .14, .42], [-.36, 1.15, -.1, .45]].forEach(([a, h, e, r], i) => b.add(ball, c[i], x + a * s, y + h * s, z + e * s, { sx: r * s, sy: r * s * .92, sz: r * s, ry: R() * 6 })); }
  },
  rock(b, x, y, z, s, color) { b.add(rock, color, x, y + s * .3, z, { sx: s, sy: s * .7, sz: s * .85, ry: x * 7 }); },
  crystal(b, x, y, z, s, color = '#8ff0ff') { for (const [a, k, r] of [[0, 1, 0], [.35, .6, .4], [-.3, .7, -.35]]) b.add(crystal, color, x + a * s, y + .6 * k * s, z, { sx: .24 * k * s, sy: .95 * k * s, sz: .24 * k * s, rz: -r }); },
  house(b, x, y, z, s, { wall = '#f3e6cf', roof = '#8b6bd6', ry = 0, tall = 1 } = {}) {
    b.add(box, wall, x, y + .55 * tall * s, z, { sx: 1.1 * s, sy: 1.1 * tall * s, sz: .95 * s, ry });
    b.add(pyramid, roof, x, y + (1.1 * tall + .42) * s, z, { sx: 1.05 * s, sy: .85 * s, sz: .95 * s, ry });
    const c = Math.cos(ry), n = Math.sin(ry), f = .49 * s;
    b.add(box, '#5a3e36', x + n * f, y + .28 * s, z + c * f, { sx: .24 * s, sy: .56 * s, sz: .05, ry });
    b.add(box, '#ffe08a', x + n * f + c * .32 * s, y + (1.1 * tall - .42) * s, z + c * f - n * .32 * s, { sx: .2 * s, sy: .24 * s, sz: .05, ry });
  },
  tower(b, x, y, z, r, h, { wall = '#e9e2ee', roof = '#6d56d8', flat = false } = {}) {
    b.add(taper, wall, x, y + h / 2, z, { sx: r, sy: h, sz: r }); b.add(cyl, wall, x, y + h, z, { sx: r * .98, sy: r * .5, sz: r * .98 });
    if (flat) for (let i = 0; i < 7; i++) b.add(box, wall, x + Math.cos(i / 7 * TAU) * r * .85, y + h + r * .4, z + Math.sin(i / 7 * TAU) * r * .85, { sx: r * .32, sy: r * .4, sz: r * .32, ry: -i / 7 * TAU });
    else { b.add(cone, roof, x, y + h + r * 1.35, z, { sx: r * 1.25, sy: r * 2.3, sz: r * 1.25 }); b.add(cyl, '#5b4a54', x, y + h + r * 2.9, z, { sx: .03, sy: r * 1.1, sz: .03 }); b.add(box, roof, x + r * .42, y + h + r * 3.2, z, { sx: r * .8, sy: r * .42, sz: .04 }); }
    for (let i = 0; i < 3; i++) b.add(box, '#ffe08a', x + (i - 1) * r * .1, y + h * (.35 + i * .22), z + r * (.9 - i * .06), { sx: r * .16, sy: r * .34, sz: .08 });
  },
  wall(b, x1, z1, x2, z2, y, h, color = '#dcd4e4') {
    const L = Math.hypot(x2 - x1, z2 - z1), ry = -Math.atan2(z2 - z1, x2 - x1), x = (x1 + x2) / 2, z = (z1 + z2) / 2;
    b.add(box, color, x, y + h / 2, z, { sx: L, sy: h, sz: .5, ry });
    for (let i = 0, n = Math.floor(L / .7); i < n; i++) { const k = (i + .5) / n; b.add(box, color, x1 + (x2 - x1) * k, y + h + .16, z1 + (z2 - z1) * k, { sx: .36, sy: .34, sz: .5, ry }); }
  },
  castle(b, x, y, z, s = 1, colors = {}) {
    const o = { wall: '#eee7f3', roof: '#6d56d8', ...colors }, T = (a, c, r, h) => put.tower(b, x + a * s, y, z + c * s, r * s, h * s, o);
    b.add(box, o.wall, x, y + 1.7 * s, z - .6 * s, { sx: 4.2 * s, sy: 3.4 * s, sz: 2.8 * s }); b.add(pyramid, o.roof, x, y + 4.2 * s, z - .6 * s, { sx: 4 * s, sy: 1.8 * s, sz: 2.7 * s });
    T(0, -1.2, 1.05, 7.4); T(-2.3, .5, .72, 5); T(2.3, .5, .72, 5.6); T(-1.6, -2, .6, 6.2); T(1.7, -2.1, .55, 6.6); T(-4.6, 2.7, .7, 3.1); T(4.6, 2.7, .7, 3.1);
    put.wall(b, x - 4.6 * s, z + 2.7 * s, x - 1 * s, z + 3.2 * s, y, 1.7 * s, o.wall); put.wall(b, x + 1 * s, z + 3.2 * s, x + 4.6 * s, z + 2.7 * s, y, 1.7 * s, o.wall);
    put.wall(b, x - 4.6 * s, z + 2.7 * s, x - 3.6 * s, z - 2.6 * s, y, 1.7 * s, o.wall); put.wall(b, x + 4.6 * s, z + 2.7 * s, x + 3.6 * s, z - 2.6 * s, y, 1.7 * s, o.wall);
    b.add(box, o.wall, x, y + 1.35 * s, z + 3.2 * s, { sx: 2 * s, sy: 2.7 * s, sz: .8 * s }); b.add(box, '#4b3550', x, y + .8 * s, z + 3.62 * s, { sx: 1 * s, sy: 1.6 * s, sz: .06 });
    for (const a of [-1.3, 1.3]) b.add(box, o.roof, x + a * s, y + 2.3 * s, z + .84 * s, { sx: .55 * s, sy: 1.5 * s, sz: .05 });
  },
  mill(b, x, y, z, s) { b.add(taper, '#fbf7ee', x, y + 1.3 * s, z, { sx: .72 * s, sy: 2.6 * s, sz: .72 * s }); b.add(cone, '#2b9d97', x, y + 3 * s, z, { sx: .75 * s, sy: .9 * s, sz: .75 * s }); },
  dome(b, x, y, z, s, roof = '#f0b63c') { b.add(cyl, '#f2dcb2', x, y + .55 * s, z, { sx: .95 * s, sy: 1.1 * s, sz: .95 * s }); b.add(dome, roof, x, y + 1.1 * s, z, { sx: s, sy: 1.05 * s, sz: s }); b.add(cone, '#fff0b8', x, y + 2.4 * s, z, { sx: .09 * s, sy: .7 * s, sz: .09 * s }); b.add(box, '#7a4a35', x, y + .4 * s, z + .93 * s, { sx: .34 * s, sy: .8 * s, sz: .08 }); },
  chimney(b, x, y, z, s) { b.add(taper, '#8a5a48', x, y + 1.5 * s, z, { sx: .36 * s, sy: 3 * s, sz: .36 * s }); b.add(cyl, '#e0a04a', x, y + 2.9 * s, z, { sx: .34 * s, sy: .2 * s, sz: .34 * s }); },
  tent(b, x, y, z, s, color) { b.add(pyramid, color, x, y + .6 * s, z, { sx: 1.5 * s, sy: 1.2 * s, sz: 1.3 * s }); b.add(box, '#2c2438', x, y + .3 * s, z + .63 * s, { sx: .4 * s, sy: .6 * s, sz: .1, rx: -.5 }); },
  banner(b, x, y, z, color, h = 2.6) { b.add(cyl, '#6b5140', x, y + h / 2, z, { sx: .05, sy: h, sz: .05 }); b.add(box, color, x + .36, y + h - .55, z, { sx: .66, sy: .95, sz: .05 }); b.add(cone, '#ffd97a', x, y + h + .12, z, { sx: .09, sy: .26, sz: .09 }); },
  barrel(b, x, y, z, s = 1) { b.add(cyl, '#a8713f', x, y + .3 * s, z, { sx: .24 * s, sy: .6 * s, sz: .24 * s }); b.add(cyl, '#5f5464', x, y + .4 * s, z, { sx: .255 * s, sy: .06 * s, sz: .255 * s }); },
  crate(b, x, y, z, s = 1, ry = 0) { b.add(box, '#b98249', x, y + .3 * s, z, { sx: .6 * s, sy: .6 * s, sz: .6 * s, ry }); b.add(box, '#8a5b30', x, y + .3 * s, z, { sx: .64 * s, sy: .1 * s, sz: .64 * s, ry }); },
};

/** A box stretched between two points. */
const beam = (b, p, q, sy, sz, color) => { const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], flat = Math.hypot(dx, dz); b.parts.push(new Build().add(box, color, 0, 0, 0, { sx: Math.hypot(flat, dy) + .02, sy, sz, rz: Math.atan2(dy, flat) }).parts[0].applyMatrix4(M.compose(V((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2), Q.setFromEuler(E.set(0, -Math.atan2(dz, dx), 0)), V(1, 1, 1)))); };
Object.assign(put, {
  /** Planks and ropes from p to q. sag 0 keeps the deck flat, which is what people stand on in a battle. */
  ropeBridge(b, p, q, { wide = 1.8, sag = .5, post = 1.1 } = {}) {
    const L = Math.hypot(q[0] - p[0], q[2] - p[2]), n = Math.max(4, Math.round(L / .4)), nx = -(q[2] - p[2]) / L, nz = (q[0] - p[0]) / L, at = (k, side = 0, up = 0, s = sag) => [p[0] + (q[0] - p[0]) * k + nx * side, p[1] + (q[1] - p[1]) * k - Math.sin(k * Math.PI) * s + up, p[2] + (q[2] - p[2]) * k + nz * side];
    for (let i = 0; i < n; i++) { const a = at((i + .06) / n), c = at((i + .9) / n); beam(b, [a[0], a[1] - .06, a[2]], [c[0], c[1] - .06, c[2]], .12, wide * (.94 + (i * 7 % 5) * .025), i % 3 ? '#a87b4f' : '#94683f'); }
    for (const s of [-1, 1]) {
      const side = s * wide * .5, dip = sag + .28;
      for (const k of [0, 1]) { const f = at(k, side), t = at(k, side, post); beam(b, [f[0], f[1] - .3, f[2]], [t[0] + .001, t[1] + .1, t[2]], .13, .13, '#6b4a30'); }
      for (let i = 0; i < 10; i++) { beam(b, at(i / 10, side, post - .1, dip), at((i + 1) / 10, side, post - .1, dip), .055, .055, '#e6d3a5'); if (i) beam(b, at(i / 10, side, 0), at(i / 10 + .0001, side, post - .1, dip), .035, .035, '#cdb988'); }
    }
  },
  /** A stone bridge that humps over water, centred on x, z. */
  archBridge(b, x, y, z, len, { wide = 1.6, rise = len * .17, ry = 0, stone = '#cfc6d6', dark = '#a99fb5' } = {}) {
    const c = Math.cos(ry), n = Math.sin(ry), at = (k, side, up) => [x + (k - .5) * len * c + side * n, y + Math.sin(k * Math.PI) * rise + up, z - (k - .5) * len * n + side * c], N = 11;
    for (let i = 0; i < N; i++) {
      const k = i / N, j = (i + 1) / N; beam(b, at(k, 0, .04), at(j, 0, .04), .3, wide, i % 2 ? stone : '#d9d1df');
      for (const s of [-1, 1]) { beam(b, at(k, s * wide * .5, .34), at(j, s * wide * .5, .34), .42, .16, i % 2 ? dark : stone); if (i % 5 === 0) { const p = at((k + j) / 2, s * wide * .5, .68); b.add(box, '#e6dfea', ...p, { sx: .3, sy: .34, sz: .26, ry }); } }
    }
    for (const k of [.2, .8]) { const p = at(k, 0, 0); b.add(box, dark, p[0], y + rise * .2, p[2], { sx: len * .1, sy: rise * .95, sz: wide * .92, ry }); }
  },
  /** A deck on posts standing in water; `foot` is the height of the ground under it. */
  pier(b, x, y, z, w, d, foot) {
    const n = Math.round(w / .42); for (let i = 0; i < n; i++) b.add(box, i % 2 ? '#b08457' : '#9a6f45', x - w / 2 + (i + .5) * w / n, y - .1, z, { sx: w / n * .92, sy: .2, sz: d * (.96 + (i * 5 % 4) * .02) });
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) b.add(cyl, '#6b4a30', x + (i - 1) * w * .44, (y + foot) / 2 + .1, z + s * d * .42, { sx: .1, sy: y - foot + .5, sz: .1 });
    for (const s of [-1, 1]) beam(b, [x - w * .44, foot + .2, z + s * d * .42], [x, y - .3, z + s * d * .42], .08, .08, '#7d5836');
    beam(b, [x - w * .44, y + .55, z - d * .42], [x + w * .44, y + .55, z - d * .42], .08, .08, '#7d5836');
  },
  reeds(b, x, y, z, R) { for (let i = 0; i < 5; i++) { const a = x + (R() - .5) * .5, c = z + (R() - .5) * .3, h = .5 + R() * .4; b.add(cyl, '#5f9a4e', a, y + h / 2, c, { sx: .025, sy: h, sz: .025, rz: (R() - .5) * .3 }); if (i % 2) b.add(cyl, '#7a4f33', a, y + h, c, { sx: .05, sy: .2, sz: .05 }); } },
});

// ---------- water ----------
/** Lakes, streams and waterfalls that move, all in one mesh. Lava is the same thing in another mood. */
export class Water {
  pos = []; info = []; // info: [closeness to the edge, across, along, is it falling]
  quad(a, b, c, d) { for (const [p, i] of [a, b, c, b, d, c]) { this.pos.push(...p); this.info.push(...i); } }
  /** A lake. bank is a Build that gets the shore. */
  pond(x, y, z, w, d, { seed = 1, bank = null, shore = '#e4d3a0', square = 2.3, lift = .05 } = {}) {
    const N = 34, at = (j, k, up) => { const a = j / N * TAU, c = Math.cos(a), s = Math.sin(a), r = k * (1 + Math.sin(a * 3 + seed) * .06 + Math.sin(a * 5 + seed * 2) * .035) / (Math.abs(c) ** square + Math.abs(s) ** square) ** (1 / square); return [x + c * r * w / 2, y + up, z + s * r * d / 2]; };
    for (let j = 0; j < N; j++) { const I = (e, q) => [e, q / N, 0, 0]; this.pos.push(x, y + lift, z, ...at(j + 1, .72, lift), ...at(j, .72, lift)); this.info.push(...I(0, j), ...I(.72, j + 1), ...I(.72, j)); this.quad([at(j, .72, lift), I(.72, j)], [at(j + 1, .72, lift), I(.72, j + 1)], [at(j, 1, lift), I(1, j)], [at(j + 1, 1, lift), I(1, j + 1)]); }
    if (bank) { const g = new THREE.BufferGeometry(), p = []; for (let j = 0; j < N; j++) { const o = [x, y + lift * .4, z], a = at(j, 1.09, lift * .4), c = at(j + 1, 1.09, lift * .4); p.push(...o, ...c, ...a); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); bank.add(g, shore); }
    return this;
  }
  /** A ribbon of water along points [x, y, z]. Steep stretches turn to white water. */
  run(points, w) {
    let v = 0; const row = points.map((p, i) => { const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)], dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz) || 1, q = points[i - 1]; if (q) v += Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); const fall = Math.min(1, Math.max(0, (a[1] - b[1]) / (L + .01) - .4)), s = w / 2 * (1 + fall * .12); return [[[p[0] - dz / L * s, p[1], p[2] + dx / L * s], [.9, 0, v, fall]], [[p[0] + dz / L * s, p[1], p[2] - dx / L * s], [.9, 1, v, fall]]]; });
    for (let i = 1; i < row.length; i++) this.quad(row[i - 1][1], row[i - 1][0], row[i][1], row[i][0]); return this;
  }
  /** From a lake at z0 to the front edge of the island, and over it. */
  spill(x, y, z0, edge, w, h) { return this.run([[x, y + .06, z0], [x, y + .06, (z0 + edge) / 2], [x, y + .05, edge - .15], [x, y - .06, edge + .12], [x, y - .45, edge + .34], [x, y - 1.2, edge + .48], [x, y - h * .5, edge + .6], [x, y - h, edge + .7]], w); }
  mesh(key, { lava = false, ice = false, near = 60, far = 260 } = {}) {
    if (!this.pos.length) return Object.assign(new THREE.Group(), { flow() {} });
    const s = SKIES[key], dark = s.stars, col = (c) => ({ value: new THREE.Color(c) }), g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('info', new THREE.Float32BufferAttribute(this.info, 4));
    const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
      uniforms: { t: { value: 0 }, deep: col(lava ? '#c22a10' : ice ? '#8fc4e6' : dark ? '#1d2f7a' : '#1f7fbe'), pale: col(lava ? '#ff8a2a' : ice ? '#c9e8f8' : dark ? '#3f63b8' : '#57c1e0'), foam: col(lava ? '#ffe07a' : dark ? '#b9c8ff' : '#ffffff'), sky: col(lava ? '#ffb347' : s.low), fog: col(s.fog), near: { value: near }, far: { value: far } },
      vertexShader: 'attribute vec4 info; varying vec4 i; varying vec3 w; varying float z; void main(){ i = info; vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; vec4 v = viewMatrix * p; z = -v.z; gl_Position = projectionMatrix * v; }',
      fragmentShader: `varying vec4 i; varying vec3 w; varying float z; uniform float t, near, far; uniform vec3 deep, pale, foam, sky, fog;
        void main(){ float a = sin(w.x * 2.1 + t * 1.1 + sin(w.z * 3.1 - t * .7) * 1.3), b = sin(w.z * 5.3 - t * .9 + sin(w.x * 1.7 + t * .5) * 1.7);
          vec3 c = mix(deep, pale, smoothstep(.1, 1., i.x) * .75 + .1); c = mix(c, sky, smoothstep(.86, 1., a * .5 + b * .5) * .8 + .1); c = mix(c, foam, smoothstep(.93, .97, i.x + a * .012) * .8 * (1. - step(.0001, i.z)));
          float s = sin(i.y * 23. + sin(i.y * 7.) * 3.) * .5 + sin(i.z * 2.6 - t * 7. + sin(i.y * 11.) * 2.4) * .5, e = smoothstep(.0, .14, min(i.y, 1. - i.y));
          c = mix(c, mix(pale, foam, smoothstep(-.35, .45, s) * .75 + (1. - e) * .3 + .1), clamp(i.w + step(.0001, i.z) * .3, 0., 1.));
          gl_FragColor = vec4(mix(c, fog, smoothstep(near, far, z)), 1.);
          #include <colorspace_fragment>
        }` });
    const mesh = new THREE.Mesh(g, m); mesh.flow = (t) => { m.uniforms.t.value = ice ? 0 : t; }; return mesh;
  }
}

/** Fills an island with a nation's buildings, except where keep(x, z) says to leave room. Returns spots for things that move. */
export function town(b, nation, { x, y, z, w, d, keep = () => false }, R) {
  const live = { mills: [], smoke: [] }, P = (a, r) => [x + Math.cos(a) * w / 2 * r, z + Math.sin(a) * d / 2 * r];
  const scatter = (n, lo, hi, fn) => { for (let i = 0; i < n; i++) { const [px, pz] = P(i / n * TAU + R() * .5, lo + R() * (hi - lo)); if (!keep(px, pz)) fn(px, pz, i); } };
  if (nation === 'vanguard') {
    put.castle(b, x, y, z - d * .1, w / 21);
    scatter(13, .62, .76, (a, c) => put.house(b, a, y, c, .85 + R() * .35, { roof: R() > .5 ? '#8b6bd6' : '#c56a86', ry: R() * 1.2 - .6 }));
    scatter(26, .82, .93, (a, c) => put.tree(b, a, y, c, .7 + R() * .5, R() > .7 ? 'blossom' : 'round', R));
  } else if (nation === 'tide') {
    for (let k = 0; k < 3; k++) b.add(cyl, ['#e8dfc8', '#f3ecd8', '#fffaf0'][k], x, y + .5 + k * .95, z - 1, { sx: w * (.3 - k * .075), sy: 1, sz: d * (.3 - k * .075) });
    put.tower(b, x, y + 2.9, z - 1, .95, 4.6, { wall: '#fffaf0', roof: '#2b9d97' });
    scatter(15, .3, .34, (a, c, i) => put.house(b, a * .72 + x * .28, y + 1 + (i % 2) * .95, (c - z) * .72 + z - 1, .7, { wall: '#fffaf0', roof: i % 3 ? '#2fb3ab' : '#4f8fd6' }));
    scatter(12, .55, .74, (a, c) => put.house(b, a, y, c, .9, { wall: '#fffaf0', roof: '#2fb3ab', ry: R() - .5, tall: 1 + R() * .5 }));
    scatter(5, .8, .84, (a, c) => { put.mill(b, a, y, c, 1); live.mills.push([a, y + 2.4, c + .85, 1.7]); });
    scatter(18, .86, .93, (a, c) => put.tree(b, a, y, c, .7 + R() * .4, R() > .5 ? 'blossom' : 'round', R));
  } else if (nation === 'sunforge') {
    put.dome(b, x, y, z - 1.5, 2.5); scatter(5, .32, .4, (a, c, i) => put.dome(b, a, y, c - 1, 1.1, i % 2 ? '#e58d3c' : '#f0b63c'));
    scatter(6, .5, .6, (a, c) => { put.chimney(b, a, y, c, 1.25); live.smoke.push([a, y + 3.9, c]); });
    scatter(15, .66, .84, (a, c) => put.house(b, a, y, c, .85, { wall: '#f2dcb2', roof: R() > .5 ? '#d8743a' : '#c9983a', ry: R() - .5 }));
    scatter(9, .86, .93, (a, c) => { put.barrel(b, a, y, c, 1.2); put.crate(b, a + .6, y, c, 1.1, R()); });
  } else if (nation === 'ember') {
    b.add(new THREE.CylinderGeometry(.24, 1, 1, 12), '#4a2f3c', x, y + 3.2, z - 2, { sx: w * .25, sy: 6.6, sz: d * .25 }); b.add(cyl, '#ff7a2e', x, y + 6.5, z - 2, { sx: w * .052, sy: .15, sz: d * .052 });
    for (const [a, l] of [[.4, 4], [1.5, 5], [2.5, 3.6]]) b.add(box, '#ff9238', x + Math.cos(a) * w * .15, y + 3.4, z - 2 + Math.sin(a) * d * .15, { sx: .3, sy: l, sz: .3, rz: Math.cos(a) * .72, rx: -Math.sin(a) * .72 });
    live.smoke.push([x, y + 7, z - 2]);
    scatter(8, .55, .68, (a, c) => put.tower(b, a, y, c, .5, 2 + R() * 1.6, { wall: '#7d5560', roof: '#d9482f' }));
    scatter(8, .7, .82, (a, c) => put.tent(b, a, y, c, 1, R() > .5 ? '#d9482f' : '#b8573a')); scatter(12, .85, .93, (a, c) => (R() > .5 ? put.rock(b, a, y, c, .5, '#3d2836') : put.tree(b, a, y, c, .7, 'dead', R)));
  } else { // frost: nobody lives here
    scatter(7, .05, .4, (a, c) => { const s = 2.4 + R() * 3; b.add(new THREE.ConeGeometry(1, 1, 6), '#8fb0cf', a, y + s * .9, c, { sx: s * .62, sy: s * 1.8, sz: s * .62, ry: R() * 3 }); b.add(new THREE.ConeGeometry(1, 1, 6), '#ffffff', a, y + s * 1.48, c, { sx: s * .235, sy: s * .68, sz: s * .235 }); });
    scatter(22, .55, .92, (a, c) => put.tree(b, a, y, c, .8 + R() * .6, 'snowpine', R)); scatter(5, .7, .85, (a, c) => put.crystal(b, a, y, c, 1.3));
  }
  return live;
}

/** An airship, nose toward +x. */
export function airship(color, dark) {
  const b = new Build(), e = new THREE.SphereGeometry(1, 14, 10);
  b.add(e, color, 0, 2.1, 0, { sx: 2.6, sy: 1.05, sz: 1.05 }); b.add(e, '#f6eede', 0, 2.1, 0, { sx: 1.9, sy: 1.085, sz: 1.085 }); b.add(e, color, 0, 2.1, 0, { sx: .95, sy: 1.11, sz: 1.11 });
  b.add(box, dark, -2.4, 2.1, 0, { sx: .9, sy: 1.7, sz: .08 }); b.add(box, dark, -2.4, 2.1, 0, { sx: .9, sy: .08, sz: 1.7 });
  b.add(box, '#8d5f3b', 0, .25, 0, { sx: 2.5, sy: .55, sz: .85 }); b.add(cone, '#8d5f3b', 1.55, .25, 0, { sx: .42, sy: .75, sz: .3, rz: -Math.PI / 2, ry: 0 }); b.add(box, '#c99657', 0, .56, 0, { sx: 2.7, sy: .1, sz: 1 });
  for (const a of [-.9, .9]) for (const c of [-.36, .36]) b.add(cyl, '#5d4636', a, .95, c, { sx: .03, sy: .8, sz: .03 });
  return b.mesh();
}

// ---------- sky and clouds ----------
export const SKIES = {
  day:   { top: '#3f86d8', low: '#cfeaf7', sun: '#fff3c9', sunAt: [.35, .42, -.84], light: '#fff1d6', power: 2.5, shade: '#a9c8f0', fill: 1.55, cloud: '#ffffff', under: '#a9c0e4', fog: '#cfe6f5' },
  dawn:  { top: '#5f6fc4', low: '#ffd3b0', sun: '#fff0c8', sunAt: [.1, .17, -.98], light: '#ffdcb5', power: 2.4, shade: '#b8b2e8', fill: 1.45, cloud: '#fff1e4', under: '#b59ccf', fog: '#f4cdbc' },
  frost: { top: '#5d8cc9', low: '#e6f3fb', sun: '#ffffff', sunAt: [-.5, .4, -.77], light: '#f2f8ff', power: 2.2, shade: '#b8d2ee', fill: 1.6, cloud: '#ffffff', under: '#a6bfdc', fog: '#dbeaf5' },
  ember: { top: '#7a3f62', low: '#ffb27a', sun: '#ffe3ad', sunAt: [0, .22, -.97], light: '#ffcf9c', power: 2.4, shade: '#c48aa0', fill: 1.35, cloud: '#ffd9c0', under: '#a7627a', fog: '#f0a988' },
  doom:  { top: '#4a2140', low: '#ec7048', sun: '#ffd79a', sunAt: [0, .2, -.97], light: '#ffb98a', power: 2.3, shade: '#b0708c', fill: 1.3, cloud: '#f7b89a', under: '#7f4058', fog: '#d9805f' },
  night: { top: '#0f1440', low: '#5b4a9c', sun: '#ffe9f6', sunAt: [.4, .4, -.82], light: '#b9c4ff', power: 1.5, shade: '#6f78c8', fill: 1.5, cloud: '#8f8fd6', under: '#3b3a83', fog: '#4c4590', stars: 1 },
  neon: { top: '#141842', low: '#7a63b8', sun: '#ffd9f2', sunAt: [-.35, .22, -.91], light: '#e2e4ff', power: 1.9, shade: '#8488cc', fill: 1.8, cloud: '#8f86cc', under: '#3f3a86', fog: '#5d529e', stars: 1 },
  mist: { top: '#3f7a72', low: '#cfe8c8', sun: '#f6ffdc', sunAt: [-.25, .36, -.9], light: '#eefadb', power: 2, shade: '#8fc4ac', fill: 1.6, cloud: '#dcefdc', under: '#7fae9c', fog: '#a8d0b8' },
  gloom: { top: '#3c4a6e', low: '#a9b4c9', sun: '#e8ecf5', sunAt: [-.2, .3, -.93], light: '#dfe6f5', power: 1.6, shade: '#9aa8c8', fill: 1.5, cloud: '#c9d0df', under: '#6f7b99', fog: '#a3aec4' },
};

export function sky(key) {
  const s = SKIES[key], u = { top: { value: new THREE.Color(s.top) }, low: { value: new THREE.Color(s.low) }, sun: { value: new THREE.Color(s.sun) }, dir: { value: V(...s.sunAt).normalize() }, stars: { value: s.stars ?? 0 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u,
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 top, low, sun, dir; uniform float stars;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9, 78.2, 37.7))) * 43758.5); }
      void main(){ vec3 n = normalize(d); vec3 c = mix(low, top, smoothstep(-.02, .62, n.y)); float k = max(0., dot(n, dir));
        c += sun * (pow(k, 14.) * .22 + pow(k, 90.) * .35); c = mix(c, sun, smoothstep(.9972, .9978, k));
        if (stars > 0.) { vec3 g = floor(n * 130.); c += vec3(step(.9965, h(g))) * smoothstep(.05, .4, n.y) * h(g + 3.); }
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` }));
  m.frustumCulled = false; m.renderOrder = -10; return m;
}

/** Soft puffs, all drawn in one go. list: [x, y, z, radius]. They bob gently on their own. */
export function puffs(list, key, { fogNear = 45, fogFar = 210, geo = new THREE.IcosahedronGeometry(1, 2) } = {}) {
  const s = SKIES[key], mat = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, hi: { value: new THREE.Color(s.cloud) }, lo: { value: new THREE.Color(s.under) }, fog: { value: new THREE.Color(s.fog) }, sun: { value: V(...s.sunAt).normalize() }, tint: { value: new THREE.Color(s.sun) }, near: { value: fogNear }, far: { value: fogFar } },
    vertexShader: `varying vec3 n; varying float z; varying vec3 e; uniform float t;
      void main(){ vec4 w = instanceMatrix * vec4(position, 1.); vec3 o = instanceMatrix[3].xyz;
        w.y += sin(t * .5 + o.x * .35 + o.z * .2) * .16; w.x += sin(t * .13 + o.z) * .35;
        n = normalize(mat3(instanceMatrix) * normal); w = modelMatrix * w; e = normalize(cameraPosition - w.xyz); vec4 v = viewMatrix * w; z = -v.z; gl_Position = projectionMatrix * v; }`,
    fragmentShader: `varying vec3 n; varying float z; varying vec3 e; uniform vec3 hi, lo, fog, sun, tint; uniform float near, far;
      void main(){ vec3 m = normalize(n); float up = smoothstep(-.55, .75, m.y + dot(m, sun) * .25); vec3 c = mix(lo, hi, up);
        c += tint * pow(1. - max(0., dot(m, e)), 3.) * .16; gl_FragColor = vec4(mix(c, fog, smoothstep(near, far, z)), 1.);
        #include <colorspace_fragment>
      }` });
  const mesh = new THREE.InstancedMesh(geo, mat, list.length);
  list.forEach(([x, y, z, r], i) => mesh.setMatrixAt(i, M.compose(V(x, y, z), Q.identity(), V(r * 1.25, r * .8, r))));
  mesh.frustumCulled = false; mesh.tick = (t) => { mat.uniforms.t.value = t; }; return mesh;
}
/** A sea of cloud around the origin, with its surface near y = 0. */
export function cloudSea(key, { width = 260, near = 26, far = -190, count = 900, seed = 3, ...fog } = {}) {
  const R = rand(seed * 101 + 7), list = [];
  for (let i = 0; i < count; i++) { const k = (i + R()) / count, z = near + (far - near) * k ** 1.35, r = 1.5 + k * 5 + R() * (1 + k * 3.5); list.push([(R() - .5) * width * (.35 + k), -r * .62 - R() * .5, z, r]); }
  const g = new THREE.Group(), sea = puffs(list, key, fog), s = SKIES[key];
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshBasicMaterial({ color: new THREE.Color(s.under).lerp(new THREE.Color(s.fog), .45) }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -2.4; g.add(floor, sea); g.tick = sea.tick; return g;
}

export function lights(scene, key, { span = 26, at = [0, 0, 0] } = {}) {
  const s = SKIES[key], sun = new THREE.DirectionalLight(s.light, s.power), [x, y, z] = at;
  scene.add(new THREE.HemisphereLight(s.shade, s.under, s.fill));
  sun.position.set(x + span * .45, y + span * 1.1, z + span * .75); sun.target.position.set(x, y, z); // lit from the front so faces read
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04;
  Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 1, far: span * 3.5 });
  scene.add(sun, sun.target); scene.fog = new THREE.Fog(s.fog, 60, 260); return sun;
}
export function dispose(scene) { scene.traverse((o) => { o.geometry?.dispose(); if (o.material && o.material !== solid && o.material !== glow) o.material.dispose(); o.shadow?.map?.dispose(); if (o.isInstancedMesh) o.dispose(); }); }
