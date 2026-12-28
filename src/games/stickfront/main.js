// Menus, controls and game flow. The rules are in sim.js and the drawing is in render.js.
import { Computer, LEVELS } from './ai.js';
import { FACTIONS, MAPS, WEAPONS } from './data.js';
import { connect, newCode, onlineReady } from './net.js';
import { Renderer, drawFighter, lookOf, paintScenery } from './render.js';
import { CHEST, Sim, TICK } from './sim.js';
import * as sound from './sound.js';
import { CAST, INTRO, LIVES, MISSIONS, TITLE, ending } from './story.js';

const root = document.getElementById('stickfront');
sound.setBase(root.dataset.assets);

/** h('button.big', { onclick }, 'text', child) */
function h(sel, props = {}, ...kids) {
  const [tag, ...cls] = sel.split('.'), el = document.createElement(tag || 'div');
  if (cls.length) el.className = cls.join(' ');
  for (const [k, v] of Object.entries(props)) { if (k.startsWith('on') || k in el) el[k] = v; else el.setAttribute(k, v); }
  el.append(...kids.flat().filter((c) => c != null && c !== false));
  return el;
}
const btn = (sel, label, onclick, props = {}) => h(`button.${sel}`, { type: 'button', ...props, onclick: (e) => { sound.wake(); sound.play('click'); onclick(e); } }, label);

// ---------- saved progress ----------
const KEY = 'stickfront-story';
let save = { done: 0, fell: {}, seen: false };
try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };

// ---------- screens ----------
const view = h('.sf-screen');
const canvas = h('canvas.sf-canvas', { 'aria-label': 'Battlefield' });
const top = h('.sf-top'), banner = h('.sf-banner', { 'aria-live': 'polite' }), overlay = h('.sf-overlay', { hidden: true }), hud = h('.sf-hud');
const stage = h('.sf-stage', {}, top, h('.sf-field', {}, canvas, banner, overlay), hud);
root.replaceChildren(view, stage);
const renderer = new Renderer(canvas);
let match = null;

function show(...kids) { stage.hidden = true; view.hidden = false; view.replaceChildren(...kids); toTop(); }
const toTop = () => scrollTo({ top: 0, behavior: 'instant' });
function quit() { match?.net?.close(); match = null; overlay.hidden = true; renderer.cur = null; }

const muteBtn = () => { const b = btn('sf-small', '', () => { sound.setMuted(!sound.isMuted()); label(); }); const label = () => { b.textContent = sound.isMuted() ? 'Sound: off' : 'Sound: on'; }; label(); return b; };

function title() {
  quit(); sound.music('');
  show(h('.sf-title', {}, h('h1', {}, 'Stickfront'), h('p', {}, 'Take turns. Walk, aim, take your shot, and mind the edge.')),
    h('.sf-modes', {},
      btn('sf-mode.main', [h('b', {}, `Story: ${TITLE}`), h('span', {}, save.done ? `${Math.min(save.done, MISSIONS.length)} of ${MISSIONS.length} chapters finished` : 'Two towns, one burned bridge, and nobody asking why. 8 chapters.')], () => (save.seen ? chapters() : intro())),
      btn('sf-mode', [h('b', {}, 'Vs computer'), h('span', {}, 'A quick battle: pick your side and a map.')], () => setup('solo')),
      btn('sf-mode', [h('b', {}, '2 players, one device'), h('span', {}, 'Pass the mouse, keyboard or phone.')], () => setup('local')),
      btn('sf-mode', [h('b', {}, 'Online with a friend'), h('span', {}, 'Send them a 5-letter code.')], () => setup('online'))),
    h('.sf-row', {}, muteBtn()));
}

// ---------- quick battle setup ----------
const pick = { map: 'hollow', size: 3, level: 'normal', sides: ['vanguard', 'ember'] };

function choices(label, items, get, set, draw) {
  const row = h('.sf-choices', { role: 'group', 'aria-label': label });
  const paint = () => row.replaceChildren(...items.map(([k, ...rest]) => btn(`sf-choice${get() === k ? '.on' : ''}`, draw(k, ...rest), () => { set(k); paint(); row.querySelector('.on')?.focus(); }, { 'aria-pressed': String(get() === k) })));
  paint(); row.paint = paint;
  return h('.sf-block', {}, h('h2', {}, label), row);
}
const thumbs = {};
function thumb(map) {
  if (!thumbs[map]) { const c = thumbs[map] = h('canvas', { width: 320, height: 144 }), x = c.getContext('2d'); x.scale(.2, .2); paintScenery(x, map); }
  const c = h('canvas', { width: 320, height: 144 }); c.getContext('2d').drawImage(thumbs[map], 0, 0); return c;
}
function portrait(faction, { weapon = 'rifle', size = 72, talk = false } = {}) {
  const c = h('canvas.sf-portrait', { width: size * 2, height: size * 2 }), x = c.getContext('2d');
  x.scale(size / 30, size / 30); x.translate(27, 54); drawFighter(x, { colors: FACTIONS[faction], ink: '#eef0ff', weapon, el: .15, aiming: !!weapon, talk });
  return c;
}

function setup(mode) {
  const other = (i) => pick.sides[1 - i];
  const blocks = [];
  const side = (i) => {
    const b = choices(mode === 'local' ? `Player ${i + 1}'s side` : 'Your side', Object.entries(FACTIONS), () => pick.sides[i], (k) => {
      if (k === other(i)) pick.sides[1 - i] = Object.keys(FACTIONS).find((f) => f !== k);
      pick.sides[i] = k; blocks.forEach((x) => x.lastChild.paint());
    }, (k, f) => [portrait(k), h('b', {}, f.name), h('span', {}, f.perk)]);
    blocks.push(b); return b;
  };
  const mapPick = choices('Map', Object.entries(MAPS).filter(([, m]) => !m.story), () => pick.map, (k) => { pick.map = k; }, (k, m) => [thumb(k), h('b', {}, m.name), h('span', {}, m.about)]);
  const sizePick = choices('Fighters each', [[3], [4], [5]], () => pick.size, (k) => { pick.size = k; }, (k) => h('b', {}, String(k)));
  mapPick.lastChild.classList.add('wide'); sizePick.lastChild.classList.add('slim');
  const kids = [h('.sf-row', {}, btn('sf-small', '← Back', title)), h('h1', {}, { solo: 'Vs computer', local: '2 players, one device', online: 'Online with a friend' }[mode])];
  if (mode === 'online') return online(kids, side, mapPick, sizePick);
  kids.push(side(0)); if (mode === 'local') kids.push(side(1));
  kids.push(mapPick, sizePick);
  if (mode === 'solo') { const l = choices('Difficulty', Object.entries(LEVELS), () => pick.level, (k) => { pick.level = k; }, (k, v) => h('b', {}, v.name)); l.lastChild.classList.add('slim'); kids.push(l); }
  kids.push(h('.sf-row', {}, btn('sf-go', 'Start battle', () => skirmish(mode))));
  show(...kids);
}

let starter = 0;
function skirmish(mode) {
  const teams = pick.sides.map((faction) => ({ faction, size: pick.size }));
  begin({ mode, map: pick.map, factions: [...pick.sides], sim: new Sim({ map: pick.map, first: starter, teams }), ai: mode === 'solo' ? new Computer(1, pick.level) : null, controls: mode === 'solo' ? [0] : [0, 1], music: Math.random() < .5 ? 'battle' : 'battle2',
    over(w) {
      starter = 1 - starter;
      const name = w === 'draw' ? 'Nobody is left standing' : `${FACTIONS[pick.sides[w]].name} wins`;
      sound.play(mode === 'solo' && w !== 0 ? 'lose' : 'win');
      result(name, mode === 'solo' ? (w === 0 ? 'Well fought.' : 'So close. Try another angle.') : '', btn('sf-go', 'Rematch', () => skirmish(mode)), btn('sf-small', 'Change setup', () => { quit(); setup(mode); }));
    } });
}

// ---------- online ----------
async function online(kids, side, mapPick, sizePick) {
  const body = h('.sf-block', {}, h('p', {}, 'Looking for the game server…'));
  show(...kids, body);
  if (!(await onlineReady())) { body.replaceChildren(h('p', {}, "Online play isn't switched on yet. You can still play a friend on this device."), btn('sf-go', '2 players, one device', () => setup('local'))); return; }
  const code = h('input.sf-code', { maxLength: 5, placeholder: 'CODE', 'aria-label': 'Room code', autocomplete: 'off', oninput() { this.value = this.value.toUpperCase().replace(/[^A-Z2-9]/g, ''); } });
  const join = () => { if (code.value.length === 5) room({ code: code.value, make: false }); else code.focus(); };
  code.onkeydown = (e) => { if (e.key === 'Enter') join(); };
  body.replaceWith(side(0), h('.sf-block', {}, h('h2', {}, 'Join a friend'), h('.sf-row', {}, code, btn('sf-go', 'Join', join))),
    h('.sf-or', {}, 'or start a room'), mapPick, sizePick, h('.sf-row', {}, btn('sf-go', 'Create room', () => room({ code: newCode(), make: true }))));
}
function room({ code, make }) {
  let started = false;
  const fail = (m) => { quit(); show(h('.sf-title', {}, h('h1', {}, m), h('p', {}, 'Room closed.')), h('.sf-row', {}, btn('sf-go', 'Back to online', () => setup('online')))); };
  show(h('p', {}, 'Connecting…'));
  const net = connect({ code, make, faction: pick.sides[0], map: pick.map, size: pick.size }, (m) => {
    if (m.t === 'wait') show(h('.sf-title', {}, h('p', {}, 'Send this code to your friend'), h('h1.sf-bigcode', {}, code), h('p', {}, 'They open this page, choose “Online with a friend”, and type it in. The battle starts when they join.')), h('.sf-row', {}, btn('sf-small', 'Cancel', () => { net.close(); setup('online'); })));
    else if (m.t === 'start') {
      started = true; if (match) match.net = null;
      begin({ mode: 'online', net, map: m.map, factions: m.factions, controls: [m.me], music: 'battle',
        over(w) {
          sound.play(w === m.me ? 'win' : 'lose');
          const again = btn('sf-go', 'Rematch', () => { net.send({ t: 'again' }); again.disabled = true; again.textContent = 'Waiting for your friend…'; });
          result(w === 'draw' ? 'Nobody is left standing' : w === m.me ? 'You win' : 'Your friend wins', '', again, btn('sf-small', 'Leave', title));
        } });
    } else if (m.t === 'snap' && match?.net === net) receive(m.s, .1);
    else if (m.t === 'away') say('Your friend lost connection. Waiting 30 seconds…', 30);
    else if (m.t === 'back') say('Your friend is back');
    else if (m.t === 'again') { const p = overlay.querySelector('p'); if (p) p.textContent = 'Your friend wants a rematch.'; }
    else if (m.t === 'err') fail(m.m);
    else if (m.t === 'closed') fail(started ? 'The connection was lost' : "Couldn't reach the game server");
  });
}

// ---------- story ----------
function talk(lines, done, { scene = null } = {}) {
  let i = 0;
  const box = h('.sf-talk'), host = scene ?? view;
  const next = () => { if (++i < lines.length) { sound.play('page'); paint(); } else finish(); };
  const finish = () => { document.removeEventListener('keydown', key, true); done(); };
  const key = (e) => { if (!box.isConnected) return document.removeEventListener('keydown', key, true); if ((e.key === ' ' || e.key === 'Enter') && e.target.tagName !== 'BUTTON') { e.preventDefault(); e.stopPropagation(); next(); } };
  const paint = () => {
    const [who, text] = lines[i], c = CAST[who];
    box.replaceChildren(...[c && portrait(c.side, { weapon: null, size: 96, talk: true }),
      h('.sf-words', {}, who ? h('p.sf-who', { style: `color:${FACTIONS[c.side].color}` }, who, h('small', {}, c.about)) : null, h(who ? 'p.sf-line' : 'p.sf-line.told', {}, text)),
      h('.sf-row', {}, btn('sf-go', i < lines.length - 1 ? 'Next' : 'Continue', next), i < lines.length - 1 ? btn('sf-small', 'Skip', finish) : null)].filter(Boolean));
    box.querySelector('.sf-go').focus({ preventScroll: true });
  };
  if (scene) { overlay.hidden = false; overlay.replaceChildren(box); } else show(h('.sf-title', {}, h('h1', {}, TITLE)), box);
  document.addEventListener('keydown', key, true); paint();
}
function intro() { sound.music('story'); talk(INTRO, () => { save.seen = true; store(); chapters(); }); }

function chapters() {
  quit(); sound.music('story');
  show(h('.sf-row', {}, btn('sf-small', '← Back', title)), h('h1', {}, TITLE),
    h('.sf-chapters', {}, MISSIONS.map((m, i) => {
      const open = i <= save.done;
      return btn('sf-choice.sf-chapter', [open ? thumb(m.map) : h('.sf-locked', {}, 'Locked'), h('b', {}, `${i + 1}. ${open ? m.title : '???'}`), h('span', {}, i < save.done ? 'Finished. Play again?' : open ? m.brief : 'Finish the chapter before it')], () => mission(i), { disabled: !open });
    })),
    h('.sf-row', {}, save.done >= MISSIONS.length ? btn('sf-go', 'The ending', epilogue) : null, save.done ? btn('sf-small', 'Start the story over', (e) => {
      if (e.target.dataset.sure) { save = { done: 0, fell: {}, seen: false }; store(); intro(); } else { e.target.dataset.sure = 1; e.target.textContent = 'Erase progress? Click again'; }
    }) : null));
}

function mission(i) {
  const m = MISSIONS[i], foe = m.side ?? 'ember', tints = {};
  for (const f of m.us) if (CAST[f.name] && CAST[f.name].side !== 'vanguard') tints[f.name] = CAST[f.name].side;
  const sim = new Sim({ map: m.map, goal: m.goal, hero: m.hero, flood: m.flood, crates: m.crates ?? true, teams: [{ faction: 'vanguard', fighters: m.us }, { faction: foe, fighters: m.them }] });
  begin({ mode: 'story', map: m.map, factions: ['vanguard', foe], tints, sim, ai: new Computer(1, m.level), controls: [0], music: m.music, brief: m.brief, goal: m.goal, marker: m.goal?.x ?? null, paused: true,
    over(w) {
      const menu = btn('sf-small', 'Chapters', chapters), retry = btn('sf-go', 'Try again', () => mission(i));
      if (w !== 0) {
        if (sim.broken && m.broken) return talk(m.broken, () => result('The war goes on', '', retry, menu), { scene: overlay });
        sound.play('lose');
        return result(sim.hero && !sim.units.some((u) => u.name === sim.hero) ? `${sim.hero} is down` : 'Your squad is down', m.brief, retry, menu);
      }
      if (!m.finale) sound.play('win');
      const fell = sim.fallen.filter((f) => f.side === 1).map((f) => f.name);
      const spared = m.them.map((f) => f.name).filter((n) => !fell.includes(n));
      save.fell[m.id] = fell; save.done = Math.max(save.done, i + 1); store();
      sound.music(m.finale ? 'home' : 'story');
      talk(m.after, () => {
        if (m.finale) return epilogue();
        overlay.replaceChildren(h('.sf-result', {}, h('h2', {}, 'Chapter finished'), people('Fell', fell), people('Went home', spared), h('.sf-row', {}, btn('sf-go', 'Next chapter', () => mission(i + 1)), menu)));
      }, { scene: overlay });
    } });
  talk(m.before, () => { overlay.hidden = true; match.paused = false; say(m.brief, 5); }, { scene: overlay });
}
const people = (label, names) => (names.length ? h('.sf-people', {}, h('h3', {}, label), h('ul', {}, names.map((n) => h('li', {}, h('b', {}, n), ` ${LIVES[n]}`)))) : null);

function epilogue() {
  quit(); sound.music('home');
  const fell = MISSIONS.flatMap((m) => save.fell[m.id] ?? []), home = MISSIONS.flatMap((m) => m.them.map((t) => t.name)).filter((n) => !fell.includes(n));
  show(h('.sf-title', {}, h('h1', {}, 'The bridge'), h('p', {}, ending(fell, home))), h('.sf-wall', {}, people('Carved in the rail', fell), people('Helped build it', home)),
    h('p.sf-fine', {}, 'You can replay any chapter. Nobody says you have to fight everyone in it.'), h('.sf-row', {}, btn('sf-go', 'Chapters', chapters), btn('sf-small', 'Main menu', title)));
}

// ---------- the battle screen ----------
const keys = new Set();
const aim = { el: .15, face: 1, charge: null, from: null, sent: 0, dirty: false, jump: false };
let sayUntil = 0;
function say(text, secs = 2) { banner.textContent = text; banner.classList.add('on'); sayUntil = performance.now() / 1000 + secs; }

function begin(o) {
  match = { paused: false, done: false, acc: 0, snap: null, ...o };
  view.hidden = true; stage.hidden = false; overlay.hidden = true; banner.classList.remove('on');
  renderer.start(match); renderer.onStep = () => sound.play(lookOf(match.map).step);
  buildHud(); sound.wake(); sound.music(match.music); aim.charge = null; keys.clear();
  if (match.sim) receive(match.sim.snapshot(), TICK);
  toTop();
}
function result(head, text, ...buttons) { overlay.hidden = false; overlay.replaceChildren(h('.sf-result', {}, h('h2', {}, head), h('p', {}, text), h('.sf-row', {}, buttons))); overlay.querySelector('button')?.focus({ preventScroll: true }); }

const myTurn = () => !!(match && !match.paused && !match.done && match.snap?.act && match.controls.includes(match.snap.side));
function order(c) { if (!match) return; if (match.net) match.net.send({ t: 'cmd', c }); else match.sim.command(match.snap.side, c); }

function receive(s, gap) {
  const m = match, old = m.snap; m.snap = s; renderer.push(s, gap, performance.now() / 1000);
  for (const e of s.e) {
    if (e[0] === 'shot') sound.play({ grenade: 'throw', kick: 'throw' }[e[1]] ?? e[1]);
    else if (e[0] === 'ray') sound.play(e[5] ? 'spark' : 'hurt');
    else if (e[0] === 'pick') sound.play('pickup');
    else if (e[0] === 'flood') say('The water is rising', 2.5);
    else if (['boom', 'kick', 'hurt', 'splash', 'bounce', 'jump', 'crate', 'lower'].includes(e[0])) sound.play(e[0]);
    else if (e[0] === 'turn') {
      const who = s.u.find((u) => u[0] === s.act)?.[7];
      if (m.controls.includes(e[1]) && who) { sound.play('turn'); if (!m.paused) say(m.mode === 'local' ? `${FACTIONS[m.factions[e[1]]].name}: ${who}'s turn` : `Your turn: ${who}`); }
    }
  }
  if (!old || old.act !== s.act) { aim.charge = null; aim.jump = false; const u = s.u.find((x) => x[0] === s.act); if (u) { aim.el = .15; aim.face = u[5]; } }
  else if (keys.has('left') !== keys.has('right') && myTurn()) aim.face = keys.has('left') ? -1 : 1;
  paintHud();
  if (s.w !== null && !m.done) { m.done = true; paintHud(); setTimeout(() => match === m && m.over(s.w), 1300); }
}

let ui;
function buildHud() {
  ui = { hp: [h('i'), h('i')], clock: h('b.sf-clock'), goal: h('span.sf-goal', {}, match.brief ?? ''), walk: h('i'), weapons: {} };
  const team = (i) => h(`.sf-team${i ? '.right' : ''}`, { style: `--c:${FACTIONS[match.factions[i]].color}` }, h('span', {}, match.mode === 'story' ? ['Your squad', { ember: 'Lowbank', tide: 'Scavengers', sunforge: "Quill's guards" }[match.factions[1]]][i] : FACTIONS[match.factions[i]].name), h('.sf-meter', {}, ui.hp[i]));
  top.replaceChildren(team(0), h('.sf-mid', {}, ui.clock, ui.goal), team(1));
  const hold = (cls, text, label, name) => h(`button.sf-pad.${cls}`, { type: 'button', 'aria-label': label, oncontextmenu: (e) => e.preventDefault(),
    onpointerdown(e) { e.preventDefault(); this.setPointerCapture(e.pointerId); sound.wake(); press(name); }, onpointerup: () => release(name), onpointercancel: () => release(name) }, text);
  const peace = match.goal?.type === 'peace';
  hud.replaceChildren(
    h('.sf-weapons', {}, Object.entries(WEAPONS).map(([k, w], i) => { const n = h('small'); const b = btn('sf-weapon', [h('kbd', {}, String(i + 1)), h('b', {}, w.name), n], () => choose(k), { title: w.about }); ui.weapons[k] = { b, n }; return b; })),
    h('.sf-pads', {}, hold('walk', '◀', 'Walk left', 'left'), hold('walk', '▶', 'Walk right', 'right'), hold('jump', 'Jump', 'Jump', 'jump'), hold('fire', 'Fire', 'Fire', 'fire')),
    h('.sf-row', {}, h('.sf-steps', {}, 'Steps left', h('.sf-meter', {}, ui.walk)), ui.end = btn('sf-small', peace ? 'Stand still (E)' : 'End turn (E)', () => { if (myTurn()) order({ c: 'skip' }); }), muteBtn(), btn('sf-small', 'Quit', () => (match?.mode === 'story' ? chapters() : title()))),
    h('p.sf-help', {}, h('kbd', {}, 'A'), h('kbd', {}, 'D'), ' walk  ', h('kbd', {}, 'W'), ' jump  ', 'Mouse to aim, click to fire. Hold the click for grenades and rockets.  No mouse: ', h('kbd', {}, '↑'), h('kbd', {}, '↓'), ' aim, ', h('kbd', {}, 'Space'), ' fire'));
}
function paintHud() {
  const s = match.snap, mine = myTurn();
  match.full ??= [0, 1].map((i) => s.u.filter((u) => u[1] === i).length * 100);
  for (const i of [0, 1]) ui.hp[i].style.width = `${s.u.reduce((n, u) => n + (u[1] === i ? u[4] : 0), 0) / match.full[i] * 100}%`;
  ui.clock.textContent = s.act ? s.left : '·'; ui.clock.classList.toggle('low', !!s.act && s.left <= 5);
  if (match.goal?.type === 'survive') ui.goal.textContent = `Round ${Math.min(match.goal.rounds, Math.floor(s.n / 2) + 1)} of ${match.goal.rounds}`;
  ui.walk.style.width = `${mine ? s.mv : 0}%`; ui.end.disabled = !mine; hud.classList.toggle('idle', !mine);
  const ammo = s.ammo[mine ? s.side : match.controls[0]];
  for (const [k, { b, n }] of Object.entries(ui.weapons)) { n.textContent = ammo[k] < 0 ? '∞' : `× ${ammo[k]}`; b.disabled = !mine || ammo[k] === 0; b.classList.toggle('on', mine && s.wp === k); }
}
function choose(w) { if (myTurn()) { aim.charge = null; order({ c: 'weapon', w }); if (match.sim) { match.snap.wp = match.sim.weapon; paintHud(); } } }

// ---------- controls ----------
function press(k) {
  if (!myTurn()) return;
  if (k === 'jump') aim.jump = true;
  else if (k === 'fire') { if (aim.charge == null) { aim.charge = 0; aim.from = performance.now(); } }
  else { keys.add(k); if (k === 'left') aim.face = -1; if (k === 'right') aim.face = 1; }
  aim.dirty = true;
}
function release(k) {
  keys.delete(k); aim.dirty = true;
  if (k !== 'fire' || aim.charge == null) return;
  const p = aim.charge; aim.charge = null;
  if (myTurn()) order({ c: 'fire', el: aim.el, face: aim.face, p });
}
const KEYS = { KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyW: 'jump', ArrowUp: 'up', ArrowDown: 'down', Space: 'fire' };
addEventListener('keydown', (e) => {
  if (!match || !overlay.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = KEYS[e.code], n = Object.keys(WEAPONS)[Number(e.code.replace('Digit', '')) - 1];
  if (!k && !n && e.code !== 'KeyE') return;
  e.preventDefault(); if (e.repeat) return; sound.wake();
  if (k) press(k); else if (n) choose(n); else if (myTurn()) order({ c: 'skip' });
});
addEventListener('keyup', (e) => { const k = KEYS[e.code]; if (match && k) { if (overlay.hidden) e.preventDefault(); release(k); } });
addEventListener('blur', () => { keys.clear(); aim.charge = null; aim.dirty = true; });

function point(e) {
  const u = match?.snap?.u.find((x) => x[0] === match.snap.act);
  if (!u || !myTurn()) return;
  const [x, y] = renderer.toWorld(e.clientX, e.clientY), dx = x - u[2], dy = (u[3] - CHEST) - y;
  aim.face = dx < 0 ? -1 : 1; aim.el = Math.max(-1.45, Math.min(1.5, Math.atan2(dy, Math.max(1, Math.abs(dx))))); aim.dirty = true;
}
canvas.onpointermove = (e) => { if (e.pointerType === 'mouse' || e.buttons) point(e); };
canvas.onpointerdown = (e) => { if (e.button) return; sound.wake(); canvas.setPointerCapture(e.pointerId); point(e); if (e.pointerType === 'mouse') press('fire'); };
canvas.onpointerup = (e) => { if (e.pointerType === 'mouse' && !e.button) release('fire'); };
canvas.onpointercancel = () => { aim.charge = null; };

let was = performance.now();
function frame(ms) {
  requestAnimationFrame(frame);
  const dt = Math.min(.1, (ms - was) / 1000), now = performance.now() / 1000; was = ms;
  if (!match?.snap) return;
  if (now > sayUntil) banner.classList.remove('on');
  const mine = myTurn();
  if (mine) {
    const tilt = keys.has('up') - keys.has('down');
    if (tilt) { aim.el = Math.max(-1.45, Math.min(1.5, aim.el + tilt * dt * 1.1)); aim.dirty = true; }
    if (aim.charge != null) { const t = (performance.now() - aim.from) / 1300 % 2; aim.charge = t > 1 ? 2 - t : t; } // fills, then drains, so timing matters
    const walk = keys.has('right') - keys.has('left'), wait = match.net ? 90 : 0;
    if ((aim.dirty || aim.jump) && ms - aim.sent > wait) { order({ c: 'move', mx: walk, jump: aim.jump, el: aim.el, face: aim.face }); aim.sent = ms; aim.dirty = aim.jump = false; }
  }
  if (match.sim && !match.paused && !match.done) {
    match.acc += dt;
    while (match.acc >= TICK && !match.done) { match.acc -= TICK; match.ai?.step(match.sim); match.sim.step(); receive(match.sim.snapshot(), TICK); }
  }
  renderer.draw(now, dt, mine ? { el: aim.el, face: aim.face, charge: aim.charge } : null);
}
title();
requestAnimationFrame(frame);
