// A so-so player who can play any fight, for the tests and for checking the balance: node test/balance.mjs
import { Brawl, SKILLS, SLOTS, gifts, loadout, vital } from '../src/games/stickfront/brawl.js';
import { footing } from '../src/games/stickfront/land.js';
import { WORLD } from '../src/games/stickfront/quest.js';
import { BASE, USUAL_BREATH, foeLevel } from '../src/games/stickfront/stats.js';
import { Sim } from '../src/games/stickfront/sim.js';

const mid = (c) => c * 20 + 10, freshSave = { skills: {}, pick: {}, lvl: 1 };
/** Somebody at this level who picked a bit of everything. */
export const spread = (lvl) => Object.fromEntries(Object.keys(BASE).map((k, i) => [k, Math.floor((lvl - 1 + 3 - i) / 4)]));
/** The level a fight has, for somebody at mine. */
export const lvlOf = (w, F, mine) => foeLevel([w.levels[0], w.levels[1] + 3 * (F.rank ?? 0)], mine, (typeof F.foes === 'function' ? F.foes({}) : F.foes).some((f) => f[3]?.boss));
export const seeded = (n) => () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 2 ** 32; };
/** Plays one fight as a so-so player: keeps a distance, backs off when someone winds up, presses what's ready. skill: how many of the things coming at them they notice, from 0 to 1. kit: { look, hats }, to try things on. lvl: your level, and then everybody is as strong as they would be in the game. bag: { health, stone }, what they have on them. */
export function battle(w, F, cls, { idle = false, guard = false, seed = 1, hp = 50, hard = 'normal', skill = 1, look = null, arm = null, loads = null, kit = null, lvl = null, bag = {} } = {}) {
  const land = w.build({ lit: true }).land, at = F.near ?? F.c[0] + 20, y = footing(land, { c: at, r: F.r }), foes = typeof F.foes === 'function' ? F.foes({}) : F.foes, s = { ...freshSave, ...kit, cls, step: { practice: 8 }, lvl: lvl ?? (F === WORLD.highcrown.fights.yard ? 1 : 3), boosts: lvl ? spread(lvl) : {} }, g = gifts(s), at2 = lvl ? lvlOf(w, F, lvl) : 1, have = { ...bag }, rng = seeded(seed);
  const sim = new Sim({ land, roam: true, crates: false, teams: [{ faction: 'vanguard', fighters: [{ name: 'Ash', cls, x: mid(at), y }] }, { faction: 'tide', fighters: [] }] }), u = sim.units[0]; u.twice = true;
  const put = (c) => ({ x: mid(c), y: footing(land, { c, r: F.r }) }), b = new Brawl({ things: (F.things ?? []).map(([k, c]) => ({ k, ...put(c) })), ward: F.ward && { ...F.ward, ...put(F.ward.c) }, hold: F.hold ?? 0, prizes: !F.spar, land, hero: u, water: sim.water, ...(lvl ? { hp: vital(s, 'health', g), force: vital(s, 'force', g), power: vital(s, 'strength', g) / BASE.strength, chest: vital(s, 'stamina', g) / USUAL_BREATH, gifts: g } : { hp: hp + (kit ? g.hp : 0), gifts: kit ? g : undefined }), arm, loads: { ...loadout(s), ...loads }, level: F.level, hard, rng, bounds: [mid(F.c[0]), mid(F.c[1])], foes: foes.map(([name, c, hp, o = {}, r]) => ({ name, hp, lvl: at2, x: mid(c), y: footing(land, { c, r }), kind: o.kind ?? 'grunt', wave: o.wave, boss: o.boss, trick: o.trick })) });
  const seen = new WeakMap(), sees = (o) => { if (skill >= 1) return true; if (!seen.has(o)) seen.set(o, rng() < skill); return seen.get(o); }; let n = 0, jump = false, sum = 0, since = 0; const near = SKILLS[b.loads.attack].do === 'swing' ? 40 : 170; while (b.over === null && n++ < 20 * 120) {
    look?.(b, n); if (have.health > 0 && !(b.sip > 0) && b.me.hp > 0 && b.me.hp < b.me.maxHp * .4) { have.health--; b.drink('health'); } if (have.stone > 0 && b.me.force < b.me.maxForce * .15) { have.stone--; b.drink('stone'); } if (have.brew && n > 60 && !b.brew && have.brews > 0) { have.brews--; b.drink(have.brew); }
    const left = b.foes.reduce((t, f) => t + Math.max(0, f.hp), 0); if (left !== sum) { sum = left; since = n; } const lost = (n - since) % 160 > 100;
    let mx = 0; if (!idle) { const q = b.nearest(b.me), d = q.u.x - u.x, danger = b.foes.some((f) => f.act?.move.reach && sees(f.act) && Math.abs(f.u.x - u.x) < f.act.move.reach + 20) || b.marks.some((m) => m.side && sees(m) && Math.abs(m.x - u.x) < m.r + 10); mx = danger ? -Math.sign(d) : lost ? (Math.floor(n / 160) % 2 ? 1 : -1) /* nothing is landing (a ledge or a wall in the way), so try somewhere else */ : Math.abs(d) > near ? Math.sign(d) : 0; jump = (danger && n % 12 < 6) || (q.F.fly && Math.abs(d) < 70 && n % 16 < 8) || (mx && Math.abs(u.vx) < 5 && n % 14 < 7);
      if (b.charge) { if (b.charge.t > .5) b.release(); } else if (n % 3 === 0) { b.press('attack'); if (rng() < .1) for (const q of SLOTS) if (!SKILLS[b.loads[q]]?.dare || b.me.hp > b.me.maxHp / 2) b.press(q); } if (guard) b.block(b.foes.some((f) => f.act && sees(f.act) && f.act.move.wind - f.act.t < .12 && Math.abs(f.u.x - u.x) < 120)); if (u.y > sim.water + 60) { u.x = mid(at); u.y = y; } }
    sim.command(0, { c: 'move', mx: b.me.dug > 0 ? 0 : mx, jump: !!jump && !(b.me.dug > 0) }); sim.step(); sim.events = []; b.step(mx); b.events = []; } return { over: b.over, secs: n / 20, hp: b.me.hp, max: b.me.maxHp, left: have, dealt: b.dealt };
}
