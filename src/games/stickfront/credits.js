// The Credits page: everything the game is built from, who made it, and where the ideas came from.
// Licences in full are in public/arcade/stickfront/CREDITS.md. Change both together. The CC BY music needs its credit to stay here.
import { HARD, SKILLS } from './brawl.js';
import { GOALS } from './goals.js';
import { windy } from './mark.js';
import { JOBS, WORLD, WORLD_NAME } from './quest.js';
import { ROOMS } from './rooms.js';
import * as sound from './sound.js';
import { makers } from './intro.js';
import { backBtn, btn, h, ink } from './ui.js';
import { ARMS, BITS, FITS } from './wares.js';

const CCBY = 'CC BY 4.0', TANNER = ['Tanner Helland', 'https://github.com/tannerhelland/free-music'];
/** [file, name, who, where it's from, licence, where you hear it] */
export const TUNES = [
  ['story', 'Hidden Tears', ...TANNER, CCBY, 'The front page, and the quieter moments'], ['credits', 'Familiar Roads', ...TANNER, CCBY, 'Here. It plays while the credits roll'], ['home', 'Home', ...TANNER, CCBY, 'Indoors, and other quiet places'],
  ['bridge', 'Remember', ...TANNER, CCBY, 'The big moments of the story'], ['sail', 'Wild Waters', ...TANNER, CCBY, 'Sailing'], ['crown', 'Crossroads', ...TANNER, CCBY, 'Highcrown'],
  ['roots', 'The Forest Awakes', ...TANNER, CCBY, 'Rootholm'], ['desert', 'King of the Desert', ...TANNER, CCBY, 'Sandspire'], ['north', 'March of the Zargansk', ...TANNER, CCBY, 'Emberfell'],
  ['lost', 'Lost Islands', ...TANNER, CCBY, 'The Lost Isle'], ['neon', 'Syntheticity', ...TANNER, CCBY, 'Somewhere you have to find'], ['sneak', 'Surreptitious', ...TANNER, CCBY, 'Small islands, and creeping about'],
  ['penny', 'Honky-Tonk Villain', ...TANNER, CCBY, 'A very small shop'], ['deep', 'Ominosity', ...TANNER, CCBY, 'When the ground shakes'], ['battle', 'Battle Theme A', 'cynicmusic', 'https://opengameart.org/content/battle-theme-a', 'CC0', 'Fights'],
  ['battle4', 'Assault on Mist Castle', ...TANNER, CCBY, 'Fights'], ['battle5', 'Now or Never', ...TANNER, CCBY, 'Fights'], ['battle2', 'Reign of Anarchy', ...TANNER, CCBY, 'The bigger fights'],
  ['battle3', 'Defiance', ...TANNER, CCBY, 'The bigger fights'], ['boss', 'Retribution', ...TANNER, CCBY, 'Bosses'], ['boss2', 'Dark Knight', ...TANNER, CCBY, 'Bosses'],
];
/** [heading, a line about it, [[name, what it did, link]]] */
export const PARTS = [
  ['Pictures', 'The islands, people, ships and buildings are drawn by the game itself while you play, from shapes and rules.', [
    ['Windcut', 'is what we call our art style: cut-out shapes, inked by hand and left out in the wind. Every island, person, creature, cloud, button and sign is drawn in it.', null],
    ['The two curls', 'in our logo are one of cloud and one of sky, dancing round each other. They are on your journal as well, in gold.', null],
    ['Chapter badges', 'are drawn one by one, each with something from the place it opens.', null],
    ['Windfolk', 'is what we call the way our people look: round, warm, and a bit blown about. We designed them ourselves. One body fits every face, haircut and outfit, and their mouths follow the words.', null],
    ['Your map', 'is a page drawn in crayon and taped into your journal. It is made from the same paintings as the islands.', null],
    ['CraftPix', 'made the free boss characters that gave us the first idea for big heads.', 'https://craftpix.net'],
    ['Grenze Gotisch', 'by Omnibus-Type is the fancy lettering (SIL Open Font License).', 'https://github.com/Omnibus-Type/Grenze-Gotisch'], ['Alegreya Sans', 'by Juan Pablo del Peral is the lettering you read (SIL Open Font License).', 'https://github.com/huertatipografica/Alegreya-Sans'],
    ['Patrick Hand', 'by Patrick Wagesreiter is your handwriting, on the map (SIL Open Font License).', 'https://fonts.google.com/specimen/Patrick+Hand']]],
  ['Sounds', 'Most of the sound effects are CC0, which means they were given away for anybody to use. A few were made with AI, or with code.', [
    ['Kenney', 'made most of them: thumps, clicks, coins, footsteps, the menu sounds, and little tunes for winning and losing.', 'https://kenney.nl'], ['OpenGameArt', 'is where people shared the shots, throws, swings, spells and bells, and the birds, wind and fires you hear on the islands.', 'https://opengameart.org'],
    ['ElevenLabs', 'is the AI that made three sounds for us: the start of a chapter, the big iron wheel, and the air that carries you up.', 'https://elevenlabs.io'], ['Our own bells', 'were made with code.', null]]],
  ['Movement', 'When somebody runs, jumps or throws, a real person did it first.', [
    ['CMU Graphics Lab', 'recorded people moving and lets everybody use it. The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. Bruce Hahne converted the files.', 'http://mocap.cs.cmu.edu']]],
  ['Tools', 'The game runs in your browser, with nothing to install.', [['Three.js', 'draws the world (MIT).', 'https://threejs.org'], ['Astro', 'builds the site (MIT).', 'https://astro.build']]],
  ['Where the ideas came from', 'Games and places we love, or learned something from. We took ideas and nothing else: no art, words or code. None of them made this game or have anything to do with it.', [
    ['Poptropica', 'is where we drew a lot of our inspiration for exploring, collecting and solving puzzles. What we had pictured for this game kept reminding us of a game we love. So we looked into its designs and the way it was set up, and then made our own, reinvented in our own way. If it feels familiar, it is supposed to. The guides at the Poptropica Help Blog helped us see how it all fitted together.', 'https://poptropi.ca'],
    ['Castle Crashers', 'gave us a lot of our ideas for fighting: up close, with combos, and bosses with a big long health bar. It is also where the idea for spells and using items in a fight came from.', null],
    ['Territory War', 'is what we had in mind when we started. After a few changes we had a vision, so we scrapped the idea and changed course. This is where we ended up.', null],
    ['Other games', 'got us thinking as well. We grew up playing a lot of them, and bits of that are everywhere in here.', null],
    ['Cartoons', 'taught us how to make people move: get ready, hold it, go, and settle.', null],
    ['Floating islands', 'in films and anime are why the sea is made of cloud: Laputa in Castle in the Sky, Skypiea in One Piece, and the numbered islands in the sky of Plunderer.', null],
    ['Watabou', 'makes free town generators. We looked at how their towns grow around a gate and a market before planning ours.', 'https://watabou.github.io']]],
  ['What we learned about fights', 'People who make games write down what works. These ideas shaped ours.', [
    ['Taking turns', 'Only a few enemies go for you at once, and the rest wait.', 'https://www.strayspark.studio/blog/attack-token-system-ue5-group-combat-that-feels-fair'], ['Fair warning', 'Every attack shows itself first, so getting hit is something you could have stopped.', 'https://gamedeveloper.com/design/enemy-attacks-and-telegraphing'],
    ['Harder, not longer', `${Object.values(HARD).map((q) => q.name).join(', ').replace(/, (?=[^,]*$)/, ' and ')} change how enemies behave, and never how much health they have.`, 'https://aztez.com/blog/2011/01/24/difficulty-in-beat-em-ups/']]],
];
/** Counted from the game, so it's never out of date. */
export const counts = () => { const W = Object.values(WORLD); return [[W.length, 'islands to walk around'], [new Set(W.flatMap((w) => w.people.map((p) => p.name))).size, 'people with something to say'], [Object.keys(ROOMS).length, 'places to go inside'], [W.reduce((n, w) => n + Object.keys(w.fights).length, 0) + Object.values(JOBS).filter((j) => j.fight).length, 'fights'], [Object.keys(SKILLS).length, 'attacks and skills'], [Object.keys(FITS).length, 'outfits'], [Object.keys(BITS).length, 'hats, shields, chest and back pieces'], [Object.keys(ARMS).length, 'weapons'], [Object.keys(GOALS).length, 'awards']]; };

/** The whole page, over the islands. It scrolls by itself, slowly, and waits whenever you take over. */
export function credits({ back, assets, calm }) {
  const link = (name, href) => (href ? h('a', { href, rel: 'noopener', target: '_blank' }, name) : h('b', {}, name));
  const tunes = h('ul.sf-notes'); let on = null; sound.music('credits');
  const paint = (focus) => { tunes.replaceChildren(...TUNES.map(([k, name, by, href, licence, where]) => h('li.sf-tune', {}, h('span', {}, h('b', {}, name), ' by ', link(by, href), ` (${licence})`, h('small', {}, where)), btn(`sf-small${on === k ? '.on' : ''}`, on === k ? 'Stop' : 'Listen', () => { on = on === k ? null : k; sound.music(on ?? 'credits'); paint(k); }, { 'aria-label': `${on === k ? 'Stop' : 'Listen to'} ${name}` })))); if (focus) tunes.children[TUNES.findIndex((t) => t[0] === focus)].querySelector('button').focus({ preventScroll: true }); }; paint();
  const [vorbix, varnison, claude] = makers(assets), part = (name, ...kids) => h('.sf-made', {}, h('h2', {}, name), ...kids);
  const roll = h('.sf-credroll', { tabIndex: 0, role: 'region', 'aria-label': 'Credits' }, h('.sf-credin', {}, windy('h1.sf-credname', {}, h('span', { 'data-c': WORLD_NAME }, WORLD_NAME)), h('p.sf-credby', {}, 'A game by'), vorbix, varnison, claude,
    part('Who did what', h('h3', {}, 'People'), h('p', {}, 'The story, the quests and the world were all human ideas, slowly built into something more. Every idea for how things look and work came from people, and so did every change to the artwork.'),
      h('h3', {}, 'AI'), h('p', {}, 'The parts of the game were built with AI: the code, the artwork, a few of the sounds, and putting the story into words. AI also filled some of the gaps in the story and the puzzles.'),
      h('h3', {}, 'What happens to the gaps'), h('p', {}, 'People will slowly replace them with stories and puzzles of their own.')),
    part('Where the game is now', h('p', {}, `${WORLD_NAME} can be played today, and it is not finished. The main story runs across four big islands, with small ones in between, and it stops at the end of what has been written so far. Every island has been drawn again in our own style, and every class has a new skill tree. Days turn to night, the weather changes, and people keep their own hours. New islands, new story and new things to wear and swing keep being added.`),
      h('ul.sf-counts', { 'aria-label': 'What is in the game so far' }, counts().map(([n, what]) => h('li', {}, h('b', {}, String(n)), what)))),
    ...PARTS.filter((p) => p[0].startsWith('Where')).concat(PARTS.filter((p) => !p[0].startsWith('Where'))).map(([name, about, list]) => part(name, h('p.sf-fine', {}, about), h('ul.sf-notes', {}, list.map(([n, what, href]) => h('li', {}, link(n, href), `${/^[A-Z]/.test(what) ? '. ' : ' '}${what}`))))),
    part('Music', h('p.sf-fine', {}, 'Shortened and made smaller so that it loads quickly.'), tunes), h('p.sf-credend', {}, 'Thank you for playing.', ink('swirl'))));
  let y = 0, was = 0, rest = 0; const wait = (ms) => { rest = performance.now() + ms; };
  const step = (t) => { if (!roll.isConnected) return was ? undefined : requestAnimationFrame(step); const dt = Math.min(.1, (t - (was || t)) / 1000); was = t; if (t < rest || roll.contains(document.activeElement) && document.activeElement !== roll) y = roll.scrollTop; else { y += dt * 34; roll.scrollTop = y; } requestAnimationFrame(step); };
  if (!calm) { wait(1800); requestAnimationFrame(step); } for (const e of ['wheel', 'pointerdown', 'touchmove', 'keydown']) roll.addEventListener(e, () => wait(3500), { passive: true });
  return [backBtn(() => { sound.music('story'); back(); }), roll];
}
