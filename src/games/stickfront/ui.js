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

const NS = 'http://www.w3.org/2000/svg';
/** Our own small marks, drawn as if by a brush in the wind: each stroke starts fat, ends thin, and most of them curl. */
const MARKS = {
  cross: ['0 0 40 40', ['M7 5C13 8 17 13 21 17C25 12 29 8 35 6C31 13 27 17 25 21C28 25 31 29 32 35C26 33 23 29 20 25C16 30 11 34 5 34C9 29 13 25 16 21C12 17 9 12 7 5Z']],
  back: ['0 0 40 40', ['M3 21C9 17 14 12 17 5C19 9 19 12 17 16C24 14 31 15 35 20C38 25 36 32 30 34C27 35 23 33 24 30C27 31 30 29 30 26C29 22 23 22 17 24C20 28 20 31 19 35C14 29 9 24 3 21Z']],
  on: ['0 0 40 40', ['M37 21C31 17 26 12 23 5C21 9 21 12 23 16C16 14 9 15 5 20C2 25 4 32 10 34C13 35 17 33 16 30C13 31 10 29 10 26C11 22 17 22 23 24C20 28 20 31 21 35C26 29 31 24 37 21Z']],
  left: ['0 0 40 40', ['M3 20C11 15 17 10 21 3C22 8 22 12 20 16C26 15 32 16 38 13C36 18 36 22 38 27C32 24 26 25 20 24C22 28 22 32 21 37C17 30 11 25 3 20Z']],
  right: ['0 0 40 40', ['M37 20C29 15 23 10 19 3C18 8 18 12 20 16C14 15 8 16 2 13C4 18 4 22 2 27C8 24 14 25 20 24C18 28 18 32 19 37C23 30 29 25 37 20Z']],
  swirl: ['0 0 200 30', ['M4 17C40 6 70 26 104 15C128 7 150 6 158 14C163 20 156 26 150 23C146 20 150 16 153 18C151 12 134 14 112 20C74 30 42 12 4 17Z', 'M168 14C176 9 188 9 196 13C188 13 178 14 170 18Z']],
  isle: ['0 0 160 150', ['M22 74C44 66 112 64 138 73C133 90 121 98 112 101C106 118 92 128 82 144C76 128 60 119 53 104C40 100 27 90 22 74ZM33 79C40 90 51 95 59 98C65 111 75 118 82 130C89 118 101 111 106 97C117 93 125 87 129 79C104 73 58 73 33 79Z', 'M56 70C58 52 52 44 66 34C70 26 78 18 83 6C88 18 95 26 98 35C111 44 106 53 108 70L101 70C101 55 104 48 93 41L83 38L72 41C61 48 64 55 63 70Z', 'M76 70C75 55 90 55 89 70Z', 'M4 112C16 104 30 108 36 116C40 124 30 130 26 124C24 120 28 118 30 120C27 112 14 110 4 112Z', 'M156 50C146 41 131 44 126 52C122 60 131 66 136 60C138 56 134 54 132 56C135 49 146 47 156 50Z']],
};
export const ink = (k) => { const [box, ds] = MARKS[k], v = document.createElementNS(NS, 'svg'); v.setAttribute('viewBox', box); v.setAttribute('aria-hidden', 'true'); v.setAttribute('class', `sf-ink ${k}`); for (const d of ds) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('fill-rule', 'evenodd'); v.append(p); } return v; };
/** The two buttons every page shares: a cross to close it, and an arrow to go back. */
const mark = (k, label, fn) => h(`button.sf-mark.${k}`, { type: 'button', title: label, 'aria-label': label, onclick: (e) => { sound.wake(); sound.play('shut'); fn(e); } }, ink(k));
export const crossBtn = (fn, label = 'Close') => mark('cross', label, fn);
export const backBtn = (fn, label = 'Back') => mark('back', label, fn);
