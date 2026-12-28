// The adventure: walking about, talking, missions, shops, world events and sailing. What's in it is data in quest.js.
import { Computer } from './ai.js';
import { CLASSES, FACTIONS } from './data.js';
import { BOOSTS, EDGES, FOLK, GOODS, GOSSIP, LOOKS, LORE, ALSO, PARTS, RUMOURS, SHOPS, TREASURES, VOYAGE, WORLD, WORLD_NAME, need } from './quest.js';
import { CELL, footing } from './land.js';
import { action, hold, keyFor, prefs, settingsSheet } from './settings.js';
import { Sim, TICK } from './sim.js';
import * as sound from './sound.js';
import { btn, cards, h } from './ui.js';
import { blockPlace } from './world/blocks.js';
import { overview } from './world/chart.js';
import { Figure } from './world/figures.js';
import { X, Y } from './world/places.js';

const KEY = 'cloudreach-save', mid = (c) => c * CELL + 10, SIZE = 1.15, touch = matchMedia('(hover: none)').matches;
export const fresh = () => ({ v: 1, at: 0, made: false, name: 'You', cls: null, look: { cloth: 0, body: 0, hat: 'none', tall: 1, cape: false }, lvl: 1, xp: 0, boosts: {}, coins: 0, gear: {}, bag: {}, hats: [], own: {}, got: {}, won: {}, step: { mirrormere: 0, highcrown: 0, quay: 0, sunspire: 0, emberfell: 0 }, seen: {}, notes: [], birds: 0, trips: 0, isle: 'mirrormere', x: null });
/** A save from the browser or the account server, made safe to use. */
export function mend(s) { const f = fresh(); if (!s || typeof s !== 'object' || s.v !== 1) return f; for (const k in f) if (typeof s[k] === typeof f[k] || f[k] === null) f[k] = f[k] && typeof f[k] === 'object' && !Array.isArray(f[k]) ? { ...f[k], ...s[k] } : s[k]; for (const k of ['at', 'lvl', 'xp', 'coins', 'birds', 'trips']) if (!Number.isFinite(f[k]) || f[k] < 0) f[k] = fresh()[k]; f.lvl = Math.max(1, Math.floor(f.lvl)); for (const k in f.step) if (!Number.isInteger(f.step[k]) || f.step[k] < 0 || f.step[k] > WORLD[k]?.quest.length) f.step[k] = 0; if (!Number.isFinite(f.x)) f.x = null; if (!Array.isArray(f.notes)) f.notes = []; if (!Array.isArray(f.hats)) f.hats = []; for (const k of ['skeg', 'clues', 'pulled']) if (s[k] != null) f[k] = s[k]; if (!Object.hasOwn(CLASSES, f.cls ?? '')) f.cls = null; if (!Object.hasOwn(WORLD, f.isle)) f.isle = 'mirrormere'; if (!LOOKS.cloth[f.look.cloth]) f.look.cloth = 0; if (!LOOKS.body[f.look.body]) f.look.body = 0; f.name = String(f.name).slice(0, 12); return f; }
export const quarters = (s) => ['seal1', 'seal2', 'seal3', 'seal4'].filter((k) => s.own[k]).length;

/** ui: what main.js lends us: stage, battle, the page's layers, through() to hide a change of place, begin() for a fight, title() and friends(). */
export function createAdventure(ui) {
  const { stage, through, talkBox, view, overlay, walkBox, field } = ui;
  let s = fresh(), had = false; try { const old = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (old) { s = mend(old); had = true; } } catch {}
  let on = false, mode = 'walk', isle, place, W, sim, hero, acc = 0, from = [0, 0], safe = [0, 0], people = [], things = [], items = [], coins = [], folk = [], busy = false, bits = [], race = null, trip = null, bird = null, balloon = null, nextEvent = 0, now = 0, cool = {}, focus = null, said = null, shotAt = null, pins = [], raising = null;
  const keys = new Set(), body = new Figure(), face = { yaw: -.5, v: 0, step: 0 };
  const step = () => s.step[s.isle] ?? 0, quest = () => W.quest?.[step()] ?? null, call = (f, ...q) => (typeof f === 'function' ? f(...q) : f), words = (t) => t.replaceAll('{me}', s.name);
  const store = () => { s.at = Date.now(); had = true; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} ui.sync?.(s); };
  const look = () => { const [color, dark] = LOOKS.cloth[s.look.cloth]; return { color, dark, ink: LOOKS.body[s.look.body], hat: s.look.hat, cape: s.look.cape, tall: s.look.tall, armor: s.gear.armour ?? 0 }; };
  const personLook = (p) => ({ giant: p.giant, nation: p.nation, hat: p.hat ?? 'helm', cape: p.cape, tall: p.tall ?? 1, color: FACTIONS[p.nation ?? 'vanguard'].color, dark: FACTIONS[p.nation ?? 'vanguard'].dark });
  const here = (o) => { const n = step(); return n >= (o.from ?? 0) && n < (o.to ?? Infinity); };

  // ---------- the helper that missions in quest.js talk to ----------
  const a = {
    get s() { return s; }, get step() { return step(); }, get quarters() { return quarters(s); }, has: (k) => !!s.own[k],
    give(k) { s.own[k] = 1; sound.play('pickup'); toast(`You got: ${TREASURES[k][0]}`); if (k === 'coin4') note('ticks'); store(); }, take(k) { delete s.own[k]; store(); }, stock(k, n) { s.bag[k] = (s.bag[k] ?? 0) + n; toast(`+${n} ${GOODS[k].name}`); store(); },
    next() { s.step[s.isle]++; s.xp += 12; s.pulled = []; const q = quest(); if (q?.end) sound.play('win'); store(); a.done(); hud(); }, done() { if (mode === 'talk') { mode = 'walk'; talkBox.hidden = true; walkBox.hidden = false; } focus = null; },
    say, ask, map: () => through(openMap), later(lines, cb) { through(() => { say(lines, () => through(cb)); stage.shot([hero.x / 40 - 20, 14, 26], [hero.x / 40 - 20, 2, -20], { cut: true }); shotAt = 'free'; }); },
    create: creator, fight, race: startRace, finale, event,
  };

  // ---------- coming and going ----------
  function load(name, at = null) {
    leavePlace(); s.isle = name; W = WORLD[name]; isle = W.build(W.state?.(s) ?? {}); place = stage.go(blockPlace(isle)); trip = null; s.seen[name] = 1;
    people = W.people.map((p) => ({ ...p, body: new Figure(), yaw: -Math.PI / 2 })); things = W.things.map((t) => ({ ...t, x: mid(t.c), y: footing(isle.land, t) }));
    items = W.items.map((t) => ({ ...t, x: mid(t.c), y: footing(isle.land, t) })); coins = W.coins.map(([c, up, r], i) => ({ id: `${name}${i}`, x: mid(c), y: footing(isle.land, { c, r }) - 22 - up * 44 })).filter((c) => !s.got[c.id]);
    folk = (FOLK[name] ?? []).map(([c0, c1, nation, hat, tall], i) => ({ c0: mid(c0), c1: mid(c1), x: mid((c0 + c1) / 2), dir: i % 2 ? 1 : -1, wait: i, z: -1.15 - (i % 2) * .5, tall, nation, hat, body: new Figure(), yaw: 0, v: 0, gossip: null }));
    const land = isle.land, edge = (d) => { for (let c = d > 0 ? land.cols - 1 : 0; ; c -= d) if (land.floorAt(mid(c)) != null) return mid(c); }; W.edges = { left: edge(-1), right: edge(1) };
    drop(at ?? s.x ?? mid(W.start)); s.x = null; sound.music(W.music); nextEvent = now + 25; bird = balloon = race = null; cool = {}; store(); toast(W.name, W.about); hud();
  }
  /** Put the player down at a spot. */
  function drop(x, y) {
    const land = isle.land; x = Math.max(20, Math.min(land.w - 20, x)); y ??= land.floorAt(x); if (y == null) { x = mid(W.start); y = land.floorAt(x); }
    sim = new Sim({ land, roam: true, crates: false, teams: [{ faction: 'vanguard', fighters: [{ name: s.name, cls: s.cls, x, y }] }, { faction: 'tide', fighters: [] }] }); hero = sim.units[0]; from = [x, y]; safe = [x, y]; acc = 0; keys.clear(); mode = 'walk'; shotAt = null;
    const cam = camera(); stage.shot(cam[0], cam[1], { cut: true });
  }
  function leavePlace() { if (hero && W && !trip && mode !== 'map') s.x = hero.x; bits = []; said = null; bubble.hidden = prompt.hidden = true; raising = null; }
  function enter() { on = true; view.hidden = field.hidden = overlay.hidden = talkBox.hidden = true; walkBox.hidden = false; buildHud(); load(s.isle, s.x); }
  function quit() { if (!on) return; if (mode !== 'fight') leavePlace(); store(); on = false; walkBox.hidden = true; pins = []; mode = 'walk'; keys.clear(); }

  /** Travel by ship. The first trip can't be skipped, because it's lovely. */
  function sail(to) {
    if (to === s.isle) return through(() => { view.hidden = true; walkBox.hidden = false; load(to, s.x); });
    through(() => {
      view.hidden = true; walkBox.hidden = false; pins = []; leavePlace(); const n = s.trips++; s.isle = to; s.x = mid(WORLD[to].start); store(); W = { ...VOYAGE, people: [VOYAGE.captain], quest: null, fights: {} }; isle = VOYAGE.build(); place = stage.go(blockPlace(isle)); trip = { to, t: 0, n, spawn: 1 };
      people = [{ ...VOYAGE.captain, lines: ['Not long now. Jump for the coins!'], body: new Figure(), yaw: -Math.PI / 2 }]; things = []; items = []; coins = []; folk = []; W.edges = { left: mid(9), right: mid(57) }; drop(mid(VOYAGE.start), footing(isle.land, { c: VOYAGE.start, r: 44 })); sound.music('bridge'); buildHud(); hud(); toast(`Sailing to ${WORLD[to].name}`); trip.ready = now + 2;
    });
  }
  const land = () => { if (!trip || trip.done) return; trip.done = true; const to = trip.to; through(() => { trip = null; mode = 'walk'; talkBox.hidden = true; walkBox.hidden = false; load(to, mid(WORLD[to].start)); buildHud(); }); };

  // ---------- talking ----------
  function say(lines, done) {
    lines = lines.map((l) => (Array.isArray(l) ? l : ['', l])); if (!lines.length) return done?.();
    mode = 'talk'; keys.clear(); walkBox.hidden = true; let i = 0, typing = null, full = '', text;
    const finish = () => { clearInterval(typing); talk.next = talk.skip = null; mode = 'walk'; said = null; talkBox.hidden = true; walkBox.hidden = false; done?.(); };
    const next = () => { if (busy) return; if (typing) { clearInterval(typing); typing = null; text.textContent = full; return; } sound.play('page'); if (++i < lines.length) show(); else finish(); };
    const show = () => {
      const [who, w] = lines[i], me = who === 'me', p = W.people.find((q) => q.name === who) ?? Object.values(WORLD).flatMap((q) => q.people).find((q) => q.name === who), n = me ? null : p?.nation; full = words(w); said = me ? 'me' : who;
      text = h(who ? 'p.sf-line' : 'p.sf-line.told', { 'aria-hidden': 'true' }); talkBox.replaceChildren(h('.sf-words', { onclick: next }, who ? h('p.sf-who', { style: `--c:${me ? LOOKS.cloth[s.look.cloth][1] : FACTIONS[n ?? 'vanguard'].dark}` }, h('b', {}, me ? s.name : who), h('small', {}, me ? '' : p?.about ?? '')) : null, h('p.sf-read', {}, full), text), h('.sf-row', {}, btn('sf-go', 'Next', next), lines.length > 2 ? btn('sf-small', 'Skip', finish) : null)); talkBox.hidden = false;
      talkBox.querySelector('.sf-go').focus({ preventScroll: true }); clearInterval(typing); let k = 0; if (prefs.words === 'now') { typing = null; text.textContent = full; } else typing = setInterval(() => { k += 2; text.textContent = full.slice(0, k); if (k >= full.length) { clearInterval(typing); typing = null; } }, 30);
    };
    talk.next = next; talk.skip = finish; show();
  }
  const talk = { next: null, skip: null };
  function ask(who, w, options) {
    mode = 'talk'; keys.clear(); walkBox.hidden = true; said = who; const p = W.people.find((q) => q.name === who);
    talkBox.replaceChildren(h('.sf-words.ask', {}, h('p.sf-who', { style: `--c:${FACTIONS[p?.nation ?? 'vanguard'].dark}` }, h('b', {}, who), h('small', {}, p?.about ?? '')), h('p.sf-line', {}, words(w)), h('.sf-row', {}, options.map(([label, fn], i) => btn(i ? 'sf-small' : 'sf-go', label, () => { talkBox.hidden = true; mode = 'walk'; walkBox.hidden = false; said = null; fn(); }))))); talkBox.hidden = false; talkBox.querySelector('button').focus({ preventScroll: true });
  }
  const note = (k) => { if (!s.notes.includes(k)) { s.notes.push(k); if (LORE[k]) toast('New story in your notebook', LORE[k]); store(); } };
  function learn(id) { for (const k of [id, ...(ALSO[id] ?? [])]) if (LORE[k]) note(k); }
  /** Whatever somebody has to say when they aren't part of the current step. */
  function chat(p) {
    const l = call(p.lines, a); if (!l) return; if (l.map) return a.map();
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
  const sheet = (...kids) => { mode = 'sheet'; keys.clear(); walkBox.hidden = talkBox.hidden = overlay.hidden = true; view.hidden = false; view.className = 'sf-screen sheet'; view.replaceChildren(...kids); view.scrollTop = 0; view.querySelector('button')?.focus({ preventScroll: true }); };
  const close = () => { view.hidden = true; walkBox.hidden = false; mode = 'walk'; hud(); };
  function shop(p) {
    const S = SHOPS[p.shop], paint = () => {
      const rows = S.goods.map((k) => { const g = GOODS[k], tier = s.gear[k] ?? 0, price = Array.isArray(g.price) ? g.price[tier] : g.price, sold = price == null || (g.kind === 'hat' && s.hats.includes(k)) || (g.kind === 'cape' && s.hats.includes('cape'));
        return h('.sf-good', {}, h('b', {}, g.name + (g.kind === 'gear' && tier ? ` (level ${tier})` : g.kind === 'bag' && s.bag[k] ? ` (you have ${s.bag[k]})` : '')), h('span', {}, g.about), btn('sf-small', sold ? (g.kind === 'gear' ? 'As good as it gets' : 'You own this') : `${price} coins`, () => {
          s.coins -= price; sound.play('pickup'); if (g.kind === 'gear') s.gear[k] = tier + 1; else if (g.kind === 'bag') s.bag[k] = (s.bag[k] ?? 0) + 1; else { s.hats.push(k); if (g.kind === 'hat') s.look.hat = k; else s.look.cape = true; } store(); paint(); }, { disabled: sold || s.coins < price })); });
      sheet(h('.sf-row', {}, btn('sf-small', 'Back', close), h('b.sf-purse', {}, `${s.coins} coins`)), h('h1', {}, S.name), h('p.sf-fine', {}, s.coins < 12 ? 'Coins are lying about all over the islands. Practice bouts pay too.' : `${p.name} is pleased to see you.`), h('.sf-goods', {}, rows));
    }; paint();
  }
  const known = (p) => (p.hint === 'evermade' ? s.notes.filter((k) => LORE[k]).length >= p.needs : p.hint ? s.notes.includes(p.hint) || !!s.own[p.hint] : true);
  const reached = (name) => (name === 'mirrormere' ? true : name === 'highcrown' ? s.step.mirrormere >= 10 : s.step.highcrown >= 4);
  let tab = 'Chapters';
  function journal(t = tab) {
    tab = t; const list = { Chapters: chaptersTab, Worlds: worldsTab, Bag: bagTab, Notebook: notesTab, Friends: () => ui.friends(() => tab === 'Friends' && !view.hidden && journal()) };
    sheet(h('.sf-row', {}, btn('sf-small', 'Back to the island', close), btn('sf-small', 'Settings', () => sheet(...settingsSheet(() => journal()))), btn('sf-small', 'Leave the world', ui.title)), h('h1', {}, s.made ? `${s.name}'s journal` : 'Journal'),
      h('p.sf-fine', {}, `${s.cls ? CLASSES[s.cls].name : 'No class yet'}, level ${s.lvl}. ${s.coins} coins. ${s.xp} of ${need(s.lvl)} experience.`), h('.sf-tabs', { role: 'tablist' }, Object.keys(list).map((k) => btn(`sf-tab${k === tab ? '.on' : ''}`, k, () => journal(k), { role: 'tab', 'aria-selected': String(k === tab) }))), h('.sf-page', { role: 'tabpanel' }, list[tab]()));
  }
  const row = (cls, name, about, extra) => h(`.sf-part.${cls}`, {}, h('b', {}, name), h('span', {}, about), extra);
  const chaptersTab = () => PARTS.map((p, i) => { const w = WORLD[p.isle], n = s.step[p.isle], open = p.isle && reached(p.isle), end = open && (n >= w.quest.length || w.quest[n].end); return row(end ? 'done' : open ? 'now' : 'shut', `${i + 1}. ${known(p) ? p.name : '? ? ?'}`, end ? 'Finished' : open ? w.quest[n].goal : p.isle ? p.about : known(p) ? `${p.about} (Not open yet. It's one of the next parts.)` : 'Listen to people. Somebody out there knows something.'); });
  const worldsTab = () => [...Object.entries(WORLD).map(([k, w]) => row(k === s.isle ? 'now' : reached(k) ? 'done' : 'shut', w.name, reached(k) ? w.about : 'Progress to unlock')), ...RUMOURS.map(([n, about]) => { const key = { Thistledown: 'fallen', 'Frostlight Isle': 'light', 'The Glass Desert': 'glass', Cogwater: 'cogwater', 'The Listening Stair': 'stair', Evermade: 'maud' }[n], ok = s.notes.includes(key); return row('shut', ok ? n : '? ? ?', ok ? about : 'Nobody has told you about this one yet'); }), h('.sf-row', {}, btn('sf-go', 'Open the world map', () => through(openMap), { disabled: s.step.highcrown < 4 }), s.step.highcrown < 4 ? h('span.sf-fine', {}, 'Opens when the King opens the roads') : null)];
  const bagTab = () => { const own = Object.keys(s.own).filter((k) => TREASURES[k]), wear = ['none', ...LOOKS.hats.map(([k]) => k), ...s.hats].filter((k, i, l) => k !== 'cape' && l.indexOf(k) === i && (k === 'none' || s.hats.includes(k) || s.first === k || k === s.look.hat)); return [
    h('h2', {}, 'Potions'), h('p', {}, ['health', 'swift'].map((k) => `${GOODS[k].name}: ${s.bag[k] ?? 0}`).join('.  '), '. You can use them in fights.'), h('h2', {}, 'Things you carry'), own.length ? own.map((k) => row('done', ...TREASURES[k])) : h('p.sf-fine', {}, 'Nothing yet. Not even an apple.'),
    h('h2', {}, 'Wear'), cards('.sf-choices.slim', 'Hat', wear.map((k) => [k, GOODS[k]?.name ?? 'Headband']), () => s.look.hat, (v) => { s.look.hat = v; store(); }, (_, n) => h('b', {}, n)), s.hats.includes('cape') ? cards('.sf-choices.slim', 'Cape', [[true, 'Cape'], [false, 'No cape']], () => s.look.cape, (v) => { s.look.cape = v; store(); }, (_, n) => h('b', {}, n)) : null].filter(Boolean); };
  const notesTab = () => { const got = Object.keys(LORE).filter((k) => s.notes.includes(k)), edge = Object.values(EDGES).filter(([k]) => s.notes.includes(k)); return [h('p.sf-fine', {}, `${got.length} of ${Object.keys(LORE).length} stories about Evermade and the Blank Years. They can't all be true.`), h('ul.sf-notes', {}, [...got.map((k) => LORE[k]), ...edge.map((e) => e[1])].map((t) => h('li', {}, t)))]; };

  function openMap() {
    leavePlace(); mode = 'map'; store(); stage.world(overview).bridge = s.step.mirrormere >= 10; walkBox.hidden = talkBox.hidden = true; const tall = stage.w / stage.h < 1; stage.shot([0, tall ? 175 : 92, tall ? 120 : 84], [0, 0, tall ? 10 : 6], { cut: true, drift: .06 }); sound.music('story');
    const back = btn('sf-small', 'Back to the island', () => through(() => { view.hidden = true; walkBox.hidden = false; pins = []; load(s.isle, s.x); })), info = h('p.sf-mapinfo', { 'aria-live': 'polite' }, s.own.coin4 ? 'The coins are pointing at the middle.' : 'Where to?'); view.hidden = false; view.className = 'sf-screen chart';
    const quiet = { thistledown: 'Thistledown', frostlight: 'Frostlight Isle', glass: 'The Glass Desert', cogwater: 'Cogwater', stair: 'The Listening Stair', evermade: 'Evermade' }, heard = { thistledown: 'fallen', frostlight: 'light', cogwater: 'cogwater', stair: 'stair', glass: 'glass', evermade: 'maud' };
    pins = [...Object.entries(WORLD).map(([k, w]) => { const ok = reached(k); return [k, btn(`sf-pin${k === s.isle ? '.here' : ok ? '' : '.shut'}`, [h('b', {}, w.name), h('span', {}, k === s.isle ? 'You are here' : ok ? (w.quarter && !s.own[w.quarter] ? `Best at level ${w.level}` : 'Sail there') : 'Progress to unlock')], () => (ok ? sail(k) : (info.textContent = 'Progress to unlock')))]; }), ...Object.entries(quiet).map(([k, n]) => { const ok = s.notes.includes(heard[k]); return [k, btn('sf-pin.far', h('b', {}, ok ? n : '?'), () => { info.textContent = ok ? `${n}. ${RUMOURS.find((r) => r[0] === n)?.[1] ?? ''} Not open yet.` : 'You have not heard about this place. Ask around.'; })]; })];
    view.replaceChildren(h('.sf-row', {}, back, h('h1', {}, WORLD_NAME)), ...pins.map((p) => p[1]), info);
  }
  function finale() { through(() => { openMap(); view.append(h('.sf-result.sf-end', {}, h('h2', {}, 'End of the first part'), h('p', {}, `Four quarters, four cold coins, and a hole in the middle of the map with a light going round inside it. ${WORLD_NAME} has a bigger secret than falling islands, and now it knows your name.`), h('p.sf-fine', {}, 'You can keep exploring, and there is plenty left to find.'), h('.sf-row', {}, btn('sf-go', 'Keep exploring', (e) => e.target.closest('.sf-end').remove())))); sound.play('win'); }); }

  // ---------- joining up ----------
  function creator(done) {
    const taken = new Set(Object.values(WORLD).flatMap((w) => w.people.map((p) => p.name.toLowerCase()))); mode = 'create'; s.cls ??= 'ranger'; s.look.hat = 'none';
    const name = h('input.sf-code.name', { maxLength: 12, placeholder: 'Ash', 'aria-label': 'Name', autocomplete: 'off', value: s.name === 'You' ? '' : s.name, oninput() { bad.textContent = ''; } }), bad = h('p.sf-bad', { role: 'alert' }), dots = (label, list, k) => { const r = h('.sf-dots', { role: 'group', 'aria-label': label }), paint = () => r.replaceChildren(...list.map((c, i) => btn(`sf-dot${s.look[k] === i ? '.on' : ''}`, '', () => { s.look[k] = i; paint(); r.querySelector('.on').focus({ preventScroll: true }); }, { style: `--c:${Array.isArray(c) ? c[0] : c}`, 'aria-label': `${label} ${i + 1}`, 'aria-pressed': String(s.look[k] === i) }))); paint(); return h('.sf-block', {}, h('h2', {}, label), r); };
    const pick = (label, list, k) => h('.sf-block', {}, h('h2', {}, label), cards('.sf-choices.slim', label, list, () => s.look[k], (v) => { s.look[k] = v; }, (_, n) => h('b', {}, n)));
    walkBox.hidden = talkBox.hidden = true; view.hidden = false; view.className = 'sf-screen sheet'; view.scrollTop = 0;
    view.replaceChildren(h('h1', {}, 'Join the Anchorguard'), h('.sf-block', {}, h('h2', {}, 'What should we call you?'), name, bad, h('p.sf-fine', {}, "Make one up. Don't use your real full name.")), h('.sf-block', {}, h('h2', {}, 'What can you do?'), cards('.sf-choices', 'Class', Object.entries(CLASSES), () => s.cls, (v) => { s.cls = v; }, (_, c) => [h('b', {}, c.name), h('span', {}, c.about), ...c.perks.map((p) => h('span', {}, p))])), dots('Colours', LOOKS.cloth, 'cloth'), dots('Body', LOOKS.body, 'body'), pick('On your head', LOOKS.hats, 'hat'), pick('Height', LOOKS.tall, 'tall'),
      h('.sf-row', {}, btn('sf-go', 'Sign up', () => { const n = name.value.trim().replace(/\s+/g, ' ') || 'Ash'; if (taken.has(n.toLowerCase()) || /^(you|me)$/i.test(n)) { bad.textContent = 'Somebody here already has that name. Try another.'; name.focus(); return; } s.name = n; s.made = true; s.first = s.look.hat; store(); view.hidden = true; walkBox.hidden = false; const [x, y] = [hero.x, hero.y]; drop(x, y); sound.play('win'); hud(); done(); })));
  }

  // ---------- fights ----------
  function fight(key, done, { near = false } = {}) {
    const F = W.fights[key], L = isle.land, before = L.cells.slice(), [c0, c1] = F.c, foes = call(F.foes, s), side = F.side ?? 'ember', x0 = hero.x, y0 = hero.y, L1 = 1 + .08 * (s.boosts.might ?? 0) + .1 * (s.gear.forge ?? 0);
    const spot = (x, y) => { const f = L.floorAt(x, y - 70); return f != null && Math.abs(f - y) < 70 ? f : null; }, looks = { [s.name]: look() }, team = [{ name: s.name, cls: s.cls, x: x0, y: y0, hp: 100 + 15 * (s.boosts.heart ?? 0) + 15 * (s.gear.armour ?? 0), power: L1, walk: 1 + .12 * (s.boosts.feet ?? 0), mana: s.boosts.mind ?? 0 }];
    const cast = (n) => Object.values(WORLD).flatMap((w) => w.people).find((p) => p.name === n); let back = 60; for (const n of call(F.allies, s) ?? []) { let x = x0, y = null; for (let q = 0; q < 6 && y == null; q++) { x = x0 - back; y = spot(x, y0); back += 45; } team.push({ name: n, hp: 90, x: y == null ? x0 : x, y: y ?? y0 }); looks[n] = personLook(cast(n) ?? {}); }
    const them = foes.map(([n, c, hp, o = {}, r]) => { looks[n] = cast(n) ? personLook(cast(n)) : { nation: side, hat: o.cls === 'mage' ? 'wizard' : 'hood', color: FACTIONS[side].color, dark: FACTIONS[side].dark }; return { name: n, hp, x: mid(c), y: footing(L, { c, r }), ...o }; });
    const start = () => {
      const wide = Math.max(480, (c1 - c0) * 10 + 60), cx = (c0 + c1) * 10; mode = 'fight'; walkBox.hidden = talkBox.hidden = true; stage.glide(1.2); sound.play('turn');
      const S2 = new Sim({ land: L, crates: false, flood: 999, teams: [{ faction: 'vanguard', fighters: team, bag: { ...s.bag } }, { faction: side, fighters: them }] });
      ui.begin({ mode: 'adventure', sim: S2, place, arena: [cx - wide, cx + wide, Math.max(y0, ...them.map((f) => f.y)) + 190], factions: ['vanguard', side], names: ['Your side', F.spar ? 'Them' : 'Against you'], looks, gear: { [s.name]: CLASSES[s.cls ?? 'ranger'].weapon }, ai: new Computer(1, F.level), hero: s.name, controls: [0], music: F.music, brief: F.brief, fighting: new Set([...team, ...them].map((f) => f.name)),
        over(w) {
          const u = S2.units.find((q) => q.name === s.name); const fix = []; L.cells.forEach((v, i) => { if (v !== before[i]) fix.push(i); }); L.cells.set(before); if (fix.length) place.redraw(fix); // the island grows back, so nobody can get stuck
          const end = () => { stage.glide(1); ui.endFight(); walkBox.hidden = false; const ok = w === 0 && u && L.floorAt(u.x, u.y - 30) != null; drop(ok ? u.x : x0, ok ? L.floorAt(u.x, u.y - 30) : y0); sound.music(W.music); hud(); };
          if (w !== 0) { sound.play('lose'); return ui.result('You wake up cross', `Knocked cold, but fine. ${s.bag.health ? 'You have a health potion you could use.' : 'A health potion might help. Shops sell them.'}`, btn('sf-go', 'Try again', () => { overlay.hidden = true; end(); fight(key, done, { near }); }), btn('sf-small', 'Not now', () => { overlay.hidden = true; end(); cool[key] = 1; if (near) drop(x0 - 120, spot(x0 - 120, y0) ?? y0); })); }
          s.bag = { ...S2.teams[0].bag }; s.xp += F.xp; s.coins += F.coins; if (!F.spar) s.won[key] = 1; sound.play('win'); store(); end(); toast('You win', `+${F.coins} coins, +${F.xp} experience`); const after = () => { if (F.gift) a.give(F.gift); done?.(); }; F.won ? say(F.won, after) : after();
        } });
    };
    F.talk && !cool[key] ? say(F.talk, start) : start();
  }
  function levelUp() {
    s.xp -= need(s.lvl); s.lvl++; mode = 'level'; keys.clear(); sound.play('win'); const pick = (k) => { s.boosts[k] = (s.boosts[k] ?? 0) + 1; store(); overlay.hidden = true; mode = 'walk'; hud(); };
    overlay.hidden = false; overlay.replaceChildren(h('.sf-result', {}, h('h2', {}, `Level ${s.lvl}`), h('p', {}, 'Pick what gets better.'), h('.sf-choices', {}, Object.entries(BOOSTS).filter(([, b]) => !b[2] || b[2] === s.cls).map(([k, [n, about]]) => btn('sf-choice', [h('b', {}, n), h('span', {}, about)], () => pick(k)))))); overlay.querySelector('button').focus({ preventScroll: true });
  }

  // ---------- things that happen ----------
  const burst = (x, y, color, n = 10) => { for (let i = 0; i < n; i++) bits.push({ x: X(x), y: Y(y), z: 0, vx: (Math.random() - .5) * 5, vy: Math.random() * 5, born: now, life: .6 + Math.random() * .3, color, spark: 1 }); };
  function event(kind, cb) {
    mode = 'event'; walkBox.hidden = true; stage.jolt = 1; sound.play('boom'); shotAt = 'free'; let wait = 2600;
    if (kind === 'collapse') { stage.shot([X(mid(92)) - 3, Y(200) + 6, 17], [X(mid(92)), Y(200) - 1, -8], { ease: 2 }); setTimeout(() => { const gone = isle.drop(); place.redraw(Array.from({ length: 16 }, (_, i) => 84 + i)); stage.jolt = 1.2; sound.play('boom'); for (const [c, r, k, b] of gone) { const [x, y, z] = place.home(c, r, k); bits.push({ x: x + .25, y: y + .25, z: z + .25, vx: (Math.random() - .5) * 1.5, vy: 0, born: now, life: 3, color: ['#8a5f3c', '#8fa0a6', '#6ea64a'][b % 3], size: .5 }); } }, 900); wait = 4200; }
    else if (kind === 'bridge') { stage.shot([X(mid(236)) - 5, Y(160) + 5, 20], [X(mid(236)), Y(160), 0], { ease: 2 }); raising = { c: 227, at: now + .8 }; wait = 4600; }
    else shotAt = null;
    setTimeout(() => { if (!on) return; mode = 'walk'; shotAt = null; walkBox.hidden = false; if (kind === 'bridge') W.edges.right = mid(249); cb(); }, wait);
  }
  function startRace() { race = { n: 0, until: now + 42 }; drop(mid(30)); toast('Ring every lamp. Go!'); sound.play('turn'); }
  function ambient() {
    if (now < nextEvent || mode !== 'walk' || trip) return; nextEvent = now + 45 + Math.random() * 40; const L = isle.land, d = Math.random() < .5 ? -1 : 1, x = hero.x + d * (260 + Math.random() * 200), y = x > 60 && x < L.w - 60 ? L.floorAt(x, hero.y - 150) : null, q = Math.random();
    if (s.isle === 'mirrormere' && step() < 8 && q < .35) { stage.jolt = .6; sound.play('lower'); toast('The island sinks a little', 'It does that.'); }
    else if (y == null) nextEvent = now + 6; else if (q < .7) { bird = { x, y: y - 60 - 260, to: y - 44, dir: -d }; } else { balloon = { x, y: y - 520, to: y, kind: Math.random() < .6 ? 'coins' : 'health' }; toast('Something is floating down'); }
  }

  // ---------- on-screen bits ----------
  const chip = h('.sf-chip', { role: 'status' }), purse = h('span.sf-purse'), prompt = h('button.sf-prompt', { type: 'button', hidden: true, onclick: () => { sound.wake(); if (focus && mode === 'walk') use(focus); } }), bubble = h('.sf-bubble', { hidden: true }), toasts = h('.sf-toast', { 'aria-live': 'polite' }), padRow = h('.sf-pads'), help = h('p.sf-help'), buttons = h('.sf-row.sf-walkmenu');
  walkBox.replaceChildren(h('.sf-walktop', {}, chip, buttons), toasts, bubble, prompt, h('.sf-walklow', {}, padRow, help)); let toastEnd = 0;
  function toast(t, more = '') { toasts.replaceChildren(h('b', {}, t), more ? h('span', {}, more) : ''); toasts.classList.add('on'); toastEnd = now + 2.4 + more.length * .035; }
  function buildHud() {
    buttons.replaceChildren(purse, btn('sf-small', ['Journal', h('kbd', {}, keyFor('bag'))], () => journal()), btn('sf-small', ['Map', h('kbd', {}, keyFor('map'))], tryMap), trip && s.trips > 1 ? btn('sf-small', 'Skip the voyage', land) : '');
    const pad = (cls, text, label, k) => h(`button.sf-pad.${cls}`, { type: 'button', 'aria-label': label, oncontextmenu: (e) => e.preventDefault(), onpointerdown(e) { e.preventDefault(); try { this.setPointerCapture(e.pointerId); } catch {} sound.wake(); if (k === 'use') { if (focus) use(focus); } else hold(keys, k, true); }, onpointerup: () => hold(keys, k, false), onpointercancel: () => hold(keys, k, false) }, text);
    padRow.replaceChildren(pad('walk', '◀', 'Walk left', 'left'), pad('walk', '▶', 'Walk right', 'right'), pad('jump', 'Jump', 'Jump', 'jump'), pad('fire', 'Use', 'Talk or use', 'use'));
    help.replaceChildren(h('kbd', {}, keyFor('left')), h('kbd', {}, keyFor('right')), ' walk  ', h('kbd', {}, keyFor('jump')), ' jump, hold to go higher  ', h('kbd', {}, keyFor('use')), ' talk, use, pick up');
  }
  function tryMap() { if (trip) return toast('You are already sailing'); if (s.step.highcrown < 4) return toast('No map yet', 'The King has to open the roads first.'); through(openMap); }
  /** What the current goal is, and where. */
  function aim() {
    if (trip) return { text: `Sailing to ${WORLD[trip.to].name}. Jump for anything that floats past` }; if (race) return { text: `Lamp ${race.n + 1} of ${W.race.length}. ${Math.max(0, Math.ceil(race.until - now))} seconds left`, x: mid(W.race[race.n]) };
    const q = quest(); if (!q || q.end || q.wait) { const out = s.isle === 'mirrormere' ? 'Cross the bridge to Highcrown' : null; return { text: q?.wait ? `${q.goal} (${quarters(s)} of 4). Take the road past the castle` : out ?? q?.goal ?? '', x: out || q?.wait ? W.edges.right : null }; }
    const find = (id) => people.find((p) => p.id === id && here(p)) ?? things.find((t) => t.id === id); let t = q.at ? find(q.at) : null, count = '';
    if (q.get) { const left = q.get.filter((k) => !s.own[k]); count = ` (${q.get.length - left.length} of ${q.get.length})`; t = items.filter((i) => left.includes(i.id)).sort((m, n) => Math.abs(m.x - hero.x) - Math.abs(n.x - hero.x))[0]; if (!t && left.includes('shard3')) t = find(s.own.apple ? 'goat' : 'apple') ?? items.find((i) => i.id === 'apple'); }
    if (q.clues) { count = ` (${s.clues?.length ?? 0} of ${Object.keys(q.clues).length})`; t = Object.keys(q.clues).filter((k) => !s.clues?.includes(k)).map(find)[0]; } if (q.levers) t = things.find((x) => x.lever === q.levers[0]);
    return { text: q.goal + count, x: q.exit ? W.edges[q.exit] : t ? t.x ?? mid(call(t.c, s)) : null, y: t?.y };
  }
  const hud = () => { if (!W || !hero) return; const t = aim(); let arrow = ''; if (prefs.hints && t.x != null) { const dx = t.x - hero.x, dy = (t.y ?? hero.y) - hero.y; arrow = Math.abs(dx) > 50 ? (dx < 0 ? '◀' : '▶') : dy < -70 ? '▲' : dy > 70 ? '▼' : '●'; } const text = `${arrow}|${t.text}`; if (chip.dataset.t !== text) { chip.dataset.t = text; chip.replaceChildren(h('b', { 'aria-hidden': 'true' }, arrow), h('span', {}, t.text)); } purse.textContent = `Level ${s.lvl}   ${s.coins} coins`; };

  // ---------- every frame ----------
  const far = () => { const k = { near: .78, normal: 1, far: 1.3 }[prefs.camera]; return (stage.w / stage.h < 1 ? 19 : 14) * k; };
  function camera() { const x = X(hero.x), y = Y(hero.y), d = far(); if (mode === 'talk') { const p = said && people.find((q) => q.name === said && here(q)), px = p ? X(p.px ?? mid(call(p.c, s))) : x, m = Math.abs(px - x) < 14 ? (x + px) / 2 : x, r = stage.w / stage.h < 1 ? 11 : 7.6; return [[m + .8, y + 2.2, r], [m, y + (stage.h < 500 ? .2 : .55), 0]]; } if (mode === 'sheet' || mode === 'create') { const tall = stage.w < 760; return tall ? [[x, y + 1.2, 8], [x, y - 1.7, 0]] : [[x - 1.4, y + 1.9, 6.6], [x - 1.7 * Math.min(1.2, stage.w / stage.h / 1.8), y + .95, 0]]; } return [[x + hero.face * .9, y + 3.4, d], [x + hero.face * .9, y + 1.9, 0]]; }

  function tick() {
    const q = quest(), L = isle.land, lock = (d) => { const e = W[d], open = trip ? false : e && (e.to || e.map) && (!e.when || e.when(s)); return open; };
    from = [hero.x, hero.y]; sim.command(0, { c: 'move', mx: mode === 'walk' && !busy ? keys.has('right') - keys.has('left') : 0, jump: mode === 'walk' && !busy && keys.has('jump') }); sim.step(); hero.hp = 999;
    for (const e of sim.events) if (e[0] === 'jump') { sound.play('jump'); for (let i = 0; i < 4; i++) bits.push({ x: X(e[1]) + (i - 1.5) * .15, y: Y(e[2]), z: 0, vx: (i - 1.5) * .6, vy: .5, born: now, life: .35, color: '#ffffff', size: .14 }); } else if (e[0] === 'wade') sound.play('splash'); sim.events = [];
    // the edges: a barrier until the way is open, then the way out
    const lo = W.edges.left - 6, hi = W.edges.right + 6; if (hero.x < lo && !lock('left')) { hero.x = lo; hero.vx = 0; barrier('left'); } if (hero.x > hi && !lock('right')) { hero.x = hi; hero.vx = 0; barrier('right'); }
    if (hero.x < 14) hero.x = 14; if (hero.x > L.w - 14) hero.x = L.w - 14;
    if (hero.y > sim.water + 60) { sound.play('splash'); keys.clear(); stage.jolt = .2; toast('Got you!', 'The cloud pushes you back up.'); hero.x = safe[0]; hero.y = safe[1] - 4; hero.vx = hero.vy = 0; hero.loose = false; from = [hero.x, hero.y]; } else if (hero.ground && !hero.loose && L.floorAt(hero.x - 34, hero.y - 40) != null && L.floorAt(hero.x + 34, hero.y - 40) != null) safe = [hero.x, hero.y];
    if (mode !== 'walk' || busy) return;
    const close = (o, r = 28, u = 52) => Math.abs(o.x - hero.x) < r && Math.abs(o.y - (hero.y - 20)) < u;
    coins = coins.filter((c) => { if (!close(c, 26, 44)) return true; s.coins++; if (!trip) s.got[c.id] = 1; sound.play('spark'); burst(c.x, c.y, '#ffce4a', 6); hud(); return false; });
    for (const i of items) if (!s.own[i.id] && !s.got[i.id] && here(i) && close(i, 30, 50)) { s.got[i.id] = 1; burst(i.x, i.y, '#8ff0ff', 16); a.give(i.id); hud(); }
    if (q?.get?.every((k) => s.own[k])) { say([['me', 'That is all of them.']], a.next); return; } if (q?.wait?.(a)) { a.next(); return; }
    for (const [k, F] of Object.entries(W.fights)) if (F.near && !s.won[k] && s.cls && step() >= (F.from ?? 0)) { const d = Math.abs(hero.x - mid(F.near)); if (cool[k] && d > 170) cool[k] = 0; if (!cool[k] && d < 70 && Math.abs(hero.y - isle.land.top(F.r + 4)) < 110 && hero.ground) { fight(k, null, { near: true }); return; } }
    if (race) { if (Math.abs(hero.x - mid(W.race[race.n])) < 24) { sound.play('spark'); burst(hero.x, hero.y - 60, '#ffe89a'); if (++race.n >= W.race.length) { race = null; const first = !s.won.race; s.won.race = 1; s.coins += first ? 40 : 10; s.xp += 20; sound.play('win'); store(); toast('You rang them all!', `+${first ? 40 : 10} coins`); hud(); return; } } if (now > race.until) { race = null; sound.play('lose'); toast('Too slow!', 'Talk to Kitty to try again.'); } hud(); }
    if (bird && bird.sat && Math.abs(bird.x - hero.x) < 90) { bird.go = true; bird.sat = false; sound.play('spark'); s.birds++; s.coins += 5; burst(bird.x, bird.y, '#ffce4a', 8); toast(['"Tick," says the brass bird. "Islander. Uncounted. Tick."', '"Two hundred and twelve years," says the bird. "Tick. Still blank."', '"The Maker would like to know if you are well," says the bird. It leaves before you can answer.'][Math.min(2, s.birds - 1)], '+5 coins'); if (s.birds === 3) setTimeout(() => on && a.give('feather'), 3200); store(); }
    if (balloon && Math.abs(balloon.x - hero.x) < 30 && Math.abs(balloon.y - hero.y) < 60) { sound.play('crate'); burst(balloon.x, balloon.y - 20, '#ffffff', 12); if (balloon.kind === 'coins') { s.coins += 10; toast('+10 coins', 'No name on it. The box is cold.'); } else a.stock('health', 1); balloon = null; store(); hud(); }
    // the nearest person or thing you could use
    const list = []; for (const p of people) if (here(p)) list.push({ ...p, x: p.px ?? mid(call(p.c, s)), y: p.y, who: p.name }); for (const t of things) if (here(t) && !(t.kind === 'chest' && s.got[s.isle + t.id])) list.push(t);
    for (const d of ['left', 'right']) if (lock(d) && Math.abs(hero.x - W.edges[d]) < 70) { const e = W[d]; if (e.to && Math.abs(hero.x - W.edges[d]) < 24) { busy = true; keys.clear(); if (q?.exit === d) { s.step[s.isle]++; s.xp += 12; } through(() => { busy = false; load(e.to, mid(e.at)); }); return; } if (e.map) list.push({ x: W.edges[d], y: hero.y, exit: a.map, label: 'Board the ship' }); }
    const near = list.filter((o) => Math.abs(o.x - hero.x) < 48 && Math.abs((o.y ?? hero.y) - hero.y) < 56).sort((m, n) => (q?.at === n.id) - (q?.at === m.id) || Math.abs(m.x - hero.x) - Math.abs(n.x - hero.x))[0] ?? null; if (near?.id !== focus?.id || !near) focus = near; else focus = Object.assign(near, {});
    if (s.cls && s.xp >= need(s.lvl) && !trip) levelUp(); ambient();
  }
  function barrier(d) { if (now < (cool.wall ?? 0)) return; cool.wall = now + 3; const e = W[d]; sound.play('lower'); const lore = EDGES[`${s.isle}:${d}`]; if (lore) note(lore[0]); if (e?.need) toast(e.to || e.map ? 'Progress to unlock' : 'You can go no further yet', e.need); }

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
      if (!here(p) || fighting?.has(p.name)) continue; const c = call(p.c, s), x = p.px = mid(c); if (p.at !== c) { p.at = c; p.y = footing(L, { c, r: p.r ?? (trip ? 44 : undefined) }); } if (!near(x)) continue; const y = Y(p.y), look = hx != null && Math.abs(hx - x) < 130;
      if (p.goat) goat(b, X(x), y, t); else { const want = look ? (hx > x ? -.62 : .62 - Math.PI) : -Math.PI / 2 + Math.sin(t * .3 + c) * .5; p.yaw += Math.atan2(Math.sin(want - p.yaw), Math.cos(want - p.yaw)) * Math.min(1, dt * 6); p.body.draw(b, dt, { ...personLook(p), x: X(x), y, z: -.85, yaw: p.yaw, s: SIZE * (p.tall ?? 1), pose: p.pose ?? (said === p.name ? 'talk' : fighting ? 'cheer' : 'idle'), time: t + c }); }
      if (!fighting && (q?.at === p.id || (q?.clues?.[p.id] && !s.clues?.includes(p.id))) && mode === 'walk') mark(b, X(x), y + 2.5 * (p.goat ? .7 : p.tall ?? 1), t);
    }
    for (const f of folk) { // out for a stroll
      if (f.wait > 0) { f.wait -= dt; f.v = 0; } else { f.x += f.dir * dt * 46; f.v = 46 / 40; if (f.x < f.c0 || f.x > f.c1) { f.dir *= -1; f.x += f.dir * 4; f.wait = 2 + Math.random() * 3; } else if (Math.random() < dt * .08) f.wait = 2 + Math.random() * 4; }
      const y = L.floorAt(f.x); if (y == null) { f.dir *= -1; f.x += f.dir * 20; continue; } f.y = (f.y ?? y) + (y - (f.y ?? y)) * Math.min(1, dt * 12); if (!near(f.x)) continue;
      const want = f.dir > 0 ? -.25 : .25 - Math.PI; f.yaw += (want - f.yaw) * Math.min(1, dt * 6); f.body.draw(b, dt, { ...personLook(f), x: X(f.x), y: Y(f.y), z: f.z, yaw: f.yaw, s: SIZE * f.tall, pose: f.v ? 'walk' : 'idle', speed: f.v, time: t + f.c0 });
    }
    for (const o of things) if (here(o) && near(o.x)) thing(b, o, X(o.x), Y(o.y), t, q);
    for (const i of items) if (!s.own[i.id] && !s.got[i.id] && here(i) && near(i.x)) item(b, i, X(i.x), Y(i.y) + .45 + Math.sin(t * 2.5) * .08, t);
    for (const c of coins) if (near(c.x)) { const g = t * 4 + c.x; b.box([X(c.x), Y(c.y), 0], .3, .3, .08, '#ffce4a', g); b.box([X(c.x), Y(c.y), 0], .16, .16, .1, '#fff0b0', g); }
    if (race) W.race.forEach((c, i) => { const x = X(mid(c)), y = Y(L.floorAt(mid(c)) ?? 200); b.rod([x, y, -.5], [x, y + 1.9, -.5], .05, '#4a4458'); b.spark([x, y + 2, -.5], i === race.n ? .24 + Math.sin(t * 9) * .05 : .15, i < race.n ? '#ffe89a' : i === race.n ? '#8ff0ff' : '#6d6a88'); });
    for (const d of ['left', 'right']) { const e = W[d]; if (trip || !e || fighting) continue; const open = (e.to || e.map) && (!e.when || e.when(s)), x = X(W.edges[d]) + (d === 'left' ? -.4 : .4), y = Y(L.floorAt(W.edges[d]) ?? 200); if (!near(W.edges[d])) continue; if (!open) for (let i = 0; i < 34; i++) { const k = (t * .25 + i * .137) % 1; b.spark([x + Math.sin(i * 5) * .1, y + k * 4.2, -1.3 + (i % 9) * .32], .075 * (1 - k * .7), i % 3 ? '#c9a8ff' : '#ffffff'); } else if (e.map) for (let i = 0; i < 5; i++) b.spark([x, y + .4 + i * .5, -.9], .07 + Math.sin(t * 4 - i) * .03, '#ffe08a'); }
    if (bird) { if (!bird.sat && !bird.go) { bird.y += (bird.to - bird.y) * Math.min(1, dt * 1.6); if (Math.abs(bird.y - bird.to) < 6) { bird.sat = true; bird.born = t; } } if (bird.go) { bird.y -= dt * 190; bird.x += bird.dir * dt * 150; if (bird.y < bird.to - 700) { bird = null; } } if (bird?.sat && t - bird.born > 22) { bird.go = true; bird.sat = false; } if (bird) { const x = X(bird.x), y = Y(bird.y), w = bird.sat ? .15 : Math.sin(t * 22) * .6; b.ball([x, y, -.4], .17, '#d9a441', .14); b.ball([x + bird.dir * .17, y + .13, -.4], .1, '#e8bd62'); b.cone([x + bird.dir * .25, y + .13, -.4], [x + bird.dir * .4, y + .1, -.4], .04, '#6b5140'); b.spark([x + bird.dir * .22, y + .17, -.32], .035, '#8ff0ff'); for (const z of [-1, 1]) b.rod([x, y + .06, -.4 + z * .1], [x - bird.dir * .22, y + .06 + w * .5, -.4 + z * .45], .035, '#b98a4c'); } }
    if (balloon) { balloon.y = Math.min(balloon.to, balloon.y + dt * 75); const x = X(balloon.x), y = Y(balloon.y); b.box([x, y + .3, 0], .6, .55, .55, '#b98249'); b.box([x, y + .3, 0], .63, .1, .58, '#7d5230'); if (balloon.y < balloon.to) { for (const e of [-.24, .24]) b.rod([x + e, y + .55, 0], [x + e * 1.5, y + 1.3, 0], .014, '#fff4d2'); b.ball([x, y + 1.85, 0], .62, '#d9a441', .7); } }
    if (raising && t > raising.at) { raising.at = t + .11; const c = raising.c; isle.bridge(c, c, 28, B_BLOCK); place.redraw([c]); burst(mid(c), 160, '#8ff0ff', 5); sound.play('step-hard'); if (++raising.c > 249) raising = null; }
    bits = bits.filter((p) => t - p.born < p.life); for (const p of bits) { const k = t - p.born, z = p.z, at = [p.x + p.vx * k, p.y + p.vy * k - 7 * k * k, z]; if (p.spark) b.spark(at, .07 * (1 - k / p.life), p.color); else b.box(at, p.size, p.size, p.size, p.color, k * 3, k * 2); }
  }
  const B_BLOCK = 5;
  const mark = (b, x, y, t) => { const u = y + Math.abs(Math.sin(t * 3)) * .16; b.box([x, u + .42, -.6], .17, .46, .17, '#ffce4a', t * 2); b.box([x, u + .05, -.6], .17, .17, .17, '#ffce4a', t * 2); }; // a blocky exclamation mark
  function goat(b, x, y, t) { const c = Math.sin(t * 6) * .02, z = -.6; b.box([x, y + .55, z], .8, .42, .38, '#f3efe4'); for (const [dx, dz] of [[-.3, -.13], [-.3, .13], [.3, -.13], [.3, .13]]) b.rod([x + dx, y, z + dz], [x + dx, y + .4, z + dz], .05, '#4a4458'); b.box([x + .5, y + .85 + c, z], .3, .3, .26, '#f3efe4'); b.box([x + .66, y + .78 + c * 2, z], .16, .14, .2, '#e2d8c4'); b.cone([x + .7, y + .72 + c * 2, z], [x + .68, y + .5 + c * 2, z], .05, '#d8cdb6'); for (const e of [-.08, .08]) { b.cone([x + .46, y + .98 + c, z + e], [x + .32, y + 1.26 + c, z + e * 1.6], .05, '#8d7a5f'); b.spark([x + .6, y + .9 + c, z + e * 1.8], .03, '#2b2750'); } if (step() >= 5 && !s.own.shard3 && s.step.mirrormere < 7) b.spark([x + .75, y + .72 + c * 2, z], .08 + Math.sin(t * 4) * .02, '#8ff0ff'); }
  function thing(b, o, x, y, t, q) {
    const z = -1.05; if (q?.at === o.id) mark(b, x, y + 2.1, t);
    if (o.kind === 'sign' || o.kind === 'board') { const w = o.kind === 'board' ? 1.7 : 1, u = o.kind === 'board' ? 1.4 : .95; for (const d of [-1, 1]) b.rod([x + d * w * .38, y, z], [x + d * w * .38, y + u, z], .05, '#7d5230'); b.box([x, y + u, z], w, w * .52, .08, '#b98249'); b.box([x, y + u, z + .05], w - .14, w * .52 - .14, .03, '#f3e4c0'); for (const e of [-.06, .06]) b.box([x, y + u + e * w, z + .07], w * .6, .025, .02, '#8d6a4b'); }
    else if (o.kind === 'chest') { const open = s.got[s.isle + o.id]; b.box([x, y + .2, z + .3], .62, .4, .42, '#8d5f3b'); b.box([x, y + .2, z + .3], .14, .43, .46, '#ffce4a'); open ? b.box([x, y + .55, z + .08], .64, .3, .06, '#7d5230') : b.box([x, y + .47, z + .3], .66, .16, .46, '#7d5230'); if (!open) b.spark([x + Math.sin(t * 2) * .3, y + .75, z + .4], .035, '#ffe89a'); }
    else if (o.kind === 'bell') { for (const d of [-.45, .45]) b.rod([x + d, y, z], [x + d, y + 1.6, z], .06, '#7d5230'); b.rod([x - .5, y + 1.6, z], [x + .5, y + 1.6, z], .06, '#7d5230'); const w = Math.sin(t * 2) * .05; b.cone([x + w, y + 1.05, z], [x, y + 1.6, z], .24, '#ffce4a'); b.ball([x + w * 1.4, y + 1.02, z], .06, '#a8740f'); }
    else if (o.kind === 'lever') { const on = s.pulled?.includes(o.lever), k = on || t - (o.pull ?? -9) < .4 ? .5 : -.5; b.box([x, y + .15, -.8], .5, .3, .4, '#c9a66a'); b.rod([x, y + .3, -.8], [x + k, y + .95, -.8], .05, '#6b5140'); b.ball([x + k, y + .98, -.8], .1, on ? '#8ff0ff' : '#f0604d'); const c = { sun: '#ffce4a', star: '#ffffff', moon: '#b9c8f0' }[o.lever]; b.ball([x, y + 1.6, -1.1], .2, c); if (o.lever === 'moon') b.ball([x + .1, y + 1.66, -1], .17, '#c9a66a'); if (o.lever === 'star') for (let i = 0; i < 5; i++) { const q = i * 1.257 + 1.571; b.cone([x + Math.cos(q) * .1, y + 1.6 + Math.sin(q) * .1, -1.1], [x + Math.cos(q) * .4, y + 1.6 + Math.sin(q) * .4, -1.1], .08, c); } if (o.lever === 'sun') for (let i = 0; i < 8; i++) { const q = i * .785; b.rod([x + Math.cos(q) * .26, y + 1.6 + Math.sin(q) * .26, -1.1], [x + Math.cos(q) * .38, y + 1.6 + Math.sin(q) * .38, -1.1], .03, c); } }
    else if (o.kind === 'door') { b.box([x, y + 1.2, z - .3], 1.6, 2.4, .2, '#5d6b86'); b.box([x, y + 1.2, z - .18], 1.2, 2, .08, '#8396b8'); for (let i = 0; i < 6; i++) { const q = i * 1.047 + t * (s.own.key ? .6 : .05); b.spark([x + Math.cos(q) * .34, y + 1.3 + Math.sin(q) * .34, z - .1], .05, '#8ff0ff'); } }
  }
  function item(b, i, x, y, t) {
    b.spark([x + Math.sin(t * 3) * .4, y + .2, .1], .035, '#ffffff'); const c = Math.cos(t * 1.5), n = Math.sin(t * 1.5);
    if (i.kind === 'shard') { b.cone([x, y, 0], [x, y + .38, 0], .15, '#8ff0ff'); b.cone([x, y, 0], [x, y - .3, 0], .15, '#5fd0f0'); b.spark([x, y + .05, 0], .1, '#dffbff'); } else if (i.kind === 'apple') { b.ball([x, y, 0], .19, '#e0483a'); b.rod([x, y + .17, 0], [x + .04, y + .3, 0], .02, '#6b5140'); }
    else if (i.kind === 'tablet') { b.box([x, y, 0], .42, .52, .1, '#e3c07a', t * 1.5); b.box([x, y, 0], .24, .3, .13, '#a8740f', t * 1.5); } else if (i.kind === 'mushroom') for (const d of [-.16, .14]) { b.rod([x + d, y - .25, 0], [x + d, y, 0], .05, '#fff0dc'); b.ball([x + d, y + .02, 0], .16, '#f0604d', .1); }
    else if (i.kind === 'horn') { b.cone([x - .1, y + .2, 0], [x + .25, y - .25, 0], .14, '#efe2c4'); b.ball([x - .1, y + .2, 0], .13, '#ffce4a', .06); } else { b.ball([x, y, 0], .24, '#b9c8d8', .12); b.cone([x - .4, y, 0], [x - .16, y, 0], .14, '#8fa0b8'); }
  }

  function frame(t, dt) {
    now = t; if (!on) return; if (mode === 'map') { for (const [k, el] of pins) { const p = stage.spot(stage.place.at(k)); if (p) { el.style.translate = `calc(${Math.max(52, Math.min(stage.w - 52, p[0])).toFixed(1)}px - 50%) calc(${Math.max(90, Math.min(stage.h - 60, p[1])).toFixed(1)}px - 100%)`; } } return; }
    if (mode === 'fight') { scenery(dt, ui.fighting()); return; }
    acc += dt; while (acc >= TICK && mode !== 'fight' && mode !== 'map') { acc -= TICK; tick(); } if (mode === 'fight' || mode === 'map' || !place) return; if (trip) { voyage(dt); if (!trip) return; }
    const k = Math.min(1, acc / TICK), x = from[0] + (hero.x - from[0]) * k, y = from[1] + (hero.y - from[1]) * k, L = isle.land; place.focus = X(x);
    const v = Math.abs(hero.vx) / 40, moving = hero.ground && Math.abs(hero.vx) > 12, talking = mode === 'talk' && said && said !== 'me' ? people.find((p) => p.name === said && here(p)) : null, dir = talking && Math.abs(talking.px - x) < 400 ? Math.sign(talking.px - x) || 1 : hero.face, side = dir > 0 ? -.45 : .45 - Math.PI, want = mode === 'create' || mode === 'sheet' ? -Math.PI / 2 + .5 + Math.sin(now * .5) * .25 : side; face.yaw += (want - face.yaw) * Math.min(1, dt * 13);
    if (moving && (face.step += v * dt) > .95) { face.step = 0; sound.play(trip || (s.isle !== 'mirrormere' && s.isle !== 'emberfell') ? 'step-hard' : 'step-grass'); }
    const idleEdge = hero.ground && !hero.vx && mode === 'walk' && L.floorAt(x + hero.face * 15, y - 30) == null, L2 = look();
    body.draw(place.batch, dt, { ...L2, x: X(x), y: Y(y), yaw: face.yaw, s: SIZE * L2.tall, weapon: mode === 'create' ? (s.cls === 'mage' ? 'staff' : CLASSES[s.cls].weapon) : s.cls === 'mage' ? 'staff' : null, el: mode === 'create' ? .12 : 0, pose: mode === 'create' ? 'aim' : said === 'me' ? 'talk' : moving ? 'walk' : 'idle', speed: v, vy: -hero.vy, air: !hero.ground, edge: idleEdge, time: now });
    scenery(dt, null); if (shotAt !== 'free') { const c = camera(); stage.shot(c[0], c[1], { ease: mode === 'walk' ? 4.5 : 3 }); }
    if (now > toastEnd) toasts.classList.remove('on'); if (mode === 'walk' && Math.floor(now * 5) !== Math.floor((now - dt) * 5)) hud();
    // the talk prompt over whoever is near, or what a passer-by is saying
    const spot = (el, wx, wy) => { const p = stage.spot(stage.pos.clone().set(X(wx), Y(wy) + 1.75, -.6)); if (p) el.style.translate = `calc(${Math.max(90, Math.min(stage.w - 90, p[0])).toFixed(1)}px - 50%) calc(${Math.max(120, p[1]).toFixed(1)}px - 100%)`; };
    const f = mode === 'walk' && !busy ? focus : null; prompt.hidden = !f; if (f) { const label = f.label ?? (f.who ? (f.goat ? 'Say hello' : `Talk to ${f.who}`) : { chest: 'Open', lever: `Pull: ${f.name}`, bell: 'Ring the bell', door: 'Look at the door', board: 'Read the road board' }[f.kind] ?? 'Read'); if (prompt.dataset.t !== label) { prompt.dataset.t = label; prompt.replaceChildren(...(touch ? [] : [h('kbd', {}, keyFor('use'))]), label); } spot(prompt, f.x, f.y ?? hero.y); }
    const g = !f && mode === 'walk' ? folk.find((w) => Math.abs(w.x - x) < 90 && Math.abs((w.y ?? 0) - y) < 80) : null; if (g) { if (!g.gossip || now > g.until) { const l = GOSSIP[s.isle]; g.gossip = l[Math.floor(Math.random() * l.length)]; g.until = now + 9; } if (bubble.textContent !== g.gossip) bubble.textContent = g.gossip; spot(bubble, g.x, g.y); } bubble.hidden = !g;
  }

  addEventListener('keydown', (e) => {
    if (!on || mode === 'fight' || e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.('input')) return; const k = action(e.code, false);
    if (e.code === 'Escape') { e.preventDefault(); if (mode === 'talk') talk.skip?.(); else if (mode === 'sheet') close(); else if (mode === 'walk') journal(); return; }
    if (mode === 'talk') { if ((k === 'use' || e.code === 'Space' || e.code === 'Enter') && talk.next && !e.repeat) { e.preventDefault(); talk.next(); } return; }
    if (mode !== 'walk' || !k) return; e.preventDefault(); if (e.repeat) return; sound.wake(); if (k === 'use') { if (focus) use(focus); } else if (k === 'bag') journal(); else if (k === 'map') tryMap(); else hold(keys, k, true);
  });
  addEventListener('keyup', (e) => { const k = on && action(e.code, false); if (k) hold(keys, k, false); }); addEventListener('blur', () => keys.clear());
  return { enter, quit, frame, get on() { return on; }, get had() { return had; }, get save() { return s; }, set save(v) { s = mend(v); had = true; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }, erase() { s = fresh(); had = false; try { localStorage.removeItem(KEY); } catch {} },
    /** For tests in the browser. */
    get debug() { return { a, mode, hero, isle, W, people, things, items, use, sail, trip, drop, load, finishTrip: land }; } };
}
