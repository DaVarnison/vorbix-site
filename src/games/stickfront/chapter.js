// What you see between one chapter and the next: a few seconds of where you're going, and then the name of it, drawn as a badge.
// Everything in the picture is one of the island's own paintings, set at different distances, so it slides as the camera comes in.
import { portrait } from './icons.js';
import { PARTS } from './quest.js';
import { h } from './ui.js';
import { emblem, ribbon } from './world/emblems.js';
import { picture } from './world/paint.js';

/** sky: top, middle, bottom. color: the ribbon and the big letters' shade. words: [what it says, how big]. scene: [painting, its settings, across, up, how wide, how far away: 0 is the sky and 1 is your nose, and turned the other way]. you: how you come into it. All in parts of a hundred. */
export const CHAPTERS = {
  highcrown: { sky: ['#6fb7e8', '#ffd9a8', '#fff0cf'], color: '#6d5bd0', ink: '#ffe9ad', words: [['Your', .62], ['Journey', 1.3], ['Begins', .95]], you: 'stand',
    scene: [['belltower', {}, 73, 15, 8, .22], ['house', { n: 2, w: 4 }, 61, 13, 12, .3], ['gatehouse', {}, 80, 11, 21, .36], ['house', { n: 1, w: 4, floors: 3 }, 94, 9, 14, .44], ['house', { n: 4, w: 5 }, 6, 10, 18, .44], ['tree', { n: 1 }, 20, 8, 12, .55], ['lamp', {}, 52, 6, 5, .62]] },
  rootholm: { sky: ['#3f8f86', '#a9dcb0', '#e6f3c4'], color: '#3f8a52', ink: '#e4f7c0', words: [['Three Up,', 1.05], ['One Down', 1.05, 9, -4]], you: 'sail',
    scene: [['jungletree', { n: 1, far: true }, 10, 2, 24, .15], ['jungletree', { n: 2, far: true }, 92, 0, 26, .2], ['rootanchor', { lit: false }, 74, 3, 38, .36], ['leafhut', { n: 1 }, 94, 5, 16, .5], ['leafhut', { n: 2 }, 8, 4, 18, .55], ['bouncecap', { n: 1 }, 24, 3, 9, .66]] },
  sunspire: { sky: ['#4d7fc9', '#ffcf8a', '#fff0c9'], color: '#2f5fae', ink: '#ffe3a0', words: [['The House of the', .56], ['Long Sleep', 1.3]], you: 'sail',
    scene: [['pyramid', { w: 14 }, 78, 6, 46, .24], ['pyramid', { w: 9, cap: false }, 8, 6, 22, .2], ['obelisk', {}, 56, 5, 5, .4], ['palm', { n: 1 }, 94, 3, 14, .56], ['palm', { n: 2 }, 15, 2, 15, .6], ['statue', {}, 4, 2, 9, .5]] },
  lostisle: { sky: ['#171334', '#3a2f63', '#6b5a94'], color: '#6a4f9e', ink: '#d9ccff', dark: true, words: [['If You Fall,', .84], ['Fall West', 1.34, -3, 0]], you: 'fall',
    scene: [['chunk', { n: 1, w: 7 }, 84, 52, 15, .3], ['chunk', { n: 2, w: 7 }, 12, 62, 11, .2], ['chunk', { n: 0, w: 7 }, 66, 10, 9, .45], ['chunk', { n: 3, w: 7 }, 94, 14, 12, .62]] },
  emberfell: { sky: ['#5b2a4e', '#d8604a', '#ffb56b'], color: '#a8382f', ink: '#ffd9a0', words: [['Hit Torvald,', 1.18], ['It Is Polite', .68, 6, 0]], you: 'sail',
    scene: [['volcano', {}, 74, 3, 66, .2], ['rune', { n: 1 }, 52, 5, 5, .42], ['rune', { n: 2 }, 95, 4, 7, .5], ['tree', { n: 3, c: '#7a4a4a' }, 7, 3, 16, .55]] },
};
export const numberOf = (k) => PARTS.findIndex((p) => p.isle === k) + 1;
/** The badge, the number and the name, all together. It's used by itself too, wherever a chapter needs a picture. */
export function logo(k) {
  const C = CHAPTERS[k], n = numberOf(k); let at = 0;
  return h('.sf-chlogo', { style: `--c:${C.color};--ink:${C.ink}`, role: 'img', 'aria-label': `Chapter ${n}: ${PARTS[n - 1].name}` }, h('.sf-chbadge', {}, emblem(k)), h('.sf-chname', { 'aria-hidden': 'true' }, h('.sf-chnum', {}, ribbon(C.color), h('b', {}, `Chapter ${n}`)),
    C.words.map(([t, size, x = 0, y = 0]) => h('.sf-chline', { style: `font-size:${size}em;translate:${x}% ${y}%` }, t.split(' ').map((w) => h('span.w', {}, [...w].map((l) => h('span', { 'data-l': l, style: `--i:${at++};--r:${((at * 37) % 7 - 3) * .7}deg` }, l))))))));
}
export const LONG = 7.4, NAMED = 2.5; // seconds: all of it, and when the name comes
/** Plays one. done(close) is called when it's over, or as soon as it's skipped: call close once there's something else to look at. */
export function playChapter(root, k, { look, calm = false, sound = () => {}, done }) {
  const C = CHAPTERS[k], sway = (name, o, x, y, w, z) => { const c = picture(name, o, .8).canvas; return h('i.sf-chbit', { style: `left:${x}%;bottom:${y}%;width:${w}%;--z:${z};z-index:${Math.round(z * 20)}` }, c); }, cloud = (i, y, z, dir) => h(`i.sf-chbit.cloud${dir}`, { style: `left:${[28, 74, 50, 12, 92][i]}%;bottom:${y}%;width:${46 + z * 40}%;--z:${z};z-index:${Math.round(z * 20)}` }, picture('bank', C.dark ? { hi: '#8d7fb8', lo: '#4a3d78' } : {}, .8).canvas);
  const you = h(`i.sf-chyou.${C.you}`, {}, C.you === 'sail' ? [picture('ship', { w: 10, sail: '#fff6e2', stripe: C.color }, .8).canvas, portrait(look, 'all')] : portrait(look, 'all'));
  const back = h('.sf-chset', { style: `--a:${C.sky[0]};--b:${C.sky[1]};--d:${C.sky[2]}` }, h('i.sf-chsun'), C.scene.map((q) => sway(...q)), [[0, -9, .34, ''], [1, -12, .5, '.r'], [2, -19, .8, ''], [3, -24, 1, '.r'], [4, -23, .95, '']].map((q) => cloud(...q)), C.you === 'fall' ? [0, 1, 2, 3, 4, 5].map((i) => h('i.sf-chrush', { style: `left:${[14, 31, 47, 63, 79, 93][i]}%;--i:${i}` })) : null, you);
  const box = h(`.sf-chapter1${calm ? '.calm' : ''}`, { 'data-isle': k }, back, h('.sf-chshade'), logo(k), h('p.sf-skipnote', {}, 'Press any key to skip')); let over = false, t1, t2;
  const close = () => box.remove(), end = () => { if (over) return; over = true; clearTimeout(t1); clearTimeout(t2); removeEventListener('keydown', skip, true); done(close); }, skip = (e) => { if (e.type === 'keydown') { if (/^(Tab|Shift|Meta|Alt|Control)/.test(e.key)) return; e.preventDefault(); e.stopPropagation(); } end(); };
  root.querySelector('.sf-fade').before(box); addEventListener('keydown', skip, true); box.onclick = skip; t1 = setTimeout(() => sound('name'), calm ? 0 : NAMED * 1000); t2 = setTimeout(end, (calm ? 3.5 : LONG) * 1000); return end;
}
