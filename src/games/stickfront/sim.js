// The battle itself: no drawing, no DOM, no timers. The browser runs it for local
// games and server/index.js runs the very same file for online ones.
import { CAPTAIN, FACTIONS, MAPS, RULES, STANCES, UNITS, UPGRADES, WEAPONS, WORLD_W } from './data.js';

export const TICK = 1 / 20;
const WINDUP = 0.22;   // delay between starting a swing and it landing
const SWING = 0.45;    // full swing animation
const RANKS = { crusher: 30, guard: 20, blade: 0, bomber: -60, archer: -85 };
const own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);

/** x position `d` units out from a side's own edge. Side 0 is left, side 1 is right. */
export const fromEdge = (side, d) => (side ? WORLD_W - d : d);
export const KEEP_D = 70;
export const MINE_D = 235;
const DEFEND_D = 410;

export class Sim {
  constructor({ map = 'hollow', sides, rng = Math.random }) {
    this.map = MAPS[map];
    this.rng = rng;
    this.t = 0;
    this.nextId = 1;
    this.units = [];
    this.shots = [];
    this.events = [];
    this.winner = null; // 0, 1, or 'draw'
    this.flag = { owner: -1, by: -1, prog: 0 };
    this.sides = sides.map((s) => ({
      faction: FACTIONS[s.faction], weapon: s.weapon,
      gold: RULES.startGold, queue: [], queueT: 0, stance: 'defend',
      up: { dmg: 0, hp: 0, gold: 0 }, keep: RULES.keepHp, keepCd: 0,
      input: { mx: 0, atk: false }, capT: 0, income: s.income ?? 1,
    }));
    for (const side of [0, 1]) {
      for (let i = 0; i < RULES.startMiners; i++) this.spawn(side, 'miner');
      this.spawn(side, 'captain');
    }
  }

  // ---- commands: the only way players, the computer and the network change anything ----
  command(side, cmd) {
    const s = this.sides[side];
    if (!s || !cmd || typeof cmd !== 'object' || this.winner !== null) return false;
    if (cmd.c === 'move') {
      s.input = { mx: Math.sign(Number(cmd.mx) || 0), atk: cmd.atk === true };
      return true;
    }
    if (cmd.c === 'stance') {
      if (!STANCES.includes(cmd.v)) return false;
      s.stance = cmd.v;
      return true;
    }
    if (cmd.c === 'train') {
      if (this.blocked(side, cmd.u)) return false;
      s.gold -= UNITS[cmd.u].cost;
      s.queue.push(cmd.u);
      return true;
    }
    if (cmd.c === 'up') {
      if (!own(UPGRADES, cmd.k)) return false;
      const cost = UPGRADES[cmd.k].costs[s.up[cmd.k]];
      if (cost === undefined || s.gold < cost) return false;
      s.gold -= cost;
      s.up[cmd.k]++;
      return true;
    }
    return false;
  }

  /** Why this fighter can't be trained right now, or '' if it can. */
  blocked(side, type) {
    const s = this.sides[side];
    if (!own(UNITS, type)) return 'unknown';
    if (s.queue.length >= RULES.maxQueue) return 'queue';
    if (this.pop(side) + UNITS[type].pop > RULES.maxPop) return 'army';
    if (type === 'miner' && this.count(side, 'miner') >= RULES.maxMiners) return 'miners';
    if (s.gold < UNITS[type].cost) return 'gold';
    return '';
  }
  pop(side) {
    let n = 0;
    for (const u of this.units) if (u.side === side && u.type !== 'captain') n += UNITS[u.type].pop;
    for (const q of this.sides[side].queue) n += UNITS[q].pop;
    return n;
  }
  count(side, type) {
    return this.units.filter((u) => u.side === side && u.type === type).length
      + this.sides[side].queue.filter((q) => q === type).length;
  }

  spawn(side, type) {
    const s = this.sides[side];
    const cap = type === 'captain';
    const def = cap ? { ...CAPTAIN, ...WEAPONS[s.weapon] } : UNITS[type];
    const hp = def.hp * (s.faction.hp ?? 1);
    const u = {
      id: this.nextId++, type, side, def, hp, maxHp: hp,
      x: fromEdge(side, KEEP_D + 10 + this.rng() * 15), z: cap ? 0.5 : this.rng(),
      face: side ? -1 : 1, moving: false, cd: 0, wind: 0, swing: 0, target: null,
      job: 'go', digT: 0, carry: 0, spread: this.rng() * 2 - 1,
    };
    this.units.push(u);
    return u;
  }

  step() {
    if (this.winner !== null) return;
    this.t += TICK;
    for (const side of [0, 1]) this.stepSide(side);
    for (const u of this.units) if (u.hp > 0) this.stepUnit(u);
    this.separate();
    this.stepShots();
    this.stepFlag();
    this.reap();
    this.checkEnd();
  }

  stepSide(side) {
    const s = this.sides[side];
    s.gold += RULES.income * s.income * TICK;
    if (this.flag.owner === side) s.gold += RULES.flagIncome * (this.map.flag ?? 1) * TICK;
    if (s.queue.length) {
      s.queueT += TICK;
      if (s.queueT >= UNITS[s.queue[0]].time) {
        s.queueT = 0;
        this.spawn(side, s.queue.shift());
      }
    }
    if (s.capT > 0 && (s.capT -= TICK) <= 0) { s.capT = 0; this.spawn(side, 'captain'); }
    s.keepCd -= TICK;
    if (s.keepCd <= 0 && this.t < RULES.suddenDeath) {
      const x = fromEdge(side, KEEP_D);
      const foe = this.nearest(side, x, RULES.keepRange);
      if (foe) {
        s.keepCd = RULES.keepCd;
        this.shoot({ side, x, h: 120, kind: 'arrow', dmg: RULES.keepDmg, foe });
      }
    }
  }

  nearest(side, x, max, dir = 0) {
    let best = null, bd = max;
    for (const u of this.units) {
      if (u.side === side || u.hp <= 0) continue;
      if (dir && (u.x - x) * dir < -12) continue;
      const d = Math.abs(u.x - x);
      if (d <= bd) { bd = d; best = u; }
    }
    return best;
  }
  /** Distance to the enemy keep's wall. */
  toKeep(u) { return Math.max(0, Math.abs(fromEdge(1 - u.side, KEEP_D) - u.x) - 45); }

  stepUnit(u) {
    u.moving = false;
    u.cd -= TICK;
    if (u.swing > 0) u.swing = Math.max(0, u.swing - TICK);
    if (u.wind > 0) {
      u.wind -= TICK;
      if (u.wind <= 0) this.land(u);
      if (u.type !== 'captain') return;
    }
    if (u.type === 'miner') return this.stepMiner(u);
    if (u.type === 'captain') return this.stepCaptain(u);

    const s = this.sides[u.side];
    const dir = u.side ? -1 : 1;
    const foe = this.nearest(u.side, u.x, Math.max(320, u.def.range));
    const d = foe ? Math.abs(foe.x - u.x) : Infinity;
    if (foe && d <= u.def.range) return this.swing(u, foe);
    if (this.toKeep(u) <= u.def.range) return this.swing(u, 'keep');

    let goal;
    if (s.stance === 'attack') goal = foe ? foe.x : fromEdge(1 - u.side, KEEP_D);
    else if (s.stance === 'defend') {
      const reach = foe ? Math.abs(foe.x - fromEdge(u.side, 0)) : Infinity;
      goal = reach < DEFEND_D + 220 ? foe.x : fromEdge(u.side, DEFEND_D + RANKS[u.type] + u.spread * 28);
    } else goal = fromEdge(u.side, KEEP_D + 25 + u.spread * 25);
    if (Math.abs(goal - u.x) > 4) this.walk(u, goal);
    else u.face = dir;
  }

  stepCaptain(u) {
    const { mx, atk } = this.sides[u.side].input;
    if (mx) { this.walk(u, u.x + mx * 100, u.wind > 0 ? 0.5 : 1); }
    if (atk && u.cd <= 0) {
      const foe = this.nearest(u.side, u.x, u.def.range + 8, u.face);
      const keepAhead = u.face === (u.side ? -1 : 1) && this.toKeep(u) <= u.def.range;
      this.swing(u, foe ?? (keepAhead ? 'keep' : null));
    }
  }

  stepMiner(u) {
    const s = this.sides[u.side];
    const home = fromEdge(u.side, KEEP_D + 25);
    if (s.stance === 'retreat' || u.carry) {
      if (Math.abs(u.x - home) > 5) return this.walk(u, home);
      if (u.carry) {
        const gain = RULES.load * (s.faction.gold ?? 1) * (this.map.gold ?? 1) * s.income
          * (1 + UPGRADES.gold.step * s.up.gold);
        s.gold += gain;
        u.carry = 0;
        this.events.push(['coin', Math.round(u.x), Math.round(gain), u.side]);
      }
      return;
    }
    const spot = fromEdge(u.side, MINE_D + u.spread * 26);
    if (Math.abs(u.x - spot) > 4) { u.digT = 0; u.job = 'go'; return this.walk(u, spot); }
    u.job = 'dig';
    u.face = u.spread > 0 ? (u.side ? 1 : -1) : (u.side ? -1 : 1);
    u.digT += TICK;
    if (u.digT >= RULES.digTime) { u.digT = 0; u.carry = 1; u.job = 'go'; }
  }

  walk(u, goal, k = 1) {
    const v = u.def.speed * (this.sides[u.side].faction.speed ?? 1) * (this.map.speed ?? 1) * k * TICK;
    const dx = goal - u.x;
    u.face = dx < 0 ? -1 : 1;
    u.x += Math.sign(dx) * Math.min(v, Math.abs(dx));
    u.x = Math.min(WORLD_W - 60, Math.max(60, u.x));
    u.moving = true;
  }

  swing(u, target) {
    if (target === 'keep') u.face = u.side ? -1 : 1;
    else if (target) u.face = target.x < u.x ? -1 : 1;
    if (u.cd > 0) return;
    u.cd = u.def.cd;
    u.wind = WINDUP;
    u.swing = SWING;
    u.target = target;
  }

  /** The moment a swing connects or a shot leaves the hand. */
  land(u) {
    const { def, side } = u;
    let foe = u.target;
    u.target = null;
    if (foe && foe !== 'keep' && foe.hp <= 0) foe = null;
    const dmg = def.dmg * (this.sides[side].faction.dmg ?? 1) * (1 + UPGRADES.dmg.step * this.sides[side].up.dmg);
    if (def.shot) {
      this.shoot({ side, x: u.x, h: 34, z: u.z, kind: def.shot, dmg, splash: def.splash, foe, aim: u.x + u.face * def.range });
      return;
    }
    this.events.push(['swing', Math.round(u.x), def.splash ? 1 : 0]);
    if (foe === 'keep') return this.hitKeep(1 - side, dmg);
    if (def.splash) {
      const cx = u.x + u.face * def.range * 0.7;
      let hit = false;
      for (const e of this.units) {
        if (e.side !== side && e.hp > 0 && Math.abs(e.x - cx) <= def.splash) { this.hurt(e, dmg); hit = true; }
      }
      if (hit) this.events.push(['slam', Math.round(cx), u.z]);
    } else if (foe && Math.abs(foe.x - u.x) <= def.range + 16) this.hurt(foe, dmg);
  }

  shoot({ side, x, h, z = 0.5, kind, dmg, splash, foe, aim }) {
    const speed = kind === 'bomb' ? 260 : 430;
    let to = aim, tz = z;
    if (foe === 'keep') to = fromEdge(1 - side, KEEP_D);
    else if (foe) {
      const T = Math.abs(foe.x - x) / speed;
      to = foe.x + (foe.moving ? foe.face * foe.def.speed * (this.map.speed ?? 1) * T * 0.9 : 0);
      tz = foe.z;
    }
    const dist = Math.abs(to - x);
    this.shots.push({ id: this.nextId++, side, kind, dmg, splash, x0: x, x1: to, h0: h, z0: z, z1: tz, t: 0,
      T: Math.max(0.12, dist / speed), arc: dist * (kind === 'bomb' ? 0.32 : 0.16) });
    this.events.push([kind, Math.round(x)]);
  }

  stepShots() {
    for (const p of this.shots) {
      p.t += TICK;
      if (p.t < p.T) continue;
      const reach = p.splash ?? 24;
      let best = null, bd = reach;
      for (const e of this.units) {
        if (e.side === p.side || e.hp <= 0) continue;
        const d = Math.abs(e.x - p.x1);
        if (d > reach) continue;
        if (p.splash) this.hurt(e, p.dmg * (1 - 0.4 * d / reach), true);
        else if (d <= bd) { bd = d; best = e; }
      }
      if (best) this.hurt(best, p.dmg, true);
      else if (Math.abs(fromEdge(1 - p.side, KEEP_D) - p.x1) < 50) this.hitKeep(1 - p.side, p.dmg);
      if (p.kind === 'bomb') this.events.push(['boom', Math.round(p.x1), p.z1]);
    }
    this.shots = this.shots.filter((p) => p.t < p.T);
  }

  hurt(u, dmg, ranged = false) {
    if (u.hp <= 0) return;
    if (ranged && u.def.shield) dmg *= u.def.shield;
    u.hp -= dmg / (1 + UPGRADES.hp.step * this.sides[u.side].up.hp);
    this.events.push(['hit', Math.round(u.x), u.z]);
  }
  hitKeep(side, dmg) {
    const s = this.sides[side];
    s.keep = Math.max(0, s.keep - dmg * (this.t >= RULES.suddenDeath ? 2 : 1));
    this.events.push(['keep', fromEdge(side, KEEP_D), side]);
  }

  /** Stops friends from standing inside each other. */
  separate() {
    const list = this.units;
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j];
      if (a.side !== b.side || a.type === 'miner' || b.type === 'miner' || a.type === 'captain' || b.type === 'captain') continue;
      if (Math.abs(a.x - b.x) > 11) continue;
      const push = a.z < b.z ? -0.012 : 0.012;
      if (Math.abs(a.z - b.z) < 0.16) {
        a.z = Math.min(1, Math.max(0, a.z + push));
        b.z = Math.min(1, Math.max(0, b.z - push));
      }
    }
  }

  stepFlag() {
    const f = this.flag, near = [0, 0];
    for (const u of this.units) {
      if (u.hp > 0 && u.type !== 'miner' && Math.abs(u.x - WORLD_W / 2) < RULES.flagRadius) near[u.side]++;
    }
    const by = near[0] && !near[1] ? 0 : near[1] && !near[0] ? 1 : -1;
    if (by === -1 || by === f.owner) { f.prog = Math.max(0, f.prog - TICK); return; }
    if (f.by !== by) { f.by = by; f.prog = 0; }
    f.prog += TICK;
    if (f.prog >= RULES.flagTime) { f.owner = by; f.prog = 0; this.events.push(['flag', by]); }
  }

  reap() {
    for (const u of this.units) {
      if (u.hp > 0) continue;
      this.events.push(['die', Math.round(u.x), u.z, u.type, u.side, u.face]);
      if (u.type === 'captain') this.sides[u.side].capT = CAPTAIN.respawn;
    }
    this.units = this.units.filter((u) => u.hp > 0);
  }

  checkEnd() {
    const [a, b] = this.sides.map((s) => s.keep);
    if (a > 0 && b > 0 && this.t < RULES.timeLimit) return;
    this.winner = a === b ? 'draw' : a > b ? 0 : 1;
  }

  /** What the screen needs to draw. Compact, because online games send it 10 times a second. */
  snapshot() {
    const e = this.events;
    this.events = [];
    const r = (n) => Math.round(n * 10) / 10;
    return {
      t: r(this.t), w: this.winner, e,
      f: [this.flag.owner, this.flag.by, Math.round(this.flag.prog / RULES.flagTime * 100)],
      u: this.units.map((u) => [u.id, u.type, u.side, r(u.x), Math.round(u.z * 100) / 100,
        Math.ceil(u.hp / u.maxHp * 100), u.job === 'dig' ? 2 : u.moving ? 1 : 0, u.face,
        u.swing > 0 ? Math.round((1 - u.swing / SWING) * 100) : 0, u.carry]),
      p: this.shots.map((p) => {
        const k = Math.min(1, p.t / p.T);
        return [p.id, p.kind, p.side, r(p.x0 + (p.x1 - p.x0) * k),
          r(p.h0 + (18 - p.h0) * k + 4 * p.arc * k * (1 - k)), Math.round((p.z0 + (p.z1 - p.z0) * k) * 100) / 100];
      }),
      s: this.sides.map((s, i) => ({
        g: Math.floor(s.gold), pop: this.pop(i), m: this.count(i, 'miner'), q: s.queue.slice(),
        qt: s.queue.length ? Math.round(s.queueT / UNITS[s.queue[0]].time * 100) : 0,
        st: s.stance, up: { ...s.up }, k: Math.ceil(s.keep), ct: Math.ceil(s.capT),
      })),
    };
  }
}
