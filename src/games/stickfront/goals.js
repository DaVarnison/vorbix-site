// Achievements. Each is checked against the save every time the save changes, so adding one is adding a line here.
import { RANKS, rank, renown } from './quest.js';
import { PAGES } from './rooms.js';
import { pieces } from './wares.js';

const jobs = (s) => Object.values(s.jobs ?? {}).reduce((m, n) => m + n, 0);
const eyes = (s) => ['highcrown', 'rootholm', 'sunspire', 'emberfell'].filter((k) => s.got[`${k}eyes`]).length, seals = (s) => ['seal1', 'seal2', 'seal3', 'seal4'].filter((k) => s.own[k]).length;
/** id: [name, how you get it, test, optional: how far along you are as [now, of]] */
export const GOALS = {
  again: ['Who are you again?', 'Erase everything and start over. This is all you get to keep', (s) => s.again > 0], // the one thing Start over leaves behind
  cloud: ['Nobody else can', 'Jump off a cloud', (s) => s.step.practice >= 8], raid: ['Cut it out', 'Get the last piece back from the raiders', (s) => !!s.won.raid], bridge: ['It was only meant to be a signature', 'Wake the Anchor of Roots', (s) => s.step.rootholm >= 6],
  coat: ['It is only tin', 'Sign up as an adventurer', (s) => s.step.highcrown >= 2], rank: ['More lines than tin', 'Become a Bridge Hand at the Guild', (s) => rank(s) >= 3, (s) => [Math.min(RANKS[3].need, renown(s)), RANKS[3].need]], combo: ['Keep them up', 'Land 20 hits in a row', (s) => s.combo >= 20, (s) => [Math.min(20, s.combo ?? 0), 20]], jobs: ['Open to offers', 'Finish 5 jobs from the job boards', (s) => jobs(s) >= 5, (s) => [Math.min(5, jobs(s)), 5]], sail: ['Second thoughts', 'Cross the clouds by ship', (s) => s.trips >= 1], eye: ['Nobody is holding the string', 'Ring a set of bell kites', (s) => eyes(s) >= 1], eyes: ['Wide awake', 'Ring the bell kites on all four big islands', (s) => eyes(s) >= 4, (s) => [eyes(s), 4]],
  vault: ['Not on any map', 'Open the vault on a hidden island', (s) => !!(s.own.gauntlet || s.own.boots)], vaults: ['Nobody finds it', 'Open both hidden vaults', (s) => !!(s.own.gauntlet && s.own.boots)], toll: ['No toll', 'Beat Grubb', (s) => !!s.won.toll], cave: ['Strong one', 'Beat Thud', (s) => !!s.won.cave], ring: ['It is polite', 'Beat Torvald in the ring', (s) => s.step.emberfell >= 4],
  race: ['Fastest on Rootholm', "Win Kitty's lantern race", (s) => !!s.won.race], bird: ['Tick', 'Meet the brass bird three times', (s) => s.birds >= 3, (s) => [Math.min(3, s.birds), 3]], stories: ["They can't all be true", 'Hear 12 stories', (s) => s.notes.length >= 12, (s) => [Math.min(12, s.notes.length), 12]], letters: ['Dear O.', "Find all of Wick's letters", (s) => PAGES.every((k) => s.own[k]) || !!s.own.reply, (s) => [s.own.reply ? 5 : PAGES.filter((k) => s.own[k]).length, 5]],
  book: ['Up one finger', 'Put Moss\'s measuring book back together', (s) => !!s.got.book, (s) => [['leaf1', 'leaf2', 'leaf3', 'leaf4', 'leaf5'].filter((k) => s.own[k]).length, 5]],
  song: ['The low part', 'Give Fenn all five lines of the Anchor Song', (s) => !!s.got.song, (s) => [['song1', 'song2', 'song3', 'song4', 'song5'].filter((k) => s.own[k]).length, 5]],
  bonk: ['Right way round', "Put Thud's drawings in order", (s) => !!s.got.bonk, (s) => [['bonk1', 'bonk2', 'bonk3', 'bonk4', 'bonk5'].filter((k) => s.own[k]).length, 5]],
  face: ['What was the joke?', 'Put the fifth ruler of Sandspire back together', (s) => !!s.got.face, (s) => [['face1', 'face2', 'face3', 'face4', 'face5'].filter((k) => s.own[k]).length, 5]],
  lesson: ['Who is that a drawing of?', 'Put the first page of the school book back together', (s) => !!s.got.lesson, (s) => [['scrap1', 'scrap2', 'scrap3', 'scrap4', 'scrap5'].filter((k) => s.own[k]).length, 5]],
  cart: ['Off the rails', 'Ride the old cart under Emberfell up the chimney, and down the low road', (s) => !!(s.got.cartup && s.got.cartdown), (s) => [(s.got.cartup ? 1 : 0) + (s.got.cartdown ? 1 : 0), 2]],
  winds: ['Second wind', 'Find an island that breathes, and let it blow you up both of its shafts', (s) => !!(s.got.windeast && s.got.windwest), (s) => [(s.got.windeast ? 1 : 0) + (s.got.windwest ? 1 : 0), 2]],
  quiz: ['Knows a loaf when they see one', 'Get every question right for Magpie Jo and for Mabel Coop', (s) => !!(s.got.quizjo && s.got.quizmabel), (s) => [(s.got.quizjo ? 1 : 0) + (s.got.quizmabel ? 1 : 0), 2]], light: ['Answered', 'Set the light going again on Frostlight Isle', (s) => (s.step.frostlight ?? 0) >= 3], glass: ['It goes down', 'Play the tune in the Glass Desert', (s) => (s.step.glass ?? 0) >= 3],
  sap: ['Sap happy', 'Go up the inside of a tree, at both ends of Rootholm', (s) => !!(s.got.sapeast && s.got.sapwest), (s) => [(s.got.sapeast ? 1 : 0) + (s.got.sapwest ? 1 : 0), 2]],
  drain: ['Go with the flow', 'Let the water under Highcrown carry you both ways', (s) => !!(s.got.swepte && s.got.sweptw), (s) => [(s.got.swepte ? 1 : 0) + (s.got.sweptw ? 1 : 0), 2]],
  medal: ['It goes with the hat', 'Finish an island, and get the medal for it', (s) => Object.keys(s.medals ?? {}).length > 0],
  off: ['Everybody got off', 'Leave nobody behind', (s) => (s.step.sunspire ?? 0) >= 7], savior: ['Savior of the Lost Isle', 'Lean on something nobody else could wake', (s) => (s.step.lostisle ?? 0) >= 4],
  journal: ['Somebody\'s handwriting', 'Read all five pages from the walls of Everrise', (s) => (s.step.lostisle ?? 0) >= 8, (s) => [(s.step.lostisle ?? 0) >= 8 ? 5 : ['jour1', 'jour2', 'jour3', 'jour4', 'jour5'].filter((k) => s.own[k]).length, 5]],
  gear: ['Sharpened both halves', 'Improve your weapon or armour 3 times', (s) => (s.gear.forge ?? 0) + (s.gear.armour ?? 0) >= 3, (s) => [Math.min(3, (s.gear.forge ?? 0) + (s.gear.armour ?? 0)), 3]], rich: ['Heavy pockets', 'Hold 250 coins at once', (s) => s.coins >= 250], hats: ['A better hat', 'Own 4 hats', (s) => pieces(s, 'Hat').length >= 4, (s) => [Math.min(4, pieces(s, 'Hat').length), 4]],
  trio: ['Somebody told a newspaper', 'Be called the Blessed One', (s) => (s.step.lostisle ?? 0) >= 5 && !!s.got.kings],
  house: ['Somewhere to put the hat', 'Buy a house of your own', (s) => Object.keys(s.homes).length > 0], five: ['Look at you', 'Reach level 5', (s) => s.lvl >= 5], four: ['Four seals', 'Carry the seal of every capital', (s) => seals(s) >= 4, (s) => [seals(s), 4]],
};
export const earned = (s) => Object.keys(GOALS).filter((k) => s.awards?.[k]).length;
/** Anything newly earned. Marks it in the save. */
export function award(s) { const out = []; for (const [k, g] of Object.entries(GOALS)) if (!s.awards[k] && g[2](s)) { s.awards[k] = 1; out.push(k); } return out; }
