// Draws a battle from sim snapshots: the 3D world goes to the stage, names, bars and aiming to a flat canvas on top.
import { ARMS, FACTIONS, MAPS, SPELLS, WORLD_H, WORLD_W, buildMap } from './data.js';
import { CHEST } from './sim.js';
import { Figure } from './world/figures.js';
import { X, Y, battlefield, fieldOf } from './world/places.js';
import { CALM } from './world/stage.js';

const TAU = Math.PI * 2, FONT = '"Alegreya Sans", system-ui, sans-serif', SIZE = 1.15, U = 1 / 40, TURN = .5; // fighters stand turned a little toward you
const HATS = { Pip: 'none', Ash: 'none', Moss: 'hood', Bea: 'cap', Juno: 'hood', Rook: 'plume' };

export class BattleView {
  constructor(canvas, stage) { this.canvas = canvas; this.stage = stage; this.ctx = canvas.getContext('2d'); }

  /** tints: { fighterName: faction } for people who don't wear their side's colour. gear: { fighterName: weapon } they carry between turns. */
  /** place and arena ([left, right, bottom]) are for fights on a block island. looks: { fighterName: extra options for drawing them }. */
  start({ map, factions, tints = {}, gear = {}, looks = {}, marker = null, place = null, arena = [0, WORLD_W, WORLD_H] }) {
    Object.assign(this, { map, marker, tints, gear, looks, nations: factions, look: place ? { ink: '#20263a' } : fieldOf(map), gravity: 1000 * (place ? 1 : MAPS[map].gravity ?? 1), x0: arena[0], W: arena[1] - arena[0], y1: arena[2], ground: place });
    this.prev = this.cur = null; this.fx = []; this.walks = new Map(); this.cam = this.x0 + this.W / 2; this.focus = null; this.onStep = null;
    this.place = place ?? this.stage.go(battlefield(map)); this.stage.jolt = 0;
    this.flagY = marker == null ? 0 : Math.min(...buildMap(map).filter((b) => marker >= b[0] && marker <= b[0] + b[2]).map((b) => b[1]));
  }
  nation(side, name) { return this.tints[name] ?? this.nations[side]; }

  /** Newest snapshot in; the frames in between are blended over `gap` seconds. */
  push(snap, gap, now) {
    this.prev = this.cur ?? snap; this.cur = snap; this.gap = gap; this.at = now;
    this.old = new Map(this.prev.u.map((u) => [u[0], u])); this.oldShots = new Map(this.prev.p.map((p) => [p[0], p])); this.oldCrates = new Map(this.prev.c.map((c) => [c[0], c]));
    for (const e of snap.e) this.effect(e, now);
  }
  effect(e, now) {
    const [k, x, y] = e, add = (o) => this.fx.length < 320 && this.fx.push({ born: now, ...o }), jolt = (n) => { this.stage.jolt = Math.max(this.stage.jolt, n); };
    const spray = (n, color, power, px = x, py = y, r = .07, hot = true) => { for (let i = 0; i < n; i++) add({ k: 'bit', x: px, y: py, vx: (Math.random() - .5) * power, vy: -Math.random() * power, vz: (Math.random() - .5) * power / 40, life: .4 + Math.random() * .5, color, r, hot }); };
    if (k === 'ray') { add({ k: 'ray', x, y, x2: e[3], y2: e[4], life: .2 }); spray(7, '#8ff0ff', 190, e[3], e[4]); }
    else if (k === 'shot' && e[1] !== 'kick' && e[1] !== 'grenade' && e[1] !== 'strike' && e[1] !== 'gust') { add({ k: 'flash', x: e[2], y: e[3], life: .12 }); jolt(.08); }
    else if (k === 'boom') { add({ k: 'ball', x, y, r: e[3] * .85, life: .55 }); add({ k: 'ring', x, y, r: e[3], life: .45 }); spray(26, '#ffb13d', 460); spray(14, '#8ff0ff', 420); spray(12, '#6b5a66', 380, x, y, .14, false); for (let i = 0; i < 7; i++) add({ k: 'puff', x: x + (Math.random() - .5) * 60, y: y - Math.random() * 40, r: .5 + Math.random() * .5, life: 1.1 + Math.random() * .6 }); jolt(.55); }
    else if (k === 'hurt') add({ k: 'text', x, y: y - 14, text: `-${e[3]}`, color: '#ffd0c4', life: 1.1 });
    else if (k === 'kick') { spray(10, '#ffffff', 240); jolt(.2); }
    else if (k === 'pick') add({ k: 'text', x, y: y - 66, text: e[3] === 'medkit' ? '+35 health' : `+1 ${ARMS[e[3]].name}`, color: '#d6ffc4', life: 1.4 });
    else if (k === 'splash') for (let i = 0; i < 6; i++) add({ k: 'puff', x: x + (i - 3) * 9, y: this.cur.water, r: .4 + Math.random() * .4, life: 1 });
    else if (k === 'die') { if (e[5]) for (let i = 0; i < 9; i++) add({ k: 'puff', x: x + (i - 4) * 9, y: y - Math.random() * 22, r: .4 + Math.random() * .5, life: 1.2 }); else add({ k: 'body', x, y, side: e[3], face: e[4], name: e[6], life: 2.4, body: new Figure() }); }
    else if (k === 'wade') { spray(12, '#dff6ff', 190, x, y - 20, .07); spray(8, '#8fd3f5', 150, x, y - 20, .09, false); }
    else if (k === 'jump') for (let i = 0; i < 4; i++) add({ k: 'puff', x: x + (i - 1.5) * 7, y: y - 2, r: .1 + Math.random() * .08, life: .4 });
    else if (k === 'bolt') { add({ k: 'bolt', x, y, seed: Math.random() * 9, life: .45 }); jolt(.5); }
    else if (k === 'gust') for (let i = 0; i < 26; i++) add({ k: 'bit', x: x + e[3] * Math.random() * 40, y: y + (Math.random() - .5) * 60, vx: e[3] * (300 + Math.random() * 380), vy: -60 - Math.random() * 60, vz: (Math.random() - .5) * 2, life: .35 + Math.random() * .4, color: '#e9fbff', r: .1, hot: true });
    else if (k === 'wall') { spray(18, '#8c9aa0', 160, x, y - 10, .1, false); jolt(.15); }
    else if (k === 'blink') { spray(20, '#c9a8ff', 200, x, y - 24, .1); spray(20, '#8ff0ff', 200, e[3], e[4] - 24, .1); }
    else if (k === 'chill') { spray(18, '#dff8ff', 160, x, y - 24, .1); add({ k: 'text', x, y: y - 74, text: 'Frozen', color: '#c9f4ff', life: 1.3 }); }
    else if (k === 'heal') { spray(16, '#9dffb0', 150, x, y - 20, .09); add({ k: 'text', x, y: y - 66, text: e[3], color: '#d6ffc4', life: 1.4 }); }
    else if (k === 'dig') { const land = this.ground?.land; if (land) { this.ground.redraw(e.slice(1)); for (const n of e.slice(1).filter((_, i) => i % 2)) add({ k: 'chunk', x: n % land.cols * 20 + 10, y: land.top(Math.floor(n / land.cols)) + 10, vx: (Math.random() - .5) * 300, vy: -120 - Math.random() * 260, vz: Math.random() * 3 - 1, life: 1.1, color: ['#8a5f3c', '#8fa0a6', '#7a5233'][n % 3] }); } }
    else if (k === 'lower') add({ k: 'text', x, y: y - 66, text: 'lowers their weapon', color: '#fff0cf', life: 2 });
  }

  /** pads: pixels at the top and bottom covered by the HUD. */
  fit(pads) {
    const { w, h } = this.stage, dpr = Math.min(2, devicePixelRatio || 1);
    if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) { this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr); }
    // Phones see a slice of the map that follows the action; bigger screens see all of it.
    this.scale = Math.max(w / this.W, Math.min(h * .56, 440) / WORLD_H); this.viewW = Math.min(this.W, w / this.scale); this.dpr = dpr;
    const spare = h - pads.top - pads.bottom - WORLD_H * this.scale; this.low = h - pads.bottom - Math.max(0, spare) * .3; // screen y of the map's bottom edge
  }
  /** Screen position → battlefield position. */
  toWorld(clientX, clientY) { const r = this.canvas.getBoundingClientRect(); return [(clientX - r.left) / this.scale + this.cam - this.viewW / 2, (clientY - r.top - this.low) / this.scale + this.y1]; }

  /** ctl: { el, face, charge } when this player is aiming, else null. */
  draw(now, dt, ctl, pads) {
    if (!this.cur) return;
    this.fit(pads);
    const { ctx, cur, stage, place } = this, b = place.batch, mix = Math.min(1.2, (now - this.at) / this.gap), lerp = (a, c) => a + (c - a) * mix;
    const act = cur.u.find((u) => u[0] === cur.act), shot = cur.p[0], boom = cur.e.find((e) => e[0] === 'boom' || e[0] === 'ray');
    if (boom) this.focus = { x: boom[0] === 'ray' ? boom[3] : boom[1], until: now + 1 };
    const aim = shot ? shot[2] : this.focus && now < this.focus.until ? this.focus.x : act ? act[2] + act[5] * this.viewW * .16 : this.cam, half = this.viewW / 2, s = this.scale;
    this.cam += (aim - this.cam) * Math.min(1, dt * 4); this.cam = Math.min(this.x0 + this.W - half, Math.max(this.x0 + half, this.cam)); if (this.ground) this.ground.focus = X(this.cam);
    const top = this.y1 - this.low / s, bottom = top + stage.h / s, sea = lerp(this.prev.water, cur.water);
    stage.frame({ l: X(this.cam - half), r: X(this.cam + half), t: Y(top), b: Y(bottom) }); place.sea.position.y = Y(sea) - .1;

    const k = s * this.dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, this.canvas.width, this.canvas.height); ctx.setTransform(k, 0, 0, k, -(this.cam - half) * k, -top * k);
    const big = Math.max(1, .82 / s); // keep names readable on small screens

    if (this.marker != null) this.flag(b, now);
    for (const c of cur.c) this.crate(b, c[1], lerp((this.oldCrates.get(c[0]) ?? c)[2], c[2]), c[3], c[4], now);
    const walks = new Map();
    for (const u of cur.u) {
      const o = this.old.get(u[0]) ?? u, x = lerp(o[2], u[2]), y = lerp(o[3], u[3]), [id, side, , , hp, , anim, name, calm, fired] = u;
      const isAct = u === act, mine = isAct && ctl, face = mine ? ctl.face : u[5], nation = this.nation(side, name), color = FACTIONS[nation].color;
      const w = this.walks.get(id) ?? { x, s: 0, yaw: face > 0 ? -TURN : TURN - Math.PI, v: 0, body: new Figure() }, d = Math.abs(x - w.x), carry = isAct || fired ? cur.wp : this.gear[name] ?? (u[11] === 'mage' ? 'fireball' : 'rifle'), held = calm ? null : SPELLS[carry] ? 'staff' : carry; w.x = x; walks.set(id, w);
      if (anim === 1 && (w.s += d) > 32) { w.s = 0; this.onStep?.(); }
      if (dt) w.v += (d / dt * U - w.v) * Math.min(1, dt * 18);
      w.yaw += ((face > 0 ? -TURN : TURN - Math.PI) - w.yaw) * Math.min(1, dt * 13); // always turns to face you on the way round
      const vx = (u[2] - o[2]) / this.gap, vy = (o[3] - u[3]) / this.gap;
      w.body.draw(b, dt, { x: X(x), y: Y(y), yaw: w.yaw, s: SIZE * (name === 'Pip' ? .86 : 1), nation, ink: this.look.ink, hat: HATS[name] ?? 'helm', ...this.looks[name], s: SIZE * (name === 'Pip' ? .86 : this.looks[name]?.tall ?? 1), hit: cur.e.some((q) => q[0] === 'hurt' && Math.abs(q[1] - u[2]) < 6), weapon: held, el: mine ? ctl.el : cur.el, pose: anim === 1 ? 'walk' : cur.w === side ? 'cheer' : isAct && !calm ? 'aim' : 'idle', speed: w.v, vy, air: anim === 2 || (anim === 3 && Math.abs(vy) > 50), loose: anim === 3, push: vx * face, charge: mine ? ctl.charge ?? 0 : 0, fired: !!fired, calm: !!calm, time: now + id });
      if (u[10]) for (let i = 0; i < 5; i++) { const a = i * 1.26 + now; b.box([X(x) + Math.cos(a) * .4, Y(y) + .18 + i * .16, Math.sin(a) * .3], .16, .16, .16, '#c9f4ff', a); } // frozen
      if (isAct) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + now * 1.4; b.spark([X(x) + Math.cos(a) * .62, Y(y) + .06, Math.sin(a) * .42], .055 + Math.sin(now * 5 + i) * .015, color); }
      const up = y - 66;
      ctx.save(); ctx.translate(x, up); ctx.scale(big, big);
      ctx.font = `700 16px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(30,22,62,.8)'; ctx.fillStyle = '#fff';
      ctx.strokeText(name, 0, -6); ctx.fillText(name, 0, -6); this.bar(0, 0, 38, hp / 100, color);
      if (isAct) { const q = -26 - Math.abs(Math.sin(now * 3)) * 5; ctx.beginPath(); ctx.moveTo(-8, q - 10); ctx.lineTo(8, q - 10); ctx.lineTo(0, q); ctx.closePath(); ctx.stroke(); ctx.fillStyle = '#ffe08a'; ctx.fill(); }
      ctx.restore();
      if (mine) this.guide(x, y, ctl, cur.wp);
    }
    this.walks = walks;

    for (const [wx, wy, ww, wh] of cur.k) for (let q = 0; q < 3; q++) b.box([X(wx + ww / 2), Y(wy + wh) + (q + .5) * wh / 120, 0], ww / 40, wh / 120 - .03, 1.5, q % 2 ? '#8fa0a6' : '#7d8d94');
    for (const [fx, fy] of cur.f) for (let i = 0; i < 16; i++) { const q = (now * 1.5 + i / 16) % 1; b.spark([X(fx) + Math.sin(i * 7) * .95, Y(fy) + q * .9 - .15, Math.cos(i * 5) * .6], .2 * (1 - q), q < .35 ? '#ffe08a' : '#ff8a3a'); }
    for (const p of cur.p) {
      const o = this.oldShots.get(p[0]) ?? p, x = lerp(o[2], p[2]), y = lerp(o[3], p[3]), P = [X(x), Y(y), 0];
      if (p[1] === 'rocket') {
        const c = Math.cos(p[4]), n = -Math.sin(p[4]), at = (d) => [P[0] + c * d, P[1] + n * d, 0];
        b.rod(at(-.28), at(.2), .1, '#8c7b6b'); b.cone(at(.18), at(.44), .13, '#d8dcec'); b.spark(at(-.4), .12 + Math.random() * .08, '#9ff4ff'); b.spark(at(-.62), .08, '#ffffff');
        if (Math.random() < .6) this.fx.push({ k: 'puff', x, y, r: .16, born: now, life: .7 });
      } else if (p[1] === 'fireball') { b.spark(P, .24, '#ff9a3c'); b.spark(P, .15, '#fff0b0'); for (let i = 0; i < 2; i++) this.fx.push({ k: 'bit', x, y, vx: (Math.random() - .5) * 60, vy: -30, vz: 0, born: now, life: .45, color: i ? '#ff7a2e' : '#ffd05c', r: .14, hot: true }); }
      else { b.ball(P, .17, '#3f6fb5'); b.spark([P[0] + Math.sin(now * 20) * .06, P[1] + .2, 0], .07, '#9ff4ff'); if (Math.random() < .3) this.fx.push({ k: 'bit', x, y, vx: 0, vy: -20, vz: 0, born: now, life: .3, color: '#9ff4ff', r: .05, hot: true }); }
    }
    for (const f of this.fx) this.paintFx(b, f, now, sea, big, dt);
    this.fx = this.fx.filter((f) => now - f.born < f.life);
    if (this.viewW < this.W - 1) this.radar(cur, half, top + (pads.top + 6) / s);
  }

  /** Where the shot will start out. Throws only show the first part of the arc: the rest is skill. */
  guide(x, y, { el, face, charge }, weapon) {
    const { ctx } = this, w = ARMS[weapon], cy = y - CHEST, dx = Math.cos(el) * face, dy = -Math.sin(el);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(30,22,62,.6)'; ctx.lineWidth = 2;
    const dot = (px, py, r, a) => { ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.stroke(); ctx.fill(); };
    if (w.strike) { const px = x + face * (10 + w.reach[0] + (w.reach[1] - w.reach[0]) * (charge ?? .35)); for (let i = 0; i < 12; i++) dot(px, y - 330 + i * 34, 2 + (i === 11 ? 3 : 0), charge == null ? .35 : .9); }
    else if (weapon === 'wall') { ctx.globalAlpha = .75; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 5]); ctx.strokeRect(x + face * 46 - 11, y - 62, 22, 62); ctx.setLineDash([]); }
    else if (weapon === 'blink') { for (let i = 1; i <= 8; i++) dot(x + dx * i * 21, cy + dy * i * 21, i === 8 ? 7 : 2, i === 8 ? .9 : .5); }
    else if (w.charge) {
      const v = w.speed[0] + (w.speed[1] - w.speed[0]) * (charge ?? .5);
      for (let i = 1; i <= 8; i++) { const t = i * .055; dot(x + dx * (10 + v * t), cy + dy * v * t + this.gravity * w.drop * t * t / 2, 3.6 - i * .25, 1 - i * .09); }
      if (charge != null) {
        ctx.globalAlpha = 1; ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(30,22,62,.6)'; ctx.beginPath(); ctx.arc(x, cy, 40, -Math.PI / 2, 1.5 * Math.PI); ctx.stroke();
        ctx.lineWidth = 5; ctx.strokeStyle = charge > .8 ? '#ff7a5c' : charge > .45 ? '#ffc64a' : '#8fe08a'; ctx.beginPath(); ctx.arc(x, cy, 40, -Math.PI / 2, -Math.PI / 2 + TAU * charge); ctx.stroke();
      }
    } else { const n = weapon === 'kick' ? 2 : weapon === 'shotgun' || weapon === 'gust' ? 7 : 9; for (let i = 1; i <= n; i++) dot(x + dx * (26 + i * 16), cy + dy * (26 + i * 16), 2.6, 1 - i / (n + 2)); }
    ctx.globalAlpha = 1;
  }

  bar(x, y, w, v, color) {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(30,22,62,.8)'; ctx.fillRect(x - w / 2 - 1.5, y - 1.5, w + 3, 7); ctx.fillStyle = color; ctx.fillRect(x - w / 2, y, w * Math.max(0, v), 4);
  }

  crate(b, x, y, kind, landed, t) {
    const px = X(x), py = Y(y), med = kind === 'medkit';
    b.box([px, py + .32, 0], .64, .6, .6, med ? '#fbf6ea' : '#b98249', .3); b.box([px, py + .32, 0], .67, .1, .63, med ? '#e4574c' : '#7d5230', .3);
    if (!landed) { // comes down on a little balloon
      const s = Math.sin(t * 2) * .1; for (const d of [-.26, .26]) b.rod([px + d, py + .6, 0], [px + d * 1.6 + s, py + 1.35, 0], .014, '#fff4d2');
      b.ball([px + s, py + 1.95, 0], .68, med ? '#ff8f7c' : '#ffd05c', .76); b.ball([px + s, py + 1.95, 0], .4, '#fff6e2', .8);
    }
    if (!med) { const { ctx } = this; ctx.fillStyle = '#fff4d2'; ctx.strokeStyle = 'rgba(60,34,14,.85)'; ctx.lineWidth = 3; ctx.font = `800 15px ${FONT}`; ctx.textAlign = 'center'; const c = { grenade: 'B', rocket: 'R', shotgun: 'S' }[kind]; ctx.strokeText(c, x, y - 8); ctx.fillText(c, x, y - 8); }
  }

  flag(b, t) {
    const x = X(this.marker), y = Y(this.flagY); b.rod([x, y, -.4], [x, y + 2.9, -.4], .05, '#6b5140'); b.ball([x, y + 2.95, -.4], .1, '#ffce4a');
    for (let i = 0; i < 7; i++) b.box([x + .12 + i * .17, y + 2.45 + Math.sin(t * 5 - i * .8) * .035 * i, -.4], .19, .74, .04, i % 2 ? '#ffce4a' : '#ffdf86');
    for (let i = 0; i < 12; i++) { const k = (t * .4 + i / 12) % 1; b.spark([x + Math.cos(i * 2.4) * .5, y + k * 3, Math.sin(i * 2.4) * .4], .06 * (1 - k), '#ffe9a8'); }
  }

  paintFx(b, f, now, sea, big, dt) {
    const { ctx } = this, a = now - f.born, q = Math.min(1, Math.max(0, a / f.life));
    if (q >= 1) return;
    if (f.k === 'bit') { const p = [X(f.x + f.vx * a), Y(f.y + f.vy * a + 350 * a * a), f.vz * a]; f.hot ? b.spark(p, f.r * (1 - q), f.color) : b.ball(p, f.r * (1 - q), f.color); }
    else if (f.k === 'chunk') b.box([X(f.x + f.vx * a), Y(f.y + f.vy * a + 480 * a * a), f.vz * a], .3 * (1 - q * .5), .3 * (1 - q * .5), .3 * (1 - q * .5), f.color, a * 5, a * 6);
    else if (f.k === 'bolt') { if (q < .3 || q > .45) { let p = [X(f.x), Y(f.y), 0]; for (let i = 0; i < 9; i++) { const n = [X(f.x) + Math.sin(i * 7.3 + f.seed) * .55, p[1] + 1.5, Math.cos(i * 5) * .3]; b.beam(p, n, .1 * (1 - q), '#ffffff'); p = n; } } }
    else if (f.k === 'ray') b.beam([X(f.x), Y(f.y), 0], [X(f.x2), Y(f.y2), 0], .055 * (1 - q), q < .4 ? '#ffffff' : '#8ff0ff');
    else if (f.k === 'flash') b.spark([X(f.x), Y(f.y), .1], .34 * (1 - q), '#c9fbff');
    else if (f.k === 'puff') b.ball([X(f.x), Y(f.y) + q * .9, .2], f.r * (.6 + q) * (1 - q * q), '#ffffff');
    else if (f.k === 'ball') { const g = f.r * U * (.4 + .6 * Math.sqrt(q)) * (1 - q ** 3); for (const [c, r, z] of [['#ff7a2e', 1, 0], ['#ffc64a', .74, .45], ['#fff6d0', .46, .9]]) b.spark([X(f.x), Y(f.y - 14 * q), z * g], r * g, c); }
    else if (f.k === 'ring') { ctx.globalAlpha = 1 - q; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (.3 + .8 * q), 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
    else if (f.k === 'text') { ctx.save(); ctx.translate(f.x, f.y - q * 34); ctx.scale(big, big); ctx.globalAlpha = Math.min(1, (1 - q) * 2.5); ctx.font = `800 24px ${FONT}`; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(58,18,40,.85)'; ctx.fillStyle = f.color; ctx.strokeText(f.text, 0, 0); ctx.fillText(f.text, 0, 0); ctx.restore(); }
    else if (f.k === 'body') { f.body.draw(b, dt, { x: X(f.x), y: Y(f.y) - Math.max(0, q - .7) * 3, time: now, yaw: f.face > 0 ? -TURN : TURN - Math.PI, s: SIZE, nation: this.nations[f.side], ink: this.look.ink, ...this.looks[f.name], pose: 'lie' }); }
  }

  /** Whole-map strip for small screens. */
  radar(cur, half, top) {
    const { ctx } = this, left = this.cam - half, w = this.viewW - 32, X = (x) => left + 16 + (x - this.x0) / this.W * w, u = 1 / this.scale, y = top + 8 * u;
    ctx.fillStyle = 'rgba(30,22,62,.6)'; ctx.beginPath(); ctx.roundRect(left + 10, y - 3 * u, w + 12, 16 * u, 6 * u); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.5 * u; ctx.strokeRect(X(this.cam - half), y - 2 * u, half * 2 / this.W * w, 14 * u);
    for (const p of cur.u) { ctx.fillStyle = FACTIONS[this.nation(p[1], p[7])].color; ctx.beginPath(); ctx.arc(X(p[2]), y + 5 * u, (p[0] === cur.act ? 5 : 3.4) * u, 0, TAU); ctx.fill(); }
  }
}
