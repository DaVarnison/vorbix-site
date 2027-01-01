// Your bag: a leather satchel, lying open. You're on the left with everything you've got on round you, the pockets are in the middle, and a tag on a string tells you about whatever you've picked out.
import { glyph } from './icons.js';
import { small } from './mark.js';
import { btn, crossBtn, h } from './ui.js';
import { Art } from './world/paint.js';

const HIDE = '#a8703f', DARK = '#7a4a34', BRASS = '#d9a441', O = { line: .045, dots: 0 }, kept = new Map();
/** The same picture again, without painting it again. */
export const again = (key, make) => { let c = kept.get(key); if (!c) { if (kept.size > 160) kept.clear(); kept.set(key, c = make()); } const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; n.getContext('2d').drawImage(c, 0, 0); n.setAttribute('aria-hidden', 'true'); return n; };
const seam = (g, f) => { g.save(); g.setLineDash([.1, .08]); g.lineWidth = .026; g.strokeStyle = 'rgba(255, 233, 180, .75)'; g.beginPath(); f(g); g.stroke(); g.restore(); };
/** The bag itself. top: how much of it is flap, thrown open at the back. */
function leather(w, h2, top) {
  const a = new Art(w, h2, 5, 120), g = a.g, up = h2 - top, side = (x, d) => [[x, .3], [x + d * .07, h2 * .3], [x - d * .03, h2 * .6], [x + d * .05, up]];
  for (const x of [w * .2, w * .8]) { a.box(x - .17, h2 - .3, .34, .28, '#5a3426', O); }
  a.part([[.24, up - .3], [.1, h2 - .32], [.42, h2 - .1], [w * .3, h2 - .05], [w * .7, h2 - .08], [w - .42, h2 - .1], [w - .1, h2 - .32], [w - .24, up - .3]], DARK, { line: .07, lo: .22, hi: .1, dots: .6 }); seam(g, (q) => { q.moveTo(.3, up); q.lineTo(.24, h2 - .36); q.lineTo(.5, h2 - .22); q.lineTo(w - .5, h2 - .22); q.lineTo(w - .24, h2 - .36); q.lineTo(w - .3, up); });
  a.part([[.34, .04], [w * .3, .07], [w * .7, .03], [w - .34, .05], ...side(w - .05, -1), ...side(.05, 1).reverse()], HIDE, { line: .07, lo: .2, hi: .1, dots: .8 }); seam(g, (q) => q.roundRect(.15, .15, w - .3, up - .22, .22));
  a.part([[.3, .3], [w * .5, .27], [w - .3, .31], [w - .27, up * .5], [w - .31, up - .13], [w * .5, up - .1], [.3, up - .14], [.28, up * .5]], '#ecd9ac', { line: .05, lo: .05, hi: .04, dots: .3, inside(q, x0, y0, pw, ph) { q.globalAlpha = .11; q.fillStyle = '#a8403f'; for (let x = x0 + .2; x < x0 + pw; x += .74) q.fillRect(x, y0, .15, ph); q.globalAlpha = 1; const s = q.createLinearGradient(0, y0 + ph, 0, y0 + ph - .5); s.addColorStop(0, 'rgba(70, 30, 70, .42)'); s.addColorStop(1, 'rgba(70, 30, 70, 0)'); q.fillStyle = s; q.fillRect(x0, y0, pw, ph); } });
  for (const x of [w * .2, w * .8]) { a.part([[x - .2, .02], [x + .2, .02], [x + .17, .3], [x - .17, .3]], '#5a3426', O); a.box(x - .13, .06, .26, .18, BRASS, O); a.box(x - .06, .1, .12, .09, '#5a3426', { ...O, line: .02 }); }
  if (w > 6) { a.curl(w * .5, h2 - top * .56, .13, 1, BRASS, .045); a.curl(w * .5 + .24, h2 - top * .5, .09, -1, BRASS, .04); }
  return a.canvas;
}
/** What the Menu lets down on a cord: a swinging tag for each thing, with a picture of it. */
const TAG = {
  bag(a) { a.beam(.62, 1.02, .8, 1.32, .09, DARK, O); a.beam(1.38, 1.02, 1.2, 1.32, .09, DARK, O); a.beam(.8, 1.32, 1.2, 1.32, .09, DARK, O); a.part([[.42, .34], [1.58, .3], [1.66, 1], [.36, 1.02]], HIDE, { ...O, lo: .24, hi: .12 }); a.part([[.34, 1.04], [1.68, 1.02], [1.5, .66], [1, .54], [.5, .68]], '#8a5636', { ...O, lo: .16, hi: .12 }); a.box(.9, .5, .2, .22, BRASS, O); },
  journal(a) { a.part([[.46, .22], [1.6, .19], [1.63, 1.36], [.5, 1.39]], '#fbf2da', O); a.part([[.36, .27], [1.52, .23], [1.56, 1.41], [.4, 1.45]], '#3b6a85', { ...O, lo: .2, hi: .1 }); a.part([[.36, .27], [.52, .265], [.56, 1.445], [.4, 1.45]], '#2c4f6b', { ...O, line: .03 }); for (const [y, s] of [[1.41, -1], [.23, 1]]) { const x = y > 1 ? 1.56 : 1.52; a.part([[x, y], [x - .25, y + .01], [x, y + s * .25]], BRASS, { ...O, line: .03 }); } small(a, 1.02, .92, .88); },
  settings(a) { const p = []; for (let i = 0; i < 8; i++) for (const [q, k] of [[-.27, .76], [-.17, 1], [.17, 1], [.27, .76]]) { const t = (i + q) / 8 * Math.PI * 2; p.push([1 + Math.cos(t) * .58 * k, .82 + Math.sin(t) * .58 * k]); } a.part(p, BRASS, { ...O, lo: .26, hi: .14 }); a.round(1, .82, .22, .22, '#5a3a4a', O); a.curl(1, .82, .09, 1, '#ffe48f', .04); },
};
export const menuTag = (k, color) => again(`tag${k}`, () => { const a = new Art(5.2, 1.86, 4 + k.length, 100); for (const x of [.7, 4.3]) a.beam(x, 1.5, x + .04, 1.86, .06, '#e9d3a0', { ...O, line: .025 }); a.part([[.14, .2], [2.4, .12], [4.7, .17], [5.06, .82], [4.72, 1.52], [2.5, 1.57], [.12, 1.5], [.2, .84]], color, { line: .07, lo: .2, hi: .13, dots: .6 }); seam(a.g, (q) => { q.moveTo(.3, .34); q.lineTo(2.4, .27); q.lineTo(4.58, .32); q.lineTo(4.88, .83); q.lineTo(4.6, 1.37); q.lineTo(2.5, 1.42); q.lineTo(.3, 1.36); }); for (const x of [.7, 4.32]) a.round(x, 1.42, .07, .07, BRASS, { ...O, line: .025 }); TAG[k](a); return a.canvas; });
/** A slot next to you: what you have on, or a faint drawing of what would go there. */
const slot = ({ name, icon, it, under }, sel, pick, open) => btn(`sf-worn${it ? '' : '.empty'}${under ? '.under' : ''}${it && it.id === sel ? '.sel' : ''}`, [it ? it.art() : glyph(icon), h('span', {}, name)], () => open(name, it?.id), { title: it ? `${name}: ${it.name}${under ? `. Your ${under} covers it` : ''}` : `${name}: nothing`, 'aria-label': it ? `${name}: ${it.name}` : `${name}: nothing yet` });
/**
 * room: how big. doll: you. slots: [{ name, icon, it, under, right }], and under is the outfit that's covering it. kinds: [[name, symbol, how many]]. items: what's in the pockets. it: the one picked out. lacks: what to say about a kind you have none of, { kind: [title, where to get one] }. pick(id), kind(name), open(slot).
 */
export function satchel({ room, title, coins, space, doll, note, slots, kinds, kind, items, it, pick, turn, open, close, lacks = {} }) {
  const W = Math.round(room.w), H = Math.round(room.h), top = room.low ? .52 : .86, free = space[0] >= space[1] ? 0 : space[1] - space[0], bare = kind === 'All' ? free : Math.max(0, (room.cols ?? 5) * 4 - items.length), left = slots.filter((q) => !q.right), right = slots.filter((q) => q.right);
  return h(`.sf-satchel${room.one ? '.one' : ''}${room.low ? '.low' : ''}`, { style: `--w:${W}px;--h:${H}px;--top:${top * 100}px` }, again(`bag${W}${H}`, () => leather(W / 100, H / 100, top)),
    h('.sf-sathead', {}, h('h1', {}, title), h(`b.sf-space${free ? '' : '.full'}`, { title: `${space[0]} of ${space[1]} squares are full`, 'aria-label': `${space[0]} of ${space[1]} squares are full` }, glyph('bag'), `${space[0]} / ${space[1]}`), h('b.sf-coins', {}, h('i.sf-coin'), String(coins)), crossBtn(close)),
    h('.sf-satin', {},
      h(`.sf-doll${right.length > 3 ? '.four' : ''}`, {}, h('.sf-wornside', {}, left.map((q) => slot(q, it?.id, pick, open))), h('.sf-dollme', {}, doll, h('small', {}, note)), h('.sf-wornside', {}, right.map((q) => slot(q, it?.id, pick, open)))),
      h('.sf-pockets', {}, h('.sf-kinds', { role: 'group', 'aria-label': 'Kinds of things' }, kinds.map(([k, i, n]) => btn(`sf-kind${k === kind ? '.on' : ''}`, [glyph(i), h('span', {}, k === 'All' ? 'In it' : k)], () => turn(k), { 'aria-pressed': String(k === kind), title: `${k === 'All' ? 'Everything in your bag' : k} (${n})`, disabled: !n && k !== 'All' && !lacks[k] }))),
        h('.sf-pocketgrid', {}, items.map((q) => btn(`sf-pocket${q.on ? '.worn' : ''}${q.place === 'Outfit' ? '.fit' : ''}${q.id === it?.id ? '.sel' : ''}`, [q.art(), q.n != null ? h('b', {}, String(q.n)) : null, q.on ? h('i', { 'aria-hidden': 'true' }, '✓') : null].filter(Boolean), () => pick(q.id), { title: q.name, 'aria-label': `${q.name}${q.n != null ? `, ${q.n}` : ''}${q.on ? ', in use' : ''}`, 'aria-pressed': String(q.id === it?.id) })), Array.from({ length: bare }, () => h('.sf-pocket.empty', { 'aria-hidden': 'true' })))),
      it ? h('.sf-tagcard', { 'aria-live': 'polite' }, h('i.sf-string'), h('.sf-tagpic', {}, it.art()), h('small', {}, (it.label ?? it.kind.replace(/s$/, '')) + (it.on ? '. In use' : '')), h('h2', {}, it.name), h('.sf-tagtext', {}, h('p', {}, it.about), it.more ?? null), it.acts?.length ? h('.sf-tagacts', {}, it.acts.map(([label, fn, off], i) => btn(`sf-small${i ? '' : '.main'}`, label, fn, { disabled: !!off }))) : null) : h('.sf-tagcard', {}, h('i.sf-string'), h('h2', {}, lacks[kind]?.[0] ?? 'Nothing here'), h('p', {}, lacks[kind]?.[1] ?? 'Not even a stick.'))));
}
