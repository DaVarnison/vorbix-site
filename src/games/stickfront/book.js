// Your journal, held open: a cloth cover, two pages with a stitched middle, and ribbons down the side to turn to a page.
import { FACTIONS } from './data.js';
import { glyph } from './icons.js';
import { mark } from './mark.js';
import { btn, crossBtn, h, ink } from './ui.js';
import { windfolk, pose } from './world/folk.js';
import { Art } from './world/paint.js';
import { CALM } from './world/stage.js';
import { folk, recipe } from './world/wardrobe.js';

const COVER = '#3b6a85', PAPER = '#f9eed2', BRASS = '#d9a441', CLOTH = ['#a8403f', '#a3601c', '#4e7340', '#2f7672', '#3f6f9a', '#6d5aa0', '#8f4a78', '#5a5266'], O = { line: .04, dots: 0 }, kept = new Map();
/** The same picture again, without painting it again. */
const copy = (key, paint, cls) => { let c = kept.get(key); if (!c) { if (kept.size > 40) kept.clear(); kept.set(key, c = paint().canvas); } const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; n.getContext('2d').drawImage(c, 0, 0); n.className = cls; n.setAttribute('aria-hidden', 'true'); return n; };
/** The cover, seen from inside: only its edge shows. */
function cover(w, h2) {
  const a = new Art(w, h2, 3, 130), g = a.g, m = w / 2, top = [], low = []; for (let i = 0; i <= 12; i++) { const q = i / 12, x = .05 + (w - .1) * q, dip = .05 * Math.cos(q * Math.PI * 6); top.push([x, h2 - .06 - (i % 12 ? .03 : 0) + dip * .5]); low.push([w - x, .06 + dip * .4]); }
  a.part([...low, ...top], COVER, { line: .07, lo: .2, hi: .1, dots: .7 }); g.save(); g.setLineDash([.09, .075]); g.lineWidth = .022; g.strokeStyle = 'rgba(255, 233, 180, .7)'; g.strokeRect(.105, .105, w - .21, h2 - .21); g.restore();
  for (const [x, y, sx, sy] of [[.03, .03, 1, 1], [w - .03, .03, -1, 1], [.03, h2 - .03, 1, -1], [w - .03, h2 - .03, -1, -1]]) { a.part([[x, y], [x + sx * .46, y], [x + sx * .36, y + sy * .13], [x + sx * .13, y + sy * .36], [x, y + sy * .46]], BRASS, O); a.curl(x + sx * .13, y + (sy > 0 ? .06 : -.2), .07, sx, '#8a5f1c', .025, 0); }
  a.box(m - .09, .02, .18, h2 - .04, '#2c4f6b', { line: .04, lo: .3 }); return a;
}
/** One page. side -1 is the left one. The paper dips into the middle, and there are more pages under it. */
function leaf(w, h2, side) {
  const a = new Art(w, h2, side + 9, 130), g = a.g, X = (q) => (side < 0 ? w * (1 - q) : w * q); // q: 0 at the stitching, 1 at the outside edge
  const sheetOf = (d, c, o) => { const up = [], down = []; for (let i = 0; i <= 10; i++) { const q = i / 10, dip = .1 * (1 - q) ** 5 - .035 * Math.sin(q * Math.PI); up.push([X(q * (1 - d / w * 1.2)), h2 - .1 - dip + d * .05]); down.unshift([X(q * (1 - d / w * 1.2)), .1 + dip * .7 - d * .9 + .04]); } a.part([...up, ...down], c, { line: .035, lo: .06, hi: .06, dots: 0, ...o }); };
  g.save(); sheetOf(0, '#d9c08c'); sheetOf(.045, '#ecd9ac'); sheetOf(.09, PAPER, { dots: .25, lo: 0, inside(g2, x0, y0, pw, ph) {
    g2.strokeStyle = 'rgba(90, 130, 190, .17)'; g2.lineWidth = .014; for (let y = y0 + .34; y < y0 + ph - .8; y += .31) { g2.beginPath(); g2.moveTo(x0, y); g2.quadraticCurveTo(x0 + pw / 2, y + .03, x0 + pw, y - .01); g2.stroke(); }
    const s = g2.createLinearGradient(X(0), 0, X(.16), 0); s.addColorStop(0, 'rgba(90, 50, 90, .42)'); s.addColorStop(.35, 'rgba(120, 80, 60, .16)'); s.addColorStop(1, 'rgba(120, 80, 60, 0)'); g2.fillStyle = s; g2.fillRect(x0, y0, pw, ph);
    g2.fillStyle = 'rgba(190, 140, 80, .13)'; for (const [q, y, r] of side < 0 ? [[.93, .4, .5], [.2, h2 - .3, .34]] : [[.95, h2 - .5, .46], [.55, .16, .3]]) { g2.beginPath(); g2.ellipse(X(q), y, r, r * .7, .4, 0, 7); g2.fill(); } } });
  g.globalAlpha = .3; a.curl(X(.93), .24, .13, side, '#6d5aa0', .035, 0); a.curl(X(.87), .22, .07, -side, '#6d5aa0', .028, 0); g.globalAlpha = 1;
  g.strokeStyle = '#a8403f'; g.lineWidth = .035; for (let y = .5; y < h2 - .4; y += .52) { g.beginPath(); g.moveTo(X(.004), y); g.lineTo(X(.004), y + .27); g.stroke(); } g.restore(); return a;
}
/** A ribbon with a notch cut out of its end. */
const ribbon = (c) => { const a = new Art(1.5, .54, 4, 130); a.part([[0, .06], [.8, .03], [1.46, .05], [1.34, .27], [1.47, .5], [.7, .49], [0, .48]], c, { line: .04, lo: .22, hi: .14, dots: .8 }); const g = a.g; g.setLineDash([.06, .05]); g.lineWidth = .016; g.strokeStyle = 'rgba(255, 243, 210, .6)'; for (const y of [.11, .43]) { g.beginPath(); g.moveTo(0, y); g.lineTo(1.32, y); g.stroke(); } return a; };

const cog = (a, x, y, r, n, c) => { const p = []; for (let i = 0; i < n; i++) for (const [q, k] of [[-.26, .8], [-.17, 1], [.17, 1], [.26, .8]]) { const t = (i + q) / n * Math.PI * 2; p.push([x + Math.cos(t) * r * k, y + Math.sin(t) * r * k]); } a.part(p, c, { ...O, lo: .25 }); a.round(x, y, r * .3, r * .3, '#5a3a4a', O); };
const DRAW = {
  Notebook(a) { a.stroke([[.3, .35], [1, .2], [1.7, .5], [2.3, .28], [2.9, .36]], '#3f3572', .05, 0); a.curl(2.95, .36, .16, 1, '#3f3572', .045, 0); a.part([[.55, .4], [1.45, .4], [1.6, .72], [1.34, 1.06], [1.3, 1.22], [.72, 1.22], [.68, 1.06], [.42, .72]], '#4f7f9a', { ...O, lo: .3 }); a.box(.64, 1.18, .74, .16, BRASS, O); a.round(1.01, 1.33, .3, .06, '#2b1a33', O);
    a.part([[1.02, 1.34], [1.3, 1.75], [1.42, 2.35], [1.9, 2.82], [2.62, 3.05], [2.7, 2.6], [2.35, 2.05], [1.95, 1.84], [1.5, 1.72]], '#fff6df', { ...O, lo: .22 }); a.stroke([[1.02, 1.32], [1.7, 2.1], [2.5, 2.92]], '#c9763f', .05, .012); for (const [x, y] of [[1.6, 2.4], [1.95, 2.72], [2.1, 2.12]]) a.stroke([[x, y], [x + .12, y - .06], [x + .16, y - .16]], '#c9b79a', .03, 0); },
  Social(a) { a.beast('pigeon', 1.45, .5, .034, { face: 1 }); a.part([[2.2, 1.0], [3.05, 1.18], [2.94, 1.72], [2.1, 1.54]], '#fff6df', O); a.stroke([[2.12, 1.52], [2.55, 1.28], [2.93, 1.7]], '#8a6238', .03, 0); a.round(2.56, 1.32, .09, .09, '#a8403f', O); a.stroke([[.3, .42], [1.4, .3], [2.6, .44]], '#6b432a', .1); a.curl(2.62, .42, .13, 1, '#6b432a', .07); a.curl(.6, 2.2, .2, -1, '#ffce4a', .05); },
  Settings(a) { cog(a, 1.1, 1.4, .86, 10, BRASS); cog(a, 2.32, 2.14, .56, 8, '#c9763f'); cog(a, 2.34, .82, .5, 7, '#7f93a8'); a.curl(1.1, 1.24, .15, 1, '#5a3a4a', .05, 0); a.curl(3.02, 1.34, .16, 1, '#ffce4a', .05); },
};
/** The little painting at the top of a page. */
export const doodle = (k) => copy(`d${k}`, () => { const a = new Art(3.4, 3.2, 6, 110); DRAW[k](a); return a; }, 'sf-pagepic');

/** One loose page torn out of it, w by h pixels, and a ribbon to mark it with. */
export const loosePage = (w, h2) => copy(`l${w}${h2}`, () => leaf(w / 100, h2 / 100, 1), 'sf-leafpic'), marker = (i) => copy(`r${i}`, () => ribbon(CLOTH[i]), 'sf-ribbon');

/** You, the way you stand about, breathing. o: what adventure.js gives the painter. held, arms: whatever's in your hand. */
export function selfie(o, held, arms, guard) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), who = { ...folk(recipe({ ...FACTIONS.vanguard, nation: 'vanguard', ...o }), 'vanguard', o.armor), held, look: arms }, K = 5.4; if (guard) who.shield = who.guard ?? who.team; c.width = 620; c.height = 640; c.className = 'sf-selfie'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'You');
  let last = -1, seen = false; const draw = (ms = 0) => { if (seen && !c.isConnected) return; seen ||= c.isConnected; const t = ms / 1000; if (t - last > .045 || last < 0) { last = t; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 620, 640); g.setTransform(K, 0, 0, K, 280, 600); windfolk(g, who, guard && !['staff', 'bell'].includes(held) ? { ...pose('idle', t, held), ax: -.5, ay: .56, wp: -.8, bx: .8, by: .2, shield: 1 } : pose('idle', t, held), { t, plain: true, look: .2 + Math.sin(t * .7) * .3 }); } if (!CALM) requestAnimationFrame(draw); };
  draw(1000); return c;
}
/** Somebody's face, the way you drew it in the margin. */
export const faceOf = (look, name) => copy(`f${name}`, () => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 220; g.setTransform(2.5, 0, 0, 2.5, 117, 287); windfolk(g, { ...folk(recipe(look), name), tall: 1 }, { ...pose('idle', .4, null) }, { t: .5, plain: true, noShadow: true, look: .3 }); return { canvas: c }; }, 'sf-giver');
/** A picture stuck in with tape. */
export const stuck = (pic, words) => h('figure.sf-stuck', {}, h('i.sf-tape.a'), h('i.sf-tape.b'), pic, words ? h('figcaption', {}, words) : null);
/** A box you drew, and the tick you put in it. */
export const box = (done) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 30 30'); s.setAttribute('class', `sf-tick${done ? ' done' : ''}`); s.setAttribute('aria-hidden', 'true'); for (const [d, n] of [['M5 7C11 5 19 6 25 5C24 12 25 19 24 25C17 24 11 26 5 24C6 18 4 13 5 7Z', ''], ...(done ? [['M8 14C10 16 12 19 13 22C16 14 21 7 29 1', 'tick']] : [])]) { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); p.setAttribute('pathLength', 1); if (n) p.setAttribute('class', n); s.append(p); } return s; };

const svg = (cls, view, ...paths) => { const N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'); s.setAttribute('viewBox', view); s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true'); for (const [d, c] of paths) { const p = document.createElementNS(N, 'path'); p.setAttribute('d', d); if (c) p.style.stroke = c; else p.setAttribute('class', 'line'); s.append(p); } return s; };
/** A bar you drew, and coloured in with a crayon as far as it goes. part: 0 to 1. */
export function scribble(part, color) { const to = 5 + 190 * Math.max(0, Math.min(1, part)); let d = 'M5 11'; for (let x = 5, i = 0; x < to; x += 4.2, i++) d += `L${(x + (i % 3) * .5).toFixed(1)} ${i % 2 ? 16.4 - (i % 4) * .4 : 4.6 + (i % 5) * .35}`; const s = svg('sf-crayon', '0 0 200 21', [part > 0 ? d : 'M0 0', color], ['M3 4C40 2 120 4 197 2.500C198.500 8 197 13 198 18C140 19.500 60 17.500 3 19C1.500 13 3.500 9 3 4Z']); s.setAttribute('preserveAspectRatio', 'none'); return s; }
/** Counting the way you'd do it on a wall: four strokes and a line through them. After thirty you give up and write the number. */
export function tally(n) { const f = Math.min(30, n), d = []; for (let i = 0; i < f; i++) { const g = Math.floor(i / 5) * 40, k = i % 5; d.push([k === 4 ? `M${g + 1} 21L${g + 31} 6` : `M${g + 5 + k * 7 + (i % 2)} ${4 + (i * 7) % 3}L${g + 4 + k * 7} ${22 + (i * 5) % 3}`]); } const w = Math.max(1, Math.ceil(f / 5)) * 40, s = svg('sf-tally', `0 0 ${w} 27`, ...d); s.style.width = `${w * .9}px`; return s; }

/** Is there only room for one page at a time? */
const thin = matchMedia('(max-width: 760px) and (max-aspect-ratio: 1/1)');
/**
 * The whole book. tabs: { name: symbol }. page: { left, right }.
 * was: the book this one takes the place of, if it was open already. Going to another tab turns the page; the same tab stays where you had scrolled to if stay is set.
 */
export function book({ tab, tabs, name, page, notes = {}, was, stay, room, go, close }) {
  const names = Object.keys(tabs), from = was?.dataset.tab, way = Math.sign(names.indexOf(tab) - names.indexOf(from)), turn = !!was && way !== 0, wide = !thin.matches, W = Math.round(room.w), H = Math.round(room.h), pw = (W - 28) / (wide ? 200 : 100), ph = (H - 28) / 100;
  const paper = (side) => copy(`p${side}${pw}${ph}`, () => leaf(pw, ph, side), 'sf-leafpic'), side = (cls, kids) => h(`.sf-text.${cls}`, {}, kids);
  const left = page.across ? null : side('left', [h('p.sf-whose', {}, `${name}'s journal`), h('h1', {}, tab), ink('swirl'), page.left].flat()), right = side(page.across ? 'across' : 'right', h('.sf-page', { role: 'tabpanel', 'aria-label': tab }, page.across ?? page.right));
  const el = h(`.sf-book${page.across ? '.mapped' : ''}${wide ? '' : '.one'}${turn ? '.fresh.turning' : was ? '' : '.fresh.opening'}`, { style: `--w:${W}px;--h:${H}px` },
    copy(`c${W}${H}`, () => cover(W / 100, H / 100), 'sf-coverpic'),
    h('.sf-tabs', { role: 'tablist', 'aria-label': 'Pages', onkeydown: (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); go(names[(names.indexOf(tab) + d + names.length) % names.length]); } }, names.map((k, i) => btn(`sf-tab${k === tab ? '.on' : ''}`, [copy(`r${i}`, () => ribbon(CLOTH[i]), 'sf-ribbon'), glyph(tabs[k]), h('span', {}, k), notes[k] ? h('i.sf-tabnote', { title: notes[k][1] }, String(notes[k][0])) : null], () => go(k), { role: 'tab', 'aria-selected': String(k === tab), tabIndex: k === tab ? 0 : -1, title: k }))),
    wide ? null : h('.sf-bare.only', {}, paper(1)), h('.sf-spread', {}, wide ? h('.sf-bare.left', {}, paper(-1)) : null, wide ? h('.sf-bare.right', {}, paper(1)) : null, left, right), crossBtn(close));
  el.dataset.tab = tab; const old = (cls) => was?.querySelector(`.sf-text.${cls}`), rest = (n) => { if (n) n.inert = true; return n ?? null; };
  if (was && !turn && stay) { const y = ['left', 'right'].map((c) => old(c)?.scrollTop ?? 0), up = was.querySelector('.sf-spread').scrollTop; queueMicrotask(() => { if (left) { left.scrollTop = y[0]; right.scrollTop = y[1]; } el.querySelector('.sf-spread').scrollTop = up; }); }
  if (!was && !CALM) opened(el, wide, paper, pw, ph, 1);
  if (wide && !CALM && !page.across && turn) { // the page that turns: what you were reading on its front, bare paper on its back
    const f = way < 0, flap = h(`.sf-turnleaf${f ? '.back' : ''}`, { 'aria-hidden': 'true' }, h('.sf-recto', {}, paper(f ? -1 : 1), rest(old(f ? 'left' : 'right'))), h('.sf-recto.behind', {}, paper(f ? 1 : -1))), still = h(`.sf-still${f ? '.right' : '.left'}`, { 'aria-hidden': 'true' }, paper(f ? 1 : -1), rest(old(f ? 'right' : 'left')));
    el.querySelector('.sf-spread').append(still, flap); const done = () => { flap.remove(); still.remove(); el.classList.remove('turning'); }; flap.addEventListener('animationend', (e) => e.target === flap && done()); setTimeout(done, 1100);
  }
  return el;
}
/** How long the book takes to come out of the satchel and open, and to shut and go back in, in thousandths of a second. */
export const OUT = 2100, IN = 1950;
/**
 * The satchel comes down from its corner and opens, and the book rises out of it and flies to the middle; or all of that the other way round.
 * el: the book, on the screen. at: where the satchel hangs { x, y, w }, as the browser measures it. bag: the drawing of it. noise(name, after): a sound.
 */
export function fly(el, at, bag, way, noise = () => {}) {
  const on = el.parentElement, S = on.getBoundingClientRect(), k = S.width / on.offsetWidth || 1, wide = !el.classList.contains('one'); el.style.translate = wide ? '-50% -50%' : '-50% 0'; const E = el.getBoundingClientRect(), w = E.width / k, h2 = E.height / k, cw = wide ? w / 2 : w;
  const cx = (at.x - S.x) / k + at.w / k / 2, cy = (at.y - S.y) / k + at.w / k * .47, big = Math.max(104, Math.min(150, at.w / k * 2.1)), s0 = big * .6 / cw, small = h2 * s0, mx = Math.min(cx - big * .45, S.width / k - big * .62), my = Math.max(cy + big * .4, small + big * .36), bx = (E.x - S.x) / k + w / 2, by = (E.y - S.y) / k + h2 / 2;
  const total = way > 0 ? OUT : IN, T = (ms) => ms / total, side = wide ? w / 4 : 0, base = wide ? ['-50%', '-50%'] : ['-50%', '0px'];
  // where the middle of the shut book is, how big it is and how far it leans; the shut book is the right half of an open one
  const pose = (x, y, s, deg, ms, easing = 'linear', more) => { const a = deg * Math.PI / 180; return { translate: `calc(${base[0]} + ${(x - bx - side * s * Math.cos(a)).toFixed(1)}px) calc(${base[1]} + ${(y - by - side * s * Math.sin(a)).toFixed(1)}px)`, scale: `${s}`, rotate: `${deg}deg`, offset: T(ms), easing, ...more }; };
  const mouth = my - big * .16, inside = [mx, my + big * .4 - small / 2, s0], above = [mx, mouth - small * .56, s0], flat = { translate: `calc(${base[0]} + 0px) calc(${base[1]} + 0px)`, scale: '1', rotate: '0deg' }, mid = [bx, by], half = [(mx + bx) / 2, Math.min(my, by) - 6, (1 + s0) / 2.4], soft = 'cubic-bezier(.4, 0, .3, 1)';
  const layer = (cls) => { const q = h(`i.sf-satch.sf-bagfly${cls}`, { 'aria-hidden': 'true', innerHTML: bag }); q.style.cssText = `width:${big}px;height:${big * .94}px;left:${mx - big / 2}px;top:${my - big * .47}px`; return q; }, back = layer('.back'), front = layer('.front'), both = [back, front];
  on.prepend(back); on.append(front); const flap = (open, ms) => setTimeout(() => both.forEach((q) => q.classList.toggle('open', open)), ms), away = { transform: `translate(${(cx - mx).toFixed(1)}px, ${(cy - my).toFixed(1)}px) scale(${(at.w / k / big).toFixed(3)})` }, here = { transform: 'none' }, squash = [{ transform: 'scale(1.14, .86)' }, { transform: 'scale(.94, 1.09)' }], opts = { duration: total, fill: 'both' };
  let bagMoves, bookMoves; const over = (z, ms) => setTimeout(() => { el.style.zIndex = z; }, ms); el.style.zIndex = way > 0 ? 1 : 3;
  if (way > 0) {
    bagMoves = [{ ...away, offset: 0, easing: 'cubic-bezier(.3, 0, .3, 1.3)' }, { ...here, offset: T(330) }, { ...here, offset: T(420) }, { ...squash[1], offset: T(520) }, { ...here, offset: T(640) }, { ...here, opacity: 1, offset: T(1150), easing: 'ease-in' }, { ...away, opacity: 1, offset: T(1440) }, { ...away, opacity: 0, offset: T(1500) }, { ...away, opacity: 0, offset: 1 }];
    bookMoves = [pose(...inside, -5, 0, 'linear', { opacity: 0 }), pose(...inside, -5, 390, 'linear', { opacity: 0 }), pose(...inside, -5, 400, 'cubic-bezier(.2, .8, .4, 1)', { opacity: 1 }), pose(...above, 5, 760, 'linear', { opacity: 1 }), pose(above[0], above[1] - 5, s0, 3, 880, 'cubic-bezier(.5, 0, .8, .7)'), pose(...half, -9, 1110, 'cubic-bezier(.2, .5, .3, 1)'), pose(mid[0], mid[1] - 14, 1.03, -2, 1330, 'ease-in'), pose(...mid, 1, 0, 1420, soft), ...(wide ? [{ ...flat, offset: T(1950) }] : []), { ...flat, opacity: 1, offset: 1 }];
    flap(true, 250); over(3, 860); flap(false, 1000); noise('crate', 260); noise('turn', 420); noise('page', 1400);
  } else {
    bagMoves = [{ ...away, opacity: 1, offset: 0 }, { ...away, offset: T(330), easing: 'cubic-bezier(.3, 0, .3, 1.3)' }, { ...here, offset: T(650) }, { ...here, offset: T(1440) }, { ...squash[0], offset: T(1500) }, { ...squash[1], offset: T(1580) }, { ...here, offset: T(1660), easing: 'ease-in-out' }, { ...away, opacity: 1, offset: 1 }];
    bookMoves = [{ ...flat, offset: 0, easing: soft }, pose(...mid, 1, 0, 460), pose(mid[0], mid[1] + 10, 1.02, 3, 580, 'cubic-bezier(.5, 0, .8, .7)'), pose(...half, 9, 840, 'cubic-bezier(.2, .5, .3, 1)'), pose(above[0], above[1] - 6, s0, -5, 1100), pose(...above, -3, 1200, 'cubic-bezier(.5, 0, .8, .6)'), pose(...inside, 0, 1430, 'linear', { opacity: 1 }), pose(...inside, 0, 1440, 'linear', { opacity: 0 }), pose(...inside, 0, total, 'linear', { opacity: 0 })];
    flap(true, 560); over(1, 1130); flap(false, 1430); noise('page', 0); noise('turn', 560); noise('crate', 1450);
  }
  el.animate(bookMoves, opts).onfinish = (e) => { if (way > 0) { e.target.cancel(); el.style.zIndex = ''; both.forEach((q) => q.remove()); } }; both.forEach((q) => q.animate(bagMoves, opts));
}
/** The cover and two loose pages that swing over when the book opens, or back when it shuts. */
function opened(el, wide, paper, pw, ph, way) {
  const flap = (cls, face, back) => h(`.sf-swing${cls}`, {}, h('.sf-recto', {}, face), h('.sf-recto.behind', {}, back)), one = wide ? '' : '.whole';
  const all = h(`.sf-swings${one}`, { 'aria-hidden': 'true' }, flap('.p2', paper(1), paper(-1)), flap('.p1', paper(1), paper(-1)), flap('.lid', copy(`k${pw}${ph}`, () => front(pw, ph), 'sf-leafpic'), paper(-1)));
  el.append(all); if (way > 0) setTimeout(() => { all.remove(); el.classList.remove('opening'); }, OUT + 60);
}
/** A book that was open, on its way back to the satchel. */
export function shutting(el) {
  const wide = !el.classList.contains('one'), w = parseFloat(el.style.getPropertyValue('--w')), h2 = parseFloat(el.style.getPropertyValue('--h')), pw = (w - 28) / (wide ? 200 : 100), ph = (h2 - 28) / 100;
  el.classList.remove('opening', 'fresh', 'turning'); el.querySelectorAll('.sf-swings, .sf-turnleaf, .sf-still').forEach((q) => q.remove()); el.classList.add('closing'); opened(el, wide, (side) => copy(`p${side}${pw}${ph}`, () => leaf(pw, ph, side), 'sf-leafpic'), pw, ph, -1); return el;
}
/** The front of the book, for the moment before it opens. */
/** The front of the journal: our mark at the top, and nothing else. */
function front(w, h2) { const a = new Art(w, h2, 3, 130), m = w / 2 + .12; a.part([[0, .03], [w - .04, .05], [w - .03, h2 - .05], [0, h2 - .03]], COVER, { line: .07, lo: .2, hi: .1, dots: .7 }); a.box(0, .03, .3, h2 - .06, '#2c4f6b', O); for (const [d, l] of [[0, .045], [.1, .018]]) { a.g.strokeStyle = BRASS; a.g.lineWidth = l; a.g.beginPath(); a.g.roundRect(.55 + d, .3 + d, w - .85 - d * 2, h2 - .6 - d * 2, .22); a.g.stroke(); } for (const [x, y, sy] of [[w - .05, .04, 1], [w - .05, h2 - .04, -1]]) a.part([[x, y], [x - .62, y], [x - .48, y + sy * .17], [x - .17, y + sy * .48], [x, y + sy * .62]], BRASS, O); const im = mark(130), iw = (w - 1.05) * .96, ih = iw * .6; a.g.save(); a.g.translate(m, h2 - .62 - Math.max(ih, h2 * .16) / 2 - h2 * .04); a.g.scale(1, -1); a.g.drawImage(im, -iw / 2, -ih / 2, iw, ih); a.g.restore(); return a; }

/** The same book lying shut on a table, for the opening of the game: its front, what's on the back of that, and the page under it. on: what's lying across both pages once it's open. */
export function shut(...on) {
  const W = 6.4, H = 7.8, half = (side) => h(`.sf-half.${side < 0 ? 'left' : 'right'}`, {}, copy('tomecover', () => cover(W * 2, H), 'sf-coverpic'), h('.sf-halfpage', {}, copy(`tome${side}`, () => leaf(W - .14, H - .28, side), 'sf-leafpic')));
  return h('.sf-tome', {}, h('.sf-tomein', {}, half(1), h('.sf-flapcover', {}, h('.sf-recto', {}, copy('tomefront', () => front(W, H), 'sf-leafpic'), h('i.sf-strap')), h('.sf-recto.behind', {}, half(-1), h('i.sf-folded'))), h('.sf-across', {}, on)));
}
