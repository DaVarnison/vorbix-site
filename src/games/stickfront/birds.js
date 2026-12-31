// The brass birds. A few land near you now and then, and one of them has something for you. Mostly a thing you can use; hardly ever coins; a heart is luck.
import { BREWS } from './brews.js';
import { HEARTS } from './lives.js';
/** Seconds of real time between one visit and the next. It is kept in the save, so changing islands or closing the page doesn't bring them sooner. */
export const REST = [300, 1500];
const THINGS = [['cloth', 30], ['iron', 26], ['dust', 16], ['health', 14], ['stone', 7], ['stamina', 7], ...Object.keys(BREWS).map((k) => [k, 1])], ALL = THINGS.reduce((n, [, w]) => n + w, 0);
/** Anything from five minutes to twenty five. Often about ten, and now and then a long time, so you can't set your watch by them. */
export const rest = (rng = Math.random) => (REST[0] + rng() ** 1.7 * (REST[1] - REST[0])) * 1000;
/** The first ones ever come sooner: two to five minutes after you start walking about. */
export const first = (rng = Math.random) => (120 + rng() * 180) * 1000;
/** How many come. The first time there are two, so you can see there is more than one of them. */
export const many = (s, rng = Math.random) => { if (!s.birds) return 2; const q = rng(); return q < .7 ? 1 : q < .93 ? 2 : 3; };
/** What the one with something has got: a heart (only if you have room for it), a coin or two, or a thing for your bag. */
export function carries(s, rng = Math.random) {
  const q = rng(); if (q < .07 && s.hearts < HEARTS) return { kind: 'heart' }; if (q >= .07 && q < .17) return { kind: 'coins', n: 2 + Math.floor(rng() * 4) };
  let w = rng() * ALL; const [k] = THINGS.find(([, n]) => (w -= n) < 0) ?? THINGS[0]; return { kind: 'item', k };
}
/** Makes a loaded save's birds sensible. */
export function mendBirds(f, now = Date.now()) { f.flock = Number.isFinite(f.flock) ? Math.max(0, Math.min(f.flock, now + REST[1] * 1000)) : 0; }
