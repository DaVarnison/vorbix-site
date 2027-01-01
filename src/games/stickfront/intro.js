// The opening. It happens in the title screen's own sky: an airship carries past who made this, a balloon says who helped, and two birds bring a note about who did what.
// Then you look down, and there is the world, and the wind blows its name together. Any key goes straight there.
import { h, ink } from './ui.js';
import { beast } from './world/beasts.js';
import { balloon, banner, noteSheet, towShip, vorbix } from './world/signs.js';

/** When each one comes, in seconds, and when you look down, and when it's over. */
export const COMES = [.3, 5.1, 9.5], LOOKS = 17, ENDS = 19.6;
const studio = () => h('.sf-vorbix', { role: 'img', 'aria-label': 'Vorbix Studios' }, vorbix(), h('b', {}, 'Vorbix'), h('small', {}, 'Studios')), helped = () => h('figure.sf-maker1.words', {}, h('figcaption', {}, h('small', {}, 'with the help of'), 'Claude'), ink('swirl'));
/** Who made it. The Credits page shows them all; the opening leaves Varnison out. */
export const makers = (assets) => [h('figure.sf-maker1', {}, studio()), h('figure.sf-maker1', {}, h('img.round', { src: `${assets}logos/varnison.webp`, alt: '' }), h('figcaption', {}, 'Varnison')), helped()];
/** One of the two birds holding the note up. */
function flier(side) { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 340; c.height = 340; c.className = `sf-flier ${side < 0 ? 'l' : 'r'}`; return { el: c, draw(t) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 340, 340); g.setTransform(side * -3, 0, 0, 3, 170, 246); beast(g, 'dove', { up: 1, go: 0, wing: Math.sin(t * 13 + side), t, p: t }); } }; }

/** Plays over the title's sky. land() is called when it's time to look down; done() at the end, or when it's skipped. */
export function playIntro(root, stage, { land, done }) {
  stage.shot([-1, 22, 112], [-5, 58, -90], { cut: true, drift: .02 }); const birds = [flier(-1), flier(1)], at = (i) => ({ style: `--at:${COMES[i]}s` });
  const box = h('.sf-intro', {}, h('.sf-carry.ship', at(0), h('.sf-bob', {}, towShip(), h('.sf-cloth', {}, banner(), studio()))), h('.sf-carry.lift', at(1), h('.sf-bob', {}, balloon(), h('.sf-plank', {}, h('small', {}, 'With the help of'), h('b', {}, 'Claude')))),
    h('.sf-carry.paper', at(2), h('.sf-bob', {}, noteSheet(), birds.map((b) => b.el), h('.sf-says', {}, h('p', {}, 'The story and the ideas come from the people at Vorbix Studios.'), h('p', {}, 'Claude, an AI, built the code and the artwork, with their direction.'), h('small', {}, 'Everyone is thanked in the game, under Credits.')))), h('p.sf-skipnote', {}, 'Press any key to skip'));
  root.append(box); let over = false; const clock = box.lastChild.animate([{ opacity: 1 }, { opacity: 1 }], 1e6), look = () => { if (box.classList.contains('melt')) return; box.classList.add('melt'); land(); };
  const go = () => { if (over) return; const t = (clock.currentTime ?? 0) / 1000; for (const b of birds) if (t > COMES[2] - .2) b.draw(t); if (t > LOOKS) look(); if (t > ENDS) return finish(); requestAnimationFrame(go); }; requestAnimationFrame(go);
  const finish = () => { if (over) return; over = true; removeEventListener('keydown', skip, true); box.remove(); done(); };
  const skip = (e) => { if (e.type === 'keydown') { if (/^(Tab|Shift|Meta|Alt|Control)/.test(e.key)) return; e.preventDefault(); e.stopPropagation(); } look(); finish(); };
  addEventListener('keydown', skip, true); box.onclick = skip;
}
