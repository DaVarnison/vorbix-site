// The computer opponent. It tries moves on copies of the battle, using the real rules,
// then plays the best one it found through sim.command(), exactly like a person would.
import { ARMS, SPELLS, WEAPONS } from './data.js';
import { CHEST, HALF, TALL, TICK } from './sim.js';

export const LEVELS = {
  easy:   { name: 'Easy',   walks: [0, -90, 90],                         miss: 0.17,  power: 0.2,  sloppy: 0.6  },
  normal: { name: 'Normal', walks: [0, -80, 80, -170, 170],              miss: 0.05,  power: 0.05, sloppy: 0.15 },
  hard:   { name: 'Hard',   walks: [0, -60, 60, -130, 130, -220, 220, 300, -300], miss: 0.012, power: 0.015, sloppy: 0 },
};

/** Keys to hold to walk toward x, hopping over gaps and steps. */
export function walkInput(sim, u, x) {
  const mx = Math.abs(x - u.x) < 5 ? 0 : Math.sign(x - u.x);
  if (!mx) return { c: 'move', mx: 0 };
  const under = (px) => sim.solid(px - 5, u.y, 10, 170);
  if (!u.ground && u.vy > -60 && under(u.x) && !under(u.x + mx * (22 + u.vy * 0.07))) return { c: 'move', mx: 0 }; // about to overshoot: drop here
  const ahead = u.x + mx * 14;
  const gap = u.ground && !sim.solid(ahead - 2, u.y - 4, 4, 90);
  const wall = u.ground && sim.solid(ahead - HALF, u.y - TALL + 2, HALF * 2, TALL - 20);
  if (gap && sim.walk < 60) return { c: 'move', mx: 0 }; // not enough left to clear it
  return { c: 'move', mx, jump: !!(gap || wall || (!u.ground && u.vy < 0)) }; // keep holding for the full height
}

export class Computer {
  constructor(side, level = 'normal', rng = Math.random) {
    this.side = side; this.lv = LEVELS[level]; this.rng = rng; this.turn = -1;
  }

  /** Call once per tick. Spreads its thinking over many ticks so the game never stutters. */
  step(sim, budgetMs = 6) {
    if (sim.phase !== 'aim' || sim.side !== this.side || sim.winner !== null) return;
    if (this.turn !== sim.turn) { this.turn = sim.turn; this.clock = 0; this.plan = null; this.work = sim.goal?.type === 'peace' ? this.warn(sim) : this.think(sim); }
    this.clock += TICK;
    if (!this.plan) {
      const until = performance.now() + budgetMs;
      do { const r = this.work.next(); if (r.done) { this.plan = { ...r.value, stage: 'walk', wait: 0 }; break; } } while (performance.now() < until);
      return;
    }
    if (this.clock > 0.7) this.act(sim);
  }

  act(sim) {
    const p = this.plan, u = sim.active;
    if (!u) return;
    if (p.stage === 'walk') {
      if (Math.abs(u.x - p.x) >= 5 && (p.wait += TICK) < 8 && sim.walk > 0) return sim.command(this.side, walkInput(sim, u, p.x));
      sim.command(this.side, { c: 'move', mx: 0 });
      if (!u.ground) return;
      p.stage = 'aim'; p.wait = 0;
      if (p.weapon) sim.command(this.side, { c: 'weapon', w: p.weapon });
    }
    if (p.calm) return sim.command(this.side, { c: 'calm' });
    if (!p.weapon) return sim.command(this.side, { c: 'skip' });
    const gap = p.el - sim.el;
    sim.command(this.side, { c: 'aim', el: sim.el + Math.sign(gap) * Math.min(Math.abs(gap), 0.07), face: p.face });
    if (Math.abs(gap) < 0.01 && (p.wait += TICK) > 0.45) sim.command(this.side, { c: 'fire', el: p.el, face: p.face, p: p.p });
  }

  * think(sim) {
    const me = sim.active, found = [];
    const foes = sim.units.filter((u) => u.side !== this.side);
    const total = (s, side) => s.units.reduce((n, u) => n + (u.side === side ? u.hp + 55 : 0), 0);
    let nearest = foes[0];
    for (const f of foes) if (Math.abs(f.x - me.x) < Math.abs(nearest.x - me.x)) nearest = f;
    const crate = sim.crates.find((c) => c.ground && Math.abs(c.x - me.x) < 260 && Math.abs(c.y - me.y) < 80);
    const spots = [...this.lv.walks.map((d) => me.x + d), ...(crate ? [crate.x] : [])];
    const seen = [];
    for (const goal of spots) {
      const s = sim.clone(); s.left = 60;
      const id = me.id;
      for (let i = 0; i < 110; i++) {
        const u = s.active;
        if (!u || (Math.abs(u.x - goal) < 5 && u.ground)) break;
        s.command(this.side, walkInput(s, u, goal)); s.step();
      }
      const u = s.units.find((o) => o.id === id);
      yield;
      if (!u || !u.ground || s.phase !== 'aim' || seen.some((x) => Math.abs(x - u.x) < 8)) continue;
      seen.push(u.x);
      s.command(this.side, { c: 'move', mx: 0 });
      const mine = total(s, this.side), theirs = total(s, 1 - this.side);
      const picked = sim.crates.length - s.crates.length > 0 ? 8 : 0;
      const danger = u.y > s.water - 40 ? 30 : 0;
      for (const shot of this.options(s, u, foes)) {
        const c = s.clone();
        c.command(this.side, { c: 'weapon', w: shot.weapon });
        c.command(this.side, { c: 'fire', ...shot });
        for (let i = 0; i < 170 && c.phase !== 'done' && c.winner === null; i++) c.step();
        const gain = theirs - total(c, 1 - this.side), cost = mine - total(c, this.side);
        const thrift = ARMS[shot.weapon].ammo > 0 ? 4 : ARMS[shot.weapon].cost ?? 0;
        const won = c.winner === this.side ? 200 : 0;
        found.push({ ...shot, x: u.x, score: gain + won - cost * 1.4 + picked - danger - thrift + this.rng() * 3, gain });
        yield;
      }
      const closer = (Math.abs(nearest.x - me.x) - Math.abs(nearest.x - u.x)) / 40;
      found.push({ weapon: null, x: u.x, score: closer + picked - danger, gain: 0 });
    }
    found.sort((a, b) => b.score - a.score);
    if (!found.length) return { weapon: null, x: me.x };
    const good = found.filter((f) => f.gain > 0);
    const pick = good.length > 1 && this.rng() < this.lv.sloppy ? good[Math.floor(this.rng() * good.length)] : found[0];
    const wobble = () => this.rng() + this.rng() - 1;
    return pick.weapon ? { ...pick, el: pick.el + wobble() * this.lv.miss * 1.6, p: Math.min(1, Math.max(0, (pick.p ?? 0) + wobble() * this.lv.power * 1.6)) } : pick;
  }

  /** Shots worth trying from where `u` stands. */
  * options(s, u, foes) {
    if (u.cls.kit && !u.cls.brute) return yield* this.magic(s, u, foes);
    for (const f of foes) {
      const dx = f.x - u.x, dy = (u.y - CHEST) - (f.y - 24), face = dx < 0 ? -1 : 1, d = Math.hypot(dx, dy), el = Math.atan2(dy, Math.max(1, Math.abs(dx) - 10));
      if (Math.abs(el) > 1.4) continue;
      if (s.can(u, 'rifle')) yield { weapon: 'rifle', el, face, p: 0 };
      if (s.can(u, 'shotgun') && d < 230) yield { weapon: 'shotgun', el, face, p: 0 };
      if (Math.abs(dx) < WEAPONS.kick.range && Math.abs(f.y - u.y) < 42) yield { weapon: 'kick', el: 0, face, p: 0 };
      if (d < 60) continue;
      for (const w of ['grenade', 'rocket']) {
        if (!s.can(u, w)) continue;
        const { speed: [lo, hi], drop } = WEAPONS[w], g = s.g * drop, X = Math.abs(dx) - 10;
        for (const a of [0.25, 0.6, 0.95, 1.2]) { // solve for the throw that lands on them
          const k = X * Math.tan(a) - dy;
          if (k <= 0) continue;
          const v = Math.sqrt(g * X * X / (2 * Math.cos(a) ** 2 * k)), p = (v - lo) / (hi - lo);
          for (const q of w === 'grenade' ? [p, p - 0.1] : [p]) if (q >= 0 && q <= 1) yield { weapon: w, el: a, face, p: q };
        }
      }
    }
  }

  /** The same for a mage. */
  * magic(s, u, foes) {
    for (const f of foes) {
      const dx = f.x - u.x, dy = (u.y - CHEST) - (f.y - 24), face = dx < 0 ? -1 : 1, d = Math.hypot(dx, dy), el = Math.atan2(dy, Math.max(1, Math.abs(dx) - 10)), at = Math.abs(dx) - 10;
      if (s.can(u, 'frost') && Math.abs(el) < 1.4) yield { weapon: 'frost', el, face, p: 0 };
      if (Math.abs(dx) < SPELLS.gust.range) yield { weapon: 'gust', el: 0, face, p: 0 };
      if (d < 80) continue;
      const [near, far] = SPELLS.strike.reach, q = (at - near) / (far - near);
      if (s.can(u, 'strike') && q >= 0 && q <= 1) yield { weapon: 'strike', el: 0, face, p: q };
      if (s.can(u, 'fireball')) for (const a of [.25, .6, .95]) { const { speed: [lo, hi], drop } = SPELLS.fireball, k = at * Math.tan(a) - dy, v = Math.sqrt(s.g * drop * at * at / (2 * Math.cos(a) ** 2 * k)), p = (v - lo) / (hi - lo); if (k > 0 && p >= 0 && p <= 1) yield { weapon: 'fireball', el: a, face, p }; }
    }
  }

  /** Last story mission: a couple of warning shots, then weapons go down one by one. */
  * warn(sim) {
    const u = sim.active, hero = sim.units.find((o) => o.name === sim.goal.who);
    if (sim.turn > 4 || u.calm || !hero) return { x: u.x, weapon: null, calm: true };
    const gx = hero.x + 75 * Math.sign(u.x - hero.x), dx = gx - u.x;
    return { x: u.x, weapon: 'rifle', face: dx < 0 ? -1 : 1, el: Math.atan2(u.y - CHEST - hero.y - 6, Math.abs(dx) - 10), p: 0 };
  }
}
