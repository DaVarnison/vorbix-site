// What your bag holds. Every square is one thing you can carry: a weapon or a piece of armour takes a whole one, and small things stack.
// What you've got on, your outfits, your papers, your keepsakes and anything for a quest never take up room, and neither does the satchel itself.
// Things that aren't with you are in s.away (weapons and pieces: 'chest', or the spot in a house where they're on show) and s.trunk (everything you can count).
import { grown } from './stats.js';
import { ARMS, BEARERS, BITS, armed } from './wares.js';

/** How many go in one square. Small things pile up; a kit is a big heavy box. */
const EACH = { stone: 10, iron: 10, cloth: 10, dust: 20, forge: 2, armour: 2 }, BOTTLES = 5;
export const perSquare = (k) => EACH[k] ?? BOTTLES;
const LOOSE = ['iron', 'cloth', 'dust'];
/** You have one bag, and you've always had it. It holds half your life energy, and it grows when that does. Only the energy that's yours counts, not what your clothes lend you. */
export const bagFor = (force) => Math.floor(force / 2);
export const roomIn = (s) => bagFor(grown('force', s.boosts?.force));
/** How awake it is, from 0 to 3. It shows in the stitches. */
export const stirred = (s) => [20, 30, 40].filter((n) => roomIn(s) >= n).length;
/** How many squares the chest at home has, and what the next size costs. */
export const CHESTS = [{ room: 20 }, { room: 30, coins: 40 }, { room: 45, coins: 90, iron: 4 }, { room: 60, coins: 160, iron: 8, dust: 4 }];
export const chestRoom = (s) => CHESTS[Math.min(s.chest ?? 0, CHESTS.length - 1)].room;

/** Have you got it on, or in your hand? Your own hat is still yours while an outfit's hat is over it. */
export const wornNow = (s, k) => { const L = s.look ?? {}; return ARMS[k] ? armed(s) === k : [L.chest, L.back, L.shield, L.hat === 'own' ? s.myhat : L.hat].includes(k); };
const mine = (s, k) => (ARMS[k] ? ARMS[k].cls === s.cls : BITS[k] && k !== 'satchel' && (BITS[k].slot !== 'Shield' || BEARERS.includes(s.cls)));
/** Every weapon and piece you own that takes up room somewhere. */
export const kept = (s) => [...new Set([...(s.arms ?? []), ...(s.hats ?? [])])].filter((k) => mine(s, k));
const piles = (of) => Object.entries(of).flatMap(([k, n]) => { const e = perSquare(k), out = []; for (let left = n; left > 0; left -= e) out.push({ k, n: Math.min(left, e) }); return out; });
/** What's in your bag, one entry for each square it fills. */
export const inBag = (s) => [...kept(s).filter((k) => !s.away?.[k] && !wornNow(s, k)).map((k) => ({ k })), ...piles({ ...s.bag, ...s.parts })];
export const inChest = (s) => [...kept(s).filter((k) => s.away?.[k] === 'chest').map((k) => ({ k })), ...piles(s.trunk ?? {})];
export const shownAt = (s, spot) => kept(s).filter((k) => s.away?.[k] === spot);

/** Would there be room after this? do changes a copy. Something that makes it no fuller is always all right. */
export function fits(s, go) {
  const t = { ...s, bag: { ...s.bag }, parts: { ...s.parts }, trunk: { ...s.trunk }, away: { ...s.away }, hats: [...(s.hats ?? [])], arms: [...(s.arms ?? [])], fits: [...(s.fits ?? [])], look: { ...s.look } }, was = inBag(s).length; go(t); const now = inBag(t).length; return now <= roomIn(t) || now <= was;
}
const pile = (s, k) => (LOOSE.includes(k) ? s.parts : s.bag);
/** Moves one square's worth from your bag to the chest. Says whether there was room. */
export function stow(s, k, force = false) {
  if (ARMS[k] || BITS[k]) { if (!force && inChest(s).length >= chestRoom(s)) return false; doff(s, k); s.away[k] = 'chest'; return true; }
  const p = pile(s, k), n = Math.min(p[k] ?? 0, (p[k] % perSquare(k)) || perSquare(k)); if (!n) return false; const t = { ...s, trunk: { ...s.trunk, [k]: (s.trunk[k] ?? 0) + n } }, room = inChest(t).length; if (!force && room > chestRoom(s) && room > inChest(s).length) return false;
  p[k] -= n; s.trunk[k] = (s.trunk[k] ?? 0) + n; return n;
}
/** And back again. */
export function fetch(s, k) {
  if (ARMS[k] || BITS[k]) { if (!fits(s, (t) => { delete t.away[k]; })) return false; delete s.away[k]; return true; }
  const n = Math.min(s.trunk[k] ?? 0, (s.trunk[k] % perSquare(k)) || perSquare(k)); if (!n || !fits(s, (t) => { const p = pile(t, k); p[k] = (p[k] ?? 0) + n; })) return false; const p = pile(s, k); p[k] = (p[k] ?? 0) + n; if (!(s.trunk[k] -= n)) delete s.trunk[k]; return n;
}
/** Takes something off, so it can go somewhere else. */
export function doff(s, k) {
  if (s.arm === k) s.arm = null; const L = s.look; for (const f of ['chest', 'back', 'shield']) if (L[f] === k) L[f] = f === 'back' ? 'satchel' : null; if (s.myhat === k) s.myhat = 'band'; if (L.hat === k) L.hat = 'band';
}
/** Puts something on show. The spot has to have been checked first. */
export function show(s, k, spot) { doff(s, k); s.away[k] = spot; }
/** Nothing you're given is ever lost. What won't fit goes home to the chest, even if the chest is full: the new things first, then spare gear, then whatever there's most of. Returns what went. */
export function settle(s, fresh = []) {
  const gone = {}, over = () => inBag(s).length > roomIn(s); let guard = 400;
  while (over() && guard--) {
    const l = inBag(s), next = l.filter((q) => fresh.includes(q.k)).at(-1) ?? l.filter((q) => q.n == null).at(-1) ?? l.at(-1); if (!next) break; const n = stow(s, next.k, true); if (!n) break; gone[next.k] = (gone[next.k] ?? 0) + (n === true ? 1 : n);
  } return gone;
}
/** Makes a loaded save's bag and chest sensible, and packs away whatever an older save had too much of. spots: the places in your houses where things can be on show, and how many each one holds. */
export function mendPack(f, spots = {}) {
  const obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {}), whole = (n) => Number.isInteger(n) && n > 0;
  if (!f.hats.includes('satchel')) { f.hats = ['satchel', ...f.hats]; if (!f.look.back) f.look.back = 'satchel'; } f.chest = Number.isInteger(f.chest) ? Math.max(0, Math.min(CHESTS.length - 1, f.chest)) : 0;
  f.trunk = Object.fromEntries(Object.entries(obj(f.trunk)).filter(([k, n]) => whole(n) && (Object.hasOwn(EACH, k) || !(ARMS[k] || BITS[k])) && /^[a-z]+$/.test(k))); const full = {};
  f.away = Object.fromEntries(Object.entries(obj(f.away)).filter(([k]) => (ARMS[k] ? f.arms : f.hats).includes(k) && (ARMS[k] || BITS[k]) && k !== 'satchel').map(([k, at]) => { if (at === 'chest' || !Object.hasOwn(spots, at) || (full[at] = (full[at] ?? 0) + 1) > spots[at]) return [k, 'chest']; return [k, at]; }));
  for (const k of Object.keys(f.away)) doff(f, k); const sent = settle(f); f.sent = (Number.isInteger(f.sent) ? f.sent : 0) + Object.keys(sent).length; return sent;
}
