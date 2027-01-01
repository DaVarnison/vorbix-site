// Fighting in the adventure: it happens right where you're standing, all at once, and you are only ever yourself.
// No drawing and no page in here, so the tests can play whole fights. adventure.js draws what's in it and reads `events`.
//
// ADDING A SKILL: put it in SKILLS and list it under a class in PATHS (or in SHARED). `do` says how it works:
//   bolt  flies (n, spread, speed, drop, life, pierce, splash, freeze, push, hold: seconds to charge it fully)
//   swing hits what's just in front     nova  hits everyone around you     strike  falls on whoever is nearest
//   haste makes everything rest faster   slow   slows them all down     mark    makes the nearest one easier to hurt   free   the gift, let go
//   dash  carries you through people    guard makes you harder to hurt     mend    gives health back     slam  straight down
//   spend all the life energy you have, at once     dare  something of yours for something of theirs, for a while: bare, dug or cheek says which
// ADDING A DARE: every class has one, and each one gives something up. `price` is life energy, `blood` is health.
// ADDING A PASSIVE: put it in PASSIVES, and list it in PATHS (or in SHARED_PASSIVES). `fx` is what it changes; gifts() adds them all up.
// HITTING THINGS: get close and the attack button becomes a run of three blows, and the third throws them in the air. Attack while
//   blocking is an uppercut. Anybody in the air can be kept there, and every hit in a row counts.
// WAVES AND BOSSES: in quest.js a foe's { wave: 2 } comes once the ones before are down, and { wave: 'half' } when the boss is half beaten.
//   { boss: 'What they are' } gives them a name card, a long bar, and a temper.
// ADDING AN ENEMY, OR A BOSS: put it in FOES. It picks the first move that reaches you and isn't resting, and always
//   shows it coming for `wind` seconds. A boss is just one of these with more moves; `below` keeps a move back until its health is low.
// HOW THEY FIGHT: any swing can have these, as odds from 0 to 1. `bluff` in HARD turns them all up or down, and Easy has none.
//   combo  goes on to the blows in `then`, one mark over their head for each     feint  starts, stops, and starts again. The mark is pale
//   late   holds it for a moment longer than you'd think. However long it takes, the mark flashes just before it lands
// TRICKS: a boss (or anybody) with { trick } in quest.js is much easier once you've noticed something about them. Hitting them still works, slowly.
//   stone  hard in front, cracked behind, and slow to turn round   coin   drops coins when hit, and has to stop and pick them up
//   stuck  a big swing that misses gets stuck                      own    can be caught in their own magic, if you stand close to them
//   tired  three moves, and then a sit down                        look   block a blow, and it stops to look at what's round your neck
import { DODGE, EXTRA, RUNS, THINGS, runOf } from './runs.js';
import { B, BLOCKS, CELL } from './land.js';
import { Sim, TICK, TALL, CHEST } from './sim.js';
import { ARMS, armed, wearing, wield } from './wares.js';
import { BREWS } from './brews.js';
import { BASE, BORN, BOSS, USUAL_BREATH, derive, grown, par } from './stats.js';

const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
export const SKILLS = {
  // ---------- what the attack button does ----------
  // seer: a staff
  skybolt:   { name: 'Skybolt', about: 'A bit of sky, thrown quite hard', icon: 'spark', attack: 1, held: 'staff', do: 'bolt', dmg: 14, wait: .48, speed: 540, color: '#8ff0ff' },
  elements:  { name: 'Four weathers', about: 'Fire, then frost, then stone, then wind, one after another', icon: 'storm', attack: 1, held: 'staff', do: 'bolt', dmg: 13, wait: .48, speed: 520, color: '#ff9a3c', cycle: [{ el: 'fire', splash: 30, burn: 2, color: '#ff9a3c' }, { slow: 1.8, color: '#a8e8ff' }, { push: 240, r: 15, shape: 'rock', color: '#b98a5a' }, { pierce: 1, speed: 700, shape: 'air', color: '#dff6ff' }] },
  gravebolt: { name: 'Gravebolt', about: 'Cold hands, from a distance. Each hit gives you a little life energy', icon: 'skull', attack: 1, held: 'staff', do: 'bolt', dmg: 12, wait: .48, speed: 460, drink: 1.5, color: '#9dff8a' },
  seeker:    { name: 'Finding star', about: 'Turns to look for people', icon: 'star', attack: 1, held: 'staff', do: 'bolt', dmg: 10, wait: .46, speed: 400, life: 1.6, seek: 5, color: '#e0b8ff' },
  // reaver: a blade, or a bow
  longsword: { name: 'Longsword', about: 'Quick, sharp, and longer than it looks', icon: 'sword', attack: 1, held: 'sword', do: 'swing', dmg: 16, wait: .36, reach: 78, push: 110, color: '#ffffff' },
  longbow:   { name: 'Longbow', about: 'One straight, hard shot', icon: 'bow', attack: 1, held: 'bow', do: 'bolt', dmg: 15, wait: .5, speed: 640, color: '#8ff0ff' },
  airstrike: { name: 'Air strike', about: 'Hold to charge it, let go to send a blade of air', icon: 'air', attack: 1, held: 'sword', do: 'bolt', hold: .9, dmg: 14, wait: .42, speed: 480, life: .75, pierce: 1, push: 200, shape: 'air', color: '#dff6ff' },
  spear:     { name: 'Long reach', about: 'Hits them before they can hit you, and your animal likes the room', icon: 'spear', attack: 1, held: 'spear', do: 'swing', dmg: 13, wait: .44, reach: 112, push: 130, color: '#ffffff' },
  knives:    { name: 'Quick hands', about: 'Small cuts, and a great many of them', icon: 'dart', attack: 1, held: 'sword', do: 'swing', dmg: 9, wait: .21, reach: 60, push: 40, quick: 1, color: '#c9b0ff' },
  // lampbearer: a bell, or a hammer
  holybolt:  { name: 'Small light', about: 'A bit of morning, thrown quite hard', icon: 'spark', attack: 1, held: 'holy', do: 'bolt', dmg: 13, wait: .44, speed: 560, color: '#ffe89a' },
  warhammer: { name: 'Warhammer', about: 'Heavy, holy, and not at all subtle', icon: 'hammer', attack: 1, held: 'hammer', do: 'swing', dmg: 20, wait: .52, reach: 72, push: 220, color: '#ffe89a' },
  sunblade:  { name: 'Sunblade', about: 'What it touches keeps glowing, and not in a nice way', icon: 'sword', attack: 1, light: 1, held: 'sword', do: 'swing', dmg: 13, wait: .4, reach: 72, push: 100, burn: 3, color: '#ffe89a' },
  mendbolt:  { name: 'Kind light', about: 'It hurts them, and it mends you, a little each time', icon: 'heart', attack: 1, held: 'holy', do: 'bolt', dmg: 10, wait: .46, speed: 520, sip: 1, color: '#ffc9d8' },
  smite:     { name: 'Smite', about: 'A thin beam that goes through everyone', icon: 'bolt', attack: 1, held: 'holy', do: 'bolt', dmg: 12, wait: .52, speed: 780, pierce: 1, color: '#fff6d0' },
  // ---------- the special buttons ----------
  // seer, elementalist
  ringfire: { name: 'Ring of fire', about: 'All round you, and it keeps burning', move: 'spin', el: 'fire', icon: 'ring', do: 'nova', dmg: 16, wait: 8, r: 118, push: 200, burn: 5, color: '#ff9a3c' },
  icewalk: { name: 'Winter walks', about: 'Ice comes up out of the ground, one spike after another, away from you', move: 'sweep', icon: 'spikes', do: 'wave', n: 6, gap: 46, dmg: 15, wait: 8, r: 28, slow: 2.6, lift: 150, color: '#a8e8ff' },
  teeth:   { name: 'Stone teeth', about: 'The ground bites three of them, and throws them up', move: 'stomp', icon: 'slam', do: 'strike', n: 3, dmg: 24, wait: 9, r: 50, far: 380, lift: 440, color: '#d9b48a' },
  cyclone: { name: 'Cyclone', about: 'Everybody near you goes round, and then up', move: 'stir', icon: 'whirl', do: 'nova', dmg: 20, wait: 8, r: 130, push: 40, lift: 480, color: '#dff6ff' },
  // seer, dark wizardry
  raise:   { name: 'Get up', about: 'Somebody made of bones gets up and fights for you for 14 seconds', move: 'exhume', icon: 'skull', do: 'call', pal: 'bones', wait: 12, secs: 14, color: '#9dff8a' },
  hex:     { name: 'Bad luck', about: 'For 6 seconds, everybody is slow and takes half as much again', move: 'conduct', icon: 'eye', do: 'slow', wait: 15, secs: 6, mark: 1, color: '#b58aff' },
  graveyard: { name: 'Hands', about: 'They come up out of the floor, and they hold on', move: 'beckon', icon: 'palms', do: 'strike', n: 4, dmg: 16, wait: 10, r: 42, far: 420, fx: ['stun', 1, 2], color: '#9dff8a' },
  harvest: { name: 'Harvest', about: 'Takes a little from everybody near you, and gives it to you as health', move: 'gather', icon: 'drop', do: 'nova', dmg: 16, wait: 12, r: 130, push: -60, leech: 4, color: '#9dff8a' },
  // seer, astromancer
  gravity: { name: 'Gravity', about: 'Everybody comes here. They have no say in it', move: 'yank', icon: 'gather', do: 'pull', all: 1, dmg: 12, wait: 10, far: 300, stun: 1.2, color: '#c9a4ff' },
  blink:   { name: 'Blink', about: 'Be over there instead', move: 'step', icon: 'wing', do: 'dash', wait: 5, go: 720, safe: .4, blink: 1 },
  meteor:  { name: 'Falling star', about: 'Big. Hot. From above', move: 'dragdown', el: 'fire', icon: 'comet', do: 'strike', dmg: 40, wait: 11, r: 90, far: 420, color: '#ff9a3c' },
  moons:   { name: 'Three small moons', about: 'They go round you for 8 seconds, and they do not stop for anybody', move: 'twirl', icon: 'circle', do: 'field', wait: 14, secs: 8, r: 84, dmg: 10, follow: 1, moons: 3, color: '#e0d0ff' },
  // reaver, weapons master
  whirl:   { name: 'Whirlwind', about: 'All the way round, with the blade out', move: 'spin', icon: 'whirl', do: 'nova', dmg: 30, wait: 6, r: 92, push: 300 },
  cleave:  { name: 'Rising cut', about: 'Everyone near you goes up', move: 'rise', icon: 'rise', do: 'nova', dmg: 16, wait: 7, r: 92, push: 30, lift: 460 },
  waltz:   { name: 'Sword waltz', about: 'Four steps, four cuts, and nobody can keep up', move: 'waltz', icon: 'steps', do: 'flurry', n: 4, dmg: 15, wait: 9, far: 300 },
  fault:   { name: 'Fault line', about: 'The ground throws three of them', move: 'stomp', icon: 'slam', do: 'strike', n: 3, dmg: 24, wait: 9, r: 50, far: 360, lift: 440, color: '#d9b48a' },
  // reaver, beastmaster
  whistle: { name: 'Whistle', about: 'Your hound comes, and fights beside you for 30 seconds', move: 'roar', icon: 'paw', do: 'call', pal: 'hound', wait: 16, secs: 30, color: '#ffce8a' },
  rope:    { name: 'Lead', about: 'Pulls somebody over to you. If they are too big, it pulls you over to them', move: 'yank', icon: 'hook', do: 'pull', dmg: 12, wait: 7, far: 420, stun: 1.2 },
  pounce:  { name: 'Get them', about: 'Your animal lands on the nearest one. If it is not out, it comes specially', move: 'thrust', icon: 'kick', do: 'sic', dmg: 30, wait: 7, far: 440, stun: 1.4, color: '#ffce8a' },
  stampede: { name: 'Stampede', about: 'Four of its friends, going that way', move: 'onward', icon: 'wing', do: 'herd', n: 4, dmg: 17, wait: 12, speed: 380, push: 300, color: '#ffce8a' },
  // reaver, wraith
  vanish:  { name: 'Not here', about: 'You leave a smoky one of you behind for them to hit, and for 4 seconds nobody can see the real one. Your first hit does more than double', move: 'fold', icon: 'feather', do: 'hide', wait: 12, secs: 4, leaves: { secs: 4, tough: 30, dmg: 12, r: 84, color: '#a99ad8' }, color: '#a99ad8' },
  behindyou: { name: 'Behind you', about: 'You are behind the nearest one. They find out the hard way', move: 'pounceon', icon: 'steps', do: 'flurry', n: 1, behind: 1, dmg: 32, wait: 7, far: 380 },
  knifework: { name: 'Everywhere at once', about: 'Seven cuts, and nobody sees all of them', move: 'needle', icon: 'crescent', do: 'flurry', n: 7, dmg: 9, wait: 11, far: 320 },
  smoke:   { name: 'Smoke', about: 'Everybody near you coughs, and for a moment you are not there', move: 'shove', icon: 'air', do: 'nova', dmg: 8, wait: 12, r: 140, push: 0, fx: ['stun', 1, 1.5], hide: 1.5, color: '#8a80a8' },
  // lampbearer, wardkeeper
  kindle:  { name: 'Kindle', about: 'Light goes into your weapon for 8 seconds. It hits harder, and whatever it hits burns', move: 'ignite', icon: 'fire', do: 'light', wait: 14, secs: 8, color: '#ffe89a' },
  shieldrush: { name: 'Shield rush', about: 'Straight through them, shield first. A better shield hits harder', bash: 1, move: 'ram', icon: 'ram', do: 'dash', wait: 6, go: 520, safe: .45, dmg: 24, push: 300 },
  judgement: { name: 'Judgement', about: 'A hammer made of light. It lands on somebody', move: 'slam', icon: 'slam', do: 'strike', dmg: 32, wait: 7, r: 54, far: 380, color: '#ffe89a' },
  thorns:  { name: 'Shining armour', about: 'Half damage for 6 seconds, and it hurts to hit you', move: 'brace', icon: 'thorns', do: 'guard', wait: 14, secs: 6, take: .5, spikes: 12 },
  // lampbearer, mender
  prayer:  { name: 'Prayer', about: '22 health back', move: 'kneel', icon: 'heart', do: 'mend', wait: 14, hp: 22 },
  warmth:  { name: 'Warm circle', about: 'Stand in it and it mends you. Anybody else gets warmer than they like', move: 'cradle', icon: 'circle', do: 'field', wait: 15, secs: 6, r: 96, heal: 3, dmg: 4, color: '#ffe89a' },
  bolster: { name: 'Chin up', about: 'For 7 seconds you hit harder, and everything hurts a third less', move: 'rally', icon: 'star', do: 'bold', wait: 15, secs: 7, take: .67, color: '#ffc9d8' },
  sanctuary: { name: 'Sanctuary', about: 'Nothing can touch you for 2 seconds', move: 'shelter', icon: 'house', do: 'guard', wait: 13, secs: 2, take: 0 },
  // lampbearer, sunslinger
  lightfall: { name: 'Lightfall', about: 'A pillar of light, on whoever is nearest', move: 'callsky', icon: 'beam', do: 'strike', dmg: 30, wait: 6, r: 46, far: 440, color: '#ffe89a' },
  sunlance: { name: 'Sun lance', about: 'One long bright throw, through everybody in the way', icon: 'beam', do: 'bolt', dmg: 34, wait: 7, speed: 760, pierce: 1, push: 240, color: '#ffe89a' },
  lamp:    { name: 'Lighthouse', about: 'A small lamp that throws light at people for 9 seconds', move: 'plant', icon: 'lamp', do: 'lamp', wait: 14, secs: 9, dmg: 8, every: .75, far: 330, color: '#ffe89a' },
  dawn:    { name: 'Dawn', about: 'Six pillars of light, wherever they are', move: 'sunrise', icon: 'dawn', do: 'strike', n: 6, dmg: 24, wait: 13, r: 46, far: 560, color: '#ffe89a' },
  // the dares: one for each class, and every one of them costs you something
  lastdrop: { name: 'Every last drop', about: 'Spends all the life energy you have. The more there was, the bigger it lands', move: 'gather', icon: 'emptied', dare: 1, do: 'spend', price: 8, dmg: 80, wait: 16, r: 74, far: 460, color: '#d9b0ff' },
  guarddown: { name: 'Guard down', about: 'You hit much harder for 6 seconds. You can not block, and everything hurts more', move: 'fling', icon: 'split', dare: 1, do: 'dare', price: 4, wait: 15, bare: 6, hits: 1.6, hurts: 1.35 },
  bothends: { name: 'Both ends', about: 'Takes 12 of your health, and gives everybody else a pillar of light', move: 'give', icon: 'candle', dare: 1, do: 'strike', price: 0, blood: 12, n: 12, dmg: 36, wait: 12, r: 50, far: 700, color: '#ffe89a' },
  // anybody
  slam:    { name: 'Cloud slam', about: 'Come down hard, wherever you are. Better from high up', move: 'slam', icon: 'slam', do: 'slam', wait: 6, dmg: 24, r: 92, push: 300 },
  wind:    { name: 'Second wind', about: '15 health back', move: 'raise', icon: 'heart', do: 'mend', wait: 18, hp: 15 },
  // yours alone. You can't buy these, and nobody can tell you what they are
  cloudburst: { name: 'Cloudburst', about: 'The air under everybody forgets to be air', move: 'shove', icon: 'air', gift: 1, do: 'nova', dmg: 26, wait: 10, r: 150, push: 60, lift: 500, color: '#ffffff' },
  oldlight:   { name: 'Old light', about: 'It comes down as if it knew the way', move: 'callsky', icon: 'star', gift: 1, do: 'strike', n: 9, dmg: 36, wait: 15, r: 56, far: 620, color: '#ffe89a' },
  unmoored:   { name: 'Unmoored', about: 'For 7 seconds, nothing is holding you down', move: 'raise', icon: 'wing', gift: 1, do: 'free', wait: 24, secs: 7, take: .4 },
};
/** The three classes you choose from. held: what you carry to begin with. sparks: the colour of the puff when you pick one. */
export const CALLINGS = {
  seer:       { name: 'Seer',       held: 'staff', sparks: '#8ff0ff', about: 'Asks the life energy nicely, and it listens. Spells, from a safe distance.' },
  reaver:     { name: 'Reaver',     held: 'sword', sparks: '#ff8a6a', about: 'Does it by hand. A blade or a bow, and life energy in every swing.' },
  lampbearer: { name: 'Lampbearer', held: 'holy',  sparks: '#ffe89a', about: 'Carries the light. It mends, it guards, and it can be thrown.' },
};
/**
 * THE TREES. Every class is one tree with three limbs, and each limb is a way to be that class: a subclass.
 *   attacks: what you start with, free. Each is done with its own sort of weapon.
 *   limbs: { k, name, about, attack, skills: [first special (free), second, third, fourth], passive, crown }
 *     attack, skills[1] and passive grow from the limb's first special. skills[2] comes after skills[1], skills[3] after passive, and either of those gets you to the crown.
 *   You can take from all three limbs, and wear one crown.
 * mid, dare: these two grow straight out of the roots, so anybody can have them early. The dare costs you something every time.
 * knack: what only that class does, from the very first fight. It is in the roots, it's free, and it's gentle. deep: the same thing at full strength, a good way up the tree. Brawl.hurt() and friends look both up by class.
 */
export const TREES = {
  seer: { attacks: ['skybolt'], mid: 'well', dare: 'lastdrop', deep: 'secondsight', knack: { name: 'Half an eye', icon: 'eye', about: 'You hit anybody cold, burning, held or unlucky a tenth harder. You can nearly see where it will hurt' }, limbs: [
    { k: 'elementalist', name: 'Elementalist', about: 'Fire, frost, stone and wind', attack: 'elements', skills: ['ringfire', 'icewalk', 'teeth', 'cyclone'], passive: 'badweather', crown: 'weather' },
    { k: 'dark', name: 'Dark Wizardry', about: 'The ones who got up again', attack: 'gravebolt', skills: ['raise', 'hex', 'graveyard', 'harvest'], passive: 'reaper', crown: 'legion' },
    { k: 'astromancer', name: 'Astromancer', about: 'Stars, and what pulls on them', attack: 'seeker', skills: ['gravity', 'blink', 'meteor', 'moons'], passive: 'echo', crown: 'twice' }] },
  reaver: { attacks: ['longsword', 'longbow'], mid: 'showoff', dare: 'guarddown', deep: 'temper', knack: { name: 'Warm blood', icon: 'vein', about: 'Every hit you land or take gives you a little life energy. When it is full, your next special hits a bit harder' }, limbs: [
    { k: 'weapons', name: 'Weapons Master', about: 'Better at it than they are', attack: 'airstrike', skills: ['whirl', 'cleave', 'waltz', 'fault'], passive: 'wrecker', crown: 'fourth' },
    { k: 'beast', name: 'Beastmaster', about: 'Never fights alone', attack: 'spear', skills: ['whistle', 'rope', 'pounce', 'stampede'], passive: 'goodboy', crown: 'pack' },
    { k: 'wraith', name: 'Wraith', about: 'From behind, and then gone', attack: 'knives', skills: ['vanish', 'behindyou', 'knifework', 'smoke'], passive: 'backstab', crown: 'nobody' }] },
  lampbearer: { attacks: ['holybolt', 'warhammer'], mid: 'oath', dare: 'bothends', deep: 'keptlight', knack: { name: 'Pilot light', icon: 'seal', about: 'Every hit you block, and half of any healing you have no room for, turns into a little life energy' }, limbs: [
    { k: 'wardkeeper', name: 'WardKeeper', about: 'Puts the light in the weapon', attack: 'sunblade', skills: ['kindle', 'shieldrush', 'judgement', 'thorns'], passive: 'rooted', crown: 'kept' },
    { k: 'mender', name: 'Mender', about: 'Keeps going, and helps it along', attack: 'mendbolt', skills: ['prayer', 'warmth', 'bolster', 'sanctuary'], passive: 'grace', crown: 'overflow' },
    { k: 'sunslinger', name: 'Sunslinger', about: 'Throws the light at people', attack: 'smite', skills: ['lightfall', 'sunlance', 'lamp', 'dawn'], passive: 'choir', crown: 'noon' }] },
};
/** The same trees as lists. The first attacks are free, and so is one special: the one you picked in training (free, in the save). */
export const PATHS = Object.fromEntries(Object.entries(TREES).map(([k, { attacks, limbs, mid, dare, deep }]) => [k, { attacks: [...attacks, ...limbs.map((l) => l.attack)], skills: [...[0, 1, 2, 3].flatMap((i) => limbs.map((l) => l.skills[i])), dare], passives: [mid, ...limbs.map((l) => l.passive), deep, ...limbs.map((l) => l.crown)] }]));
/** Which limb something is on, if it's on one. */
export const limbOf = (cls, k) => TREES[cls]?.limbs.find((l) => l.attack === k || l.skills.includes(k) || l.passive === k || l.crown === k) ?? null;
/** Which one you've put the most points into: what people would say you are. Nothing until you've put one in. */
export const leaning = (s) => { const n = (l) => [l.attack, ...l.skills, l.passive, l.crown].filter((k) => s.skills?.[k]).length, L = TREES[s.cls]?.limbs ?? [], b = [...L].sort((p, q) => n(q) - n(p))[0]; return b && n(b) ? b : null; };
/** What you can have out beside you. tough, dmg: before your own strength is counted. walk, keep and moves are the same as a foe's. */
export const PETS = {
  bones: { name: 'Bones', tough: 60, held: 'sword', F: { walk: .66, keep: 36, moves: [{ do: 'swing', far: 56, wind: .4, dmg: 11, rest: .9, reach: 64, push: 110 }] } },
  ghost: { name: 'Lost one', tough: 34, held: 'kick', F: { walk: .72, keep: 32, moves: [{ do: 'swing', far: 52, wind: .35, dmg: 8, rest: .8, reach: 60, push: 70 }] } },
  hound: { name: 'Your hound', tough: 90, held: null, F: { walk: .95, keep: 26, beast: 'hound', moves: [{ do: 'swing', far: 52, wind: .28, dmg: 10, rest: .75, reach: 58, push: 80 }] } },
  hound2: { name: 'Your other hound', tough: 70, held: null, F: { walk: 1, keep: 26, beast: 'hound2', moves: [{ do: 'swing', far: 52, wind: .26, dmg: 8, rest: .65, reach: 58, push: 50 }] } },
};
/** Always on, once you've learned them. fx: ratings out of 100 (stats.js) and points, all added, except the ones in TIMES, which are multiplied. */
export const PASSIVES = {
  showoff: { name: 'Show-off', about: '+1 Strength for every hit in a row, up to 10', icon: 'cup', fx: { show: 1 } },
  grace:   { name: 'Grace', about: 'Each hit gives you 1 more life energy', icon: 'leaf', fx: { drink: 1 } },
  choir:   { name: 'Choir', about: 'Every 5th hit jumps to somebody else', icon: 'book', fx: { static: 10 } },
  oath:    { name: 'Oath', about: 'Knocking somebody out gives you 6 health back', icon: 'heart', fx: { rest: 6 } },
  rooted:  { name: 'Rooted', about: '+30 Defence, and nobody pushes you far', icon: 'roots', fx: { def: 30, still: .4 } },
  wrecker: { name: 'Wrecker', about: '+9 Strength up close', icon: 'kick', fx: { close: 9 } },
  well:    { name: 'Deep well', about: '+8 Life energy', icon: 'drop', fx: { force: 8 } },
  echo:    { name: 'Echo', about: '1 special in 5 is free', icon: 'echo', fx: { echo: .2 } },
  badweather: { name: 'Bad weather', about: 'Fire on somebody cold goes off: half as much again, and steam for everyone near them', icon: 'pot', fx: { steam: 1 } },
  reaper:  { name: 'Nothing wasted', about: 'Knocking somebody out gives you 5 life energy', icon: 'leaf', fx: { soul: 5 } },
  goodboy: { name: 'Good boy', about: 'Anything you have out hits half as hard again, and can take twice as much', icon: 'kick', fx: { pet: .5 } },
  backstab: { name: 'They never look', about: 'You hit half as hard again from behind', icon: 'arrow', fx: { back: .5 } },
  // the knacks, at full strength
  secondsight: { name: 'Second sight', about: 'You hit anybody cold, burning, held or unlucky a third harder. You can see exactly where it will hurt', icon: 'eye', deep: 1, fx: { deep: 1 } },
  temper: { name: 'Temper', about: 'Every hit you land or take gives you far more life energy, and when it is full, your next special hits much harder. Anybody close enough to touch hurts you less', icon: 'vein', deep: 1, fx: { deep: 1 } },
  keptlight: { name: 'Kept light', about: 'Blocks, and healing you have no room for, give you twice the life energy. A block hurts whoever threw it, too', icon: 'seal', deep: 1, fx: { deep: 1 } },
  // crowns: one for each limb, at the very top of it, and you can only wear one
  weather: { name: 'Storm front', about: 'Your fire makes steam from anybody cold, twice as far and twice as hard, and leaves them cold again', icon: 'air', crown: 1, fx: { weather: 1, steam: 1 } },
  fourth:  { name: 'The fourth blow', about: 'The third blow of every run throws a blade of air after it', icon: 'crescent', crown: 1, fx: { fourth: 1 } },
  noon:    { name: 'High noon', about: 'Light that falls on people falls on two more of them', icon: 'sun', crown: 1, fx: { noon: 2 } },
  overflow: { name: 'Too much of a good thing', about: 'Mending yourself bursts, and it hurts everybody but you', icon: 'burstheart', crown: 1, fx: { overflow: 1 } },
  kept:    { name: 'A kept promise', about: 'What you block hurts everybody near you, and twice as much', icon: 'scales', crown: 1, fx: { kept: 1 } },
  legion:  { name: 'Everybody up', about: 'Whoever you knock out gets up again, and for 8 seconds they are on your side', icon: 'two', crown: 1, fx: { legion: 1 } },
  twice:   { name: 'It falls twice', about: 'Whatever you bring down out of the sky comes down again', icon: 'comet', crown: 1, fx: { bell: 1 } },
  pack:    { name: 'The other one', about: 'When you whistle, two of them come', icon: 'twins', crown: 1, fx: { pack: 1 } },
  nobody:  { name: 'Nobody saw', about: 'Each time you knock somebody out, nobody can see you for 2 seconds', icon: 'feather', crown: 1, fx: { fade: 2 } },
  tough:   { name: 'Second helping', about: '+8 Health', icon: 'heart', fx: { hp: 8 } },
  breather: { name: 'Breather', about: 'Knocking somebody out gives you 4 health back', icon: 'potion', fx: { rest: 4 } },
  strongarm: { name: 'Strong arm', about: '+80 Grip, so blocking costs a lot less, whatever you block with', icon: 'shield', fx: { grip: 80 } },
  lungs:   { name: 'Good lungs', about: '+15 Stamina, and it comes back faster', icon: 'air', fx: { stamina: 15, lungs: 1 } },
  highjump: { name: 'Higher still', about: 'Hold Jump and you go higher. It works off a cloud too', icon: 'wing', fx: { hold: 1 } },
  // part of the gift
  skystep: { name: 'Cloud step', about: 'You can jump, and then jump again off nothing at all', icon: 'wing', gift: 1, fx: {} },
  cushion: { name: 'Soft air', about: '+60 Defence while you are off the ground', icon: 'air', gift: 1, fx: { airdef: 60 } },
  someone: { name: 'Somebody has you', about: 'Once a fight, the hit that should have knocked you down does not', icon: 'heart', gift: 1, fx: { caught: 1 } },
};
const TIMES = ['still'];
/** The gift: nobody sells it and nobody can teach it. It wakes up as the story goes. [key, when, what the journal says until then] */
export const GIFT = [
  ['skystep', (s) => !!s.got?.twice || (s.lvl >= 5 && (s.step?.highcrown ?? 0) >= 4) || (s.step?.highcrown ?? 0) >= 9, 'Level 5, and both of the big jobs in Your Journey Begins'],
  ['cushion', (s) => (s.step?.rootholm ?? 0) >= 6, 'Something is asleep, under a tree a long way from here'],
  ['cloudburst', (s) => (s.step?.highcrown ?? 0) >= 5, 'A King knows something about this'],
  ['someone', (s) => (s.step?.highcrown ?? 0) >= 8, 'One more anchor'],
  ['oldlight', (s) => (s.step?.highcrown ?? 0) >= 9, 'Two more anchors'],
  ['unmoored', (s) => (s.step?.highcrown ?? 0) >= 11, 'Three more anchors'],
  ['later', () => false, 'Not on this chart'],
];
export const gifted = (s) => GIFT.filter((g) => g[1](s)).map((g) => g[0]);

/** What a thing is done with. Anything made of light runs on life energy: every special, and a guard that is only light. Anything done with your arms and legs runs on stamina: a sword, a bow, a real shield, dodging, sprinting. A Lampbearer has some of each, and the weapon in their hand decides. */
export const ofLight = (S) => !!S?.light || S?.held === 'staff' || S?.held === 'holy';
/** The stamina bar goes from 0 to 1. fill, still: how much comes back each second, moving and standing. wait: how long after using some. dodge, near: what a dodge costs, and what a very close one gives back. enough: how much you need before you stop being out of breath. tired: what a swing is worth until then. land: what hitting somebody gives back. */
export const BREATH = { fill: .13, still: .19, wait: .7, dodge: .18, near: .09, enough: .25, tired: .75, land: .015 };
/** What the knacks give, as you start and then once you've learned the deep one. see: how hard a Seer hits somebody who's already in trouble. full: what a Reaver's special is worth with full life energy. The rest is life energy: a Reaver's hit landed and hit taken, a Lampbearer's spare health, and a Lampbearer's block (and how much of the blow goes back). */
const KNACK = [{ see: 1.1, hide: 1, gave: 1, took: 4, full: 1.25, spare: .5, kept: 2.5, back: 0 }, { see: 1.33, hide: .82, gave: 2, took: 7, full: 1.7, spare: 1, kept: 5, back: 1 }];
/** Getting it back, a little at a time, once you've stopped using it. */
export function catchBreath(B, dt, still, lungs) { if ((B.rest -= dt) > 0 || B.left >= 1) return; B.left = Math.min(1, B.left + dt * (still ? BREATH.still : BREATH.fill) * (lungs ? 1.35 : 1)); if (B.left > BREATH.enough) B.out = false; }
/** What one swing (or one arrow) costs: slow, heavy things cost more. */
export const sweat = (S) => (!S?.attack || ofLight(S) ? 0 : Math.min(.08, .025 + S.wait * .035 * (S.do === 'swing' ? 1 : .8)));
/** What a basic attack that is really a small spell costs, in life energy. Landing it gives some of that back, so it's missing that hurts. */
export const spell = (S) => (S?.attack && ofLight(S) ? Math.max(1, Math.round((2 + S.wait * 6) / 4)) : 0);
/** Holding your guard up costs something. A shield of light stops everything, and pays for it in life energy. A real one costs far less, in stamina, but only stops as much as that shield can (block, in wares.js) and the rest gets through. A perfect block stops everything, whatever you hold. */
export const GUARD = { ward: { drain: 1.25, toll: .45 }, brace: { drain: 4, toll: .35 } };
/** Yours is a small body with numbers out of 100, and theirs aren't: what they do to you is halved before anything else is worked out. */
const SMALL = .5;
/** How long you have to wait after one health potion before you can get the next one down. */
const SIP = 6;
/** Anybody can learn these. The first one can't be bought: the King's captain teaches it to you. */
export const SHARED = ['slam', 'wind'], SHARED_PASSIVES = ['highjump', 'lungs', 'tough', 'breather', 'strongarm'], TAUGHT = ['slam'], SHARED_ORDER = ['highjump', 'wind', 'lungs', 'tough', 'breather', 'strongarm', 'slam'];
export const starts = (cls) => (TREES[cls] ?? TREES.reaver).attacks;
/** The three you choose between in training: the first special of each limb. */
export const firsts = (cls) => (TREES[cls] ?? TREES.reaver).limbs.map((l) => l.skills[0]);
/** How many points you have put into your own tree, and how many it takes before you can even see the next part of it. */
export const spent = (s) => { const P = PATHS[s.cls]; return P ? Object.values(P).flat().filter((k) => s.skills?.[k]).length : 0; };
export const FOG = { middle: 3, top: 7, more: 2 };
/** How many points until this one comes out of the cloud: 0 when you can see it. */
export function veiled(s, k) {
  if (knows(s, k)) return 0; const i = SHARED_ORDER.indexOf(k); if (i >= 0) return Math.max(0, (i < 3 ? 0 : FOG.more) - SHARED_ORDER.filter((q) => !TAUGHT.includes(q) && s.skills?.[q]).length);
  const T = TREES[s.cls] ?? TREES.reaver, L = limbOf(s.cls, k); return Math.max(0, (L ? (L.crown === k ? FOG.top : L.skills.indexOf(k) > 1 ? FOG.middle : 0) : k === T.dare || k === T.deep ? FOG.middle : 0) - spent(s));
}
/** The Windborn page is shut until you can jump off nothing. */
export const airborne = (s) => gifted(s).includes('skystep');
export const learnable = (cls) => { const P = PATHS[cls] ?? PATHS.reaver; return { attacks: P.attacks, skills: [...P.skills, ...SHARED], passives: [...P.passives, ...SHARED_PASSIVES], gift: GIFT.map((g) => g[0]).filter((k) => SKILLS[k]) }; };
export const knows = (s, k) => starts(s.cls).includes(k) || !!s.free?.includes(k) || (SKILLS[k]?.gift || PASSIVES[k]?.gift ? gifted(s).includes(k) : !!s.skills?.[k]);
/** Everything your passives and the gift do, added up. */
export function gifts(s) { const all = learnable(s.cls), out = { hp: 0, force: 0, stamina: 0, strength: 0, block: 0, def: 0, airdef: 0, heal: 0, speed: 0, luck: 0, nimble: 0, grip: 0, coins: 0, far: 0, close: 0, air: 0, show: 0, static: 0, drink: 0, echo: 0, burn: 0, rest: 0, caught: 0, hold: 0, lungs: 0, steam: 0, soul: 0, pet: 0, back: 0, deep: 0, knack: s.cls ?? null }, add = (fx) => { for (const [q, n] of Object.entries(fx)) out[q] = TIMES.includes(q) ? out[q] * n : (out[q] ?? 0) + n; }; for (const k of TIMES) out[k] = 1; for (const k of [...all.passives, ...GIFT.map((g) => g[0])]) if (PASSIVES[k] && knows(s, k)) add(PASSIVES[k].fx); for (const fx of [BORN[s.cls] ?? {}, ...wearing(s), { hp: 8 * (s.gear?.armour ?? 0), strength: 3 * (s.gear?.forge ?? 0) + (s.own?.gauntlet ? 5 : 0), speed: s.own?.boots ? 30 : 0 }]) add(fx); return out; }
/** Your health, life energy, stamina or strength, all told: how far you've grown it, and what you know and have on. Never over 100. */
export const vital = (s, k, g = gifts(s)) => Math.max(1, Math.min(100, grown(k, s.boosts?.[k]) + g[k === 'health' ? 'hp' : k]));
/** What has to be known before k: any one of these will do. */
export const before = (cls, k) => { const T = TREES[cls] ?? TREES.reaver, L = limbOf(cls, k); if (!L) return []; const [a, two, three, four] = L.skills; return { [L.attack]: [a], [a]: [], [two]: [a], [L.passive]: [a], [three]: [two], [four]: [L.passive], [L.crown]: [three, four] }[k]; };
export const after = (cls, k) => before(cls, k)[0] ?? null;
/** The crown you'd have to give up to wear this one. */
export const rival = (s, k) => { const all = (TREES[s.cls] ?? TREES.reaver).limbs.map((l) => l.crown); return all.includes(k) ? all.find((q) => q !== k && s.skills?.[q]) ?? null : null; };
/** Can you learn it now, if you have the point? */
export const ready = (s, k) => { const B = before(s.cls, k); return !knows(s, k) && !veiled(s, k) && (airborne(s) || !SHARED_ORDER.includes(k)) && !TAUGHT.includes(k) && !rival(s, k) && (!B.length || B.some((q) => knows(s, q))); };
/** The four special buttons, and what opens each one. */
export const SPECIALS = { one: ['Your trainer shows you your first', (s) => (s.step?.practice ?? 0) >= 5], two: ['Reach level 3', (s) => s.lvl >= 3], three: ['Earn 5 awards', (s) => Object.keys(s.awards ?? {}).length >= 5], four: ['Reach level 6', (s) => s.lvl >= 6] };
/** The sort of weapon an attack is done with. */
export const kindOf = (k) => (k === 'sunblade' ? 'hammer' : { staff: 'staff', holy: 'bell', hammer: 'hammer', bow: 'bow' }[SKILLS[k]?.held] ?? 'blade');
export const SLOTS = Object.keys(SPECIALS), opened = (s) => { const n = SLOTS.findIndex((k) => !SPECIALS[k][1](s)); return SLOTS.slice(0, n < 0 ? SLOTS.length : n); }; // always in order: 3 never opens before 2
/** Life energy. Specials spend it, and landing a hit gives some back. Attacks are free. */
export const cost = (S) => (S.attack ? 0 : S.price ?? Math.round(3 + S.wait * .4));
/** What's on your buttons, with anything you can't have swapped for something you can. Your attack is always one you can do with the weapon in your hand. */
export function loadout(s) {
  const L = learnable(s.cls), all = { attacks: L.attacks, skills: [...L.skills, ...L.gift] }, p = s.pick ?? {}, ok = (k, list) => typeof k === 'string' && list.includes(k) && knows(s, k), fam = ARMS[armed(s)].kind, fits = (k) => kindOf(k) === fam;
  const attack = ok(p.attack, all.attacks) && fits(p.attack) ? p.attack : L.attacks.find((k) => knows(s, k) && fits(k)) ?? L.attacks[0], out = { attack }, open = opened(s), used = new Set(); for (const q of open) if (ok(p[q], all.skills) && !used.has(p[q])) used.add(out[q] = p[q]);
  for (const q of open) if (!out[q]) { const k = all.skills.find((v) => knows(s, v) && !used.has(v)); if (k) used.add(out[q] = k); } return out;
}

export const TRICKS = {
  stone: 'It is solid stone in front. What does its back look like?', coin: 'Every time you hit Grubb, a coin falls out. Look what Grubb does about it',
  stuck: 'That axe is very heavy. Be somewhere else when it lands', own: 'He is very careful to stay away from where the cold comes down. Get close to him', tired: 'One, two, three... and then he sits down',
  look: 'It keeps looking at the little wheel round your neck. Block, and let it get a proper look',
};
/**
 * Who fights like what. name is what the class is called, and like is the one of yours it does things the way of, if it is one.
 * A move: { do, far, near, wind, rest, dmg }, and how: the body's own way of doing it (MOVES in world/folk.js), so you can tell what's coming by the shape of them.
 *   swing, shot, blast, lob, charge, quake: the plain ones         volley: a fan of n          whirl: all the way round     wave: spikes that come along the ground
 *   hop: away from you     vanish: gone, and then behind you       net: slows you down         reel: pulls you over         bottle: leaves a puddle
 *   mend: the nearest hurt friend     drum: everybody hurries      turret: a small thing that shoots
 */
export const FOES = {
  grunt:   { name: 'Scrapper', walk: .5, held: 'kick', keep: 34, moves: [{ do: 'swing', far: 52, wind: .55, dmg: 9, rest: .9, reach: 60, push: 150, combo: .2, then: [{ wind: .42, how: 'rise', dmg: 7 }] }] },
  shooter: { name: 'Shot', walk: .45, held: 'rifle', keep: 170, moves: [{ do: 'swing', far: 40, wind: .5, dmg: 6, rest: 1.2, reach: 50, push: 240 }, { do: 'shot', far: 380, wind: .75, dmg: 8, rest: 1.5, speed: 330 }] },
  mage:    { name: 'Mage', like: 'mage', walk: .4, held: 'staff', keep: 200, moves: [{ do: 'blast', far: 400, wind: 1.05, dmg: 13, rest: 1.9, r: 52 }] },
  // guards its front. Go round, wait for it to swing, or hit it with something heavy: the third blow of a run will do
  shield:  { name: 'Shield', walk: .42, held: 'kick', keep: 36, shield: .8, moves: [{ do: 'swing', far: 50, wind: .65, dmg: 8, rest: 1.3, reach: 58, push: 240 }] },
  // hangs back, runs through you, and is puffed out afterwards
  dasher:  { name: 'Runner', walk: .68, held: 'kick', keep: 130, moves: [{ do: 'swing', far: 42, wind: .45, dmg: 6, rest: 1.2, reach: 50, push: 140 }, { do: 'charge', how: 'dive', far: 260, near: 70, wind: .6, dmg: 8, rest: 2.4, secs: .75, puff: 1.1 }] },
  brute:   { name: 'Brute', walk: .34, held: 'kick', keep: 48, big: 1.35, heavy: 1, moves: [{ do: 'swing', far: 76, wind: .85, dmg: 18, rest: 1, reach: 92, push: 340, late: .35 }, { do: 'quake', how: 'stomp', far: 200, below: .5, wind: 1.1, dmg: 14, rest: 5, r: 120 }, { do: 'charge', how: 'dive', far: 340, near: 110, wind: .85, dmg: 13, rest: 5.5 }, { do: 'lob', how: 'hurl', far: 420, near: 130, wind: .8, dmg: 12, rest: 2.6, r: 56 }] },
  // four legs, a hard head, and no brakes
  goat:    { name: 'Cross goat', beast: 'redgoat', walk: .62, held: null, keep: 60, moves: [{ do: 'swing', far: 46, wind: .5, dmg: 6, rest: 1.1, reach: 54, push: 190 }, { do: 'charge', how: 'dive', far: 300, near: 70, wind: .75, dmg: 9, rest: 2.6, secs: .8, puff: 1.3 }] },
  goatlord: { name: 'Goat Lord', walk: .44, held: 'staff', keep: 90, big: 1.2, heavy: 1, moves: [{ do: 'swing', far: 74, wind: .75, dmg: 12, rest: 1.1, reach: 88, push: 280, combo: .35, then: [{ wind: .6, how: 'rise', dmg: 9 }] }, { do: 'charge', how: 'dive', far: 380, near: 110, wind: .9, dmg: 14, rest: 3, secs: .9, puff: 1.5 }, { do: 'bottle', how: 'hurl', far: 400, near: 80, wind: .9, dmg: 8, rest: 3.4, r: 46 }, { do: 'quake', how: 'stomp', far: 190, below: .5, wind: 1.1, dmg: 13, rest: 3.5, r: 120 }] },
  // the ones who do what you do
  duelist: { name: 'Warrior', like: 'warrior', walk: .58, held: 'sword', keep: 40, moves: [{ do: 'whirl', how: 'spin', far: 74, wind: .8, dmg: 9, rest: 4.5, r: 84, push: 240 }, { do: 'swing', far: 58, wind: .45, dmg: 8, rest: .9, reach: 66, push: 130, feint: .3, combo: .45, then: [{ wind: .34, how: 'rise', dmg: 6 }, { wind: .62, how: 'finish', dmg: 9, push: 220 }] }, { do: 'charge', how: 'dive', far: 280, near: 120, wind: .65, dmg: 8, rest: 5, secs: .7, puff: .8 }] },
  archer:  { name: 'Hunter', like: 'hunter', walk: .52, held: 'bow', keep: 190, moves: [{ do: 'hop', how: 'flip', far: 64, wind: .3, dmg: 0, rest: 3.4 }, { do: 'volley', how: 'shoot', far: 340, near: 60, wind: .95, dmg: 6, rest: 3.6, speed: 340, n: 3, spread: .34 }, { do: 'shot', how: 'shoot', far: 400, wind: .7, dmg: 8, rest: 1.5, speed: 380 }] },
  knight:  { name: 'Paladin', like: 'paladin', walk: .42, held: 'hammer', keep: 38, shield: .85, moves: [{ do: 'swing', far: 56, wind: .65, dmg: 9, rest: 1.3, reach: 64, push: 240, combo: .4, then: [{ wind: .8, how: 'slam', dmg: 10 }] }, { do: 'wave', how: 'stomp', far: 240, near: 70, wind: .9, dmg: 9, rest: 4.5, n: 5, gap: 44, r: 26 }] },
  mender:  { name: 'Priest', like: 'priest', walk: .46, held: 'holy', keep: 210, heals: 20, moves: [{ do: 'mend', how: 'raise', far: 900, wind: 1.1, rest: 4.5 }, { do: 'blast', how: 'callsky', far: 380, wind: 1.1, dmg: 9, rest: 2.4, r: 44 }] },
  // the ones who don't
  roper:   { name: 'Roper', walk: .5, held: 'hook', keep: 120, moves: [{ do: 'swing', far: 50, wind: .5, dmg: 7, rest: 1, reach: 58, push: 150 }, { do: 'reel', how: 'yank', far: 260, near: 80, wind: .85, dmg: 4, rest: 4 }] },
  netter:  { name: 'Netter', walk: .46, held: 'spear', keep: 130, moves: [{ do: 'swing', far: 62, wind: .55, dmg: 7, rest: 1.2, reach: 74, push: 160 }, { do: 'net', how: 'hurl', far: 320, near: 70, wind: .8, dmg: 4, rest: 3.6, speed: 300, slow: 1.8 }] },
  sneak:   { name: 'Sneak', walk: .66, held: 'kick', keep: 120, moves: [{ do: 'swing', far: 46, wind: .4, dmg: 7, rest: 1.1, reach: 54, push: 130, feint: .4 }, { do: 'vanish', how: 'dive', far: 330, near: 60, wind: .45, dmg: 0, rest: 3.8 }] },
  brewer:  { name: 'Brewer', walk: .44, held: 'grenade', keep: 170, moves: [{ do: 'swing', far: 40, wind: .5, dmg: 6, rest: 1.2, reach: 50, push: 220 }, { do: 'bottle', how: 'hurl', far: 380, wind: .85, dmg: 8, rest: 3, r: 46, leaves: { do: 'field', secs: 4, r: 52, dmg: 4, slow: .7, color: '#a8d84a' } }] },
  drummer: { name: 'Drummer', walk: .46, held: 'kick', keep: 150, moves: [{ do: 'drum', how: 'roar', far: 900, wind: .9, rest: 7 }, { do: 'swing', far: 50, wind: .55, dmg: 8, rest: 1, reach: 58, push: 180 }] },
  tinker:  { name: 'Tinkerer', walk: .48, held: 'kick', keep: 150, moves: [{ do: 'turret', how: 'plant', far: 420, wind: 1, rest: 6, leaves: { do: 'lamp', secs: 7, every: 1.7, dmg: 5, far: 300, color: '#ff9a5a', sprout: 1 } }, { do: 'swing', far: 48, wind: .5, dmg: 7, rest: 1, reach: 56, push: 150 }] },
  roller:  { name: 'Roller', walk: .42, held: 'kick', keep: 180, moves: [{ do: 'swing', far: 46, wind: .5, dmg: 7, rest: 1.1, reach: 56, push: 200 }, { do: 'roll', how: 'shove', far: 400, near: 60, wind: .8, dmg: 10, rest: 2.8, speed: 270 }] },
  // you can't block a hug. Get out of the way of it
  hugger:  { name: 'Hugger', walk: .56, held: 'kick', keep: 36, big: 1.12, moves: [{ do: 'hug', how: 'dive', far: 66, wind: .75, dmg: 4, rest: 3.6, sly: 1 }, { do: 'swing', far: 50, wind: .6, dmg: 8, rest: 1.2, reach: 60, push: 170 }] },
  // over your head. Jump up and hit it, shoot it, or wait for it to come down at you
  kiter:   { name: 'Kite rider', walk: .5, held: 'kick', keep: 90, fly: 84, moves: [{ do: 'swoop', how: 'dive', far: 260, near: 40, wind: .7, dmg: 9, rest: 2.6 }, { do: 'lob', how: 'hurl', far: 300, wind: .8, dmg: 8, rest: 2.4, r: 44 }] },
  // not a person. It stands there and makes a noise, and people come
  horn:    { name: 'Horn', walk: 0, held: null, keep: 0, heavy: 1, post: 1, moves: [{ do: 'call', far: 4000, wind: 1.3, rest: 6 }] },
  // bosses with a class of their own
  champion: { name: 'Champion', like: 'warrior', walk: .4, held: 'axe', keep: 48, big: 1.35, heavy: 1, moves: [{ do: 'swing', far: 76, wind: .85, dmg: 18, rest: 1, reach: 92, push: 340, late: .25, combo: .4, then: [{ wind: .6, how: 'rise', dmg: 11 }] }, { do: 'whirl', how: 'spin', far: 110, below: .6, wind: 1, dmg: 11, rest: 5, r: 112, push: 320 }, { do: 'wave', how: 'stomp', far: 380, near: 110, wind: .9, dmg: 8, rest: 4.5, n: 7, gap: 46, r: 28 }, { do: 'charge', how: 'dive', far: 340, near: 110, wind: .85, dmg: 12, rest: 5.5 }] },
  warden:  { name: 'Warden', like: 'paladin', walk: .32, held: 'hammer', keep: 48, big: 1.35, heavy: 1, moves: [{ do: 'swing', far: 76, wind: .9, dmg: 14, rest: 1.2, reach: 92, push: 340, late: .3 }, { do: 'quake', how: 'stomp', far: 190, below: .55, wind: 1.1, dmg: 14, rest: 5, r: 120 }, { do: 'wave', how: 'stomp', far: 420, near: 100, wind: 1, dmg: 9, rest: 4, n: 8, gap: 46, r: 30 }] },
  groundskeeper: { name: 'Groundskeeper', walk: .34, held: 'kick', keep: 48, big: 1.35, heavy: 1, moves: [{ do: 'turret', how: 'plant', far: 420, near: 60, wind: 1, rest: 9, leaves: { do: 'lamp', secs: 8, every: 1.6, dmg: 6, far: 320, color: '#ff9a5a', sprout: 1 } }, { do: 'swing', far: 76, wind: .85, dmg: 17, rest: 1, reach: 92, push: 340, late: .25 }, { do: 'quake', how: 'stomp', far: 200, below: .5, wind: 1.1, dmg: 14, rest: 5, r: 120 }, { do: 'wave', how: 'stomp', far: 380, near: 110, wind: .95, dmg: 9, rest: 4.5, n: 7, gap: 46, r: 28 }] },
};
const LEVEL = { easy: { rest: 1.15, dmg: 1 }, normal: { rest: .85, dmg: 1.2 } }, TOUGH = 2.2; // enemies' health numbers in quest.js are times this
/**
 * How hard the player wants it. It never gives anybody more health: it changes how much warning you get and how often they come.
 *   wind: how long they show a move first. rest: how long they wait after it. turns, far: how many may go for you at once, up close and from a distance.
 *   gap: seconds between one starting on you and the next. flank: they get behind you. brace: how often somebody you've thrown lands with their guard up. mend: how much a friend who heals gives back.
 */
export const HARD = {
  easy:   { name: 'Easy', about: 'They warn you for longer, wait their turn, and hit softer', wind: 1.35, rest: 1.35, dmg: .7, turns: 1, far: 1, gap: .7, flank: 0, brace: 0, mend: 1.3, bluff: 0 },
  normal: { name: 'Normal', about: 'They take turns and get behind you. Block, and pick your moment', wind: 1, rest: .9, dmg: 1.2, turns: 2, far: 1, gap: .35, flank: .5, brace: .25, mend: 1, bluff: 1 },
  hard:   { name: 'Hard', about: 'Quick, rude, and all at once. And they guard', wind: .8, rest: .65, dmg: 1.85, turns: 3, far: 2, gap: .15, flank: 1.2, brace: .5, mend: .7, bluff: 1.6 },
};
/**
 * People who can fight beside you, for the day somebody does: nobody goes with you now. They get stronger as you do, but slower than you do, so the fight is always yours.
 *   tank: stands in front, shouts, and takes what was coming to you. healer: stands behind, patches you up first, and gets the others back on their feet.
 */
export const ROLES = {
  tank:   (l) => ({ hp: 150 + 14 * l, F: { walk: .66, keep: 40, moves: [{ do: 'swing', far: 56, wind: .45, dmg: 13 + l, rest: 1.2, reach: 64, push: 190 }] } }),
  healer: (l) => ({ hp: 75 + 7 * l, heals: 14 + 2 * l, F: { walk: .7, keep: 90, moves: [{ do: 'turnip', far: 300, wind: .4, dmg: 8 + .7 * l, rest: 2.2, speed: 420 }] } }),
};
const MEND = { do: 'mend', wind: .7, rest: 1.2 }, SHOUT = { do: 'shout', wind: .35, rest: .6 };

/** Shots go through leaves and planks, the things you can climb. */
const THIN = [B.leaf, B.plank, B.dark_plank], blocked = (L, x, y) => { const b = L.get(Math.floor(x / CELL), L.row(y)); return !!BLOCKS[b].solid && !THIN.includes(b); };
export class Brawl {
  /**
   * hero: the unit you're already walking around as. loads: { attack, one, two }.
   * foes: [{ name, kind, hp, x, y }], friends: [{ name, x, y }]. bounds: how far anyone can go, in field units.
   */
  constructor({ land, hero, water = 999, hp = BASE.health, force = BASE.force, lives = 1, power = 1, quick = 1, loads, arm, foes = [], friends = [], bounds = [0, land.w], level = 'normal', hard = 'normal', rng = Math.random, gifts: G = {}, prizes = false, things = [], ward = null, hold = 0, breath = { left: 1, out: false, rest: 0 }, chest = 1 }) {
    Object.assign(this, { breath, chest, land, water, bounds, power, quick, loads, rng, t: 0, shots: [], marks: [], props: [], decoys: [], events: [], over: null, level: LEVEL[level] ?? LEVEL.normal, turn: 0, dealt: { you: 0, pals: 0 }, charge: null, swift: 0, sip: 0, combo: 0, best: 0, comboT: 0, chain: 0, chainT: 0, loot: [], later: [], prizes, hold, soon: null });
    this.base = this.level; this.toughen(hard); this.brew = null; this.plain = { power, quick }; this.g = derive(this.raw = { far: 0, close: 0, air: 0, show: 0, static: 0, drink: 0, echo: 0, burn: 0, rest: 0, caught: 0, steam: 0, soul: 0, pet: 0, back: 0, ...Object.fromEntries(TIMES.map((k) => [k, 1])), ...G, block: G.block || undefined }); this.quick = quick * this.g.rate;
    this.hand = wield(SKILLS[loads.attack], arm);
    this.me = { you: true, lives, rise: 0, side: 0, u: hero, hp, maxHp: hp, force, maxForce: force, cool: { attack: 0, one: 0, two: 0, three: 0, four: 0, dodge: 0 }, wait: { attack: 1, one: 1, two: 1, three: 1, four: 1, dodge: 1 }, roll: null, hug: null, carry: null, sharp: 0, airs: 0, safe: 0, guard: 0, take: 1, slow: 0, frozen: 0, firedAt: -9, hitAt: -9, el: 0, held: this.hand.held, ward: ofLight(this.hand) ? 'ward' : 'brace' };
    const body = this.newBody = (f, side) => { const sim = new Sim({ land, roam: true, crates: false, teams: [{ faction: 'vanguard', fighters: [{ name: f.name, x: f.x, y: f.y }] }, { faction: 'tide', fighters: [] }] }), u = sim.units[0]; u.face = side ? -1 : 1; return { sim, u, side, name: f.name, home: [f.x, f.y], safe: 0, guard: 0, take: 1, slow: 0, frozen: 0, firedAt: -9, hitAt: -9, el: 0, rest: .5 + this.rng() * .8, act: null, stuck: 0, cools: [] }; };
    this.foes = foes.map((f) => { const kind = FOES[f.kind] ? f.kind : 'grunt', P = par(f.lvl ?? 1), m = Math.round(f.hp * TOUGH * P.hits * (f.boss ? BOSS.hp : 1) * (1 + .12 * friends.length)); return { ...body(f, 1), kind, lvl: f.lvl ?? 1, hits: P.holds * (f.boss ? BOSS.dmg : 1), F: FOES[kind], hp: m, maxHp: m, held: FOES[kind].held, big: FOES[kind].big ?? 1, trick: f.trick, purse: 0, moves: 0, boss: f.boss, wave: f.wave ?? 0 }; }); this.cast = this.foes; this.later = this.foes.filter((f) => f.wave); this.foes = this.foes.filter((f) => !f.wave);
    this.friends = friends.map((f) => { const R = ROLES[f.role]?.(f.lvl ?? 1) ?? { hp: 90, F: { walk: .62, keep: 40, moves: [{ do: 'swing', far: 54, wind: .3, dmg: 6, rest: 1.1, reach: 62, push: 90 }] } }; return { ...body(f, 0), kind: 'friend', role: f.role, ...R, maxHp: R.hp, held: 'kick', big: 1, wait: 2 }; });
    if (ward) this.friends.push(this.ward = { ...body(ward, 0), kind: 'ward', art: ward.art, F: { walk: 0, keep: 0, post: 1, moves: [] }, hp: ward.hp, maxHp: ward.hp, held: null, big: 1, wait: 0 });
    this.things = things.map((t) => ({ k: t.k, S: THINGS[t.k], x: t.x, y: t.y, vx: 0, vy: 0, turn: 0, as: 'still', t: 0, hit: new Set() }));
  }
  /** How hard they try. It can change in the middle of a fight. */
  toughen(k) { const H = this.H = HARD[k] ?? HARD.normal; this.level = { rest: this.base.rest * H.rest, dmg: this.base.dmg * H.dmg }; }
  get fighting() { return this.cast.length > 0; }
  up(side) { return side ? this.foes.filter((f) => f.hp > 0) : [...(this.me.hidden > 0 ? [] : [this.me]), ...this.friends, ...this.decoys].filter((f) => f.hp > 0); }
  nearest(f, far = 1e4) { let b = null, d = far; for (const q of this.up(1 - f.side)) { const e = Math.hypot(q.u.x - f.u.x, (q.u.y - f.u.y) * 1.4) - (q.kind === 'decoy' ? 220 : q.kind === 'ward' ? 130 : q.you ? 60 : q.role === 'tank' ? 50 : q.role === 'healer' ? -70 : 0); if (e < d) { d = e; b = q; } } return b; }

  /** Who somebody is after. Whoever shouted at them last, if they're still cross about it. */
  target(f) { return f.cross > 0 && f.crossAt?.hp > 0 ? f.crossAt : this.nearest(f); }
  /** Is there room for one more to go for you? Up close and from far away are counted apart. A boss never waits, but everybody else counts them. */
  room(f, M) {
    if (f.boss) return true; if (this.t < this.turn) return false; const far = (m) => !['swing', 'charge', 'whirl', 'quake', 'hug', 'swoop'].includes(m.do); if (['mend', 'drum', 'hop', 'turret', 'call'].includes(M.do)) return true;
    return this.foes.filter((q) => q !== f && q.hp > 0 && (q.rush ? !far(M) : q.act?.q?.you && far(q.act.move) === far(M))).length < (far(M) ? this.H.far : this.H.turns);
  }
  /** Where you stand in the queue for hitting somebody. Whoever has just had a go lets the next one in. */
  place(f, q) { const at = (v) => Math.abs(v.u.x - q.u.x) + Math.max(0, v.rest) * 60 + (v.act ? -200 : 0); return this.foes.filter((v) => v.hp > 0 && v.F.keep < 100 && !v.boss && this.target(v) === q).sort((a, b) => at(a) - at(b)).indexOf(f); }

  // ---------- you ----------
  /** el is the angle you're pointing at, up from flat, or null to let the game aim. targets: other things worth aiming at, as [x, y]. */
  aim(el, face, S, targets = []) {
    const u = this.me.u; if (el != null) return [clamp(el, -1.4, 1.5), face || u.face];
    const x0 = u.x, y0 = u.y - CHEST, all = [...this.up(1).map((f) => [f.u.x + f.u.vx * .1, f.u.y - 26 * f.big]), ...targets], score = ([x, y]) => Math.hypot(x - x0, y - y0) + (Math.sign(x - x0) === u.face ? 0 : 110), t = all.filter((q) => Math.hypot(q[0] - x0, q[1] - y0) < 520).sort((p, q) => score(p) - score(q))[0];
    if (!t) return [S.drop ? .5 : 0, u.face]; const dx = Math.abs(t[0] - x0) || 1, dy = y0 - t[1], v = S.speed ?? 500, f = Math.sign(t[0] - x0) || u.face; if (!S.drop) return [Math.atan2(dy, dx), f];
    const g = S.drop, k = v ** 4 - g * (g * dx * dx + 2 * dy * v * v); return [k < 0 ? .8 : Math.atan2(v * v - Math.sqrt(k), g * dx), f]; // the flatter of the two throws that get there
  }
  /** What a button does. The attack is whatever you know, done with whatever you're holding. */
  /** Skills that hit people with your shield hit harder with a better one. */
  bash(S) { return S.bash ? 1 + Math.max(0, this.g.stop - .7) : 1; }
  skill(slot) { return slot === 'attack' ? this.hand : SKILLS[this.loads[slot]]; }
  /** Uses up some stamina. chest: how much more of it you have than when you started. Swinging when there is none left still works, but not as hard, and it doesn't stop you getting your breath back. */
  tire(n) { const B = this.breath; if (n <= 0 || B.out) return !B.out; B.left -= n / this.chest; B.rest = BREATH.wait; if (B.left <= 0) { B.left = 0; B.out = true; this.events.push(['empty', this.me, 'air']); } return true; }
  /** Pays for a basic attack, out of whichever bar it runs on, and says how hard it lands. With the bar empty you still get something: a tired swing, or a spell that's mostly sparks. */
  pay(S) { const m = this.me, n = spell(S); if (!n) return sweat(S) && !this.tire(sweat(S)) ? BREATH.tired : 1; if (m.force >= n) { m.force -= n; return 1; } if (this.t - (this.dry ?? -9) > 1.2) { this.dry = this.t; this.events.push(['empty', m]); } return BREATH.tired; }
  /** Press a button: slot is attack, one or two. A chargeable attack starts here and goes on release(). */
  press(slot, o = {}) {
    const m = this.me; if (m.hug) { this.wriggle(); return false; } if (slot === 'dodge') return this.dodge(o); if (m.carry && slot === 'attack') return this.hurl(o);
    const S = this.skill(slot), up = m.block && slot === 'attack' && this.fighting; this.block(false); if (!S || m.hp <= 0 || m.frozen > 0 || this.charge) return false; if (S.blood && this.fighting && m.hp <= S.blood && !(m.cool[slot] > 0)) { if (this.t - (this.dry ?? -9) > .6) { this.dry = this.t; this.events.push(['say', m, 'Not enough of you left']); } return false; } if (m.cool[slot] > 0) { if (m.cool[slot] < .3) this.soon = { slot, o, till: this.t + .3 }; return false; } if (m.carry) this.let(); if (m.force < this.price(S)) { if (this.t - (this.dry ?? -9) > .6) { this.dry = this.t; this.events.push(['empty', m]); } return false; }
    if (up && !(m.ripe > 0)) return this.blow(S, 'up', o); if (S.attack && this.fighting) { const k = this.special(o); if (k === 'dive') return this.dive(S); if (k) return this.blow(S, k, o); } if (S.attack && !S.hold && this.within(o)) return this.blow(S, this.next(), o);
    if (S.hold) { this.charge = { slot, t: 0, max: S.hold }; return true; } return this.use(slot, S, o, 0);
  }
  release(o = {}) { const c = this.charge; if (!c) return false; this.charge = null; if (this.me.hp <= 0 || this.me.frozen > 0) return false; const S = this.skill(c.slot), full = clamp(c.t / c.max, 0, 1); return full < .3 && this.within(o) ? this.blow(S, this.next(), o) : this.use(c.slot, S, o, full); }
  /** The blows that aren't part of a run. Down and attack is low on the ground and a dive in the air; one off the back of a sprint or a dodge goes straight through people. */
  special({ down, run }) { const m = this.me, u = m.u; if (m.ripe > 0 && u.ground) { m.ripe = 0; return 'riposte'; } if (down) return u.ground ? 'low' : m.slam ? null : 'dive'; return u.ground && (run || m.fresh > 0) && this.up(1).some((q) => Math.abs(q.u.x - u.x) < 130 && Math.abs(q.u.y - u.y) < 60) ? 'dash' : null; }
  /** Where you are in the run. Off the ground there's a different one: two to keep you both up there, and one to end it. */
  next() { const m = this.me; return m.u.ground ? this.chain % this.run.length : ['air', 'air2', 'spike'][m.airs % 3]; }
  get run() { return RUNS[runOf(this.hand)].steps; }
  /** Is somebody, or something of theirs, close enough to hit by hand, on the side you're pointing? A blade lets you step in a bit. */
  within({ el = null, face = 0 } = {}) {
    if (!this.fighting) return false; const u = this.me.u, f = el == null ? 0 : face, far = this.hand.do === 'swing' ? 80 : 54, ahead = (dx) => !f || Math.sign(dx) === f || Math.abs(dx) < 14; if (this.shots.some((s) => s.side && Math.abs(s.x - u.x) < 78 && Math.abs(s.y - u.y + 26) < 44 && Math.sign(s.vx) === Math.sign(u.x - s.x) && ahead(s.x - u.x))) return true;
    return !(el != null && Math.abs(el) > 1) && (this.up(1).some((q) => { const dx = q.u.x - u.x; return Math.abs(dx) < far + 6 * q.big && Math.abs(q.u.y - u.y) < 60 && ahead(dx); }) || this.things.some((t) => t.as === 'still' && Math.abs(t.x - u.x) < 46 && Math.abs(t.y - u.y) < 40 && ahead(t.x - u.x)));
  }
  /** One blow. k is a number along the run, or the name of one of the EXTRA ones. */
  blow(S, k, { el = null, face = 0 } = {}) {
    if (S.cycle) S = this.turnOver(S);
    const m = this.me, u = m.u, run = this.run, n = typeof k === 'number' ? k : null, Z = n != null ? run[n] : EXTRA[k], last = n === run.length - 1, blade = S.do === 'swing', near = this.up(1).filter((q) => Math.abs(q.u.x - u.x) < 100).sort((p, q) => Math.abs(p.u.x - u.x) - Math.abs(q.u.x - u.x))[0], heft = S.heft ?? 1, tired = this.pay(S), base = clamp(S.dmg / heft * (blade ? 1 : S.n ?? 1), 11, blade ? 26 : 16) * heft * tired, rate = (blade ? 1 : S.pace ?? 1) * this.g.rate * (this.swift > 0 ? .7 : 1) * (m.dug > 0 ? .5 : 1);
    u.face = (el != null && face) || (near ? Math.sign(near.u.x - u.x) : 0) || u.face; const gap = near ? Math.abs(near.u.x - u.x) : 0; m.held = S.held ?? m.held; m.el = k === 'up' ? 1.1 : 0; m.how = Z.how; m.firedAt = this.t; m.cool.attack = m.wait.attack = (Z.wait ?? (last ? .5 : blade ? S.wait * .85 : .27) * (Z.pace ?? 1)) * rate; m.fresh = 0;
    if (Z.go) { m.lunge = { t: .16, dir: u.face, go: Z.go }; } else if (blade && u.ground && !Z.back && gap > 46) m.lunge = { t: .08, dir: u.face, go: Math.min(300, gap * 3.4) }; // step in
    let hard = base * this.power * (Z.dmg ?? 1); if (m.sharp > 0) { hard *= 1.5; m.sharp = 0; this.events.push(['say', m, 'And back!']); } if (n != null && m.mix > 0) { hard *= 1.35; m.mix = 0; this.events.push(['say', m, 'Low, high!']); } const fx = S.burn || S.slow || S.fx || S.el || S.sip || S.drink ? { burn: S.burn, slow: S.slow, fx: S.fx, el: S.el, sip: S.sip, drink: S.drink } : null, reach = Math.max(Z.far ?? 64, blade ? S.reach * (Z.reach ?? 1) : 0) + (gap > 60 && blade ? 20 : 0);
    this.events.push(['slash', m, k, Z.arc]); const back = this.bat(reach), hit = this.sweep(m, { dmg: hard, reach, round: Z.round, push: last && S.fx?.[0] === 'push' ? Math.max(Z.push ?? 0, S.fx[2]) : Z.push ?? 30, lift: Z.lift ?? 0, S: fx, Z: k === 0 || k === 'dash' ? { ...Z, first: 1 } : Z }), knock = this.knock(reach);
    if (Z.quake) this.around(u.x + u.face * 34, u.y, Z.quake, hard * .4, 260, 'slam'); if (Z.burst) this.around(u.x, u.y - 20, Z.burst, hard * .45, 200, 'nova', S.color ?? '#dff6ff'); if (Z.hover && hit) { u.vy = Math.min(u.vy, -150 + 26 * m.airs); m.airs++; }
    if (Z.back) { u.vx = -u.face * 300; u.vy = -230; u.ground = false; m.safe = Math.max(m.safe, .3); for (let i = -1; i <= 1; i++) this.shots.push({ x: u.x + u.face * 14, y: u.y - CHEST, vx: u.face * 560 * Math.cos(i * .16), vy: -560 * Math.sin(i * .16), g: 0, side: 0, dmg: hard * .3, r: 10, S: { ...fx, color: S.color ?? '#f2c14e' }, push: 40, splash: 0, life: .5, turn: 0, hops: 0, seek: 0, full: 0, hit: new Set() }); }
    if (hit && last && this.g.fourth) this.shots.push({ x: u.x + u.face * 16, y: u.y - CHEST, vx: u.face * 480, vy: 0, g: 0, side: 0, dmg: base * this.power * .7, r: 20, S: { color: '#dff6ff', shape: 'air' }, push: 120, splash: 0, pierce: 1, life: .5, turn: 0, hops: 0, seek: 0, full: .4, hit: new Set() });
    if (hit && (last || n == null && !Z.hover || k === 'spike')) this.events.push(['smack', u.x + u.face * 34, u.y - 30]); else if (hit || back || knock) this.events.push(['tap']);
    if (k === 'low') { if (hit) m.mix = 1.1; this.chainT = 1; return true; } // you can go on from a low one
    this.chain = n == null ? 0 : hit || knock ? (n + 1) % run.length : n; this.chainT = 1; return true;
  }
  /** Everybody close to a spot who wasn't already caught by the blow itself. */
  around(x, y, r, dmg, lift, kind, color) { this.events.push(['boom', x, y, r, kind, color]); for (const q of this.up(1)) if (this.t - q.hitAt > .01 && Math.abs(q.u.x - x) < r && Math.abs(q.u.y - y) < 60 && q.u.ground) this.hurt(q, dmg, Math.sign(q.u.x - x) * 40, this.me, null, lift); }
  /** Hit something of theirs while it's in the air, and it goes back where it came from. */
  bat(reach) {
    const u = this.me.u; let n = 0; for (const s of this.shots) { const dx = (s.x - u.x) * u.face; if (!s.side || dx < -16 || dx > reach + 16 || Math.abs(s.y - u.y + 26) > 48) continue; const v = Math.hypot(s.vx, s.vy) * 1.4, q = s.by?.hp > 0 && !s.roll ? s.by : null, a = q ? Math.atan2(q.u.y - 26 - s.y, q.u.x - s.x) : u.face > 0 ? 0 : Math.PI; Object.assign(s, { side: 0, vx: Math.cos(a) * v, vy: s.roll ? 0 : Math.sin(a) * v, g: 0, by: null, dmg: Math.max(12, s.dmg * 2) * this.power, push: 160, life: 1.6, hit: new Set(), back: 1 }); n++; this.events.push(['back2', s.x, s.y]); }
    if (n) this.tally(1); return n;
  }
  /** Things lying about get hit too. */
  knock(reach) {
    const u = this.me.u; let n = 0; for (const t of this.things) { const dx = (t.x - u.x) * u.face; if (t.as !== 'still' || dx < -14 || dx > Math.min(74, reach) || Math.abs(t.y - u.y) > 40) continue; n++; this.events.push(['crack', t]); if (t.S.do === 'pot') this.smash(t); else { t.as = 'roll'; t.t = 0; t.vx = u.face * (t.S.do === 'boom' ? 330 : 430); t.hit.clear(); if (t.S.do === 'boom') t.fuse = .8; } } return n;
  }
  /** Down through the air with your weapon first. */
  dive(S) { const m = this.me, u = m.u, heft = S.heft ?? 1, base = clamp(S.dmg / heft, 11, S.do === 'swing' ? 26 : 16) * heft; m.slam = { dmg: base * this.power, r: 60, push: 150, from: u.y, small: 1 }; m.how = 'slam'; m.firedAt = this.t; m.held = S.held ?? m.held; u.vy = 200; m.cool.attack = m.wait.attack = .5; this.events.push(['slash', m, 'dive', 'over']); return true; }
  /** Out of the way. Nothing touches you while you're doing it, and it gets you out of whatever you were in the middle of. */
  dodge() {
    const m = this.me, u = m.u; if (m.hp <= 0 || m.frozen > 0 || m.dash || m.slam || m.roll) return false; if (m.cool.dodge > 0) { this.soon = { slot: 'dodge', o: {}, till: this.t + .25 }; return false; } if (this.breath.out || this.breath.left < BREATH.dodge / this.chest * .6) { if (this.t - (this.dry ?? -9) > .6) { this.dry = this.t; this.events.push(['empty', m, 'air']); } return false; } this.tire(BREATH.dodge); this.block(false); this.charge = null; this.soon = null; m.dug = 0; if (m.carry) this.let();
    const back = !this.want, dir = this.want || -u.face; m.roll = { t: back ? .2 : DODGE.t, dir, near: 0 }; m.safe = Math.max(m.safe, DODGE.safe); m.cool.dodge = m.wait.dodge = this.fighting ? DODGE.wait : DODGE.stroll; m.cool.attack = 0; m.how = back ? 'flip' : 'roll'; m.firedAt = this.t; if (back) { u.vy = -150; u.ground = false; } else { u.face = dir; u.vy = Math.min(u.vy, 0); } this.events.push(['dodge', m]); return true;
  }
  /** Somebody has hold of you. Press anything, a lot. */
  wriggle() { const m = this.me, H = m.hug; if (!H || this.t - (H.last ?? -1) < .04) return; H.last = this.t; this.events.push(['wriggle', m]); if (++H.n >= 5) { m.hug = null; m.safe = Math.max(m.safe, .5); this.daze(H.by, 1.6, 'Oh.'); H.by.u.vx = Math.sign(H.by.u.x - m.u.x) * 160; } }

  // ---------- picking things up, and people ----------
  /** What you'd pick up if you tried: something lying about, or somebody who's dizzy, wide open, or looking the other way. */
  handy() {
    const m = this.me, u = m.u; if (!this.fighting || m.hp <= 0 || m.carry || m.hug || !u.ground) return null; const near = (x, y) => Math.abs(x - u.x) < 48 && Math.abs(y - u.y) < 40, by = (x) => Math.abs(x - u.x);
    const q = this.up(1).filter((v) => !v.F.heavy && !v.boss && !v.u.loose && near(v.u.x, v.u.y) && (v.dizzy > 0 || v.frozen > 0 || v.open > 0 || (!v.act && v.u.face === Math.sign(v.u.x - u.x)))).sort((a, b) => by(a.u.x) - by(b.u.x))[0]; if (q) return { q };
    const t = this.things.filter((v) => v.as === 'still' && near(v.x, v.y)).sort((a, b) => by(a.x) - by(b.x))[0]; return t ? { t } : null;
  }
  grab(o = {}) {
    const m = this.me; if (m.hug) { this.wriggle(); return false; } if (m.carry) return this.hurl(o); const c = this.handy(); if (!c || m.frozen > 0 || m.dash || m.slam) return false; this.block(false); this.charge = null; m.carry = { ...c, secs: 0 }; if (c.q) { c.q.act = c.q.rush = null; c.q.carried = true; c.q.brace = 0; } else { c.t.as = 'held'; c.t.turn = 0; } this.events.push(['lift', m, c.q ?? c.t]); return true;
  }
  /** Put it down. */
  let() { const c = this.me.carry; if (!c) return; this.me.carry = null; if (c.q) { c.q.carried = false; c.q.u.vy = 0; c.q.rest = Math.max(c.q.rest, .6); } else { c.t.as = 'fly'; c.t.vx = c.t.vy = 0; c.t.soft = 1; } }
  hurl({ el = null, face = 0 } = {}) {
    const m = this.me, u = m.u, c = m.carry, f = (el != null && face) || this.want || u.face; if (m.cool.attack > 0) return false; m.carry = null; u.face = f; m.how = 'hurl'; m.firedAt = this.t; m.cool.attack = m.wait.attack = .45; this.events.push(['toss', m]); const a = el == null ? .08 : clamp(el, -.3, 1.1);
    if (c.q) { const q = c.q; q.carried = false; q.u.y = u.y - 30; q.open = 1; this.hurt(q, 12 * this.power, f * 300, m, null, 170); q.u.vx = f * 560 * Math.cos(a); q.u.vy = -120 - 420 * Math.sin(Math.max(0, a)); q.u.loose = true; q.thrown = { t: .8, dmg: 20 * this.power, dir: f, hit: new Set([q]) }; if (this.rng() < .5) this.events.push(['say', q, ['Wheee', 'Not again', 'Put me d-'][Math.floor(this.rng() * 3)]]); }
    else { const t = c.t; Object.assign(t, { as: 'fly', x: u.x + f * 14, y: u.y - 44, vx: f * 600 * Math.cos(a), vy: -40 - 600 * Math.sin(a), t: 0, soft: 0 }); t.hit.clear(); if (t.S.do === 'boom') t.fuse = 1.1; } return true;
  }
  /** It's finished. Some of them had something in. */
  smash(t) {
    if (t.done) return; t.done = true; const { S } = t; if (S.do === 'boom') { this.events.push(['boom', t.x, t.y - 16, S.r, 'boom', S.col]); for (const q of this.up(1)) if (Math.hypot(q.u.x - t.x, q.u.y - 22 - t.y) < S.r + 12) this.hurt(q, S.dmg * this.power, (Math.sign(q.u.x - t.x) || 1) * 240, this.me, null, 280); for (const o of this.things) if (o !== t && o.as === 'still' && Math.abs(o.x - t.x) < S.r) { if (o.S.do === 'boom') { o.as = 'roll'; o.vx = 0; o.fuse = .25; } else this.smash(o); } }
    else this.events.push(['shatter', t.x, t.y, S.col]); if (S.do === 'pot' && this.prizes) { this.drop({ u: { x: t.x, y: t.y } }, this.rng() < .3 ? 'food' : 'coin'); if (this.rng() < .5) this.drop({ u: { x: t.x, y: t.y } }, 'coin'); }
  }
  /** Barrels roll, pots break, and kegs do what kegs do. */
  clutter(dt) {
    const m = this.me; for (const t of this.things) {
      const { S } = t; t.at = [t.x, t.y]; t.t += dt; if (t.fuse != null && t.as !== 'held' && (t.fuse -= dt) <= 0) { this.smash(t); continue; } if (t.as === 'still') continue; if (t.as === 'held') { t.x = m.u.x; t.y = m.u.y - 62; continue; }
      const x = t.x + t.vx * dt, wall = x < this.bounds[0] || x > this.bounds[1] || blocked(this.land, x + Math.sign(t.vx) * 12, t.y - 16);
      for (const q of this.up(1)) if (!t.soft && !t.hit.has(q) && Math.abs(q.u.x - t.x) < 26 * (q.big ?? 1) && t.y > q.u.y - 62 * (q.big ?? 1) && t.y - 34 < q.u.y) { t.hit.add(q); if (S.do === 'boom') { this.smash(t); break; } this.hurt(q, S.dmg * this.power, Math.sign(t.vx) * 170, m, S.slow ? { slow: S.slow } : null, 240); this.events.push(['smack', q.u.x, q.u.y - 30]); if (S.do === 'pot' || t.hit.size > 3) { this.smash(t); break; } if (t.as === 'fly') t.vx *= .8; } if (t.done) continue;
      if (wall) { if (t.soft || S.do === 'boom') { t.vx = 0; if (t.soft) t.x = clamp(t.x, ...this.bounds); } else { this.smash(t); continue; } } else t.x = x; t.turn += t.vx * dt / 17;
      if (t.as === 'fly') { t.vy += 1000 * dt; const g = this.land.floorAt(t.x, t.y - 30), y = t.y + t.vy * dt; if (g != null && t.vy > 0 && y >= g) { t.y = g; t.vy = 0; if (t.soft) { t.as = 'still'; t.turn = 0; t.vx = 0; } else if (S.do === 'pot') this.smash(t); else { t.as = 'roll'; t.t = 0; t.vx *= .7; } } else t.y = y; }
      else { const g = this.land.floorAt(t.x, t.y - 26); if (g == null || g - t.y > 30) { t.as = 'fly'; t.vy = 0; } else t.y = g; t.vx -= Math.sign(t.vx) * Math.min(Math.abs(t.vx), (S.do === 'boom' ? 420 : 170) * dt); if (Math.abs(t.vx) < 45 && S.do !== 'boom') { t.as = 'still'; t.vx = 0; t.hit.clear(); } }
      if (t.y > this.water + 60) t.done = true;
    } if (this.things.some((t) => t.done)) this.things = this.things.filter((t) => !t.done);
    const c = m.carry; if (c) { c.secs += dt; if (m.hp <= 0 || (c.q && (c.q.hp <= 0 || c.secs > 2.4))) { const q = c.q; this.let(); if (q?.hp > 0) this.events.push(['say', q, 'Ha!']); } else if (c.q) { const u = c.q.u; u.x = m.u.x; u.y = m.u.y - 46; u.vx = u.vy = 0; u.ground = false; u.loose = false; } }
    for (const q of this.foes) { const T = q.thrown; if (T && !T.wall && q.hp > 0 && (q.u.x <= this.bounds[0] + 2 || q.u.x >= this.bounds[1] - 2 || blocked(this.land, q.u.x + T.dir * 14, q.u.y - 30))) { T.wall = 1; this.hurt(q, 10 * this.power, 0, m); this.daze(q, 1.1, 'Splat'); this.events.push(['splat', q.u.x, q.u.y]); } if (q.spiked && (q.u.ground || q.u.vy < 0)) { q.spiked = 0; q.air = 9; this.around(q.u.x, q.u.y, 66, 9 * this.power, 180, 'slam'); if (q.hp > 0) this.daze(q, .9, 'Oof!'); } }
    const H = m.hug; if (H) { H.t -= dt; const f = H.by; m.u.vx = 0; m.u.x = clamp(f.u.x + f.u.face * 20, ...this.bounds); f.rest = Math.max(f.rest, 1.4); if ((H.tick -= dt) <= 0) { H.tick = .4; m.safe = 0; const was = m.block; m.block = false; this.hurt(m, H.dmg, 0, f); m.safe = 0; m.block = was; } if (H.t <= 0 || f.hp <= 0 || f.dizzy > 0 || f.frozen > 0 || m.hp <= 0 || f.u.loose) { m.hug = null; m.safe = Math.max(m.safe, .5); } }
  }
  use(slot, S, { el = null, face = 0, targets } = {}, full) {
    if (S.cycle) S = this.turnOver(S); const m = this.me, u = m.u, [e, f] = this.aim(el, face, S, targets), k = 1 + full * 2.2, hot = this.g.knack === 'reaver' && !S.attack && S.dmg > 0 && m.force >= m.maxForce - .5, tired = this.pay(S), dmg = (S.dmg ?? 0) * tired * k * (hot ? this.knack.full : 1) * this.power;
    const echo = !S.attack && this.g.echo && this.rng() < this.g.echo; if (hot) this.events.push(['say', m, 'Lost my temper!']); if (echo) this.events.push(['say', m, 'Free!']); else m.force -= this.price(S); m.cool[slot] = m.wait[slot] = S.wait * (S.attack ? this.g.rate * (m.dug > 0 ? .5 : 1) : this.quick) * (this.swift > 0 ? .6 : 1); if (S.blood && this.fighting) { m.hp = Math.max(1, m.hp - S.blood); this.events.push(['gave', m, S.blood]); } if (S.do !== 'dash') u.face = f; m.el = e; m.held = S.held ?? m.held; m.how = S.attack ? null : S.move ?? null; m.firedAt = this.t; this.events.push(['use', S, u.x, u.y, full]);
    if (S.do === 'bolt') for (let i = 0, n = S.n ?? 1; i < n; i++) { const a = e + (n > 1 ? (i / (n - 1) - .5) * S.spread : 0), v = S.speed * (S.hold ? 1 + full * .25 : 1); this.shots.push({ x: u.x + f * Math.cos(a) * 16, y: u.y - CHEST - Math.sin(a) * 16, vx: f * Math.cos(a) * v, vy: -Math.sin(a) * v, g: S.drop ?? 0, side: 0, dmg, r: S.hold ? 12 + full * 22 : S.r ?? 11, S, push: (S.push ?? 70) * (1 + full * .6), splash: S.splash ?? 0, pierce: S.pierce, life: S.life ?? 1.5, turn: S.turns ? (S.life ?? 1.5) / 2 : 0, hops: (S.hops ?? 0) + (S.attack ? this.g.split ?? 0 : 0), seek: S.seek ?? 0, full, hit: new Set() }); }
    else if (S.do === 'swing') this.sweep(m, { ...S, dmg, S });
    else if (S.do === 'nova') { const near = S.leech ? this.up(1).filter((q) => Math.hypot(q.u.x - u.x, q.u.y - u.y) < S.r + 12).length : 0; this.blast(u.x, u.y - 20, S.r, dmg, 0, S.push, 'nova', S.color, S); if (near) this.heal(m, near * S.leech); }
    else if (S.do === 'slow') { for (const q of this.up(1)) { q.slow = S.secs * (q.F.heavy ? .6 : 1); if (S.mark) q.marked = S.secs; } this.events.push(['boom', u.x, u.y - 20, 260, 'nova', S.color ?? '#a8e8ff', S]); }
    else if (S.do === 'call') { this.call(S.pal, S); if (S.pal === 'hound' && this.g.pack) this.call('hound2', S); } else if (S.do === 'sic') this.sic(S, dmg); else if (S.do === 'herd') this.herd(S, dmg);
    else if (S.do === 'hide') { this.events.push(['vanish', m]); this.decoy(S.leaves, S.leaves.dmg * this.power); } else if (S.do === 'light') { m.lit = S.secs; this.events.push(['lit', { x: u.x, y: u.y, S }]); } else if (S.do === 'bold') { m.bold = m.guard = S.secs; m.take = S.take; m.spikes = 0; this.events.push(['boom', u.x, u.y - 20, 90, 'nova', S.color]); }
    else if (S.do === 'free') { m.guard = m.free = S.secs; m.take = S.take; this.swift = S.secs; m.force = Math.min(m.maxForce, m.force + 10); this.events.push(['boom', u.x, u.y - 20, 110, 'nova', '#ffe89a']); }
    else if (S.do === 'strike') { const near = this.up(1).filter((q) => Math.abs(q.u.x - u.x) < S.far).sort((p, q) => Math.abs(p.u.x - u.x) - Math.abs(q.u.x - u.x)).slice(0, (S.n ?? 1) + (this.g.noon ?? 0)), at = near.length ? near.map((q) => [q.u.x, q.u.y]) : [[clamp(u.x + f * 140, ...this.bounds), null]]; for (const [x, y] of at) { const g = y ?? this.land.floorAt(x, u.y - 120) ?? u.y; this.marks.push({ x, y: g, r: S.r, t: 0, wait: .28, dmg, side: 0, push: S.lift ? 40 : 160, S, color: S.color ?? '#9ff4ff', kind: 'strike' }); if (this.g.bell) this.marks.push({ x, y: g, r: S.r, t: 0, wait: .72, dmg: dmg * .5, side: 0, push: 120, S, color: S.color ?? '#ffe89a', kind: 'strike' }); } }
    else if (S.do === 'spend') { const all = m.force + (echo ? 0 : this.price(S)), k2 = all <= BASE.force ? all / BASE.force : 1 + (all - BASE.force) / 75, q = this.nearest(m, S.far), x = q ? q.u.x : clamp(u.x + f * 150, ...this.bounds), y = q ? q.u.y : this.land.floorAt(x, u.y - 120) ?? u.y; if (!echo) m.force = 0; this.events.push(['spent', m, Math.round(all)]); this.marks.push({ x, y, r: S.r * (.6 + k2 * .6), t: 0, wait: .5, dmg: dmg * k2, side: 0, push: 300, S, color: S.color, kind: 'strike', huge: 1 }); }
    else if (S.do === 'dare') { m.dared = S; for (const q of ['bare', 'dug', 'cheek']) if (S[q]) m[q] = S[q]; if (S.dug) { u.vx = 0; m.lunge = null; } this.events.push(['dare', m, S]); }
    else if (S.do === 'wave') this.march(m, S, dmg, u.face, 0); else if (S.do === 'flurry') { m.flurry = { n: S.n, i: 0, t: 0, dmg, S, hit: new Map() }; m.safe = Math.max(m.safe, .3); } else if (S.do === 'pull') this.pull(S, dmg);
    else if (S.do === 'lamp' || S.do === 'field') this.plant(m, S, dmg, S.do === 'field' ? 0 : u.face * 26);
    else if (S.do === 'dash') { m.dug = 0; const d = S.back ? -u.face : (this.want ?? 0) || f; u.vx = d * S.go; u.vy = Math.min(u.vy, S.back ? -190 : -60); u.ground = false; m.safe = Math.max(m.safe, S.safe); m.dash = { dir: d, go: S.go, t: S.back ? .22 : S.blink ? .24 : .2, dmg: dmg * this.bash(S), push: S.push ?? 180, blink: S.blink, hit: new Set() }; if (!S.back) u.face = d; }
    else if (S.do === 'guard') { m.guard = S.secs; m.take = S.take; m.spikes = S.spikes ?? 0; m.bold = 0; } else if (S.do === 'mend') { this.heal(m, S.hp); if (this.g.overflow) this.blast(u.x, u.y - 20, 116, 18 * this.power, 0, 220, 'nova', '#ffe89a'); }
    else if (S.do === 'slam') { m.slam = { dmg, r: S.r, push: S.push, from: u.y }; u.vy = u.ground ? -250 : 200; if (u.ground) m.slam.wait = .2; u.ground = false; m.safe = Math.max(m.safe, .5); }
    if (S.hide || S.do === 'hide') m.hidden = S.hide ?? S.secs;
    return true;
  }
  /** The next one of the things an attack takes turns at. */
  turnOver(S) { this.spin = ((this.spin ?? -1) + 1) % S.cycle.length; return { ...S, ...S.cycle[this.spin] }; }
  /** Somebody to fight beside you, for a while. at: where they get up, if it isn't next to you. One of each, except for the ones who used to be somebody else. */
  call(pal, { secs, color }, at = null) {
    const P = PETS[pal], m = this.me, side = this.friends.length % 2 ? -1 : 1, x = clamp(at?.x ?? m.u.x - m.u.face * 46 * side, ...this.bounds), g = this.land.floorAt(x, (at?.y ?? m.u.y) - 40), y = g != null && Math.abs(g - (at?.y ?? m.u.y)) < 70 ? g : m.u.y, k = 1 + this.g.pet, old = pal === 'ghost' ? this.friends.filter((q) => q.pal === pal)[2] : this.friends.find((q) => q.pal === pal); if (old) old.life = 0;
    const hp = Math.round(P.tough * this.power * (this.g.pet ? 2 : 1)), f = { ...this.newBody({ name: P.name, x: y === m.u.y && g !== y ? m.u.x : x, y }, 0), kind: 'friend', pal, F: { ...P.F, moves: P.F.moves.map((q) => ({ ...q, dmg: q.dmg * this.power * k })) }, hp, maxHp: hp, held: P.held, big: 1, wait: 0, life: secs, color }; f.u.face = m.u.face; f.rest = .3; this.friends.push(f); this.events.push(['copy', f, color]); return f;
  }
  /** Sends whatever you have out at the nearest of them. Nothing out? Then it comes for this, and goes again. */
  sic(S, dmg) {
    const m = this.me, q = this.nearest(m, S.far), have = this.friends.filter((f) => f.pal && f.hp > 0 && f.F.beast); if (!q) { this.events.push(['say', m, 'Nobody to get']); return; } const all = have.length ? have : [this.call('hound', { secs: 2.2, color: S.color })];
    for (const [i, f] of all.entries()) { const x = clamp(q.u.x - (Math.sign(q.u.x - f.u.x) || 1) * (26 + i * 14), ...this.bounds), g = this.land.floorAt(x, q.u.y - 40); this.events.push(['streak', f.u.x, f.u.y, x, q.u.y]); f.u.x = x; f.u.y = g != null && Math.abs(g - q.u.y) < 60 ? g : q.u.y; f.u.face = Math.sign(q.u.x - x) || 1; f.at = null; f.act = null; f.rest = .5; f.firedAt = this.t; if (q.hp > 0) this.hurt(q, dmg * (i ? .5 : 1) * (1 + this.g.pet), f.u.face * 60, m, S); } if (q.hp > 0) this.daze(q, S.stun * (q.F.heavy ? .5 : 1), 'Get OFF');
  }
  /** Animals going past. They start behind you, and they go through everybody. */
  herd(S, dmg) { const u = this.me.u; for (let i = 0; i < S.n; i++) this.shots.push({ x: clamp(u.x - u.face * (30 + i * 62), ...this.bounds), y: u.y - 13, vx: u.face * S.speed, vy: 0, g: 0, side: 0, dmg, r: 16, S, push: S.push, splash: 0, pierce: 1, life: 1.9 + i * .1, turn: 0, hops: 0, seek: 0, full: 0, roll: 1, herd: 1, hit: new Set() }); this.events.push(['rush', this.me]); }
  /** The things you've called up have had their time, or have been knocked down: off they go. */
  dismiss(dt) { for (const f of this.friends) if (f.pal && ((f.life -= dt) <= 0 || f.hp <= 0 && this.t - (f.downAt ?? 0) > .5)) { f.hp = 0; f.left = 1; this.events.push(['copy', f, f.color]); } if (this.friends.some((f) => f.left)) this.friends = this.friends.filter((f) => !f.left); }
  /** Life energy, given back to you. */
  fuel(n) { const m = this.me; m.force = Math.min(m.maxForce, m.force + n); }
  /** One after another, along the ground and away from somebody. */
  march(f, S, dmg, dir, side) { const u = f.u; let y = u.y; for (let i = 0; i < S.n; i++) { const x = u.x + dir * (38 + i * S.gap), g = this.land.floorAt(x, y - 60); if (x < this.bounds[0] || x > this.bounds[1] || g == null || Math.abs(g - y) > 60) break; y = g; this.marks.push({ x, y, r: S.r, t: 0, wait: (side ? .3 : .1) + i * .09, dmg, side, push: S.push ?? 60, S, by: side ? f : null, color: side ? '#ff5a4a' : S.color, kind: 'spike' }); } }
  /** A you that isn't. Everybody would rather hit that one. */
  decoy(S, dmg) { const u = this.me.u, x = clamp(u.x + (S.ahead ?? 0) * u.face, ...this.bounds), g = this.land.floorAt(x, u.y - 40), near = g != null && Math.abs(g - u.y) < 30, d = { ...this.newBody({ name: 'you', x: near ? x : u.x, y: near ? g : u.y }, 0), kind: 'decoy', F: { walk: 0, keep: 0, moves: [] }, hp: S.tough, maxHp: S.tough, big: 1, held: this.me.held, life: S.secs, S, dmg }; d.u.face = u.face; this.decoys = [...this.decoys.slice(-1), d]; this.events.push(['copy', d]); }
  pull(S, dmg) {
    const m = this.me, u = m.u, l = this.up(1).filter((v) => Math.abs(v.u.x - u.x) < S.far && Math.abs(v.u.y - u.y) < 150).sort((a, b) => Math.abs(a.u.x - u.x) - Math.abs(b.u.x - u.x)); for (const q of S.all ? l : l.slice(0, 1)) {
      const d = q.u.x - u.x, dir = Math.sign(d) || 1; this.events.push(['yank', m, q, S.color]); this.hurt(q, dmg, 0, m, S); if (q.F.heavy) { if (!S.all) { m.tow = { by: q, t: .7 }; u.vy = -150; u.ground = false; u.face = dir; m.safe = Math.max(m.safe, .35); } this.daze(q, S.stun * .6); continue; }
      q.tow = { by: m, t: .7 }; q.u.vy = -160; q.u.ground = false; if (q.hp > 0) this.daze(q, S.stun); }
  }
  /** Something you leave on the ground: a lamp, a trap, or a circle. side 1 is one of theirs. */
  plant(f, S, dmg, dx = 0) { const u = f.u, x = clamp(u.x + dx, ...this.bounds), y = this.land.floorAt(x, u.y - 50) ?? u.y, side = f.side, same = this.props.filter((p) => p.S === S && p.owner === f); if (same.length >= 1) same[0].life = 0; this.props.push({ kind: S.do, S, x, y, side, owner: f, dmg, t: 0, life: S.secs, next: S.do === 'lamp' ? .3 : .5 }); this.events.push(['plant', x, y, S.color ?? '#ffffff']); }
  /** Everything that's been left lying about has a turn. */
  tend(dt) {
    const m = this.me; m.shade = 1; m.quick = 0; for (const p of this.props) {
      const { S } = p, them = this.up(1 - p.side); if (S.follow) { p.x = m.u.x; p.y = m.u.y; if (m.hp <= 0) p.life = 0; } p.t += dt; p.life -= dt; p.next -= dt; const by = p.side ? p.owner : null;
      if (p.kind === 'lamp') { if (p.next <= 0) { const q = them.filter((v) => Math.hypot(v.u.x - p.x, v.u.y - p.y) < S.far).sort((a, b) => Math.abs(a.u.x - p.x) - Math.abs(b.u.x - p.x))[0]; p.next = q ? S.every : .2; if (q) { const dx = q.u.x - p.x, dy = q.u.y - 26 - (p.y - 40), n = Math.hypot(dx, dy) || 1; this.shots.push({ x: p.x, y: p.y - 40, vx: dx / n * 460, vy: dy / n * 460, g: 0, side: p.side, by, dmg: p.dmg, r: 8, push: 40, splash: 0, life: 1, S: { color: S.color }, hit: new Set() }); this.events.push(['lit', p]); } } }
      else { const inside = (v) => Math.abs(v.u.x - p.x) < S.r && Math.abs(v.u.y - p.y) < 70; if (!p.side && m.hp > 0 && inside(m)) { if (S.take) m.shade = S.take; if (S.rest) m.quick = 1; } if (p.next <= 0) { p.next = .5; if (!p.side && S.heal && m.hp > 0 && inside(m)) this.heal(m, S.heal / 2, true); if (S.dmg) for (const q of them) if (inside(q)) { this.hurt(q, p.dmg / (p.side ? 1 : 1), 0, by, { slow: S.slow }); } } }
    }
    this.props = this.props.filter((p) => p.life > 0 && !(p.side && p.owner.hp <= 0));
    for (const d of this.decoys) if ((d.life -= dt) <= 0 || d.hp <= 0) { d.hp = 0; d.gone = true; this.blast(d.u.x, d.u.y - 20, d.S.r, d.dmg, 0, 220, 'nova', d.S.color); } if (this.decoys.some((d) => d.gone)) this.decoys = this.decoys.filter((d) => !d.gone);
    for (const q of this.foes) if (q.thrown) { const T = q.thrown; T.t -= dt; for (const o of this.up(1)) if (!T.hit.has(o) && Math.abs(o.u.x - q.u.x) < 34 && Math.abs(o.u.y - q.u.y) < 56) { T.hit.add(o); this.hurt(o, T.dmg, T.dir * 260, null, null, 160); } if (T.t <= 0) q.thrown = null; }
    const W = m.flurry; if (W && (W.t -= dt) <= 0) { const u = m.u, q = m.hp > 0 && this.up(1).filter((v) => Math.abs(v.u.x - u.x) < W.S.far && Math.abs(v.u.y - u.y) < 120 && this.sight(m, v)).sort((a, b) => (W.hit.get(a) ?? 0) - (W.hit.get(b) ?? 0) || Math.abs(a.u.x - u.x) - Math.abs(b.u.x - u.x))[0]; if (!q || W.i >= W.n) { m.flurry = null; } else { const f = W.S.behind ? q.u.face : W.i % 2 ? -1 : 1, x = clamp(q.u.x - f * 30, ...this.bounds), g = this.land.floorAt(x, q.u.y - 40); this.events.push(['streak', u.x, u.y, x, q.u.y]); u.x = x; u.y = g != null && Math.abs(g - q.u.y) < 50 ? g : q.u.y; u.vx = u.vy = 0; u.face = f; W.hit.set(q, (W.hit.get(q) ?? 0) + 1); W.i++; W.t = .16; m.safe = Math.max(m.safe, .4); m.how = ['swing', 'rise', 'swing', 'finish'][W.i - 1] ?? 'swing'; m.firedAt = this.t; this.events.push(['slash', m, W.i === W.n ? 2 : W.i % 2]); this.hurt(q, W.dmg * (W.i === W.n ? 1.6 : 1), f * (W.i === W.n ? 260 : 10), m, null, W.i === W.n ? 260 : 0); } }
  }
  /**
   * Hold your guard up. It stops anything that comes from in front. Holding it burns life energy, and so does each hit it stops.
   * Raise it at the last moment and it costs nothing, and whoever swung is left wide open. Run out of life energy and it breaks.
   */
  block(on) {
    const m = this.me; if (!on) { m.block = false; return; } if (m.block || m.hp <= 0 || m.frozen > 0 || m.dash || m.slam || this.charge || m.broken > 0 || (m.ward === 'ward' ? m.force < 2 : this.breath.out || this.breath.left < .08) || m.cheek > 0) return; if (m.bare > 0) { if (this.t - (this.dry ?? -9) > 1.2) { this.dry = this.t; this.events.push(['say', m, 'No guard!']); } return; } m.block = true; m.blockAt = this.t; this.events.push(['raise', m]);
  }
  /** Down. That's a heart gone. If there's another, you get back up with room to breathe. */
  fall(dt) {
    const m = this.me, u = m.u; this.charge = null; m.bare = m.dug = m.cheek = 0; if (!m.rise) { m.lives--; this.events.push(['heart', m, m.lives]); if (m.lives <= 0) this.over = 1; else m.rise = 1.7; return; }
    if ((m.rise -= dt) > 0) return; m.rise = 0; m.hp = Math.round(m.maxHp * .6); m.force = Math.max(m.force, m.maxForce * .5); m.safe = 2; m.broken = 0; u.loose = false; u.vx = u.vy = 0; this.events.push(['rise', m]);
    for (const q of this.up(1)) { const d = q.u.x - u.x; q.rest = Math.max(q.rest, 1.2); if (Math.abs(d) < 110) { q.act = null; q.u.vx = (Math.sign(d) || 1) * (q.F.heavy ? 90 : 240); } }
  }
  get knack() { return KNACK[this.g.deep ? 1 : 0]; }
  heal(f, n, quiet) { if (f.you) n *= this.g.mend; const over = f.hp + n - f.maxHp; if (f.you && this.g.knack === 'lampbearer' && over > 0) this.fuel(over * this.knack.spare); f.hp = Math.min(f.maxHp, f.hp + n); if (!quiet || this.t - (f.told ?? -9) > .9) { f.told = this.t; this.events.push(['heal', f, Math.round(quiet ? n * 2 : n)]); } }
  /** What a special costs right now. */
  price(S) { return Math.ceil(cost(S) * (this.brew && BREWS[this.brew.k].half ? .5 : 1)); }
  /** Something with a boost in it. A new one takes the old one's place. Nothing: it has worn off. */
  boost(k = null) {
    const W = BREWS[k], up = W?.up ?? {}, raw = { ...this.raw }; if (this.brew?.k === 'swift') this.swift = 0; for (const q in up) if (q !== 'strength') raw[q] = (raw[q] ?? 0) + up[q];
    this.brew = W ? { k, left: W.secs, all: W.secs, next: 1 } : null; this.g = derive(raw); this.quick = this.plain.quick * this.g.rate; this.power = Math.max(this.plain.power, Math.min(100, this.plain.power * BASE.strength + (up.strength ?? 0)) / BASE.strength); this.events.push(['boost', this.me, k]);
  }
  drink(k) { if (k === 'health') { this.heal(this.me, this.me.maxHp / 2); this.sip = SIP; } else if (k === 'stone') { this.me.force = this.me.maxForce; this.me.broken = 0; this.events.push(['filled', this.me]); } else if (k === 'stamina') { Object.assign(this.breath, { left: 1, out: false, rest: 0 }); this.events.push(['puffed', this.me]); } else this.boost(k); if (k === 'swift') { this.swift = BREWS.swift.secs; for (const q in this.me.cool) this.me.cool[q] = 0; this.events.push(['swift', this.me]); } }

  // ---------- hits ----------
  sweep(f, S) { let n = 0; for (const q of this.up(1 - f.side)) { const dx = (q.u.x - f.u.x) * f.u.face; if ((dx > -14 || (S.round && dx > -S.reach)) && dx < S.reach + 8 * (q.big ?? 1) && Math.abs(q.u.y - f.u.y) < 54) { const dir = S.round ? Math.sign(q.u.x - f.u.x) || f.u.face : f.u.face, Z = S.Z; if (Z?.trip) { q.open = Math.max(q.open ?? 0, .4); q.brace = 0; } let hard = S.dmg; if (Z?.first && q.act?.move.do === 'swing' && !q.act.feint && !q.F.heavy && !q.boss && q.act.t / q.act.move.wind > .6) { hard *= 1.35; q.act = null; q.open = .8; q.rest = Math.max(q.rest, .8); this.me.force = Math.min(this.me.maxForce, this.me.force + 1.5); this.events.push(['first', q]); } this.hurt(q, hard, dir * (S.push ?? 120), f, S.S ?? null, S.lift ?? 0); n++;
    if (Z && q.hp > 0 && !q.F.heavy) { if (Z.trip && !(q.wary > 0)) { q.wary = 4; this.daze(q, Z.trip, 'Whoops'); } if (Z.bowl) q.thrown = { t: .45, dmg: 8 * this.power, dir, hit: new Set([q]) }; if (Z.spike && !q.u.ground) { q.u.vy = 560; q.u.loose = true; q.spiked = 1; } } } } this.events.push(['swing', f, S.reach, n]); return n; }
  blast(x, y, r, dmg, side, push = 160, kind = 'boom', color, S = null) { this.events.push(['boom', x, y, r, kind, color, S]); for (const q of this.up(1 - side)) { const d = Math.hypot(q.u.x - x, q.u.y - 22 - y); if (d < r + 14) this.hurt(q, dmg * (d < r * .6 ? 1 : .7), (Math.sign(q.u.x - x) || 1) * push, null, S, S?.lift ?? 0); } }
  /** Down for good, or until a friend gets their breath back. */
  fell(q) { q.act = null; q.rush = null; q.downAt = this.t; q.u.loose = true; this.events.push(['down', q]); if (q.F?.post) this.events.push(['shatter', q.u.x, q.u.y, '#a9743f']); if (q.kind === 'decoy' || q.kind === 'ward') return; q.carried = false; if (this.me.carry?.q === q) this.me.carry = null; if (q.kind === 'friend') { if (!q.pal) q.back = 6; return; } if (q.you) return; if (this.g.rest && this.me.hp > 0) this.heal(this.me, this.g.rest); if (this.g.soul) this.fuel(this.g.soul); if (this.g.fade && this.me.hp > 0) this.me.hidden = Math.max(this.me.hidden ?? 0, this.g.fade); if (this.g.legion && !q.boss && !q.F.post) this.call('ghost', { secs: 8, color: '#9dff8a' }, q.u); if (this.prizes) { const n = Math.round((q.boss ? 10 : 2 + this.rng() * 2) * this.g.purse); for (let i = 0; i < n; i++) this.drop(q, 'coin'); if (q.boss || this.rng() < .3) this.drop(q, 'food'); } }
  drop(q, kind) { this.loot.push({ kind, x: q.u.x, y: q.u.y - 30, vx: (this.rng() - .5) * 260, vy: -180 - this.rng() * 190, t: 0 }); }
  /** A run of hits. Getting hit yourself ends it. */
  tally(n) { if (n) { this.comboT = 2.2; this.best = Math.max(this.best, ++this.combo); this.events.push(['combo', this.combo]); } else if (this.combo) { this.events.push(['combo', 0, this.combo]); this.combo = 0; } }
  hurt(q, dmg, push = 0, by = null, S = null, lift = 0) {
    if (by && by !== q && by.side === q.side) return; if (q.you) dmg *= SMALL; // nobody ever hits their own side
    const g = this.g, mine = q.side && !(by && !by.you), me = this.me; if (q.you && q.hp > 0 && !(q.safe > 0) && !q.block && g.dodge && this.rng() < g.dodge) { q.safe = .3; this.events.push(['miss', q]); return; }
    if (mine && q.hp > 0) { const far = Math.abs(q.u.x - me.u.x); dmg *= 1 + ((far > 190 ? g.far : 0) + (far < 70 ? g.close : 0) + (q.u.ground ? 0 : g.air) + Math.min(10, this.combo * g.show)) / BASE.strength / this.power; if (q.marked > 0) dmg *= 1.5; if (me.bare > 0) dmg *= me.dared.hits; if (q.dizzy > 0) dmg *= 1.4; if (g.back && Math.sign(me.u.x - q.u.x) !== q.u.face && !q.F.post) { dmg *= 1 + g.back; } if (me.hidden > 0) { me.hidden = 0; dmg *= 2.2; this.events.push(['say', q, 'Where did...']); } if (me.lit > 0) dmg *= 1.3; if (me.bold > 0) dmg *= 1.3; if (g.knack === 'seer' && (q.slow > 0 || q.frozen > 0 || q.burn > 0 || q.marked > 0)) dmg *= this.knack.see; if (g.steam && S?.el === 'fire' && (q.slow > 0 || q.frozen > 0)) { dmg *= 1.5; q.slow = q.frozen = 0; const big = g.weather ? 2 : 1; this.events.push(['steam', q.u.x, q.u.y - 26, 70 * big]); for (const o of this.up(1)) if (o !== q && Math.abs(o.u.x - q.u.x) < 70 * big && Math.abs(o.u.y - q.u.y) < 80) { this.hurt(o, 8 * big * this.power, 0); if (g.weather) o.slow = 1.5; } } if (q.trick === 'stone' && !(q.safe > 0)) { const back = Math.sign(me.u.x - q.u.x) !== q.u.face; dmg *= back ? 1.8 : q.dizzy > 0 ? 1 : .5; if (back) this.tricked(q); if (this.t - (q.rang ?? -9) > .7) { q.rang = this.t; this.events.push(['say', q, back ? 'Crack!' : 'Clonk']); } } if ((g.crit && this.rng() < g.crit) || (S?.fx?.[0] === 'crit' && this.rng() < S.fx[1])) { dmg *= 2; this.events.push(['say', q, 'Double!']); } }
    if (!mine && q.trick === 'stone') dmg *= .55; // they haven't worked it out. That's for you to do
    if (q.side && q.hp > 0 && !(q.safe > 0) && (q.F.shield ? !(q.open > 0) : q.brace > 0) && S?.fx?.[0] !== 'pierce' && !q.act && !q.rush && !(q.dizzy > 0) && !(q.frozen > 0) && q.u.ground && push && Math.sign(push) !== q.u.face) {
      if (lift || Math.abs(push) >= 240) { q.brace = q.clanks = 0; q.open = 2.6; this.events.push(['open', q]); } else { dmg *= 1 - (q.F.shield || .8); push *= .3; q.clank = this.t; this.events.push(['clank', q]); const M = q.F.moves.find((m) => m.do === 'swing'); if (by?.you && M && this.H.bluff && !q.boss && (q.clanks = (q.clanks ?? 0) + 1) >= 3) { q.clanks = 0; q.act = { move: { ...M, wind: .42 }, base: M, t: 0, x: by.u.x, y: by.u.y, q: by }; this.events.push(['wind', q, M]); this.events.push(['say', q, 'My turn']); } }
    }
    if (q.hp <= 0) return; if (q.you && q.roll && !q.roll.near) { q.roll.near = 1; q.sharp = 1.6; q.force = Math.min(q.maxForce, q.force + 3); this.breath.left = Math.min(1, this.breath.left + BREATH.near); this.events.push(['near', q]); return; } if (q.safe > 0 || (q.guard > 0 && q.take === 0)) { this.events.push(['miss', q]); return; } if (q.block && (!push || Math.sign(push) !== q.u.face)) {
      const quick = this.t - q.blockAt < .22, toll = dmg * GUARD[q.ward].toll, arms = q.ward !== 'ward'; if (quick || (arms ? this.breath.left * USUAL_BREATH * this.chest : q.force) >= toll * g.brace) { q.safe = .25; if (quick && by && !by.you) q.ripe = .9; if (g.knack === 'lampbearer') { this.fuel(this.knack.kept * (quick ? 1.5 : 1)); const back = !this.knack.back && !g.kept ? 0 : Math.max(6, dmg / SMALL) * (quick ? 1.5 : 1) * this.power; if (g.kept) this.blast(q.u.x, q.u.y - 20, 104, back * 2, 0, 240, 'nova', '#ffe89a'); else if (back && by && !by.you && Math.abs(by.u.x - q.u.x) < 130) this.hurt(by, back, 0, null); } if (!quick) { if (arms) this.tire(toll * g.brace / USUAL_BREATH); else q.force -= toll * g.brace; } else { if (arms) this.breath.left = Math.min(1, this.breath.left + .08); q.force = Math.min(q.maxForce, q.force + 2); if (by && !by.you) { by.act = null; by.rest = 1.5; if (by.rush) this.daze(by, 1.8); else by.open = Math.max(by.open ?? 0, 1.3); by.u.vx = by.u.face * -(by.F?.heavy ? 60 : 200); } } if (by?.trick === 'look' && by.hp > 0) { this.tricked(by); this.daze(by, 2, '...?'); } q.u.vx = Math.sign(push) * 60; const whole = Math.max(1, Math.round(dmg * g.take)), past = quick || !arms ? 0 : Math.min(q.hp - 1, Math.round(dmg * (1 - g.stop) * g.take)); q.hp -= past; this.events.push(['block', q, quick, by, whole - past, past]); return; } // what gets past a shield never finishes you off
      q.block = false; if (q.ward === 'ward') q.force = 0; else Object.assign(this.breath, { left: 0, out: true, rest: BREATH.wait }); q.broken = 1.2; dmg *= .5; this.events.push(['broken', q]);
    }
    if (q.you && q.carry) this.let(); const u = q.u; let n = Math.max(1, Math.round(dmg * (q.guard > 0 ? q.take : 1) * (q.you ? (q.shade ?? 1) * g.take * (q.u.ground ? 1 : g.float) * (g.knack === 'reaver' && by && Math.abs(by.u.x - u.x) < 120 ? this.knack.hide : 1) : 1) * (.92 + this.rng() * .16)));
    if (q.you && q.bare > 0) n = Math.round(n * q.dared.hurts); if (q.you && q.cheek > 0) { q.cheek = 0; push = 0; q.force = q.maxForce; this.blast(u.x, u.y - 20, 130, (g.kept ? 90 : 60) * this.power, 0, 260, 'nova', '#ffe89a'); this.events.push(['turned', q, by]); }
    if (q.you && g.knack === 'reaver') this.fuel(this.knack.took);
    if (q.side) this.dealt[mine ? 'you' : 'pals'] += Math.min(n, q.hp);
    q.hp = Math.max(!mine && q.boss ? 1 : 0, q.hp - n); q.hitAt = this.t; if (q.you) this.tally(0); if (q.you && q.hp <= 0 && g.caught && !q.caught) { q.caught = true; q.hp = Math.max(1, Math.round(q.maxHp * .15)); q.safe = 1.6; this.events.push(['caught', q]); this.events.push(['hurt', q, n, by]); return; }
    if (q.you && q.guard > 0 && q.spikes && by && by.hp > 0) this.hurt(by, q.spikes, 0, q); if (mine) { me.force = Math.min(me.maxForce, me.force + 1 + g.drink); if (me.ward !== 'ward') this.breath.left = Math.min(1, this.breath.left + BREATH.land); this.tally(1); if (g.knack === 'reaver') this.fuel(this.knack.gave); if (S?.drink) this.fuel(S.drink); if (S?.sip) this.heal(me, S.sip, true); if (me.lit > 0) q.burn = Math.max(q.burn ?? 0, 2); if (S?.burn || g.burn) q.burn = Math.max(q.burn ?? 0, S?.burn ?? 2); if (g.static && this.combo % 5 === 0) { const o = this.up(1).filter((v) => v !== q && Math.abs(v.u.x - q.u.x) < 220)[0]; if (o) { this.events.push(['boom', o.u.x, o.u.y - 20, 24, 'strike', '#9ff4ff']); this.hurt(o, g.static); } } } this.events.push(['hurt', q, n, by]); const heavy = q.F?.heavy, p = push * (heavy ? .35 : 1) * (q.guard > 0 ? .2 : 1) * (q.you ? (q.dug > 0 ? 0 : g.still) : 1), up = mine && !heavy && !u.ground && u.loose; u.vx = up ? p * .5 : p; u.vy = Math.min(u.vy, -Math.abs(p) * .45); if (lift && !q.you) { u.vy = -lift * (heavy ? .3 : 1); u.ground = false; if (!heavy) { u.loose = true; q.act = null; } } else if (up) u.vy = Math.min(u.vy, -Math.max(50, 235 - 22 * (q.air = (q.air ?? 0) + 1))); if (Math.abs(p) > 20) u.ground = false; if (Math.abs(p) > 230 || q.hp <= 0) u.loose = true;
    if (q.F?.post) { u.vx = u.vy = 0; u.loose = false; u.ground = true; } if (q.carried) u.vx = u.vy = 0;
    if (q.trick === 'coin' && q.hp > 0 && (q.purse += n) > q.maxHp * .07 && !this.loot.some((c) => c.bait)) { q.purse = 0; this.drop(q, 'coin'); const c = this.loot.at(-1); c.bait = q; c.vx = (Math.sign(q.u.x - me.u.x) || 1) * (90 + this.rng() * 90); }
    if (q.you) q.safe = .45; else if (!q.F?.heavy && q.act && Math.abs(p) > 100) { q.act = null; q.rest = .35; } // a good hit stops them mid-swing
    if (mine && S?.fx && q.hp > 0) this.proc(q, S.fx, n);
    if (S?.freeze && q.hp > 0) { q.frozen = S.freeze * (q.F?.heavy ? .5 : 1); q.act = null; this.events.push(['freeze', q]); } if (S?.slow) q.slow = S.slow;
    if (q.boss && q.hp > 0) this.temper(q); if (q.hp <= 0) this.fell(q);
  }
  /** A boss has three parts to it: fair, angry, and nothing left to lose. Each one is quicker than the last, and the last one hits harder too. */
  temper(q) { const n = q.hp < q.maxHp / 3 ? 2 : q.hp < q.maxHp * 2 / 3 ? 1 : 0, was = q.rage ?? 0; if (n <= was) return; q.rage = n; q.act = null; q.rest = 1; if (n === 2) q.hits *= 1.15; this.events.push(['rage', q, n]); if (!was) this.enter('half', q); if (this.prizes) this.drop(q, 'food'); }
  /** What a weapon does on top of hurting. The big ones shake it off in half the time, and can't be held still twice in a row. */
  proc(q, [k, odds, x], n) {
    if (odds < 1 && this.rng() >= odds) return; const big = q.F?.heavy || q.boss, secs = x * (big ? .5 : 1);
    if (k === 'burn') q.burn = Math.max(q.burn ?? 0, x); else if (k === 'poison') { if (!(q.poison > 0)) this.events.push(['say', q, 'Eurgh']); q.poison = x; } else if (k === 'chill') q.slow = Math.max(q.slow ?? 0, secs);
    else if (k === 'freeze' || k === 'stun') { if (q.firm > 0) return; if (big) q.firm = 5; if (k === 'stun') this.daze(q, secs); else { q.frozen = secs; q.act = null; this.events.push(['freeze', q]); } }
    else if (k === 'shock') { const o = this.up(1).filter((v) => v !== q && Math.hypot(v.u.x - q.u.x, v.u.y - q.u.y) < 220).sort((v, z) => Math.abs(v.u.x - q.u.x) - Math.abs(z.u.x - q.u.x))[0]; if (o) { this.events.push(['boom', o.u.x, o.u.y - 20, 24, 'strike', '#c9a4ff']); this.hurt(o, n * x, 0, this.me); } }
    else if (k === 'drain') this.me.force = Math.min(this.me.maxForce, this.me.force + x); else if (k === 'mend' && this.me.hp > 0) this.heal(this.me, x);
  }
  /** You noticed. */
  tricked(f) { this.spotted = true; this.events.push(['trick', f]); }
  daze(f, secs, word = 'Dizzy!') { f.rush = null; f.act = null; f.dizzy = secs; f.rest = Math.max(f.rest, secs * .5); this.events.push(['say', f, word]); }
  /** The next lot come in, from as high up as there's room for. */
  enter(wave, by, most = 99) {
    const now = this.later.filter((f) => f.wave === wave).slice(0, most); if (!now.length) return false; this.later = this.later.filter((f) => !now.includes(f)); for (const f of now) { const u = f.u; let y = f.home[1]; for (let i = 0; i < 9 && !blocked(this.land, u.x, y - 70); i++) y -= 20; u.y = y; u.ground = false; f.at = null; f.safe = .5; f.rest = 1 + this.rng() * .5; this.foes.push(f); } this.events.push(['wave', now, by]); return true;
  }

  // ---------- 20 times a second, after you have moved ----------
  step(want = 0) {
    const dt = TICK, m = this.me, u = m.u; this.t += dt; this.want = want; if (m.broken > 0) m.broken -= dt; if (!m.block || m.ward !== 'ward') m.force = Math.min(m.maxForce, m.force + (this.fighting ? 1.75 : 5.5) * dt); catchBreath(this.breath, dt, Math.abs(u.vx) < 12, this.g.lungs); if (!this.fighting) m.hp = m.maxHp;
    if (m.block) { if (m.ward !== 'ward') { this.tire(GUARD.brace.drain / USUAL_BREATH * dt); if (this.breath.out) { m.block = false; m.broken = .8; } } else if ((m.force -= GUARD.ward.drain * dt) <= 0) { m.force = 0; m.block = false; m.broken = .8; this.events.push(['empty', m]); } if (m.hp <= 0 || m.frozen > 0) m.block = false; const q = this.fighting && this.nearest(m); if (q) u.face = Math.sign(q.u.x - u.x) || u.face; } if (this.swift > 0) this.swift -= dt; if (this.sip > 0) this.sip -= dt; if (this.brew && this.fighting && m.hp > 0) { const W = BREWS[this.brew.k], w = this.brew; if (W.slick) { m.slow = 0; m.hug = null; } if (W.mend && w.all - w.left >= w.next) { w.next++; this.heal(m, m.maxHp * W.mend); } if ((w.left -= dt) <= 0) this.boost(); }
    for (const f of [m, ...this.foes, ...this.friends]) for (const k of ['safe', 'guard', 'slow', 'frozen', 'dizzy', 'marked', 'free', 'open', 'brace', 'cross', 'firm', 'keen', 'wary', 'sharp', 'fresh', 'ripe', 'mix', 'bare', 'dug', 'hidden', 'lit', 'bold']) if (f[k] > 0) f[k] = Math.max(0, f[k] - dt);
    for (const k in m.cool) m.cool[k] = Math.max(0, m.cool[k] - dt * (m.quick && k !== 'attack' ? 2 : 1)); if (this.charge) this.charge.t += dt; if ((this.chainT -= dt) <= 0) this.chain = 0; if (this.combo && (this.comboT -= dt) <= 0) this.tally(0); if (m.free > 0) m.force = Math.min(m.maxForce, m.force + 3.5 * dt);
    for (const f of this.foes) { if (f.u.ground) { if (f.air && this.H.brace && !f.F.heavy && !f.u.loose && this.rng() < this.H.brace) f.brace = .9; if (!f.u.loose) f.air = 0; } if (f.burn > 0 && f.hp > 0) { const was = Math.ceil(f.burn / .5); f.burn -= dt; if (Math.ceil(f.burn / .5) < was) { f.hp = Math.max(0, f.hp - 2); this.events.push(['burn', f]); if (f.hp <= 0) this.fell(f); } } if (f.poison > 0 && f.hp > 0) { const was = Math.ceil(f.poison); f.poison -= dt; if (Math.ceil(f.poison) < was) { f.hp = Math.max(0, f.hp - 2); this.events.push(['burn', f]); if (f.hp <= 0) this.fell(f); } } }
    for (const f of [m, ...this.foes]) if (f.tow) { const T = f.tow, d = T.by.u.x - f.u.x; T.t -= dt; if (T.t <= 0 || Math.abs(d) < 40 * (f.big ?? 1) || !(f.hp > 0) || !(T.by.hp > 0)) { f.tow = null; f.u.vx *= .2; } else f.u.vx = Math.sign(d) * Math.min(700, 230 + Math.abs(d) * 3); } // on the end of a rope: all the way over, whatever your feet say
    this.gather(dt); this.clutter(dt); if (u.ground) m.airs = 0; const next = this.soon; if (next) { if (this.t > next.till) this.soon = null; else if (!(m.cool[next.slot] > 0)) { this.soon = null; this.press(next.slot, next.o); } }
    if (m.cheek > 0 && (m.cheek -= dt) <= 0) { m.cheek = 0; for (const q of SLOTS) if (this.loads[q] === 'cheek') m.cool[q] *= .5; this.events.push(['say', m, 'Nobody?']); } if (m.dug > 0) { m.lunge = null; if (u.ground) u.vx = 0; }
    if (m.roll) { const R = m.roll; R.t -= dt; u.vx = R.dir * DODGE.go; if (R.t <= 0) { m.roll = null; u.vx *= .4; m.fresh = .28; } } if (m.lunge) { const L = m.lunge; L.t -= dt; u.vx = L.dir * L.go; if (L.t <= 0) m.lunge = null; }
    this.tend(dt); this.dismiss(dt);
    if (m.dash) { const d = m.dash; d.t -= dt; u.vx = d.dir * d.go; if (d.t <= 0) { m.dash = null; u.vx *= .35; } if (d.dmg) for (const q of this.up(1)) if (!d.hit.has(q) && Math.abs(q.u.x - u.x) < 34 && Math.abs(q.u.y - u.y) < 50) { d.hit.add(q); this.hurt(q, d.dmg, d.dir * d.push, m); } }
    if (m.slam) { const s = m.slam; if (s.wait > 0) s.wait -= dt; else if (!u.ground) { u.vy = Math.max(u.vy, 640); m.safe = Math.max(m.safe, .1); } if (u.ground && !(s.wait > 0)) { m.slam = null; const k = 1 + clamp((u.y - s.from) / 200, 0, .8); this.blast(u.x, u.y - 12, s.r * k, s.dmg * k, 0, s.push, 'slam'); if (s.small) this.knock(60); } }
    if (this.fighting && m.hp > 0) this.fence(m);
    for (const f of [...this.foes, ...this.friends]) this.think(f, dt);
    this.fly(dt);
    for (const k of this.marks) if ((k.t += dt) >= k.wait) { k.done = true; if (k.by?.trick === 'own' && k.by.hp > 0 && Math.hypot(k.by.u.x - k.x, k.by.u.y - k.y) < k.r + 14) { this.tricked(k.by); this.hurt(k.by, k.dmg, 0); k.by.act = null; k.by.frozen = 2.4; this.events.push(['freeze', k.by]); this.events.push(['say', k.by, 'Brr!']); } this.blast(k.x, k.y - 14, k.r, k.dmg, k.side, k.push ?? 200, k.kind ?? 'boom', k.color, k.S); if (k.leaves) this.plant({ u: { x: k.x, y: k.y }, side: k.side, hp: 1 }, k.leaves, k.leaves.dmg * (k.side ? this.level.dmg * (k.by?.hits ?? 1) : 1)); } this.marks = this.marks.filter((k) => !k.done);
    if (this.fighting && this.over === null) { if (this.ward && this.ward.hp <= 0) { this.over = 1; this.broke = true; } else if (this.hold && this.t >= this.hold) this.over = 0; else if (!this.up(1).length && !this.enter(Math.min(...this.later.map((f) => (typeof f.wave === 'number' ? f.wave : 1e9))))) this.over = 0; else if (m.hp <= 0) this.fall(dt); }
  }
  /** Coins and food bounce about until you walk near them. */
  gather(dt) {
    const m = this.me, u = m.u; for (const c of this.loot) { c.at = [c.x, c.y]; c.t += dt; if (c.bait) { if (c.bait.hp <= 0) c.bait = null; else if (c.t > .5 && Math.abs(c.bait.u.x - c.x) < 24 && c.bait.u.ground) { c.done = true; this.tricked(c.bait); this.daze(c.bait, 1.9, 'MINE!'); continue; } } const dx = u.x - c.x, dy = u.y - 24 - c.y, d = Math.hypot(dx, dy); if (c.t > .45 && d < 90 && m.hp > 0 && !c.bait) { c.x += dx / d * Math.min(d, 420 * dt); c.y += dy / d * Math.min(d, 420 * dt); } else { c.vy += 900 * dt; c.x = clamp(c.x + c.vx * dt, ...this.bounds); const g = this.land.floorAt(c.x, c.y - 16), y = c.y + c.vy * dt; if (g != null && y > g - 8) { c.y = g - 8; c.vy = c.vy > 90 ? -c.vy * .45 : 0; c.vx *= .6; } else c.y = y; } if (c.t > .45 && d < 26 && m.hp > 0) this.take(c); else if (c.y > this.water + 60) c.done = true; } this.loot = this.loot.filter((c) => !c.done);
  }
  take(c) { c.done = true; if (c.kind === 'food') this.heal(this.me, 8); this.events.push(['loot', c.kind, c.x, c.y]); }
  fence(f) { const [a, b] = this.bounds, u = f.u; if (u.x < a) { u.x = a; u.vx = Math.max(0, u.vx); } if (u.x > b) { u.x = b; u.vx = Math.min(0, u.vx); } }
  fly(dt) {
    const N = 4, e = dt / N; for (let i = 0; i < N; i++) for (const s of this.shots) {
      if (s.done) continue; if (s.turn && s.life < s.turn) { s.turn = 0; s.vx *= -1; s.vy *= -1; s.hit?.clear(); } if (s.seek) { const q = this.up(1).sort((p, v) => Math.hypot(p.u.x - s.x, p.u.y - s.y) - Math.hypot(v.u.x - s.x, v.u.y - s.y))[0]; if (q) { const v = Math.hypot(s.vx, s.vy), a = Math.atan2(s.vy, s.vx), d = Math.atan2(q.u.y - 26 - s.y, q.u.x - s.x) - a, b = a + clamp(Math.atan2(Math.sin(d), Math.cos(d)), -s.seek * e, s.seek * e); s.vx = Math.cos(b) * v; s.vy = Math.sin(b) * v; } } if (s.roll) { const g = this.land.floorAt(s.x + s.vx * e, s.y - 24); if (g == null || Math.abs(g - 13 - s.y) > 34) s.life = 0; else s.y = g - 13; } s.vy += s.g * e; s.x += s.vx * e; s.y += s.vy * e; s.life -= e; const end = (hit) => { s.done = true; if (s.splash) this.blast(s.x, s.y, s.splash, s.dmg, s.side, s.push, 'boom', s.S?.color, s.S?.el ? { el: s.S.el } : null); else this.events.push(['pop', s.x, s.y, s.S?.color ?? '#ffb0a0', hit]); if (s.splash && s.S?.freeze) for (const q of this.up(1 - s.side)) if (Math.hypot(q.u.x - s.x, q.u.y - 22 - s.y) < s.splash + 14) { q.frozen = s.S.freeze * (q.F?.heavy ? .5 : 1); q.act = null; this.events.push(['freeze', q]); } };
      if (s.life <= 0) { if (s.herd) { s.done = true; this.events.push(['pop', s.x, s.y, s.S.color]); continue; } if (s.roll) this.events.push(['shatter', s.x, s.y + 13, '#a9743f']); s.splash ? end() : (s.done = true); continue; } if (blocked(this.land, s.x, s.y)) { end(); continue; }
      for (const q of this.up(1 - s.side)) { const big = q.big ?? 1; if (s.hit?.has(q) || Math.abs(q.u.x - s.x) > 10 * big + s.r || s.y > q.u.y + s.r || s.y < q.u.y - TALL * big - s.r) continue; s.hit?.add(q); if (s.splash) { end(true); break; } this.hurt(q, s.dmg * (s.S ? this.bash(s.S) : 1), Math.sign(s.vx) * s.push, s.by ?? null, s.S); if (s.hops > 0) { const n = this.up(1).filter((v) => !s.hit.has(v) && Math.hypot(v.u.x - s.x, v.u.y - s.y) < 260)[0]; if (n) { s.hops--; const a = Math.atan2(n.u.y - 26 - s.y, n.u.x - s.x), v = Math.hypot(s.vx, s.vy); s.vx = Math.cos(a) * v; s.vy = Math.sin(a) * v; s.life = .8; this.events.push(['pop', s.x, s.y, s.S.color, true]); continue; } } if (!s.pierce) { end(true); break; } }
    }
    this.shots = this.shots.filter((s) => !s.done);
  }
  /** What a simple enemy (or a friend) does: get into reach, show what's coming, do it, rest. */
  think(f, dt) {
    const { sim, u, F } = f; u.hp = 999; let go = 0, jump = false, on = 0, low = null;
    if (f.carried) { f.act = f.rush = null; return; } if (f.hp <= 0) { if (f.back > 0 && (f.back -= dt) <= 0 && this.over === null) { f.hp = Math.round(f.maxHp * .6); this.events.push(['back', f]); } }
    else if (this.over === null && !(f.frozen > 0) && !u.loose && !(f.dizzy > 0) && !(F.fly && f.sunk > 0)) {
      const q = f.side ? this.target(f) : this.nearest(f); f.rest -= dt; f.cools = f.cools.map((c) => c - dt);
      if (f.gone) { f.gone.t -= dt; f.safe = Math.max(f.safe, .1); if (f.gone.t <= 0) { const v = f.gone.q, x = clamp(v.u.x - v.u.face * 40, ...this.bounds), g = this.land.floorAt(x, v.u.y - 40); f.gone = null; if (g != null && Math.abs(g - v.u.y) < 60) { u.x = x; u.y = g; u.vx = 0; f.at = null; } u.face = Math.sign(v.u.x - u.x) || 1; f.safe = 0; f.rest = .12; this.events.push(['appear', f]); } } else if (f.rush) go = this.rush(f, dt); else if (f.act) { f.act.t += dt * (f.slow > 0 ? .55 : 1) / (f.side ? this.H.wind : 1); if (f.act.feint && f.act.t >= f.act.move.wind * .62) { f.act = null; f.bluffed = 1; f.rest = .1; this.events.push(['bluff', f]); } else if (f.act.t >= f.act.move.wind) { const A = f.act, M = A.move, hit = this.strike(f, M, A), more = A.then?.[0]; f.bluffed = 0; f.cools[F.moves.indexOf(A.base ?? M)] = M.rest * 1.2; f.rest = M.do === 'quake' ? 1.4 : M.rest * (f.side ? this.level.rest * [1, .75, .6][f.rage ?? 0] * (f.keen > 0 ? .6 : 1) : 1) * (.8 + this.rng() * .4); const stopped = f.act !== A || f.open > 0 || f.dizzy > 0 || u.loose; f.act = null; if (more && !stopped && A.q?.hp > 0) { u.face = Math.sign(A.q.u.x - u.x) || u.face; const wait = A.q.you ? Math.max(0, this.turn - this.t) : 0; if (A.q.you) this.turn = this.t + wait + this.H.gap; f.act = { more: 1, move: { ...M, ...more }, base: A.base, t: -wait, x: A.q.u.x, y: A.q.u.y, q: A.q, then: A.then.slice(1) }; this.events.push(['wind', f, f.act.move]); } else if (f.side && M.do === 'swing') { if (A.base) f.rest *= 1.35; if (hit === 0 && A.q?.you && !f.boss) { f.open = Math.max(f.open ?? 0, .75); f.rest = Math.max(f.rest, .8); } if (stopped) f.rest = Math.max(f.rest, 1.2); } if (f.trick === 'stuck' && M.do === 'swing' && hit === 0) { this.tricked(f); this.daze(f, 1.7, 'Stuck!'); } if (f.trick === 'tired' && ++f.moves % 3 === 0 && !f.rush) { this.tricked(f); this.daze(f, 2, 'Phew'); } } }
      else if (f.role && q) { on = go = this.ally(f, q, dt); low = Math.max(this.me.u.y, q.u.y); }
      else if (q) {
        const bait = f.trick === 'coin' && this.loot.find((c) => c.bait === f && c.t > .5), dx = q.u.x - u.x, d = Math.abs(dx), dy = q.u.y - u.y, dir = Math.sign(dx) || 1; on = dir; low = q.u.y; if (f.trick === 'stone' && dir !== u.face && (f.turn = (f.turn ?? 0) + dt) < .8) { f.rest = Math.max(f.rest, .1); } else { f.turn = 0; if (bait) { go = Math.sign(bait.x - u.x) || 1; u.face = go; } else { const M = f.rest <= 0 && (u.ground || F.fly) ? F.moves.find((m, i) => d < m.far && d >= (m.near ?? 0) && !(f.cools[i] > 0) && (!m.below || f.hp / f.maxHp < m.below) && (m.do !== 'swing' || Math.abs(dy) < 50) && !(f.unseen && m.do !== 'swing') && this.wants(f, m, q) && (!f.side || !q.you || this.room(f, m))) : null;
        if (M) { u.face = dir; f.over = 0; if (q.you && f.side) this.turn = this.t + this.H.gap; f.act = { move: M, t: 0, x: q.u.x, y: q.u.y, q: M.do === 'mend' ? this.ailing(f) : q }; if (f.side && q.you && this.H.bluff) { const luck = (n) => n && this.rng() < n * this.H.bluff * (f.rage ? 1.3 : 1); if (!f.bluffed && luck(M.feint)) f.act.feint = 1; else if (luck(M.combo)) { f.act.base = M; f.act.then = M.then; } else if (luck(M.late)) { f.act.base = M; f.act.move = { ...M, wind: M.wind * 1.5, late: 1 }; } } if (M.do === 'blast' || M.do === 'lob' || M.do === 'bottle') { const y = this.land.floorAt(q.u.x, q.u.y - 40) ?? q.u.y; this.marks.push({ x: q.u.x, y, r: M.r, t: 0, leaves: M.leaves, wait: M.wind * this.H.wind + (M.do === 'blast' ? .25 : .55), dmg: M.dmg * (f.side ? this.level.dmg * (f.hits ?? 1) : 1) * (f.poison > 0 ? .8 : 1), side: f.side, by: f, color: f.side ? '#ff5a4a' : '#7fe08a' }); } this.events.push(['wind', f, M]); }
        else {
          // no room at the front: hang back, a bit further for each one ahead of you, and shuffle about. Or go round
          const at = f.side && q.you && !f.boss && F.keep < 100 ? this.place(f, q) - this.H.turns : -1, close = at >= 0 ? 104 + at * 28 + Math.sin(this.t * 1.3 + f.home[0]) * 14 : F.keep * (f.rest > .4 && F.keep < 60 ? 1.6 : 1), back = at >= 0 || F.keep > 100;
          if (this.H.flank && f.side && !f.boss && F.keep < 100 && d < 170 && !(f.over > 0) && f.rest > 0 && this.up(1).some((v) => v !== f && Math.sign(q.u.x - v.u.x) === dir && Math.abs(v.u.x - q.u.x) < d) && !this.up(1).some((v) => Math.sign(q.u.x - v.u.x) === -dir) && this.rng() < this.H.flank * dt) { f.over = 1.6; f.way = dir; }
          if (f.over > 0 && (f.over -= dt) > 0 && !(dir !== f.way && d > F.keep)) go = f.way; else if (f.over = 0, d > close + 12 || (F.keep > 100 && d > 40 && (f.unseen || !this.sight(f, q))) || (F.keep < 100 && Math.abs(dy) >= 50)) go = d > 6 ? dir : f.go || dir; else if (d < close - (F.keep > 100 ? 40 : 24) && back) go = -dir; u.face = dir; } } }
      }
      else if (f.pal) { const d = this.me.u.x - u.x; if (Math.abs(d) > 74) go = on = Math.sign(d); if (Math.abs(d) > 420) { u.x = clamp(this.me.u.x - Math.sign(d) * 60, ...this.bounds); u.y = this.me.u.y - 4; f.at = null; } low = this.me.u.y; if (go) u.face = go; }
      if (q && !f.rush && !f.act && this.fighting && !F.fly && !F.post) this.lost(f, f.role ? this.me : q, dt);
      if (go) { const ahead = this.land.floorAt(clamp(u.x + go * 30, 4, this.land.w - 4), u.y - 60), stop = ahead == null || ahead > this.water || (ahead - u.y > 170 && !(low > u.y + 40)) || (go < 0 && u.x < this.bounds[0] + 8) || (go > 0 && u.x > this.bounds[1] - 8); if (f.rush) jump = false; else {
        if (stop && u.ground) { const over = this.land.floorAt(clamp(u.x + go * 96, 4, this.land.w - 4), u.y - 60); if (over != null && Math.abs(over - u.y) < 60 && go === on) jump = true; else go = 0; }
        if (go && u.ground && Math.abs(u.vx) < 8) { if ((f.stuck += dt) > .15) jump = true; } else if (u.ground) f.stuck = 0; if (!u.ground) jump = true; } } // keep hold of the button on the way up, so it's a full jump
    }
    const face = u.face; sim.input = { mx: go * F.walk * (f.slow > 0 ? .4 : 1), jump }; sim.step(); sim.events = []; u.face = go && !u.loose ? face : face; f.go = go; this.fence(f);
    if (F.fly && f.hp > 0) this.soar(f, dt);
    if (u.y > this.water + 60) { u.x = f.home[0]; u.y = f.home[1] - 4; u.vx = u.vy = 0; u.loose = false; f.act = null; if (f.hp > 0) { f.hp = Math.max(1, f.hp - 15); this.events.push(['hurt', f, 15, null]); } }
  }
  /** Hanging off a kite. A good knock puts them on the ground for a bit. */
  soar(f, dt) {
    const u = f.u; if (u.loose || f.dizzy > 0 || f.frozen > 0) { f.sunk = 1.5; return; } if (f.sunk > 0) { f.sunk -= dt; return; } const g = this.land.floorAt(u.x, u.y - 20) ?? f.home[1], r = f.rush, dip = r?.swoop ? Math.sin(Math.PI * clamp(1 - r.t / r.all, 0, 1)) : 0, y = g - f.F.fly * (1 - dip * .95) + Math.sin(this.t * 2.2 + f.home[0]) * 5; u.y += (y - u.y) * (r ? .6 : .16); u.vy = 0; u.ground = false;
  }
  /** Somebody on their side who could do with mending. */
  ailing(f) { return this.up(f.side).find((v) => v !== f && v.hp < v.maxHp * .75 && Math.abs(v.u.x - f.u.x) < 320); }
  /** Is there any point in doing that just now? */
  wants(f, m, q) { return m.do === 'shot' || m.do === 'volley' || m.do === 'net' || m.do === 'reel' ? this.sight(f, q) : m.do === 'mend' ? !!this.ailing(f) : m.do === 'drum' ? this.up(f.side).length > 1 && !(f.keen > 0) : m.do === 'turret' ? !this.props.some((p) => p.owner === f) : m.do === 'wave' ? f.u.ground && Math.abs(q.u.y - f.u.y) < 70 : m.do === 'vanish' ? q.u.ground : m.do === 'roll' ? f.u.ground && Math.abs(q.u.y - f.u.y) < 60 : m.do === 'hug' ? q.u.ground && Math.abs(q.u.y - f.u.y) < 40 && !this.me.hug : m.do === 'call' ? this.later.some((v) => v.wave === 'call') && this.up(1).length < 5 : true; }
  /** Can they see each other, or is there a wall in the way? */
  sight(f, q) { const x0 = f.u.x, y0 = f.u.y - CHEST, dx = q.u.x - x0, dy = q.u.y - CHEST - y0, n = Math.ceil(Math.hypot(dx, dy) / 14); for (let i = 1; i < n; i++) if (blocked(this.land, x0 + dx * i / n, y0 + dy * i / n)) return false; return true; }
  /** Stood still, with no way to get to where everybody is? Take a run up out of sight and come down next to them. */
  lost(f, q, dt) {
    const u = f.u, dx = Math.abs(q.u.x - u.x), dy = Math.abs(q.u.y - u.y); if (!(Math.abs(u.x - f.post) < 70)) { f.post = u.x; f.lone = 0; }
    const far = dx > 420 || dy > 70 && (f.role || dy > 260 || !f.F.moves.some((m) => ['shot', 'volley', 'blast', 'lob', 'bottle', 'net'].includes(m.do)) || !this.sight(f, q)); f.lone = far ? (f.lone ?? 0) + dt : 0; if (f.lone < (f.role ? 1.6 : 3) || (!q.u.ground && f.lone < 6)) return;
    const side = f.role ? -q.u.face : Math.sign(u.x - q.u.x) || 1, at = [70, 40, 100, -60].map((d) => clamp(q.u.x + side * d, ...this.bounds)).find((x) => { const g = this.land.floorAt(x, q.u.y - 40); return g != null && Math.abs(g - q.u.y) < 50; }) ?? q.u.x; let y = q.u.y; for (let i = 0; i < 6 && !blocked(this.land, at, y - 70); i++) y -= 20;
    f.lone = 0; u.x = at; u.y = y; u.vx = u.vy = 0; u.ground = false; f.at = null; f.rest = Math.max(f.rest, .7); this.events.push(['join', f]);
  }
  /** A friend. They do the same thing every time, so you can count on it. */
  ally(f, q, dt) {
    const { u, F } = f, m = this.me, ready = f.rest <= 0 && u.ground, begin = (move, who) => { f.act = { move, t: 0, x: who.u.x, y: who.u.y, q: who }; u.face = Math.sign(who.u.x - u.x) || u.face; this.events.push(['wind', f, move]); return 0; }, walk = (x, slack) => { const d = x - u.x; if (Math.abs(d) < slack) return 0; return u.face = Math.sign(d); }, near = (v) => Math.abs(v.u.x - u.x); f.wait -= dt;
    if (f.role === 'healer') {
      const down = this.friends.find((v) => v !== f && v.hp <= 0), hurt = [m, f, ...this.friends].find((v, i) => v.hp > 0 && v.hp < v.maxHp * [.6, .5][Math.min(1, i)]);
      if (ready && f.wait <= 0 && hurt) { if (hurt === f || near(hurt) < 170) { f.wait = 10 / this.H.mend; return begin(MEND, hurt); } return walk(hurt.u.x, 60); }
      if (down && m.hp > m.maxHp * .4) { if (near(down) < 40) down.back -= dt * 1.5; return walk(down.u.x, 26); } // sooner, with somebody helping
      if (ready && near(q) < F.moves[0].far && near(q) > 60) return begin(F.moves[0], q); const side = Math.sign((this.nearest(m) ?? q).u.x - m.u.x) || 1, go = walk(clamp(m.u.x - side * F.keep, ...this.bounds), 22); if (!go) u.face = Math.sign(q.u.x - u.x) || 1; return go;
    }
    // somebody is about to hit them: up goes the shield
    if (this.foes.some((v) => v.hp > 0 && (v.rush || (v.act?.q === f && v.act.t > v.act.move.wind * .4)) && near(v) < 130)) { const v = this.nearest(f); f.guard = Math.max(f.guard, .25); f.take = .4; u.face = Math.sign(v.u.x - u.x) || 1; return 0; }
    const after = this.up(1).filter((v) => this.target(v) !== f && near(v) < 230); if (ready && f.wait <= 0 && after.length) { f.wait = 9; return begin(SHOUT, after[0]); }
    const v = this.nearest(m) ?? q, d = near(v), M = F.moves[0]; if (ready && d < M.far && Math.abs(v.u.y - u.y) < 50) return begin(M, v); const go = walk(v.u.x, F.keep); if (!go) u.face = Math.sign(v.u.x - u.x) || 1; return go;
  }
  /** Head down, straight at you. Get out of the way, or block it at the last moment. A wall makes them dizzy. */
  rush(f, dt) {
    if (f.rush.swoop) { const r = f.rush, u = f.u; r.t -= dt; u.face = r.dir; u.x = clamp(u.x + r.dir * 330 * dt, ...this.bounds); for (const q of this.up(1 - f.side)) if (!r.hit.has(q) && Math.abs(q.u.x - u.x) < 34 && Math.abs(q.u.y - u.y) < 46) { r.hit.add(q); this.hurt(q, r.dmg, r.dir * 220, f); if (!f.rush) return 0; } if (r.t <= 0) f.rush = null; return 0; }
    const u = f.u, r = f.rush, x = u.x + r.dir * 290 * dt, ahead = x + r.dir * 16, g = this.land.floorAt(ahead, u.y - 30), wall = blocked(this.land, ahead, u.y - 34) || blocked(this.land, ahead, u.y - 50) || ahead < this.bounds[0] || ahead > this.bounds[1]; u.face = r.dir; if ((r.t -= dt) <= 0) { this.daze(f, r.puff ?? .8, r.puff ? 'Phew' : 'Dizzy!'); return 0; }
    if (wall) { this.events.push(['boom', u.x + r.dir * 20, u.y - 30, 40, 'slam']); this.daze(f, 2); return 0; } if (g == null || Math.abs(g - u.y) > 40) { this.daze(f, .8); return 0; } u.x = x;
    for (const q of this.up(1 - f.side)) if (!r.hit.has(q) && Math.abs(q.u.x - u.x) < 36 && Math.abs(q.u.y - u.y) < 50) { r.hit.add(q); this.hurt(q, r.dmg, r.dir * 300, f); if (!f.rush) return 0; } return r.dir;
  }
  strike(f, M, act) {
    const u = f.u, dmg = (M.dmg ?? 0) * (f.side ? this.level.dmg * (f.hits ?? 1) : 1) * (f.poison > 0 ? .8 : 1); f.firedAt = this.t; f.how = M.how ?? null;
    if (M.do === 'swing') return this.sweep(f, { ...M, dmg });
    else if (M.do === 'mend') { if (act.q?.hp > 0) this.heal(act.q, Math.round((f.heals ?? (f.F.heals ?? 12) * (f.side ? 1.6 * par(f.lvl ?? 1).hits : 1)) * (f.side ? 1 : this.H.mend))); }
    else if (M.do === 'shout') { for (const q of this.up(1)) if (Math.abs(q.u.x - u.x) < 260) { q.cross = q.F.heavy ? 1.8 : 3.5; q.crossAt = f; } f.guard = 1.2; f.take = .4; this.events.push(['shout', f]); }
    else if (M.do === 'turnip') { const q = act.q, dx = q.u.x - u.x, t = Math.max(.12, Math.abs(dx) / M.speed); u.face = Math.sign(dx) || 1; this.shots.push({ x: u.x + u.face * 14, y: u.y - CHEST, vx: M.speed * u.face, vy: (q.u.y - 26 - u.y + CHEST) / t - 350 * t, g: 700, side: 0, by: f, dmg, r: 8, push: 60, splash: 0, life: 1.6, turnip: 1 }); this.events.push(['toss', f]); }
    else if (M.do === 'shot') { const q = act.q, dx = q.u.x - u.x, dy = u.y - q.u.y, a = clamp(Math.atan2(dy, Math.abs(dx)), -.8, .8); u.face = Math.sign(dx) || 1; f.el = a; this.shots.push({ x: u.x + u.face * 18, y: u.y - CHEST, vx: Math.cos(a) * M.speed * u.face, vy: -Math.sin(a) * M.speed, g: 0, side: f.side, dmg, r: 6, push: 90, splash: 0, life: 1.8 }); this.events.push(['shoot', f]); }
    else if (M.do === 'volley' || M.do === 'net') { const q = act.q, dx = q.u.x - u.x, a0 = clamp(Math.atan2(u.y - q.u.y, Math.abs(dx)), -.8, .8), n = M.n ?? 1; u.face = Math.sign(dx) || 1; f.el = a0; for (let i = 0; i < n; i++) { const a = a0 + (n > 1 ? (i / (n - 1) - .5) * M.spread : 0); this.shots.push({ x: u.x + u.face * 18, y: u.y - CHEST, vx: Math.cos(a) * M.speed * u.face, vy: -Math.sin(a) * M.speed, g: 0, side: f.side, by: f, dmg, r: M.slow ? 13 : 6, push: M.slow ? 0 : 80, splash: 0, life: 1.6, S: M.slow ? { slow: M.slow, shape: 'net', color: '#efe0bd' } : null }); } this.events.push(M.slow ? ['toss', f] : ['shoot', f]); }
    else if (M.do === 'whirl') this.blast(u.x, u.y - 20, M.r, dmg, f.side, M.push ?? 240, 'nova', f.side ? '#ffb0a0' : '#dff6ff'); else if (M.do === 'wave') this.march(f, M, dmg, u.face, f.side);
    else if (M.do === 'hop') { u.vx = -u.face * 330; u.vy = -230; u.ground = false; f.safe = .35; this.events.push(['rush', f]); } else if (M.do === 'vanish') { f.gone = { t: .65, q: act.q }; this.events.push(['vanish', f]); }
    else if (M.do === 'reel') { const q = act.q, d = u.x - q.u.x; this.events.push(['yank', f, q, '#efe0bd']); if (Math.abs(d) < M.far + 60 && Math.abs(q.u.y - u.y) < 90) { const was = q.hp; this.hurt(q, dmg, Math.sign(d) * 30, f); if (q.hp < was) { q.u.vx = Math.sign(d) * Math.min(460, Math.abs(d) * 2.1); q.u.vy = -130; q.u.ground = false; } } f.rest = .3; }
    else if (M.do === 'drum') { for (const q of this.up(f.side)) q.keen = 5; this.events.push(['drum', f]); } else if (M.do === 'turret') this.plant(f, M.leaves, M.leaves.dmg * (f.side ? this.level.dmg * (f.hits ?? 1) : 1), u.face * 30);
    else if (M.do === 'roll') { u.face = Math.sign(act.q.u.x - u.x) || 1; this.shots.push({ x: u.x + u.face * 22, y: u.y - 13, vx: M.speed * u.face, vy: 0, g: 0, side: f.side, by: f, dmg, r: 13, push: 220, splash: 0, life: 2.6, roll: 1, pierce: 1, hit: new Set() }); this.events.push(['toss', f]); }
    else if (M.do === 'swoop') { const all = .95; f.rush = { swoop: 1, dir: u.face, t: all, all, dmg, hit: new Set() }; this.events.push(['rush', f]); }
    else if (M.do === 'call') { this.enter('call', f, 1); this.events.push(['blare', f]); }
    else if (M.do === 'hug') { const q = act.q, dx = (q.u.x - u.x) * u.face; if (q.hp > 0 && dx > -16 && dx < M.far + 14 && Math.abs(q.u.y - u.y) < 40 && !(q.roll || q.safe > 0)) { if (q.you) { this.charge = null; this.block(false); this.let(); q.hug = { by: f, t: 2.4, tick: .3, n: 0, dmg }; this.events.push(['hugged', f]); } else this.hurt(q, dmg * 3, 0, f); } else if (q.you && q.roll && !q.roll.near) this.hurt(q, dmg, 0, f); }
    else if (M.do === 'charge') { f.rush = { dir: u.face, t: M.secs ?? .95, puff: M.puff, dmg, hit: new Set() }; this.events.push(['rush', f]); }
    else if (M.do === 'quake') this.blast(u.x, u.y - 10, M.r, dmg, f.side, 300, 'slam');
    else this.events.push(['cast', f, M.do, act.x, act.y]);
  }
}
