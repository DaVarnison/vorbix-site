// Making your character: the designer, and then choosing what you're good at. The figure itself is drawn by adventure.js.
import { CALLINGS, HARD, SKILLS, starts } from './brawl.js';
import { GOODS, LOOKS } from './quest.js';
import { btn, h, ink } from './ui.js';
import { FITS, closet } from './wares.js';
import { fitArt, glyph } from './icons.js';

/** Each round button opens one of these: [title, symbol, [row title, part of the look, colours?]...] */
const PAGES = [
  ['Body', 'body', ['Skin', 'skin', 1], ['Head', 'head'], ['Height', 'tall'], ['Build', 'stout']], ['Hair', 'hair', ['Style', 'cut'], ['Colour', 'hair', 1]], ['Eyes', 'eyes', ['Shape', 'lids'], ['Colour', 'iris', 1], ['Mood', 'brow']],
  ['Face', 'face', ['Beard', 'beard'], ['Extras', 'extra']], ['Outfit', 'wear', ['Whole outfits', 'outfit'], ['Or mix your own', 'wear'], ['Main colour', 'top', 1], ['Second colour', 'trim', 1], ['Legs', 'legs', 1]], ['Hat', 'hat', ['On your head', 'hat'], ['Around your neck', 'neck']],
];
const value = (v) => (Array.isArray(v) ? v[0] : v), any = (l) => l[Math.floor(Math.random() * l.length)];
/** Somebody completely different. */
export function shuffle(look) { for (const [k, l] of Object.entries(LOOKS)) if (k !== 'extra') look[k] = value(any(l)); for (const [k] of LOOKS.extra) look[k] = Math.random() < .16; if (Math.random() < .55) look.beard = 'none'; look.outfit = Math.random() < .6 ? any(closet({})) : null; if (look.outfit) look.hat = 'own'; }

/** look is changed as you click. touched() is called after every change. done(name) gets a tidied name, and returns a complaint if it won't do. */
export function designer({ look, name, hats = [], fits = [], touched, spin, done, back }) {
  let page = 0; const box = h('.sf-makerbox'), tabs = h('.sf-makertabs', { role: 'tablist', 'aria-label': 'What to change' });
  /** Pictures of you, in each of them. */
  const outfits = (label) => {
    const row = h('.sf-fits', { role: 'group', 'aria-label': label }), paint = () => row.replaceChildren(...closet({ fits }).map((k, i) => btn(`sf-fit${look.outfit === k ? '.on' : ''}`, [fitArt(k, look), h('span', {}, FITS[k].name)], () => { look.outfit = k; look.hat = 'own'; open(page); box.querySelectorAll('.sf-fit')[i].focus({ preventScroll: true }); touched(); }, { 'aria-pressed': String(look.outfit === k), title: FITS[k].how }))); paint(); return h('.sf-makerrow', {}, h('h3', {}, label), row);
  };
  const pick = (label, k, colour) => {
    if (k === 'outfit') return outfits(label);
    const list = [...LOOKS[k], ...(k === 'hat' ? hats.map((q) => [q, GOODS[q].name]) : [])], many = k === 'extra', row = h(colour ? '.sf-dots' : '.sf-chips', { role: 'group', 'aria-label': label }), mix = ['wear', 'top', 'trim', 'legs'].includes(k), on = (v) => (many ? look[v] : look[k] === v && !(mix && look.outfit));
    const paint = () => row.replaceChildren(...list.map((q, i) => { const v = value(q); return btn(`${colour ? 'sf-dot' : 'sf-chipbtn'}${on(v) ? '.on' : ''}`, colour ? '' : q[1], () => { if (many) look[v] = !look[v]; else look[k] = v; if (mix && look.outfit) { const y = box.scrollTop; look.outfit = null; if (look.hat === 'own') look.hat = 'band'; open(page); box.scrollTop = y; return touched(); } paint(); row.children[i].focus({ preventScroll: true }); touched(); }, { style: colour ? `--c:${v}` : '', 'aria-pressed': String(!!on(v)), ...(colour ? { 'aria-label': `${label} ${i + 1}` } : {}) }); }));
    paint(); return h('.sf-makerrow', {}, h('h3', {}, label), row);
  };
  const open = (n, focus) => { page = n; tabs.replaceChildren(...PAGES.map(([t, g], i) => btn(`sf-round${i === n ? '.on' : ''}`, [glyph(g), h('span', {}, t)], () => open(i, true), { role: 'tab', 'aria-selected': String(i === n) }))); const [title, , ...rows] = PAGES[n]; box.replaceChildren(h('h2', {}, title), ...rows.map((r) => pick(...r))); box.scrollTop = 0; if (focus) tabs.children[n].focus({ preventScroll: true }); };
  open(0); const bad = h('p.sf-bad', { role: 'alert' }), input = h('input.sf-code.name', { maxLength: 12, placeholder: 'Ash', 'aria-label': 'Your name', autocomplete: 'off', value: name, oninput() { bad.textContent = ''; } });
  const finish = () => { const no = done(input.value.trim().replace(/\s+/g, ' ')); if (no) { bad.textContent = no; input.focus(); } }; input.onkeydown = (e) => { if (e.key === 'Enter') finish(); };
  return h('.sf-maker', {}, h('.sf-makerleft', {}, tabs, box), h('.sf-makername', {}, h('label', {}, h('span', {}, back ? 'Your name' : 'Who are you?'), input), bad, back ? null : h('p.sf-makerfine', {}, "Make a name up. Don't use your real full name.")),
    h('.sf-makerfoot', {}, btn('sf-round.wide', [glyph('dice'), h('span', {}, 'Change all')], () => { shuffle(look); open(page); touched(true); }), btn('sf-round', ink('left'), () => spin(-1), { 'aria-label': 'Turn left' }), btn('sf-round', ink('right'), () => spin(1), { 'aria-label': 'Turn right' }), btn('sf-play.done', 'Done', finish)));
}

/** The second step. chosen(key) shows the figure holding it; done(key) is the final answer. */
/** The last question: how hard should people hit you? */
export function hardPicker({ now, back, done }) {
  const row = h('.sf-callings', { role: 'group', 'aria-label': 'How hard the fights are' });
  const paint = () => row.replaceChildren(...Object.entries(HARD).map(([k, q], i) => btn(`sf-calling${k === now ? '.on' : ''}`, [h('b', {}, q.name), h('em', {}, `${q.about}.`)], () => { now = k; paint(); row.children[i].focus({ preventScroll: true }); }, { 'aria-pressed': String(k === now) }))); paint();
  return h('.sf-maker.class', {}, h('.sf-makerleft', {}, h('.sf-makerbox', {}, h('h2', {}, 'How hard should the fights be?'), row, h('p.sf-fine', {}, 'Nobody gets more health on a harder setting. They get quicker, ruder and better at it. You can change your mind at any time, in Settings or when you pause a fight.'))), h('.sf-makerfoot', {}, btn('sf-round.wide', [ink('left'), h('span', {}, 'Change my class')], back), btn('sf-play.done', 'Begin', () => done(now))));
}
export function classPicker({ name, cls, chosen, done, back }) {
  let now = cls ?? 'warrior'; const row = h('.sf-callings', { role: 'group', 'aria-label': 'What you are good at' });
  const paint = () => row.replaceChildren(...Object.entries(CALLINGS).map(([k, c], i) => btn(`sf-calling${k === now ? '.on' : ''}`, [h('b', {}, c.name), h('em', {}, c.about), h('span', {}, starts(k).map((q) => SKILLS[q].name).join(', '))], () => { now = k; paint(); row.children[i].focus({ preventScroll: true }); chosen(k); }, { 'aria-pressed': String(k === now) }))); paint(); chosen(now);
  return h('.sf-maker.class', {}, h('.sf-makerleft', {}, h('.sf-makerbox', {}, h('h2', {}, `What are you good at, ${name}?`), h('p.sf-fine', {}, 'This is your class. You start with the attack, and earn the specials as you go. You can learn more, and swap them.'), row)), h('.sf-makerfoot', {}, btn('sf-round.wide', [ink('left'), h('span', {}, 'Change my look')], back), btn('sf-play.done', 'Next', () => done(now))));
}
