// Hearts. You carry up to three. Lose one and you get back up; lose the last and you wake in the last city you were in.
export const HEARTS = 3;
const between = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
/** The last heart is gone. Takes 10 to 50 coins or, from somebody with none, a little health or life energy for 2 to 10 minutes. */
export function perish(s, rng = Math.random, now = Date.now()) {
  s.hearts = 1; if (s.coins > 0) { const coins = Math.min(s.coins, between(rng, 10, 50)); s.coins -= coins; return { coins }; }
  s.weak = { k: rng() < .5 ? 'health' : 'force', pct: between(rng, 6, 15), until: now + between(rng, 2, 10) * 60000 }; return { weak: s.weak };
}
/** What you're left with of your health or life energy: 1 when nothing is wrong. */
export const strength = (s, k, now = Date.now()) => (s.weak?.k === k && now < s.weak.until ? 1 - s.weak.pct / 100 : 1);
/** Makes a loaded save's hearts sensible. */
export function mendLives(f, now = Date.now()) {
  f.hearts = Number.isInteger(f.hearts) ? Math.min(HEARTS, Math.max(1, f.hearts)) : HEARTS; // closing the page on your last heart leaves you one, not three
  const w = f.weak;
  if (!w || !['health', 'force'].includes(w.k) || !(w.pct > 0 && w.pct <= 15) || !(w.until > now)) f.weak = null; else f.weak = { k: w.k, pct: w.pct, until: Math.min(w.until, now + 600000) };
}
/** Tied to each heart that falls out of the sky. Nobody finds out who writes them for a long time: see the guide. */
export const TAGS = ['Get up. You always did.', 'We counted the steps you took on the cloud. Eleven. Same as the teeth.', 'Not yet. Soon. Eat something.', 'You have his stubbornness. It is not a compliment. It is a bit of a compliment.', 'We never stopped looking up.'];
