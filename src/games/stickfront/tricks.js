// Showing off. Most double jumps are only double jumps. Every so often one of them is a flip, and you never know which.
export const FLIPS = ['tuck', 'back', 'twist', 'star'];
const LEAST = 3, MOST = 9;

/** Call what comes back on every double jump: it says which flip to do, or null. The wait is a new number each time, and never the same flip twice running. */
export function tricks(roll = Math.random) {
  const wait = (not) => { let n; do n = LEAST + Math.floor(roll() * (MOST - LEAST + 1)); while (n === not && roll() < .9); return n; };
  let gap = wait(), left = gap, last = null;
  return () => { if (--left > 0) return null; left = gap = wait(gap); const some = FLIPS.filter((f) => f !== last); return last = some[Math.floor(roll() * some.length)]; };
}
