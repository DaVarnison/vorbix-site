// Every number that says how good you are, and all of them go from 0 to 100. Nothing here draws anything or needs anything else.

export const FULL = 100;
/** What you start with, and what one pick does to it. Four things grow when you go up a level, and you choose which. */
export const BASE = { health: 50, force: 30, stamina: 30, strength: 30 }, RAISE = .1;
/** The highest level there is. null means it hasn't been decided: you stop choosing once everything is full. */
export const TOP_LEVEL = null;
/** What running, dodging, swinging and blocking cost is worked out for somebody with this much stamina. Less than this and you tire sooner. */
export const USUAL_BREATH = 50;
/** One of the four after n picks: a tenth more each time, up to 100. */
export function grown(k, n = 0) { let v = BASE[k]; while (n-- > 0 && v < FULL) v = Math.min(FULL, Math.round(v * (1 + RAISE))); return v; }
/** How many picks fill one of them right up. */
export const picksFor = (k) => { let n = 0; while (grown(k, n) < FULL) n++; return n; };

/** Everything else you're rated on: [name, what it does]. The first six are always on the You page. */
export const RATINGS = {
  def: ['Defence', 'Softens every hit. 100 halves them'], block: ['Block', 'How much your shield stops'], heal: ['Healing', 'Everything that mends you mends more. 100 doubles it'],
  speed: ['Speed', 'Attacks and specials come back sooner'], luck: ['Luck', 'How often a hit does double. 100 is every other one'], nimble: ['Evasion', 'How often they miss you. 100 is every other time'],
  grip: ['Grip', 'How easy blocking is on you'], coins: ['Fortune', 'More coins from fights'],
};
/** What each class is good at before it puts anything on. */
export const BORN = { mage: { speed: 6 }, warrior: { def: 6 }, priest: { heal: 20 }, hunter: { nimble: 6 }, paladin: { heal: 10, def: 6 } };
/** A plain shield. */
export const PLAIN_BLOCK = 70;
const upTo = (n, low = 0) => Math.max(low, Math.min(FULL, n ?? 0));
/** Turns ratings into what a fight needs: shares and multipliers. */
export function derive(g) {
  const take = 1 - upTo(g.def) / 200;
  return { ...g, take, float: (1 - upTo((g.def ?? 0) + (g.airdef ?? 0)) / 200) / take, stop: upTo(g.block ?? PLAIN_BLOCK) / 100, mend: 1 + upTo(g.heal) / 100, rate: 1 - upTo(g.speed) / 200, crit: upTo(g.luck) / 200, dodge: upTo(g.nimble) / 200, brace: 1 - upTo(g.grip, -FULL) / 200, purse: 1 + upTo(g.coins) / 100 };
}
/** The four when they were called something else. Picks for things that are gone, or that are past full, come back to be chosen again. */
export function mendPicks(old) { const from = { health: ['health', 'heart'], force: ['force'], stamina: ['stamina', 'wind'], strength: ['strength', 'might'] }, out = {}; for (const [k, was] of Object.entries(from)) { const n = was.reduce((t, q) => t + (Number.isInteger(old?.[q]) && old[q] > 0 ? old[q] : 0), 0); if (n) out[k] = Math.min(n, picksFor(k)); } return out; }
/** Levels you've gained and not chosen anything for yet. */
export const owed = (s) => Math.max(0, s.lvl - 1 - Object.values(s.boosts ?? {}).reduce((t, n) => t + n, 0));

// ---------- how strong the people you fight are ----------
/** Somebody at this level who has spread their picks evenly and looked after their kit. An enemy of the same level is made to match: hits is how hard you hit next to level 1, holds is how much you can take. */
export function par(lvl) { const n = (Math.max(1, lvl) - 1) / 4, of = (k) => Math.min(FULL, BASE[k] * (1 + RAISE) ** n) / BASE[k]; return { hits: of('strength') * (1 + .012 * (lvl - 1)), holds: of('health') * (1 + .008 * (lvl - 1)) }; }
/** How strong a fight is, from the range its island has (levels, in quest.js). They match your level inside that range. A boss is a level above you, and always in the top half of the range. */
export function foeLevel([low, high], mine = 1, boss = false) { const n = mine + (boss ? 1 : 0); return Math.max(boss ? Math.ceil((low + high) / 2) : low, Math.min(high, n)); }
/** What makes a boss a boss: this many times the health and the damage of anybody else their size. */
export const BOSS = { hp: 4.4, dmg: 1.4 };
/** A fight pays more experience the stronger they are. */
export const worth = (xp, lvl) => Math.round(xp * (1 + .15 * (lvl - 1)));
