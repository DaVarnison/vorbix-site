// The fight bill: what's pasted up in front of you before a boss. Who, how strong, and what you've got on you.
import { itemArt } from './icons.js';
import { btn, h } from './ui.js';
import { HELD, INK, PROUD, READY, REST, windfolk } from './world/folk.js';
import { WHO, folk, recipe } from './world/wardrobe.js';

const W = 640, H = 300, HANDS = { sword: 'sword', axe: 'axe', hammer: 'hammer', bow: 'bow', holy: 'bell', staff: 'staff', hook: 'hook', spear: 'spear' };
/** Half the bill each: cool on your side, hot on theirs, and a gust of wind tearing it down the middle. */
function versus(you, them) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), K = 2; c.width = W * K; c.height = H * K; c.setAttribute('aria-hidden', 'true'); g.scale(K, K);
  const tear = [[352, -6], [326, 44], [346, 92], [304, 150], [330, 206], [292, 252], [306, 306]], half = (left) => { g.beginPath(); tear.forEach(([x, y], i) => { const p = tear[i - 1]; i ? g.quadraticCurveTo((p[0] + x) / 2 + (i % 2 ? 9 : -9), (p[1] + y) / 2, x, y) : g.moveTo(x, y); }); g.lineTo(left ? -6 : W + 6, 306); g.lineTo(left ? -6 : W + 6, -6); g.closePath(); };
  const side = (left, base, ray, low, cx, cy) => {
    g.save(); half(left); g.clip(); g.fillStyle = base; g.fillRect(0, 0, W, H); g.fillStyle = ray; for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2 + .1, b = a + .2 + (i % 3) * .035; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 620, cy + Math.sin(a) * 620); g.lineTo(cx + Math.cos(b) * 620, cy + Math.sin(b) * 620); g.fill(); }
    g.fillStyle = low; g.beginPath(); g.moveTo(-6, 262); g.quadraticCurveTo(W * .3, 246, W * .55, 260); g.quadraticCurveTo(W * .8, 268, W + 6, 252); g.lineTo(W + 6, 306); g.lineTo(-6, 306); g.fill(); g.restore();
  };
  side(true, '#5d9bd8', '#8cc4ef', '#3d63a8', 168, 170); side(false, '#d8544a', '#f08a5c', '#8e2f58', 486, 160);
  // the tear itself: cream paper showing, inked on both sides
  for (const [w, col] of [[17, INK], [9, '#fff6df']]) { g.beginPath(); tear.forEach(([x, y], i) => { const p = tear[i - 1]; i ? g.quadraticCurveTo((p[0] + x) / 2 + (i % 2 ? 9 : -9), (p[1] + y) / 2, x, y) : g.moveTo(x, y); }); g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = col; g.stroke(); }
  const wind = (x, y, r, s) => { for (const [w, col] of [[11, INK], [5, '#fff6df']]) { g.beginPath(); g.moveTo(x - s * r * 2.6, y + r * .9); g.quadraticCurveTo(x - s * r, y + r * 1.2, x + s * r * .5, y + r * .75); for (let i = 0; i <= 18; i++) { const q = i / 18, a = Math.PI * .5 - q * 5, k = r * (1 - q * .7); g.lineTo(x + s * Math.cos(a) * k + s * r * .45, y + Math.sin(a) * k * .9 - r * .05); } g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = col; g.stroke(); } };
  wind(338, 62, 17, 1); wind(306, 214, 14, -1);
  const stand = (who, x, k, way, P, t) => { g.save(); g.translate(x, 272); g.scale(k * way, k); windfolk(g, who, P, { t, plain: true, look: .3 }, way); g.restore(); };
  stand({ ...folk(recipe({ look: you.look, color: you.look.trim, dark: you.look.trim, hat: you.look.hat })), held: you.arm?.held ? HANDS[you.arm.held] ?? null : null, look: you.arm?.look ?? null }, 160, 2.15, 1, { ...REST, ...PROUD, ...(you.arm?.held === 'bow' ? { wp: 0 } : null) }, .5);
  const R = WHO[them.name], held = R?.arms ?? HANDS[them.held], tall = Math.min(1.35, Math.max(1.12, them.look.tall ?? 1)); stand({ ...folk(recipe(them.look), them.name), tall, ...(held && HELD[held] ? { held, look: R?.armsLook ?? null } : null) }, 486, 2.12, -1, { ...REST, ...READY }, .5); return c;
}

/**
 * you: { name, look, lvl, arm }. them: { name, line, look, held, lvl }. pocket: [what it is, its name, how many], and need: how many you'd want.
 * ready, back: what the two buttons do.
 */
export function bill({ you, them, pocket, note, ready, back }) {
  const seal = (n, side) => h(`.sf-billseal.${side}`, {}, h('small', {}, 'Level'), h('b', {}, `${n}`));
  return h('.sf-bill', { role: 'dialog', 'aria-label': `${them.name}, level ${them.lvl}. You are level ${you.lvl}` }, h('.sf-billtop', {}, h('h2', {}, them.name), h('p', {}, them.line)),
    h('.sf-billpic', {}, versus(you, them), seal(you.lvl, 'you'), seal(them.lvl, 'them'), h('span.sf-billname', {}, you.name)),
    h('.sf-billbag', {}, h('span.sf-billhead', {}, 'On you'), pocket.map(([k, name, n, need], i) => h(`.sf-billslot${n ? '' : '.none'}${need && n < need ? '.few' : ''}`, { style: `--n:${i}`, role: 'img', title: name, 'aria-label': `${name}: ${n}` }, itemArt(k), h('b', {}, `${n}`), h('small', {}, name)))),
    h('p.sf-billnote', {}, note), h('.sf-row', {}, btn('sf-play', "I'm ready", ready), btn('sf-small', 'Not yet', back)));
}
