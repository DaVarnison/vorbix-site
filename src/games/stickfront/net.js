// Online play. The server (server/index.js) runs the battle; this just talks to it.
const API = '/arcade-api';

export async function onlineReady() {
  try {
    const r = await fetch(`${API}/health`, { signal: AbortSignal.timeout(4000) });
    return r.ok && (await r.json()).ok === true;
  } catch { return false; }
}
export const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), (n) => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[n % 31]).join('');

/** on(message) gets: wait, start, snap, away, back, again, err, closed. */
export function connect({ code, make, faction, map, size }, on) {
  const token = crypto.randomUUID();
  let ws, over = false, tries = 0, joined = false;
  const open = () => {
    const q = new URLSearchParams({ token, faction, map, size, ...(make && !joined ? { make: '1' } : {}) });
    ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}${API}/room/${code}?${q}`);
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.t === 'err') over = true;
      if (m.t === 'wait' || m.t === 'start') { joined = true; tries = 0; }
      on(m);
    };
    ws.onclose = () => {
      if (over) return;
      if (joined && tries++ < 6) setTimeout(open, 700 * tries); // a dropped connection gets its seat back
      else { over = true; on({ t: 'closed' }); }
    };
  };
  open();
  return {
    send(m) { if (ws.readyState === 1) ws.send(JSON.stringify(m)); },
    close() { over = true; ws.close(); },
  };
}
