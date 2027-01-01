// Things that carry you: rivers, running sand, sap, and the ducts the wind goes up. isles.js says where they are (land.flows, land.lifts and land.shafts), and this draws them and keeps them moving.
import * as THREE from 'three';
import { Art, INK, shade } from './paint.js';
import { X, Y } from './places.js';

const tex = (A, o = {}) => Object.assign(new THREE.CanvasTexture(A.canvas), { colorSpace: THREE.SRGBColorSpace, anisotropy: 4, ...o }), flatOf = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...o });
/** deep: how high it stands, body and back: its two colours, foam: the top edge, lines: what's drawn in it, float: what it carries. */
const KINDS = {
  water: { deep: .78, wave: .065, body: '#58b7e6', back: '#3d8fbe', foam: '#f4fcff', lines: '#d8f4ff', see: .5, full: 205, float: ['barrel', 'duck', 'plank', 'crate', 'hat', 'duck', 'bottle'] },
  sand: { deep: .2, wave: .05, body: '#eec77e', back: '#d9a852', foam: '#fbe3ae', lines: '#c9923f', see: .95, full: 205, float: [] },
  sap: { deep: .46, wave: .045, body: '#f0993a', back: '#c9702a', foam: '#ffd998', lines: '#fff0bd', see: .72, full: 290, float: ['leaf', 'acorn', 'leaf', 'twig'] },
};
const TILE = 4; // how many units one drawing of the top edge, or of the lines inside, goes on for before it comes round again
/** The top edge: a heavy line, then foam that curls over the way it's going. */
function crest(K) {
  const A = new Art(TILE, .5, 3, 90), g = A.g; for (let i = -1; i < 9; i++) { const x = i * .5; g.beginPath(); g.moveTo(x, .34); g.quadraticCurveTo(x + .2, .3 - (i % 3) * .03, x + .3, .12 + (i % 2) * .07); g.quadraticCurveTo(x + .42, .1 + (i % 2) * .05, x + .5, .34); g.fillStyle = K.foam; g.fill(); }
  g.fillStyle = K.foam; g.fillRect(0, .3, TILE, .09); g.fillStyle = INK; g.fillRect(0, .385, TILE, .06); g.lineWidth = .045; g.strokeStyle = INK; for (const x of [.55, 2.1, 3.3]) { g.beginPath(); g.arc(x, .25, .09, 1.4, 6, false); g.stroke(); } return tex(A, { wrapS: THREE.RepeatWrapping });
}
/** Lines that run along inside it, each one ending in a curl. */
function streaks(K) {
  const A = new Art(TILE, 1, 4, 80); for (const [x, y, l] of [[.2, .72, 1.1], [1.7, .5, .9], [2.7, .78, .8], [.9, .28, 1.3], [2.9, .2, .7]]) { A.stroke([[x, y], [x + l * .5, y + .03], [x + l, y]], K.lines, .045, 0); A.curl(x + l, y - .02, .07, 1, K.lines, .035, 0); } return tex(A, { wrapS: THREE.RepeatWrapping });
}
const FLOATS = {
  barrel: (A) => A.kit('barrel', .8, .2, .62), crate: (A) => A.kit('crate', .8, .2, .55), plank: (A) => { A.part([[.1, .5], [1.45, .58], [1.5, .78], [.15, .7]], '#a8743f'); A.beam(.4, .52, .42, .72, .05, '#74502f'); },
  duck: (A) => { A.part([[.3, .4], [.95, .4], [1.1, .62], [.8, .7], [.5, .66], [.2, .78]], '#ffd34a'); A.round(.95, .88, .2, .2, '#ffd34a'); A.part([[1.12, .92], [1.36, .84], [1.12, .78]], '#e8743a'); A.round(1, .94, .03, .03, INK, { line: 0 }); },
  hat: (A) => { A.round(.8, .5, .6, .12, '#e3b85c'); A.part([[.5, .52], [1.1, .52], [1, .9], [.6, .9]], '#e3b85c'); A.box(.5, .54, .6, .1, '#a8403f'); }, bottle: (A) => { A.part([[.4, .4], [.95, .5], [1.25, .66], [1.3, .78], [1.15, .84], [.85, .78], [.35, .68]], '#6fb58f'); A.part([[.6, .5], [.85, .56], [.8, .7], [.56, .64]], '#fff4d2'); },
  leaf: (A) => A.part([[.2, .45], [.6, .72], [1.3, .62], [.8, .4]], '#6fae5a'), acorn: (A) => { A.round(.8, .5, .2, .22, '#c98f55'); A.round(.8, .66, .25, .12, '#7a5632'); }, twig: (A) => { A.beam(.2, .5, 1.4, .6, .09, '#7a5632'); A.beam(.8, .55, 1, .8, .06, '#7a5632'); },
};
/** One sheet of it, from one end to the other. */
class Stream {
  constructor(scene, f, kind) {
    const K = this.K = KINDS[kind]; this.f = f; this.x0 = X(f.x0); this.x1 = X(f.x1); this.y = Y(f.y1) + .05; this.at = 0; this.v = f.v; this.way = Math.sign(f.v) || 1; this.surge = -9; this.n = Math.ceil((this.x1 - this.x0) / .5); this.meshes = []; this.maps = [crest(K), streaks(K)];
    const strip = (z, mat, order, map) => { const g = new THREE.BufferGeometry(), n = this.n + 1, ix = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 4), 2)); for (let i = 0; i < n - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(ix); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = order; m.userData.z = z; m.userData.map = map; scene.add(m); this.meshes.push(m); return m; }, plain = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
    this.back = strip(-1.5, plain(K.back, .92), 2); this.far = strip(-1.49, flatOf(this.maps[0], { opacity: .8 }), 2, 0); this.body = strip(.57, plain(K.body, K.see), 6); this.inner = strip(.575, flatOf(this.maps[1], { opacity: .85 }), 6, 1); this.edge = strip(.58, flatOf(this.maps[0]), 7, 0);
    this.floats = K.float.map((k, i) => { const A = new Art(1.6, 1.5, i + 2, 64); FLOATS[k](A); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.5), new THREE.MeshBasicMaterial({ map: tex(A), alphaTest: .4, side: THREE.DoubleSide })); m.scale.setScalar(k === 'duck' || k === 'hat' ? .5 : .74); scene.add(m); return { m, o: i / K.float.length + (i % 2) * .06, z: -.95 - (i % 3) * .16, s: m.scale.x }; });
  }
  /** How high the top is at x. It bunches up in front of anybody standing in it, and when it turns, a wave comes down it from the far end. */
  top(x, t, far = 0) {
    const K = this.K, run = Math.min(1, Math.abs(this.v) / K.full), q = x - this.at; let y = K.deep * (.62 + run * .38) + far * .1 + Math.sin(q * 1.15 + far) * K.wave * (.35 + run) + Math.sin(q * 2.9 + t * 1.3 + far * 2) * K.wave * .45;
    const w = t - this.surge; if (w < 9) { const p = (this.way > 0 ? this.x0 : this.x1) + this.way * w * 7.5, d = (x - p) * this.way; y += K.deep * .6 * Math.exp(-(d > 0 ? d * d * 2.2 : d * d * .16)) * Math.min(1, w * 2); }
    if (this.me != null) { const d = (x - this.me) * this.way; y += .17 * run * Math.exp(-((d + .5) ** 2) * 3) - .12 * run * Math.exp(-((d - .5) ** 2) * 3); } const e = Math.min(1, Math.max(0, Math.min(x - this.x0, this.x1 - x)) / 1.6); return y * Math.sqrt(e * (2 - e));
  }
  tick(t, dt, focus, me) {
    const { f, n } = this; this.v = f.v; this.at += f.v / 40 * dt; if (Math.abs(f.v) > 12 && Math.sign(f.v) !== this.way) { this.way = Math.sign(f.v); this.surge = t; } this.me = me && me[0] > f.x0 && me[0] < f.x1 && me[1] > f.y0 - 10 && me[1] < f.y1 + 20 ? X(me[0]) : null;
    const on = focus > this.x0 - 30 && focus < this.x1 + 30; for (const m of this.meshes) m.visible = on; for (const q of this.floats) q.m.visible = on; if (!on) return;
    for (const m of this.meshes) { const p = m.geometry.attributes.position, u = m.geometry.attributes.uv, far = m.userData.z < 0 ? 1 : 0, map = m.userData.map; for (let i = 0; i <= n; i++) { const x = Math.min(this.x1, this.x0 + i * .5), y = this.y + this.top(x, t, far), s = (x - this.at * (map === 1 ? 1.12 : 1)) / TILE * this.way; p.setXYZ(i * 2, x, map === 0 ? y + .1 : y, m.userData.z); p.setXYZ(i * 2 + 1, x, map === 0 ? Math.max(this.y - .12, y - .4) : this.y - .05, m.userData.z); u.setXY(i * 2, s, 1); u.setXY(i * 2 + 1, s, 0); } p.needsUpdate = u.needsUpdate = true; }
    const w = this.x1 - this.x0; for (const [i, q] of this.floats.entries()) { const k = (((q.o * w + this.at * .92) % w) + w) % w, x = this.x0 + k, e = Math.min(1, k / .8, (w - k) / .8), y = this.top(x, t, 1), tilt = this.top(x + .4, t, 1) - this.top(x - .4, t, 1); q.m.position.set(x, this.y + y + .38 * q.s / .74 - .26, q.z); q.m.rotation.z = tilt * .8 + Math.sin(t * 1.7 + i * 2) * .09; q.m.scale.set(q.s * e * (this.way < 0 && i % 2 ? -1 : 1), q.s * e, 1); }
  }
  dispose() { for (const m of this.maps) m.dispose(); }
}

// ---------- ducts ----------
const MADE = { iron: ['#7a7488', '#4a4458', '#d9a441'], brass: ['#b98a4a', '#5f4327', '#ffce4a'], brick: ['#a8604a', '#4a2a2c', '#d9a441'], glass: ['#3f5f78', '#1f2c44', '#8ff0ff'] };
/** A tall pipe with a mouth at the bottom, and bands round it. It's in two halves, so that you go up between them. The fan under it goes round when it's this one's turn. */
class Duct {
  constructor(scene, L, f) {
    const { x0, x1, duct: [r0, r1, r2, made = 'iron'] } = f, [c, dark, trim] = MADE[made], a = X(x0) - .12, b = X(x1) + .12, w = b - a, y1 = Y(L.top(r0)) - .1, y0 = Y(L.top(r1)), h = y1 - y0, m = (a + b) / 2, put = (A, x, y, z, o = {}) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(A.w, A.h), new THREE.MeshBasicMaterial({ map: tex(A), alphaTest: .4, side: THREE.DoubleSide, ...o })); q.position.set(x, y, z); scene.add(q); return q; }; this.f = f;
    { const W = w + 1.3, A = new Art(W, h + 1, 5, 46), e = W / 2; A.part([[e - w / 2, .8], [e + w / 2, .8], [e + w / 2, h + .95], [e - w / 2, h + .95]], dark, { dots: .2, lo: .3, inside: made === 'brick' ? A.stones(dark, .34, .6) : undefined }); // the back half
      for (let y = 1.1; y < h + .6; y += 1.5) { const p = []; for (let i = 0; i <= 10; i++) p.push([e - w / 2 + w * i / 10, y + Math.sin(i / 10 * Math.PI) * .16]); A.stroke(p, shade(c, -.16), .15); } for (let y = 1.7; y < h; y += 1.5) { const g = A.g; g.strokeStyle = trim; g.globalAlpha = .7; g.lineWidth = .1; g.lineJoin = 'round'; for (const k of [0, .22]) { g.beginPath(); g.moveTo(e - .26, y + k); g.lineTo(e, y + k + .24); g.lineTo(e + .26, y + k); g.stroke(); } g.globalAlpha = 1; }
      A.part([[e - w / 2, .95], [e + w / 2, .95], [e + W / 2 - .06, .2], [e - W / 2 + .06, .2]], shade(dark, -.12), { dots: 0 }); put(A, m, y0 + (h + 1) / 2 - .9, -1.62); }
    { const W = w + 1.6, A = new Art(W, h + 1, 6, 60), e = W / 2, rail = made === 'glass' ? .1 : .17; for (const s of [-1, 1]) A.box(e + s * (w / 2 + .02) - rail / 2, .9, rail, h + .05, c, { dots: .2 }); // the front half: two edges, the bands, and the lip of the mouth
      for (let y = 1.75, i = 0; y < h + .5; y += 1.5, i++) { const p = [], q = [], W2 = w / 2 + .12; for (let j = 0; j <= 10; j++) { const u = -1 + j / 5; p.push([e + u * W2, y - Math.sqrt(1 - u * u * .98) * .2]); q.unshift([e + u * W2, y - Math.sqrt(1 - u * u * .98) * .2 - .15]); } A.part([...p, ...q], c, { dots: 0 }); for (const u of [-.8, 0, .8]) A.round(e + u * W2, y - Math.sqrt(1 - u * u) * .2 - .075, .045, .045, trim, { dots: 0, line: .02 }); }
      const lip = []; for (let j = 0; j <= 12; j++) { const u = -1 + j / 6; lip.push([e + u * (W / 2 - .08), .38 - Math.sqrt(1 - u * u * .98) * .24]); } for (let j = 12; j >= 0; j--) { const u = -1 + j / 6; lip.push([e + u * (w / 2 + .16), .98 - Math.sqrt(1 - u * u * .98) * .2]); } A.part(lip, c, { dots: .3, lo: .25 }); put(A, m, y0 + (h + 1) / 2 - .9, .52); }
    const R = Math.min(1, w * .5), fy = Y(L.top(r2)) + R + .18, A = new Art(2.6, 2.6, 7, 70), g = A.g; A.round(1.3, 1.3, 1.2, 1.2, c, { dots: .2 }); A.round(1.3, 1.3, .98, .98, dark, { dots: 0, lo: 0 }); for (let i = 0; i < 8; i++) A.round(1.3 + Math.cos(i * .785) * 1.09, 1.3 + Math.sin(i * .785) * 1.09, .05, .05, trim, { dots: 0, line: .02 }); void g; put(A, m, fy, -1.71).scale.setScalar(R);
    const B = new Art(2.2, 2.2, 8, 70); for (let i = 0; i < 4; i++) { const q = i * Math.PI / 2, at = (r, d) => [1.1 + Math.cos(q + d) * r, 1.1 + Math.sin(q + d) * r]; B.part([at(.12, -.3), at(.55, -.12), at(.95, .02), at(.92, .5), at(.5, .55), at(.14, .6)], shade(c, .22), { dots: 0 }); } B.round(1.1, 1.1, .2, .2, trim, { dots: 0 }); this.fan = put(B, m, fy, -1.68); this.fan.scale.setScalar(R);
    const C = new Art(2.6, 2.6, 9, 60); for (const x of [.7, 1.3, 1.9]) C.beam(x, .35, x, 2.25, .06, '#3a3446'); put(C, m, fy, -1.65).scale.setScalar(R);
    const F = new Art(.5, 1.7, 10, 70); F.part([[.1, 0], [.4, 0], [.44, .6], [.38, 1.1], [.46, 1.62], [.25, 1.4], [.05, 1.62], [.12, 1.1], [.06, .6]], '#d9573f', { dots: 0 }); this.flag = put(F, 0, 0, 0); this.flag.geometry.translate(0, .85, 0); this.flag.position.set(b - .02, y0 + .15, .56); this.flag.scale.setScalar(.7); this.turn = 0; this.blow = 0; // a strip of red cloth on the lip: up means it's blowing
  }
  tick(t, dt, on) { this.blow += ((on ? 1 : 0) - this.blow) * Math.min(1, dt * 1.6); this.turn -= this.blow * 13 * dt; this.fan.rotation.z = this.turn; const up = this.blow; this.flag.rotation.z = -Math.PI * (1 - up) + Math.sin(t * (4 + up * 9)) * (.06 + up * .22) - up * .5; }
}
const AIR = { plain: ['#ffffff', '#dcebfa'], dust: ['#fff1cf', '#f0cd86'], sap: ['#ffe2a0', '#ffc46a'], bright: ['#d9fbff', '#8ff0ff'] };
/** The wind itself: long lines with a curl at the end, and whatever it has picked up. There's one set, and it goes to whatever is near you and blowing. */
class Draught {
  constructor(scene) {
    this.maps = {}; for (const [k, [a, b]] of Object.entries(AIR)) this.maps[k] = [0, 1, 2].map((n) => { const A = new Art(1.1, 3, n + 2, 60), s = n % 2 ? -1 : 1, X2 = (v) => .55 + s * v; A.stroke([[X2(0), .1], [X2(.1), .8], [X2(-.1), 1.5], [X2(.04), 2.2], [X2(.16), 2.5]], n ? a : b, .11, .03); A.curl(X2(-.02), 2.3, .22, s, n ? a : b, .1, .03); if (n === 1) A.stroke([[X2(-.3), .5], [X2(-.24), 1.1], [X2(-.34), 1.7]], b, .07, .025); return tex(A); });
    this.lines = Array.from({ length: 20 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 3), flatOf(this.maps.plain[0])); m.renderOrder = 8; m.visible = false; scene.add(m); return m; });
    this.bits = Array.from({ length: 10 }, (_, i) => { const A = new Art(.7, .5, i, 60); if (i % 3 === 0) A.part([[.08, .2], [.35, .42], [.64, .3], [.35, .1]], i % 2 ? '#7fae4a' : '#d98a3a', { dots: 0 }); else if (i % 3 === 1) A.part([[.12, .1], [.56, .14], [.6, .42], [.1, .4]], '#fff4d2', { dots: 0 }); else { A.stroke([[.06, .12], [.35, .28], [.64, .38]], '#e8ecf4', .12, .03); } const m = new THREE.Mesh(new THREE.PlaneGeometry(.7, .5), new THREE.MeshBasicMaterial({ map: tex(A), alphaTest: .4, side: THREE.DoubleSide })); m.visible = false; scene.add(m); return m; });
  }
  tick(t, runs, focus, high) {
    let n = 0, k = 0; const hide = (l, i) => { for (; i < l.length; i++) l[i].visible = false; };
    for (const r of runs) { const long = r.up ? r.y1 - r.y0 : r.x1 - r.x0, count = Math.min(r.up ? 10 : 12, Math.ceil(long * .7)), seen = r.up ? 13 : 15, mid = r.up ? Math.min(r.y1 - 4, Math.max(r.y0 + 4, high)) : Math.min(r.x1, Math.max(r.x0, focus)), lo = Math.max(r.up ? r.y0 : r.x0, mid - seen), hi = Math.min(r.up ? r.y1 + 1.5 : r.x1, mid + seen), span = Math.max(3, hi - lo);
      for (let i = 0; i < count && n < this.lines.length; i++) { const m = this.lines[n++], v = (8 + i % 4 * 1.7) / span, q = (i / count + t * v) % 1, side = Math.sin(i * 2.4) * .8 + Math.sin(t * 1.6 + i) * .15, map = this.maps[r.look][i % 3]; if (m.material.map !== map) m.material.map = map; m.visible = true; m.material.opacity = Math.sin(q * Math.PI) * .9; const p = r.up ? q : r.way > 0 ? q : 1 - q; if (r.up) m.position.set((r.x0 + r.x1) / 2 + side * (r.x1 - r.x0) * .42, lo + q * span, i % 2 ? .3 : -.9); else m.position.set(lo + p * span, (r.y0 + r.y1) / 2 + side * (r.y1 - r.y0) * .4, i % 2 ? .3 : -.9); m.rotation.z = r.up ? 0 : -r.way * Math.PI / 2; m.scale.set(.62, (.5 + i % 3 * .16), 1); }
      for (let i = 0; i < 4 && k < this.bits.length; i++) { const m = this.bits[k++], q = (i * .27 + t * (4.5 + i % 2) / span) % 1, side = Math.sin(t * 2.3 + i * 2) * .34; m.visible = true; if (r.up) m.position.set((r.x0 + r.x1) / 2 + side * (r.x1 - r.x0), lo + q * span, -.4 + i % 2 * .6); else m.position.set(lo + (r.way > 0 ? q : 1 - q) * span, (r.y0 + r.y1) / 2 + side * (r.y1 - r.y0), -.4); m.rotation.z = t * 3 + i * 2; const e = Math.min(1, q * 6, (1 - q) * 6); m.scale.set(e * .7 * Math.cos(t * 4 + i), e * .7, 1); } }
    hide(this.lines, n); hide(this.bits, k);
  }
  dispose() { for (const l of Object.values(this.maps)) for (const m of l) m.dispose(); }
}
export const kindOf = (f) => (f.cart || f.glide ? null : f.sap ? 'sap' : f.dust ? 'sand' : 'water');

/** Everything on one island that runs, blows or spins. */
export class Currents {
  streams = new Map(); ducts = null; me = null;
  constructor(scene, land) { this.scene = scene; this.land = land; }
  tick(t, dt, focus, high) {
    const L = this.land, flows = L.flows ?? [], lifts = L.lifts ?? [], shafts = L.shafts ?? []; if (!flows.length && !lifts.length && !shafts.length) return;
    for (const f of flows) { const k = kindOf(f); if (k && !this.streams.has(f)) this.streams.set(f, new Stream(this.scene, f, k)); } for (const s of this.streams.values()) s.tick(t, Math.min(dt, .1), focus, this.me);
    this.ducts ??= shafts.filter((f) => f.duct).map((f) => new Duct(this.scene, L, f)); for (const d of this.ducts) d.tick(t, Math.min(dt, .1), lifts.includes(d.f)); this.air ??= new Draught(this.scene);
    const near = (a, b) => focus > a - 22 && focus < b + 22, look = (f) => (f.sap ? 'sap' : f.dust ? 'dust' : f.tint || f.duct?.[3] === 'glass' ? 'bright' : 'plain'); this.air.tick(t, [...lifts.map((f) => ({ up: true, x0: X(f.x0), x1: X(f.x1), y0: Y(f.y1), y1: Y(f.y0), look: look(f) })), ...flows.filter((f) => f.glide && f.v).map((f) => ({ x0: X(f.x0), x1: X(f.x1), y0: Y(f.y1) + .1, y1: Y(f.y0), way: Math.sign(f.v), look: look(f) }))].filter((r) => near(r.x0, r.x1)), focus, high);
  }
  dispose() { for (const s of this.streams.values()) s.dispose(); this.air?.dispose(); }
}
