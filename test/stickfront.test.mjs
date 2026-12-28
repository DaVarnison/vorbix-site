import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim, TICK } from '../src/games/stickfront/sim.js';
import { Computer } from '../src/games/stickfront/ai.js';
import { FACTIONS, MAPS, RULES, WEAPONS } from '../src/games/stickfront/data.js';

const seeded = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const F = Object.keys(FACTIONS), WP = Object.keys(WEAPONS);

export function play({ seed = 1, map = 'hollow', a = 'normal', b = 'normal', fa = 'vanguard', fb = 'ember', wa = 'sword', wb = 'sword' }) {
  const rng = seeded(seed);
  const sim = new Sim({ map, rng, sides: [{ faction: fa, weapon: wa }, { faction: fb, weapon: wb }] });
  const ais = [new Computer(0, a, rng), new Computer(1, b, rng)];
  while (sim.winner === null && sim.t < RULES.timeLimit + 5) {
    ais.forEach((x) => x.step(sim, TICK));
    sim.step();
    const s = sim.snapshot();
    for (const u of s.u) assert.ok(Number.isFinite(u[3]) && u[3] >= 0 && u[3] <= 1600);
    for (const x of s.s) assert.ok(x.g >= 0 && x.pop <= RULES.maxPop && x.m <= RULES.maxMiners);
  }
  return sim;
}
const fresh = () => new Sim({ sides: [{ faction: 'tide', weapon: 'bow' }, { faction: 'ember', weapon: 'sword' }] });

test('every map, side and weapon plays through to a result', () => {
  Object.keys(MAPS).forEach((map, i) => {
    const sim = play({ seed: i + 1, map, fa: F[i], fb: F[(i + 1) % 4], wa: WP[i], wb: WP[(i + 2) % 4] });
    assert.notEqual(sim.winner, null);
  });
});

test('hard beats easy', () => {
  let wins = 0;
  for (let i = 0; i < 10; i++) wins += play({ seed: i, a: 'hard', b: 'easy' }).winner === 0;
  assert.ok(wins >= 9, `won ${wins}/10`);
});

test('bad or unaffordable commands change nothing', () => {
  const sim = fresh();
  for (const c of [null, 5, {}, { c: 'train', u: 'constructor' }, { c: 'train', u: 'crusher' }, { c: 'up', k: '__proto__' }, { c: 'stance', v: 'x' }]) {
    assert.equal(sim.command(0, c), false);
  }
  assert.equal(sim.sides[0].gold, RULES.startGold);
  sim.command(0, { c: 'move', mx: 1e9, atk: 'yes' });
  assert.deepEqual(sim.sides[0].input, { mx: 1, atk: false });
});

test('training costs gold and delivers a fighter', () => {
  const sim = fresh();
  assert.ok(sim.command(0, { c: 'train', u: 'blade' }));
  assert.equal(sim.sides[0].gold, 200);
  for (let i = 0; i < 65; i++) sim.step();
  assert.ok(sim.units.some((u) => u.type === 'blade' && u.side === 0));
});

test('a dead captain comes back', () => {
  const sim = fresh();
  sim.units.find((u) => u.type === 'captain' && u.side === 0).hp = 0;
  sim.step();
  assert.ok(sim.sides[0].capT > 0);
  for (let i = 0; i < 20 * 16; i++) sim.step();
  assert.ok(sim.units.some((u) => u.type === 'captain' && u.side === 0));
});
