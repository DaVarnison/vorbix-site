// The "Made with" page: everything the game is built from, who made it, and where the ideas came from.
// Licences in full are in public/arcade/stickfront/CREDITS.md. Change both together. The CC BY music needs its credit to stay here.
import { HARD, SKILLS } from './brawl.js';
import { GOALS } from './goals.js';
import { JOBS, WORLD, WORLD_NAME } from './quest.js';
import { ROOMS } from './rooms.js';
import * as sound from './sound.js';
import { btn, h } from './ui.js';

const CCBY = 'CC BY 4.0', TANNER = ['Tanner Helland', 'https://github.com/tannerhelland/free-music'];
/** [file, name, who, where it's from, licence, where you hear it] */
export const TUNES = [
  ['story', 'Hidden Tears', ...TANNER, CCBY, 'The front page, and the quieter moments'], ['home', 'Home', ...TANNER, CCBY, 'Mirrormere, and other quiet places'], ['bridge', 'Remember', ...TANNER, CCBY, 'Sailing, Liberty Quay and Emberfell'],
  ['battle', 'Battle Theme A', 'cynicmusic', 'https://opengameart.org/content/battle-theme-a', 'CC0', 'Fights'], ['battle2', 'Reign of Anarchy', ...TANNER, CCBY, 'The bigger fights'],
];
/** [heading, a line about it, [[name, what it did, link]]] */
export const PARTS = [
  ['Pictures', 'The islands, people, ships and buildings are drawn by the game itself while you play, from shapes and rules. These helped.', [
    ['CraftPix', 'made the doors, windows, fences, bushes and market things painted into the towns, from the Medieval Field Work and Bush packs. Their boss characters also gave us the idea for big heads and short legs. Ours are our own.', 'https://craftpix.net'],
    ['Grenze Gotisch', 'by Omnibus-Type is the fancy lettering (SIL Open Font License).', 'https://github.com/Omnibus-Type/Grenze-Gotisch'], ['Alegreya Sans', 'by Juan Pablo del Peral is the lettering you read (SIL Open Font License).', 'https://github.com/huertatipografica/Alegreya-Sans']]],
  ['Sounds', 'Every sound effect is CC0, which means it was given away for anybody to use.', [
    ['Kenney', 'made most of them: thumps, clicks, coins, footsteps and little tunes for winning and losing.', 'https://kenney.nl'], ['OpenGameArt', 'is where people shared the shots, the throw and the splash.', 'https://opengameart.org']]],
  ['Movement', 'When somebody runs, jumps or throws, a real person did it first.', [
    ['CMU Graphics Lab', 'recorded people moving and lets everybody use it. The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. Bruce Hahne converted the files.', 'http://mocap.cs.cmu.edu']]],
  ['Tools', 'The game runs in your browser, with nothing to install.', [['Three.js', 'draws the world (MIT).', 'https://threejs.org'], ['Astro', 'builds the site (MIT).', 'https://astro.build']]],
  ['Where the ideas came from', 'Games and places we love, or learned something from. We took ideas and nothing else: no art, words or code. None of them made this game or have anything to do with it.', [
    ['Poptropica', 'showed us islands with their own story, where you get somewhere by talking to people, finding things and working things out. The guides at the Poptropica Help Blog helped us see how.', 'https://poptropi.ca'],
    ['Castle Crashers', 'is why fights are up close, with friends beside you, combos, and bosses with a big long health bar.', null],
    ['Territory War', 'and the other stick figure games in the browser are where this started. The first version was one, and it is still here under Play offline.', null],
    ['Floating islands', 'in films and cartoons, such as Laputa in Castle in the Sky and Skypiea in One Piece, are why the sea is made of cloud.', null],
    ['Watabou', 'makes free town generators. We looked at how their towns grow around a gate and a market before planning ours.', 'https://watabou.github.io']]],
  ['What we learned about fights', 'People who make games write down what works. These ideas shaped ours.', [
    ['Taking turns', 'Only a few enemies go for you at once, and the rest wait.', 'https://www.strayspark.studio/blog/attack-token-system-ue5-group-combat-that-feels-fair'], ['Fair warning', 'Every attack shows itself first, so getting hit is something you could have stopped.', 'https://gamedeveloper.com/design/enemy-attacks-and-telegraphing'],
    ['Good company', 'Friends should help you and never win it for you. That is Pip and Tobin.', 'https://gamedeveloper.com/design/why-friendly-ai-cheat-in-ghost-recon-wildlands'], ['Harder, not longer', `${Object.values(HARD).map((q) => q.name).join(', ').replace(/, (?=[^,]*$)/, ' and ')} change how enemies behave, and never how much health they have.`, 'https://aztez.com/blog/2011/01/24/difficulty-in-beat-em-ups/']]],
];
/** Counted from the game, so it's never out of date. */
export const counts = () => { const W = Object.values(WORLD); return [[W.length, 'islands to walk around'], [new Set(W.flatMap((w) => w.people.map((p) => p.name))).size, 'people with something to say'], [Object.keys(ROOMS).length, 'places to go inside'], [W.reduce((n, w) => n + Object.keys(w.fights).length, 0) + Object.values(JOBS).filter((j) => j.fight).length, 'fights'], [Object.keys(SKILLS).length, 'attacks and skills'], [Object.keys(GOALS).length, 'awards']]; };

export function madeWith(back) {
  const link = (name, href) => (href ? h('a', { href, rel: 'noopener', target: '_blank' }, name) : h('b', {}, name));
  const tunes = h('ul.sf-notes'); let on = null;
  const paint = (focus) => { tunes.replaceChildren(...TUNES.map(([k, name, by, href, licence, where]) => h('li.sf-tune', {}, h('span', {}, h('b', {}, name), ' by ', link(by, href), ` (${licence})`, h('small', {}, where)), btn(`sf-small${on === k ? '.on' : ''}`, on === k ? 'Stop' : 'Listen', () => { on = on === k ? null : k; sound.music(on ?? 'story'); paint(k); }, { 'aria-label': `${on === k ? 'Stop' : 'Listen to'} ${name}` })))); if (focus) tunes.children[TUNES.findIndex((t) => t[0] === focus)].querySelector('button').focus({ preventScroll: true }); }; paint();
  return [h('.sf-row', {}, btn('sf-small', 'Back', () => { sound.music('story'); back(); }), h('h1', {}, 'Made with')), h('p', {}, `${WORLD_NAME} is made by Vorbix Studios, with help from free things that generous people share. Thank you.`),
    h('.sf-made', {}, h('h2', {}, 'Human ideas, built with AI'), h('p', {}, 'The story and the ideas are human. We used AI to help build the game: writing the code, drawing the art, and putting the story into words.')),
    h('ul.sf-counts', { 'aria-label': 'What is in the game so far' }, counts().map(([n, what]) => h('li', {}, h('b', {}, String(n)), what))),
    h('.sf-made', {}, h('h2', {}, 'Music'), h('p.sf-fine', {}, 'Made smaller so that it loads quickly.'), tunes),
    ...PARTS.map(([name, about, list]) => h('.sf-made', {}, h('h2', {}, name), h('p.sf-fine', {}, about), h('ul.sf-notes', {}, list.map(([n, what, href]) => h('li', {}, link(n, href), `${/^[A-Z]/.test(what) ? '. ' : ' '}${what}`))))),
    h('.sf-made', {}, h('h2', {}, 'What comes next'), h('p', {}, 'This is the first part of a longer story. There are more islands on the map than you can reach, and some that are not on the map.'))];
}
