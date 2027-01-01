// Making your character: the designer, and then choosing what you're good at. The figure itself is drawn by adventure.js.
import { CALLINGS, HARD, TREES } from './brawl.js';
import { GOODS, LOOKS } from './quest.js';
import { btn, h, ink } from './ui.js';
import { BITS, FITS, closet } from './wares.js';
import { loosePage, marker } from './book.js';
import { glyph, portrait } from './icons.js';

/** The ribbons: [title, symbol, closer?, [row title, part of the look, how to show it]...]. 'dab' is a colour. Everything else is a picture of you with it on. */
const PAGES = [
  ['Body', 'body', 0, ['Head', 'head', 'head'], ['Skin', 'skin', 'dab'], ['Height', 'tall', 'all'], ['Build', 'stout', 'all']], ['Hair', 'hair', 1, ['Style', 'cut', 'head'], ['Colour', 'hair', 'dab']], ['Eyes', 'eyes', 1, ['Shape', 'lids', 'eyes'], ['Mood', 'brow', 'eyes'], ['Colour', 'iris', 'dab']],
  ['Face', 'face', 1, ['Beard', 'beard', 'head'], ['Extras', 'extra', 'head']], ['Clothes', 'wear', 0, ['Whole outfits', 'outfit', 'all']], ['Hat', 'hat', 1, ['On your head', 'hat', 'head'], ['Round your neck', 'neck', 'body']],
];
/** The other half of Clothes. */
const MIX = [['Cut', 'wear', 'body'], ['Main colour', 'top', 'dab'], ['Second colour', 'trim', 'dab'], ['Legs', 'legs', 'dab']];
const value = (v) => (Array.isArray(v) ? v[0] : v), any = (l) => l[Math.floor(Math.random() * l.length)];
/** Somebody completely different. */
export function shuffle(look) { for (const [k, l] of Object.entries(LOOKS)) if (k !== 'extra') look[k] = value(any(l)); for (const [k] of LOOKS.extra) look[k] = Math.random() < .16; if (Math.random() < .55) look.beard = 'none'; look.outfit = Math.random() < .6 ? any(closet({})) : null; if (look.outfit) look.hat = 'own'; else if (look.chest) look.chest = null; }

const sheet = (tabs, box) => { const el = h('.sf-mksheet', {}, tabs, h('.sf-mkpaper', {}), box), fit = () => { const w = Math.round(el.clientWidth / 20) * 20, t = Math.round(el.clientHeight / 20) * 20; if (w && t && el.dataset.at !== `${w}${t}`) { el.dataset.at = `${w}${t}`; el.querySelector('.sf-mkpaper').replaceChildren(loosePage(w, t)); } }; new ResizeObserver(fit).observe(el); return el; };

/**
 * look is changed as you click. touched() is called after every change. done(name) gets a tidied name, and returns a complaint if it won't do.
 * trial(look) puts something on you while the mouse is over it, and trial(null) takes it off again. near(true) asks the camera to come up to your face.
 */
export function designer({ look, name, hats = [], fits = [], touched, spin, done, back, trial, near }) {
  let page = 0, mix = !look.outfit; const box = h('.sf-mkbox', { role: 'tabpanel' }), tabs = h('.sf-tabs.sf-mktabs', { role: 'tablist', 'aria-label': 'What to change', onkeydown: (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); open((page + d + PAGES.length) % PAGES.length, true); } } });
  /** What you'd look like with v for your k. */
  const wearing = (k, v) => (k === 'extra' ? { [v]: !look[v] } : k === 'outfit' ? { outfit: v, hat: 'own' } : ['wear', 'top', 'trim', 'legs'].includes(k) && (look.outfit || (look.chest && k !== 'legs')) ? { [k]: v, ...(look.outfit ? { outfit: null } : null), ...(k === 'legs' ? null : { chest: null }), ...(look.hat === 'own' ? { hat: 'band' } : null) } : { [k]: v });
  const resting = () => trial(PAGES[page][0] === 'Hair' ? { ...look, hat: 'bare' } : null); // nobody can see your hair under a hat
  const row = (label, k, view) => {
    const list = k === 'outfit' ? closet({ fits }).map((q) => [q, FITS[q].name, FITS[q].how]) : [...LOOKS[k].map((q) => (Array.isArray(q) ? q : [q])), ...(k === 'hat' ? hats.map((q) => [q, (GOODS[q] ?? BITS[q]).name]) : [])], dab = view === 'dab', cloth = ['wear', 'top', 'trim', 'legs'].includes(k), on = (v) => (k === 'extra' ? look[v] : look[k] === v && !(cloth && (look.outfit || (look.chest && k !== 'legs'))));
    return h(`.sf-mkrow.${k}`, {}, k === 'outfit' ? null : h('h3', {}, label), h(dab ? '.sf-mkdabs' : `.sf-mkcards.${view}`, { role: 'group', 'aria-label': label }, list.map(([v, n, how], i) => { const go = () => ({ ...look, ...wearing(k, v), ...(PAGES[page][0] === 'Hair' ? { hat: 'bare' } : null) });
      return btn(`${dab ? 'sf-dab' : 'sf-mkcard'}${on(v) ? '.on' : ''}`, dab ? '' : [portrait(k === 'extra' ? { ...look, [v]: true } : go(), view), h('span', {}, n)], () => { Object.assign(look, wearing(k, v)); open(page, false, true); box.querySelector(`.sf-mkrow.${k}`).querySelectorAll('button')[i].focus({ preventScroll: true }); touched(); },
        { 'aria-pressed': String(!!on(v)), style: dab ? `--c:${v}` : `--lean:${[-1.2, .8, -.5, 1.3, .3][i % 5]}deg`, ...(how ? { title: how } : null), ...(dab ? { 'aria-label': `${label} ${i + 1}` } : null), onpointerenter: (e) => { if (e.pointerType !== 'touch') trial(go()); }, onpointerleave: resting }); })));
  };
  const open = (n, focus, stay) => {
    const was = box.scrollTop; page = n; const [title, , close, ...rows] = PAGES[n], half = (on, label) => btn(`sf-mkhalf${mix === on ? '.on' : ''}`, label, () => { mix = on; open(n); box.querySelector('.sf-mkhalf.on').focus({ preventScroll: true }); }, { 'aria-pressed': String(mix === on) });
    tabs.replaceChildren(...PAGES.map(([t, g], i) => btn(`sf-tab${i === n ? '.on' : ''}`, [marker(i), glyph(g), h('span', {}, t)], () => open(i, true), { role: 'tab', 'aria-selected': String(i === n), tabIndex: i === n ? 0 : -1, title: t }))); box.setAttribute('aria-label', title);
    box.replaceChildren(h('h2', {}, title), title === 'Clothes' ? h('.sf-mkhalves', {}, half(false, 'Whole outfits'), half(true, 'Mix your own')) : '', ...(title === 'Clothes' && mix ? MIX : rows).map((r) => row(...r))); box.scrollTop = stay ? was : 0; if (!stay) near(!!close); resting(); if (focus) tabs.children[n].focus({ preventScroll: true });
  };
  open(0); const bad = h('p.sf-bad', { role: 'alert' }), input = h('input.sf-code.name', { maxLength: 12, placeholder: 'Ash', 'aria-label': 'Your name', autocomplete: 'off', value: name, oninput() { bad.textContent = ''; } });
  const finish = () => { const no = done(input.value.trim().replace(/\s+/g, ' ')); if (no) { bad.textContent = no; input.focus(); } else { trial(null); near(false); } }; input.onkeydown = (e) => { if (e.key === 'Enter') finish(); };
  return h('.sf-maker', {}, sheet(tabs, box), h('.sf-mkname', {}, h('i', {}), h('label', {}, h('span', {}, back ? 'Your name' : 'Who are you?'), input), bad, back ? null : h('p', {}, "Make a name up. Don't use your real full name.")),
    h('.sf-mkfoot', {}, btn('sf-mkbtn.dice', [glyph('dice'), h('span', {}, 'Surprise me')], () => { shuffle(look); open(page, false, true); touched(true); }), btn('sf-mkbtn', ink('left'), () => spin(-1), { 'aria-label': 'Turn left' }), btn('sf-mkbtn', ink('right'), () => spin(1), { 'aria-label': 'Turn right' }), btn('sf-play.done', 'Done', finish)));
}

/** The last question: how hard should people hit you? */
export function hardPicker({ now, back, done }) {
  const row = h('.sf-callings', { role: 'group', 'aria-label': 'How hard the fights are' });
  const paint = () => row.replaceChildren(...Object.entries(HARD).map(([k, q], i) => btn(`sf-calling${k === now ? '.on' : ''}`, [h('b', {}, q.name), h('em', {}, `${q.about}.`)], () => { now = k; paint(); row.children[i].focus({ preventScroll: true }); }, { 'aria-pressed': String(k === now) }))); paint();
  return h('.sf-maker.class', {}, sheet('', h('.sf-mkbox', {}, h('h2', {}, 'How hard should the fights be?'), row, h('p.sf-fine', {}, 'Nobody gets more health on a harder setting. They get quicker, ruder and better at it. You can change your mind at any time, in Settings or when you pause a fight.'))), h('.sf-mkfoot', {}, btn('sf-mkbtn.dice', [ink('left'), h('span', {}, 'Change my class')], back), btn('sf-play.done', 'Begin', () => done(now))));
}
/** The second step. chosen(key) shows the figure holding it; done(key) is the final answer. */
export function classPicker({ look, name, cls, chosen, done, back }) {
  let now = cls ?? 'seer'; const row = h('.sf-callings', { role: 'group', 'aria-label': 'What you are good at' }), pics = {};
  const paint = () => row.replaceChildren(...Object.entries(CALLINGS).map(([k, c], i) => btn(`sf-calling.pic${k === now ? '.on' : ''}`, [pics[k] ??= portrait(look, 'all', { holy: 'bell' }[c.held] ?? c.held), h('b', {}, c.name), h('em', {}, c.about), h('ul', {}, ...TREES[k].limbs.map((l) => h('li', {}, h('b', {}, l.name), ` ${l.about}`)))], () => { now = k; paint(); row.children[i].focus({ preventScroll: true }); chosen(k); }, { 'aria-pressed': String(k === now) }))); paint(); chosen(now);
  return h('.sf-maker.class', {}, sheet('', h('.sf-mkbox', {}, h('h2', {}, `What are you good at, ${name}?`), h('p.sf-fine', {}, 'This is your class. Each one can go three ways, and you do not have to choose now. You can mix them, too.'), row)), h('.sf-mkfoot', {}, btn('sf-mkbtn.dice', [ink('left'), h('span', {}, 'Change my look')], back), btn('sf-play.done', 'Next', () => done(now))));
}
