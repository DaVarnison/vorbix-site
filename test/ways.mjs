// How each of the nine subclasses gets on, in every fight, at the level it's meant for: node test/ways.mjs [seeds] [skill, 0 to 1]. Not a test: it prints a table to read.
import { TREES } from '../src/games/stickfront/brawl.js';
import { WORLD } from '../src/games/stickfront/quest.js';
import { battle } from './battle.mjs';

const [n = 3, skill = .5] = process.argv.slice(2).map(Number), rows = [];
for (const [cls, T] of Object.entries(TREES)) for (const [way, l] of T.limbs.entries()) { const sum = { fight: [0, 0, 0, 0], boss: [0, 0, 0, 0] };
  for (const w of Object.values(WORLD)) for (const F of Object.values(w.fights)) { const lvl = w.levels[0] + 2, S = sum[(typeof F.foes === 'function' ? F.foes({}) : F.foes).some((f) => f[3]?.boss) ? 'boss' : 'fight']; for (let seed = 1; seed <= n; seed++) { const q = battle(w, F, cls, { seed, lvl, way, guard: true, skill, bag: { health: 2, stone: 1 } }); S[0]++; S[1] += q.over === 0; S[2] += Math.max(0, q.hp) / q.max; S[3] += q.secs; } }
  rows.push(Object.fromEntries([['who', l.name], ...Object.entries(sum).flatMap(([k, [m, won, hp, secs]]) => [[`${k} won`, Math.round(won / m * 100)], [`${k} health`, Math.round(hp / m * 100)], [`${k} secs`, Math.round(secs / m)]])])); }
console.table(rows);
