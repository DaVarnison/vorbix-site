// Shows a new player round. A drawn ring goes round the real thing on the screen, an arrow points at it, and a note says what it is.
// In the world it shows the keys themselves, and they go down when you press them.
import { glyph } from './icons.js';
import { btn, h } from './ui.js';

const N = 'http://www.w3.org/2000/svg', svg = (cls) => { const v = document.createElementNS(N, 'svg'); v.setAttribute('class', cls); v.setAttribute('aria-hidden', 'true'); return v; };
/** Anything on the screen with a size. A list of places to look: the first one that's there is used. */
const seen = (host, on) => { for (const q of [on].flat()) { const e = typeof q === 'function' ? q() : host.querySelector(q); if (e?.offsetWidth) return e; } return null; };
/** A picture of a key. 'mouseleft' and 'mouseright' are pictures of a mouse. */
export const keycap = (k, id = '') => h(`kbd.sf-cap${/^mouse/.test(k) ? '.mouse' : k.length > 2 ? '.wide' : ''}`, { 'data-k': id }, /^mouse/.test(k) ? [glyph(k), h('span', {}, k === 'mouseleft' ? 'Left click' : 'Right click')] : k);

/** host: the game's own box, so the ring lines up with whatever is in it. */
export function createGuide(host) {
  let run = null;
  const el = h('.sf-guide', { hidden: true }), art = svg('sf-ring'), walls = [0, 1, 2, 3, 4].map(() => h('i.sf-gwall')), hole = h('i.sf-hole'), note = h('.sf-note', { role: 'dialog', 'aria-live': 'polite' }); el.append(hole, ...walls, art, note);
  const stop = () => { if (!run) return; run = null; el.hidden = true; el.remove(); };
  /** Two loose loops, the way you'd circle something in a book. They follow the shape of what's inside. */
  const loops = (x, y, w, t) => { const out = []; for (const [k, a0, wob] of [[1, -2.5, .03], [1.035, -2.2, -.03]]) { let d = ''; for (let i = 0; i <= 40; i++) { const a = a0 + i / 40 * 6.62, c = Math.cos(a), s = Math.sin(a), p = 2.7, r = 1 + Math.sin(a * 2 + k * 9) * wob; d += `${i ? 'L' : 'M'}${(x + Math.sign(c) * Math.abs(c) ** (2 / p) * w / 2 * k * r).toFixed(1)} ${(y + Math.sign(s) * Math.abs(s) ** (2 / p) * t / 2 * k * r).toFixed(1)}`; } out.push(d); } return out; };
  const paint = () => {
    const S = run.steps[run.i]; note.className = 'sf-note'; note.replaceChildren(h('i.sf-tape.a'), h('h2', {}, S.title), h('p', {}, S.text), S.keys?.length ? h('.sf-caps', {}, S.keys.map((k) => keycap(k))) : '', h('.sf-noterow', {}, h('span.sf-count', {}, run.steps.length > 1 ? `${run.i + 1} of ${run.steps.length}` : ''), run.steps.length > 1 ? btn('sf-small.sf-quit', 'Skip', () => finish(true)) : '', S.until ? '' : btn('sf-next', run.i + 1 < run.steps.length ? 'Next' : 'Got it', next))); run.key = ''; run.lost = 0; S.start?.(); if (!S.until) note.querySelector('.sf-next').focus({ preventScroll: true });
  };
  const finish = (skipped) => { const { done } = run; stop(); done?.(skipped); };
  const next = () => { if (!run) return; if (++run.i >= run.steps.length) return finish(false); paint(); place(); };
  /** Puts the ring where the thing is now. The note goes wherever there's the most room, and never on top of it. */
  function place() {
    const S = run.steps[run.i], B = host.getBoundingClientRect(), t = S.on ? seen(host, S.on) : null, W = B.width, H = B.height, small = H < 481; note.classList.toggle('small', small); if (S.on && !t) { if (++run.lost > 20) next(); return; } run.lost = 0;
    const r = t?.getBoundingClientRect(), pad = small ? 7 : 11, x = r ? r.left - B.left - pad : W / 2, y = r ? r.top - B.top - pad : H * .4, w = r ? r.width + pad * 2 : 0, q = r ? r.height + pad * 2 : 0, nw = note.offsetWidth, nh = note.offsetHeight, key = [x, y, w, q, nw, nh, W, H].map(Math.round).join(); if (key === run.key) return; run.key = key;
    if (!r) { art.replaceChildren(); hole.style.cssText = 'left:-20px;top:-20px;width:0;height:0'; note.style.translate = `${(W - nw) / 2}px ${(H - nh) / 2}px`; [[0, 0, W, H]].forEach(([a, b, c, d]) => { walls[0].style.cssText = `left:${a}px;top:${b}px;width:${c}px;height:${d}px`; }); for (const e of walls.slice(1)) e.style.cssText = 'display:none'; return; }
    hole.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${q}px`; [[0, 0, W, y], [0, y + q, W, H - y - q], [0, y, x, q], [x + w, y, W - x - w, q], S.until ? [0, 0, 0, 0] : [x, y, w, q]].forEach(([a, b, c, d], i) => { walls[i].style.cssText = `left:${a}px;top:${b}px;width:${Math.max(0, c)}px;height:${Math.max(0, d)}px`; });
    const cx = x + w / 2, cy = y + q / 2, gap = small ? 34 : 62, room = { down: H - y - q, up: y, right: W - x - w, left: x }, fits = { down: nh + gap + 8, up: nh + gap + 8, right: nw + gap + 8, left: nw + gap + 8 }, side = [S.side, 'down', 'up', 'right', 'left'].find((k) => k && room[k] >= fits[k] - (k === S.side ? gap - 24 : 0)) ?? Object.keys(room).sort((a, b) => room[b] - fits[b] - room[a] + fits[a])[0], flat = side === 'left' || side === 'right', lim = (v, n, m) => Math.max(10, Math.min(m - n - 10, v));
    const nx = flat ? lim(side === 'right' ? x + w + gap : x - gap - nw, nw, W) : lim(cx - nw / 2 + (cx < W / 2 ? 70 : -70), nw, W), ny = flat ? lim(cy - nh / 2, nh, H) : lim(side === 'down' ? y + q + gap : y - gap - nh, nh, H); note.style.translate = `${nx}px ${ny}px`;
    // the arrow: out of the note, with a bend in it, up to the ring
    const from = flat ? [side === 'right' ? nx + 2 : nx + nw - 2, lim(cy + 26, 0, H)] : [Math.max(nx + 34, Math.min(nx + nw - 34, cx + (cx < W / 2 ? 58 : -58))), side === 'down' ? ny + 2 : ny + nh - 2], to = flat ? [side === 'right' ? x + w + 9 : x - 9, cy] : [Math.max(x + 14, Math.min(x + w - 14, from[0])) * .4 + cx * .6, side === 'down' ? y + q + 9 : y - 9], bend = flat ? [(from[0] + to[0]) / 2, Math.max(from[1], to[1]) + 14] : [to[0] + (from[0] > to[0] ? -10 : 10), (from[1] + to[1]) / 2 + (side === 'down' ? 10 : -10)], a = Math.atan2(to[1] - bend[1], to[0] - bend[0]), tip = (d) => `${(to[0] - Math.cos(a + d) * 17).toFixed(1)} ${(to[1] - Math.sin(a + d) * 17).toFixed(1)}`, arrow = `M${from} Q${bend} ${to} M${tip(.55)} L${to} L${tip(-.55)}`;
    art.setAttribute('viewBox', `0 0 ${W} ${H}`); art.style.cssText = `width:${W}px;height:${H}px`; art.replaceChildren(...[...loops(cx, cy, w, q), arrow].flatMap((d, i) => ['ink', 'gold'].map((c) => { const p = document.createElementNS(N, 'path'); p.setAttribute('d', d); p.setAttribute('class', `${c} l${i}`); p.setAttribute('pathLength', '1'); return p; })));
  }
  return {
    get on() { return !!run; }, stop,
    /** steps: { on: selector, title, text, keys, until() , start() }. With until, you have to do it: the way on is to press the real thing. */
    run(steps, done) { run = { steps, done, i: 0, key: '', lost: 0 }; el.hidden = false; host.append(el); paint(); place(); },
    /** A key was pressed. Says whether the guide wanted it. */
    press(k) { if (!run) return false; if (k === 'skip') { finish(true); return true; } if (k === 'next' && !run.steps[run.i].until) { next(); return true; } return false; },
    want: () => run?.steps[run.i].wants ?? null,
    frame() { if (!run) return; const S = run.steps[run.i]; if (S.until?.()) return next(); place(); },
  };
}

/** The keys to press, over your head. set([[id, key], ...], words), and it draws them. down(id) says if one is held. */
export function createKeys() {
  const caps = h('.sf-caps'), words = h('span'), el = h('.sf-gkeys', { hidden: true, 'aria-hidden': 'true' }, caps, words); let was = '';
  return { el, set(list, text = '') { const k = JSON.stringify([list, text]); if (k === was) return; was = k; caps.replaceChildren(...list.map(([id, key]) => (id === '+' ? h('i', {}, key) : keycap(key, id)))); caps.hidden = !list.length; words.textContent = text; }, down(id, on) { for (const c of caps.children) if (c.dataset?.k === id) c.classList.toggle('down', on); } };
}
