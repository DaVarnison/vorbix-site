// The arcade's game server, for Cloudflare Workers. It also serves the built site (see wrangler.jsonc).
// Each room is one Durable Object that runs the same battle rules the browser uses, so
// neither player can cheat by editing the page.
import { DurableObject } from 'cloudflare:workers';
import { FACTIONS, MAPS } from '../src/games/stickfront/data.js';
import { Sim, TICK } from '../src/games/stickfront/sim.js';
import { Player, accounts } from './players.js';

export { Player };

const own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
const WAIT_MS = 10 * 60_000;  // how long a room waits for a friend
const AWAY_MS = 30_000;       // how long a dropped player has to come back
const DONE_MS = 3 * 60_000;   // how long a finished room stays open for a rematch

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/arcade-api/health') return Response.json({ ok: true });
    const code = url.pathname.match(/^\/arcade-api\/room\/([A-Z2-9]{5})$/)?.[1];
    if (code) {
      if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return new Response('Expected a WebSocket', { status: 426 });
      if (request.headers.get('Origin') !== url.origin) return new Response('Wrong site', { status: 403 });
      return env.ROOMS.getByName(code).fetch(request);
    }
    if (url.pathname.startsWith('/arcade-api/account/')) return accounts(request, env, url);
    if (url.pathname.startsWith('/arcade-api/')) return new Response('Not found', { status: 404 });
    return env.ASSETS.fetch(request);
  },
};

/**
 * One match between two players. State is only kept in memory on purpose: a room lives for
 * a few minutes with both players connected, which is what keeps the object awake.
 */
export class Room extends DurableObject {
  seats = [null, null]; // { ws, token, faction, budget, again }
  sim = null; timer = null; cleanup = null; ticks = 0; starter = 0;

  fetch(request) {
    const q = new URL(request.url).searchParams, [client, ws] = Object.values(new WebSocketPair());
    ws.accept();
    const refuse = (m) => { ws.send(JSON.stringify({ t: 'err', m })); ws.close(1000, 'refused'); return new Response(null, { status: 101, webSocket: client }); };
    const token = q.get('token') ?? '', faction = q.get('faction'), map = q.get('map'), size = Number(q.get('size'));
    if (!/^[0-9a-f-]{36}$/.test(token) || !own(FACTIONS, faction)) return refuse('Something went wrong. Please reload the page.');

    let i = this.seats.findIndex((s) => s?.token === token);
    if (i >= 0) { const old = this.seats[i].ws; this.seats[i].ws = ws; try { old?.close(1000, 'replaced'); } catch {} }
    else if (q.get('make')) {
      if (this.seats[0]) return refuse('That code is taken. Try again.');
      if (!own(MAPS, map) || MAPS[map].story || ![3, 4, 5].includes(size)) return refuse('Something went wrong. Please reload the page.');
      this.map = map; this.size = size; i = 0;
    } else {
      if (!this.seats[0]) return refuse('No room with that code. Check it with your friend.');
      if (this.seats[1]) return refuse('That room is already full.');
      i = 1;
    }
    // Two sides can't wear the same colour, so the second player gets the next free one.
    if (!this.seats[i]) {
      const taken = this.seats[1 - i]?.faction;
      this.seats[i] = { ws, token, faction: faction === taken ? Object.keys(FACTIONS).find((f) => f !== taken) : faction, budget: 60, again: false };
    }
    ws.addEventListener('message', (e) => this.hear(i, ws, e.data));
    const gone = () => { if (this.seats[i]?.ws === ws) this.away(i); };
    ws.addEventListener('close', gone); ws.addEventListener('error', gone);

    if (this.sim) { this.sendStart(i); this.send(1 - i, { t: 'back' }); if (this.seats.every((s) => s?.ws)) this.expire(null); this.run(); }
    else if (this.seats[1]) this.begin();
    else { this.send(0, { t: 'wait' }); this.expire(WAIT_MS, 'Nobody joined, so the room closed.'); }
    return new Response(null, { status: 101, webSocket: client });
  }

  send(i, m) { try { this.seats[i]?.ws?.send(JSON.stringify(m)); } catch {} }
  sendStart(i) { this.send(i, { t: 'start', me: i, map: this.map, factions: this.seats.map((s) => s.faction) }); }

  begin() {
    this.expire(null);
    for (const s of this.seats) s.again = false;
    this.sim = new Sim({ map: this.map, first: this.starter, teams: this.seats.map((s) => ({ faction: s.faction, size: this.size })) });
    this.starter = 1 - this.starter;
    this.sendStart(0); this.sendStart(1); this.run();
  }
  run() { if (!this.timer && this.sim?.winner === null && this.seats.every((s) => s?.ws)) this.timer = setInterval(() => this.tick(), TICK * 1000); }
  stop() { clearInterval(this.timer); this.timer = null; }

  tick() {
    this.sim.step();
    for (const s of this.seats) s.budget = Math.min(60, s.budget + 2);
    if (++this.ticks % 2 && this.sim.winner === null) return;
    const s = this.sim.snapshot();
    this.send(0, { t: 'snap', s }); this.send(1, { t: 'snap', s });
    if (this.sim.winner !== null) { this.stop(); this.expire(DONE_MS, 'The room closed.'); }
  }

  hear(i, ws, data) {
    const seat = this.seats[i];
    if (seat?.ws !== ws || typeof data !== 'string' || data.length > 300 || seat.budget-- <= 0) return;
    let m; try { m = JSON.parse(data); } catch { return; }
    if (m?.t === 'cmd' && this.timer) this.sim.command(i, m.c);
    else if (m?.t === 'again' && this.sim && this.sim.winner !== null) {
      seat.budget = Math.max(seat.budget, 5); seat.again = true;
      if (this.seats.every((s) => s?.ws && s.again)) this.begin(); else this.send(1 - i, { t: 'again' });
    }
  }

  away(i) {
    this.seats[i].ws = null; this.stop();
    if (!this.sim || !this.seats[1 - i]?.ws) return this.close();
    if (this.sim.winner !== null) { this.send(1 - i, { t: 'err', m: 'Your friend left.' }); return this.close(); }
    this.send(1 - i, { t: 'away' });
    this.expire(AWAY_MS, "Your friend didn't come back, so you win!");
  }
  expire(ms, why) { clearTimeout(this.cleanup); this.cleanup = ms ? setTimeout(() => { for (const i of [0, 1]) this.send(i, { t: 'err', m: why }); this.close(); }, ms) : null; }
  close() {
    this.stop(); clearTimeout(this.cleanup);
    const open = this.seats; this.seats = [null, null]; this.sim = null; this.starter = 0;
    for (const s of open) try { s?.ws?.close(1000, 'closed'); } catch {}
  }
}
