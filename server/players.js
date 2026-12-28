// Player accounts: one Durable Object per username, holding the password hash, the save, friends and sign-ins.
// Passwords are hashed with scrypt and never stored or logged. Sign-in and reset codes are only stored hashed.
import { DurableObject } from 'cloudflare:workers';
import { randomBytes, scryptSync, createHash, timingSafeEqual } from 'node:crypto';

const DAY = 86_400_000, COOKIE = 'cloudreach', NAME = /^[A-Za-z0-9_]{3,16}$/, EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/, MAX_SAVE = 20_000;
const sha = (t) => createHash('sha256').update(t).digest('hex'), scrypt = (pw, salt) => scryptSync(pw.normalize('NFKC'), salt, 32, { N: 16384, r: 8, p: 5, maxmem: 64 * 1024 * 1024 }); // OWASP's settings for scrypt
const same = (a, b) => a.length === b.length && timingSafeEqual(a, b), badPassword = (p) => (typeof p !== 'string' || p.length < 8 || p.length > 128 ? 'Passwords need at least 8 characters.' : null);

export class Player extends DurableObject {
  constructor(ctx, env) { super(ctx, env); ctx.blockConcurrencyWhile(async () => { ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL)'); }); }
  get(k) { const r = this.ctx.storage.sql.exec('SELECT v FROM kv WHERE k = ?', k).toArray()[0]; return r ? JSON.parse(r.v) : null; }
  put(k, v) { this.ctx.storage.sql.exec('INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT (k) DO UPDATE SET v = excluded.v', k, JSON.stringify(v)); }

  /** Counts tries, and says no once there have been too many. Also used by the per-address counters. */
  hit(what, max, ms) { const now = Date.now(), t = this.get(`hits:${what}`); const c = t && t.until > now ? t : { n: 0, until: now + ms }; c.n++; this.put(`hits:${what}`, c); return c.n <= max; }
  setPassword(pw) { const salt = randomBytes(16); this.put('pw', { salt: salt.toString('hex'), hash: scrypt(pw, salt).toString('hex') }); }
  open() { const token = randomBytes(32).toString('hex'), live = (this.get('sessions') ?? []).filter((s) => s.until > Date.now()).slice(-9); this.put('sessions', [...live, { id: sha(token), until: Date.now() + 90 * DAY }]); return token; }
  knows(token) { const id = sha(token); return !!this.get('user') && (this.get('sessions') ?? []).some((s) => s.id === id && s.until > Date.now()); }
  close(token) { const id = sha(token); this.put('sessions', (this.get('sessions') ?? []).filter((s) => s.id !== id)); }

  signup(name, pw, email) { if (this.get('user')) return { error: 'That username is taken.' }; this.put('user', { name, email: email || null, made: Date.now() }); this.setPassword(pw); return { token: this.open(), ...this.me() }; }
  login(pw) {
    if (!this.hit('login', 10, 15 * 60_000)) return { error: 'Too many tries. Wait 15 minutes, then try again.' };
    const p = this.get('pw'), salt = Buffer.from(p?.salt ?? '00'.repeat(16), 'hex'), h = scrypt(pw, salt); // takes as long whether or not the name exists
    if (!p || !same(h, Buffer.from(p.hash, 'hex'))) return { error: 'That username and password do not match.' };
    this.put('hits:login', { n: 0, until: 0 }); return { token: this.open(), ...this.me() };
  }
  me() { const u = this.get('user'), f = this.get('friends') ?? {}; return { name: u.name, email: !!u.email, save: this.get('save'), asks: Object.keys(f).filter((k) => f[k] === 'asked'), sent: Object.keys(f).filter((k) => f[k] === 'sent'), friends: Object.keys(f).filter((k) => f[k] === 'friend') }; }
  keep(save) { this.put('save', save); }
  /** What friends can see. */
  card() { const s = this.get('save'); return { name: this.get('user')?.name, hero: s?.made ? String(s.name).slice(0, 12) : null, lvl: Number(s?.lvl) || 1, isle: typeof s?.isle === 'string' ? s.isle.slice(0, 20) : null }; }
  friend(name) { return (this.get('friends') ?? {})[name] ?? null; }
  setFriend(name, how) { const f = this.get('friends') ?? {}; if (how) { if (!f[name] && Object.keys(f).length >= 100) return false; f[name] = how; } else delete f[name]; this.put('friends', f); return true; }
  exists() { return !!this.get('user'); }

  setEmail(email) { const u = this.get('user'); this.put('user', { ...u, email: email || null }); }
  /** Makes a reset code, if there's an email to send it to. */
  forgot() { const u = this.get('user'); if (!u?.email || !this.hit('forgot', 3, 60 * 60_000)) return null; const code = String(randomBytes(4).readUInt32BE() % 100_000_000).padStart(8, '0'); this.put('reset', { id: sha(code), until: Date.now() + 30 * 60_000, tries: 0 }); return { to: u.email, code, name: u.name }; }
  reset(code, pw) { const r = this.get('reset'); if (!r || r.until < Date.now() || r.tries >= 5) return false; if (!same(Buffer.from(sha(code), 'hex'), Buffer.from(r.id, 'hex'))) { this.put('reset', { ...r, tries: r.tries + 1 }); return false; } this.put('reset', null); this.setPassword(pw); this.put('sessions', []); return true; }
  async remove() { await this.ctx.storage.deleteAll(); this.ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL)'); }
}

const json = (o, status = 200, headers = {}) => Response.json(o, { status, headers: { 'Cache-Control': 'no-store', ...headers } }), no = (error, status = 400) => json({ error }, status);
const cookie = (v, age, secure) => ({ 'Set-Cookie': `${COOKIE}=${v}; Path=/arcade-api/; HttpOnly; SameSite=Strict; Max-Age=${age}${secure ? '; Secure' : ''}` });

/** Everything under /arcade-api/account/. */
export async function accounts(request, env, url) {
  if (request.method !== 'POST') return no('Use POST.', 405);
  if (request.headers.get('Origin') !== url.origin) return no('Wrong site.', 403);
  const text = await request.text(); if (text.length > MAX_SAVE + 2000) return no('That is too big.', 413);
  let q; try { q = JSON.parse(text || '{}'); } catch { return no('Something went wrong. Please try again.'); } if (!q || typeof q !== 'object') return no('Something went wrong. Please try again.');
  const what = url.pathname.split('/').pop(), secure = url.protocol === 'https:', at = (n) => env.PLAYERS.getByName(n.toLowerCase()), ip = env.PLAYERS.getByName(`~${sha(request.headers.get('CF-Connecting-IP') ?? 'local')}`); // ~ can't be in a username

  if (['signup', 'login', 'forgot', 'reset'].includes(what)) {
    if (!NAME.test(q.name ?? '')) return no('Usernames are 3 to 16 letters, numbers or _.');
    if (!(await ip.hit(what, { signup: 8, login: 60, forgot: 10, reset: 20 }[what], 60 * 60_000))) return no('Too many tries from here. Take a break and come back in an hour.', 429);
  }
  if (what === 'signup') { const bad = badPassword(q.password); if (bad) return no(bad); if (q.email && !EMAIL.test(q.email)) return no('That email address does not look right.'); const r = await at(q.name).signup(q.name, q.password, q.email); if (r.error) return no(r.error, 409); const { token, ...me } = r; return json(me, 200, cookie(`${q.name}.${token}`, 90 * 86400, secure)); }
  if (what === 'login') { if (typeof q.password !== 'string' || q.password.length > 128) return no('That username and password do not match.', 401); const r = await at(q.name).login(q.password); if (r.error) return no(r.error, 401); const { token, ...me } = r; return json(me, 200, cookie(`${q.name}.${token}`, 90 * 86400, secure)); }
  if (what === 'forgot') { // always the same answer, so nobody can use this to find out who has an account
    if (!env.EMAIL || !env.MAIL_FROM) return no("Password emails aren't set up yet.", 503);
    const m = await at(q.name).forgot(); if (m) try { await env.EMAIL.send({ from: env.MAIL_FROM, to: m.to, subject: 'Your Cloudreach reset code', text: `Hello ${m.name},\n\nYour code is ${m.code}. It works for 30 minutes.\n\nIf you didn't ask for this, you can ignore it.` }); } catch (e) { console.error('reset email failed', e?.code ?? e?.name); }
    return json({ ok: true });
  }
  if (what === 'reset') { const bad = badPassword(q.password); if (bad) return no(bad); return (await at(q.name).reset(String(q.code ?? ''), q.password)) ? json({ ok: true }) : no('That code is wrong or too old.'); }

  const [, name, token] = (request.headers.get('Cookie') ?? '').match(new RegExp(`(?:^|; )${COOKIE}=([A-Za-z0-9_]{3,16})\\.([0-9a-f]{64})(?:;|$)`)) ?? [], me = name && at(name);
  if (!me || !(await me.knows(token))) return no('You are not logged in.', 401);
  if (what === 'me') { const m = await me.me(); return json({ ...m, cards: await Promise.all(m.friends.map((f) => at(f).card())) }); }
  if (what === 'logout') { await me.close(token); return json({ ok: true }, 200, cookie('', 0, secure)); }
  if (what === 'save') { if (!q.save || typeof q.save !== 'object' || Array.isArray(q.save) || JSON.stringify(q.save).length > MAX_SAVE) return no('That save is not right.'); await me.keep(q.save); return json({ ok: true }); }
  if (what === 'email') { if (q.email && !EMAIL.test(q.email)) return no('That email address does not look right.'); await me.setEmail(q.email); return json({ ok: true }); }
  if (what === 'friend') { // add, accept or remove, depending on where things stand
    const other = String(q.name ?? '').toLowerCase(), my = name.toLowerCase(); if (!NAME.test(other) || other === my) return no('Check the username.'); if (!(await me.hit('friend', 40, 60 * 60_000))) return no('That is a lot of friends at once. Try again later.', 429);
    if (q.remove) { await me.setFriend(other, null); await at(other).setFriend(my, null); return json({ ok: true }); }
    if (!(await at(other).exists())) return no('Nobody has that username.', 404);
    const now = await me.friend(other); if (now === 'asked') { await me.setFriend(other, 'friend'); await at(other).setFriend(my, 'friend'); } else if (!now && (await at(other).setFriend(my, 'asked'))) await me.setFriend(other, 'sent'); return json({ ok: true });
  }
  if (what === 'delete') { const m = await me.me(); await Promise.all([...m.friends, ...m.sent, ...m.asks].map((f) => at(f).setFriend(name.toLowerCase(), null))); await me.remove(); return json({ ok: true }, 200, cookie('', 0, secure)); }
  return no('Not found.', 404);
}
