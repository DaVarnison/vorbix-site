// Everything you can wear and everything you can hit people with: what it's called, where it comes from, how it looks and what it does.
// from: start (free), shop (coins), unlock (for doing something), find (lying about somewhere) or drop (made for one class: see sets.js).
import { MADE, SETS } from './sets.js';
import { RATINGS } from './stats.js';

/** What an outfit covers, in the words folk.js uses. Anything an outfit leaves out isn't there. */
export const COVERS = ['wear', 'top', 'sleeve', 'trim', 'legs', 'boots', 'belt', 'fur', 'pads', 'pat', 'patCol', 'scarf', 'collar', 'badge', 'cape', 'bells'];
const O = (from, name, how, parts, price) => ({ from, name, how, price, ...parts });
export const FITS = {
  doorstep: O('start', 'Doorstep coat', 'Yours since you grew into it', { wear: 'coat', top: '#3c8c9e', trim: '#f2c14e', legs: '#4c4a6a', boots: '#7a4a2c', belt: '#6b432a', scarf: '#e8573f' }),
  yard: O('start', 'Yard tunic', 'For falling over in', { wear: 'tunic', top: '#7fb069', trim: '#fff4dc', legs: '#5a4a6a', boots: '#6b4a34', belt: '#6b432a' }),
  sleeves: O('start', 'Rolled sleeves', 'You look ready to carry something', { wear: 'vest', top: '#fff4dc', trim: '#8a5a34', legs: '#4c5a6a', boots: '#4a3424', belt: '#4a3424' }),
  frock: O('start', 'Fair day frock', 'It has pockets', { wear: 'robe', top: '#e07a5a', trim: '#fff4dc', legs: '#5a4a6a', boots: '#6b4a34', belt: '#fff4dc', pat: 'dots' }),
  jumper: O('start', 'Mended jumper', 'Nettie did the elbows', { wear: 'tunic', top: '#d9a441', trim: '#b5563c', legs: '#3f5a7a', boots: '#5a3b2a', pat: 'stripe', patCol: '#b5563c' }),
  kitchen: O('start', 'Kitchen duty', 'The porridge is not your fault', { wear: 'apron', top: '#5a7ad0', trim: '#fff4dc', legs: '#4c4a5c', boots: '#4a3424' }),
  captain: O('start', 'Paper captain', 'The hat is page two of the Highcrown Post', { wear: 'tunic', top: '#f3ead6', trim: '#3f5f8a', legs: '#3f5f8a', boots: '#5a3b2a', pat: 'print', patCol: '#a59fae', belt: '#c9503f', hat: 'paper', hatCol: '#e6dfcf' }),
  sleptin: O('start', 'Slept in', 'You were in a hurry', { wear: 'robe', top: '#cfe0f2', trim: '#7f9fd0', legs: '#f0b98d', boots: '#c98aa8', pat: 'bars', patCol: '#a9c3e6', hat: 'nightcap', hatCol: '#7f9fd0' }),
  toobig: O('start', 'Somebody else’s coat', 'You will grow into it. It said so on the peg', { wear: 'robe', top: '#8a6a4f', trim: '#5d4330', sleeve: '#8a6a4f', legs: '#4c4a5c', boots: '#3a2a24', scarf: '#d9a441', collar: '#c9a882', pat: 'patch', patCol: '#6f8f7a', fur: '#b59a78' }),
  raincape: O('shop', 'Rain cape', 'Highcrown tailor', { wear: 'tunic', top: '#e3b83a', trim: '#e3b83a', legs: '#4c5a6a', boots: '#e3b83a', cape: '#e3b83a', hat: 'hood', hatCol: '#e3b83a' }, 45),
  sunday: O('shop', 'Sunday best', 'Highcrown tailor', { wear: 'coat', top: '#5b2a52', trim: '#f2c14e', legs: '#2b2438', boots: '#2b2438', collar: '#fff4dc', belt: '#f2c14e', badge: 1 }, 70),
  lamplighter: O('shop', 'Lamplighter', 'Highcrown tailor. The hat is lit', { wear: 'coat', top: '#2f3556', trim: '#f2c14e', legs: '#5a4a6a', boots: '#231c2c', belt: '#f2c14e', scarf: '#c9503f', hat: 'topper', hatCol: '#2f3556' }, 75),
  waders: O('shop', 'Bog waders', 'Hettie’s stall, Rootholm', { wear: 'vest', top: '#c9b58a', trim: '#5a7a52', legs: '#5a7a52', boots: '#3f5a3a', hat: 'straw' }, 40),
  bees: O('shop', 'Bee keeper', 'Hettie’s stall, Rootholm. Two bees come with it', { wear: 'tunic', top: '#f6efd8', trim: '#e8b23a', legs: '#e6dcc0', boots: '#6b4a34', belt: '#5a7a52', hat: 'veil', hatCol: '#e3bf6a' }, 60),
  stripes: O('shop', 'Bazaar stripes', 'Sandspire bazaar', { wear: 'robe', top: '#fff4dc', trim: '#d9782f', legs: '#a88e6a', boots: '#8a6a4a', pat: 'bars', patCol: '#d9782f', scarf: '#3f8fb0' }, 55),
  linen: O('shop', 'River linen', 'Sandspire bazaar', { wear: 'robe', top: '#fffaf0', trim: '#3f8fb0', legs: '#c9b58a', boots: '#b98148', belt: '#f2c14e', hat: 'linen', hatCol: '#fffaf0' }, 80),
  dunes: O('shop', 'Dune walker', 'Sandspire bazaar', { wear: 'robe', top: '#b5563c', trim: '#f0d9a0', legs: '#7a5236', boots: '#5a3b2a', belt: '#3f8fb0', cape: '#e0b878', hat: 'wrap', hatCol: '#3f8fb0' }, 65),
  longship: O('shop', 'Longship furs', 'Runa’s trade hall, Emberfell', { wear: 'coat', top: '#7a4a3a', trim: '#e3cf9e', legs: '#4a3f52', boots: '#3a2a2a', belt: '#3a2a2a', fur: '#e9ddc2', hat: 'bobble', hatCol: '#a3303f' }, 85),
  clatter: O('shop', 'Winter noise', 'Runa’s trade hall, Emberfell. For scaring winter off', { wear: 'coat', top: '#8a6a4f', trim: '#5d4330', legs: '#4a3f52', boots: '#3a2a2a', belt: '#3a2a2a', pat: 'shag', patCol: '#a98a68', bells: 1, hat: 'muffle', hatCol: '#8a6a4f' }, 95),
  lights: O('shop', 'Street lights', 'Everrise', { wear: 'coat', top: '#2b2f45', trim: '#7fe0f0', legs: '#23263a', boots: '#23263a', pat: 'lines', patCol: '#7fe0f0', hat: 'goggles', hatCol: '#2b2f45' }, 120),
  brolly: O('shop', 'No hands', 'Everrise. It has never rained there', { wear: 'coat', top: '#e8f4fa', trim: '#e85f9a', legs: '#2b2f45', boots: '#e85f9a', pat: 'lines', patCol: '#7fc8e0', hat: 'brolly', hatCol: '#e85f9a' }, 130),
  adventurer: O('unlock', 'Adventurer’s Cloak', 'From Perrin at the Guild, after your first two big jobs', { wear: 'coat', top: '#6d5236', trim: '#f2c14e', legs: '#4c5a6a', boots: '#4a3424', belt: '#3a2a20', scarf: '#3c8c9e', badge: 1, pads: '#8a6a4a', cape: '#3c6a5a', hat: 'brim', hatCol: '#6d5236' }),
  bridgehand: O('unlock', 'Bridge hand', 'Highcrown’s medal', { wear: 'vest', top: '#f3ead6', trim: '#3f6fd0', legs: '#6b5a4a', boots: '#4a3424', belt: '#8a5a34', pat: 'coil', patCol: '#e0bf7a', hat: 'mason', hatCol: '#e8b23a' }),
  greenleaf: O('unlock', 'The Green Leaf', 'Rootholm’s medal', { wear: 'tunic', top: '#2f6a45', trim: '#9ccf6a', legs: '#5a4632', boots: '#4a3424', pat: 'leaf', patCol: '#6fb04c', hat: 'leaves', hatCol: '#6fb04c' }),
  lastoff: O('unlock', 'The Last One Off', 'Sandspire’s medal', { wear: 'tabard', top: '#e9c46a', trim: '#8a2f4a', legs: '#7a5236', boots: '#5a3b2a', cape: '#8a2f4a', belt: '#5a3b2a' }),
  leaning: O('unlock', 'The Leaning Star', 'Everrise’s medal', { wear: 'robe', top: '#2f3a7a', trim: '#7fe0f0', legs: '#23263a', boots: '#23263a', pat: 'stars', patCol: '#f7e6a0', cape: '#23285a' }),
  goodguest: O('unlock', 'The Good Guest', 'Emberfell’s medal', { wear: 'plate', top: '#5a5260', trim: '#c98a4a', legs: '#3b3142', boots: '#2f2430', belt: '#7a4a2c', fur: '#8a5a3a', hat: 'horns', hatCol: '#8a5a3a' }),
  wayfarer: O('unlock', 'Far Wayfarer', 'Twenty jobs off the boards', { wear: 'coat', top: '#8a8fa0', trim: '#e8573f', legs: '#4c4a5c', boots: '#5a3b2a', pat: 'patch', patCol: '#e8b23a', scarf: '#e8573f', hat: 'cap', hatCol: '#5a5f72' }),
  buttons: O('unlock', 'All the buttons', 'Twenty awards, and a button for each. Then a few more', { wear: 'coat', top: '#2b2438', trim: '#fffaf0', legs: '#2b2438', boots: '#231c2c', pat: 'buttons', patCol: '#fffaf0', scarf: '#c9503f', hat: 'pearly', hatCol: '#2b2438' }),
  crumbs: O('unlock', 'Crumbs on the map', 'Stood on all five of the small islands', { wear: 'coat', top: '#ead9a8', trim: '#8a3f30', legs: '#5d7a5a', boots: '#5a3b2a', belt: '#8a3f30', pat: 'map', patCol: '#7d9a86', hat: 'brim', hatCol: '#a9804f' }),
  norman: O('unlock', 'The Norman', 'Read every newspaper about yourself', { wear: 'tabard', top: '#c3cedc', trim: '#e8b23a', legs: '#aab6c6', boots: '#aab6c6', pads: '#e8b23a', hat: 'crown', cape: '#e8573f' }),
  // the five old orders, from before there were classes. You get each one for hearing its story: see OLD in talk.js
  lampasker: O('unlock', 'Lamp asker', 'What the first Seers wore. For hearing about them from Merrily', { wear: 'robe', top: '#3d3560', trim: '#ffcf6b', legs: '#2b2438', boots: '#231c2c', belt: '#ffcf6b', pat: 'sash', patCol: '#ffcf6b', cape: '#2b2546', hat: 'lamp', hatCol: '#ffcf6b' }),
  firstover: O('unlock', 'First Over', 'What the first Reavers wore. For hearing about them from Corrie', { wear: 'tunic', top: '#b04a34', trim: '#fff4dc', legs: '#4a3f52', boots: '#3a2a24', belt: '#3a2a24', pads: '#8a5a34', pat: 'sash', patCol: '#fff4dc', cape: '#f2c14e', hat: 'bandana', hatCol: '#fff4dc' }),
  bellringer: O('unlock', 'Bell ringer', 'What the first Lampbearers wore. For hearing about them from Juno', { wear: 'tabard', top: '#fbf3df', trim: '#3f86a8', legs: '#6b7a8a', boots: '#4a3f48', belt: '#f2c14e', bells: 1, collar: '#3f86a8', cape: '#3f86a8', hat: 'hood', hatCol: '#3f86a8' }),
  stringarcher: O('unlock', 'String archer', 'What Reavers with a bow wore. For hearing about them from Nim', { wear: 'vest', top: '#6f8a4a', trim: '#e9d8a6', legs: '#5a4632', boots: '#3f3024', belt: '#8a5a34', pat: 'net', patCol: '#e9d8a6', scarf: '#c9503f', hat: 'brim', hatCol: '#5a4632' }),
  ropewarden: O('unlock', 'Rope warden', 'What Lampbearers with a hammer wore. For hearing about them from Hawser', { wear: 'plate', top: '#7f8fa6', trim: '#e0bf7a', legs: '#4c4a5c', boots: '#2f2a3a', belt: '#8a5a34', pat: 'coil', patCol: '#e0bf7a', fur: '#e9ddc2', hat: 'mason', hatCol: '#7f8fa6' }),
  keeper: O('find', 'Pigeon keeper', 'At the back of the loft. Wash it', { wear: 'tunic', top: '#9aa3b5', trim: '#fff4dc', legs: '#5a5f72', boots: '#4a3424', pat: 'feather', patCol: '#c8cfdc', hat: 'beak', hatCol: '#9aa3b5' }),
  goatsuit: O('find', 'The other goat', 'In a parcel at the Lost Post. The goat is not fooled', { wear: 'tunic', top: '#f6f1e6', trim: '#cfc4b4', legs: '#e6dccb', boots: '#4a3f48', belt: '#c9503f', pat: 'wool', patCol: '#cfc4b4', bells: 1, hat: 'goat', hatCol: '#f6f1e6' }),
  moth: O('find', 'Moth-eaten', 'On top of a bookcase, in the hall of records', { wear: 'robe', top: '#a08a78', trim: '#efe2c6', legs: '#5a4a52', boots: '#4a3a3a', fur: '#efe2c6', pat: 'wings', patCol: '#e0a05a', cape: '#8a7264', hat: 'feelers', hatCol: '#5a4038' }),
  oilskin: O('find', 'Cloudfisher', 'In the smokehouse. It will always smell like that', { wear: 'coat', top: '#e0a52f', trim: '#4a6f8a', legs: '#4a6f8a', boots: '#2f4456', scarf: '#f3ead6', pat: 'net', patCol: '#c28a20', hat: 'oilskin', hatCol: '#e0a52f' }),
  redsail: O('find', 'Red sail', 'In a chest at the red camp', { wear: 'vest', top: '#fff4dc', trim: '#a3303f', legs: '#3b3148', boots: '#2f2430', belt: '#a3303f', pat: 'stripe', patCol: '#a3303f', hat: 'bandana', hatCol: '#a3303f' }),
  underroot: O('find', 'Under the roots', 'In the dark. It is a bit damp', { wear: 'robe', top: '#4f6a42', trim: '#8fe0b0', legs: '#4a3f32', boots: '#4a3f32', pat: 'dots', patCol: '#8fe0b0', hat: 'hood', hatCol: '#4f6a42' }),
  goldleaf: O('find', 'Gold leaf mask', 'Behind the small stone door', { wear: 'robe', top: '#23486a', trim: '#f2c14e', legs: '#c9b58a', boots: '#b98148', belt: '#f2c14e', pat: 'sash', patCol: '#f2c14e', hat: 'mask', hatCol: '#f2c14e' }),
  lightsoff: O('find', 'Lights-off coat', 'The room with the lights off', { wear: 'coat', top: '#e8ecf0', trim: '#aab6c6', legs: '#4c5a6a', boots: '#3a3f50', pat: 'patch', patCol: '#aab6c6', hat: 'goggles', hatCol: '#5a3b2a' }),
  miner: O('find', 'Deep miner', 'Past the river of fire', { wear: 'vest', top: '#c98a5e', trim: '#5a4a42', legs: '#4c4a5c', boots: '#2f2430', belt: '#e8b23a', hat: 'lamp', hatCol: '#e8b23a' }),
  crows: O('find', 'All the crows', 'The Crow’s Rest vault', { wear: 'coat', top: '#2b2438', trim: '#5b4bb5', legs: '#231c2c', boots: '#231c2c', pat: 'feather', patCol: '#40365a', cape: '#231c2c', hat: 'beak', hatCol: '#2b2438' }),
  ...Object.fromEntries(SETS.map(({ fit: [k, name, about, parts], how, cls, line }) => [k, { ...O('drop', name, `${how}. ${about}`, parts), cls, line }])),
};

/**
 * What each outfit does for you: [how it's made, what it changes]. The words are the ones PASSIVES uses in brawl.js.
 * Free ones are worth one thing, shop ones two, and the ones you earn or find three. None of them is the best at everything.
 */
export const SPEC = {
  doorstep: ['Light', { hp: 4 }], yard: ['Light', { nimble: 6 }], sleeves: ['Light', { speed: 6 }], frock: ['Light', { coins: 10 }], jumper: ['Padded', { def: 6 }], kitchen: ['Light', { heal: 12 }], captain: ['Light', { luck: 6 }], sleptin: ['Light', { force: 2 }], toobig: ['Padded', { hp: 4 }],
  raincape: ['Light', { def: 6, force: 2 }], sunday: ['Light', { coins: 15, luck: 6 }], lamplighter: ['Light', { force: 2, luck: 6 }], waders: ['Padded', { def: 6, hp: 4 }], bees: ['Padded', { def: 12 }], stripes: ['Light', { coins: 10, nimble: 6 }], linen: ['Light', { speed: 6, force: 2 }], dunes: ['Light', { nimble: 6, speed: 6 }], longship: ['Padded', { hp: 8 }], clatter: ['Padded', { hp: 4, grip: 30 }], lights: ['Light', { speed: 10, force: 2 }], brolly: ['Light', { grip: 30, nimble: 8 }],
  adventurer: ['Padded', { hp: 2.5, def: 3, either: 3 }], bridgehand: ['Padded', { hp: 8, grip: 30 }], greenleaf: ['Light', { drink: .5, force: 4 }], lastoff: ['Plated', { def: 12, rest: 2 }], leaning: ['Light', { force: 6, luck: 6 }], goodguest: ['Plated', { def: 16, hp: 4 }], wayfarer: ['Padded', { coins: 20, hp: 4, nimble: 6 }], buttons: ['Light', { coins: 25, luck: 6 }], crumbs: ['Light', { nimble: 10, force: 2 }], norman: ['Plated', { def: 18 }],
  lampasker: ['Light', { force: 5, speed: 4 }], firstover: ['Padded', { hp: 6, luck: 8 }], bellringer: ['Light', { drink: .5, hp: 4 }], stringarcher: ['Light', { luck: 8, nimble: 8 }], ropewarden: ['Plated', { def: 12, grip: 30 }],
  keeper: ['Light', { nimble: 10, speed: 6 }], goatsuit: ['Padded', { hp: 8, nimble: 6 }], moth: ['Light', { nimble: 12, force: 2 }], oilskin: ['Padded', { def: 12, grip: 30 }], redsail: ['Light', { luck: 10, speed: 6 }], underroot: ['Light', { rest: 3, force: 2 }], goldleaf: ['Light', { force: 4, def: 6 }], lightsoff: ['Padded', { speed: 10, hp: 4 }], miner: ['Padded', { hp: 12 }], crows: ['Light', { luck: 12, nimble: 6 }],
  ...Object.fromEntries(SETS.map(({ fit: [k, , , parts, fx] }) => [k, [parts.wear === 'plate' ? 'Plated' : parts.fur || parts.wear === 'apron' ? 'Padded' : 'Light', fx]])),
};
/**
 * Single pieces, for when you aren't wearing a whole outfit. slot: where it goes. parts: how it looks, in the words folk.js uses, and anything it leaves out stays your own.
 * fx: what it does, in the same words as SPEC. A shield has two numbers of its own: block, how much of a hit it stops while it's up, and def, your defence, which works all the time. The big ones cost more stamina. A hat or a back piece is worth one thing and a chest piece two, so a hat, chest and back together keep up with an outfit without beating it.
 * They all live in the save's hats list, which is older than the other slots. A hat counts with any outfit. An outfit covers your chest and back, so those stop counting until it comes off. A shield counts for anybody who carries one.
 */
const P = (slot, from, name, how, about, fx, parts, price, made, rare) => ({ slot, from, name, how, about, fx, parts, price, made, ...(rare ? { rare } : null) });
export const BITS = {
  straw: P('Hat', 'shop', 'Straw hat', 'Highcrown tailor, now and then', 'I\'m going to be.....!', { hp: 10, force: 10, stamina: 10, strength: 10, block: 10, def: 10, heal: 10, speed: 10, luck: 10, nimble: 10, grip: 10, coins: 10 }, {}, 50, undefined, 1),
  cap: P('Hat', 'shop', 'Felt cap', 'Highcrown tailor', 'A sensible hat', { hp: 3 }, {}, 15),
  hood: P('Hat', 'shop', 'Traveller’s hood', 'Highcrown tailor', 'Keeps the cloud out', { nimble: 4 }, {}, 20),
  bucket: P('Hat', 'shop', 'The good bucket', 'Highcrown armourer', 'It has been washed. The other one is for the goat', { grip: 16 }, { hat: 'bucket', hatCol: '#aab6c6' }, 25),
  helm: P('Hat', 'shop', 'Guard helmet', 'Highcrown armourer', 'Pointy', { def: 6 }, {}, 30),
  wizard: P('Hat', 'shop', 'Mage’s hat', 'Sandspire bazaar', 'It does a little. It looks incredible', { force: 3 }, {}, 45),
  coif: P('Hat', 'shop', 'Chain cowl', 'Highcrown armourer', 'Cold in the morning. Cold in the afternoon as well', { def: 8 }, { hat: 'cowl', hatCol: '#aab6c6' }, 50),
  sunwrap: P('Hat', 'shop', 'Sun turban', 'Sandspire bazaar', 'The stone in it hums when you are near an anchor', { force: 4 }, { hat: 'turban', hatCol: '#d9782f' }, 60),
  plume: P('Hat', 'shop', 'Plumed helmet', 'Highcrown tailor', 'You could lead a parade', { luck: 6 }, {}, 60),
  diver: P('Hat', 'shop', 'Cloud diver’s helmet', 'Hettie’s stall, Rootholm', 'You can hear your own breathing. So can everybody else', { def: 10 }, { hat: 'diver', hatCol: '#d9a441' }, 75),
  horned: P('Hat', 'shop', 'Raider’s horns', 'Runa’s trade hall, Emberfell', 'Mind the door', { hp: 7 }, { hat: 'horns', hatCol: '#8a93a5' }, 65),
  spotters: P('Hat', 'shop', 'Spotter’s goggles', 'Everrise', 'Everything has a little cross on it now', { luck: 8 }, { hat: 'goggles', hatCol: '#5a3b2a' }, 90),
  crown: P('Hat', 'shop', 'A crown', 'Sandspire bazaar', 'Whose was it? Best not to ask', { coins: 20 }, {}, 150),

  quilt: P('Chest', 'shop', 'Quilted jack', 'Highcrown armourer', 'Mostly blanket', { hp: 4, rest: 1 }, { wear: 'tunic', top: '#c9a26a', trim: '#8a4a3a', belt: '#6b432a', pat: 'net', patCol: '#a07c48' }, 45, 'Padded'),
  jerkin: P('Chest', 'shop', 'Leather jerkin', 'Highcrown armourer', 'It creaks when you are being quiet', { nimble: 6, hp: 3 }, { wear: 'vest', top: '#efe2c6', trim: '#7a4a2c', belt: '#4a3424', pads: '#8a5a34' }, 60, 'Light'),
  bark: P('Chest', 'shop', 'Bark vest', 'Hettie’s stall, Rootholm', 'Water it on Sundays', { rest: 2, grip: 20 }, { wear: 'vest', top: '#6f8a4a', trim: '#6b4a30', sleeve: '#6f8a4a', belt: '#4a3424', pat: 'leaf', patCol: '#7fae4c' }, 60, 'Padded'),
  mail: P('Chest', 'shop', 'Chain shirt', 'Highcrown armourer', 'Forty thousand rings. Alder will tell you about each one', { def: 10, hp: 3 }, { wear: 'tunic', top: '#aab6c6', trim: '#6d788e', belt: '#5a3b2a', pat: 'feather', patCol: '#c3cedc', collar: '#6d788e' }, 80, 'Plated'),
  scales: P('Chest', 'shop', 'Bronze scales', 'Bronze and gold, Sandspire', 'Somebody has polished every one', { def: 8, luck: 6 }, { wear: 'tunic', top: '#c98a3a', trim: '#8a2f4a', belt: '#8a2f4a', pat: 'feather', patCol: '#e0ac52', pads: '#e8b23a', collar: '#e8b23a' }, 90, 'Plated'),
  bearish: P('Chest', 'shop', 'Bear-ish coat', 'Runa’s trade hall, Emberfell', 'No bears. They were very clear about that', { hp: 8, grip: 24 }, { wear: 'coat', top: '#6b4630', trim: '#4a3022', belt: '#3a2a2a', fur: '#c9a882', pat: 'shag', patCol: '#8a6040' }, 85, 'Padded'),
  breast: P('Chest', 'shop', 'Breastplate', 'Highcrown armourer', 'Good against swords, turnips and hugs', { def: 14, grip: 20 }, { wear: 'plate', top: '#5b6a86', trim: '#c3cedc', sleeve: '#c3cedc', belt: '#5a3b2a', pads: '#c3cedc' }, 120, 'Plated'),
  wires: P('Chest', 'shop', 'Warm wires', 'Everrise', 'It knows when you are cold, and it is pleased about it', { speed: 8, force: 3 }, { wear: 'tunic', top: '#2b2f45', trim: '#7fe0f0', belt: '#4a5068', pat: 'lines', patCol: '#7fe0f0' }, 110, 'Light'),
  guildmail: P('Chest', 'unlock', 'Guild plate', 'Ten jobs off the boards', 'Tully had it made. She will say it was lying about', { def: 10, coins: 15 }, { wear: 'plate', top: '#6d5236', trim: '#e0bf7a', sleeve: '#6d5236', belt: '#3a2a20', pads: '#e0bf7a', badge: 1 }, undefined, 'Plated'),

  cape: P('Back', 'shop', 'Cape', 'Highcrown tailor', 'It swishes', { nimble: 4 }, { cape: 'team' }, 50),
  satchel: P('Back', 'start', 'Satchel', 'It was in the basket with you', 'It was a very small bag then. The strap has been mended twice, and nobody has ever let it out', {}, { back: 'satchel', backCol: '#a8703f' }),
  pack: P('Back', 'shop', 'Loaf pack', 'Highcrown tailor', 'It has a loaf in it. That is all it will ever hold', { hp: 5 }, { back: 'pack', backCol: '#a8703f' }, 40),
  tent: P('Back', 'shop', 'Rolled tent', 'Runa’s trade hall, Emberfell', 'Sleeps one, or two who are not speaking', { heal: 14 }, { back: 'roll', backCol: '#c9503f' }, 45),
  quiver: P('Back', 'shop', 'Spare quiver', 'Hettie’s stall, Rootholm', 'You do not need a bow. People still get out of the way', { luck: 6 }, { back: 'quiver', backCol: '#7a4a2c' }, 55),
  shellback: P('Back', 'shop', 'Borrowed shell', 'Highcrown armourer', 'The tortoise got a bigger one. Everybody is happy', { def: 6 }, { back: 'shell', backCol: '#6f9a4a' }, 65),
  kitepack: P('Back', 'shop', 'Folded kite', 'Sandspire bazaar', 'It wants to be up there. You can feel it', { nimble: 6 }, { back: 'kite', backCol: '#e8b23a' }, 60),
  furcloak: P('Back', 'shop', 'Winter cloak', 'Runa’s trade hall, Emberfell', 'It weighs as much as Pip', { hp: 7 }, { cape: '#4a3f52', fur: '#e9ddc2' }, 80),
  shardjar: P('Back', 'shop', 'Jar of chips', 'Everrise', 'Swept up off the street. It is a night light, mostly', { force: 4 }, { back: 'jar', backCol: '#7fe0f0' }, 90),
  mosscloak: P('Back', 'find', 'Moss cloak', 'In the dark, under Rootholm', 'It has a snail. The snail was here first', { heal: 20 }, { cape: '#5f7f42', fur: '#8fae5a' }),

  lid: P('Shield', 'shop', 'Pot lid', 'Highcrown smithy', 'The pot is still looking for it', { block: 76, def: 6, grip: 20 }, { shield: 'lid', col: '#aab6c6' }, 20),
  roundel: P('Shield', 'shop', 'Round shield', 'Highcrown armourer', 'It rolls. Hold on to it', { block: 80, def: 8, grip: 30 }, { shield: 'disc', col: '#3f6fd0' }, 45),
  barkshield: P('Shield', 'shop', 'Bark shield', 'Hettie’s stall, Rootholm', 'Any dents grow back by morning', { block: 80, def: 8, rest: 2 }, { shield: 'bark', col: '#8a6040' }, 55),
  longshield: P('Shield', 'shop', 'Long shield', 'Highcrown armourer', 'You can hide your whole self behind it, if you keep your feet in', { block: 92, def: 14, grip: -40 }, { shield: 'long', col: '#b8434f' }, 80),
  sunface: P('Shield', 'shop', 'Sun shield', 'Bronze and gold, Sandspire', 'It is polished so well that people swing at their own face', { block: 82, def: 8, nimble: 6 }, { shield: 'sun', col: '#e8b23a' }, 75),
  ringboard: P('Shield', 'shop', 'Plank shield', 'Runa’s trade hall, Emberfell', 'It was a very good door', { block: 88, def: 10, grip: -20, hp: 7 }, { shield: 'plank', col: '#a8703f' }, 70),
  foldout: P('Shield', 'shop', 'Fold-out shield', 'Everrise', 'It is the size of a coin until it hears shouting', { block: 90, def: 10, grip: 40 }, { shield: 'fold', col: '#3a4460' }, 110),
  noticeboard: P('Shield', 'unlock', 'Bit of the job board', 'Five jobs off the boards', 'One of the papers still says LOST: HAT', { block: 84, def: 8, coins: 12 }, { shield: 'board', col: '#b98a55' }),
  ...Object.fromEntries(SETS.flatMap(({ hat: [k, name, about, fx, parts], chest: [k2, name2, about2, fx2, parts2, made], how, cls, line }) => [[k, { ...P('Hat', 'drop', name, how, about, fx, parts), cls, line }], [k2, { ...P('Chest', 'drop', name2, how, about2, fx2, parts2, undefined, made), cls, line }]])),
};
/** The places a piece can go. */
export const PLACES = ['Hat', 'Chest', 'Back', 'Shield'];
/** Who carries a real shield. A Seer holds up light instead. */
export const BEARERS = ['reaver', 'lampbearer'];
/** What the plain shield you start with does. */
export const FIRST_SHIELD = { block: 70, def: 4 };
/** The pieces you have with you for one place. What's in the chest at home, or on show, isn't. */
export const pieces = (s, slot) => [...new Set(s.hats ?? [])].filter((k) => Object.hasOwn(BITS, k) && BITS[k].slot === slot && !s.away?.[k]);
/** An outfit that brings its own hat is a bit better with it on. */
export const OWN_HAT = { hp: 4 };
/** What one thing does, whether it's an outfit or a piece. */
/** Some things give you more of whichever you run on: life energy, or stamina. */
export const suits = ({ either, ...fx }, cls) => {
  const out = either ? { ...fx, [cls === 'reaver' ? 'stamina' : 'force']: either } : { ...fx }, turn = (a, b, n = 1) => { if (a in out && !(b in out)) { out[b] = out[a] * n; delete out[a]; } };
  if (cls === 'reaver') { turn('force', 'stamina'); turn('drink', 'rest', 4); } else if (cls) turn('stamina', 'force'); return out; // made for somebody else, and taken in to fit you
};
export const fxOf = (k) => (k && typeof k === 'object' ? k : SPEC[k]?.[1] ?? (Object.hasOwn(BITS, k ?? '') ? BITS[k].fx : {}));
/** Everything you've got on that does something: the outfit, or your chest and back, and then your hat. */
export function wearing(s) {
  const L = s.look ?? {}, F = Object.hasOwn(FITS, L.outfit ?? '') ? FITS[L.outfit] : null, mine = (k, slot) => pieces(s, slot).includes(k);
  const fit = (k) => suits(fxOf(k), s.cls); return [...(F ? [fit(L.outfit)] : [mine(L.chest, 'Chest') && fit(L.chest), mine(L.back, 'Back') && fit(L.back)]), F?.hat && L.hat === 'own' ? OWN_HAT : mine(L.hat, 'Hat') && fit(L.hat), BEARERS.includes(s.cls) && (mine(L.shield, 'Shield') ? fxOf(L.shield) : FIRST_SHIELD)].filter(Boolean);
}
/** Several of them as one, to compare with. */
export const together = (l) => { const out = {}; for (const fx of l) for (const [k, n] of Object.entries(fx)) out[k] = (out[k] ?? 0) + n; return out; };

/** The same thing in words, for a label: [what, how much, is it better than than]. Everything is points out of 100, except what you get for a knockout or a hit. */
const plus = (n) => `${n < 0 ? '-' : '+'}${Math.abs(n)}`, ORDER = ['block', 'def', 'hp', 'force', 'strength', 'stamina', 'either', 'heal', 'speed', 'luck', 'nimble', 'grip', 'coins', 'rest', 'drink'];
const NAMED = { hp: 'Health', force: 'Life energy', strength: 'Strength', stamina: 'Stamina', either: 'Life energy or stamina, whichever you use', rest: 'Health for each knockout', drink: 'Life energy every other hit' };
export const specOf = (k, than, cls) => { const a = cls ? suits(fxOf(k), cls) : fxOf(k), b = cls ? suits(fxOf(than), cls) : fxOf(than); return ORDER.filter((q) => q in a).map((q) => [NAMED[q] ?? RATINGS[q][0], q === 'block' ? `${a[q]}` : plus(q === 'drink' ? a[q] * 2 : a[q]), than === k ? 0 : Math.sign(a[q] - (b[q] ?? 0))]); };

/** What a weapon can do to somebody besides hurt: [name, what happens, colour]. */
export const STATUS = {
  burn: ['Burn', '4 damage a second', '#ff8a3c'], poison: ['Poison', '2 damage a second, for longer, and they hit softer', '#8fcf4a'], chill: ['Chill', 'Half speed', '#8fd8f5'], freeze: ['Freeze', "Can't move at all", '#bfeaff'],
  stun: ['Stun', 'Dizzy, and wide open', '#ffd84a'], shock: ['Shock', 'Jumps to the next enemy for half', '#c9a4ff'], drain: ['Drain', 'Gives you life energy back', '#6fd6c0'], mend: ['Mend', 'Gives you health back', '#ff9ab0'],
  push: ['Knockback', 'Sends them flying', '#e6d3a8'], pierce: ['Pierce', 'Goes through everybody in a line, and past a shield', '#ffffff'], crit: ['Sharp', 'Double damage', '#ff6a5a'],
};
// dmg: each hit. wait: seconds between hits. reach: in steps. fx: [status, chance, and how long, how much or how hard].
// Damage a second is worth about the same inside a tier, so choosing is about how you like to fight. Slow ones hit harder, and strong effects cost damage.
/** The five sorts of weapon, and who can use them. */
const WHO = { staff: 'seer', blade: 'reaver', bow: 'reaver', bell: 'lampbearer', hammer: 'lampbearer' };
const w = (kind, from, name, how, about, dmg, wait, reach, fx, held, look, price, run) => ({ kind, cls: WHO[kind], from, name, how, about, dmg, wait, reach, fx, held, look, price, run });
export const ARMS = {
  staff1: w('staff', 'start', 'Training staff', 'Yours from the first lesson', 'It has teeth marks on it.', 14, .5, 9, null, 'staff', {}),
  kettle: w('staff', 'shop', 'Kettle staff', 'Highcrown smithy', 'Always a bit too hot.', 13, .5, 7, ['burn', 1, 3], 'staff', { gem: '#ff8a3c', wood: '#5a3b2a', head: 'orb' }, 60),
  reed: w('staff', 'shop', 'Frost reed', 'Sandspire bazaar', 'It snows, slightly, on your shoes.', 14, .46, 9, ['chill', .6, 1.4], 'staff', { gem: '#dff6ff', wood: '#7fa8b8', head: 'spike' }, 60),
  rootwood: w('staff', 'unlock', 'Rootwood staff', 'Rootholm’s medal', 'It is still growing. Don’t put it down too long.', 15, .44, 8, ['drain', 1, 1], 'staff', { gem: '#9ccf6a', wood: '#5a4632', head: 'leaf' }),
  gamp: w('staff', 'shop', 'Somebody’s umbrella', 'Sandspire bazaar', 'It opens when it wants to.', 13, .43, 8, ['stun', .1, .8], 'staff', { gem: '#7a5fd0', wood: '#6b432a', head: 'brolly' }, 70),
  jar: w('staff', 'find', 'Lightning in a jar', 'The room with the lights off, on Everrise', 'Somebody has written DO NOT on the lid.', 11, .36, 8, ['shock', .4, .5], 'staff', { gem: '#c9a4ff', wood: '#6a7086', head: 'orb' }),
  sword1: w('blade', 'start', 'Yard sword', 'Yours from the first lesson', 'Blunt in a friendly way.', 16, .36, 4, null, 'sword', {}),
  knife: w('blade', 'shop', 'Bread knife', 'Highcrown smithy', 'Very quick, and very short.', 10, .22, 3, ['crit', .15, 2], 'sword', { size: .74, blade: '#e8ecf0', guard: '#8a5a34' }, 45, 'quick'),
  harpoon: w('blade', 'shop', 'Harpoon', 'Hettie’s stall, Rootholm', 'Nobody gets close enough to argue.', 18, .44, 6, ['pierce', 1, 1], 'spear', {}, 70),
  oar: w('blade', 'shop', 'Spare oar', 'Hettie’s stall, Rootholm', 'Nobody has asked what happened to the boat.', 23, .54, 6, ['push', 1, 250], 'spear', { head: 'oar' }, 60),
  axe: w('blade', 'unlock', 'Torvald’s second axe', 'Emberfell’s medal', 'He says he has another one. He is lying.', 34, .68, 4, ['push', 1, 280], 'axe', { size: 1.12, blade: '#d7dee8' }),
  icicle: w('blade', 'find', 'Icicle', 'Under the river, at Sandspire', 'It has never melted. You have checked.', 17, .4, 4, ['freeze', .12, 1.2], 'sword', { blade: '#bfeaff', guard: '#5a8ab0', shape: 'ice' }),
  bell1: w('bell', 'start', 'Hand bell', 'Yours from the first lesson', 'Rings when people are rude.', 13, .44, 9, null, 'holy', {}),
  candle: w('bell', 'shop', 'Candle pole', 'Highcrown smithy', 'Lights three at once.', 13, .42, 8, ['burn', .5, 3], 'holy', { head: 'candle' }, 50),
  gong: w('bell', 'shop', 'Dinner gong', 'Runa’s trade hall, Emberfell', 'Everybody stops. It’s a habit.', 19, .6, 6, ['stun', .15, 1], 'holy', { head: 'gong' }, 65),
  ladle: w('bell', 'shop', 'Soup ladle', 'Runa’s trade hall, Emberfell', 'Still has soup in it.', 11, .37, 7, ['mend', .25, 2], 'holy', { head: 'ladle' }, 60, 'quick'),
  sun: w('bell', 'unlock', 'Small sun', 'Sandspire’s medal', 'Warm on one side.', 15, .42, 9, ['mend', .2, 2], 'holy', { head: 'sun' }),
  lostbell: w('bell', 'find', 'The bell that missed a note', 'Behind the clock', 'You hear it a second before it rings.', 13, .36, 9, ['shock', .35, .5], 'holy', { metal: '#8fb8c8' }),
  bow1: w('bow', 'start', 'Yard bow', 'Yours from the first lesson', 'Pulls a little to the left. So do you.', 15, .5, 10, null, 'bow', {}),
  pigeon: w('bow', 'shop', 'Pigeon bow', 'Highcrown smithy', 'Small, fast and annoying.', 8, .24, 8, null, 'bow', { size: .82, wood: '#9aa3b5' }, 50),
  bog: w('bow', 'shop', 'Bog bow', 'Hettie’s stall, Rootholm', 'Hettie will not say what’s on the arrows.', 15, .48, 10, ['poison', .7, 6], 'bow', { wood: '#5a7a42', tip: '#8fcf4a' }, 65),
  sling: w('bow', 'shop', 'Slingshot', 'Highcrown smithy', 'Taken off a boy called Alfie. He has made another.', 9, .27, 8, ['stun', .06, .7], 'bow', { head: 'sling', wood: '#a9743f' }, 45),
  longview: w('bow', 'unlock', 'Long view', 'Twenty jobs off the boards', 'You can see your house from here.', 26, .7, 12, ['pierce', 1, 1], 'bow', { size: 1.18, wood: '#3f6fd0', tip: '#f2c14e' }),
  crow: w('bow', 'find', 'Crow’s wing', 'The Crow’s Rest vault', 'The arrows look back at you.', 15, .4, 10, ['crit', .2, 2], 'bow', { wood: '#2b2438', tip: '#c9a4ff', feather: 1 }),
  hammer1: w('hammer', 'start', 'Yard hammer', 'Yours from the first lesson', 'Mostly used for tent pegs.', 20, .52, 4, null, 'hammer', {}),
  pan: w('hammer', 'shop', 'Frying pan', 'Highcrown smithy', 'It makes exactly the noise you want it to.', 17, .4, 3, ['stun', .1, .8], 'hammer', { head: 'pan' }, 45, 'quick'),
  meat: w('hammer', 'shop', 'Meat hammer', 'Runa’s trade hall, Emberfell', 'For big arguments.', 30, .7, 4, ['push', 1, 260], 'hammer', { metal: '#8a5a34', band: '#aab6c6', size: 1.15 }, 70),
  mallet: w('hammer', 'unlock', 'Bridge mallet', 'Highcrown’s medal', 'It has put up forty bridges.', 27, .56, 4, ['mend', .15, 3], 'hammer', { metal: '#f2c14e', band: '#3f6fd0' }),
  anchor: w('hammer', 'find', 'Small anchor', 'Under the great hall', 'It’s heavy, and then it isn’t.', 29, .62, 5, ['chill', .5, 1.6], 'hammer', { head: 'anchor' }, undefined, 'wide'),
  gate: w('hammer', 'shop', 'Half a gate', 'Runa’s trade hall, Emberfell', 'The other half is still on the farm.', 37, .86, 5, ['stun', .3, 1], 'hammer', { head: 'gate' }, 90, 'wide'),
  // and a few that go with one way of fighting more than the others
  matches: w('staff', 'shop', 'A very long match', 'Runa’s trade hall, Emberfell', 'Strike once. Keep away from hay.', 16, .52, 8, ['burn', .7, 4], 'staff', { gem: '#ff6a3c', wood: '#e6c79a', head: 'orb' }, 85),
  coatstand: w('staff', 'shop', 'Coat stand', 'Hettie’s stall, Rootholm', 'Somebody was still using it.', 17, .54, 8, ['drain', .6, 2], 'staff', { gem: '#9dff8a', wood: '#3a3046', head: 'spike' }, 75),
  orrery: w('staff', 'shop', 'Bit of an orrery', 'Sandspire bazaar', 'The rest of it is still looking for this piece.', 12, .4, 11, ['shock', .25, .5], 'staff', { gem: '#c9a4ff', wood: '#4a4f86', head: 'orb' }, 90),
  crook: w('blade', 'shop', 'Goatherd’s crook', 'Hettie’s stall, Rootholm', 'Animals take it seriously. People should.', 16, .42, 6, ['push', 1, 170], 'spear', { head: 'crook' }, 65),
  twins: w('blade', 'shop', 'Two small knives', 'Sandspire bazaar', 'Sold as a pair. They don’t get on.', 9, .19, 3, ['crit', .22, 2], 'sword', { size: .66, blade: '#c9b0ff', guard: '#3a3046' }, 80, 'quick'),
  nightbow: w('bow', 'shop', 'Quiet bow', 'Runa’s trade hall, Emberfell', 'You don’t hear it. Neither do they.', 19, .56, 11, ['crit', .15, 2], 'bow', { wood: '#3a3046', tip: '#c9b0ff' }, 85),
  nightlight: w('bell', 'shop', 'Night light', 'Sandspire bazaar', 'For people who are not afraid of the dark, but would like to see it.', 12, .38, 9, ['mend', .3, 2], 'holy', { head: 'candle' }, 75),
  noonbell: w('bell', 'shop', 'Noon bell', 'Runa’s trade hall, Emberfell', 'It’s always right once a day.', 18, .5, 10, ['burn', .4, 3], 'holy', { head: 'sun' }, 90),
  lamppost: w('hammer', 'shop', 'Lamp post', 'Highcrown smithy', 'They were replacing it anyway. Probably.', 24, .58, 5, ['burn', .4, 3], 'hammer', { metal: '#ffe08a', band: '#2f3556', size: 1.1 }, 80),
  ...Object.fromEntries(SETS.map(({ arm: [k, kind, name, about, dmg, wait, reach, fx, held, look, run], how, line }) => [k, { ...w(kind, 'drop', name, how, about, dmg, wait, reach, fx, held, look, undefined, run), line }])),
};
export const perSecond = (q) => q.dmg / q.wait;
/** The plain one of a sort, which you start with. Everything else of that sort is measured against it. */
export const plainOf = (kind) => Object.keys(ARMS).find((k) => ARMS[k].kind === kind && ARMS[k].from === 'start');
/** The ones a class starts with: one of each sort it can use. */
export const first = (cls) => Object.keys(ARMS).filter((k) => ARMS[k].cls === cls && ARMS[k].from === 'start');
/** Which one is in your hand to begin with. */
export const basic = (cls) => first(cls)[0] ?? 'sword1';
/** The weapon in your hand: the one you chose, if it's yours and you know how to hold it. */
export const armed = (s) => (typeof s.arm === 'string' && Object.hasOwn(ARMS, s.arm) && ARMS[s.arm].cls === s.cls && (ARMS[s.arm].from === 'start' || s.arms?.includes(s.arm)) && !s.away?.[s.arm] ? s.arm : basic(s.cls));
/** The weapons you have with you, the plain ones first. */
export const armoury = (s) => [...first(s.cls), ...(s.arms ?? []).filter((k) => Object.hasOwn(ARMS, k) && ARMS[k].from !== 'start' && ARMS[k].cls === s.cls && !s.away?.[k])];
export const closet = (s) => [...Object.keys(FITS).filter((k) => FITS[k].from === 'start'), ...(s.fits ?? []).filter((k) => Object.hasOwn(FITS, k))];
/** The way you fight, with this weapon in your hand. S: one of the attacks from brawl.js. The weapon you start with changes nothing. */
export function wield(S, k) {
  const A = ARMS[k], Z = A && ARMS[plainOf(A.kind)]; if (!A || A === Z) return S; const far = A.reach / Z.reach, out = { ...S, dmg: S.dmg * A.dmg / Z.dmg, wait: S.wait * A.wait / Z.wait, held: A.held, fx: A.fx, run: A.run, heft: A.dmg / Z.dmg, pace: A.wait / Z.wait };
  if (S.reach) out.reach = S.reach * (1 + (far - 1) * .8); if (S.speed) out.life = (S.life ?? 1.5) * far; if (A.fx?.[0] === 'pierce') out.pierce = 1; if (A.fx?.[0] === 'push') out.push = Math.max(S.push ?? 0, A.fx[2]); return out;
}
/** What a weapon's effect is, and how often. */
export const chance = (fx) => (fx ? `${STATUS[fx[0]][0]}${fx[1] < 1 ? `, ${fx[1] < .35 ? `1 hit in ${Math.round(1 / fx[1])}` : `${Math.round(fx[1] * 10)} hits in 10`}` : ''}` : 'None');
const heard = (k) => (s) => !!s.notes?.includes(`old-${k}`);
/** Things you're given for doing something, and what that was. */
export const EARNED = {
  noticeboard: (s, m, n) => n.jobs >= 5, guildmail: (s, m, n) => n.jobs >= 10,
  adventurer: (s) => (s.step?.highcrown ?? 0) >= 5, greenleaf: (s, m) => m.includes('rootholm'), rootwood: (s, m) => m.includes('rootholm'), lastoff: (s, m) => m.includes('sunspire'), sun: (s, m) => m.includes('sunspire'), leaning: (s, m) => m.includes('lostisle'), goodguest: (s, m) => m.includes('emberfell'), axe: (s, m) => m.includes('emberfell'), mallet: (s, m) => m.includes('highcrown'), bridgehand: (s, m) => m.includes('highcrown'),
  buttons: (s) => Object.keys(s.awards ?? {}).length >= 20, crumbs: (s) => ['crowsrest', 'halfpenny', 'pigeonrock', 'frostlight', 'glass'].every((k) => s.seen?.[k]),
  wayfarer: (s, m, n) => n.jobs >= 20, longview: (s, m, n) => n.jobs >= 20, norman: (s, m, n) => n.papers, lampasker: heard('mage'), firstover: heard('warrior'), bellringer: heard('priest'), stringarcher: heard('hunter'), ropewarden: heard('paladin'), crows: (s) => !!s.own.gauntlet, crow: (s) => !!s.own.gauntlet,
};
/** Anything you've earned since last time. m: the islands you have a medal for. n: jobs done, and whether you've read every paper. */
export function earn(s, m, n) { const got = []; for (const [k, f] of Object.entries(EARNED)) { const l = ARMS[k] ? s.arms : BITS[k] ? (s.hats ??= []) : s.fits; if (!l.includes(k) && f(s, m, n)) { l.push(k); got.push(k); } } return got; }
/** For shops: the same things, with a price on. */
export const STOCK = Object.fromEntries([...Object.entries(FITS), ...Object.entries(ARMS), ...Object.entries(BITS)].filter(([, q]) => q.from === 'shop').map(([k, q]) => [k, { name: q.name, about: q.about ?? 'A whole outfit. It comes with the hat, if there is one', price: q.price, kind: FITS[k] ? 'fit' : ARMS[k] ? 'arm' : BITS[k].slot.toLowerCase(), rare: q.rare }]));
/** Shops get new things in this often, in seconds of playing. Something rare is only on the shelf one time in four. */
export const RESTOCK = 1800;
export const inStock = (k, clock = 0) => { if (!STOCK[k]?.rare) return true; let n = 7 + Math.floor(clock / RESTOCK) * 31; for (const c of k) n = (n * 33 + c.charCodeAt(0)) >>> 0; n ^= n >>> 7; return n % 4 === 0; };
/** Who a piece was made for: which limb of the tree, if it was made for one. */
export const madeFor = (k) => MADE[k] ?? null;
