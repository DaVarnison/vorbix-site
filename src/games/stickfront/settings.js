// What players can change: every key, sound, text, camera and motion. Saved in the browser.
import * as sound from './sound.js';
import { btn, cards, h } from './ui.js';

/** Actions, what they're called, and their usual keys (KeyboardEvent.code). */
export const ACTIONS = {
  left: ['Walk left', ['KeyA', 'ArrowLeft']], right: ['Walk right', ['KeyD', 'ArrowRight']], jump: ['Jump (hold to go higher)', ['Space', 'KeyW', 'ArrowUp']],
  use: ['Talk, use, pick up', ['KeyE', 'KeyX']], bag: ['Bag', ['KeyB', 'KeyI']], map: ['World map', ['KeyM']],
  up: ['Aim up', ['KeyR']], down: ['Aim down', ['KeyF']], fire: ['Fire', ['Enter', 'NumpadEnter']], end: ['End turn', ['KeyE', 'KeyT']],
};
const GROUPS = [['left', 'right', 'jump', 'use', 'bag', 'map'], ['left', 'right', 'jump', 'up', 'down', 'fire', 'end']]; // used at the same time, so keys can't clash inside one
const KEY = 'stickfront-settings', still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const usual = () => ({ keys: Object.fromEntries(Object.entries(ACTIONS).map(([k, [, c]]) => [k, [...c]])), music: .7, effects: 1, text: 'normal', words: 'type', shake: !still, charge: 'hold', walk: 'hold', camera: 'normal', hints: true });
export const prefs = usual();
try { const old = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (old) for (const k of Object.keys(prefs)) if (typeof old[k] === typeof prefs[k]) prefs[k] = k === 'keys' ? { ...prefs.keys, ...Object.fromEntries(Object.entries(old.keys).filter(([a, c]) => ACTIONS[a] && Array.isArray(c))) } : old[k]; } catch {}
let root, tell = () => {};
const apply = () => { tell(); sound.setLevels(prefs.music, prefs.effects); root?.classList.toggle('large', prefs.text === 'large'); try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch {} };
export const startSettings = (el, changed) => { root = el; tell = changed; apply(); };

/** What a key does. fighting: in a battle, or walking around? */
export const action = (code, fighting) => GROUPS[+!!fighting].find((a) => prefs.keys[a].includes(code)) ?? null;
export const keyName = (code) => ({ Space: 'Space', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', NumpadEnter: 'Numpad Enter' }[code] ?? code.replace(/^(Key|Digit)/, '').replace(/([a-z])([A-Z])/g, '$1 $2'));
/** The first key for an action, for showing in hints. */
export const keyFor = (a) => (prefs.keys[a][0] ? keyName(prefs.keys[a][0]) : '—');

/** Walking keys can be held down, or tapped to start and stop. */
export function hold(keys, k, down) {
  if (prefs.walk === 'hold' || (k !== 'left' && k !== 'right')) return down ? keys.add(k) : keys.delete(k);
  if (down && !keys.delete(k)) { keys.delete(k === 'left' ? 'right' : 'left'); keys.add(k); }
}

export function settingsSheet(back) {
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
    h('.sf-block', {}, h('h2', {}, 'Sound'), slider('Music', 'music'), slider('Effects', 'effects')),
    h('.sf-block', {}, h('h2', {}, 'Controls'), h('p.sf-fine', {}, 'Click one, then press the new key. In a fight you can also aim and fire with the mouse.'), keys, btn('sf-small', 'Put the usual keys back', () => { prefs.keys = usual().keys; apply(); paint(); })),
    pick('Walking', 'walk', [['hold', 'Hold the key'], ['tap', 'Tap to start and stop']]), pick('Bombs and spells', 'charge', [['hold', 'Hold, then let go'], ['tap', 'Tap to start, tap to throw']]),
    pick('Text size', 'text', [['normal', 'Normal'], ['large', 'Large']]), pick('Conversations', 'words', [['type', 'Type out'], ['now', 'Show at once']]),
    pick('Camera', 'camera', [['near', 'Close'], ['normal', 'Normal'], ['far', 'Far']]), pick('Screen shake', 'shake', [[true, 'On'], [false, 'Off']]), pick('Arrow to the next goal', 'hints', [[true, 'On'], [false, 'Off']])];
}
