// The rules of a battle: no drawing, no DOM, no timers. The browser runs this for local
// games and server/index.js runs the very same file for online ones.
import { ARMS, BOSSES, CLASSES, FACTIONS, MANA, MAPS, NAMES, RULES, WEAPONS, WORLD_W, buildMap, poolsOf } from './data.js';
import { BLOCKS, CELL } from './land.js';

export const TICK = 1 / 20;
const SUB = 3, DT = TICK / SUB;
export const TALL = 46, HALF = 8, CHEST = 30; // fighter size
const own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

/**
 * teams: two of { faction, fighters?: [{ name, x?, hp?, cls? }], size?, ammo? }   cls is a key of CLASSES
 *   fighters can also have power (damage), walk (steps) and mana (extra), for levels in the adventure
 * land: a block island (land.js) to fight on instead of a map. Its blocks break.
 * roam: just walking around, no turns.
 * goal (story only): { type: 'survive', rounds } | { type: 'reach' | 'peace', x, who }
 *   'hero' names a side-0 fighter who must not fall. Without a goal, last side standing wins.
 */
export class Sim {
  constructor({ map = 'hollow', teams, goal = null, hero = null, flood = RULES.floodFrom, first = 0, crates = true, land = null, roam = false, rng = Math.random }) {
    this.land = land; this.roam = roam; this.map = land ?? MAPS[map]; this.width = land ? land.w : WORLD_W; this.walls = []; this.fires = [];
    this.boxes = land ? [] : buildMap(map); this.pools = land ? land.pools : poolsOf(map).filter((p) => (p[3] ?? 'water') === 'water');
    this.rng = rng; this.goal = goal; this.hero = hero; this.floodFrom = flood; this.crateDrops = crates;
    this.g = RULES.gravity * (this.map.gravity ?? 1);
    this.water = land?.water ?? RULES.water; this.t = 0; this.nextId = 1; this.events = []; this.shots = []; this.crates = [];
    this.winner = null; this.broken = false; this.fallen = [];
    this.teams = teams.map((t) => {
      const f = FACTIONS[t.faction], ammo = {};
      for (const [k, w] of Object.entries(WEAPONS)) ammo[k] = t.ammo?.[k] ?? (w.ammo < 0 ? -1 : w.ammo + (f.extra?.[k] ?? 0));
      return { faction: f, ammo, next: 0, bag: { ...t.bag } };
    });
    this.units = [];
    teams.forEach((t, side) => {
      const list = t.fighters ?? NAMES[side].slice(0, t.size ?? 3).map((name) => ({ name }));
      list.forEach((f, i) => {
        const cls = CLASSES[f.cls] ?? BOSSES[f.cls] ?? {}, ammo = this.teams[side].ammo;
        for (const [k, n] of Object.entries(cls.ammo ?? {})) if (ammo[k] >= 0) ammo[k] += n;
        const x = f.x ?? (side ? WORLD_W - this.map.spots[i % 5] : this.map.spots[i % 5]);
        const hp = Math.round((f.hp ?? RULES.hp) * (this.teams[side].faction.hp ?? 1) * (cls.hp ?? 1));
        this.units.push({ id: this.nextId++, side, name: f.name, x, y: f.y ?? this.floorAt(x) ?? 100, vx: 0, vy: 0, hp, maxHp: hp,
          face: side ? -1 : 1, ground: true, loose: false, calm: false, pose: 0, off: 0, hop: false, cls, clsKey: cls.name ? f.cls : '', pick: cls.weapon ?? 'rifle', power: f.power ?? 1, steps: f.walk ?? 1,
          manaMax: MANA.max + (f.mana ?? 0), mana: MANA.start + (f.mana ?? 0) - MANA.turn, chill: false });
      });
    });
    this.turn = 0; this.side = 1 - first;
    this.nextTurn();
  }

  /** A copy the computer can try moves on. */
  clone() {
    const c = Object.create(Sim.prototype);
    Object.assign(c, this, { events: [], units: this.units.map((u) => ({ ...u })), shots: this.shots.map((s) => ({ ...s })),
      crates: this.crates.map((s) => ({ ...s })), fallen: this.fallen.slice(), input: { ...this.input }, land: this.land?.clone() ?? null, fires: this.fires.map((f) => ({ ...f })),
      teams: this.teams.map((t) => ({ ...t, ammo: { ...t.ammo }, bag: { ...t.bag } })), trial: true });
    return c;
  }

  /** Is this in the fighter's hands, with ammo or mana to use it? */
  can(u, w) {
    if (!own(ARMS, w) || !(u.cls.kit ?? Object.keys(WEAPONS)).includes(w)) return false;
    return ARMS[w].cost ? u.mana >= ARMS[w].cost : this.teams[u.side].ammo[w] !== 0;
  }
  get active() { return this.units.find((u) => u.id === this.actId); }
  alive(side) { return this.units.filter((u) => u.side === side); }

  // ---- commands: the only way players, the computer and the network change anything ----
  command(side, cmd) {
    if (!cmd || typeof cmd !== 'object' || this.winner !== null || side !== this.side || this.phase !== 'aim') return false;
    const u = this.active;
    if (!u) return false;
    if (Number.isFinite(cmd.el)) this.el = clamp(cmd.el, -1.45, 1.5);
    if (cmd.face === 1 || cmd.face === -1) u.face = cmd.face;
    if (cmd.c === 'aim') return true;
    if (cmd.c === 'move') { this.input = { mx: Math.sign(Number(cmd.mx) || 0), jump: cmd.jump === true, run: this.roam && cmd.run === true, down: this.roam && cmd.down === true }; return true; } // jump: is the button down? run: sprinting, only when walking around
    if (cmd.c === 'weapon') {
      if (!this.can(u, cmd.w)) return false;
      this.weapon = u.pick = cmd.w;
      return true;
    }
    if (cmd.c === 'fire') { this.fire(u, clamp(Number(cmd.p) || 0, 0, 1)); return true; }
    if (cmd.c === 'skip') { this.settle(); return true; }
    if (cmd.c === 'use') { // something from the bag; it doesn't end the turn
      const bag = this.teams[side].bag;
      if (!own(bag, cmd.k) || !(bag[cmd.k] > 0)) return false;
      bag[cmd.k]--;
      if (cmd.k === 'health') u.hp = Math.min(u.maxHp, u.hp + 50); else { this.walk += RULES.walk * .6; this.walkMax = Math.max(this.walkMax, this.walk); u.mana = Math.min(u.manaMax, u.mana + 4); }
      this.events.push(['heal', u.x, u.y, cmd.k === 'health' ? '+50 health' : 'Full of beans']); return true;
    }
    if (cmd.c === 'calm') { u.calm = true; this.events.push(['lower', u.x, u.y]); this.settle(); return true; }
    return false;
  }

  nextTurn() {
    if (this.roam) { const u = this.alive(0)[0]; Object.assign(this, { side: 0, actId: u.id, phase: 'aim', left: Infinity, walk: Infinity, walkMax: 1, weapon: u.pick, el: 0, held: false, want: 0, input: { mx: 0, jump: false } }); return; }
    if (!this.alive(0).length || !this.alive(1).length) return;
    this.turn++;
    this.side = 1 - this.side;
    const team = this.teams[this.side], list = this.alive(this.side);
    const u = list.find((x) => x.id > team.next) ?? list[0];
    team.next = u.id; this.actId = u.id;
    this.phase = 'aim'; this.left = RULES.turnTime; this.walk = RULES.walk * (team.faction.walk ?? 1) * (u.cls.walk ?? 1) * u.steps; this.walkMax = this.walk;
    if (u.chill) { this.walk *= .2; u.chill = false; }
    u.mana = Math.min(u.manaMax, u.mana + MANA.turn);
    this.input = { mx: 0, jump: false }; this.held = false; this.want = 0; this.el = 0.15;
    this.weapon = this.can(u, u.pick) ? u.pick : (u.cls.kit ?? ['rifle']).find((w) => this.can(u, w));
    for (const f of this.fires) { if (f.side !== u.side && Math.abs(f.x - u.x) < 44 && Math.abs(f.y - u.y) < 40) this.hurt(u, 8); f.turns--; }
    this.fires = this.fires.filter((f) => f.turns > 0);
    if (this.turn > 1 && this.turn >= this.floodFrom) { this.water -= RULES.floodStep; this.events.push(['flood']); }
    if (this.crateDrops && this.turn % RULES.crateEvery === 0 && this.crates.length < 4) this.dropCrate();
    this.events.push(['turn', this.side]);
  }
  dropCrate() {
    const b = this.boxes[Math.floor(this.rng() * this.boxes.length)], who = this.units[Math.floor(this.rng() * this.units.length)];
    const x = b ? clamp(b[0] + 15 + this.rng() * (b[2] - 30), 30, WORLD_W - 30) : clamp(who.x + (this.rng() - .5) * 260, 30, this.width - 30);
    this.crates.push({ id: this.nextId++, x, y: this.land ? who.y - 420 : -30, vy: 0, kind: ['medkit', 'grenade', 'rocket', 'shotgun'][Math.floor(this.rng() * 4)] });
  }
  settle() { this.phase = 'fly'; this.wait = 0; this.input = { mx: 0, jump: false }; }

  step() {
    if (this.winner !== null) return;
    this.t += TICK;
    if (this.roam) { for (let i = 0; i < SUB; i++) { const u = this.active; this.drive(u); this.moveUnit(u); } return; }
    if (this.phase === 'aim' && (this.left -= TICK) <= 0) this.settle();
    for (let i = 0; i < SUB; i++) this.sub();
    this.reap();
    this.checkEnd();
    if (this.winner !== null) return;
    if (this.phase === 'aim' && !this.active) this.settle();
    if (this.phase === 'fly') {
      this.wait += TICK;
      if ((this.wait > 0.5 && this.quiet()) || this.wait > 9) { this.phase = 'rest'; this.wait = 0.7; }
    } else if (this.phase === 'rest' && (this.wait -= TICK) <= 0) { if (this.trial) this.phase = 'done'; else this.nextTurn(); }
  }
  quiet() { return !this.shots.length && this.units.every((u) => u.ground && Math.abs(u.vx) < 5); }

  sub() {
    const act = this.phase === 'aim' ? this.active : null;
    for (const u of this.units) {
      if (u === act) this.drive(u);
      else if (u.ground && !u.loose) u.vx = 0; // nobody walks when it isn't their go
      this.moveUnit(u);
      if (u === act && !u.loose && this.input.mx) this.walk = Math.max(0, this.walk - Math.abs(u.vx) * DT);
    }
    for (const s of this.shots) this.moveShot(s);
    this.shots = this.shots.filter((s) => !s.done);
    for (const c of this.crates) this.moveCrate(c);
    this.crates = this.crates.filter((c) => !c.done);
  }

  /** In a pool, below the surface? */
  wading(u) { return this.pools.some(([x, y, w]) => u.x > x && u.x < x + w && u.y > y + 6 && u.y < y + 44); }

  /** Ropes. Touch one in the air with jump (or down) held and you've got it. Jump climbs, down slides, and a fresh left or right hops off. */
  climb(u) {
    const { mx, jump, down } = this.input; u.let = Math.max(0, (u.let ?? 0) - DT);
    if (!u.rope) {
      if (u.ground || u.let || !(jump || down)) return false; const r = this.land.ropes.find((r) => Math.abs(u.x - r.x) < 16 && u.y > r.y0 - 4 && u.y < r.y1 + 30); if (!r) return false;
      Object.assign(u, { rope: r, keep: mx, x: r.x, y: Math.min(u.y, r.y1) }); this.events.push(['rope', u.x, u.y]);
    }
    const r = u.rope; if (!mx) u.keep = 0; u.vx = u.vy = 0; u.ground = u.stepped = false; this.held = jump; this.want = 0;
    if (mx && mx !== u.keep) { Object.assign(u, { rope: null, let: .3, hop: true, face: mx, vx: mx * RULES.speed, vy: -RULES.jump * .72 }); return true; }
    if (down && u.y >= r.y1) { u.rope = null; u.let = .3; return true; }
    u.y = clamp(u.y + (down ? 270 : jump ? -185 : 0) * DT, r.y0, r.y1); if (r.out && jump && u.y <= r.y0) Object.assign(u, { rope: null, let: .4, hop: true, vy: -90 }); return true; // out: it comes up through a hole, and the top is somewhere to stand
  }

  /** Down through whatever you're standing on, if it's only a ledge. Says whether you went. */
  fall(u) {
    const L = this.land; if (!this.roam || !L?.thin.size || !u.ground) return false; const r = L.row(u.y + 1); for (const x of [u.x - HALF, u.x + HALF - .1]) { const c = Math.floor(x / CELL); if (BLOCKS[L.get(c, r)].solid && !L.thin.has(r * L.cols + c)) return false; }
    Object.assign(u, { y: u.y + 2, vy: 90, vx: 0, ground: false, drop: .3, off: 1, hop: true }); this.events.push(['fall', u.x, u.y]); return true;
  }

  drive(u) {
    const fresh = this.input.down && !this.low; this.low = this.input.down; u.drop = Math.max(0, (u.drop ?? 0) - DT);
    if (u.loose) { this.want = 0; return; } if (this.roam && this.land?.ropes.length && this.climb(u)) return; if (fresh) this.fall(u);
    const { mx, jump, run } = this.input, wet = this.wading(u);
    if (mx) u.face = mx;
    if (u.ground) { u.off = 0; u.hop = false; } else u.off += DT;
    if (u.twice && u.ground) u.stepped = false;
    if (u.twice && jump && !this.held && !u.ground && !u.stepped && (u.hop || u.off >= 0.1)) { u.vy = 0; u.coil = .07; u.stepped = u.hop = this.held = true; u.rise = 0; this.want = 0; this.events.push(['puff', u.x, u.y]); } // a second jump: a cloud forms, you sink into it for a moment, and off you go. Only the player's character can
    if (jump && !this.held) this.want = 0.15; // a press just before landing still counts
    this.held = jump; this.want -= DT;
    if (this.want > 0 && !u.hop && u.off < 0.1) { // and so does one just after stepping off an edge
      u.vy = -RULES.jump * (u.cls.jump ?? 1) * (wet ? 0.86 : 1); u.ground = false; u.hop = true; this.want = 0; u.rise = 0;
      this.events.push([wet ? 'wade' : 'jump', u.x, u.y]);
    }
    if (u.twice) { u.lift = !!u.high && jump && u.hop && u.vy < 0 && (u.rise += DT) < RULES.hang; if (!jump) u.rise = 9; } // your jump is always the same, until you learn to hold on to it
    else if (u.hop && !jump && u.vy < -170) u.vy = -170; // let go early for a small hop
    if (!u.ground && this.walk <= 0 && mx) return; // out of steps mid-jump: glide on, or let go to drop
    const to = this.walk > 0 ? mx * RULES.speed * (this.roam ? 1.3 : 1) * (run ? this.sprint ?? RULES.sprint : 1) * (wet ? RULES.wade : 1) : 0, by = (to ? (u.ground ? 2800 : 1700) : 3800) * DT, flow = this.roam && this.land?.flows.find((f) => u.x > f.x0 && u.x < f.x1 && u.y > f.y0 && u.y <= f.y1), go = flow ? flow.v + to * .45 : to; // nobody can sprint fast enough to beat it
    u.vx += clamp(go - u.vx, -by, by);
    if (u.ground) u.riding = null; const lift = this.roam && this.land?.lifts.find((f) => u.x > f.x0 && u.x < f.x1 && u.y > f.y0 && u.y <= f.y1 && (!f.low || u.y > f.low || u.riding === f)); if (lift) u.riding = lift; else if (u.riding && (u.x < u.riding.x0 || u.x > u.riding.x1)) u.riding = null; /* low: it only takes you if you got on under there, and keeps you in the middle until you're out of the top */ if (lift) { if (lift.low && u.y > lift.y0 + 70) u.vx = clamp(((lift.x0 + lift.x1) / 2 - u.x) * 8, -260, 260); u.vy = Math.max(-400, u.vy - 3400 * DT); u.ground = u.stepped = false; u.hop = true; }
  }

  moveUnit(u) {
    if (u.rope) return;
    const dry = !u.ground && u.vy > 60 && this.pools.length && !this.wading(u);
    if (u.ground && !u.vx && u.vy >= 0 && this.solid(u.x - HALF, u.y, HALF * 2, 1, u.y)) { u.vy = 0; return; }
    if (u.coil > 0) { u.coil -= DT; u.vy = u.coil > 0 ? 0 : -RULES.jump * .94 * (u.cls.jump ?? 1); } else u.vy += this.g * DT * (u.lift ? .42 : 1);
    let nx = u.x + u.vx * DT;
    const wall = u.vx && (this.solid(nx - HALF, u.y - TALL, HALF * 2, TALL - 0.5, Infinity) || (u.vy >= 0 && !u.loose && !u.drop && this.land?.thin.size && this.solid(nx - HALF, u.y - 21, HALF * 2, 20.5))); // a ledge only counts if you nearly made it
    if (wall) {
      const lift = u.y - wall[1];
      const reach = u.loose ? 0 : u.ground ? (this.land ? 21 : 16) : 30; // step up, or grab a ledge you nearly made
      if (lift > 0 && lift <= reach && !this.solid(nx - HALF, wall[1] - TALL, HALF * 2, TALL - 0.5, Infinity)) { u.y = wall[1]; u.vy = Math.min(u.vy, 0) * 0.3; }
      else { nx = u.x; u.vx *= u.loose ? -0.35 : 0; }
    }
    u.x = nx;
    let ny = u.y + u.vy * DT;
    const s = this.roam && u.vy > 90 && this.land?.springs.find((s) => u.x > s.x0 && u.x < s.x1 && u.y <= s.y && ny > s.y); // higher if you're holding jump
    if (s) { Object.assign(u, { y: s.y, vy: -RULES.jump * (this.input.jump ? 1.5 : 1.15), hop: false, stepped: false }); this.events.push(['spring', u.x, u.y]); return; }
    if (u.vy >= 0) {
      const f = this.solid(u.x - HALF, u.y - 0.5, HALF * 2, ny - u.y + 0.5, u.y);
      if (f && u.y <= f[1] + 0.5) {
        ny = f[1];
        if (u.vy > 680) this.hurt(u, (u.vy - 680) / 9);
        if (u.loose && u.vy > 230) { u.vy *= -0.28; u.vx *= 0.7; u.ground = false; }
        else {
          u.vy = 0; u.ground = true;
          if (u.loose) {
            u.vx *= Math.exp(-DT * (this.map.ice ? 1.5 : 9));
            if (Math.abs(u.vx) < 12) { u.vx = 0; u.loose = false; }
          }
        }
      } else u.ground = false;
    } else if (this.solid(u.x - HALF, ny - TALL, HALF * 2, TALL - 1, Infinity)) { ny = u.y; u.vy = 0; }
    u.y = ny;
    if (dry && this.wading(u)) this.events.push(['wade', u.x, u.y]);
  }

  /** First block overlapping a rectangle. */
  solid(x, y, w, h, feet) {
    for (const b of this.walls) if (x < b[0] + b[2] && x + w > b[0] && y < b[1] + b[3] && y + h > b[1]) return b;
    if (this.land) return this.land.solid(x, y, w, h, feet);
    for (const b of this.boxes) if (x < b[0] + b[2] && x + w > b[0] && y < b[1] + b[3] && y + h > b[1]) return b;
    return null;
  }
  /** Highest surface at x. */
  floorAt(x) {
    if (this.land) return this.land.floorAt(x);
    let y = null;
    for (const b of this.boxes) if (x >= b[0] && x <= b[0] + b[2] && (y === null || b[1] < y)) y = b[1];
    return y;
  }

  fire(u, p) {
    const w = this.weapon, def = ARMS[w], team = this.teams[u.side];
    if (!this.can(u, w)) return;
    if (def.free) return this.trick(u, w, def);
    if (def.cost) u.mana -= def.cost; else if (team.ammo[w] > 0) team.ammo[w]--;
    if (u.side === 0) this.broken = true;
    const x = u.x + u.face * 10, y = u.y - CHEST, dx = Math.cos(this.el) * u.face, dy = -Math.sin(this.el);
    this.events.push(['shot', w, x, y]);
    u.pose = 0.5;
    this.from = u.side; // nothing you do can hurt or push your own side: shots, blasts and fire go straight through them
    this.dmgK = (team.faction.dmg ?? 1) * (u.cls.dmg?.[w] ?? 1) * u.power;
    if (def.strike) {
      const px = clamp(x + u.face * (def.reach[0] + (def.reach[1] - def.reach[0]) * p), 5, this.width - 5), head = this.units.filter((e) => e.side !== u.side && Math.abs(e.x - px) < HALF + 6).map((e) => e.y - TALL);
      let py = u.y - 420; while (py < this.water && !this.solid(px, py, .1, 5) && !head.some((h) => h < py + 5)) py += 5; // the first thing under the sky
      this.events.push(['bolt', px, py]); this.blast({ x: px, y: py, kind: w }, def);
    } else if (w === 'gust') {
      this.events.push(['gust', x, y, u.face]);
      for (const e of this.units) { const d = (e.x - u.x) * u.face; if (e.side !== u.side && d > -6 && d < def.range && Math.abs(e.y - u.y) < 70) { this.shove(e, u.face * def.knock * (1 - d / def.range * .5), -210); this.hurt(e, def.dmg * this.dmgK); } }
    } else if (def.charge) {
      const v = def.speed[0] + (def.speed[1] - def.speed[0]) * p;
      this.shots.push({ id: this.nextId++, kind: w, by: u.id, x, y, vx: dx * v, vy: dy * v, t: 0 });
    } else if (w === 'kick') {
      for (const e of this.units) {
        if (e.side !== u.side && (e.x - u.x) * u.face > -6 && Math.abs(e.x - u.x) <= def.range && Math.abs(e.y - u.y) < 42) {
          this.shove(e, u.face * def.knock, -190); this.hurt(e, def.dmg * this.dmgK); this.events.push(['kick', e.x, e.y - CHEST]);
        }
      }
    } else {
      const n = def.pellets ?? 1;
      for (let i = 0; i < n; i++) this.ray(u, x, y, this.el + (i - (n - 1) / 2) * 0.07, def);
    }
    this.settle();
  }

  /** Spells that help you move or hide. The turn goes on afterwards. */
  trick(u, w, def) {
    if (w === 'wall') {
      const x = u.x + u.face * 46 - 11; let y = u.y - 44;
      while (y < u.y + 60 && !this.solid(x, y, 22, 2)) y += 2;
      if (y >= u.y + 60 || y < u.y - 42 || this.units.some((e) => e !== u && Math.abs(e.x - x - 11) < 11 + HALF && Math.abs(e.y - y) < 60)) return; // no ground there, or somebody is standing on it
      this.walls = [...this.walls, [x, y - 62, 22, 62]]; this.events.push(['wall', x + 11, y]);
    } else {
      const dx = Math.cos(this.el) * u.face, dy = -Math.sin(this.el); let to = null;
      for (let d = def.range; d > 30 && !to; d -= 6) { const x = u.x + dx * d, y = u.y + dy * d; if (x > 5 && x < this.width - 5 && !this.solid(x - HALF, y - TALL, HALF * 2, TALL - .5)) to = [x, y]; }
      if (!to) return;
      this.events.push(['blink', u.x, u.y, ...to]); [u.x, u.y] = to; u.vy = 0; u.ground = false; u.hop = true;
    }
    u.mana -= def.cost; u.pose = .4;
    this.weapon = u.pick = this.can(u, 'fireball') ? 'fireball' : this.can(u, 'frost') ? 'frost' : 'gust';
  }

  ray(u, x, y, el, def) {
    const dx = Math.cos(el) * u.face, dy = -Math.sin(el);
    let d = 0, hit = null;
    for (; d < def.range && !hit; d += 5) {
      const px = x + dx * d, py = y + dy * d;
      if (py > this.water || this.solid(px, py, 0.1, 0.1)) { hit = 'wall'; break; }
      hit = this.units.find((e) => e.side !== u.side && Math.abs(px - e.x) < HALF + 3 && py < e.y && py > e.y - TALL);
    }
    const ex = x + dx * d, ey = y + dy * d;
    this.events.push(['ray', x, y, ex, ey, hit === 'wall' ? 1 : 0]);
    if (hit && hit !== 'wall') { const push = def.knock * (u.cls.knock?.[this.weapon] ?? 1); this.shove(hit, dx * push, dy * push * 0.5 - 90); if (def.chill) { hit.chill = true; this.events.push(['chill', hit.x, hit.y]); } this.hurt(hit, def.dmg * this.dmgK); }
  }

  moveShot(s) {
    const def = ARMS[s.kind];
    s.t += DT; s.vy += this.g * def.drop * DT;
    const nx = s.x + s.vx * DT, ny = s.y + s.vy * DT;
    if (ny > this.water || nx < -300 || nx > this.width + 300) { s.done = true; if (ny > this.water) this.events.push(['splash', nx]); return; }
    if (s.kind !== 'grenade') {
      const e = this.units.find((o) => o.side !== this.from && Math.abs(nx - o.x) < HALF + 5 && ny < o.y + 2 && ny > o.y - TALL - 4);
      if (e || this.solid(nx, ny, 0.1, 0.1) || s.t > 8) return this.blast(s, def);
    } else {
      if (s.t >= def.fuse) return this.blast(s, def);
      if (this.solid(nx, s.y, 0.1, 0.1)) { s.vx *= -0.5; this.clink(s); return; }
      if (this.solid(s.x, ny, 0.1, 0.1)) { s.vy *= -0.42; s.vx *= this.map.ice ? 0.93 : 0.68; if (Math.abs(s.vy) < 40) s.vy = 0; else this.clink(s); s.x += s.vx * DT; return; }
    }
    s.x = nx; s.y = ny;
  }
  clink(s) { this.events.push(['bounce', s.x, s.y]); }

  blast(s, def) {
    s.done = true;
    this.events.push(['boom', s.x, s.y, def.radius, s.kind]);
    if (this.walls.length) this.walls = this.walls.filter((b) => Math.hypot(clamp(s.x, b[0], b[0] + b[2]) - s.x, clamp(s.y, b[1], b[1] + b[3]) - s.y) > def.radius * .5);
    if (this.land) { const gone = this.land.carve(s.x, s.y, def.radius * .62); if (gone.length) this.events.push(['dig', ...gone]); }
    if (def.burn) this.fires = [...this.fires, { x: s.x, y: s.y, turns: 2, side: this.from }];
    for (const e of this.units) {
      if (e.side === this.from) continue;
      const cx = e.x - s.x, cy = e.y - 22 - s.y, d = Math.max(0, Math.hypot(cx, cy) - 14);
      if (d >= def.radius) continue;
      const k = 1 - d / def.radius, a = Math.hypot(cx, cy) || 1;
      this.shove(e, cx / a * def.knock * (0.45 + 0.55 * k), cy / a * def.knock * 0.5 * k - 230);
      this.hurt(e, def.dmg * this.dmgK * (0.35 + 0.65 * k));
    }
  }

  moveCrate(c) {
    if (!c.ground) {
      c.vy = Math.min(150, c.vy + this.g * DT); const ny = c.y + c.vy * DT, f = this.solid(c.x - 10, c.y - 1, 20, ny - c.y + 1);
      if (f && c.y <= f[1] + 1) { c.y = f[1]; c.ground = true; this.events.push(['crate', c.x, c.y]); } else c.y = ny;
    }
    if (c.y > this.water + 10) { c.done = true; return; }
    const u = this.units.find((o) => Math.abs(o.x - c.x) < 20 && Math.abs(o.y - c.y) < 34);
    if (!u) return;
    c.done = true;
    if (c.kind === 'medkit') u.hp = Math.min(u.maxHp, u.hp + RULES.medkit);
    else if (this.teams[u.side].ammo[c.kind] >= 0) this.teams[u.side].ammo[c.kind]++;
    this.events.push(['pick', u.x, u.y, c.kind]);
  }

  shove(u, vx, vy) { u.vx += vx; u.vy += vy; u.loose = true; u.ground = false; }
  hurt(u, n) {
    n = Math.max(1, Math.round(n)); u.hp -= n;
    this.events.push(['hurt', u.x, u.y - TALL, n]);
  }
  reap() {
    const gone = this.units.filter((u) => u.hp <= 0 || u.y > this.water + 26);
    for (const u of gone) {
      const wet = u.y > this.water;
      this.events.push(['die', u.x, wet ? this.water : u.y, u.side, u.face, wet ? 1 : 0, u.name]);
      this.fallen.push({ side: u.side, name: u.name });
    }
    if (gone.length) this.units = this.units.filter((u) => !gone.includes(u));
    for (const u of this.units) if (u.pose > 0) u.pose = Math.max(0, u.pose - TICK);
  }

  checkEnd() {
    const a = this.alive(0).length, b = this.alive(1).length, g = this.goal;
    if (this.hero && !this.units.some((u) => u.side === 0 && u.name === this.hero)) { this.winner = 1; return; }
    if (g) {
      if (!a) { this.winner = 1; return; }
      if (g.type === 'peace' && this.broken) { if (this.phase === 'rest') this.winner = 1; return; }
      if (g.type === 'survive' && Math.floor(this.turn / 2) >= g.rounds) { this.winner = 0; return; }
      if (g.type === 'reach' || g.type === 'peace') {
        if (this.units.some((u) => u.side === 0 && u.name === g.who && Math.abs(u.x - g.x) < 26 && u.ground)) this.winner = 0;
        else if (!b) this.winner = 0;
        return;
      }
    }
    if (!a || !b) { if (this.phase !== 'fly' || this.quiet()) this.winner = a ? 0 : b ? 1 : 'draw'; }
  }

  /** What the screen needs to draw. Compact, because online games send it 10 times a second. */
  snapshot() {
    const r = (n) => (typeof n === 'number' ? Math.round(n * 10) / 10 : n), e = this.events.map((x) => x.map(r));
    this.events = [];
    return {
      t: r(this.t), w: this.winner, e, ph: this.phase, side: this.side, act: this.phase === 'aim' ? this.actId : 0, n: this.turn,
      left: Math.ceil(this.left), mv: Math.round(this.walk / this.walkMax * 100), water: this.water, wp: this.weapon, el: Math.round(this.el * 100) / 100,
      ammo: this.teams.map((t) => ({ ...t.ammo })), cls: this.active?.clsKey ?? '', mana: this.active?.mana ?? 0, bag: { ...this.teams[this.side].bag }, k: this.walls, f: this.fires.map((f) => [r(f.x), r(f.y)]),
      u: this.units.map((u) => [u.id, u.side, r(u.x), r(u.y), Math.max(0, Math.ceil(u.hp / u.maxHp * 100)), u.face,
        u.loose ? 3 : !u.ground ? 2 : u.id === this.actId && this.phase === 'aim' && this.input.mx && u.vx ? 1 : 0, u.name, u.calm ? 1 : 0, u.pose > 0 ? 1 : 0, u.chill ? 1 : 0, u.clsKey]),
      p: this.shots.map((s) => [s.id, s.kind, r(s.x), r(s.y), Math.round(Math.atan2(s.vy, s.vx) * 100) / 100]),
      c: this.crates.map((c) => [c.id, r(c.x), r(c.y), c.kind, c.ground ? 1 : 0]),
    };
  }
}
