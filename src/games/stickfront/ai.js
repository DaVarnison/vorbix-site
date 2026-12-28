// The computer opponent. It plays through sim.command(), exactly like a person.
import { UNITS, UPGRADES, WORLD_W } from './data.js';
import { fromEdge } from './sim.js';

export const LEVELS = {
  easy:   { name: 'Easy',   think: 1.6, miners: 3, push: 1.6, income: 0.8, upgrades: 1, minArmy: 500 },
  normal: { name: 'Normal', think: 0.8, miners: 5, push: 1.25, income: 1, upgrades: 2, minArmy: 600 },
  hard:   { name: 'Hard',   think: 0.4, miners: 7, push: 1.05, income: 1.2, upgrades: 3, minArmy: 700 },
};
const MIX = { blade: 4, guard: 3, archer: 3, bomber: 1.5, crusher: 1.5 };

export class Computer {
  constructor(side, level = 'normal', rng = Math.random) {
    this.side = side; this.lv = LEVELS[level]; this.rng = rng;
    this.wait = 0; this.want = null; this.pushing = false;
  }

  step(sim, dt) {
    this.steer(sim);
    if ((this.wait -= dt) > 0) return;
    this.wait = this.lv.think;
    this.plan(sim);
  }

  plan(sim) {
    const me = this.side, s = sim.sides[me];
    const worth = (side) => sim.units.reduce((n, u) =>
      n + (u.side === side && UNITS[u.type] && u.type !== 'miner' ? UNITS[u.type].cost * u.hp / u.maxHp : 0), 0);
    const mine = worth(me), theirs = worth(1 - me);
    const threat = sim.units.some((u) => u.side !== me && Math.abs(u.x - fromEdge(me, 0)) < 560);

    if (this.pushing) { if (mine < theirs * 0.6 || mine < 180) this.pushing = false; }
    else if (mine > this.lv.minArmy && mine > theirs * this.lv.push) this.pushing = true;
    const full = sim.pop(me) >= 23;
    sim.command(me, { c: 'stance', v: this.pushing || full ? 'attack' : 'defend' });

    const miners = sim.count(me, 'miner');
    if (miners < this.lv.miners && !(threat && mine < theirs) && miners <= 2 + mine / 160) this.want = 'miner';
    else if (!this.want || this.want === 'miner') this.want = this.pick();
    if (sim.command(me, { c: 'train', u: this.want })) this.want = null;
    else if (sim.blocked(me, this.want) === 'miners') this.want = null;

    if (!threat && mine > 450) {
      for (const k of ['gold', 'dmg', 'hp']) {
        const n = s.up[k];
        if (n < this.lv.upgrades && s.gold > UPGRADES[k].costs[n] + 60) { sim.command(me, { c: 'up', k }); break; }
      }
    }
  }

  pick() {
    let r = this.rng() * Object.values(MIX).reduce((a, b) => a + b);
    for (const [k, w] of Object.entries(MIX)) if ((r -= w) <= 0) return k;
    return 'blade';
  }

  /** Captain: stay with the army, fight what's close, back off when hurt. */
  steer(sim) {
    const me = this.side, dir = me ? -1 : 1;
    const cap = sim.units.find((u) => u.side === me && u.type === 'captain');
    if (!cap) return;
    const foe = sim.nearest(me, cap.x, 420);
    const hurt = cap.hp < cap.maxHp * 0.35;
    const range = cap.def.range;
    let goal, atk = false;
    if (hurt) goal = fromEdge(me, 100);
    else if (foe && (this.pushing || Math.abs(foe.x - fromEdge(me, 0)) < 700)) {
      const d = Math.abs(foe.x - cap.x);
      if (d <= range) { atk = cap.face === Math.sign(foe.x - cap.x || dir); goal = atk ? cap.x : foe.x; }
      else goal = foe.x;
    } else if (this.pushing) {
      const army = sim.units.filter((u) => u.side === me && u.type !== 'miner' && u.type !== 'captain');
      const front = army.length ? army.reduce((m, u) => (dir > 0 ? Math.max(m, u.x) : Math.min(m, u.x)), army[0].x) : cap.x;
      if (sim.toKeep(cap) <= range) { atk = cap.face === dir; goal = atk ? cap.x : WORLD_W * (1 - me); }
      else goal = front - dir * 15;
    } else goal = fromEdge(me, sim.flag.owner !== me && !foe ? WORLD_W / 2 : 440);
    const dx = goal - cap.x;
    sim.command(me, { c: 'move', mx: Math.abs(dx) > 8 ? Math.sign(dx) : 0, atk });
  }
}
