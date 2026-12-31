// A so-so player who can play any fight, for the tests and for checking the balance: node test/balance.mjs
import { Brawl, SKILLS, SLOTS, gifts, loadout } from '../src/games/stickfront/brawl.js';
import { footing } from '../src/games/stickfront/land.js';
import { WORLD } from '../src/games/stickfront/quest.js';
import { Sim } from '../src/games/stickfront/sim.js';

const mid = (c) => c * 20 + 10, freshSave = { skills: {}, pick: {}, lvl: 1 };
export const seeded = (n) => () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 2 ** 32; };
/** Plays one fight as a so-so player: keeps a distance, backs off when someone winds up, presses what's ready. skill: how many of the things coming at them they notice, from 0 to 1. kit: { look, hats }, to try things on. */
export function battle(w, F, cls, { idle = false, guard = false, seed = 1, hp = 100, hard = 'normal', skill = 1, look = null, arm = null, loads = null, kit = null } = {}) {
  const land = w.build({ lit: true }).land, at = F.near ?? F.c[0] + 20, y = footing(land, { c: at, r: F.r }), foes = typeof F.foes === 'function' ? F.foes({}) : F.foes, s = { ...freshSave, ...kit, cls, step: { practice: 8 }, lvl: F === WORLD.highcrown.fights.yard ? 1 : 3 }, rng = seeded(seed);
  const sim = new Sim({ land, roam: true, crates: false, teams: [{ faction: 'vanguard', fighters: [{ name: 'Ash', cls, x: mid(at), y }] }, { faction: 'tide', fighters: [] }] }), u = sim.units[0]; u.twice = true;
  const put = (c) => ({ x: mid(c), y: footing(land, { c, r: F.r }) }), b = new Brawl({ things: (F.things ?? []).map(([k, c]) => ({ k, ...put(c) })), ward: F.ward && { ...F.ward, ...put(F.ward.c) }, hold: F.hold ?? 0, prizes: !F.spar, land, hero: u, water: sim.water, hp: hp + (kit ? gifts(s).hp : 0), gifts: kit ? gifts(s) : undefined, arm, loads: { ...loadout(s), ...loads }, level: F.level, hard, rng, bounds: [mid(F.c[0]), mid(F.c[1])], foes: foes.map(([name, c, hp, o = {}, r]) => ({ name, hp, x: mid(c), y: footing(land, { c, r }), kind: o.kind ?? 'grunt', wave: o.wave, boss: o.boss, trick: o.trick })) });
  const seen = new WeakMap(), sees = (o) => { if (skill >= 1) return true; if (!seen.has(o)) seen.set(o, rng() < skill); return seen.get(o); }; let n = 0, jump = false, sum = 0, since = 0; const near = SKILLS[b.loads.attack].do === 'swing' ? 40 : 170; while (b.over === null && n++ < 20 * 120) {
    look?.(b, n);
    const left = b.foes.reduce((t, f) => t + Math.max(0, f.hp), 0); if (left !== sum) { sum = left; since = n; } const lost = (n - since) % 160 > 100;
    let mx = 0; if (!idle) { const q = b.nearest(b.me), d = q.u.x - u.x, danger = b.foes.some((f) => f.act?.move.reach && sees(f.act) && Math.abs(f.u.x - u.x) < f.act.move.reach + 20) || b.marks.some((m) => m.side && sees(m) && Math.abs(m.x - u.x) < m.r + 10); mx = danger ? -Math.sign(d) : lost ? (Math.floor(n / 160) % 2 ? 1 : -1) /* nothing is landing (a ledge or a wall in the way), so try somewhere else */ : Math.abs(d) > near ? Math.sign(d) : 0; jump = (danger && n % 12 < 6) || (q.F.fly && Math.abs(d) < 70 && n % 16 < 8) || (mx && Math.abs(u.vx) < 5 && n % 14 < 7);
      if (b.charge) { if (b.charge.t > .5) b.release(); } else if (n % 3 === 0) { b.press('attack'); if (rng() < .1) for (const q of SLOTS) if (!SKILLS[b.loads[q]]?.dare || b.me.hp > b.me.maxHp / 2) b.press(q); } if (guard) b.block(b.foes.some((f) => f.act && sees(f.act) && f.act.move.wind - f.act.t < .12 && Math.abs(f.u.x - u.x) < 120)); if (u.y > sim.water + 60) { u.x = mid(at); u.y = y; } }
    sim.command(0, { c: 'move', mx: b.me.dug > 0 ? 0 : mx, jump: !!jump && !(b.me.dug > 0) }); sim.step(); sim.events = []; b.step(mx); b.events = []; } return { over: b.over, secs: n / 20, hp: b.me.hp, dealt: b.dealt };
}
