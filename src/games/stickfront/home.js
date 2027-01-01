// Your houses: how big they are, what they look like, what's in them, and where they are. The room comes with the badge and is always yours; the rest are bought, one for each island that has one.
// Size, style and furniture belong to one house. The chest is the same chest wherever you open it, so moving house never means carrying it.
import { ROOMS } from './rooms.js';
import { BITS } from './wares.js';

export const HOMES = ['lodge', ...Object.keys(ROOMS).filter((k) => ROOMS[k].buy)];
/** Have you got the key? */
export const ownsHome = (s, k) => (k === 'lodge' ? !!s.got?.room : !!s.homes?.[k]);
/** Each step up adds a stretch of room on the right: more places to show things, and more places to put things. */
export const SIZES = [{ name: 'As it came', about: 'One rack, one stand, and one empty corner' }, { name: 'Knocked through', about: 'Another rack, another stand, and two more corners to fill', coins: 90, iron: 4, cloth: 4 }, { name: 'The whole floor', about: 'A third rack, a third stand, and two more corners after that', coins: 220, iron: 8, cloth: 8, dust: 4 }];
/** The walls and the woodwork. A house always has the style it was built in. seen: an island you have to have been to. */
export const STYLES = {
  aurel: { name: 'Highcrown timber', price: 30 }, farm: { name: 'Farmhouse', price: 30 }, castle: { name: 'Castle stone', price: 45 }, veyra: { name: 'White boards', price: 35 },
  sun: { name: 'Sandspire plaster', price: 40, seen: 'sunspire' }, ember: { name: 'Emberfell logs', price: 40, seen: 'emberfell' }, jet: { name: 'Everrise glass', price: 70, seen: 'lostisle', when: (s) => s.step.lostisle >= 5 },
};
/** What comes with each style besides the walls: the paper, the bottom of the wall, the ceiling and the lamps. */
const DRESS = { aurel: { paper: 'damask', roof: 'beams', light: 'lantern' }, farm: { paper: 'sprig', roof: 'gable', light: 'basket' }, castle: { paper: 'none', roof: 'vault', light: 'candles' }, veyra: { paper: 'stripe', low: 'rail', roof: 'round', light: 'globe' }, sun: { paper: 'mosaic', roof: 'arches', light: 'glass' }, ember: { paper: 'knot', roof: 'gable', light: 'wheel' }, jet: { paper: 'hex', roof: 'round', light: 'ring' } };
/** Paint is free. There's a shed full of it. */
export const PAINTS = { none: ['Bare', null], sky: ['Morning', '#b9c6dc'], moss: ['Moss', '#a8c4a0'], butter: ['Butter', '#ecd394'], rose: ['Rosehip', '#dca3a0'], plum: ['Plum', '#a593bd'], sea: ['Deep cloud', '#7fa9b0'], soot: ['Soot', '#6f6877'] };
/**
 * What you can put in a corner, and on the wall over it. set: how it's painted, in room.js's words. You buy a thing once, and can move it as often as you like. say: what you think when you look at it.
 */
const f = (name, price, set, say, o = {}) => ({ name, price, set, say, ...o });
export const FURNITURE = {
  armchair: f('Armchair', 25, ['armchair', { c: '#a8403f' }], 'It has already settled into the shape of you.'),
  plant: f('Pot plant', 10, ['plant', {}], 'You haven\'t managed to kill it yet. It\'s watching you carefully.'),
  goatbed: f('Bed for a goat', 15, ['goatbed', {}], 'You don\'t own a goat. There is a goat-shaped dent in it anyway.'),
  booktower: f('Bookcase', 35, ['bookcase', {}], 'You have read very nearly one of these.'),
  tea: f('Tea table', 20, ['table', { w: 1.6, on: 'tea' }], 'Two cups, because you never know who might turn up.'),
  globe: f('Globe', 30, ['globe', {}], 'It is mostly cloud, and somebody must have spent ages painting it.'),
  tallclock: f('Tall clock', 45, ['clock', {}], 'It is right twice a day, and enormously proud of both occasions.'),
  horse: f('Rocking horse', 30, ['horse', {}], 'You are far too old for this, so you only use it when nobody is looking.'),
  scope: f('Spyglass', 55, ['scope', {}], 'Through it, you can watch a man on another island putting out his rubbish.'),
  bust: f('Somebody’s head', 40, ['bust', {}], 'Nobody knows who it\'s meant to be. The chin was already like that.'),
  hearth: f('Fireplace', 70, ['fire', {}], 'You burned off an eyebrow getting it to work. It was worth it.'),
  bigurn: f('Painted urn', 25, ['urn', { c: '#3f7fc4', s: 1.1 }], 'Something inside it croaks.', { seen: 'sunspire' }),
  shieldthrone: f('A bit of a throne', 90, ['throne', { c: '#c94f3a', fur: 1 }], 'You sit up extremely straight in it, and you can\'t seem to help it.', { seen: 'emberfell' }),
  shards: f('Bowl of shards', 80, ['crystals', { s: .8 }], 'You no longer need a lamp in here.', { seen: 'lostisle', when: (s) => s.step.lostisle >= 5 }),
  hornbox: f('Singing horn', 0, ['hornbox', {}], 'It knows only one song, and not even all of that one.', { rare: 1 }),
  moonlamp: f('Moon on a stick', 0, ['moonlamp', {}], 'Somebody asked for it, and somebody else went out and fetched it.', { rare: 1 }),
  oldknight: f('Empty knight', 0, ['oldknight', {}], 'You\'ve already looked inside. You look again every night, just in case.', { rare: 1 }),
  starjar: f('Jar of night', 0, ['starjar', {}], 'You opened it once, and it took an hour to get everything back in.', { rare: 2 }),
  hoard: f('Somebody’s treasure', 0, ['hoard', {}], 'It has been glued together. You have tried.', { rare: 2 }),
  spareseat: f('The King’s spare throne', 0, ['spareseat', {}], 'He says he had been wondering where that went, and that you\'re welcome to keep it.', { rare: 3 }),
};
export const HANGINGS = {
  drawing: f('A drawing', 6, ['drawing', { up2: 1.2 }], 'It is either an island or a potato.'),
  pane: f('Window', 20, ['window', { y: 1.9 }], 'Cloud. Cloud. A bird. Cloud.'),
  jarshelf: f('Shelf of jars', 15, ['shelf', { of: 'jars', y: 2.6, w: 1.8 }], 'One of them contains jam, but you\'ve forgotten which.'),
  hatshelf: f('Shelf of hats', 20, ['shelf', { of: 'hats', y: 2.6, w: 1.8 }], 'None of these fit you. They came with the shelf.'),
  flag: f('Banner', 15, ['banner', { c: '#6d63a8', y: 2.9 }], 'Standing near it gives you a powerful urge to make a speech.'),
  wallclock: f('Round clock', 25, ['clock', { y: 3.5 }], 'It ticks more loudly at night, as they all do.'),
  kiterow: f('Row of kites', 20, ['kites', { n: 2 }], 'They rustle whenever somebody opens the door.'),
  crests: f('Three shields', 30, ['shields', { y: 3.5 }], 'You didn\'t win any of these, and you\'ve decided not to mention it.'),
  skyrug: f('Wall rug', 35, ['carpet', {}], 'It\'s hanging upside down. You have resolved not to notice.', { seen: 'sunspire' }),
  horns: f('Antlers', 30, ['antlers', { y: 3.3 }], 'Found, not hunted. The label is extremely firm on that point.', { seen: 'emberfell' }),
  windframe: f('Framed bit of wind', 0, ['windframe', {}], 'It\'s a good bit, too.', { rare: 1 }),
  latemirror: f('Mirror that is late', 0, ['latemirror', {}], 'You wave at it. You go and make some tea. It waves back.', { rare: 2 }),
  firstkite: f('A very old kite', 0, ['firstkite', {}], 'It has been patched with everything imaginable except kite.', { rare: 2 }),
  thirteen: f('Clock with thirteen hours', 0, ['thirteen', {}], 'The extra hour falls between four and five, and you get a remarkable amount done in it.', { rare: 3 }),
};
export const thingFor = (k) => FURNITURE[k] ?? HANGINGS[k];
/** Things no shop has ever had. They turn up in chests, on people you've beaten, after jobs and under brass birds. [name, how likely next to the others] */
export const RARITY = [null, ['Rare', 70], ['Very rare', 24], ['One of a kind', 6]];
export const RARES = Object.keys({ ...FURNITURE, ...HANGINGS }).filter((k) => thingFor(k).rare);
/** How often each of them has one. Every time there's nothing, the next is a bit more likely. */
export const FIND = { chest: .04, deep: .12, boss: .18, fight: .015, job: .02, bird: .03 }, LUCKIER = .025;
/** Looks for one: its key, or null. Never one you've already got. It goes straight home, so it's never in your bag. dice: a number from 0 to 1. */
export function rummage(s, where, dice = Math.random) {
  const left = RARES.filter((k) => !s.furn[k]); if (!left.length) return null; if (dice() >= FIND[where] * (1 + LUCKIER * (s.dry ?? 0))) { s.dry = (s.dry ?? 0) + 1; return null; }
  let n = dice() * left.reduce((t, k) => t + RARITY[thingFor(k).rare][1], 0); const k = left.find((q) => (n -= RARITY[thingFor(q).rare][1]) < 0) ?? left[0]; s.furn[k] = 1; s.dry = 0; return k;
}
/** Can you buy it yet? You have to have been where it comes from. */
export const known = (s, o) => !o.rare && (!o.seen || !!s.seen?.[o.seen]) && (!o.when || o.when(s));

/** How much higher something hangs than it would by itself, so that it clears whatever stands under it. */
const LIFT = { windframe: 1.7, latemirror: 1.7, firstkite: 1.9, thirteen: 1, drawing: 1.8, carpet: 1.7, kites: 1, clock: .6, shields: .5, antlers: .5 }, RACK = 3, STAND = 3;
/** A house as it is now: { size, style, paint, spots: { f0: 'armchair', w0: 'drawing' } }. */
export const houseOf = (s, key) => s.house?.[key] ?? { size: 0, style: null, paint: null, spots: {} };
/** What you've bought of something, and how many of those are standing about already. */
export const spare = (s, k) => (s.furn?.[k] ?? 0) - Object.entries(s.house ?? {}).reduce((n, [, H]) => n + Object.values(H.spots).filter((q) => q === k).length, 0);
/** Where everything goes: the front of the house as it was built, and then the stretch that's yours to fill. */
export function plan(key, size) {
  const R = ROOMS[key], at = []; let x = R.w; const put = (kind, id, w) => { at.push({ kind, id, x: Math.round((x + w / 2) * 10) / 10 }); x += w; };
  put('plans', 'plans', 1.8); if (!R.set.some((q) => q[0] === 'chest')) put('chest', 'chest', 1.8); put('rack', 'r0', 2.6); put('stand', 's0', 2); put('corner', '0', 2.6);
  for (let i = 1; i <= size; i++) { put('corner', `${i * 2 - 1}`, 2.6); put('rack', `r${i}`, 2.6); put('stand', `s${i}`, 2); put('corner', `${i * 2}`, 2.6); } return { at, w: Math.ceil((x + .3) * 2) / 2 };
}
/** Every place in your houses where a weapon or a piece can be on show, and how many go there. A stand takes a hat, a chest and a back piece. */
export const spots = (s) => Object.fromEntries(HOMES.filter((k) => ownsHome(s, k)).flatMap((k) => plan(k, houseOf(s, k).size).at.filter((q) => ['rack', 'stand'].includes(q.kind)).map((q) => [`${k}/${q.id}`, q.kind === 'rack' ? RACK : STAND])));
/** Does it go there? Racks take weapons and shields. A stand takes one piece for each part of somebody. */
export const goesOn = (id, k, there, arms) => (id[0] === 'r' ? (!!arms[k] || BITS[k]?.slot === 'Shield') && there.length < RACK : !!BITS[k] && BITS[k].slot !== 'Shield' && !there.some((q) => BITS[q].slot === BITS[k].slot));

/** The room you walk into. a: what the things in it do. shown(spot): what's on show there. */
export function homeRoom(key, s, a, shown) {
  const R = ROOMS[key]; if (!HOMES.includes(key) || !ownsHome(s, key)) return R; const H = houseOf(s, key), P = plan(key, H.size), set = R.set.map((q) => (q[0] === 'chest' ? ['chest', q[1], { ...q[2], big: s.chest ?? 0 }] : q)), look = [...R.look], end = P.w;
  if (!look.some((q) => q[3]?.label?.startsWith('Lie down'))) { const bed = R.set.find((q) => q[0] === 'bed'); look.push([`${key}-bed`, bed[1], () => a.rest(), { label: 'Lie down for a bit' }]); }
  for (const q of R.set) if (q[0] === 'chest') look.push([`${key}-chest`, q[1], () => a.chest(), { label: 'Open your chest' }]);
  for (const { kind, id, x } of P.at) {
    if (kind === 'plans') { set.push(['plans', x]); look.push([`${key}-plans`, x, () => a.plans(), { label: 'Look at the plans' }]); }
    if (kind === 'chest') { set.push(['chest', x, { big: s.chest ?? 0 }]); look.push([`${key}-chest`, x, () => a.chest(), { label: 'Open your chest' }]); }
    if (kind === 'rack' || kind === 'stand') { const on = shown(`${key}/${id}`); set.push([kind === 'rack' ? 'pegs' : 'model', x, { on }]); look.push([`${key}-${id}`, x, () => a.display(id), { label: on.length ? kind === 'rack' ? 'Look at the rack' : 'Look at the stand' : kind === 'rack' ? 'Hang something up' : 'Dress the stand' }]); }
    if (kind === 'corner') { const down = FURNITURE[H.spots[`f${id}`]], up = HANGINGS[H.spots[`w${id}`]]; if (up) set.push([up.set[0], x, { ...up.set[1], lift: LIFT[up.set[0]] ?? 1.1 }]); if (down) set.push([down.set[0], x, down.set[1]]); else set.push(['gap', x]); look.push([`${key}-c${id}`, x, () => a.corner(id), { label: down || up ? `Look at the ${(down ?? up).name.toLowerCase().replace(/^an? /, '')}` : 'Put something here' }]); }
  }
  for (let x = R.w + 2.6; x < end - 1; x += 5) set.push(['lamp', x]); if (H.size) set.push(['rug', R.w + 13, { w: 5, c: '#6d63a8' }]);
  return { ...R, ...(H.style && H.style !== R.style ? { paper: undefined, low: undefined, posts: undefined, ...DRESS[H.style] } : null), w: P.w, set, look, style: H.style ?? R.style, wall: H.paint ? PAINTS[H.paint][1] : H.style && H.style !== R.style ? undefined : R.wall };
}
/** Makes a loaded save's houses sensible. */
export function mendHomes(f) {
  const obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {}), one = (o, k) => typeof k === 'string' && Object.hasOwn(o, k); f.homes = Object.fromEntries(Object.keys(obj(f.homes)).filter((k) => HOMES.includes(k) && k !== 'lodge').map((k) => [k, 1]));
  f.furn = Object.fromEntries(Object.entries(obj(f.furn)).filter(([k, n]) => (one(FURNITURE, k) || one(HANGINGS, k)) && Number.isInteger(n) && n > 0)); f.dry = Number.isInteger(f.dry) && f.dry > 0 ? Math.min(f.dry, 200) : 0; f.styles = Object.fromEntries(Object.keys(obj(f.styles)).filter((k) => one(STYLES, k)).map((k) => [k, 1])); const used = {};
  f.house = Object.fromEntries(Object.entries(obj(f.house)).filter(([k, H]) => HOMES.includes(k) && ownsHome(f, k) && H && typeof H === 'object').map(([k, H]) => { const size = [0, 1, 2].includes(H.size) ? H.size : 0; return [k, { size, style: one(STYLES, H.style) && f.styles[H.style] ? H.style : null, paint: one(PAINTS, H.paint) && H.paint !== 'none' ? H.paint : null, spots: Object.fromEntries(Object.entries(obj(H.spots)).filter(([id, q]) => /^[fw][0-4]$/.test(id) && +id[1] <= size * 2 && one(id[0] === 'f' ? FURNITURE : HANGINGS, q) && (used[q] = (used[q] ?? 0) + 1) <= (f.furn[q] ?? 0))) }]; }));
}
