// Weapons, sides and maps: tweak or add to the game here. (The story is in story.js.)
// The battlefield is 1600 × 720 units, y grows downward, times are in seconds.

export const WORLD_W = 1600;
export const WORLD_H = 720;

/** Order matters: it's the order of the buttons and the 1–5 keys. ammo -1 = unlimited. */
export const WEAPONS = {
  rifle:   { name: 'Rifle',    about: 'Long, straight shot', ammo: -1, dmg: 24, range: 1500, knock: 150 },
  shotgun: { name: 'Shotgun',  about: 'Close up, big shove', ammo: 3,  dmg: 9,  range: 270,  knock: 125, pellets: 5 },
  grenade: { name: 'Grenade',  about: 'Hold to throw. Bounces', ammo: 4, dmg: 46, radius: 100, knock: 440, charge: true, speed: [240, 640], drop: 1, fuse: 2.4 },
  rocket:  { name: 'Rocket',   about: 'Hold for power. Bursts on contact', ammo: 2, dmg: 54, radius: 84, knock: 410, charge: true, speed: [320, 800], drop: 0.55 },
  kick:    { name: 'Kick',     about: 'Boot them off a ledge', ammo: -1, dmg: 14, range: 50, knock: 235 },
};

/** Sides. Each has one perk. */
export const FACTIONS = {
  vanguard: { name: 'Vanguard', perk: '+15% health',  color: '#8b7bff', dark: '#5546d6', hp: 1.15 },
  tide:     { name: 'Tide',     perk: 'Walks 30% further', color: '#2fc4bc', dark: '#12857f', walk: 1.3 },
  sunforge: { name: 'Sunforge', perk: '1 extra grenade', color: '#eeb33f', dark: '#a8740f', extra: { grenade: 1 } },
  ember:    { name: 'Ember',    perk: '+18% damage',  color: '#f0604d', dark: '#ab2f20', dmg: 1.18 },
};

export const NAMES = [['Ash', 'Dex', 'Moss', 'Bea', 'Pip'], ['Juno', 'Bram', 'Odell', 'Sable', 'Finch']];

/**
 * Maps. `half` is the left side as [x, y, width, height] blocks and gets mirrored; `mid`
 * sits in the middle. `spots` are starting x positions for the left team, also mirrored.
 * A jump clears about 75 up, or 100 across, but not both: keep steps up over a gap under 35.
 */
export const MAPS = {
  hollow: { name: 'Green Hollow', about: 'Grassy islands over deep water.', look: 'hills',
    half: [[40, 520, 330, 210], [170, 452, 150, 20], [430, 575, 230, 160], [500, 500, 100, 20]], mid: [[740, 555, 120, 175]], spots: [250, 100, 340, 460, 625] },
  frost: { name: 'Frostpass', about: 'Ice everywhere: hits send you sliding.', look: 'snow', ice: true,
    half: [[50, 560, 430, 170], [50, 492, 130, 80], [560, 535, 140, 20], [390, 414, 120, 20]], mid: [[715, 560, 170, 170]], spots: [300, 110, 430, 230, 620] },
  canyon: { name: 'Dust Canyon', about: 'High cliffs and a very long drop.', look: 'canyon',
    half: [[30, 420, 250, 310], [280, 488, 140, 242], [480, 556, 110, 174]], mid: [[655, 528, 290, 202], [740, 458, 120, 20]], spots: [220, 90, 350, 530, 160] },
  neon: { name: 'Neon District', about: 'Rooftops with low gravity.', look: 'neon', gravity: 0.7,
    half: [[40, 540, 260, 190], [350, 470, 170, 260], [580, 560, 100, 170]], mid: [[740, 515, 120, 215]], spots: [240, 100, 430, 390, 630] },
  bridge: { name: 'The Bridge', about: 'What is left of it.', look: 'dusk', story: true,
    half: [[-60, 500, 440, 230], [440, 500, 90, 20], [590, 500, 80, 20]], mid: [[735, 500, 130, 230]], spots: [120, 60, 200, 260, 320] },
};

export const RULES = {
  hp: 100, turnTime: 30, walk: 330, jumpCost: 40, speed: 130, jump: 390, gravity: 1000,
  crateEvery: 3, medkit: 35, floodFrom: 26, floodStep: 18, water: 690,
};

export const buildMap = (key) => {
  const m = MAPS[key], flip = ([x, y, w, h]) => [WORLD_W - x - w, y, w, h];
  return [...m.half, ...m.mid, ...m.half.map(flip)];
};
