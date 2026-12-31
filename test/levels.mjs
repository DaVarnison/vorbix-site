// How hard is every fight at the level you'd be? node test/levels.mjs [easy|normal|hard] [seeds] [skill, 0 to 1] [levels above the bottom of the island's range]. Won %, with nothing in your pocket and with three potions and a life stone. Not a test: it prints a table to read.
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { CALLINGS } from '../src/games/stickfront/brawl.js';
import { JOBS, WORLD } from '../src/games/stickfront/quest.js';
import { battle, lvlOf } from './battle.mjs';

const kinds = Object.keys(CALLINGS), list = [...Object.entries(WORLD).flatMap(([k, w]) => Object.entries(w.fights).map(([f, F]) => [`${k} ${f}`, w, F])), ...Object.entries(JOBS).filter(([, J]) => J.fight).map(([k, J]) => [`job ${k}`, WORLD[J.isle], { ...J.fight, rank: J.rank }])].map(([n, w, F]) => [n, w, F, (typeof F.foes === 'function' ? F.foes({}) : F.foes).some((f) => f[3]?.boss)]).sort((a, b) => a[3] - b[3]), BAGS = [{}, { health: 3, stone: 1 }];
if (process.send) process.on('message', ({ hard, i, n, skill, up }) => { const [, w, F] = list[i], lvl = w.levels[0] + up; process.send(BAGS.map((bag) => kinds.map((cls) => { const t = Array.from({ length: n }, (_, q) => battle(w, F, cls, { seed: q + 1, hard, guard: true, skill, lvl, bag })), mean = (g) => t.reduce((m, q) => m + g(q), 0) / n; return [mean((q) => +(q.over === 0)), mean((q) => Math.max(0, q.hp) / q.max), mean((q) => q.secs)]; }))); });
else {
  const [hard = 'normal', n = 10, skill = .4, up = 1] = process.argv.slice(2), jobs = list.map((_, i) => ({ hard, i, n: Number(n), skill: Number(skill), up: Number(up) })), out = [], me = fileURLToPath(import.meta.url); let next = 0;
  await Promise.all(Array.from({ length: Math.max(1, availableParallelism() - 1) }, () => new Promise((done) => { const p = fork(me); let job; const go = () => { job = jobs[next++]; job ? p.send(job) : (p.disconnect(), done()); }; p.on('message', (r) => { out[job.i] = r; go(); }); go(); })));
  const pc = (v) => `${Math.round(v * 100)}`.padStart(4), mean = (l) => l.reduce((t, v) => t + v, 0) / l.length; console.log(`${hard}: ${kinds.join(', ')}. Won % with empty pockets | won % with 3 potions and a life stone | health left %, seconds`);
  list.forEach(([name, w, F, boss], i) => console.log(`${boss ? 'BOSS ' : ''}${name}`.padEnd(24), `lv ${w.levels[0] + Number(up)} v ${lvlOf(w, F, w.levels[0] + Number(up))}`.padEnd(10), out[i].map((r) => r.map((q) => pc(q[0])).join('')).join(' |'), ' |', pc(mean(out[i][0].map((q) => q[1]))), `${Math.round(mean(out[i][0].map((q) => q[2])))}s`.padStart(5)));
  for (const b of [false, true]) console.log(b ? 'bosses' : 'fights', ...[0, 1].map((k) => pc(mean(list.flatMap((l, i) => (l[3] === b ? out[i][k].map((q) => q[0]) : []))))));
}
