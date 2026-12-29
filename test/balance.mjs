// How hard is every fight? node test/balance.mjs [easy|normal|hard|all] [seeds] [skill, 0 to 1]. Not a test: it prints a table to read.
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { HARD } from '../src/games/stickfront/brawl.js';
import { CLASSES } from '../src/games/stickfront/data.js';
import { JOBS, WORLD } from '../src/games/stickfront/quest.js';
import { battle } from './battle.mjs';

const list = [...Object.entries(WORLD).flatMap(([k, w]) => Object.entries(w.fights).map(([f, F]) => [`${k} ${f}`, w, F, k === 'mirrormere' ? 100 : 130])), ...Object.entries(JOBS).filter(([, J]) => J.fight).map(([k, J]) => [`job ${k}`, WORLD[J.isle], J.fight, 130])], kinds = Object.keys(CLASSES);
if (process.send) process.on('message', ({ hard, i, n, skill }) => { const [, w, F, hp] = list[i]; process.send(kinds.map((cls) => { const t = Array.from({ length: n }, (_, q) => battle(w, F, cls, { seed: q + 1, hp, hard, guard: true, skill })), mean = (g) => t.reduce((m, q) => m + g(q), 0) / n; return [mean((q) => +(q.over === 0)), mean((q) => q.secs), mean((q) => q.dealt.you / (q.dealt.you + q.dealt.pals || 1)), t.some((q) => q.over === null), mean((q) => Math.max(0, q.hp) / hp)]; })); });
else {
  const [only, n = 10, skill = .5] = process.argv.slice(2), jobs = Object.keys(HARD).filter((k) => !only || only === 'all' || k === only).flatMap((hard) => list.map((_, i) => ({ hard, i, n: Number(n), skill: Number(skill) }))), out = new Map(), me = fileURLToPath(import.meta.url); let next = 0;
  await Promise.all(Array.from({ length: availableParallelism() }, () => new Promise((done) => { const p = fork(me); let job; const go = () => { job = jobs[next++]; job ? p.send(job) : (p.disconnect(), done()); }; p.on('message', (r) => { out.set(`${job.hard} ${job.i}`, r); go(); }); go(); })));
  for (const hard of new Set(jobs.map((j) => j.hard))) { console.log(`\n${hard}: ${kinds.join(', ')}. Won %, health left %, seconds, your share of the damage %`); list.forEach(([name], i) => console.log(name.padEnd(22), out.get(`${hard} ${i}`).map((r) => `${`${Math.round(r[0] * 100)}`.padStart(3)} ${`${Math.round(r[4] * 100)}`.padStart(3)} ${`${r[1].toFixed(0)}s`.padStart(4)} ${`${Math.round(r[2] * 100)}`.padStart(3)}${r[3] ? ' STUCK' : ''}`).join('  |'))); }
}
