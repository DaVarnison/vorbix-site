// The map: a sheet rolled up with a ribbon round it. It comes out of your satchel, the ribbon slips off, and it opens. You can drag it about and look closer.
import { glyph } from './icons.js';
import { again } from './satchel.js';
import { btn, crossBtn, h } from './ui.js';
import { Art } from './world/paint.js';

const WOOD = '#9a5b34', BRASS = '#d9a441', PAPER = '#f1e0b6', RED = '#b8403c', O = { line: .04, dots: 0 };
/** One end of the roll, standing up: a stick with a knob at each end, and what's left of the paper wound round it. */
const rod = (high) => again(`rod${high}`, () => { const H2 = high / 100, a = new Art(.62, H2, 5, 120), m = .31; for (const [y, s] of [[.02, 1], [H2 - .02, -1]]) { a.part([[m - .09, y + s * .1], [m + .09, y + s * .1], [m + .09, y + s * .44], [m - .09, y + s * .44]], WOOD, O); a.round(m, y + s * .13, .15, .12, BRASS, O); } a.part([[.1, .34], [.52, .33], [.53, H2 * .5], [.52, H2 - .34], [.1, H2 - .33], [.09, H2 * .5]], PAPER, { line: .06, lo: .3, hi: .14, dots: .7 }); a.g.strokeStyle = 'rgba(122, 74, 52, .5)'; a.g.lineWidth = .02; for (const x of [.21, .4]) { a.g.beginPath(); a.g.moveTo(x, .42); a.g.quadraticCurveTo(x + .02, H2 / 2, x, H2 - .42); a.g.stroke(); } return a.canvas; });
/** The ribbon, tied in a bow. */
const bow = () => again('mapbow', () => { const a = new Art(1.5, 1.2, 3, 120), Q = { line: .05, lo: .22, hi: .1 }; a.part([[.66, .5], [.5, .06], [.66, .14], [.78, .04], [.8, .5]], RED, Q); a.part([[.76, .5], [.9, .02], [1, .14], [1.14, .1], [.9, .5]], RED, Q); a.part([[.42, .46], [1.1, .46], [1.1, .72], [.42, .72]], RED, Q); a.part([[.74, .6], [.34, .96], [.12, .86], [.14, .5], [.36, .42]], RED, Q); a.part([[.76, .6], [1.16, .96], [1.38, .86], [1.36, .5], [1.14, .42]], RED, Q); a.round(.75, .6, .13, .13, RED, Q); return a.canvas; });
/** The little one that hangs in the menu. */
export const OUT = 1900, IN = 1500;

/**
 * room: { w, h } in pixels. page: what's drawn on it. ratio: how wide the page is for its height, when it should be wider than what you can see.
 * tools: more buttons, [[symbol, label, what it does]]. hint: what's written along the bottom. start: where to look first { x, y, z }, x and y in percent.
 * moved(z): called when you look closer or further away. past(way): called if you go on past the end of that.
 */
export function roll({ room, page, ratio, title, tools = [], hint, start, past, close }) {
  const W = Math.round(room.w), H = Math.round(room.h), iw = W - 50, ih = H - 46, pane = h('.sf-pane', {}, page), field = h('.sf-field', { tabIndex: 0, role: 'group', 'aria-label': `${title}. Drag to move it, or use the arrow keys. Plus and minus look closer` }, pane); let pw = iw, ph = ih; if (ratio) { ph = ih; pw = Math.max(iw, ih * ratio); if (pw > iw * 9) { pw = iw * 9; ph = pw / ratio; } }
  pane.style.width = `${pw}px`; pane.style.height = `${ph}px`; const MOST = 3.4, LEAST = ratio ? Math.min(1, Math.max(.6, iw / pw)) : 1; let z = 1, x = 0, y = 0, pushed = 0;
  const fit = () => { const w = pw * z, t = ph * z; x = w <= iw ? (iw - w) / 2 : Math.min(0, Math.max(iw - w, x)); y = t <= ih ? (ih - t) / 2 : Math.min(0, Math.max(ih - t, y)); pane.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${z.toFixed(3)})`; pane.style.setProperty('--z', z); };
  /** Looks closer, or further away, keeping the spot at (cx, cy) where it is. */
  const zoom = (k, cx = iw / 2, cy = ih / 2) => { const was = z; z = Math.max(LEAST, Math.min(MOST, z * k)); if (z === was) { pushed += k > 1 ? 1 : -1; if (Math.abs(pushed) > 3) { const way = Math.sign(pushed); pushed = 0; past?.(way, [(cx - x) / z / pw * 100, (cy - y) / z / ph * 100]); } return; } pushed = 0; x = cx - (cx - x) * z / was; y = cy - (cy - y) * z / was; fit(); };
  const slide = (dx, dy) => { x += dx; y += dy; fit(); }, look = (px, py, k = z, soft = true) => { z = Math.max(LEAST, Math.min(MOST, k)); x = iw / 2 - px / 100 * pw * z; y = ih / 2 - py / 100 * ph * z; pane.classList.toggle('soft', soft); fit(); if (soft) setTimeout(() => pane.classList.remove('soft'), 450); };
  // a finger or the mouse. A drag mustn't press what it started on
  const down = new Map(); let far = 0, gap = 0; const spot = (e) => { const b = field.getBoundingClientRect(), k = b.width / iw || 1; return [(e.clientX - b.x) / k, (e.clientY - b.y) / k]; };
  field.addEventListener('pointerdown', (e) => { if (e.button) return; down.set(e.pointerId, spot(e)); far = down.size > 1 ? 99 : 0; gap = 0; });
  const move = (e) => { if (!field.isConnected) return off(); const was = down.get(e.pointerId); if (!was) return; const at = spot(e); down.set(e.pointerId, at); if (down.size > 1) { const [a, b] = [...down.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom(d / gap, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); gap = d; return; } far += Math.hypot(at[0] - was[0], at[1] - was[1]); if (far > 6) { field.classList.add('held'); slide(at[0] - was[0], at[1] - was[1]); } }, up = (e) => { down.delete(e.pointerId); gap = 0; field.classList.remove('held'); }, off = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
  addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); field.addEventListener('click', (e) => { if (far > 6) { e.stopPropagation(); e.preventDefault(); far = 0; } }, true); field.addEventListener('dragstart', (e) => e.preventDefault());
  field.addEventListener('wheel', (e) => { e.preventDefault(); const [cx, cy] = spot(e); zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) / 260), cx, cy); }, { passive: false });
  field.addEventListener('keydown', (e) => { const d = { ArrowLeft: [70, 0], ArrowRight: [-70, 0], ArrowUp: [0, 70], ArrowDown: [0, -70] }[e.key]; if (d) slide(...d); else if (['+', '='].includes(e.key)) zoom(1.3); else if (e.key === '-') zoom(1 / 1.3); else return; e.preventDefault(); e.stopPropagation(); }); // the tab key still goes from island to island
  field.addEventListener('focusin', (e) => { const b = e.target; if (b === field || !b.matches(':focus-visible') || !b.style.left) return; look(parseFloat(b.style.left), parseFloat(b.style.top)); });
  const el = h('.sf-scroll', { role: 'dialog', 'aria-label': title, style: `--w:${W}px;--h:${H}px` }, h('.sf-scrollin', {}, field, h('i.sf-crease.a'), h('i.sf-crease.b')), h('i.sf-rod.l', {}, rod(H)), h('i.sf-rod.r', {}, rod(H)), h('i.sf-mapbow', {}, bow()),
    h('.sf-maptools', {}, btn('sf-mapbtn', [h('b', {}, '+')], () => zoom(1.35), { 'aria-label': 'Look closer', title: 'Look closer' }), btn('sf-mapbtn', [h('b', {}, '\u2212')], () => zoom(1 / 1.35), { 'aria-label': 'Further away', title: 'Further away' }), tools.map(([icon, label, fn]) => btn('sf-mapbtn.word', [glyph(icon), h('span', {}, label)], fn))), hint ? h('p.sf-mapinfo', { 'aria-live': 'polite' }, hint) : null, crossBtn(close));
  if (start) look(start.x, start.y, start.z ?? 1, false); else fit(); return { el, look, zoom };
}
/**
 * Out of the satchel and open (way 1), or rolled up and back in (way -1). at: where the satchel hangs { x, y, w }, as the browser measures it. bag: the drawing of it.
 */
export function carry(el, at, bag, way, noise = () => {}) {
  const on = el.parentElement, S = on.getBoundingClientRect(), k = S.width / on.offsetWidth || 1, E = el.getBoundingClientRect(), w = el.offsetWidth, H2 = el.offsetHeight, total = way > 0 ? OUT : IN, big = Math.max(104, Math.min(150, at.w / k * 2.1)), cx = (at.x - S.x) / k + at.w / k / 2, cy = (at.y - S.y) / k + at.w / k * .47, bx = (E.x + E.width / 2 - S.x) / k, by = (E.y + E.height / 2 - S.y) / k, s0 = big * .8 / H2, mx = Math.min(cx - big * .45, S.width / k - big * .62), my = Math.max(cy + big * .4, big * .95);
  const layer = (cls) => { const q = h(`i.sf-satch.sf-bagfly${cls}`, { 'aria-hidden': 'true', innerHTML: bag }); q.style.cssText = `width:${big}px;height:${big * .94}px;left:${mx - big / 2}px;top:${my - big * .47}px`; return q; }, back = layer('.back'), front = layer('.front'), both = [back, front]; on.prepend(back); on.append(front);
  const T = (ms) => (way > 0 ? ms : OUT - ms) / OUT, set = (ms, o, easing = 'linear') => ({ ...o, offset: T(ms), easing }), line = (list) => (way > 0 ? list : [...list].reverse().map((f, i, all) => ({ ...f, easing: all[i + 1]?.easing ?? 'linear' }))), opts = { duration: total, fill: 'both' };
  const pose = (x, y, s, deg) => ({ translate: `calc(-50% + ${(x - bx).toFixed(1)}px) calc(-50% + ${(y - by).toFixed(1)}px)`, scale: `${s}`, rotate: `${deg}deg` }), inside = pose(mx, my + big * .05, s0, 8), above = pose(mx, my - big * .75, s0, -6), flat = pose(bx, by, 1, 0), soft = 'cubic-bezier(.45, 0, .25, 1)';
  const away = { transform: `translate(${(cx - mx).toFixed(1)}px, ${(cy - my).toFixed(1)}px) scale(${(at.w / k / big).toFixed(3)})` }, here = { transform: 'none' };
  const gone = (fn) => { let n = false; return () => { if (!n) { n = true; fn(); } }; }, end = gone(() => { both.forEach((q) => q.remove()); if (way > 0) { el.getAnimations({ subtree: true }).forEach((q) => q.effect?.target?.closest?.('.sf-scroll') === el && q.cancel()); el.style.zIndex = ''; el.classList.remove('rolled'); } });
  el.style.zIndex = 1; el.classList.add('rolled'); setTimeout(() => { el.style.zIndex = way > 0 ? 3 : 1; }, way > 0 ? 640 : total - 640 * total / OUT);
  el.animate(line([set(0, { ...inside, opacity: 0 }), set(330, { ...inside, opacity: 0 }), set(340, { ...inside, opacity: 1 }, 'cubic-bezier(.2, .8, .4, 1)'), set(640, { ...above, opacity: 1 }, soft), set(1060, { ...flat, opacity: 1 }), set(OUT, { ...flat, opacity: 1 })]), opts).onfinish = end; setTimeout(end, total + 300);
  // one number moves the sticks and the edge of the paper, so they can't drift apart
  const shut = `${w / 2 - 40}px`, A = 1240, Z = OUT - 20; el.animate(line([set(0, { '--shut': shut }), set(A, { '--shut': shut }, soft), set(Z, { '--shut': '0px' }), set(OUT, { '--shut': '0px' })]), opts);
  el.querySelector('.sf-mapbow').animate(line([set(0, { transform: 'none', opacity: 1 }), set(1040, { transform: 'none', opacity: 1 }, 'ease-in'), set(1120, { transform: 'scale(1.15)', opacity: 1 }, 'ease-in'), set(1420, { transform: 'translateY(150px) rotate(40deg)', opacity: 0 }), set(OUT, { transform: 'translateY(150px) rotate(40deg)', opacity: 0 })]), opts);
  for (const q of el.querySelectorAll('.sf-maptools, .sf-mapinfo, .sf-mark.cross')) q.animate(line([set(0, { opacity: 0 }), set(Z - 120, { opacity: 0 }), set(OUT, { opacity: 1 })]), opts);
  both.forEach((q) => q.animate(line([set(0, { ...away, opacity: 1 }, 'cubic-bezier(.3, 0, .3, 1.3)'), set(300, { ...here, opacity: 1 }), set(760, { ...here, opacity: 1 }, 'ease-in'), set(1010, { ...away, opacity: 1 }), set(1060, { ...away, opacity: way > 0 ? 0 : 1 }), set(OUT, { ...away, opacity: way > 0 ? 0 : 1 })]), opts));
  const flap = (open, ms) => setTimeout(() => both.forEach((q) => q.classList.toggle('open', open)), way > 0 ? ms : Math.max(0, (OUT - ms) * total / OUT)); flap(way > 0, 220); flap(way < 0, 740);
  if (way > 0) { noise('crate', 230); noise('turn', 380); noise('page', 1260); } else { noise('page', 0); noise('turn', 560); noise('crate', 1180); }
}
