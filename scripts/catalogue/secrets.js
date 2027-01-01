// Secrets of Windloft: a sketchbook with everything about the game in it. The desk has a bubble for each part of it, and everything draws itself as you get to it.
import * as Notes from './notes.js';
const PAGE = 90, CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NAME = { quests: 'Quests, in order', letters: 'Letters and papers', people: 'People', faces: 'Faces', animals: 'Animals', enemies: 'Enemies', battles: 'Set fights', outfits: 'Outfits', weapons: 'Weapons', items: 'Items', skills: 'Skills', rewards: 'Rewards', places: 'Places', puzzles: 'Puzzles', recent: 'Just added', next: 'Not built yet', map: 'The map', moves: 'Screens and movement' };
const ONE = { outfits: 'Outfit', weapons: 'Weapon', items: 'Item', people: 'Person', faces: 'Face part', enemies: 'Enemy', animals: 'Animal', skills: 'Skill', places: 'Place', quests: 'Quest', rewards: 'Reward', letters: 'Letter', puzzles: 'Puzzle', moves: 'Screen' };
/** The bubbles: [address, name, what's in it, what it opens on, colour, picture, where it sits on the desk (x, y, width)]. */
const AREAS = [
  ['assets', 'All Assets', 'Everything, in one place.', ['assets'], '#f6c95a', ['weapons', 'Bog bow'], [13, 16, 19]],
  ['story', 'Story', 'The whole story in the order you play it. Open a step to read every word of it.', ['quests', 'letters'], '#e9a3b4', ['people', 'Nettie'], [34.5, 12, 17]],
  ['puzzles', 'Puzzles', 'Every puzzle, with its clue and its answer.', ['puzzles'], '#a9c46c', ['animals', 'Goat'], [54.5, 10.5, 15.5]],
  ['lore', 'Lore', 'What happened, who did it, and what nobody in the game knows yet.', ['lore'], '#b9a6e0', ['people', 'King Osric'], [73, 13, 16.5]],
  ['islands', 'Islands and Places', 'Pick an island to see everything on it.', ['map', 'places'], '#8fd8fb', ['isle', 'highcrown'], [90, 25, 18.5]],
  ['characters', 'Characters', 'Everybody you can meet, and what they are made from.', ['people', 'faces', 'animals'], '#f0b184', ['people', 'Tully'], [9.5, 45, 16.5]],
  ['fights', 'Enemies and Fights', 'Everybody you can fight, and the fights that are always there.', ['enemies', 'battles'], '#d9785c', ['enemies', 'Skeg'], [90, 55.5, 16.5]],
  ['outfits', 'Outfits', 'Everything you can wear, how you get it, and where there is room for more.', ['outfits'], '#8fc9bd', ['outfits', 'Bee keeper'], [12, 76, 18]],
  ['gear', 'Gear and Skills', 'What you carry, what you can learn, and what you win.', ['weapons', 'items', 'skills', 'rewards', 'moves'], '#f6c95a', ['weapons', 'Meat hammer'], [33, 85, 17]],
  ['play', 'How to Play', 'The whole guide.', ['play'], '#a9c46c', ['people', 'Captain Wren'], [53, 87.5, 15.5]],
  ['new', 'New and Next', 'What was added last, and what is waiting to be built.', ['recent', 'next'], '#e9a3b4', ['animals', 'Pigeon'], [71.5, 85, 16]],
  ['notes', 'Making Notes', 'How it is all made, and why.', ['notes'], '#b9a6e0', ['people', 'Prudence'], [89, 83.5, 15.5]],
];
const INTRO = { moves: 'What pops up, opens and flies about on the screen, taken from the game itself.', letters: 'Everything you can read, set by set, with where it is and when it turns up.', places: 'Every island and every room you can go in, in the order you reach them.', faces: 'Every part a face or a body can be made of, and who has it.', animals: 'Everything with a tail, a beak or a string.', items: 'Everything else you can carry.', skills: 'Everything you can learn, class by class.', rewards: 'Medals and awards.', battles: 'The fights that are always in the same place, and who is in them.', next: 'Ideas that are already hinted at in the game.' };
const TINT = { outfits: '#8fc9bd', weapons: '#f6c95a', items: '#f0b184', people: '#8fd8fb', faces: '#f0b184', enemies: '#e59a83', animals: '#a9c46c', skills: '#b9a6e0', places: '#8fd8fb', quests: '#e9a3b4', rewards: '#f6c95a', letters: '#f3e3b6', puzzles: '#a9c46c', moves: '#8fd8fb' };
const $ = (q) => document.getElementById(q), NS = 'http://www.w3.org/2000/svg';
const el = (tag, props = {}, ...kids) => { const { data, style, aria, ...rest } = props, e = Object.assign(document.createElement(tag), rest); Object.assign(e.dataset, data); for (const [k, v] of Object.entries(aria ?? {})) e.setAttribute(`aria-${k}`, v); if (style) e.style.cssText = style; e.append(...kids.flat().filter((k) => k != null && k !== '')); return e; };
const svg = (tag, props = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(props)) e.setAttribute(k, v); e.append(...kids); return e; };
let D, BOOKS = {}, view = '', shown = [], limit = PAGE, only = '', way = null, isleOnly = '', before = '';
const find = (t) => D.list.filter((e) => e.tab === t), fact = (e, k) => e.facts.find(([f]) => f === k)?.[1], goto = (k) => { location.hash = k; };
const day = (iso) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });

// ---- the pencil ----
const luck = (n) => () => (n = (n * 16807) % 2147483647) / 2147483647;
/** A line round something w by h that no ruler was used for. round: 1 is a bubble, 0 is a card. */
function edge(w, h, seed, round) {
  const R = luck(seed * 7919 + 11), j = (k) => (R() - .5) * k, P = [];
  if (round) { const n = 14, bump = Array.from({ length: 4 }, () => R() * 6.28); for (let i = 0; i < n; i++) { const a = i / n * 6.283, k = 1 + Math.sin(a * 2 + bump[0]) * .025 + Math.sin(a * 3 + bump[1]) * .022 + Math.sin(a * 5 + bump[2]) * .012; P.push([w / 2 + Math.cos(a) * w * .485 * k + j(3), h / 2 + Math.sin(a) * h * .485 * k + j(3)]); } }
  else { const r = Math.min(16, h / 3), side = (x0, y0, x1, y1) => { const l = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(l / 95)); for (let i = 0; i <= n; i++) { const q = i / n; P.push([x0 + (x1 - x0) * q + j(3.4), y0 + (y1 - y0) * q + j(3.4)]); } }; side(r, 2, w - r, 2); side(w - 2, r, w - 2, h - r); side(w - r, h - 2, r, h - 2); side(2, h - r, 2, r); }
  const n = P.length; let d = `M${P[0].map((v) => v.toFixed(1))}`; for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], e = P[(i + 2) % n], t = .17; d += `C${(b[0] + (c[0] - a[0]) * t).toFixed(1)} ${(b[1] + (c[1] - a[1]) * t).toFixed(1)} ${(c[0] - (e[0] - b[0]) * t).toFixed(1)} ${(c[1] - (e[1] - b[1]) * t).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`; }
  return d;
}
let clips = 0;
/** Draws the edge of a thing, at the size it is now. */
function outline(e) {
  const w = e.offsetWidth, h = e.offsetHeight; if (!w || (e.was === `${w} ${h}`)) return; e.was = `${w} ${h}`; const { round, tint, seed, plain } = e.pencil, d = edge(w, h, seed, round), s = svg('svg', { class: 'edge', 'aria-hidden': 'true' }), R = luck(seed + 5);
  s.append(svg('path', { class: 'fill', d, fill: plain ? 'var(--sheet)' : tint, 'fill-opacity': plain ? 1 : round ? .55 : .9 }));
  if (e.classList.contains('thing')) { const id = `c${clips++}`; s.append(svg('clipPath', { id }, svg('path', { d })), svg('g', { 'clip-path': `url(#${id})` }, svg('path', { d: `M${w - 7} 0V${h - 8}H0V${h}H${w}V0Z`, fill: '#cbb6dc', opacity: .6 }), svg('path', { d: `M${w - 34} ${h - 9}C${w - 12} ${h - 10} ${w - 8} ${h - 34} ${w - 25} ${h - 34}C${w - 38} ${h - 33} ${w - 36} ${h - 18} ${w - 26} ${h - 21}`, fill: 'none', stroke: '#e6cfa0', 'stroke-width': 5, 'stroke-linecap': 'round' }))); }
  if (tint) { const id = `c${clips++}`; let H = ''; if (plain) for (let x = -14; x < Math.min(w, 9999); x += 6 + R() * 5) H += `M${x.toFixed(0)} ${(9 + R() * 3).toFixed(0)}l${(9 + R() * 4).toFixed(0)} -${(9 + R() * 3).toFixed(0)}`; else for (let x = -h; x < w; x += 9 + R() * 6) H += `M${x.toFixed(0)} ${h}L${(x + h * .62 + R() * 14).toFixed(0)} 0`; s.append(svg('clipPath', { id }, svg('path', { d })), svg('g', { 'clip-path': `url(#${id})` }, svg('path', { class: 'hatch', d: H, stroke: tint, 'stroke-width': plain ? 5 : 4.5, opacity: plain ? .85 : .7 }))); }
  s.append(svg('path', { class: 'line', d, pathLength: 1, 'stroke-width': round ? 3.4 : 2.6 }), svg('path', { class: 'line', d: edge(w, h, seed + 3, round), pathLength: 1, 'stroke-width': 1.2, opacity: .55 }));
  e.querySelector(':scope > .edge')?.remove(); e.prepend(s);
}
const sizes = new ResizeObserver((l) => { for (const { target } of l) if (target.was && target.isConnected) { target.classList.remove('go'); outline(target); } });
let queue = 0, last = 0;
/** Nothing is drawn until you can see it, and then one after another. */
const eyes = new IntersectionObserver((l) => { const now = performance.now(); if (now - last > 160) queue = 0; last = now; for (const { target: t, isIntersecting } of l) if (isIntersecting) { eyes.unobserve(t); t.style.setProperty('--d', `${(Math.min(queue++, 16) * .07).toFixed(2)}s`); t.querySelector('.pic')?.classList.remove('wait'); t.classList.remove('wait'); if (!CALM) { t.classList.add('go'); setTimeout(() => t.classList.remove('go'), 3600); } if (t.pencil) { outline(t); sizes.observe(t); } } }, { rootMargin: '40px' });
let seeds = 1;
/** Gives something a drawn edge. tint: its crayon. round: a bubble. plain: a white card with the crayon only along the top. */
const drawn = (e, o = {}) => { e.classList.add('drawn'); e.pencil = { seed: seeds++, ...o }; eyes.observe(e); return e; };
const rule = () => { const R = luck(seeds++); let d = 'M2 6'; for (let x = 40; x <= 1200; x += 40) d += `Q${x - 20} ${3 + R() * 6} ${x} ${4 + R() * 4}`; return svg('svg', { class: 'rule', viewBox: '0 0 1200 12', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, svg('path', { d, fill: 'none', stroke: 'var(--pen)', 'stroke-width': 2.6, 'vector-effect': 'non-scaling-stroke' })); };

// ---- pictures ----
const layer = (cls, css) => el('i', { className: cls, style: css });
function pic(e) {
  if (e.shot) return el('img', { className: 'pic shot', src: e.shot, alt: `${e.name}, in the game`, loading: 'lazy' });
  if (e.isle0) return el('span', { className: `pic isle${CALM ? '' : ' wait'}`, ariaHidden: 'true' }, layer('wash', `--im:url(isle-${e.isle0}.webp)`), layer('ink', `--im:url(isle-${e.isle0}-lines.webp)`));
  if (e.icon) return drawn(el('span', { className: 'icon', ariaHidden: 'true' }, svg('svg', { viewBox: '0 0 24 24', class: 'sign' }, svg('path', { d: e.icon, 'fill-rule': 'evenodd' }))), { tint: /^#fff/i.test(e.color) ? '#8a7fb0' : e.color, round: 1, seed: e.icon.length });
  if (e.pic == null) return null; const n = Math.floor(e.pic / D.per), i = e.pic % D.per, x = i % D.cols, y = Math.floor(i / D.cols), rows = D.rows[n], at = `--sz:${D.cols * 100}% ${rows * 100}%;--at:${x / (D.cols - 1) * 100}% ${rows > 1 ? y / (rows - 1) * 100 : 0}%`;
  return el('span', { className: `pic${CALM ? '' : ' wait'}`, ariaHidden: 'true' }, layer('wash', `--im:url(pictures-${n}.webp);${at}`), layer('ink', `--im:url(lines-${n}.webp);${at}`));
}
const isleKey = (n) => Object.keys(D.isles).find((k) => D.isles[k].name === n), homeOf = (e) => (e.isle === 'Everrise' ? 'The Lost Isle' : e.isle);
const isleName = (n) => (n === 'The Lost Isle' ? 'The Lost Isle and Everrise' : n);

// ---- lists ----
const spotOf = (e) => (e.tab === 'outfits' ? [e.group, homeOf(e)].filter(Boolean).join(', ') : e.tab === 'letters' ? [e.isle, fact(e, 'Room')].filter(Boolean).join(', ') || fact(e, 'Comes out') || fact(e, 'Written') || fact(e, 'When') : e.tab === 'faces' ? ({ 'You can pick it when you make yourself': 'Yours to pick', 'Only on people in the game': 'Only on others', 'It comes with an outfit': 'With an outfit' }[fact(e, 'Who can have it')] ?? '') : e.group);
const mixed = () => ['assets', 'recent', 'search'].includes(view);
/** The same label on a string you get in the game when something goes in your bag. */
const tied = () => el('i', { className: 'tie', ariaHidden: 'true' });
const tile = (e) => drawn(el('button', { className: 'thing', type: 'button', onclick: () => goto(e.key) }, tied(), pic(e), el('small', {}, mixed() ? `${ONE[e.tab]}, ${e.group}` : spotOf(e) || e.group), el('b', {}, e.name), !e.live ? el('small', { className: 'new' }, e.later ? 'Not built yet' : 'Not on the website yet') : null, e.about ? el('span', { className: 'about' }, e.about) : null), { plain: 1, tint: TINT[e.tab] });
const small = (e) => drawn(el('button', { className: 'thing', type: 'button', onclick: () => goto(e.key) }, tied(), pic(e), el('b', {}, e.name)), { plain: 1, tint: TINT[e.tab] });
const grid = (l) => el('div', { className: `grid${l.every((e) => e.pic == null && !e.icon) ? ' wide' : ''}` }, l.map(tile));
const puzzle = (e) => drawn(el('button', { className: 'puzzle', type: 'button', onclick: () => goto(e.key) }, el('small', {}, `${e.isle}. ${e.group}`), el('h3', {}, e.name), el('p', {}, e.about), el('p', {}, el('em', {}, 'Clue: '), fact(e, 'The clue')), el('p', { className: 'answer' }, fact(e, 'The answer')), el('p', { className: 'gets' }, `You get: ${fact(e, 'You get')}`)), { plain: 1, tint: TINT.puzzles });
const cards = (l) => (l[0]?.tab === 'puzzles' && l.every((e) => e.tab === 'puzzles') ? el('div', { className: 'puzzles' }, l.map(puzzle)) : l[0] && l.every((e) => ['quests', 'letters'].includes(e.tab)) ? road(l) : grid(l));
/** One stop on the road. */
function stop(e) {
  const sub = e.group === 'Main story' ? [fact(e, 'Who'), fact(e, 'Where')].filter(Boolean).join(', ') || e.about : e.group === 'Fights' ? `Against ${fact(e, 'Against')}` : e.tab === 'letters' ? fact(e, 'Room') ?? fact(e, 'Comes out') ?? fact(e, 'Written') ?? '' : e.about;
  const end = e.group === 'Jobs' ? `For ${fact(e, 'Asked by')}. ${fact(e, 'Kind of job')}` : e.group === 'Side quests' ? fact(e, 'Finish with') ?? fact(e, 'Goal') ?? '' : fact(e, 'Your choice') ? `Your choice: ${fact(e, 'Your choice')}` : fact(e, 'You get') ? `You get: ${fact(e, 'You get')}` : fact(e, 'What to find') && e.group === 'Main story' ? `Find: ${fact(e, 'What to find')}` : fact(e, 'Fight') ? `Fight: ${fact(e, 'Fight')}` : fact(e, 'Takes you to') ? `Takes you to ${fact(e, 'Takes you to')}` : '';
  return el('li', {}, el('button', { type: 'button', onclick: () => goto(e.key) }, el('i', {}, e.no ?? ''), el('b', {}, e.name), sub ? el('small', {}, sub) : null, end ? el('span', { className: 'end' }, end) : null));
}
const road = (l) => el('ul', { className: `road${l[0].tab === 'letters' ? ' read' : { Fights: ' fight', Jobs: ' side', 'Side quests': ' side', 'Not built yet': ' later' }[l[0].group] ?? ''}` }, l.map((e) => { const li = stop(e); li.dataset.key = e.key; return li; }));
const KINDS = [['Main story', ''], ['Fights', 'Fights'], ['Side quests', 'Side quests'], ['Jobs', 'Jobs off the board'], ['Not built yet', '']];
/** The story, a chapter at a time, with everything else that happens on that island under it. */
function chapters() {
  const l = find('quests'), letters = find('letters'), out = [], used = D.chapters.map((c, i) => [c, i]).filter(([, i]) => l.some((e) => e.ch === i));
  out.push(el('div', { className: 'tags' }, Notes.adder('', 'Add to the story'))); const fresh = Notes.ideas(), loose = fresh.filter((n) => !used.some(([c]) => chapterKey(c) === n.chapter)); if (loose.length) out.push(el('ul', { className: 'road' }, loose.map(Notes.stop)));
  out.push(el('ul', { className: 'tags' }, used.map(([c, i]) => el('li', {}, drawn(el('button', { className: 'tag', type: 'button', onclick: () => $(`ch${i}`).scrollIntoView({ behavior: CALM ? 'auto' : 'smooth' }) }, `${/^\d/.test(c.no) ? `${c.no}. ` : ''}${c.name}`), { plain: 1 })))));
  for (const [c, i] of used) {
    const mine = l.filter((e) => e.ch === i), k = isleKey(c.isle), face = k ? watch(pic({ isle0: k })) : drawn(el('span', { className: 'big' }, c.no), { tint: '#b9a6e0', round: 1 }), box = el('section', { className: 'chapter', id: `ch${i}` }, el('header', {}, face, el('div', {}, el('b', {}, /^\d/.test(c.no) ? `Chapter ${c.no}` : /^S/.test(c.no) ? 'A small island' : ''), el('h2', {}, c.name), note(chapterKey(c)), c.later ? null : el('a', { className: 'jot', href: `#add-${chapterKey(c)}` }, 'Add to this chapter'), el('p', {}, [c.isle && c.isle !== c.name ? `${c.isle}.` : '', c.about, c.opens ? `Opens: ${c.opens[0].toLowerCase()}${c.opens.slice(1)}.` : ''].filter(Boolean).join(' ')))));
    for (const [g, title] of KINDS) { const some = mine.filter((e) => e.group === g); if (some.length) box.append(...(title ? [el('h3', {}, title)] : []), road(some)); }
    const puz = c.key ? find('puzzles').filter((e) => homeOf(e) === c.isle) : []; if (puz.length) box.append(el('h3', {}, 'Puzzles'), el('ul', { className: 'road side' }, puz.map((e) => el('li', { data: { key: e.key } }, el('button', { type: 'button', onclick: () => goto(e.key) }, el('i', {}, fact(e, 'Story step') ?? ''), el('b', {}, e.name), el('small', {}, e.about), el('span', { className: 'end' }, fact(e, 'The answer')))))));
    const read = c.key ? letters.filter((e) => e.isle === c.isle && fact(e, 'Room')) : []; if (read.length) box.append(el('h3', {}, 'To find and read'), road(read)); const said = letters.filter((e) => (fact(e, 'Comes out') ?? fact(e, 'Written') ?? '').startsWith(`After ${c.no}.`)); if (said.length) box.append(el('h3', {}, 'Papers and diary pages that turn up'), road(said));
    const none = c.key ? [['side quest', 'Side quests'], ['job on the board', 'Jobs'], ['fight', 'Fights']].filter(([, g]) => !mine.some((e) => e.group === g)).map(([n]) => n) : []; if (none.length) box.append(drawn(el('p', { className: 'gap' }, `Room to grow: no ${none.join(', no ')} here yet.`), { plain: 1 })); ideasIn(box, fresh.filter((n) => n.chapter === chapterKey(c))); out.push(box);
  }
  return out;
}
/** Puts your own ideas on the road, where you said they go. */
function ideasIn(box, l) {
  const main = box.querySelector('.road:not(.fight, .side, .read)'), rest = []; for (const n of l) { const li = Notes.stop(n), by = n.by && [...box.querySelectorAll('.road li')].find((e) => e.dataset.key === n.by); if (by && n.spot === 'before') by.before(li); else if (by) { let at = by; while (at.nextSibling?.classList.contains('idea')) at = at.nextSibling; at.after(li); } else if (main && n.spot === 'start') main.prepend(li); else if (main && n.spot === 'end') main.append(li); else rest.push(li); }
  if (rest.length) box.append(el('h3', {}, 'Your ideas, with no place yet'), el('ul', { className: 'road' }, rest));
}
/** Every chapter, and everything in it that something new could go next to. */
const bones = () => D.chapters.map((c, i) => ({ key: chapterKey(c), name: `${/^\d/.test(c.no) ? `${c.no}. ` : ''}${c.name}`, later: c.later, items: [...find('quests').filter((e) => e.ch === i), ...(c.key ? find('puzzles').filter((e) => homeOf(e) === c.isle) : [])].map((e) => ({ key: e.key, name: e.name, no: e.tab === 'quests' ? e.no : '', group: e.tab === 'puzzles' ? 'Puzzles' : e.group })) })).filter((c) => !c.later);
const watch = (e) => { eyes.observe(e); return e; };
/** The same list under headings: by island in play order, or by kind. */
function headed(l, how) {
  const key = (e) => (how === 'isle' ? homeOf(e) ?? 'All over' : e.group), all = [...new Set(l.map(key))]; if (how === 'isle') { const at = (k) => (D.order.indexOf(k) + 1 || 99); all.sort((a, b) => at(a) - at(b)); }
  return all.flatMap((k) => { const some = l.filter((e) => key(e) === k); return [el('h2', { className: 'bit' }, how === 'isle' ? isleName(k) : k, ' ', el('small', {}, some.length)), cards(some)]; });
}
/** A big list a page at a time. */
const paged = (l) => [cards(l.slice(0, limit)), l.length > limit ? drawn(el('button', { className: 'tag more', type: 'button', onclick: () => { const y = scrollY; limit += PAGE; draw(); scrollTo(0, y); } }, `Show ${Math.min(PAGE, l.length - limit)} more`), { tint: '#f6c95a' }) : null];
const pick = (name, now, l, go) => { const s = el('select', { className: 'sort', ariaLabel: name, onchange: () => go(s.value) }, l.map(([v, t]) => el('option', { value: v, selected: v === now }, t))); return s; };
const again = (f) => (v) => { f(v); limit = PAGE; draw(); };

// ---- the pages ----
function desk() {
  const mark = el('span', { className: `mark pic isle${CALM ? '' : ' wait'}`, ariaHidden: 'true' }, layer('wash', '--im:url(isle-mark.webp)'), layer('ink', '--im:url(isle-mark-lines.webp)'));
  const looks = (tab, name) => (tab === 'isle' ? { isle0: name } : find(tab).find((e) => e.name === name) ?? find(tab).find((e) => e.name.includes(name) && e.pic != null) ?? find(tab)[0]);
  const ways = svg('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'none', 'aria-hidden': 'true' }); const ring = [0, 1, 2, 3, 4, 6, 11, 10, 9, 8, 7, 5, 0].map((i) => AREAS[i][6]); ring.slice(1).forEach(([x, y], i) => { const [a, b] = ring[i], mx = (a + x) / 2, my = (b + y) / 2; ways.append(svg('path', { d: `M${a} ${b}Q${mx + (50 - mx) * .14} ${my + (49 - my) * .14} ${x} ${y}`, 'vector-effect': 'non-scaling-stroke' })); });
  return [el('div', { className: 'desk' }, ways, watch(el('div', { className: 'logo' }, mark, el('h1', {}, el('small', {}, 'Secrets of'), el('b', {}, 'Windloft')), el('p', {}, 'Everything about the game, in one sketchbook. It gives the whole story away.'))), AREAS.map(([k, name, , tabs, tint, [t, n], [x, y, w]]) => drawn(el('a', { className: 'bubble', href: `#${k}`, style: `left:${x}%;top:${y}%;width:${w}%` }, pic(looks(t, n)), el('b', {}, name), el('small', {}, count(k, tabs))), { tint, round: 1 })))];
}
function count(k, tabs) { const s = BOOKS[k]?.sections.length; if (s) return `${s} pages`; const n = k === 'assets' ? D.list.length : k === 'islands' ? Object.keys(D.isles).length : k === 'characters' ? find('people').length : k === 'new' ? find('quests').filter((e) => e.later).length : k === 'story' ? find('quests').filter((e) => !e.later).length : tabs.reduce((q, t) => q + find(t).length, 0); return `${n} ${{ islands: 'islands', story: 'steps and quests', characters: 'to meet', new: 'waiting to be built', puzzles: 'to solve', fights: 'to beat', outfits: 'to wear' }[k] ?? 'things'}`; }
const subs = (area) => (area[3].length < 2 ? null : el('ul', { className: 'tags' }, area[3].map((t) => el('li', {}, drawn(el('a', { className: 'tag', href: `#${t}`, aria: t === view ? { current: 'page' } : {} }, NAME[t]), t === view ? { tint: area[4] } : { plain: 1 })))));
const title = (name, about, ...rest) => [el('div', { className: 'title' }, el('h1', {}, name), about ? el('p', {}, about) : null, view === 'activity' || BOOKS[view] || $('find').value.trim() ? null : note(`page-${view}`)), rule(), ...rest];
const chapterKey = (c) => `chapter-${c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
/** A small link to the notes on a whole page or chapter. It only shows once notes can be kept. */
const note = (key) => { const n = Notes.left(key); return el('a', { className: 'jot', href: `#note-${key}` }, n ? `Notes (${n})` : 'Notes'); };
/** What a note on a page or a chapter is about. */
function topic(key) {
  const c = D.chapters.find((q) => chapterKey(q) === key), k = key.replace(/^page-/, ''), isle = k.startsWith('isle-') && D.isles[k.slice(5)], area = AREAS.find((a) => a[3].includes(k)); if (c) return { key, name: c.name, part: 'Story', bits: [['name', 'The name', c.name], ['about', 'The words', c.about], ...(c.opens ? [['opens', 'Opens', c.opens]] : [])] };
  return isle ? { key, name: isleName(isle.name), part: 'Islands and Places', bits: [] } : area ? { key, name: NAME[k] ?? area[1], part: area[1], bits: [['intro', 'The line at the top', INTRO[k] ?? area[2]]] } : null;
}
function map() {
  const all = Object.entries(D.isles).map(([n, v]) => [n, n === 'lostisle' ? { ...v, x: 61, y: 48 } : v]), X = all.map(([, v]) => v.x), Y = all.map(([, v]) => v.y), x0 = Math.min(...X), y0 = Math.min(...Y), at = (v) => [11 + (v.x - x0) / (Math.max(...X) - x0) * 78, 14 + (v.y - y0) / (Math.max(...Y) - y0) * 70], big = (k) => D.order.indexOf(D.isles[k].name) < 5, ways = svg('svg', { class: 'ways', viewBox: '0 0 100 100', preserveAspectRatio: 'none', 'aria-hidden': 'true' }), line = D.order.slice(0, 5).map(isleKey);
  line.slice(1).forEach((k, i) => { const [a, b] = at(all.find(([n]) => n === line[i])[1]), [x, y] = at(all.find(([n]) => n === k)[1]); ways.append(svg('path', { d: `M${a} ${b}Q${(a + x) / 2} ${(b + y) / 2 - 6} ${x} ${y}` })); });
  return [el('div', { className: 'map' }, ways, all.sort((a, b) => D.order.indexOf(a[1].name) - D.order.indexOf(b[1].name)).map(([k, v]) => { const [x, y] = at(v), c = D.chapters.find((q) => q.isle === v.name && q.key); return watch(el('a', { className: big(k) ? '' : 'tiny', href: `#isle-${k}`, style: `left:${x}%;top:${y}%` }, pic({ isle0: k }), el('b', {}, isleName(v.name)), el('small', {}, big(k) && c ? `Chapter ${D.chapters.filter((q) => q.isle === v.name && q.key).map((q) => q.no).join(' and ')}` : ''))); }))];
}
function island(k) {
  const v = D.isles[k], on = (t) => D.list.filter((e) => e.tab === t && homeOf(e) === v.name), about = find('places').find((e) => e.name === v.name), parts = ['puzzles', 'quests', 'people', 'enemies', 'places', 'letters', 'outfits', 'items', 'rewards'].map((t) => [t, on(t).filter((e) => e !== about)]).filter(([, l]) => l.length);
  shown = parts.flatMap(([, l]) => l); const none = ['puzzles', 'people', 'enemies', 'outfits', 'letters'].filter((t) => !on(t).length).map((t) => NAME[t].toLowerCase());
  return [el('div', { className: 'island' }, watch(pic({ isle0: k })), el('div', {}, el('h1', {}, isleName(v.name)), el('p', {}, about?.about ?? ''), note(`page-isle-${k}`), el('ul', { className: 'tags' }, parts.map(([t, l]) => el('li', {}, drawn(el('button', { className: 'tag', type: 'button', onclick: () => $(`on-${t}`).scrollIntoView({ behavior: CALM ? 'auto' : 'smooth' }) }, NAME[t], ' ', el('span', {}, l.length)), { plain: 1 })))), none.length ? drawn(el('p', { className: 'gap' }, `Room to grow: no ${none.join(', no ')} here yet.`), { plain: 1 }) : null)), rule(), parts.flatMap(([t, l]) => [el('h2', { className: 'bit', id: `on-${t}` }, NAME[t], ' ', el('small', {}, l.length)), cards(l)])];
}
/** Where outfits come from, island by island, so you can see which corners are empty. */
function rack(l) {
  const ways = ['Sold', 'Found', 'Rewards'], isles = [...D.order, 'All over'], own = l.filter((e) => e.group !== 'From the start'), at = (i, w) => own.filter((e) => (homeOf(e) ?? 'All over') === i && e.group === w);
  return [el('h2', { className: 'bit' }, 'Where they come from'), el('p', { className: 'said' }, 'Press a number to see them. A dash is an empty corner, so that is where a new one could go.'), el('div', { className: 'chart' }, el('table', {}, el('thead', {}, el('tr', {}, el('th', {}, ''), ways.map((w) => el('th', { scope: 'col' }, w)))), el('tbody', {}, isles.map((i) => el('tr', {}, el('th', { scope: 'row' }, isleName(i)), ways.map((w) => { const n = at(i, w).length; return n ? el('td', {}, el('button', { type: 'button', ariaLabel: `${n} ${w.toLowerCase()}, ${i}`, onclick: () => { only = w; isleOnly = i; draw(); $('rack').scrollIntoView(); } }, n)) : el('td', { className: 'no', ariaLabel: 'None' }, '–'); }))))))];
}
/** The lore, one page at a time, with the contents beside it. */
function read(k, leaf) {
  const l = BOOKS[k].sections, at = Math.max(0, l.findIndex((q) => q.id === leaf)), s = l[at], parts = [...new Set(l.map((q) => q.part))], text = el('article', {}, el('h2', {}, s.title)); text.insertAdjacentHTML('beforeend', s.html);
  for (const c of text.querySelectorAll('.cast')) { const all = find(c.dataset.tab), who = c.dataset.names.split(', ').map((n) => all.find((e) => e.name === n)).filter(Boolean); c.append(...who.map(small)); if (!who.length) c.remove(); }
  for (const t of text.querySelectorAll('table')) { const names = [...t.querySelectorAll('th')].map((c) => c.textContent); t.className = [...t.querySelectorAll('td')].some((c) => c.textContent.length > 200) || (names.length > 2 && innerWidth < 640) ? 'long' : ''; for (const row of t.tBodies[0].rows) [...row.cells].forEach((c, i) => { if (i) c.dataset.name = names[i]; }); }
  const step = (n, name) => drawn(el('button', { className: 'tag', type: 'button', disabled: !l[n], onclick: () => goto(`${k}-${l[n].id}`) }, name), { plain: 1 }); const steps = el('div', { className: 'steps' }, step(at - 1, 'Back a page'), step(at + 1, 'Next page')); text.append(steps); text.querySelector('h2').dataset.f = 'title';
  for (const e of text.querySelectorAll('h3, p, td, li')) { if (e.closest('.cast') || !e.textContent.trim()) continue; let box = e; if (e.tagName === 'LI' && e.querySelector('ul, ol, p')) { box = el('span'); while (e.firstChild && !['UL', 'OL', 'P'].includes(e.firstChild.nodeName)) box.append(e.firstChild); if (!box.textContent.trim()) { e.prepend(...box.childNodes); continue; } e.prepend(box); } box.dataset.f = 'words'; }
  Notes.mark(text, { key: `${k}-${s.id}`, name: s.title, part: AREAS.find((a) => a[0] === k)[1], at: steps });
  const jump = el('select', { className: 'sort', ariaLabel: 'Pages', onchange: () => goto(`${k}-${jump.value}`) }, parts.map((p) => { const g = document.createElement('optgroup'); g.label = p; g.append(...l.filter((q) => q.part === p).map((q) => el('option', { value: q.id, selected: q === s }, q.title))); return g; }));
  return [el('div', { className: 'lore' }, el('aside', {}, jump, parts.flatMap((p) => [el('h2', {}, p), ...l.filter((q) => q.part === p).map((q) => el('a', { href: `#${k}-${q.id}`, aria: q === s ? { current: 'page' } : {} }, q.title))])), drawn(text, { plain: 1 }))];
}
const WAYS = { quests: [['order', 'In story order'], ['isle', 'By island'], ['group', 'By kind']], letters: [['group', 'Set by set'], ['isle', 'By island']], people: [['isle', 'By island'], ['', 'All together']], enemies: [['group', 'By kind'], ['isle', 'By island']], places: [['isle', 'By island'], ['', 'All together']], puzzles: [['isle', 'By island'], ['group', 'By kind']], outfits: [['group', 'By how you get it'], ['isle', 'By island']], faces: [['group', 'By part'], ['', 'All together']] };
/** A section that's a list: how it's arranged, what it's cut down to, and the list. */
function list(t) {
  let l = find(t); const out = [], ways = WAYS[t] ?? [['group', 'By kind'], ['', 'All together']]; if (!ways.some(([v]) => v === way)) way = ways[0][0]; const kinds = [...new Set(l.map((e) => e.group))];
  if (t === 'outfits') out.push(...rack(l)); const cut = way !== 'order' && kinds.length > 1 ? pick('Show only', only, [['', 'Show them all'], ...kinds.map((g) => [g, `Only: ${g}`])], again((v) => { only = v; isleOnly = ''; })) : null; if (way === 'order') only = '';
  if (only) l = l.filter((e) => e.group === only); if (isleOnly) l = l.filter((e) => (homeOf(e) ?? 'All over') === isleOnly);
  out.push(el('div', { className: 'tags', id: 'rack' }, pick('Arrange', way, ways, again((v) => { way = v; })), cut, isleOnly ? drawn(el('button', { className: 'tag', type: 'button', onclick: () => { only = isleOnly = ''; draw(); } }, `${isleOnly} only. Show them all`), { tint: '#f6c95a' }) : null)); shown = l;
  if (way === 'order') out.push(...chapters()); else if (way) out.push(...headed(l, way)); else out.push(...paged(l)); return out;
}
function assets() {
  const kinds = Object.keys(ONE), l = D.list.filter((e) => !only || e.tab === only); if (!['', 'name', 'new'].includes(way)) way = ''; shown = way === 'name' ? l.slice().sort((a, b) => a.name.localeCompare(b.name)) : way === 'new' ? l.slice().sort((a, b) => (b.up ?? -1) - (a.up ?? -1)) : l;
  const chip = (k, name, n) => el('li', {}, drawn(el('button', { className: 'tag', type: 'button', ariaPressed: String(only === k), onclick: () => again(() => { only = k; })() }, name, ' ', el('span', {}, n)), only === k ? { tint: TINT[k] ?? '#f6c95a' } : { plain: 1 }));
  return [el('ul', { className: 'tags' }, chip('', 'Everything', D.list.length), kinds.map((k) => chip(k, NAME[k], find(k).length)), el('li', {}, pick('Arrange', way, [['', 'In order'], ['name', 'By name'], ['new', 'Newest first']], again((v) => { way = v; })))), ...paged(shown)];
}
function recent() { const since = D.updates.map((u, i) => (u.n ? i : -1)).filter((i) => i > 0).slice(-6)[0]; shown = D.list.filter((e) => e.up >= since).sort((a, b) => b.up - a.up); return [...new Set(shown.map((e) => e.up))].flatMap((n) => [el('h2', { className: 'bit' }, day(D.updates[n].date)), el('p', { className: 'said' }, D.updates[n].name), grid(shown.filter((e) => e.up === n))]); }
function search(q) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean), hit = (h) => words.every((w) => h.includes(w)), l = D.list.filter((e) => hit(e.hay)), pages = Object.entries(BOOKS).flatMap(([k, b]) => b.sections.filter((s) => hit(s.hay)).map((s) => [k, s])); const near = (e) => (words.every((w) => e.name.toLowerCase().includes(w)) ? 0 : 1); l.sort((a, b) => near(a) - near(b)); shown = l;
  return [...title(`“${q}”`, `${l.length} ${l.length === 1 ? 'thing' : 'things'}${pages.length ? `, and ${pages.length} ${pages.length === 1 ? 'page' : 'pages'} of writing` : ''}.`), pages.length ? el('ul', { className: 'tags' }, pages.slice(0, 14).map(([k, s]) => el('li', {}, drawn(el('a', { className: 'tag', href: `#${k}-${s.id}` }, s.title), { tint: '#b9a6e0' })))) : null, l.length ? paged(l) : pages.length ? null : el('p', { className: 'none' }, 'Nothing here says that. Try fewer words.')];
}
let leaf = '';
function draw() {
  const q = $('find').value.trim(); eyes.disconnect(); sizes.disconnect(); shown = []; if (q) { const was = view; view = 'search'; $('main').replaceChildren(...search(q).flat().filter(Boolean)); view = was; document.body.classList.remove('home'); return; }
  document.body.classList.toggle('home', view === 'home'); let out; const area = AREAS.find((a) => a[3].includes(view)), isle = view.startsWith('isle-') && view.slice(5);
  if (view === 'home') out = desk(); else if (view === 'activity') out = title('Activity', 'Every change and every comment, newest first. Nothing in the game moves until it has been worked through.', ...Notes.activity(draw)); else if (isle) out = island(isle); else { const about = INTRO[view] ?? (BOOKS[view] ? BOOKS[view].intro.replaceAll('`', '') : area[2]); out = [...title(area[1], about, subs(area)), ...(BOOKS[view] ? read(view, leaf) : view === 'assets' ? assets() : view === 'map' ? map() : view === 'recent' ? recent() : view === 'next' ? (shown = find('quests').filter((e) => e.later), [grid(shown)]) : view === 'battles' ? (shown = find('quests').filter((e) => e.group === 'Fights'), [road(shown)]) : list(view))]; }
  $('main').replaceChildren(...out.flat().filter(Boolean)); document.title = `${view === 'home' ? '' : `${isle ? isleName(D.isles[isle].name) : area?.[1] ?? 'Activity'} – `}Secrets of Windloft`;
}
/** The words of a scene, like a script. */
const script = (l) => el('div', { className: 'script' }, el('h3', {}, 'What is said'), l.map(([who, words]) => [who, el('span', { data: { f: 'said', label: who.length > 1 ? `What ${who} says` : 'What is said' } }, words)]).map(([who, t]) => (who === '*' ? el('p', { className: 'cue' }, t) : who === '?' ? el('p', { className: 'pick' }, 'If you pick: ', t) : who ? el('p', {}, el('strong', {}, who), ': ', t) : el('p', { className: 'tell' }, t))));
/** A fact that names something else in the book is a link to it. */
function linked(k, v) { if (k === 'Island') { const i = isleKey(v === 'Everrise' ? 'The Lost Isle' : v); if (i) return el('button', { type: 'button', onclick: () => goto(`isle-${i}`) }, v); } const e = ['Who', 'Room', 'Where', 'Side quest', 'Asked by', 'Finish with', 'Takes you to', 'On', 'For finishing'].includes(k) ? D.list.find((q) => q.name === v && ['people', 'places', 'quests', 'enemies'].includes(q.tab)) : k === 'Story step' ? find('quests').find((q) => q.no === v) : null; return e ? el('button', { type: 'button', onclick: () => goto(e.key) }, k === 'Story step' ? `${v}, ${e.name}` : v) : v; }
function open(e) {
  const d = $('card'), i = shown.indexOf(e), p = pic(e), u = D.updates[e.up], rows = (l, own) => el('dl', {}, l.filter(([, v]) => v).flatMap(([k, v]) => [el('dt', {}, k), el('dd', own?.includes(k) ? { data: { f: `fact: ${k}`, label: k, was: v } } : {}, linked(k, v))])), mine = e.facts.map(([k]) => k), files = [['Kind', `${ONE[e.tab]}, ${e.group}`], ['Step', e.tab === 'quests' ? e.no : ''], ['Added', u ? day(u.date) : ''], ['On the website', e.own ? '' : e.later ? 'Not built' : e.live ? 'Yes' : 'Not yet, only in the preview'], ['Name in the files', e.own ? '' : e.id]], step = (n, name) => el('button', { className: 'tag', type: 'button', disabled: !shown[n], onclick: () => location.replace(`#${shown[n].key}`) }, name);
  const box = el('div', { className: `close${p ? '' : ' plain'}${e.shot ? ' wide' : ''}` }, tied(), p, el('div', {}, el('h2', { id: 'cardname', tabIndex: -1, data: { f: 'name', label: 'The name' } }, e.name), el('p', { className: 'words', data: { f: 'about', label: 'The words' } }, e.about), rows(e.script ? e.facts : [...e.facts, ...files], mine), e.script ? script(e.script) : null, e.script ? rows(files) : null), el('div', { className: 'steps' }, ...(i < 0 ? [] : [step(i - 1, 'Back'), step(i + 1, 'Next')])), el('button', { className: 'x', type: 'button', ariaLabel: 'Close', onclick: () => d.close() }, '✕'));
  Notes.mark(box, { key: e.key, name: e.name, part: AREAS.find((a) => a[0] !== 'assets' && a[3].includes(e.tab))?.[1] ?? 'All Assets', at: box.querySelector('.steps') }); d.replaceChildren(box); if (!d.open) d.showModal(); if (p && !CALM) { p.classList.remove('wait'); p.classList.add('go'); } for (const s of box.querySelectorAll('.steps button')) drawn(s, { plain: 1 }); $('cardname').focus(); d.scrollTop = 0;
}
/** The notes on a whole page, or on a chapter, on a card of their own. */
function jot(t) {
  const d = $('card'), end = el('i', { hidden: true }), box = el('div', { className: 'close plain' }, tied(), el('div', {}, el('h2', { id: 'cardname', tabIndex: -1, ...(t.bits[0]?.[0] === 'name' ? { data: { f: 'name', label: 'The name' } } : {}) }, t.name), t.bits.filter(([f]) => f !== 'name').map(([f, label, v]) => el('p', { className: 'words', data: { f, label } }, v))), end, el('button', { className: 'x', type: 'button', ariaLabel: 'Close', onclick: () => d.close() }, '✕'));
  Notes.mark(box, { ...t, at: end }); d.replaceChildren(box); if (!d.open) d.showModal(); $('cardname').focus(); d.scrollTop = 0;
}
/** The form for something new. */
function adding(which) { const d = $('card'), box = el('div', { className: 'close plain' }, tied(), Notes.add(which, bones(), () => d.close()), el('button', { className: 'x', type: 'button', ariaLabel: 'Close', onclick: () => d.close() }, '✕')); d.replaceChildren(box); if (!d.open) d.showModal(); $('cardname').focus(); d.scrollTop = 0; }
/** Where the address says to go: a bubble, a list in it, one island, a page of the lore, or one thing. */
function route() {
  const k = decodeURIComponent(location.hash.slice(1)).replace('/', '-'), thing = D.list.find((e) => e.key === k), book = Object.keys(BOOKS).find((b) => k.startsWith(`${b}-`)), area = AREAS.find((a) => a[0] === k), d = $('card'), onStory = () => { if (view !== 'quests' || (way && way !== 'order')) { view = before = 'quests'; way = null; only = isleOnly = ''; draw(); } }; if (/^add(-|$)/.test(k)) { if (!view || view === 'home') onStory(); adding(k.slice(4)); return; } if (k.startsWith('idea-')) { if (d.open) d.close(); onStory(); before = 'quests'; history.replaceState(null, '', '#quests'); $(k)?.scrollIntoView({ block: 'center' }); return; }
  const about = k.startsWith('note-') && topic(k.slice(5)); if (about) { if (!view) { view = about.part === 'Story' ? 'quests' : k.replace(/^note-page-/, ''); before = view; draw(); } jot(about); return; }
  let to = thing ? view || (AREAS.some((a) => a[3].includes(thing.tab)) ? thing.tab : 'assets') : book ?? (area ? area[3][0] : AREAS.some((a) => a[3].includes(k)) || (k.startsWith('isle-') && D.isles[k.slice(5)]) || k === 'activity' ? k : 'home'), page = ''; if (book) { const id = k.slice(book.length + 1), l = BOOKS[book].sections; page = (l.find((s) => s.id === id) ?? l.find((s) => s.html.includes(`id="${id}"`)))?.id ?? ''; }
  if (!thing) { if (d.open) d.close(); before = k; if ($('find').value) $('find').value = ''; if (to !== view || page !== leaf || !$('main').querySelector('.title, .desk, .island')) { if (to !== view) { only = isleOnly = ''; way = null; limit = PAGE; } view = to; leaf = page; draw(); scrollTo(0, 0); } else if (!$('main').dataset.ok) draw(); return; }
  if (to !== view) { view = to; draw(); } open(thing);
}
$('card').addEventListener('close', () => { if (/^#(note-|add)/.test(location.hash) || D.list.some((e) => `#${e.key}` === location.hash)) history.replaceState(null, '', `#${before || view}`); }); $('card').addEventListener('click', (e) => { if (e.target === $('card')) $('card').close(); });
addEventListener('keydown', (e) => { if ($('card').open && !/^(TEXTAREA|SELECT)$/.test(e.target.tagName) && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) $('card').querySelectorAll('.steps button')[e.key === 'ArrowLeft' ? 0 : 1]?.click(); });
let wait; $('find').addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(() => { limit = PAGE; draw(); }, 140); });
try {
  [D, BOOKS] = await Promise.all(['data.json', 'lore.json'].map(async (f) => (await fetch(f)).json()));
  for (const e of D.list) { e.key = `${e.tab}-${e.id}`.replace(/[^a-z0-9-]/gi, '-'); e.hay = `${e.name} ${e.about} ${e.group} ${ONE[e.tab]} ${e.id} ${e.isle ?? ''} ${e.facts.map((f) => f[1]).join(' ')} ${(e.script ?? []).flat().join(' ')}`.toLowerCase(); }
  for (const l of Object.values(BOOKS).flatMap((b) => b.sections)) { l.html = l.html.replace(/href="#(\w+)\/([\w-]+)"/g, 'href="#$1-$2"'); l.hay = `${l.title} ${l.part} ${l.html.replace(/<[^>]+>/g, ' ')}`.toLowerCase(); }
  let had = '[]', here = ''; const first = Notes.start({ el, drawn, goto }, (n, how) => { document.body.classList.toggle('noted', how !== 'off' && how !== 'wait'); $('toact').hidden = how === 'off'; $('waiting').textContent = n || ''; const ideas = JSON.stringify(Notes.ideas()); if ((view === 'activity' && !$('main').querySelector('textarea:focus')) || (view === 'quests' && ideas !== had)) { const y = scrollY; draw(); scrollTo(0, y); } for (const a of document.querySelectorAll('.jot[href^="#note-"]')) { const k = Notes.left(a.hash.slice(6)); a.textContent = k ? `Notes (${k})` : 'Notes'; } had = ideas; if (how === 'on' && here !== 'on' && /^#(add|idea)-/.test(location.hash)) route(); here = how; });
  addEventListener('hashchange', route); route(); await first;
} catch (e) { $('main').replaceChildren(el('p', { className: 'none' }, 'The sketchbook would not open. Reload the page to try again.')); console.error(e); }
