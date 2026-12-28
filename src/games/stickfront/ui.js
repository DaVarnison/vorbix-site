// Small helpers for building the menus.
import * as sound from './sound.js';

/** h('button.big', { onclick }, 'text', child) */
export function h(sel, props = {}, ...kids) {
  const [tag, ...cls] = sel.split('.'), el = document.createElement(tag || 'div');
  if (cls.length) el.className = cls.join(' ');
  for (const [k, v] of Object.entries(props)) { if (k.startsWith('on') || k in el) el[k] = v; else el.setAttribute(k, v); }
  el.append(...kids.flat().filter((c) => c != null && c !== false));
  return el;
}
export const btn = (sel, label, onclick, props = {}) => h(`button.${sel}`, { type: 'button', ...props, onclick: (e) => { sound.wake(); sound.play('click'); onclick(e); } }, label);
/** A row of cards where one is picked. row.paint() redraws it. */
export function cards(sel, label, items, get, set, draw) {
  const row = h(sel, { role: 'group', 'aria-label': label });
  row.paint = () => row.replaceChildren(...items.map(([k, ...rest]) => btn(`sf-choice${get() === k ? '.on' : ''}`, draw(k, ...rest), () => { set(k); row.paint(); row.querySelector('.on')?.focus({ preventScroll: true }); }, { 'aria-pressed': String(get() === k) })));
  row.paint(); return row;
}
