// The animals of Windloft, drawn the way folk.js draws people: big heads, thick ink, round shapes, and something soft for the wind to catch.
// Everything faces right; y goes down; the ground is y = 0; one step is the same size as a person's.
import { INK, TAU, blob, both, dark, ell, joint, light, limb, poly } from './folk.js';
import { STEP } from './figures.js';

const S = Math.sin, C = Math.cos, clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const line = (c, P, w, col = INK) => { c.beginPath(); P.forEach((p, i) => (p.length > 2 ? c.quadraticCurveTo(...p) : c[i ? 'lineTo' : 'moveTo'](...p))); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); };
/** Wool, down or moss: a round shape with a bumpy edge. */
const fluff = (c, x, y, rx, ry, n, col) => { c.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, m = (a + b) / 2; if (!i) c.moveTo(x + C(a) * rx, y + S(a) * ry); c.quadraticCurveTo(x + C(m) * rx * 1.26, y + S(m) * ry * 1.26, x + C(b) * rx, y + S(b) * ry); } c.closePath(); both(c, col); c.save(); c.clip(); c.fillStyle = dark(col, .16); c.beginPath(); c.rect(x - rx * 2, y - ry * 2, rx * 4, ry * 4); c.ellipse(x + rx * .22, y - ry * .26, rx * 1.08, ry * 1.02, 0, 0, TAU); c.fill('evenodd'); c.restore(); };
/** One eye like a person's. slit: a goat's and a toad's are flat, a cat's stands up. */
const eye = (c, x, y, r, iris, { lid = 0, slit = 0, look = .3, brow } = {}) => {
  if (lid > .85) line(c, [[x - r, y], [x, y + r * .7, x + r, y]], r * .4);
  else { ell(c, x, y, r, r * 1.08 * (1 - lid * .55)); both(c, '#fffaf2', c.O * .55); c.save(); c.clip(); ell(c, x + look * r * .5, y, r * .68, r * .78); c.fillStyle = iris; c.fill(); slit < 0 ? ell(c, x + look * r * .5, y, r * .6, r * .24) : ell(c, x + look * r * .5, y, r * (slit ? .2 : .36), r * (slit ? .62 : .46)); c.fillStyle = INK; c.fill(); ell(c, x + r * .32, y - r * .34, r * .2); c.fillStyle = '#fff'; c.fill(); c.restore(); }
  if (brow != null) line(c, [[x - r * .9, y - r * 1.45 - brow * r * .3], [x + r * .9, y - r * 1.45 + brow * r * .5]], r * .42);
};
const leg = (c, x, y, len, k, w0, w1, col, hoof) => { const j = joint(x, y, x + k[0] * len, y + len + k[1] * len, len * 1.03, 1); limb(c, x, y, j, w0, w1, col); if (hoof) { c.beginPath(); c.roundRect(j.bx - w1 * .72, j.by - w1 * .5, w1 * 1.5, w1 * .9, w1 * .25); both(c, hoof); } };
const stride = (p, reach, lift) => { const q = ((p % 1) + 1) % 1; return q < .55 ? [reach * (1 - q / .275), 0] : [reach * (-1 + (q - .55) / .225), -lift * S((q - .55) / .45 * Math.PI)]; };

/** t: seconds. go: 0 standing, 1 walking. p: how far through a stride. wing: how open, up: off the ground. Any of them can have its own colours. */
const KINDS = {
  goat: [104, 104, (c, { t, go, p, fur = '#f6f1e4', cross = 1, chew = 1 }) => {
    const horn = '#b79a6e', hoof = '#4b4050', hy = S(t * 1.8) * .8 - Math.abs(S(p * TAU)) * go * 2, q = (n) => (go ? stride(p + n, .42, .26) : [0, 0]), w = S(t * 2.6) * 2, m = chew ? S(t * 7) * 1.5 : 0;
    leg(c, -13, -24 + hy, 21 - hy, q(.5), 9.5, 7.5, dark(fur, .24), hoof); leg(c, 17, -24 + hy, 21 - hy, q(0), 9.5, 7.5, dark(fur, .24), hoof);
    poly(c, [[-24, -42 + hy], [-37 - w, -50 + hy + w], [-33 - w, -39 + hy], [-22, -34 + hy]]); both(c, fur); fluff(c, 0, -34 + hy, 25, 16.5, 11, fur);
    leg(c, -18, -24 + hy, 21 - hy, q(.12), 10.5, 8, fur, hoof); leg(c, 12, -24 + hy, 21 - hy, q(.62), 10.5, 8, fur, hoof);
    c.save(); c.translate(24, -55 + hy * 1.3); c.rotate(.05 + S(t * .9) * .05); c.beginPath(); c.moveTo(-9, 14); c.quadraticCurveTo(-18, 4, -8, -6); c.lineTo(8, 10); c.closePath(); both(c, fur);
    for (const [x, col] of [[4, dark(horn, .24)], [-4, horn]]) { c.beginPath(); c.moveTo(x - 4, -13); c.bezierCurveTo(x - 6, -30, x - 22, -34, x - 30, -22); c.bezierCurveTo(x - 20, -27, x - 11, -20, x + 5, -12); c.closePath(); both(c, col); line(c, [[x - 8, -24.5], [x - 5, -18.4]], 1.5, dark(col, .4)); line(c, [[x - 15, -28.2], [x - 13, -22]], 1.5, dark(col, .4)); }
    c.beginPath(); c.moveTo(14, 12 + m); c.quadraticCurveTo(15, 24 + m, 5 - w * 1.6, 28 + m); c.quadraticCurveTo(7, 20 + m, 5, 11 + m); c.closePath(); both(c, light(fur, .5)); // the beard goes where the wind goes
    ell(c, 15, 9 + m, 9.5, 6.4, .1); both(c, '#e6d3bb'); blob(c, [[-.1, -1], [.62, -.8], [.9, -.2], [1.32, .28], [1.36, .62], [.9, .78], [.1, .74], [-.7, .6], [-1, -.1], [-.7, -.8]], 17, 16); both(c, fur); c.save(); c.clip(); ell(c, 21, 8, 10, 8.4, .2); c.fillStyle = '#f0dcc4'; c.fill(); c.fillStyle = dark(fur, .13); c.beginPath(); c.rect(-30, -30, 70, 60); c.ellipse(4, -4, 18.4, 16, 0, 0, TAU, true); c.globalAlpha = .6; c.fill(); c.restore();
    c.beginPath(); c.moveTo(-10, -5); c.quadraticCurveTo(-25, -9 + w * .5, -29, 1 + w); c.quadraticCurveTo(-20, 6, -9, 3); c.closePath(); both(c, fur); line(c, [[-13, -1.5], [-20, -3 + w * .3, -24, 0 + w * .8]], 2.4, '#e7a99b');
    eye(c, 3.5, -4.5, 5.2, '#f2c14e', { slit: -1, brow: cross, lid: t % 4.1 < .13 ? 1 : .15 }); eye(c, 14, -4.5, 4.2, '#f2c14e', { slit: -1, brow: cross, lid: t % 4.1 < .13 ? 1 : .15 }); ell(c, 21, 3.6, 2.8, 2.1, .3); c.fillStyle = '#d98a7c'; c.fill(); line(c, [[13, 11], [18, 9 + m * .6, 22.4, 10.4]], 1.8); fluff(c, -3, -15, 8, 4.6, 6, light(fur, .4)); c.restore();
    line(c, [[14, -42 + hy], [22, -33 + hy, 31, -38 + hy]], 5.6); line(c, [[14, -42 + hy], [22, -33 + hy, 31, -38 + hy]], 2.8, '#c94f4f'); ell(c, 24, -33 + hy, 4.2); both(c, '#f2c14e', 3.6); line(c, [[24, -32 + hy], [24, -29.6 + hy]], 1.6);
  }],
  /** A syvern: as big as a cat, blue, with a white head, a hooked beak and a stare. wing: flying. nap: asleep, in a ball. */
  syvern: [112, 100, (c, { t, go, p, wing = 0, up = 0, nap = 0 }) => {
    const blue = '#5f9fe0', deep = '#3a6bb8', pale = '#bfe0ff', head = '#f8f6ff', gold = '#f2b53a', f = S(t * 11) * wing, hop = go ? Math.abs(S(p * TAU)) * 4 : 0, br = S(t * 1.8) * .7, by = (nap ? -15 : -29) - hop;
    const plume = (pts, k, lw = 3.6) => { c.beginPath(); c.moveTo(...pts[0]); for (let i = 1; i < pts.length; i += 2) c.quadraticCurveTo(...pts[i], ...pts[i + 1]); c.closePath(); both(c, k, lw); };
    c.save(); if (up) c.rotate(-.1);
    for (const [d, k] of [[6, deep], [0, blue], [-6, deep]]) { const w = S(t * 2.2 + d) * 2; plume([[-10, by + 2 + d * .4], [-26, by + d * .5 + w], [-42, by + 7 + d + w], [-28, by + 10 + d * .6], [-10, by + 9]], k); line(c, [[-37, by + 6 + d + w], [-28, by + 6 + d * .6, -16, by + 5]], 1.4, pale); }
    if (wing) plume([[8, by - 6], [-4, by - 20 - f * 18], [-26, by - 22 - f * 32], [-16, by - 6 - f * 8], [-4, by + 3]], deep);
    if (!up && !nap) for (const [x, n] of [[7, .5], [-3, 0]]) { const [a, b] = go ? stride(p + n, .5, .4) : [0, 0], X1 = x + a * 7, Y1 = -2 + b * 7; c.beginPath(); c.moveTo(x - 5, by + 8); c.lineTo(x + 5, by + 8); c.lineTo(X1 + 1.6, Y1 - 3); c.lineTo(X1 - 1.6, Y1 - 3); c.closePath(); both(c, deep, 3); for (const q of [-4, 1, 6]) { line(c, [[X1, Y1 - 1], [X1 + q, Y1 + 1.6]], 4.2); line(c, [[X1, Y1 - 1], [X1 + q, Y1 + 1.6]], 2, gold); } }
    blob(c, [[.1, -.9], [.9, -.66], [1.02, .2], [.5, .96], [-.5, .84], [-1.06, .1], [-.7, -.62]], 18, 14.6 + br * .4, 0, by + 1); both(c, blue); c.save(); c.clip(); ell(c, 9, by + 7, 13, 10); c.fillStyle = pale; c.fill(); for (let i = 0; i < 3; i++) line(c, [[3 + i * 5, by + 3 + i], [5.4 + i * 5, by + 6 + i, 7.6 + i * 5, by + 3 + i]], 1.5, deep); ell(c, -8, by + 12, 18, 6); c.fillStyle = 'rgba(58,40,140,.24)'; c.fill(); c.restore();
    const hx = nap ? 11 : 15, hy = nap ? by - 1 : by - 17 + br, blink = nap || t % 3.7 < .12;
    c.save(); c.translate(hx, hy); if (nap) c.rotate(.28); for (const [a, l] of [[-.5, 15], [-.14, 18], [.24, 15]]) { c.save(); c.translate(-5, -5); c.rotate(a + S(t * 1.6 + a * 4) * .05); plume([[3, -4], [-l * .6, -9], [-l, -5], [-l * .5, -1], [1, 3]], head, 3.2); c.restore(); }
    ell(c, 0, 0, 12.6, 11.8); both(c, head); c.save(); c.clip(); ell(c, -5, 9, 15, 6); c.fillStyle = 'rgba(95,120,200,.3)'; c.fill(); c.restore();
    c.beginPath(); c.moveTo(8, -6); c.quadraticCurveTo(21, -7, 22, 4); c.quadraticCurveTo(21.6, 8, 19, 9.6); c.quadraticCurveTo(18.6, 4.4, 9, 4.6); c.closePath(); both(c, gold, 3.8); line(c, [[10, 1.4], [14, 2, 17.6, 1]], 1.4, dark(gold, .5)); ell(c, 13, -2.6, 1); c.fillStyle = INK; c.fill();
    if (blink) line(c, [[1, -1], [4.6, 1.6, 8, -1.6]], 2.4); else { ell(c, 4.4, -1.6, 4.3, 4.5); both(c, '#ffd75e', 2.6); ell(c, 5.4, -1.4, 2.1); c.fillStyle = INK; c.fill(); ell(c, 6.1, -2.3, .8); c.fillStyle = '#ffffff'; c.fill(); } line(c, [[-2, -8.6], [4, -7, 10.4, -3.4]], 3.4); c.restore();
    if (wing) { plume([[9, by - 5], [0, by - 20 - f * 24], [-26, by - 26 - f * 40], [-33, by - 14 - f * 32], [-25, by - 9 - f * 22], [-26, by + 1 - f * 12], [-14, by + 2 - f * 6], [-8, by + 8], [5, by + 4]], blue); for (const q of [0, 1, 2]) line(c, [[-22 + q * 3, by - 18 + q * 8 - f * (32 - q * 9)], [-12, by - 9 + q * 4 - f * 12, -1, by - 3 + q * 2]], 1.6, pale); } else { plume([[6, by - 7], [-6, by - 12], [-17, by - 5], [-27, by], [-30, by + 7], [-12, by + 11], [3, by + 4]], deep); line(c, [[-22, by + 4], [-10, by + 4, -2, by - 1]], 1.6, pale); c.beginPath(); c.arc(-4, by - 1, 3.4, 2.4, 6.6); c.lineWidth = 1.8; c.strokeStyle = pale; c.stroke(); }
    c.restore();
  }],
  /** Somebody made of straw, on a post. turn: how far round it has gone. lean: which way the last hit pushed it. off: 0 to 1, how long the head has been gone. wear: how much of it is hanging out. */
  straw: [128, 136, (c, { t, turn = 0, lean = 0, off = 0, wear = 0, cloth = '#c94f4f', red = 0 }) => {
    const hay = red ? '#fff0c2' : '#e3c05a', pole = '#8a5a34', k = C(turn), side = S(turn), kx = Math.sign(k || 1) * Math.max(.24, Math.abs(k)), back = k < 0, sway = S(t * 1.3) * .012 + lean;
    c.beginPath(); c.moveTo(-5, 1); c.lineTo(-4, -52); c.lineTo(4, -52); c.lineTo(5, 1); c.closePath(); both(c, pole); line(c, [[-1, -6], [0, -30]], 1.5, dark(pole, .4)); ell(c, 0, 0, 15, 4); both(c, '#a8743f');
    c.save(); c.translate(0, -26); c.rotate(sway); c.translate(0, 26); c.save(); c.scale(kx, 1);
    c.beginPath(); c.roundRect(-42, -76, 84, 8, 4); both(c, pole); for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) line(c, [[s * 38, -72], [s * (52 + i % 2 * 3), -82 + i * 5 + S(t * 2 + i) * 1.4]], 3.4, i % 2 ? dark(hay, .2) : hay); poly(c, [[s * 12, -82], [s * 38, -81], [s * 40, -64], [s * 14, -62]]); both(c, cloth); line(c, [[s * 34, -80], [s * 35, -65]], 1.8, dark(cloth, .35)); }
    poly(c, [[-20, -82], [20, -82], [25, -56], [20, -30], [-20, -30], [-25, -56]]); both(c, cloth); c.save(); c.clip(); c.fillStyle = dark(cloth, .2); c.fillRect(k < 0 ? -30 : 8, -90, 24, 70); c.restore();
    if (!back) { ell(c, 0, -56, 15, 15); both(c, '#fff4d2'); ell(c, 0, -56, 9, 9); c.fillStyle = '#c94f4f'; c.fill(); ell(c, 0, -56, 3.6, 3.6); c.fillStyle = '#fff4d2'; c.fill(); } else { line(c, [[0, -78], [1, -34]], 2, dark(cloth, .4)); for (const y of [-70, -58, -46]) line(c, [[-4, y], [5, y + 2]], 2, '#fff4d2'); }
    for (let i = 0; i < 7; i++) line(c, [[-17 + i * 5.7, -33], [-20 + i * 6.7 + S(t * 2.4 + i) * 1.2, -20 - (i % 2) * 4]], 3.4, i % 2 ? dark(hay, .2) : hay); for (let i = 0; i < wear * 6; i++) line(c, [[-14 + i * 6, -72 + i * 7], [-20 + i * 9 + S(t * 3 + i) * 2, -66 + i * 7]], 3, hay); c.restore();
    if (!off) { c.save(); c.translate(side * 4, 0); ell(c, 0, -98, 18, 18.5); both(c, '#e8cc78'); c.save(); c.clip(); c.fillStyle = dark('#e8cc78', .2); c.beginPath(); c.rect(-30, -130, 60, 60); c.ellipse(-5, -103, 18, 18, 0, 0, TAU, true); c.fill(); c.restore(); if (!back) { for (const s of [-1, 1]) { const x = s * 7 * Math.max(.3, k) + side * 9; line(c, [[x - 3, -103], [x + 3, -97]], 2.4); line(c, [[x + 3, -103], [x - 3, -97]], 2.4); } line(c, [[side * 9 - 7 * k, -89], [side * 9, -86, side * 9 + 7 * k, -90]], 2.2); } for (let i = 0; i < 5; i++) line(c, [[-8 + i * 4, -115], [-13 + i * 6.5, -124 - (i % 2) * 4 + S(t * 2 + i)]], 3.2, i % 2 ? dark(hay, .2) : hay); line(c, [[-12, -82], [0, -79, 12, -82]], 4, '#8a5a34'); c.restore(); } else for (let i = 0; i < 6; i++) line(c, [[-7 + i * 3, -82], [-12 + i * 5, -95 - (i % 2) * 5]], 3.4, i % 2 ? dark(hay, .2) : hay);
    c.restore();
  }],
  cat: [84, 70, (c, { t, go, p, fur = '#4a4258', iris = '#ffd75e', sit = !go }) => {
    const w = S(t * 2.2), hy = go ? -Math.abs(S(p * TAU)) * 1.2 : S(t * 2) * .5, q = (n) => (go ? stride(p + n, .5, .3) : [0, 0]), belly = light(fur, .16);
    c.beginPath(); c.moveTo(-16, -12); c.bezierCurveTo(-36, -8, -34, -34 + w * 4, -24 + w * 5, -44 + w * 2); c.lineWidth = 10; c.lineCap = 'round'; c.strokeStyle = INK; c.stroke(); c.lineWidth = 5.4; c.strokeStyle = fur; c.stroke();
    if (sit) { blob(c, [[0, -1], [.62, -.6], [.7, .2], [.6, 1], [-.6, 1], [-1.1, .5], [-.8, -.4]], 17, 16.5, 0, -16); both(c, fur); ell(c, 9, -13, 5, 9, -.1); c.fillStyle = belly; c.fill(); leg(c, 10, -12, 9, [0, 0], 7, 6.4, fur); leg(c, 4, -12, 9.6, [0, 0], 7.4, 7, fur); ell(c, -8, -4, 8, 4.6); both(c, fur); }
    else { leg(c, -10, -14, 12, q(.5), 7, 5.6, dark(fur, .3)); leg(c, 11, -14, 12, q(0), 7, 5.6, dark(fur, .3)); blob(c, [[0, -1], [1, -.7], [1.1, .3], [.4, .9], [-.6, .9], [-1.1, .3], [-.9, -.7]], 17, 9.5, 0, -18 + hy); both(c, fur); leg(c, -13, -14, 12, q(.12), 7.6, 6, fur); leg(c, 8, -14, 12, q(.62), 7.6, 6, fur); }
    c.save(); c.translate(sit ? 6 : 17, (sit ? -39 : -31) + hy); c.rotate(S(t * .7) * .06); for (const [x, k] of [[8, .9], [-9, 1]]) { poly(c, [[x - 7 * k, -8], [x - 4, -24 * k], [x + 7 * k, -11]]); both(c, k < 1 ? dark(fur, .2) : fur); poly(c, [[x - 3.4, -11], [x - 2.6, -18.5 * k], [x + 3, -12]]); c.fillStyle = '#d98a94'; c.fill(); }
    blob(c, [[0, -.9], [.7, -.76], [1.04, 0], [.8, .72], [0, .92], [-.8, .72], [-1.04, 0], [-.7, -.76]], 18, 15); both(c, fur); ell(c, 7, 6, 8, 5.4); c.fillStyle = belly; c.fill(); const lid = t % 3.7 < .16 ? 1 : .2; eye(c, 1, -1.5, 5, iris, { slit: 1, lid }); eye(c, 13, -1.5, 4.2, iris, { slit: 1, lid }); poly(c, [[6, 3.6], [10.6, 3.6], [8.4, 6.4]]); c.fillStyle = '#e58a92'; c.fill(); line(c, [[3.4, 8.6], [6, 10.6, 8.4, 7.4], [10.6, 10.6, 13, 8.6]], 1.7);
    for (const y of [4, 7.4]) { line(c, [[-3, y + 1], [-9, y, -15, y + 2 - w]], 1.2, light(fur, .7)); line(c, [[15, y + 1], [20, y, 24, y + 2 + w]], 1.2, light(fur, .7)); } c.restore();
  }],
  hound: [112, 84, (c, { t, go, p, fur = '#8a6a4a', under = '#e6cfa6', iris = '#f2b63c', scarf = '#d8503f', bite = 0 }) => {
    const q = (n) => (go ? stride(p + n, .7, .42) : [0, 0]), hy = go ? -Math.abs(S(p * TAU)) * 3 : S(t * 2.2) * .7, wag = S(t * (go ? 9 : 13)) * 6, back = dark(fur, .26);
    c.beginPath(); c.moveTo(-22, -34 + hy); c.bezierCurveTo(-38, -36 + hy, -46, -48 + wag * .5, -40 + wag * .6, -62 + hy); c.bezierCurveTo(-33 + wag * .5, -54, -30, -48, -17, -42 + hy); c.closePath(); both(c, fur);
    leg(c, -14, -26 + hy, 23 - hy, q(.5), 9, 7, back); leg(c, 15, -26 + hy, 23 - hy, q(0), 9, 7, back);
    blob(c, [[0, -.86], [.8, -1], [1.14, -.1], [.8, .86], [-.3, .62], [-1, .8], [-1.16, -.1], [-.8, -.9]], 23, 13, 0, -33 + hy); both(c, fur); c.save(); c.clip(); c.fillStyle = under; ell(c, 12, -23 + hy, 16, 8, -.3); c.fill(); c.fillStyle = dark(fur, .15); ell(c, -14, -20 + hy, 16, 7); c.fill(); c.restore();
    leg(c, -19, -27 + hy, 24 - hy, q(.12), 11, 8, fur); leg(c, 11, -27 + hy, 24 - hy, q(.62), 10.5, 8, fur);
    c.save(); c.translate(25 + bite * 7, -51 + hy * 1.4); c.rotate(-.06 + S(t * .9) * .05 - bite * .12);
    poly(c, [[-9, 6], [-20 - wag * .4, 13], [-25 - wag * .6, 4 + wag * .3], [-13, 1]]); both(c, scarf); blob(c, [[-1, -.4], [1, -.5], [.9, .6], [-.8, .9]], 12, 7, -5, 12); both(c, scarf);
    poly(c, [[-13, -6], [-19, -25], [-3, -14]]); both(c, back); blob(c, [[0, -1], [.7, -.8], [1, 0], [.7, .8], [0, .96], [-.8, .7], [-1, 0], [-.7, -.8]], 16.5, 14.5); both(c, fur);
    if (bite > .3) { blob(c, [[-.8, -.4], [1, -.1], [.9, .6], [-.5, .9]], 11, 5, 15, 11); both(c, dark(under, .25)); }
    blob(c, [[-.9, -.6], [.3, -.86], [1, -.4], [1, .5], [0, .9], [-.9, .6]], 13, 7.6, 16, 4.4); both(c, under); ell(c, 27, .6, 4, 3.2); c.fillStyle = INK; c.fill(); ell(c, 26, -.4, 1.1, .8); c.fillStyle = '#fff'; c.fill(); if (bite <= .3) line(c, [[10, 9], [18, 12, 25, 7.4]], 1.9);
    poly(c, [[-3, -9], [-4, -29], [11, -12]]); both(c, fur); poly(c, [[0, -12], [-1, -22], [7, -13]]); c.fillStyle = '#d98a94'; c.fill(); eye(c, 6, -4, 4.6, iris, { lid: t % 3.9 < .13 ? 1 : .1, brow: bite > .3 ? .8 : .1 }); c.restore();
  }],
  bird: [70, 64, (c, { t, go, p, wing = 0, up = 0, peck = 0, coat = '#aab2c6', under = '#d9dde8', neck = '#6fae9a', beak = '#e7a24c', iris = '#f07a3a', tail = 12, brass, crest }) => {
    const hop = go ? Math.abs(S(p * TAU)) * 3 : 0, bob = go ? S(p * TAU * 2) * 2 : 0, f = S(t * 24) * wing, by = -19 - hop; c.save(); if (up) c.rotate(-.16);
    if (!up) for (const [x, n] of [[3, .5], [-3, 0]]) { const [a, b] = go ? stride(p + n, .5, .4) : [0, 0]; line(c, [[x, -12 - hop], [x + a * 7, -1 + b * 8]], 4.4); line(c, [[x, -12 - hop], [x + a * 7, -1 + b * 8]], 2, beak); line(c, [[x + a * 7 - 3, -1 + b * 8], [x + a * 7 + 5, -1 + b * 8]], 3.4); line(c, [[x + a * 7 - 2.4, -1 + b * 8], [x + a * 7 + 4.4, -1 + b * 8]], 1.6, beak); }
    if (wing) { c.beginPath(); c.moveTo(6, by - 5); c.quadraticCurveTo(-2, by - 10 - f * 24, -18, by - 8 - f * 30); c.quadraticCurveTo(-12, by - 2 - f * 6, -4, by + 2); c.closePath(); both(c, dark(coat, .3)); }
    poly(c, [[-10, by - 5], [-15 - tail, by - 2 - S(t * 3)], [-14 - tail, by + 5], [-7, by + 5]]); both(c, dark(coat, .3)); blob(c, [[.1, -.9], [.9, -.6], [1, .2], [.4, .95], [-.5, .8], [-1.1, .1], [-.7, -.6]], 15, 12, 0, by); both(c, coat); c.save(); c.clip(); ell(c, 5, by + 7, 13, 8); c.fillStyle = under; c.fill(); c.restore();
    if (brass) { for (const [x, y] of [[-6, -5], [2, 6], [8, -2]]) { ell(c, x, by + y, 1.3); c.fillStyle = INK; c.fill(); } }
    c.save(); c.translate(11 + peck * 8, by - 13 + bob + peck * 23); c.rotate(peck * .9); if (crest) for (const a of [-.5, 0]) { c.beginPath(); c.moveTo(-2, -7); c.quadraticCurveTo(-10, -16 + a * 8, -17, -13 + a * 12 + S(t * 4) * 1.4); c.quadraticCurveTo(-9, -8, -6, -3); c.closePath(); both(c, crest); }
    ell(c, 0, 0, 11, 10.4); both(c, neck ? neck : coat); c.beginPath(); c.moveTo(8.4, -3); c.quadraticCurveTo(18, -2, 19.6, 3); c.quadraticCurveTo(14, 5, 8, 4); c.closePath(); both(c, beak); if (brass) { ell(c, 3, -1.6, 5.4); both(c, '#fff0c2', c.O * .7); ell(c, 3.4, -1.6, 3); c.fillStyle = '#7ff3ff'; c.fill(); line(c, [[-2, -9.6], [-3, -15]], 2.4); ell(c, -3, -16, 2.4); both(c, '#f2c14e', 3); } else eye(c, 3.4, -1.8, 4.2, iris, { lid: t % 2.9 < .1 ? 1 : 0, look: .2 }); c.restore();
    c.beginPath(); if (wing) { c.moveTo(7, by - 6); c.quadraticCurveTo(0, by - 14 - f * 30, -20, by - 12 - f * 38); c.lineTo(-22, by - 5 - f * 30); c.lineTo(-17, by - 2 - f * 18); c.lineTo(-17, by + 3 - f * 8); c.quadraticCurveTo(-6, by + 6, 4, by + 1); } else { c.moveTo(4, by - 5); c.quadraticCurveTo(-4, by - 9, -12, by - 4); c.lineTo(-20, by + 2); c.quadraticCurveTo(-6, by + 9, 3, by + 2); } c.closePath(); both(c, dark(coat, .12)); if (!wing) { line(c, [[-14, by + 1.6], [-6, by + 4.4, 0, by + 2]], 1.6, dark(coat, .5)); } if (brass) { ell(c, -3, by, 3.6); both(c, '#f2c14e', 3); }
    c.restore();
  }],
  toad: [250, 160, (c, { t, skin = '#7fa653', glow = '#8ff6e6', fed, cap = '#e2604f' }) => {
    const b = S(t * 1.5), k = 1 + b * .018, wink = t % 6 < .3 ? 1 : 0, wink2 = t % 6 > .5 && t % 6 < .8 ? 1 : 0, D = dark(skin, .18); ell(c, 0, 0, 108, 6); c.fillStyle = 'rgba(30,20,50,.24)'; c.fill();
    for (const s of [-1, 1]) { ell(c, s * 74, -26, 34, 27, s * .3); both(c, D); for (const i of [-1, 0, 1]) { ell(c, s * 84 + i * 13, -5, 9, 6); both(c, D); } }
    c.save(); c.scale(k, 2 - k); blob(c, [[0, -1], [.6, -.88], [.95, -.3], [1, .4], [.7, .98], [-.7, .98], [-1, .4], [-.95, -.3], [-.6, -.88]], 90, 52, 0, -56); both(c, skin); c.save(); c.clip(); ell(c, 0, -26, 62, 36 + b * 3); c.fillStyle = fed ? '#dfe6b0' : glow; c.fill(); if (!fed) { ell(c, 0, -30, 26 + b * 3, 18 + b * 2); c.fillStyle = '#e6fffb'; c.globalAlpha = .75; c.fill(); c.globalAlpha = 1; } for (const [x, y, r] of [[-66, -72, 7], [-52, -92, 5], [60, -84, 6], [74, -62, 8], [-78, -46, 5], [30, -101, 4.6]]) { ell(c, x, y, r, r * .8); c.fillStyle = light(skin, .32); c.fill(); } c.restore();
    for (const s of [-1, 1]) { ell(c, s * 42, -106, 25, 23); both(c, skin); eye(c, s * 42 + 2, -108, 16, '#f2b63c', { slit: -1, lid: s < 0 ? wink : wink2, look: .15 }); } c.beginPath(); c.moveTo(-60, -72); c.quadraticCurveTo(0, -50 + b * 2, 60, -72); c.lineWidth = 4.6; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); for (const s of [-1, 1]) { ell(c, s * 7, -82, 2.2); c.fillStyle = INK; c.fill(); c.globalAlpha = .4; ell(c, s * 62, -64, 8, 5); c.fillStyle = '#e2574a'; c.fill(); c.globalAlpha = 1; }
    c.beginPath(); c.moveTo(-6, -104); c.lineTo(-5, -122); c.lineTo(7, -122); c.lineTo(8, -104); c.closePath(); both(c, '#fff0dc'); c.beginPath(); c.moveTo(-20, -119); c.quadraticCurveTo(-14, -140, 2, -140); c.quadraticCurveTo(18, -140, 23, -119); c.closePath(); both(c, cap); for (const [x, y] of [[-6, -127], [8, -131], [13, -123]]) { ell(c, x, y, 2.8, 2.2); c.fillStyle = '#fff6df'; c.fill(); } c.restore();
    for (const s of [-1, 1]) for (const i of [-1, 0, 1]) { ell(c, s * 34 + i * 10, -5, 7.4, 5.4); both(c, skin); }
  }],
  frog: [60, 50, (c, { t, up = 0, skin = '#6fb36a' }) => {
    const b = S(t * 5) * .8; if (up) { leg(c, -10, -12, 18, [-.7, -.1], 7, 5, skin); leg(c, 8, -10, 11, [.6, -.3], 6, 4.4, skin); } else { ell(c, -11, -7, 10, 7.4); both(c, dark(skin, .14)); ell(c, -10, -1.6, 9, 3); both(c, skin); ell(c, 9, -2, 5, 3); both(c, skin); }
    blob(c, [[0, -1], [.8, -.7], [1.1, .1], [.7, .9], [-.7, .9], [-1.1, .3], [-.8, -.6]], 15, 11, 0, -13); both(c, skin); ell(c, 5, -8 - b * .3, 9, 5 + b); c.fillStyle = light(skin, .55); c.fill(); for (const x of [1, 12]) { ell(c, x, -24, 5.8); both(c, skin); eye(c, x + .4, -24.4, 4, '#f2b63c', { slit: -1, lid: t % 3.3 < .12 ? 1 : 0 }); } line(c, [[3, -13.6], [10, -11, 15, -15]], 2); ell(c, 2.6, -11, 2.4, 1.6); c.fillStyle = 'rgba(226,87,74,.4)'; c.fill();
  }],
};
/** Birds are one shape in different coats. */
const COATS = {
  pigeon: { kind: 'bird' }, dove: { kind: 'bird', coat: '#f4f1ea', under: '#ffffff', neck: '#f4f1ea', beak: '#e8a08c', iris: '#8a5a3a' }, hen: { kind: 'bird', coat: '#c9773f', under: '#e3a869', neck: '#c9773f', crest: '#d8493f', tail: 7, iris: '#f2c14e' },
  syvern: { kind: 'syvern' }, straw: { kind: 'straw' }, straw2: { kind: 'straw', cloth: '#6d63a8' }, straw3: { kind: 'straw', cloth: '#3c8c9e' }, redgoat: { kind: 'goat', fur: '#e9dbe6', cross: 2.4, chew: 0 }, hound: { kind: 'hound' }, hound2: { kind: 'hound', fur: '#4f4a66', under: '#c9c3da', iris: '#8fe0c8', scarf: '#3f86c8' },
  magpie: { kind: 'bird', coat: '#2e2a44', under: '#f7f3ec', neck: '#2e2a44', beak: '#5a5468', iris: '#cfd6e6', tail: 20 }, ibis: { kind: 'bird', coat: '#f3ead6', under: '#fffaf0', neck: '#2f2a3a', beak: '#4a4450', iris: '#e0b040', tail: 8 },
  tick: { kind: 'bird', coat: '#d9a441', under: '#f0cc74', neck: '#d9a441', beak: '#8a6238', tail: 9, brass: true }, sandcat: { kind: 'cat', fur: '#d9b070', iris: '#8fd0a0' }, cat: { kind: 'cat' }, goat: { kind: 'goat' }, toad: { kind: 'toad' }, frog: { kind: 'frog' },
};
/** Draws one animal at 0, 0. Also used by paint.js, for the ones that are only ever part of a picture. */
export function beast(c, name, o = {}) { const { kind, ...coat } = COATS[name], [, , draw] = KINDS[kind]; c.save(); c.O = 5.2; c.lineJoin = 'round'; draw(c, { t: 1, go: 0, p: 0, ...coat, ...o }); c.restore(); }

/** An animal you can meet. draw() puts its feet at x, y, z, like a Figure's. */
export class Beast {
  constructor(name) { this.name = name; this.flip = this.dir = 1; this.p = Math.random(); this.t0 = Math.random() * 9; const [w, h] = KINDS[COATS[name].kind]; this.w = w + 24; this.h = h + 26; }
  draw(b, dt, { x, y, z = -.6, s = 1.1, face = 1, speed = 0, time = 0, ...o }) {
    const u = STEP * s, q = b.card(this), go = speed > .05 ? 1 : 0; if (face) this.dir = face > 0 ? 1 : -1; this.flip = clamp(this.flip + Math.sign(this.dir - this.flip) * dt * 8, -1, 1); if (go) this.p += speed * dt * 1.5; const k = Math.max(.34, Math.abs(this.flip)) * (this.flip < 0 ? -1 : 1);
    q.mesh.scale.set(this.w * u * k, this.h * u, 1); q.mesh.position.set(x, y + (this.h / 2 - 10) * u, z + q.n % 24 * .0035); q.mat.color.set(b.tint ?? '#ffffff'); q.mat.opacity = b.fade ?? 1; q.next -= dt; q.shown--; if (!q.size(this.w, this.h, u) && (q.next > 0 || q.shown < 0)) return; q.next = go || o.wing || o.bite || o.live || this.name.startsWith('hound') ? 0 : .06;
    const g = q.g, f = q.fine; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, q.canvas.width, q.canvas.height); g.setTransform(f, 0, 0, f, this.w / 2 * f, (this.h - 10) * f); if (!o.up && this.name !== 'toad') { ell(g, 0, 1, this.w * .24, 3.4); g.fillStyle = 'rgba(30,20,50,.24)'; g.fill(); }
    beast(g, this.name, { ...o, t: time + this.t0, go, p: this.p }); q.mat.map.needsUpdate = true;
  }
}

/** The small ones that live in a place: { kind, c0, c1, z, n }. They wander, peck and sit about, and birds and frogs get out of your way. */
export class Critters {
  constructor(list, mid, floor) { this.floor = floor; this.all = list.flatMap(({ kind, c0, c1 = c0, n = 1, z = -.7, s = .95, ...o }, i) => Array.from({ length: n }, (_, j) => { const x = mid(c0 + (c1 - c0) * (n > 1 ? (j + .5) / n : .5)); return { kind, o, s, a: mid(c0), b: mid(c1), x, y: floor(x), z: z - j % 3 * .16, face: (i + j) % 2 ? 1 : -1, wait: j * .7 + 1, v: 0, up: 0, body: new Beast(kind), fly: 0 }; })).filter((q) => q.y != null); }
  draw(b, dt, t, X, Y, hero, near) {
    for (const q of this.all) {
      const bird = COATS[q.kind].kind === 'bird' && q.kind !== 'hen', shy = hero && Math.abs(hero.x - q.x) < 70 && Math.abs(hero.y - q.y) < 60 && Math.abs(hero.vx) > 60;
      if (q.fly > 0) { q.fly -= dt; const down = q.fly < 1.6; if (bird) { q.x += q.face * dt * (down ? 60 : 170); q.up = clamp(q.up + (down ? -1 : 1) * dt * 210, 0, 330); if (down && q.up <= 0) q.fly = 0; else if (q.fly <= 0 && q.up > 0) q.fly = .1; } else { q.x += q.face * dt * 110; q.up = Math.max(0, S(clamp(1 - q.fly / .55) * Math.PI) * 34); if (q.fly <= 0) q.up = 0; } if (q.x < q.a - 90 || q.x > q.b + 90) q.face = q.x < q.a ? 1 : -1; q.v = 0; if (q.fly <= 0) { q.x = clamp(q.x, q.a, q.b); q.y = this.floor(q.x) ?? q.y; q.wait = 1 + Math.random() * 2; } }
      else if (shy && (bird || q.kind === 'frog')) { q.face = q.x > hero.x ? 1 : -1; q.fly = bird ? 5 : .55; }
      else if (q.a === q.b) q.v = 0; else if ((q.wait -= dt) > 0) q.v = 0; else if (q.kind === 'frog') { q.face = Math.random() < .5 ? -1 : 1; q.fly = .55; q.wait = 2; } else { q.v = bird ? .5 : .8; q.x += q.face * q.v * dt * 40; q.y = this.floor(q.x) ?? q.y; if (q.x < q.a || q.x > q.b) { q.face = q.x < q.a ? 1 : -1; } if (Math.random() < dt * .6) { q.wait = 1.5 + Math.random() * 4; if (Math.random() < .5) q.face *= -1; } }
      if (!near(q.x)) continue; const pk = (bird || q.kind === 'hen') && !q.v && !q.fly ? clamp(S(t * 2.2 + q.x) * 3 - 1.6) * (.7 + .3 * S(t * 17)) : 0; q.body.draw(b, dt, { ...q.o, x: X(q.x), y: Y(q.y - q.up), z: q.z, s: q.s, face: q.face, speed: q.v, time: t, wing: bird && q.fly ? 1 : 0, up: q.fly ? 1 : 0, peck: pk });
    }
  }
}
