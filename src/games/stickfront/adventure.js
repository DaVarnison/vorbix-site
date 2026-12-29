// The adventure: walking about, talking, missions, shops, world events and sailing. What's in it is data in quest.js.
import { Brawl, SKILLS, TAUGHT, knows, learnable, loadout, starts } from './brawl.js';
import { createCombat } from './combat.js';
import { CLASSES, FACTIONS } from './data.js';
import { atlas, islandCard } from './atlas.js';
import { classPicker, designer } from './designer.js';
import { glyph, itemArt } from './icons.js';
import { perch } from './isles.js';
import { BOOSTS, EDGES, FOLK, GOODS, GOSSIP, LOOKS, LORE, ALSO, PARTS, RUMOURS, SHOPS, TREASURES, VOYAGE, WORLD, WORLD_NAME, need } from './quest.js';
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
export const fresh = () => ({ v: 1, at: 0, made: false, name: 'You', cls: null, look: plain(), lvl: 1, xp: 0, boosts: {}, skills: {}, pick: {}, extra: 0, coins: 0, gear: {}, bag: {}, hats: [], own: {}, got: {}, won: {}, step: { mirrormere: 0, highcrown: 0, quay: 0, sunspire: 0, emberfell: 0, crowsrest: 0, halfpenny: 0 }, seen: {}, notes: [], birds: 0, trips: 0, isle: 'mirrormere', x: null });
/** A save from the browser or the account server, made safe to use. */
/** Who is inside, and where. */
const INDOORS = Object.fromEntries(Object.entries(ROOMS).flatMap(([key, R]) => (R.people ?? []).map(([id]) => [id, key])));
export function mend(s) { const f = fresh(); if (!s || typeof s !== 'object' || s.v !== 1) return f; for (const k in f) if (typeof s[k] === typeof f[k] || f[k] === null) f[k] = f[k] && typeof f[k] === 'object' && !Array.isArray(f[k]) ? { ...f[k], ...s[k] } : s[k]; for (const k of ['at', 'lvl', 'xp', 'coins', 'birds', 'trips', 'extra']) if (!Number.isFinite(f[k]) || f[k] < 0) f[k] = fresh()[k]; f.lvl = Math.max(1, Math.floor(f.lvl)); for (const k in f.step) if (!Number.isInteger(f.step[k]) || f.step[k] < 0 || f.step[k] > WORLD[k]?.quest.length) f.step[k] = 0; if (!Number.isFinite(f.x)) f.x = null; if (!Array.isArray(f.notes)) f.notes = []; if (!Array.isArray(f.hats)) f.hats = []; for (const k of ['skeg', 'clues', 'pulled']) if (s[k] != null) f[k] = s[k]; if (!Object.hasOwn(CLASSES, f.cls ?? '')) f.cls = null; if (!Object.hasOwn(WORLD, f.isle)) f.isle = 'mirrormere'; f.look = mendLook(s.look); f.name = String(f.name).slice(0, 12); return f; }
export const quarters = (s) => ['seal1', 'seal2', 'seal3', 'seal4'].filter((k) => s.own[k]).length;

/** ui: what main.js lends us: stage, battle, the page's layers, through() to hide a change of place, begin() for a fight, title() and friends(). */
export function createAdventure(ui) {
  const { stage, through, talkBox, view, overlay, walkBox, field } = ui;
  let s = fresh(), had = false; try { const old = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (old) { s = mend(old); had = true; } } catch {}
  let on = false, mode = 'walk', isle, place, W, sim, hero, acc = 0, from = [0, 0], safe = [0, 0], people = [], things = [], items = [], coins = [], folk = [], busy = false, bits = [], race = null, trip = null, bird = null, balloon = null, nextEvent = 0, now = 0, cool = {}, focus = null, said = null, shotAt = null, raising = null, trying = null, made = null, inside = null, doors = [], turned = 0, hop = -9, warship = null, brawl = null, bout = null, eyes = [], pointer = null, actors = [], moving = [], heldBy = null, sunk = 0, glow = null, puffs = 0;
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
    create: (done) => design(done), box: toybox, fight, race: startRace, finale, event,
  };

  // ---------- coming and going ----------
  function load(name, at = null) {
    leavePlace(); s.isle = name; W = WORLD[name]; isle = W.build(W.state?.(s) ?? {}); place = stage.go(paperPlace(isle)); trip = null; s.seen[name] = 1; doors = Object.entries(ROOMS).filter(([, R]) => R.isle === name).map(([key, R]) => ({ id: `in-${key}`, kind: 'way', x: mid(R.c), y: footing(isle.land, { c: R.c }), label: `Go in: ${R.name}`, exit: () => goIn(key) }));
    warship = null; sunk = 0; if (W.ship?.(s)) callShip(); setEyes();
    people = W.people.filter((p) => !INDOORS[p.id]).map((p) => ({ ...p, body: new Figure(), yaw: -Math.PI / 2 })); things = W.things.map((t) => ({ ...t, x: mid(t.c), y: footing(isle.land, t) }));
    items = W.items.map((t) => ({ ...t, x: mid(t.c), y: footing(isle.land, t) })); coins = W.coins.map(([c, up, r], i) => ({ id: `${name}${i}`, x: mid(c), y: footing(isle.land, { c, r }) - 22 - up * 44 })).filter((c) => !s.got[c.id]);
    folk = (FOLK[name] ?? []).map(([c0, c1, nation, hat, tall], i) => ({ c0: mid(c0), c1: mid(c1), x: mid((c0 + c1) / 2), dir: i % 2 ? 1 : -1, wait: i, z: -1.15 - (i % 2) * .5, tall, nation, hat, look: invent(i + name.length * 13 + c0, nation, { tall: undefined }), body: new Figure(), yaw: 0, v: 0, gossip: null }));
    const land = isle.land, edge = (d) => { for (let c = d > 0 ? land.cols - 1 : 0; ; c -= d) if (land.floorAt(mid(c)) != null) return mid(c); }; W.edges = { left: edge(-1), right: edge(1) };
    drop(at ?? s.x ?? mid(W.start)); s.x = null; sound.music(W.music); nextEvent = now + 25; bird = balloon = race = null; cool = {}; store(); arrive(W.name, W.about); hud();
  }
  /** Through a door. The way back out is the same door. */
  function goIn(key) { busy = true; keys.clear(); sound.play('crate'); through(() => { busy = false; openRoom(key); }); }
  function goOut() { const { x } = inside; busy = true; keys.clear(); sound.play('crate'); through(() => { busy = false; load(s.isle, x); }); }
  function openRoom(key) {
    const R = ROOMS[key], home = WORLD[s.isle], at = (x, up) => { const q = spotIn(R, x, up); return { c: q.c, x: (q.c + .5) * CELL, y: footing(isle.land, q) }; }; leavePlace(); place = stage.go(roomPlace(R)); isle = { land: place.land, torches: [] }; inside = { key, x: s.x };
    W = { name: R.name, about: R.about, start: R.door * 2 + EDGE - .5, people: [], fights: {}, quest: home.quest, edges: { left: (EDGE + .7) * CELL, right: (EDGE + R.w * 2 - .7) * CELL } };
    people = (R.people ?? []).map(([id, x]) => { const p = home.people.find((q) => q.id === id), q = at(x); return { ...p, c: q.c, r: spotIn(R, x).r, body: new Figure(), yaw: -Math.PI / 2, inn: true }; });
    things = R.look.map(([id, x, lines, o = {}]) => { const q = at(x, o.up); return { id, kind: 'look', x: q.x, y: q.y, lines }; }); doors = [{ id: 'out', kind: 'way', ...at(R.door), label: 'Go outside', exit: goOut }];
    const P = R.page; items = P && !s.own[P[0]] ? [{ id: P[0], kind: 'page', ...at(P[1], P[2]) }] : []; items.forEach((i) => { i.y -= 14; }); coins = R.coins.map(([x, up], i) => { const q = at(x, up); return { id: `${key}${i}`, x: q.x, y: q.y - 22 - (up === 1 && R.loft ? 0 : up * CELL * 2) }; }).filter((c) => !s.got[c.id]); folk = []; bird = balloon = race = null; eyes = [];
    { const d = at(R.door); drop(d.x, d.y); } store(); arrive(R.name, R.about); hud();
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
  function leavePlace() { if (inside) { s.x = inside.x; inside = null; } else if (hero && W && !trip && mode !== 'map') s.x = hero.x; bits = []; actors = []; moving = []; eyes = []; warship = glow = raider = slab = crack = null; combat.clear(); said = null; bubble.hidden = prompt.hidden = true; raising = trying = null; }
  function enter() { on = true; view.hidden = field.hidden = overlay.hidden = true; hush(); walkBox.hidden = false; buildHud(); if (s.made) load(s.isle, s.x); else born(); }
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
    const l = call(p.lines, a); if (!l) return; if (l.map === true) return a.map(); // a list has a .map of its own, so ask for exactly true
    const list = Array.isArray(l) ? l : l.lines, own = list.map((x) => (Array.isArray(x) ? x : [p.kind || p.goat ? '' : p.name, x]));
    say(own, () => { learn(p.id); if (l.then) l.then(); if (p.shop) return shop(p); if (l.ask) ask(p.name, 'Well?', l.ask); });
  }
  function use(o) {
    const q = quest(); keys.clear(); sound.play('click');
    if (o.exit) return o.exit();
    if (q?.at === o.id) return say(call(q.talk, a), () => (q.then ? q.then(a) : a.next()));
    if (q?.clues?.[o.id] && !s.clues?.includes(o.id)) return say([q.clues[o.id]], () => { s.clues = [...(s.clues ?? []), o.id]; store(); if (Object.keys(q.clues).every((k) => s.clues.includes(k))) say([['me', 'That is everybody. Back to the meeting house.']], a.next); else { toast(`Clue ${s.clues.length} of ${Object.keys(q.clues).length}`); hud(); } });
    if (o.kind === 'chest') { if (s.got[s.isle + o.id]) return; s.got[s.isle + o.id] = 1; s.coins += o.coins; sound.play('crate'); burst(o.x, o.y - 20, '#ffce4a', 14); toast(`+${o.coins} coins`); store(); return hud(); }
    if (o.kind === 'lever') { const w = q?.levers; if (!w) return; s.pulled ??= []; o.pull = now; sound.play('bounce'); if (w[s.pulled.length] === o.lever) { s.pulled.push(o.lever); toast(['', 'Something moves inside the wall.', 'Something else moves. Closer.', 'Click.'][s.pulled.length]); if (s.pulled.length === w.length) q.then(a); } else { s.pulled = []; sound.play('lower'); toast('The levers all swing back.', 'Maybe the wall painting helps.'); } return; }
    if (o.kind === 'bell') sound.play('spark'); chat(o);
  }

  // ---------- shops, bag, journal ----------
  const sheet = (...kids) => { mode = 'sheet'; keys.clear(); walkBox.hidden = overlay.hidden = true; hush(); view.hidden = false; view.className = `sf-screen sheet ${kids.cls ?? ''}`; view.replaceChildren(...kids); view.scrollTop = 0; view.querySelector('button')?.focus({ preventScroll: true }); };
  const close = () => { trying = null; view.hidden = true; walkBox.hidden = false; mode = 'walk'; hud(); };
  const KINDS = [['all', 'All', 'all'], ['bag', 'Potions', 'potion'], ['gear', 'Gear', 'sword'], ['hat', 'Clothes', 'hat']], TRY = (g, k) => (g.kind === 'hat' ? { hat: k } : g.kind === 'cape' ? { cape: true } : null);
  /** A shelf of things on the left, and you on the right, wearing whatever you've picked up. */
  function shop(p) {
    const S = SHOPS[p.shop], sort = (g) => (g.kind === 'cape' ? 'hat' : g.kind), kinds = KINDS.filter(([k]) => k === 'all' || S.goods.some((q) => sort(GOODS[q]) === k)); let kind = 'all', sel = S.goods[0];
    const paint = (focus) => {
      const g = GOODS[sel], tier = s.gear[sel] ?? 0, price = Array.isArray(g.price) ? g.price[tier] : g.price, wearable = TRY(g, sel), owned = wearable && s.hats.includes(sel), worn = owned && (g.kind === 'cape' ? s.look.cape : s.look.hat === sel), full = price == null; trying = wearable;
      const buy = () => { s.coins -= price; sound.play('pickup'); hop = now; if (g.kind === 'gear') s.gear[sel] = tier + 1; else if (g.kind === 'bag') s.bag[sel] = (s.bag[sel] ?? 0) + 1; else { s.hats.push(sel); Object.assign(s.look, wearable); } store(); paint('.sf-play'); }, wear = () => { if (worn) { if (g.kind === 'cape') s.look.cape = false; else s.look.hat = 'band'; } else Object.assign(s.look, wearable); hop = now; store(); paint('.sf-play'); };
      sheet(h('.sf-row.sf-head', {}, btn('sf-small', 'Leave', close), h('b.sf-coins', {}, h('i.sf-coin'), String(s.coins))), h('h1', {}, S.name),
        h('.sf-shopfront', {}, kinds.length > 2 ? h('.sf-aisle', { role: 'group', 'aria-label': 'Kinds of things' }, kinds.map(([k, t, i]) => btn(`sf-round${k === kind ? '.on' : ''}`, [glyph(i), h('span', {}, t)], () => { kind = k; sel = S.goods.find((q) => k === 'all' || sort(GOODS[q]) === k); paint('.sf-aisle .on'); }, { 'aria-pressed': String(k === kind) }))) : null,
          h('.sf-shelf', {}, S.goods.filter((q) => kind === 'all' || sort(GOODS[q]) === kind).map((q) => { const G = GOODS[q], c = Array.isArray(G.price) ? G.price[s.gear[q] ?? 0] : G.price, have = s.hats.includes(q); return btn(`sf-ware${q === sel ? '.on' : ''}`, [itemArt(q), h('b', {}, G.name), h('span', {}, have ? 'Yours' : c == null ? 'Best there is' : [h('i.sf-coin'), String(c)].flat())], () => { sel = q; hop = now; paint('.sf-ware.on'); }, { 'aria-pressed': String(q === sel) }); }))),
        h('.sf-counter', {}, itemArt(sel), h('div', {}, h('h2', {}, g.name + (g.kind === 'gear' && tier ? `, level ${tier}` : '')), h('p', {}, `${g.about}.`), h('p.sf-fine', {}, g.kind === 'bag' ? `You have ${s.bag[sel] ?? 0}.` : wearable && !owned ? "You're trying it on." : owned ? 'You own this.' : full ? `${p.name} can't make it any better.` : s.coins < price ? 'Coins are lying about all over the islands. Practice bouts pay too.' : `${p.name} is pleased to see you.`)),
          owned ? btn('sf-play', worn ? 'Take off' : 'Put on', wear) : btn('sf-play', full ? 'Finished' : `Buy for ${price}`, buy, { disabled: full || s.coins < price })));
      view.classList.add('shop'); if (focus) view.querySelector(focus)?.focus({ preventScroll: true });
    }; paint();
  }
  const known = (p) => (p.hint === 'evermade' ? s.notes.filter((k) => LORE[k]).length >= p.needs : p.hint ? s.notes.includes(p.hint) || !!s.own[p.hint] : true);
  const woken = () => Object.keys(WORLD).filter((k) => !WORLD[k].hidden && s.got[`${k}eyes`]).length;
  const reached = (name) => (WORLD[name].hidden ? woken() >= WORLD[name].hidden : name === 'mirrormere' ? true : name === 'highcrown' ? s.step.mirrormere >= 10 : s.step.highcrown >= 4);
  let tab = 'Story';
  function journal(t = tab) {
    tab = t; const list = { Story: chaptersTab, Skills: skillsTab, Bag: bagTab, Notebook: notesTab, Friends: () => ui.friends(() => tab === 'Friends' && !view.hidden && journal()) };
    sheet(h('.sf-row', {}, btn('sf-small', 'Back to the island', close)), h('h1', {}, t === 'Bag' ? `${s.name}'s bag` : t === 'Friends' ? 'Friends' : `${s.name}'s journal`),
      h('p.sf-fine', {}, `${s.cls ? CLASSES[s.cls].name : 'No class yet'}, level ${s.lvl}. ${s.coins} coins. ${s.xp} of ${need(s.lvl)} experience.`), h('.sf-tabs', { role: 'tablist' }, Object.keys(list).map((k) => btn(`sf-tab${k === tab ? '.on' : ''}`, [glyph({ Story: 'star', Skills: 'sword', Bag: 'bag', Notebook: 'book', Friends: 'friends' }[k]), k], () => journal(k), { role: 'tab', 'aria-selected': String(k === tab) }))), h('.sf-page', { role: 'tabpanel' }, list[tab]()));
  }
  const points = () => s.lvl - 1 + s.extra - Object.keys(s.skills).filter((k) => s.skills[k] && SKILLS[k] && !TAUGHT.includes(k)).length;
  function skillsTab() {
    if (!s.cls) return [h('p', {}, 'You have not picked a class yet.')]; const { attacks, skills } = learnable(s.cls), now2 = loadout(s), left = points(), again = (f) => () => { f(); s.pick = { ...loadout(s) }; store(); calm(); const y = view.scrollTop; journal('Skills'); view.scrollTop = y; };
    const put = (slot, k) => again(() => { const p = { ...now2 }, other = slot === 'one' ? 'two' : 'one'; if (slot !== 'attack' && p[other] === k) p[other] = p[slot]; p[slot] = k; s.pick = p; sound.play('click'); }), card = (k) => {
      const S = SKILLS[k], mine = knows(s, k), on = Object.keys(now2).find((q) => now2[q] === k), stat = [S.dmg ? `${S.dmg}${S.n && S.do !== 'strike' ? ` × ${S.n}` : ''} damage` : '', S.attack ? '' : `${S.wait} second rest`].filter(Boolean).join(', ');
      return h(`.sf-skill${on ? '.on' : mine ? '' : '.shut'}`, {}, h('i.sf-skillicon', {}, glyph(S.icon)), h('.sf-skilltext', {}, h('b', {}, S.name), h('span', {}, S.about), h('small', {}, stat)), h('.sf-skillrow', {}, !mine ? (TAUGHT.includes(k) ? h('small', {}, 'Somebody in Highcrown can teach you this') : btn('sf-small', left > 0 ? 'Learn (1 point)' : 'Needs a point', again(() => { if (points() > 0) { s.skills[k] = 1; sound.play('win'); } }), { disabled: left <= 0 })) : S.attack ? btn(`sf-small${on ? '.on' : ''}`, on ? 'In use' : 'Use', put('attack', k), { 'aria-pressed': String(!!on) }) : ['one', 'two'].map((q, i) => btn(`sf-small${on === q ? '.on' : ''}`, `Button ${i + 1}`, put(q, k), { 'aria-pressed': String(on === q) }))));
    };
    return [h('p', {}, h('b', {}, `${left} skill point${left === 1 ? '' : 's'}. `), 'You get one each time you level up, and one for each set of brass eyes you open.'), h('h2', {}, 'Attack'), h('.sf-skills', {}, attacks.map(card)), h('h2', {}, 'Skills'), h('.sf-skills', {}, skills.map(card))];
  }
  const row = (cls, name, about, extra) => h(`.sf-part.${cls}`, {}, h('b', {}, name), h('span', {}, about), extra);
  const chaptersTab = () => PARTS.map((p, i) => { const w = WORLD[p.isle], n = s.step[p.isle], open = p.isle && reached(p.isle), end = open && (n >= w.quest.length || w.quest[n].end); return row(end ? 'done' : open ? 'now' : 'shut', `${i + 1}. ${known(p) ? p.name : '? ? ?'}`, end ? 'Finished' : open ? w.quest[n].goal : p.isle ? p.about : known(p) ? `${p.about} (Not open yet. It's one of the next parts.)` : 'Listen to people. Somebody out there knows something.'); });
  const bagTab = () => {
    const own = Object.keys(s.own).filter((k) => TREASURES[k]), hats = [...LOOKS.hat.map(([k]) => k).filter((k) => ['band', 'bare', s.first].includes(k)), ...s.hats.filter((k) => k !== 'cape')], cell = (k, name, about, o = {}) => (o.fn ? btn(`sf-ware${o.on ? '.on' : ''}`, [itemArt(k), h('b', {}, name), about ? h('span', {}, about) : null].filter(Boolean), o.fn, { 'aria-pressed': String(!!o.on) }) : h('.sf-ware', {}, itemArt(k), h('b', {}, name), h('span', {}, about)));
    const wear = (f) => () => { f(); hop = now; store(); const y = view.scrollTop; journal('Bag'); view.scrollTop = y; };
    return [h('h2', {}, 'Things you carry'), own.length || s.bag.health || s.bag.swift ? h('.sf-shelf', {}, ['health', 'swift'].filter((k) => s.bag[k]).map((k) => cell(k, `${GOODS[k].name} × ${s.bag[k]}`, 'For fights')), own.map((k) => cell(k, ...TREASURES[k]))) : h('p.sf-fine', {}, 'Nothing yet. Not even an apple.'),
      h('h2', {}, 'Wear'), h('.sf-shelf.small', {}, hats.filter((k, i) => hats.indexOf(k) === i).map((k) => cell(k === 'band' ? 'none' : k, GOODS[k]?.name ?? LOOKS.hat.find((q) => q[0] === k)[1], '', { on: s.look.hat === k, fn: wear(() => { s.look.hat = k; }) })), s.hats.includes('cape') ? cell('cape', 'Cape', '', { on: s.look.cape, fn: wear(() => { s.look.cape = !s.look.cape; }) }) : null), h('.sf-row', {}, btn('sf-small', 'Change your look', () => design(null, true)))];
  };
  const notesTab = () => { const got = Object.keys(LORE).filter((k) => s.notes.includes(k)), edge = Object.values(EDGES).filter(([k]) => s.notes.includes(k)); return [h('p.sf-fine', {}, `${got.length} of ${Object.keys(LORE).length} stories about Evermade and the Blank Years. They can't all be true.`), h('ul.sf-notes', {}, [...got.map((k) => LORE[k]), ...edge.map((e) => e[1])].map((t) => h('li', {}, t)))]; };

  const FAR = { thistledown: ['Thistledown', 'fallen'], frostlight: ['Frostlight Isle', 'light'], glass: ['The Glass Desert', 'glass'], cogwater: ['Cogwater', 'cogwater'], stair: ['The Listening Stair', 'stair'], evermade: ['Evermade', 'maud'] };
  function openMap() {
    leavePlace(); mode = 'map'; store(); walkBox.hidden = true; hush(); sound.music('story'); const roads = s.step.highcrown >= 4;
    const places = [...Object.entries(WORLD).filter(([k, w]) => !w.hidden || reached(k)).map(([key, w]) => { const of = w.quest.findIndex((q) => q.end), ok = reached(key); return { key, name: w.name, done: Math.min(s.step[key], of), of, state: key === s.isle ? 'here' : ok ? 'open' : 'shut', note: key === s.isle ? 'You are here' : ok ? (s.step[key] >= of ? 'Finished' : 'Open') : 'Progress to unlock' }; }), ...Object.entries(FAR).map(([key, [name, k]]) => ({ key, name, state: s.notes.includes(k) ? 'heard' : 'unknown', note: s.notes.includes(k) ? 'Not open yet' : 'Ask around' }))];
    const back = () => through(() => { view.hidden = true; walkBox.hidden = false; load(s.isle, s.x); }); let gone = false;
    const map = atlas({ places, here: s.isle, bridge: s.step.mirrormere >= 10, pick(p) {
      if (gone) return; const w = WORLD[p.key]; sound.play('page'); const from = document.activeElement, shut = () => { card.remove(); from?.focus?.({ preventScroll: true }); };
      const card = islandCard({ place: p, about: w ? w.about : p.state === 'heard' ? RUMOURS.find((q) => q[0] === p.name)[1] : 'You have not heard about this place. Somebody out there has.', hard: w ? w.level ?? 1 : p.key === 'evermade' ? 5 : 4, prize: w?.quarter, won: !!s.own[w?.quarter], close: shut,
        label: p.state === 'here' ? 'Keep playing' : 'Set sail', note: p.state === 'shut' ? 'Progress to unlock.' : p.state === 'open' && !roads ? 'No ships until the King opens the roads. You can still walk there.' : p.state === 'open' && w.level > s.lvl ? `Best at level ${w.level}. You are level ${s.lvl}.` : '',
        go: p.state === 'here' ? () => { shut(); back(); } : p.state === 'open' && roads ? () => { shut(); gone = true; sound.play('turn'); map.go(p.key, () => mode === 'map' && sail(p.key)); } : null });
      view.append(card); card.querySelector('.sf-row button:last-child').focus({ preventScroll: true });
    } });
    view.hidden = false; view.className = 'sf-screen atlas'; view.replaceChildren(map.el, h('.sf-row.sf-head', {}, btn('sf-small', 'Back to the island', back), h('h1', {}, WORLD_NAME)), h('p.sf-mapinfo', { 'aria-live': 'polite' }, s.own.coin4 ? 'The coins are all pointing at the middle.' : 'Choose an island'));
  }
  function finale() { through(() => { openMap(); view.append(h('.sf-result.sf-end', {}, h('h2', {}, 'End of the first part'), h('p', {}, `Four quarters, four cold coins, and a hole in the middle of the map with a light going round inside it. ${WORLD_NAME} has a bigger secret than falling islands, and now it knows your name.`), h('p.sf-fine', {}, 'You can keep exploring, and there is plenty left to find.'), h('.sf-row', {}, btn('sf-go', 'Keep exploring', (e) => e.target.closest('.sf-end').remove())))); sound.play('win'); }); }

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
      done(k) { s.cls = k; s.made = true; sound.play('win'); view.hidden = true; made.off = now; hop = now; store(); setTimeout(() => through(() => { made = null; walkBox.hidden = false; load(s.isle, s.x ?? mid(WORLD[s.isle].start)); setTimeout(() => on && mode === 'walk' && step() === 0 && s.isle === 'mirrormere' && birthday(), 2600); }, true), CALM ? 0 : 1500); } }));
  }

  /** The first scene: who you are, and the morning it all lets go. */
  function birthday() { say([['', 'Mirrormere. Year 212. Sixteen years ago, one night, somebody knocked on the door of the long house.'], ['', 'There was nobody there. There was a basket, and you were in it, with a little brass wheel on a string. Nobody ever found out why.'], ['', 'So you stayed. Nettie burned the porridge, Tobin built things, Pip turned up two winters later, and it was home.'], ['', 'Today you are sixteen. In Cloudreach that means you are grown. There was going to be cake.']], () => { s.own.wheel = 1; event('fall', () => say([['', 'Every island in the sky that has no bridge drops at once. Then it stops, as if it had thought better of it.'], ['', 'You were halfway down the steps. The steps moved and you did not. You put your foot down on nothing, and the nothing held.'], ['me', '...I just jumped off a cloud.'], ['', 'Press jump again in the air. You can do it every time. Nobody else can.'], ['me', "That's Pip, shouting. By the lake."]], store)); }); }

  // ---------- fights ----------
  const might = () => (s.own.gauntlet ? 1.15 : 1) * (1 + .08 * (s.boosts.might ?? 0) + .1 * (s.gear.forge ?? 0)), quick = () => (s.own.boots ? .8 : 1) * (1 - .06 * (s.boosts.feet ?? 0)) * (1 - .06 * (s.boosts.mind ?? 0));
  const setup = (o = {}) => new Brawl({ land: isle.land, hero, water: sim.water, hp: 100 + 15 * (s.boosts.heart ?? 0) + 15 * (s.gear.armour ?? 0), power: might(), quick: quick(), loads: loadout(s), ...o });
  /** Between fights: the same attack, with nobody to hit. It still opens things. */
  function calm() { brawl = s.cls ? setup() : null; if (brawl) combat.build(brawl, {}); combat.acts.hidden = !brawl; combat.meters.hidden = true; walkBox.classList.remove('fighting'); }
  const actor = (n, side) => Object.values(WORLD).flatMap((w) => w.people).find((p) => p.name === n) ?? { who: n, name: n, nation: side, hat: 'hood' };
  function fight(key, done, { near = false } = {}) {
    const F = W.fights[key], L = isle.land, side = F.side ?? 'ember', x0 = hero.x, y0 = hero.y, looks = {}, spot = (x, y) => { const f = L.floorAt(x, y - 70); return f != null && Math.abs(f - y) < 70 ? f : null; };
    const friends = []; let back = 60; for (const n of call(F.allies, s) ?? []) { let x = x0, y = null; for (let q = 0; q < 6 && y == null; q++) { x = x0 - back; y = spot(x, y0); back += 45; } friends.push({ name: n, x: y == null ? x0 : x, y: y ?? y0 }); looks[n] = personLook(actor(n)); }
    const foes = call(F.foes, s).map(([n, c, hp, o = {}, r]) => { looks[n] = personLook(actor(n, side)); return { name: n, hp, x: mid(c), y: footing(L, { c, r }), kind: o.kind ?? 'grunt' }; });
    const start = () => {
      const [c0, c1] = F.c; keys.clear(); hero.loose = false; actors = []; brawl = setup({ foes, friends, level: F.level, bounds: [Math.min(mid(c0), x0 - 60), Math.max(mid(c1), x0 + 60)] }); bout = { key, done, near, F, x0, y0, names: new Set([...foes, ...friends].map((f) => f.name)), end: 0 };
      mode = 'fight'; talkBox.hidden = true; walkBox.hidden = false; walkBox.classList.add('fighting'); combat.setLooks(looks); combat.build(brawl, { fighting: true, name: s.name, level: s.lvl, potions: s.bag }); buildHud(); arriveEnd = 0; stage.glide(.6); sound.play('turn'); sound.music(F.music); toast(F.spar ? 'Practice bout' : 'Fight!', F.brief);
    };
    F.talk && !cool[key] ? say(F.talk, start) : start();
  }
  function endFight() {
    const { key, done, near, F, x0, y0 } = bout, won = brawl.over === 0, L = isle.land, at = [hero.x, hero.y], after = (x, y) => { overlay.hidden = true; drop(x, y); stage.glide(.5); buildHud(); sound.music(W.music); hud(); };
    if (!won) { mode = 'result'; keys.clear(); sound.play('lose'); return ui.result('You wake up cross', `Knocked cold, but fine. ${s.bag.health ? 'You have a health potion you could use.' : 'A health potion might help. Shops sell them.'} You can also change your skills in your journal.`, btn('sf-go', 'Try again', () => { after(x0, y0); fight(key, done, { near }); }), btn('sf-small', 'Not now', () => { after(x0, y0); cool[key] = 1; if (near) { const y = L.floorAt(x0 - 120, y0 - 70); drop(y != null && Math.abs(y - y0) < 70 ? x0 - 120 : x0, y != null && Math.abs(y - y0) < 70 ? y : y0); } })); }
    s.xp += F.xp; s.coins += F.coins; if (!F.spar) s.won[key] = 1; sound.play('win'); const ok = L.floorAt(at[0], at[1] - 30) != null; after(ok ? at[0] : x0, ok ? L.floorAt(at[0], at[1] - 30) : y0); store(); toast('You win', `+${F.coins} coins, +${F.xp} experience`); const next = () => { if (F.gift) a.give(F.gift); done?.(); }; F.won ? say(F.won, next) : next();
  }
  function pause() { if (mode !== 'fight') return; mode = 'pause'; keys.clear(); brawl.charge = null; ui.result('Paused', 'Take your time. Nobody will hit you.', btn('sf-go', 'Keep fighting', resume), btn('sf-small', 'Give up', () => { overlay.hidden = true; brawl.over = 1; mode = 'fight'; endFight(); })); }
  function resume() { overlay.hidden = true; mode = 'fight'; }

  /** Your attack button, in a fight or out of one. */
  const ready = () => brawl && (mode === 'fight' || (mode === 'walk' && !busy)), aiming = (onButton) => { const o = { targets: eyes.filter((e) => !e.lit && !e.done).map((e) => [e.x, e.y]) }; if (onButton || !pointer || touch) return o; const p = stage.spot(stage.pos.clone().set(X(hero.x), Y(hero.y) + .75, 0)); if (!p) return o; const dx = pointer[0] - p[0], dy = p[1] - pointer[1]; o.face = dx < 0 ? -1 : 1; o.el = Math.atan2(dy, Math.abs(dx)); return o; };
  const combat = createCombat({ stage, bits: () => bits, pause, press(slot, onButton) { if (!ready()) return; if (slot === 'health' || slot === 'swift') return drink(slot); if (mode !== 'fight' && slot !== 'attack') return; heldBy = { slot, onButton }; brawl.press(slot, aiming(onButton)); }, release(slot) { if (heldBy?.slot !== slot) return; const { onButton } = heldBy; heldBy = null; if (brawl?.charge) brawl.release(aiming(onButton)); } });
  function drink(k) { if (mode !== 'fight' || !(s.bag[k] > 0) || brawl.me.hp <= 0) return; if (k === 'health' && brawl.me.hp >= brawl.me.maxHp) return toast('You feel fine', 'Save it for later.'); s.bag[k]--; brawl.drink(k); sound.play('pickup'); combat.drunk(k, s.bag[k]); store(); }

  // ---------- old eyes: brass things that open when you hit them ----------
  function setEyes() {
    const E = W.eyes, L = isle.land; eyes = []; if (!E) return; const done = !!s.got[`${s.isle}eyes`]; eyes = E.at.map(([c, up, r, name, go = 0], i) => ({ i, x: mid(c), y: footing(L, { c, r }) - up * 40, x0: mid(c), go, name, lit: done, done })); if (E.gate && !done) { const [c0, c1, r0, r1] = E.gate; for (let r = r0; r <= r1; r++) isle.line(c0, c1, r, B.brick ?? B.block); place.redraw([c0]); }
    if (W.wake) { const { c, up, step: n } = W.wake; if (step() <= n) eyes.push({ wake: n, i: 9, x: mid(c), x0: mid(c), y: footing(L, { c }) - up * 40, go: 0, lit: false, hidden: true }); }
  }
  function litEye(e) {
    const E = W.eyes; e.lit = true; sound.play('spark'); burst(e.x, e.y, '#8ff0ff', 16); if (e.wake != null) { e.done = true; return W.wake.then(a); }
    const all = eyes.filter((q) => q.wake == null); if (E.order && all.some((q) => !q.lit && E.order.indexOf(q.name) < E.order.indexOf(e.name))) { for (const q of all) q.lit = false; sound.play('lower'); return toast('They all go dark', E.hint); }
    if (all.every((q) => q.lit)) { for (const q of all) q.done = true; s.got[`${s.isle}eyes`] = 1; s.extra++; s.coins += 25; s.xp += 20; sound.play('win'); stage.jolt = .5; if (E.gate) { const [c0, c1, r0, r1] = E.gate, land = isle.land; for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) { land.cells[r * land.cols + c] = 0; burst(mid(c), land.top(r) + 10, '#c9a66a', 7); } place.redraw([c0, c1]); } store(); hud(); toast(E.open, '+1 skill point, +25 coins. Spend it in your journal.'); const found = Object.values(WORLD).find((w) => w.hidden === woken() && !W.hidden); if (found) setTimeout(() => { if (!on || mode === 'map') return; toast('Somewhere new on your map', `${found.name}. It was there all along.`); sound.play('page'); }, 4600); }
    else { if (E.secs && !all.some((q) => q !== e && q.lit)) E.until = now + E.secs; toast(`${all.filter((q) => q.lit).length} of ${all.length}`, E.secs ? 'Quick, before they shut again!' : ''); }
  }
  const waking = () => !inside && W.wake && step() === W.wake.step && !!s.got.put;
  function watchEyes(ev) {
    const E = W.eyes; for (const e of eyes) { if (e.go) e.x = e.x0 + Math.sin(now * 1.1 + e.i * 2) * e.go; if (e.lit || e.done || (e.wake != null && !waking())) continue; const near = (x, y, r) => Math.hypot(x - e.x, y - e.y) < r; if (brawl.shots.some((q) => near(q.x, q.y, 24 + q.r) || near(q.x - q.vx * TICK / 2, q.y - q.vy * TICK / 2, 24 + q.r)) || ev.some((v) => (v[0] === 'swing' && near(hero.x + hero.face * 24, hero.y - 26, v[2] + 6)) || (v[0] === 'boom' && near(v[1], v[2], v[3] + 16)))) { litEye(e); break; } }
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
      soon(3100, () => { stage.jolt = .4; sound.play('boom'); drops(W.fights.raid.foes, mid(x) + 40, footing(isle.land, { c: x }) - 230); }); soon(4800, () => { stage.jolt = .3; sound.play('step-hard'); }); return 5600; },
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
  function startRace() { race = { n: 0, until: now + 42 }; drop(mid(W.race[0]) - 200); toast('Ring every lamp. Go!'); sound.play('turn'); }
  function ambient() {
    if (now < nextEvent || mode !== 'walk' || trip) return; nextEvent = now + 45 + Math.random() * 40; const L = isle.land, d = Math.random() < .5 ? -1 : 1, x = hero.x + d * (260 + Math.random() * 200), y = x > 60 && x < L.w - 60 ? L.floorAt(x, hero.y - 150) : null, q = Math.random();
    if (s.isle === 'mirrormere' && step() < 8 && q < .35) { stage.jolt = .5; sound.play('lower'); sunk = { t: now, secs: 1.6, by: -.9 }; for (let i = 0; i < 26; i++) bits.push({ x: X(hero.x) + (Math.random() - .5) * 18, y: Y(hero.y) + (i % 2 ? 6 + Math.random() * 3 : -.6), z: -2 - Math.random() * 4, vx: (Math.random() - .5), vy: i % 2 ? -1 : 0, born: now, life: 1.4 + Math.random() * .6, color: ['#8a5f3c', '#8fa0a6', '#8fb344'][i % 3], size: .12 + Math.random() * .2 }); toast('The island sinks a little', 'The clouds are nearer than they were.'); }
    else if (y == null) nextEvent = now + 6; else if (q < .7) { bird = { x, y: y - 60 - 260, to: y - 44, dir: -d }; } else { balloon = { x, y: y - 520, to: y, kind: Math.random() < .6 ? 'coins' : 'health' }; toast('Something is floating down'); }
  }

  // ---------- on-screen bits ----------
  const chip = h('.sf-chip', { role: 'status' }), purse = h('span.sf-purse'), prompt = h('button.sf-prompt', { type: 'button', hidden: true, onclick: () => { sound.wake(); if (focus && mode === 'walk') use(focus); } }), bubble = h('.sf-bubble', { hidden: true }), toasts = h('.sf-toast', { 'aria-live': 'polite' }), banner = h('.sf-arrive', { 'aria-live': 'polite' }), padRow = h('.sf-pads'), help = h('p.sf-help'), buttons = h('.sf-row.sf-walkmenu');
  walkBox.replaceChildren(combat.bars, h('.sf-walktop', {}, combat.meters, chip, buttons), banner, toasts, bubble, prompt, h('.sf-walklow', {}, combat.acts, padRow, help)); let toastEnd = 0;
  function toast(t, more = '') { toasts.replaceChildren(h('b', {}, t), more ? h('span', {}, more) : ''); toasts.classList.add('on'); toastEnd = now + 2.4 + more.length * .035; }
  let fold = () => {}, arriveEnd = 0;
  /** The name of a place, across the middle of the screen, when you get there. */
  function arrive(t, about) { banner.replaceChildren(h('b', {}, t), h('span', {}, about)); banner.classList.remove('on'); void banner.offsetWidth; banner.classList.add('on'); arriveEnd = now + 4; }
  function buildHud() {
    const item = (g, label, key, fn) => btn('sf-round', [glyph(g), h('span', {}, label), key ? h('kbd', {}, keyFor(key)) : null].filter(Boolean), () => { fold(false); fn(); }), menu = h('.sf-fold', { hidden: true }, item('bag', 'Bag', 'bag', () => journal('Bag')), item('map', 'Map', 'map', tryMap), item('book', 'Journal', null, () => journal('Story')), item('friends', 'Friends', null, () => journal('Friends')), item('gear', 'Settings', null, () => sheet(...settingsSheet(close))), item('leave', 'Leave', null, ui.title));
    const chest = btn('sf-chest', [glyph('menu'), h('span', {}, 'Menu')], () => fold(menu.hidden), { 'aria-expanded': 'false' }); fold = (open) => { menu.hidden = !open; chest.setAttribute('aria-expanded', String(open)); chest.classList.toggle('on', open); };
    buttons.replaceChildren(purse, trip && s.trips > 1 ? btn('sf-small', 'Skip the voyage', land) : '', chest, menu);
    const pad = (cls, text, label, k) => h(`button.sf-pad.${cls}`, { type: 'button', 'aria-label': label, oncontextmenu: (e) => e.preventDefault(), onpointerdown(e) { e.preventDefault(); try { this.setPointerCapture(e.pointerId); } catch {} sound.wake(); if (k === 'use') { if (focus) use(focus); } else hold(keys, k, true); }, onpointerup: () => hold(keys, k, false), onpointercancel: () => hold(keys, k, false) }, text);
    padRow.replaceChildren(pad('walk', '◀', 'Walk left', 'left'), pad('walk', '▶', 'Walk right', 'right'), pad('jump', 'Jump', 'Jump', 'jump'), pad('fire', 'Use', 'Talk or use', 'use'));
    help.replaceChildren(h('kbd', {}, keyFor('left')), h('kbd', {}, keyFor('right')), ' walk  ', h('kbd', {}, keyFor('jump')), ' jump, again in the air to jump off a cloud  ', h('kbd', {}, keyFor('hit')), ' or click to attack  ', h('kbd', {}, keyFor('use')), ' talk, use, pick up');
  }
  function tryMap() { if (trip) return toast('You are already sailing'); through(openMap); }
  /** What the current goal is, and where. */
  function aim() {
    if (inside) { const q = quest(), n = people.find((p) => p.id === q?.at); return { text: q?.goal ?? '', x: n ? n.px : doors[0].x, y: hero.y }; } if (trip) return { text: `Sailing to ${WORLD[trip.to].name}. Jump for anything that floats past` }; if (race) return { text: `Lamp ${race.n + 1} of ${W.race.length}. ${Math.max(0, Math.ceil(race.until - now))} seconds left`, x: mid(W.race[race.n]) };
    if (waking()) return { text: touch ? 'Hit the anchor stone with your attack' : `Hit the anchor stone: press ${keyFor('hit')} or click`, x: mid(W.wake.c) };
    const q = quest(); if (!q || q.end || q.wait) { const out = s.isle === 'mirrormere' ? 'Cross the bridge to Highcrown' : null; return { text: q?.wait ? `${q.goal} (${quarters(s)} of 4). Take the road past the castle` : out ?? q?.goal ?? '', x: out || q?.wait ? W.edges.right : null }; }
    const find = (id) => people.find((p) => p.id === id && here(p)) ?? things.find((t) => t.id === id) ?? doors.find((d) => ROOMS[d.id.slice(3)]?.people?.some(([k]) => k === id)); let t = q.at ? find(q.at) : null, count = '';
    if (q.get) { const left = q.get.filter((k) => !s.own[k]); count = ` (${q.get.length - left.length} of ${q.get.length})`; t = items.filter((i) => left.includes(i.id)).sort((m, n) => Math.abs(m.x - hero.x) - Math.abs(n.x - hero.x))[0]; if (!t && left.includes('shard3')) t = find(s.own.apple ? 'goat' : 'apple') ?? items.find((i) => i.id === 'apple'); }
    if (q.clues) { count = ` (${s.clues?.length ?? 0} of ${Object.keys(q.clues).length})`; t = Object.keys(q.clues).filter((k) => !s.clues?.includes(k)).map(find)[0]; } if (q.levers) t = things.find((x) => x.lever === q.levers[0]);
    return { text: q.goal + count, x: q.exit ? W.edges[q.exit] : t ? t.x ?? mid(call(t.c, s)) : null, y: t?.y };
  }
  const hud = () => { if (!W || !hero) return; const t = aim(); let arrow = ''; if (prefs.hints && t.x != null) { const dx = t.x - hero.x, dy = (t.y ?? hero.y) - hero.y; arrow = Math.abs(dx) > 50 ? (dx < 0 ? '◀' : '▶') : dy < -70 ? '▲' : dy > 70 ? '▼' : '●'; } const text = `${arrow}|${t.text}`; if (chip.dataset.t !== text) { chip.dataset.t = text; chip.hidden = !t.text; chip.replaceChildren(h('b', { 'aria-hidden': 'true' }, arrow), h('span', {}, t.text)); } const p = `${s.lvl}|${s.coins}`; if (purse.dataset.t !== p) { purse.dataset.t = p; purse.setAttribute('aria-label', `Level ${s.lvl}, ${s.coins} coins`); purse.replaceChildren(h('i.sf-star', {}, String(s.lvl)), h('i.sf-coin'), String(s.coins)); } };

  // ---------- every frame ----------
  const far = () => { const k = { near: .78, normal: 1, far: 1.3 }[prefs.camera]; return (stage.w / stage.h < 1 ? 19 : 14) * k; };
  function camera() { const x = X(hero.x), y = Y(hero.y), d = far(); if (mode === 'talk') { const p = said && people.find((q) => q.name === said && here(q)), px = p ? X(p.px ?? mid(call(p.c, s))) : x, r = stage.w / stage.h < 1 ? 12 : 9, R = place.room, half = R ? Math.min(r * .364 * stage.w / stage.h - 1, (R.x1 - R.x0) / 2) : 0, m0 = Math.abs(px - x) < 14 ? (x + px) / 2 : x, m = R ? Math.max(R.x0 + half, Math.min(R.x1 - half, m0)) : m0; return [[m + .8, y + 2.9, r], [m, y + 2.05, 0]]; } if (mode === 'sheet' || mode === 'create' || made?.off) { // the panel covers one side (or the bottom on a phone), so stand in the middle of what's left
      const tall = stage.w < 760 || stage.w / stage.h < 1, panel = made?.off ? 0 : mode === 'create' ? 470 : Math.min(stage.w * .62, view.classList.contains('shop') ? 760 : 560), D = tall ? 12 : mode === 'create' ? 6.6 : 7.4, half = D * .364; if (made?.off) return [[x, y + 1.9, 7], [x, y + 1.3, 0]];
      if (tall) return [[x, y + 1.2 - half * .52, D], [x, y + 1.2 - half * .52, 0]]; const side = -half * stage.w / stage.h * panel / stage.w; return [[x + side, y + 1.9, D], [x + side, y + 1.35, 0]]; }
    if (mode === 'fight' || mode === 'pause' || mode === 'result') { const wide = stage.w / stage.h, D = wide < 1 ? 25 : 17, half = D * .364 * wide, q = brawl.fighting ? brawl.nearest(brawl.me) : null, dx = q ? Math.max(-half * 1.1, Math.min(half * 1.1, X(q.u.x) - x)) * .5 : 0, low = wide < 1 ? 1 : 2.9; return [[x + dx, y + low + 1.2, D], [x + dx, y + low, 0]]; }
    if (place.room) { const r = place.room, wide = stage.w / stage.h, D = Math.min(d + 1, (r.tall + (wide < 1 ? 2.6 : 1.5)) / .728), half = D * .364 * wide, mx = (r.x0 + r.x1) / 2, room = Math.max(0, (r.x1 - r.x0) / 2 + .9 - half), cx = Math.max(mx - room, Math.min(mx + room, x)), low = r.y0 - (wide < 1 ? 1.9 : .75) + D * .364, cy = Math.max(low, Math.min(r.y1 + .75 - D * .364, y + 1.6)); return [[cx, cy + .3, D], [cx, cy, 0]]; }
    return [[x + hero.face * .9, y + 4, d], [x + hero.face * .9, y + 2.75, 0]]; }

  function tick() {
    const q = quest(), L = isle.land, lock = (d) => { const e = W[d], open = trip ? false : e && (e.to || e.map) && (!e.when || e.when(s)); return open; };
    const free = (mode === 'walk' && !busy) || (mode === 'fight' && brawl.me.hp > 0 && !(brawl.me.frozen > 0)); from = [hero.x, hero.y]; if (brawl) for (const f of [...brawl.foes, ...brawl.friends, ...brawl.shots]) { f.at = f.u ? [f.u.x, f.u.y] : 0; if (!f.u) f.from = [f.x, f.y]; } sim.command(0, { c: 'move', mx: free ? keys.has('right') - keys.has('left') : 0, jump: free && keys.has('jump') }); sim.step(); hero.hp = 999;
    for (const e of sim.events) if (e[0] === 'jump') { sound.play('jump'); for (let i = 0; i < 4; i++) bits.push({ x: X(e[1]) + (i - 1.5) * .15, y: Y(e[2]), z: 0, vx: (i - 1.5) * .6, vy: .5, born: now, life: .35, color: '#ffffff', size: .14 }); } else if (e[0] === 'puff') { sound.play('jump'); clouds.push({ x: e[1], y: e[2], born: now }); for (let i = 0; i < 12; i++) { const q = i / 12 * 6.283; bits.push({ x: X(e[1]) + Math.cos(q) * .3, y: Y(e[2]) + .05, z: Math.sin(q) * .3, vx: Math.cos(q) * 2.6, vy: .9 + Math.random(), born: now, life: .45, color: '#ffffff', size: .2 }); } } else if (e[0] === 'wade') sound.play('splash'); sim.events = [];
    // the edges: a barrier until the way is open, then the way out
    const lo = W.edges.left - 6, hi = W.edges.right + 6; if (hero.x < lo && !lock('left')) { hero.x = lo; hero.vx = 0; barrier('left'); } if (hero.x > hi && !lock('right')) { hero.x = hi; hero.vx = 0; barrier('right'); }
    if (hero.x < 14) hero.x = 14; if (hero.x > L.w - 14) hero.x = L.w - 14;
    if (hero.y > sim.water + 60) { sound.play('splash'); if (mode === 'fight') brawl.me.hp = Math.max(1, brawl.me.hp - 10); else keys.clear(); stage.jolt = .2; toast('Got you!', 'The cloud pushes you back up.'); hero.x = safe[0]; hero.y = safe[1] - 4; hero.vx = hero.vy = 0; hero.loose = false; from = [hero.x, hero.y]; } else if (hero.ground && !hero.loose && L.floorAt(hero.x - 34, hero.y - 40) != null && L.floorAt(hero.x + 34, hero.y - 40) != null) safe = [hero.x, hero.y];
    if (brawl && (mode === 'fight' || mode === 'walk')) { if (heldBy && !brawl.charge && brawl.me.cool[heldBy.slot] <= 0 && (heldBy.slot === 'attack') && !(SKILLS[brawl.loads.attack].hold)) brawl.press('attack', aiming(heldBy.onButton)); brawl.step(keys.has('right') - keys.has('left')); const ev = combat.hear(burst, now); if (mode === 'fight') { if (brawl.over !== null && !bout.end) { bout.end = now + 1.1; stage.jolt = .3; } if (bout.end && now > bout.end) endFight(); return; } if (eyes.length) watchEyes(ev); }
    if (mode !== 'walk' || busy) return;
    const close = (o, r = 28, u = 52) => Math.abs(o.x - hero.x) < r && Math.abs(o.y - (hero.y - 20)) < u;
    coins = coins.filter((c) => { if (!close(c, 26, 44)) return true; s.coins++; if (!trip) s.got[c.id] = 1; sound.play('spark'); burst(c.x, c.y, '#ffce4a', 6); hud(); return false; });
    for (const i of items) if (!s.own[i.id] && !s.got[i.id] && here(i) && close(i, 30, 50)) { s.got[i.id] = 1; burst(i.x, i.y, '#8ff0ff', 16); a.give(i.id); hud(); if (i.kind === 'relic') calm(); if (i.kind === 'page') return letter(i.id); }
    if (q?.get?.every((k) => s.own[k])) { say([['me', 'That is all of them.']], a.next); return; } if (q?.wait?.(a)) { a.next(); return; }
    for (const [k, F] of Object.entries(W.fights)) if (F.near && !s.won[k] && s.cls && step() >= (F.from ?? 0)) { const d = Math.abs(hero.x - mid(F.near)); if (cool[k] && d > 170) cool[k] = 0; if (!cool[k] && d < 70 && Math.abs(hero.y - isle.land.top(F.r + 4)) < 110 && hero.ground) { fight(k, null, { near: true }); return; } }
    if (race) { if (Math.abs(hero.x - mid(W.race[race.n])) < 24) { sound.play('spark'); burst(hero.x, hero.y - 60, '#ffe89a'); if (++race.n >= W.race.length) { race = null; const first = !s.won.race; s.won.race = 1; s.coins += first ? 40 : 10; s.xp += 20; sound.play('win'); store(); toast('You rang them all!', `+${first ? 40 : 10} coins`); hud(); return; } } if (now > race.until) { race = null; sound.play('lose'); toast('Too slow!', 'Talk to Kitty to try again.'); } hud(); }
    if (bird && bird.sat && Math.abs(bird.x - hero.x) < 90) { bird.go = true; bird.sat = false; sound.play('spark'); s.birds++; s.coins += 5; burst(bird.x, bird.y, '#ffce4a', 8); toast(['"Tick," says the brass bird. "Islander. Uncounted. Tick."', '"Two hundred and twelve years," says the bird. "Tick. Still blank."', '"The Maker would like to know if you are well," says the bird. It leaves before you can answer.'][Math.min(2, s.birds - 1)], '+5 coins'); if (s.birds === 3) setTimeout(() => on && a.give('feather'), 3200); store(); }
    if (balloon && Math.abs(balloon.x - hero.x) < 30 && Math.abs(balloon.y - hero.y) < 60) { sound.play('crate'); burst(balloon.x, balloon.y - 20, '#ffffff', 12); if (balloon.kind === 'coins') { s.coins += 10; toast('+10 coins', 'No name on it. The box is cold.'); } else a.stock('health', 1); balloon = null; store(); hud(); }
    // the nearest person or thing you could use
    if (mode !== 'walk') return; const list = []; for (const p of people) if (here(p)) list.push({ ...p, x: p.px ?? mid(call(p.c, s)), y: p.y, who: p.name }); for (const t of things) if (here(t) && !(t.kind === 'chest' && s.got[s.isle + t.id])) list.push(t); list.push(...doors);
    for (const d of ['left', 'right']) if (lock(d) && Math.abs(hero.x - W.edges[d]) < 70) { const e = W[d]; if (e.to && Math.abs(hero.x - W.edges[d]) < 24) { busy = true; keys.clear(); if (q?.exit === d) { s.step[s.isle]++; s.xp += 12; } through(() => { busy = false; load(e.to, mid(e.at)); }); return; } if (e.map) list.push({ x: W.edges[d], y: hero.y, exit: a.map, label: 'Board the ship' }); }
    const near = list.filter((o) => Math.abs(o.x - hero.x) < 48 && Math.abs((o.y ?? hero.y) - hero.y) < 56).sort((m, n) => (q?.at === n.id) - (q?.at === m.id) || Math.abs(m.x - hero.x) - Math.abs(n.x - hero.x))[0] ?? null; if (near?.id !== focus?.id || !near) focus = near; else focus = Object.assign(near, {});
    if (s.cls && s.xp >= need(s.lvl) && !trip) levelUp(); if (!inside) ambient();
  }
  function barrier(d) { if (inside) return; if (now < (cool.wall ?? 0)) return; cool.wall = now + 3; const e = W[d]; sound.play('lower'); const lore = EDGES[`${s.isle}:${d}`]; if (lore) note(lore[0]); if (e?.need) toast(e.to || e.map ? 'Progress to unlock' : 'You can go no further yet', e.need); }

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
      if (!fighting && (q?.at === p.id || (q?.clues?.[p.id] && !s.clues?.includes(p.id))) && mode === 'walk') mark(b, X(x), y + 2.5 * (p.goat ? .7 : p.tall ?? 1), t);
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
    if (balloon) { balloon.y = Math.min(balloon.to, balloon.y + dt * 75); const x = X(balloon.x), y = Y(balloon.y); b.box([x, y + .3, 0], .6, .55, .55, '#b98249'); b.box([x, y + .3, 0], .63, .1, .58, '#7d5230'); if (balloon.y < balloon.to) { for (const e of [-.24, .24]) b.rod([x + e, y + .55, 0], [x + e * 1.5, y + 1.3, 0], .014, '#fff4d2'); b.ball([x, y + 1.85, 0], .62, '#d9a441', .7); } }
    if (raising && t > raising.at) { raising.at = t + .11; const c = raising.c; isle.line(c, c, 28, B.block); place.redraw([c]); burst(mid(c), 160, '#8ff0ff', 5); sound.play('step-hard'); if (++raising.c > 310) { raising = null; place.add(W.build(W.state(s)).pics.filter((p) => p.c > 286 && ['rail', 'arches'].includes(p.name))); } }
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
    if (o.kind === 'look') { const k = (t * .8 + x) % 1; b.spark([x + Math.sin(x * 9 + Math.floor(t * .8 + x)) * .5, y + .9 + Math.sin(Math.floor(t * .8 + x) * 7) * .4, -1.2], .09 * Math.sin(k * Math.PI), '#ffffff'); return; }
    const z = -1.05; if (q?.at === o.id) mark(b, x, y + 2.1, t);
    if (o.kind === 'sign' || o.kind === 'board') { const w = o.kind === 'board' ? 1.7 : 1, u = o.kind === 'board' ? 1.4 : .95; for (const d of [-1, 1]) b.rod([x + d * w * .38, y, z], [x + d * w * .38, y + u, z], .05, '#7d5230'); b.box([x, y + u, z], w, w * .52, .08, '#b98249'); b.box([x, y + u, z + .05], w - .14, w * .52 - .14, .03, '#f3e4c0'); for (const e of [-.06, .06]) b.box([x, y + u + e * w, z + .07], w * .6, .025, .02, '#8d6a4b'); }
    else if (o.kind === 'chest') { const open = s.got[s.isle + o.id]; b.box([x, y + .2, z + .3], .62, .4, .42, '#8d5f3b'); b.box([x, y + .2, z + .3], .14, .43, .46, '#ffce4a'); open ? b.box([x, y + .55, z + .08], .64, .3, .06, '#7d5230') : b.box([x, y + .47, z + .3], .66, .16, .46, '#7d5230'); if (!open) b.spark([x + Math.sin(t * 2) * .3, y + .75, z + .4], .035, '#ffe89a'); }
    else if (o.kind === 'bell') { for (const d of [-.45, .45]) b.rod([x + d, y, z], [x + d, y + 1.6, z], .06, '#7d5230'); b.rod([x - .5, y + 1.6, z], [x + .5, y + 1.6, z], .06, '#7d5230'); const w = Math.sin(t * 2) * .05; b.cone([x + w, y + 1.05, z], [x, y + 1.6, z], .24, '#ffce4a'); b.ball([x + w * 1.4, y + 1.02, z], .06, '#a8740f'); }
    else if (o.kind === 'lever') { const on = s.pulled?.includes(o.lever), k = on || t - (o.pull ?? -9) < .4 ? .5 : -.5; b.box([x, y + .15, -.8], .5, .3, .4, '#c9a66a'); b.rod([x, y + .3, -.8], [x + k, y + .95, -.8], .05, '#6b5140'); b.ball([x + k, y + .98, -.8], .1, on ? '#8ff0ff' : '#f0604d'); const c = { sun: '#ffce4a', star: '#ffffff', moon: '#b9c8f0' }[o.lever]; b.ball([x, y + 1.6, -1.1], .2, c); if (o.lever === 'moon') b.ball([x + .1, y + 1.66, -1], .17, '#c9a66a'); if (o.lever === 'star') for (let i = 0; i < 5; i++) { const q = i * 1.257 + 1.571; b.cone([x + Math.cos(q) * .1, y + 1.6 + Math.sin(q) * .1, -1.1], [x + Math.cos(q) * .4, y + 1.6 + Math.sin(q) * .4, -1.1], .08, c); } if (o.lever === 'sun') for (let i = 0; i < 8; i++) { const q = i * .785; b.rod([x + Math.cos(q) * .26, y + 1.6 + Math.sin(q) * .26, -1.1], [x + Math.cos(q) * .38, y + 1.6 + Math.sin(q) * .38, -1.1], .03, c); } }
    else if (o.kind === 'door') { b.box([x, y + 1.2, z - .3], 1.6, 2.4, .2, '#5d6b86'); b.box([x, y + 1.2, z - .18], 1.2, 2, .08, '#8396b8'); for (let i = 0; i < 6; i++) { const q = i * 1.047 + t * (s.own.key ? .6 : .05); b.spark([x + Math.cos(q) * .34, y + 1.3 + Math.sin(q) * .34, z - .1], .05, '#8ff0ff'); } }
  }
  function item(b, i, x, y, t) {
    b.spark([x + Math.sin(t * 3) * .4, y + .2, .1], .035, '#ffffff'); const c = Math.cos(t * 1.5), n = Math.sin(t * 1.5);
    if (i.kind === 'relic') { b.lined = true; const g = i.id === 'gauntlet'; b.ball([x, y, 0], .24, g ? '#d9a441' : '#8d6a4b', .2); b.rod([x, y - .1, 0], [x, y - .4, 0], .16, g ? '#b98030' : '#6b4630'); if (!g) b.ball([x + .16, y - .42, 0], .17, '#6b4630', .12); b.lined = false; for (let j = 0; j < 8; j++) { const q = j * .785 + t; b.spark([x + Math.cos(q) * .55, y + Math.sin(q) * .55, 0], .06, '#8ff0ff'); } } else if (i.kind === 'page') { b.box([x, y, 0], .34, .44, .03, '#fff4d2', Math.sin(t * 1.5) * .7); b.box([x, y, 0], .2, .03, .06, '#7a6650', Math.sin(t * 1.5) * .7); } else if (i.kind === 'shard') { b.cone([x, y, 0], [x, y + .38, 0], .15, '#8ff0ff'); b.cone([x, y, 0], [x, y - .3, 0], .15, '#5fd0f0'); b.spark([x, y + .05, 0], .1, '#dffbff'); } else if (i.kind === 'apple') { b.ball([x, y, 0], .19, '#e0483a'); b.rod([x, y + .17, 0], [x + .04, y + .3, 0], .02, '#6b5140'); }
    else if (i.kind === 'tablet') { b.box([x, y, 0], .42, .52, .1, '#e3c07a', t * 1.5); b.box([x, y, 0], .24, .3, .13, '#a8740f', t * 1.5); } else if (i.kind === 'mushroom') for (const d of [-.16, .14]) { b.rod([x + d, y - .25, 0], [x + d, y, 0], .05, '#fff0dc'); b.ball([x + d, y + .02, 0], .16, '#f0604d', .1); }
    else if (i.kind === 'horn') { b.cone([x - .1, y + .2, 0], [x + .25, y - .25, 0], .14, '#efe2c4'); b.ball([x - .1, y + .2, 0], .13, '#ffce4a', .06); } else { b.ball([x, y, 0], .24, '#b9c8d8', .12); b.cone([x - .4, y, 0], [x - .16, y, 0], .14, '#8fa0b8'); }
  }

  /** What you jump off, the second time. */
  let fired = -9, clouds = [];
  function cloudlets(b) { clouds = clouds.filter((c) => now - c.born < .8); for (const c of clouds) { const q = (now - c.born) / .8, r = (.3 + q * .25) * (1 - q * q); for (const [dx, dy, k] of [[-.42, 0, .8], [0, .06, 1.1], [.42, 0, .8], [-.2, .16, .7], [.22, .17, .7]]) b.ball([X(c.x) + dx * (1 + q * .7), Y(c.y) - .08 + dy - q * .25, 0], r * k, '#ffffff', r * k * .7); } }

  function frame(t, dt) {
    now = t; if (!on) return; if (mode === 'map') return;
    if (mode === 'pause') acc = 0; else acc += Math.min(dt, .25); while (acc >= TICK && mode !== 'map') { acc -= TICK; tick(); } if (mode === 'map' || !place) return; if (trip) { voyage(dt); if (!trip) return; }
    const k = Math.min(1, acc / TICK), x = from[0] + (hero.x - from[0]) * k, y = from[1] + (hero.y - from[1]) * k, L = isle.land; place.focus = X(x);
    const v = Math.abs(hero.vx) / 40, moving2 = hero.ground && Math.abs(hero.vx) > 12, talking = mode === 'talk' && said && said !== 'me' ? people.find((p) => p.name === said && here(p)) : null, dir = talking && Math.abs(talking.px - x) < 400 ? Math.sign(talking.px - x) || 1 : hero.face, side = dir > 0 ? -.45 : .45 - Math.PI, want = mode === 'create' ? -Math.PI / 2 + .2 + turned + Math.sin(now * .5) * .12 : mode === 'sheet' ? -Math.PI / 2 + .5 + Math.sin(now * .5) * .25 : side; face.yaw += (want - face.yaw) * Math.min(1, dt * 13);
    if (moving2 && (face.step += v * dt) > .95) { face.step = 0; sound.play(trip || (s.isle !== 'mirrormere' && s.isle !== 'emberfell') ? 'step-hard' : 'step-grass'); }
    const idleEdge = hero.ground && !hero.vx && mode === 'walk' && L.floorAt(x + hero.face * 15, y - 30) == null, L2 = look();
    // being made: fall out of the sky, land, then hop whenever something changes
    const M = mode === 'create' || made?.off ? made : null, drop0 = M ? Math.max(0, M.land - now) : 0, leap = Math.max(0, now - hop), up = drop0 ? drop0 * drop0 * 7 : leap < .42 && (M || mode === 'sheet') ? Math.sin(leap / .42 * Math.PI) * .32 : 0, holding = M?.cls ? (M.cls === 'mage' ? 'staff' : CLASSES[M.cls].weapon) : null, glee = M?.off || (M && leap < 1 && leap > .05 && !holding);
    const war = !M && brawl && (bout || now - fired < .6 || brawl.charge), arms = war ? brawl.me : null; if (brawl && brawl.t - brawl.me.firedAt < .1) fired = now; const cold = arms && arms.hp <= 0;
    if (M && !M.landed && now >= M.land && M.t > 0) { M.landed = true; hop = now; stage.jolt = .5; sound.play('boom'); burst(hero.x, hero.y - 8, '#ffffff', 26); }
    body.draw(place.batch, dt, { ...L2, x: X(x), y: Y(y) + up, yaw: face.yaw, s: SIZE * L2.tall, weapon: holding && !M.off ? holding : arms ? arms.held : !M && s.cls === 'mage' ? 'staff' : null, el: arms ? arms.el : .12, loose: !!arms && hero.loose, push: Math.sign(hero.vx) * hero.face || -1, fired: !!arms && brawl.t - arms.firedAt < .16, hit: !!arms && brawl.t - arms.hitAt < .12, charge: brawl?.charge ? brawl.charge.t / brawl.charge.max : 0, pose: cold && hero.ground ? 'lie' : arms && !moving2 && !drop0 ? 'aim' : drop0 ? 'fall' : glee ? 'cheer' : holding ? 'aim' : said === 'me' ? 'talk' : moving2 ? 'walk' : 'idle', speed: v, vy: -hero.vy, air: !!drop0 || !hero.ground, edge: idleEdge, time: now });
    if (mode === 'walk') shotAt = null; // whatever a scene did with the camera, it comes back to you when you can move
    scenery(dt, bout ? bout.names : null); scenes(place.batch, dt); if (brawl) { combat.draw(place.batch, dt, now, k, SIZE); if (!walkBox.hidden) combat.paint(); } cloudlets(place.batch); if (shotAt !== 'free') { const c = camera(); stage.shot(c[0], c[1], { ease: mode === 'walk' ? 4.5 : 3 }); }
    if (mode === 'talk') float(); if (now > arriveEnd) banner.classList.remove('on'); if (now > toastEnd) toasts.classList.remove('on'); if (mode === 'walk' && Math.floor(now * 5) !== Math.floor((now - dt) * 5)) hud();
    // the talk prompt over whoever is near, or what a passer-by is saying
    const spot = (el, wx, wy) => { const p = stage.spot(stage.pos.clone().set(X(wx), Y(wy) + 1.75, -.6)); if (p) el.style.translate = `calc(${Math.max(90, Math.min(stage.w - 90, p[0])).toFixed(1)}px - 50%) calc(${Math.max(120, p[1]).toFixed(1)}px - 100%)`; };
    const f = mode === 'walk' && !busy ? focus : null; prompt.hidden = !f; if (f) { const label = f.label ?? (f.who ? (f.goat ? 'Say hello' : `Talk to ${f.who}`) : { chest: 'Open', lever: `Pull: ${f.name}`, bell: 'Ring the bell', look: 'Look', door: 'Look at the door', board: 'Read the road board' }[f.kind] ?? 'Read'); if (prompt.dataset.t !== label) { prompt.dataset.t = label; prompt.replaceChildren(...(touch ? [] : [h('kbd', {}, keyFor('use'))]), label); } spot(prompt, f.x, f.y ?? hero.y); }
    const g = !f && mode === 'walk' ? folk.find((w) => Math.abs(w.x - x) < 90 && Math.abs((w.y ?? 0) - y) < 80) : null; if (g) { if (!g.gossip || now > g.until) { const l = GOSSIP[s.isle]; g.gossip = l[Math.floor(Math.random() * l.length)]; g.until = now + 9; } if (bubble.textContent !== g.gossip) bubble.textContent = g.gossip; spot(bubble, g.x, g.y); } bubble.hidden = !g;
  }

  addEventListener('keydown', (e) => {
    if (!on || e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.('input')) return; const k = action(e.code, false);
    if (e.code === 'Escape') { e.preventDefault(); if (mode === 'fight') return pause(); if (mode === 'pause') return resume(); if (mode === 'talk') talk.skip?.(); else if (mode === 'map') (view.querySelector('.sf-veil .sf-small') ?? view.querySelector('.sf-head .sf-small'))?.click(); else if (mode === 'sheet') close(); else if (mode === 'walk') journal(); return; }
    if (mode === 'talk') { if ((k === 'use' || e.code === 'Space' || e.code === 'Enter') && talk.next && !e.repeat) { e.preventDefault(); talk.next(); } return; }
    if ((mode !== 'walk' && mode !== 'fight') || !k || (e.code === 'Enter' && e.target.closest?.('button'))) return; e.preventDefault(); if (e.repeat) return; sound.wake(); const slot = { hit: 'attack', one: 'one', two: 'two' }[k]; if (slot) return combat.press(slot); if (k === 'drink' || k === 'tonic') return drink(k === 'drink' ? 'health' : 'swift'); if (mode === 'fight') { if (['left', 'right', 'jump'].includes(k)) hold(keys, k, true); return; } if (k === 'use') { if (focus) use(focus); } else if (k === 'bag') journal('Bag'); else if (k === 'map') tryMap(); else hold(keys, k, true);
  });
  addEventListener('keyup', (e) => { const k = on && action(e.code, false), slot = { hit: 'attack', one: 'one', two: 'two' }[k]; if (slot) combat.release(slot); else if (k) hold(keys, k, false); });
  const point = (e) => { if (e.pointerType === 'touch') { pointer = null; return false; } const b = view.parentElement.getBoundingClientRect(); pointer = [e.clientX - b.left, e.clientY - b.top]; return true; };
  addEventListener('pointermove', (e) => { if (on) point(e); }); addEventListener('pointerdown', (e) => { if (!on || !point(e) || e.button || !ready() || e.target.closest?.('button, a, input, .sf-screen, .sf-talk, .sf-result')) return; sound.wake(); combat.press('attack', false); }); addEventListener('pointerup', (e) => { if (on && e.pointerType !== 'touch') combat.release('attack'); }); addEventListener('blur', () => { keys.clear(); heldBy = null; if (mode === 'fight') pause(); });
  return { enter, quit, frame, get on() { return on; }, get had() { return had; }, get save() { return s; }, set save(v) { s = mend(v); had = true; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }, erase() { s = fresh(); had = false; try { localStorage.removeItem(KEY); } catch {} },
    /** For tests in the browser. */
    get debug() { return { a, mode, hero, isle, W, people, things, items, use, sail, trip, inside, doors, coins, goIn, goOut, drop, load, finishTrip: land, brawl, eyes, scene: event, raider, warship, seen: (x, y) => stage.spot(stage.pos.clone().set(X(x), Y(y), 0)) }; } };
}
