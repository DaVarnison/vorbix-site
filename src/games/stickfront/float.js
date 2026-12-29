// The front page is a toy: push the letters and the islands around with the mouse (or a finger). The buttons stay where they are.
import { h } from './ui.js';
import { WORLD_NAME } from './quest.js';
const letters = [...WORLD_NAME].map(() => [0, 0]); // they stay where you put them until you load the page again

/** The name of the world, a letter at a time. */
export function looseLogo() {
  return h('b.sf-logo.loose', { 'aria-label': WORLD_NAME }, [...WORLD_NAME].map((c, i) => { let from = null; const put = (e) => { e.style.setProperty('--x', `${letters[i][0]}px`); e.style.setProperty('--y', `${letters[i][1]}px`); }, el = h('span', { 'aria-hidden': 'true', style: `--i:${i}`,
    onpointerdown(e) { if (e.button) return; e.preventDefault(); from = [e.clientX - letters[i][0], e.clientY - letters[i][1]]; try { this.setPointerCapture(e.pointerId); } catch {} this.classList.add('held'); },
    onpointermove(e) { if (!from) return; const b = document.getElementById('stickfront').getBoundingClientRect(); letters[i] = [Math.max(b.left + 10, Math.min(b.right - 10, e.clientX)) - from[0], Math.max(b.top + 10, Math.min(b.bottom - 10, e.clientY)) - from[1]]; put(this); }, onpointerup() { from = null; this.classList.remove('held'); }, onpointercancel() { from = null; this.classList.remove('held'); } }, c); put(el); return el; }));
}
/** Lets the islands behind the page be dragged. */
export function looseIslands(view, stage) {
  let held = null; const at = (e) => { const b = view.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }, up = () => { stage.chart?.let(held); held = null; view.classList.remove('grab'); };
  view.onpointerdown = (e) => { if (e.button || !view.classList.contains('home') || e.target.closest('button, a, .loose, .sf-foot')) return; held = stage.chart?.grab(at(e), stage) ?? null; if (held) { e.preventDefault(); view.classList.add('grab'); try { view.setPointerCapture(e.pointerId); } catch {} } };
  view.onpointermove = (e) => { if (!view.classList.contains('home')) return; if (held) stage.chart.drag(held, at(e), stage); else if (e.pointerType === 'mouse') view.classList.toggle('near', e.target === view && !!stage.chart?.grab(at(e), stage, true)); }; view.onpointerup = view.onpointercancel = up;
}
