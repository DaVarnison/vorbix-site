// The part of a fight you can see: health bars, buttons, sparks. The rules are in brawl.js.
import { glyph } from './icons.js';
import { SKILLS, SLOTS, SPECIALS, cost } from './brawl.js';
import { keyFor, prefs } from './settings.js';
import * as sound from './sound.js';
import { btn, h } from './ui.js';
import { Figure } from './world/figures.js';
import { X, Y } from './world/places.js';

const NOISE = { rifle: 'rifle', shotgun: 'shotgun', grenade: 'throw', rocket: 'rocket', staff: 'spark', kick: 'throw' };
/** w: { stage, press(slot), release(), drink(k), pause(), bits() }. Everything else is asked for each frame. */
export function createCombat(w) {
  const { stage } = w, meters = h('.sf-vitals', { hidden: true }), bars = h('.sf-foes'), tally = h('.sf-combo', { hidden: true }, h('b'), h('span')), acts = h('.sf-acts'), charge = h('i'); let B = null, slots = {}, bag = {}, foes = new Map(), looks = {}, last = {};
  const meter = (cls = '') => { const i = h('i'); return { el: h(`.sf-life${cls}`, {}, i), set(k) { i.style.width = `${Math.max(0, k * 100).toFixed(1)}%`; } }; };
  const button = (slot, S, key, cls = '') => { const b = h(`button.sf-act${cls}`, { type: 'button', 'aria-label': S.name, title: `${S.name}. ${S.about}`, oncontextmenu: (e) => e.preventDefault(),
    onpointerdown(e) { e.preventDefault(); e.stopPropagation(); try { this.setPointerCapture(e.pointerId); } catch {} sound.wake(); w.press(slot, true); }, onpointerup: () => w.release(slot), onpointercancel: () => w.release(slot) }, glyph(S.icon), h('kbd', {}, keyFor(key)), h('span', {}, S.name)); return b; };
  /** The buttons. They're there all the time: potions only join them in a fight. */
  function build(brawl, { fighting, open = [], potions }) {
    B = brawl; last = {}; slots = {}; bag = {}; for (const f of foes.values()) f.el.remove(); foes.clear(); bars.replaceChildren(tally); tally.hidden = true; meters.hidden = !fighting; acts.classList.add('all');
    slots.attack = button('attack', SKILLS[B.loads.attack], 'hit', '.main'); for (const q of SLOTS) if (B.loads[q]) slots[q] = button(q, SKILLS[B.loads[q]], q); if (fighting) { for (const [k, n] of Object.entries(potions ?? {})) if (n > 0) { const b = button(k, { name: `${n}`, about: k === 'health' ? 'Health potion: 50 health' : 'Swift tonic: faster for 10 seconds', icon: 'potion' }, k === 'health' ? 'drink' : 'tonic', `.${k}`); b.setAttribute('aria-label', k === 'health' ? 'Health potion' : 'Swift tonic'); bag[k] = b; } }
    acts.replaceChildren(...Object.values(bag), ...SLOTS.map((q, i) => slots[q] ?? (open.includes(q) ? h('.sf-act.shut.bare', { title: 'Nothing on this button yet. Learn a skill in your journal.', 'aria-label': `Special ${i + 1}, empty` }, glyph('star'), h('kbd', {}, String(i + 1))) : h('.sf-act.shut', { title: SPECIALS[q][0], 'aria-label': `Special ${i + 1}, locked. ${SPECIALS[q][0]}` }, glyph('lock'), h('kbd', {}, String(i + 1))))), slots.attack); { const b = button('block', { name: 'Block', about: 'Stops anything from in front', icon: 'shield' }, 'guard', '.block'); b.firstChild.classList.add('shield'); acts.insertBefore(b, slots.attack); } if (!fighting) return;
    last.pals = B.friends.map((f) => { const m = meter('.pal'); return { f, m, el: h('.sf-pal', {}, h('span', {}, f.name, f.role ? h('small', {}, f.role === 'healer' ? 'heals' : 'guards') : null), m.el) }; });
    meters.replaceChildren(h('.sf-life.charge', {}, charge), ...last.pals.map((p) => p.el), h('.sf-row', {}, btn('sf-small', 'Pause', w.pause))); 
    for (const f of B.foes) greet(f);
  }
  /** A bar over somebody's head. A boss gets a long one across the top, and a name card. */
  function greet(f) { const m = meter(f.boss ? '.long' : ''), el = h(`.sf-foe${f.boss ? '.boss' : ''}`, {}, h('b', {}, f.name), m.el); bars.append(el); foes.set(f, { m, el }); if (f.boss) { bars.append(h('.sf-bosscard', { onanimationend(e) { if (e.target === this) this.remove(); } }, h('b', {}, f.name), h('span', {}, f.boss))); sound.play('boom'); stage.jolt = Math.max(stage.jolt, .3); } }
  const cheers = [[30, 'Unbelievable!'], [20, 'Wild!'], [12, 'Lovely!'], [6, 'Nice!']], arcs = [];
  const setLooks = (l) => { looks = l; };
  function number(x, y, text, cls = '') { if (bars.children.length > 40) return; const p = stage.spot(stage.pos.clone().set(X(x), Y(y), 0)); if (!p) return; const n = h(`.sf-hit${cls}`, { onanimationend() { this.remove(); } }, text); n.style.left = `${(p[0] + (Math.random() - .5) * 26).toFixed(0)}px`; n.style.top = `${p[1].toFixed(0)}px`; bars.append(n); }
  /** Turns what just happened into noise, numbers and sparks. */
  function hear(burst, now) {
    const ev = B.events; B.events = []; for (const e of ev) {
      const [k, a, b, c, d] = e;
      if (k === 'use') { const S = a; sound.play(S.do === 'mend' ? 'pickup' : S.do === 'guard' ? 'crate' : S.do === 'dash' ? 'jump' : S.held ? NOISE[S.held] : 'throw'); if (S.do === 'dash' || S.hold) burst(b, c - 20, '#ffffff', 8); if (S.do === 'guard') burst(b, c - 24, '#ffe89a', 14); }
      else if (k === 'swing') { if (!b) continue; const x = a.u.x + a.u.face * c0(b) , y = a.u.y - 26 * (a.big ?? 1); w.bits().push({ x: X(x), y: Y(y), z: .3, vx: a.u.face * 2, vy: .4, born: now, life: .16, color: '#ffffff', size: .3 }); sound.play(c ? 'kick' : 'throw'); }
      else if (k === 'slash') { arcs.push({ u: a.u, f: a.u.face, n: b, born: now }); sound.play('throw'); }
      else if (k === 'smack') { w.stop(.075); stage.jolt = Math.max(stage.jolt, .2); burst(a, b, '#ffffff', 16); sound.play('crate'); }
      else if (k === 'combo') { if (a >= 2) { tally.hidden = false; tally.firstChild.textContent = String(a); tally.lastChild.textContent = cheers.find((c2) => a >= c2[0])?.[1] ?? 'hits'; tally.classList.remove('pop'); void tally.offsetWidth; tally.classList.add('pop'); } else tally.hidden = true; }
      else if (k === 'open') { number(a.u.x, a.u.y - 72 * (a.big ?? 1), 'Wide open!', '.good'); burst(a.u.x + a.u.face * 16, a.u.y - 26, '#c9a66a', 18); sound.play('crate'); stage.jolt = Math.max(stage.jolt, .16); } else if (k === 'clank') { if (!(now - (a.told ?? -9) < .7)) { a.told = now; number(a.u.x, a.u.y - 72 * (a.big ?? 1), 'Blocked', '.pal'); } burst(a.u.x + a.u.face * 18, a.u.y - 28, '#dfe4ee', 6); sound.play('step-hard'); }
      else if (k === 'shout') { number(a.u.x, a.u.y - 72, 'OVER HERE!', '.good'); rings.push({ x: X(a.u.x), y: Y(a.u.y), r: 5, born: now, col: '#ffce4a', flat: true }); sound.play('boom'); } else if (k === 'toss') sound.play('throw'); else if (k === 'join') { burst(a.u.x, a.u.y - 10, '#ffffff', 10); sound.play('jump'); }
      else if (k === 'say') number(a.u.x, a.u.y - 72 * (a.big ?? 1), b, '.good'); else if (k === 'burn') number(a.u.x, a.u.y - 40, '2', '.pal'); else if (k === 'rush') { sound.play('lower'); burst(a.u.x, a.u.y - 6, '#ffffff', 10); }
      else if (k === 'caught') { burst(a.u.x, a.u.y - 26, '#ffffff', 34); number(a.u.x, a.u.y - 72, 'Something caught you', '.good'); sound.play('spark'); }
      else if (k === 'rage') { number(a.u.x, a.u.y - 80 * (a.big ?? 1), 'Now it is angry', '.me'); stage.jolt = .4; sound.play('boom'); foes.get(a)?.el.classList.add('mad'); }
      else if (k === 'wave') { for (const f of a) { greet(f); burst(f.u.x, f.u.y - 20, '#ffffff', 12); } sound.play('jump'); w.wave?.(a, b); }
      else if (k === 'loot') { burst(b, c, a === 'food' ? '#7fe08a' : '#ffce4a', 5); if (a !== 'food') sound.play('pickup'); }
      else if (k === 'boom') { const strike = d === 'strike', col = e[5] ?? (strike ? '#9ff4ff' : d === 'nova' ? '#dff6ff' : d === 'slam' ? '#ffffff' : '#ffb347'); rings.push({ x: X(a), y: Y(b), r: c / 40, born: now, col, strike, flat: d === 'slam' || d === 'nova' }); burst(a, b, col, 16); stage.jolt = Math.max(stage.jolt, d === 'nova' ? .12 : .28); sound.play(strike ? 'spark' : 'boom'); }
      else if (k === 'hurt') { number(a.u.x, a.u.y - 58 * (a.big ?? 1), String(b), a.you ? '.me' : a.side && !(c && !c.you) ? '' : '.pal'); burst(a.u.x, a.u.y - 26, a.you ? '#ff7a6a' : '#ffe89a', 5); sound.play('hurt'); if (a.you) stage.jolt = Math.max(stage.jolt, .16); }
      else if (k === 'empty') { number(a.u.x, a.u.y - 58, 'No life force', '.pal'); sound.play('lower'); } else if (k === 'rise') { w.shield(true); burst(a.u.x, a.u.y - 26, '#ff8a9a', 30); number(a.u.x, a.u.y - 58, 'Up you get', '.good'); sound.play('win'); } else if (k === 'heart') { burst(a.u.x, a.u.y - 30, '#e0404f', 16); sound.play('lose'); } else if (k === 'raise') sound.play('crate'); else if (k === 'block') { const x = a.u.x + a.u.face * 20, y = a.u.y - 28; if (b) number(a.u.x, a.u.y - 58, 'Perfect!', '.good'); w.shield(b); burst(x, y, b || a.ward !== 'ward' ? '#ffe89a' : '#8fd8ff', b ? 22 : 9); sound.play(b ? 'win' : 'step-hard'); stage.jolt = Math.max(stage.jolt, b ? .2 : .1); } else if (k === 'broken') { number(a.u.x, a.u.y - 58, 'Guard broken!', '.me'); sound.play('boom'); stage.jolt = .3; burst(a.u.x + a.u.face * 20, a.u.y - 28, '#8fd8ff', 24); }
      else if (k === 'miss') number(a.u.x, a.u.y - 58, 'Missed', '.pal'); else if (k === 'heal') { number(a.u.x, a.u.y - 58, `+${b}`, '.good'); burst(a.u.x, a.u.y - 24, '#7fe08a', 12); } else if (k === 'swift') burst(a.u.x, a.u.y - 24, '#3fb6e8', 14);
      else if (k === 'freeze') { burst(a.u.x, a.u.y - 24, '#a8e8ff', 12); sound.play('spark'); } else if (k === 'down') { sound.play('lower'); burst(a.u.x, a.u.y - 10, '#ffffff', 12); } else if (k === 'back') number(a.u.x, a.u.y - 58, 'Back up!', '.good'); else if (k === 'shoot') sound.play('rifle'); else if (k === 'pop') burst(a, b, c, 5);
    }
    return ev;
  }
  const c0 = (r) => (typeof r === 'number' ? r * .7 : 34), rings = [];
  function draw(b, dt, now, k, size) {
    if (!B) return; b.lined = true;
    for (const f of [...B.foes, ...B.friends]) {
      const u = f.u, p = f.at ?? [u.x, u.y], x = p[0] + (u.x - p[0]) * k, y = p[1] + (u.y - p[1]) * k; f.body ??= new Figure(); const down = f.hp <= 0, cold = f.frozen > 0, v = Math.abs(u.vx) / 40, want = u.face > 0 ? -.4 : .4 - Math.PI; f.yaw = (f.yaw ?? want) + (want - (f.yaw ?? want)) * Math.min(1, dt * 14);
      const l = looks[f.name] ?? {}, act = f.act, s = size * (l.tall ?? 1) * (f.big > 1 ? 1.12 : 1), lob = act?.move.do === 'lob', up = !act && !down && !u.loose && (f.role === 'tank' ? f.guard > 0 : f.side && (f.F.shield ? !(f.open > 0) && !(f.dizzy > 0) : f.brace > 0)), bash = f.role === 'tank' && act;
      f.body.draw(b, cold ? 0 : dt, { ...l, x: X(x), y: Y(y), z: f.side ? -.1 : -.2, yaw: f.yaw, s, up: up || !!bash, weapon: lob ? 'grenade' : f.held, el: f.el, pose: down && u.ground ? 'lie' : up && v < .3 ? 'guard' : act || now - f.firedAt < .3 ? 'aim' : v > .3 ? 'walk' : 'aim', speed: v, vy: -u.vy, air: !u.ground, loose: u.loose, push: Math.sign(u.vx) * u.face || -1, fired: B.t - f.firedAt < .18, hit: B.t - f.hitAt < .12, charge: act ? act.t / act.move.wind : 0, time: now });
      if (cold) { for (let i = 0; i < 6; i++) { const q = i * 1.047; b.cone([X(x) + Math.cos(q) * .45, Y(y), Math.sin(q) * .4 - .1], [X(x) + Math.cos(q) * .32, Y(y) + 1.1 + (i % 3) * .3, Math.sin(q) * .28 - .1], .17, '#a8e8ff'); } }
      if (act?.move.do === 'mend') { const o = act.q.u, w2 = act.t / act.move.wind; for (let i = 0; i < 12; i++) { const e = (i / 12 + now * 1.4) % 1; b.spark([X(x) + (X(o.x) - X(x)) * e, Y(y) + 1.1 + (Y(o.y) - Y(y)) * e + Math.sin(e * 3.14) * .8, .3], .05 + w2 * .08, i % 3 ? '#7fe08a' : '#fff4d2'); } }
      if (f.cross > 0 && !down) { const h2 = Y(y) + 2.2 * s / 1.15; for (const e of [-1, 1]) b.spark([X(x) + e * .3, h2 + .15, .2], .08, '#ffce4a'); }
      if (act && f.side) { const q = act.t / act.move.wind, red = act.q?.you || f.boss ? '#ff5a4a' : '#ffb347', top = Y(y) + 2.35 * s / 1.15 * (f.big > 1 ? 1.15 : 1); b.box([X(x), top + .36, 0], .13, .34, .13, red); b.box([X(x), top + .06, 0], .13, .13, .13, red); if (act.move.reach || act.move.do === 'quake') { const r = (act.move.reach ?? act.move.r) / 40; for (let i = 1; i <= 7; i++) { const g = i / 7 * r * Math.min(1, q * 1.15); for (const d of act.move.do === 'quake' ? [-1, 1] : [u.face]) b.spark([X(x) + d * g, Y(y) + .08, .5], .07, red); } } }
      if (f.guard > 0 && !f.role) halo(b, X(x), Y(y), now); const top2 = Y(y) + 2.3 * s / 1.15 * (f.big > 1 ? 1.15 : 1);
      if (f.dizzy > 0 && !down) for (let i = 0; i < 4; i++) { const q = now * 5 + i * 1.57; b.spark([X(x) + Math.cos(q) * .5, top2 + .1, Math.sin(q) * .3], .1, '#ffce4a'); } if (f.marked > 0 && !down) for (let i = 0; i < 12; i++) { const q = i * .524 + now; b.spark([X(x) + Math.cos(q) * .7, Y(y) + 1 + Math.sin(q) * .7, .3], .05, '#ff5a4a'); }
      if ((f.burn > 0 || f.rage) && !down) for (let i = 0; i < 6; i++) { const q = (now * 1.6 + i * .17) % 1; b.spark([X(x) + Math.sin(i * 9 + now * 3) * .35 * (f.big > 1 ? 1.4 : 1), Y(y) + .3 + q * 1.9, .25], .12 * (1 - q), i % 2 ? '#ffce4a' : '#ff6a3c'); }
    }
    for (const c of B.loot) { const p = c.at ?? [c.x, c.y], x = X(p[0] + (c.x - p[0]) * k), y = Y(p[1] + (c.y - p[1]) * k); if (c.kind === 'coin') { const q = Math.cos(now * 6 + c.x) * .13; b.rod([x - q, y, -.03], [x + q, y, .03], .15, '#ffce4a'); b.spark([x, y, .2], .05, '#fff4d2'); } else { b.ball([x, y + .05, 0], .2, '#c98f55', .1); b.ball([x + .14, y + .1, .05], .15, '#e0b070', .1); } }
    for (const g of arcs) { const q = (now - g.born) / .2; if (q > 1) continue; const up = g.n === 'up' || g.n === 2, a0 = up ? -1.3 : g.n === 1 ? .9 : -.7, a1 = up ? 1.5 : g.n === 1 ? -.9 : .8, r = up ? 1.75 : 1.5; for (let i = 0; i < 16; i++) { const e = i / 15, h2 = a0 + (a1 - a0) * Math.min(1, q * 1.8) * e, z = (1 - q) * (.06 + e * .13); for (let j = 0; j < 3; j++) b.spark([X(g.u.x) + g.f * Math.cos(h2) * (r - j * .13), Y(g.u.y) + .95 + Math.sin(h2) * (r - j * .13), .35], z * (1 - j * .25), j === 1 ? '#fff4d2' : up ? '#ffce4a' : '#ffffff'); } } while (arcs[0] && now - arcs[0].born > .25) arcs.shift();
    if (B.me.block && B.me.ward === 'ward') { const u = B.me.u, up = Math.min(1, (B.t - B.me.blockAt) / .12), lit = w.shield(); for (let i = -6; i <= 6; i++) { const q = i / 6 * 1.2 * up, r = .74 + lit * .1; for (let j = 0; j < 2; j++) b.spark([X(u.x) + u.face * (Math.cos(q) * r + .06 - j * .1), Y(u.y) + .92 + Math.sin(q) * 1.02, .25], (.075 + lit * .06) * (1 - Math.abs(i) * .06), j ? '#4d9bf0' : lit > .5 ? '#ffffff' : '#bfe8ff'); } } // the shield is made of the same stuff as the blue bar
    if (B.me.guard > 0) halo(b, X(B.me.u.x), Y(B.me.u.y), now);
    for (const s of B.shots) {
      const p = s.from ?? [s.x, s.y], x = X(p[0] + (s.x - p[0]) * k), y = Y(p[1] + (s.y - p[1]) * k), a = Math.atan2(-s.vy, s.vx), c = Math.cos(a), n = Math.sin(a), col = s.S?.color ?? '#ff7a6a';
      if (s.turnip) { b.ball([x, y, 0], .16, '#f3e6f0'); b.ball([x, y + .07, .02], .12, '#c98fd0', .06); b.rod([x, y + .15, 0], [x - .06, y + .34, 0], .04, '#5f9a4a'); }
      else if (s.S?.shape === 'air') { const r = s.r / 40 * 1.5; for (let i = -4; i <= 4; i++) { const q = i / 4 * 1.15, dx = Math.cos(q) * r - r * .4, dy = Math.sin(q) * r, w2 = (1 - Math.abs(i) / 5) * (.1 + s.full * .1); b.spark([x + dx * c - dy * n, y + dx * n + dy * c, .1], w2 + .05, i % 2 ? '#ffffff' : col); b.spark([x + (dx - .4) * c - dy * n, y + (dx - .4) * n + dy * c, .05], w2 * .7, col); } }
      else if (s.g) { b.ball([x, y, 0], .17, '#3f6fb5'); b.spark([x, y + .2, 0], .09, col); } else if (s.splash) { b.spark([x, y, 0], .24, col); for (let i = 1; i < 5; i++) b.spark([x - c * i * .2, y - n * i * .2, 0], .2 - i * .035, i % 2 ? '#ffe89a' : col); }
      else { b.rod([x - c * .3, y - n * .3, 0], [x + c * .2, y + n * .2, 0], .045, col); b.spark([x + c * .25, y + n * .25, 0], .08, '#ffffff'); }
    }
    for (const m of B.marks) { const r = m.r / 40, q = Math.min(1, m.t / m.wait), x = X(m.x), y = Y(m.y) + .07; for (let i = 0; i < 18; i++) { const g = i / 18 * Math.PI * 2 + now; b.spark([x + Math.cos(g) * r, y, Math.sin(g) * r * .5], .06 + q * .05, m.color); } if (m.side) b.spark([x, Y(m.y) + 5 * (1 - q) + .3, 0], .16 + q * .12, m.color); }
    for (const g of rings) { const q = (now - g.born) / .32, r = g.r * Math.min(1, .3 + q); if (q > 1) continue; for (let i = 0; i < 20; i++) { const e = i / 20 * Math.PI * 2; b.spark([g.x + Math.cos(e) * r, g.y + (g.flat ? .1 + (i % 3) * .1 : Math.sin(e) * r), g.flat ? Math.sin(e) * r * .5 : .1], .16 * (1 - q), i % 3 ? g.col : '#ffffff'); } if (g.strike) for (let i = 0; i < 16; i++) b.spark([g.x + Math.sin(i * 7.3) * .22, g.y + i * .45, 0], .16 * (1 - q), i % 2 ? g.col : '#ffffff'); }
    while (rings[0] && now - rings[0].born > .4) rings.shift();
    const c = B.charge; if (c) { const u = B.me.u, q = Math.min(1, c.t / c.max); for (let i = 0; i < 5 + q * 9; i++) { const e = now * 9 + i * 2.4, r = (.7 - q * .3) * (1 - (now * 2 + i * .13) % 1 * .6); b.spark([X(u.x) + u.face * .5 + Math.cos(e) * r, Y(u.y) + .95 + Math.sin(e) * r, .2], .05 + q * .06, q >= 1 ? '#ffe89a' : '#dff6ff'); } }
    b.lined = false;
  }
  const halo = (b, x, y, t) => { for (let i = 0; i < 12; i++) { const q = i * .524 + t * 2; b.spark([x + Math.cos(q) * .62, y + .95 + Math.sin(q) * .95, .2], .07, '#ffe89a'); } };
  /** Bars follow people about, and wait at the edge of the screen for anyone who's off it. */
  function paint() {
    if (!B) return; const m = B.me; for (const k in slots) { const q = m.wait[k] ? m.cool[k] / m.wait[k] : 0, v = q > .01 && (k !== 'attack' || m.wait[k] > .7) ? q.toFixed(2) : '0'; if (slots[k].dataset.k !== v) { slots[k].dataset.k = v; slots[k].style.setProperty('--k', v); slots[k].classList.toggle('wait', v !== '0'); } const dry = m.force < cost(SKILLS[B.loads[k]]); if (slots[k].dry !== dry) { slots[k].dry = dry; slots[k].classList.toggle('dry', dry); } }
    if (!B.fighting) return; for (const p of last.pals) p.m.set(p.f.hp / p.f.maxHp); charge.style.width = `${B.charge ? Math.min(1, B.charge.t / B.charge.max) * 100 : 0}%`;
    let stack = 0; for (const [f, g] of foes) { if (f.boss) { g.m.set(f.hp / f.maxHp); continue; } g.el.hidden = f.hp <= 0; if (g.el.hidden) continue; g.m.set(f.hp / f.maxHp); const p = stage.spot(stage.pos.clone().set(X(f.u.x), Y(f.u.y) + 2.5 * (f.big > 1 ? 1.35 : 1) + .5, 0)); if (!p) continue; f.unseen = p[0] < -20 || p[0] > stage.w + 20; const off = p[0] < 0 ? '◀ ' : p[0] > stage.w ? ' ▶' : ''; if (g.off !== off) { g.off = off; g.el.firstChild.textContent = off === ' ▶' ? f.name + off : off + f.name; } g.el.style.translate = `calc(${Math.max(62, Math.min(stage.w - 62, p[0])).toFixed(1)}px - 50%) calc(${Math.max(130, Math.min(stage.h - 150, p[1] - (off ? 44 * stack++ : 0))).toFixed(1)}px - 100%)`; }
  }
  return { press: w.press, release: w.release, meters, bars, acts, build, setLooks, hear, draw, paint, drunk(k, n) { const b = bag[k]; if (!b) return; if (n > 0) b.lastChild.textContent = String(n); else { b.remove(); delete bag[k]; } }, clear() { rings.length = 0; for (const f of foes.values()) f.el.remove(); foes.clear(); arcs.length = 0; bars.replaceChildren(); meters.hidden = true; } };
}
