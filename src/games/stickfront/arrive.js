// How you get here: you fall, a cloud catches you, you get up, you jump twice, and only then does anybody ask you a question.
export const LAND = 1.9, UP = 3.05, STAND = 3.6, HOP = 4.35, TWICE = 4.8, DOWN = 5.77, READY = 6.25;
const G = 18, V1 = 7, V2 = 7.4, H1 = V1 * (TWICE - HOP) - G / 2 * (TWICE - HOP) ** 2;
/** How far a cloud has sunk, q seconds after something landed on it. */
export const give = (q, big = 1) => (q < 0 ? 0 : big * Math.exp(-3.1 * q) * Math.sin(8.5 * q));
/** t seconds in. up: how high you are, in steps of the world. pose, vy and step are for figures.js. */
export function arriving(t) {
  if (t < LAND) return { up: (LAND - t) * 12.5, pose: 'fall', air: true, vy: -500 };
  if (t < UP) return { up: 0, pose: 'lie' };
  if (t < STAND) return { up: 0, pose: 'kneel' };
  if (t < HOP - .13) return { up: 0, pose: 'idle' };
  if (t < HOP) return { up: 0, pose: 'kneel' };
  if (t < TWICE) { const q = t - HOP; return { up: V1 * q - G / 2 * q * q, pose: 'idle', air: true, vy: (V1 - G * q) * 60 }; }
  if (t < DOWN) { const q = t - TWICE; return { up: Math.max(0, H1 + V2 * q - G / 2 * q * q), pose: 'idle', air: true, vy: (V2 - G * q) * 60, step: q }; }
  return { up: 0, pose: 'proud' };
}
/** And how you leave: one jump, and straight through it. */
export const leaving = (q) => (q < .2 ? { up: 0, pose: 'cheer' } : { up: 6.4 * (q - .2) - 9 * (q - .2) ** 2, pose: 'idle', air: true, vy: (6.4 - 18 * (q - .2)) * 60 });
