// Draws the battle onto a canvas from sim snapshots. All the artwork is drawn in code: no image files.
import { FACTIONS, MAPS, WEAPONS, WORLD_H, WORLD_W, buildMap } from './data.js';
import { CHEST } from './sim.js';

const GROUND = 600; // where the backdrop meets the water
const TAU = Math.PI * 2;
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

const LOOKS = {
  hills:  { sky: ['#8fc7e8', '#d9eef0'], sun: ['#fff6cf', 1220, 130, 50], far: '#a4c9bd', mid: '#7fb08f', top: '#6fae55', body: ['#8a6a48', '#5d452f'], water: ['#3f8fb5', '#1f5877'], ink: '#1a2230', step: 'step-grass' },
  snow:   { sky: ['#7d98bd', '#dbe6f1'], sun: ['#ffffff', 380, 120, 38], far: '#a9bdd6', mid: '#8aa3c1', top: '#ffffff', body: ['#a9c0d8', '#6d88a8'], water: ['#4a7194', '#23405c'], ink: '#17202f', step: 'step-snow' },
  canyon: { sky: ['#f0a765', '#fbe0b0'], sun: ['#fff1c9', 800, 190, 66], far: '#e2a06c', mid: '#cc7d51', top: '#e9ae77', body: ['#a85f3a', '#6b3520'], water: ['#4f7f86', '#26474f'], ink: '#27160f', step: 'step-hard' },
  neon:   { sky: ['#0a0d26', '#3a2464'], sun: ['#ff7ac0', 1130, 140, 56], far: '#1b1c48', mid: '#12132f', top: '#3fd0c9', body: ['#363b70', '#1b1e42'], water: ['#4b2a78', '#170f35'], ink: '#eef0ff', step: 'step-hard' },
  dusk:   { sky: ['#4a3f74', '#f3a77e'], sun: ['#ffe2b0', 800, 470, 74], far: '#8d6488', mid: '#5f4a72', top: '#8a6d57', body: ['#594556', '#352a40'], water: ['#6f5077', '#2b2142'], ink: '#1b1424', step: 'step-hard' },
};
export const lookOf = (map) => LOOKS[MAPS[map].look];

const line = (ctx, pts) => { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.stroke(); };
/** A two-part limb from a to b that bends at the knee/elbow. */
function limb(ctx, ax, ay, bx, by, len, bend) {
  const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || .01;
  const h = Math.sqrt(Math.max(0, len * len - d * d / 4)) * bend;
  line(ctx, [ax, ay, ax + dx / 2 - dy / d * h, ay + dy / 2 + dx / d * h, bx, by]);
}

function paintDusk(ctx, look) {
  for (const [color, base, h, a] of [[look.far, 520, 70, 1], [look.mid, 575, 55, 3]]) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(-10, WORLD_H);
    for (let x = -10; x <= WORLD_W + 20; x += 20) ctx.lineTo(x, base - h * (.5 + .35 * Math.sin(x / 190 + a) + .15 * Math.sin(x / 63)));
    ctx.lineTo(WORLD_W + 10, WORLD_H); ctx.fill();
  }
  for (const s of [0, 1]) for (let i = 0; i < 7; i++) { // the two towns, lights on
    const w = 38 + (i * 17) % 22, h = 40 + (i * 37) % 46, x = s ? WORLD_W - 30 - i * 48 - w : 30 + i * 48, y = 520 - i * 4;
    ctx.fillStyle = '#3b2f50'; ctx.fillRect(x, y - h, w, h + 60);
    ctx.beginPath(); ctx.moveTo(x - 5, y - h); ctx.lineTo(x + w / 2, y - h - 22); ctx.lineTo(x + w + 5, y - h); ctx.fill();
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(x + w / 2 - 4, y - h + 14, 8, 11);
  }
}

const rand = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** Paints the parts of a map that never move. */
export function paintScenery(ctx, mapKey) {
  const look = LOOKS[MAPS[mapKey].look], name = MAPS[mapKey].look, R = rand(name.length * 991 + 7);
  const poly = (color, pts) => {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(-10, WORLD_H);
    for (const [x, y] of pts) ctx.lineTo(x, y);
    ctx.lineTo(WORLD_W + 10, WORLD_H); ctx.fill();
  };
  const grad = (y0, y1, a, b) => { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };

  ctx.fillStyle = grad(0, GROUND, ...look.sky); ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  const [sc, sx, sy, sr] = look.sun;
  ctx.fillStyle = sc;
  for (const [k, a] of [[2.6, .10], [1.7, .16], [1, .95]]) { ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(sx, sy, sr * k, 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1;

  if (name === 'dusk') paintDusk(ctx, look);
  else if (name === 'neon') {
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 90; i++) { ctx.globalAlpha = .2 + R() * .6; ctx.fillRect(R() * WORLD_W, R() * 230, 1.6, 1.6); }
    ctx.globalAlpha = 1;
    for (const [color, min, max, lit] of [[look.far, 220, 430, .3], [look.mid, 90, 300, .5]]) {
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
    for (const [color, base, h] of [[look.far, GROUND - 70, 210], [look.mid, GROUND - 10, 170]]) {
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
    for (const [color, base, h, step] of [[look.far, GROUND - 110, 260, sharp ? 95 : 25], [look.mid, GROUND - 40, 150, sharp ? 60 : 25]]) {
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

  // the blocks you stand on
  for (const [x, y, w, h] of buildMap(mapKey)) {
    const thin = h < 40, g = ctx.createLinearGradient(0, y, 0, y + Math.max(h, 60));
    g.addColorStop(0, look.body[0]); g.addColorStop(1, look.body[1]);
    ctx.save(); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, w, h + (thin ? 0 : 40), name === 'neon' ? 2 : 8); ctx.fill(); ctx.clip();
    if (name === 'neon') {
      if (!thin) for (let wy = y + 26; wy < WORLD_H; wy += 26) for (let wx = x + 14; wx < x + w - 14; wx += 24) { ctx.fillStyle = R() > .55 ? '#cfa765' : '#252a58'; ctx.fillRect(wx, wy, 11, 14); }
    } else if (name === 'dusk') {
      ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = 2;
      if (thin) for (let i = x + 15; i < x + w; i += 15) line(ctx, [i, y, i, y + h]);
      else for (let r = 0, wy = y + 18; wy < WORLD_H; wy += 18, r++) { line(ctx, [x, wy, x + w, wy]); for (let i = x + (r % 2) * 20; i < x + w; i += 40) line(ctx, [i, wy, i, wy + 18]); }
    } else if (!thin) for (let i = 0; i < w * h / 2600; i++) {
      ctx.fillStyle = R() > .5 ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.1)'; ctx.beginPath();
      if (name === 'canyon') ctx.rect(x, y + 20 + R() * h, w, 3 + R() * 5); else ctx.ellipse(x + R() * w, y + 24 + R() * h, 4 + R() * 9, 3 + R() * 4, 0, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = look.top; ctx.fillRect(x, y, w, name === 'neon' ? 3 : thin ? 6 : 10);
    ctx.restore();
    if (name === 'hills') {
      if (!thin && w > 200) {
        const tx = x + 40 + R() * (w - 80);
        ctx.fillStyle = '#5d452f'; ctx.fillRect(tx - 5, y - 44, 10, 46); ctx.fillStyle = '#5b9a55';
        for (const [a, b, r] of [[0, -78, 30], [-22, -58, 21], [22, -60, 22]]) { ctx.beginPath(); ctx.arc(tx + a, y + b, r, 0, TAU); ctx.fill(); }
      }
      ctx.fillStyle = look.top;
      for (let i = x + 7; i < x + w - 5; i += 11 + R() * 9) { ctx.beginPath(); ctx.moveTo(i - 3, y + 2); ctx.lineTo(i + R() * 4 - 2, y - 5 - R() * 4); ctx.lineTo(i + 3, y + 2); ctx.fill(); }
    } else if (name === 'snow') {
      ctx.fillStyle = '#e4f1fb'; const b = y + (thin ? h - 2 : 9);
      for (let i = x + 12; i < x + w - 8; i += 13 + R() * 18) { ctx.beginPath(); ctx.moveTo(i - 4, b); ctx.lineTo(i, b + 8 + R() * 13); ctx.lineTo(i + 4, b); ctx.fill(); }
    } else if (name === 'neon' && !thin) {
      const ax = x + w - 18; ctx.strokeStyle = '#8b90c8'; ctx.lineWidth = 2; line(ctx, [ax, y, ax, y - 34]); line(ctx, [ax - 8, y - 28, ax + 8, y - 28]);
      ctx.fillStyle = '#ff5f8f'; ctx.beginPath(); ctx.arc(ax, y - 36, 3, 0, TAU); ctx.fill();
    }
  }
}

/** One stick figure, feet at 0,0, facing right. weapon null = empty hands. */
export function drawFighter(ctx, { colors, ink, weapon = null, el = 0, aiming = false, walk = 0, moving = false, air = false, tumble = false, fired = false, calm = false, talk = false, time = 0 }) {
  const steel = ink === '#eef0ff' ? '#aab4e6' : '#59627a';
  const sway = moving ? Math.sin(walk) : 0, kick = fired && weapon === 'kick';
  const hipY = -19 + (moving ? Math.abs(Math.cos(walk)) * 1.3 : Math.sin(time * 2.4) * .35);
  const nx = moving ? 3 : kick ? -5 : 0, ny = hipY - 17;
  ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = ink; ctx.lineWidth = 3.5;
  let f1 = [5, 0], f2 = [-5, 0];
  if (moving) { const foot = (a) => [Math.sin(a) * 9, -Math.max(0, Math.cos(a)) * 5]; f1 = foot(walk); f2 = foot(walk + Math.PI); }
  if (air) { f1 = [8, -7]; f2 = [-7, -2]; }
  if (tumble) { f1 = [10, -9]; f2 = [-10, -5]; }
  if (kick) f1 = [21, -24];
  limb(ctx, 0, hipY, f1[0], f1[1], 10.5, -1); limb(ctx, 0, hipY, f2[0], f2[1], 10.5, -1);
  line(ctx, [0, hipY, nx, ny]);
  ctx.strokeStyle = colors.color; ctx.lineWidth = 5.4; line(ctx, [nx * .3, hipY - 4, nx * .9, ny + 3]); // jacket, so sides read at a glance
  ctx.strokeStyle = ink; ctx.lineWidth = 3.5;

  const sx = nx, sy = ny + 3, arm = (x, y, b = 1) => limb(ctx, sx, sy, x, y, 9, b);
  const a = aiming || fired ? -el : .75, recoil = fired ? -3 : 0;
  const at = (d, side = 0) => [sx + Math.cos(a) * d - Math.sin(a) * side, sy + 4 + Math.sin(a) * d + Math.cos(a) * side];
  if (calm || tumble) { arm(sx + 11, sy - 11, tumble ? 1 : -1); arm(sx - 11, sy - 9); }
  else if (weapon === 'grenade') {
    const hx = sx - 9 * Math.cos(el), hy = sy - 9; arm(sx + 11, sy + 2);
    if (fired) arm(sx + 13, sy - 5);
    else { arm(hx, hy); ctx.fillStyle = '#4d7a44'; ctx.beginPath(); ctx.arc(hx, hy - 3, 5, 0, TAU); ctx.fill(); ctx.fillStyle = '#d9b97a'; ctx.fillRect(hx - 1.5, hy - 10, 4, 3); }
  } else if (weapon && weapon !== 'kick') {
    arm(...at(6 + recoil, 2)); arm(...at(weapon === 'rocket' ? 10 : 14 + recoil, 1));
    ctx.save(); ctx.translate(sx, sy + 4); ctx.rotate(a); ctx.translate(recoil, 0);
    if (weapon === 'rocket') { ctx.fillStyle = '#5f6f4c'; ctx.fillRect(-12, -10, 36, 8); ctx.fillStyle = '#c8503c'; ctx.beginPath(); ctx.moveTo(24, -11); ctx.lineTo(32, -6); ctx.lineTo(24, -1); ctx.fill(); }
    else {
      const len = weapon === 'rifle' ? 30 : 23;
      ctx.lineWidth = weapon === 'rifle' ? 3 : 4.4; ctx.strokeStyle = steel; line(ctx, [4, 0, len, 0]);
      ctx.lineWidth = 4.4; ctx.strokeStyle = '#8a5c34'; line(ctx, [-5, 3, 8, .5]);
    }
    ctx.restore();
  } else if (talk) { arm(sx + 10, sy + 8 + Math.sin(time * 5) * 2.5); arm(sx - 7, sy + 13); }
  else { arm(sx + 8 - sway * 7, sy + 11); arm(sx - 7 + sway * 7, sy + 12); }

  ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(nx + 1, ny - 6, 6.8, 0, TAU); ctx.fill();
  ctx.strokeStyle = colors.color; ctx.lineWidth = 3; line(ctx, [nx - 5, ny - 7.5, nx + 7, ny - 7.5]);
  ctx.lineWidth = 2; line(ctx, [nx - 5, ny - 7.5, nx - 11, ny - 5 + Math.sin(time * 7) * 1.6]);
}

const SIZE = 1.1;

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.bg = document.createElement('canvas');
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    new ResizeObserver(() => { this.dirty = true; }).observe(canvas);
  }

  /** tints: { fighterName: faction } for people who don't wear their side's colour. */
  start({ map, factions, tints = {}, marker = null }) {
    Object.assign(this, { map, marker, tints, factions: factions.map((f) => FACTIONS[f]), look: lookOf(map), gravity: 1000 * (MAPS[map].gravity ?? 1) });
    this.prev = this.cur = null; this.fx = []; this.walks = new Map(); this.shake = 0; this.dirty = true; this.cam = WORLD_W / 2; this.focus = null; this.onStep = null;
  }
  colors(side, name) { return this.tints[name] ? FACTIONS[this.tints[name]] : this.factions[side]; }

  /** Newest snapshot in; the frames in between are blended over `gap` seconds. */
  push(snap, gap, now) {
    this.prev = this.cur ?? snap; this.cur = snap; this.gap = gap; this.at = now;
    this.old = new Map(this.prev.u.map((u) => [u[0], u])); this.oldShots = new Map(this.prev.p.map((p) => [p[0], p]));
    this.oldCrates = new Map(this.prev.c.map((c) => [c[0], c]));
    for (const e of snap.e) this.effect(e, now);
  }

  effect(e, now) {
    const [k, x, y] = e, add = (o) => this.fx.length < 260 && this.fx.push({ born: now, ...o });
    const spray = (n, color, power, px = x, py = y) => { for (let i = 0; i < n; i++) add({ k: 'bit', x: px, y: py, vx: (Math.random() - .5) * power, vy: -Math.random() * power, life: .35 + Math.random() * .4, color }); };
    const jolt = (n) => { this.shake = Math.max(this.shake, n); };
    if (k === 'ray') { add({ k: 'ray', x, y, x2: e[3], y2: e[4], life: .16 }); spray(e[5] ? 5 : 3, e[5] ? this.look.body[0] : '#fff4d6', 170, e[3], e[4]); }
    else if (k === 'shot' && e[1] !== 'kick' && e[1] !== 'grenade') { add({ k: 'flash', x: e[2], y: e[3], life: .09 }); jolt(2); }
    else if (k === 'boom') { add({ k: 'ball', x, y, r: e[3] * .8, life: .45 }); add({ k: 'ring', x, y, r: e[3], life: .4 }); spray(22, '#ffb13d', 420); spray(10, this.look.body[1], 360); jolt(9); }
    else if (k === 'hurt') add({ k: 'text', x, y: y - 14, text: `-${e[3]}`, color: '#ff8d7a', life: 1.1 });
    else if (k === 'kick') { spray(8, '#ffffff', 240); jolt(3); }
    else if (k === 'pick') add({ k: 'text', x, y: y - 66, text: e[3] === 'medkit' ? '+35 health' : `+1 ${e[3]}`, color: '#b6f0a0', life: 1.4 });
    else if (k === 'splash') spray(14, '#e6f6ff', 300, x, this.cur.water);
    else if (k === 'die') { if (e[5]) spray(24, '#e6f6ff', 380); else add({ k: 'body', x, y, side: e[3], face: e[4], life: 2.4 }); }
    else if (k === 'lower') add({ k: 'text', x, y: y - 66, text: 'lowers their rifle', color: '#ffe9c4', life: 2 });
  }

  size() {
    const r = this.canvas.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    if (!r.width) return false;
    // Phones see a slice of the map that follows the action; bigger screens see all of it.
    this.scale = r.height / WORLD_H; this.viewW = Math.min(WORLD_W, r.width / this.scale);
    this.canvas.width = Math.round(r.width * dpr); this.canvas.height = Math.round(r.height * dpr); this.k = this.scale * dpr;
    this.bg.width = Math.ceil(WORLD_W * this.k); this.bg.height = Math.ceil(WORLD_H * this.k);
    const c = this.bg.getContext('2d'); c.scale(this.k, this.k); paintScenery(c, this.map);
    this.dirty = false;
    return true;
  }
  /** Screen position → world position. */
  toWorld(clientX, clientY) {
    const r = this.canvas.getBoundingClientRect();
    return [(clientX - r.left) / this.scale + this.cam - this.viewW / 2, (clientY - r.top) / this.scale];
  }

  /** ctl: { el, face, charge } when this player is aiming, else null. */
  draw(now, dt, ctl) {
    if (!this.cur || (this.dirty && !this.size())) return;
    const { ctx, cur, look, k } = this, mix = Math.min(1.2, (now - this.at) / this.gap), lerp = (a, b) => a + (b - a) * mix;
    const act = cur.u.find((u) => u[0] === cur.act), shot = cur.p[0];
    const boom = cur.e.find((e) => e[0] === 'boom' || e[0] === 'ray');
    if (boom) this.focus = { x: boom[0] === 'ray' ? boom[3] : boom[1], until: now + 1 };
    const aim = shot ? shot[2] : this.focus && now < this.focus.until ? this.focus.x : act ? act[2] + act[5] * this.viewW * .16 : this.cam;
    const half = this.viewW / 2;
    this.cam += (aim - this.cam) * Math.min(1, dt * 4); this.cam = Math.min(WORLD_W - half, Math.max(half, this.cam));

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const j = this.calm ? 0 : this.shake * k; this.shake *= Math.exp(-dt * 8);
    const ox = -(this.cam - half) * k + (Math.random() - .5) * j, oy = (Math.random() - .5) * j;
    ctx.drawImage(this.bg, Math.round(ox), Math.round(oy)); ctx.setTransform(k, 0, 0, k, ox, oy);

    if (this.marker != null) this.flag(this.marker, now);
    for (const f of this.fx) if (f.k === 'body') this.paintFx(f, now);
    for (const c of cur.c) this.crate(c[1], lerp((this.oldCrates.get(c[0]) ?? c)[2], c[2]), c[3], c[4], now);

    const walks = new Map();
    for (const u of cur.u) {
      const o = this.old.get(u[0]) ?? u, x = lerp(o[2], u[2]), y = lerp(o[3], u[3]), [id, side, , , hp, , anim, name, calm, fired] = u;
      const isAct = u === act, mine = isAct && ctl, face = mine ? ctl.face : u[5], colors = this.colors(side, name);
      const w = this.walks.get(id) ?? { x, p: id, s: 0 }, d = Math.abs(x - w.x); w.x = x; w.p += d / 8.5; walks.set(id, w);
      if (anim === 1 && (w.s += d) > 30) { w.s = 0; this.onStep?.(); }
      if (isAct) { ctx.strokeStyle = colors.color; ctx.lineWidth = 2.5; ctx.globalAlpha = .55 + Math.sin(now * 5) * .25; ctx.beginPath(); ctx.ellipse(x, y + 1, 19, 5, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
      ctx.save(); ctx.translate(x, y); ctx.scale(SIZE * face, SIZE); if (anim === 3) ctx.rotate(Math.sin(now * 9 + id) * .5);
      drawFighter(ctx, { colors, ink: look.ink, weapon: calm ? null : isAct || fired ? cur.wp : 'rifle', el: mine ? ctl.el : cur.el, aiming: isAct, walk: w.p, moving: anim === 1, air: anim === 2, tumble: anim === 3, fired: !!fired, calm: !!calm, time: now + id });
      ctx.restore();
      const top = y - 62;
      ctx.font = `600 14px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = 3.5; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(8,12,28,.7)'; ctx.fillStyle = '#fff';
      ctx.strokeText(name, x, top - 6); ctx.fillText(name, x, top - 6);
      this.bar(x, top, 36, hp / 100, colors.color);
      if (isAct) { const b = top - 25 - Math.abs(Math.sin(now * 3)) * 5; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - 8, b - 10); ctx.lineTo(x + 8, b - 10); ctx.lineTo(x, b); ctx.closePath(); ctx.stroke(); ctx.fill(); }
      if (mine) this.guide(x, y, ctl, cur.wp);
    }
    this.walks = walks;

    for (const p of cur.p) {
      const o = this.oldShots.get(p[0]) ?? p, x = lerp(o[2], p[2]), y = lerp(o[3], p[3]);
      ctx.save(); ctx.translate(x, y);
      if (p[1] === 'rocket') {
        ctx.rotate(p[4]); ctx.fillStyle = '#ffb13d'; ctx.beginPath(); ctx.moveTo(-9, -3); ctx.lineTo(-22 - Math.random() * 9, 0); ctx.lineTo(-9, 3); ctx.fill();
        ctx.fillStyle = '#5f6f4c'; ctx.fillRect(-10, -3.5, 16, 7); ctx.fillStyle = '#c8503c'; ctx.beginPath(); ctx.moveTo(6, -4); ctx.lineTo(14, 0); ctx.lineTo(6, 4); ctx.fill();
        if (Math.random() < .5) this.fx.push({ k: 'puff', x, y, born: now, life: .5 });
      } else { ctx.rotate(now * 9); ctx.fillStyle = '#4d7a44'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#d9b97a'; ctx.fillRect(-2, -10, 4, 4); }
      ctx.restore();
    }
    this.sea(now, lerp(this.prev.water, cur.water));
    for (const f of this.fx) if (f.k !== 'body') this.paintFx(f, now);
    this.fx = this.fx.filter((f) => now - f.born < f.life);
    if (this.viewW < WORLD_W - 1) this.radar(cur, half);
  }

  /** Where the shot will start out. Throws only show the first part of the arc: the rest is skill. */
  guide(x, y, { el, face, charge }, weapon) {
    const { ctx } = this, w = WEAPONS[weapon], cy = y - CHEST, dx = Math.cos(el) * face, dy = -Math.sin(el);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(8,12,28,.6)'; ctx.lineWidth = 2;
    const dot = (px, py, r, a) => { ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.stroke(); ctx.fill(); };
    if (w.charge) {
      const v = w.speed[0] + (w.speed[1] - w.speed[0]) * (charge ?? .5);
      for (let i = 1; i <= 8; i++) { const t = i * .055; dot(x + dx * (10 + v * t), cy + dy * v * t + this.gravity * w.drop * t * t / 2, 3.6 - i * .25, 1 - i * .09); }
      if (charge != null) {
        ctx.globalAlpha = 1; ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(8,12,28,.6)'; ctx.beginPath(); ctx.arc(x, cy, 40, -Math.PI / 2, 1.5 * Math.PI); ctx.stroke();
        ctx.lineWidth = 5; ctx.strokeStyle = charge > .8 ? '#ff7a5c' : charge > .45 ? '#ffc64a' : '#8fe08a'; ctx.beginPath(); ctx.arc(x, cy, 40, -Math.PI / 2, -Math.PI / 2 + TAU * charge); ctx.stroke();
      }
    } else { const n = weapon === 'kick' ? 2 : weapon === 'shotgun' ? 7 : 9; for (let i = 1; i <= n; i++) dot(x + dx * (26 + i * 16), cy + dy * (26 + i * 16), 2.6, 1 - i / (n + 2)); }
    ctx.globalAlpha = 1;
  }

  bar(x, y, w, v, color) {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(8,12,28,.8)'; ctx.fillRect(x - w / 2 - 1.5, y - 1.5, w + 3, 7); ctx.fillStyle = color; ctx.fillRect(x - w / 2, y, w * Math.max(0, v), 4);
  }

  crate(x, y, kind, landed, t) {
    const { ctx } = this;
    if (!landed) {
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.2; for (const d of [-20, 0, 20]) line(ctx, [x, y - 22, x + d, y - 54]);
      ctx.fillStyle = '#f4f1e6'; ctx.beginPath(); ctx.arc(x, y - 52, 26, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#d95f4c'; ctx.beginPath(); ctx.moveTo(x - 9, y - 52); ctx.quadraticCurveTo(x, y - 90, x + 9, y - 52); ctx.fill();
    }
    ctx.fillStyle = kind === 'medkit' ? '#f3f0ea' : '#a9793f'; ctx.strokeStyle = 'rgba(20,14,8,.75)'; ctx.lineWidth = 2; ctx.fillRect(x - 13, y - 23, 26, 23); ctx.strokeRect(x - 13, y - 23, 26, 23);
    if (kind === 'medkit') { ctx.fillStyle = '#d63d3d'; ctx.fillRect(x - 2.5, y - 19, 5, 15); ctx.fillRect(x - 7.5, y - 14, 15, 5); }
    else { ctx.fillStyle = '#ffe9c4'; ctx.font = `800 15px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText({ grenade: 'G', rocket: 'R', shotgun: 'S' }[kind], x, y - 6); }
  }

  flag(x, t) {
    const { ctx } = this; let y = GROUND;
    for (const b of buildMap(this.map)) if (x >= b[0] && x <= b[0] + b[2]) y = Math.min(y, b[1]);
    ctx.strokeStyle = this.look.ink; ctx.lineWidth = 4; line(ctx, [x, y, x, y - 92]);
    const a = Math.sin(t * 3.4) * 5; ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.moveTo(x + 2, y - 91); ctx.quadraticCurveTo(x + 22, y - 97 + a, x + 44, y - 88 - a); ctx.lineTo(x + 44, y - 62 - a); ctx.quadraticCurveTo(x + 22, y - 70 + a, x + 2, y - 64); ctx.fill();
  }

  sea(t, y) {
    const { ctx, look } = this;
    const g = ctx.createLinearGradient(0, y - 10, 0, WORLD_H + 20); g.addColorStop(0, look.water[0]); g.addColorStop(1, look.water[1]);
    for (const [dy, a, sp] of [[-7, .45, 1], [0, .93, -1.4]]) {
      ctx.globalAlpha = a; ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-20, WORLD_H + 20);
      for (let x = -20; x <= WORLD_W + 20; x += 20) ctx.lineTo(x, y + dy + Math.sin(x / 46 + t * sp) * 3.5);
      ctx.lineTo(WORLD_W + 20, WORLD_H + 20); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  paintFx(f, now) {
    const { ctx } = this, a = now - f.born, q = Math.min(1, Math.max(0, a / f.life));
    ctx.save(); ctx.globalAlpha = 1 - q;
    if (f.k === 'bit') { ctx.fillStyle = f.color; ctx.fillRect(f.x + f.vx * a - 2, f.y + f.vy * a + 350 * a * a - 2, 4, 4); }
    else if (f.k === 'ray') { ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 2.6; line(ctx, [f.x, f.y, f.x2, f.y2]); }
    else if (f.k === 'flash') { ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(f.x, f.y, 11, 0, TAU); ctx.fill(); }
    else if (f.k === 'puff') { ctx.globalAlpha = .5 * (1 - q); ctx.fillStyle = '#dfe3ea'; ctx.beginPath(); ctx.arc(f.x, f.y, 4 + q * 9, 0, TAU); ctx.fill(); }
    else if (f.k === 'ring') { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (.3 + .7 * q), 0, TAU); ctx.stroke(); }
    else if (f.k === 'ball') for (const [c, r] of [['#ff7a2e', 1], ['#ffc64a', .7], ['#fff6d0', .4]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(f.x, f.y - 14 * q, f.r * r * (.4 + .6 * Math.sqrt(q)), 0, TAU); ctx.fill(); }
    else if (f.k === 'text') { ctx.globalAlpha = Math.min(1, (1 - q) * 2.5); ctx.font = `800 20px ${FONT}`; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 4.5; ctx.strokeStyle = 'rgba(12,10,20,.8)'; ctx.fillStyle = f.color; ctx.strokeText(f.text, f.x, f.y - q * 34); ctx.fillText(f.text, f.x, f.y - q * 34); }
    else if (f.k === 'body') { ctx.globalAlpha = Math.min(1, (1 - q) * 2); const d = Math.min(1, a / .32); ctx.translate(f.x, f.y); ctx.scale(SIZE * f.face, SIZE); ctx.rotate(-d * d * 1.5); drawFighter(ctx, { colors: this.factions[f.side], ink: this.look.ink }); }
    ctx.restore();
  }

  /** Whole-map strip for small screens. */
  radar(cur, half) {
    const { ctx } = this, left = this.cam - half, w = this.viewW - 32, X = (x) => left + 16 + x / WORLD_W * w, y = 14;
    ctx.fillStyle = 'rgba(8,12,28,.62)'; ctx.fillRect(left + 12, y - 5, w + 8, 26);
    ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 2.5; ctx.strokeRect(X(this.cam - half), y - 3, half * 2 / WORLD_W * w, 22);
    for (const u of cur.u) { ctx.fillStyle = this.colors(u[1], u[7]).color; ctx.beginPath(); ctx.arc(X(u[2]), y + 8, u[0] === cur.act ? 8 : 5, 0, TAU); ctx.fill(); }
  }
}
