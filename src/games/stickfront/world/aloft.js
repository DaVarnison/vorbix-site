// The islands as you'd see them from high up: the ground is laid out below you, and the houses still stand up. The front page flies over these.
import { rand } from './kit.js';
import { Art, INK, PICTURES, mix, picture, shade } from './paint.js';

/** What the ground is made of: [grass, a lighter patch, path, rock, deep rock]. */
const LAND = { highcrown: ['#8fb344', '#a8c65a', '#e2cda0', '#93694a', '#5f4a4c'], rootholm: ['#4f8f4c', '#6ba85a', '#b99a68', '#6d5440', '#40403f'], sunspire: ['#e8c47e', '#f2d798', '#f8e6b8', '#cf9250', '#8a5a40'], emberfell: ['#85787a', '#988a86', '#b8a696', '#5d5058', '#3a3242'], lostisle: ['#7f9f6a', '#94ae78', '#aaa392', '#74756c', '#4c5162'], pigeonrock: ['#9dae62', '#b3c278', '#dcc898', '#8f8a78', '#5a5562'], frostlight: ['#eef6ff', '#ffffff', '#cddcf0', '#8ea6c4', '#566c90'], glass: ['#ecd9a8', '#f6e8c2', '#fff3d4', '#c9a978', '#8a7470'], thistledown: ['#a39a58', '#b8ae6c', '#d8c494', '#7d6148', '#4f4040'], halfpenny: ['#a9b86a', '#bfcc82', '#dcc898', '#a07a4a', '#65504a'], crowsrest: ['#7f9a5a', '#93ab6c', '#b5a9a0', '#6d6270', '#443f56'], cogwater: ['#a89a78', '#baad8c', '#d0c0a0', '#7a6450', '#4c4048'], stair: ['#a3a2a8', '#b8b7bd', '#d0cfd4', '#77737e', '#4a4758'] };
const BIG = ['highcrown', 'rootholm', 'sunspire', 'emberfell', 'lostisle'];
/** How big a picture of an island is, in the painter's units, and where the middle of its ground is. */
export const FRAME = (name) => (BIG.includes(name) ? { w: 46, h: 42, x: 23, y: 21, rx: 21, ry: 9.4, deep: 10 } : { w: 26, h: 27, x: 13, y: 14.4, rx: 11.4, ry: 5.2, deep: 7.4 });

/** Paints an island from above. k: how finely. city: the Lost Isle, once it has one. */
export function above(name, k = .4, city = false) {
  const F = FRAME(name), { x: cx, y: cy, rx, ry, deep } = F, a = new Art(F.w, F.h, name.length * 13 + name.charCodeAt(1), 96 * k), g = a.g, R = rand(name.length * 71 + name.charCodeAt(2)), [turf, light, path, rock, low] = city ? ['#3f8f8a', '#58a89e', '#cfd8ee', '#6a63a8', '#3a3670'] : LAND[name], big = rx > 15, N = big ? 64 : 44, FACES = big ? 15 : 9;
  const rim = Array.from({ length: N }, (_, i) => { const t = i / N * 6.2832, q = 1 + Math.sin(t * 2 + 1) * .03 + Math.sin(t * 3 + name.length) * .04 + Math.sin(t * 7 + name.length * 2) * .018 + (R() - .5) * .018; return [cx + Math.cos(t) * rx * q, cy + Math.sin(t) * ry * q]; }), front = rim.filter((_, i) => i >= N / 2 && i < N).concat([rim[0]]), L = front[0], E = front.at(-1);
  // the rock underneath, coming down to a few points
  const under = []; for (let i = 0; i <= 15; i++) { const q = i / 15, m = Math.sin(q * Math.PI) ** .55, peak = i % 3 === 1 ? 1 : .7 + R() * .14; under.push([E[0] + (L[0] - E[0]) * q, cy - ry * .55 * m - deep * m * peak - (i % 15 ? .3 : 0)]); }
  const body = [...front, ...under.slice(1, -1)]; g.save(); a.path(body); const q = g.createLinearGradient(0, cy, 0, cy - ry - deep); q.addColorStop(.2, rock); q.addColorStop(1, low); g.fillStyle = q; g.fill(); g.clip();
  for (let i = 0; i < FACES; i++) { const b = ((i + .5) / FACES * 2 - 1) * .97, x = cx + b * rx, y = cy - ry * Math.sqrt(1 - b * b), w = rx * 2 / FACES, d = deep * (.5 + R() * .5) * (1 - b * b * .6), c = b < -.1 ? mix(rock, '#ffe9c0', .1 + R() * .12) : mix(rock, '#3a2a5e', .08 + b * .3 + R() * .08); a.part([[x - w * .55, y + 1], [x + w * .6, y + 1], [x + w * (.4 + R() * .3) - b * 1.4, y - d * .6], [x - b * 2.2, y - d], [x - w * (.4 + R() * .2) - b * 1.2, y - d * .5]], c, { line: .07, lo: .24, hi: .14, dots: 0 }); }
  g.fillStyle = 'rgba(58,36,104,.3)'; g.beginPath(); g.ellipse(cx + rx * .75, cy - ry - deep * .4, rx * .72, deep * 1.3, .3, 0, 7); g.fill(); g.restore();
  for (const [u, v, s] of big ? [[-.34, .36, 1], [.06, .5, -1], [.42, .3, 1]] : [[-.2, .34, 1], [.24, .4, -1]]) a.curl(cx + u * rx, cy - ry * Math.sqrt(1 - u * u) - deep * v, big ? .9 : .7, s, mix(rock, '#ffffff', .34), .15);
  a.path(body); g.lineWidth = .3; g.strokeStyle = INK; g.stroke(); g.lineWidth = .5; g.beginPath(); under.slice(0, 9).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
  // the ground, with its edge hanging over
  const lip = [...rim.slice(0, N / 2 + 1)]; for (let i = 0; i < front.length - 1; i++) for (let j = 1; j <= 3; j++) { const u = j / 3, [x0, y0] = front[i], [x1, y1] = front[i + 1]; lip.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - (i % 2 ? (j === 1 ? .75 : .3) : .1) - R() * .3]); }
  a.part(lip, turf, { line: .2, lo: .2, hi: .2, dots: 0 }); g.save(); a.path(rim); g.clip();
  const blob = (x, y, w, c, s = .42) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 9; i++) { const t = i / 9 * 6.283, r = w * (1 + Math.sin(t * 3 + x) * .12); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(t) * r, y + Math.sin(t) * r * s); } g.fill(); };
  for (let i = 0; i < (big ? 9 : 4); i++) { const t = R() * 6.28, r = Math.sqrt(R()) * .85; blob(cx + Math.cos(t) * rx * r, cy + Math.sin(t) * ry * r, (big ? 3 : 1.8) * (.6 + R() * .7), light); } g.fillStyle = 'rgba(70,44,120,.16)'; g.beginPath(); g.ellipse(cx + rx * .5, cy - ry * .9, rx * .9, ry * .7, .2, 0, 7); g.fill();
  /** A path: an inked edge, and the path on top. */
  const way = (pts, w, c = path) => { for (const [s, l] of [[INK, w + .16], [shade(c, -.14), w], [c, w * .74]]) { g.strokeStyle = s; g.lineWidth = l; g.lineJoin = g.lineCap = 'round'; g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); g.lineTo(...pts.at(-1)); g.stroke(); } };
  const ring = (x, y, w, c = path) => { a.round(x, y, w, w * .46, c, { dots: 0, line: .09 }); a.round(x, y, w * .62, w * .28, mix(c, '#ffffff', .25), { dots: 0, line: .05 }); }, X = (u) => cx + u * rx, Y = (v) => cy + v * ry;
  /** A field, lying flat, with its rows. */
  const field = (u, v, w, h, c, d) => { const p = [[X(u), Y(v)], [X(u + w), Y(v)], [X(u + w) + h * 1.2, Y(v + h)], [X(u) + h * 1.2, Y(v + h)]]; a.part(p, c, { line: .07, dots: 0, lo: .15 }); g.strokeStyle = d; g.lineWidth = .16; for (let i = 1; i < 7; i++) { const q = i / 7, x = X(u + w * q); g.beginPath(); g.moveTo(x, Y(v) + .18); g.lineTo(x + h * 1.2, Y(v + h) - .18); g.stroke(); } };
  const things = [], put = (n, o, u, v, s = .5) => things.push([n, o, X(u), Y(v), s * 1.28]), wood = (kind, list, s) => list.forEach(([u, v], i) => put(kind, { n: i }, u, v, s * (.86 + (i * 37 % 10) / 32)));
  PLANS[city ? 'city' : name]({ a, g, X, Y, way, ring, field, put, wood, blob, light, path, rx, ry });
  g.restore();
  things.sort((p, q) => q[3] - p[3]); for (const [n, o, x, y, s] of things) {
    if (n === 'shard') { shard(a, x, y, o); continue; }
    const p = picture(n, o, Math.min(1, k * s * 1.7)); g.save(); g.fillStyle = 'rgba(52,32,92,.3)'; g.beginPath(); g.ellipse(x + p.w * s * .16, y + .05, p.w * s * .5, Math.min(1.3, p.w * s * .15), 0, 0, 7); g.fill(); g.translate(x - p.w * s / 2, y + p.h * s); g.scale(1, -1); g.imageSmoothingQuality = 'high'; g.drawImage(p.canvas, 0, 0, p.w * s, p.h * s); g.restore();
  }
  return a;
}
/** A tall splinter of glass, sticking up out of the sand. */
function shard(a, x, y, { h, w, l }) { a.g.fillStyle = 'rgba(52,32,92,.26)'; a.g.beginPath(); a.g.ellipse(x + w, y, w * 1.9, w * .5, 0, 0, 7); a.g.fill(); a.part([[x - w, y], [x + w, y - .2], [x + w * .8 + l, y + h * .74], [x + l * 1.3, y + h], [x - w * .8 + l, y + h * .7]], '#8fdde6', { lo: .2, dots: 0, line: .1 }); a.part([[x + w * .1, y], [x + w * .9, y - .1], [x + w * .7 + l, y + h * .72], [x + l * 1.2, y + h * .92]], '#d8fbff', { line: 0, lo: 0, hi: 0, dots: 0 }); }
const H = (nation, n, floors = 1, more = {}) => ['house', { nation, w: 4 + n % 3 * .6, floors, n, ...more }];
/** What stands where. u goes from -1 on the left to 1 on the right, v from -1 at the front to 1 at the back. */
const PLANS = {
  highcrown({ way, ring, field, put, wood, X, Y }) {
    field(-.86, .02, .2, .3, '#e3c04e', '#b8922e'); field(-.78, -.38, .22, .28, '#7fa838', '#5c8128'); field(.6, .2, .2, .28, '#e3c04e', '#b8922e');
    way([[X(0), Y(.5)], [X(.02), Y(.1)], [X(-.02), Y(-.4)], [X(.04), Y(-1.1)]], 1.5); way([[X(-.92), Y(-.1)], [X(-.4), Y(-.3)], [X(0), Y(-.12)], [X(.4), Y(-.28)], [X(.95), Y(-.05)]], 1.1); ring(X(0), Y(-.16), 3);
    put('castle', {}, 0, .42, .5); for (const [u, v, n, f, o] of [[-.62, .5, 1, 2], [-.46, .3, 2, 2], [.46, .34, 3, 2], [.62, .56, 4, 2], [-.36, -.06, 5, 2], [-.2, .02, 6, 1], [.2, 0, 7, 1], [.37, -.02, 8, 2], [.56, -.08, 0, 1, { sign: 'POTIONS' }], [-.3, -.62, 1, 2], [-.14, -.74, 3, 1], [.19, -.7, 5, 1], [.36, -.58, 2, 2], [-.55, -.16, 4, 1]]) put(...H('aurel', n, f, o), u, v, .56); put('fountain', {}, 0, -.24, .5); put('windmill', { nation: 'aurel' }, -.76, .34, .62);
    wood('tree', [[-.3, .74], [-.2, .84], [.24, .8], [.36, .72], [.8, .34], [.86, .12], [.76, -.12], [-.9, -.06], [-.5, -.52], [-.44, -.66], [.52, -.52], [.62, -.4], [.7, -.5], [0.06, -.86], [-.05, -.9]], .5);
  },
  rootholm({ blob, way, put, wood, X, Y, ring }) {
    way([[X(-.94), Y(-.06)], [X(-.5), Y(-.34)], [X(-.1), Y(-.24)], [X(.3), Y(-.46)], [X(.92), Y(-.14)]], 1.1); way([[X(0), Y(.2)], [X(-.06), Y(-.1)], [X(-.1), Y(-.3)]], 1.1); ring(X(-.06), Y(-.3), 2.3, '#c4a876'); blob(X(-.62), Y(.14), 3, '#2b1a33'); blob(X(-.62), Y(.14), 2.86, '#4aa7a6'); blob(X(-.66), Y(.18), 1.5, '#7fd0c6');
    put('rootanchor', { lit: true }, 0, .24, .62); for (const [u, v, n] of [[-.3, -.02, 1], [.32, .04, 2], [.5, -.2, 3], [-.52, -.24, 4], [-.24, -.62, 5], [.14, -.68, 0], [.4, -.6, 6]]) put('leafhut', { n }, u, v, .6);
    wood('jungletree', [[-.74, .52], [-.52, .7], [.5, .66], [.74, .46], [.86, .1]], .36); wood('palm', [[-.88, .04], [-.42, .06], [.7, -.14], [-.66, -.42], [.02, -.82]], .6); wood('glowcap', [[-.1, -.5], [.24, -.34], [.6, -.44], [-.4, -.46]], .66);
  },
  sunspire({ a, way, put, wood, X, Y, ring, g }) {
    const river = [[X(-.6), Y(1.2)], [X(-.42), Y(.5)], [X(-.2), Y(.1)], [X(-.34), Y(-.4)], [X(-.24), Y(-1.3)]]; way(river, 2.5, '#5cc4dc'); way(river.map(([x, y]) => [x - .4, y]), .3, '#d8f6fb');
    way([[X(-.95), Y(-.1)], [X(-.4), Y(-.12)], [X(.2), Y(-.24)], [X(.94), Y(-.02)]], 1); ring(X(.24), Y(-.3), 2.6); a.box(X(-.4), Y(-.2), 4.6, .8, '#c98a50', { inside: a.boards('#c98a50', .6) });
    put('pyramid', {}, .06, .3, .7); put('palace', {}, .6, .22, .4); put('obelisk', {}, .3, .06, .66); put('obelisk', {}, -.12, .02, .6); for (const [u, v, n, f] of [[-.72, .3, 1, 1], [-.86, .02, 2, 1], [-.62, -.02, 3, 2], [-.66, -.46, 4, 1], [-.46, -.62, 5, 1], [.02, -.6, 6, 2], [.2, -.76, 1, 1], [.42, -.56, 2, 2], [.6, -.42, 3, 1], [.78, -.24, 4, 1]]) put(...H('sun', n, f), u, v, .54);
    wood('palm', [[-.5, .62], [-.22, .56], [-.38, -.02], [-.14, -.44], [-.18, -.74], [.86, .2], [.34, .62], [.54, -.12], [-.34, .2]], .62);
  },
  emberfell({ way, put, wood, X, Y, ring }) {
    way([[X(.26), Y(.1)], [X(.1), Y(-.2)], [X(.3), Y(-.6)], [X(.16), Y(-1.2)]], 1.5, '#ff8a3c'); way([[X(.24), Y(.05)], [X(.11), Y(-.22)], [X(.28), Y(-.6)], [X(.17), Y(-1.2)]], .4, '#ffe07a'); way([[X(-.94), Y(-.1)], [X(-.5), Y(-.32)], [X(-.1), Y(-.2)]], 1.1); ring(X(-.5), Y(-.34), 2.6);
    put('volcano', {}, .14, .16, .6); for (const [u, v, n] of [[-.72, .22, 1], [-.5, .06, 2], [-.8, -.12, 3], [-.26, -.16, 4], [-.34, -.62, 5], [-.62, -.52, 0], [.5, -.12, 2], [.7, .06, 1], [.62, -.46, 3]]) put(...H('ember', n), u, v, .6); for (const [u, v] of [[-.12, -.56], [.44, -.6], [.86, .02]]) put('rune', {}, u, v, .74);
    wood('tree', [[-.62, .56], [-.76, .46], [.74, .4], [-.92, .08], [-.08, -.84], [.36, -.8]], .44);
  },
  lostisle({ way, put, wood, X, Y, ring }) { way([[X(-.94), Y(-.1)], [X(-.3), Y(-.3)], [X(.3), Y(-.2)], [X(.94), Y(-.06)]], 1.1); ring(X(0), Y(-.24), 2.8); put('gatehouse', {}, .1, .26, .8); put('oldoak', {}, -.4, .2, .7); for (const [u, v, n] of [[-.66, -.02, 1], [-.3, -.5, 2], [.36, -.46, 3], [.6, .06, 4]]) put(...H('farm', n, 2), u, v, .56); wood('tree', [[-.8, .2], [.8, .24], [.5, .54], [-.06, -.8], [.7, -.4]], .5); },
  city({ way, put, X, Y, ring, wood }) {
    way([[X(-.94), Y(-.1)], [X(-.3), Y(-.34)], [X(.3), Y(-.3)], [X(.94), Y(-.06)]], 1.3); way([[X(0), Y(.3)], [X(.02), Y(-.3)], [X(-.02), Y(-1.1)]], 1.3); ring(X(0), Y(-.26), 3.4, '#dfe6f6'); put('bigstone', { h: 11 }, 0, .02, .86);
    for (const [u, v, c, s] of [[-.6, .4, '#2ff0c8', .6], [-.32, .52, '#ff5fa8', .54], [.34, .5, '#9a86ff', .58], [.64, .34, '#3fb8ff', .54]]) put('jettower', { c }, u, v, s); for (const [u, v, c, h] of [[-.76, -.06, '#ffd24a', 4], [-.46, -.1, '#3fb8ff', 5], [.46, -.08, '#ff5fa8', 5], [.76, -.04, '#2ff0c8', 4], [-.44, -.64, '#ff5fa8', 3.6], [.42, -.62, '#ffd24a', 3.8]]) put('jethome', { c, h }, u, v, .54); wood('tree', [[-.22, -.72], [.2, -.76], [-.9, .1]], .44);
  },
  pigeonrock({ way, put, wood, X, Y, field }) { field(-.7, -.36, .4, .4, '#e3c04e', '#b8922e'); way([[X(.9), Y(0)], [X(.3), Y(-.3)], [X(-.1), Y(-.1)]], .9); put('windmill', {}, .32, .18, .9); put(...H('farm', 2, 2), -.26, .12, .62); put(...H('farm', 1), .5, -.4, .56); wood('tree', [[-.6, .4], [.7, .3], [-.1, -.7], [-.8, .1]], .5); },
  frostlight({ way, put, wood, X, Y }) { way([[X(-.9), Y(-.1)], [X(-.2), Y(-.4)], [X(.3), Y(-.1)]], .9); put('lighthouse', {}, .3, .06, .82); put(...H('aurel', 3), -.32, -.02, .62); wood('tree', [[-.66, .34], [-.1, .56], [.74, .2], [.6, -.4], [-.6, -.44]], .52); },
  glass({ a, X, Y, way, put }) { way([[X(-.9), Y(0)], [X(0), Y(-.4)], [X(.9), Y(-.1)]], .9); for (const [u, v, h, w, l] of [[-.1, .5, 8, 1.1, .5], [.34, .4, 6, 1, .8], [-.5, .2, 5, 1, -.6], [.6, 0, 4.4, .8, .4], [.06, -.1, 5.4, 1, -.3], [-.24, -.5, 3.4, .7, .3]]) put('shard', { h, w, l }, u, v, 1); },
  crowsrest({ way, put, wood, X, Y }) { way([[X(-.9), Y(-.1)], [X(0), Y(-.4)], [X(.2), Y(.1)]], .9); put('gatehouse', {}, .12, .1, .8); put('rune', { n: 1 }, -.5, -.1, .8); wood('tree', [[-.7, .3], [.7, .2], [.5, -.4], [-.2, .6]], .5); },
  halfpenny({ way, put, wood, X, Y }) { way([[X(-.9), Y(0)], [X(-.2), Y(-.4)], [X(.8), Y(-.2)]], .9); put('oldoak', {}, .3, .1, .52); put('well', {}, -.34, -.1, .9); wood('tree', [[-.7, .3], [.76, -.2], [0, .6]], .46); },
  thistledown({ way, put, wood, X, Y }) { way([[X(-.9), Y(0)], [X(0), Y(-.3)], [X(.8), Y(-.1)]], .9); put(...H('farm', 1), .3, .04, .66); wood('tree', [[-.5, .3], [.7, .3], [-.3, -.5]], .5); },
  cogwater({ way, put, wood, X, Y }) { way([[X(-.9), Y(0)], [X(0), Y(-.3)], [X(.9), Y(0)]], .9); for (const [u, v, n] of [[-.4, .2, 1], [.1, .3, 2], [.5, .02, 3], [-.1, -.42, 4]]) put(...H('ember', n, 2), u, v, .56); wood('tree', [[-.76, .1], [.7, .4]], .44); },
  stair({ put, X, Y, a, ring }) { ring(X(0), Y(-.05), 4.4, '#4a4770'); for (const [u, v] of [[-.56, .1], [-.3, .44], [.3, .44], [.56, .1], [-.42, -.4], [.42, -.4]]) put('rune', {}, u, v, .7); },
};

/** A cloud cut out of paper, with the wind pulling its tail out to the left. hi and lo: its light and its shade. */
export function cloud(n, { hi = '#ffffff', lo = '#b9c6ee', edge = '#8c9bd2', k = 24, tail = true } = {}) {
  const W = 20, a = new Art(W, 9, n + 3, k), g = a.g, R = rand(n * 97 + 13), puffs = []; for (let i = 0; i < 8; i++) { const q = (i + .5) / 8; puffs.push([5 + q * 12.6, 3 + R() * .5 + Math.sin(q * 3.14) * .5, .8 + Math.sin(q * 2.7 + .35) * (1.25 + R() * .8)]); } for (let i = 0; i < 3; i++) puffs.push([8 + i * 2.7 + R(), 5 + R() * .5, 1.1 + R() * .7]);
  const wisps = tail ? [[.5, 2.7, 3.6], [2.1, 3.5, 2.4], [2.3, 2, 2.6]] : [], all = (dx, dy, grow) => { g.beginPath(); for (const [x, y, r] of puffs) { g.moveTo(x + dx + r + grow, y + dy); g.arc(x + dx, y + dy, r + grow, 0, 7); } g.fill(); for (const [x, y, w] of wisps) { const t = .34 + grow; g.beginPath(); g.moveTo(x - grow * 2, y + dy); g.quadraticCurveTo(x + w, y + dy + t * 1.6, x + w + 6 + grow, y + dy + .3); g.quadraticCurveTo(x + w + 1, y + dy - t * 1.2, x - grow * 2, y + dy); g.fill(); } };
  g.fillStyle = edge; all(.05, -.07, .15); g.fillStyle = lo; all(0, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = mix(lo, hi, .5); all(-.2, .5, -.04); g.fillStyle = hi; all(-.42, 1.02, -.1); g.globalCompositeOperation = 'source-over';
  g.lineCap = 'round'; for (const [i, s, z] of [[[2, 1, .5], [9, -1, .62]], [[5, -1, .66]], [[8, 1, .6], [4, 1, .4]], [[10, 1, .6]]][n % 4]) { const [x, y, r] = puffs[i], c = r * z; g.beginPath(); for (let j = 0; j <= 20; j++) { const q = j / 20, t = -2.6 + q * 6.4, m = c * (1.2 - q * .92); g.lineTo(x + s * Math.cos(t) * m, y + Math.sin(t) * m); } g.strokeStyle = mix(lo, edge, .55); g.lineWidth = .16; g.stroke(); } return a;
}
PICTURES.cloud = ({ n = 1 }) => cloud(n, { k: 76 }); // one to fall past
/** A line of wind: a long lazy stroke that ends in our curl. */
export function gust(n) {
  const a = new Art(26, 7, n + 1, 22), g = a.g, up = n % 2 ? -1 : 1, y0 = up > 0 ? 2.4 : 4.6, pts = []; for (let i = 0; i <= 40; i++) { const q = i / 40; pts.push([.6 + q * 19, y0 + Math.sin(q * 5 + n) * .5 * (1 - q * .6)]); } const [x, y] = pts.at(-1); for (let i = 1; i <= 34; i++) { const q = i / 34, r = 2 * (1 - q * .82), t = -1.57 + q * 7.4; pts.push([x + Math.cos(t) * r, y + up * (2 + Math.sin(t) * r)]); }
  g.lineCap = 'round'; for (const [c, w] of [['rgba(120,138,206,.75)', 2], ['#ffffff', 1]]) for (let i = 1; i < pts.length; i++) { const q = i / pts.length; g.strokeStyle = c; g.lineWidth = (.1 + Math.sin(Math.min(1, q * 1.12) * 3.0) * .24) * w; g.beginPath(); g.moveTo(...pts[i - 1]); g.lineTo(...pts[i]); g.stroke(); } return a;
}
