// Fighting in the adventure: it happens right where you're standing, all at once, and you are only ever yourself.
// No drawing and no page in here, so the tests can play whole fights. adventure.js draws what's in it and reads `events`.
//
// ADDING A SKILL: put it in SKILLS and list it under a class in PATHS (or in SHARED). `do` says how it works:
//   bolt  flies (n, spread, speed, drop, life, pierce, splash, freeze, push, hold: seconds to charge it fully)
//   swing hits what's just in front     nova  hits everyone around you     strike  falls on whoever is nearest
//   dash  carries you through people    guard makes you harder to hurt     mend    gives health back     slam  straight down
// ADDING AN ENEMY, OR A BOSS: put it in FOES. It picks the first move that reaches you and isn't resting, and always
//   shows it coming for `wind` seconds. A boss is just one of these with more moves; `below` keeps a move back until its health is low.
import { B, BLOCKS, CELL } from './land.js';
import { Sim, TICK, TALL, CHEST } from './sim.js';

const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
export const SKILLS = {
  // what the attack button does
  longbow:   { name: 'Longbow', about: 'One straight, hard shot', icon: 'bow', attack: 1, held: 'rifle', do: 'bolt', dmg: 15, wait: .5, speed: 640, color: '#8ff0ff' },
  quickbow:  { name: 'Quick bow', about: 'Lots of little shots', icon: 'bow', attack: 1, held: 'rifle', do: 'bolt', dmg: 8, wait: .24, speed: 600, color: '#c9f7ff' },
  scatter:   { name: 'Scatterbow', about: 'Five short bolts at once. Get close', icon: 'fan', attack: 1, held: 'shotgun', do: 'bolt', n: 5, spread: .3, dmg: 5, wait: .65, speed: 560, life: .34, color: '#ffe08a' },
  footwork:  { name: 'Footwork', about: 'Quick kicks, no bow', icon: 'kick', attack: 1, held: 'kick', do: 'swing', dmg: 13, wait: .34, reach: 58, push: 120, color: '#ffffff' },
  bombs:     { name: 'Storm bombs', about: 'Thrown in an arc. Catches a crowd', icon: 'bomb', attack: 1, held: 'grenade', do: 'bolt', dmg: 20, wait: .8, speed: 430, drop: 700, splash: 62, push: 160, color: '#9ff4ff' },
  airstrike: { name: 'Air strike', about: 'Hold to charge it, let go to send a blade of air', icon: 'air', attack: 1, held: 'kick', do: 'bolt', hold: .9, dmg: 11, wait: .42, speed: 480, life: .75, pierce: 1, push: 200, shape: 'air', color: '#dff6ff' },
  rocket:    { name: 'Skyrocket', about: 'Slow, loud and enormous', icon: 'bomb', attack: 1, held: 'rocket', do: 'bolt', dmg: 32, wait: 1.15, speed: 420, splash: 70, push: 240, color: '#ffb347' },
  fire:      { name: 'Firebolt', about: 'Skystone, asked to be warm', icon: 'fire', attack: 1, held: 'staff', do: 'bolt', dmg: 14, wait: .5, speed: 500, splash: 30, color: '#ff9a3c' },
  frostbolt: { name: 'Frostbolt', about: 'Softer, but it slows people down', icon: 'ice', attack: 1, held: 'staff', do: 'bolt', dmg: 11, wait: .5, speed: 520, slow: 1.4, color: '#a8e8ff' },
  // the two buttons beside it
  heavy:   { name: 'Heavy bolt', about: 'Goes through everyone in the way', icon: 'bow', do: 'bolt', dmg: 34, wait: 6, speed: 760, pierce: 1, push: 260, color: '#ffffff' },
  leap:    { name: 'Spring back', about: 'Hop away, and nothing can touch you', icon: 'wing', do: 'dash', back: 1, wait: 5, go: 420, safe: .5 },
  volley:  { name: 'Volley', about: 'Six bolts in a fan', icon: 'fan', do: 'bolt', n: 6, spread: .5, dmg: 11, wait: 8, speed: 600, color: '#8ff0ff' },
  snare:   { name: 'Cold snare', about: 'Freezes the first one it hits', icon: 'ice', do: 'bolt', dmg: 8, wait: 9, speed: 560, freeze: 2.6, color: '#a8e8ff' },
  dash:    { name: 'Dash', about: 'Straight through them', icon: 'wing', do: 'dash', wait: 4, go: 560, safe: .35, dmg: 16 },
  spin:    { name: 'Whirl', about: 'Kicks everyone near you', icon: 'kick', do: 'nova', dmg: 20, wait: 6, r: 74, push: 300 },
  ghost:   { name: 'Now you see me', about: 'Nothing can touch you for 2 seconds', icon: 'wing', do: 'guard', wait: 13, secs: 2, take: 0 },
  storm9:  { name: 'Everything at once', about: 'Nine bolts, everywhere', icon: 'fan', do: 'bolt', n: 9, spread: 1.1, dmg: 9, wait: 10, speed: 560, life: .5, color: '#ffe08a' },
  thunder: { name: 'Thunder', about: 'Falls on whoever is nearest', icon: 'bolt', do: 'strike', dmg: 28, wait: 6, r: 40, far: 420 },
  gale:    { name: 'Gale', about: 'Blows everybody away', icon: 'air', do: 'nova', dmg: 7, wait: 7, r: 140, push: 460 },
  chain:   { name: 'Chain lightning', about: 'Three of them get it', icon: 'bolt', do: 'strike', n: 3, dmg: 20, wait: 9, r: 34, far: 480 },
  hail:    { name: 'Hail', about: 'Three bombs, one throw', icon: 'bomb', do: 'bolt', n: 3, spread: .5, dmg: 17, wait: 9, speed: 430, drop: 700, splash: 58, push: 140, color: '#9ff4ff' },
  pound:   { name: 'Ground pound', about: 'Shakes the floor on both sides', icon: 'slam', do: 'nova', dmg: 26, wait: 7, r: 104, push: 280 },
  stand:   { name: 'Stand firm', about: 'Take a quarter of the damage for 4 seconds', icon: 'shield', do: 'guard', wait: 12, secs: 4, take: .25 },
  bull:    { name: 'Bull rush', about: 'Shoulder first', icon: 'wing', do: 'dash', wait: 6, go: 520, safe: .4, dmg: 26, push: 340 },
  barrage: { name: 'Barrage', about: 'Three rockets', icon: 'bomb', do: 'bolt', n: 3, spread: .24, dmg: 22, wait: 12, speed: 420, splash: 60, push: 220, color: '#ffb347' },
  frost:   { name: 'Freeze', about: 'Holds one of them still', icon: 'ice', do: 'bolt', dmg: 10, wait: 7, speed: 520, splash: 40, freeze: 2.4, color: '#a8e8ff' },
  blink:   { name: 'Blink', about: 'Be over there instead', icon: 'wing', do: 'dash', wait: 5, go: 720, safe: .4, blink: 1 },
  meteor:  { name: 'Falling star', about: 'Big. Hot. From above', icon: 'fire', do: 'strike', dmg: 40, wait: 11, r: 90, far: 420, color: '#ff9a3c' },
  mendme:  { name: 'Mend', about: '40 health back', icon: 'heart', do: 'mend', wait: 16, hp: 40 },
  slam:    { name: 'Cloud slam', about: 'Come down hard, wherever you are. Better from high up', icon: 'slam', do: 'slam', wait: 6, dmg: 24, r: 92, push: 300 },
  wind:    { name: 'Second wind', about: '30 health back', icon: 'heart', do: 'mend', wait: 18, hp: 30 },
};
/** What each class starts with, then what it can learn. The first attack and first two skills are free. */
export const PATHS = {
  ranger:  { attacks: ['longbow', 'quickbow'], skills: ['heavy', 'leap', 'volley', 'snare'] },
  runner:  { attacks: ['scatter', 'footwork'], skills: ['dash', 'spin', 'ghost', 'storm9'] },
  storm:   { attacks: ['bombs', 'airstrike'], skills: ['thunder', 'gale', 'chain', 'hail'] },
  breaker: { attacks: ['airstrike', 'rocket'], skills: ['pound', 'stand', 'bull', 'barrage'] },
  mage:    { attacks: ['fire', 'frostbolt'], skills: ['frost', 'blink', 'meteor', 'mendme'] },
};
/** Holding your guard up burns life force. A mage's barrier takes whole hits; everybody else braces behind their weapon, which burns faster but shrugs hits off. */
export const GUARD = { ward: { drain: 5, toll: .9 }, brace: { drain: 8, toll: .35 } };
/** Anybody can learn these. The first one can't be bought: the King's captain teaches it to you. */
export const SHARED = ['slam', 'wind'], TAUGHT = ['slam'];
export const starts = (cls) => { const P = PATHS[cls] ?? PATHS.ranger; return [P.attacks[0], P.skills[0], P.skills[1]]; };
export const learnable = (cls) => { const P = PATHS[cls] ?? PATHS.ranger; return { attacks: P.attacks, skills: [...P.skills, ...SHARED] }; };
export const knows = (s, k) => starts(s.cls).includes(k) || !!s.skills?.[k];
/** The order you learn things in: the first two are free, and each one opens the one below it. */
export const BRANCHES = { ranger: ['Arrows', 'Distance'], runner: ['Speed', 'Chaos'], storm: ['Lightning', 'Weather'], breaker: ['Weight', 'Stone'], mage: ['Fire and ice', 'Somewhere else'] };
export const after = (cls, k) => { const l = (PATHS[cls] ?? PATHS.ranger).skills, i = l.indexOf(k); return i > 1 ? l[i - 2] : null; };
/** The four special buttons, and what opens each one. */
export const SPECIALS = { one: ['Dex shows you your first', (s) => (s.step?.mirrormere ?? 0) >= 5], two: ['Reach level 3', (s) => s.lvl >= 3], three: ['Earn 5 achievements', (s) => Object.keys(s.awards ?? {}).length >= 5], four: ['Reach level 6', (s) => s.lvl >= 6] };
export const SLOTS = Object.keys(SPECIALS), opened = (s) => SLOTS.filter((k) => SPECIALS[k][1](s));
/** Life force. Specials spend it, and landing a hit gives some back. Attacks are free. */
export const cost = (S) => (S.attack ? 0 : Math.round(12 + S.wait * 1.5));
/** What's on your buttons, with anything you can't have swapped for something you can. */
export function loadout(s) {
  const all = learnable(s.cls), free = starts(s.cls), p = s.pick ?? {}, ok = (k, list) => typeof k === 'string' && list.includes(k) && knows(s, k);
  const attack = ok(p.attack, all.attacks) ? p.attack : free[0], out = { attack }, open = opened(s), used = new Set(); for (const q of open) if (ok(p[q], all.skills) && !used.has(p[q])) used.add(out[q] = p[q]);
  for (const q of open) if (!out[q]) { const k = all.skills.find((v) => knows(s, v) && !used.has(v)); if (k) used.add(out[q] = k); } return out;
}

export const FOES = {
  grunt:   { walk: .5, held: 'kick', keep: 34, moves: [{ do: 'swing', far: 52, wind: .55, dmg: 9, rest: .9, reach: 60, push: 150 }] },
  shooter: { walk: .45, held: 'rifle', keep: 170, moves: [{ do: 'swing', far: 40, wind: .5, dmg: 6, rest: 1.2, reach: 50, push: 240 }, { do: 'shot', far: 380, wind: .75, dmg: 8, rest: 1.5, speed: 330 }] },
  mage:    { walk: .4, held: 'staff', keep: 200, moves: [{ do: 'blast', far: 400, wind: 1.05, dmg: 13, rest: 1.9, r: 52 }] },
  brute:   { walk: .34, held: 'kick', keep: 48, big: 1.35, heavy: 1, moves: [{ do: 'swing', far: 76, wind: .85, dmg: 18, rest: 1, reach: 92, push: 340 }, { do: 'quake', far: 200, below: .5, wind: 1.1, dmg: 14, rest: 5, r: 120 }, { do: 'lob', far: 420, near: 130, wind: .8, dmg: 12, rest: 2.6, r: 56 }] },
};
const LEVEL = { easy: { rest: 1.15, dmg: 1 }, normal: { rest: .85, dmg: 1.2 } }, TOUGH = 2.2; // enemies' health numbers in quest.js are times this

/** Shots go through leaves and planks, the things you can climb. */
const THIN = [B.leaf, B.plank, B.dark_plank], blocked = (L, x, y) => { const b = L.get(Math.floor(x / CELL), L.row(y)); return !!BLOCKS[b].solid && !THIN.includes(b); };
export class Brawl {
  /**
   * hero: the unit you're already walking around as. loads: { attack, one, two }.
   * foes: [{ name, kind, hp, x, y }], friends: [{ name, x, y }]. bounds: how far anyone can go, in field units.
   */
  constructor({ land, hero, water = 999, hp = 100, force = 100, lives = 1, power = 1, quick = 1, loads, foes = [], friends = [], bounds = [0, land.w], level = 'normal', rng = Math.random }) {
    Object.assign(this, { land, water, bounds, power, quick, loads, rng, t: 0, shots: [], marks: [], events: [], over: null, level: LEVEL[level] ?? LEVEL.normal, charge: null, swift: 0 });
    this.me = { you: true, lives, rise: 0, side: 0, u: hero, hp, maxHp: hp, force, maxForce: force, cool: { attack: 0, one: 0, two: 0, three: 0, four: 0 }, wait: { attack: 1, one: 1, two: 1, three: 1, four: 1 }, safe: 0, guard: 0, take: 1, slow: 0, frozen: 0, firedAt: -9, hitAt: -9, el: 0, held: SKILLS[loads.attack].held, ward: SKILLS[loads.attack].held === 'staff' ? 'ward' : 'brace' };
    const body = (f, side) => { const sim = new Sim({ land, roam: true, crates: false, teams: [{ faction: 'vanguard', fighters: [{ name: f.name, x: f.x, y: f.y }] }, { faction: 'tide', fighters: [] }] }), u = sim.units[0]; u.face = side ? -1 : 1; return { sim, u, side, name: f.name, home: [f.x, f.y], safe: 0, guard: 0, take: 1, slow: 0, frozen: 0, firedAt: -9, hitAt: -9, el: 0, rest: .5 + this.rng() * .8, act: null, stuck: 0, cools: [] }; };
    this.foes = foes.map((f) => { const kind = FOES[f.kind] ? f.kind : 'grunt', m = Math.round(f.hp * TOUGH); return { ...body(f, 1), kind, F: FOES[kind], hp: m, maxHp: m, held: FOES[kind].held, big: FOES[kind].big ?? 1 }; });
    this.friends = friends.map((f) => ({ ...body(f, 0), kind: 'friend', F: { walk: .62, keep: 40, moves: [{ do: 'swing', far: 54, wind: .3, dmg: 6, rest: 1.1, reach: 62, push: 90 }] }, hp: 90, maxHp: 90, held: 'kick', big: 1 }));
  }
  get fighting() { return this.foes.length > 0; }
  up(side) { return side ? this.foes.filter((f) => f.hp > 0) : [this.me, ...this.friends].filter((f) => f.hp > 0); }
  nearest(f, far = 1e4) { let b = null, d = far; for (const q of this.up(1 - f.side)) { const e = Math.hypot(q.u.x - f.u.x, (q.u.y - f.u.y) * 1.4) - (q.you ? 60 : 0); if (e < d) { d = e; b = q; } } return b; }

  // ---------- you ----------
  /** el is the angle you're pointing at, up from flat, or null to let the game aim. targets: other things worth aiming at, as [x, y]. */
  aim(el, face, S, targets = []) {
    const u = this.me.u; if (el != null) return [clamp(el, -1.4, 1.5), face || u.face];
    const x0 = u.x, y0 = u.y - CHEST, all = [...this.up(1).map((f) => [f.u.x + f.u.vx * .1, f.u.y - 26 * f.big]), ...targets], score = ([x, y]) => Math.hypot(x - x0, y - y0) + (Math.sign(x - x0) === u.face ? 0 : 110), t = all.filter((q) => Math.hypot(q[0] - x0, q[1] - y0) < 520).sort((p, q) => score(p) - score(q))[0];
    if (!t) return [S.drop ? .5 : 0, u.face]; const dx = Math.abs(t[0] - x0) || 1, dy = y0 - t[1], v = S.speed ?? 500, f = Math.sign(t[0] - x0) || u.face; if (!S.drop) return [Math.atan2(dy, dx), f];
    const g = S.drop, k = v ** 4 - g * (g * dx * dx + 2 * dy * v * v); return [k < 0 ? .8 : Math.atan2(v * v - Math.sqrt(k), g * dx), f]; // the flatter of the two throws that get there
  }
  /** Press a button: slot is attack, one or two. A chargeable attack starts here and goes on release(). */
  press(slot, o = {}) {
    const m = this.me, S = SKILLS[this.loads[slot]]; this.block(false); if (!S || m.hp <= 0 || m.frozen > 0 || m.cool[slot] > 0 || this.charge) return false; if (m.force < cost(S)) { if (this.t - (this.dry ?? -9) > .6) { this.dry = this.t; this.events.push(['empty', m]); } return false; }
    if (S.hold) { this.charge = { slot, t: 0, max: S.hold }; return true; } return this.use(slot, S, o, 0);
  }
  release(o = {}) { const c = this.charge; if (!c) return false; this.charge = null; if (this.me.hp <= 0 || this.me.frozen > 0) return false; return this.use(c.slot, SKILLS[this.loads[c.slot]], o, clamp(c.t / c.max, 0, 1)); }
  use(slot, S, { el = null, face = 0, targets } = {}, full) {
    const m = this.me, u = m.u, [e, f] = this.aim(el, face, S, targets), k = 1 + full * 2.2, dmg = (S.dmg ?? 0) * this.power * k;
    m.force -= cost(S); m.cool[slot] = m.wait[slot] = S.wait * (S.attack ? 1 : this.quick) * (this.swift > 0 ? .6 : 1); if (S.do !== 'dash') u.face = f; m.el = e; m.held = S.held ?? m.held; m.firedAt = this.t; this.events.push(['use', S, u.x, u.y, full]);
    if (S.do === 'bolt') for (let i = 0, n = S.n ?? 1; i < n; i++) { const a = e + (n > 1 ? (i / (n - 1) - .5) * S.spread : 0), v = S.speed * (S.hold ? 1 + full * .25 : 1); this.shots.push({ x: u.x + f * Math.cos(a) * 16, y: u.y - CHEST - Math.sin(a) * 16, vx: f * Math.cos(a) * v, vy: -Math.sin(a) * v, g: S.drop ?? 0, side: 0, dmg, r: S.hold ? 12 + full * 22 : 11, S, push: (S.push ?? 70) * (1 + full * .6), splash: S.splash ?? 0, pierce: S.pierce, life: S.life ?? 1.5, full, hit: new Set() }); }
    else if (S.do === 'swing') this.sweep(m, { ...S, dmg });
    else if (S.do === 'nova') this.blast(u.x, u.y - 20, S.r, dmg, 0, S.push, 'nova');
    else if (S.do === 'strike') { const near = this.up(1).filter((q) => Math.abs(q.u.x - u.x) < S.far).sort((p, q) => Math.abs(p.u.x - u.x) - Math.abs(q.u.x - u.x)).slice(0, S.n ?? 1), at = near.length ? near.map((q) => [q.u.x, q.u.y]) : [[clamp(u.x + f * 140, ...this.bounds), null]]; for (const [x, y] of at) { const g = y ?? this.land.floorAt(x, u.y - 120) ?? u.y; this.marks.push({ x, y: g, r: S.r, t: 0, wait: .28, dmg, side: 0, push: 160, color: S.color ?? '#9ff4ff', kind: 'strike' }); } }
    else if (S.do === 'dash') { const d = S.back ? -u.face : (this.want ?? 0) || f; u.vx = d * S.go; u.vy = Math.min(u.vy, S.back ? -190 : -60); u.ground = false; m.safe = Math.max(m.safe, S.safe); m.dash = { dir: d, go: S.go, t: S.back ? .22 : S.blink ? .24 : .2, dmg, push: S.push ?? 180, blink: S.blink, hit: new Set() }; if (!S.back) u.face = d; }
    else if (S.do === 'guard') { m.guard = S.secs; m.take = S.take; } else if (S.do === 'mend') this.heal(m, S.hp);
    else if (S.do === 'slam') { m.slam = { dmg, r: S.r, push: S.push, from: u.y }; u.vy = u.ground ? -250 : 200; if (u.ground) m.slam.wait = .2; u.ground = false; m.safe = Math.max(m.safe, .5); }
    return true;
  }
  /**
   * Hold your guard up. It stops anything that comes from in front. Holding it burns life force, and so does each hit it stops.
   * Raise it at the last moment and it costs nothing, and whoever swung is left wide open. Run out of life force and it breaks.
   */
  block(on) {
    const m = this.me; if (!on) { m.block = false; return; } if (m.block || m.hp <= 0 || m.frozen > 0 || m.dash || m.slam || this.charge || m.broken > 0 || m.force < 8) return; m.block = true; m.blockAt = this.t; this.events.push(['raise', m]);
  }
  /** Down. That's a heart gone. If there's another, you get back up with room to breathe. */
  fall(dt) {
    const m = this.me, u = m.u; this.charge = null; if (!m.rise) { m.lives--; this.events.push(['heart', m, m.lives]); if (m.lives <= 0) this.over = 1; else m.rise = 1.7; return; }
    if ((m.rise -= dt) > 0) return; m.rise = 0; m.hp = Math.round(m.maxHp * .6); m.force = Math.max(m.force, m.maxForce * .5); m.safe = 2; m.broken = 0; u.loose = false; u.vx = u.vy = 0; this.events.push(['rise', m]);
    for (const q of this.up(1)) { const d = q.u.x - u.x; q.rest = Math.max(q.rest, 1.2); if (Math.abs(d) < 110) { q.act = null; q.u.vx = (Math.sign(d) || 1) * (q.F.heavy ? 90 : 240); } }
  }
  heal(f, n) { f.hp = Math.min(f.maxHp, f.hp + n); this.events.push(['heal', f, n]); }
  drink(k) { if (k === 'health') this.heal(this.me, 50); else { this.swift = 10; for (const q in this.me.cool) this.me.cool[q] = 0; this.me.force = this.me.maxForce; this.events.push(['swift', this.me]); } }

  // ---------- hits ----------
  sweep(f, S) { let n = 0; for (const q of this.up(1 - f.side)) { const dx = (q.u.x - f.u.x) * f.u.face; if (dx > -14 && dx < S.reach + 8 * (q.big ?? 1) && Math.abs(q.u.y - f.u.y) < 54) { this.hurt(q, S.dmg, f.u.face * (S.push ?? 120), f); n++; } } this.events.push(['swing', f, S.reach, n]); }
  blast(x, y, r, dmg, side, push = 160, kind = 'boom', color) { this.events.push(['boom', x, y, r, kind, color]); for (const q of this.up(1 - side)) { const d = Math.hypot(q.u.x - x, q.u.y - 22 - y); if (d < r + 14) this.hurt(q, dmg * (d < r * .6 ? 1 : .7), (Math.sign(q.u.x - x) || 1) * push, null); } }
  hurt(q, dmg, push = 0, by = null, S = null) {
    if (q.hp <= 0) return; if (q.safe > 0 || (q.guard > 0 && q.take === 0)) { this.events.push(['miss', q]); return; } if (q.block && (!push || Math.sign(push) !== q.u.face)) {
      const quick = this.t - q.blockAt < .22, toll = dmg * GUARD[q.ward].toll; if (quick || q.force >= toll) { q.safe = .25; if (!quick) q.force -= toll; else { q.force = Math.min(q.maxForce, q.force + 8); if (by && !by.you) { by.act = null; by.rest = 1.5; by.u.vx = by.u.face * -(by.F?.heavy ? 60 : 200); } } q.u.vx = Math.sign(push) * 60; this.events.push(['block', q, quick, by]); return; }
      q.block = false; q.force = 0; q.broken = 1.2; dmg *= .5; this.events.push(['broken', q]);
    }
    const u = q.u, n = Math.max(1, Math.round(dmg * (q.guard > 0 ? q.take : 1) * (.92 + this.rng() * .16)));
    q.hp = Math.max(0, q.hp - n); q.hitAt = this.t; if (q.side && !(by && !by.you)) this.me.force = Math.min(this.me.maxForce, this.me.force + 4); this.events.push(['hurt', q, n, by]); const p = push * (q.F?.heavy ? .35 : 1) * (q.guard > 0 ? .2 : 1); u.vx = p; u.vy = Math.min(u.vy, -Math.abs(p) * .45); if (Math.abs(p) > 20) u.ground = false; if (Math.abs(p) > 230 || q.hp <= 0) u.loose = true;
    if (q.you) q.safe = .45; else if (!q.F.heavy && q.act && Math.abs(p) > 100) { q.act = null; q.rest = .35; } // a good hit stops them mid-swing
    if (S?.freeze && q.hp > 0) { q.frozen = S.freeze * (q.F?.heavy ? .5 : 1); q.act = null; this.events.push(['freeze', q]); } if (S?.slow) q.slow = S.slow;
    if (q.hp <= 0) { q.act = null; q.downAt = this.t; this.events.push(['down', q]); if (q.kind === 'friend') q.back = 6; }
  }

  // ---------- 20 times a second, after you have moved ----------
  step(want = 0) {
    const dt = TICK, m = this.me, u = m.u; this.t += dt; this.want = want; if (m.broken > 0) m.broken -= dt; if (!m.block) m.force = Math.min(m.maxForce, m.force + (this.fighting ? 7 : 22) * dt); if (!this.fighting) m.hp = m.maxHp;
    if (m.block) { m.force -= GUARD[m.ward].drain * dt; if (m.force <= 0) { m.force = 0; m.block = false; m.broken = .8; this.events.push(['empty', m]); } if (m.hp <= 0 || m.frozen > 0) m.block = false; const q = this.fighting && this.nearest(m); if (q) u.face = Math.sign(q.u.x - u.x) || u.face; } if (this.swift > 0) this.swift -= dt;
    for (const f of [m, ...this.foes, ...this.friends]) for (const k of ['safe', 'guard', 'slow', 'frozen']) if (f[k] > 0) f[k] = Math.max(0, f[k] - dt);
    for (const k in m.cool) m.cool[k] = Math.max(0, m.cool[k] - dt); if (this.charge) this.charge.t += dt;
    if (m.dash) { const d = m.dash; d.t -= dt; u.vx = d.dir * d.go; if (d.t <= 0) { m.dash = null; u.vx *= .35; } if (d.dmg) for (const q of this.up(1)) if (!d.hit.has(q) && Math.abs(q.u.x - u.x) < 34 && Math.abs(q.u.y - u.y) < 50) { d.hit.add(q); this.hurt(q, d.dmg, d.dir * d.push, m); } }
    if (m.slam) { const s = m.slam; if (s.wait > 0) s.wait -= dt; else if (!u.ground) { u.vy = Math.max(u.vy, 640); m.safe = Math.max(m.safe, .1); } if (u.ground && !(s.wait > 0)) { m.slam = null; const k = 1 + clamp((u.y - s.from) / 200, 0, .8); this.blast(u.x, u.y - 12, s.r * k, s.dmg * k, 0, s.push, 'slam'); } }
    if (this.fighting && m.hp > 0) this.fence(m);
    for (const f of [...this.foes, ...this.friends]) this.think(f, dt);
    this.fly(dt);
    for (const k of this.marks) if ((k.t += dt) >= k.wait) { k.done = true; this.blast(k.x, k.y - 14, k.r, k.dmg, k.side, k.push ?? 200, k.kind === 'strike' ? 'strike' : 'boom', k.color); } this.marks = this.marks.filter((k) => !k.done);
    if (this.fighting && this.over === null) { if (!this.up(1).length) this.over = 0; else if (m.hp <= 0) this.fall(dt); }
  }
  fence(f) { const [a, b] = this.bounds, u = f.u; if (u.x < a) { u.x = a; u.vx = Math.max(0, u.vx); } if (u.x > b) { u.x = b; u.vx = Math.min(0, u.vx); } }
  fly(dt) {
    const N = 4, e = dt / N; for (let i = 0; i < N; i++) for (const s of this.shots) {
      if (s.done) continue; s.vy += s.g * e; s.x += s.vx * e; s.y += s.vy * e; s.life -= e; const end = (hit) => { s.done = true; if (s.splash) this.blast(s.x, s.y, s.splash, s.dmg, s.side, s.push, 'boom', s.S?.color); else this.events.push(['pop', s.x, s.y, s.S?.color ?? '#ffb0a0', hit]); if (s.splash && s.S?.freeze) for (const q of this.up(1 - s.side)) if (Math.hypot(q.u.x - s.x, q.u.y - 22 - s.y) < s.splash + 14) { q.frozen = s.S.freeze * (q.F?.heavy ? .5 : 1); q.act = null; this.events.push(['freeze', q]); } };
      if (s.life <= 0) { s.splash ? end() : (s.done = true); continue; } if (blocked(this.land, s.x, s.y)) { end(); continue; }
      for (const q of this.up(1 - s.side)) { const big = q.big ?? 1; if (s.hit?.has(q) || Math.abs(q.u.x - s.x) > 10 * big + s.r || s.y > q.u.y + s.r || s.y < q.u.y - TALL * big - s.r) continue; s.hit?.add(q); if (s.splash) { end(true); break; } this.hurt(q, s.dmg, Math.sign(s.vx) * s.push, null, s.S); if (!s.pierce) { end(true); break; } }
    }
    this.shots = this.shots.filter((s) => !s.done);
  }
  /** What a simple enemy (or a friend) does: get into reach, show what's coming, do it, rest. */
  think(f, dt) {
    const { sim, u, F } = f; u.hp = 999; let go = 0, jump = false;
    if (f.hp <= 0) { if (f.back > 0 && (f.back -= dt) <= 0 && this.over === null) { f.hp = Math.round(f.maxHp * .6); this.events.push(['back', f]); } }
    else if (this.over === null && !(f.frozen > 0) && !u.loose) {
      const q = this.nearest(f); f.rest -= dt; f.cools = f.cools.map((c) => c - dt);
      if (f.act) { f.act.t += dt; if (f.act.t >= f.act.move.wind) { const M = f.act.move; this.strike(f, M, f.act); f.cools[F.moves.indexOf(M)] = M.rest * 1.2; f.rest = M.do === 'quake' ? 1.4 : M.rest * (f.side ? this.level.rest : 1) * (.8 + this.rng() * .4); f.act = null; } }
      else if (q) {
        const dx = q.u.x - u.x, d = Math.abs(dx), dy = q.u.y - u.y, dir = Math.sign(dx) || 1; const M = f.rest <= 0 && u.ground ? F.moves.find((m, i) => d < m.far && d >= (m.near ?? 0) && !(f.cools[i] > 0) && (!m.below || f.hp / f.maxHp < m.below) && (m.do !== 'swing' || Math.abs(dy) < 50)) : null;
        if (M) { u.face = dir; f.act = { move: M, t: 0, x: q.u.x, y: q.u.y, q }; if (M.do === 'blast' || M.do === 'lob') { const y = this.land.floorAt(q.u.x, q.u.y - 40) ?? q.u.y; this.marks.push({ x: q.u.x, y, r: M.r, t: 0, wait: M.wind + (M.do === 'lob' ? .55 : .25), dmg: M.dmg * this.level.dmg, side: 1, color: '#ff5a4a' }); } this.events.push(['wind', f, M]); }
        else { const close = F.keep * (f.rest > .4 && F.keep < 60 ? 1.6 : 1); if (d > close + 12 || (F.keep < 100 && Math.abs(dy) > 60 && d > 6)) go = dir; else if (d < close - 40 && F.keep > 100) go = -dir; u.face = dir; }
        if (go) { const ahead = this.land.floorAt(clamp(u.x + go * 30, 4, this.land.w - 4), u.y - 60), stop = ahead == null || ahead - u.y > 170 || (go < 0 && u.x < this.bounds[0] + 8) || (go > 0 && u.x > this.bounds[1] - 8);
          if (stop && u.ground) { const over = this.land.floorAt(clamp(u.x + go * 96, 4, this.land.w - 4), u.y - 60); if (over != null && Math.abs(over - u.y) < 60 && go === dir) jump = true; else go = 0; }
          if (go && u.ground && Math.abs(u.vx) < 8) { if ((f.stuck += dt) > .15) jump = true; } else if (u.ground) f.stuck = 0; if (!u.ground) jump = true; } // keep hold of the button on the way up, so it's a full jump
      }
    }
    const face = u.face; sim.input = { mx: go * F.walk * (f.slow > 0 ? .4 : 1), jump }; sim.step(); sim.events = []; u.face = go && !u.loose ? face : face; f.go = go; this.fence(f);
    if (u.y > this.water + 60) { u.x = f.home[0]; u.y = f.home[1] - 4; u.vx = u.vy = 0; u.loose = false; f.act = null; if (f.hp > 0) { f.hp = Math.max(1, f.hp - 15); this.events.push(['hurt', f, 15, null]); } }
  }
  strike(f, M, act) {
    const u = f.u, dmg = M.dmg * (f.side ? this.level.dmg : 1); f.firedAt = this.t;
    if (M.do === 'swing') this.sweep(f, { ...M, dmg });
    else if (M.do === 'shot') { const q = act.q, dx = q.u.x - u.x, dy = u.y - q.u.y, a = clamp(Math.atan2(dy, Math.abs(dx)), -.8, .8); u.face = Math.sign(dx) || 1; f.el = a; this.shots.push({ x: u.x + u.face * 18, y: u.y - CHEST, vx: Math.cos(a) * M.speed * u.face, vy: -Math.sin(a) * M.speed, g: 0, side: 1 - (f.side ? 0 : 1), dmg, r: 6, push: 90, splash: 0, life: 1.8 }); this.events.push(['shoot', f]); }
    else if (M.do === 'quake') this.blast(u.x, u.y - 10, M.r, dmg, f.side, 300, 'slam');
    else this.events.push(['cast', f, M.do, act.x, act.y]);
  }
}
