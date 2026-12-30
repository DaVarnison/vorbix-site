// Weapons, sides and maps: tweak or add to the game here. (The story is in story.js.)
// The battlefield is 1600 × 720 units, y grows downward, the cloud sea is at 690, times are in seconds.

export const WORLD_W = 1600;
export const WORLD_H = 720;

/** Order matters: it's the order of the buttons and the 1–5 keys. ammo -1 = unlimited. */
export const WEAPONS = {
  rifle:   { name: 'Longbolt', about: 'Long, straight shot', ammo: -1, dmg: 24, range: 1500, knock: 150 },
  shotgun: { name: 'Scatterbow', about: 'Close up, big shove', ammo: 3,  dmg: 9,  range: 270,  knock: 125, pellets: 5 },
  grenade: { name: 'Storm bomb', about: 'Hold to throw. Bounces', ammo: 4, dmg: 46, radius: 100, knock: 440, charge: true, speed: [240, 640], drop: 1, fuse: 2.4 },
  rocket:  { name: 'Skyrocket', about: 'Hold for power. Bursts on contact', ammo: 2, dmg: 54, radius: 84, knock: 410, charge: true, speed: [320, 800], drop: 0.55 },
  kick:    { name: 'Kick',     about: 'Boot them off a ledge', ammo: -1, dmg: 14, range: 50, knock: 235 },
};

/**
 * A mage's spells. They use mana (see MANA) instead of ammo. `free` spells don't end the turn.
 * lob: thrown like a bomb. ray: a straight shot. strike: hold to choose how far away it lands.
 */
export const SPELLS = {
  fireball: { name: 'Fireball', about: 'Hold to throw. Leaves the ground burning', cost: 3, charge: true, dmg: 34, radius: 82, knock: 300, speed: [300, 760], drop: .5, burn: true },
  frost:    { name: 'Frost',    about: 'Freezes: they can barely walk next turn', cost: 2, dmg: 17, range: 900, knock: 60, chill: true },
  strike:   { name: 'Lightning', about: 'Hold for distance. Falls from the sky', cost: 4, charge: true, dmg: 38, radius: 58, knock: 260, reach: [70, 760], strike: true },
  gust:     { name: 'Gust',     about: 'A huge shove, close up', cost: 1, dmg: 5, range: 220, knock: 520 },
  wall:     { name: 'Raise stone', about: 'A wall to hide behind. You still get to attack', cost: 2, free: true },
  blink:    { name: 'Blink',    about: 'Jump through the air, right through walls. You still get to attack', cost: 2, range: 170, free: true },
};
export const MANA = { max: 6, start: 5, turn: 2 };
/** Everything that can be in a fighter's hands. */
export const ARMS = { ...WEAPONS, ...SPELLS };

/** The nations. Each has one perk. */
export const FACTIONS = {
  vanguard: { name: 'Aurel',     title: 'The Kingdom of Aurel', about: 'Castles, meadows and a very old crown.', perk: '+15% health',  color: '#8b7bff', dark: '#5546d6', hp: 1.15 },
  tide:     { name: 'Veyra',     title: 'The Free Nation of Veyra', about: 'White terraces and windmills across the cloud sea.', perk: 'Walks 30% further', color: '#2fc4bc', dark: '#12857f', walk: 1.3 },
  sunforge: { name: 'Solhaven',  title: 'The Solhaven Foundries', about: 'Golden domes. Everything is for sale.', perk: '1 extra storm bomb', color: '#eeb33f', dark: '#a8740f', extra: { grenade: 1 } },
  ember:    { name: 'Cindral',   title: 'The Clans of Cindral', about: 'Raiders who live on a smoking mountain.', perk: '+18% damage',  color: '#f0604d', dark: '#ab2f20', dmg: 1.18 },
};

/** What Ash can become. ammo is added to the squad's; dmg multiplies one weapon's damage; kit replaces the usual weapons. */
export const CLASSES = {
  ranger:  { name: 'Ranger',     weapon: 'rifle',   about: 'Patient. Sees a long way.', perks: ['Longbolts hit 35% harder', 'Longbolts shove 50% further'], dmg: { rifle: 1.35 }, knock: { rifle: 1.5 } },
  runner:  { name: 'Skirmisher', weapon: 'shotgun', about: 'Fast, close, gone again.', perks: ['4 extra Scatterbow shots', 'Walks 35% further, jumps higher'], ammo: { shotgun: 4 }, dmg: { shotgun: 1.15 }, walk: 1.35, jump: 1.12 },
  storm:   { name: 'Stormhand',  weapon: 'grenade', about: 'Throws weather at people.', perks: ['3 extra storm bombs', 'Storm bombs hit 15% harder'], ammo: { grenade: 3 }, dmg: { grenade: 1.15 } },
  breaker: { name: 'Skybreaker', weapon: 'rocket',  about: 'Hard to move. Loud.', perks: ['2 extra skyrockets', '+30% health'], ammo: { rocket: 2 }, hp: 1.3 },
  mage:    { name: 'Mage',       weapon: 'fireball', about: 'Asks the skystone nicely.', perks: ['6 spells, powered by mana', '15% less health'], kit: Object.keys(SPELLS), hp: .85 },
};

/** Fighters only the story has. A brute hits like a door and throws bombs, but has no bow. */
export const BOSSES = { brute: { name: 'Brute', weapon: 'grenade', kit: ['kick', 'grenade'], brute: true, ammo: { grenade: 4 }, dmg: { kick: 1.6 }, knock: { kick: 1.3 } } };

export const NAMES = [['Ash', 'Dex', 'Moss', 'Bea', 'Pip'], ['Juno', 'Bram', 'Odell', 'Sable', 'Finch']];

/**
 * Maps. `half` is the left side as [x, y, width, height] islands and gets mirrored; `mid`
 * sits in the middle. Anything 100 or taller becomes an island that narrows underneath.
 * `spots` are starting x positions for the left team, also mirrored.
 * A fifth value says what a thin platform looks like: 'bridge' (ropes and planks) or 'pier' (on posts).
 * `pools` are [x, y, width, kind] on top of an island, also mirrored. Water is waded through, slowly;
 * 'ice' and 'lava' are only for looks.
 * A jump clears about 80 up, or 115 across, but not both: keep steps up over a gap under 35.
 */
export const MAPS = {
  hollow: { name: 'Crown Meadows', about: 'Quiet islands on the edge of Aurel.', look: 'meadow',
    half: [[40, 520, 330, 210], [170, 452, 150, 20], [430, 575, 230, 160], [500, 500, 100, 20]], mid: [[740, 555, 120, 175], [660, 575, 80, 14, 'bridge'], [860, 575, 80, 14, 'bridge']], pools: [[108, 520, 104]], spots: [250, 90, 340, 460, 625] },
  lake: { name: 'Mirrormere', about: 'A big lake, a small island, and two old rope bridges.', look: 'meadow',
    half: [[40, 540, 520, 190], [215, 470, 190, 16, 'pier'], [560, 540, 150, 14, 'bridge']], mid: [[710, 526, 180, 200], [755, 456, 90, 18]], pools: [[170, 540, 280]], spots: [490, 110, 310, 625, 250] },
  falls: { name: 'Three Bridges', about: 'Veyran terraces and waterfalls. Watch your step.', look: 'terrace',
    half: [[30, 470, 270, 260], [70, 400, 100, 20], [300, 470, 160, 14, 'bridge'], [460, 470, 110, 260], [600, 498, 60, 20]], mid: [[690, 520, 220, 210], [755, 450, 90, 16, 'pier']], pools: [[160, 470, 116], [735, 520, 130, 'water', 1]], spots: [80, 490, 380, 285, 130] },
  frost: { name: 'Frostpeak', about: 'Ice everywhere: hits send you sliding.', look: 'snow', ice: true,
    half: [[50, 560, 430, 170], [50, 492, 130, 80], [560, 535, 140, 20], [390, 414, 120, 20]], mid: [[715, 560, 170, 170]], pools: [[200, 560, 250, 'ice']], spots: [300, 110, 430, 230, 620] },
  canyon: { name: 'Cinder Steps', about: 'Cindral cliffs and a very long drop.', look: 'ember',
    half: [[30, 420, 250, 310], [280, 488, 140, 242], [480, 556, 110, 174]], mid: [[655, 528, 290, 202], [740, 458, 120, 20]], pools: [[70, 420, 150, 'lava'], [735, 528, 130, 'lava', 1]], spots: [220, 90, 350, 530, 160] },
  neon: { name: 'Lantern Rows', about: 'Solhaven after dark. Low gravity.', look: 'lantern', gravity: 0.7,
    half: [[40, 540, 260, 190], [350, 470, 170, 260], [580, 560, 100, 170]], mid: [[740, 515, 120, 215]], spots: [240, 100, 430, 390, 630] },
  bridge: { name: 'The Chain', about: 'What is left of it.', look: 'chain', story: true,
    half: [[-60, 500, 440, 230], [440, 500, 90, 20], [590, 500, 80, 20]], mid: [[735, 500, 130, 230]], spots: [120, 60, 200, 260, 320] },
};

export const RULES = {
  hp: 100, turnTime: 30, walk: 360, speed: 150, sprint: 1.55, jump: 402, hang: .34, wade: .55, gravity: 1000,
  crateEvery: 3, medkit: 35, floodFrom: 26, floodStep: 18, water: 690,
};

const mirror = ([x, y, w, ...o]) => [WORLD_W - x - w, y, w, ...o];
const whole = (key) => { const m = MAPS[key]; return [...m.half, ...m.mid, ...m.half.map(mirror)]; };
/** Every pool of a map as [x, y, width, kind]. A fifth value of 1 means it's in the middle, so there is only one. */
export const poolsOf = (key) => (MAPS[key].pools ?? []).flatMap((p) => (p[4] ? [p] : [p, mirror(p)]));
/** The islands and platforms as they look, before pools are cut out of them. */
export const islesOf = (key) => whole(key);
/** A pool is a dip in the ground, with a shallow step at each side: 28 deep in the middle. */
const SHORE = 24, STEP = 14;
const dig = (b, pools) => {
  const p = pools.find((q) => (q[3] ?? 'water') === 'water' && q[1] === b[1] && q[0] >= b[0] && q[0] + q[2] <= b[0] + b[2]);
  if (!p) return [b];
  const [x, y, w, h] = b, [a, , c] = p, part = (l, r, down) => [l, y + down, r - l, h - down];
  return [part(x, a, 0), part(a, a + SHORE, STEP), part(a + SHORE, a + c - SHORE, STEP * 2), part(a + c - SHORE, a + c, STEP), part(a + c, x + w, 0)].filter((q) => q[2] > 0);
};
/** Solid blocks of a map: every island first, then the narrower rock hanging under each one. */
export const buildMap = (key) => {
  const tops = whole(key), pools = poolsOf(key);
  return [...tops.flatMap(([x, y, w, h]) => dig([x, y, w, h >= 100 ? 75 : h], pools)),
    ...tops.filter((b) => b[3] >= 100).flatMap(([x, y, w]) => [[x + w * 0.14, y + 75, w * 0.72, 60], [x + w * 0.3, y + 135, w * 0.4, 55]])];
};
