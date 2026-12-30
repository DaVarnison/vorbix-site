// The one 3D canvas behind everything, and its camera.
import * as THREE from 'three';
import { SKIES } from './kit.js';
import { ISLES, theSky } from './places.js';

const V = (a) => new THREE.Vector3(...a);
export const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;

export class Stage {
  constructor(canvas) {
    this.canvas = canvas; this.gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.gl.shadowMap.enabled = true; this.gl.shadowMap.type = THREE.PCFShadowMap;
    this.cam = new THREE.PerspectiveCamera(40, 1, .5, 900);
    this.pos = V([0, 26, 60]); this.look = V([0, 6, -20]); this.to = { pos: this.pos.clone(), look: this.look.clone(), ease: 2, drift: 0 };
    this.jolt = 0; this.steady = CALM; this.place = this.home = null; this.rect = null; this.born = 0; this.ratio = Math.min(2, devicePixelRatio || 1); this.slow = 0; this.w = this.h = 1;
    new ResizeObserver(() => this.size()).observe(canvas.parentElement); this.size();
  }
  size() {
    const r = this.canvas.parentElement.getBoundingClientRect(); this.w = Math.max(1, r.width); this.h = Math.max(1, r.height);
    this.fresh = true; // the canvas is resized just before the next drawing, because resizing wipes it
  }
  /** Show another place. The menu's sky is kept, everything else is thrown away when you leave it. */
  go(place) {
    if (place === this.place) return place;
    if (this.place && this.place !== this.home && this.place !== this.chart) this.place.dispose();
    this.place = place; this.rect = null; this.t0 = null; return place;
  }
  sky() { this.home ??= theSky(); return this.go(this.home); }

  /** All of Windloft from above. make() builds it the first time. */
  world(make) { this.chart ??= make(); return this.go(this.chart); }
  /** Where a point in the world is on the screen, in pixels, or null if it's behind the camera. */
  spot(v) { const q = v.clone().project(this.cam); return q.z > 1 ? null : [(q.x + 1) / 2 * this.w, (1 - q.y) / 2 * this.h]; }

  /** Glide (or cut) the camera. drift makes it circle its subject slowly. */
  shot(pos, look, { cut = false, ease = 1.8, drift = 0 } = {}) {
    this.rect = this.dive = null; this.to = { pos: V(pos), look: V(look), ease, drift, born: this.now ?? 0 };
    if (cut) { this.pos.copy(this.to.pos); this.look.copy(this.to.look); }
  }
  /** Fly to a nation's island, or 'world' for all of them. */
  visit(name, o = {}) {
    const tall = this.w / this.h < 1, i = ISLES[name], y = -(this.home?.sinkTo ?? 0);
    if (name === 'low') return this.shot([-3, 5, 27], [4, 5, -30], { ease: .7, drift: .05, ...o });
    if (!i) return this.shot(tall ? [-12, 26, 58] : [-20, 21, 46], tall ? [-23, 2, -12] : [-26, 5.5, -30], { ease: .9, drift: .07, ...o });
    const k = tall ? 1.45 : 1; // keep the island on the right, clear of the menu
    this.shot([i.x - 4, i.y + 10 * k + y, i.z + 31 * k], [i.x - (tall ? 0 : 8), i.y + (tall ? -5 : 2.4) + y, i.z], { ease: 1.1, drift: .1, ...o });
  }
  /** Drops the camera from where it is to somewhere else: slowly, and then not slowly. each(k) is told how far along it is. */
  fly(pos, look, secs, each) { this.dive = { k: 0, secs, p: this.pos.clone(), l: this.look.clone(), pos: V(pos), look: V(look), each }; }
  /** Ease from wherever the camera is now into whatever it does next. */
  glide(secs = 1.1) { const c = this.cam; this.mix = { k: 0, secs, p: c.position.clone(), q: c.quaternion.clone(), m: c.projectionMatrix.clone() }; }
  get gliding() { return !!this.mix; }
  /** Battle camera: r is the slice of the z = 0 plane that must fill the screen exactly. */
  frame(r) { this.rect = r; }

  draw(now, dt) {
    const p = this.place; this.now = now; if (!p) return;
    const c = this.cam, shake = this.steady ? 0 : this.jolt; this.jolt *= Math.exp(-dt * 5); const J = () => (Math.random() - .5) * shake;
    if (this.rect) {
      const { l, r, t, b } = this.rect, D = 34, cx = (l + r) / 2 + (CALM ? 0 : Math.sin(now * .17) * .7), cy = (t + b) / 2 + 3.4, n = .5, k = n / D;
      c.position.set(cx + J(), cy + J(), D); c.rotation.set(0, 0, 0); c.updateMatrixWorld();
      c.projectionMatrix.makePerspective((l - cx) * k, (r - cx) * k, (t - cy) * k, (b - cy) * k, n, 900); c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    } else if (this.dive) {
      const g = this.dive; g.k = Math.min(1, g.k + dt / g.secs); const e = g.k ** 2.6, l = 1 - (1 - g.k) ** 2; this.pos.lerpVectors(g.p, g.pos, e); this.look.lerpVectors(g.l, g.look, l * .7 + e * .3); c.fov = 40 + e * 14; c.aspect = this.w / this.h; c.position.copy(this.pos); c.lookAt(this.look); c.updateProjectionMatrix(); g.each?.(g.k);
    } else {
      const g = this.to, k = 1 - Math.exp(-dt * g.ease), a = CALM ? 0 : Math.sin((now - g.born) * .22) * g.drift, dx = g.pos.x - g.look.x, dz = g.pos.z - g.look.z;
      this.pos.lerp(new THREE.Vector3(g.look.x + dx * Math.cos(a) - dz * Math.sin(a), g.pos.y, g.look.z + dx * Math.sin(a) + dz * Math.cos(a)), k); this.look.lerp(g.look, k);
      c.fov = 40; c.aspect = this.w / this.h; c.position.set(this.pos.x + J(), this.pos.y + J(), this.pos.z); c.lookAt(this.look); c.updateProjectionMatrix();
    }
    if (this.mix) { // blend the last view into this one, lens and all
      const g = this.mix; g.k += dt / g.secs; const e = g.k >= 1 ? 1 : g.k * g.k * (3 - 2 * g.k); this.pos.copy(c.position);
      if (g.k < 1) { c.position.lerpVectors(g.p, c.position, e); c.quaternion.slerpQuaternions(g.q, c.quaternion.clone(), e); c.projectionMatrix.elements.forEach((v, i, a) => { a[i] = g.m.elements[i] + (v - g.m.elements[i]) * e; }); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.updateMatrixWorld(); } else this.mix = null;
    }
    if (this.fresh) { this.fresh = false; this.gl.setPixelRatio(this.ratio); this.gl.setSize(this.w, this.h, false); }
    p.tick(now, dt, c); p.batch.flush(); this.gl.render(p.scene, c);
    // Slow device? Draw fewer pixels, then drop the shadows.
    if (dt > .034) this.slow += dt; else this.slow = Math.max(0, this.slow - dt * .7);
    if (this.slow > 2.5 && document.visibilityState === 'visible') { this.slow = 0; if (this.ratio > .8) { this.ratio = Math.max(.75, this.ratio * .72); this.size(); } else this.gl.shadowMap.autoUpdate = false; }
  }
}
