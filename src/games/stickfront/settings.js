// What players can change: every key, sound, text, camera and motion. Saved in the browser.
import * as sound from './sound.js';
import { HARD } from './brawl.js';
import { btn, cards, h } from './ui.js';

/** Actions, what they're called, and their usual keys (KeyboardEvent.code). */
export const ACTIONS = {
  left: ['Walk left', ['KeyA', 'ArrowLeft']], right: ['Walk right', ['KeyD', 'ArrowRight']], jump: ['Jump (hold to go higher)', ['Space', 'KeyW', 'ArrowUp']], sprint: ['Sprint (hold while you walk)', ['ShiftLeft', 'ShiftRight']], slide: ['Slide down a rope', ['KeyS', 'ArrowDown']],
  use: ['Talk, use, pick up', ['KeyE', 'KeyX']], bag: ['Bag', ['KeyB', 'KeyI']], map: ['World map', ['KeyM']], journal: ['Journal', ['KeyJ', 'Tab']],
  hit: ['Attack (left mouse button does this too)', ['KeyF', 'Enter']], one: ['Special 1', ['Digit1']], two: ['Special 2', ['Digit2']], three: ['Special 3', ['Digit3']], four: ['Special 4', ['Digit4']], guard: ['Block (right mouse button does this too)', ['KeyR']], drink: ['Drink a health potion', ['KeyQ']], tonic: ['Drink a swift tonic', ['KeyC']],
  up: ['Quick battle: aim up', ['KeyR']], down: ['Quick battle: aim down', ['KeyF']], fire: ['Quick battle: fire', ['Enter', 'NumpadEnter']], end: ['Quick battle: end turn', ['KeyE', 'KeyT']],
};
const GROUPS = [['left', 'right', 'jump', 'sprint', 'slide', 'use', 'bag', 'map', 'journal', 'hit', 'one', 'two', 'three', 'four', 'guard', 'drink', 'tonic'], ['left', 'right', 'jump', 'up', 'down', 'fire', 'end']]; // used at the same time, so keys can't clash inside one
const KEY = 'stickfront-settings', still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const usual = () => ({ keys: Object.fromEntries(Object.entries(ACTIONS).map(([k, [, c]]) => [k, [...c]])), music: .7, effects: 1, text: 'normal', words: 'type', shake: !still, charge: 'hold', walk: 'hold', move: 'keys', camera: 'normal', hints: true, hard: 'normal' });
export const prefs = usual();
try { const old = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (old) for (const k of Object.keys(prefs)) if (typeof old[k] === typeof prefs[k]) prefs[k] = k === 'keys' ? { ...prefs.keys, ...Object.fromEntries(Object.entries(old.keys).filter(([a, c]) => ACTIONS[a] && Array.isArray(c))) } : old[k];
  if (old?.keys && !old.keys.journal) prefs.keys.hit = [...new Set(['KeyF', ...prefs.keys.hit.filter((c) => c !== 'KeyJ')])]; } catch {} // J used to be attack
let root, tell = () => {};
const apply = () => { tell(); sound.setLevels(prefs.music, prefs.effects); root?.classList.toggle('large', prefs.text === 'large'); try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch {} };
/** Change one of them from somewhere else in the game. */
export const setPref = (k, v) => { prefs[k] = v; apply(); };
export const startSettings = (el, changed) => { root = el; tell = changed; apply(); };

/** What a key does. fighting: in a battle, or walking around? */
export const action = (code, fighting) => GROUPS[+!!fighting].find((a) => prefs.keys[a].includes(code)) ?? null;
export const keyName = (code) => ({ Space: 'Space', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', NumpadEnter: 'Numpad Enter', ShiftLeft: 'Shift', ShiftRight: 'Right Shift' }[code] ?? code.replace(/^(Key|Digit)/, '').replace(/([a-z])([A-Z])/g, '$1 $2'));
/** The first key for an action, for showing in hints. */
export const keyFor = (a) => (prefs.keys[a][0] ? keyName(prefs.keys[a][0]) : '—');

/** Walking keys can be held down, or tapped to start and stop. */
export function hold(keys, k, down) {
  if (k === 'sprint' && prefs.walk === 'tap') { if (down && !keys.delete(k)) keys.add(k); return; }
  if (prefs.walk === 'hold' || (k !== 'left' && k !== 'right')) return down ? keys.add(k) : keys.delete(k);
  if (down && !keys.delete(k)) { keys.delete(k === 'left' ? 'right' : 'left'); keys.add(k); }
}

export function settingsSheet(back, restart) {
  const slider = (label, k) => h('label.sf-slide', {}, h('span', {}, label), h('input', { type: 'range', min: 0, max: 1, step: .05, value: prefs[k], oninput() { prefs[k] = Number(this.value); apply(); }, onchange() { sound.wake(); sound.play('pickup'); } }));
  const pick = (label, k, items) => h('.sf-block', {}, h('h2', {}, label), cards('.sf-choices.slim', label, items, () => prefs[k], (v) => { prefs[k] = v; apply(); }, (_, n) => h('b', {}, n)));
  const keys = h('.sf-keys'); let waiting = null;
  const paint = () => keys.replaceChildren(...Object.entries(ACTIONS).map(([a, [name]]) => h('.sf-key', {}, h('span', {}, name), btn(`sf-small${waiting === a ? '.on' : ''}`, waiting === a ? 'Press a key…' : prefs.keys[a].map(keyName).join('  or  ') || 'Not set', () => { waiting = a; paint(); }, { 'aria-label': `Change key for ${name}` }))));
  const hear = (e) => {
    if (!keys.isConnected) return removeEventListener('keydown', hear, true);
    if (!waiting) return; e.preventDefault(); e.stopPropagation();
    if (e.code !== 'Escape' && !/^(Tab|Meta|Control|Alt)/.test(e.code)) { for (const g of GROUPS) if (g.includes(waiting)) for (const a of g) prefs.keys[a] = prefs.keys[a].filter((c) => c !== e.code); prefs.keys[waiting] = [e.code]; apply(); }
    waiting = null; paint();
  };
  addEventListener('keydown', hear, true); paint();
  return [h('.sf-row', {}, btn('sf-small', 'Back', back)), h('h1', {}, 'Settings'),
    pick('How hard the fights are', 'hard', Object.entries(HARD).map(([k, q]) => [k, q.name])), h('p.sf-fine', {}, `${Object.values(HARD).map((q) => `${q.name}: ${q.about[0].toLowerCase()}${q.about.slice(1)}.`).join(' ')} You can also change it when you pause a fight.`),
    h('.sf-block', {}, h('h2', {}, 'Sound'), slider('Music', 'music'), slider('Effects', 'effects')),
    h('.sf-block', {}, h('h2', {}, 'Controls'), h('p.sf-fine', {}, 'Click one, then press the new key. With a mouse, aim with the pointer, left click to attack and hold right click to block.'), keys, btn('sf-small', 'Put the usual keys back', () => { prefs.keys = usual().keys; apply(); paint(); })),
    pick('Moving around', 'move', [['keys', 'With the keys'], ['mouse', 'With the mouse']]), h('p.sf-fine', {}, 'With the mouse: hold the left button and you walk to the pointer. Hold it far away to sprint, or above you to jump. A quick click attacks, or talks to whoever you click on. The keys still work too.'),
    pick('Walking and sprint keys', 'walk', [['hold', 'Hold the key'], ['tap', 'Tap to start and stop']]), pick('Quick battle bombs and spells', 'charge', [['hold', 'Hold, then let go'], ['tap', 'Tap to start, tap to throw']]),
    pick('Text size', 'text', [['normal', 'Normal'], ['large', 'Large']]), pick('Conversations', 'words', [['type', 'Type out'], ['now', 'Show at once']]),
    pick('Camera', 'camera', [['near', 'Close'], ['normal', 'Normal'], ['far', 'Far']]), pick('Screen shake', 'shake', [[true, 'On'], [false, 'Off']]), pick('Arrow to the next goal', 'hints', [[true, 'On'], [false, 'Off']]),
    restart ? h('.sf-block', {}, h('h2', {}, 'Your adventure'), h('p.sf-fine', {}, 'Start again from nothing: a new character, no coins, no quests done. This can\'t be undone. Your settings stay as they are.'), btn('sf-small sf-erase', 'Start over', (e) => { const b = e.currentTarget; if (b.dataset.sure) return restart(); b.dataset.sure = 1; b.textContent = 'Erase everything? Click again'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'Start over'; }, 5000); })) : null].filter(Boolean);
}
