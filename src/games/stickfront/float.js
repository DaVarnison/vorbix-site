// The front page is a toy: sweep the mouse (or a finger) through the letters and the islands and they scatter, then drift back to where they belong.
import { WORLD_NAME } from './quest.js';
import { windy } from './mark.js';
import { h } from './ui.js';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** One moment of a thing on a spring: o.off is how far it is from home, o.go how fast it's moving. */
export function settle(o, dt, stiff, drag) {
  for (let left = Math.min(dt, .1); left > 0; left -= .016) { const q = Math.min(left, .016); for (let i = 0; i < 2; i++) { o.go[i] += (-stiff * o.off[i] - drag * o.go[i]) * q; o.off[i] += o.go[i] * q; } }
  if (Math.hypot(...o.off) < .02 && Math.hypot(...o.go) < .05) { o.off = [0, 0]; o.go = [0, 0]; return false; } return true;
}
/** The push something at c gets from a pointer going from a to b, if it comes within r. Shoves it along, and out of the way. */
export function shove(c, a, b, r, speed) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy, q = L ? Math.max(0, Math.min(1, ((c[0] - a[0]) * dx + (c[1] - a[1]) * dy) / L)) : 1, nx = c[0] - a[0] - dx * q, ny = c[1] - a[1] - dy * q, d = Math.hypot(nx, ny); if (d >= r) return null;
  const k = 1 - d / r, len = Math.sqrt(L) || 1, away = d > .5 ? [nx / d, ny / d] : [dy / len, -dx / len], v = Math.min(1400, speed); return [away[0] * k * (160 + v * .45) + dx / len * k * v * .55, away[1] * k * (160 + v * .45) + dy / len * k * v * .55];
}

const letters = [...WORLD_NAME].map(() => ({ off: [0, 0], go: [0, 0], el: null })); let running = 0;
function run(was) {
  running = requestAnimationFrame((now) => { let any = false; for (const l of letters) { if (!l.el?.isConnected) { l.off = [0, 0]; l.go = [0, 0]; continue; } any = settle(l, (now - was) / 1000, 26, 3.4) || any; l.el.style.translate = `${l.off[0].toFixed(1)}px ${l.off[1].toFixed(1)}px`; l.el.style.rotate = `${Math.max(-50, Math.min(50, l.off[0] * .22)).toFixed(1)}deg`; } if (any) run(now); else running = 0; });
}
/** The name of the world, a letter at a time. */
/** over: our mark goes above the name, not under it. */
export function looseLogo(over) { return windy(`b.sf-logo.loose${over ? '.over' : ''}`, { 'aria-label': WORLD_NAME, role: 'img' }, h('span', {}, [...WORLD_NAME].map((c, i) => (letters[i].el = h('span', { 'aria-hidden': 'true', 'data-c': c, style: `--i:${i}` }, c))))); }

/** Lets the pointer knock the letters, and the islands behind the page, about. */
export function looseParts(view, stage) {
  let last = null, when = 0;
  const sweep = (e, tap) => {
    if (!view.classList.contains('home')) { last = null; return; } const p = [e.clientX, e.clientY], t = performance.now(), a = !tap && last && t - when < 200 ? last : p, speed = tap ? 700 : Math.hypot(p[0] - a[0], p[1] - a[1]) / Math.max(8, t - when) * 1000; last = p; when = t; if (!tap && a === p) return;
    const soft = calm() ? .35 : 1; for (const l of letters) { if (!l.el?.isConnected) continue; const b = l.el.getBoundingClientRect(), f = shove([b.x + b.width / 2, b.y + b.height / 2], a, p, Math.max(34, b.height * .5), speed); if (f) { for (const i of [0, 1]) l.go[i] = Math.max(-1500, Math.min(1500, l.go[i] + f[i] * soft)); if (!running) run(performance.now()); } }
    if (e.target.closest?.('button, a, input, .sf-foot')) return; const b = view.getBoundingClientRect(); stage.chart?.knock?.([a[0] - b.left, a[1] - b.top], [p[0] - b.left, p[1] - b.top], speed, soft, stage);
  };
  view.addEventListener('pointermove', (e) => { for (const q of e.getCoalescedEvents?.().slice(-4) ?? [e]) sweep({ clientX: q.clientX, clientY: q.clientY, target: e.target }); }); view.addEventListener('pointerdown', (e) => sweep(e, true)); view.addEventListener('pointerleave', () => { last = null; });
}
