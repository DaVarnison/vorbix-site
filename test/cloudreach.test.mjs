// The adventure: is the story sound, can everything be reached on foot, and can every fight be fought?
import { NEWS, PAPERS, fresh as unread } from '../src/games/stickfront/news.js';
import { EXTRA, RUNS, THINGS, runOf } from '../src/games/stickfront/runs.js';
import { DRAWN } from '../src/games/stickfront/world/arena.js';
import { MOVES } from '../src/games/stickfront/world/folk.js';
import { GEAR_ODDS, MADE, SETS, gearFor, leftFor } from '../src/games/stickfront/sets.js';
import { ARMS, BITS, COVERS, EARNED, FITS, STATUS, STOCK, armed, armoury, basic, closet, earn, perSecond, plainOf, wield } from '../src/games/stickfront/wares.js';
import { Brawl, CALLINGS, FOES, GIFT, HARD, PASSIVES, PATHS, SKILLS, SLOTS, SPECIALS, TREES, TRICKS, after, cost, gifted, gifts, kindOf, knows, leaning, learnable, loadout, opened, ready, rival, veiled } from '../src/games/stickfront/brawl.js';
import { stairsIn, EDGE, LETTERS, ROOMS, roomLand, spotIn } from '../src/games/stickfront/rooms.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { footing } from '../src/games/stickfront/land.js';
import { CLOAK, CLUES, CODE, FARMERS, NIGHT, SEND, SQUARE, TEETH, TOUR, TWICE, guildIn, guildSigned, guildTold, trainerOf, training } from '../src/games/stickfront/opener.js';
import { ALSO, CALLED, called, DIARY, EDGES, FOLK, GOODS, GOSSIP, REMARKS, JOBS, posted, BILLS, HANDIN, MASTERS, LORE, PARTS, PARTS_BAG, RANKS, SHOPS, STANDING, SIDE, TREASURES, UPGRADES, VOYAGE, WORLD, adrift, fallen, favour, nameOf, rank, renown, standing, woken, written } from '../src/games/stickfront/quest.js';
import { DAY, DAYS, PACE, TALKS, stopAt } from '../src/games/stickfront/days.js';
import { CHATS, NOTICE, OLD, SHY, chatWith } from '../src/games/stickfront/talk.js';
import { battle, lvlOf, seeded } from './battle.mjs';
import { GOALS, award } from '../src/games/stickfront/goals.js';
import { HEARTS, gain, perish, strength } from '../src/games/stickfront/lives.js';
import { Sim } from '../src/games/stickfront/sim.js';

const mid = (c) => c * 20 + 10, col = (p, s) => (typeof p.c === 'function' ? p.c(s) : p.c);
const state = (o = {}) => ({ name: 'Ash', notes: [], own: {}, clues: [], step: { highcrown: 0, rootholm: 0, sunspire: 0, emberfell: 0, ...o } });
const cast = new Set(Object.values(WORLD).flatMap((w) => w.people.map((p) => p.name)));
const speakers = (lines) => (Array.isArray(lines) ? lines : lines?.lines ?? []).forEach((l) => { if (Array.isArray(l)) assert.ok(['', 'me'].includes(l[0]) || cast.has(l[0]) || ['Kit', 'Nub', 'Sef'].includes(l[0]), `nobody is called ${l[0]}`); });

const freshSave = { skills: {}, pick: {}, lvl: 1 };
test('every step of every quest points at something that exists', () => {
  for (const [k, w] of Object.entries(WORLD)) {
    const inside = Object.values(ROOMS).filter((R) => R.isle === k), people = new Set(w.people.map((p) => p.id)), things = new Set(w.things.map((t) => t.id)), items = new Set([...w.items, ...inside.flatMap((R) => R.finds ?? [])].map((i) => i.id)), chats = new Set(w.people.map((p) => p.id));
    assert.equal(chats.size, w.people.length, `${k}: two people share an id`);
    w.quest.forEach((q, n) => {
      const where = `${k} step ${n}`, there = (o) => n >= (o.from ?? 0) && n < (o.to ?? Infinity);
      if (q.at) { const o = [...w.people, ...w.things, ...Object.values(ROOMS).filter((R) => R.isle === k).flatMap((R) => R.look.map(([id]) => ({ id }))), ...(q.enter ? [{ id: q.at, in: ROOMS[q.at] ?? assert.fail(q.at) }] : [])].find((x) => x.id === q.at); assert.ok(o, `${where}: ${q.at}`); assert.ok(there(o), `${where}: ${q.at} isn't there yet`); }
      for (const i of q.get ?? []) { assert.ok(TREASURES[i], `${where}: ${i}`); const via = q.via?.[i]; assert.ok(items.has(i) || via, `${where}: ${i} can't be found`); if (via) for (const own of [{}, { moonfruit: 1 }, { lantern: 1 }, { cat: 1 }, { goldleaf: 1 }, { mask: 1 }, { sock: 1 }]) for (const got of [{}, { bonksock: 1 }]) for (const seen of [{}, { catbed: 1, halfmask: 1 }]) { const v = via({ own, seen, got }); assert.ok(items.has(v) || w.people.some((p) => p.id === v) || things.has(v) || inside.some((R) => R.look.some(([id]) => id === v)), `${where}: ${v}`); } }
      for (const l of q.levers ?? []) assert.ok(w.things.some((t) => t.lever === l && there(t)) || inside.some((R) => R.look.some((q) => q[3]?.lever === l)), `${where}: lever ${l}`);
      for (const c of Object.keys(q.clues ?? {})) assert.ok(people.has(c) || things.has(c) || ROOMS[c]?.isle === k, `${where}: ${c}`);
      if (q.exit) assert.ok(w[q.exit]?.to, where); assert.ok(q.goal, where);
      speakers(typeof q.talk === 'function' ? q.talk({ s: state(), has: () => false }) : q.talk);
    });
    assert.ok(w.quest.at(-1).end || w.quest.at(-1).exit, k); for (const t of things) assert.ok(t);
    for (const p of w.people) if (p.shop) { assert.ok(SHOPS[p.shop], p.shop); for (const g of SHOPS[p.shop].goods) assert.ok(GOODS[g], g); }
    if (w.quarter) assert.ok(TREASURES[w.quarter]); assert.ok(FOLK[k] && GOSSIP[k], k);
  }
});
test('the notebook, the journal and the map all line up', () => {
  const sources = new Set(Object.values(WORLD).flatMap((w) => [...w.people, ...w.things].map((p) => p.id))), taught = new Set([...sources, ...Object.values(ALSO).flat(), 'wick', 'book', 'face', 'cavepics', 'switch', 'journal', ...Object.keys(OLD).map((k) => `old-${k}`)]); // these come from pages, and one from a room
  for (const k of Object.keys(LORE)) assert.ok(taught.has(k), `nobody tells you "${k}"`);
  for (const k of Object.keys(ALSO)) assert.ok(sources.has(k), k); for (const l of Object.values(ALSO).flat()) assert.ok(LORE[l], l);
  const hints = new Set([...taught, ...Object.values(EDGES).map((e) => e[0]), ...Object.keys(TREASURES), 'evermade']); for (const p of PARTS) assert.ok(p.isle ? WORLD[p.isle] : hints.has(p.hint), p.name);
});

/** Walks and jumps everywhere the real rules allow, from the start. Returns every place touched and whether each one leads back. */
function explore(land, x0, y0, [lo, hi], twice = true) {
  const sim = new Sim({ land, roam: true, crates: false, teams: [{ faction: 'vanguard', fighters: [{ name: 'A', x: x0, y: y0 }] }, { faction: 'tide', fighters: [] }] }), u = sim.units[0], key = (x, y) => `${Math.round(x / 10)},${Math.round(y / 10)}`;
  const start = key(x0, y0), nodes = new Map([[start, [x0, y0]]]), queue = [start], touched = new Map(), back = new Map(); u.twice = twice;
  const moves = []; for (const d of [-1, 1]) moves.push([d, 0, 2, 9], [d, 0, 5, 9], [d, 1, 40, 40], [d, 1, 40, 3], [d, 1, 6, 40], [d, 1, 10, 40]); moves.push([0, 1, 0, 40]); if (land.thin.size) moves.push([0, 6, 0, 0], [0, 7, 0, 0]); if (land.lifts.length) moves.push([-1, 0, 60, 0], [1, 0, 60, 0]); /* long enough to ride one to the top */ for (const d of [-1, 1]) moves.push([d, 2, 40, 40], [d, 3, 40, 40], ...(land.ropes.length ? [14, 26, 38, 60, 130].map((n) => [d, 5, n, 0]) : [])); // last kind: straight up first, then across. 7: keep holding down, which climbs down a ladder too
  while (queue.length) {
    const k = queue.shift(), [x, y] = nodes.get(k);
    for (const [d, jump, go, hold] of moves) { if (jump === 5 && !land.ropes.some((r) => Math.abs(r.x - x) < 14)) continue; let up = 0; // 5: so far up a rope, then hop off. 6: down through a ledge
      Object.assign(u, { x, y, vx: 0, vy: 0, ground: true, loose: false, hop: false, off: 0, stepped: false }); sim.want = 0; sim.held = sim.low = false; u.drop = 0; let lost = false;
      for (let t = 0; t < (jump === 5 || jump === 7 ? 180 : land.lifts.length ? 70 : 46); t++) { if (jump === 5) { const on = u.rope && up < go && u.y > u.rope.y0; if (u.rope) up++; sim.command(0, { c: 'move', mx: t < 3 || on ? 0 : d, jump: on || t < 3 }); } else sim.command(0, { c: 'move', mx: t < go && !(jump === 2 && t < 5) ? d : 0, jump: !!jump && jump < 6 && t < hold && !(jump === 3 && t === 7), down: (jump === 6 && t < 2) || jump === 7 }); sim.step(); sim.events = []; if (u.y > 640 || u.x < lo || u.x > hi) { lost = true; break; } touched.set(`${Math.round(u.x / 8)},${Math.round(u.y / 8)}`, [u.x, u.y]); if (t > 2 && u.ground && (jump || t >= go) && (jump !== 7 || t > 20)) break; } u.rope = null; u.let = 0;
      if (lost || !u.ground) continue; const to = key(u.x, u.y); if (!back.has(to)) back.set(to, new Set()); back.get(to).add(k); if (!nodes.has(to)) { nodes.set(to, [u.x, u.y]); queue.push(to); }
    }
  }
  const home = new Set([start]), q = [start]; while (q.length) for (const p of back.get(q.pop()) ?? []) if (!home.has(p)) { home.add(p); q.push(p); }
  return { touched: [...touched.values()], stuck: [...nodes].filter(([k]) => !home.has(k)).map(([, p]) => p) };
}
const near = (list, x, y, r, u) => list.some(([a, b]) => Math.abs(a - x) < r && Math.abs(b - y) < u);
const cases = Object.entries(WORLD).map(([k, w]) => [k, w, {}]); cases.push(['sunspire, breaking', WORLD.sunspire, { breaking: true }], ['lostisle, risen', WORLD.lostisle, { risen: true }], ['lostisle, rebuilt', WORLD.lostisle, { risen: true, rebuilt: true }], ['highcrown, proud', WORLD.highcrown, { proud: true }], ['rootholm, lit', WORLD.rootholm, { lit: true }], ['highcrown, first morning', WORLD.highcrown, { fell: false }], ['the ship', { ...VOYAGE, people: [VOYAGE.captain], things: [], items: [], coins: [], quest: [] }, {}]);
for (const [name, w, how] of cases) test(`everything on ${name} can be reached, and nobody gets stuck`, () => {
  const isle = w.build(how), { land } = isle; isle.wheel?.turn(true); const ship = name === 'the ship', look = () => explore(land, mid(w.start), footing(land, { c: w.start, r: ship ? 44 : undefined }), ship ? [180, 1160] : [10, land.w - 10]), { touched, stuck } = look(), bad = []; if (isle.wheel) { isle.wheel.turn(false); const b = look(); touched.push(...b.touched); stuck.push(...b.stuck); } const solid = (c, r) => (name === 'lostisle' && land.floorAt(mid(c)) == null) || (how.breaking && r > 32); // the far end of the Lost Isle only arrives later, and has a case of its own
  for (const p of w.people) for (const n of [0, 9]) { const c = col(p, state({ step: { highcrown: n, lostisle: how.rebuilt ? 6 : how.risen ? 4 : 0 } })), y = footing(land, { c, r: p.r ?? (ship ? 44 : undefined) }); if (!solid(c, p.r) && !near(touched, mid(c), y, 48, 56)) bad.push(p.id); }
  for (const t of w.things) if (!solid(t.c, t.r) && !near(touched, mid(t.c), footing(land, t), 46, 54)) bad.push(t.id);
  for (const t of w.items) if (!(name.startsWith('lostisle') && !how.rebuilt && t.from >= 5) && !near(touched, mid(t.c), footing(land, t) + 20, 28, 48)) bad.push(t.id);
  w.coins.forEach(([c, up, r], i) => { if (!solid(c, r) && !near(touched, mid(c), footing(land, { c, r }) - 22 - up * 44 + 20, 25, 42)) bad.push(`coin ${i} at ${c}`); });
  for (const [k, R] of Object.entries(ROOMS)) if (WORLD[R.isle] === w && !R.from && !solid(R.c) && !near(touched, mid(R.c), footing(land, R), 46, 54)) bad.push(`the door of ${k}`);
  assert.deepEqual(bad, [], 'out of reach'); assert.deepEqual(stuck.map((p) => p.map(Math.round)).slice(0, 5), [], 'no way back from here');
});

test('everything inside every room can be reached, and every door is on the street', () => {
  const indoors = new Set(Object.values(ROOMS).flatMap((R) => (R.people ?? []).map((p) => p[0])));
  const bad = []; for (const [key, R] of Object.entries(ROOMS)) {
    for (const p of [...WORLD[R.isle].people, ...WORLD[R.isle].things]) if (!indoors.has(p.id) && p.id !== 'trough' && Math.abs((typeof p.c === 'function' ? p.c({ step: {}, own: {} }) : p.c) - R.c) < 4 && !(p.r && Math.abs(p.r - (R.r ?? 30)) > 3)) bad.push(`${p.id} is standing in the door of ${key}`);
    const land = roomLand(R), at = (x, up) => { const q = spotIn(R, x, up); return [(q.c + .5) * 20, footing(land, q)]; }, { touched, stuck } = explore(land, ...at(R.door, R.doorUp), [EDGE * 20, (EDGE + R.w * 2) * 20]), home = WORLD[R.isle], st = stairsIn(R); if (st) { assert.ok(near(touched, ...at(st[0], 0), 46, 54), `${key}: the stairs`); touched.push(...explore(land, ...at(st[1], 1), [EDGE * 20, (EDGE + R.w * 2) * 20]).touched); }
    for (const [id, x, up] of R.people ?? []) { if (!home.people.some((p) => p.id === id)) bad.push(`${key}: nobody called ${id}`); if (!near(touched, ...at(x, up), 48, 56)) bad.push(id); }
    for (const [id, x, lines, o = {}] of R.look) { if (!near(touched, ...at(x, o.up), 46, 54)) bad.push(id); if (typeof lines !== 'function') assert.ok(lines.length || o.lever, id); }
    for (const f of R.finds ?? []) { assert.ok(f.of ? (ARMS[f.of] ?? FITS[f.of] ?? BITS[f.of])?.from === 'find' : TREASURES[f.id], f.id); const [x, y] = at(f.x, f.up); if (!near(touched, x, y + 6, 28, 48)) bad.push(f.id); }
    for (const [x, to, , up] of R.ways ?? []) { if (!near(touched, ...at(x, up), 46, 54)) bad.push(`${key}: the way to ${to}`); assert.equal(ROOMS[to].from, key); } if (R.from) assert.ok(ROOMS[R.from].ways.some((v) => v[1] === key), key); if (R.lock) assert.ok(R.shut.length); if (R.buy) assert.ok(R.look.some((l) => l[3]?.label?.includes('wardrobe')), `${key} has no wardrobe`);
    if (R.page) { const [x, y] = at(R.page[1], R.page[2]); assert.ok(LETTERS[R.page[0]]); if (!near(touched, x, y + 6, 28, 48)) bad.push(R.page[0]); }
    R.coins.forEach(([x, up], i) => { const [a, b] = at(x, up); if (!near(touched, a, b - 22 - (R.plats || (up === 1 && R.loft) ? 0 : up * 40) + 20, 25, 42)) bad.push(`${key} coin ${i}`); });
    if (stuck.length) bad.push(`${key}: stuck at ${stuck[0]}`); const out = home.build({ lit: true, risen: !!R.when }); if (out.top[R.c] == null) bad.push(`${key}: door in the air`);
  }
  assert.deepEqual(bad, []);
});

test('every fight can be won by every class, and lost by standing still', () => {
  const bad = []; for (const [k, w] of Object.entries(WORLD)) for (const [f, F] of Object.entries(w.fights)) {
    for (const cls of Object.keys(CALLINGS)) { const tries = [1, 2, 3, 4, 5].map((seed) => battle(w, F, cls, { seed, hp: f === 'yard' ? 50 : 61 })), won = tries.filter((q) => q.over === 0); if (process.env.SHOW) console.log(k, f, cls, tries.map((q) => `${q.over}:${q.secs.toFixed(0)}s:${q.hp}`).join(' ')); if (won.length < 2) bad.push(`${k} ${f} as ${cls}: won ${won.length} of 5`); if (tries.some((q) => q.over === null)) bad.push(`${k} ${f} as ${cls}: never ended`); }
  } for (const [k, J] of Object.entries(JOBS)) if (J.fight) for (const cls of Object.keys(CALLINGS)) { const won = [1, 2, 3, 4, 5].filter((seed) => battle(WORLD[J.isle], J.fight, cls, { seed, hp: 61 }).over === 0).length; if (won < 2) bad.push(`job ${k} as ${cls}: won ${won} of 5`); }
  assert.deepEqual(bad, []); assert.equal(battle(WORLD.emberfell, WORLD.emberfell.fights.cave, 'reaver', { idle: true, hard: 'easy' }).over === 0, false, 'your friends do not win it for you');
  assert.equal(battle(WORLD.lostisle, WORLD.lostisle.fights.gardener, 'reaver', { idle: true }).over, 1);
});
test('every skill can be used, and you can only carry what you know', () => {
  const land = WORLD.highcrown.build({}).land, y = footing(land, { c: 245 }); for (const [k, S] of Object.entries(SKILLS)) {
    const sim = new Sim({ land, roam: true, crates: false, teams: [{ faction: 'vanguard', fighters: [{ name: 'A', x: mid(245), y }] }, { faction: 'tide', fighters: [] }] }), b = new Brawl({ land, hero: sim.units[0], loads: { attack: k, one: k, two: k }, foes: [{ name: 'B', hp: 300, kind: 'grunt', x: mid(247), y }], rng: seeded(3) }); sim.units[0].face = 1; b.me.hp = 25;
    assert.equal(b.press('attack'), true, k); if (S.hold) { b.charge.t = 1; b.release(); } for (let i = 0; i < (S.do === 'decoy' ? 180 : S.do === 'lamp' ? 60 : 30); i++) { sim.command(0, { c: 'move', mx: 0, jump: false }); sim.step(); b.step(0); } if (S.dmg) assert.ok(b.foes[0].hp < b.foes[0].maxHp, `${k} hits nobody`); if (S.hp) assert.ok(b.me.hp > 30, k); assert.ok(S.icon && S.about); }
  for (const cls of Object.keys(CALLINGS)) { const q = learnable(cls); for (const k of [...q.attacks, ...q.skills]) assert.ok(SKILLS[k], k); assert.ok(q.attacks.every((k) => SKILLS[k].attack)); const s = { ...freshSave, cls, free: TREES[cls].limbs.map((l) => l.skills[0]), step: { practice: 8 }, lvl: 9, pick: { attack: 'rocket', one: '__proto__', two: 'meteor' } }, l = loadout(s); assert.ok(knows(s, l.one) && knows(s, l.two) && l.one !== l.two); assert.ok(q.attacks.includes(l.attack)); }
});
test('the bell kites hang in the open, where you can hit them', () => {
  for (const [k, w] of Object.entries(WORLD)) { if (w.lead || w.lost || w.calls) continue; assert.ok(w.eyes, k); const land = w.build({}).land; for (const [c, up, r, , go = 0] of w.eyes.at) for (const d of [-go, 0, go]) { const x = mid(c) + d, y = footing(land, { c, r }) - up * 40; assert.ok(!land.solid(x - 14, y - 14, 28, 28), `${k}: the eye at ${c} is in a wall`); assert.ok(up < 6.5, 'too high'); } if (w.eyes.order) assert.deepEqual([...w.eyes.order].sort(), w.eyes.at.map((e) => e[3]).sort()); }
});
test('a jump is always the same until you learn to hold it, and that works off a cloud too', () => {
  const land = WORLD.highcrown.build({}).land, top = (high, hold, twice) => { const sim = new Sim({ land, roam: true, crates: false, teams: [{ faction: 'vanguard', fighters: [{ name: 'A', x: mid(245) }] }, { faction: 'tide', fighters: [] }] }), u = sim.units[0], y0 = u.y; let hi = 0; Object.assign(u, { twice: true, high }); for (let t = 0; t < 90; t++) { sim.command(0, { c: 'move', mx: 0, jump: t < Math.min(hold, 9 + (twice ? 0 : 99)) || (twice && t >= 11 + (hold > 9 ? 10 : 0) && t < 11 + hold + (hold > 9 ? 10 : 0)) }); sim.step(); hi = Math.max(hi, y0 - u.y); } return hi; };
  assert.ok(Math.abs(top(false, 2) - top(false, 20)) < 1); assert.ok(Math.abs(top(true, 2) - top(false, 2)) < 30); assert.ok(top(true, 20) > top(false, 20) * 1.25); assert.ok(top(true, 20, true) > top(false, 20, true) * 1.2); assert.ok(top(false, 2, true) > top(false, 2) * 1.4);
});
test('you can jump twice, and only you', () => {
  const land = WORLD.highcrown.build({}).land, top = (twice) => { const sim = new Sim({ land, roam: true, crates: false, teams: [{ faction: 'vanguard', fighters: [{ name: 'A', x: mid(245) }] }, { faction: 'tide', fighters: [] }] }), u = sim.units[0], y0 = u.y; let hi = 0, puffs = 0; u.twice = twice; for (let t = 0; t < 60; t++) { sim.command(0, { c: 'move', mx: 0, jump: t !== 7 && t !== 15 && t < 24 }); sim.step(); puffs += sim.events.filter((e) => e[0] === 'puff').length; sim.events = []; hi = Math.max(hi, y0 - u.y); } return [hi, puffs]; };
  const [one, none] = top(false), [two, puff] = top(true); assert.equal(none, 0); assert.equal(puff, 1); assert.ok(two > one * 1.4, `${one} then ${two}`);
});
const game = () => { globalThis.matchMedia ??= () => ({ matches: false }); return import('../src/games/stickfront/adventure.js'); };
test('a broken or tampered save turns into a playable one', async () => {
  const { mend, fresh } = await game();
  for (const bad of [null, 5, [], { v: 2 }, { v: 1, isle: '__proto__', cls: 'constructor', look: { cloth: 99, body: -1 }, coins: 'lots', name: 'x'.repeat(99) }, { v: 1, step: null, notes: {}, lvl: NaN }]) {
    const s = mend(bad); assert.ok(WORLD[s.isle]); assert.ok(s.cls === null || CALLINGS[s.cls]); assert.equal(typeof s.coins, 'number'); assert.ok(s.name.length <= 12); assert.ok(Array.isArray(s.notes)); assert.equal(typeof s.step.rootholm, 'number'); assert.ok(s.lvl >= 1);
  }
  assert.deepEqual(mend({ ...fresh(), coins: 7 }).coins, 7);
});
test('every class has something to hold', () => { for (const c of Object.values(CALLINGS)) assert.ok(c.held && c.sparks && c.about); });

test('training can be finished with one jump, whoever teaches you', () => {
  for (const cls of Object.keys(CALLINGS)) for (const P of [training({ cls, step: {} })]) {
    const land = P.build().land, b = explore(land, mid(P.start), footing(land, { c: P.start }), [mid(9), mid(99)], false), spot = (o) => [mid(o.c), footing(land, o) + 20]; for (const i of P.items) assert.ok(near(b.touched, ...spot(i), 28, 48), i.id); for (const c of P.straw) assert.ok(near(b.touched, mid(c), footing(land, { c }), 48, 56));
    assert.ok(P.people[0].name === trainerOf({ cls }).name && P.name.includes(P.people[0].name)); for (const practice of [0, 7]) { const c = P.people[0].c({ step: { practice } }); assert.ok(near(b.touched, mid(c), footing(land, { c }), 48, 56)); } assert.ok(near(b.touched, mid(40), 200, 30, 20), 'the log is too tall');
    assert.deepEqual(Object.keys(P.lessons), ['walk', 'jump', 'potion', 'hit', 'block', 'special', 'bout']);
  }
});
test('one jump is enough for everything in Chapter 1, and the two big jobs can be done', async () => {
  const { fresh } = await game(), { land } = WORLD.highcrown.build({}), b = explore(land, mid(22), footing(land, { c: 22 }), [10, land.w - 10], false), s = fresh(); s.cls = 'reaver'; s.step.highcrown = 3; s.got.goatdoor = 1; s.job = { id: 'goats', got: [] };
  assert.equal(new Set(CLUES.map((q) => q.n)).size, CODE.length); assert.ok(CODE.every((k) => TEETH.includes(k))); CLUES.forEach((q) => assert.match(q.lines.join(' '), new RegExp(CODE[q.n], 'i'), 'the clue says which tooth'));
  for (const q of CLUES) assert.ok(near(b.touched, mid(q.c), footing(land, q), 48, 56), q.id); for (const id of Object.keys(FARMERS)) { const p = WORLD.highcrown.people.find((v) => v.id === id); assert.ok(near(b.touched, mid(p.c), footing(land, { c: p.c }), 48, 56), id); }
  for (const k of ['toothcave', 'nest', 'goatway', 'goatcourt']) { const R = ROOMS[k], L = roomLand(R), at = (x, up) => { const q = spotIn(R, x, up); return [(q.c + .5) * 20, footing(L, q)]; }; if (!R.from) assert.ok(near(b.touched, mid(R.c), footing(L && land, { c: R.c, r: R.r }), 48, 56), k); const t = explore(L, ...at(R.door, R.doorUp), [EDGE * 20, (EDGE + R.w * 2) * 20], false); for (const [x, to, , up] of R.ways ?? []) assert.ok(near(t.touched, ...at(x, up), 48, 56), `${k} to ${to}`); for (const [id, x, , o] of R.look) assert.ok(near(t.touched, ...at(x, o?.up), 48, 56), id); }
  const F = ROOMS.goatcourt.fights.goatlord; assert.ok(F.when(s)); for (const cls of Object.keys(CALLINGS)) assert.equal(battle({ ...WORLD.highcrown, build: () => ({ land: roomLand(ROOMS.goatcourt) }) }, F, cls, { seed: 2, lvl: 2, bag: { health: 3 }, guard: true, skill: .7 }).over, 0, `the Goat Lord as ${cls}`);
  assert.ok(!gifted(s).includes('skystep')); s.lvl = 5; assert.ok(!gifted(s).includes('skystep'), 'not before the jobs are done'); s.step.highcrown = 4; assert.ok(gifted(s).includes('skystep'));
});
test('capitals open one voyage at a time, and small islands have to be walked to first', async () => {
  const { fresh, heard, passage, reached } = await game(), s = fresh(), W = WORLD; s.seen.highcrown = 1;
  for (const k of Object.keys(W)) if (k !== 'highcrown') { assert.ok(!reached(s, k), k); assert.ok(!heard(s, k), k); }
  assert.equal(passage(s, 'highcrown', true), 'sea'); assert.match(passage(s, 'highcrown', false), /inn/);
  s.step.highcrown = 6; assert.ok(heard(s, 'rootholm') && heard(s, 'sunspire') && !reached(s, 'rootholm')); const open = () => ['rootholm', 'sunspire', 'emberfell'].filter((k) => reached(s, k)).join(); s.step.highcrown = 7; assert.equal(open(), 'rootholm', 'the third island waits for the second'); s.step.highcrown = 8; assert.equal(open(), 'rootholm,sunspire'); s.step.highcrown = 10; assert.equal(open(), 'rootholm,sunspire,emberfell');
  W.highcrown.quest.forEach((q, n) => { if (!q.sail) return; s.step.highcrown = n; assert.ok(reached(s, q.sail)); if (q.sail === 'sunspire') { const at = (sunspire, lostisle) => q.wait({ s: { step: { sunspire, lostisle } } }); assert.ok(!at(3, 0) && !at(7, 8) && at(7, 9), 'not until you are home'); return; } assert.ok(!q.wait({ has: () => false }) && q.wait({ has: (k) => k === W[q.sail].quarter }), q.sail); });
  for (const k of ['highcrown', 'rootholm']) s.got[`${k}eyes`] = 1; assert.equal(woken(s), 2); assert.ok(reached(s, 'crowsrest') && !heard(s, 'crowsrest') && !reached(s, 'halfpenny')); assert.match(passage(s, 'crowsrest', true), /walk.*Rootholm/); s.seen.crowsrest = 1; assert.equal(passage(s, 'crowsrest', true), 'sky');
  for (const [k, w] of Object.entries(W)) if (w.hidden) { const by = W[w.by]; assert.equal(by.right.to, k); assert.equal(w.left.to, w.by); assert.ok(by.people.some((p) => p.id === w.tell[0]), k); assert.ok(!by.right.when(fresh())); const land = by.build({ lit: true, raised: true }).land, shut = by.build({}).land; assert.ok(land.floorAt(land.w - 30) != null && shut.floorAt(shut.w - 30) == null, k); assert.ok(near(explore(land, mid(w.left.at), land.floorAt(mid(w.left.at)), [mid(w.left.at) - 200, land.w - 10]).touched, land.w - 24, land.floorAt(land.w - 24), 20, 30), `${k}: bridge`); }
});
test('when the arrow is missing, somebody on the island can tell you the way', () => {
  let n = 0; for (const [k, w] of Object.entries(WORLD)) w.quest.forEach((q, i) => { if (!q.where) return; n++; assert.ok(w.people.some((p) => p.about && !p.goat && i >= (p.from ?? 0) && i < (p.to ?? 99) && p.id !== q.at), `${k} ${i}`); }); assert.ok(n >= 3);
});
test('specials open one at a time, cost life energy, and get it back', () => {
  const s = { ...freshSave, cls: 'seer', free: TREES.seer.limbs.map((l) => l.skills[0]), step: { practice: 0 }, awards: {} }, n = () => opened(s).length; assert.equal(n(), 0); assert.deepEqual(Object.keys(loadout(s)), ['attack']); s.step.practice = 6; assert.equal(n(), 1, 'your first comes in the training yard'); s.lvl = 3; assert.equal(n(), 2); s.awards = { a: 1, b: 1, c: 1, d: 1, e: 1 }; assert.equal(n(), 3); s.lvl = 6; assert.equal(n(), 4);
  s.skills = { meteor: 1, warmth: 1 }; const l = loadout(s); assert.equal(new Set(SLOTS.map((k) => l[k])).size, 4); assert.equal(after('seer', 'meteor'), 'blink'); assert.equal(after('seer', 'gravity'), null); for (const v of Object.values(SPECIALS)) assert.ok(v[0]);
  const land = WORLD.highcrown.build({}).land, y = footing(land, { c: 245 }), sim = new Sim({ land, roam: true, crates: false, teams: [{ faction: 'vanguard', fighters: [{ name: 'A', x: mid(245), y }] }, { faction: 'tide', fighters: [] }] }), b = new Brawl({ land, hero: sim.units[0], loads: l, foes: [{ name: 'B', hp: 300, kind: 'grunt', x: mid(247), y }], rng: seeded(3) });
  assert.ok(b.press('one')); assert.ok(b.me.force - (30 - cost(SKILLS[l.one])) <= 1, 'and a hit gives one back'); b.me.force = 1; assert.ok(!b.press('two')); assert.ok(b.events.some((e) => e[0] === 'empty')); b.hurt(b.foes[0], 5); assert.equal(b.me.force, 2); for (const k in SKILLS) assert.ok(cost(SKILLS[k]) <= 15, k);
});
test('awards, side quests and gear steps can all be earned', async () => {
  const { fresh, mend } = await game(), s = fresh(); assert.deepEqual(award(s), []); assert.ok(Object.values(SIDE).every((q) => !q.seen(s)));
  s.seen.dark = s.seen.slept = 1; Object.assign(s, { again: 1, combo: 20, jobs: { first: 1, syvern: 1, goats: 1, pie: 40 }, tags: 5, lvl: 6, coins: 300, trips: 3, birds: 3, hats: ['cap', 'hood', 'helm', 'straw', 'cape'], notes: Array(12).fill('x'), homes: { rootshome: 1 }, gear: { forge: 2, armour: 1 }, medals: { rootholm: 1 }, won: { raid: 1, toll: 1, cave: 1, ring: 1, race: 1 } }); for (const k in s.step) s.step[k] = 11; for (const k of ['highcrown', 'rootholm', 'sunspire', 'emberfell']) s.got[`${k}eyes`] = 1; for (const k in TREASURES) s.own[k] = 1; s.got.book = s.got.face = s.got.bonk = s.got.kings = s.got.swepte = s.got.sweptw = s.got.windeast = s.got.windwest = s.got.cartup = s.got.cartdown = s.got.quizjo = s.got.quizmabel = s.got.sapeast = s.got.sapwest = 1;
  assert.equal(award(s).length, Object.keys(GOALS).length); assert.deepEqual(award(s), []); for (const q of Object.values(SIDE)) { assert.ok(q.seen(s), q.name); assert.equal(...q.at(s), q.name); }
  for (const [k, U] of Object.entries(UPGRADES)) { assert.ok(GOODS[k].kind === 'kit' && Object.values(SHOPS).some((S) => S.goods.includes(k)), k); for (const st of U.steps) for (const q in st) assert.ok(q === 'lvl' || PARTS_BAG[q], q); }
  // saves from before the story moved: whatever was finished stays finished, and nobody is moved twice
  const old = (h, own = {}, more = {}) => mend({ v: 1, r: 6, made: true, cls: 'ranger', step: { mirrormere: 12, practice: 7, highcrown: h, quay: own.seal2 ? 13 : 3 }, own, skills: { slam: 1, pierce: 1 }, ...more }); assert.deepEqual([1, 4, 6].map((n) => old(n).step.highcrown), [3, 5, 7]); assert.equal(old(6).step.rootholm, 0); const q = old(8, { seal2: 1 }, { homes: { quayhome: 1 }, coins: 5, isle: 'quay', city: 'quay', medals: { quay: 1 }, medal: 'quay' });
  assert.equal(q.step.highcrown, 8); assert.equal(q.step.rootholm, 7); assert.equal(q.cls, 'reaver'); assert.equal(q.arm, 'bow1', 'still holding a bow'); assert.deepEqual(q.skills, { slam: 1 }); assert.equal(q.coins, 125); assert.equal(q.isle, 'rootholm'); assert.equal(q.city, 'rootholm'); assert.equal(q.medal, 'rootholm'); assert.deepEqual(mend(q), q, 'only moved once'); assert.equal(old(0).step.practice, 8); assert.equal(old(0).step.highcrown, 0); assert.equal(old(0).isle, 'highcrown');
  for (const [was, is] of [['ranger', 'reaver'], ['breaker', 'reaver'], ['runner', 'reaver'], ['storm', 'seer'], ['mage', 'seer'], ['priest', 'lampbearer'], ['paladin', 'lampbearer'], ['constructor', null]]) assert.equal(mend({ v: 1, r: 6, cls: was }).cls, is, was);
  assert.equal(mend({ v: 1, r: 1, made: true, step: { mirrormere: 11, highcrown: 4 } }).step.highcrown, 7); assert.equal(mend(fresh()).step.practice, 0); const kept = mend({ ...fresh(), step: { ...fresh().step, practice: 8, highcrown: 6 } }); assert.equal(kept.step.highcrown, 6);
});

test('blocking stops what comes from in front, and costs life energy until it breaks', () => {
  const land = WORLD.highcrown.build({}).land, y = footing(land, { c: 245 }), make = () => { const sim = new Sim({ land, roam: true, crates: false, teams: [{ faction: 'vanguard', fighters: [{ name: 'A', x: mid(245), y }] }, { faction: 'tide', fighters: [] }] }); sim.units[0].face = 1; return new Brawl({ land, hero: sim.units[0], loads: { attack: 'skybolt' }, foes: [{ name: 'B', hp: 300, kind: 'grunt', x: mid(248), y }], rng: seeded(3) }); };
  let b = make(), m = b.me; b.block(true); b.hurt(m, 20, -200, b.foes[0]); assert.equal(m.hp, 50); assert.ok(b.events.some((e) => e[0] === 'block' && e[2]), 'a last-moment block is perfect'); assert.ok(b.foes[0].rest > 1);
  b = make(); m = b.me; b.block(true); b.t += 1; b.hurt(m, 20, -200, b.foes[0]); assert.equal(m.hp, 50); assert.equal(m.force, 25.5); m.safe = 0; b.hurt(m, 20, 200); assert.ok(m.hp < 50, 'hits from behind get through'); const hp = m.hp; m.safe = 0; m.force = 1; b.hurt(m, 20, -200); assert.ok(m.hp < hp && !m.block && m.broken > 0); b.block(true); assert.ok(!m.block, 'a broken guard needs a moment'); m.broken = 0; m.force = 50; b.block(true); assert.ok(m.block); assert.ok(b.press('attack')); assert.ok(!m.block, 'attacking drops your guard');
  b = make(); m = b.me; b.foes[0].hp = 0; b.block(true); for (let i = 0; i < 20; i++) b.step(0); assert.ok(Math.abs(m.force - 28.75) < .01, `a held barrier burns life energy: ${m.force}`); m.force = .02; b.step(0); assert.ok(!m.block && m.force === 0);
  const br = make(); br.me.ward = 'brace'; br.block(true); br.t += 1; br.hurt(br.me, 20, -200, br.foes[0]); assert.equal(br.me.force, 30, 'a real shield leaves your life energy alone'); assert.ok(Math.abs(br.breath.left - .93) < 1e-9); assert.equal(br.me.hp, 47, 'a plain shield stops 70% of it'); br.me.safe = 0; br.g.stop = .9; br.me.hp = 50; br.t += 1; br.hurt(br.me, 20, -200, br.foes[0]); assert.equal(br.me.hp, 49, 'a better one stops more'); br.me.safe = 0; br.me.hp = 1; br.hurt(br.me, 20, -200, br.foes[0]); assert.equal(br.me.hp, 1, 'what gets past never finishes you'); br.me.safe = 0; br.block(false); br.block(true); br.me.hp = 50; br.hurt(br.me, 20, -200, br.foes[0]); assert.equal(br.me.hp, 50, 'a perfect block stops all of it'); br.me.safe = 0; br.g.stop = .7; br.breath.left = .02; br.t += 1; br.hurt(br.me, 20, -200, br.foes[0]); assert.ok(br.breath.out && !br.me.block && br.me.hp < 50); br.me.broken = 0; br.block(true); assert.ok(!br.me.block, 'no breath, no shield');
});

test('a heart gets you back up, and the last one sends you home', async () => {
  const land = WORLD.highcrown.build({}).land, y = footing(land, { c: 245 }), sim = new Sim({ land, roam: true, crates: false, teams: [{ faction: 'vanguard', fighters: [{ name: 'A', x: mid(245), y }] }, { faction: 'tide', fighters: [] }] }), b = new Brawl({ land, hero: sim.units[0], lives: 2, loads: { attack: 'skybolt' }, foes: [{ name: 'B', hp: 300, kind: 'grunt', x: mid(247), y }], rng: seeded(3) }), m = b.me, run = (n) => { for (let i = 0; i < n; i++) b.step(0); };
  b.hurt(m, 999); run(1); assert.equal(m.lives, 1); assert.equal(b.over, null); run(40); assert.ok(m.hp > 0 && b.over === null, 'you get up'); m.safe = 0; b.hurt(m, 999); run(1); assert.equal(m.lives, 0); assert.equal(b.over, 1);
  const { fresh, mend } = await game(); for (let i = 1; i < 200; i++) {
    const s = { ...fresh(), hearts: 0, coins: 300 }, r = perish(s, seeded(i), 1000); assert.ok(r.coins >= 10 && r.coins <= 50 && s.coins === 300 - r.coins && !s.weak && s.hearts === 1);
    const few = { ...fresh(), coins: 4 }; assert.equal(perish(few, seeded(i)).coins, 4); assert.equal(few.coins, 0);
    const none = { ...fresh(), coins: 0 }, w = perish(none, seeded(i), 1000).weak; assert.ok(w.until - 1000 >= 120000 && w.until - 1000 <= 600000); assert.ok(strength(none, w.k, 2000) >= .85 && strength(none, w.k, 2000) < 1); assert.equal(strength(none, w.k, w.until), 1); assert.equal(strength(none, w.k === 'force' ? 'health' : 'force', 2000), 1);
  }
  const far = mend({ ...fresh(), hearts: 9, weak: { k: 'health', pct: 10, until: Date.now() + 1e12 }, city: 'constructor' }); assert.equal(far.hearts, HEARTS); assert.ok(far.weak.until <= Date.now() + 600000); assert.equal(far.city, 'highcrown'); assert.equal(mend({ ...fresh(), hearts: 0 }).hearts, 1); assert.equal(mend({ v: 1, made: true }).hearts, 1); assert.equal(fresh().hearts, 1); const g = { ...fresh() }; assert.ok(gain(g) && gain(g) && !gain(g)); assert.deepEqual([g.hearts, g.most], [HEARTS, HEARTS]); assert.equal(mend({ ...fresh(), weak: { k: 'health', pct: 90, until: Date.now() + 9999 } }).weak, null); assert.equal(mend({ v: 1, isle: 'rootholm' }).city, 'rootholm');
});
test('every job on the boards can be done, and a broken one is dropped', async () => {
  const { fresh, mend } = await game(), indoors = new Set(Object.values(ROOMS).flatMap((R) => (R.people ?? []).map((p) => p[0]))), bad = [];
  for (const isle of Object.keys(WORLD)) {
    const list = Object.entries(JOBS).filter(([, J]) => J.isle === isle); if (!list.length) continue; const w = WORLD[isle], land = w.build({ lit: true, raised: true }).land, { touched } = explore(land, mid(w.start), footing(land, { c: w.start }), [10, land.w - 10]);
    for (const [k, J] of list) {
      if (J.seek) { assert.ok(!J.fetch && !J.to && J.share > 0 && J.once && J.pay > 0 && HANDIN[k]?.length, k); continue; } assert.equal([J.fetch, J.to, J.fight].filter(Boolean).length, 1, k); assert.ok(J.pay > 0 && J.xp > 0 && J.about && J.by, k); if (J.ok) assert.ok(!J.ok(fresh()), k);
      for (const c of J.fetch ?? []) { const q = c.c ? c : { c }; if (!near(touched, mid(q.c), footing(land, q) + 20, 28, 48)) bad.push(`${k}: ${JSON.stringify(c)}`); } if (J.fetch) { const x = J.fetch.map((c) => c.c ?? c); assert.ok(Math.max(...x) - Math.min(...x) > 180, `${k}: all in one place`); }
      assert.equal(HANDIN[k]?.length, 2, k); assert.ok(MASTERS[isle] && w.people.some((q) => q.id === MASTERS[isle]), k);
      if (J.to) { const p = w.people.find((q) => q.id === J.to); assert.ok(p && p.from == null && p.to == null, k); speakers(J.talk); if (!indoors.has(J.to) && typeof p.c !== 'number') bad.push(k); }
      if (J.fight && !near(touched, mid(J.fight.near), footing(land, { c: J.fight.near, r: J.fight.r }), 40, 60)) bad.push(`${k}: fight`);
    }
  }
  assert.deepEqual(bad, []); const s = (job) => mend({ ...fresh(), job }).job; assert.equal(s({ id: 'constructor' }), null); assert.equal(s('x'), null); assert.deepEqual(s({ id: 'crates', got: [1, 'x', 99], on: false }), { id: 'crates', got: [1], on: false }); assert.equal(s({ id: 'crates', got: [0, 1, 2, 3, 4] }).done, 1); assert.deepEqual(mend({ ...fresh(), jobs: { crates: 2, nope: 1, mine: 'x' } }).jobs, { crates: 2 });
});
const bout = (o = {}, cls = 'reaver', foes = [{ name: 'B', hp: 300, kind: 'grunt', at: 247 }]) => {
  const land = WORLD.highcrown.build({}).land, y = footing(land, { c: 245 }), sim = new Sim({ land, roam: true, crates: false, teams: [{ faction: 'vanguard', fighters: [{ name: 'A', x: mid(245), y }] }, { faction: 'tide', fighters: [] }] });
  const b = new Brawl({ land, water: sim.water, hero: sim.units[0], loads: loadout({ ...freshSave, cls, free: [TREES[cls].limbs[0].skills[0]], step: { practice: 8 } }), foes: foes.map((f) => ({ ...f, x: mid(f.at), y: footing(land, { c: f.at }) })), rng: seeded(3), ...o }), seen = []; return { b, sim, seen, run(n, each) { for (let i = 0; i < n; i++) { each?.(i); sim.command(0, { c: 'move', mx: 0 }); sim.step(); sim.events = []; b.step(0); seen.push(...b.events); b.events = []; } } };
};
test('up close you hit by hand: the third blow throws them, and an uppercut does too', () => {
  const T = bout(); T.b.foes[0].rest = 99; let high = 0; T.run(40, () => { T.b.press('attack'); high = Math.max(high, T.b.foes[0].home[1] - T.b.foes[0].u.y); }); assert.ok(high > 40, `went up ${high}`); assert.ok(T.b.best >= 3, `run of ${T.b.best}`); assert.equal(T.b.shots.length + T.seen.filter((e) => e[0] === 'use').length > 0, T.seen.some((e) => e[0] === 'use')); assert.deepEqual(T.seen.filter((e) => e[0] === 'slash').slice(0, 3).map((e) => e[2]), [0, 1, 2]);
  const U = bout(); U.b.foes[0].rest = 99; U.run(2); U.b.block(true); assert.ok(U.b.me.block && U.b.press('attack')); assert.ok(!U.b.me.block); U.run(3); assert.ok(U.seen.some((e) => e[0] === 'slash' && e[2] === 'up')); assert.ok(U.b.foes[0].home[1] - U.b.foes[0].u.y > 20); U.run(70); assert.equal(U.b.combo, 0, 'a run ends when you stop'); assert.ok(U.b.foes[0].u.ground && !U.b.foes[0].u.loose, 'they get back up');
  const F = bout({ arm: 'bow1', loads: { attack: 'longbow' } }, 'reaver', [{ name: 'B', hp: 300, kind: 'grunt', at: 258 }]); F.b.press('attack'); assert.equal(F.b.shots.length, 1, 'from far away it is still a bow');
});
test('people come in waves, bosses lose their temper, and coins can be picked up', () => {
  const T = bout({ prizes: true }, 'reaver', [{ name: 'A1', hp: 5, kind: 'grunt', at: 250 }, { name: 'B1', hp: 5, kind: 'grunt', at: 252, wave: 2 }, { name: 'C1', hp: 5, kind: 'grunt', at: 254, wave: 3 }]); assert.equal(T.b.foes.length, 1); const down = () => T.b.foes.forEach((f) => T.b.hurt(f, 999)); down(); T.run(12); assert.equal(T.b.foes.length, 2); assert.equal(T.b.over, null); down(); T.run(12); down(); T.run(1); assert.equal(T.b.over, 0); assert.ok(T.b.loot.length > 3); T.b.loot.forEach((c) => { c.x = T.b.me.u.x; c.y = T.b.me.u.y - 20; }); T.run(20); assert.ok(T.seen.some((e) => e[0] === 'loot'));
  const B = bout({}, 'seer', [{ name: 'Big', hp: 100, kind: 'brute', at: 250, boss: 'Big' }, { name: 'Small', hp: 10, kind: 'grunt', at: 253, wave: 'half' }]); B.b.hurt(B.b.foes[0], 40); assert.equal(B.b.foes.length, 1); B.b.hurt(B.b.foes[0], B.b.foes[0].maxHp * .4); assert.equal(B.b.foes[0].rage, 1); assert.equal(B.b.foes.length, 2); assert.ok(B.b.events.some((e) => e[0] === 'rage'));
  const Q = bout({}, 'seer', [{ name: 'Big', hp: 100, kind: 'brute', at: 250, boss: 'Big' }]), f = Q.b.foes[0]; f.rush = { dir: -1, t: 1, dmg: 10, hit: new Set() }; Q.run(12, () => { if (!Q.b.me.block && Math.abs(f.u.x - Q.b.me.u.x) < 62) Q.b.block(true); }); assert.ok(f.dizzy > 0 && !f.rush, 'a perfect block stops a charge'); assert.equal(Q.b.me.hp, 50);
});
test('the skill trees hold together, passives do something, and the gift only wakes with the story', () => {
  for (const cls of Object.keys(CALLINGS)) {
    const L = learnable(cls); assert.equal(L.attacks.length, TREES[cls].attacks.length + 3); assert.ok(L.skills.length === 15 && L.passives.length === 13); for (const k of [...L.attacks, ...L.skills]) assert.ok(SKILLS[k], k); for (const k of L.passives) assert.ok(PASSIVES[k] && !SKILLS[k], k);
    for (const k of [...L.attacks, ...L.skills, ...L.passives]) { let n = 0; for (let q = k; q; q = after(cls, q)) assert.ok(n++ < 9, k); }
    const none = gifts({ ...freshSave, cls, step: {} }), all = gifts({ ...freshSave, cls, skills: Object.fromEntries(L.passives.map((k) => [k, 1])), step: {} }); assert.notDeepEqual(none, all);
    for (const k of [...L.attacks, ...L.skills, ...L.gift]) for (const at of [247, 256]) { const T = bout({ gifts: all, loads: { attack: SKILLS[k].attack ? k : L.attacks[0], one: SKILLS[k].attack ? L.skills[0] : k } }, cls, [{ name: 'B', hp: 200, kind: 'grunt', at }, { name: 'C', hp: 200, kind: 'brute', at: at + 1 }]); const slot = SKILLS[k].attack ? 'attack' : 'one'; assert.ok(T.b.press(slot), k); if (T.b.charge) { T.run(4); T.b.release(); } T.run(60); for (const f of [T.b.me, ...T.b.foes]) assert.ok(Number.isFinite(f.hp) && Number.isFinite(f.u.x) && Number.isFinite(f.u.y), k); assert.ok(T.seen.length, k); }
  }
  const s = { ...freshSave, cls: 'seer', skills: { cloudburst: 1, unmoored: 1 }, step: { highcrown: 0 } }; assert.deepEqual(gifted(s), []); assert.ok(!knows(s, 'cloudburst'), 'it can not be bought'); s.step = { practice: 8, highcrown: 11, rootholm: 7 }; assert.equal(gifted(s).length, GIFT.length - 1); s.lvl = 9; s.pick = { one: 'unmoored' }; assert.equal(loadout(s).one, 'unmoored');
  for (const [cls, T] of Object.entries(TREES)) { assert.ok(T.knack.about && T.limbs.length === 3); for (const [i, l] of T.limbs.entries()) { const q = { ...freshSave, cls, skills: {} }, [a, two, three, four] = l.skills, other = T.limbs[(i + 1) % 3].crown; assert.ok(PASSIVES[l.crown].crown && !knows(q, a) && ready(q, a), 'the first of each limb can be learned at once'); q.free = [a]; assert.ok(knows(q, a), 'and the one you picked is free'); assert.ok(ready(q, two) && ready(q, l.attack) && ready(q, l.passive) && !ready(q, three) && !ready(q, four) && !ready(q, l.crown)); q.skills[two] = 1; assert.ok(veiled(q, three) === 2 && !ready(q, three), 'further up is out of sight'); const more = Object.fromEntries([T.mid, ...T.attacks, ...T.limbs.flatMap((v) => (v === l ? [] : v.skills.slice(0, 2)))].map((k) => [k, 1])); Object.assign(q.skills, more); assert.ok(ready(q, three)); q.skills[three] = 1; assert.ok(ready(q, l.crown)); q.skills = { ...more, [l.passive]: 1, [four]: 1, [l.attack]: 1 }; assert.ok(ready(q, l.crown), 'either way up will do'); assert.equal(leaning(q).k, l.k); q.skills[other] = 1; assert.equal(rival(q, l.crown), other); assert.ok(!ready(q, l.crown), 'only one crown'); } }
  const c = bout({ gifts: gifts(s) }, 'seer'); c.b.hurt(c.b.me, 500); assert.ok(c.b.me.hp > 0); c.b.me.safe = 0; c.b.hurt(c.b.me, 500); assert.equal(c.b.me.hp, 0, 'only once');
});
test('the Windborn page is shut until you can jump off nothing, and then some of it is hidden', () => {
  const s = { ...freshSave, cls: 'seer', skills: {}, step: { highcrown: 3 }, lvl: 4 }; assert.ok(!ready(s, 'highjump') && !ready(s, 'wind'));
  s.lvl = 5; s.step.highcrown = 4; assert.ok(ready(s, 'highjump') && ready(s, 'wind') && !ready(s, 'breather')); s.skills = { highjump: 1, wind: 1 }; assert.ok(ready(s, 'breather')); assert.ok(!ready(s, 'slam'), 'that one is taught');
});
test('special buttons open in order, and every class has a knack that does something', () => {
  const s = { ...freshSave, cls: 'seer', step: { practice: 6 }, lvl: 1, awards: { a: 1, b: 1, c: 1, d: 1, e: 1 } }; assert.deepEqual(opened(s), ['one'], '3 waits for 2'); s.lvl = 3; assert.deepEqual(opened(s), ['one', 'two', 'three']);
  const make = (cls, more = {}) => bout({ gifts: gifts({ ...freshSave, cls, ...more }) }, cls, [{ name: 'B', hp: 900, kind: 'grunt', at: 249 }, { name: 'C', hp: 900, kind: 'grunt', at: 250 }]);
  const lost = (g, f, fn) => { const was = f.hp; fn(); return was - f.hp; };
  { const k = make('seer'), [u] = k.b.foes, was = lost(k, u, () => k.b.hurt(u, 20, 0, k.b.me)); u.slow = 2; const now = lost(k, u, () => k.b.hurt(u, 20, 0, k.b.me)); assert.ok(now > was && now < was * 1.2, 'gentle, to begin with'); }
  { const g = make('seer', { skills: { secondsight: 1 } }), [a, c] = g.b.foes; const cold = lost(g, a, () => g.b.hurt(a, 20, 0, g.b.me)); a.slow = 2; assert.ok(Math.abs(lost(g, a, () => g.b.hurt(a, 20, 0, g.b.me)) / cold - 1.33) < .1, 'a third harder'); a.slow = 0; assert.ok(c.hp > 0); const h = make('seer', { skills: { badweather: 1 } }), [x, y] = h.b.foes; x.slow = 2; const was = y.hp; h.b.hurt(x, 20, 0, h.b.me, { el: 'fire' }); assert.ok(y.hp < was, 'steam gets the one beside them'); }
  { const deep = { skills: { temper: 1 }, free: ['whirl'] }, g = make('reaver', deep), m = g.b.me; m.force = 0; g.b.hurt(g.b.foes[0], 1, 0, m); const gave = m.force; assert.ok(gave > 1); m.safe = 0; g.b.hurt(m, 2, 0, g.b.foes[0]); assert.ok(m.force > gave * 2, 'getting hit gives you more'); const land = (n) => { const w = make('reaver', deep), f = w.b.foes[0]; w.b.me.force = n; w.b.press('one'); w.run(14); return f.maxHp - f.hp; }; assert.ok(land(30) > land(20) * 1.3, 'full life energy hits harder'); }
  { const g = make('lampbearer', { skills: { keptlight: 1 } }), m = g.b.me, [f] = g.b.foes, was = f.hp; m.force = 2; g.b.heal(m, 10); assert.ok(m.force > 12, 'and Lampbearers mend more'); g.b.heal(m, 900); assert.equal(m.force, m.maxForce); m.force = 4; g.b.block(true); m.blockAt = -9; m.safe = 0; g.b.hurt(m, 6, -m.u.face * 50, f); assert.ok(m.force > 4 && f.hp < was); }
  const P = make('seer'); P.b.me.force = 3; P.b.drink('stone'); assert.equal(P.b.me.force, P.b.me.maxForce);
});
test('every class has a dare, and every dare costs something', () => {
  const make = (cls, more = {}) => bout({ gifts: gifts({ ...freshSave, cls }), loads: { attack: TREES[cls].attacks[0], one: TREES[cls].dare }, ...more }, cls, [{ name: 'B', hp: 900, kind: 'grunt', at: 249 }, { name: 'C', hp: 900, kind: 'grunt', at: 251 }]);
  for (const [cls, T] of Object.entries(TREES)) { assert.ok(SKILLS[T.dare].dare && SKILLS[T.dare].move, cls); assert.ok(!ready({ ...freshSave, cls, skills: {} }, T.dare)); assert.ok(ready({ ...freshSave, cls, skills: Object.fromEntries(T.limbs.map((l) => [l.skills[0], 1])) }, T.dare), 'straight out of the roots, once you have spent three'); }
  { const g = make('seer'), was = g.b.foes[0].hp; assert.ok(g.b.press('one')); assert.equal(g.b.me.force, 0); g.run(14); const big = was - g.b.foes[0].hp; const h = make('seer'); h.b.me.force = 10; h.b.press('one'); h.run(14); const small = was - h.b.foes[0].hp; assert.ok(small > 0 && big > small * 1.8, `${big} ${small}`); const e = make('seer'); e.b.me.force = 5; assert.ok(!e.b.press('one')); }
  { const g = make('reaver'), [a] = g.b.foes, hit = (n) => { const was = a.hp; for (let i = 0; i < 20; i++) { a.dizzy = 0; g.b.combo = 0; g.b.hurt(a, 10, 0, g.b.me); } return was - a.hp; }; const plain = hit(); g.b.press('one'); assert.ok(hit() > plain * 1.4); g.b.block(true); assert.ok(!g.b.me.block, 'no guard'); const hp = g.b.me.hp; g.b.me.safe = 0; g.b.hurt(g.b.me, 10, 0, a); assert.ok(hp - g.b.me.hp >= 5); g.run(125); assert.equal(g.b.me.bare, 0); }
  { const g = make('lampbearer'), hp = g.b.foes.map((f) => f.hp); g.b.press('one'); assert.equal(g.b.me.hp, g.b.me.maxHp - 12); g.run(12); assert.ok(g.b.foes.every((f, i) => f.hp < hp[i])); const e = make('lampbearer'); e.b.me.hp = 10; assert.ok(!e.b.press('one')); assert.equal(e.b.me.hp, 10, 'it never knocks you down'); }
});
test('a fight remembers what you pressed, and a roll gets you out of the way', () => {
  const T = bout(); T.b.foes[0].rest = 99; T.b.press('attack'); assert.ok(T.b.me.cool.attack > 0); T.run(Math.round(T.b.me.cool.attack / .05) - 2); T.b.press('attack'); assert.equal(T.b.soon?.slot, 'attack'); T.run(6); assert.deepEqual(T.seen.filter((e) => e[0] === 'slash').map((e) => e[2]), [0, 1], 'pressed early, and it still came out');
  const { b } = bout(), hp = b.me.hp; b.want = 1; assert.ok(b.press('dodge')); b.hurt(b.me, 30, 0, b.foes[0]); assert.equal(b.me.hp, hp); assert.ok(b.me.sharp > 0, 'and the next blow is worth more'); b.me.roll = null; b.step(0); assert.ok(!b.press('dodge'), 'not twice in a row');
  for (let i = 0; i < 40; i++) b.step(0); b.me.safe = 0; b.hurt(b.me, 30, 0, b.foes[0]); assert.ok(b.me.hp < hp);
});
test('every class has a run of its own, and there is more than one way to hit somebody', () => {
  assert.equal(Object.keys(RUNS).length, 7); for (const [k, R] of Object.entries(RUNS)) { assert.ok(R.name && R.about && R.steps.length > 1, k); for (const q of R.steps) assert.ok(MOVES[q.how], `${k}: ${q.how}`); } for (const [k, q] of Object.entries(EXTRA)) assert.ok(MOVES[q.how], k); for (const A of Object.values(ARMS)) assert.ok(RUNS[runOf({ run: A.run, held: A.held })], A.name);
  for (const [cls, o] of [['seer', {}], ['reaver', {}], ['lampbearer', {}], ['reaver', { arm: 'bow1', loads: { attack: 'longbow' } }], ['lampbearer', { arm: 'hammer1', loads: { attack: 'warhammer' } }], ['reaver', { arm: 'knife' }], ['lampbearer', { arm: 'gate', loads: { attack: 'warhammer' } }], ['reaver', { arm: 'harpoon' }]]) { const T = bout(o, cls, [{ name: 'B', hp: 900, kind: 'grunt', at: 247 }]); T.b.foes[0].rest = 999; T.run(120, () => T.b.press('attack')); assert.ok(T.b.foes[0].hp < T.b.foes[0].maxHp, cls); assert.ok(T.b.best >= T.b.run.length, `${cls} ${T.b.best}`); }
  for (const [o, k] of [[{ down: true }, 'low'], [{ run: true }, 'dash']]) { const T = bout({}, 'reaver', [{ name: 'B', hp: 900, kind: 'grunt', at: 247 }]); T.b.foes[0].rest = 999; T.b.press('attack', o); T.run(4); assert.ok(T.seen.some((e) => e[0] === 'slash' && e[2] === k), k); assert.ok(T.b.foes[0].hp < T.b.foes[0].maxHp, k); }
  const T = bout({}, 'reaver', [{ name: 'B', hp: 900, kind: 'grunt', at: 246 }]); T.b.foes[0].rest = 999; T.b.me.u.y -= 90; T.b.me.u.ground = false; T.b.press('attack', { down: true }); T.run(20); assert.ok(T.seen.some((e) => e[2] === 'dive') && T.b.foes[0].hp < T.b.foes[0].maxHp);
});
test('you can pick up a barrel, or somebody who is not looking, and throw it', () => {
  const T = bout({ things: [{ k: 'barrel', x: mid(246), y: footing(WORLD.highcrown.build({}).land, { c: 246 }) }] }, 'reaver', [{ name: 'B', hp: 90, kind: 'grunt', at: 252 }]), f = T.b.foes[0]; f.rest = 99; assert.ok(T.b.handy()?.t); assert.ok(T.b.grab()); T.run(3); assert.equal(T.b.things[0].as, 'held'); T.b.press('attack', { el: .2, face: 1 }); T.run(30); assert.ok(f.hp < f.maxHp); assert.equal(T.b.me.carry, null);
  const G = bout({}, 'reaver', [{ name: 'B', hp: 90, kind: 'grunt', at: 246 }, { name: 'C', hp: 90, kind: 'grunt', at: 251 }]), [q, c] = G.b.foes; q.rest = c.rest = 99; q.u.face = -1; assert.equal(G.b.handy()?.q, undefined, 'they can see you'); q.dizzy = 3; assert.equal(G.b.handy().q, q); assert.ok(G.b.grab()); G.run(4); assert.ok(q.carried); G.b.grab({ el: 0, face: 1 }); G.run(24); assert.ok(!q.carried && q.hp < q.maxHp && c.hp < c.maxHp, 'one of them hit the other');
  const H = bout({}, 'reaver', [{ name: 'B', hp: 90, kind: 'brute', at: 246 }]); H.b.foes[0].dizzy = 3; assert.equal(H.b.handy(), null, 'far too heavy'); for (const [k, t] of Object.entries(THINGS)) { assert.ok(t.name && t.dmg && ['roll', 'pot', 'boom'].includes(t.do), k); assert.ok(DRAWN[k], k); }
  const used = new Set(Object.values(WORLD).flatMap((w) => Object.values(w.fights ?? {})).concat(Object.values(JOBS).map((j) => j.fight).filter(Boolean)).flatMap((F) => (F.things ?? []).map((t) => t[0]))); assert.deepEqual([...used].sort(), Object.keys(THINGS).sort());
});
test('an arrow can be hit back at whoever sent it', () => {
  const T = bout({}, 'reaver', [{ name: 'B', hp: 90, kind: 'archer', at: 252 }]), f = T.b.foes[0], u = T.b.me.u; f.rest = 99; T.b.shots.push({ x: u.x + 34, y: u.y - 26, vx: -200, vy: 0, g: 0, side: 1, by: f, dmg: 8, r: 6, push: 60, splash: 0, life: 2 }); u.face = 1; T.b.press('attack', { el: 0, face: 1 }); T.run(30); assert.ok(T.seen.some((e) => e[0] === 'back2')); assert.ok(f.hp < f.maxHp); assert.equal(T.b.me.hp, T.b.me.maxHp);
});
test('a hug has to be shaken off, a kite has to come down, and a cart has to be looked after', () => {
  const T = bout({}, 'reaver', [{ name: 'B', hp: 90, kind: 'hugger', at: 246 }]), f = T.b.foes[0]; f.rest = 0; for (let i = 0; i < 60 && !T.b.me.hug; i++) T.run(1, () => T.b.block(true)); assert.ok(T.b.me.hug, 'a block does not stop a hug'); for (let i = 0; i < 6; i++) { T.b.press('attack'); T.run(1); } assert.equal(T.b.me.hug, null); assert.ok(f.dizzy > 0);
  const K = bout({}, 'reaver', [{ name: 'B', hp: 90, kind: 'kiter', at: 250 }]), k = K.b.foes[0]; k.rest = 99; K.run(40); assert.ok(k.home[1] - k.u.y > 50, 'up there'); K.b.hurt(k, 5, 260, K.b.me); K.run(2); assert.ok(k.sunk > 0); k.rest = 99; K.run(20); assert.ok(k.home[1] - k.u.y < 30, 'and down here');
  const at = { x: mid(247), y: footing(WORLD.highcrown.build({}).land, { c: 247 }) }, W = bout({ ward: { name: 'Cart', art: 'cart', hp: 20, ...at } }, 'reaver', [{ name: 'B', hp: 900, kind: 'grunt', at: 249 }]); W.run(600, () => { W.b.me.hp = W.b.me.maxHp; }); assert.equal(W.b.over, 1); assert.ok(W.b.broke, 'you are fine, the cart is not');
  const H = bout({ hold: 3 }, 'reaver', [{ name: 'B', hp: 900, kind: 'grunt', at: 255 }]); H.run(70, () => { H.b.me.hp = H.b.me.maxHp; }); assert.equal(H.b.over, 0, 'held out');
  const N = bout({}, 'reaver', [{ name: 'Horn', hp: 60, kind: 'horn', at: 255 }, { name: 'C', hp: 40, kind: 'grunt', at: 253, wave: 'call' }]); N.b.foes[0].rest = 0; N.run(60, () => { N.b.me.hp = N.b.me.maxHp; }); assert.equal(N.b.foes.length, 2, 'somebody came'); for (const q of N.b.foes) q.hp = 0; N.run(3); assert.equal(N.b.over, 0);
});
test('the old rules of a fight: answer a parry, get in first, go low and then high, and make them miss', () => {
  const T = bout({}, 'reaver', [{ name: 'B', hp: 900, kind: 'grunt', at: 247 }]), { b } = T, f = b.foes[0], u = b.me.u; f.rest = 99; u.face = 1; b.block(true); b.hurt(b.me, 9, -150, f); assert.ok(b.me.ripe > 0); b.press('attack'); T.run(2); assert.ok(T.seen.some((e) => e[0] === 'slash' && e[2] === 'riposte')); assert.ok(f.hp < f.maxHp);
  const A = bout({}, 'reaver', [{ name: 'B', hp: 900, kind: 'grunt', at: 247 }]), g = A.b.foes[0], M = FOES.grunt.moves[0]; g.act = { move: M, t: M.wind * .8, q: A.b.me, x: 0, y: 0 }; A.b.press('attack'); assert.equal(g.act, null); assert.ok(g.open > 0 && A.b.events.some((e) => e[0] === 'first'));
  const L = bout({}, 'reaver', [{ name: 'B', hp: 900, kind: 'grunt', at: 247 }]); L.b.foes[0].rest = 99; L.b.press('attack', { down: true }); assert.ok(L.b.me.mix > 0); L.run(10); L.b.press('attack'); assert.equal(L.b.me.mix, 0);
  const W = bout({}, 'reaver', [{ name: 'B', hp: 900, kind: 'grunt', at: 252 }]), w = W.b.foes[0]; w.act = { move: M, t: M.wind - .01, q: W.b.me, x: 0, y: 0 }; W.run(1); assert.ok(w.open > 0, 'they missed');
});
test('they bluff, they follow up, and they hold one back. But not on easy', () => {
  const see = (kind, hard, seeds = 6) => { const n = { bluff: 0, combo: 0, late: 0 }; for (let i = 0; i < seeds; i++) { const T = bout({ hard, rng: seeded(i + 1) }, 'reaver', [{ name: 'B', hp: 900, kind, at: 248 }]); T.run(400, () => { T.b.me.hp = T.b.me.maxHp; const a = T.b.foes[0].act; if (a?.then?.length) n.combo++; if (a?.move.late) n.late++; }); n.bluff += T.seen.filter((e) => e[0] === 'bluff').length; } return n; };
  const d = see('duelist', 'normal'), b = see('brute', 'normal'), e = see('duelist', 'easy'); assert.ok(d.bluff && d.combo && b.late); assert.deepEqual(e, { bluff: 0, combo: 0, late: 0 });
  const T = bout({}, 'reaver', [{ name: 'B', hp: 900, kind: 'shield', at: 247 }]), f = T.b.foes[0]; f.rest = 99; f.u.face = -1; for (let i = 0; i < 3; i++) T.b.hurt(f, 5, 40, T.b.me); assert.ok(f.act, 'hit a shield long enough and it hits you'); assert.ok(FOES.brute.moves[0].late);
});
test('every kind of enemy does everything it knows, and a decoy is worth more than you are', () => {
  for (const [kind, F] of Object.entries(FOES)) { assert.ok(F.name, kind); for (const M of F.moves) { const g = bout({}, 'reaver', [{ name: 'B', hp: 900, kind, at: 247 }, { name: 'C', hp: 900, kind: 'grunt', at: 256 }, { name: 'D', hp: 90, kind: 'grunt', at: 257, wave: 'call' }]), f = g.b.foes[0], c = g.b.foes[1]; c.hp = 300; f.F = { ...F, moves: [{ ...M, near: 0, far: 900, below: undefined, wind: .2 }] }; f.cools = []; f.rest = 0; g.b.me.maxHp = g.b.me.hp = 9999; g.run(200, () => { c.rest = 1e9; c.act = null; }); assert.ok(g.b.me.hp < 9999 || c.hp > 300 || c.keen > 0 || g.b.props.length || ['hop', 'vanish'].includes(M.do) || (M.do === 'call' && g.seen.some((e) => e[0] === 'blare')), `${kind} ${M.do}`); for (const q of [f, c, g.b.me]) assert.ok(Number.isFinite(q.u.x) && Number.isFinite(q.u.y) && Number.isFinite(q.hp), `${kind} ${M.do}`); } }
  const g = bout({ loads: { attack: 'skybolt', one: 'vanish' } }, 'seer', [{ name: 'B', hp: 900, kind: 'grunt', at: 249 }]); g.b.press('one'); assert.equal(g.b.decoys.length, 1); g.b.foes[0].rest = 0; g.b.me.u.x -= 90; const hp = g.b.me.hp; g.run(100); assert.equal(g.b.me.hp, hp); assert.ok(g.b.me.hidden === 0); assert.ok(g.b.decoys[0]?.hp < 30 || !g.b.decoys.length);
});
test('ranks and standing come from jobs, and the right rank opens an island', async () => {
  const { fresh, heard, mend, passage, reached } = await game(), s = fresh(); assert.equal(rank(s), 0); assert.equal(standing(s, 'rootholm'), 0); s.step.highcrown = 7; s.seen.highcrown = 1;
  RANKS.forEach((R, i) => { assert.ok(!i || (R.need > RANKS[i - 1].need && R.gives && R.prize)); s.jobs = { pie: R.need }; assert.equal(rank(s), i); assert.equal(renown(s), R.need); for (const k of Object.keys(R.prize?.bag ?? {})) assert.ok(GOODS[k], k); for (const [k, w] of Object.entries(WORLD)) if (w.lead) { assert.equal(reached(s, k), i >= w.lead, `${k} at rank ${i}`); assert.equal(heard(s, k), i >= w.lead); if (i >= w.lead) assert.equal(passage(s, k, true), 'sky'); } });
  assert.ok(Object.values(WORLD).filter((w) => w.lead).every((w) => RANKS[w.lead] && (w.left.map || w.right.map)), 'a way back'); s.jobs = { mine: 1 }; assert.equal(renown(s), 2, 'a fight is worth two'); assert.equal(favour(s, 'rootholm'), 2); assert.equal(favour(s, 'sunspire'), 0); s.step.rootholm = 7; assert.equal(STANDING[standing(s, 'rootholm')][0], 'Welcome'); assert.equal(mend({ ...fresh(), rank: -3 }).rank, 0);
});
test('nothing that holds up a ledge is in front of the people walking under it', () => {
  for (const [k, w] of Object.entries(WORLD)) for (const p of w.build({ lit: true, risen: true, rebuilt: true }).pics) if (p.name === 'limb' || (p.name === 'prop' && !p.o.wall)) assert.ok(p.z < -1.36, `${k}: ${p.name} at ${p.c}`);
});
test('the way in to a building is at its door, not on whatever is over it', () => {
  const HIGH = new Set(['lookout', 'postloft', 'clockwork', 'belfry', 'under', 'toothcave']), bad = []; // these really are up a tower, or down a hole
  for (const [k, w] of Object.entries(WORLD)) { const { land, top } = w.build({ lit: true, risen: true, rebuilt: true }); for (const [id, R] of Object.entries(ROOMS)) if (R.isle === k && !R.from && !HIGH.has(id) && Math.abs(footing(land, { c: R.c, r: R.r }) - (top[R.c] - 20) * 20) > 10) bad.push(id); }
  assert.deepEqual(bad, []);
});
test('scenes only use people and moves that exist, and Highcrown starts out knowing you', async () => {
  const { fresh } = await game(), s = fresh(), moves = new Set(['wait', 'see', 'near', 'up', 'ease', 'cut', 'enter', 'go', 'leave', 'face', 'pose', 'tint', 'snow', 'dark', 'hide', 'alone', 'prop', 'bird', 'play', 'tune', 'air', 'jolt', 'stay', 'spit', 'film']), ids = new Set(Object.values(WORLD).flatMap((w) => w.people.flatMap((p) => [p.id, p.name]))); let n = 0;
  const check = (l) => { for (const d of l) { if (Array.isArray(d) || typeof d === 'string') continue; n++; for (const k in d) assert.ok(moves.has(k), k); for (const [who] of [...d.enter ?? [], ...d.go ?? []]) assert.ok(who === 'me' || cast.has(who), who); for (const who of [...Object.keys(d.face ?? {}), ...Object.keys(d.pose ?? {}), ...(typeof d.see === 'string' ? [d.see] : [])]) assert.ok(who === 'me' || ids.has(who), who); assert.ok((d.wait ?? 0) < 6, 'nobody wants to wait that long'); } };
  const a = { s, along: () => 9, step: 1, event: (k, f) => f(), say: (l) => check(l), give() {}, next() {}, fight() {}, map() {}, learn() {}, wear() {}, skip() {}, night() {}, signUp() {} }; check(NIGHT); check(TOUR); check(CLOAK); check(SEND); check(TWICE);
  for (const cls of Object.keys(CALLINGS)) { const q = { ...s, cls }, T = training(q); check(T.hello); check(T.after); for (const l of Object.values(T.lessons)) check(l); for (const k of [guildIn, guildSigned, guildTold, SQUARE]) check(k(q)); }
  for (const q of WORLD.highcrown.quest.slice(0, 7)) { check(typeof q.talk === 'function' ? q.talk(a) : q.talk ?? []); check(typeof q.after === 'function' ? q.after(a) : q.after ?? []); q.then?.(a); } for (const R of Object.values(ROOMS)) for (const F of Object.values(R.fights ?? {})) { check(F.talk); check(F.won); } assert.ok(n > 40);
  assert.equal(STANDING[standing(s, 'highcrown')][0], 'Known here'); assert.equal(STANDING[standing(s, 'rootholm')][0], 'Stranger');
});
test('the diary only knows what you know', async () => {
  const { fresh } = await game(), s = fresh(), order = []; assert.equal(written(s).length, 0); s.step.practice = 8; let had = written(s).length;
  for (const [isle, n] of [['highcrown', 7], ['rootholm', 7], ['highcrown', 8], ['sunspire', 7], ['lostisle', 9], ['highcrown', 10], ['emberfell', 5], ['highcrown', 12]]) while (s.step[isle] < n) { s.own.wheel = s.own.badge = 1; s.step[isle]++; const now = written(s); assert.ok(now.length >= had, 'nothing gets rubbed out'); had = now.length; }
  s.tags = 1; s.boosts.force = 3; s.got.carried = 1; s.got.book = s.got.face = s.got.bonk = s.got.kings = s.got.swepte = s.got.sweptw = s.got.windeast = s.got.windwest = s.got.cartup = s.got.cartdown = s.got.quizjo = s.got.quizmabel = s.got.sapeast = s.got.sapwest = 1; s.own.whistle = 1; s.jobs = { goats: 1 }; assert.equal(written(s).length, DIARY.length); for (const [, title, text] of DIARY) assert.ok(title && text && !/bloodline|Evermade|water|\bsea\b/i.test(text), title);
  const early = fresh(); early.step.practice = 8; early.own.wheel = 1; early.step.highcrown = 4; assert.ok(!written(early).some((d) => /What the King saw|tree/.test(d[1])), 'no spoilers before you have met him');
});
test('Sandspire falls, everybody gets off, and nobody can lose anything by it', async () => {
  const { fresh, heard, mend, passage, reached } = await game(), s = fresh(); Object.assign(s, { made: true, cls: 'reaver' }); s.step.practice = 8; s.step.rootholm = 7; s.step.highcrown = 8; Object.assign(s.seen, { highcrown: 1, rootholm: 1, sunspire: 1 }); s.step.sunspire = 3; assert.ok(reached(s, 'sunspire') && !reached(s, 'lostisle') && !heard(s, 'lostisle'));
  Object.assign(s, { isle: 'sunspire', city: 'sunspire', job: { id: 'urns', got: [], on: true } }); s.step.sunspire = 7; assert.ok(fallen(s) && adrift(s) && !reached(s, 'sunspire') && reached(s, 'lostisle')); for (const k of ['highcrown', 'rootholm', 'emberfell']) assert.match(passage(s, k, true), /No ship/);
  let m = mend(s); assert.equal(m.isle, 'lostisle'); assert.equal(m.city, 'lostisle'); assert.equal(m.job, null); assert.equal(nameOf(m, 'lostisle'), 'An uncharted rock'); m.step.lostisle = 9; m = mend({ ...m, isle: 'highcrown', city: 'sunspire' }); assert.equal(m.city, 'highcrown'); assert.equal(mend({ ...m, isle: 'lostisle', city: 'lostisle' }).city, 'lostisle'); assert.equal(passage({ ...m, seen: { dark: 1, slept: 1,  ...m.seen, lostisle: 1 } }, 'lostisle', true), 'sky'); assert.equal(nameOf(m, 'lostisle'), 'Everrise'); assert.deepEqual([3, 4, 5].map((n) => nameOf({ step: { lostisle: n } }, 'lostisle')), ['An uncharted rock', 'The Lost Isle', 'Everrise']); assert.equal(mend({ ...fresh(), isle: 'lostisle', city: 'lostisle' }).isle, 'highcrown');
  const old = mend({ v: 1, r: 3, made: true, isle: 'sunspire', step: { mirrormere: 12, practice: 7, highcrown: 12, quay: 5, sunspire: 4, emberfell: 5 }, own: { seal3: 1, seal4: 1 } }); assert.equal(old.step.sunspire, 3); assert.equal(old.step.rootholm, 7); assert.equal(old.step.highcrown, 8); assert.deepEqual(mend(old).step, old.step, 'only moved once');
  // the papers: nothing to read on day one, every story comes out in time, and nobody prints what nobody could have seen
  assert.deepEqual(unread(fresh()), []); const all = { ...fresh(), name: 'Ash', homes: { a: 1 }, step: Object.fromEntries(Object.entries(WORLD).map(([k, w]) => [k, w.quest.length])) }; for (const n of NEWS) { assert.ok(PAPERS[n.paper]); if (n.id !== 'river') assert.ok(n.when(all), n.id); for (const skeg of ['free', 'jail']) assert.doesNotMatch([n.head, ...n.text({ ...all, skeg }), ...n.small].join(' '), /\bwater\b|jumped twice|undefined|Evermade/i); } assert.ok(NEWS.find((n) => n.id === 'river').when({ step: { sunspire: 3 } }));
  // the toad: nothing to swap for until you know there are pieces missing
  const M = WORLD.rootholm, get = M.quest.findIndex((q) => q.get); for (const k of ['moonfruit', 'piece1']) assert.equal(M.items.find((i) => i.id === k).from, get); assert.equal(M.quest[get].get.length, 4); assert.match(M.quest[get].left({ own: { piece1: 1, piece3: 1, piece4: 1 } }), /toad.*moonfruit/i); assert.equal(M.quest[get].left({ own: {} }), null);
  // five pages come out of the walls of the new city, and none of them says whose they are
  const E = WORLD.lostisle.quest.find((q) => q.get), said = E.get.flatMap((k) => LETTERS[k]).flat().join(' '); assert.equal(E.get.length, 5); assert.doesNotMatch(said + LORE.journal, /Evermade/i);
  // an older save, from when there was a boat to mend, starts the island again, or carries on from the end of it
  const boat = (L, H) => mend({ v: 1, r: 4, made: true, isle: 'lostisle', step: { mirrormere: 12, practice: 7, highcrown: H, quay: 5, sunspire: 7, lostisle: L }, own: { lsail: 1, seal3: 1 }, got: {} }); assert.equal(boat(3, 8).step.lostisle, 0); assert.ok(!boat(3, 8).own.lsail && boat(3, 8).own.seal3); assert.equal(boat(6, 8).step.lostisle, 9); assert.equal(boat(6, 8).step.highcrown, 10); assert.ok(boat(6, 8).got.kings && reached(boat(6, 8), 'emberfell')); assert.equal(boat(6, 12).step.highcrown, 12);
  // whoever and whatever you could have missed over there turns up in the new city
  s.step.lostisle = 9; s.got.kings = 1; const camp = WORLD.lostisle.people.filter((p) => p.when && p.nation === 'sunforge'); assert.ok(camp.every((p) => p.when(s) && !p.when(fresh()))); for (const n of ['Queen Amunet', 'Sena', 'Tia', 'Kheti', 'Quill', 'Nebet']) assert.ok(camp.some((p) => p.name === n), n); assert.deepEqual(camp.filter((p) => p.shop).map((p) => p.shop).sort(), ['newbazaar', 'sunsmith']);
  const a = { s: { ...fresh(), own: {} }, got: [], has: (k) => !!a.s.own[k], give: (k) => { a.s.own[k] = 1; a.got.push(k); }, letter: () => {}, eyes: (k) => a.got.push(k), refund: () => a.got.push('coins'), face: () => { a.s.got.face = 1; a.got.push('face'); }, note: () => {} }; a.s.got.sunrefund = 1; const say = (id) => camp.find((p) => p.id === id).lines(a).then?.(); say('hsena'); say('hsena'); say('hsena'); say('hchild'); say('hboat'); assert.deepEqual(a.got, ['face', 'coin3', 'sunspire', 'coins']);
});
test('sprinting is faster along the ground, jumps are no higher, and a walk to the next island never lands you in its way back', () => {
  const land = WORLD.highcrown.build({}).land, go = (run, jump) => { const y = footing(land, { c: 245 }), sim = new Sim({ land, roam: true, crates: false, teams: [{ faction: 'vanguard', fighters: [{ name: 'A', x: mid(245), y }] }, { faction: 'tide', fighters: [] }] }), u = sim.units[0]; let top = u.y; for (let i = 0; i < 16; i++) { sim.command(0, { c: 'move', mx: jump ? 0 : 1, jump: !!jump, run }); sim.step(); top = Math.min(top, u.y); } return { far: u.x - mid(245), top }; };
  const walk = go(false), dash = go(true); assert.ok(dash.far > walk.far * 1.1 && dash.far < walk.far * 1.3, `${walk.far} ${dash.far}`); assert.equal(go(false, true).top, go(true, true).top);
  for (const [k, w] of Object.entries(WORLD)) for (const e of [w.left, w.right]) if (e?.to) { const l = WORLD[e.to].build({ raised: true, lit: true }).land; assert.ok(mid(e.at) > 76 && l.w - mid(e.at) > 76, `${k} to ${e.to}`); }
});

test('every trick works when you notice it, and the hint is there when you do not', () => {
  const land = WORLD.highcrown.build({}).land, y = footing(land, { c: 245 }), make = (kind, trick, c = 249) => { const sim = new Sim({ land, roam: true, crates: false, teams: [{ faction: 'vanguard', fighters: [{ name: 'A', x: mid(245), y }] }, { faction: 'tide', fighters: [] }] }); sim.units[0].face = 1; return new Brawl({ land, hero: sim.units[0], hp: 900, loads: { attack: 'skybolt' }, foes: [{ name: 'B', hp: 200, kind, trick, boss: 'Big', x: mid(c), y }], rng: seeded(3) }); };
  for (const w of Object.values(WORLD)) for (const F of Object.values(w.fights)) for (const [n, , , o] of (typeof F.foes === 'function' ? F.foes({}) : F.foes)) { if (o?.trick) assert.ok(TRICKS[o.trick], n); if (o?.boss) assert.ok(o.trick, `${n} has no trick`); }
  { const b = make('brute', 'stone'), q = b.foes[0], hit = (face) => { q.u.face = face; const was = q.hp; b.hurt(q, 20, 0, b.me); return was - q.hp; }, front = hit(-1); assert.ok(!b.spotted); const back = hit(1); assert.ok(back > front * 3 && b.spotted); }
  { const b = make('brute', 'coin'), q = b.foes[0]; q.rest = 9; b.hurt(q, q.maxHp * .08, 0, b.me); assert.ok(b.loot.some((c) => c.bait === q)); for (let i = 0; i < 120 && !b.spotted; i++) b.step(0); assert.ok(b.spotted && q.dizzy > 0 && !b.loot.some((c) => c.bait), 'he goes and gets it'); }
  { const b = make('brute', 'stuck', 246), q = b.foes[0]; q.rest = 0; b.step(0); assert.ok(q.act); q.act.move = q.F.moves[0]; b.me.u.x -= 400; for (let i = 0; i < 40 && !q.dizzy; i++) b.step(0); assert.ok(q.dizzy > 0 && b.spotted, 'it is in the ground'); }
  { const b = make('brute', 'tired', 246), q = b.foes[0]; for (let i = 0; i < 900 && !b.spotted; i++) { b.me.hp = 900; b.step(0); } assert.ok(b.spotted && q.moves === 3); }
  { const b = make('mage', 'own', 246), q = b.foes[0]; for (let i = 0; i < 400 && !b.spotted; i++) { b.me.u.x = q.u.x; b.me.hp = 900; b.step(0); } assert.ok(q.frozen > 0 && q.hp < q.maxHp, 'caught in his own cold'); }
  { const b = make('brute', 'look', 247), q = b.foes[0]; b.block(true); assert.ok(b.me.block); b.hurt(b.me, 10, -100, q); assert.ok(b.spotted && q.dizzy > 1 && b.me.hp === 900, 'it stops to look'); }
});
const ring = (cls, foes, o = {}) => bout({ hp: 5000, ...o }, cls, foes);
test('they take turns: only so many go for you at once, and it depends on how hard you asked for', () => {
  const six = [246, 248, 250, 252, 254, 256].map((at, i) => ({ name: `G${i}`, hp: 900, kind: 'grunt', at })); let last = 0;
  for (const hard of Object.keys(HARD)) { const g = ring('reaver', six, { hard }); let most = 0, hits = 0, start = null, gap = 9; g.run(20 * 60, () => { const on = g.b.foes.filter((f) => f.act?.q?.you); most = Math.max(most, on.length); for (const f of on) if (!f.act.seen) { f.act.seen = 1; if (start != null && !f.act.more) gap = Math.min(gap, g.b.t - start); if (!f.act.more) start = g.b.t; } }); hits = 5000 - g.b.me.hp; assert.ok(most <= HARD[hard].turns && most >= Math.min(2, HARD[hard].turns), `${hard}: ${most} at once`); assert.ok(gap >= HARD[hard].gap - .051, `${hard}: ${gap}`); assert.ok(hits > last * 1.2, `${hard} hurts more: ${last} then ${hits}`); last = hits; }
  const two = ring('reaver', [246, 262, 264, 266].map((at, i) => ({ name: `S${i}`, hp: 900, kind: 'shooter', at }))); let far = 0; two.run(20 * 30, () => { far = Math.max(far, two.b.foes.filter((f) => f.act?.move.do === 'shot').length); }); assert.equal(far, 1);
  const front = ring('reaver', six); let behind = 0; front.run(20 * 60, () => { behind += front.b.foes.some((f) => f.u.x < front.b.me.u.x - 20) ? 1 : 0; }); assert.ok(behind > 40, 'on normal, somebody goes round the back'); const soft = ring('reaver', six, { hard: 'easy' }); soft.run(20 * 30); assert.ok(soft.b.foes.every((f) => f.u.x > soft.b.me.u.x - 20), 'on easy, nobody does');
});
test('a shield stops the front. The back, a big hit or a swing opens it', () => {
  const g = ring('reaver', [{ name: 'S', hp: 300, kind: 'shield', at: 247 }]), f = g.b.foes[0], m = g.b.me, full = f.hp, hit = (push, lift) => { f.hp = full; f.act = null; f.u.ground = true; f.u.face = -1; g.b.hurt(f, 40, push, m, null, lift); return full - f.hp; };
  assert.ok(hit(30) < 12); assert.ok(hit(-30) > 30, 'from behind'); f.open = 0; assert.ok(hit(90, 330) > 30, 'the third blow'); assert.ok(f.open > 0 && hit(30) > 30, 'and it stays open'); f.open = 0; f.act = { move: f.F.moves[0], t: 0 }; f.hp = full; f.u.ground = true; g.b.hurt(f, 40, 30, m); assert.ok(full - f.hp > 30, 'mid swing');
});
test('a friend in a fight would patch you up or get in the way, and it would still be your fight', () => {
  const both = [['Pip', 'healer'], ['Tobin', 'tank']].map(([name, role]) => ({ name, role, lvl: 3, x: mid(244), y: 200 })), foes = [{ name: 'A', hp: 400, kind: 'grunt', at: 248 }, { name: 'B', hp: 400, kind: 'grunt', at: 249 }], land = WORLD.highcrown.build({}).land; for (const p of both) p.y = footing(land, { c: 244 });
  const g = ring('reaver', foes, { friends: both, hp: 1000 }); g.b.me.hp = 400; g.run(20 * 6); assert.ok(g.seen.some((e) => e[0] === 'heal' && e[1].you), 'Pip heals you'); const n = g.seen.filter((e) => e[0] === 'heal').length; assert.ok(n <= 2, 'but not all the time');
  assert.ok(g.seen.some((e) => e[0] === 'shout')); const angry = ring('reaver', foes, { friends: both }); let on = 0; angry.run(20 * 20, () => { on += angry.b.foes.filter((f) => f.act && angry.b.friends.includes(f.act.q)).length; }); assert.ok(on > 20, 'they go for Tobin');
  const boss = ring('reaver', [{ name: 'Big', hp: 10, kind: 'brute', boss: 'Big', at: 247 }], { friends: both }); boss.run(20 * 60); assert.equal(boss.b.over, null, 'only you can finish a boss'); assert.ok(boss.b.foes[0].hp >= 1);
  const down = ring('reaver', [{ name: 'A', hp: 9000, kind: 'grunt', at: 270 }], { friends: both }), T = down.b.friends[1]; down.b.hurt(T, 9999, 0, down.b.foes[0]); let t = 0; while (T.hp <= 0 && t++ < 200) down.run(1); assert.ok(t < 20 * 5, 'Pip gets Tobin up sooner');
  for (const [k, w] of Object.entries(WORLD)) for (const F of Object.values(w.fights)) { assert.ok(!F.allies, k); for (const cls of Object.keys(CALLINGS)) assert.equal(battle(w, F, cls, { seed: 2, lvl: w.levels[0] + 1, bag: { health: 4, stone: 1 }, guard: true, skill: .7 }).over, 0, `${k} as ${cls}, alone`); }
});
test('the harder you ask for, the harder it gets, and easy is kind', () => {
  const left = {}; for (const hard of Object.keys(HARD)) { let hp = 0, won = 0, n = 0; for (const F of [WORLD.rootholm.fights.raid, WORLD.sunspire.fights.tomb, JOBS.snow.fight, JOBS.mine.fight]) for (const cls of Object.keys(CALLINGS)) for (const seed of [1, 2]) { const w = Object.values(WORLD).find((v) => Object.values(v.fights).includes(F)) ?? WORLD[F === JOBS.snow.fight ? 'emberfell' : 'rootholm'], q = battle(w, F, cls, { seed, lvl: w.levels[0] + 1, guard: true, hard, skill: .3 }); hp += Math.max(0, q.hp) / q.max; won += q.over === 0; n++; } left[hard] = [hp / n, won / n]; }
  assert.ok(left.easy[0] > left.normal[0] + .05 && left.normal[0] > left.hard[0] + .08, JSON.stringify(left)); assert.equal(left.easy[1], 1); assert.ok(left.normal[1] >= .9 && left.hard[1] >= .5, JSON.stringify(left));
});
test('you go alone, Pip and Tobin have a home to be found at, and your name grows', async () => {
  const { fresh } = await game(), s = fresh(), at = (k, id) => WORLD[k].people.find((p) => p.id === id); assert.equal(called(s), -1); s.step.highcrown = 2; assert.equal(called(s), 0); s.step.rootholm = 7; assert.equal(called(s), 1); s.step.sunspire = 7; s.got.kings = 1; s.step.lostisle = 5; assert.equal(called(s), CALLED.length - 1);
  for (const id of ['pip', 'tobin']) { assert.ok(at('highcrown', id) && at('highcrown', id).to == null, id); const v = at('lostisle', `${id}lost`); assert.ok(v.when(s) && !v.when(fresh())); assert.ok(!v.when({ ...s, step: { ...s.step, lostisle: 9 } }), 'they go home when you do'); }
  for (const [k, w] of Object.entries(WORLD)) if (!['highcrown', 'lostisle'].includes(k)) assert.doesNotMatch(JSON.stringify(w.quest.map((q) => [typeof q.talk === 'function' ? q.talk({ s: fresh(), has: () => false, step: 0 }) : q.talk, q.last])), /\["(Pip|Tobin)"/, `${k}: they are not there`);
});
test('nothing you or your friends do can hurt or push your own side', () => {
  const pals = [['Pip', 'healer'], ['Tobin', 'tank'], ['Skeg', null]].map(([name, role]) => ({ name, role, lvl: 5, x: mid(245), y: 0 })), land = WORLD.highcrown.build({}).land; for (const p of pals) p.y = footing(land, { c: 245 });
  const calm = (g) => { const team = [g.b.me, ...g.b.friends]; for (const f of team) f.hp = f.maxHp; g.b.foes[0].rest = 1e9; return () => { for (const f of team) assert.equal(f.hp, f.maxHp, f.name); assert.ok(!g.seen.some((e) => e[0] === 'hurt' && !e[1].side)); }; };
  for (const [k, S] of Object.entries(SKILLS)) for (const full of [0, 1]) { const g = ring('reaver', [{ name: 'B', hp: 9000, kind: 'grunt', at: 249 }], { friends: pals, bounds: [mid(238), mid(256)] }), ok = calm(g); g.b.loads.one = k; g.b.me.force = 1e4; for (const f of g.b.friends) f.rest = 1e9; g.b.use('one', S, { targets: [] }, full); g.b.me.hp += S.blood ?? 0; g.run(40, () => { for (const f of g.b.friends) { f.u.x = g.b.me.u.x; f.act = null; } g.b.foes[0].rest = 1e9; }); ok(); assert.ok(g.b.friends.filter((f) => !f.pal).length === 3, k); }
  for (const kind of Object.keys(FOES)) for (const M of FOES[kind].moves) { const g = ring('reaver', [{ name: 'B', hp: 9000, kind: 'grunt', at: 249 }], { friends: pals }), ok = calm(g), f = g.b.friends[2]; f.F = { ...FOES[kind], moves: [{ ...M, near: 0, far: 400, below: undefined, wind: .1 }] }; f.cools = []; f.rest = 0; g.run(100, () => { g.b.foes[0].rest = 1e9; g.b.foes[0].act = null; }); ok(); for (const s of g.b.marks) assert.equal(s.side, 0); }
});
test('the Made with page credits everything that needs it', async () => {
  const { TUNES, PARTS, counts } = await import('../src/games/stickfront/credits.js'), { readFileSync, readdirSync } = await import('node:fs'), dir = new URL('../public/arcade/stickfront/', import.meta.url), file = readFileSync(new URL('CREDITS.md', dir), 'utf8');
  assert.deepEqual(TUNES.map((t) => `${t[0]}.mp3`).sort(), readdirSync(new URL('music', dir)).sort()); for (const [k, name, by, href, licence] of TUNES) { const row = file.split('\n').find((l) => l.includes(`music/${k}.mp3`)); assert.ok(row.includes(name) && row.includes(by) && row.includes(licence.slice(0, 3)) && href, k); }
  const all = JSON.stringify(PARTS); for (const n of ['CraftPix', 'Kenney', 'OpenGameArt', 'mocap.cs.cmu.edu', 'NSF EIA-0196217', 'Bruce Hahne', 'Three.js', 'Astro', 'Grenze Gotisch', 'Alegreya Sans']) assert.ok(all.includes(n), n); assert.ok(!/water|Evermade|Lost Isle/i.test(all)); for (const [n] of counts()) assert.ok(n > 5);
});

test('every picture an island or a room asks for has been drawn', async () => {
  const { readFileSync } = await import('node:fs'), read = (f) => readFileSync(new URL(`../src/games/stickfront/${f}`, import.meta.url), 'utf8'), paint = new Set([...`${read('world/paint.js')}\n${read('world/landmarks.js')}\n${read('world/jungle.js')}\n${read('world/drains.js')}\n${read('world/sands.js')}\n${read('world/north.js')}\n${read('world/ever.js')}\n${read('world/small.js')}`.matchAll(/(?:^|[ ;}])(\w+)\([^()]*(?:\{[^}]*\})?[^()]*\) \{/gm)].map((m) => m[1])), room = read('world/room.js') + read('world/furnish.js');
  for (const [name, w, how] of cases) for (const p of w.build(how).pics) assert.ok(paint.has(p.name), `${name}: no picture called ${p.name}`);
  for (const [k, R] of Object.entries(ROOMS)) for (const [name] of R.set) assert.ok(new RegExp(`[ {,]${name}: `).test(room), `${k}: no picture called ${name}`);
  const F = await import('../src/games/stickfront/world/furnish.js'), { DECOR } = await import('../src/games/stickfront/decor.js'); for (const [k, D] of Object.entries(DECOR)) { assert.ok(ROOMS[k], k); for (const [f, L] of [['paper', F.PAPER], ['low', F.LOW], ['roof', F.ROOF], ['light', F.LIGHT]]) assert.ok(!D[f] || L[D[f]], `${k} ${f}`); for (const q of D.near ?? []) assert.ok(F.NEARBY[q[0]] && Math.abs(q[1]) < ROOMS[k].w, `${k} ${q[0]}`); } for (const k of Object.keys(ROOMS)) assert.ok(DECOR[k], `${k} has no look of its own`);
});

test('every outfit and weapon can be got, and does what it says', async () => {
  const { mend } = await game();
  const lying = Object.values(ROOMS).flatMap((R) => (R.finds ?? []).map((f) => f.of).filter(Boolean)), sold = Object.values(SHOPS).flatMap((q) => q.goods);
  for (const [k, q] of [...Object.entries(FITS), ...Object.entries(ARMS), ...Object.entries(BITS)]) { assert.ok(q.name && q.how, k); const at = { start: true, shop: sold.includes(k) && q.price > 0 && STOCK[k], unlock: !!EARNED[k], find: lying.includes(k) || !!EARNED[k], drop: MADE[k]?.cls === q.cls }[q.from]; assert.ok(at, `nowhere to get ${k}`); }
  for (const cls of Object.keys(CALLINGS)) { const mine = Object.values(ARMS).filter((q) => q.cls === cls), kinds = new Set(PATHS[cls].attacks.map(kindOf)); assert.ok(mine.length >= 9); assert.equal(mine.filter((q) => q.from === 'start').length, kinds.size); for (const k of kinds) assert.ok(mine.filter((q) => q.kind === k).length >= 7, k); assert.ok(SHOPS.smith.goods.some((k) => ARMS[k]?.cls === cls), `${cls} can buy something in Highcrown`); }
  for (const A of Object.values(ARMS)) { if (A.fx) assert.ok(STATUS[A.fx[0]]); const Z = ARMS[plainOf(A.kind)], r = perSecond(A) / perSecond(Z); assert.ok(r > .85 && r < 1.35, A.name); }
  for (const q of Object.values(FITS)) for (const k of ['wear', 'top', 'trim']) assert.ok(q[k] && COVERS.includes(k));
  const s = mend({ v: 1, cls: 'mage', arms: ['reed', 'knife', 'nope', 'reed', 5], arm: 'knife', fits: ['norman', '__proto__'], look: { outfit: 'constructor' } }); assert.deepEqual(s.arms, ['reed', 'knife']); assert.equal(armed(s), 'staff1', 'not a mage thing'); s.arm = 'reed'; assert.equal(armed(s), 'reed'); assert.deepEqual(armoury(s), ['staff1', 'reed']); const both = { ...freshSave, cls: 'reaver', arms: ['bog'], arm: 'bog', pick: { attack: 'longsword' } }; assert.equal(kindOf(loadout(both).attack), 'bow', 'you attack with what is in your hand'); both.arm = null; assert.equal(loadout(both).attack, 'longsword'); assert.equal(closet(s).length, 10); assert.equal(s.look.outfit, null);
  assert.deepEqual(earn(s, ['rootholm'], { jobs: 20 }).sort(), ['greenleaf', 'guildmail', 'longview', 'noticeboard', 'rootwood', 'wayfarer']); assert.deepEqual(earn(s, ['rootholm'], { jobs: 21 }), []);
});
test('every outfit does something for you, and says so', async () => {
  const { FITS, SPEC, specOf } = await import('../src/games/stickfront/wares.js'), { gifts } = await import('../src/games/stickfront/brawl.js'); assert.deepEqual(Object.keys(SPEC).sort(), Object.keys(FITS).sort());
  for (const k of Object.keys(FITS)) { const who = FITS[k].cls ?? 'seer', bare = gifts({ cls: who, look: {} }), g = gifts({ cls: who, look: { outfit: k } }), n = Object.keys(SPEC[k][1]).length; assert.equal(specOf(k).length, n, k); assert.ok(specOf(k).every(([, , d]) => d === 1), k); assert.equal(Object.keys(g).filter((q) => g[q] !== bare[q]).length, n, k); }
  assert.ok(specOf('norman', 'norman').every(([, , d]) => d === 0));
});
test('hats, chest and back pieces do what they say, and only while you can see them', async () => {
  const { mend } = await import('../src/games/stickfront/adventure.js');
  const { gifts } = await import('../src/games/stickfront/brawl.js'), { PLACES, pieces, specOf } = await import('../src/games/stickfront/wares.js'), all = Object.keys(BITS), field = { Hat: 'hat', Chest: 'chest', Back: 'back', Shield: 'shield' };
  const get = (look, hats = all, cls = 'lampbearer') => gifts({ cls, look, hats }), bare = get({}), diff = (g) => Object.keys(g).filter((q) => g[q] !== bare[q]).sort();
  for (const slot of PLACES) assert.ok(pieces({ hats: all }, slot).length >= 8, slot);
  for (const [k, B] of Object.entries(BITS)) { assert.ok(!FITS[k] && !ARMS[k], k); if (B.slot === 'Shield') assert.ok(B.fx.block > 70 && B.fx.block < 100 && B.fx.def > 4, k); else assert.equal(Object.keys(B.fx).length, k === 'straw' ? 12 : B.slot === 'Chest' ? 2 : k === 'satchel' ? 0 : 1, k); assert.equal(specOf(k).length, Object.keys(B.fx).length, k); assert.ok(specOf(k).every(([n, , d]) => d === 1 || (B.slot === 'Shield' && n === 'Grip')), k); { const who = B.cls ?? 'lampbearer', was = get({}, all, who), g = get({ [field[B.slot]]: k }, all, who); assert.deepEqual(Object.keys(g).filter((q) => g[q] !== was[q]).sort(), Object.keys(B.fx).sort(), k); } assert.deepEqual(diff(get({ [field[B.slot]]: k }, [])), [], `${k} is not yours`); for (const q of Object.keys(B.parts)) assert.ok([...COVERS, 'hat', 'hatCol', 'back', 'backCol', 'shield', 'col'].includes(q), q); }
  assert.equal(get({ outfit: 'yard', chest: 'breast', back: 'pack' }).hp, bare.hp, 'an outfit covers them'); assert.equal(get({ outfit: 'yard', hat: 'horned' }).hp, bare.hp + 7, 'but not your hat'); assert.equal(get({ outfit: 'longship', hat: 'own' }).hp, bare.hp + 8 + 4);
  assert.deepEqual(get({ shield: 'ringboard' }, all, 'seer'), get({}, all, 'seer'), 'mages hold up light'); assert.equal(get({ outfit: 'yard', shield: 'ringboard' }).hp, bare.hp + 7, 'an outfit leaves your shield alone');
  const old = mend({ v: 1, hats: ['cape', 'helm', 'nope', 'helm'], look: { outfit: null, hat: 'helm', cape: true } }); assert.deepEqual(old.hats, ['satchel', 'cape', 'helm']); assert.equal(old.look.back, 'cape', 'a cape from an older save goes on your back'); assert.equal(old.look.hat, 'helm');
  const odd = mend({ v: 1, hats: ['pack'], look: { chest: 'pack', back: 'breast' } }); assert.equal(odd.look.chest, null); assert.equal(odd.look.back, 'satchel');
});
test('no two things in the game share a name by accident', async () => {
  // it happened twice: the coin counter took the name of what finishes a job, and one number took the name of what the map asks
  const { readFileSync } = await import('node:fs'), src = readFileSync(new URL('../src/games/stickfront/adventure.js', import.meta.url), 'utf8'), names = [...src.matchAll(/^  (?:async )?function (\w+)/gm)].map((m) => m[1]); assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), []);
  const top = [...src.matchAll(/^(?:export )?(?:const|function) (\w+)/gm)].map((m) => m[1]), inner = [...src.matchAll(/^  (?:const|let|function) (.*)$/gm)].flatMap((m) => [...m[1].split('=>')[0].matchAll(/(?:^|, )(\w+)(?= = |\(|$)/g)].map((q) => q[1])); assert.deepEqual(inner.filter((n) => top.includes(n)), []);
  // and three times more with things that come from another file
  const brought = new Set([...src.matchAll(/^import \{([^}]*)\} from/gm)].flatMap((m) => m[1].split(',').map((n) => n.trim().split(' as ').at(-1)))), own = src.split('\n').filter((l) => /^  (const|let) /.test(l)).flatMap((l) => { const out = [], t = l.trim().replace(/^(const|let) /, ''); let deep = 0, quote = '', word = '', start = true; for (let i = 0; i < t.length; i++) { const c = t[i]; if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; continue; } if ('\'"`'.includes(c)) { quote = c; continue; } if ('([{'.includes(c)) deep++; else if (')]}'.includes(c)) deep--; else if (c === ';' && !deep) break; else if (c === ',' && !deep) { start = true; word = ''; continue; } if (start) { if (/[\w$]/.test(c)) word += c; else if (word) { out.push(word); start = false; } } } return out; });
  assert.ok(own.length > 150 && brought.size > 60); assert.deepEqual([...own, ...names].filter((n) => brought.has(n)), []);
});
test('a step that happens at the job board leaves the board alone', () => {
  for (const w of Object.values(WORLD)) for (const q of w.quest) if (q.at && !q.talk) assert.ok(q.wait || q.enter, `${q.goal}: nothing to say, and no other way on`);
});
test('people notice every outfit, and the harder ones are earned', () => {
  assert.deepEqual(Object.keys(REMARKS).sort(), Object.keys(FITS).sort()); for (const l of Object.values(REMARKS)) assert.ok(l.length && l.every((q) => q.length < 90));
  const s = { own: {}, fits: [], arms: [], seen: { crowsrest: 1, halfpenny: 1, pigeonrock: 1, frostlight: 1 }, awards: Object.fromEntries(Array.from({ length: 19 }, (_, i) => [i, 1])) }; assert.deepEqual(earn(s, [], { jobs: 0 }), []); s.seen.glass = s.awards.last = 1; assert.deepEqual(earn(s, [], { jobs: 0 }).sort(), ['buttons', 'crumbs']);
});
test('a weapon changes the attack, and leaves its mark', () => {
  const S = SKILLS.longsword; assert.equal(wield(S, 'sword1'), S); assert.equal(wield(S, 'knife').dmg, 10); assert.ok(wield(S, 'harpoon').reach > S.reach); assert.equal(wield(SKILLS.spear, 'knife').held, 'sword');
  const one = (arm, cls, look, seed = 3) => { const { b, run } = bout({ arm, rng: seeded(seed) }, cls, [{ name: 'B', hp: 300, kind: 'grunt', at: 247 }, { name: 'C', hp: 300, kind: 'grunt', at: 249 }]); let seen = false; run(200, () => { b.me.hp = 100; b.press('attack'); seen ||= look(b); }); assert.ok(seen, arm); return b; };
  one('kettle', 'seer', (b) => b.foes[0].burn > 0); one('reed', 'seer', (b) => b.foes[0].slow > 0); one('bog', 'reaver', (b) => b.foes[0].poison > 0); one('icicle', 'reaver', (b) => b.foes.some((f) => f.frozen > 0), 4); one('gong', 'lampbearer', (b) => b.foes.some((f) => f.dizzy > 0)); one('jar', 'seer', (b) => b.foes[1].hp < b.foes[1].maxHp);
  const { b } = bout({ arm: 'icicle' }, 'reaver', [{ name: 'B', hp: 300, kind: 'brute', boss: 1, at: 247 }]), q = b.foes[0]; b.proc(q, ['freeze', 1, 1.2], 5); assert.equal(q.frozen, .6); q.frozen = 0; b.proc(q, ['freeze', 1, 1.2], 5); assert.equal(q.frozen, 0, 'a boss cannot be kept frozen');
});

test('the line under the title only jokes about parts you have played, and changes', async () => {
  const { TAGLINES, tagline } = await import('../src/games/stickfront/quest.js'), at = (step, medals = {}) => ({ made: true, got: {}, medals, step });
  assert.equal(tagline({ ...at({}), made: false }), 'The ground is falling!');
  const seen = (s) => new Set(Array.from({ length: 1500 }, () => tagline(s))), first = seen(at({ practice: 0, highcrown: 0 })), all = seen(at({ practice: 8, highcrown: 12, rootholm: 9, sunspire: 8, lostisle: 9, emberfell: 9 }, { emberfell: 1 }));
  assert.deepEqual([...first].sort(), [...TAGLINES[0][1]].sort()); assert.equal(all.size, TAGLINES.flatMap((t) => t[1]).length);
  for (let i = 0; i < 200; i++) assert.notEqual(tagline(at({ highcrown: 0 }), 'Mind the edge!'), 'Mind the edge!');
});
test('the water under Highcrown is faster than you are, and the wheel says which way it goes', () => {
  const isle = WORLD.highcrown.build({}), { land } = isle; for (const east of [true, false]) {
    isle.wheel.turn(east); const y = footing(land, { c: 170, r: 47 }), sim = new Sim({ land, roam: true, crates: false, teams: [{ faction: 'vanguard', fighters: [{ name: 'A', x: mid(170), y }] }, { faction: 'tide', fighters: [] }] }), u = sim.units[0]; let up = y;
    for (let t = 0; t < 400; t++) { sim.command(0, { c: 'move', mx: u.x < 197 * 20 && u.x > 135 * 20 ? (east ? -1 : 1) : 0, run: true }); sim.step(); up = Math.min(up, u.y); } assert.ok(east ? u.x > 194 * 20 : u.x < 136 * 20, `${east}: ${u.x / 20}`); assert.ok(east ? up < land.top(37) : up > land.top(46), 'the steam');
  }
});

test('the quest you picked is kept, and nonsense is not', async () => {
  const { fresh, mend } = await game();
  assert.equal(mend({ ...fresh(), track: 'book' }).track, 'book');
  assert.equal(mend({ ...fresh(), track: 'rootholm' }).track, 'rootholm');
  for (const track of ['toString', 'nowhere', 7, {}]) assert.equal(mend({ ...fresh(), track }).track, null);
});

test('washing and flags hang from poles that stand on the ground, and no two pictures fight for the same place', async () => {
  const { WORLD } = await import('../src/games/stickfront/quest.js'), { apart } = await import('../src/games/stickfront/world/paper.js');
  for (const [k, w] of Object.entries(WORLD)) {
    const isle = w.build({});
    for (const p of isle.pics) if (p.name === 'washing' || p.name === 'bunting') { assert.ok(p.o.h > 1, `${k}: ${p.name} at ${p.c} has no poles`); assert.equal(p.up, 0); assert.equal(p.r, isle.top[Math.round(p.c)], `${k}: ${p.name} at ${p.c} is off the ground`); }
    const flat = apart(isle.pics).filter((p) => p.cell == null), wide = (p) => (p.o?.w ?? 6) / 2;
    for (const [i, p] of flat.entries()) for (const q of flat.slice(0, i)) assert.ok(Math.abs(p.z - q.z) > .005 || Math.abs(p.c - q.c) / 2 >= wide(p) + wide(q), `${k}: ${p.name} at ${p.c} and ${q.name} at ${q.c}`);
  }
});

test('you arrive by falling, getting up and jumping twice, and only then choose who you are', async () => {
  const { DOWN, HOP, LAND, READY, STAND, TWICE, UP, arriving, give, leaving } = await import('../src/games/stickfront/arrive.js');
  assert.ok([LAND, UP, STAND, HOP, TWICE, DOWN, READY].every((t, i, l) => !i || t > l[i - 1])); assert.ok(arriving(0).up > 15); assert.equal(arriving(LAND).pose, 'lie'); assert.equal(arriving(STAND).up, 0);
  for (const t of [HOP, TWICE, DOWN]) assert.ok(Math.abs(arriving(t - .001).up - arriving(t).up) < .06, `no jolt at ${t}`);
  const top = (a, b) => { let m = 0; for (let t = a; t < b; t += .01) m = Math.max(m, arriving(t).up); return m; }; assert.ok(top(TWICE, DOWN) > top(HOP, TWICE) + 1); assert.equal(arriving(99).up, 0);
  assert.ok(Math.abs(give(2.4)) < .01); assert.ok(leaving(.5).up > .5 && leaving(1.5).up < -3);
});

test('the job board always has work you can take, and seals what is above your rank', async () => {
  const { fresh } = await import('../src/games/stickfront/adventure.js'), { SKETCH } = await import('../src/games/stickfront/world/board.js'), all = Object.fromEntries(Object.keys(MASTERS).map((k) => [k, 1]));
  for (const [k, j] of Object.entries(JOBS)) { assert.ok(SKETCH[k], `${k} has a drawing`); assert.ok(HANDIN[k], k); assert.ok(!j.rank || RANKS[j.rank], k); }
  for (const isle of Object.keys(MASTERS)) { assert.equal(BILLS[isle].length, 2); for (const seen of [{ highcrown: 1 }, all]) for (const n of [0, 3, 7, 12, 20, 32]) { const s = { ...fresh(), isle, seen, jobs: { first: 1, pie: n } }; s.step.highcrown = 7; const p = posted(s); assert.ok(p.open.length >= (seen === all ? 5 : 2), `${isle} ${n}`); assert.ok(p.open.every((k) => (JOBS[k].rank ?? 0) <= rank(s))); assert.ok(p.shut.every((k) => JOBS[k].rank > rank(s))); if (seen === all) assert.equal(p.shut.length > 0, rank(s) < 3); } }
  const s = { ...fresh(), isle: 'highcrown', seen: { highcrown: 1 }, jobs: {}, job: { id: 'goats', got: [] } }; s.step.highcrown = 3; assert.ok(posted(s).open.includes('syvern') && !posted(s).open.includes('goats'), 'the one you have is not up for grabs');
});
test('brass birds mostly bring things, hardly ever coins, and half an hour of them is never a fortune', async () => {
  const { REST, carries, first, many, mendBirds, rest } = await import('../src/games/stickfront/birds.js'), rng = seeded(7), n = { item: 0, coins: 0, heart: 0 }; let worst = 0, visits = 0;
  for (let run = 0; run < 400; run++) { let coins = 0; for (let t = 0; t < 1800; t += rest(rng) / 1000) { const g = carries({ hearts: 1 }, rng); n[g.kind]++; visits++; if (g.kind === 'coins') coins += g.n; if (g.kind === 'item') assert.ok(GOODS[g.k] || ['iron', 'cloth', 'dust'].includes(g.k)); } worst = Math.max(worst, coins); }
  assert.ok(n.item > visits * .75 && n.coins < visits * .15 && n.heart < visits * .1 && n.heart > 0, JSON.stringify(n)); assert.ok(worst < 30, `${worst} coins in half an hour`);
  for (let i = 0; i < 200; i++) assert.notEqual(carries({ hearts: HEARTS }, rng).kind, 'heart'); assert.equal(many({ birds: 0 }), 2); for (let i = 0; i < 50; i++) assert.ok(many({ birds: 4 }, rng) <= 3);
  const waits = Array.from({ length: 2000 }, () => rest(rng) / 60000).sort((p, q) => p - q), at = (q) => waits[Math.floor(q * 2000)]; assert.ok(waits[0] >= 5 && waits[1999] <= 25 && at(.5) > 8 && at(.5) < 14 && at(.9) - at(.1) > 10, 'rare, and hard to guess'); for (let i = 0; i < 50; i++) assert.ok(first(rng) >= 120000 && first(rng) <= 300000);
  const f = { flock: 1e15 }; mendBirds(f, 1000); assert.ok(f.flock <= 1000 + REST[1] * 1000);
});

test('everybody can walk their day: on foot, in time, and to places that exist', () => {
  const inn = Object.fromEntries(Object.entries(ROOMS).flatMap(([k, R]) => (R.people ?? []).map(([id]) => [id, k]))), poses = ['idle', 'proud', 'kneel', 'sit', 'cheer', 'point', 'hold', 'aim', 'sad', 'wave'];
  for (const [isle, folk] of Object.entries(DAYS)) {
    const w = WORLD[isle], I = w.build(w.state?.(state({ highcrown: 5, rootholm: 5 })) ?? {}), L = I.land, street = (c) => L.floorAt(mid(Math.floor(c)), L.top(I.top[Math.floor(c)]) - 4);
    for (const [id, D] of Object.entries(folk)) {
      const p = w.people.find((q) => q.id === id), who = `${isle} ${id}`; assert.ok(p, who); assert.ok(!p.shop, `${who} keeps a shop, and has to be there`);
      const home = D.door ?? (inn[id] ? ROOMS[inn[id]].c : col(p, state({ highcrown: 5 }))), at = (where) => { if (where === 'home') return home; if (typeof where === 'number') return where; const [, k, x] = where.match(/^(\w+) ([\d.]+)$/); assert.equal(ROOMS[k]?.isle, isle, `${who}: ${where}`); assert.ok(ROOMS[k].r == null && +x < ROOMS[k].w, `${who}: ${where}`); return ROOMS[k].c; };
      assert.equal(D.stops[0][0], 0, who); D.stops.forEach(([t, where, pose, more], i) => {
        const from = at(D.stops.at(i - 1)[1]), to = at(where), next = D.stops[i + 1]?.[0] ?? DAY, secs = Math.abs(to - from) * 20 / ((D.v ?? PACE) * 40), there = `${who} at ${t}`;
        assert.ok(next > t, there); assert.ok(secs < next - t - 8, `${there}: ${Math.round(secs)} s to walk it, and ${next - t} to do it in`); assert.ok(pose == null || poses.includes(pose), `${there}: ${pose}`);
        for (let c = Math.min(from, to); c < Math.max(from, to); c++) { const y = street(c), y2 = street(c + 1); assert.ok(y != null && y2 != null && Math.abs(y - y2) <= 40, `${there}: no way through at ${c}`); }
        if (more?.talk) { const K = TALKS[more.talk]; assert.ok(K.with.includes(id), there); assert.ok(K.at > t + secs && K.at < next, `${there}: not there when ${more.talk} starts`); for (const q of K.with) { const n = stopAt(isle, q, K.at), c = n ? at.call(null, n.where === 'home' ? 'home' : n.where) : null; assert.ok(w.people.some((o) => o.id === q), `${there}: ${q}`); if (n && n.where !== 'home') assert.ok(Math.abs(c - to) < 11, `${more.talk}: ${q} is somewhere else`); } }
      });
    }
  }
  for (const [k, K] of Object.entries(TALKS)) for (const [id] of K.say) assert.ok(K.with.includes(id), k);
});
test('conversations: something to ask, a way out, and they remember', () => {
  const all = new Set(Object.values(WORLD).flatMap((w) => w.people.map((p) => p.id))), fits = (t, n, k) => assert.ok(t.length <= n, `${k}: too long: ${t}`);
  for (const [k, c] of Object.entries(CHATS)) {
    assert.ok(all.has(k), k); assert.ok(c.ask.length >= 2 && c.busy && c.again.length, k); for (const q of c.ask) { fits(q.q, 60, k); if (q.note) assert.ok(OLD[q.note], k); speakers(q.a.map((x) => (Array.isArray(x) ? x : ['', x]))); }
    if (c.yours) { assert.deepEqual(c.yours.say.map((x) => x[1]), ['warm', 'joke', 'hush'], k); for (const h of ['warm', 'joke', 'hush']) assert.ok(c.then[h], k); }
    const s = state({}); s.chats = {}; assert.equal(chatWith(k, s).left.length, c.ask.length); s.chats[k] = { had: c.ask.map((_, i) => i), how: null }; assert.equal(chatWith(k, s).left.length, 0);
  }
  for (const k of SHY) assert.ok(all.has(k), k); assert.equal(new Set(NOTICE.map((n) => n.k)).size, NOTICE.length);
  for (const k of Object.keys(OLD)) assert.ok(OLD[k] && Object.values(CHATS).some((c) => c.ask.some((q) => q.note === k)), `nobody tells you about ${k}`);
});

test('every skill has something to show on its card', async () => {
  const { readFileSync: read } = await import('node:fs'), src = read(new URL('../src/games/stickfront/rehearse.js', import.meta.url), 'utf8'), body = src.slice(src.indexOf('const every ='), src.indexOf('/** The yard behind')).replace('export function plan', 'function plan'), R = await import('../src/games/stickfront/brawl.js');
  const plan = new Function('SKILLS', 'PASSIVES', `${body}; return plan;`)(R.SKILLS, R.PASSIVES);
  for (const [cls, T] of Object.entries(R.TREES)) for (const k of ['knack', ...Object.values(R.PATHS[cls]).flat(), ...R.SHARED, ...R.SHARED_PASSIVES, ...R.GIFT.map((q) => q[0]).filter((q) => R.SKILLS[q] ?? R.PASSIVES[q])]) { const P = plan(cls, k, T.attacks[0]); assert.ok(P && P.secs > 1 && P.secs < 9 && Array.isArray(P.at), `${cls} ${k}`); assert.ok((P.go ?? P.keys ?? (P.mad ? [1] : [])).length, `${cls} ${k} does something`); }
});
test('a rope arrow brings them all the way over', async () => {
  const { Brawl } = await import('../src/games/stickfront/brawl.js'), { Land } = await import('../src/games/stickfront/land.js'), { Sim } = await import('../src/games/stickfront/sim.js'), land = new Land({ cols: 100, rows: 24, y0: 200 }); for (let c = 0; c < 100; c++) for (let r = 20; r < 24; r++) land.set(c, r, 1);
  for (const [cls, one] of [['longbow', 'rope'], ['skybolt', 'gravity']]) { const sim = new Sim({ land, roam: true, crates: false, teams: [{ faction: 'vanguard', fighters: [{ name: 'a', x: 1000, y: 600 }] }, { faction: 'tide', fighters: [] }] }), u = sim.units[0], b = new Brawl({ land, hero: u, loads: { attack: cls, one }, foes: [{ name: 'f', hp: 90, x: 1200, y: 600, kind: 'grunt' }] }), f = b.foes[0]; let near = 999; f.F = { ...f.F, walk: 0 }; for (let i = 0; i < 24; i++) { f.rest = 9; f.act = null; sim.command(0, { c: 'move', mx: 0 }); sim.step(); if (i === 2) b.press('one'); b.step(0); near = Math.min(near, Math.abs(f.u.x - u.x)); } assert.ok(near < 60 && near > 5, `${one} ${near}`); assert.ok(Math.abs(f.u.x - u.x) < 90, `${one} stays`); }
});

test('a flip every so often, never on a count you could learn', async () => {
  const { tricks, FLIPS } = await import('../src/games/stickfront/tricks.js'); let n = 99; const go = tricks(() => (n = (n * 16807) % 2147483647) / 2147483647), gaps = [], did = []; let since = 0;
  for (let i = 0; i < 6000; i++) { since++; const f = go(); if (f) { assert.ok(FLIPS.includes(f)); gaps.push(since); did.push(f); since = 0; } }
  assert.deepEqual([...new Set(gaps)].sort(), [3, 4, 5, 6, 7, 8, 9]); assert.equal(new Set(did).size, FLIPS.length); assert.ok(did.every((f, i) => f !== did[i - 1])); assert.ok(gaps.filter((g, i) => g === gaps[i - 1]).length < gaps.length * .06);
  const { Figure } = await import('../src/games/stickfront/world/figures.js'); for (const f of FLIPS) { const b = new Figure(), o = (step, air = true) => ({ trick: f, step, air, vy: 200, speed: 0, pose: 'idle', time: step }); let most = 0; for (let t = 0; t < .6; t += 1 / 60) { b.move(1 / 60, o(t), null, .02); most = Math.max(most, Math.abs(b.spin), b.twirl != null ? 6 : 0); } assert.ok(most > 5.9, `${f} doesn't go over`); assert.ok(Math.abs(b.spin) < .05 && b.twirl == null, `${f} doesn't end the right way up`);
    const c = new Figure(); for (let t = 0; t < .3; t += 1 / 60) c.move(1 / 60, o(t), null, .02); c.move(1 / 60, o(.3, false), null, .02); assert.ok(Math.abs(c.spin) < 3.15); } // landing half way round comes up the short way
});
test('ships only fly where there is sky to see them in', async () => {
  const { readFileSync: read } = await import('node:fs'), src = read(new URL('../src/games/stickfront/world/paper.js', import.meta.url), 'utf8'); assert.ok(/ships = isle\.canopy \? \[\]/.test(src) && !/airship\(/.test(src)); const { rootholm } = await import('../src/games/stickfront/isles.js'); assert.equal(rootholm().canopy, true);
});
test('nothing you can walk into hides its own mark', async () => {
  const { readFileSync: read } = await import('node:fs'), src = read(new URL('../src/games/stickfront/adventure.js', import.meta.url), 'utf8'), z = +src.match(/const mark = .*?\{ z: (-?[\d.]+), s:/)[1], { ROOMS } = await import('../src/games/stickfront/rooms.js'), { WORLD } = await import('../src/games/stickfront/quest.js'); let n = 0;
  for (const [k, w] of Object.entries(WORLD)) { const isle = w.build({ own: {}, got: {}, step: {}, seen: {} }); for (const [id, r] of Object.entries(ROOMS)) if (r.isle === k && !r.from) for (const p of isle.pics) if (Math.abs(p.c - r.c) < 4 && p.z < -.6) { n++; assert.ok(p.z < z, `${id} on ${k}: ${p.name}`); } } assert.ok(n > 50 && z > 0); // whatever people walk in front of, the mark is in front of too
});
test('muscle runs on stamina, light runs on life energy, and Lampbearers have both', async () => {
  const { BREATH, PATHS, TREES, ofLight, spell, sweat } = await import('../src/games/stickfront/brawl.js'), land = WORLD.highcrown.build({}).land, y = footing(land, { c: 245 }), make = (cls, attack, at = 3) => { const sim = new Sim({ land, roam: true, crates: false, teams: [{ faction: 'vanguard', fighters: [{ name: 'A', cls, x: mid(245), y }] }, { faction: 'tide', fighters: [] }] }); sim.units[0].ground = true; return new Brawl({ land, hero: sim.units[0], loads: { attack }, foes: [{ name: 'B', hp: 900, kind: 'grunt', x: mid(245 + at), y }], rng: seeded(3) }); };
  for (const [cls, T] of Object.entries(TREES)) for (const k of PATHS[cls].attacks) { const light = cls === 'seer' || (cls === 'lampbearer' && k !== 'warhammer'); assert.equal(ofLight(SKILLS[k]), light, k); assert.equal(sweat(SKILLS[k]) === 0, light, k); assert.equal(spell(SKILLS[k]) > 0, light, k); assert.equal(make(cls, k).me.ward, light ? 'ward' : 'brace', k); }
  const hit = (b) => { b.me.cool.attack = 0; b.press('attack'); return b; }; let b = hit(make('reaver', 'longsword')); assert.ok(b.breath.left < .98 && b.breath.left > .9 && b.me.force >= 25); b = make('seer', 'skybolt', 40); const full = b.me.force; hit(b); assert.equal(b.breath.left, 1); assert.equal(b.me.force, full - spell(SKILLS.skybolt), 'a small spell costs a little life energy'); b.me.force = .5; assert.ok(hit(b) && b.shots.length === 2, 'and still goes off with none left'); assert.ok(b.me.force === .5 && b.shots[1].dmg < b.shots[0].dmg * .8, 'but weaker');
  b = make('reaver', 'longsword', 1); let n = 0; while (!b.breath.out && n < 90) { hit(b); n++; } assert.ok(n >= 20 && n <= 60, `${n} swings`); const hp = b.foes[0].hp; b.chain = 0; b.foes[0].safe = 0; b.g.crit = 0; hit(b); const weak = hp - b.foes[0].hp; b.breath.out = false; b.breath.left = 1; b.chain = 0; b.foes[0].safe = 0; const hp2 = b.foes[0].hp; hit(b); assert.ok(weak < hp2 - b.foes[0].hp, 'a tired swing still lands, but softer');
  b = make('seer', 'skybolt'); b.want = 1; assert.ok(b.press('dodge')); assert.ok(Math.abs(b.breath.left - (1 - BREATH.dodge)) < 1e-9); b.me.roll = null; b.me.cool.dodge = 0; b.breath.out = true; assert.ok(!b.press('dodge')); b.foes = []; b.breath.left = 0; b.breath.rest = 0; n = 0; while (b.breath.out && n < 999) { b.step(0); n++; } assert.ok(n * .05 > 1 && n * .05 < 3, 'out of breath for a moment'); while (b.breath.left < 1 && n < 999) { b.step(0); n++; } assert.ok(n * .05 > 4.5 && n * .05 < 8, `${n * .05} seconds to fill`);
});
test('the painted night runs on without a jump from one part to the next', async () => {
  const { BEATS, eyeAt, fallen } = await import('../src/games/stickfront/beats.js'); BEATS.forEach(([a, b], i) => { assert.ok(b > a && b - a < 6); if (i) assert.equal(a, BEATS[i - 1][1]); });
  for (let t = 0; t < BEATS.at(-1)[1]; t += .05) { const a = eyeAt(t), b = eyeAt(t + .05); assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 22, `the camera at ${t.toFixed(2)}`); assert.ok(Math.abs(fallen(t + .05) - fallen(t)) < 22, `the fall at ${t.toFixed(2)}`); }
  assert.deepEqual(NIGHT.filter((d) => Array.isArray(d.film)).map((d) => d.film), BEATS); assert.ok(NIGHT.some((d) => d.film === null), 'it gets put away');
});

test('everything is out of 100, and each level you pick what grows', async () => {
  const { fresh, mend } = await game();
  const { BASE, RATINGS, derive, grown, mendPicks, owed, picksFor } = await import('../src/games/stickfront/stats.js'), { vital } = await import('../src/games/stickfront/brawl.js'), { BITS, SPEC } = await import('../src/games/stickfront/wares.js'), { BOOSTS } = await import('../src/games/stickfront/quest.js');
  assert.deepEqual(Object.keys(BOOSTS), Object.keys(BASE)); assert.equal(BASE.health, 50); assert.deepEqual([BASE.force, BASE.stamina, BASE.strength], [30, 30, 30]);
  for (const k in BASE) { assert.equal(grown(k), BASE[k]); assert.ok(grown(k, 1) > BASE[k]); assert.equal(grown(k, 99), 100); assert.equal(grown(k, picksFor(k)), 100); assert.ok(grown(k, picksFor(k) - 1) < 100); }
  const s = { ...fresh(), look: {}, cls: 'reaver', own: { gauntlet: 1 }, gear: { forge: 1, armour: 1 }, boosts: { health: 2 } }; assert.equal(vital(s, 'health'), 61 + 8); assert.equal(vital(s, 'strength'), 30 + 5 + 3); assert.equal(vital({ ...s, boosts: { health: 99 } }, 'health'), 100, 'never over');
  const top = derive({ def: 900, block: 900, heal: 900, speed: 900, luck: 900, nimble: 900, grip: 900, coins: 900 }); assert.deepEqual([top.take, top.stop, top.mend, top.rate, top.crit, top.dodge, top.brace, top.purse], [.5, 1, 2, .5, .5, .5, .5, 2]); const none = derive({}); assert.deepEqual([none.take, none.stop, none.mend, none.rate, none.crit, none.float], [1, .7, 1, 1, 0, 1]);
  for (const [k, fx] of [...Object.entries(SPEC).map(([k, v]) => [k, v[1]]), ...Object.entries(BITS).map(([k, b]) => [k, b.fx])]) for (const [q, n] of Object.entries(fx)) assert.ok((q in RATINGS || ['hp', 'force', 'strength', 'stamina', 'either', 'rest', 'drink'].includes(q)) && Math.abs(n) <= 100, `${k} ${q}`);
  const old = mend({ ...fresh(), lvl: 9, boosts: { heart: 2, might: 1, feet: 3, wind: 1, mind: 1 } }); assert.deepEqual(old.boosts, { health: 2, stamina: 1, strength: 1 }); assert.equal(owed(old), 4, 'picks for things that are gone come back'); assert.equal(owed(mend(fresh())), 0); assert.deepEqual(mendPicks({ health: 50, strength: -1, nonsense: 4 }), { health: picksFor('health') }); assert.deepEqual(mend(old).boosts, old.boosts);
});

test('every island has a range of levels, and bosses take potions', async () => {
  const { BOSS, foeLevel, par, worth } = await import('../src/games/stickfront/stats.js'); for (const [k, w] of Object.entries(WORLD)) assert.ok(w.levels?.length === 2 && w.levels[0] >= 1 && w.levels[1] > w.levels[0], k);
  assert.deepEqual([1, 4, 9].map((n) => foeLevel([3, 6], n)), [3, 4, 6], 'they match you inside the range'); assert.deepEqual([1, 5, 9].map((n) => foeLevel([3, 6], n, true)), [5, 6, 6]); assert.deepEqual(par(1), { hits: 1, holds: 1 }); for (let n = 1; n < 60; n++) assert.ok(par(n + 1).hits > par(n).hits && par(n + 1).holds > par(n).holds); assert.equal(worth(100, 1), 100); assert.ok(worth(100, 9) > 200);
  const one = (o) => bout({}, 'seer', [{ name: 'A', hp: 100, kind: 'brute', at: 250, ...o }]).b.foes[0], plain = one({}); assert.ok(one({ lvl: 9 }).maxHp > plain.maxHp && one({ lvl: 9 }).hits > 1); assert.equal(one({ boss: 'Big' }).maxHp, Math.round(plain.maxHp * BOSS.hp));
  const B = bout({ prizes: true }, 'seer', [{ name: 'Big', hp: 100, kind: 'brute', at: 250, boss: 'Big' }]), q = B.b.foes[0]; B.b.hurt(q, q.maxHp * .45); assert.equal(q.rage, 1); B.b.hurt(q, q.maxHp * .3); assert.equal(q.rage, 2, 'nothing left to lose'); assert.equal(B.b.events.filter((e) => e[0] === 'rage').length, 2); assert.equal(B.b.loot.filter((c) => c.kind === 'food').length, 2);
  B.b.me.hp = 10; B.b.drink('health'); assert.equal(B.b.me.hp, 35, 'half your health'); assert.ok(B.b.sip > 0);
  const won = { fight: [0, 0, 0], boss: [0, 0, 0] }; for (const w of Object.values(WORLD)) for (const F of Object.values(w.fights)) { const lvl = w.levels[0] + 1, kind = (typeof F.foes === 'function' ? F.foes({}) : F.foes).some((f) => f[3]?.boss) ? 'boss' : 'fight'; assert.ok(lvlOf(w, F, lvl) >= lvl); for (const cls of Object.keys(CALLINGS)) for (const way of [0, 1, 2]) { won[kind][0]++; [{}, { health: 3, stone: 1 }].forEach((bag, i) => { won[kind][i + 1] += battle(w, F, cls, { seed: way + 1, way, lvl, bag, guard: true, skill: .4 }).over === 0; }); } }
  const share = (k, i) => won[k][i] / won[k][0]; assert.ok(share('fight', 1) >= .95, 'an ordinary fight needs nothing'); assert.ok(share('boss', 1) <= .55, `a boss is hard with empty pockets: ${JSON.stringify(won)}`); assert.ok(share('boss', 2) >= .75, `and fair with full ones: ${JSON.stringify(won)}`);
});

test('every drink does what it says, one boost at a time, and wears off', async () => {
  const { BREWS, POCKET } = await import('../src/games/stickfront/brews.js'), { BASE } = await import('../src/games/stickfront/stats.js'), sold = Object.values(SHOPS).flatMap((S) => S.goods); for (const k of POCKET) assert.ok(GOODS[k]?.kind === 'bag' && GOODS[k].price > 0 && sold.includes(k) && !Object.hasOwn(TREASURES, k) && !Object.hasOwn(STOCK, k), k); for (const [k, S] of Object.entries(SHOPS)) assert.equal(new Set(S.goods).size, S.goods.length, k);
  const make = () => { const b = bout({}, 'reaver', [{ name: 'B', hp: 9000, kind: 'grunt', at: 268 }]).b; b.foes[0].rest = 99; return b; }; let b = make(); const plain = { ...b.g }, power = b.power, dear = b.price({ wait: 20 });
  b.breath.left = 0; b.breath.out = true; b.drink('stamina'); assert.equal(b.breath.left, 1); assert.ok(!b.breath.out && !b.brew, 'stamina is not a boost');
  b.drink('ox'); assert.ok(Math.abs(b.power - power - BREWS.ox.up.strength / BASE.strength) < 1e-9); b.drink('chew'); assert.equal(b.power, power, 'the new one takes the old one\'s place'); assert.ok(b.g.take < plain.take); b.drink('clover'); assert.ok(b.g.crit > plain.crit && b.g.take === plain.take); b.drink('drops'); assert.ok(b.g.dodge > plain.dodge); b.drink('melt'); assert.equal(b.price({ wait: 20 }), Math.ceil(dear / 2));
  b.me.cool.one = 9; b.drink('swift'); assert.equal(b.me.cool.one, 0); assert.ok(b.swift > 0); b.drink('eel'); assert.equal(b.swift, 0); b.me.slow = 2; b.me.hug = { by: b.foes[0], t: 2, tick: 1, n: 0, dmg: 1 }; b.step(0); assert.ok(!b.me.slow && !b.me.hug);
  b = make(); b.me.hp = 10; b.drink('honey'); for (let i = 0; i < 20 * BREWS.honey.secs + 4; i++) { b.foes[0].rest = 99; b.step(0); } assert.ok(b.me.hp > 10 + b.me.maxHp * .4 && b.me.hp <= 10 + b.me.maxHp * .5, `${b.me.hp}`); assert.equal(b.brew, null); assert.ok(b.events.some((e) => e[0] === 'boost' && !e[2]), 'it wears off'); assert.deepEqual(b.g, plain);
});

test('a bag holds what it says, and nothing you are given is ever lost', async () => {
  const P = await import('../src/games/stickfront/pack.js'), { fresh, mend } = await game(), { BITS } = await import('../src/games/stickfront/wares.js'), rich = (o) => mend({ ...fresh(), cls: 'reaver', ...o });
  let s = rich({}); assert.equal(P.roomIn(s), 15); assert.equal(P.inBag(s).length, 0); assert.equal(s.look.back, 'satchel'); assert.equal(P.stirred(s), 0);
  const { picksFor } = await import('../src/games/stickfront/stats.js'); let was = 15; for (let n = 1; n <= picksFor('force'); n++) { const r = P.roomIn({ boosts: { force: n } }); assert.ok(r > was, `pick ${n} makes it bigger`); was = r; } assert.equal(was, 50); assert.equal(P.stirred({ boosts: { force: 13 } }), 3);
  s = rich({ own: { wheel: 1, badge: 1, page1: 1, coin1: 1 }, fits: ['raincape', 'longship'], hats: ['satchel', 'pack', 'helm'], arms: ['knife', 'oar'], arm: 'knife', bag: { health: 11 }, parts: { iron: 10, cloth: 11, dust: 0 } });
  assert.deepEqual(P.inBag(s).map((q) => q.k).sort(), ['cloth', 'cloth', 'health', 'health', 'health', 'helm', 'iron', 'oar', 'pack']); // not the knife in your hand, the papers, the outfits or the satchel
  assert.ok(P.inBag({ ...s, cls: 'seer' }).every((q) => q.k !== 'oar'), 'somebody else’s weapon');
  // an old save with too much in it: the spare gear goes home, what you have on stays, and it all adds up
  const all = Object.keys(BITS).filter((k) => k !== 'satchel'), old = { ...fresh(), cls: 'reaver', look: { ...fresh().look, outfit: null, hat: 'helm', chest: 'mail' }, hats: all, arms: ['knife', 'oar', 'harpoon'], bag: { health: 9, stone: 25 }, parts: { iron: 44, cloth: 3, dust: 70 } }; delete old.away; delete old.trunk;
  s = mend(JSON.parse(JSON.stringify(old))); assert.ok(P.inBag(s).length <= 15); assert.equal(s.look.hat, 'helm'); assert.equal(s.look.chest, 'mail'); assert.ok(s.sent > 0); for (const k of all) assert.ok(s.hats.includes(k), k);
  const count = (k) => (s.bag[k] ?? 0) + (s.parts[k] ?? 0) + (s.trunk[k] ?? 0); for (const [k, n] of Object.entries({ health: 9, stone: 25, iron: 44, cloth: 3, dust: 70 })) assert.equal(count(k), n, k); assert.deepEqual(mend(JSON.parse(JSON.stringify(s))), s, 'loading it twice changes nothing');
  // what you're given while it's full goes home, and nothing else moves
  assert.equal(P.inBag(s).length, 15); const full = JSON.stringify(P.inBag(s)); s.bag.honey = 1; assert.deepEqual(P.settle(s, ['honey']), { honey: 1 }); assert.equal(JSON.stringify(P.inBag(s)), full); assert.equal(s.trunk.honey, 1);
  assert.equal(P.fetch(s, 'honey'), false); s.bag.health = 0; assert.equal(P.fetch(s, 'honey'), 1); assert.equal(s.trunk.honey, undefined); assert.equal(P.fits(s, (t) => { t.bag.ox = 99; }), false);
  // the chest fills up, and says so
  s = rich({ got: { room: 1 }, arms: ['oar'], trunk: { iron: 200 } }); assert.equal(P.inChest(s).length, 20); assert.equal(P.stow(s, 'oar'), false); assert.ok(!s.away.oar); s.chest = 1; assert.equal(P.stow(s, 'oar'), true); assert.equal(s.away.oar, 'chest'); assert.ok(!P.inBag(s).some((q) => q.k === 'oar'));
  // rubbish in a save
  s = mend({ ...fresh(), cls: 'reaver', arms: ['oar'], away: { oar: 'moon', satchel: 'chest', nope: 'chest' }, trunk: { iron: -4, health: 'lots', oar: 3 }, chest: 99 }); assert.deepEqual(s.away, { oar: 'chest' }); assert.deepEqual(s.trunk, {}); assert.equal(s.chest, 3);
});

test('every house has a chest, somewhere to show things, and room to grow', async () => {
  const H = await import('../src/games/stickfront/home.js'), P = await import('../src/games/stickfront/pack.js'), { fresh, mend } = await game(), { ARMS } = await import('../src/games/stickfront/wares.js'), { readFileSync: read } = await import('node:fs'), src = read(new URL('../src/games/stickfront/world/room.js', import.meta.url), 'utf8') + read(new URL('../src/games/stickfront/world/furnish.js', import.meta.url), 'utf8'), called = [], a = Object.fromEntries(['chest', 'plans', 'display', 'corner', 'rest', 'wardrobe', 'room'].map((k) => [k, (...q) => called.push([k, ...q])]));
  const s = mend({ ...fresh(), cls: 'reaver', got: { room: 1 }, homes: { rootshome: 1, sunhome: 1, emberhome: 1, skyhome: 1, nowhere: 1 }, hats: ['satchel', 'helm', 'mail', 'roundel', 'cape'], arms: ['oar', 'knife'] }); assert.equal(H.HOMES.length, 5); assert.ok(!s.homes.nowhere); assert.equal(ROOMS.lodge.buy, undefined);
  for (const key of H.HOMES) for (const size of [0, 1, 2]) {
    const on = Object.fromEntries(Array.from({ length: size * 2 + 1 }, (_, i) => [[`f${i}`, 'armchair'], [`w${i}`, 'drawing']]).flat()); s.house[key] = { size, style: null, paint: null, spots: on }; const R = H.homeRoom(key, s, a, () => []), land = roomLand(R); assert.ok(Number.isInteger(R.w * 2), key); assert.equal(R.door, ROOMS[key].door);
    for (const [name, x] of R.set) { assert.ok(x > 0 && x < R.w, `${key} ${name}`); assert.ok(new RegExp(`[ {,]${name}: `).test(src) || name === 'rug', name); } assert.equal(new Set(R.look.map((q) => q[0])).size, R.look.length, key);
    const xs = R.look.map((q) => q[1]).sort((m, n) => m - n); for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] > 1.2, `${key}: ${xs[i - 1]} and ${xs[i]} are on top of each other`); for (const x of xs) assert.ok(land.floorAt((x * 2 + EDGE) * 20) != null);
    called.length = 0; for (const q of R.look) if (/chest|plans|-r\d|-s\d|-c\d/.test(q[0])) q[2](a); assert.equal(called.filter((q) => q[0] === 'chest').length, 1, `${key} has one chest`); assert.equal(called.filter((q) => q[0] === 'display').length, (size + 1) * 2); assert.equal(called.filter((q) => q[0] === 'corner').length, size * 2 + 1);
  }
  assert.equal(H.homeRoom('lodge', { ...s, got: {} }, a, () => []), ROOMS.lodge, 'it is not yours until you read the note'); s.house = {};
  assert.ok(H.goesOn('r0', 'oar', [], ARMS) && H.goesOn('r0', 'roundel', [], ARMS) && !H.goesOn('r0', 'mail', [], ARMS) && !H.goesOn('s0', 'roundel', [], ARMS) && !H.goesOn('s0', 'helm', ['helm'], ARMS) && !H.goesOn('r0', 'oar', ['a', 'b', 'c'], ARMS));
  s.look.outfit = null; s.look.chest = 'mail'; P.show(s, 'mail', 'lodge/s0'); P.show(s, 'oar', 'lodge/r0'); assert.equal(s.look.chest, null); let t = mend(JSON.parse(JSON.stringify(s))); assert.deepEqual(P.shownAt(t, 'lodge/s0'), ['mail']); assert.deepEqual(P.shownAt(t, 'lodge/r0'), ['oar']); assert.ok(!P.inBag(t).some((q) => q.k === 'oar'));
  t = mend({ ...JSON.parse(JSON.stringify(s)), away: { oar: 'emberhome/r2' } }); assert.equal(t.away.oar, 'chest', 'a rack that is not there');
  t = mend({ ...JSON.parse(JSON.stringify(s)), furn: { armchair: 1, sofa: 4 }, house: { lodge: { size: 9, style: 'jet', paint: 'sky', spots: { f0: 'armchair', f4: 'armchair', w0: 'armchair' } } } }); assert.deepEqual(t.house.lodge, { size: 0, style: null, paint: 'sky', spots: { f0: 'armchair' } }); assert.equal(H.spare(t, 'armchair'), 0); assert.deepEqual(t.furn, { armchair: 1 });
});

test('rare furniture turns up now and then, once each, and never in a shop', async () => {
  const H = await import('../src/games/stickfront/home.js'), { fresh, mend } = await game(), { readFileSync: read } = await import('node:fs'), src = read(new URL('../src/games/stickfront/world/room.js', import.meta.url), 'utf8'); assert.equal(H.RARES.length, 10);
  for (const k of H.RARES) { const q = H.thingFor(k); assert.ok(H.RARITY[q.rare], k); assert.ok(!H.known({ seen: {}, step: {} }, q), `${k} is for sale`); assert.ok(new RegExp(`[ {,]${q.set[0]}: `).test(src), k); }
  const s = mend({ ...fresh(), cls: 'reaver' }); assert.equal(H.rummage(s, 'chest', () => .99), null); assert.equal(s.dry, 1); for (let i = 0; i < 400 && H.RARES.some((k) => !s.furn[k]); i++) H.rummage(s, 'boss'); for (const k of H.RARES) assert.equal(s.furn[k], 1); assert.equal(H.rummage(s, 'boss', () => 0), null, 'you have them all');
  let seed = 7; const dice = () => (seed = (seed * 16807) % 2147483647) / 2147483647, got = [0, 0, 0, 0]; for (let i = 0; i < 3000; i++) { const t = { furn: {}, dry: 0 }, k = H.rummage(t, 'boss', dice); if (k) got[H.thingFor(k).rare]++; } assert.ok(got[1] > got[2] && got[2] > got[3] && got[3] > 0, got.join()); assert.deepEqual(mend(JSON.parse(JSON.stringify(s))).furn, s.furn);
});

test('day and night take turns, the clock tells the truth, and the weather suits the island', async () => {
  const H = await import('../src/games/stickfront/hours.js'), { HURRY } = await import('../src/games/stickfront/days.js'), { LIGHT, DARK, WHOLE } = H; assert.ok(LIGHT >= 60 && DARK >= 60); assert.ok(Math.abs(HURRY - LIGHT / DAY) < .01, 'HURRY in days.js should be LIGHT / DAY');
  assert.equal(H.dark(0), false); assert.equal(H.dark(LIGHT + 1), true); assert.equal(H.dark(WHOLE + 1), false); let was = H.lightAt(0).night; for (let t = 1; t < WHOLE * 2; t++) { const L = H.lightAt(t); assert.ok(L.night >= 0 && L.night <= 1 && Math.abs(L.night - was) < .05, `${t}`); was = L.night; } assert.equal(H.lightAt(LIGHT / 2).night, 0); assert.equal(H.lightAt(LIGHT + DARK / 2).night, 1);
  for (const t of [5, LIGHT - 5, LIGHT + 5, WHOLE - 5, WHOLE * 7 + 50]) { assert.ok(H.sunrise(t) > t && !H.dark(H.sunrise(t)) && H.sunrise(t) - t <= WHOLE); assert.ok(H.sunset(t) > t && H.dark(H.sunset(t)) && H.sunset(t) - t <= WHOLE); }
  assert.equal(H.timeWords(0), "six o'clock in the morning"); assert.equal(H.timeWords(LIGHT / 2), "twelve o'clock in the afternoon"); assert.match(H.timeWords(LIGHT + DARK * .96), /^half past five in the morning/);
  for (const [k, w] of Object.entries(H.CLIMATE)) { assert.ok(WORLD[k], k); const sum = w.reduce((n, [, p]) => n + p, 0), N = 4000; assert.ok(sum < .7, k); let wet = 0; for (let i = 1; i <= N; i++) { const q = H.weatherAt(k, i * H.SPELL + H.SPELL / 2); if (q.kind) { wet++; assert.equal(q.much, 1); } assert.equal(H.weatherAt(k, i * H.SPELL).much, 0); } assert.ok(Math.abs(wet / N - sum) < .05, `${k} ${wet / N} ${sum}`); }
  for (const k of Object.keys(H.SHUT)) assert.ok(SHOPS[k], k); for (const k of ['dock', 'guild', 'bazaar', 'ember']) { assert.equal(H.shutAt(k, LIGHT + 9), false); assert.ok(SHOPS[k].goods.some((g) => GOODS[g].kind === 'bag'), k); } assert.ok(SHOPS.guild.goods.every((g) => GOODS[g].kind === 'bag')); assert.ok(Object.values(SHOPS).some((q) => q.goods.includes('watch')));
});

test('every hat you can have has a name to show, and every special has its own way of moving', async () => {
  const { readFileSync: read } = await import('node:fs'); for (const f of ['adventure.js', 'designer.js']) { const src = read(new URL(`../src/games/stickfront/${f}`, import.meta.url), 'utf8'); assert.ok(src.includes('(GOODS[k] ?? BITS[k])?.name') || src.includes('(GOODS[q] ?? BITS[q]).name'), f); }
  for (const [k, b] of Object.entries(BITS)) assert.ok((GOODS[k] ?? b).name && (GOODS[k] ?? b).about, k);
  for (const [cls, T] of Object.entries(TREES)) { const used = new Map(); for (const k of [T.dare, ...T.limbs.flatMap((l) => l.skills)]) { const m = SKILLS[k].move; if (!m) continue; assert.ok(MOVES[m], `${k} ${m}`); assert.ok(!used.has(m) || m === 'gather', `${cls}: ${k} moves like ${used.get(m)}`); used.set(m, k); } }
});

test('what turns up is always for the class you are', async () => {
  assert.equal(SETS.length, 9); assert.equal(Object.keys(MADE).length, 36);
  for (const cls of Object.keys(CALLINGS)) { const s = { cls, fits: [], hats: [], arms: [] }, got = new Set(); let n = 0; for (;;) { const k = gearFor(s, 'deep', TREES[cls].limbs[0].k, Math.random); if (!k) break; assert.ok(++n < 40); assert.equal(MADE[k].cls, cls); assert.ok(!got.has(k), 'never twice'); got.add(k); (ARMS[k] ? s.arms : BITS[k] ? s.hats : s.fits).push(k); } assert.equal(got.size, 12); for (const l of TREES[cls].limbs) assert.equal(SETS.filter((q) => q.cls === cls && q.line === l.k).length, 1);
    for (const k of Object.values(ROOMS).flatMap((R) => (R.finds ?? []).map((f) => f.of)).filter((k) => ARMS[k])) assert.equal(ARMS[leftFor(k, cls)].cls, cls, k); }
  assert.ok(Object.values(GEAR_ODDS).every((n) => n > 0 && n <= 1)); assert.equal(gearFor({ cls: 'seer', fits: [], hats: [], arms: [] }, 'chest', null, () => .9), null);
});
test('everything a spell is drawn with can really be drawn, and every special that lands on somebody has a drawing', async () => {
  const { DRAWN } = await import('../src/games/stickfront/world/arena.js'), { Spells } = await import('../src/games/stickfront/world/spells.js'), many = { bezierCurveTo: 6, quadraticCurveTo: 4, moveTo: 2, lineTo: 2 }, c = new Proxy({}, { get: (o, k) => (k in o ? o[k] : (...a) => { if (many[k]) assert.ok(a.length === many[k] && a.every(Number.isFinite), `${k} ${a}`); return { addColorStop() {} }; }), set: (o, k, v) => { o[k] = v; return true; } });
  for (const [k, [w, h, , paint]] of Object.entries(DRAWN)) { assert.ok(w > 0 && h > 0, k); paint(c); }
  const sp = new Spells(); for (const [k, S] of Object.entries(SKILLS)) if (!S.attack && ['nova', 'strike', 'spend', 'slow'].includes(S.do)) assert.ok(sp.has(S), k);
});
