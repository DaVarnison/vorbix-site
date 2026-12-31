// The blows. What a run of attacks looks like depends on what's in your hand, and there are a few you can do with anything.
/**
 * A blow: { how, dmg, pace, push, lift, reach, arc }. how is a move in world/folk.js. dmg and pace are times whatever the weapon does.
 *   round: hits behind you too    quake: shakes the ground that far    burst: goes off all round    back: hop away, and let go of three
 *   bowl: whoever it sends flying knocks over whoever they land on     arc: the shape of the swipe: side (round in front of you, near to far), back (far to near), up, poke, round, over or low
 */
export const RUNS = {
  sword: { name: 'One, two, up', about: 'Three blows. The last throws them in the air', steps: [{ how: 'swing', arc: 'side' }, { how: 'backhand', arc: 'back' }, { how: 'finish', arc: 'up', dmg: 1.5, push: 90, lift: 330 }] },
  quick: { name: 'Five quick ones', about: 'Five blows, very fast. The last is the one that hurts', steps: [{ how: 'swing', arc: 'side', pace: .9 }, { how: 'backhand', arc: 'back', pace: .9 }, { how: 'swing', arc: 'side', pace: .85 }, { how: 'spin', arc: 'round', round: 1, pace: .95 }, { how: 'finish', arc: 'up', dmg: 2.2, push: 120, lift: 330, bowl: 1 }] },
  heavy: { name: 'Two big ones', about: 'Two slow blows. The second shakes the ground, and everybody near it goes up', steps: [{ how: 'haul', arc: 'side', dmg: 1.05, push: 70 }, { how: 'slam', arc: 'over', dmg: 1.6, push: 90, lift: 320, quake: 82, pace: 1.1 }] },
  long: { name: 'Poke, poke, sweep', about: 'Hits from further off. The third goes all the way round and clears some room', steps: [{ how: 'thrust', arc: 'poke', reach: 1.2 }, { how: 'thrust', arc: 'poke', reach: 1.3 }, { how: 'spin', arc: 'round', round: 1, dmg: 1.4, push: 270, lift: 190, reach: 1.15, bowl: 1 }] },
  wide: { name: 'Round and round', about: 'Every blow hits both sides of you', steps: [{ how: 'spin', arc: 'round', round: 1, dmg: .95, push: 60 }, { how: 'spin', arc: 'round', round: 1, dmg: 1.05, push: 60 }, { how: 'slam', arc: 'over', dmg: 1.5, push: 160, lift: 300, quake: 70 }] },
  wand: { name: 'Tap, twirl, bang', about: 'The third goes off all round you', steps: [{ how: 'thrust', arc: 'poke' }, { how: 'spin', arc: 'round', round: 1 }, { how: 'shove', arc: 'poke', dmg: 1.4, push: 120, lift: 320, burst: 78 }] },
  bow: { name: 'Shove, clip, and away', about: 'The third jumps you backwards and lets go of three arrows on the way', steps: [{ how: 'shove', arc: 'poke' }, { how: 'backhand', arc: 'back' }, { how: 'flip', arc: 'up', dmg: 1.2, push: 90, lift: 330, back: 1 }] },
};
const BY_HAND = { sword: 'sword', axe: 'heavy', hammer: 'heavy', spear: 'long', staff: 'wand', holy: 'wand', bow: 'bow' };
/** The run that goes with a weapon: its own, or the one for that sort of thing. */
export const runOf = (S) => RUNS[S?.run] ? S.run : BY_HAND[S?.held] ?? 'sword';

/** What anybody can do, whatever they're holding. wait: seconds before the next. */
export const EXTRA = {
  up: { name: 'Uppercut', how: 'rise', arc: 'up', dmg: 1.1, wait: .7, push: 24, lift: 460 },
  dash: { name: 'Running blow', how: 'thrust', arc: 'poke', dmg: 1.35, wait: .5, push: 290, lift: 210, far: 88, go: 380, bowl: 1 },
  // straight after a block at the last moment: they've swung, and they can't stop you
  riposte: { name: 'Answer', how: 'thrust', arc: 'poke', dmg: 1.9, wait: .42, push: 220, lift: 230, far: 96, go: 340, bowl: 1 },
  low: { name: 'Low sweep', how: 'trip', arc: 'low', dmg: .7, wait: .46, push: 0, trip: 1.3 },
  air: { name: 'In the air', how: 'swing', arc: 'side', dmg: .95, push: 26, hover: 1 },
  air2: { name: 'In the air', how: 'backhand', arc: 'back', dmg: .95, push: 26, hover: 1 },
  spike: { name: 'Spike', how: 'chop', arc: 'over', dmg: 1.5, wait: .5, push: 40, spike: 1, hover: 1 },
};
export const DODGE = { t: .3, go: 440, safe: .32, wait: .75, stroll: 1.3 }; // stroll: longer between rolls when there is no fight, so rolling is never quicker than sprinting

/**
 * Things that lie about where a fight is, for anybody quick enough to use them.
 *   roll: hit it and it goes along the ground and bowls them over    pot: breaks, and sometimes there's something in it    boom: hit it and get away from it
 */
export const THINGS = {
  barrel: { name: 'Barrel', do: 'roll', dmg: 24, col: '#a9743f' }, bale: { name: 'Hay bale', do: 'roll', dmg: 18, col: '#e0b24a' }, snowball: { name: 'Snowball', do: 'roll', dmg: 20, col: '#eaf6ff', slow: 1.6 },
  crate: { name: 'Crate', do: 'pot', dmg: 22, col: '#c98a5e' }, sack: { name: 'Sack of turnips', do: 'pot', dmg: 18, col: '#e6d3a8' }, urn: { name: 'Urn', do: 'pot', dmg: 20, col: '#c96a42' },
  keg: { name: 'Firework keg', do: 'boom', dmg: 34, r: 96, col: '#d8493f' }, gourd: { name: 'Grumbling gourd', do: 'boom', dmg: 30, r: 90, col: '#ff9a3c' },
};
