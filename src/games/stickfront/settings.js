// What players can change: every key, sound, text, camera and motion. Saved in the browser.
import * as sound from './sound.js';
import { HARD } from './brawl.js';
import { btn, cards, crossBtn, h } from './ui.js';

/** Actions, what they're called, and their usual keys (KeyboardEvent.code). */
export const ACTIONS = {
  left: ['Walk left', ['KeyA', 'ArrowLeft']], right: ['Walk right', ['KeyD', 'ArrowRight']], jump: ['Jump', ['Space', 'KeyW', 'ArrowUp']], sprint: ['Sprint (hold while you walk)', ['ShiftLeft', 'ShiftRight']], slide: ['Slide down a rope', ['KeyS', 'ArrowDown']],
  use: ['Talk, use, pick up, and grab in a fight', ['KeyE', 'KeyX']], bag: ['Bag', ['KeyB', 'KeyI']], map: ['World map', ['KeyM']], journal: ['Journal', ['KeyJ', 'Tab']],
  hit: ['Attack (left mouse button does this too)', ['Enter']], one: ['Special 1', ['Digit1']], two: ['Special 2', ['Digit2']], three: ['Special 3', ['Digit3']], four: ['Special 4', ['Digit4']], guard: ['Block (right mouse button does this too)', ['KeyR']], dodge: ['Dodge', ['KeyC']], quick: ['Use what is in your quick pocket', ['KeyF']], swap: ['Put something else in your quick pocket', ['KeyQ']],
  up: ['Quick battle: aim up', ['KeyR']], down: ['Quick battle: aim down', ['KeyF']], fire: ['Quick battle: fire', ['Enter', 'NumpadEnter']], end: ['Quick battle: end turn', ['KeyE', 'KeyT']],
};
const GROUPS = [['left', 'right', 'jump', 'sprint', 'slide', 'use', 'bag', 'map', 'journal', 'hit', 'one', 'two', 'three', 'four', 'guard', 'dodge', 'quick', 'swap'], ['left', 'right', 'jump', 'up', 'down', 'fire', 'end']]; // used at the same time, so keys can't clash inside one
const KEY = 'stickfront-settings', still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const usual = () => ({ keys: Object.fromEntries(Object.entries(ACTIONS).map(([k, [, c]]) => [k, [...c]])), music: .7, effects: 1, air: .6, text: 'normal', words: 'type', shake: !still, charge: 'hold', walk: 'hold', move: 'keys', camera: 'normal', hints: true, tips: true, hard: 'normal' });
export const prefs = usual();
try { const old = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (old) for (const k of Object.keys(prefs)) if (typeof old[k] === typeof prefs[k]) prefs[k] = k === 'keys' ? { ...prefs.keys, ...Object.fromEntries(Object.entries(old.keys).filter(([a, c]) => ACTIONS[a] && Array.isArray(c))) } : old[k];
  if (old?.keys && !old.keys.journal) prefs.keys.hit = [...new Set(['KeyF', ...prefs.keys.hit.filter((c) => c !== 'KeyJ')])]; // J used to be attack
  if (old?.keys && !old.keys.quick) { prefs.keys.hit = prefs.keys.hit.filter((c) => c !== 'KeyF'); if (!prefs.keys.hit.length) prefs.keys.hit = ['Enter']; for (const a of ['quick', 'swap']) prefs.keys[a] = prefs.keys[a].filter((c) => !GROUPS[0].some((g) => g !== a && prefs.keys[g].includes(c))); } } catch {} // so did F, and now it opens your pocket
let root, tell = () => {};
const apply = () => { tell(); sound.setLevels(prefs.music, prefs.effects, prefs.air); root?.classList.toggle('large', prefs.text === 'large'); try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch {} };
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

let last = 'Gameplay';
/** Everything you can change, in four tabs. restart: wipes the adventure. leave: goes back to the menu. offline: opens the first version of the game. home: the address of the Arcade. */
export function settingsTabs({ restart, leave, offline, home = '/arcade/' }) {
  const slider = (label, k) => h('label.sf-slide', {}, h('span', {}, label), h('input', { type: 'range', min: 0, max: 1, step: .05, value: prefs[k], oninput() { prefs[k] = Number(this.value); apply(); }, onchange() { sound.wake(); if (k === 'effects') sound.play('pickup'); } }));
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
  const mute = btn('sf-small', '', () => { sound.setMuted(!sound.isMuted()); say(); }), say = () => { mute.textContent = sound.isMuted() ? 'Turn the sound on' : 'Turn the sound off'; }; say();
  /** Asks twice before doing something you can't take back. */
  const sure = (label, ask, fn) => btn('sf-small.sf-erase', label, (e) => { const b = e.currentTarget; if (b.dataset.sure) return fn(); b.dataset.sure = 1; b.textContent = ask; setTimeout(() => { delete b.dataset.sure; b.textContent = label; }, 5000); });
  const PAGES = {
    Gameplay: () => [pick('How hard the fights are', 'hard', Object.entries(HARD).map(([k, q]) => [k, q.name])), h('p.sf-fine', {}, `${Object.values(HARD).map((q) => `${q.name}: ${q.about[0].toLowerCase()}${q.about.slice(1)}.`).join(' ')} You can also change it when you pause a fight.`),
      pick('Text size', 'text', [['normal', 'Normal'], ['large', 'Large']]), pick('Conversations', 'words', [['type', 'Type out'], ['now', 'Show at once']]), pick('Camera', 'camera', [['near', 'Close'], ['normal', 'Normal'], ['far', 'Far']]), pick('Screen shake', 'shake', [[true, 'On'], [false, 'Off']]), pick('Tips, the first time something happens', 'tips', [[true, 'On'], [false, 'Off']]), pick('Arrow to the next goal', 'hints', [[true, 'On'], [false, 'Off']]),
      offline ? h('.sf-block', {}, h('h2', {}, 'Play offline'), h('p.sf-fine', {}, 'Battles on one screen, taking turns, on your own or with somebody next to you.'), btn('sf-small', 'Play offline', offline)) : null],
    Audio: () => [h('.sf-block', {}, slider('Music', 'music'), slider('Effects', 'effects'), slider('Island sounds', 'air')), h('.sf-row', {}, mute), h('p.sf-fine', {}, 'Island sounds are the birds, wind and fires you hear while you walk about.')],
    Controls: () => [pick('Moving around', 'move', [['keys', 'With the keys'], ['mouse', 'With the mouse']]), h('p.sf-fine', {}, 'With the mouse: hold the left button and you walk to the pointer. Hold it far away to sprint, or above you to jump. A quick click attacks, or talks to whoever you click on. The keys still work too.'),
      pick('Walking and sprint keys', 'walk', [['hold', 'Hold the key'], ['tap', 'Tap to start and stop']]), h('.sf-block', {}, h('h2', {}, 'Keys'), h('p.sf-fine', {}, 'Click one, then press the new key. With a mouse, aim with the pointer, left click to attack and hold right click to block.'), keys, btn('sf-small', 'Put the usual keys back', () => { prefs.keys = usual().keys; apply(); paint(); })),
      pick('Play offline: bombs and spells', 'charge', [['hold', 'Hold, then let go'], ['tap', 'Tap to start, tap to throw']])],
    Danger: () => [restart ? h('.sf-block', {}, h('h2', {}, 'Start over'), h('p.sf-fine', {}, 'Begin again from nothing: a new character, no coins, no quests done. This can\'t be undone. Your settings stay as they are.'), sure('Start over', 'Erase everything? Click again', restart)) : null,
      h('.sf-block', {}, h('h2', {}, 'Leave'), h('p.sf-fine', {}, 'Your adventure is saved as you go.'), h('.sf-row', {}, leave ? btn('sf-small', 'Back to the main menu', leave) : null, h('a.sf-small', { href: home }, 'Back to the Arcade')))],
  };
  const row = h('.sf-subtabs', { role: 'tablist', 'aria-label': 'Settings' }), page = h('.sf-setpage', { role: 'tabpanel' });
  const turn = (k, focus) => { last = k; waiting = null; paint(); row.replaceChildren(...Object.keys(PAGES).map((n) => btn(`sf-subtab${n === 'Danger' ? '.danger' : ''}${n === k ? '.on' : ''}`, n, () => turn(n, true), { role: 'tab', 'aria-selected': String(n === k) }))); page.replaceChildren(...PAGES[k]().filter(Boolean)); page.scrollTop = 0; if (focus) row.querySelector('.on').focus({ preventScroll: true }); };
  turn(last); return h('.sf-settings', {}, row, page);
}

/** The same thing in a small window, with the world still behind it. Returns the window; it takes itself away. */
export function settingsWindow(root, o, done) {
  const foot = [o.tour && btn('sf-small', 'Show me round', () => and(o.tour)()), o.leave && btn('sf-small', 'Leave the game', () => and(o.leave)())].filter(Boolean);
  const shut = () => { removeEventListener('keydown', esc, true); veil.remove(); done?.(); }, esc = (e) => { if (!veil.isConnected) return removeEventListener('keydown', esc, true); if (e.key === 'Escape' && !veil.querySelector('.sf-key .on')) { e.preventDefault(); e.stopPropagation(); shut(); } };
  const and = (fn) => fn && (() => { shut(); fn(); }), veil = h('.sf-veil.thin', { onclick: (e) => e.target === veil && shut() }, h('.sf-window', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Settings' }, h('.sf-row.sf-head', {}, h('h1', {}, 'Settings'), crossBtn(shut)), settingsTabs({ ...o, leave: null, restart: and(o.restart), offline: and(o.offline) }), foot.length ? h('.sf-row.sf-setfoot', {}, foot) : null));
  addEventListener('keydown', esc, true); root.append(veil); veil.querySelector('.sf-subtab.on').focus({ preventScroll: true }); return veil;
}
