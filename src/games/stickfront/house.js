// What you do at home: the chest, the racks and stands, the corners you fill, and the plans on the wall. What there is to buy is in home.js, and what fits where is in pack.js.
import { FURNITURE, HANGINGS, HOMES, PAINTS, SIZES, STYLES, goesOn, houseOf, known, ownsHome, spare } from './home.js';
import { CHESTS, chestRoom, fetch as takeOut, inBag, inChest, kept, roomIn, show, shownAt, stow as putIn, wornNow } from './pack.js';
import { glyph } from './icons.js';
import { PARTS_BAG } from './quest.js';
import { ROOMS } from './rooms.js';
import { ARMS, BITS } from './wares.js';
import { btn, crossBtn, h } from './ui.js';
import { pieceArt, styleArt } from './world/room.js';

/** g: what adventure.js lends us. s() is the save, art(k) and named(k) are for anything you can carry, again() builds the room afresh round you. */
export function createHouse(g) {
  const { panel, close, sound, art, named, reached } = g; let dirty = false;
  const leave = () => { if (!dirty) return close(); dirty = false; close(); g.again(); }, save = () => { g.store(); dirty = true; };
  const has = (k) => (g.s().parts[k] ?? 0) + (g.s().trunk[k] ?? 0), MATS = Object.keys(PARTS_BAG);
  const afford = (c) => g.s().coins >= (c.coins ?? 0) && MATS.every((k) => has(k) >= (c[k] ?? 0));
  /** Coins from your purse, and materials from your bag first and then the chest. */
  const pay = (c) => { const s = g.s(); s.coins -= c.coins ?? 0; for (const k of MATS) { let n = c[k] ?? 0; const a = Math.min(n, s.parts[k] ?? 0); s.parts[k] -= a; n -= a; if (n) { s.trunk[k] -= n; if (!s.trunk[k]) delete s.trunk[k]; } } };
  const square = (q, on, move) => btn(`sf-pocket${on ? '.worn' : ''}`, [art(q.k), q.n != null ? h('b', {}, String(q.n)) : null, on ? h('i', { 'aria-hidden': 'true' }, '✓') : null].filter(Boolean), move, { title: named(q.k), 'aria-label': `${named(q.k)}${q.n != null ? `, ${q.n}` : ''}${on ? ', you have it on' : ''}` });
  /** Two sets of squares side by side. Click something and it goes across. */
  function swap({ title, left, right, say, acts = [], again }) {
    const side = (q, other) => h('.sf-tray', {}, h('h2', {}, q.name, q.room ? h('small', {}, `${q.used} of ${q.room}`) : null), h('.sf-pocketgrid', {}, q.items.map((it, i) => square(it, q.on?.(it.k), () => { const r = q.move(it.k); sound.play(r ? 'crate' : 'lower'); if (r) save(); again(r ? `${named(it.k)}: ${other.into}.` : other.full, `.sf-tray:nth-child(${q === left ? 1 : 2}) .sf-pocket:nth-child(${Math.max(1, Math.min(i + 1, q.items.length - 1))})`); })), Array.from({ length: Math.max(0, Math.min(q.room ? q.room - q.used : 0, 60)) }, () => h('.sf-pocket.empty', { 'aria-hidden': 'true' })), !q.items.length && q.none ? h('p.sf-fine', {}, q.none) : null));
    const was = [...document.querySelectorAll('.sf-trunk .sf-pocketgrid')].map((e) => e.scrollTop); panel('trunk', h('.sf-trunk', {}, h('i.sf-lock'), h('.sf-row.sf-head', {}, h('h1', {}, title), crossBtn(leave)), h('.sf-trays', {}, side(left, right), side(right, left)), h('.sf-trunkfoot', {}, h('p', { role: 'status' }, say), h('.sf-row', {}, acts)))); document.querySelectorAll('.sf-trunk .sf-pocketgrid').forEach((e, i) => { e.scrollTop = was[i] ?? 0; });
  }
  const focus = (q) => (document.querySelector(q) ?? document.querySelector('.sf-trunk .sf-pocket:not(.empty)'))?.focus({ preventScroll: true });
  function chest(say = 'Click something to move it across.', at) {
    const s = g.s(), bag = inBag(s), box = inChest(s), all = (from, move) => { let n = 0, going = true; while (going) { going = false; for (const { k } of from(s)) if (MATS.includes(k) && move(s, k)) { n++; going = true; break; } } if (n) save(); sound.play(n ? 'crate' : 'lower'); chest(n ? 'All your materials are in the chest.' : 'There is no room for them.'); };
    s.seen.chest = 1; swap({ title: 'Your chest', say, again: (t, q) => chest(t, q), left: { name: 'Your bag', items: bag, used: bag.length, room: roomIn(s), into: 'in your bag', full: 'Your bag is full.', move: (k) => putIn(s, k), none: 'Nothing that takes up room.' }, right: { name: 'The chest', items: box, used: box.length, room: chestRoom(s), into: 'in the chest', full: 'The chest is full. The plans on the wall have a bigger one.', move: (k) => takeOut(s, k) },
      acts: bag.some((q) => MATS.includes(q.k)) ? [btn('sf-small', 'Put materials away', () => all(inBag, putIn))] : [] }); if (at) focus(at);
  }
  function display(id, say, at) {
    const s = g.s(), key = g.home(), spot = `${key}/${id}`, there = shownAt(s, spot), rack = id[0] === 'r', mine = kept(s).filter((k) => s.away[k] !== spot && !(s.away[k] ?? '').includes('/') && (rack ? ARMS[k] || BITS[k]?.slot === 'Shield' : BITS[k] && BITS[k].slot !== 'Shield')).map((k) => ({ k }));
    swap({ title: rack ? 'The rack' : 'The stand', say: say ?? (rack ? 'Three of your weapons or shields, up where people can see them.' : 'One hat, one chest piece and one back piece.'), again: (t, q) => display(id, t, q),
      left: { name: 'Bag and chest', items: mine, on: (k) => wornNow(s, k), into: 'put away', full: 'There is no room for it in your bag or your chest.', move: (k) => goesOn(id, k, there, ARMS) && (show(s, k, spot), true), none: rack ? 'No weapons or shields to hang up. The plain ones you started with stay with you.' : 'No armour to put on it yet. An outfit is all one piece, so it stays in the wardrobe.' },
      right: { name: rack ? 'On the rack' : 'On the stand', items: there.map((k) => ({ k })), used: there.length, room: 3, into: rack ? 'on the rack' : 'on the stand', full: rack ? 'The rack is full. Take something down first.' : there.length >= 3 ? 'The stand is dressed already.' : 'It has one of those on. Take that off first.', move: (k) => takeOut(s, k) || putIn(s, k) } }); if (at) focus(at);
  }

  // ---------- the plans: everything that costs something. It's laid out like a shop ----------
  const cost = (c) => [c.coins ? h('em', {}, h('i.sf-coin'), String(c.coins)) : null, ...MATS.filter((k) => c[k]).map((k) => h('em', { title: PARTS_BAG[k][0] }, art(k), String(c[k])))].filter(Boolean);
  const needs = (c) => { const s = g.s(), l = [c.coins > s.coins ? `${c.coins - s.coins} more coins` : null, ...MATS.map((k) => (has(k) < (c[k] ?? 0) ? `${c[k] - has(k)} more ${PARTS_BAG[k][0].toLowerCase()}` : null))].filter(Boolean); return l.length ? `You need ${l.join(', ').replace(/, ([^,]*)$/, ' and $1')}.` : 'You have everything it takes.'; };
  const TABS = [['size', 'Rooms', 'map'], ['chest', 'Chest', 'bag'], ['style', 'Style', 'beams'], ['paint', 'Paint', 'brush'], ['homes', 'Houses', 'home']];
  /** cards: [{ id, name, tag, art, about, on, price, label, off, go }] */
  function wall({ title, tabs, tab, turn, cards, pick, sel, fine, note }) {
    const q = cards.find((c) => c.id === sel) ?? cards.find((c) => c.on) ?? cards[0], s = g.s();
    panel('shop house', ...[h('.sf-row.sf-head', {}, crossBtn(leave, 'Done'), h('h1', {}, ...[title, tab === 'homes' ? null : h('small', {}, tabs.find((t) => t[0] === tab)[1])].filter(Boolean)), h('b.sf-coins', {}, h('i.sf-coin'), String(s.coins))), note ? h('p.sf-fine', {}, note) : null,
      h('.sf-shopfront', {}, h('.sf-aisle', { role: 'group', 'aria-label': 'Parts of the plans' }, tabs.map(([k, t, i]) => btn(`sf-round${k === tab ? '.on' : ''}`, [glyph(i), h('span', {}, t)], () => turn(k), { 'aria-pressed': String(k === tab) }))), h('.sf-shelf', {}, cards.map((c) => btn(`sf-ware${c === q ? '.on' : ''}`, [c.art(), h('b', {}, c.name), h('span', {}, ...[c.tag].flat())], () => pick(c.id), { 'aria-pressed': String(c === q) })))),
      h('.sf-counter', {}, q.art(), h('div', {}, h('h2', {}, q.name), h('p', {}, q.about), h('p.sf-fine', {}, q.fine ?? fine ?? '')), btn('sf-play', q.label, () => { q.go(); }, { disabled: !!q.off }))].filter(Boolean)); { const c = document.querySelector('.sf-ware.on'); c?.focus({ preventScroll: true }); c?.scrollIntoView({ block: 'nearest' }); }
  }
  const done = (t, more) => { sound.play('win'); save(); g.toast(t, more); };
  const mine = (key) => { const s = g.s(); return (s.house[key] ??= { size: 0, style: null, paint: null, spots: {} }); };
  function plans(tab = 'size', sel) {
    const s = g.s(), key = g.home(), H = houseOf(s, key), R = ROOMS[key], look = H.style ?? R.style, owned = 'You have this.';
    const step = (l, at, i) => ({ on: i === at, tag: i < at ? 'Done' : i === at ? 'Now' : cost(l[i]), label: i <= at ? 'Finished' : i > at + 1 ? 'Not yet' : 'Build it', off: i !== at + 1 || !afford(l[i]), fine: i <= at ? owned : i > at + 1 ? 'The one before it comes first.' : needs(l[i]) });
    const cards = tab === 'size' ? SIZES.map((q, i) => ({ id: `z${i}`, name: q.name, about: `${q.about}.`, art: () => styleArt(look, H.paint ? PAINTS[H.paint][1] : undefined, i + 1), ...step(SIZES, H.size, i), go: () => { pay(q); mine(key).size = i; done('The builders have been', 'There is more house on the right.'); plans(tab, `z${i}`); } }))
      : tab === 'chest' ? CHESTS.map((q, i) => ({ id: `c${i}`, name: `${q.room} squares`, about: i ? 'It is one chest, wherever you open it. Every house you own gets the bigger one.' : 'The one that was here when you came.', art: () => pieceArt(['chest', { big: i }]), ...step(CHESTS, s.chest, i), go: () => { pay(q); s.chest = i; done('A bigger chest', `It holds ${q.room} squares now.`); plans(tab, `c${i}`); } }))
      : tab === 'style' ? Object.entries(STYLES).filter(([k, q]) => known(s, q) || k === R.style).map(([k, q]) => { const have = k === R.style || s.styles[k], on = look === k; return { id: k, name: q.name, tag: on ? 'Now' : have ? 'Yours' : cost({ coins: q.price }), about: k === R.style ? 'The way it was built.' : 'Walls, floor and beams. Buy it once, and use it in any house you own.', art: () => styleArt(k), on, label: on ? 'Up already' : have ? 'Use this' : `Buy for ${q.price}`, off: on || (!have && s.coins < q.price), fine: have ? owned : needs({ coins: q.price }), go: () => { if (!have) { s.coins -= q.price; s.styles[k] = 1; } const M = mine(key); M.style = k === R.style ? null : k; M.paint = null; done('The place looks different', q.name); plans(tab, k); } }; })
      : tab === 'paint' ? Object.entries(PAINTS).map(([k, [name, c]]) => { const on = (H.paint ?? 'none') === k; return { id: k, name, tag: on ? 'Now' : 'Free', about: k === 'none' ? 'Leave the walls as they come.' : 'There is a shed full of paint, and nobody can remember buying it.', art: () => styleArt(look, c ?? (H.style ? undefined : R.wall)), on, label: on ? 'Up already' : 'Paint it', off: on, go: () => { mine(key).paint = k === 'none' ? null : k; done('Mind the wet bit', name); plans(tab, k); } }; })
      : HOMES.filter((k) => ownsHome(s, k) || (ROOMS[k].isle !== 'lostisle' && !(ROOMS[k].isle === 'sunspire' && s.step.sunspire >= 7)) || (ROOMS[k].when?.(s) && s.seen.lostisle)).map((k) => { const Q = ROOMS[k], have = ownsHome(s, k), can = have || (reached(Q.isle) && s.seen[Q.isle] && (!Q.when || Q.when(s))), here = k === key, isle = g.isle(Q.isle), price = Q.buy; return { id: k, name: can ? Q.name : 'A house, somewhere', tag: here ? 'You are here' : have ? 'Yours' : can ? cost({ coins: price }) : 'Not found yet', about: can ? `${isle}. ${Q.about}` : 'Every big island has one house for sale. You have to go there first.', art: () => (have || can ? styleArt(houseOf(s, k).style ?? Q.style, Q.wall) : styleArt('castle', '#8f8aa0')), on: here, label: have ? 'Yours' : can ? `Buy for ${price}` : 'Not yet', off: have || !can || s.coins < price, fine: k === 'lodge' ? 'It is always yours.' : have ? 'You can rest, change and set sail from there.' : can ? `${needs({ coins: price })} You keep this one as well.` : '', go: () => { s.coins -= price; s.homes[k] = 1; done('It is yours', `${Q.name}, on ${isle}.`); plans(tab, k); } }; });
    wall({ title: tab === 'homes' ? 'Your houses' : R.name, tabs: TABS, tab, turn: (k) => plans(k), cards, sel, pick: (id) => plans(tab, id) });
  }
  /** One corner: what stands in it, and what hangs over it. */
  function corner(id, tab = 'f', sel) {
    const s = g.s(), key = g.home(), H = houseOf(s, key), at = `${tab}${id}`, now = H.spots[at], from = tab === 'f' ? FURNITURE : HANGINGS;
    const cards = Object.entries(from).filter(([k, q]) => known(s, q) || s.furn[k]).map(([k, q]) => { const on = now === k, free = spare(s, k) > 0, elsewhere = !free && s.furn[k]; return { id: k, name: q.name, tag: on ? 'Here' : free ? 'Yours' : cost({ coins: q.price }), about: on ? q.say : tab === 'f' ? 'It stands in the corner, and does what you would expect.' : 'It goes on the wall.', art: () => pieceArt(q.set), on, label: on ? 'Take it away' : free ? 'Put it here' : `Buy for ${q.price}`, off: !on && !free && s.coins < q.price, fine: on ? 'It goes in the shed, and it is still yours.' : free ? 'You have a spare one.' : `${elsewhere ? 'Yours is in use somewhere else. This would be another. ' : ''}${needs({ coins: q.price })}`, go: () => { const M = mine(key); if (on) delete M.spots[at]; else { if (!free) { s.coins -= q.price; s.furn[k] = (s.furn[k] ?? 0) + 1; } M.spots[at] = k; } done(on ? 'Off to the shed' : q.name, on ? 'You can put it back whenever you like.' : q.say); corner(id, tab, k); } }; });
    wall({ title: 'This corner', tabs: [['f', 'Floor', 'seat'], ['w', 'Wall', 'hung']], tab, turn: (k) => corner(id, k), cards, sel, pick: (k) => corner(id, tab, k) });
  }
  return { chest, display, plans, corner };
}
