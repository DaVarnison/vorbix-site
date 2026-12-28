import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../src/games/stickfront/sim.js';
import { Computer, walkInput } from '../src/games/stickfront/ai.js';
import { CAST, INTRO, LIVES, MISSIONS, scenes } from '../src/games/stickfront/story.js';
import { FACTIONS, MAPS, RULES } from '../src/games/stickfront/data.js';

const seeded = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const F = Object.keys(FACTIONS);

export function play({ seed = 1, a = 'normal', b = 'normal', fa = 'vanguard', fb = 'ember', size = 3, ...opts }) {
  const rng = seeded(seed), sim = new Sim({ rng, first: seed % 2, teams: [{ faction: fa, size }, { faction: fb, size }], ...opts });
  const ais = [new Computer(0, a, rng), new Computer(1, b, rng)];
  while (sim.winner === null && sim.t < 3000) {
    for (const x of ais) x.step(sim, 1e9);
    sim.step();
    for (const u of sim.units) assert.ok(Number.isFinite(u.x) && Number.isFinite(u.y));
    sim.events = [];
  }
  return sim;
}
const fresh = (o) => new Sim({ rng: seeded(5), teams: [{ faction: 'tide' }, { faction: 'ember' }], ...o });
const run = (sim, n) => { for (let i = 0; i < n; i++) sim.step(); };

test('everyone starts on solid ground on every map', () => {
  for (const map of Object.keys(MAPS)) {
    const sim = fresh({ map, teams: [{ faction: 'tide', size: 5 }, { faction: 'ember', size: 5 }] });
    run(sim, 20);
    assert.equal(sim.units.length, 10, map);
    assert.ok(sim.units.every((u) => u.ground && u.hp === u.maxHp), map);
  }
});
test('computer games finish on every map', () => {
  Object.keys(MAPS).filter((m) => !MAPS[m].story).forEach((map, i) => assert.notEqual(play({ seed: i + 1, map, fa: F[i], fb: F[(i + 1) % 4] }).winner, null, map));
});
test('only the side whose turn it is can act, and junk is ignored', () => {
  const sim = fresh();
  assert.equal(sim.side, 0);
  assert.equal(sim.command(1, { c: 'fire' }), false);
  for (const c of [null, 7, {}, { c: 'weapon', w: 'constructor' }, { c: 'weapon', w: 'nuke' }]) assert.equal(sim.command(0, c), false);
  sim.command(0, { c: 'aim', el: Infinity, face: 9 });
  assert.ok(Number.isFinite(sim.el));
});
test('firing ends the turn and passes it over', () => {
  const sim = fresh();
  sim.command(0, { c: 'fire', el: 1.2, face: 1 });
  assert.equal(sim.command(0, { c: 'fire' }), false);
  run(sim, 40);
  assert.equal(sim.side, 1);
});
test('walking is limited, and running out of time passes the turn', () => {
  const sim = fresh({ map: 'frost' });
  const x = sim.active.x;
  for (let i = 0; i < 100; i++) { sim.command(0, { c: 'move', mx: i % 2 ? 1 : 1 }); sim.step(); if (!sim.active) break; }
  if (sim.active) assert.ok(Math.abs(sim.active.x - x) <= RULES.walk * 1.3 + 10);
  run(sim, 20 * 34);
  assert.ok(sim.turn > 1);
});
test('ending a turn mid-stride stops the fighter', () => {
  const sim = fresh();
  sim.command(0, { c: 'move', mx: 1 }); run(sim, 5);
  const u = sim.active, x = u.x;
  sim.command(0, { c: 'fire', el: 1.4 }); run(sim, 30);
  assert.ok(Math.abs(u.x - x) < 2);
});
test('ammo runs out', () => {
  const sim = fresh();
  sim.teams[0].ammo.rocket = 0;
  assert.equal(sim.command(0, { c: 'weapon', w: 'rocket' }), false);
});
test('a kick at the edge sends someone into the cloud', () => {
  const sim = fresh({ teams: [{ faction: 'tide', fighters: [{ name: 'A', x: 625 }] }, { faction: 'ember', fighters: [{ name: 'B', x: 652 }] }] });
  sim.command(0, { c: 'weapon', w: 'kick' }); sim.command(0, { c: 'fire', face: 1 });
  run(sim, 100);
  assert.equal(sim.winner, 0);
});

test('every map can be crossed on foot, both ways', () => {
  for (const map of Object.keys(MAPS)) for (const [from, to] of [[100, 1500], [1500, 100]]) {
    const sim = fresh({ map, crates: false, flood: 999, teams: [{ faction: 'tide', fighters: [{ name: 'A', x: from }] }, { faction: 'ember', fighters: [{ name: 'B', x: from }] }] });
    while (sim.turn < 40 && sim.active && Math.abs(sim.active.x - to) > 8) {
      const u = sim.active;
      if (sim.phase === 'aim') sim.command(sim.side, sim.side || (sim.walk < 60 && u.ground) ? { c: 'skip' } : walkInput(sim, u, to));
      sim.step();
    }
    assert.ok(Math.abs((sim.units.find((u) => u.name === 'A')?.x ?? 0) - to) < 12, `${map} ${from}→${to}`);
  }
});

// ---------- story ----------
const start = (m, seed) => new Sim({ rng: seeded(seed), map: m.map, goal: m.goal, hero: m.hero, flood: m.flood, crates: m.crates ?? true, teams: [{ faction: 'vanguard', fighters: m.us }, { faction: m.side ?? 'tide', fighters: m.them }] });

test('everyone you can fight has a life story, and a name used once', () => {
  const all = MISSIONS.flatMap((m) => m.them.map((t) => t.name));
  assert.equal(new Set(all).size, all.length);
  for (const n of all) assert.ok(LIVES[n], n);
});
test('every story scene only uses people, places and directions that exist', () => {
  const AT = ['court', 'dock', 'camp', 'well', 'snow', 'ledge', 'city', 'chain', 'sky'], SKY = ['day', 'dawn', 'frost', 'ember', 'night', 'gloom'];
  const CAM = ['wide', 'high', 'sea', 'edge', 'world', 'low', ...F], FX = ['quake', 'bolt', 'break', 'mend'], POSE = ['idle', 'talk', 'kneel', 'sit', 'cheer', 'point', 'sad', 'wave', 'hold', 'lie', 'fall'];
  for (const s of [...INTRO, ...MISSIONS.flatMap((m) => [...scenes(m.before), ...scenes(m.after), ...scenes(m.broken ?? [])])]) {
    const here = Object.keys(s.cast ?? {});
    assert.ok(AT.includes(s.at), s.at); if (s.at !== 'sky') assert.ok(SKY.includes(s.sky), s.sky);
    for (const [who, text, d = {}] of s.lines) {
      if (who) assert.ok(CAST[who] && here.includes(who), `${who}: ${text}`);
      for (const n of [...Object.keys(d.go ?? {}), ...Object.keys(d.pose ?? {})]) assert.ok(here.includes(n), `${n}: ${text}`);
      for (const x of Object.values(d.pose ?? {})) assert.ok(POSE.includes(x), x);
      if (d.cam) assert.ok(CAM.includes(d.cam) || here.includes(d.cam), d.cam);
      if (d.fx) assert.ok(FX.includes(d.fx), d.fx);
    }
  }
});
test('chapters about getting somewhere can be won by walking', () => {
  for (const m of MISSIONS.filter((x) => x.goal?.x)) {
    let wins = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const sim = start(m, seed), ai = new Computer(1, m.level, seeded(seed));
      while (sim.winner === null && sim.t < 1500) {
        ai.step(sim, 1e9);
        if (sim.side === 0 && sim.phase === 'aim') {
          const u = sim.active;
          if (u.name !== m.goal.who || (sim.walk < 60 && u.ground)) sim.command(0, { c: 'skip' });
          else sim.command(0, walkInput(sim, u, m.goal.x));
        }
        sim.step(); sim.events = [];
      }
      wins += sim.winner === 0;
    }
    console.log(`# ${m.id}: ${wins}/12 without firing a shot`);
    assert.ok(wins >= (m.finale ? 12 : 1), `${m.id} ${wins}/12`);
  }
});
test('firing on the bridge ends the peace', () => {
  const sim = start(MISSIONS.at(-1), 1);
  sim.command(0, { c: 'fire', el: 1.4, face: 1 }); run(sim, 60);
  assert.equal(sim.broken, true); assert.equal(sim.winner, 1);
});
