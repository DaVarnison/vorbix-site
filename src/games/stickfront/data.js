// Everything you'd want to tweak or add to lives in this file:
// fighters, sides, captain weapons, upgrades and maps.
// Distances are in world units (the battlefield is 1600 wide), times in seconds.

export const WORLD_W = 1600;

/** Order matters: it's the order of the buttons and the 1–6 keys. */
export const UNITS = {
  miner:  { name: 'Miner',    about: 'Digs gold. No weapon.',            cost: 75,  time: 3,  hp: 45,  speed: 58, pop: 1, dmg: 0,  range: 0,   cd: 1 },
  blade:  { name: 'Blade',    about: 'Fast and cheap swordfighter.',     cost: 100, time: 3,  hp: 75,  speed: 78, pop: 1, dmg: 14, range: 28,  cd: 0.8 },
  guard:  { name: 'Guard',    about: 'Spear and shield. Halves arrows.', cost: 180, time: 5,  hp: 180, speed: 52, pop: 2, dmg: 16, range: 46,  cd: 1.1, shield: 0.5 },
  archer: { name: 'Archer',   about: 'Long range, very fragile.',        cost: 160, time: 5,  hp: 45,  speed: 60, pop: 1, dmg: 15, range: 300, cd: 1.7, shot: 'arrow' },
  bomber: { name: 'Bomber',   about: 'Bombs that hit whole groups.',     cost: 240, time: 7,  hp: 60,  speed: 52, pop: 2, dmg: 28, range: 230, cd: 2.9, shot: 'bomb', splash: 55 },
  crusher:{ name: 'Crusher',  about: 'Huge hammer, slow, very tough.',   cost: 350, time: 10, hp: 430, speed: 36, pop: 3, dmg: 46, range: 42,  cd: 2.0, splash: 40 },
};

/** The captain is the fighter you steer yourself. */
export const CAPTAIN = { hp: 280, speed: 105, respawn: 15 };
export const WEAPONS = {
  sword:  { name: 'Sword',  about: 'Quick slashes', dmg: 24, range: 36,  cd: 0.5 },
  spear:  { name: 'Spear',  about: 'Long reach',    dmg: 30, range: 58,  cd: 0.85 },
  bow:    { name: 'Bow',    about: 'Safe distance', dmg: 18, range: 260, cd: 1.0, shot: 'arrow' },
  hammer: { name: 'Hammer', about: 'Hits a crowd',  dmg: 34, range: 40,  cd: 1.25, splash: 42 },
};

/** Sides. Each multiplies one thing: hp, dmg, speed or gold. */
export const FACTIONS = {
  vanguard: { name: 'Vanguard', perk: '+14% health', color: '#8b7bff', dark: '#5546d6', hp: 1.14 },
  tide:     { name: 'Tide',     perk: '+16% speed',  color: '#2fc4bc', dark: '#12857f', speed: 1.16 },
  sunforge: { name: 'Sunforge', perk: '+10% mining', color: '#eeb33f', dark: '#a8740f', gold: 1.1 },
  ember:    { name: 'Ember',    perk: '+12% damage', color: '#f0604d', dark: '#ab2f20', dmg: 1.12 },
};

export const UPGRADES = {
  dmg:  { name: 'Weapons', about: '+15% damage', costs: [250, 450, 700], step: 0.15 },
  hp:   { name: 'Armor',   about: '+15% toughness', costs: [250, 450, 700], step: 0.15 },
  gold: { name: 'Picks',   about: '+20% mining', costs: [200, 350, 550], step: 0.2 },
};

/** Maps. `speed`, `gold` and `flag` change the rules; `look` picks the scenery in render.js. */
export const MAPS = {
  hollow: { name: 'Green Hollow',  about: 'Open ground, no surprises.', look: 'hills' },
  frost:  { name: 'Frostpass',     about: 'Deep snow: everyone is slower.', look: 'snow', speed: 0.8 },
  canyon: { name: 'Dust Canyon',   about: 'Rich mines: 30% more gold per trip.', look: 'canyon', gold: 1.3 },
  neon:   { name: 'Neon District', about: 'The middle flag pays double.', look: 'neon', flag: 2 },
};

export const STANCES = ['retreat', 'defend', 'attack'];

export const RULES = {
  startGold: 300, startMiners: 2, income: 4, maxPop: 26, maxMiners: 8, maxQueue: 5,
  keepHp: 2400, keepDmg: 13, keepRange: 290, keepCd: 0.9,
  load: 25, digTime: 2.2,
  flagIncome: 5, flagRadius: 95, flagTime: 4,
  suddenDeath: 480, // after this, keeps stop shooting and take double damage
  timeLimit: 900,   // after this, the healthier keep wins
};
