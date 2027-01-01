// Runs in a browser: reads the game's own lists and draws a picture of everything in them. build.mjs puts the result on a page.
import { armArt, bitArt, fitArt, glyph, itemArt, medalArt } from '../../src/games/stickfront/icons.js';
import { ARMS, BITS, FITS, STATUS, chance, specOf } from '../../src/games/stickfront/wares.js';
import { GOODS, JOBS, MEDALS, PARTS_BAG, SHOPS, TREASURES, WORLD } from '../../src/games/stickfront/quest.js';
import { CALLINGS, FOES, PASSIVES, PATHS, SHARED, SKILLS, TREES, ofLight, spell, sweat } from '../../src/games/stickfront/brawl.js';
import { RUNS, THINGS as LYING, runOf } from '../../src/games/stickfront/runs.js';
import { thingPicture } from '../../src/games/stickfront/world/arena.js';
import { GOALS } from '../../src/games/stickfront/goals.js';
import { ROOMS } from '../../src/games/stickfront/rooms.js';
import { DAYS } from '../../src/games/stickfront/days.js';
import { CHATS } from '../../src/games/stickfront/talk.js';
import { FACTIONS } from '../../src/games/stickfront/data.js';
import { beast } from '../../src/games/stickfront/world/beasts.js';
import { picture } from '../../src/games/stickfront/world/paint.js';
import { portrait } from '../../src/games/stickfront/world/chart.js';
import { REST, windfolk } from '../../src/games/stickfront/world/folk.js';
import { WHO, folk, recipe } from '../../src/games/stickfront/world/wardrobe.js';
import { at as onMap } from '../../src/games/stickfront/atlas.js';
import { sketch } from '../../src/games/stickfront/world/sketch.js';
import { mark } from '../../src/games/stickfront/mark.js';
import { faces } from './faces.js';
import { FURNITURE, HANGINGS, RARITY, thingFor } from '../../src/games/stickfront/home.js';
import { pieceArt } from '../../src/games/stickfront/world/room.js';
import { ORDER, story } from './story.js';

const SIZE = 220, COLS = 10, ROWS = 8, THINGS = { staff: 'staff', holy: 'bell', sword: 'sword', axe: 'axe', spear: 'spear', hammer: 'hammer', rifle: 'gun', club: 'club', mace: 'mace' };
const list = [], art = [], say = (v) => (typeof v === 'string' ? v : ''), cap = (s) => s[0].toUpperCase() + s.slice(1), place = (k) => WORLD[k]?.name ?? k;
/** Cuts the empty edge off a picture and centres it in one square. */
function fit(src, pad = 10) {
  const g = src.getContext('2d'), { width: w, height: h } = src, d = g.getImageData(0, 0, w, h).data; let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) { const q = (i - 3) / 4, x = q % w, y = (q - x) / w; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < x0) return null; const c = document.createElement('canvas'), a = x1 - x0 + 1, b = y1 - y0 + 1, k = Math.min((SIZE - pad * 2) / a, (SIZE - pad * 2) / b, 2); c.width = c.height = SIZE; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(src, x0, y0, a, b, (SIZE - a * k) / 2, (SIZE - b * k) / 2, a * k, b * k); return c;
}
function put(tab, id, name, group, about, facts = [], draw, more = {}) {
  let pic = null; try { const c = draw?.(); pic = c ? fit(c) : null; } catch (e) { console.log(`no picture for ${tab}/${id}: ${e.message}`); }
  list.push({ tab, id, name, group, about: say(about), facts: facts.filter(([, v]) => v), ...(pic ? { pic: art.push(pic) - 1 } : {}), ...more });
}
const drawn = (f, n = 640) => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.setTransform(n / 200, 0, 0, n / 200, n / 2, n * .72); f(g); return c; };
const held2 = (p, held) => { const r = WHO[p.name]; return held && r?.arms ? { held: r.arms, look: r.armsLook ?? null } : { held }; };
const figure = (p, held = null) => drawn((g) => { const F = FACTIONS[p.nation] ?? FACTIONS.vanguard; windfolk(g, { ...folk(recipe({ ...F, who: p.name, look: p.look, giant: p.giant, nation: p.nation ?? 'vanguard', hat: p.hat ?? 'helm', cape: p.cape, color: F.color, dark: F.dark }), p.name), tall: p.tall ?? 1, ...held2(p, held) }, { ...REST }, { t: .5, noShadow: true, plain: true }); });
const coins = (n) => (n ? `${n} coins` : ''), soldAt = (k) => Object.values(SHOPS).filter((s) => s.goods.includes(k)).map((s) => s.name).join(', ');

/** The same picture before it was coloured in: only its lines, a bit wobbly, and gone over twice. */
function pencil(src) {
  const { width: w, height: h } = src, d = src.getContext('2d').getImageData(0, 0, w, h).data, c = document.createElement('canvas'), g = c.getContext('2d'), out = g.createImageData(w, h), o = out.data; c.width = w; c.height = h;
  const lum = new Float32Array(w * h); for (let i = 0; i < w * h; i++) { const a = d[i * 4 + 3] / 255; lum[i] = 255 * (1 - a) + (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) * a; }
  const dark = (x, y) => { x = Math.round(x); y = Math.round(y); if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) return 0; const i = y * w + x, l = lum[i], e = Math.abs(lum[i + 1] - lum[i - 1]) + Math.abs(lum[i + w] - lum[i - w]); return Math.min(1, Math.max(0, (88 - l) / 40) + Math.max(0, (e - 46) / 150)); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = Math.min(1, dark(x + Math.sin(y / 9) * 1.2, y + Math.sin(x / 11) * 1.2) * .86 + dark(x - 1.7 + Math.sin(y / 14 + 2) * 1.6, y + 1.5 + Math.sin(x / 8) * 1.2) * .3), i = (y * w + x) * 4; o[i] = 61; o[i + 1] = 42; o[i + 2] = 72; o[i + 3] = v * 235; }
  g.putImageData(out, 0, 0); return c;
}
/** Which room something is lying in. */
const lying = (k) => { const R = Object.values(ROOMS).find((r) => (r.finds ?? []).some((f) => f.of === k)); return R ? { isle: place(R.isle), room: R.name } : null; };
const MEDALED = Object.fromEntries(Object.keys(WORLD).map((k) => [WORLD[k].name.toLowerCase(), WORLD[k].name]));
/** The island a thing belongs to, from where it's lying or from the words about how you get it. */
const home = (k, how, shop) => lying(k)?.isle ?? Object.entries({ ...MEDALED, everrise: 'Everrise', 'crow\u2019s rest': "The Crow's Rest", 'red camp': 'Rootholm', 'lost post': 'Highcrown' }).find(([n]) => `${how} ${shop}`.toLowerCase().includes(n))?.[1];

const whose = (q) => (q.line ? `${CALLINGS[q.cls].name}, ${TREES[q.cls].limbs.find((l) => l.k === q.line).name}` : '');

export function gather() {
  const { chapters, quests, letters } = story();
  const LOOK = { skin: '#f0b98d', hair: '#5a3420', cut: 'messy', head: 'pebble', trim: '#6b4630' };
  for (const [k, f] of Object.entries(FITS)) put('outfits', k, f.name, { start: 'From the start', shop: 'Sold', drop: 'Made for a class' }[f.from] ?? (lying(k) || /chest|Sandspire\u2019s small|parcel/.test(f.how) ? 'Found' : 'Rewards'), f.about, [['Made for', whose(f)], ['How you get it', f.how], ['Island', home(k, f.how, '')], ['Room', lying(k)?.room], ['Price', coins(f.price ?? GOODS[k]?.price)], ['Sold at', soldAt(k)]], () => fitArt(k, LOOK), { isle: f.from === 'start' ? undefined : home(k, f.how, '') });
  for (const [k, a] of Object.entries(ARMS)) put('weapons', k, a.name, CALLINGS[a.cls]?.name ?? 'Anyone', a.about, [['Made for', whose(a)], ['How you get it', a.how], ['Blows', `${RUNS[runOf(a)].name}. ${RUNS[runOf(a)].about}`], ['Damage', `${a.dmg}`], ['Time between hits', `${a.wait} s`], ['Damage a second', (a.dmg / a.wait).toFixed(1)], ['Reach', `${a.reach} steps`], ['Extra', a.fx ? `${chance(a.fx)}. ${STATUS[a.fx[0]]?.[1] ?? ''}` : ''], ['Price', coins(a.price)], ['Sold at', soldAt(k)]], () => armArt(k));
  for (const k of [...Object.keys(FURNITURE), ...Object.keys(HANGINGS)]) { const q = thingFor(k); put('items', `home-${k}`, q.name, q.rare ? 'Rare furniture' : 'Furniture', q.say, q.rare ? [['How rare', RARITY[q.rare][0]], ['How you get it', 'Chests, bosses and other fights, jobs, and brass birds, now and then']] : [['Price', coins(q.price)], ['Sold at', 'The plans in your own house']], () => pieceArt(q.set)); }
  const at = {}; for (const [w, W] of Object.entries(WORLD)) for (const t of W.items ?? []) at[t.id] = W.name;
  for (const [k, [name, about]] of Object.entries(PARTS_BAG)) put('items', k, name, 'Materials', about, [], () => itemArt(k));
  for (const [k, v] of Object.entries(GOODS)) if (!ARMS[k] && !FITS[k] && !BITS[k]) put('items', k, v.name, { kit: 'Upgrades', bag: 'Potions' }[v.kind] ?? 'Shop things', v.about, [['Price', coins(v.price)], ['Sold at', soldAt(k)]], () => itemArt(k));
  for (const [k, b] of Object.entries(BITS)) put('items', k, b.name, { Hat: 'Hats', Chest: 'Chest pieces', Back: 'Back pieces', Shield: 'Shields' }[b.slot], b.about, [['What it does', specOf(k).map(([n, v]) => `${n} ${v}`).join(', ')], ['Made for', whose(b)], ['How you get it', b.how], ['Room', lying(k)?.room], ['Price', coins(b.price)], ['Sold at', soldAt(k)]], () => bitArt(k, LOOK), { isle: home(k, b.how, '') });
  for (const [k, [name, about]] of Object.entries(TREASURES)) if (!/^((jour|leaf|song|scrap|page|note|bonk|face)\d|reply)/.test(k)) put('items', k, name, 'Story things', about, [['Found on', at[k]]], () => itemArt(k), { isle: at[k] });
  const DOES = { roll: 'Rolls through a few of them', pot: 'Breaks on the first one it hits, and may have something in it', boom: 'Goes off a moment after you touch it' };
  for (const [k, t] of Object.entries(LYING)) put('items', `lying-${k}`, t.name, 'Things to throw', '', [['In a fight', DOES[t.do]], ['Damage', `${t.dmg}`]], () => thingPicture(k, 3)); put('items', 'lying-cart', 'Turnip cart', 'Things to throw', 'Not for throwing. For looking after.', [], () => thingPicture('cart', 2));
  const face = faces((id, name, group, about, facts, draw, find) => put('faces', id, name, group, about, facts, draw, { find }));
  const life = (id) => { const d = Object.values(DAYS).map((v) => v[id]).find(Boolean), c = CHATS[id], at2 = [...new Set((d?.stops ?? []).map((q) => String(q[1])))], rooms = [...new Set(at2.filter((q) => q !== 'home').map((q) => ROOMS[q.split(' ')[0]]?.name).filter(Boolean))], heard = (d?.stops ?? []).flatMap((q) => q[3]?.say ?? []);
    return [['Their day', d ? `${at2.length} places to be${rooms.length ? `, and one of them is ${rooms.join(' or ')}` : ''}` : ''], ['Overheard', heard[0] ?? ''], ['You can ask', (c?.ask ?? []).map((q) => q.q).join(' ')]]; };
  const folkSeen = {}; const inside = {}; for (const R of Object.values(ROOMS)) for (const [id] of R.people ?? []) (inside[id] ??= []).push(R.name);
  for (const [w, W] of Object.entries(WORLD)) for (const p of W.people ?? []) { const q = folkSeen[p.name] ??= { p, isles: new Set(), says: new Set(), rooms: new Set(), shop: null }; q.isles.add(W.name); if (say(p.about)) q.says.add(p.about); for (const r of inside[p.id] ?? []) q.rooms.add(r); q.shop ??= SHOPS[p.shop]?.name; }
  for (const [name, q] of Object.entries(folkSeen)) put('people', q.p.id, name, [...q.isles][0], [...q.says][0], [['Later in the story', [...q.says].slice(1).join('. ')], ['Where', [...q.isles].join(', ')], ['Inside', [...q.rooms].join(', ')], ['Runs', q.shop], ...life(q.p.id), ['Made from', face(name)]], () => (q.p.id.includes('goat') ? drawn((g) => beast(g, 'goat')) : figure(q.p)), { isle: [...q.isles][0] });
  for (const name of Object.keys(WHO)) if (!folkSeen[name] && !['Ash', 'Thud', 'Wren', 'King Osric', 'General Thorne', 'Queen Amunet'].includes(name)) put('people', name.toLowerCase(), name, 'Seen in scenes', 'Appears in the story, and is not standing on any street.', [['Made from', face(name)]], () => figure({ name, hat: 'none' }));
  const foes = {}; for (const [w, W] of Object.entries(WORLD)) for (const F of Object.values(W.fights ?? {})) for (const mood of ['free', 'jail']) for (const [n, , hp, o = {}] of typeof F.foes === 'function' ? F.foes({ skeg: mood, won: {}, step: {}, got: {} }) : F.foes ?? []) foes[n] ??= { hp, o, W, F }; for (const J of Object.values(JOBS)) for (const [n, , hp, o = {}] of J.fight?.foes ?? []) foes[n] ??= { hp, o, W: WORLD[J.isle], F: J.fight, job: J.name };
  const KIND = Object.fromEntries(Object.entries(FOES).map(([k, F]) => [k, F.name]));
  for (const [n, { hp, o, W, F, job }] of Object.entries(foes)) { const kind = FOES[o.kind] ? o.kind : 'grunt', p = Object.values(WORLD).flatMap((v) => v.people).find((v) => v.name === n) ?? { name: n, nation: F.side ?? 'ember', hat: 'hood', tall: WHO[n]?.tall }; put('enemies', n.toLowerCase().replace(/\W+/g, '-'), n, o.boss ? 'Bosses' : KIND[kind], o.boss ?? p.about, [['Fights like a', KIND[kind]], ['Health', `${hp}`], ['Where', W.name], ['The fight', F.brief], ['From the job', job], ['Made from', FOES[kind].post ? '' : face(n)], ['Hits for', [...new Set(FOES[kind].moves.map((m) => m.dmg).filter(Boolean))].join(' or ')]], () => (FOES[kind].post ? thingPicture('horn', 2) : figure(p, THINGS[FOES[kind].held] ?? null)), { isle: W.name }); }
  for (const [k, name, where] of [['pigeon', 'Pigeon', 'Highcrown, Sandspire, Pigeon Rock'], ['dove', 'Dove', 'Highcrown, Pigeon Rock'], ['hen', 'Hen', 'Highcrown, Halfpenny Rock'], ['magpie', 'Magpie', "Rootholm, Emberfell, The Crow's Rest"], ['ibis', 'Ibis', 'Sandspire'], ['tick', 'Brass bird', 'Everrise'], ['cat', 'Cat', 'Highcrown, Halfpenny Rock'], ['sandcat', 'Sand cat', 'Sandspire'], ['goat', 'Goat', 'Highcrown, Emberfell'], ['toad', 'Toad', 'Rootholm'], ['frog', 'Frog', 'Rootholm']]) put('animals', k, name, 'Animals', '', [['Where', where]], () => drawn((g) => beast(g, k)));
  put('animals', 'bellkite', 'Bell kite', 'In the air', 'Flies over the big islands on a string.', [], () => picture('bellkite', {}, 1).canvas);
  const cls = {}; for (const [c, P] of Object.entries(PATHS)) for (const l of Object.values(P).flat()) for (const k of [l].flat()) (cls[k] ??= []).push(CALLINGS[c]?.name ?? c); for (const k of SHARED) cls[k] = ['Everyone'];
  const skill = (kind) => ([k, v]) => put('skills', k, v.name, cls[k]?.length > 1 ? 'Shared' : cls[k]?.[0] ?? 'Only you', say(v.about), [['Kind', v.attack ? 'Basic attack' : v.dare ? 'Dare' : kind], ['Costs', v.dare ? (v.blood ? `${v.blood} health` : v.do === 'spend' ? 'All your life energy' : `${v.price} life energy`) : v.attack ? (sweat(v) ? `${Math.round(sweat(v) * 50)} stamina` : `${spell(v)} life energy`) : ''], ['Guard', v.attack ? (ofLight(v) ? 'A shield of light, held up with life energy' : 'A real one, held up with stamina') : ''], ['Damage', v.dmg ? `${v.dmg}` : ''], ['Wait', v.wait ? `${v.wait} s` : ''], ['Class', cls[k]?.join(', ')]], null, { icon: v.icon ? glyph(v.icon).firstChild.getAttribute('d') : '', color: v.color ?? '#6d63a8' });
  Object.entries(SKILLS).forEach(skill('Special')); Object.entries(PASSIVES).forEach(skill('Always on'));
  for (const [k, W] of ORDER.map((n) => Object.entries(WORLD).find(([, v]) => v.name === n))) put('places', k, W.name, 'Islands', W.about, [['People', `${W.people?.length ?? 0}`], ['Buildings you can go in', `${Object.values(ROOMS).filter((r) => r.isle === k).length}`]], () => portrait(k, .8), { isle: W.name });
  for (const [k, R] of Object.entries(ROOMS).sort((a, b) => ORDER.indexOf(place(a[1].isle)) - ORDER.indexOf(place(b[1].isle)))) put('places', k, R.name, place(R.isle), R.about, [['On', place(R.isle)], ['For sale', coins(R.buy)], ['Who is in', (R.people ?? []).map(([id]) => Object.values(WORLD).flatMap((w) => w.people).find((p) => p.id === id)?.name).filter(Boolean).join(', ')], ['Letters here', letters.filter((l) => l.isle === place(R.isle) && l.facts.some(([f, v]) => f === 'Room' && v.startsWith(R.name))).map((l) => l.name).join(', ')]], null, { isle: place(R.isle) });
  for (const q of quests) put('quests', q.id, q.name, q.kind, q.about, q.facts, null, { ch: q.ch, find: q.find, isle: q.facts.find(([f]) => f === 'Island')?.[1], ...(q.no ? { no: q.no } : {}), ...(q.script?.length ? { script: q.script } : {}), ...(q.later ? { later: 1 } : {}) });
  for (const [k, m] of Object.entries(MEDALS)) put('rewards', k, m.name, 'Medals', m.line, [['For finishing', place(k)]], () => medalArt(k), { isle: place(k) });
  for (const [k, [name, about]] of Object.entries(GOALS)) put('rewards', k, name, 'Awards', about);
  for (const l of letters) put('letters', l.id, l.name, l.set, l.about, l.facts, l.art ? () => itemArt(l.art) : null, { isle: l.isle, find: l.find });
  const lines = [], sheets = []; for (let i = 0; i < art.length; i += COLS * ROWS) { const some = art.slice(i, i + COLS * ROWS), c = document.createElement('canvas'); c.width = COLS * SIZE; c.height = Math.ceil(some.length / COLS) * SIZE; const g = c.getContext('2d'); some.forEach((a, n) => g.drawImage(a, n % COLS * SIZE, Math.floor(n / COLS) * SIZE)); sheets.push(c.toDataURL('image/webp', .9)); lines.push(pencil(c).toDataURL('image/webp', .8)); }
  const isles = {}; for (const [k, W] of Object.entries(WORLD)) { try { const { canvas: c } = sketch(k, .62, k === 'lostisle'), [x, y] = onMap(k, k === 'lostisle'); isles[k] = { name: W.name, x, y, art: c.toDataURL('image/webp', .9), line: pencil(c).toDataURL('image/webp', .8) }; } catch (e) { console.log(`no picture for the island ${k}: ${e.message}`); } }
  const m = mark(120); isles.mark = { art: m.toDataURL('image/webp', .92), line: pencil(m).toDataURL('image/webp', .8) };
  return { list, sheets, lines, isles, chapters, order: ORDER, cols: COLS, per: COLS * ROWS, rows: sheets.map((_, i) => Math.ceil(Math.min(COLS * ROWS, art.length - i * COLS * ROWS) / COLS)) };
}
globalThis.gather = async () => { await Promise.all(['700 20px "Grenze Gotisch"', '700 20px "Alegreya Sans"'].map((f) => document.fonts.load(f))); return gather(); };
