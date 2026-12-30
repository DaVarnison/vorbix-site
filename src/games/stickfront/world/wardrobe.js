// What everybody looks like. A look is a small recipe, which folk() turns into parts from folk.js:
//   skin, hair, cut (hair style), beard, brow, hat, wear (outfit), top, trim, legs, boots, and a few extras.
// Named people have their own recipe, the big ones have a kind, and invent() makes up everybody else.
import { COVERS, FITS } from '../wares.js';

const rand = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed & 0xffffff) / 0x1000000; };
export const SKINS = ['#f0b98d', '#fbd3b0', '#d99a6c', '#a8683f', '#7a4a2e', '#8fc46a'];
export const HAIRS = ['#5a3420', '#23232e', '#b5532a', '#e6b85a', '#9a9aa8', '#7a4fd0'];
export const CUTS = [['short', 'Short'], ['messy', 'Messy'], ['long', 'Long'], ['bun', 'Bun'], ['braids', 'Braids'], ['mohawk', 'Mohawk'], ['bald', 'None']];
export const FACES = [['none', 'Clean'], ['stubble', 'Moustache'], ['full', 'Full beard']];

/** The big ones, and a few that aren't people at all. big: how much larger the head is. */
export const KINDS = {
  viking: { neck: null, skin: '#f0b27a', hair: '#b5472a', cut: 'long', beard: 'full', brow: 'cross', hat: 'horns', wear: 'fur', top: '#6b4630', trim: '#c9764a', legs: '#5d7a5a', boots: '#6b4630', cuffs: '#6b4630', arms: 'axe' },
  goblin: { skin: '#7cba3a', hair: '#c02f36', cut: 'mohawk', beard: 'none', brow: 'cross', hat: 'bare', wear: 'hide', top: '#b8743a', trim: '#8a4f24', spots: '#e0a84e', legs: null, boots: null, cuffs: '#a9683a', ears: 'long', rings: true, tusks: true, neck: 'skull', arms: 'mace' },
  cave:   { skin: '#dc9a70', hair: '#33363f', cut: 'messy', beard: 'full', brow: 'cross', hat: 'nest', wear: 'hide', top: '#dda628', trim: '#a87a14', spots: '#5d4210', legs: null, boots: null, cuffs: '#e8c22e', neck: 'bone', nose: '#d8492f', arms: 'club' },
  troll:  { skin: '#7fa6cf', hair: '#e9f3fb', cut: 'messy', beard: 'point', brow: 'cross', hat: 'bare', wear: 'hide', top: '#5b6a8a', trim: '#3a4663', spots: '#a9c4e0', legs: null, boots: null, cuffs: '#e9f3fb', ears: 'long', tusks: true, neck: 'bone', nose: '#5f86b3', arms: 'club' },
  mummy:  { skin: '#e8dab4', hair: '#cbb98a', cut: 'bald', beard: 'none', brow: 'flat', hat: 'nemes', wear: 'wraps', top: '#e8dab4', trim: '#cbb98a', legs: '#e8dab4', boots: null, cuffs: '#e0a93a', eyes: '#7ff0e0', nose: null, neck: 'beads', arms: 'mace' },
  stone:  { neck: 'beads', skin: '#cbb088', hair: '#a8875a', cut: 'bald', beard: 'none', brow: 'flat', hat: 'nemes', wear: 'plate', top: '#b89a6c', trim: '#8a6d44', legs: '#a8875a', boots: '#8a6d44', cuffs: '#8a6d44', eyes: '#ffe27a', nose: null, arms: 'club' },
  brass:  { neck: null, skin: '#d9a441', hair: '#8a5f1c', cut: 'bald', beard: 'none', brow: 'flat', hat: 'cog', wear: 'plate', top: '#b98030', trim: '#6b4a1a', legs: '#8a5f1c', boots: '#6b4a1a', cuffs: '#6b4a1a', eyes: '#8ff0ff', nose: null, ears: 'bolt', arms: 'axe' },
};

const V = '#8b7bff', T = '#2fc4bc', G = '#eeb33f', C = '#f0604d';
/** Everyone with a name. */
export const WHO = {
  // Aurel
  Ash: { hair: '#5a3420', cut: 'messy' }, Pip: { hair: '#b5532a', cut: 'braids', brow: 'up', freckles: true, wear: 'dress', trim: '#fff4e0' },
  Maud: { skin: SKINS[1], hair: '#c9c6d2', cut: 'bun', brow: 'up', wear: 'apron', hat: 'bare', glasses: true }, Hob: { hair: '#8a5a34', cut: 'bald', beard: 'stubble', brow: 'up', wear: 'apron', hat: 'straw', top: '#6fae5c', trim: '#4a7f3c' },
  Dex: { skin: SKINS[2], hair: '#3a2a24', cut: 'short', beard: 'stubble', brow: 'cross', wear: 'mail', scar: true }, Thorne: { hair: '#9a9aa8', cut: 'short', beard: 'point', brow: 'cross', wear: 'plate', hat: 'plume', medal: true, cape: true },
  Moss: { skin: SKINS[3], hair: '#4a4458', cut: 'short', beard: 'point', brow: 'sad', wear: 'robe', hat: 'hood', glasses: true, top: '#7d9b63', trim: '#4f6a3e' }, Bea: { skin: SKINS[3], hair: '#23232e', cut: 'bun', brow: 'up', wear: 'coat', glasses: true },
  'Gate guard': { hair: '#b5532a', cut: 'short', beard: 'full', brow: 'cross', wear: 'mail' }, Gwen: { skin: SKINS[2], hair: '#c2502c', cut: 'pony', brow: 'cross', wear: 'apron', hat: 'bare', top: '#7a5a48', trim: '#4a3228', cuffs: '#4a3228' },
  Alder: { skin: SKINS[4], hair: '#23232e', cut: 'bald', beard: 'full', brow: 'flat', wear: 'plate' }, 'Sister Mallow': { skin: SKINS[1], hair: '#e6b85a', cut: 'long', brow: 'up', wear: 'robe', hat: 'hood', top: '#5fbfa6', trim: '#2f7f6c', neck: 'beads' },
  Fitch: { hair: '#7a4fd0', cut: 'long', beard: 'point', brow: 'up', wear: 'coat', hat: 'cap', top: '#ef8fbd', trim: '#b04f82', neck: 'scarf' }, 'Nan Tuppence': { skin: SKINS[1], hair: '#eeeaf2', cut: 'bun', brow: 'up', wear: 'dress', hat: 'bare', top: '#a7618f', trim: '#fff4e0', glasses: true, neck: 'scarf' },
  Orrin: { skin: SKINS[3], hair: '#d8d4e0', cut: 'long', beard: 'long', brow: 'sad', wear: 'robe', hat: 'hood', glasses: true, top: '#5b8fe6', trim: '#2f559e' }, 'Big Tam': { hair: '#c2502c', cut: 'bald', beard: 'full', brow: 'up', wear: 'apron', hat: 'bare', stout: 1.18, top: '#b98a5c', trim: '#fff4e0' },
  'Captain Wren': { skin: SKINS[2], hair: '#23232e', cut: 'pony', brow: 'cross', wear: 'plate', hat: 'plume', medal: true }, Osric: { hair: '#eeeaf2', cut: 'long', beard: 'full', brow: 'sad', wear: 'fur', hat: 'crown', cape: true, top: '#7a4fd0', trim: '#ffce4a', neck: 'medal' },
  Tully: { hair: '#e6b85a', cut: 'messy', brow: 'up', wear: 'mail', freckles: true }, Wren: { skin: SKINS[2], hair: '#23232e', cut: 'pony', brow: 'cross', wear: 'plate', hat: 'plume' }, Kit: { hair: '#5a3420', cut: 'messy', brow: 'cross', wear: 'tunic', hat: 'mask', top: '#6d788e', trim: '#3f4658' },
  // Veyra
  Lena: { skin: SKINS[3], hair: '#23232e', cut: 'pony', brow: 'up', wear: 'coat', hat: 'goggles' }, Juno: { skin: SKINS[4], hair: '#23232e', cut: 'long', brow: 'flat', wear: 'robe', hat: 'hood', neck: 'beads' }, Rook: { skin: SKINS[1], hair: '#eeeaf2', cut: 'long', brow: 'flat', wear: 'coat', hat: 'tricorn', cape: true, medal: true, neck: 'scarf' },
  'Town crier': { hair: '#5a3420', cut: 'long', beard: 'stubble', brow: 'up', wear: 'coat', hat: 'tricorn', stout: 1.12, neck: 'scarf' }, Prudence: { skin: SKINS[1], hair: '#b5532a', cut: 'bun', brow: 'flat', wear: 'dress', hat: 'bonnet', glasses: true, trim: '#ffffff' },
  Ben: { hair: '#c9c6d2', cut: 'long', brow: 'up', wear: 'coat', hat: 'bare', glasses: true, stout: 1.1, top: '#8d6a4b', trim: '#5d4330' }, Hettie: { skin: SKINS[2], hair: '#c2502c', cut: 'braids', brow: 'cross', wear: 'apron', hat: 'cap' }, Silas: { skin: SKINS[1], hair: '#23232e', cut: 'short', beard: 'point', brow: 'cross', wear: 'coat', hat: 'tricorn', top: '#4a4f6a', trim: '#2b2e44' },
  'Captain Nathaniel': { skin: SKINS[2], hair: '#c9c6d2', cut: 'short', beard: 'full', brow: 'cross', wear: 'coat', hat: 'tricorn', patch: true, medal: true, top: '#2f559e', trim: '#ffce4a' }, Kitty: { skin: SKINS[4], hair: '#23232e', cut: 'braids', brow: 'up', wear: 'tunic', hat: 'bare', freckles: true }, Gus: { hair: '#8a5a34', cut: 'bald', beard: 'stubble', brow: 'cross', wear: 'tunic', hat: 'bandana', stout: 1.12 },
  // Solhaven
  Quill: { skin: SKINS[3], hair: '#23232e', cut: 'short', beard: 'point', brow: 'up', wear: 'robe', hat: 'turban', neck: 'beads' }, Kheti: { skin: SKINS[4], hair: '#9a9aa8', cut: 'short', beard: 'point', brow: 'up', wear: 'kilt', hat: 'straw', top: '#fff4e0' }, Nebet: { skin: SKINS[3], hair: '#23232e', cut: 'bob', brow: 'cross', wear: 'apron', hat: 'band', cuffs: '#e0a93a' },
  Sena: { skin: SKINS[4], hair: '#23232e', cut: 'bob', brow: 'flat', wear: 'robe', hat: 'band', glasses: true, top: '#fff4e0', trim: '#3f7fd6' }, Amunet: { skin: SKINS[3], hair: '#23232e', cut: 'bob', brow: 'flat', wear: 'robe', hat: 'pharaoh', cape: true, neck: 'collar', cuffs: '#ffce4a', top: '#fff4e0', trim: '#ffce4a' }, 'Queen Amunet': null, Tia: { skin: SKINS[4], hair: '#23232e', cut: 'bun', brow: 'up', wear: 'kilt', hat: 'bare', top: '#3f7fd6' },
  Nub: { kind: 'goblin', tall: .86, top: '#8a6a3a', hat: 'mask', arms: null }, Sef: { skin: SKINS[3], hair: '#23232e', cut: 'short', beard: 'full', brow: 'cross', wear: 'tunic', hat: 'mask', top: '#a8462f', trim: '#5d2418' },
  // Cindral
  Tilly: { skin: SKINS[1], hair: '#c2502c', cut: 'bun', brow: 'up', wear: 'dress', hat: 'cap', top: '#f0dcb0', trim: '#c94f4f' }, Merrily: { skin: SKINS[3], hair: '#d8d4e0', cut: 'pony', brow: 'up', wear: 'coat', hat: 'goggles', top: '#d8a02f', trim: '#2f559e' },
  Skeg: { hair: '#c2502c', cut: 'messy', beard: 'full', brow: 'cross', wear: 'fur', hat: 'horns', cuffs: '#6b4630', top: '#7a5a3a', trim: '#b98a5c' }, 'Jarl Hilda': { skin: SKINS[1], hair: '#e6b85a', cut: 'braids', brow: 'cross', wear: 'fur', hat: 'horncrown', cape: true, neck: 'medal', cuffs: '#ffce4a' }, Runa: { hair: '#c2502c', cut: 'braids', brow: 'up', wear: 'fur', hat: 'fur' },
  Eyvind: { hair: '#eeeaf2', cut: 'long', beard: 'long', brow: 'sad', wear: 'robe', hat: 'hood', patch: true, top: '#8d5a4a', trim: '#5d3428' }, Bera: { skin: SKINS[2], hair: '#5a3420', cut: 'bun', brow: 'flat', wear: 'apron', hat: 'bare', stout: 1.2, cuffs: '#6b4630' }, Ulf: { hair: '#33363f', cut: 'mohawk', beard: 'full', brow: 'cross', wear: 'fur', hat: 'bare', cuffs: '#6b4630' },
  Mott: { kind: 'goblin', tall: .9, arms: null, skin: '#b0a94a', hair: '#23232e', cut: 'pony', hat: 'goggles', hatCol: '#6b432a', top: '#a8463a', trim: '#5d2a24', spots: '#d98a6a', neck: 'none' }, Vex: { skin: '#b7c98a', hair: '#7a4fd0', cut: 'long', brow: 'cross', ears: 'long', wear: 'robe', hat: 'wizard', top: '#7a3f62', trim: '#45233a' },
  // the people you end up fighting. Each lot goes together, and nobody in it looks like anybody else
  // Skeg's raiders
  Barnacle: { skin: SKINS[1], hair: '#7a8a8a', cut: 'bald', beard: 'long', brow: 'cross', wear: 'coat', hat: 'shell', hatCol: '#c9bfae', patch: true, stout: 1.24, top: '#3f6f7a', trim: '#c9bfae', legs: '#4a4458', neck: 'none', arms: 'mace' },
  Rope: { skin: SKINS[4], hair: '#23232e', cut: 'braids', brow: 'flat', wear: 'vest', hat: 'bandana', hatCol: '#c9503f', pat: 'coil', patCol: '#e0bf7a', top: '#efe0bd', trim: '#8a4a3a', legs: '#5a4a6a', stout: .86, neck: 'none', arms: 'hook' },
  // the toll: two of Grubb's sister's children
  Nibbin: { kind: 'goblin', tall: .72, skin: '#a9c94a', cut: 'none', hat: 'bucket', hatCol: '#a9743f', top: '#6d8a4a', trim: '#4a5f30', spots: '#a9c46a', neck: 'none', rings: false, arms: 'club' },
  Nobbin: { kind: 'goblin', tall: .72, skin: '#5fa88a', hair: '#e8a13a', cut: 'crest', top: '#8a5a94', trim: '#5d3a68', spots: '#c79ad0', neck: 'bone', brow: 'up', arms: 'hammer', armsLook: { head: 'pan' } },
  // the mountain
  'Little Thud': { kind: 'cave', tall: .74, hat: 'bone', beard: 'none', cut: 'messy', hair: '#5a3420', brow: 'up', freckles: true, top: '#e2773a', trim: '#8a3f1c', spots: '#7a2f14' },
  // the garden machines
  'The Gardener': { kind: 'brass', hat: 'straw', pat: 'leaf', patCol: '#6f9a3c', cuffs: '#5f7f3a' }, Trowel: { kind: 'brass', tall: .74, skin: '#c98a5a', top: '#a8623a', trim: '#5d3420', hat: 'pot', hatCol: '#c96a42', wear: 'apron', arms: 'trowel' }, Shears: { kind: 'brass', tall: .8, skin: '#b9c4c0', top: '#5f8f78', trim: '#2f5a48', legs: '#7d8a86', boots: '#4a5a54', hat: 'leaves', hatCol: '#5f9e45', wear: 'vest', eyes: '#ffb84a', stout: .8, arms: 'shears' },
  // the bottom field: a gang who take their names from whatever they were sitting on
  Wall: { skin: SKINS[1], hair: '#5a3420', cut: 'short', beard: 'full', brow: 'cross', wear: 'tunic', hat: 'bare', pat: 'bricks', patCol: '#7d5a4e', top: '#c98a72', trim: '#8a5a4a', stout: 1.34, neck: 'none', arms: 'club' }, 'Other Wall': { skin: SKINS[1], hair: '#5a3420', cut: 'short', beard: 'stubble', brow: 'sad', wear: 'tunic', hat: 'cap', hatCol: '#8f8a9c', pat: 'bricks', patCol: '#6a6678', top: '#b9b4c4', trim: '#77728a', stout: 1.34, neck: 'none' },
  Fence: { skin: SKINS[0], hair: '#e6b85a', cut: 'pony', brow: 'cross', wear: 'tunic', hat: 'posts', hatCol: '#f3ead6', pat: 'bars', patCol: '#c9b48c', top: '#f3ead6', trim: '#a9906a', legs: '#6f8a4a', stout: .9, neck: 'none', arms: 'spear' }, Gate: { skin: SKINS[3], hair: '#23232e', cut: 'short', beard: 'stubble', brow: 'flat', wear: 'vest', hat: 'helm', hatCol: '#8a93a5', pat: 'bars', patCol: '#6b4326', top: '#a9743f', trim: '#7a4f2a', belt: '#aab6c6', neck: 'none', arms: 'hook' },
  Hedge: { skin: SKINS[2], hair: '#4a6a2c', cut: 'curls', beard: 'full', brow: 'sad', wear: 'robe', hat: 'leaves', hatCol: '#6f9a3c', pat: 'leaf', patCol: '#5a8a3a', top: '#4f7a34', trim: '#35551f', stout: 1.2, neck: 'none', arms: 'axe' }, Stile: { skin: SKINS[0], hair: '#b5532a', cut: 'braid', brow: 'up', freckles: true, wear: 'apron', hat: 'cap', hatCol: '#c9973f', top: '#5b7fa8', trim: '#c9973f', tall: 1.16, stout: .8, neck: 'scarf', scarf: '#c9973f' },
  Ditch: { skin: SKINS[1], hair: '#6b4a34', cut: 'messy', brow: 'up', wear: 'tunic', hat: 'bucket', hatCol: '#7d7480', pat: 'mud', patCol: '#6b4a30', top: '#8fa3b8', trim: '#5a6a80', legs: '#6b4a30', boots: '#4a3220', tall: .88, neck: 'none', arms: 'club' },
  // three ordinary fishermen, and the rest of the boat
  Hook: { skin: SKINS[2], hair: '#23232e', cut: 'long', beard: 'point', brow: 'cross', wear: 'coat', hat: 'bobble', hatCol: '#c9503f', top: '#e0b23a', trim: '#8a6a1c', legs: '#3f4a5a', scar: true, neck: 'none', arms: 'hook' }, Line: { skin: SKINS[1], hair: '#eeeaf2', cut: 'bald', beard: 'stubble', brow: 'flat', wear: 'vest', hat: 'tackle', hatCol: '#8a9a5a', pat: 'stripe', patCol: '#3f5f8a', top: '#f3ead6', trim: '#6b7a44', legs: '#6b7a44', stout: .8, tall: 1.1, neck: 'none', arms: 'rod' },
  Sinker: { skin: SKINS[3], hair: '#23232e', cut: 'none', brow: 'cross', wear: 'robe', hat: 'diver', hatCol: '#c08a3a', top: '#6a8a92', trim: '#c08a3a', stout: 1.24, neck: 'none', arms: 'staff', armsLook: { head: 'orb', gem: '#5a6a7a', wood: '#6b4a34' } }, Bait: { skin: '#e8a0a0', hair: '#c2607a', cut: 'crest', brow: 'up', wear: 'tunic', hat: 'bare', pat: 'stripe', patCol: '#c2607a', top: '#f0b0b0', trim: '#a8465f', legs: '#c2607a', tall: .78, stout: .84, neck: 'none', lids: 'wide' },
  Net: { skin: SKINS[4], hair: '#5a3420', cut: 'curls', brow: 'cross', wear: 'dress', hat: 'bandana', hatCol: '#2f7f7a', pat: 'net', patCol: '#efe0bd', top: '#2f7f7a', trim: '#efe0bd', stout: 1.1, neck: 'none', arms: 'spear' }, Cod: { skin: SKINS[0], hair: '#8a5a34', cut: 'short', brow: 'sad', wear: 'coat', hat: 'fish', hatCol: '#6f9ab0', top: '#4a6f8a', trim: '#c9dbe2', legs: '#5a5470', neck: 'scarf', scarf: '#c9dbe2' },
  'The Doorman': { kind: 'stone' }, Grubb: { kind: 'goblin', medal: true }, Thud: { kind: 'cave' }, Torvald: { kind: 'viking' },
};
WHO['King Osric'] = WHO.Osric; WHO['General Thorne'] = WHO.Thorne; WHO['Queen Amunet'] = WHO.Amunet;

// What people in each nation tend to look like, for inventing more of them.
const LOCAL = {
  vanguard:  { skins: [0, 1, 2, 3], hats: ['bare', 'bare', 'cap', 'cap', 'straw', 'hood'], wear: ['tunic', 'tunic', 'apron', 'dress', 'coat'], tops: ['#8b7bff', '#6fae5c', '#b98a5c', '#5b8fe6', '#c96a5a'], trims: ['#5546d6', '#4a7f3c', '#6b4630', '#fff4e0'], brows: ['up', 'flat', 'sad'], helm: 'helm' },
  tide:      { skins: [0, 1, 2, 3, 4], hats: ['tricorn', 'tricorn', 'bonnet', 'bare', 'cap', 'bandana'], wear: ['coat', 'coat', 'dress', 'apron', 'tunic'], tops: ['#2fc4bc', '#5b8fe6', '#c94f4f', '#4a5a8a', '#e8d9b8'], trims: ['#ffffff', '#12857f', '#ffce4a'], brows: ['up', 'flat', 'cross'], helm: 'tricorn' },
  sunforge:  { skins: [2, 3, 4], hats: ['band', 'turban', 'nemes', 'bare', 'hood'], wear: ['kilt', 'robe', 'robe', 'kilt'], tops: ['#fff4e0', '#eeb33f', '#3f7fd6', '#c9503f', '#2fa89c'], trims: ['#ffce4a', '#3f7fd6', '#a8740f'], brows: ['flat', 'up'], cuts: ['bob', 'short', 'bald', 'bun'], helm: 'nemes' },
  ember:     { skins: [0, 1, 2], hats: ['horns', 'horns', 'fur', 'bare', 'hood'], wear: ['fur', 'fur', 'tunic', 'apron'], tops: ['#6b4630', '#8a3f30', '#5d6a4a', '#7a5a3a'], trims: ['#c9764a', '#e8dcc4', '#4d3222'], brows: ['cross', 'cross', 'up'], cuts: ['messy', 'braids', 'long', 'mohawk'], beard: .6, helm: 'horns' },
};
/** Makes up a person: the same number always gives the same one. mask: covers the face, for bandits. */
export function invent(seed, nation = 'vanguard', o = {}) {
  const R = rand(seed * 7919 + 13), L = LOCAL[nation] ?? LOCAL.vanguard, pick = (l) => l[Math.floor(R() * l.length)]; R(); R();
  if (o.odd !== false && R() < .12) return { kind: { tide: 'goblin', ember: 'troll', sunforge: 'mummy', vanguard: 'goblin' }[nation], tall: .82 + R() * .1, arms: null, hat: R() < .5 && nation !== 'sunforge' ? 'cap' : undefined };
  const wear = pick(L.wear), lady = wear === 'dress' || R() < .4, cut = lady ? pick(['long', 'bun', 'braids', 'bob', 'pony']) : pick(L.cuts ?? ['short', 'messy', 'bald', 'short', 'long']), old = R() < .22;
  return { skin: SKINS[pick(L.skins)], hair: old ? '#d8d4e0' : pick(nation === 'sunforge' ? ['#23232e', '#3a2a24'] : HAIRS.slice(0, 5)), cut, beard: lady ? 'none' : R() < (L.beard ?? .4) ? pick(['full', 'full', 'point', 'stubble', 'long']) : 'none', brow: pick(L.brows), hat: pick(L.hats), wear, top: pick(L.tops), trim: pick(L.trims), glasses: R() < .12, freckles: R() < .15, neck: R() < .3 ? pick(['scarf', 'beads']) : null, stout: R() < .25 ? 1.14 : 1, tall: .92 + R() * .14, ...o };
}

const PLAIN = { skin: SKINS[0], hair: HAIRS[0], cut: 'short', beard: 'none', brow: 'flat', wear: 'tunic', boots: '#5d4330', neck: 'scarf' };
/** The whole recipe for one figure: its name's look, its kind's look, then whatever was asked for. */
export function recipe(o) {
  const me = WHO[o.who], kind = KINDS[o.giant ?? me?.kind ?? o.look?.kind], set = Object.fromEntries(Object.entries({ ...me, ...o.look }).filter(([, v]) => v !== undefined)), f = { color: o.color, dark: o.dark };
  const r = { ...PLAIN, top: f.color, trim: f.dark, legs: '#6a6480', ...kind, ...set, kind: o.giant ?? me?.kind ?? o.look?.kind };
  // the hat somebody was given in the story, unless their own look says otherwise
  if (!set.hat && !kind) r.hat = o.hat === 'helm' ? (LOCAL[o.nation]?.helm ?? 'helm') : o.hat === 'none' ? 'band' : o.hat ?? 'band';
  r.team = f.color; r.cape = o.cape ?? r.cape; if (r.hat === 'own') r.hat = 'bare';
  const F = FITS[r.outfit]; if (F) { r.fit = F; if (set.hat === 'own') { r.hat = F.hat ?? 'bare'; r.hatCol = F.hatCol; } if (r.neck === 'scarf') r.neck = 'none'; if (r.cape) r.fit = { cape: r.team, ...F }; } return r;
}

/* ---------- from a recipe to the parts folk.js draws ---------- */
const HAIR = { short: 'crop', messy: 'gust', long: 'mane', pony: 'pony', bun: 'bun', braids: 'tails', braid: 'braid', bob: 'bob', curls: 'curls', mohawk: 'crest', fringe: 'bald', bald: 'none' }, BEARD = { stubble: 'tache', point: 'point', full: 'full', long: 'long' }, HAT = { nemes: 'linen', wizard: 'point' }, WEAR = { fur: 'tunic', mail: 'tunic', wraps: 'tunic' };
const HEAD = ['pebble', 'acorn', 'loaf', 'turnip', 'moon', 'bean'], IRIS = ['#5a3420', '#3f7fd6', '#3f9a5a', '#c98a2a', '#3fa7b8', '#6a7a8a'], METAL = '#c3cedc';
const hatCol = (r) => ({ helm: METAL, plume: METAL, horns: '#8a93a5', horncrown: '#8a93a5', straw: '#e8c86a', goggles: '#6b432a', nemes: '#fff4e0', pharaoh: '#fff4e0', band: r.team, tricorn: '#4a3a44', bandana: r.team, fur: r.top, bonnet: r.trim === '#ffffff' ? r.top : r.trim, mask: '#3a3148' })[r.hat] ?? r.top;
/** key: anything that belongs to this person, so their face is always the same one. */
export function folk(r, key = '', armor = 0) {
  const parts = clothed(r, key, armor); if (r.fit) { for (const k of COVERS) if (k !== 'pads') parts[k] = r.fit[k]; parts.pads = r.fit.pads ?? (armor ? parts.pads : undefined); parts.build = (r.stout ?? 1) * (r.fit.wear === 'plate' ? 1.1 : 1); } return parts;
}
function clothed(r, key, armor) {
  let n = 7; for (const c of `${key}${r.skin}${r.cut}${r.iris ?? ''}`) n = (n * 31 + c.charCodeAt(0)) % 9973; const beast = !!r.kind, metal = armor > 1 ? '#ffce6a' : METAL, plate = r.wear === 'plate';
  return { head: r.head ?? (beast ? 'turnip' : HEAD[n % 6]), hair: HAIR[r.cut] ?? r.cut, hat: ['bare', 'none'].includes(r.hat) ? null : HAT[r.hat] ?? r.hat, hatCol: r.hatCol ?? hatCol(r), skin: r.skin, hairCol: r.hair, iris: r.iris ?? IRIS[(n >> 3) % 6], eyes: r.eyes, lids: r.lids, nose: r.nose ?? undefined, ears: r.ears, rings: r.rings, tusks: r.tusks, spots: r.spots,
    wear: WEAR[r.wear] ?? r.wear, top: r.wear === 'mail' ? METAL : plate ? r.kind ? r.top : r.team : r.top, sleeve: r.wear === 'mail' ? r.team : plate ? metal : r.sleeve, trim: plate ? (r.kind ? r.trim : metal) : r.wear === 'apron' ? '#f6ead0' : r.wear === 'fur' ? '#e8dcc4' : r.trim, legs: r.legs ?? r.skin, boots: r.boots ?? r.skin, belt: ['dress', 'robe', 'kilt', 'hide', 'wraps'].includes(r.wear) ? r.belt : r.belt ?? '#6b4630', fur: r.wear === 'fur' ? r.furCol ?? '#e8dcc4' : r.furCol,
    pads: r.pads ?? (plate || armor ? metal : undefined), pat: r.pat ?? { mail: 'dots', wraps: 'stripe' }[r.wear], patCol: r.patCol ?? (r.wear === 'mail' ? '#93a0b4' : r.trim), beard: BEARD[r.beard], scarf: r.scarf ?? (r.neck === 'scarf' ? r.team : undefined), neck: r.neck === 'scarf' || r.neck === 'none' ? null : r.neck, collar: r.collar, badge: r.badge ?? r.medal, cape: r.cape ? (typeof r.cape === 'string' ? r.cape : r.team) : undefined,
    build: (r.stout ?? 1) * (beast ? 1.5 : plate ? 1.1 : 1), headW: beast ? 1.12 : 1, headH: beast ? 1.06 : 1, small: beast ? 1.06 : 1, glasses: r.glasses, freckles: r.freckles, scar: r.scar, patch: r.patch, flower: r.flower, age: ['#eeeaf2', '#d8d4e0', '#c9c6d2'].includes(r.hair), mood: { up: 1, flat: .3, cross: -.2, sad: -.5 }[r.brow] ?? .5, frown: { cross: .55, sad: -.8 }[r.brow] ?? 0, blush: r.brow === 'cross' ? 0 : 1, team: r.team, own: r.arms ?? null, ownLook: r.armsLook };
}
