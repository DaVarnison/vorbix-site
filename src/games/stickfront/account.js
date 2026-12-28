// Logging in, saving to the account, and friends. The server side is server/players.js.
// Where there's no game server (GitHub Pages), everything still works as a guest, saved in this browser.
import { WORLD } from './quest.js';
import { btn, h } from './ui.js';

let up = null; // is there a server? Asked once.
export const me = { on: false, name: '', email: false, friends: [], asks: [], sent: [], cards: [] };
async function api(what, body = {}) {
  try { const r = await fetch(`/arcade-api/account/${what}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(12000) }), d = await r.json(); return r.ok ? d : { error: d.error ?? 'Something went wrong.', status: r.status }; }
  catch { return { error: "Couldn't reach the game server. Check your connection and try again." }; }
}
const take = (d) => { Object.assign(me, { on: true, name: d.name, email: d.email, friends: d.friends, asks: d.asks, sent: d.sent, cards: d.cards ?? me.cards }); return d; };
/** Is there a server, and are we logged in? Returns the account's save, if it has one. */
export async function wakeUp(ready) { up ??= await ready(); if (!up) return null; const d = await api('me'); return d.error ? null : take(d).save; }
export const hasServer = () => !!up;
let timer = null;
/** Sends the save up, at most every few seconds. */
export function sync(save) { if (!me.on) return; clearTimeout(timer); timer = setTimeout(() => api('save', { save }), 2500); }
export const flush = (save) => { if (me.on) { clearTimeout(timer); return api('save', { save }); } };
export async function logOut() { await api('logout'); Object.assign(me, { on: false, name: '', friends: [], asks: [], sent: [], cards: [] }); }

const field = (label, props) => { const i = h('input.sf-input', { 'aria-label': label, ...props }); return Object.assign(h('label.sf-field', {}, h('span', {}, label), i), { input: i }); };
/** The log in screen. done(save) when they're in; guest() to play without. */
export function loginSheet(kind, { show, back, done, guest }) {
  const name = field('Username', { maxLength: 16, autocomplete: 'username', spellcheck: false, autocapitalize: 'none' }), bad = h('p.sf-bad', { role: 'alert' }), go = (k) => loginSheet(k, { show, back, done, guest });
  const pw = field(kind === 'reset' ? 'New password' : 'Password', { type: 'password', maxLength: 128, autocomplete: kind === 'login' ? 'current-password' : 'new-password' }), email = field('Email (optional)', { type: 'email', maxLength: 250, autocomplete: 'email' }), code = field('Code from the email', { maxLength: 8, inputMode: 'numeric', autocomplete: 'one-time-code' });
  const send = async (e) => { e.preventDefault(); const b = form.querySelector('.sf-go'); b.disabled = true; bad.textContent = ''; const d = await api(kind, { name: name.input.value.trim(), password: pw.input.value, email: email.input.value.trim(), code: code.input.value.trim() }); b.disabled = false;
    if (d.error) { bad.textContent = d.error; return; } if (kind === 'forgot') return go('reset'); if (kind === 'reset') { go('login'); return; } take(d); done(d.save); };
  const T = { login: ['Welcome back', 'Log in', [name, pw]], signup: ['Make an account', 'Create account', [name, pw, email]], forgot: ['Forgot your password?', 'Send me a code', [name]], reset: ['Choose a new password', 'Save new password', [name, code, pw]] }[kind], say = { signup: "Pick a username that isn't your real name. The email is only for getting back in if you forget your password. If you're under 13, leave it empty.", forgot: "If this account has an email address, we'll send a code to it.", reset: 'If the account has an email address, a code is on its way. It works for 30 minutes.' }[kind];
  const form = h('form.sf-form', { onsubmit: send, noValidate: true }, T[2], bad, h('button.sf-go', { type: 'submit' }, T[1]));
  show('sheet', h('.sf-row', {}, btn('sf-small', 'Back', kind === 'login' || kind === 'signup' ? back : () => go('login'))), h('h1', {}, T[0]), say ? h('p.sf-fine', {}, say) : null, form,
    h('.sf-row', {}, kind !== 'login' ? btn('sf-small', 'I have an account', () => go('login')) : btn('sf-small', 'Make an account', () => go('signup')), kind === 'login' ? btn('sf-small', 'Forgot password', () => go('forgot')) : null, btn('sf-small', 'Play as a guest', guest)), h('p.sf-fine', {}, 'Guests are saved in this browser only.')); name.input.focus({ preventScroll: true });
}

/** The Friends page of the journal. redraw() shows it again after a change. */
export function friendsPage(redraw, login, battle) {
  if (!up) return [h('p', {}, "Friends need the game server, and it isn't switched on yet."), h('p.sf-fine', {}, 'Your adventure is saved in this browser until then.')];
  if (!me.on) return [h('p', {}, 'Log in to add friends and to play from any device.'), h('.sf-row', {}, btn('sf-go', 'Log in or make an account', login))];
  const bad = h('p.sf-bad', { role: 'alert' }), who = field("Friend's username", { maxLength: 16, autocomplete: 'off', spellcheck: false }), change = async (body) => { const d = await api('friend', body); if (d.error) { bad.textContent = d.error; return; } const m = await api('me'); if (!m.error) take(m); redraw(); };
  return [h('p.sf-fine', {}, `Logged in as ${me.name}.`), h('form.sf-form.line', { onsubmit: (e) => { e.preventDefault(); if (who.input.value.trim()) change({ name: who.input.value.trim() }); } }, who, h('button.sf-small', { type: 'submit' }, 'Add')), bad,
    ...me.asks.map((n) => h('.sf-part.now', {}, h('b', {}, `${n} wants to be friends`), h('.sf-row', {}, btn('sf-small', 'Accept', () => change({ name: n })), btn('sf-small', 'No thanks', () => change({ name: n, remove: true }))))),
    ...me.friends.map((n) => { const c = me.cards.find((q) => q?.name?.toLowerCase() === n); return h('.sf-part.done', {}, h('b', {}, c?.name ?? n), h('span', {}, c?.hero ? `${c.hero}, level ${c.lvl}. Last seen on ${WORLD[c.isle]?.name ?? 'an island'}` : 'Has not joined the Anchorguard yet'), btn('sf-small', 'Remove', () => change({ name: n, remove: true }))); }),
    ...me.sent.map((n) => h('.sf-part.shut', {}, h('b', {}, n), h('span', {}, 'Waiting for an answer'))), !me.friends.length && !me.asks.length ? h('p.sf-fine', {}, 'Nobody here yet.') : null,
    h('.sf-row', {}, btn('sf-go', 'Battle a friend', battle), btn('sf-small', 'Log out', async () => { await logOut(); redraw(); }), btn('sf-small', 'Delete account', async (e) => { if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = 'Delete it for good? Click again'; return; } await api('delete'); await logOut(); redraw(); }))].filter(Boolean);
}
