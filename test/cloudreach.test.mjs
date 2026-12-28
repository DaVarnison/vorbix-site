// The adventure: is the story sound, can everything be reached on foot, and can every fight be fought?
import { Brawl, SKILLS, knows, learnable, loadout } from '../src/games/stickfront/brawl.js';
import { EDGE, LETTERS, ROOMS, roomLand, spotIn } from '../src/games/stickfront/rooms.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CLASSES } from '../src/games/stickfront/data.js';
import { footing } from '../src/games/stickfront/land.js';
import { ALSO, EDGES, FOLK, GOODS, GOSSIP, LORE, PARTS, SHOPS, TREASURES, VOYAGE, WORLD } from '../src/games/stickfront/quest.js';
import { Sim } from '../src/games/stickfront/sim.js';

const mid = (c) => c * 20 + 10, col = (p, s) => (typeof p.c === 'function' ? p.c(s) : p.c);
const state = (o = {}) => ({ name: 'Ash', notes: [], own: {}, clues: [], step: { mirrormere: 0, highcrown: 0, quay: 0, sunspire: 0, emberfell: 0, ...o } });
const cast = new Set(Object.values(WORLD).flatMap((w) => w.people.map((p) => p.name)));
const speakers = (lines) => (Array.isArray(lines) ? lines : lines?.lines ?? []).forEach((l) => { if (Array.isArray(l)) assert.ok(['', 'me'].includes(l[0]) || cast.has(l[0]) || ['Kit', 'Nub', 'Sef'].includes(l[0]), `nobody is called ${l[0]}`); });

const freshSave = { skills: {}, pick: {}, lvl: 1 };
test('every step of every quest points at something that exists', () => {
  for (const [k, w] of Object.entries(WORLD)) {
    const people = new Set(w.people.map((p) => p.id)), things = new Set(w.things.map((t) => t.id)), items = new Set(w.items.map((i) => i.id)), chats = new Set(w.people.map((p) => p.id));
    assert.equal(chats.size, w.people.length, `${k}: two people share an id`);
    w.quest.forEach((q, n) => {
      const where = `${k} step ${n}`, there = (o) => n >= (o.from ?? 0) && n < (o.to ?? Infinity);
      if (q.at) { const o = [...w.people, ...w.things].find((x) => x.id === q.at); assert.ok(o, `${where}: ${q.at}`); assert.ok(there(o), `${where}: ${q.at} isn't there yet`); }
      for (const i of q.get ?? []) { assert.ok(TREASURES[i], `${where}: ${i}`); assert.ok(items.has(i) || i === 'shard3', `${where}: ${i} can't be found`); }
      for (const l of q.levers ?? []) assert.ok(w.things.some((t) => t.lever === l && there(t)), `${where}: lever ${l}`);
      for (const c of Object.keys(q.clues ?? {})) assert.ok(people.has(c), `${where}: ${c}`);
      if (q.exit) assert.ok(w[q.exit]?.to, where); assert.ok(q.goal, where);
      speakers(typeof q.talk === 'function' ? q.talk({ s: state(), has: () => false }) : q.talk);
    });
    assert.ok(w.quest.at(-1).end || w.quest.at(-1).exit, k); for (const t of things) assert.ok(t);
    for (const p of w.people) if (p.shop) { assert.ok(SHOPS[p.shop], p.shop); for (const g of SHOPS[p.shop].goods) assert.ok(GOODS[g], g); }
    if (w.quarter) assert.ok(TREASURES[w.quarter]); assert.ok(FOLK[k] && GOSSIP[k], k);
  }
});
test('the notebook, the journal and the map all line up', () => {
  const sources = new Set(Object.values(WORLD).flatMap((w) => [...w.people, ...w.things].map((p) => p.id))), taught = new Set([...sources, ...Object.values(ALSO).flat(), 'wick']); // Wick's note comes from the five letters
  for (const k of Object.keys(LORE)) assert.ok(taught.has(k), `nobody tells you "${k}"`);
  for (const k of Object.keys(ALSO)) assert.ok(sources.has(k), k); for (const l of Object.values(ALSO).flat()) assert.ok(LORE[l], l);
  const hints = new Set([...taught, ...Object.values(EDGES).map((e) => e[0]), ...Object.keys(TREASURES), 'evermade']); for (const p of PARTS) assert.ok(p.isle ? WORLD[p.isle] : hints.has(p.hint), p.name);
});

/** Walks and jumps everywhere the real rules allow, from the start. Returns every place touched and whether each one leads back. */
function explore(land, x0, y0, [lo, hi]) {
  const sim = new Sim({ land, roam: true, crates: false, teams: [{ faction: 'vanguard', fighters: [{ name: 'A', x: x0, y: y0 }] }, { faction: 'tide', fighters: [] }] }), u = sim.units[0], key = (x, y) => `${Math.round(x / 10)},${Math.round(y / 10)}`;
  const start = key(x0, y0), nodes = new Map([[start, [x0, y0]]]), queue = [start], touched = new Map(), back = new Map(); u.twice = true;
  const moves = []; for (const d of [-1, 1]) moves.push([d, 0, 2, 9], [d, 0, 5, 9], [d, 1, 40, 40], [d, 1, 40, 3], [d, 1, 6, 40], [d, 1, 10, 40]); moves.push([0, 1, 0, 40]); for (const d of [-1, 1]) moves.push([d, 2, 40, 40], [d, 3, 40, 40]); // last kind: straight up first, then across
  while (queue.length) {
    const k = queue.shift(), [x, y] = nodes.get(k);
    for (const [d, jump, go, hold] of moves) {
      Object.assign(u, { x, y, vx: 0, vy: 0, ground: true, loose: false, hop: false, off: 0, stepped: false }); sim.want = 0; sim.held = false; let lost = false;
      for (let t = 0; t < 46; t++) { sim.command(0, { c: 'move', mx: t < go && !(jump === 2 && t < 5) ? d : 0, jump: !!jump && t < hold && !(jump === 3 && t === 7) }); sim.step(); sim.events = []; if (u.y > 640 || u.x < lo || u.x > hi) { lost = true; break; } touched.set(`${Math.round(u.x / 8)},${Math.round(u.y / 8)}`, [u.x, u.y]); if (t > 2 && u.ground && (jump || t >= go)) break; }
      if (lost || !u.ground) continue; const to = key(u.x, u.y); if (!back.has(to)) back.set(to, new Set()); back.get(to).add(k); if (!nodes.has(to)) { nodes.set(to, [u.x, u.y]); queue.push(to); }
    }
  }
  const home = new Set([start]), q = [start]; while (q.length) for (const p of back.get(q.pop()) ?? []) if (!home.has(p)) { home.add(p); q.push(p); }
  return { touched: [...touched.values()], stuck: [...nodes].filter(([k]) => !home.has(k)).map(([, p]) => p) };
}
const near = (list, x, y, r, u) => list.some(([a, b]) => Math.abs(a - x) < r && Math.abs(b - y) < u);
const cases = Object.entries(WORLD).map(([k, w]) => [k, w, k === 'mirrormere' ? { fell: true, raised: true } : {}]); cases.push(['the ship', { ...VOYAGE, people: [VOYAGE.captain], things: [], items: [], coins: [], quest: [] }, {}]);
for (const [name, w, how] of cases) test(`everything on ${name} can be reached, and nobody gets stuck`, () => {
  const land = w.build(how).land, ship = name === 'the ship', { touched, stuck } = explore(land, mid(w.start), footing(land, { c: w.start, r: ship ? 44 : undefined }), ship ? [180, 1160] : [10, land.w - 10]), bad = [];
  for (const p of w.people) for (const n of [0, 9]) { const c = col(p, state({ mirrormere: n })), y = footing(land, { c, r: p.r ?? (ship ? 44 : undefined) }); if (!near(touched, mid(c), y, 48, 56)) bad.push(p.id); }
  for (const t of w.things) if (!near(touched, mid(t.c), footing(land, t), 46, 54)) bad.push(t.id);
  for (const t of w.items) if (!near(touched, mid(t.c), footing(land, t) + 20, 28, 48)) bad.push(t.id);
  w.coins.forEach(([c, up, r], i) => { if (!near(touched, mid(c), footing(land, { c, r }) - 22 - up * 44 + 20, 25, 42)) bad.push(`coin ${i} at ${c}`); });
  assert.deepEqual(bad, [], 'out of reach'); assert.deepEqual(stuck.map((p) => p.map(Math.round)).slice(0, 5), [], 'no way back from here');
});

test('everything inside every room can be reached, and every door is on the street', () => {
  const indoors = new Set(Object.values(ROOMS).flatMap((R) => (R.people ?? []).map((p) => p[0])));
  const bad = []; for (const [key, R] of Object.entries(ROOMS)) {
    for (const p of [...WORLD[R.isle].people, ...WORLD[R.isle].things]) if (!indoors.has(p.id) && Math.abs((typeof p.c === 'function' ? p.c({ step: {}, own: {} }) : p.c) - R.c) < 4) bad.push(`${p.id} is standing in the door of ${key}`);
    const land = roomLand(R), at = (x, up) => { const q = spotIn(R, x, up); return [(q.c + .5) * 20, footing(land, q)]; }, { touched, stuck } = explore(land, ...at(R.door), [EDGE * 20, (EDGE + R.w * 2) * 20]), home = WORLD[R.isle];
    for (const [id, x] of R.people ?? []) { if (!home.people.some((p) => p.id === id)) bad.push(`${key}: nobody called ${id}`); if (!near(touched, ...at(x), 48, 56)) bad.push(id); }
    for (const [id, x, lines, o = {}] of R.look) { if (!near(touched, ...at(x, o.up), 46, 54)) bad.push(id); if (typeof lines !== 'function') assert.ok(lines.length); }
    if (R.page) { const [x, y] = at(R.page[1], R.page[2]); assert.ok(LETTERS[R.page[0]]); if (!near(touched, x, y + 6, 28, 48)) bad.push(R.page[0]); }
    R.coins.forEach(([x, up], i) => { const [a, b] = at(x, up); if (!near(touched, a, b - 22 - (up === 1 && R.loft ? 0 : up * 40) + 20, 25, 42)) bad.push(`${key} coin ${i}`); });
    if (stuck.length) bad.push(`${key}: stuck at ${stuck[0]}`); const out = home.build({ raised: true }); if (out.top[R.c] == null) bad.push(`${key}: door in the air`);
  }
  assert.deepEqual(bad, []);
});

const seeded = (n) => () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 2 ** 32; };
/** Plays one fight as a so-so player: keeps a distance, backs off when someone winds up, presses what's ready. */
function battle(w, F, cls, { idle = false, seed = 1, hp = 100 } = {}) {
  const land = w.build({ fell: true, raised: true }).land, at = F.near ?? F.c[0] + 20, y = footing(land, { c: at, r: F.r }), foes = typeof F.foes === 'function' ? F.foes({}) : F.foes, s = { ...freshSave, cls }, rng = seeded(seed);
  const sim = new Sim({ land, roam: true, crates: false, teams: [{ faction: 'vanguard', fighters: [{ name: 'Ash', cls, x: mid(at), y }] }, { faction: 'tide', fighters: [] }] }), u = sim.units[0]; u.twice = true;
  const allies = (typeof F.allies === 'function' ? F.allies({}) : F.allies) ?? [], b = new Brawl({ land, hero: u, water: sim.water, hp, loads: loadout(s), level: F.level, rng, bounds: [mid(F.c[0]), mid(F.c[1])], friends: allies.map((name) => ({ name, x: mid(at), y })), foes: foes.map(([name, c, hp, o = {}, r]) => ({ name, hp, x: mid(c), y: footing(land, { c, r }), kind: o.kind ?? 'grunt' })) });
  let n = 0, jump = false; const near = SKILLS[b.loads.attack].do === 'swing' ? 40 : cls === 'runner' ? 90 : 170; while (b.over === null && n++ < 20 * 120) {
    let mx = 0; if (!idle) { const q = b.nearest(b.me), d = q.u.x - u.x, danger = b.foes.some((f) => f.act?.move.reach && Math.abs(f.u.x - u.x) < f.act.move.reach + 20) || b.marks.some((m) => m.side && Math.abs(m.x - u.x) < m.r + 10); mx = danger ? -Math.sign(d) : Math.abs(d) > near ? Math.sign(d) : 0; jump = (danger && n % 12 < 6) || (mx && Math.abs(u.vx) < 5 && n % 14 < 7);
      if (b.charge) { if (b.charge.t > .5) b.release(); } else if (n % 3 === 0) { b.press('attack'); if (rng() < .1) { b.press('one'); b.press('two'); } } if (u.y > sim.water + 60) { u.x = mid(at); u.y = y; } }
    sim.command(0, { c: 'move', mx, jump: !!jump }); sim.step(); sim.events = []; b.step(mx); b.events = []; } return { over: b.over, secs: n / 20, hp: b.me.hp };
}
test('every fight can be won by every class, and lost by standing still', () => {
  const bad = []; for (const [k, w] of Object.entries(WORLD)) for (const [f, F] of Object.entries(w.fights)) {
    for (const cls of Object.keys(CLASSES)) { const tries = [1, 2, 3, 4, 5].map((seed) => battle(w, F, cls, { seed, hp: k === 'mirrormere' ? 100 : 130 })), won = tries.filter((q) => q.over === 0); if (process.env.SHOW) console.log(k, f, cls, tries.map((q) => `${q.over}:${q.secs.toFixed(0)}s:${q.hp}`).join(' ')); if (won.length < 2) bad.push(`${k} ${f} as ${cls}: won ${won.length} of 5`); if (tries.some((q) => q.over === null)) bad.push(`${k} ${f} as ${cls}: never ended`); }
  } assert.deepEqual(bad, []); assert.equal(battle(WORLD.emberfell, WORLD.emberfell.fights.cave, 'ranger', { idle: true }).over, 1);
});
test('every skill can be used, and you can only carry what you know', () => {
  const land = WORLD.highcrown.build({}).land, y = footing(land, { c: 245 }); for (const [k, S] of Object.entries(SKILLS)) {
    const sim = new Sim({ land, roam: true, crates: false, teams: [{ faction: 'vanguard', fighters: [{ name: 'A', x: mid(245), y }] }, { faction: 'tide', fighters: [] }] }), b = new Brawl({ land, hero: sim.units[0], loads: { attack: k, one: k, two: k }, foes: [{ name: 'B', hp: 300, kind: 'grunt', x: mid(247), y }], rng: seeded(3) }); sim.units[0].face = 1; b.me.hp = 50;
    assert.equal(b.press('attack'), true, k); if (S.hold) { b.charge.t = 1; b.release(); } for (let i = 0; i < 24; i++) { sim.command(0, { c: 'move', mx: 0, jump: false }); sim.step(); b.step(0); } if (S.dmg) assert.ok(b.foes[0].hp < b.foes[0].maxHp, `${k} hits nobody`); if (S.hp) assert.ok(b.me.hp > 60, k); assert.ok(S.icon && S.about); }
  for (const cls of Object.keys(CLASSES)) { const q = learnable(cls); for (const k of [...q.attacks, ...q.skills]) assert.ok(SKILLS[k], k); assert.ok(q.attacks.every((k) => SKILLS[k].attack)); const s = { ...freshSave, cls, pick: { attack: 'rocket', one: '__proto__', two: 'meteor' } }, l = loadout(s); assert.ok(knows(s, l.one) && knows(s, l.two) && l.one !== l.two); assert.ok(q.attacks.includes(l.attack)); }
});
test('the brass eyes hang in the open, where you can hit them', () => {
  for (const [k, w] of Object.entries(WORLD)) { assert.ok(w.eyes, k); const land = w.build({ fell: true }).land; for (const [c, up, r, , go = 0] of w.eyes.at) for (const d of [-go, 0, go]) { const x = mid(c) + d, y = footing(land, { c, r }) - up * 40; assert.ok(!land.solid(x - 14, y - 14, 28, 28), `${k}: the eye at ${c} is in a wall`); assert.ok(up < 6.5, 'too high'); } if (w.eyes.order) assert.deepEqual([...w.eyes.order].sort(), w.eyes.at.map((e) => e[3]).sort()); }
});
test('you can jump twice, and only you', () => {
  const land = WORLD.highcrown.build({}).land, top = (twice) => { const sim = new Sim({ land, roam: true, crates: false, teams: [{ faction: 'vanguard', fighters: [{ name: 'A', x: mid(245) }] }, { faction: 'tide', fighters: [] }] }), u = sim.units[0], y0 = u.y; let hi = 0, puffs = 0; u.twice = twice; for (let t = 0; t < 60; t++) { sim.command(0, { c: 'move', mx: 0, jump: t !== 7 && t !== 15 && t < 24 }); sim.step(); puffs += sim.events.filter((e) => e[0] === 'puff').length; sim.events = []; hi = Math.max(hi, y0 - u.y); } return [hi, puffs]; };
  const [one, none] = top(false), [two, puff] = top(true); assert.equal(none, 0); assert.equal(puff, 1); assert.ok(two > one * 1.4, `${one} then ${two}`);
});
test('a broken or tampered save turns into a playable one', async () => {
  globalThis.matchMedia ??= () => ({ matches: false }); const { mend, fresh } = await import('../src/games/stickfront/adventure.js');
  for (const bad of [null, 5, [], { v: 2 }, { v: 1, isle: '__proto__', cls: 'constructor', look: { cloth: 99, body: -1 }, coins: 'lots', name: 'x'.repeat(99) }, { v: 1, step: null, notes: {}, lvl: NaN }]) {
    const s = mend(bad); assert.ok(WORLD[s.isle]); assert.ok(s.cls === null || CLASSES[s.cls]); assert.equal(typeof s.coins, 'number'); assert.ok(s.name.length <= 12); assert.ok(Array.isArray(s.notes)); assert.equal(typeof s.step.mirrormere, 'number'); assert.ok(s.lvl >= 1);
  }
  assert.deepEqual(mend({ ...fresh(), coins: 7 }).coins, 7);
});
test('every class has something to hold', () => { for (const c of Object.values(CLASSES)) assert.ok(c.weapon && c.perks.length); });
