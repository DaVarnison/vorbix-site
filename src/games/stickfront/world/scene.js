// Plays a story scene: people walk, turn to whoever is talking, and the camera follows.
import { CAST } from '../story.js';
import { figure } from './figures.js';
import { fieldOf, set } from './places.js';
import { SKIES } from './kit.js';

const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
export class Scene {
  constructor(stage, def) {
    this.stage = stage; this.def = def; this.people = new Map(); this.speaker = null; this.last = null; this.side = 1; this.now = 0;
    this.ink = def.sky === 'night' ? '#e4e6ff' : '#20263a';
    if (def.at === 'sky') { this.place = stage.sky(); if (def.sink != null) this.place.sinkTo = def.sink; }
    else { this.place = stage.go(set(def.at, def.sky)); if (def.chain) this.place.chain = def.chain; }
    for (const [name, [x, z = 0, pose = 'idle', o = {}]] of Object.entries(def.cast ?? {})) {
      const c = CAST[name] ?? {}; this.people.set(name, { x, z, tx: x, tz: z, yaw: x > 0 ? Math.PI + .7 : -.7, pose, walk: 0, off: x * 1.7, nation: c.side ?? 'vanguard', hat: c.hat ?? 'helm', cape: c.cape, s: c.small ? 1.28 : 1.6, weapon: null, ...o });
    }
    const tick = this.tick ??= this.place.tick; // draw our people along with the place
    this.place.tick = (t, dt, cam) => { tick(t, dt, cam); this.update(t, dt); };
    this.stop = () => { this.place.tick = tick; };
    if (def.at !== 'sky') this.wide(true);
  }
  far(d) { const a = this.stage.w / this.stage.h; return d * Math.min(2, Math.max(1, 1.15 / a)); }
  wide(cut, o) { this.side *= -1; const d = this.far(11.5); this.stage.shot([this.side * 3.2, 3.6, d], [0, .15, -1.2], { cut, ease: .7, ...o }); if (cut) this.stage.to.pos.z -= 1.6; }

  /** One line of the script. d: { go, pose, cam, fx } are all optional. */
  beat([who, , d = {}]) {
    const p = this.people.get(who), S = this.stage;
    if (who && who !== this.speaker) this.last = this.speaker;
    this.speaker = p ? who : null;
    for (const [n, [x, z]] of Object.entries(d.go ?? {})) { const a = this.people.get(n); a.tx = x; a.tz = z; }
    for (const [n, pose] of Object.entries(d.pose ?? {})) { const a = this.people.get(n); a.pose = pose; if (pose === 'lie') a.fall = 0; }
    if (d.fx === 'quake') S.jolt = .7; if (d.fx === 'bolt' || d.fx === 'break') { S.jolt = .5; this.bolt = this.now || -1; } if (d.fx === 'break') this.place.chain = 'falling'; if (d.fx === 'mend') this.place.chain = 'whole';
    if (d.sink != null) this.place.sinkTo = d.sink;
    const cam = d.cam ?? (p ? who : 'wide'), f = this.people.get(cam);
    if (this.def.at === 'sky') S.visit(d.cam ?? 'world', { ease: .8 });
    else if (f) { const s = f.tx > 0 ? -1 : 1, r = this.far(4.7); S.shot([f.tx + s * 1.9, 1.95, f.tz + r], [f.tx + s * .45, .82, f.tz], { ease: 2.6 }); }
    else if (cam === 'sea') S.shot([2, 3, this.far(9.5)], [0, 3.4, -40], { ease: .9 });
    else if (cam === 'edge') S.shot([6.5, 4.6, this.far(13.5)], [10.4, -1, -1], { ease: 1.2 });
    else if (cam === 'high') S.shot([4, 8, this.far(15)], [0, -1.6, -1], { ease: .8 });
    else this.wide(false);
  }
  update(t, dt) {
    if (this.bolt === -1 || this.bolt === 0) this.bolt = t; this.now = t;
    const b = this.place.batch, sp = this.people.get(this.speaker), prev = this.people.get(this.last);
    for (const [name, a] of this.people) {
      const dx = a.tx - a.x, dz = a.tz - a.z, d = Math.hypot(dx, dz), moving = d > .06, face = -Math.PI / 2;
      let want = a.yaw;
      if (moving) { const v = Math.min(d, dt * (a.run ? 4.6 : 2.5)); a.x += dx / d * v; a.z += dz / d * v; a.walk += v * 5.4; want = Math.atan2(-dz, dx); }
      else { const o = a === sp ? (prev && prev !== a ? prev : [...this.people.values()].find((q) => q !== a)) : sp; if (o) want = turn(Math.atan2(-(o.z - a.z), o.x - a.x), face, a === sp ? .42 : .25); else want = turn(a.x > 0 ? Math.PI : 0, face, .5); }
      a.yaw = turn(a.yaw, want, 1 - Math.exp(-dt * 7));
      if (a.pose === 'fall') { a.fall = (a.fall ?? 0) + dt; if (this.place.edge) { this.place.edge.position.y = -1.6 * a.fall * a.fall; this.place.edge.rotation.z = -a.fall * .12; } } // off the edge
      const lie = a.pose === 'lie', y = a.pose === 'fall' ? -1.6 * a.fall * a.fall : lie ? -.42 : 0;
      if (y > -30) figure(b, { ...a, y, ink: this.ink, pose: moving ? 'walk' : a.pose === 'fall' ? 'cheer' : a.pose === 'idle' && a === sp ? 'talk' : a.pose, tumble: lie ? 1.45 : a.pose === 'fall' ? Math.max(0, a.fall - 1.2) * .5 : 0, time: t + a.off });
    }
    if (this.place.fire) { const [x, y, z] = this.place.fire; for (let i = 0; i < 9; i++) { const k = (t * 1.3 + i / 9) % 1; b.spark([x + Math.sin(i * 9 + t * 3) * .22 * (1 - k), y + k * 1.1, z + Math.cos(i * 5) * .18], .2 * (1 - k), k < .35 ? '#ffe08a' : '#ff8a3a'); } }
    const age = t - (this.bolt ?? -99);
    if (age < .5 && (age < .14 || age > .24)) { let p = [6.4, 17, -1.5]; for (let i = 0; i < 6; i++) { const q = [p[0] - 1 + Math.sin(i * 7.3) * 1.5, p[1] - 2.8, p[2] + .25]; b.beam(p, q, .09, '#ffffff'); p = q; } }
  }
}
