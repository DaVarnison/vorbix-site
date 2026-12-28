// Draws the battle onto a canvas from sim snapshots. Everything is drawn in code: no image files.
import { FACTIONS, MAPS, RULES, WORLD_W } from './data.js';
import { KEEP_D, MINE_D, fromEdge } from './sim.js';

export const VIEW_H = 540;
const GROUND = 408;      // y of the back lane
const LANES = 74;        // depth of the battlefield
const laneY = (z) => GROUND + z * LANES;
const TAU = Math.PI * 2;

const LOOKS = {
  hills:  { sky: ['#8fc7e8', '#d9eef0'], sun: ['#fff6cf', 1220, 120, 46], far: '#a4c9bd', mid: '#7fb08f', ground: ['#6a9c5b', '#48773f'], line: '#89b974', ink: '#1a2230', stone: '#8c8f9c', stoneDark: '#666a78' },
  snow:   { sky: ['#7d98bd', '#dbe6f1'], sun: ['#ffffff', 380, 110, 34], far: '#a9bdd6', mid: '#8aa3c1', ground: ['#eff5fa', '#bccee0'], line: '#ffffff', ink: '#17202f', stone: '#8693a8', stoneDark: '#637087' },
  canyon: { sky: ['#f0a765', '#fbe0b0'], sun: ['#fff1c9', 800, 190, 62], far: '#dc9763', mid: '#bd6d45', ground: ['#cf8a55', '#995a34'], line: '#e6a973', ink: '#27160f', stone: '#a88470', stoneDark: '#7d5c4b' },
  neon:   { sky: ['#0a0d26', '#3a2464'], sun: ['#ff7ac0', 1130, 130, 50], far: '#1b1c48', mid: '#12132f', ground: ['#262a52', '#13152f'], line: '#3fd0c9', ink: '#eef0ff', stone: '#4b4f80', stoneDark: '#33365f' },
};

const rand = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** Paints the parts of a map that never move. */
export function paintScenery(ctx, mapKey) {
  const look = LOOKS[MAPS[mapKey].look], name = MAPS[mapKey].look, R = rand(name.length * 991 + 7);
  const poly = (color, pts) => {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(-10, VIEW_H);
    for (const [x, y] of pts) ctx.lineTo(x, y);
    ctx.lineTo(WORLD_W + 10, VIEW_H); ctx.fill();
  };
  const grad = (y0, y1, a, b) => { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };

  ctx.fillStyle = grad(0, GROUND, ...look.sky); ctx.fillRect(0, 0, WORLD_W, VIEW_H);
  const [sc, sx, sy, sr] = look.sun;
  ctx.fillStyle = sc;
  for (const [k, a] of [[2.6, .10], [1.7, .16], [1, .95]]) { ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(sx, sy, sr * k, 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1;

  if (name === 'neon') {
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 90; i++) { ctx.globalAlpha = .2 + R() * .6; ctx.fillRect(R() * WORLD_W, R() * 230, 1.6, 1.6); }
    ctx.globalAlpha = 1;
    for (const [color, min, max, lit] of [[look.far, 130, 270, .3], [look.mid, 60, 190, .55]]) {
      for (let x = -20; x < WORLD_W;) {
        const w = 46 + R() * 62, h = min + R() * (max - min);
        ctx.fillStyle = color; ctx.fillRect(x, GROUND - h, w, h + 20);
        for (let wy = GROUND - h + 12; wy < GROUND - 16; wy += 15) for (let wx = x + 8; wx < x + w - 9; wx += 13) {
          if (R() > .33) continue;
          ctx.globalAlpha = lit; ctx.fillStyle = ['#ffd98a', '#7fe6df', '#b7a9ff', '#ff9bd0'][Math.floor(R() * 4)];
          ctx.fillRect(wx, wy, 5, 7); ctx.globalAlpha = 1;
        }
        x += w + 4 + R() * 12;
      }
    }
  } else if (name === 'canyon') {
    for (const [color, base, h] of [[look.far, 330, 130], [look.mid, 375, 120]]) {
      const pts = []; let x = -10;
      while (x < WORLD_W + 10) {
        const top = base - R() * h, w = 80 + R() * 130;
        pts.push([x, base + 12], [x + 14, top], [x + w, top + R() * 8], [x + w + 18, base + 12]);
        x += w + 40 + R() * 110;
      }
      poly(color, pts);
    }
  } else {
    const sharp = name === 'snow';
    for (const [color, base, h, step] of [[look.far, 290, 150, sharp ? 95 : 25], [look.mid, 355, 85, sharp ? 60 : 25]]) {
      const pts = [], a = R() * 9, b = R() * 9;
      for (let x = -10, i = 0; x <= WORLD_W + step; x += step, i++) {
        pts.push([x, sharp ? base - (i % 2 ? h * (.35 + R() * .65) : R() * h * .25) : base - h * (.35 + .3 * Math.sin(x / 170 + a) + .2 * Math.sin(x / 71 + b))]);
      }
      poly(color, pts);
      if (sharp) for (let i = 1; i < pts.length - 1; i += 2) {
        const [px, py] = pts[i];
        ctx.fillStyle = '#fff'; ctx.globalAlpha = .8; ctx.beginPath(); ctx.moveTo(px, py);
        ctx.lineTo(px - 15, py + 24); ctx.lineTo(px - 4, py + 17); ctx.lineTo(px + 4, py + 26); ctx.lineTo(px + 14, py + 21); ctx.fill(); ctx.globalAlpha = 1;
      }
    }
    for (let i = 0; i < 34; i++) {   // tree line
      const x = R() * WORLD_W, s = 26 + R() * 34, y = GROUND - 8;
      ctx.fillStyle = sharp ? '#5d7796' : '#4f8462';
      if (sharp || R() > .5) for (const k of [1, .72, .46]) {
        ctx.beginPath(); ctx.moveTo(x - s * .34 * k, y - s * (1 - k) * 1.2); ctx.lineTo(x, y - s * (1.55 - k * .35)); ctx.lineTo(x + s * .34 * k, y - s * (1 - k) * 1.2); ctx.fill();
      } else { ctx.beginPath(); ctx.arc(x, y - s * .75, s * .38, 0, TAU); ctx.fill(); ctx.fillRect(x - 2, y - s * .5, 4, s * .5); }
    }
  }

  ctx.fillStyle = grad(GROUND - 14, VIEW_H, ...look.ground); ctx.fillRect(0, GROUND - 14, WORLD_W, VIEW_H);
  ctx.fillStyle = look.line; ctx.globalAlpha = name === 'neon' ? .9 : .7; ctx.fillRect(0, GROUND - 14, WORLD_W, 3); ctx.globalAlpha = 1;
  for (let i = 0; i < 150; i++) {    // ground detail
    const x = R() * WORLD_W, y = GROUND + R() * (VIEW_H - GROUND);
    ctx.globalAlpha = .35;
    if (name === 'neon') { if (i < 26) { ctx.fillStyle = look.line; ctx.fillRect(i * 64, GROUND + 40, 30, 2); } }
    else if (name === 'hills') {
      ctx.strokeStyle = '#2f5a2c'; ctx.lineWidth = 1.5; ctx.beginPath();
      for (const d of [-3, 0, 3]) { ctx.moveTo(x + d * .5, y); ctx.lineTo(x + d, y - 6); } ctx.stroke();
    } else { ctx.fillStyle = name === 'snow' ? '#8fa9c6' : '#6e3d22'; ctx.beginPath(); ctx.ellipse(x, y, 3 + R() * 9, 1.5, 0, 0, TAU); ctx.fill(); }
  }
  ctx.globalAlpha = 1;

  for (const side of [0, 1]) {       // gold mines
    const x = fromEdge(side, MINE_D), y = GROUND + 8;
    ctx.fillStyle = look.stoneDark;
    ctx.beginPath(); ctx.moveTo(x - 52, y); ctx.lineTo(x - 38, y - 36); ctx.lineTo(x - 8, y - 56); ctx.lineTo(x + 26, y - 43); ctx.lineTo(x + 52, y); ctx.fill();
    ctx.fillStyle = look.stone;
    ctx.beginPath(); ctx.moveTo(x - 38, y - 36); ctx.lineTo(x - 8, y - 56); ctx.lineTo(x + 2, y - 28); ctx.lineTo(x - 22, y - 10); ctx.fill();
    for (const [dx, dy, r] of [[-22, -24, 7], [8, -36, 6], [24, -16, 8], [-2, -12, 6], [-38, -9, 5]]) {
      ctx.fillStyle = '#ffd257'; ctx.beginPath(); ctx.moveTo(x + dx, y + dy - r); ctx.lineTo(x + dx + r, y + dy); ctx.lineTo(x + dx, y + dy + r); ctx.lineTo(x + dx - r, y + dy); ctx.fill();
      ctx.fillStyle = '#fff3bd'; ctx.beginPath(); ctx.moveTo(x + dx, y + dy - r); ctx.lineTo(x + dx + r * .45, y + dy); ctx.lineTo(x + dx - r * .5, y + dy - r * .1); ctx.fill();
    }
  }
}

const line = (ctx, pts) => { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.stroke(); };
/** A two-part limb from a to b that bends at the knee/elbow. */
function limb(ctx, ax, ay, bx, by, len, bend) {
  const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || .01;
  const h = Math.sqrt(Math.max(0, len * len - d * d / 4)) * bend;
  line(ctx, [ax, ay, ax + dx / 2 - dy / d * h, ay + dy / 2 + dx / d * h, bx, by]);
}

/**
 * One stick figure, feet at 0,0, facing right.
 * kind: unit type, or a captain's weapon. swing: 0–1 while attacking.
 */
export function drawFighter(ctx, { kind, colors, ink, walk = 0, moving = false, swing = 0, dig = false, carry = false, captain = false, time = 0 }) {
  const steel = ink === '#eef0ff' ? '#c9d4ff' : '#eef2f7';
  const wood = '#8a5c34';
  const p = walk, sway = moving ? Math.sin(p) : 0;
  const hit = swing ? (swing < .49 ? swing / .49 * -1 : 1 - (swing - .49) / .51) : 0; // -1 wind-up … 1 struck
  const lean = moving ? 3.5 : 0, hipY = -19 + (moving ? Math.abs(Math.cos(p)) * 1.3 : Math.sin(time * 2.4) * .3);
  const neckX = lean + (hit > 0 ? 4 * hit : hit * 2), neckY = hipY - 17;

  if (captain) {                     // cape
    ctx.fillStyle = colors.dark; ctx.beginPath(); ctx.moveTo(neckX - 1, neckY + 1);
    ctx.quadraticCurveTo(-9 - lean, hipY - 6, -13 - (moving ? 7 : 0) + Math.sin(time * 6 + p) * 2, -7);
    ctx.lineTo(-3, -9); ctx.lineTo(neckX + 1, neckY + 8); ctx.fill();
  }
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.strokeStyle = ink; ctx.lineWidth = kind === 'crusher' ? 4.6 : 3.4;
  const foot = (a) => (moving ? [Math.sin(a) * 9, -Math.max(0, Math.cos(a)) * 5] : [Math.sin(a) >= 0 ? 5 : -5, 0]);
  const f1 = foot(p), f2 = foot(p + Math.PI);
  if (!moving) f2[0] = -f1[0];
  limb(ctx, 0, hipY, f1[0], f1[1], 10.5, -1); limb(ctx, 0, hipY, f2[0], f2[1], 10.5, -1);
  line(ctx, [0, hipY, neckX, neckY]);
  ctx.strokeStyle = colors.color; ctx.lineWidth += 1.6; // tunic, so sides read at a glance
  line(ctx, [neckX * .3, hipY - 4, neckX * .9, neckY + 3]);
  ctx.strokeStyle = ink; ctx.lineWidth -= 1.6;

  const sx = neckX, sy = neckY + 3;
  const arm = (hx, hy, bend = 1) => limb(ctx, sx, sy, hx, hy, 9, bend);
  const held = (hx, hy, ang, fn) => { ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang); fn(); ctx.restore(); ctx.strokeStyle = ink; };
  const rot = (rest, up, down) => (hit < 0 ? rest + (up - rest) * -hit : swing ? rest + (down - rest) * hit : rest);

  if (kind === 'miner') {
    const s = dig ? Math.sin(time * 9) : 0, hx = sx + 10 + s * 2, hy = sy + 5 + s * 6;
    arm(hx - 5, hy + 3); arm(hx, hy);
    if (carry) { ctx.fillStyle = '#ffd257'; ctx.beginPath(); ctx.arc(sx - 8, sy + 5, 6.5, 0, TAU); ctx.fill(); }
    held(hx, hy, dig ? -.5 + s * .8 : -.9, () => {
      ctx.lineWidth = 2.4; ctx.strokeStyle = wood; line(ctx, [-6, 0, 16, 0]);
      ctx.strokeStyle = steel; ctx.beginPath(); ctx.arc(7, 0, 11, -.75, .75); ctx.stroke();
    });
  } else if (kind === 'blade' || kind === 'sword') {
    const a = rot(-.95, -2.5, .75), hx = sx + 9 + Math.cos(a) * 3 + (hit > 0 ? 4 * hit : 0), hy = sy + 5 + Math.sin(a) * 5;
    arm(sx - 7 + sway * 2, sy + 11); arm(hx, hy);
    held(hx, hy, a, () => { ctx.lineWidth = 3; ctx.strokeStyle = steel; line(ctx, [3, 0, captain ? 26 : 21, 0]); ctx.lineWidth = 2.6; ctx.strokeStyle = '#d9b97a'; line(ctx, [3, -4, 3, 4]); });
    if (hit > 0) { ctx.globalAlpha *= .5 * hit; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sx + 5, sy + 4, 27, -1.3, .8); ctx.stroke(); ctx.globalAlpha /= .5 * hit; }
  } else if (kind === 'guard' || kind === 'spear') {
    const push = hit < 0 ? hit * 7 : hit * 13, hx = sx + 6 + push, hy = sy + 9;
    arm(hx, hy);
    held(hx, hy, -.06, () => {
      ctx.lineWidth = 2.6; ctx.strokeStyle = wood; line(ctx, [-20, 0, 30, 0]);
      ctx.fillStyle = steel; ctx.beginPath(); ctx.moveTo(29, -4); ctx.lineTo(41, 0); ctx.lineTo(29, 4); ctx.fill();
    });
    if (kind === 'guard') {
      ctx.fillStyle = colors.color; ctx.strokeStyle = colors.dark; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(sx + 11, sy + 9, 7, 14, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = steel; ctx.beginPath(); ctx.arc(sx + 12, sy + 9, 2.6, 0, TAU); ctx.fill();
    } else arm(hx - 9, hy + 1);
  } else if (kind === 'archer' || kind === 'bow') {
    const draw = hit < 0 ? -hit * 9 : 0, bx = sx + 13, by = sy + 1;
    arm(bx, by, .3); arm(swing ? bx - 5 - draw : sx + 4, swing ? by : sy + 11);
    ctx.lineWidth = 2.8; ctx.strokeStyle = wood; ctx.beginPath(); ctx.arc(bx - 9, by, 15, -1.05, 1.05); ctx.stroke();
    ctx.lineWidth = 1; ctx.strokeStyle = steel; line(ctx, [bx - 1.5, by - 13, bx - 1.5 - draw, by, bx - 1.5, by + 13]);
    if (hit < 0) { ctx.lineWidth = 1.8; line(ctx, [bx - draw, by, bx + 12, by]); }
    ctx.lineWidth = 3; ctx.strokeStyle = colors.dark; line(ctx, [sx - 6, sy - 1, sx - 9, sy + 12]);
  } else if (kind === 'bomber') {
    const a = rot(.7, -2.6, .3), hx = sx + Math.cos(a) * 13, hy = sy + Math.sin(a) * 13;
    arm(sx - 6, sy + 11); arm(hx, hy);
    if (hit <= 0) {
      ctx.fillStyle = '#20232f'; ctx.strokeStyle = steel; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(hx, hy - 3, 5.5, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffb13d'; ctx.beginPath(); ctx.arc(hx + 3, hy - 10, 1.8 + Math.sin(time * 20) * .6, 0, TAU); ctx.fill();
    }
  } else {                           // crusher, or a hammer captain
    const a = rot(-1.15, -2.5, .7), hx = sx + 8 + Math.cos(a) * 3, hy = sy + 6 + Math.sin(a) * 5;
    arm(hx - 4, hy + 4); arm(hx, hy);
    held(hx, hy, a, () => {
      ctx.lineWidth = 3; ctx.strokeStyle = wood; line(ctx, [-9, 0, 23, 0]);
      ctx.fillStyle = steel; ctx.fillRect(19, -9, 11, 18); ctx.fillStyle = colors.color; ctx.fillRect(19, -9, 11, 4);
    });
  }

  ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(neckX + 1, neckY - 6, 6.6, 0, TAU); ctx.fill();
  ctx.strokeStyle = colors.color; ctx.lineWidth = 3;    // headband
  line(ctx, [neckX - 5, neckY - 7.5, neckX + 7, neckY - 7.5]);
  ctx.lineWidth = 2; line(ctx, [neckX - 5, neckY - 7.5, neckX - 11, neckY - 5 + Math.sin(time * 7 + p) * 1.6]);
  if (kind === 'miner') { ctx.fillStyle = '#e8b13a'; ctx.beginPath(); ctx.arc(neckX + 1, neckY - 8, 7.4, Math.PI, 0); ctx.fill(); }
  if (captain) {
    ctx.fillStyle = '#ffd257'; ctx.beginPath(); ctx.moveTo(neckX - 6, neckY - 11);
    for (const [x, y] of [[-6, -19], [-2.5, -15], [1, -21], [4.5, -15], [8, -19], [8, -11]]) ctx.lineTo(neckX + x, neckY + y);
    ctx.fill();
  }
}

const SIZE = { crusher: 1.5, captain: 1.22, guard: 1.1, miner: .98 };
export const sizeOf = (type) => SIZE[type] ?? 1.05;

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d');
    this.bg = document.createElement('canvas');
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    new ResizeObserver(() => { this.dirty = true; }).observe(canvas);
  }

  start({ map, factions, weapons, me }) {
    Object.assign(this, { map, me, weapons, factions: factions.map((f) => FACTIONS[f]), look: LOOKS[MAPS[map].look] });
    this.prev = this.cur = null; this.fx = []; this.walks = new Map(); this.shake = 0; this.dirty = true;
    this.cam = me == null ? WORLD_W / 2 : fromEdge(me, 300);
  }

  /** Newest snapshot in; frames in between are blended over `gap` seconds. */
  push(snap, gap, now) {
    this.prev = this.cur ?? snap; this.cur = snap; this.gap = gap; this.at = now;
    this.old = new Map(this.prev.u.map((u) => [u[0], u])); this.oldShots = new Map(this.prev.p.map((p) => [p[0], p]));
    for (const e of snap.e) this.effect(e, now);
  }

  effect(e, now) {
    const [k, x, z] = e;
    const add = (o) => this.fx.length < 260 && this.fx.push({ born: now, ...o });
    const spray = (n, y, color, power) => { for (let i = 0; i < n; i++) add({ k: 'bit', x, y, vx: (Math.random() - .5) * power, vy: -Math.random() * power, life: .3 + Math.random() * .3, color }); };
    if (k === 'hit') spray(4, laneY(z) - 26, '#fff4d6', 130);
    else if (k === 'keep') spray(5, laneY(.5) - 40, this.look.stone, 170);
    else if (k === 'slam') { add({ k: 'ring', x, y: laneY(z), r: 48, life: .35, color: '#ffffff' }); this.shake = Math.max(this.shake, 2.5); }
    else if (k === 'boom') { add({ k: 'ball', x, y: laneY(z) - 12, r: 50, life: .4 }); spray(12, laneY(z) - 10, '#ffb13d', 280); this.shake = Math.max(this.shake, 4); }
    else if (k === 'coin') add({ k: 'text', x, y: laneY(0) - 52, text: `+${z}`, life: .9 });
    else if (k === 'die') add({ k: 'corpse', x, y: laneY(z), type: e[3], side: e[4], face: e[5], life: 2.2 });
  }

  size() {
    const r = this.canvas.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    if (!r.width) return false;
    // Phones see a slice of the map that follows your captain; bigger screens see all of it.
    this.viewW = r.width < 760 ? VIEW_H * r.width / r.height : WORLD_W;
    this.scale = r.width / this.viewW;
    this.canvas.width = Math.round(r.width * dpr); this.canvas.height = Math.round(r.height * dpr);
    this.k = this.scale * dpr;
    this.bg.width = Math.ceil(WORLD_W * this.k); this.bg.height = Math.ceil(VIEW_H * this.k);
    const c = this.bg.getContext('2d'); c.scale(this.k, this.k);
    paintScenery(c, this.map);
    this.dirty = false;
    return true;
  }

  draw(now, dt) {
    if (!this.cur || (this.dirty && !this.size())) return;
    const { ctx, cur, look, k } = this, t = now;
    const mix = Math.min(1.25, (now - this.at) / this.gap);
    const lerp = (a, b) => a + (b - a) * mix;

    const cap = cur.u.find((u) => u[1] === 'captain' && u[2] === this.me);
    const half = this.viewW / 2;
    const aim = cap ? cap[3] + cap[7] * half * .25 : this.cam;
    this.cam += (aim - this.cam) * Math.min(1, dt * 4);
    this.cam = Math.min(WORLD_W - half, Math.max(half, this.cam));

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const jolt = this.calm ? 0 : this.shake * k; this.shake *= Math.exp(-dt * 9);
    const ox = -(this.cam - half) * k + (Math.random() - .5) * jolt, oy = (Math.random() - .5) * jolt;
    ctx.drawImage(this.bg, Math.round(ox), Math.round(oy));
    ctx.setTransform(k, 0, 0, k, ox, oy);

    this.keep(0, t); this.keep(1, t); this.flag(t);
    for (const f of this.fx) if (f.k === 'corpse') this.paintFx(f, now);

    const units = cur.u.map((u) => { const o = this.old.get(u[0]) ?? u; return { u, x: lerp(o[3], u[3]), z: lerp(o[4], u[4]), swing: u[8] >= o[8] ? lerp(o[8], u[8]) / 100 : u[8] / 100 }; });
    units.sort((a, b) => a.z - b.z);
    const walks = new Map();
    for (const { u, x, z, swing } of units) {
      const [id, type, side, , , hp, anim, face, , carry] = u;
      const w = this.walks.get(id) ?? { x, p: id }; w.p += Math.abs(x - w.x) / 8.5; w.x = x; walks.set(id, w);
      const y = laneY(z), s = sizeOf(type), mine = type === 'captain' && (this.me == null || this.me === side);
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(x, y + 1, 12 * s, 3.5 * s, 0, 0, TAU); ctx.fill();
      ctx.save(); ctx.translate(x, y); ctx.scale(s * face, s);
      drawFighter(ctx, { kind: type === 'captain' ? this.weapons[side] : type, captain: type === 'captain', colors: this.factions[side], ink: look.ink,
        walk: w.p, moving: anim === 1, dig: anim === 2, carry: !!carry, swing: Math.min(.999, Math.max(0, swing)), time: t + id });
      ctx.restore();
      const top = y - (type === 'captain' ? 66 : 50) * s;
      if (hp < 100 || type === 'captain') this.bar(x, top, type === 'captain' ? 40 : 24 * s, hp / 100, this.factions[side].color);
      if (mine) {
        ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(8,12,28,.75)'; ctx.lineWidth = 2; const b = top - 8 - Math.abs(Math.sin(t * 3)) * 4;
        ctx.beginPath(); ctx.moveTo(x - 7, b - 9); ctx.lineTo(x + 7, b - 9); ctx.lineTo(x, b); ctx.closePath(); ctx.stroke(); ctx.fill();
      }
    }
    this.walks = walks;

    for (const p of cur.p) {
      const o = this.oldShots.get(p[0]) ?? p, x = lerp(o[3], p[3]), y = laneY(p[5]) - lerp(o[4], p[4]);
      if (p[1] === 'bomb') { ctx.fillStyle = '#20232f'; ctx.strokeStyle = '#ffb13d'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 6, 0, TAU); ctx.fill(); ctx.stroke(); }
      else {
        const a = o === p ? (p[2] ? Math.PI : 0) : Math.atan2(o[4] - p[4], p[3] - o[3]);
        ctx.strokeStyle = look.ink; ctx.lineWidth = 2; ctx.lineCap = 'round'; const c = Math.cos(a) * 9, s = Math.sin(a) * 9;
        line(ctx, [x - c, y - s, x + c, y + s]); ctx.strokeStyle = this.factions[p[2]].color; ctx.lineWidth = 3.4; line(ctx, [x - c, y - s, x - c * .5, y - s * .5]);
      }
    }
    for (const f of this.fx) if (f.k !== 'corpse') this.paintFx(f, now);
    this.fx = this.fx.filter((f) => now - f.born < f.life);
    if (this.viewW < WORLD_W) this.radar(cur, half);
  }

  bar(x, y, w, v, color) {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(8,12,28,.8)'; ctx.fillRect(x - w / 2 - 1.5, y - 1.5, w + 3, 7);
    ctx.fillStyle = color; ctx.fillRect(x - w / 2, y, w * Math.max(0, v), 4);
  }

  keep(side, t) {
    const { ctx, look, cur } = this, f = this.factions[side], hp = cur.s[side].k / RULES.keepHp;
    ctx.save(); ctx.translate(fromEdge(side, KEEP_D), GROUND + 30); ctx.scale(side ? -1 : 1, 1);
    const block = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    block(-62, -118, 84, 118, look.stone); block(-62, -118, 20, 118, look.stoneDark);
    for (let i = 0; i < 4; i++) block(-66 + i * 24, -132, 16, 15, look.stone);
    block(8, -166, 40, 166, look.stone); block(8, -166, 10, 166, look.stoneDark);
    for (let i = 0; i < 3; i++) block(4 + i * 18, -180, 12, 15, look.stone);
    ctx.fillStyle = 'rgba(10,12,28,.8)'; ctx.beginPath(); ctx.arc(-18, -38, 17, Math.PI, 0); ctx.rect(-35, -38, 34, 38); ctx.fill();
    ctx.fillRect(27, -140, 6, 20);
    ctx.fillStyle = f.color; ctx.beginPath(); ctx.moveTo(-30, -108); ctx.lineTo(-6, -108); ctx.lineTo(-6, -72); ctx.lineTo(-18, -63); ctx.lineTo(-30, -72); ctx.fill();
    ctx.strokeStyle = look.ink; ctx.lineWidth = 3; line(ctx, [28, -178, 28, -226]);
    ctx.fillStyle = f.color; ctx.beginPath(); ctx.moveTo(29, -225);
    ctx.quadraticCurveTo(45, -231 + Math.sin(t * 4) * 5, 62, -221 + Math.sin(t * 4 + 1) * 4); ctx.lineTo(62, -202 + Math.sin(t * 4 + 1) * 4); ctx.quadraticCurveTo(45, -210 + Math.sin(t * 4) * 5, 29, -203); ctx.fill();
    if (hp < .66) { ctx.strokeStyle = 'rgba(10,12,28,.6)'; ctx.lineWidth = 2.5; line(ctx, [40, -160, 32, -138, 42, -118, 34, -96]); line(ctx, [-56, -100, -44, -88, -50, -70]); }
    if (hp < .33) for (let i = 0; i < 5; i++) {
      const h = 14 + Math.sin(t * 9 + i * 2) * 5, x = [-52, -12, 14, 30, 42][i], y = i < 2 ? -118 : -166;
      ctx.fillStyle = '#ff7a2e'; ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.quadraticCurveTo(x - 6, y - h, x, y - h * 2); ctx.quadraticCurveTo(x + 7, y - h, x + 7, y); ctx.fill();
      ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(x, y - 4, 4, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  flag(t) {
    const { ctx, cur, look } = this, [owner, by, prog] = cur.f, x = WORLD_W / 2, y = GROUND + 2;
    ctx.fillStyle = look.stoneDark; ctx.beginPath(); ctx.ellipse(x, y, 26, 7, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = look.ink; ctx.lineWidth = 4; line(ctx, [x, y, x, y - 104]);
    ctx.fillStyle = owner < 0 ? '#c5cad8' : this.factions[owner].color;
    const a = Math.sin(t * 3.4) * 5, b = Math.sin(t * 3.4 + 1.2) * 5;
    ctx.beginPath(); ctx.moveTo(x + 2, y - 103); ctx.quadraticCurveTo(x + 24, y - 108 + a, x + 48, y - 99 + b); ctx.lineTo(x + 48, y - 70 + b); ctx.quadraticCurveTo(x + 24, y - 79 + a, x + 2, y - 72); ctx.fill();
    if (prog > 0 && by >= 0) this.bar(x, y - 122, 50, prog / 100, this.factions[by].color);
  }

  paintFx(f, now) {
    const { ctx } = this, a = now - f.born, q = Math.min(1, a / f.life);
    ctx.save(); ctx.globalAlpha = 1 - q;
    if (f.k === 'bit') { ctx.fillStyle = f.color; ctx.fillRect(f.x + f.vx * a - 1.5, f.y + f.vy * a + 260 * a * a - 1.5, 3.4, 3.4); }
    else if (f.k === 'ring') { ctx.strokeStyle = f.color; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r * q, f.r * q * .3, 0, 0, TAU); ctx.stroke(); }
    else if (f.k === 'ball') { for (const [c, r] of [['#ff7a2e', 1], ['#ffc64a', .7], ['#fff6d0', .4]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(f.x, f.y - 14 * q, f.r * r * (.4 + .6 * Math.sqrt(q)), 0, TAU); ctx.fill(); } }
    else if (f.k === 'text') { ctx.font = '700 19px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(20,16,8,.75)'; ctx.fillStyle = '#ffd257'; ctx.strokeText(f.text, f.x, f.y - q * 30); ctx.fillText(f.text, f.x, f.y - q * 30); }
    else if (f.k === 'corpse') {
      ctx.globalAlpha = Math.min(1, (1 - q) * 2); const s = sizeOf(f.type), fall = Math.min(1, a / .32);
      ctx.translate(f.x, f.y); ctx.scale(s * f.face, s); ctx.rotate(-fall * fall * 1.5);
      drawFighter(ctx, { kind: f.type === 'captain' ? this.weapons[f.side] : f.type, captain: f.type === 'captain', colors: this.factions[f.side], ink: this.look.ink });
    }
    ctx.restore();
  }

  /** Whole-map strip for small screens. */
  radar(cur, half) {
    const { ctx } = this, left = this.cam - half, w = this.viewW - 32, X = (x) => left + 16 + x / WORLD_W * w, y = 14;
    ctx.fillStyle = 'rgba(8,12,28,.62)'; ctx.fillRect(left + 12, y - 5, w + 8, 28);
    ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 2; ctx.strokeRect(X(this.cam - half), y - 3, half * 2 / WORLD_W * w, 24);
    for (const [, type, side, x] of cur.u) { ctx.fillStyle = this.factions[side].color; const r = type === 'captain' ? 5.5 : 3; ctx.beginPath(); ctx.arc(X(x), y + 9 + (side ? 4 : -4), r, 0, TAU); ctx.fill(); }
  }
}
