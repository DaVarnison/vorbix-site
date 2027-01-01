// The job board, close up. Every job is a carved tag on a nail; pick one, and its paper is in your hand.
import { again } from './satchel.js';
import { btn, crossBtn, h } from './ui.js';
import { boardPage, sketch, tagPage } from './world/board.js';

const an = (w) => `${/^[AEIOU]/.test(w) ? 'an' : 'a'} ${w}`;
const COLS = { one: 2, low: 3, wide: 4 };
/** How big everything is, for a screen this size. */
export function roomFor(W, H) {
  const low = H < 481, one = W < 761 && W <= H, w = Math.round(one ? W - 10 : low ? Math.min(960, W - 10) : Math.min(1140, W - 50)), t = Math.round(one || low ? 62 : 104), high = Math.round(one ? H * .93 : low ? H - 6 : Math.min(700, H * .94));
  const side = Math.round(t * .5) + (one ? 14 : 30), hand = one ? w - side * 2 : low ? 262 : 306, cols = COLS[one ? 'one' : low ? 'low' : 'wide'], gap = one || low ? 8 : 14, grid = one ? w - side * 2 : w - side * 2 - hand - 20, tw = Math.floor((grid - gap * (cols - 1) - 10) / cols);
  return { w, h: high, top: t, side, hand, cols, gap, tw, th: Math.round(tw * 1.36), kind: one ? 'one' : low ? 'low' : 'wide' };
}
/**
 * isle: whose board it is. tags: [{ id, name, sort, by, where, about, pay, xp, lines, times, need, short, mine, goal }], need: the rank you'd have to be, if you aren't. it: the one in your hand.
 * bills: scraps of paper that aren't work. acts: [[label, what it does, off]] for the one in your hand.
 */
export function board({ room: R, isle, title, rank, tags, it, bills, acts, pick, close }) {
  const sum = (t) => [t.name, t.mine ? 'your job' : null, t.need ? `sealed until you are ${an(t.need)}` : `${t.pay} coins`, `${t.sort}, ${t.where}`].filter(Boolean).join('. ');
  const hung = tags.map((t, i) => btn(`sf-hung${t.need ? '.shut' : ''}${t.mine ? '.mine' : ''}${t.id === it?.id ? '.sel' : ''}`, [again(`tag${isle}${R.tw}${i % 4}${t.need ? 's' : t.mine ? 'm' : ''}`, () => tagPage(isle, R.tw, R.th, { locked: !!t.need, mine: t.mine, seed: i % 4 + 1 })), h('span.sf-hungin', {}, again(`job-${t.id}`, () => sketch(t.id)), h('b', {}, t.name), t.need ? null : h('small', {}, t.mine ? 'Yours' : [h('i.sf-coin'), String(t.pay)])), t.need ? h('em', {}, t.need) : null].filter(Boolean), () => pick(t.id), { 'data-job': t.id, 'aria-label': sum(t), 'aria-pressed': String(t.id === it?.id), style: `--lean:${[-1.6, 1.1, -.5, 1.8][i % 4]}deg` }));
  return h(`.sf-jobs.${R.kind}`, { style: `--w:${R.w}px;--h:${R.h}px;--top:${R.top}px;--side:${R.side}px;--hand:${R.hand}px;--cols:${R.cols};--gap:${R.gap}px;--tw:${R.tw}px;--th:${R.th}px` }, again(`board${isle}${R.w}${R.h}`, () => boardPage(isle, R.w, R.h, R.top)),
    h('.sf-jobhead', {}, h('h1', {}, title), h('p.sf-bill', {}, bills[0]), h('span', {}, 'Your rank: ', h('b', {}, rank)), crossBtn(close)),
    h('.sf-jobin', {}, h('.sf-nails', { role: 'group', 'aria-label': 'Jobs on the board' }, hung, tags.length % R.cols ? h('p.sf-bill.b', {}, bills[1]) : null),
      it ? h(`.sf-ask${it.need ? '.shut' : ''}`, { 'aria-live': 'polite' }, h('.sf-askpic', {}, again(`job-${it.id}`, () => sketch(it.id))), h('small', {}, it.mine ? `Your job. ${it.sort}` : it.sort), h('h2', {}, it.name), h('.sf-asktext', {}, h('p.sf-hand', {}, it.about), h('p.sf-hand.sf-from', {}, it.by), it.goal ? h('p.sf-askgoal', {}, it.goal) : null,
        h('dl', {}, [['Where', it.where], ['Pays', `${it.pay} coins`], ['Experience', String(it.xp)], ['Towards your rank', typeof it.lines === 'string' ? it.lines : it.lines === 1 ? '1 line' : `${it.lines} lines`], it.times ? ['Done before', it.times === 1 ? 'Once' : `${it.times} times`] : null].filter(Boolean).map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v))))),
        it.need ? h('p.sf-askneed', {}, h('b', {}, `Sealed. For ${an(it.need)} or better.`), ` You need ${it.short} more line${it.short === 1 ? '' : 's'} in the book.`, h('span', {}, ' A job is one line, and a fight is two.')) : null,
        h('.sf-askacts', {}, acts.map(([label, fn, off], i) => btn(`sf-small${i ? '' : '.main'}`, label, fn, { disabled: !!off })))) : null));
}
