// The adventure: walking about, talking, missions, shops, world events and sailing. What's in it is data in quest.js.
import { BRANCHES, Brawl, GIFT, PASSIVES, PATHS, SHARED, SHARED_PASSIVES, SKILLS, SLOTS, SPECIALS, TAUGHT, after, cost, gifted, gifts, knows, learnable, loadout, opened } from './brawl.js';
import { createCombat } from './combat.js';
import { CLASSES, FACTIONS } from './data.js';
import { atlas, islandCard } from './atlas.js';
import { classPicker, designer } from './designer.js';
import { GOALS, award, earned } from './goals.js';
import { HEARTS, TAGS, mendLives, perish, strength } from './lives.js';
import { glyph, itemArt } from './icons.js';
import { perch } from './isles.js';
import { BOOSTS, EDGES, FOLK, GOODS, GOSSIP, JOBS, written, RANKS, STANDING, favour, rank, renown, standing, LOOKS, LORE, ALSO, PARTS, PARTS_BAG, PRACTICE, RUMOURS, SHOPS, SIDE, TREASURES, UPGRADES, VOYAGE, WORLD, WORLD_NAME, need, woken } from './quest.js';
import { B, CELL, footing } from './land.js';
import { action, hold, keyFor, prefs, settingsSheet } from './settings.js';
import { Sim, TICK } from './sim.js';
import * as sound from './sound.js';
import { btn, h } from './ui.js';
import { Figure } from './world/figures.js';
import { paperPlace } from './world/paper.js';
import { X, Y } from './world/places.js';
import { roomPlace } from './world/room.js';
import { EDGE, LETTERS, LOFT, PAGES, ROOMS, spotIn } from './rooms.js';
import { CALM } from './world/stage.js';
import { invent } from './world/wardrobe.js';

const KEY = 'cloudreach-save', mid = (c) => c * CELL + 10, SIZE = 1.15, touch = matchMedia('(hover: none)').matches;
const first = (l) => (Array.isArray(l[0]) ? l[0][0] : l[0]), plain = () => ({ ...Object.fromEntries(Object.entries(LOOKS).filter(([k]) => k !== 'extra').map(([k, l]) => [k, first(l)])), glasses: false, freckles: false, scar: false, patch: false, cape: false });
/** Keeps the parts of a saved look that exist. Before there was a designer, people only had a colour number. */
function mendLook(l) {
  const f = plain(); if (!l || typeof l !== 'object') return f; if (Number.isInteger(l.cloth) && LOOKS.top[l.cloth]) { f.top = LOOKS.top[l.cloth]; f.trim = LOOKS.trim[l.cloth]; }
  for (const k in f) if (typeof f[k] === 'boolean') f[k] = l[k] === true; else if (LOOKS[k].some((v) => (Array.isArray(v) ? v[0] : v) === l[k]) || (k === 'hat' && Object.hasOwn(GOODS, l[k] ?? '') && GOODS[l[k]].kind === 'hat')) f[k] = l[k]; return f;
}
export const fresh = () => ({ v: 1, at: 0, made: false, name: 'You', cls: null, look: plain(), lvl: 1, xp: 0, boosts: {}, skills: {}, pick: {}, extra: 0, coins: 0, gear: {}, bag: {}, hats: [], own: {}, got: {}, won: {}, step: { mirrormere: 0, highcrown: 0, quay: 0, sunspire: 0, emberfell: 0, crowsrest: 0, halfpenny: 0, pigeonrock: 0, practice: 0 }, seen: {}, notes: [], birds: 0, trips: 0, awards: {}, homes: {}, told: {}, parts: { iron: 0, cloth: 0, dust: 0 }, hearts: HEARTS, weak: null, tags: 0, again: 0, city: 'mirrormere', job: null, jobs: {}, combo: 0, rank: 0, r: 3, isle: 'mirrormere', x: null });
/** A save from the browser or the account server, made safe to use. */
/** Who is inside, and where. */
const INDOORS = Object.fromEntries(Object.entries(ROOMS).flatMap(([key, R]) => (R.people ?? []).map(([id]) => [id, key])));
export function mend(s) { const f = fresh(); if (!s || typeof s !== 'object' || s.v !== 1) return f; for (const k in f) if (typeof s[k] === typeof f[k] || f[k] === null) f[k] = f[k] && typeof f[k] === 'object' && !Array.isArray(f[k]) ? { ...f[k], ...s[k] } : s[k]; for (const k of ['at', 'lvl', 'xp', 'coins', 'birds', 'trips', 'extra', 'tags', 'again', 'combo', 'rank']) if (!Number.isFinite(f[k]) || f[k] < 0) f[k] = fresh()[k]; f.lvl = Math.max(1, Math.floor(f.lvl)); for (const k in f.step) if (!Number.isInteger(f.step[k]) || f.step[k] < 0 || f.step[k] > WORLD[k]?.quest.length) f.step[k] = 0; if (s.r !== 2 && s.r !== 3) { const H = f.step.highcrown, has = (k) => !!f.own[k]; if (H === 4) f.step.highcrown = !has('seal2') ? 4 : !has('seal3') ? 6 : !has('seal4') ? 8 : 9; else if (H === 5) f.step.highcrown = 9; else if (H > 5) f.step.highcrown = 10; } // the King used to open every road at once
  if (s.r !== 3) { const M = f.step.mirrormere, H = f.step.highcrown; f.step.mirrormere = M >= 10 ? M + 1 : M; f.step.highcrown = H >= 3 ? H + 2 : H ? H + 2 : 0; if (f.got.put) { f.got = { ...f.got }; delete f.got.put; } f.r = 3; } // joining up used to come first, and there was no guard hall
  if (!f.job || !Object.hasOwn(JOBS, f.job.id ?? '')) f.job = null; else f.job = { id: f.job.id, got: Array.isArray(f.job.got) ? f.job.got.filter((n) => Number.isInteger(n) && n >= 0 && n < 9) : [], on: f.job.on !== false }; f.jobs = Object.fromEntries(Object.entries(f.jobs).filter(([k, n]) => Object.hasOwn(JOBS, k) && Number.isInteger(n) && n > 0));
  if (f.step.mirrormere > 0 || f.own.wheel || !(f.step.practice <= 7)) f.step.practice = 7; for (const k in f.parts) if (!Number.isFinite(f.parts[k]) || f.parts[k] < 0) f.parts[k] = 0; if (!Number.isFinite(f.x)) f.x = null; if (!Array.isArray(f.notes)) f.notes = []; if (!Array.isArray(f.hats)) f.hats = []; for (const k of ['skeg', 'clues', 'pulled']) if (s[k] != null) f[k] = s[k]; if (!Object.hasOwn(CLASSES, f.cls ?? '')) f.cls = null; if (!Object.hasOwn(WORLD, f.isle)) f.isle = 'mirrormere'; if (!s.city) f.city = MAIN.includes(f.isle) ? f.isle : f.seen.highcrown ? 'highcrown' : 'mirrormere'; if (!MAIN.includes(f.city)) f.city = 'mirrormere'; mendLives(f); f.look = mendLook(s.look); f.name = String(f.name).slice(0, 12); return f; }
/** The four capitals. Only sea ships go to them, and you can set sail from any of them. */
export const MAIN = ['highcrown', 'quay', 'sunspire', 'emberfell'];
/** Can you go there yet? Capitals open one at a time, as the King sends you. Hidden islands need enough brass eyes. */
export const reached = (s, k) => (WORLD[k].lead ? s.step.highcrown >= 2 && rank(s) >= WORLD[k].lead : WORLD[k].hidden ? woken(s) >= WORLD[k].hidden : k === 'mirrormere' ? true : k === 'highcrown' ? s.step.mirrormere >= 11 : !!s.seen[k] || s.step.highcrown >= { quay: 6, sunspire: 8, emberfell: 10 }[k]);
/** Has anybody told you about it? Until then the map only shows a question mark. */
export const heard = (s, k) => k === 'mirrormere' || !!s.seen[k] || !!s.seen[`heard-${k}`] || (WORLD[k].lead ? reached(s, k) : !WORLD[k].hidden && (reached(s, k) || (k === 'highcrown' ? s.step.mirrormere >= 1 : s.step.highcrown >= 5)));
/** Why you can't travel to it from here, or how you'd go: 'sea' or 'sky'. */
export const passage = (s, k, port) => (!reached(s, k) ? 'Progress to unlock.' : MAIN.includes(k) && !(k === 'highcrown' && !s.seen.highcrown) ? (port ? 'sea' : 'Ships leave from the capitals, and any inn can call you one.') : !s.seen[k] && !WORLD[k].lead ? `You have to walk there the first time. The bridge is ${k === 'highcrown' ? 'at the far end of Mirrormere' : `at the far end of ${WORLD[WORLD[k].by].name}`}.` : port ? 'sky' : 'The sky ship picks up from the capitals, and from any inn.');
export const quarters = (s) => ['seal1', 'seal2', 'seal3', 'seal4'].filter((k) => s.own[k]).length;

/** ui: what main.js lends us: stage, battle, the page's layers, through() to hide a change of place, begin() for a fight, title() and friends(). */
export function createAdventure(ui) {
  const { stage, through, talkBox, view, overlay, walkBox, field } = ui;
  let s = fresh(), had = false; try { const old = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (old) { s = mend(old); had = true; } } catch {}
  let on = false, mode = 'walk', isle, place, W, sim, hero, acc = 0, from = [0, 0], safe = [0, 0], people = [], things = [], items = [], coins = [], folk = [], busy = false, bits = [], race = null, trip = null, bird = null, balloon = null, heart = null, nextHeart = 0, nextEvent = 0, now = 0, cool = {}, focus = null, said = null, shotAt = null, raising = null, trying = null, made = null, inside = null, doors = [], turned = 0, hop = -9, warship = null, brawl = null, bout = null, eyes = [], pointer = null, actors = [], moving = [], heldBy = null, guarding = false, blocked = false, drill = null, room4 = 0, sunk = 0, glow = null, puffs = 0;
  const keys = new Set(), body = new Figure(), face = { yaw: -.5, v: 0, step: 0 };
  const step = () => s.step[s.isle] ?? 0, quest = () => W.quest?.[step()] ?? null, call = (f, ...q) => (typeof f === 'function' ? f(...q) : f), words = (t) => t.replaceAll('{me}', s.name);
  const store = () => { s.at = Date.now(); had = true; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} ui.sync?.(s); };
  let lookKey = '', lookNow = null; // the same object until something changes, so the figure isn't worked out again every frame
  const look = () => { const l = { ...s.look, ...trying }, k = JSON.stringify(l); if (k !== lookKey) { lookKey = k; lookNow = l; } return { who: null, look: lookNow, color: l.trim, dark: l.trim, hat: l.hat, cape: l.cape, tall: l.tall, armor: s.gear.armour ?? 0 }; };
  const personLook = (p) => ({ who: p.name, look: p.look, giant: p.giant, nation: p.nation, hat: p.hat ?? 'helm', cape: p.cape, tall: p.tall ?? 1, color: FACTIONS[p.nation ?? 'vanguard'].color, dark: FACTIONS[p.nation ?? 'vanguard'].dark });
  const here = (o) => { const n = step(); return n >= (o.from ?? 0) && n < (o.to ?? Infinity); };

  // ---------- the helper that missions in quest.js talk to ----------
  const a = {
    get s() { return s; }, get step() { return step(); }, get quarters() { return quarters(s); }, has: (k) => !!s.own[k],
    give(k) { s.own[k] = 1; sound.play('pickup'); toast(`You got: ${TREASURES[k][0]}`); if (k === 'coin4') note('ticks'); store(); }, take(k) { delete s.own[k]; store(); }, stock(k, n) { s.bag[k] = (s.bag[k] ?? 0) + n; toast(`+${n} ${GOODS[k].name}`); store(); },
    next() { s.step[s.isle]++; s.xp += 12; s.pulled = []; const q = quest(); if (q?.end) sound.play('win'); store(); a.done(); hud(); }, done() { if (mode === 'talk') { mode = 'walk'; hush(); walkBox.hidden = false; } focus = null; },
    say, ask, map: () => through(openMap), later(lines, cb, before) { const wait = () => { mode = 'event'; walkBox.hidden = true; }; wait(); through(() => { before?.(); say(lines, () => { wait(); through(() => { mode = 'walk'; walkBox.hidden = false; shotAt = null; cb(); }); }); warship ? stage.shot([X(warship.x) - 7, Y(600) + 5, 27], [X(warship.x), Y(600) + 9, -6], { cut: true }) : stage.shot([hero.x / 40 - 20, 14, 26], [hero.x / 40 - 20, 2, -20], { cut: true }); shotAt = 'free'; }); }, warship: callShip,
    learn(k) { if (s.skills[k]) return; s.skills[k] = 1; sound.play('win'); store(); toast(`New skill: ${SKILLS[k].name}`, 'Put it on a button in your journal, under Skills.'); },
    create: (done) => design(done), box: toybox, jobs: jobBoard, rest, wardrobe: () => design(null, true), fight, race: startRace, finale, event,
  };

  // ---------- coming and going ----------
  function load(name, at = null) {
    leavePlace(); s.isle = name; W = WORLD[name]; isle = W.build(W.state?.(s) ?? {}); place = stage.go(paperPlace(isle)); trip = null; s.seen[name] = 1; if (MAIN.includes(name)) s.city = name; heart = null; nextHeart = now + 10; room4 = 0; setDoors();
    warship = null; sunk = 0; if (W.ship?.(s)) callShip(); setEyes();
    people = W.people.filter((p) => !INDOORS[p.id]).map((p) => ({ ...p, body: new Figure(), yaw: -Math.PI / 2 })); things = W.things.map((t) => ({ ...t, x: mid(t.c), y: footing(isle.land, t) }));
    items = W.items.map((t) => ({ ...t, x: mid(t.c), y: footing(isle.land, t) })); coins = W.coins.map(([c, up, r], i) => ({ id: `${name}${i}`, x: mid(c), y: footing(isle.land, { c, r }) - 22 - up * 44 })).filter((c) => !s.got[c.id]);
    jobItems();
    folk = (FOLK[name] ?? []).map(([c0, c1, nation, hat, tall], i) => ({ c0: mid(c0), c1: mid(c1), x: mid((c0 + c1) / 2), dir: i % 2 ? 1 : -1, wait: i, z: -1.15 - (i % 2) * .5, tall, nation, hat, look: invent(i + name.length * 13 + c0, nation, { tall: undefined }), body: new Figure(), yaw: 0, v: 0, gossip: null }));
    const land = isle.land, edge = (d) => { for (let c = d > 0 ? land.cols - 1 : 0; ; c -= d) if (land.floorAt(mid(c)) != null) return mid(c); }; W.edges = { left: edge(-1), right: edge(1) };
    drop(at ?? s.x ?? mid(W.start)); s.x = null; sound.music(W.music); nextEvent = now + 25; bird = balloon = race = null; cool = {}; store(); arrive(W.name, W.about); hud(); if (s.step.highcrown >= 2 && s.rank < rank(s)) setTimeout(() => on && promote(), 5000);
  }
  function setDoors() { doors = Object.entries(ROOMS).filter(([, R]) => R.isle === s.isle && !R.from).map(([key, R]) => ({ id: `in-${key}`, kind: 'way', x: mid(R.c), y: footing(isle.land, { c: R.c }), label: R.buy && !s.homes[key] ? `For sale: ${R.name}` : R.lock && !R.lock(s) ? 'Try the door' : `Go in: ${R.name}`, exit: () => knock(key) })); }
  function knock(key) {
    const R = ROOMS[key]; if (R.lock && !R.lock(s)) return say(R.shut.map((l) => ['', l])); if (!R.buy || s.homes[key]) return goIn(key); s.seen.house = 1;
    if (s.coins < R.buy) return say([['', `FOR SALE. ${R.name}. ${R.buy} coins, and it is yours for good.`], ['', `You have ${s.coins}.`]]);
    ask(null, `FOR SALE. ${R.name}. ${R.buy} coins, and it is yours for good. It has a bed, and a wardrobe.`, [[`Buy it for ${R.buy}`, () => { s.coins -= R.buy; s.homes[key] = 1; sound.play('win'); store(); setDoors(); hud(); toast('It is yours', 'You can change your look here, and set sail from here.'); }], ['Not now', a.done]]);
  }
  /** Through a door. The way back out is the same door. */
  function goIn(key, x) { busy = true; keys.clear(); sound.play('crate'); through(() => { busy = false; openRoom(key, x); }); }
  function goOut() { const { x } = inside; busy = true; keys.clear(); sound.play('crate'); through(() => { busy = false; load(s.isle, x); }); }
  function openRoom(key, x1) {
    const R = ROOMS[key], home = WORLD[s.isle], at = (x, up) => { const q = spotIn(R, x, up); return { c: q.c, x: (q.c + .5) * CELL, y: footing(isle.land, q) }; }; leavePlace(); place = stage.go(roomPlace(R)); isle = { land: place.land, torches: [] }; inside = { key, x: s.x };
    W = { name: R.name, about: R.about, start: R.door * 2 + EDGE - .5, people: [], fights: {}, quest: home.quest, edges: { left: (EDGE + .7) * CELL, right: (EDGE + R.w * 2 - .7) * CELL } };
    people = (R.people ?? []).map(([id, x]) => { const p = home.people.find((q) => q.id === id), q = at(x); return { ...p, c: q.c, r: spotIn(R, x).r, body: new Figure(), yaw: -Math.PI / 2, inn: true }; });
    things = R.look.map(([id, x, lines, o = {}]) => { const q = at(x, o.up); return { id, kind: 'look', x: q.x, y: q.y, lines, label: o.label }; }); doors = [{ id: 'out', kind: 'way', ...at(R.door), label: R.from ? `Back to ${ROOMS[R.from].name}` : 'Go outside', exit: R.from ? () => goIn(R.from, ROOMS[R.from].ways.find((w) => w[1] === key)[0]) : goOut }, ...(R.ways ?? []).map(([x, to, label]) => ({ id: `in-${to}`, kind: 'way', ...at(x), label, exit: () => goIn(to) }))];
    const P = R.page; items = P && !s.own[P[0]] ? [{ id: P[0], kind: 'page', ...at(P[1], P[2]) }] : []; items.forEach((i) => { i.y -= 14; }); coins = R.coins.map(([x, up], i) => { const q = at(x, up); return { id: `${key}${i}`, x: q.x, y: q.y - 22 - (up === 1 && R.loft ? 0 : up * CELL * 2) }; }).filter((c) => !s.got[c.id]); folk = []; bird = balloon = race = null; eyes = (R.straw ?? []).map((x, i) => { const q = at(x); return { i, dummy: 1, x: q.x, x0: q.x, y: q.y - 50, go: 0, lit: false, hidden: true }; });
    { const d = at(x1 ?? R.door); drop(d.x, d.y); } store(); arrive(R.name, R.about); hud();
  }
  /** One of Wick's letters. The fifth one knows where it wants to go. */
  function letter(id) { const all = PAGES.every((k) => s.own[k]); say(LETTERS[id].map((t) => ['', t]), () => { s.coins += 10; store(); if (all) say([['me', 'O. Age eight, sixty years ago. Lives in a castle.'], ['me', 'I think I know who this was meant for.']]); }); }
  function toybox() {
    if (s.own.reply) return ['The toy box. The horse has been taken out, and dusted.']; const n = PAGES.filter((k) => s.own[k]).length;
    if (n < PAGES.length) return ['A toy box, painted by a child. There is an O on the front.', n ? `You think of the letters. You have ${n} of five.` : "A wooden horse with a drawing tucked under its saddle. It's of a lamp, and two people who had never met."];
    return { lines: [['', 'You put the five letters down next to the horse.'], ['', "Somebody is standing behind you. You don't know how long they've been there."], ['King Osric', 'I told my father about Wick. He said I had dreamed it.'], ['King Osric', 'You believe them, when you are eight.'], ['me', 'It says to write back soon.'], ['King Osric', '...Yes. I am sixty years late.'], ['', 'He writes for a long time. It is mostly the word sorry, and a drawing of a horse.'], ['King Osric', 'There is no address, yet. You seem to be good at finding places.']], then: () => { a.give('reply'); s.coins += 100; s.xp += 40; note('wick'); store(); hud(); } };
  }
  /** Put the player down at a spot. */
  function drop(x, y) {
    const land = isle.land; x = Math.max(20, Math.min(land.w - 20, x)); y ??= land.floorAt(x); if (y == null) { x = mid(W.start); y = land.floorAt(x); }
    sim = new Sim({ land, roam: true, crates: false, teams: [{ faction: 'vanguard', fighters: [{ name: s.name, cls: s.cls, x, y }] }, { faction: 'tide', fighters: [] }] }); hero = sim.units[0]; hero.twice = true; bout = null; calm(); from = [x, y]; safe = [x, y]; acc = 0; keys.clear(); mode = 'walk'; shotAt = null;
    const cam = camera(); stage.shot(cam[0], cam[1], { cut: true });
  }
  function leavePlace() { if (inside) { s.x = inside.x; inside = null; } else if (drill != null || W?.start === 30) s.x = null; else if (hero && W && !trip && mode !== 'map') s.x = hero.x; drill = null; bits = []; actors = []; moving = []; eyes = []; warship = glow = raider = slab = crack = null; combat.clear(); said = null; bubble.hidden = prompt.hidden = true; raising = trying = null; }
  function enter() { on = true; view.hidden = field.hidden = overlay.hidden = true; hush(); walkBox.hidden = false; buildHud(); if (!s.made) born(); else if (s.step.practice < 7) practise(); else { load(s.isle, s.x); morning(); } }
  function quit() { if (!on) return; if (s.made) leavePlace(); store(); on = false; walkBox.hidden = true; hush(); mode = 'walk'; keys.clear(); }

  /** Travel by ship. The first trip can't be skipped, because it's lovely. */
  function sail(to) {
    if (to === s.isle) return through(() => { view.hidden = true; walkBox.hidden = false; load(to, s.x); }, true);
    through(() => {
      view.hidden = true; walkBox.hidden = false; leavePlace(); const n = s.trips++; s.isle = to; s.x = mid(WORLD[to].start); store(); W = { ...VOYAGE, people: [VOYAGE.captain], quest: null, fights: {} }; isle = VOYAGE.build(); place = stage.go(paperPlace(isle)); trip = { to, t: 0, n, spawn: 1 };
      people = [{ ...VOYAGE.captain, lines: ['Not long now. Jump for the coins!'], body: new Figure(), yaw: -Math.PI / 2 }]; things = []; items = []; coins = []; folk = []; W.edges = { left: mid(9), right: mid(57) }; drop(mid(VOYAGE.start), footing(isle.land, { c: VOYAGE.start, r: 44 })); sound.music('bridge'); buildHud(); hud(); toast(`Sailing to ${WORLD[to].name}`); trip.ready = now + 2;
    }, true);
  }
  const land = () => { if (!trip || trip.done) return; trip.done = true; const to = trip.to; through(() => { trip = null; mode = 'walk'; hush(); walkBox.hidden = false; load(to, mid(WORLD[to].start)); buildHud(); }, true); };

  // ---------- talking ----------
  function say(lines, done) {
    lines = lines.map((l) => (Array.isArray(l) ? l : ['', l])); if (!lines.length) return done?.();
    mode = 'talk'; keys.clear(); walkBox.hidden = true; let i = 0, typing = null, full = '', text;
    const finish = () => { clearInterval(typing); talk.next = talk.skip = null; mode = 'walk'; said = null; hush(); walkBox.hidden = false; done?.(); };
    const next = () => { if (busy) return; if (typing) { clearInterval(typing); typing = null; text.textContent = full; return; } sound.play('page'); if (++i < lines.length) show(); else finish(); };
    const show = () => {
      const [who, w] = lines[i]; full = words(w); said = who === 'me' ? 'me' : who; text = h('p.sf-line', { 'aria-hidden': 'true' });
      // an unseen copy of the whole line holds the bubble at its final size while the words appear
      speak(h('.sf-hold', {}, h('p.sf-line.ghost', {}, full), text), next, [lines.length > 2 ? btn('sf-small', 'Skip', finish) : null, btn('sf-next', i + 1 < lines.length ? 'Next' : 'Done', next)]);
      clearInterval(typing); let k = 0; if (prefs.words === 'now') { typing = null; text.textContent = full; } else typing = setInterval(() => { k += 2; text.textContent = full.slice(0, k); if (k >= full.length) { clearInterval(typing); typing = null; } }, 30);
    };
    talk.next = next; talk.skip = finish; show();
  }
  const talk = { next: null, skip: null };
  const somebody = (n) => W.people.find((q) => q.name === n) ?? Object.values(WORLD).flatMap((q) => q.people).find((q) => q.name === n);
  /** Puts up a speech bubble. Where it goes is worked out every frame, because people and the camera move. */
  function speak(kids, onclick, buttons) {
    const me = said === 'me', p = me || !said ? null : somebody(said), tint = me ? s.look.trim : FACTIONS[p?.nation ?? 'vanguard'].dark;
    talkBox.className = 'sf-talk bubbles'; talkBox.replaceChildren(h(`.sf-say${said ? '' : '.told'}${me ? '.me' : ''}`, { onclick, style: `--c:${tint}` }, said ? h('p.sf-name', {}, h('b', {}, me ? s.name : said), p?.about ? h('small', {}, p.about) : null) : null, kids, buttons ? h('.sf-saybtns', {}, buttons) : null));
    talkBox.hidden = false; place && float(true); talkBox.querySelector('button:last-of-type')?.focus({ preventScroll: true });
  }
  const hush = () => { talkBox.hidden = true; talkBox.className = 'sf-talk'; talkBox.replaceChildren(); };
  function ask(who, w, options) {
    mode = 'talk'; keys.clear(); walkBox.hidden = true; said = who; talk.next = talk.skip = null;
    speak([h('p.sf-line', {}, words(w)), h('.sf-answers', {}, options.map(([label, fn]) => btn('sf-answer', label, () => { hush(); mode = 'walk'; walkBox.hidden = false; said = null; fn(); })))], null, null); talkBox.querySelector('button').focus({ preventScroll: true });
  }
  /** Keeps the speech bubble over whoever is talking, and on the screen. */
  function float() {
    const el = talkBox.firstElementChild; if (!el) return; const me = said === 'me', p = me ? null : people.find((q) => q.name === said && here(q)), wx = me ? hero.x : p?.px ?? null, wy = me ? hero.y : p?.y;
    const q = wx == null ? null : stage.spot(stage.pos.clone().set(X(wx), Y(wy) + 2.3 * (me ? s.look.tall : p.tall ?? 1) * (p?.giant ? 1.25 : 1), -.4)), w = el.offsetWidth, t = el.offsetHeight; el.classList.toggle('loose', !q);
    if (!q) { el.style.translate = `${(stage.w - w) / 2}px ${stage.h - t - 26}px`; return; } const x = Math.max(10, Math.min(stage.w - w - 10, q[0] - w / 2)), y = Math.max(34, q[1] - t - 16); el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`; el.style.setProperty('--tail', `${Math.max(22, Math.min(w - 22, q[0] - x)).toFixed(0)}px`);
  }
  const note = (k) => { if (!s.notes.includes(k)) { s.notes.push(k); if (LORE[k]) toast('New story in your notebook', LORE[k]); store(); } };
  function learn(id) { for (const k of [id, ...(ALSO[id] ?? [])]) if (LORE[k]) note(k); }
  /** Whatever somebody has to say when they aren't part of the current step. */
  function chat(p) {
    if (drill != null) return LESSONS[drill] === 'talk' && p.id === 'tobin' ? learned('talk') : say([[p.name, p.id === 'pip' ? 'Do the next one! Look at the top, it says what to do. I wrote it.' : 'Pip is in charge today. I only build the people.']], a.done);
    const now2 = quest(), k = `${s.isle}:${step()}`; if (p.about && !p.goat && !trip && now2?.where && !s.told[k]) return say([['me', 'Excuse me. Could you tell me the way?'], [p.name, now2.where]], () => { s.told[k] = 1; learn(p.id); store(); hud(); toast('Now you know the way', 'Follow the arrow at the top.'); });
    for (const [n, w] of Object.entries(WORLD)) if (w.tell?.[0] === p.id && woken(s) >= w.hidden && !heard(s, n)) return say([['me', 'There is a bridge at the end of the island that was not there before.'], [p.name, w.tell[1]]], () => { s.seen[`heard-${n}`] = 1; store(); toast(`New on your map: ${w.name}`, 'You have to walk there the first time.'); });
    const l = call(p.lines, a); if (!l) return; if (l.map === true) return a.map(); // a list has a .map of its own, so ask for exactly true
    const list = Array.isArray(l) ? l : l.lines, own = list.map((x) => (Array.isArray(x) ? x : [p.kind || p.goat ? '' : p.name, x]));
    say(own, () => { learn(p.id); if (l.then) l.then(); if (p.shop) return shop(p); if (l.ask) ask(p.name, 'Well?', l.ask); });
  }
  function use(o) {
    const q = quest(); keys.clear(); sound.play('click');
    if (o.exit) return o.exit();
    if (q?.at === o.id) return say(call(q.talk, a), () => (q.then ? q.then(a) : a.next()));
    if (working(o.id)) return say(JOBS[s.job.id].talk, paid);
    if (q?.clues?.[o.id] && !s.clues?.includes(o.id)) return say([q.clues[o.id]], () => { s.clues = [...(s.clues ?? []), o.id]; store(); if (Object.keys(q.clues).every((k) => s.clues.includes(k))) say([['me', 'That is everybody. Back to the meeting house.']], a.next); else { toast(`Clue ${s.clues.length} of ${Object.keys(q.clues).length}`); hud(); } });
    if (o.kind === 'chest') { if (s.got[s.isle + o.id]) return; s.got[s.isle + o.id] = 1; s.coins += o.coins; sound.play('crate'); burst(o.x, o.y - 20, '#ffce4a', 14); toast(`+${o.coins} coins`, loot(W.hidden ? { iron: 2, dust: 1 } : o.coins % 2 ? { cloth: 1 } : { cloth: 1, iron: 1 })); store(); return hud(); }
    if (o.kind === 'lever') { const w = q?.levers; if (!w) return; s.pulled ??= []; o.pull = now; sound.play('bounce'); if (w[s.pulled.length] === o.lever) { s.pulled.push(o.lever); toast(['', 'Something moves inside the wall.', 'Something else moves. Closer.', 'Click.'][s.pulled.length]); if (s.pulled.length === w.length) q.then(a); } else { s.pulled = []; sound.play('lower'); toast('The levers all swing back.', 'Maybe the wall painting helps.'); } return; }
    if (o.kind === 'bell') sound.play('spark'); chat(o);
  }

  // ---------- work from the job boards ----------
  const job = () => (s.job ? JOBS[s.job.id] : null), working = (id) => !!id && job()?.to === id && job().isle === s.isle;
  function jobItems() { items = items.filter((i) => i.job == null); const J = job(); if (!J?.fetch || J.isle !== s.isle || inside || trip) return; J.fetch.forEach((c, n) => { if (!s.job.got.includes(n)) items.push({ id: `job${n}`, job: n, kind: J.kind, c, x: mid(c), y: footing(isle.land, { c }) }); }); }
  function paid() { const J = job(), id = s.job.id; s.job = null; s.jobs[id] = (s.jobs[id] ?? 0) + 1; s.coins += J.pay; s.xp += J.xp; const got = loot(J.fight ? { iron: 1, cloth: 1 } : { cloth: 1 }); sound.play('win'); burst(hero.x, hero.y - 30, '#ffce4a', 20); toast(`Job done: ${J.name}`, `+${J.pay} coins, +${J.xp} experience, ${got}`); setTimeout(() => on && promote(), 2600); store(); if (!inside) jobItems(); hud(); }
  /** Hands over whatever each new rank comes with. Checked when a job is done, and when you arrive anywhere. */
  function promote() {
    const now2 = rank(s); if (s.rank >= now2 || mode === 'fight') return; const R = RANKS[++s.rank], P = R.prize; s.coins += P.coins ?? 0; s.extra += P.extra ?? 0; for (const [k, n] of Object.entries(P.bag ?? {})) s.bag[k] = (s.bag[k] ?? 0) + n; sound.play('win'); if (hero) burst(hero.x, hero.y - 40, '#ffce4a', 26); toast(`New rank: ${R.name}`, `You get ${R.gives}.`); store(); hud();
    const found = Object.values(WORLD).find((w) => w.lead === s.rank); if (found) setTimeout(() => { if (!on) return; sound.play('page'); toast(`New on your map: ${found.name}`, 'Tully left you a note. The sky ship goes there, from any capital or inn.'); }, 4200); if (s.rank < now2) setTimeout(() => on && promote(), 4200);
  }
  /** Who you are, as far as everybody else is concerned. */
  function youTab() {
    const n = rank(s), R = RANKS[n], next = RANKS[n + 1], got = renown(s), joined = s.step.highcrown >= 2, bar = (v, max) => { const i = h('i'); i.style.width = `${Math.min(100, v / max * 100)}%`; return h('.sf-progress', {}, i); }, done = Object.values(s.jobs).reduce((m, q) => m + q, 0);
    return [h('.sf-badge', {}, h('b.sf-tin', { 'aria-hidden': 'true' }, joined ? String(n + 1) : '?'), h('div', {}, h('h2', {}, joined ? R.name : 'No rank yet'), h('p', {}, joined ? R.about : 'The guard hall in Highcrown gives out ranks. You would have to get there first.'), joined ? next ? [bar(got - R.need, next.need - R.need), h('small', {}, `${next.need - got} more line${next.need - got === 1 ? '' : 's'} to ${next.name}: ${next.gives}. A job is one line, or two if there is a fight in it.`)] : h('small', {}, 'There is no more room on the badge.') : null)),
      h('.sf-stats', {}, [['Name', s.name], ['Calling', s.cls ? CLASSES[s.cls].name : 'none yet'], ['Level', s.lvl], ['Company', s.step.mirrormere >= 11 ? 'The Wayfarers' : 'none'], ['Jobs done', done], ['Most hits in a row', s.combo], ['Islands walked on', Object.keys(WORLD).filter((k) => s.seen[k]).length], ['Family', s.seen.quay ? 'Mirrormere, and a question' : 'Mirrormere']].map(([k, v]) => h('div', {}, h('span', {}, k), h('b', {}, String(v))))),
      h('h2', {}, 'What people think of you'), h('.sf-favours', {}, ['mirrormere', ...MAIN].filter((k) => k === 'mirrormere' || reached(s, k)).map((k) => { const v = favour(s, k), i = standing(s, k), to = STANDING[i + 1]; return h('.sf-favour', {}, h('b', {}, WORLD[k].name), h('span', {}, STANDING[i][0]), bar(v - STANDING[i][1], to ? to[1] - STANDING[i][1] : .1), h('small', {}, i && k !== 'mirrormere' ? `Shops take ${i * 5}% off` : to ? 'Do jobs here to be better known' : '')); })),
      joined ? h('h2', {}, 'Ranks') : null, joined ? h('ol.sf-ranks', {}, RANKS.map((q, i) => h(`li${i <= n ? '.on' : ''}`, {}, h('b', {}, q.name), h('span', {}, q.gives ? `${q.gives}` : 'a badge'), h('small', {}, i <= n ? 'Yours' : `${q.need} lines`)))) : null,
      s.own.whistle ? btn('sf-small', 'Whistle for the job board', () => jobBoard()) : null].filter(Boolean);
  }
  const deal = (price) => (price == null ? null : Math.max(1, Math.round(price * (1 - .05 * (s.isle === 'mirrormere' || !MAIN.includes(s.isle) ? 0 : standing(s, s.isle))))));
  /** The board on the wall: a few jobs, the ones you've done least first. */
  function jobBoard() {
    if (s.step.highcrown < 1) return say([['', 'A board covered in little notes. JOBS. Along the bottom it says: SEE THE GUARD HALL IN HIGHCROWN. NO COAT, NO JOB.']]);
    const J = job(), open = Object.entries(JOBS).filter(([k, j]) => k !== s.job?.id && s.seen[j.isle] && (!j.ok || j.ok(s))).map(([k, j], i) => [k, j, (s.jobs[k] ?? 0) * 20 + (j.isle === s.isle ? 0 : 4) + i * .1]).sort((m, n) => m[2] - n[2]).slice(0, 5), again = () => { store(); if (!inside) jobItems(); jobBoard(); hud(); };
    panel('journal', h('.sf-row.sf-head', {}, h('h1', {}, 'Job board'), btn('sf-small', 'Close', close)), h('.sf-page', {}, J ? [h('h2', {}, 'Your job'), jobRow(again)] : h('p', {}, 'Pick one. You are paid as soon as it is done.'), h('h2', {}, J ? 'More work, when you have finished' : 'Wanted'),
      open.map(([k, j]) => row('open', j.name, `"${j.about}"`, [h('small', {}, `${j.by}. ${WORLD[j.isle].name}. ${j.pay} coins${s.jobs[k] ? `. Done ${s.jobs[k] === 1 ? 'once' : `${s.jobs[k]} times`}` : ''}`), btn('sf-small', J ? 'One at a time' : 'Take this job', () => { s.job = { id: k, got: [], on: true }; sound.play('page'); store(); if (!inside) jobItems(); close(); toast(j.name, jobGoal()); }, { disabled: !!J })]))));
  }
  const jobGoal = () => { const J = job(), n = s.job.got.length; return J.fetch ? `Find the ${J.of} (${n} of ${J.fetch.length})` : J.to ? `Take it to ${WORLD[J.isle].people.find((p) => p.id === J.to).name}` : J.fight.brief; };
  const jobRow = (again) => { const J = job(); return row('now', J.name, `"${J.about}"`, [h('small', {}, `${jobGoal()}. ${WORLD[J.isle].name}. ${J.pay} coins`), h('.sf-row', {}, btn('sf-small', s.job.on ? 'Follow the story instead' : 'Follow this job', () => { s.job.on = !s.job.on; again(); }), btn('sf-small', 'Give it up', () => { s.job = null; again(); }))]); };
  /** Your own bed. It cures whatever losing your last heart did to you. */
  function rest() { busy = true; keys.clear(); through(() => { busy = false; const ill2 = !!s.weak; s.weak = null; store(); calm(); hud(); toast('You slept', ill2 ? 'You feel like yourself again.' : 'The bed creaks. Next door, somebody snores.'); }); }

  // ---------- shops, bag, journal ----------
  const sheet = (...kids) => { mode = 'sheet'; keys.clear(); walkBox.hidden = overlay.hidden = true; hush(); view.hidden = false; view.className = `sf-screen sheet ${kids.cls ?? ''}`; view.replaceChildren(...kids); view.scrollTop = 0; view.querySelector('button')?.focus({ preventScroll: true }); };
  const panel = (cls, ...kids) => { sheet(...kids); view.className = `sf-screen sheet ${cls}`; };
  /** Puts materials in your bag, and says so. */
  const loot = (o) => Object.entries(o).map(([k, n]) => { s.parts[k] += n; return `+${n} ${PARTS_BAG[k][0].toLowerCase()}`; }).join(', ');
  const close = () => { trying = null; view.hidden = true; walkBox.hidden = false; mode = 'walk'; hud(); };
  const KINDS = [['all', 'All', 'all'], ['bag', 'Potions', 'potion'], ['kit', 'Gear', 'sword'], ['hat', 'Clothes', 'hat']], TRY = (g, k) => (g.kind === 'hat' ? { hat: k } : g.kind === 'cape' ? { cape: true } : null);
  /** A shelf of things on the left, and you on the right, wearing whatever you've picked up. */
  function shop(p) {
    const S = SHOPS[p.shop], sort = (g) => (g.kind === 'cape' ? 'hat' : g.kind), kinds = KINDS.filter(([k]) => k === 'all' || S.goods.some((q) => sort(GOODS[q]) === k)); let kind = 'all', sel = S.goods[0];
    const paint = (focus) => {
      const g = GOODS[sel], kit = g.kind === 'kit', tier = kit ? (s.gear[sel] ?? 0) + (s.bag[sel] ?? 0) : 0, price = kit && tier >= UPGRADES[sel].steps.length ? null : deal(g.price), wearable = TRY(g, sel), owned = wearable && s.hats.includes(sel), worn = owned && (g.kind === 'cape' ? s.look.cape : s.look.hat === sel), full = price == null; trying = wearable;
      const buy = () => { s.coins -= price; sound.play('pickup'); hop = now; if (kit || g.kind === 'bag') s.bag[sel] = (s.bag[sel] ?? 0) + 1; else { s.hats.push(sel); Object.assign(s.look, wearable); } store(); paint('.sf-play'); }, wear = () => { if (worn) { if (g.kind === 'cape') s.look.cape = false; else s.look.hat = 'band'; } else Object.assign(s.look, wearable); hop = now; store(); paint('.sf-play'); };
      sheet(h('.sf-row.sf-head', {}, btn('sf-small', 'Leave', close), h('b.sf-coins', {}, h('i.sf-coin'), String(s.coins))), h('h1', {}, S.name),
        h('.sf-shopfront', {}, kinds.length > 2 ? h('.sf-aisle', { role: 'group', 'aria-label': 'Kinds of things' }, kinds.map(([k, t, i]) => btn(`sf-round${k === kind ? '.on' : ''}`, [glyph(i), h('span', {}, t)], () => { kind = k; sel = S.goods.find((q) => k === 'all' || sort(GOODS[q]) === k); paint('.sf-aisle .on'); }, { 'aria-pressed': String(k === kind) }))) : null,
          h('.sf-shelf', {}, S.goods.filter((q) => kind === 'all' || sort(GOODS[q]) === kind).map((q) => { const G = GOODS[q], c = G.kind === 'kit' && (s.gear[q] ?? 0) + (s.bag[q] ?? 0) >= UPGRADES[q].steps.length ? null : deal(G.price), have = s.hats.includes(q); return btn(`sf-ware${q === sel ? '.on' : ''}`, [itemArt(q), h('b', {}, G.name), h('span', {}, have ? 'Yours' : c == null ? 'Best there is' : [h('i.sf-coin'), String(c)].flat())], () => { sel = q; hop = now; paint('.sf-ware.on'); }, { 'aria-pressed': String(q === sel) }); }))),
        h('.sf-counter', {}, itemArt(sel), h('div', {}, h('h2', {}, g.name), h('p', {}, `${g.about}.`), h('p.sf-fine', {}, g.kind === 'bag' || (kit && !full) ? `You have ${s.bag[sel] ?? 0}.${kit ? ' Open your bag to use it.' : ''}` : wearable && !owned ? "You're trying it on." : owned ? 'You own this.' : full ? `${p.name} can't make it any better.` : s.coins < price ? 'Coins are lying about all over the islands. Practice bouts pay too.' : `${p.name} is pleased to see you.`)),
          owned ? btn('sf-play', worn ? 'Take off' : 'Put on', wear) : btn('sf-play', full ? 'Finished' : `Buy for ${price}`, buy, { disabled: full || s.coins < price })));
      view.classList.add('shop'); if (focus) view.querySelector(focus)?.focus({ preventScroll: true });
    }; paint();
  }
  let tab = 'Quests', finished = false, chosen = null;
  const TABS = { Quests: 'scroll', You: 'body', Skills: 'sword', Notebook: 'book', Awards: 'cup', Social: 'friends', Map: 'map', Settings: 'gear' };
  /** The journal: a small book you hold open next to you. It opens at your quests. */
  function journal(t = 'Quests') {
    if (t === 'Map') return tryMap(); tab = t; const page = { Quests: questTab, You: youTab, Skills: skillsTab, Notebook: notesTab, Awards: awardTab, Social: () => ui.friends(() => tab === 'Social' && !view.hidden && journal('Social')), Settings: () => settingsSheet(close, ui.restart).slice(2) }[t]();
    panel('journal', h('.sf-row.sf-head', {}, h('h1', {}, `${s.name}'s journal`), btn('sf-small', 'Close', close)), h('.sf-tabs', { role: 'tablist' }, Object.entries(TABS).map(([k, g]) => btn(`sf-tab${k === t ? '.on' : ''}`, [glyph(g), h('span', {}, k)], () => journal(k), { role: 'tab', 'aria-selected': String(k === t) }))), h('.sf-page', { role: 'tabpanel' }, page));
    view.querySelector('.sf-tab.on').focus({ preventScroll: true });
  }
  const row = (cls, name, about, extra) => h(`.sf-part.${cls}`, {}, h('b', {}, name), h('span', {}, about), extra);
  /** Only what you have run into yourself. Nothing here says what's coming. */
  function questTab() {
    const main = PARTS.filter((p) => p.isle && s.seen[p.isle]).map((p) => { const w = WORLD[p.isle], n = s.step[p.isle], q = w.quest[n]; return { name: p.name, isle: p.isle, done: n >= w.quest.length || !!q.end, goal: q?.goal, lost: q?.where && !s.told[`${p.isle}:${n}`], about: p.about, k: [Math.min(n, w.quest.length - 1), w.quest.length - 1] }; });
    for (const [k, w] of Object.entries(WORLD)) if ((w.hidden || w.lead) && s.seen[k]) main.push({ name: w.name, isle: k, done: !!w.quest[s.step[k]].end, goal: w.quest[s.step[k]].goal, about: w.about, k: [s.step[k], w.lead ? 3 : 1] });
    for (const q of Object.values(SIDE)) if (q.seen(s)) { const k = q.at(s); main.push({ name: q.name, side: 1, done: k[0] >= k[1], goal: q.about, about: q.about, k }); }
    const list = main.filter((q) => q.done === finished).sort((m, n) => (n.isle === s.isle) - (m.isle === s.isle)), sub = (on, label, n) => btn(`sf-chipbtn${finished === on ? '.on' : ''}`, `${label} (${n})`, () => { finished = on; journal(); }, { 'aria-pressed': String(finished === on) });
    return [h('.sf-chips', {}, sub(false, 'To do', main.filter((q) => !q.done).length), sub(true, 'Completed', main.filter((q) => q.done).length)),
      !finished && s.job ? jobRow(() => { store(); journal(); if (!inside) jobItems(); hud(); }) : null, ...list.map((q) => row(q.done ? 'done' : q.isle === s.isle ? 'now' : 'open', q.name, q.done ? q.about : q.goal, h('small', {}, [q.side ? 'Side quest' : WORLD[q.isle].name, q.done ? 'finished' : q.k[1] > 1 ? `${q.k[0]} of ${q.k[1]}` : '', !q.done && q.lost ? 'nobody has told you the way yet, so ask' : ''].filter(Boolean).join(', ')))), list.length ? null : h('p.sf-fine', {}, finished ? 'Nothing finished yet.' : 'Nothing to do. Go and talk to people.')];
  }
  const awardTab = () => [h('p', {}, h('b', {}, `${earned(s)} of ${Object.keys(GOALS).length}. `), s.awards && opened(s).includes('three') ? 'They look good on you.' : `${Math.max(0, 5 - earned(s))} more and you can carry another special.`), h('.sf-awards', {}, Object.entries(GOALS).map(([k, [name, how, , far]]) => { const on = !!s.awards[k], q = far?.(s); return h(`.sf-award${on ? '.on' : ''}`, {}, glyph(on ? 'cup' : 'lock'), h('b', {}, name), h('span', {}, how), q && !on ? h('small', {}, `${q[0]} of ${q[1]}`) : null); }))];
  const points = () => s.lvl - 1 + s.extra - Object.keys(s.skills).filter((k) => s.skills[k] && (SKILLS[k] || PASSIVES[k]) && !TAUGHT.includes(k)).length;
  /** The skill tree, and what is on your buttons. Click a skill and then a button, or drag it there. */
  function skillsTab() {
    if (!s.cls) return [h('p', {}, 'You have not picked a class yet.')]; const P = PATHS[s.cls], now2 = loadout(s), left = points(), open = opened(s), all = learnable(s.cls); if (!chosen || ![...all.attacks, ...all.skills, ...all.passives, ...GIFT.map((g) => g[0])].includes(chosen)) chosen = now2.attack;
    const again = (f) => { f?.(); s.pick = { ...loadout(s) }; store(); calm(); hud(); const y = view.scrollTop; journal('Skills'); view.scrollTop = y; }, woke = gifted(s), sel = SKILLS[chosen] ?? PASSIVES[chosen] ?? { name: '?' }, passive = !SKILLS[chosen], gift = GIFT.find((g) => g[0] === chosen), mine = gift ? woke.includes(chosen) : knows(s, chosen);
    const fits = (slot, k) => !!SKILLS[k] && knows(s, k) && (slot === 'attack') === !!SKILLS[k].attack && (slot === 'attack' || open.includes(slot)), put = (slot, k) => { if (!fits(slot, k)) return; const p = { ...now2 }; for (const q of SLOTS) if (p[q] === k) { if (p[slot] && slot !== 'attack') p[q] = p[slot]; else delete p[q]; } p[slot] = k; sound.play('click'); chosen = k; again(() => { s.pick = p; }); };
    const node = (k) => { const S = SKILLS[k] ?? PASSIVES[k], on = Object.values(now2).includes(k), have = knows(s, k), can = !have && !TAUGHT.includes(k) && (!after(s.cls, k) || knows(s, after(s.cls, k))); return btn(`sf-node${SKILLS[k] ? '' : '.passive'}${have ? '.have' : can ? '.can' : ''}${on ? '.worn' : ''}${k === chosen ? '.on' : ''}`, [glyph(have || can ? S.icon : 'lock'), h('span', {}, S.name)], () => { chosen = k; again(); }, { draggable: have && !!SKILLS[k], 'aria-pressed': String(k === chosen), ondragstart: (e) => e.dataTransfer.setData('text/plain', k) }); };
    const slot = (q, i) => { const k = now2[q], shut = i && !open.includes(q); return btn(`sf-slot${shut ? '.shut' : ''}${fits(q, chosen) && k !== chosen ? '.fits' : ''}`, [h('kbd', {}, i ? String(i) : 'Click'), glyph(shut ? 'lock' : k ? SKILLS[k].icon : 'star'), h('span', {}, shut ? SPECIALS[q][0] : k ? SKILLS[k].name : 'Empty')], () => { if (shut) return; if (fits(q, chosen) && k !== chosen) return put(q, chosen); if (k) { chosen = k; again(); } }, { 'aria-label': `${i ? `Special ${i}` : 'Attack'}: ${shut ? `locked. ${SPECIALS[q][0]}` : k ? SKILLS[k].name : 'empty'}`, ondragover: (e) => { if (!shut) e.preventDefault(); }, ondrop: (e) => { e.preventDefault(); const d = e.dataTransfer.getData('text/plain'); if (Object.hasOwn(SKILLS, d)) put(q, d); } }); };
    const star = ([k, , wait]) => { const S = SKILLS[k] ?? PASSIVES[k], on = woke.includes(k); return btn(`sf-node${SKILLS[k] ? '' : '.passive'}${on ? '.have' : ''}${Object.values(now2).includes(k) ? '.worn' : ''}${k === chosen ? '.on' : ''}`, [glyph(on ? S.icon : 'star'), h('span', {}, on ? S.name : '?')], () => { chosen = k; again(); }, { draggable: on && !!SKILLS[k], 'aria-pressed': String(k === chosen), title: on ? S.name : wait, ondragstart: (e) => e.dataTransfer.setData('text/plain', k) }); };
    const stat = passive ? (mine ? 'always on' : gift ? '' : 'always on, once you know it') : [sel.dmg ? `${sel.dmg}${sel.n && sel.do !== 'strike' ? ` × ${sel.n}` : ''} damage` : '', sel.attack ? 'free' : `${cost(sel)} life force`, sel.attack ? '' : `${sel.wait} second rest`].filter(Boolean).join(', '), first = after(s.cls, chosen), stuck = first && !knows(s, first), nameOf = (k) => (SKILLS[k] ?? PASSIVES[k]).name;
    return [h('.sf-slots', { role: 'group', 'aria-label': 'Your buttons' }, ['attack', ...SLOTS].map(slot)),
      h('.sf-picked', {}, h('div', {}, h('b', {}, gift && !mine ? '?' : sel.name), h('span', {}, gift && !mine ? 'You can feel where it would go. That is all.' : `${sel.about}.`), h('small', {}, gift && !mine ? '' : stat)), gift && !mine ? h('small', {}, `${gift[2]}.`) : mine && passive ? h('small', {}, gift ? 'Nobody taught you this.' : 'Nothing to press. It just works.') : mine ? h('small', {}, sel.attack ? 'Click the first button up there to use it.' : 'Click a button up there to put it on, or drag it.') : TAUGHT.includes(chosen) ? h('small', {}, 'Somebody in Highcrown can teach you this') : stuck ? h('small', {}, `Learn ${nameOf(first)} first`) : btn('sf-small', left > 0 ? 'Learn it (1 point)' : 'Needs a skill point', () => { if (points() > 0) { sound.play('win'); again(() => { s.skills[chosen] = 1; }); } }, { disabled: left <= 0 })),
      h('.sf-row.sf-spare', {}, h('p.sf-fine', {}, h('b', {}, `${left} skill point${left === 1 ? '' : 's'}. `), 'One for each level, and one for each set of brass eyes.'), Object.keys(s.skills).some((k) => s.skills[k] && !TAUGHT.includes(k)) ? btn('sf-small', 'Take my points back', () => { for (const k of Object.keys(s.skills)) if (!TAUGHT.includes(k)) delete s.skills[k]; sound.play('page'); again(); }) : null),
      h('.sf-tree', {}, [['Attacks', P.attacks], [BRANCHES[s.cls][0], P.skills.filter((k, i) => i % 2 === 0)], [BRANCHES[s.cls][1], P.skills.filter((k, i) => i % 2)], ['Always on', P.passives]].map(([name, l], i) => h(`.sf-branch${i ? '.line' : '.line.first'}`, {}, h('h2', {}, name), l.map(node)))),
      h('.sf-anybody', {}, h('h2', {}, 'Anybody can learn these'), h('.sf-lane', {}, [...SHARED, ...SHARED_PASSIVES].map(node))),
      h('.sf-gift', {}, h('h2', {}, 'Only you'), h('p', {}, woke.length < 3 ? 'Nobody else on Mirrormere can do this. Nobody else anywhere, as far as you know.' : woke.length < 6 ? 'It is not in any book. It was there before you were in the basket.' : 'Somebody must have been able to do all of this once. You would like to ask them.'), h('.sf-lane', {}, GIFT.map(star)))];
  }
  /** The notebook has two halves: what you've found out about the world, and what you've found out about yourself. */
  let half = 'Secrets';
  const notesTab = () => { const mine = written(s), pick = (k, n) => btn(`sf-chipbtn${half === k ? '.on' : ''}`, `${k} (${n})`, () => { half = k; sound.play('page'); journal('Notebook'); }, { 'aria-pressed': String(half === k) }); s.seen.diary = mine.length; return [h('.sf-chips', {}, pick('Secrets', s.notes.length), pick('Dear Nobody', mine.length)), ...(half === 'Secrets' ? secrets() : [h('p.sf-fine', {}, 'Nobody else reads this one.'), ...[...mine].reverse().map(([, t, text]) => h('article.sf-diary', {}, h('h2', {}, t), text.split('\n').map((l) => h('p', {}, l)))), mine.length ? null : h('p', {}, 'Nothing written yet. There are nine eggs.')])].filter(Boolean); };
  const secrets = () => { const got = Object.keys(LORE).filter((k) => s.notes.includes(k)), edge = Object.values(EDGES).filter(([k]) => s.notes.includes(k)); return [h('p.sf-fine', {}, `${got.length} of ${Object.keys(LORE).length} stories about Evermade and the Blank Years. They can't all be true.`), h('ul.sf-notes', {}, [...got.map((k) => LORE[k]), ...edge.map((e) => e[1])].map((t) => h('li', {}, t)))]; };

  /** Your bag: how you're doing, what your gear needs next, and everything you carry. */
  const life = () => Math.round((100 + 15 * (s.boosts.heart ?? 0) + 15 * (s.gear.armour ?? 0) + gifts(s).hp) * strength(s, 'health')), force = () => Math.round((95 + 5 * s.lvl + gifts(s).force) * strength(s, 'force'));
  function bag() {
    const own = Object.keys(s.own).filter((k) => TREASURES[k]), hats = [...LOOKS.hat.map(([k]) => k).filter((k) => ['band', 'bare', s.first].includes(k)), ...s.hats.filter((k) => k !== 'cape')], cell = (k, name, about, o = {}) => (o.fn ? btn(`sf-ware${o.on ? '.on' : ''}`, [itemArt(k), h('b', {}, name), about ? h('span', {}, about) : null].filter(Boolean), o.fn, { 'aria-pressed': String(!!o.on) }) : h('.sf-ware', {}, itemArt(k), h('b', {}, name), h('span', {}, about)));
    const again = (f) => () => { f(); hop = now; store(); calm(); hud(); const y = view.scrollTop; bag(); view.scrollTop = y; }, pct = (n) => `${n >= 1 ? '+' : ''}${Math.round((n - 1) * 100)}%`;
    const gear = (k) => {
      const U = UPGRADES[k], n = s.gear[k] ?? 0, st = U.steps[n], kits = s.bag[k] ?? 0, up = () => { s.gear[k] = n + 1; sound.play('win'); toast(`${U.name}: level ${n + 1}`, U.gives); }; if (!st) return h('.sf-gear', {}, itemArt(k), h('div', {}, h('b', {}, `${U.name}, level ${n}`), h('span', {}, 'As good as it gets.')));
      const need2 = Object.keys(PARTS_BAG).filter((q) => st[q]), ok = s.lvl >= st.lvl && need2.every((q) => s.parts[q] >= st[q]);
      return h('.sf-gear', {}, itemArt(k), h('div', {}, h('b', {}, `${U.name}, level ${n}`), h('span', {}, `Next: ${U.gives}`), h('.sf-needs', {}, st.lvl > 1 ? h(`span${s.lvl >= st.lvl ? '.ok' : ''}`, {}, `Level ${st.lvl}`) : null, need2.map((q) => h(`span${s.parts[q] >= st[q] ? '.ok' : ''}`, {}, `${PARTS_BAG[q][0]} ${Math.min(s.parts[q], st[q])}/${st[q]}`)))),
        h('.sf-row', {}, btn('sf-small', 'Make it better', again(() => { for (const q of need2) s.parts[q] -= st[q]; up(); }), { disabled: !ok }), kits ? btn('sf-small.on', `Use ${GOODS[k].name.toLowerCase()} (${kits})`, again(() => { s.bag[k]--; up(); })) : null));
    };
    const stats = [['Level', `${s.lvl}, ${s.cls ? CLASSES[s.cls].name : 'no class'}`], ['Health', life()], ['Life force', force()], ['Damage', pct(might())], ['Rest between specials', pct(quick())], ['Specials you can carry', `${opened(s).length} of 4`], ['Awards', earned(s)]], drinks = ['health', 'swift'].filter((k) => s.bag[k]);
    panel('bag', h('.sf-row.sf-head', {}, h('h1', {}, `${s.name}'s bag`), h('b.sf-coins', {}, h('i.sf-coin'), String(s.coins)), btn('sf-small', 'Close', close)),
      h('.sf-stats', {}, stats.map(([k, v]) => h('div', {}, h('span', {}, k), h('b', {}, String(v))))), h('h2', {}, 'Gear'), h('.sf-gears', {}, gear('forge'), gear('armour')),
      h('h2', {}, 'Materials'), h('.sf-shelf.small', {}, Object.entries(PARTS_BAG).map(([k, [name, from2]]) => cell(k, `${name} × ${s.parts[k]}`, from2))),
      h('h2', {}, 'Things you carry'), own.length || drinks.length ? h('.sf-shelf.small', {}, drinks.map((k) => cell(k, `${GOODS[k].name} × ${s.bag[k]}`, 'For fights')), own.map((k) => cell(k, ...TREASURES[k]))) : h('p.sf-fine', {}, 'Nothing yet. Not even an apple.'),
      h('h2', {}, 'Hats and capes'), h('.sf-shelf.small', {}, hats.filter((k, i) => hats.indexOf(k) === i).map((k) => cell(k === 'band' ? 'none' : k, GOODS[k]?.name ?? LOOKS.hat.find((q) => q[0] === k)[1], '', { on: s.look.hat === k, fn: again(() => { s.look.hat = k; }) })), s.hats.includes('cape') ? cell('cape', 'Cape', '', { on: s.look.cape, fn: again(() => { s.look.cape = !s.look.cape; }) }) : null),
      h('p.sf-fine', {}, 'To change the rest of your look, find a wardrobe: at a tailor, at a smithy, or in a room of your own.'));
  }

  const FAR = { thistledown: ['Thistledown', 'fallen'], frostlight: ['Frostlight Isle', 'light'], glass: ['The Glass Desert', 'glass'], cogwater: ['Cogwater', 'cogwater'], stair: ['The Listening Stair', 'stair'], evermade: ['Evermade', 'maud'] };
  /** Can you call a ship from where you're standing? */
  const port = () => (inside ? !!(ROOMS[inside.key].inn || ROOMS[inside.key].buy || ROOMS[inside.key].lock) || (MAIN.includes(s.isle) && s.step.highcrown >= 6) : !!WORLD[s.isle].lead || MAIN.includes(s.isle) && (s.isle !== 'highcrown' || s.step.highcrown >= 6));
  function openMap() {
    const dock = port(); leavePlace(); mode = 'map'; store(); walkBox.hidden = true; hush(); sound.music('story');
    const places = [...Object.entries(WORLD).filter(([k, w]) => !(w.hidden || w.lead) || reached(s, k)).map(([key, w]) => { const of = w.quest.findIndex((q) => q.end), ok = reached(s, key), told = heard(s, key), n = of < 0 ? w.quest.length : of; return { key, name: w.name, hub: key === 'highcrown' && told, done: Math.min(s.step[key], n), of: told && ok ? n : 0, state: key === s.isle ? 'here' : !told ? 'unknown' : ok ? 'open' : 'shut', note: key === s.isle ? 'You are here' : !told ? (w.hidden && ok ? 'Something is there' : 'Ask around') : ok ? (s.step[key] >= n ? 'Finished' : 'Open') : 'Progress to unlock' }; }), ...Object.entries(FAR).map(([key, [name, k]]) => ({ key, name, state: s.notes.includes(k) ? 'heard' : 'unknown', note: s.notes.includes(k) ? 'Not open yet' : 'Ask around' }))];
    const back = () => through(() => { view.hidden = true; walkBox.hidden = false; load(s.isle, s.x); }); let gone = false;
    const map = atlas({ places, here: s.isle, bridge: s.step.mirrormere >= 10, spans: Object.entries(WORLD).filter(([k, w]) => w.hidden && reached(s, k)).map(([k, w]) => [w.by, k]), pick(p) {
      if (gone) return; const w = WORLD[p.key], unknown = p.state === 'unknown', way = p.state === 'open' ? passage(s, p.key, dock) : null, go = way === 'sea' || way === 'sky'; sound.play('page'); const from = document.activeElement, shut = () => { card.remove(); from?.focus?.({ preventScroll: true }); };
      const card = islandCard({ place: p, unknown, about: unknown ? (w?.hidden ? 'There is something out there that no map has. Somebody on the nearest island might know what it is called.' : 'You have not heard about this place. Somebody out there has.') : w ? w.about : RUMOURS.find((q) => q[0] === p.name)[1], hard: unknown ? 0 : w ? w.level ?? 1 : p.key === 'evermade' ? 5 : 4, prize: unknown ? null : w?.quarter, won: !!s.own[w?.quarter], close: shut,
        label: p.state === 'here' ? 'Keep playing' : way === 'sky' ? 'Take the sky ship' : 'Set sail', note: p.state === 'shut' ? 'Progress to unlock.' : p.state === 'open' && !go ? way : p.state === 'open' && w.level > s.lvl ? `Best at level ${w.level}. You are level ${s.lvl}.` : '',
        go: p.state === 'here' ? () => { shut(); back(); } : go ? () => { shut(); gone = true; sound.play('turn'); map.go(p.key, () => mode === 'map' && (way === 'sea' ? sail(p.key) : fly(p.key)), way === 'sky'); } : null });
      view.append(card); card.querySelector('.sf-row button:last-child').focus({ preventScroll: true });
    } });
    view.hidden = false; view.className = 'sf-screen atlas'; view.replaceChildren(map.el, h('.sf-row.sf-head', {}, btn('sf-small', 'Back to the island', back), h('h1', {}, WORLD_NAME)), h('p.sf-mapinfo', { 'aria-live': 'polite' }, s.own.coin4 ? 'The coins are all pointing at the middle.' : dock ? 'Choose an island to travel to' : 'You can look, but ships only pick up from a capital or an inn'));
  }
  /** The small sky ship that hops between places you have already walked to. */
  const fly = (to) => through(() => { view.hidden = true; walkBox.hidden = false; s.x = null; load(to); buildHud(); toast('The sky ship puts you down', WORLD[to].name); }, true);
  function finale() { through(() => { openMap(); view.append(h('.sf-result.sf-end', {}, h('h2', {}, 'End of the first part'), h('p', {}, `Four seals, four cold coins, and a hole in the middle of the map with a light going round inside it. ${WORLD_NAME} has a bigger secret than falling islands, and now it knows your name.`), h('p.sf-fine', {}, 'You can keep exploring, and there is plenty left to find.'), h('.sf-row', {}, btn('sf-go', 'Keep exploring', (e) => e.target.closest('.sf-end').remove())))); sound.play('win'); }); }

  // ---------- being made ----------
  /** The very start: you drop out of the sky onto a tiny island, decide who you are, then what you're good at. */
  function born() {
    W = { name: '', about: '', people: [], fights: {}, edges: {}, start: 30 }; isle = perch(); place = stage.go(paperPlace(isle)); people = []; things = []; items = []; coins = []; folk = []; bird = balloon = race = trip = null; walkBox.hidden = true; sound.music('story');
    drop(mid(30)); mode = 'create'; made = { t: now, land: now + (CALM ? 0 : 2.3), cls: null }; W.edges = { left: 0, right: isle.land.w }; const x = X(hero.x), y = Y(hero.y);
    if (!CALM) { stage.shot([x + 3, y + 30, 32], [x, y + 25, -20], { cut: true }); shotAt = 'free'; setTimeout(() => { if (mode === 'create') shotAt = null; }, 900); }
    setTimeout(() => on && mode === 'create' && design(() => classes()), CALM ? 0 : 2900);
  }
  function show(el) { view.hidden = false; view.className = 'sf-screen maker'; view.replaceChildren(el); }
  /** again: you're already in the world and only want a new look. */
  function design(done, again = false) {
    const taken = new Set(Object.values(WORLD).flatMap((w) => w.people.map((p) => p.name.toLowerCase()))); mode = 'create'; trying = null; turned = 0; made ??= { t: -9, land: -9, cls: null }; made.cls = null; walkBox.hidden = true; hush();
    show(designer({ look: s.look, name: s.name === 'You' ? '' : s.name, hats: again ? s.hats.filter((k) => k !== 'cape') : [], back: again, spin: (d) => { turned += d * .8; }, touched(all) { hop = now; sound.play(all ? 'spark' : 'click'); burst(hero.x, hero.y - 30, all ? '#ffce4a' : '#ffffff', all ? 18 : 6); },
      done(name) { name ||= 'Ash'; if (taken.has(name.toLowerCase()) || /^(you|me)$/i.test(name)) return 'Somebody here already has that name. Try another.'; s.name = name; s.first = s.look.hat; if (again) { made = null; store(); drop(hero.x, hero.y); return close(); } sound.play('spark'); done(); } }));
    if (!touch) view.querySelector('.sf-makertabs button').focus({ preventScroll: true });
  }
  function classes() {
    mode = 'create'; turned = 0; show(classPicker({ name: s.name, cls: s.cls, chosen(k) { made.cls = k; hop = now; sound.play('turn'); burst(hero.x, hero.y - 30, { mage: '#8ff0ff', storm: '#9ff4ff', breaker: '#ffb347' }[k] ?? '#ffce4a', 14); }, back: () => design(() => classes()),
      done(k) { s.cls = k; s.made = true; sound.play('win'); view.hidden = true; made.off = now; hop = now; store(); setTimeout(() => through(() => { made = null; walkBox.hidden = false; practise(); }, true), CALM ? 0 : 1500); } }));
  }

  // ---------- the year before: learning to walk, jump, pick up, talk, hit, and jump off nothing ----------
  const LESSONS = Object.keys(PRACTICE.lessons);
  function practise() {
    leavePlace(); W = { ...PRACTICE }; isle = W.build(); place = stage.go(paperPlace(isle)); trip = null; s.x = null; drill = 0; const L = isle.land; people = W.people.map((p) => ({ ...p, body: new Figure(), yaw: -Math.PI / 2 })); things = []; coins = []; folk = []; doors = []; items = W.items.map((t) => ({ ...t, x: mid(t.c), y: footing(L, t) }));
    W.edges = { left: mid(10), right: mid(98) }; bird = balloon = race = null; drop(mid(W.start)); eyes = [{ i: 9, straw: true, x: mid(W.straw), x0: mid(W.straw), y: footing(L, { c: W.straw }) - 36, go: 0, lit: false, hidden: true }]; sound.music(W.music); buildHud(); arrive(W.name, W.about); hud(); store();
    setTimeout(() => on && drill === 0 && mode === 'walk' && say(PRACTICE.start_talk, hud), CALM ? 600 : 2600);
  }
  function learned(k) { if (LESSONS[drill] !== k) return; drill++; sound.play('win'); burst(hero.x, hero.y - 40, '#ffce4a', 14); say(PRACTICE.lessons[k], () => (drill >= LESSONS.length ? grown() : hud())); }
  function grown() { s.step.practice = 7; store(); busy = true; through(() => { busy = false; load('mirrormere', mid(WORLD.mirrormere.start)); buildHud(); morning(); }, true); }
  /** Your birthday, if you haven't had it yet. */
  function morning() { if (s.isle === 'mirrormere' && step() === 0 && !s.own.wheel) setTimeout(() => on && mode === 'walk' && !inside && step() === 0 && !s.own.wheel && birthday(), 2600); }
  const lessonText = () => { const k = (n) => keyFor(n); return touch ? ['Hold ▶ to walk over to Pip', 'Hold Jump to go over the log', 'Walk into the kite string to pick it up', 'Stand by Tobin and tap Use to talk', 'Tap your attack to hit the straw man', 'Hold Block until a turnip bounces off', 'Get the kite: tap Jump, then Jump again in the air'][drill] : [`Walk over to Pip: hold ${k('left')} or ${k('right')}`, `Jump over the log: ${k('jump')}. Hold it to go higher`, 'Walk into the kite string to pick it up', `Stand next to Tobin and press ${k('use')} to talk`, `Hit the straw man: click, or press ${k('hit')}`, `Block a turnip: hold the right mouse button, or ${k('guard')}`, `Get the kite: press ${k('jump')}, then ${k('jump')} again in the air`][drill]; };

  /** The first scene: who you are, and the morning it all lets go. */
  function birthday() { say([['', 'Mirrormere. Year 212. Sixteen years ago, one night, somebody knocked on the door of the long house.'], ['', 'There was nobody there. There was a basket, and you were in it, with a little brass wheel on a string. Nobody ever found out why.'], ['', 'So you stayed. Nettie burned the porridge, Tobin built things, Pip turned up two winters later, and it was home.'], ['', 'Today you are sixteen. In Cloudreach that means you are grown. There was going to be cake.']], () => { s.own.wheel = 1; event('fall', () => say([['', 'Every island in the sky that has no bridge drops at once. Then it stops, as if it had thought better of it.'], ['', 'You were halfway down the steps. The steps moved and you did not. You put your foot down on nothing, and the nothing held. It always does, for you. You have stopped asking why.'], ['me', '...Not a good day to stop practising.'], ['me', "That's Pip, shouting. By the lake."]], store)); }); }

  // ---------- fights ----------
  const might = () => (s.own.gauntlet ? 1.15 : 1) * (1 + .08 * (s.boosts.might ?? 0) + .1 * (s.gear.forge ?? 0)), quick = () => (s.own.boots ? .8 : 1) * (1 - .06 * (s.boosts.feet ?? 0)) * (1 - .06 * (s.boosts.mind ?? 0));
  let stopped = 0;
  const setup = (o = {}) => new Brawl({ land: isle.land, hero, water: sim.water, gifts: gifts(s), hp: life(), force: force(), power: might(), quick: quick(), loads: loadout(s), ...o });
  /** Between fights: the same attack, with nobody to hit. It still opens things. */
  function calm() { brawl = s.cls ? setup() : null; if (brawl) combat.build(brawl, { open: opened(s) }); combat.acts.hidden = !brawl; combat.meters.hidden = true; walkBox.classList.remove('fighting'); }
  const actor = (n, side) => Object.values(WORLD).flatMap((w) => w.people).find((p) => p.name === n) ?? { who: n, name: n, nation: side, hat: 'hood' };
  function fight(key, done, { near = false } = {}) {
    const F = key === 'job' ? job().fight : W.fights[key], L = isle.land, side = F.side ?? 'ember', x0 = hero.x, y0 = hero.y, looks = {}, spot = (x, y) => { const f = L.floorAt(x, y - 70); return f != null && Math.abs(f - y) < 70 ? f : null; };
    const friends = []; let back = 60; for (const n of call(F.allies, s) ?? []) { let x = x0, y = null; for (let q = 0; q < 6 && y == null; q++) { x = x0 - back; y = spot(x, y0); back += 45; } friends.push({ name: n, x: y == null ? x0 : x, y: y ?? y0 }); looks[n] = personLook(actor(n)); }
    const foes = call(F.foes, s).map(([n, c, hp, o = {}, r]) => { looks[n] = personLook(actor(n, side)); return { name: n, hp, x: mid(c), y: footing(L, { c, r }), kind: o.kind ?? 'grunt', wave: o.wave, boss: o.boss }; });
    const start = () => {
      const [c0, c1] = F.c; keys.clear(); hero.loose = false; actors = []; brawl = setup({ foes, friends, prizes: !F.spar, lives: F.spar ? 1 : s.hearts, level: F.level, bounds: [Math.min(mid(c0), x0 - 60), Math.max(mid(c1), x0 + 60)] }); bout = { key, done, near, F, x0, y0, names: new Set([...foes, ...friends].map((f) => f.name)), end: 0 };
      mode = 'fight'; talkBox.hidden = true; walkBox.hidden = false; walkBox.classList.add('fighting'); combat.setLooks(looks); combat.build(brawl, { fighting: true, open: opened(s), potions: s.bag }); buildHud(); arriveEnd = 0; stage.glide(.6); sound.play('turn'); sound.music(F.music); if (!foes.some((f) => f.boss)) toast(F.spar ? 'Practice bout' : 'Fight!', F.brief);
    };
    F.talk && !cool[key] ? say(F.talk, start) : start();
  }
  function endFight() {
    const { key, done, near, F, x0, y0 } = bout, won = brawl.over === 0, best = brawl.best; if (won) for (const c of brawl.loot) if (c.kind === 'coin') s.coins++; s.combo = Math.max(s.combo, best); const L = isle.land, at = [hero.x, hero.y], after = (x, y) => { overlay.hidden = true; drop(x, y); stage.glide(.5); buildHud(); sound.music(W.music); hud(); };
    const leave = () => { after(x0, y0); cool[key] = 1; if (near) { const y = L.floorAt(x0 - 120, y0 - 70); drop(y != null && Math.abs(y - y0) < 70 ? x0 - 120 : x0, y != null && Math.abs(y - y0) < 70 ? y : y0); } };
    if (!won && !F.spar) {
      if (bout.fled && s.hearts > 1) { s.hearts--; store(); leave(); return toast('You ran for it', `It cost you a heart. ${s.hearts} left.`); }
      mode = 'result'; keys.clear(); sound.play('lose'); const { coins, weak } = perish(s); s.got.carried = 1; store(); const to = WORLD[s.city].name;
      return ui.result('Out of hearts', `You wake up in ${to}. Somebody carried you. Nobody saw who. ${coins ? `Your purse is ${coins} coin${coins === 1 ? '' : 's'} lighter.` : `You had no coins to lose, so it cost you something else: ${weak.pct}% less ${weak.k === 'force' ? 'life force' : 'health'}, for ${Math.round((weak.until - Date.now()) / 60000)} minutes.`} You have one heart left. Watch the sky for more.`, btn('sf-go', `Wake up in ${to}`, () => { bout = null; through(() => { overlay.hidden = true; s.x = null; load(s.city); buildHud(); }); }));
    }
    if (!won) { mode = 'result'; keys.clear(); sound.play('lose'); return ui.result('You wake up cross', `Knocked cold, but fine. ${s.bag.health ? 'You have a health potion you could use.' : 'A health potion might help. Shops sell them.'} You can also change your skills in your journal.`, btn('sf-go', 'Try again', () => { after(x0, y0); fight(key, done, { near }); }), btn('sf-small', 'Not now', leave)); }
    s.xp += F.xp ?? 0; s.coins += F.coins ?? 0; if (!F.spar && key !== 'job') s.won[key] = 1; sound.play('win'); const ok = L.floorAt(at[0], at[1] - 30) != null; after(ok ? at[0] : x0, ok ? L.floorAt(at[0], at[1] - 30) : y0); const got = loot(F.spar ? { iron: 1 } : { iron: 2, cloth: 1 }); store(); toast('You win', `${key === 'job' ? got : `+${F.coins} coins, +${F.xp} experience, ${got}`}${best > 4 ? `. Best run: ${best} hits` : ''}`); const next = () => { if (F.gift) a.give(F.gift); done?.(); }; F.won ? say(F.won, next) : next();
  }
  function pause() { if (mode !== 'fight') return; mode = 'pause'; keys.clear(); brawl.charge = null; ui.result('Paused', 'Take your time. Nobody will hit you.', btn('sf-go', 'Keep fighting', resume), btn('sf-small', bout.F.spar ? 'Give up' : s.hearts > 1 ? 'Run away (costs a heart)' : 'Give up your last heart', () => { overlay.hidden = true; bout.fled = true; brawl.over = 1; mode = 'fight'; endFight(); })); }
  function resume() { overlay.hidden = true; mode = 'fight'; }

  /** Your attack button, in a fight or out of one. */
  const ready = () => brawl && (mode === 'fight' || (mode === 'walk' && !busy)), aiming = (onButton) => { const o = { targets: eyes.filter((e) => !e.lit && !e.done).map((e) => [e.x, e.y]) }; if (onButton || !pointer || touch) return o; const p = stage.spot(stage.pos.clone().set(X(hero.x), Y(hero.y) + .75, 0)); if (!p) return o; const dx = pointer[0] - p[0], dy = p[1] - pointer[1]; o.face = dx < 0 ? -1 : 1; o.el = Math.atan2(dy, Math.abs(dx)); return o; };
  let lit = 0;
  const combat = createCombat({ stage, shield(hit) { if (hit != null) lit = now + .3; return Math.max(0, (lit - now) / .3); }, bits: () => bits, pause, stop(n) { stopped = n; }, wave(list, by) { if (!by) toast(list.length > 1 ? `Here come ${list.length} more` : 'Here comes another', ''); }, press(slot, onButton) { if (!ready()) return; if (slot === 'health' || slot === 'swift') return drink(slot); if (slot === 'block') return brawl.block(guarding = true); guarding = false; if (slot !== 'attack' && !brawl.loads[slot]) { if (!opened(s).includes(slot)) toast('Not open yet', `${SPECIALS[slot][0]}.`); return; } heldBy = { slot, onButton }; brawl.press(slot, aiming(onButton)); }, release(slot) { if (slot === 'block') { guarding = false; return brawl?.block(false); } if (heldBy?.slot !== slot) return; const { onButton } = heldBy; heldBy = null; if (brawl?.charge) brawl.release(aiming(onButton)); } });
  function drink(k) { if (mode !== 'fight' || !(s.bag[k] > 0) || brawl.me.hp <= 0) return; if (k === 'health' && brawl.me.hp >= brawl.me.maxHp) return toast('You feel fine', 'Save it for later.'); s.bag[k]--; brawl.drink(k); sound.play('pickup'); combat.drunk(k, s.bag[k]); store(); }

  // ---------- old eyes: brass things that open when you hit them ----------
  function setEyes() {
    const E = W.eyes, L = isle.land; eyes = []; if (!E) return; const done = !!s.got[`${s.isle}eyes`]; eyes = E.at.map(([c, up, r, name, go = 0], i) => ({ i, x: mid(c), y: footing(L, { c, r }) - up * 40, x0: mid(c), go, name, lit: done, done })); if (E.gate && !done) { const [c0, c1, r0, r1] = E.gate; for (let r = r0; r <= r1; r++) isle.line(c0, c1, r, B.brick ?? B.block); place.redraw([c0]); }
    if (W.wake) { const { c, up, step: n } = W.wake; if (step() <= n) eyes.push({ wake: n, i: 9, x: mid(c), x0: mid(c), y: footing(L, { c }) - up * 40, go: 0, lit: false, hidden: true }); }
  }
  function litEye(e) {
    const E = W.eyes; if (e.dummy) { if (now < (e.sore ?? 0)) return; e.sore = now + .22; e.n = (e.n ?? 0) + 1; sound.play('hurt'); stage.jolt = Math.max(stage.jolt, .08); burst(e.x, e.y, '#ffe08a', 14); return toast(e.n % 10 ? `Hit ${e.n}` : `${e.n} hits`, e.n % 10 ? '' : 'The straw man has had enough. You can keep going.'); } e.lit = true; sound.play('spark'); burst(e.x, e.y, '#8ff0ff', 16); if (e.straw) { e.done = true; return learned('hit'); } if (e.wake != null) { e.done = true; return W.wake.then(a); }
    const all = eyes.filter((q) => q.wake == null); if (E.order && all.some((q) => !q.lit && E.order.indexOf(q.name) < E.order.indexOf(e.name))) { for (const q of all) q.lit = false; sound.play('lower'); return toast('They all go dark', E.hint); }
    if (all.every((q) => q.lit)) { for (const q of all) q.done = true; s.got[`${s.isle}eyes`] = 1; s.extra++; s.coins += 25; s.xp += 20; sound.play('win'); stage.jolt = .5; if (E.gate) { const [c0, c1, r0, r1] = E.gate, land = isle.land; for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) { land.cells[r * land.cols + c] = 0; burst(mid(c), land.top(r) + 10, '#c9a66a', 7); } place.redraw([c0, c1]); } const dust = loot({ dust: 2 }); store(); hud(); toast(E.open, `+1 skill point, +25 coins, ${dust}`); const found = Object.values(WORLD).find((w) => w.hidden === woken(s) && !W.hidden); if (found) setTimeout(() => { if (!on || mode === 'map') return; toast('A bridge has woken up', `Somewhere past the far end of ${WORLD[found.by].name}. Nobody has put it on a map.`); sound.play('page'); }, 4600); }
    else { if (E.secs && !all.some((q) => q !== e && q.lit)) E.until = now + E.secs; toast(`${all.filter((q) => q.lit).length} of ${all.length}`, E.secs ? 'Quick, before they shut again!' : ''); }
  }
  const waking = () => !inside && W.wake && step() === W.wake.step && !!s.got.put;
  function watchEyes(ev) {
    const E = W.eyes; for (const e of eyes) { if (e.go) e.x = e.x0 + Math.sin(now * 1.1 + e.i * 2) * e.go; if (e.lit || e.done || (e.straw && LESSONS[drill] !== 'hit') || (e.wake != null && !waking())) continue; const near = (x, y, r) => Math.hypot(x - e.x, y - e.y) < r; if (brawl.shots.some((q) => near(q.x, q.y, 24 + q.r) || near(q.x - q.vx * TICK / 2, q.y - q.vy * TICK / 2, 24 + q.r)) || ev.some((v) => (v[0] === 'swing' && near(hero.x + hero.face * 24, hero.y - 26, v[2] + 6)) || (v[0] === 'boom' && near(v[1], v[2], v[3] + 16)))) { litEye(e); break; } }
    if (E?.secs && E.until && now > E.until) { E.until = 0; const some = eyes.filter((e) => e.lit && !e.done && e.wake == null); if (some.length) { for (const e of some) e.lit = false; sound.play('lower'); toast('Too slow', E.hint); } }
  }
  function levelUp() {
    s.xp -= need(s.lvl); s.lvl++; mode = 'level'; calm(); keys.clear(); sound.play('win'); const pick = (k) => { s.boosts[k] = (s.boosts[k] ?? 0) + 1; store(); overlay.hidden = true; mode = 'walk'; calm(); hud(); };
    overlay.hidden = false; overlay.replaceChildren(h('.sf-result', {}, h('h2', {}, `Level ${s.lvl}`), h('p', {}, `Pick what gets better. You also have ${points()} skill point${points() === 1 ? '' : 's'} to spend in your journal.`), h('.sf-choices', {}, Object.entries(BOOSTS).filter(([, b]) => !b[2] || b[2] === s.cls).map(([k, [n, about]]) => btn('sf-choice', [h('b', {}, n), h('span', {}, about)], () => pick(k)))))); overlay.querySelector('button').focus({ preventScroll: true });
  }

  // ---------- things that happen ----------
  const burst = (x, y, color, n = 10) => { for (let i = 0; i < n; i++) bits.push({ x: X(x), y: Y(y), z: 0, vx: (Math.random() - .5) * 5, vy: Math.random() * 5, born: now, life: .6 + Math.random() * .3, color, spark: 1 }); };
  function event(kind, cb) {
    mode = 'event'; walkBox.hidden = true; shotAt = 'free'; let wait = 2600; if (SCENES[kind]) wait = SCENES[kind](); else { stage.jolt = 1; sound.play('boom'); }
    if (kind === 'collapse') { const x = X(mid(123)); stage.shot([x - 3, Y(200) + 6, 21], [x, Y(200) + 1, -8], { ease: 2 }); setTimeout(() => { place.collapse(); stage.jolt = 1.2; sound.play('boom'); for (let i = 0; i < 60; i++) bits.push({ x: x + (Math.random() - .5) * 14, y: Y(200) - Math.random() * 1.5, z: -6 - Math.random() * 5, vx: (Math.random() - .5) * 2, vy: Math.random() * 2, born: now, life: 1.6 + Math.random(), color: ['#8a5f3c', '#8fa0a6', '#8fb344'][i % 3], size: .2 + Math.random() * .4 }); }, 900); wait = 4200; }
    else if (kind === 'bridge') { stage.shot([X(mid(299)) - 5, Y(160) + 5, 20], [X(mid(299)), Y(160), 0], { ease: 2 }); raising = { c: 288, at: now + .8 }; wait = 4600; }
    else if (!SCENES[kind]) shotAt = null;
    setTimeout(() => { if (!on) return; mode = 'walk'; shotAt = null; walkBox.hidden = false; if (kind === 'bridge') W.edges.right = mid(310); cb(); }, wait);
  }
  const soon = (ms, f) => setTimeout(() => on && place && f(), CALM ? ms * .6 : ms), pic = (name, c, o, z, up) => { const p = { name, c, o, z, up, r: isle.top[Math.round(c)] ?? 30, tag: 'event' }; place.add([p]); return p; }, slideTo = (p, a0, b0, secs, end) => moving.push({ p, a: a0, b: b0, t0: now, secs, end });
  /** The ship from Highcrown, hanging over the orchard for as long as the general is here. */
  function callShip() { warship = pic('ship', 104, { w: 17, stripe: '#6d63a8' }, -9, 4.5); warship.x = mid(104); }
  const drops = (list, x, y) => list.forEach(([n, c, , , r], i) => soon(i * 450, () => { sound.play('jump'); actors.push({ look: personLook(actor(n, 'ember')), body: new Figure(), x0: x + (i - 1) * 40, y0: y, x1: mid(c), y1: footing(isle.land, { c, r }), t0: now, secs: .95, yaw: .4 - Math.PI }); }));
  /** Things you're meant to see happen. Each one points the camera and says how long it takes. */
  const SCENES = {
    fall() { // the morning the world lets go
      const x = X(hero.x), y = Y(hero.y); stage.shot([x + 5, y + 9, 24], [x + 16, y + 13, -60], { ease: 1.6 }); for (const m of place.far) m.userData.was = m.userData.y;
      soon(1500, () => { stage.jolt = 1.3; sound.play('boom'); sunk = { t: now, secs: 2.6, by: 14 }; for (let i = 0; i < 50; i++) bits.push({ x: x + (Math.random() - .5) * 30, y: y - Math.random(), z: -3 - Math.random() * 8, vx: (Math.random() - .5) * 3, vy: 2 + Math.random() * 3, born: now, life: 1.5 + Math.random(), color: ['#8a5f3c', '#8fa0a6', '#8fb344'][i % 3], size: .15 + Math.random() * .3 }); }); soon(2700, () => { stage.jolt = .8; sound.play('lower'); }); return 5200; },
    mend() { const E = eyes.find((e) => e.wake != null), x = X(E?.x ?? hero.x), y = Y(E?.y ?? hero.y); stage.shot([x - 4, y + 4, 21], [x, y + 3.5, -4], { ease: 2 }); glow = { x, y: y - 1, t0: now, secs: 4.2, color: '#8ff0ff' }; sound.play('win'); soon(900, () => { stage.jolt = .5; sound.play('boom'); sunk = { t: now, secs: 2.6, by: 2.4 }; }); return 4600; },
    sail() { // Skeg's ship: out of the cloud, over the anchor stone, and three raiders over the side
      const x = 255, X0 = X(mid(x)), g = Y(footing(isle.land, { c: x })), p = pic('ship', x, { w: 15, head: true, stripe: '#d8493f' }, -5, 0); stage.shot([X0 - 8, g + 6, 25], [X0 + 1, g + 5.5, -4], { ease: 1.8 }); sound.play('lower'); slideTo(p, [X0 + 24, g - 6], [X0 + 2, g + 8.5], 3); raider = p;
      soon(500, () => { stage.jolt = .3; for (let i = 0; i < 40; i++) bits.push({ x: X0 + 14 + (Math.random() - .5) * 14, y: g - 2 + Math.random() * 2, z: -4 + Math.random() * 3, vx: -2 - Math.random() * 3, vy: 1 + Math.random() * 4, born: now, life: 1.4 + Math.random(), color: '#ffffff', size: .5 + Math.random() * .7 }); });
      soon(3100, () => { stage.jolt = .4; sound.play('boom'); drops(W.fights.raid.foes.filter((f) => !f[3]?.wave), mid(x) + 40, footing(isle.land, { c: x }) - 230); }); soon(4800, () => { stage.jolt = .3; sound.play('step-hard'); }); return 5600; },
    away() { if (!raider) return 100; const m = raider.mesh, x = m?.position.x ?? 0, y = m?.position.y ?? 0; stage.shot([x - 9, y - 1, 24], [x + 2, y - 2.5, -4], { ease: 2 }); sound.play('turn'); slideTo(raider, null, [x + 34, y + 3], 3.4, () => { raider.gone = true; }); return 2900; },
    stone() { const t = things.find((q) => q.lever === 'star') ?? hero, x = X(mid(162)), y = Y(t.y); stage.shot([x, y + 2.5, 13], [x, y + 2, -3], { ease: 2.2 }); soon(700, () => { stage.jolt = .5; sound.play('boom'); slab = { x, y, t0: now }; }); return 4600; },
    ticks() { const x = X(hero.x), y = Y(hero.y); stage.shot([x + 1, y + 7, 25], [x + 8, y + 7, -30], { ease: 1.8 }); stage.jolt = 1.1; sound.play('boom'); crack = { x: x + 9, y: y - .5, t0: now }; for (let i = 0; i < 4; i++) soon(1500 + i * 800, () => { stage.jolt = .35; sound.play('click'); sound.play('lower'); crack.beat = now; }); return 5400; },
  };
  let raider = null, slab = null, crack = null;
  function scenes(b, dt) {
    for (const m of moving) { const q = Math.min(1, (now - m.t0) / m.secs), e = q * q * (3 - 2 * q), M = m.p.mesh; if (!M) continue; m.a ??= [M.position.x, M.position.y]; M.visible = true; M.position.x = m.a[0] + (m.b[0] - m.a[0]) * e; M.position.y = m.a[1] + (m.b[1] - m.a[1]) * e + Math.sin(now * 1.4) * .12; m.p.at = [M.position.x, M.position.y]; if (q >= 1 && !m.over) { m.over = true; m.end?.(); } } moving = moving.filter((m) => !m.over); for (const p of [raider, warship]) if (p?.mesh) { if (p.gone) { p.mesh.visible = false; p.up = -300; } else if (!moving.some((m) => m.p === p)) p.mesh.position.y += Math.cos(now * 1.4) * dt * .12; }
    for (const q of actors) { const k = Math.min(1, (now - q.t0) / q.secs), x = q.x0 + (q.x1 - q.x0) * k, y = q.y0 + (q.y1 - q.y0) * k * k; if (k >= 1 && !q.down) { q.down = true; sound.play('step-hard'); burst(q.x1, q.y1 - 4, '#ffffff', 8); } q.body.draw(b, dt, { ...q.look, x: X(x), y: Y(y), z: -.1, yaw: q.yaw, s: SIZE * (q.look.tall ?? 1), pose: k < 1 ? 'idle' : 'aim', weapon: 'kick', air: k < 1, vy: k < 1 ? -300 : 0, time: now }); }
    if (sunk && typeof sunk === 'object') { const q = (now - sunk.t) / sunk.secs; for (const m of place.far) if (sunk.by < 5 || m.position.z > -90) m.userData.y -= sunk.by * dt / sunk.secs; place.sea.position.y += (sunk.by > 5 ? .5 : -sunk.by * .22) * dt / sunk.secs; if (q >= 1) sunk = 0; }
    if (glow) { const q = (now - glow.t0) / glow.secs; if (q > 1) glow = null; else { const w = Math.sin(q * Math.PI); for (let i = 0; i < 200; i++) { const u = (i * .271 + now * 1.3) % 16; b.spark([glow.x + Math.sin(i * 5 + now * 3) * .9 * w, glow.y + u, -.7 + Math.cos(i * 3) * .3], (.5 - u * .018) * w, i % 3 ? glow.color : '#ffffff'); } } }
    if (slab) { const q = Math.min(1, (now - slab.t0) / 2.2); if (now - slab.t0 > 14) slab = null; else { const { x, y } = slab; b.lined = true; b.box([x, y + 1.7, -1.5], 3.4, 3.2, .1, '#2b2136'); const cols = ['#6d63a8', '#2fa39a', '#eeb33f', '#c94f4f']; for (let i = 0; i < 5; i++) { const p = x - 1.24 + i * .62; if (i === 4) { for (let j = 0; j < 5; j++) b.box([p + Math.sin(j * 9) * .12, y + .5 + j * .27, -1.42], .14, .1, .03, '#8d6a4b'); continue; } b.box([p, y + .95, -1.42], .3, .85, .05, cols[i]); b.ball([p, y + 1.6, -1.42], .17, '#e8b98a'); b.box([p, y + 1.8, -1.4], .3, .1, .06, '#ffce4a'); b.rod([p + .15, y + 1.1, -1.4], [p + .47, y + 1.1, -1.4], .05, '#e8b98a'); } b.box([x + q * 3.3, y + 1.7, -1.25], 3.5, 3.4, .16, '#c9a66a'); b.lined = false; for (let i = 0; i < 12; i++) b.spark([x - 1.6 + q * 3.3 + Math.sin(i + now * 9) * .15, y + i * .28, -1], .07 * (1 - q), '#fff4d2'); } }
    if (crack) { const g = now - crack.t0; if (g > 20) crack = null; else { const pulse = Math.max(0, 1 - (now - (crack.beat ?? -9)) * 2), n = Math.min(26, g * 30); for (let i = 0; i < n; i++) { const u = i * .42, e = Math.sin(i * 2.3) * .5 + Math.sin(i * .7) * .7; b.spark([crack.x + e, crack.y + u, -3.6], .17 + pulse * .22, i % 4 ? '#ff9a3c' : '#ffe89a'); } b.lined = true; const cx = crack.x, cy = crack.y + 5.2; for (let i = 0; i < 12; i++) { const w = i * .5236 + Math.floor(g * 1.25) * .26; b.rod([cx + Math.cos(w) * 1.1, cy + Math.sin(w) * 1.1, -3.5], [cx + Math.cos(w) * 1.55, cy + Math.sin(w) * 1.55, -3.5], .14, '#d9a441'); b.rod([cx + Math.cos(w) * 1.15, cy + Math.sin(w) * 1.15, -3.5], [cx + Math.cos(w + .52) * 1.15, cy + Math.sin(w + .52) * 1.15, -3.5], .16, '#b98030'); } b.lined = false; } }
    for (const e of eyes) { if (e.hidden) { if (waking() && mode === 'walk') for (let i = 0; i < 8; i++) { const q = i * .785 + now * 1.6; b.spark([X(e.x) + Math.cos(q) * .8, Y(e.y) + Math.sin(q) * .8, .2], .08 + Math.sin(now * 5) * .03, '#8ff0ff'); } continue; } const x = X(e.x), y = Y(e.y) + Math.sin(now * 1.5 + e.i) * .07, col = { star: '#ffffff', moon: '#b9c8f0', sun: '#ffce4a' }[e.name] ?? '#8ff0ff'; b.lined = true; b.ball([x, y, -.35], .38, '#b98030'); for (let i = 0; i < 8; i++) { const q = i * .785 + (e.lit ? now * 1.5 : 0); b.ball([x + Math.cos(q) * .42, y + Math.sin(q) * .42, -.35], .1, '#d9a441'); } b.ball([x, y, -.16], .25, e.lit ? '#eafcff' : '#3a3550', e.lit ? .25 : .08); b.lined = false; b.spark([x, y, .12], e.lit ? .2 + Math.sin(now * 5) * .03 : .07, col); }
  }
  function startRace() { s.seen.race = 1; race = { n: 0, until: now + 42 }; drop(mid(W.race[0]) - 200); toast('Ring every lamp. Go!'); sound.play('turn'); }
  function ambient() {
    if (now < nextEvent || mode !== 'walk' || trip) return; nextEvent = now + 45 + Math.random() * 40; const L = isle.land, d = Math.random() < .5 ? -1 : 1, x = hero.x + d * (260 + Math.random() * 200), y = x > 60 && x < L.w - 60 ? L.floorAt(x, hero.y - 150) : null, q = Math.random();
    if (s.isle === 'mirrormere' && step() < 10 && q < .35) { stage.jolt = .5; sound.play('lower'); sunk = { t: now, secs: 1.6, by: -.9 }; for (let i = 0; i < 26; i++) bits.push({ x: X(hero.x) + (Math.random() - .5) * 18, y: Y(hero.y) + (i % 2 ? 6 + Math.random() * 3 : -.6), z: -2 - Math.random() * 4, vx: (Math.random() - .5), vy: i % 2 ? -1 : 0, born: now, life: 1.4 + Math.random() * .6, color: ['#8a5f3c', '#8fa0a6', '#8fb344'][i % 3], size: .12 + Math.random() * .2 }); toast('The island sinks a little', 'The clouds are nearer than they were.'); }
    else if (y == null) nextEvent = now + 6; else if (q < .7) { bird = { x, y: y - 60 - 260, to: y - 44, dir: -d }; } else { balloon = { x, y: y - 520, to: y, kind: Math.random() < .6 ? 'coins' : 'health' }; toast('Something is floating down'); }
  }

  /** Short of a heart, look up. They come often, from somebody you haven't met. Yet. */
  function hearts() {
    if (s.weak && Date.now() >= s.weak.until) { s.weak = null; store(); calm(); toast('You feel like yourself again'); }
    if (heart && Math.abs(heart.x - hero.x) < 30 && Math.abs(heart.y - hero.y) < 60) {
      const first = !s.tags, tag = TAGS[s.tags++ % TAGS.length]; burst(heart.x, heart.y - 24, '#ff8a9a', 24); heart = null; nextHeart = now + 25 + Math.random() * 35; s.hearts = Math.min(HEARTS, s.hearts + 1); sound.play('win'); store(); hud();
      if (first) say([['', 'It is a heart, about the size of an apple, and it is warm. It goes in as if it had always been yours.'], ['', 'There is a ribbon on it, and on the ribbon a little brass wheel. Eleven teeth.'], ['me', '...That is my wheel. Mine is round my neck. This is another one.'], ['', `And a tag, in small neat writing: "${tag}"`], ['me', 'Hello?'], ['', 'There is nobody up there. There is only sky.']]); else toast('+1 heart', `The tag says: "${tag}"`); return;
    }
    if (heart) { if (heart.y >= heart.to && now > (heart.gone ??= now + 90)) { heart = null; nextHeart = now + 15; } return; }
    if (s.hearts >= HEARTS || trip || mode !== 'walk' || busy) { nextHeart = Math.max(nextHeart, now + 6); return; } if (now < nextHeart) return;
    const x = hero.x + (Math.random() < .5 ? -1 : 1) * (150 + Math.random() * 260), y = x > 60 && x < isle.land.w - 60 ? isle.land.floorAt(x, hero.y - 90) : null; if (y == null || Math.abs(y - hero.y) > 90 || y > sim.water) { nextHeart = now + 1; return; }
    heart = { x, y: y - 480, to: y }; toast('A heart is falling', 'Catch it before somebody else does.');
  }

  // ---------- on-screen bits ----------
  const chip = h('.sf-chip', { role: 'status' }), prompt = h('button.sf-prompt', { type: 'button', hidden: true, onclick: () => { sound.wake(); if (focus && mode === 'walk') use(focus); } }), bubble = h('.sf-bubble', { hidden: true }), toasts = h('.sf-toast', { 'aria-live': 'polite' }), banner = h('.sf-arrive', { 'aria-live': 'polite' }), padRow = h('.sf-pads'), buttons = h('.sf-row.sf-walkmenu');
  // you, in the corner: health, life force, experience, and under them your level and coins
  const gauge = (cls, name) => { const i = h('i'), n = h('span'), el = h(`.sf-gauge.${cls}`, { role: 'img', 'aria-label': name, title: name }, i, n); let was = ''; return { el, set(v, max, text) { const k = `${v}/${max}`; if (k === was) return; was = k; i.style.width = `${Math.max(0, Math.min(1, v / max) * 100).toFixed(1)}%`; n.textContent = text ?? `${Math.ceil(v)} / ${max}`; el.setAttribute('aria-label', `${name}: ${Math.ceil(v)} of ${max}`); } }; };
  const hpBar = gauge('hp', 'Health'), forceBar = gauge('force', 'Life force'), xpBar = gauge('xp', 'Experience'), level = h('span.sf-lvl'), purse = h('span.sf-purse'), lives = h('span.sf-lives', { role: 'img' }), ill = h('span.sf-ill', { hidden: true }), card = h('.sf-me', {}, h('.sf-gauges', {}, hpBar.el, forceBar.el, xpBar.el), h('.sf-worth', {}, level, purse, lives), ill);
  function vitals() {
    const m = brawl?.me; hpBar.set(m ? Math.ceil(m.hp) : life(), m ? m.maxHp : life()); forceBar.set(Math.floor(m ? m.force : force()), m ? m.maxForce : force()); xpBar.set(s.xp, need(s.lvl), `${s.xp} / ${need(s.lvl)} xp`);
    if (lives.dataset.n !== String(s.hearts)) { const lost = s.hearts < +lives.dataset.n; lives.dataset.n = s.hearts; lives.setAttribute('aria-label', `${s.hearts} of ${HEARTS} hearts`); lives.replaceChildren(...Array.from({ length: HEARTS }, (_, i) => { const g = glyph('heart'); g.classList.toggle('gone', i >= s.hearts); if (lost && i === s.hearts) g.classList.add('lost'); return g; })); }
    const left = s.weak ? Math.max(0, Math.ceil((s.weak.until - Date.now()) / 1000)) : 0, w = left ? `${s.weak.pct}% less ${s.weak.k === 'force' ? 'life force' : 'health'}, ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : ''; if (ill.textContent !== w) { ill.textContent = w; ill.hidden = !w; }
    const p = `${s.lvl}|${s.coins}`; if (purse.dataset.t !== p) { purse.dataset.t = p; level.textContent = `lvl ${s.lvl}`; purse.setAttribute('aria-label', `${s.coins} coins`); purse.replaceChildren(h('i.sf-coin'), String(s.coins)); }
  }
  walkBox.replaceChildren(combat.bars, h('.sf-corner', {}, card, combat.meters), chip, buttons, banner, toasts, bubble, prompt, h('.sf-walklow', {}, combat.acts, padRow)); let toastEnd = 0;
  function toast(t, more = '') { toasts.replaceChildren(h('b', {}, t), more ? h('span', {}, more) : ''); toasts.classList.add('on'); toastEnd = now + 2.4 + more.length * .035; }
  let fold = () => {}, arriveEnd = 0;
  /** The name of a place, across the middle of the screen, when you get there. */
  function arrive(t, about) { banner.replaceChildren(h('b', {}, t), h('span', {}, about)); banner.classList.remove('on'); void banner.offsetWidth; banner.classList.add('on'); arriveEnd = now + 4; }
  function buildHud() {
    const item = (g, label, key, fn) => btn('sf-round', [glyph(g), h('span', {}, label), key ? h('kbd', {}, keyFor(key)) : null].filter(Boolean), () => { fold(false); fn(); }), menu = h('.sf-fold', { hidden: true }, item('bag', 'Bag', 'bag', () => bag()), item('book', 'Journal', 'journal', () => journal()), item('map', 'Map', 'map', tryMap), item('friends', 'Friends', null, () => journal('Social')), item('gear', 'Settings', null, () => journal('Settings')), item('leave', 'Leave', null, ui.title));
    const chest = btn('sf-chest', [glyph('menu'), h('span', {}, 'Menu')], () => fold(menu.hidden), { 'aria-expanded': 'false' }); fold = (open) => { menu.hidden = !open; chest.setAttribute('aria-expanded', String(open)); chest.classList.toggle('on', open); };
    buttons.replaceChildren(trip && s.trips > 1 ? btn('sf-small', 'Skip the voyage', land) : drill != null ? btn('sf-small', 'Skip practice', () => mode === 'walk' && !busy && grown()) : '', chest, menu);
    const pad = (cls, text, label, k) => h(`button.sf-pad.${cls}`, { type: 'button', 'aria-label': label, oncontextmenu: (e) => e.preventDefault(), onpointerdown(e) { e.preventDefault(); try { this.setPointerCapture(e.pointerId); } catch {} sound.wake(); if (k === 'use') { if (focus) use(focus); } else hold(keys, k, true); }, onpointerup: () => hold(keys, k, false), onpointercancel: () => hold(keys, k, false) }, text);
    padRow.replaceChildren(pad('walk', '◀', 'Walk left', 'left'), pad('walk', '▶', 'Walk right', 'right'), pad('jump', 'Jump', 'Jump', 'jump'), pad('fire', 'Use', 'Talk or use', 'use'));
  }
  function tryMap() { if (trip) return toast('You are already sailing'); if (drill != null) return toast('Not yet', 'You are fifteen. You are not allowed past the fence.'); through(openMap); }
  /** What the current goal is, and where. */
  function aim() {
    if (drill != null) return { text: lessonText() ?? '', x: mid([27, 34, 42, 50, PRACTICE.straw, PRACTICE.straw, PRACTICE.tree][drill] ?? 27), y: hero.y };
    if (s.job?.on && !trip && !race && !waking()) { const J = job(), text = `Job: ${jobGoal()}`; if (J.isle !== s.isle) return { text: `${text}, on ${WORLD[J.isle].name}`, x: inside ? doors[0].x : null, y: hero.y }; if (J.to) { const p = people.find((q) => q.id === J.to && here(q)) ?? doors.find((d) => ROOMS[d.id.slice(3)]?.people?.some(([k]) => k === J.to)) ?? doors[0]; return { text, x: p.px ?? p.x ?? mid(call(p.c, s)), y: p.y ?? hero.y }; } if (inside) return { text, x: doors[0].x, y: hero.y }; if (J.fight) return { text, x: mid(J.fight.near), y: footing(isle.land, { c: J.fight.near, r: J.fight.r }) }; const i = items.filter((q) => q.job != null).sort((m, n) => Math.abs(m.x - hero.x) - Math.abs(n.x - hero.x))[0]; return { text, x: i?.x, y: i?.y }; }
    const now2 = quest(); if (now2?.where && !s.told[`${s.isle}:${step()}`] && !trip && !race) return { text: now2.goal, ask: true };
    if (inside) { const q = quest(), n = people.find((p) => p.id === q?.at) ?? things.find((t) => t.id === q?.at); if (n?.kind) return { text: q.goal, x: n.x, y: hero.y }; return { text: q?.goal ?? '', x: n ? n.px : doors[0].x, y: hero.y }; } if (trip) return { text: `Sailing to ${WORLD[trip.to].name}. Jump for anything that floats past` }; if (race) return { text: `Lamp ${race.n + 1} of ${W.race.length}. ${Math.max(0, Math.ceil(race.until - now))} seconds left`, x: mid(W.race[race.n]) };
    if (waking()) return { text: touch ? 'Hit the anchor stone with your attack' : `Hit the anchor stone: press ${keyFor('hit')} or click`, x: mid(W.wake.c) };
    const q = quest(); if (q?.wait) return { text: q.goal, x: W.edges.right }; if (!q) return { text: s.isle === 'mirrormere' ? 'Cross the bridge to Highcrown' : '', x: W.edges.right };
    if (q.end) { if (!MAIN.includes(s.isle) || s.isle === 'highcrown') return { text: q.goal }; return WORLD.highcrown.quest[s.step.highcrown]?.sail === s.isle ? { text: q.goal, x: W.edges.left } : { text: `You've finished ${W.name}` }; }
    const find = (id) => people.find((p) => p.id === id && here(p)) ?? things.find((t) => t.id === id) ?? doors.find((d) => ROOMS[d.id.slice(3)]?.people?.some(([k]) => k === id) || ROOMS[d.id.slice(3)]?.look?.some(([k]) => k === id)); let t = q.at ? find(q.at) : null, count = '';
    if (q.get) { const left = q.get.filter((k) => !s.own[k]); count = ` (${q.get.length - left.length} of ${q.get.length})`; t = items.filter((i) => left.includes(i.id)).sort((m, n) => Math.abs(m.x - hero.x) - Math.abs(n.x - hero.x))[0]; if (!t && left.includes('shard3')) t = find(s.own.apple ? 'goat' : 'apple') ?? items.find((i) => i.id === 'apple'); }
    if (q.clues) { count = ` (${s.clues?.length ?? 0} of ${Object.keys(q.clues).length})`; t = Object.keys(q.clues).filter((k) => !s.clues?.includes(k)).map(find)[0]; } if (q.levers) t = things.find((x) => x.lever === q.levers[0]);
    return { text: q.goal + count, x: q.exit ? W.edges[q.exit] : t ? t.x ?? mid(call(t.c, s)) : null, y: t?.y };
  }
  const hud = () => { if (!W || !hero) return; const t = aim(); let arrow = t.ask ? '?' : ''; if (prefs.hints && t.x != null) { const dx = t.x - hero.x, dy = (t.y ?? hero.y) - hero.y; arrow = Math.abs(dx) > 50 ? (dx < 0 ? '◀' : '▶') : dy < -70 ? '▲' : dy > 70 ? '▼' : '●'; } const text = `${arrow}|${t.text}`; if (chip.dataset.t !== text) { chip.dataset.t = text; chip.hidden = !t.text; chip.className = `sf-chip${arrow === '▶' ? ' right' : ''}`; chip.replaceChildren(h('b', { 'aria-hidden': 'true' }, arrow), h('span', {}, t.text, t.ask ? h('small', {}, 'Ask somebody the way') : null)); } vitals(); };

  // ---------- every frame ----------
  const far = () => { const k = { near: .78, normal: 1, far: 1.3 }[prefs.camera]; return (stage.w / stage.h < 1 ? 19 : 14) * k; };
  function camera() { const x = X(hero.x), y = Y(hero.y), d = far(); if (mode === 'talk') { const p = said && people.find((q) => q.name === said && here(q)), px = p ? X(p.px ?? mid(call(p.c, s))) : x, r = stage.w / stage.h < 1 ? 12 : 9, R = place.room, half = R ? Math.min(r * .364 * stage.w / stage.h - 1, (R.x1 - R.x0) / 2) : 0, m0 = Math.abs(px - x) < 14 ? (x + px) / 2 : x, m = R ? Math.max(R.x0 + half, Math.min(R.x1 - half, m0)) : m0; return [[m + .8, y + 2.9, r], [m, y + 2.05, 0]]; } if (mode === 'sheet' || mode === 'create' || made?.off) { // the panel covers one side (or the bottom on a phone), so stand in the middle of what's left
      const tall = stage.w < 760 || stage.w / stage.h < 1, panel = made?.off ? 0 : mode === 'create' ? 470 : Math.min(stage.w * .62, view.classList.contains('shop') ? 760 : 640), D = tall ? 12 : mode === 'create' ? 6.6 : 7.4, half = D * .364; if (made?.off) return [[x, y + 1.9, 7], [x, y + 1.3, 0]];
      if (tall) return [[x, y + 1.2 - half * .52, D], [x, y + 1.2 - half * .52, 0]]; const side = -half * stage.w / stage.h * panel / stage.w; return [[x + side, y + 1.9, D], [x + side, y + 1.35, 0]]; }
    if (mode === 'fight' || mode === 'pause' || mode === 'result') { const wide = stage.w / stage.h, D = wide < 1 ? 25 : 17, half = D * .364 * wide, q = brawl.fighting ? brawl.nearest(brawl.me) : null, dx = q ? Math.max(-half * 1.1, Math.min(half * 1.1, X(q.u.x) - x)) * .5 : 0, low = wide < 1 ? 1 : 2.9; return [[x + dx, y + low + 1.2, D], [x + dx, y + low, 0]]; }
    if (place.room) { const r = place.room, wide = stage.w / stage.h, D = Math.min(d + 1, (r.tall + (wide < 1 ? 2.6 : 2.7)) / .728), half = D * .364 * wide, mx = (r.x0 + r.x1) / 2, room = Math.max(0, (r.x1 - r.x0) / 2 + .9 - half), cx = Math.max(mx - room, Math.min(mx + room, x)), low = r.y0 - (wide < 1 ? 1.9 : 1.95) + D * .364, cy = Math.max(low, Math.min(r.y1 + .75 - D * .364, y + 1.6)); return [[cx, cy + .3, D], [cx, cy, 0]]; }
    return [[x + hero.face * .9, y + 4, d], [x + hero.face * .9, y + 2.75, 0]]; }

  function tick() {
    const q = quest(), L = isle.land, lock = (d) => { const e = W[d], open = trip ? false : e && (e.to || e.map) && (!e.when || e.when(s)); return open; };
    const free = (mode === 'walk' && !busy) || (mode === 'fight' && brawl.me.hp > 0 && !(brawl.me.frozen > 0)); from = [hero.x, hero.y]; if (brawl) for (const f of [...brawl.foes, ...brawl.friends, ...brawl.shots]) { f.at = f.u ? [f.u.x, f.u.y] : 0; if (!f.u) f.from = [f.x, f.y]; } sim.command(0, { c: 'move', mx: free ? (keys.has('right') - keys.has('left')) * (brawl?.me.block ? .4 : 1) : 0, jump: free && keys.has('jump') }); sim.step(); hero.hp = 999;
    for (const e of sim.events) if (e[0] === 'jump') { sound.play('jump'); for (let i = 0; i < 4; i++) bits.push({ x: X(e[1]) + (i - 1.5) * .15, y: Y(e[2]), z: 0, vx: (i - 1.5) * .6, vy: .5, born: now, life: .35, color: '#ffffff', size: .14 }); } else if (e[0] === 'puff') { sound.play('jump'); clouds.push({ x: e[1], y: e[2], born: now }); for (let i = 0; i < 12; i++) { const q = i / 12 * 6.283; bits.push({ x: X(e[1]) + Math.cos(q) * .3, y: Y(e[2]) + .05, z: Math.sin(q) * .3, vx: Math.cos(q) * 2.6, vy: .9 + Math.random(), born: now, life: .45, color: '#ffffff', size: .2 }); } } else if (e[0] === 'wade') sound.play('splash'); sim.events = [];
    // the edges: a barrier until the way is open, then the way out
    const lo = W.edges.left - 6, hi = W.edges.right + 6; if (hero.x < lo && !lock('left')) { hero.x = lo; hero.vx = 0; barrier('left'); } if (hero.x > hi && !lock('right')) { hero.x = hi; hero.vx = 0; barrier('right'); }
    if (hero.x < 14) hero.x = 14; if (hero.x > L.w - 14) hero.x = L.w - 14;
    if (hero.y > sim.water + 60) { sound.play('splash'); if (mode === 'fight') brawl.me.hp = Math.max(1, brawl.me.hp - 10); else keys.clear(); stage.jolt = .2; toast('Got you!', 'The cloud pushes you back up.'); hero.x = safe[0]; hero.y = safe[1] - 4; hero.vx = hero.vy = 0; hero.loose = false; from = [hero.x, hero.y]; } else if (hero.ground && !hero.loose && L.floorAt(hero.x - 34, hero.y - 40) != null && L.floorAt(hero.x + 34, hero.y - 40) != null) safe = [hero.x, hero.y];
    if (brawl && (mode === 'fight' || mode === 'walk')) { if (heldBy && !brawl.charge && brawl.me.cool[heldBy.slot] <= 0 && (heldBy.slot === 'attack') && !(SKILLS[brawl.loads.attack].hold)) brawl.press('attack', aiming(heldBy.onButton)); if (guarding && !brawl.me.block) brawl.block(true); brawl.step(keys.has('right') - keys.has('left')); const ev = combat.hear(burst, now); for (const e of ev) if (e[0] === 'loot' && e[1] === 'coin') { s.coins++; bout && (bout.found = (bout.found ?? 0) + 1); } blocked = drill != null && ev.some((e) => e[0] === 'block'); if (bout && !bout.F.spar) for (const e of ev) if (e[0] === 'heart') { s.hearts = e[2]; store(); if (e[2]) toast('You lost a heart', `${e[2]} left. Get up!`); } if (mode === 'fight') { if (brawl.over !== null && !bout.end) { bout.end = now + 1.1; stage.jolt = .3; } if (bout.end && now > bout.end) endFight(); return; } if (eyes.length) watchEyes(ev); }
    if (mode !== 'walk' || busy) return;
    const close = (o, r = 28, u = 52) => Math.abs(o.x - hero.x) < r && Math.abs(o.y - (hero.y - 20)) < u;
    coins = coins.filter((c) => { if (!close(c, 26, 44)) return true; s.coins++; if (!trip) s.got[c.id] = 1; sound.play('spark'); burst(c.x, c.y, '#ffce4a', 6); hud(); return false; });
    if (LESSONS[drill] === 'block') { if (blocked) return learned('block'); if (brawl.me.block) hero.face = Math.sign(people.find((p) => p.id === 'tobin').px - hero.x) || 1; if (now > (cool.turnip ?? 0)) { cool.turnip = now + 2.2; const T = people.find((p) => p.id === 'tobin'), d = Math.sign(hero.x - T.px) || 1; sound.play('throw'); brawl.shots.push({ x: T.px, y: hero.y - 30, vx: d * 260, vy: 0, g: 0, side: 1, dmg: 1, r: 9, S: { color: '#f3e6f0' }, push: 30, splash: 0, life: 2.5 }); } }
    if (drill === 0 && Math.abs(hero.x - mid(27)) < 60) return learned('walk'); if (drill === 1 && hero.x > mid(36) && hero.ground) return learned('jump');
    for (const i of items) if (!s.own[i.id] && !s.got[i.id] && here(i) && close(i, 30, 50)) { if (drill != null) { if (LESSONS[drill] !== i.id) continue; items = items.filter((q2) => q2 !== i); return learned(i.id); } if (i.job != null) { items = items.filter((k) => k !== i); s.job.got.push(i.job); sound.play('pickup'); burst(i.x, i.y, '#ffce4a', 14); const n = s.job.got.length, N = job().fetch.length; if (n >= N) paid(); else { toast(`${n} of ${N} ${job().of}`); store(); hud(); } return; } s.got[i.id] = 1; burst(i.x, i.y, '#8ff0ff', 16); a.give(i.id); hud(); if (i.kind === 'relic') calm(); if (i.kind === 'page') return letter(i.id); }
    { const F = !inside && !trip && drill == null && job()?.isle === s.isle ? job().fight : null; if (F && s.cls) { const d = Math.abs(hero.x - mid(F.near)); if (cool.job && d > 170) cool.job = 0; if (!cool.job && d < 70 && Math.abs(hero.y - footing(L, { c: F.near, r: F.r })) < 110 && hero.ground) { fight('job', paid, { near: true }); return; } } }
    if (q?.get?.every((k) => s.own[k])) { say([['me', 'That is all of them.']], a.next); return; } if (q?.wait?.(a)) { a.next(); return; }
    for (const [k, F] of Object.entries(W.fights)) if (F.near && !s.won[k] && s.cls && step() >= (F.from ?? 0)) { const d = Math.abs(hero.x - mid(F.near)); if (cool[k] && d > 170) cool[k] = 0; if (!cool[k] && d < 70 && Math.abs(hero.y - isle.land.top(F.r + 4)) < 110 && hero.ground) { fight(k, null, { near: true }); return; } }
    if (race) { if (Math.abs(hero.x - mid(W.race[race.n])) < 24) { sound.play('spark'); burst(hero.x, hero.y - 60, '#ffe89a'); if (++race.n >= W.race.length) { race = null; const first = !s.won.race; s.won.race = 1; s.coins += first ? 40 : 10; s.xp += 20; sound.play('win'); store(); toast('You rang them all!', `+${first ? 40 : 10} coins`); hud(); return; } } if (now > race.until) { race = null; sound.play('lose'); toast('Too slow!', 'Talk to Kitty to try again.'); } hud(); }
    if (bird && bird.sat && Math.abs(bird.x - hero.x) < 90) { bird.go = true; bird.sat = false; sound.play('spark'); s.birds++; s.coins += 5; burst(bird.x, bird.y, '#ffce4a', 8); toast(['"Tick," says the brass bird. "Islander. Uncounted. Tick."', '"Two hundred and twelve years," says the bird. "Tick. Still blank."', '"The Maker would like to know if you are well," says the bird. It leaves before you can answer.'][Math.min(2, s.birds - 1)], '+5 coins'); if (s.birds === 3) setTimeout(() => on && a.give('feather'), 3200); store(); }
    if (balloon && Math.abs(balloon.x - hero.x) < 30 && Math.abs(balloon.y - hero.y) < 60) { sound.play('crate'); burst(balloon.x, balloon.y - 20, '#ffffff', 12); if (balloon.kind === 'coins') { s.coins += 10; } else a.stock('health', 1); const got = loot({ cloth: 1 }); if (balloon.kind === 'coins') toast('+10 coins', `${got}. No name on it. The box is cold.`); balloon = null; store(); hud(); }
    // the nearest person or thing you could use
    if (mode !== 'walk') return; const list = []; for (const p of people) if (here(p)) list.push({ ...p, x: p.px ?? mid(call(p.c, s)), y: p.y, who: p.name }); for (const t of things) if (here(t) && !(t.kind === 'chest' && s.got[s.isle + t.id])) list.push(t); list.push(...doors);
    for (const d of ['left', 'right']) if (lock(d) && Math.abs(hero.x - W.edges[d]) < 70) { const e = W[d]; if (e.to && Math.abs(hero.x - W.edges[d]) < 24) { busy = true; keys.clear(); if (q?.exit === d) { s.step[s.isle]++; s.xp += 12; } const lore = EDGES[`${s.isle}:${d}`]; if (lore) note(lore[0]); through(() => { busy = false; load(e.to, mid(e.at)); }); return; } if (e.map) list.push({ x: W.edges[d], y: hero.y, exit: a.map, label: 'Board the ship' }); }
    const near = list.filter((o) => Math.abs(o.x - hero.x) < 48 && Math.abs((o.y ?? hero.y) - hero.y) < 56).sort((m, n) => (q?.at === n.id || working(n.id)) - (q?.at === m.id || working(m.id)) || Math.abs(m.x - hero.x) - Math.abs(n.x - hero.x))[0] ?? null; if (near?.id !== focus?.id || !near) focus = near; else focus = Object.assign(near, {});
    if (s.cls && s.xp >= need(s.lvl) && !trip) levelUp(); if (drill == null && !inside) { ambient(); hearts(); } if (drill == null && !trip && now > (cool.award ?? 0)) { cool.award = now + 1; const won = award(s); if (won.length) { sound.play('win'); toast(`Award: ${GOALS[won[0]][0]}`, GOALS[won[0]][1]); store(); cool.award = now + 4; } else { const n = opened(s).length, wrote = written(s).length; if (s.seen.diary == null) s.seen.diary = wrote; if (n > room4) { if (room4 >= 0 && n > 0 && s.seen.slots !== n) { s.seen.slots = n; toast(n === 1 ? 'You have your first special' : `Special ${n} is open`, `Press ${keyFor(SLOTS[n - 1])}. Choose what goes there in your journal, under Skills.`); store(); } calm(); room4 = n; } else { const g = gifted(s), k = g[g.length - 1]; if (s.cls && g.length > 1 && (s.seen.gift ?? 1) < g.length && !inside) { s.seen.gift = g.length; sound.play('spark'); burst(hero.x, hero.y - 30, '#ffffff', 30); toast('Something wakes up in you', `${(SKILLS[k] ?? PASSIVES[k]).name}. Look in your journal, under Skills.`); store(); calm(); cool.award = now + 4; } else if (Math.max(s.seen.wrote ?? 0, s.seen.diary) < wrote) { s.seen.wrote = wrote; sound.play('page'); toast('You wrote something down', `${written(s)[wrote - 1][1]}. It is in your notebook, under Dear Nobody.`); store(); cool.award = now + 6; } } } }
  }
  function barrier(d) { if (inside || drill != null) return; if (now < (cool.wall ?? 0)) return; cool.wall = now + 3; const e = W[d]; sound.play('lower'); const lore = EDGES[`${s.isle}:${d}`]; if (lore) note(lore[0]); if (e?.need) toast(e.to || e.map ? 'Progress to unlock' : 'You can go no further yet', call(e.need, s)); }

  function voyage(dt) {
    const T = trip; T.t += dt; place.slide(T.t * 7); stage.jolt = Math.max(stage.jolt, .012); if (T.done) return;
    if (T.ready && now > T.ready && mode === 'walk') { T.ready = 0; say(VOYAGE.chat[Math.min(T.n, VOYAGE.chat.length - 1)]); }
    if (T.t > T.spawn && mode === 'walk') { T.spawn = T.t + .7 + Math.random() * .6; coins.push({ id: 0, x: mid(64), y: 48 * CELL - 400 - 50 - Math.random() * 75, vx: -170 }); } for (const c of coins) c.x += c.vx * dt; coins = coins.filter((c) => c.x > 60);
    if (T.t > VOYAGE.seconds && mode === 'walk') { sound.play('spark'); toast('Land ahoy!'); land(); }
  }

  /** People, animals, signs, coins: everything that isn't blocks. Also drawn behind a fight. */
  function scenery(dt, fighting) {
    const b = place.batch, t = now, q = quest(), hx = fighting ? null : hero.x, L = isle.land, near = (x) => Math.abs(X(x) - place.focus) < 24;
    for (const p of people) {
      if (!here(p) || fighting?.has(p.name) || (raider && p.id === 'skeg' && mode === 'event')) continue; const c = call(p.c, s), x = p.px = mid(c); if (p.at !== c) { p.at = c; p.y = footing(L, { c, r: p.r ?? (trip ? 44 : undefined) }); } if (!near(x)) continue; const y = Y(p.y), look = hx != null && Math.abs(hx - x) < 130;
      if (p.goat) goat(b, X(x), y, t); else { const want = look ? (hx > x ? -.62 : .62 - Math.PI) : -Math.PI / 2 + Math.sin(t * .3 + c) * .5; p.yaw += Math.atan2(Math.sin(want - p.yaw), Math.cos(want - p.yaw)) * Math.min(1, dt * 6); p.body.draw(b, dt, { ...personLook(p), x: X(x), y, z: -.85, yaw: p.yaw, s: SIZE * (p.tall ?? 1), pose: p.pose ?? (said === p.name ? 'talk' : fighting ? 'cheer' : 'idle'), time: t + c }); }
      if (!fighting && (q?.at === p.id || working(p.id) || (q?.clues?.[p.id] && !s.clues?.includes(p.id))) && mode === 'walk') mark(b, X(x), y + 2.5 * (p.goat ? .7 : p.tall ?? 1), t);
    }
    for (const f of folk) { // out for a stroll
      if (f.wait > 0) { f.wait -= dt; f.v = 0; } else { f.x += f.dir * dt * 46; f.v = 46 / 40; if (f.x < f.c0 || f.x > f.c1) { f.dir *= -1; f.x += f.dir * 4; f.wait = 2 + Math.random() * 3; } else if (Math.random() < dt * .08) f.wait = 2 + Math.random() * 4; }
      const y = L.floorAt(f.x); if (y == null) { f.dir *= -1; f.x += f.dir * 20; continue; } f.y = (f.y ?? y) + (y - (f.y ?? y)) * Math.min(1, dt * 12); if (!near(f.x)) continue;
      const want = f.dir > 0 ? -.25 : .25 - Math.PI; f.yaw += (want - f.yaw) * Math.min(1, dt * 6); f.body.draw(b, dt, { ...personLook(f), x: X(f.x), y: Y(f.y), z: f.z, yaw: f.yaw, s: SIZE * f.tall, pose: f.v ? 'walk' : 'idle', speed: f.v, time: t + f.c0 });
    }
    b.lined = true; for (const o of things) if (here(o) && near(o.x)) thing(b, o, X(o.x), Y(o.y), t, q);
    for (const i of items) if (!s.own[i.id] && !s.got[i.id] && here(i) && near(i.x)) item(b, i, X(i.x), Y(i.y) + .45 + Math.sin(t * 2.5) * .08, t);
    for (const c of coins) if (near(c.x)) coin(b, X(c.x), Y(c.y), t * 3 + c.x);
    if (race) W.race.forEach((c, i) => { const x = X(mid(c)), y = Y(L.floorAt(mid(c)) ?? 200); b.rod([x, y, -.5], [x, y + 1.9, -.5], .05, '#4a4458'); b.spark([x, y + 2, -.5], i === race.n ? .24 + Math.sin(t * 9) * .05 : .15, i < race.n ? '#ffe89a' : i === race.n ? '#8ff0ff' : '#6d6a88'); });
    for (const d of ['left', 'right']) { const e = W[d]; if (trip || !e || fighting) continue; const open = (e.to || e.map) && (!e.when || e.when(s)), x = X(W.edges[d]) + (d === 'left' ? -.4 : .4), y = Y(L.floorAt(W.edges[d]) ?? 200); if (!near(W.edges[d])) continue; if (!open) for (let i = 0; i < 34; i++) { const k = (t * .25 + i * .137) % 1; b.spark([x + Math.sin(i * 5) * .1, y + k * 4.2, -1.3 + (i % 9) * .32], .075 * (1 - k * .7), i % 3 ? '#c9a8ff' : '#ffffff'); } else if (e.map) for (let i = 0; i < 5; i++) b.spark([x, y + .4 + i * .5, -.9], .07 + Math.sin(t * 4 - i) * .03, '#ffe08a'); }
    if (bird) { if (!bird.sat && !bird.go) { bird.y += (bird.to - bird.y) * Math.min(1, dt * 1.6); if (Math.abs(bird.y - bird.to) < 6) { bird.sat = true; bird.born = t; } } if (bird.go) { bird.y -= dt * 190; bird.x += bird.dir * dt * 150; if (bird.y < bird.to - 700) { bird = null; } } if (bird?.sat && t - bird.born > 22) { bird.go = true; bird.sat = false; } if (bird) { const x = X(bird.x), y = Y(bird.y), w = bird.sat ? .15 : Math.sin(t * 22) * .6; b.ball([x, y, -.4], .17, '#d9a441', .14); b.ball([x + bird.dir * .17, y + .13, -.4], .1, '#e8bd62'); b.cone([x + bird.dir * .25, y + .13, -.4], [x + bird.dir * .4, y + .1, -.4], .04, '#6b5140'); b.spark([x + bird.dir * .22, y + .17, -.32], .035, '#8ff0ff'); for (const z of [-1, 1]) b.rod([x, y + .06, -.4 + z * .1], [x - bird.dir * .22, y + .06 + w * .5, -.4 + z * .45], .035, '#b98a4c'); } }
    if (heart) {
      heart.y = Math.min(heart.to, heart.y + dt * 85); const up = heart.y < heart.to, x = X(heart.x) + (up ? Math.sin(t * 2) * .12 : 0), y = Y(heart.y) + .55 + (up ? 0 : Math.sin(t * 3) * .06), k = 1 + Math.max(0, Math.sin(t * 5)) * .08; b.lined = true; for (const e of [-1, 1]) { b.ball([x + e * .13 * k, y + .1, 0], .17 * k, '#e0404f'); b.cone([x + e * .1, y + .06, 0], [x, y - .3 * k, 0], .19 * k, '#e0404f'); } b.lined = false; b.spark([x - .16, y + .17, .18], .05, '#ffd0d6');
      if (up) { for (const e of [-.3, .3]) b.rod([x, y + .2, 0], [x + e, y + .95, 0], .012, '#fff4d2'); b.ball([x, y + 1.05, 0], .42, '#fff4d2', .3); b.ball([x, y + .55, .05], .07, '#c98a1a'); } if (Math.random() < dt * 5) bits.push({ x: x + (Math.random() - .5) * .5, y: y + .2, z: .1, vx: 0, vy: .5, born: now, life: .8, color: '#ffb0ba', size: .06 });
    }
    if (balloon) { balloon.y = Math.min(balloon.to, balloon.y + dt * 75); const x = X(balloon.x), y = Y(balloon.y); b.box([x, y + .3, 0], .6, .55, .55, '#b98249'); b.box([x, y + .3, 0], .63, .1, .58, '#7d5230'); if (balloon.y < balloon.to) { for (const e of [-.24, .24]) b.rod([x + e, y + .55, 0], [x + e * 1.5, y + 1.3, 0], .014, '#fff4d2'); b.ball([x, y + 1.85, 0], .62, '#d9a441', .7); } }
    if (raising && t > raising.at) { raising.at = t + .11; const c = raising.c; isle.line(c, c, 28, B.block); place.redraw([c]); burst(mid(c), 160, '#8ff0ff', 5); sound.play('step-hard'); if (++raising.c > 310) { raising = null; place.add(W.build({ ...W.state(s), raised: true }).pics.filter((p) => p.c > 286 && ['rail', 'arches'].includes(p.name))); } }
    b.lined = false; bits = bits.filter((p) => t - p.born < p.life); for (const p of bits) { const k = t - p.born, z = p.z, at = [p.x + p.vx * k, p.y + p.vy * k - 7 * k * k, z]; if (p.spark) b.spark(at, .07 * (1 - k / p.life), p.color); else b.box(at, p.size, p.size, p.size, p.color, k * 3, k * 2); }
  }
  const coin = (b, x, y, g) => { const c = Math.sin(g), n = Math.cos(g), disc = (d, r, col) => b.rod([x - c * d, y, -n * d], [x + c * d, y, n * d], r, col); disc(.035, .19, '#ffc83a'); b.lined = false; disc(.045, .12, '#ffe58a'); b.lined = true; };
  const mark = (b, x, y, t) => { const u = y + Math.abs(Math.sin(t * 3)) * .16; b.box([x, u + .42, -.6], .17, .46, .17, '#ffce4a', t * 2); b.box([x, u + .05, -.6], .17, .17, .17, '#ffce4a', t * 2); }; // a blocky exclamation mark
  function goat(b, x, y, t) { // round, cross, and chewing
    const c = Math.sin(t * 6) * .02, z = -.6, w = '#f6f1e4', dark = '#5d5058'; b.lined = true;
    for (const [dx, dz] of [[-.3, -.15], [-.3, .15], [.28, -.15], [.28, .15]]) { b.rod([x + dx, y + .1, z + dz], [x + dx, y + .5, z + dz], .075, w); b.rod([x + dx, y, z + dz], [x + dx, y + .12, z + dz], .085, dark); }
    b.ball([x - .22, y + .72, z], .36, w); b.ball([x + .18, y + .7, z], .35, w); b.ball([x - .02, y + .76, z], .37, w); b.ball([x - .62, y + .92, z], .11, w);
    b.ball([x + .58, y + 1.12 + c, z], .29, w); b.ball([x + .8, y + 1.02 + c * 2, z], .18, '#e6d8c0', .15); b.cone([x + .74, y + .92 + c * 2, z], [x + .72, y + .62 + c * 2, z], .08, '#d8cdb6');
    for (const e of [-1, 1]) { b.cone([x + .5, y + 1.34 + c, z + e * .12], [x + .24, y + 1.72 + c, z + e * .2], .075, '#a08a6a'); b.cone([x + .5, y + 1.18 + c, z + e * .24], [x + .4, y + 1.08 + c, z + e * .5], .08, w); b.spark([x + .72, y + 1.2 + c, z + e * .2], .07, '#ffe89a'); b.spark([x + .76, y + 1.2 + c, z + e * .22], .035, '#2b2136'); }
    if (step() >= 5 && !s.own.shard3 && s.step.mirrormere < 7) b.spark([x + .98, y + .96 + c * 2, z + .1], .09 + Math.sin(t * 4) * .02, '#8ff0ff'); b.lined = false;
  }
  function thing(b, o, x, y, t, q) {
    if (o.kind === 'look') { if (q?.at === o.id && mode === 'walk') mark(b, x, y + 2.1, t); const k = (t * .8 + x) % 1; b.spark([x + Math.sin(x * 9 + Math.floor(t * .8 + x)) * .5, y + .9 + Math.sin(Math.floor(t * .8 + x) * 7) * .4, -1.2], .09 * Math.sin(k * Math.PI), '#ffffff'); return; }
    const z = -1.05; if (q?.at === o.id) mark(b, x, y + 2.1, t);
    if (o.kind === 'jobs') { for (const d of [-1, 1]) b.rod([x + d * .8, y, z], [x + d * .8, y + 1.95, z], .07, '#5f4127'); b.box([x, y + 1.25, z], 1.8, 1.1, .08, '#8d5f3b'); b.box([x, y + 1.95, z], 2, .14, .3, '#c94f4f'); [[-.5, 1.45, .1], [.08, 1.5, -.08], [.55, 1.38, .12], [-.3, 1, -.1], [.32, .98, .06]].forEach(([p, u, g]) => { b.box([x + p, y + u, z + .06], .4, .34, .03, '#fff4d2', 0, g); b.spark([x + p, y + u + .12, z + .12], .035, '#e0404f'); }); }
    else if (o.kind === 'sign' || o.kind === 'board') { const w = o.kind === 'board' ? 1.7 : 1, u = o.kind === 'board' ? 1.4 : .95; for (const d of [-1, 1]) b.rod([x + d * w * .38, y, z], [x + d * w * .38, y + u, z], .05, '#7d5230'); b.box([x, y + u, z], w, w * .52, .08, '#b98249'); b.box([x, y + u, z + .05], w - .14, w * .52 - .14, .03, '#f3e4c0'); for (const e of [-.06, .06]) b.box([x, y + u + e * w, z + .07], w * .6, .025, .02, '#8d6a4b'); }
    else if (o.kind === 'chest') { const open = s.got[s.isle + o.id]; b.box([x, y + .2, z + .3], .62, .4, .42, '#8d5f3b'); b.box([x, y + .2, z + .3], .14, .43, .46, '#ffce4a'); open ? b.box([x, y + .55, z + .08], .64, .3, .06, '#7d5230') : b.box([x, y + .47, z + .3], .66, .16, .46, '#7d5230'); if (!open) b.spark([x + Math.sin(t * 2) * .3, y + .75, z + .4], .035, '#ffe89a'); }
    else if (o.kind === 'bell') { for (const d of [-.45, .45]) b.rod([x + d, y, z], [x + d, y + 1.6, z], .06, '#7d5230'); b.rod([x - .5, y + 1.6, z], [x + .5, y + 1.6, z], .06, '#7d5230'); const w = Math.sin(t * 2) * .05; b.cone([x + w, y + 1.05, z], [x, y + 1.6, z], .24, '#ffce4a'); b.ball([x + w * 1.4, y + 1.02, z], .06, '#a8740f'); }
    else if (o.kind === 'lever') { const on = s.pulled?.includes(o.lever), k = on || t - (o.pull ?? -9) < .4 ? .5 : -.5; b.box([x, y + .15, -.8], .5, .3, .4, '#c9a66a'); b.rod([x, y + .3, -.8], [x + k, y + .95, -.8], .05, '#6b5140'); b.ball([x + k, y + .98, -.8], .1, on ? '#8ff0ff' : '#f0604d'); const c = { sun: '#ffce4a', star: '#ffffff', moon: '#b9c8f0' }[o.lever]; b.ball([x, y + 1.6, -1.1], .2, c); if (o.lever === 'moon') b.ball([x + .1, y + 1.66, -1], .17, '#c9a66a'); if (o.lever === 'star') for (let i = 0; i < 5; i++) { const q = i * 1.257 + 1.571; b.cone([x + Math.cos(q) * .1, y + 1.6 + Math.sin(q) * .1, -1.1], [x + Math.cos(q) * .4, y + 1.6 + Math.sin(q) * .4, -1.1], .08, c); } if (o.lever === 'sun') for (let i = 0; i < 8; i++) { const q = i * .785; b.rod([x + Math.cos(q) * .26, y + 1.6 + Math.sin(q) * .26, -1.1], [x + Math.cos(q) * .38, y + 1.6 + Math.sin(q) * .38, -1.1], .03, c); } }
    else if (o.kind === 'door') { b.box([x, y + 1.2, z - .3], 1.6, 2.4, .2, '#5d6b86'); b.box([x, y + 1.2, z - .18], 1.2, 2, .08, '#8396b8'); for (let i = 0; i < 6; i++) { const q = i * 1.047 + t * (s.own.key ? .6 : .05); b.spark([x + Math.cos(q) * .34, y + 1.3 + Math.sin(q) * .34, z - .1], .05, '#8ff0ff'); } }
  }
  function item(b, i, x, y, t) {
    b.spark([x + Math.sin(t * 3) * .4, y + .2, .1], .035, '#ffffff'); const c = Math.cos(t * 1.5), n = Math.sin(t * 1.5);
    if (i.kind === 'string') { b.lined = true; b.ball([x, y - .2, 0], .2, '#f0604d'); b.lined = false; for (let j = 0; j < 8; j++) b.spark([x + .2 + j * .09, y - .32 + Math.sin(j + t * 2) * .04, .1], .035, '#ffb0a0'); } else if (i.kind === 'kite') { b.lined = true; b.box([x, y + .25, 0], .5, .5, .04, '#ffce4a', 0, .785); b.box([x, y + .25, .03], .26, .26, .04, '#f0604d', 0, .785); b.lined = false; for (let j = 0; j < 6; j++) b.spark([x + Math.sin(j + t * 3) * .1, y - .15 - j * .1, 0], .05, j % 2 ? '#f0604d' : '#8b7bff'); } else if (i.kind === 'relic') { b.lined = true; const g = i.id === 'gauntlet'; b.ball([x, y, 0], .24, g ? '#d9a441' : '#8d6a4b', .2); b.rod([x, y - .1, 0], [x, y - .4, 0], .16, g ? '#b98030' : '#6b4630'); if (!g) b.ball([x + .16, y - .42, 0], .17, '#6b4630', .12); b.lined = false; for (let j = 0; j < 8; j++) { const q = j * .785 + t; b.spark([x + Math.cos(q) * .55, y + Math.sin(q) * .55, 0], .06, '#8ff0ff'); } } else if (i.kind === 'page') { b.box([x, y, 0], .34, .44, .03, '#fff4d2', Math.sin(t * 1.5) * .7); b.box([x, y, 0], .2, .03, .06, '#7a6650', Math.sin(t * 1.5) * .7); } else if (i.kind === 'shard') { b.cone([x, y, 0], [x, y + .38, 0], .15, '#8ff0ff'); b.cone([x, y, 0], [x, y - .3, 0], .15, '#5fd0f0'); b.spark([x, y + .05, 0], .1, '#dffbff'); } else if (i.kind === 'apple') { b.ball([x, y, 0], .19, '#e0483a'); b.rod([x, y + .17, 0], [x + .04, y + .3, 0], .02, '#6b5140'); }
    else if (i.kind === 'sack') { b.lined = true; b.ball([x, y - .18, 0], .3, '#e3cfa0', .1); b.cone([x, y + .02, 0], [x, y + .3, 0], .16, '#d2b87f'); b.lined = false; } else if (i.kind === 'parcel') { b.lined = true; b.box([x, y - .14, 0], .5, .42, .42, '#a8743f', .3); b.box([x, y - .14, 0], .52, .1, .44, '#6b4a2c', .3); b.lined = false; } else if (i.kind === 'pot') { b.lined = true; b.ball([x, y - .16, 0], .27, '#c4583f'); b.rod([x, y + .02, 0], [x, y + .2, 0], .13, '#d9a066'); b.lined = false; } else if (i.kind === 'log') { b.lined = true; b.rod([x - .36, y - .25, 0], [x + .36, y - .2, 0], .15, '#7d5230'); b.ball([x + .37, y - .2, 0], .13, '#e3c07a', .05); b.lined = false; }
    else if (i.kind === 'tablet') { b.box([x, y, 0], .42, .52, .1, '#e3c07a', t * 1.5); b.box([x, y, 0], .24, .3, .13, '#a8740f', t * 1.5); } else if (i.kind === 'mushroom') for (const d of [-.16, .14]) { b.rod([x + d, y - .25, 0], [x + d, y, 0], .05, '#fff0dc'); b.ball([x + d, y + .02, 0], .16, '#f0604d', .1); }
    else if (i.kind === 'horn') { b.cone([x - .1, y + .2, 0], [x + .25, y - .25, 0], .14, '#efe2c4'); b.ball([x - .1, y + .2, 0], .13, '#ffce4a', .06); } else { b.ball([x, y, 0], .24, '#b9c8d8', .12); b.cone([x - .4, y, 0], [x - .16, y, 0], .14, '#8fa0b8'); }
  }

  /** What you jump off, the second time. */
  let fired = -9, clouds = [];
  function cloudlets(b) { clouds = clouds.filter((c) => now - c.born < .8); for (const c of clouds) { const q = (now - c.born) / .8, r = (.3 + q * .25) * (1 - q * q); for (const [dx, dy, k] of [[-.42, 0, .8], [0, .06, 1.1], [.42, 0, .8], [-.2, .16, .7], [.22, .17, .7]]) b.ball([X(c.x) + dx * (1 + q * .7), Y(c.y) - .08 + dy - q * .25, 0], r * k, '#ffffff', r * k * .7); } }

  function frame(t, dt) {
    now = t; if (!on) return; if (mode === 'map') return;
    if (mode === 'pause') acc = 0; else if (stopped > 0) stopped -= dt; else acc += Math.min(dt, .25); while (acc >= TICK && mode !== 'map') { acc -= TICK; tick(); } if (mode === 'map' || !place) return; if (trip) { voyage(dt); if (!trip) return; }
    const k = Math.min(1, acc / TICK), x = from[0] + (hero.x - from[0]) * k, y = from[1] + (hero.y - from[1]) * k, L = isle.land; place.focus = X(x);
    const v = Math.abs(hero.vx) / 40, moving2 = hero.ground && Math.abs(hero.vx) > 12, talking = mode === 'talk' && said && said !== 'me' ? people.find((p) => p.name === said && here(p)) : null, dir = talking && Math.abs(talking.px - x) < 400 ? Math.sign(talking.px - x) || 1 : hero.face, side = dir > 0 ? -.45 : .45 - Math.PI, want = mode === 'create' ? -Math.PI / 2 + .2 + turned + Math.sin(now * .5) * .12 : mode === 'sheet' ? -Math.PI / 2 + .5 + Math.sin(now * .5) * .25 : side; face.yaw += (want - face.yaw) * Math.min(1, dt * 13);
    if (moving2 && (face.step += v * dt) > .95) { face.step = 0; sound.play(trip || (s.isle !== 'mirrormere' && s.isle !== 'emberfell') ? 'step-hard' : 'step-grass'); }
    const idleEdge = hero.ground && !hero.vx && mode === 'walk' && L.floorAt(x + hero.face * 15, y - 30) == null, L2 = look();
    // being made: fall out of the sky, land, then hop whenever something changes
    const M = mode === 'create' || made?.off ? made : null, drop0 = M ? Math.max(0, M.land - now) : 0, leap = Math.max(0, now - hop), up = drop0 ? drop0 * drop0 * 7 : leap < .42 && (M || mode === 'sheet') ? Math.sin(leap / .42 * Math.PI) * .32 : 0, holding = M?.cls ? (M.cls === 'mage' ? 'staff' : CLASSES[M.cls].weapon) : null, glee = M?.off || (M && leap < 1 && leap > .05 && !holding);
    const war = !M && brawl && (bout || now - fired < .6 || brawl.charge), arms = war ? brawl.me : null; if (brawl && brawl.t - brawl.me.firedAt < .1) fired = now; const cold = arms && arms.hp <= 0;
    if (M && !M.landed && now >= M.land && M.t > 0) { M.landed = true; hop = now; stage.jolt = .5; sound.play('boom'); burst(hero.x, hero.y - 8, '#ffffff', 26); }
    body.draw(place.batch, dt, { ...L2, x: X(x), y: Y(y) + up, yaw: face.yaw, s: SIZE * L2.tall, weapon: holding && !M.off ? holding : arms ? arms.held : !M && s.cls === 'mage' ? 'staff' : null, el: arms ? arms.el : .12, loose: !!arms && hero.loose, push: Math.sign(hero.vx) * hero.face || -1, fired: !!arms && brawl.t - arms.firedAt < .16, hit: !!arms && brawl.t - arms.hitAt < .12, charge: brawl?.charge ? brawl.charge.t / brawl.charge.max : 0, pose: cold && hero.ground ? 'lie' : brawl?.me.block && !M ? 'guard' : arms && !moving2 && !drop0 ? 'aim' : drop0 ? 'fall' : glee ? 'cheer' : holding ? 'aim' : said === 'me' ? 'talk' : moving2 ? 'walk' : 'idle', speed: v, vy: -hero.vy, air: !!drop0 || !hero.ground, edge: idleEdge, time: now });
    if (mode === 'walk') shotAt = null; // whatever a scene did with the camera, it comes back to you when you can move
    scenery(dt, bout ? bout.names : null); scenes(place.batch, dt); if (brawl) { combat.draw(place.batch, dt, now, k, SIZE); if (!walkBox.hidden) { combat.paint(); vitals(); } } cloudlets(place.batch); if (shotAt !== 'free') { const c = camera(); stage.shot(c[0], c[1], { ease: mode === 'walk' ? 4.5 : 3 }); }
    if (mode === 'talk') float(); if (now > arriveEnd) banner.classList.remove('on'); if (now > toastEnd) toasts.classList.remove('on'); if (mode === 'walk' && Math.floor(now * 5) !== Math.floor((now - dt) * 5)) hud();
    // the talk prompt over whoever is near, or what a passer-by is saying
    const spot = (el, wx, wy) => { const p = stage.spot(stage.pos.clone().set(X(wx), Y(wy) + 1.75, -.6)); if (p) el.style.translate = `calc(${Math.max(90, Math.min(stage.w - 90, p[0])).toFixed(1)}px - 50%) calc(${Math.max(120, p[1]).toFixed(1)}px - 100%)`; };
    const f = mode === 'walk' && !busy ? focus : null; prompt.hidden = !f; if (f) { const label = f.label ?? (f.who ? (f.goat ? 'Say hello' : `Talk to ${f.who}`) : { chest: 'Open', lever: `Pull: ${f.name}`, bell: 'Ring the bell', look: 'Look', door: 'Look at the door', board: 'Read the road board', jobs: 'Read the job board' }[f.kind] ?? 'Read'); if (prompt.dataset.t !== label) { prompt.dataset.t = label; prompt.replaceChildren(...(touch ? [] : [h('kbd', {}, keyFor('use'))]), label); } spot(prompt, f.x, f.y ?? hero.y); }
    const g = !f && mode === 'walk' ? folk.find((w) => Math.abs(w.x - x) < 90 && Math.abs((w.y ?? 0) - y) < 80) : null; if (g) { if (!g.gossip || now > g.until) { const l = GOSSIP[s.isle]; g.gossip = l[Math.floor(Math.random() * l.length)]; g.until = now + 9; } if (bubble.textContent !== g.gossip) bubble.textContent = g.gossip; spot(bubble, g.x, g.y); } bubble.hidden = !g;
  }

  const SLOT = { guard: 'block', hit: 'attack', one: 'one', two: 'two', three: 'three', four: 'four' };
  addEventListener('keydown', (e) => {
    if (!on || e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.('input')) return; const k = action(e.code, false);
    if (e.code === 'Escape') { e.preventDefault(); if (mode === 'fight') return pause(); if (mode === 'pause') return resume(); if (mode === 'talk') talk.skip?.(); else if (mode === 'map') (view.querySelector('.sf-veil .sf-small') ?? view.querySelector('.sf-head .sf-small'))?.click(); else if (mode === 'sheet') close(); else if (mode === 'walk') journal(); return; }
    if (mode === 'sheet' && (k === 'journal' || k === 'bag') && !e.repeat) { e.preventDefault(); return close(); }
    if (mode === 'talk') { if ((k === 'use' || e.code === 'Space' || e.code === 'Enter') && talk.next && !e.repeat) { e.preventDefault(); talk.next(); } return; }
    if ((mode !== 'walk' && mode !== 'fight') || !k || (e.code === 'Enter' && e.target.closest?.('button'))) return; e.preventDefault(); if (e.repeat) return; sound.wake(); const slot = SLOT[k]; if (slot) return combat.press(slot); if (k === 'drink' || k === 'tonic') return drink(k === 'drink' ? 'health' : 'swift'); if (mode === 'fight') { if (['left', 'right', 'jump'].includes(k)) hold(keys, k, true); return; } if (k === 'use') { if (focus) use(focus); } else if (k === 'bag') bag(); else if (k === 'journal') journal(); else if (k === 'map') tryMap(); else hold(keys, k, true);
  });
  addEventListener('keyup', (e) => { const k = on && action(e.code, false), slot = SLOT[k]; if (slot) combat.release(slot); else if (k) hold(keys, k, false); });
  const point = (e) => { if (e.pointerType === 'touch') { pointer = null; return false; } const b = view.parentElement.getBoundingClientRect(); pointer = [e.clientX - b.left, e.clientY - b.top]; return true; };
  addEventListener('pointermove', (e) => { if (on) point(e); }); addEventListener('pointerdown', (e) => { if (!on || !point(e) || ![0, 2].includes(e.button) || !ready() || e.target.closest?.('button, a, input, .sf-screen, .sf-talk, .sf-result')) return; sound.wake(); combat.press(e.button ? 'block' : 'attack', false); }); addEventListener('contextmenu', (e) => { if (on && walkBox.parentElement.contains(e.target) && !e.target.closest?.('a, input')) e.preventDefault(); }); addEventListener('pointerup', (e) => { if (on && e.pointerType !== 'touch') combat.release(e.button === 2 ? 'block' : 'attack'); }); addEventListener('blur', () => { keys.clear(); heldBy = null; guarding = false; brawl?.block(false); if (mode === 'fight') pause(); });
  return { enter, quit, frame, get on() { return on; }, get had() { return had; }, get save() { return s; }, set save(v) { s = mend(v); had = true; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }, erase() { const again = s.again + 1; s = { ...fresh(), again, awards: { again: 1 } }; had = false; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} },
    /** For tests in the browser. */
    get debug() { return { heart, hearts: (n) => { nextHeart = n; }, a, mode, hero, isle, W, people, things, items, use, sail, trip, inside, doors, coins, goIn, goOut, drop, load, finishTrip: land, brawl, eyes, scene: event, raider, warship, drill, journal, bag, port, openMap, seen: (x, y) => stage.spot(stage.pos.clone().set(X(x), Y(y), 0)) }; } };
}
