// Edits and comments on anything in the book. They are kept with the page, and the Activity page is the list of them to work through.
const KEPT = new Map(), DRAFTS = new Map(), OUT = new Set(); let db = null, talk = null, state = 'wait', el, drawn, goto, told = () => {}, where = '';
const BLUE = '#8fd8fb', SUN = '#f6c95a', LEAF = '#a9c46c', ROSE = '#e9a3b4', SLOW = 'That did not save. Your words are still here, so try again in a moment.';
const sign = (d, fill) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 28 28'); s.setAttribute('class', 'nib'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = `<g stroke="#3d2a48" stroke-linecap="round" stroke-linejoin="round">${d.replaceAll('FILL', fill)}</g>`; return s; };
const pen = () => sign('<path d="M5.2 23.4C6 19.6 6.6 17.6 8 15.6L18.6 4.6C20.6 3.2 24.8 7 23.4 9.2L12.6 20.2C10.4 21.8 8.6 22.6 5.2 23.4Z" fill="FILL" stroke-width="2.4"/><path d="M17 7L21.4 11.4M8.4 16L12.2 19.8" fill="none" stroke-width="1.5"/>', SUN), said = () => sign('<path d="M4 12.4C3.8 6.6 9 4 14.4 4.2C20.6 4.2 24.4 7.4 24.2 12.2C24.2 17.2 19.8 19.8 14 19.6C12.6 20 9.8 23.4 6.6 23.8C8 22 8.2 20.4 8 18.6C5.4 17.4 4 15.2 4 12.4Z" fill="FILL" stroke-width="2.4"/><path d="M10 12.8C10.2 9.4 15.6 8.8 16.6 11.8C17.2 14.4 13.6 15 13.6 12.8" fill="none" stroke-width="1.5"/>', BLUE);
const press = (name, go, tint, art) => drawn(el('button', { className: 'tag', type: 'button', onclick: go }, art, name), tint ? { tint } : { plain: 1 });
const all = () => [...KEPT.values()].sort((a, b) => b.at - a.at), on = (key) => all().filter((n) => n.for === key), waiting = () => all().filter((n) => n.state !== 'done'), many = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
const when = (at) => new Date(at).toLocaleString('en-GB', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
/** Saves one thing. True if it went in. */
const save = async (id, v) => { try { const c = db.collection('notes'); if (!id) await c.add(v); else if (v) await c.doc(id).update(v); else await c.doc(id).delete(); return true; } catch (e) { console.error(e); return false; } };
const field = (v, name, o = {}) => { const t = el('textarea', { className: 'write', value: v, rows: 1, ariaLabel: name, maxLength: 20000, ...o }), fit = () => { t.style.height = '0'; t.style.height = `${t.scrollHeight + 6}px`; }; t.addEventListener('input', fit); requestAnimationFrame(fit); return t; };
/** What a change looks like: the old words crossed out, and the new ones in blue pen. */
const change = (n) => el('p', { className: 'was' }, n.was ? el('del', {}, n.was) : null, n.was ? ' ' : null, n.now ? el('ins', {}, n.now) : el('em', {}, 'Take this out'));

/** One note: what it says, how far along it is, what was answered, and what you can do with it. */
function slip(n, away) {
  const box = el('li', { className: `slip ${n.state}` }), tell = el('p', { className: 'oops', role: 'status' });
  const sure = (name, go) => { let once = 0; const b = press(name, async () => { if (!once) { once = 1; b.lastChild.textContent = 'Press again to take it back'; setTimeout(() => { once = 0; if (b.isConnected) b.lastChild.textContent = name; }, 4000); return; } if (!await go()) tell.textContent = SLOW; }); return b; };
  const write = (v, name, go) => { const t = field(v, name), b = press('Save', async () => { b.disabled = true; if (!await go(t.value.trim())) { tell.textContent = SLOW; b.disabled = false; } }, LEAF), row = el('div', { className: 'writing' }, t, el('div', { className: 'tags' }, b, press('Never mind', () => told()))); acts.replaceWith(row); t.focus(); };
  const acts = el('div', { className: 'tags' }, away ? press('Go and see', () => goto(n.for), SUN) : null,
    n.state === 'done' ? press('Not right yet', () => write('', 'What is not right', (v) => save(n.id, { state: 'open', replies: [...n.replies ?? [], ...(v ? [{ by: 'you', at: Date.now(), text: v }] : [])] }))) : press(n.replies?.length ? 'Answer' : 'Change it', () => (n.replies?.length ? write('', 'Your answer', (v) => (v ? save(n.id, { state: 'open', replies: [...n.replies, { by: 'you', at: Date.now(), text: v }] }) : false)) : write(n.kind === 'edit' ? n.now : n.text, 'Your words', (v) => save(n.id, n.kind === 'edit' ? { now: v, changed: Date.now() } : { text: v, changed: Date.now() })))),
    sure(n.state === 'done' ? 'Throw it away' : 'Take it back', () => save(n.id)));
  box.append(el('header', {}, n.kind === 'edit' ? pen() : said(), el('div', {}, away ? el('b', {}, n.name) : null, el('small', {}, [away ? n.where : '', n.kind === 'edit' ? `A change${n.label ? ` to ${n.label[0].toLowerCase()}${n.label.slice(1)}` : ''}` : 'A comment', when(n.at)].filter(Boolean).join('. '))), el('span', { className: 'how' }, { done: 'Done', ask: 'Claude has a question' }[n.state] ?? (n.sent ? 'With Claude' : 'Waiting'))),
    ...[n.kind === 'edit' ? change(n) : n.was ? el('blockquote', {}, n.was) : null, n.text ? el('p', { className: 'say' }, n.text) : null, ...(n.replies ?? []).map((r) => el('p', { className: `back ${r.by}` }, el('strong', {}, r.by === 'claude' ? 'Claude' : 'You'), `: ${r.text}`)), acts, tell].filter(Boolean)); return drawn(box, { plain: 1, tint: n.state === 'done' ? LEAF : n.state === 'ask' ? ROSE : n.kind === 'edit' ? SUN : BLUE });
}

/** Puts the two pens on a card or a page. root: what holds the words, each marked data-f. at: where the pens go. */
export function mark(root, { key, name, part, at }) {
  const list = el('ul', { className: 'slips' }), foot = el('div', { className: 'foot' }), bits = [...root.querySelectorAll('[data-f]')].map((n) => ({ f: n.dataset.f, label: n.dataset.label ?? '', text: n.dataset.was ?? n.textContent.trim(), node: n, own: [...n.childNodes], look: '' })), T = { root, key };
  const d = DRAFTS.get(key) ?? { mode: '', now: new Map(), text: '', pick: '' }, id = (b) => `${b.f}|${b.text}`, keep = () => { if (d.mode) DRAFTS.set(key, d); else DRAFTS.delete(key); }, made = () => bits.filter((b) => d.now.has(id(b)) && d.now.get(id(b)).trim() !== (edit(b)?.now ?? b.text));
  const edit = (b) => on(key).find((n) => n.kind === 'edit' && n.state !== 'done' && n.f === b.f && n.was === b.text), asked = (b) => on(key).some((n) => n.kind === 'comment' && n.state !== 'done' && n.was === b.text && b.text);
  const press1 = (b) => { if (d.mode === 'edit') { if (!d.now.has(id(b))) d.now.set(id(b), edit(b)?.now ?? b.text); } else d.pick = d.pick === id(b) ? '' : id(b); keep(); words(); pens(); const t = b.node.querySelector('textarea'); t?.focus({ preventScroll: true }); requestAnimationFrame(() => t?.scrollIntoView({ block: 'center' })); };
  /** The words themselves: as they were, crossed out, or being written. */
  function words() {
    root.classList.toggle('pens', !!d.mode); for (const b of bits) {
      const e = edit(b), writing = d.mode === 'edit' && d.now.has(id(b)), look = `${d.mode}|${writing}|${e?.now ?? ''}|${!!e}|${d.pick === id(b)}`; if (look === b.look) continue; b.look = look; b.node.classList.toggle('picked', d.mode === 'comment' && d.pick === id(b)); b.node.classList.toggle('asked', asked(b)); b.node.classList.toggle('blank', !b.text && !e && !writing);
      if (writing) { const t = field(d.now.get(id(b)), b.label || 'The new words'); t.addEventListener('input', () => { d.now.set(id(b), t.value); keep(); count(); }); b.node.replaceChildren(t); } else if (e) b.node.replaceChildren(...change(e).childNodes); else b.node.replaceChildren(...(b.text || !d.mode ? b.own : [el('em', {}, 'Nothing here yet. Press to write something.')]));
      if (d.mode && !writing) { b.node.tabIndex = 0; b.node.setAttribute('role', 'button'); } else { b.node.removeAttribute('tabindex'); b.node.removeAttribute('role'); } if (b.f === 'name') b.node.tabIndex = d.mode ? 0 : -1;
    }
  }
  for (const b of bits) { const go = (e) => { if (!d.mode || e.target.tagName === 'TEXTAREA') return; e.preventDefault(); e.stopPropagation(); press1(b); }; b.node.addEventListener('click', go, true); b.node.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') go(e); }); }
  const stop = () => { d.mode = ''; d.now.clear(); d.text = d.pick = ''; keep(); words(); pens(); }, start = (m) => { d.mode = m; keep(); words(); pens(); if (m === 'comment' || !bits.length) foot.querySelector('textarea')?.focus(); }; let count = () => {};
  const about = () => ({ for: key, name, where: part, state: 'open', at: Date.now(), replies: [] });
  /** The row at the bottom: two pens, or what you are in the middle of. */
  function pens() {
    if (!db) { foot.replaceChildren(); return; } const tell = el('p', { className: 'oops', role: 'status' }); if (!d.mode) { foot.className = 'foot'; foot.replaceChildren(...[bits.length ? press('Change the words', () => start('edit'), SUN, pen()) : null, press('Leave a comment', () => start('comment'), BLUE, said())].filter(Boolean)); return; } foot.className = 'foot busy';
    const t = field(d.text, d.mode === 'edit' ? 'Why, if you want to say' : 'Your comment', { placeholder: d.mode === 'edit' ? 'Why, if you want to say' : 'What should change, or what do you think?' }); t.addEventListener('input', () => { d.text = t.value; keep(); count(); }); const picked = bits.find((b) => id(b) === d.pick);
    const go = press('Save', async () => { go.disabled = true; let ok = true; const text = d.text.trim();
      if (d.mode === 'comment') ok = await save('', { ...about(), kind: 'comment', f: picked?.f ?? '', label: picked?.label ?? '', was: picked?.text ?? '', text });
      else for (const b of made()) { const e = edit(b), now = d.now.get(id(b)).trim(), one = now === b.text ? !e || await save(e.id) : e ? await save(e.id, { now, changed: Date.now(), ...(text ? { text } : {}) }) : await save('', { ...about(), kind: 'edit', f: b.f, label: b.label, was: b.text, now, text }); if (one) d.now.delete(id(b)); else ok = false; }
      if (ok) stop(); else { tell.textContent = SLOW; count(); } }, LEAF);
    count = () => { const n = made().length; go.lastChild.textContent = d.mode === 'edit' && n ? `Save ${many(n, 'change')}` : 'Save'; go.disabled = d.mode === 'edit' ? !n : !d.text.trim(); }; count();
    foot.replaceChildren(el('p', { className: 'help' }, d.mode === 'edit' ? 'Press any words with a dotted line to change them.' : picked ? el('q', {}, picked.text.length > 90 ? `${picked.text.slice(0, 88)}…` : picked.text) : bits.length ? 'This is about all of it. Press some words if it is only about those.' : 'This is about the whole page.'), t, el('div', { className: 'tags' }, go, press('Stop', stop)), tell);
  }
  T.paint = () => { const l = on(key); if (!list.querySelector('textarea')) list.replaceChildren(...l.map((n) => slip(n))); list.hidden = !l.length; words(); if (!foot.querySelector('textarea')) pens(); }; at.before(list, foot); OUT.add(T); T.paint(); return T;
}

let show = 'open', part = '';
/** The Activity page: everything that is waiting, and everything that is done. */
export function activity(again) {
  const l = all(), yes = (k) => l.filter((n) => (k === 'open' ? n.state !== 'done' : k === 'done' ? n.state === 'done' : 1)), parts = [...new Set(l.map((n) => n.where))].sort(); if (part && !parts.includes(part)) part = '';
  const chip = (k, name) => el('li', {}, drawn(el('button', { className: 'tag', type: 'button', ariaPressed: String(show === k), onclick: () => { show = k; again(); } }, name, ' ', el('span', {}, yes(k).length)), show === k ? { tint: SUN } : { plain: 1 })), from = el('select', { className: 'sort', ariaLabel: 'Which part', onchange: () => { part = from.value; again(); } }, el('option', { value: '' }, 'Every part of the book'), parts.map((p) => el('option', { value: p, selected: p === part }, `Only: ${p}`)));
  const some = yes(show).filter((n) => !part || n.where === part), fresh = waiting().filter((n) => !n.sent), tell = el('p', { className: 'oops', role: 'status' }), hand = el('div', { className: 'hand' });
  if (fresh.length) { const words = () => [[fresh.filter((n) => n.kind === 'edit').length, 'change'], [fresh.filter((n) => n.kind === 'comment').length, 'comment']].filter(([n]) => n).map(([n, w]) => many(n, w)).join(' and '); hand.append(el('p', { className: 'said' }, `${words()} waiting. When you are ready, say “do the notes” in our chat.`));
    talk?.canSendToClaude().then((can) => { if (can !== 'available' || !hand.isConnected) return; hand.firstChild.textContent = `${words()} waiting. Send them when you have finished, and they get worked through one by one.`; const b = press('Send to Claude', async () => { b.disabled = true; try { await talk.sendToClaude({ anchor: await talk.anchorFor(hand), text: `Please work through my notes in Activity: ${words()}.` }); for (const n of fresh) await save(n.id, { sent: Date.now() }); } catch (e) { b.disabled = false; tell.textContent = e.code === 'consent_required' ? 'They were not sent. Your notes are still here.' : 'That did not send. Say “do the notes” in our chat instead.'; } }, LEAF, said()); hand.append(b); }).catch(() => {}); }
  const none = state === 'wait' ? 'Looking for your notes…' : state === 'off' ? 'Notes only work when this book is open in Claude.' : state === 'lost' ? 'Your notes cannot be reached just now. Try again in a minute.' : !l.length ? 'Nothing yet. Open anything in the book and press “Change the words” or “Leave a comment”, and it turns up here.' : show === 'open' ? 'Nothing is waiting. It is all done.' : 'Nothing here.';
  return [hand, tell, l.length ? el('ul', { className: 'tags' }, chip('open', 'Waiting'), chip('done', 'Done'), chip('all', 'Everything'), parts.length > 1 ? el('li', {}, from) : null) : null, some.length ? el('ul', { className: 'slips log' }, some.map((n) => slip(n, 1))) : el('p', { className: 'none' }, none)];
}
/** How many notes are waiting on something, for its card in a list. */
export const left = (key) => on(key).filter((n) => n.state !== 'done').length;
/** Opens the store, and calls back each time something in it changes. */
export async function start(tools, changed) {
  ({ el, drawn, goto } = tools); told = () => { for (const T of [...OUT]) if (T.root.isConnected) T.paint(); else OUT.delete(T); changed(waiting().length, state); };
  db = await globalThis.claude?.use?.('db').catch(() => null) ?? null; if (!db) { state = 'off'; told(); return; } globalThis.claude.use('comments').then((c) => { talk = c; told(); }).catch(() => {});
  const slow = setTimeout(() => { state = 'lost'; told(); }, 10000); db.collection('notes').onSnapshot((s) => { clearTimeout(slow); state = 'on'; KEPT.clear(); for (const d of s.docs) KEPT.set(d.id, { ...d.data(), id: d.id }); told(); }, () => { clearTimeout(slow); state = 'lost'; told(); });
}
