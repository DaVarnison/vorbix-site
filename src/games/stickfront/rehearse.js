// The card that opens when you pick a skill in your journal, with the skill being done on it.
// Nothing here is a recording: it's the real rules (brawl.js), really happening, in a very small yard, to straw people who don't mind.
import * as THREE from 'three';
import { Brawl, PASSIVES, SKILLS } from './brawl.js';
import { createCombat } from './combat.js';
import { B, CELL, Land } from './land.js';
import { Sim, TICK } from './sim.js';
import { crossBtn, h } from './ui.js';
import { Batch, Figure } from './world/figures.js';
import { lights } from './world/kit.js';
import { X, Y } from './world/places.js';
import { CALM } from './world/stage.js';

const SIZE = 1.15, ROW = 20, HOME = 1000, WIDE = 11.4, TALL = 5.4, LOW = 1.05; // the yard in world units, and how much ground shows under your feet
const STRAW = [{ top: '#c96a5a', trim: '#8a3f4a' }, { top: '#6f9ad8', trim: '#3f5f9a' }, { top: '#7fae5c', trim: '#4a7f3c' }, { top: '#b58ad8', trim: '#6b4690' }].map((c) => ({ look: { skin: '#f2d28a', hair: '#dba94a', cut: 'messy', beard: 'none', brow: 'up', hat: 'straw', wear: 'tunic', legs: '#c9a05a', boots: '#8a6238', cuffs: '#dba94a', neck: 'scarf', ...c }, color: c.top, dark: c.trim }));
const every = (slot, from, gap, n) => Array.from({ length: n }, (_, i) => [from + i * gap, slot]);

/**
 * What to act out for a skill.
 *   at: where the straw people stand, from you. walk: they come after you. mad: they hit you too. hp: theirs.
 *   mid: what the middle of the picture is, from you. me: your health and life energy to begin with. two: another special it needs.
 *   go: [seconds, 'attack' | 'one' | 'two' | 'let' | 'block' | 'unblock' | what to do]. keys: [from, to, what's held down]. secs: how long before it starts again.
 */
export function plan(cls, k, hand) {
  const S = SKILLS[k], A = SKILLS[S?.attack ? k : hand], swing = A.do === 'swing', gap = Math.max(.3, A.wait + .05), reach = swing ? [56, 104] : A.life < .5 ? [84, 124] : [140, 205], hits = (from, n, g = gap) => (A.hold ? Array.from({ length: Math.ceil(n / 2) }, (_, i) => [[from + i * 1.5, 'attack'], [from + i * 1.5 + 1, 'let']]).flat() : every('attack', from, g, n));
  if (S?.attack) return S.hold ? { at: [120, 185], go: [[.5, 'attack'], [1.55, 'let'], [2.3, 'attack'], [2.5, 'let']], secs: 3.7 } : { at: reach, walk: swing, go: every('attack', .5, gap, swing ? 6 : 4), secs: 1.6 + gap * (swing ? 6 : 4) };
  if (S) {
    const own = { harvest: { at: [-60, 56, 96], mid: 0, me: [25, 100] }, smoke: { at: [-60, 56, 96], mid: 0 }, cyclone: { at: [-60, 56, 96], mid: 0 }, hex: { at: [110, 150, 190], go: [[.6, 'one'], [1.8, 'attack'], [2.3, 'attack'], [2.8, 'attack']], secs: 4 }, icewalk: { at: [150, 215], walk: 1, go: [[1, 'one']], secs: 5 }, kindle: { at: swing ? [56, 96] : [130, 175], go: [[.5, 'one'], ...hits(1.2, 6)], secs: 4.4 }, moons: { at: [-70, 64], walk: 1, mid: 0, secs: 5 }, shooaway: { at: [-60, 56, 96], mid: 0 }, cheek: { at: [46], walk: 1, mad: 1, mid: 30, go: [[.5, 'one']], set: (b) => { b.me.force = 8; }, secs: 4.4 }, bothends: { at: [-120, 80, 150, 210], mid: 45 } }[k], one = [[.6, 'one']];
    const kinds = {
      bolt: { at: [120, 175, 230] }, nova: { at: [-62, 58, 98], mid: 0 }, strike: { at: [105, 165, 225] }, spend: { at: [140, 185, 230] }, wave: { at: [75, 125, 175, 225] }, flurry: { at: [75, 120, 165, 210] }, toss: { at: [50, 165, 205], secs: 4 }, mark: { at: reach, walk: swing, go: [...one, ...hits(1.3, 4)], secs: 4.4 },
      dash: S.back ? { at: [46], mid: -20 } : S.blink ? { at: [70], mid: 90, keys: [[.5, .95, { mx: 1 }]] } : { at: [85, 130], keys: [[.5, .9, { mx: 1 }]] }, mend: { at: [170], me: [30, 100] }, slow: { at: [150, 215], walk: 1, go: [[1, 'one']], secs: 5 },
      call: { at: S.pal === 'hound' ? [120, 160] : [90, 130], hp: 60, go: one, walk: 1, secs: 6 }, sic: { at: [170, 205], secs: 3.2 }, herd: { at: [90, 140, 190, 230], start: -60, mid: 60, secs: 3.4 }, hide: { at: [110], go: [[.6, 'one'], [2, 'attack']], keys: [[1, 1.5, { mx: 1 }]], secs: 3.6 }, light: { at: reach, go: one }, bold: { at: [48, 90], walk: 1, mad: 1, mid: 30, go: [[.6, 'one'], ...hits(1.2, 6)], secs: 4.6 }, haste: { at: reach, walk: swing, go: [...one, ...hits(1.3, 8, .3)], secs: 4.6 }, guard: { at: [-54, 54], mid: 0, walk: 1, mad: 1, secs: 5 }, decoy: { at: [130, 185], walk: 1, mad: 1, secs: 7 }, lamp: { at: [140, 205], secs: 5.5 },
      field: S.flag ? { at: [-54, 54], mid: 0, walk: 1, mad: 1, secs: 5.5 } : { at: [68], me: [30, 100], mid: 40, secs: 5 }, trap: { at: [200], walk: 1, keys: [[1, 1.5, { mx: -1 }]], mid: 60, secs: 5 }, pull: { at: S.all ? [-150, 110, 190] : [190], mid: S.all ? 20 : 95, go: [...one, ...hits(1.7, 2)], secs: 3.8 },
      dare: { at: reach, walk: swing, go: [...one, ...hits(1.4, 9, .24)], secs: 4.8 }, slam: { at: [-56, 58, 96], mid: 0, keys: [[.5, .9, { jump: 1 }]], go: [[.95, 'one']] }, free: { at: [150], mid: 60, wide: 14.5, go: one, keys: [[1.3, 1.6, { jump: 1 }], [1.7, 2.8, { jump: 1, mx: 1 }], [3, 3.6, { jump: 1, mx: -1 }]], secs: 5 },
    };
    return { go: one, secs: 2.9, ...kinds[S.do], ...own };
  }
  const beat = { at: reach, walk: swing, go: hits(.5, 6), secs: 1.8 + gap * 6 }, sore = { at: [48], walk: 1, mad: 1, mid: 30, secs: 4.6 };
  if (k === 'knack' || PASSIVES[k]?.deep) return { seer: { two: 'hex', at: [110, 155, 200], go: [[.5, 'two'], [1.5, 'attack'], [2, 'attack'], [2.5, 'attack']], secs: 3.8 }, reaver: { ...beat, at: [54, 96], me: [100, 100], go: [...hits(.4, 6), [.6 + gap * 6, 'two']], two: 'whirl', mad: 1, set: (b) => { b.me.force = 6; }, secs: 2.4 + gap * 6 }, lampbearer: { at: [48], walk: 1, mad: 1, mid: 30, go: [[.1, 'block']], set: (b) => { b.me.force = 6; }, secs: 4 } }[cls];
  return {
    steady: { ...beat, at: [205, 245], mid: 110 }, showoff: { ...beat, go: hits(.5, 9), secs: 2 + gap * 9 }, grace: { ...beat, me: [100, 5] }, choir: { ...beat, at: [reach[0], reach[1] + 40], go: hits(.5, 9), secs: 2 + gap * 9 },
    badweather: { two: 'icewalk', hand: 'skybolt', at: [-50, 58, 96], mid: 0, go: [[.5, 'two'], [1.5, 'three']], three: 'ringfire', secs: 3.4 }, reaper: { ...beat, hp: 20, me: [100, 10] }, goodboy: { two: 'whistle', at: [120, 160], walk: 1, go: [[.5, 'two']], secs: 6 }, pack: { two: 'whistle', at: [120, 160], walk: 1, go: [[.5, 'two']], secs: 6 }, legion: { ...beat, hp: 20, secs: 5.5 }, twice: { two: 'meteor', at: [105, 165, 225], go: [[.6, 'two']], secs: 4 }, nobody: { ...beat, hp: 15, secs: 4 }, backstab: { two: 'behindyou', at: [150], go: [[.6, 'two']], secs: 2.8 },
    oath: { ...beat, me: [45, 100], hp: 5 }, breather: { ...beat, me: [45, 100], hp: 5 }, tough: sore, rooted: sore, well: { at: [105, 165, 225], two: TWICE[cls], go: [[.6, 'two'], [1.8, 'two']], fast: 1, secs: 3.6 }, echo: { at: [105, 165, 225], two: TWICE[cls], G: { echo: 1 }, go: [[.6, 'two'], [1.8, 'two']], fast: 1, secs: 3.6 }, wrecker: { ...beat, at: [50, 62] },
    weather: { two: 'icewalk', hand: 'skybolt', at: [-50, 58, 96, 190], mid: 30, go: [[.5, 'two'], [1.5, 'three']], three: 'ringfire', secs: 3.6 }, fourth: { ...beat, at: [54, 170], go: hits(.5, 3), secs: 3 }, noon: { two: 'lightfall', at: [90, 155, 220], go: [[.6, 'two']], secs: 3 }, overflow: { two: 'prayer', at: [-60, 58], mid: 0, me: [50, 100], go: [[.8, 'two']], secs: 3 },
    kept: { at: [48, 84, -52], walk: 1, mad: 1, mid: 20, go: [[.1, 'block']], secs: 4 }, strongarm: { ...sore, go: [[.1, 'block']], secs: 4 },
    lungs: { at: [], mid: 0, wide: 14, start: -190, keys: [[.3, 1.35, { mx: 1, run: 1 }], [1.6, 2.65, { mx: -1, run: 1 }]], secs: 3.1 }, highjump: { at: [], wide: 14.5, mid: 0, high: 1, keys: [[.5, 1.4, { jump: 1 }]], secs: 2.6 }, skystep: { at: [], wide: 14.5, mid: 30, start: -40, keys: [[.5, .7, { jump: 1, mx: 1 }], [.7, .95, { mx: 1 }], [.95, 1.2, { jump: 1, mx: 1 }], [1.2, 1.5, { mx: 1 }]], secs: 2.8 },
    cushion: { ...sore, keys: [[.75, .95, { jump: 1 }], [2.2, 2.4, { jump: 1 }]] }, someone: { ...sore, me: [6, 100], secs: 2.9 },
  }[k] ?? beat;
}
const TWICE = { seer: 'meteor', reaver: 'fault', lampbearer: 'lightfall' };

/** The yard behind them, in ink and flat colour like everything else. It never moves, so it's drawn once. */
function yard(w, hi, wide) {
  const c = document.createElement('canvas'); c.width = w; c.height = hi; const g = c.getContext('2d'), u = w / wide, floor = hi - LOW * u, ink = '#2b1a33'; g.lineJoin = g.lineCap = 'round';
  const s = g.createLinearGradient(0, 0, 0, floor); s.addColorStop(0, '#8fc9f2'); s.addColorStop(1, '#fdeccb'); g.fillStyle = s; g.fillRect(0, 0, w, hi);
  const shape = (fill, line, wide, draw) => { g.beginPath(); draw(); g.fillStyle = fill; g.fill(); if (wide) { g.strokeStyle = line; g.lineWidth = wide * u; g.stroke(); } };
  const cloud = (x, y, k) => { for (const [dx, dy, r, col] of [[.12, .1, 1, '#d9c9ea'], [0, 0, 1, '#ffffff']]) { g.beginPath(); for (const [a, b, q] of [[-.75, .1, .3], [-.3, -.12, .42], [.24, -.04, .36], [.68, .14, .25]]) { g.moveTo((x + (a + dx + q) * k) * u, (y + (b + dy) * k) * u); g.arc((x + (a + dx) * k) * u, (y + (b + dy) * k) * u, q * k * r * u, 0, 7); } g.fillStyle = col; g.fill(); } g.strokeStyle = '#a9b8e0'; g.lineWidth = .035 * u; g.beginPath(); for (let a = 0; a < 8; a += .2) { const r = (.24 - a * .026) * k; g.lineTo((x - .28 * k + Math.cos(a + 2) * r) * u, (y - .1 * k + Math.sin(a + 2) * r) * u); } g.stroke(); };
  const isle = (x, y, k) => { const at = (pts) => { g.moveTo((x + pts[0][0] * k) * u, (y + pts[0][1] * k) * u); for (let i = 1; i < pts.length; i += 2) g.quadraticCurveTo((x + pts[i][0] * k) * u, (y + pts[i][1] * k) * u, (x + pts[i + 1][0] * k) * u, (y + pts[i + 1][1] * k) * u); }, rock = [[-1, 0], [-.95, .3], [-.62, .34], [-.6, .7], [-.3, .66], [-.2, 1.1], [.02, 1], [.1, .72], [.34, .62], [.5, .34], [.72, .32], [1.02, .26], [1, 0]];
    shape('#c3b0dc', '#8b78b5', 0, () => at(rock)); shape('#a893cb', '', 0, () => at([[.1, .1], [.16, .5], [.02, 1], [.1, .72], [.34, .62], [.5, .34], [.72, .32], [1.02, .26], [1, 0]])); g.beginPath(); at(rock); g.strokeStyle = '#8b78b5'; g.lineWidth = .045 * u; g.stroke();
    shape('#cfe8b4', '#8b78b5', .045, () => at([[-1.06, .02], [-1, -.2], [-.6, -.18], [-.3, -.42], [.1, -.26], [.6, -.3], [.8, -.1], [1.12, -.1], [1.06, .04], [.5, .2], [0, .1], [-.5, .2], [-1.06, .02]])); shape('#b7a0d2', '#8b78b5', .04, () => at([[-.1, -.24], [-.12, -.5], [-.08, -.72], [.1, -.98], [.28, -.7], [.26, -.5], [.26, -.24]])); };
  isle(9.6, 1.9, .75); if (wide > 12) cloud(12.6, 1.5, .8); cloud(2, 1, .95); cloud(8.2, .85, .7); cloud(5.4, 2.35, .6);
  shape('#a9cf8f', '#6f9a6a', .045, () => { g.moveTo(-9, floor); for (let i = 0; i <= 12; i++) g.lineTo(i * w / 12, floor - (.75 + Math.sin(i * 1.3) * .22 + Math.sin(i * .6) * .3) * u); g.lineTo(w + 9, floor); g.closePath(); });
  for (let i = 0; i < 17; i++) { const x = (i * .92 + .1) * u, t = Math.sin(i * 7) * .05 * u, q = floor - (1.02 + Math.sin(i * 3) * .06) * u; shape('#c08a52', ink, .045, () => { g.moveTo(x, floor + 4); g.lineTo(x + t, q); g.lineTo(x + t + .13 * u, q - .14 * u); g.lineTo(x + t + .27 * u, q + .02 * u); g.lineTo(x + .27 * u, floor + 4); g.closePath(); }); g.fillStyle = 'rgba(84, 44, 96, .28)'; g.fillRect(x + .17 * u, q + .1 * u, .08 * u, floor - q); }
  for (const y of [.36, .76]) shape('#d6a066', ink, .045, () => { g.moveTo(-9, floor - y * u); for (let i = 0; i <= 8; i++) g.lineTo(i * w / 8, floor - (y + Math.sin(i * 2 + y) * .025) * u); for (let i = 8; i >= 0; i--) g.lineTo(i * w / 8, floor - (y - .15 + Math.sin(i * 2.4) * .02) * u); g.closePath(); });
  shape('#9a6a48', ink, 0, () => g.rect(0, floor, w, hi)); g.fillStyle = 'rgba(84, 44, 96, .3)'; for (let i = 0; i < 11; i++) { g.beginPath(); g.ellipse((i * 1.4 + .5) * u, floor + (.62 + (i % 3) * .13) * u, (.2 + (i % 2) * .1) * u, .09 * u, 0, 0, 7); g.fill(); }
  shape('#7fbf5a', ink, .06, () => { g.moveTo(-9, floor); for (let i = 0; i <= 24; i++) g.lineTo(i * w / 24, floor + Math.sin(i * 2.1) * .012 * u); for (let i = 38; i >= -1; i--) g.quadraticCurveTo((i + .5) * w / 38, floor + (.42 + (i % 3) * .06) * u, i * w / 38, floor + .2 * u); g.closePath(); }); g.fillStyle = '#a9dc78'; g.fillRect(0, floor + .035 * u, w, .07 * u);
  return c;
}

let kit = null; // one small 3D canvas, made the first time and kept, however many cards you open
function theatre() {
  if (kit) return kit; const canvas = document.createElement('canvas'), gl = new THREE.WebGLRenderer({ canvas, antialias: true }), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, WIDE / TALL, .5, 200), sun = lights(scene, 'day', { span: 14, at: [X(HOME), 6, 0] }), batch = new Batch(scene, 1400); sun.castShadow = false; scene.fog = null; batch.lined = true;
  const land = new Land({ cols: 100, rows: 24, y0: 200 }); for (let c = 0; c < 100; c++) for (let r = ROW; r < 24; r++) land.set(c, r, B.grass ?? 1); return kit = { canvas, gl, scene, cam, batch, land };
}

/** Acts a skill out, over and over, until it's taken off the page. o: { cls, k, hand, arm, look(), weapon } */
export function rehearse(o) {
  const { canvas, gl, scene, cam, batch, land } = theatre(), P = plan(o.cls, o.k, o.hand), S = SKILLS[o.k], floor = land.top(ROW), ratio = Math.min(2, devicePixelRatio || 1), body = new Figure(), life = h('i'), power = h('i');
  const stage = { jolt: 0, w: 1, h: 1, pos: new THREE.Vector3(), spot(v) { const q = v.clone().project(cam); return [(q.x + 1) / 2 * stage.w, (1 - q.y) / 2 * stage.h]; } };
  let now = 0, prev = null, acc = 0, stopped = 0, bits = [], b, sim, hero, from, done, memo, yaw = -.25, round = 0, lit = 0, held = {};
  const combat = createCombat({ stage, me: o.look, bits: () => bits, stop(n) { stopped = n; }, shield(hit) { if (hit != null) lit = now + .3; return Math.max(0, (lit - now) / .3); }, wave() {}, press() {}, release() {}, pause() {}, hush: () => round > 1 }); combat.setLooks(Object.fromEntries(STRAW.map((l, i) => [`Straw ${i + 1}`, l])));
  const burst = (x, y, color, n = 10) => { for (let i = 0; i < n; i++) bits.push({ x: X(x), y: Y(y), z: 0, vx: (Math.random() - .5) * 5, vy: Math.random() * 5, born: now, life: .6 + Math.random() * .3, color, spark: 1 }); };
  const wipe = h('.sf-turnpage'), el = h('.sf-yard', { role: 'img', 'aria-label': 'What it looks like when you do it' }, canvas, combat.bars, h('.sf-yardbars', {}, h('.sf-life', { title: 'Health' }, life), h('.sf-life.force', { title: 'Life energy' }, power)), wipe);
  function begin() {
    const x = HOME + (P.start ?? 0); round++; sim = new Sim({ land, roam: true, crates: false, teams: [{ faction: 'vanguard', fighters: [{ name: 'You', cls: o.cls, x, y: floor }] }, { faction: 'tide', fighters: [] }] }); hero = sim.units[0]; hero.twice = true; hero.high = !!P.high; hero.face = 1; from = [hero.x, hero.y]; done = 0; memo = {}; acc = 0; held = {}; combat.clear(); bits = [];
    const [hp, force] = (P.me ?? [100, 100]).map((n, i) => n / (i ? 4 : 2)), extra = PASSIVES[o.k]?.fx ?? {}, mid = HOME + (P.mid ?? 95); let seed = 7; const loads = { attack: S?.attack ? o.k : P.hand ?? o.hand, one: S && !S.attack ? o.k : null, two: P.two ?? null, three: P.three ?? null };
    b = new Brawl({ land, hero, hp: 50 + (extra.hp ?? 0), force: 30 + (extra.force ?? 0), loads, arm: o.arm, hard: 'easy', bounds: [mid - 215, mid + 215], gifts: { ...extra, ...P.G, knack: o.cls }, rng: () => (seed = seed * 16807 % 2147483647) / 2147483647, foes: P.at.map((d, i) => ({ name: `Straw ${i + 1}`, hp: P.hp ?? 90, x: HOME + d, y: floor, kind: 'grunt' })) });
    b.me.hp = Math.min(b.me.maxHp, hp + (extra.hp ?? 0)); b.me.force = Math.min(b.me.maxForce, force + (extra.force ?? 0)); b.me.lives = 1; for (const f of b.foes) { if (!P.walk) f.F = { ...f.F, walk: 0 }; f.u.face = Math.sign(hero.x - f.u.x) || -1; f.rest = P.mad ? .5 : 9; } P.set?.(b); combat.build(b, { fighting: true });
    stage.mid = X(mid);
  }
  const act = { let: () => b.release(), block: () => { memo.guard = true; }, unblock: () => { memo.guard = false; b.block(false); } };
  function tick() {
    held = P.keys?.find(([t0, t1]) => b.t >= t0 && b.t < t1)?.[2] ?? {}; from = [hero.x, hero.y]; for (const f of [...b.foes, ...b.friends, ...b.shots]) { f.at = f.u ? [f.u.x, f.u.y] : 0; if (!f.u) f.from = [f.x, f.y]; }
    sim.sprint = 1.2; sim.command(0, { c: 'move', mx: b.me.dug > 0 ? 0 : held.mx ?? 0, jump: !!held.jump, down: false, run: !!held.run }); sim.step(); hero.hp = 999; for (const e of sim.events) if (e[0] === 'puff') for (let i = 0; i < 12; i++) bits.push({ x: X(e[1]) + (i % 6 - 2.5) * .16, y: Y(e[2]) - .1 + (i > 5 ? .12 : 0), z: 0, vx: (i % 6 - 2.5) * .5, vy: .7, born: now, life: .5, color: '#ffffff', size: .22 }); sim.events = [];
    if (P.fast && b.me.cool.two > .5) b.me.cool.two = .5; for (const f of b.foes) { if (!P.walk) f.stuck = 0; if (!P.mad) { f.rest = 9; f.act = null; } } if (memo.guard && !b.me.block) b.block(true); P.each?.(b, b.t, memo);
    while (P.go?.[done] && b.t >= P.go[done][0]) { const q = P.go[done++][1]; act[q] ? act[q]() : b.press(q); } b.step(held.mx ?? 0); combat.hear(burst, now);
    if (b.t >= P.secs && !CALM) { wipe.classList.remove('go'); void wipe.offsetWidth; wipe.classList.add('go'); memo.over = now + .22; }
  }
  function frame(ms) {
    if (!el.isConnected) { if (prev != null || ms - (rehearse.t0 ?? ms) > 1500) return combat.clear(); requestAnimationFrame(frame); return; } const t = ms / 1000, dt = Math.min(.1, prev == null ? 0 : t - prev); prev = t; now += dt; requestAnimationFrame(frame);
    const w = el.clientWidth, hi = el.clientHeight, wide = P.wide ?? WIDE; if (!w || !hi) return; if (scene.wide !== wide || w !== stage.w || hi !== stage.h || !scene.background) { scene.wide = wide; stage.w = w; stage.h = hi; gl.setPixelRatio(ratio); gl.setSize(w, hi, false); scene.background?.dispose?.(); const pic = new THREE.CanvasTexture(yard(Math.round(w * ratio), Math.round(hi * ratio), wide)); pic.colorSpace = THREE.SRGBColorSpace; scene.background = pic; }
    if (memo.over) { if (now >= memo.over) begin(); } else if (stopped > 0) stopped -= dt; else { acc += dt; while (acc >= TICK && !memo.over && !(CALM && b.t >= P.secs)) { acc -= TICK; tick(); } }
    const k = Math.min(1, acc / TICK), x = from[0] + (hero.x - from[0]) * k, y = from[1] + (hero.y - from[1]) * k, m = b.me, L = o.look(), moving = hero.ground && Math.abs(hero.vx) > 12, high = wide * hi / w, far = high / 2 / Math.tan(cam.fov * Math.PI / 360), J = () => (CALM ? 0 : (Math.random() - .5) * Math.min(.25, stage.jolt)); stage.jolt *= Math.exp(-dt * 6);
    cam.aspect = w / hi; cam.position.set(stage.mid + J(), Y(floor) - LOW + high / 2 + J(), far); cam.rotation.set(0, 0, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); yaw += ((hero.face > 0 ? -.25 : .25 - Math.PI) - yaw) * Math.min(1, dt * 13);
    body.draw(batch, dt, { ...L, x: X(x), y: Y(y), z: 0, yaw, s: SIZE * (L.tall ?? 1), arms: o.weapon ?? null, weapon: m.carry ? null : m.held, el: m.el, loose: hero.loose, push: Math.sign(hero.vx) * hero.face || -1, fired: b.t - m.firedAt < .16, how: m.how, hit: b.t - m.hitAt < .12, lift: !!m.carry, charge: b.charge ? b.charge.t / b.charge.max : 0, pose: m.hp <= 0 ? 'lie' : m.block ? 'guard' : moving ? 'walk' : b.fighting ? 'aim' : 'idle', speed: Math.abs(hero.vx) / 40, vy: -hero.vy, step: 9, air: !hero.ground, time: now });
    combat.draw(batch, dt, now, k, SIZE); combat.paint(); batch.lined = false; bits = bits.filter((p) => now - p.born < p.life); for (const p of bits) { const q = now - p.born, at = [p.x + p.vx * q, p.y + p.vy * q - 7 * q * q, p.z]; if (p.spark) batch.spark(at, .07 * (1 - q / p.life), p.color); else batch.box(at, p.size, p.size, p.size, p.color, q * 3, q * 2); } batch.lined = true;
    life.style.width = `${Math.max(0, m.hp / Math.max(65, m.maxHp) * 100)}%`; power.style.width = `${Math.max(0, m.force / Math.max(33, m.maxForce) * 100)}%`; batch.flush(); gl.render(scene, cam);
  }
  begin(); rehearse.t0 = performance.now(); requestAnimationFrame(frame); el.peek = () => ({ b, hero, P }); return el;
}

/** The card itself. o: { name, kind, about, stat, note, film (what rehearse() wants), acts: buttons, was: the card it takes over from, shut() } */
export function skillCard(o) {
  const shut = () => { veil.remove(); o.shut?.(); }, film = o.was?.film === o.film.k ? o.was.querySelector('.sf-yard') : rehearse(o.film);
  const veil = h('.sf-veil.thin.sf-skillveil', { onclick: (e) => e.target === veil && shut() }, h(`.sf-skillcard${o.was ? '.still' : ''}`, { role: 'dialog', 'aria-modal': 'true', 'aria-label': o.name }, crossBtn(shut), film, h('.sf-skillsay', {}, h('small', {}, o.kind), h('h2', {}, o.name), h('p', {}, o.about), o.stat ? h('b', {}, o.stat) : null, o.note ? h('span', {}, o.note) : null, o.acts.length ? h('.sf-row', {}, ...o.acts) : null)));
  veil.film = o.film.k; o.was?.remove(); return veil;
}
