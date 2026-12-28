// Menus, controls and game flow. The rules are in sim.js and the drawing is in render.js.
import { Computer, LEVELS } from './ai.js';
import { CLASSES, FACTIONS, MAPS, WEAPONS } from './data.js';
import { connect, newCode, onlineReady } from './net.js';
import { BattleView } from './render.js';
import { CHEST, Sim, TICK } from './sim.js';
import * as sound from './sound.js';
import { CAST, CHOICE, INTRO, LIVES, MISSIONS, TITLE, ending, scenes } from './story.js';
import { fieldOf } from './world/places.js';
import { Scene } from './world/scene.js';
import { CALM, Stage } from './world/stage.js';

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
const blank = () => ({ v: 2, done: 0, fell: {}, seen: false, cls: null }); // done counts the prologue
let save = blank();
try { const old = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (old) save = { ...save, ...old, v: 2, done: old.v || !old.done ? old.done ?? 0 : old.done + 1 }; } catch {} // v1 had no prologue
if (!Object.hasOwn(CLASSES, save.cls ?? '')) save.cls = null;
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };

// ---------- screens ----------
const gl = h('canvas.sf-gl', { 'aria-hidden': 'true' });
const canvas = h('canvas.sf-canvas', { 'aria-label': 'Battlefield' }), view = h('.sf-screen'), fade = h('.sf-fade', { 'aria-hidden': 'true' });
const top = h('.sf-top'), banner = h('.sf-banner', { 'aria-live': 'polite' }), overlay = h('.sf-overlay', { hidden: true }), hud = h('.sf-hud');
const field = h('.sf-stage', { hidden: true }, canvas, top, banner, hud), talkBox = h('.sf-talk', { hidden: true, 'aria-live': 'polite' });
const credits = document.getElementById('stickfront-credits');
root.replaceChildren(gl, field, talkBox, view, overlay, fade);
let stage;
try { stage = new Stage(gl); } catch (e) { root.replaceChildren(h('.sf-screen', {}, h('h1', {}, 'Stickfront needs 3D graphics'), h('p', {}, 'Your browser has WebGL turned off. Try turning on hardware acceleration, or use another browser.'))); throw e; }
const battle = new BattleView(canvas, stage);
let match = null, scene = null;

function show(kind, ...kids) { field.hidden = talkBox.hidden = overlay.hidden = true; view.hidden = false; view.className = `sf-screen ${kind}`; view.replaceChildren(...kids); view.scrollTop = 0; }
function quit() { match?.net?.close(); match = null; overlay.hidden = true; battle.cur = null; scene?.stop(); scene = null; }
/** Go to the open sky behind the menus. The islands sit lower the further the war has gone. */
function sky(where, cut = stage.place !== stage.home) { stage.sky(); stage.home.sinkTo = save.done >= MISSIONS.length ? -2 : save.done * .45; stage.visit(where, { cut }); }
/** Hide a change of place behind a bank of cloud. */
let fading = 0;
function through(fn) {
  const id = ++fading; fade.classList.add('on');
  setTimeout(() => { if (id !== fading) return; fn(); requestAnimationFrame(() => requestAnimationFrame(() => id === fading && fade.classList.remove('on'))); }, CALM ? 0 : 420);
}

const muteBtn = () => { const b = btn('sf-small', '', () => { sound.setMuted(!sound.isMuted()); label(); }); const label = () => { b.textContent = sound.isMuted() ? 'Sound: off' : 'Sound: on'; }; label(); return b; };

function title() {
  const away = !!(match || scene) || stage.place !== stage.home, go = () => {
    quit(); sound.music('story'); sky('world');
    const item = (cls, name, about, fn) => btn(`sf-item${cls}`, [h('b', {}, name), h('span', {}, about)], fn);
    show('home', h('h1.sf-logo', {}, 'Stickfront'), h('p.sf-tag', {}, 'A war above the clouds, one shot at a time.'),
      h('.sf-menu', { role: 'navigation', 'aria-label': 'Main menu' },
        item('.main', save.done && save.done < MISSIONS.length ? 'Continue the story' : 'Story', save.done ? `${TITLE}: ${Math.min(save.done, MISSIONS.length) - 1} of ${MISSIONS.length - 1} chapters finished` : `${TITLE}, in ${MISSIONS.length - 1} chapters`, () => (save.seen ? chapters() : intro(true))),
        item('', 'Quick battle', 'Lead a nation against the computer', () => setup('solo')),
        item('', 'Two players', 'Take turns on this device', () => setup('local')),
        item('', 'Online', 'Send a friend a 5-letter code', () => setup('online'))),
      h('.sf-foot', {}, muteBtn(), h('a.sf-small', { href: root.dataset.home ?? '/arcade/' }, 'Back to Arcade'), credits));
  };
  away ? through(go) : go();
}

// ---------- quick battle setup ----------
const pick = { map: 'hollow', size: 3, level: 'normal', sides: ['vanguard', 'tide'] };

function choices(label, items, get, set, draw) {
  const row = h('.sf-choices', { role: 'group', 'aria-label': label });
  const paint = () => row.replaceChildren(...items.map(([k, ...rest]) => btn(`sf-choice${get() === k ? '.on' : ''}`, draw(k, ...rest), () => { set(k); paint(); row.querySelector('.on')?.focus(); }, { 'aria-pressed': String(get() === k) })));
  paint(); row.paint = paint;
  return h('.sf-block', {}, h('h2', {}, label), row);
}
const SHAPES = { // a crest for each nation
  vanguard: 'M4 21V8l3 2 2-4 3 3 3-3 2 4 3-2v13h-6v-5a2 2 0 0 0-4 0v5z', tide: 'M12 2v13H4zM14 5l6 10h-6zM2 17h20l-3 5H5z',
  sunforge: 'M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM11 1h2v4h-2zM11 19h2v4h-2zM1 11h4v2H1zM19 11h4v2h-4zM4 5l1.5-1.5 3 3L7 8zM15.500 17.500 17 16l3 3-1.500 1.500zM17 8l-1.500-1.500 3-3L20 5zM4 19l3-3 1.500 1.500-3 3z', ember: 'M12 1c1 5 7 8 7 14a7 7 0 0 1-14 0c0-3 2-5 3-7 1 2 2 3 3 3 1-3 0-6 1-10z' };
function crest(k) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', SHAPES[k]); s.append(p); return h('span.sf-crest', { style: `--c:${FACTIONS[k].color};--d:${FACTIONS[k].dark}` }, s);
}
const thumb = (map) => h('img', { src: `${root.dataset.assets}maps/${map}.webp`, alt: '', width: 480, height: 216, loading: 'lazy' });

function setup(mode) {
  if (match || scene) return through(() => { quit(); setup(mode); });
  sky(pick.sides[0]); sound.music('story');
  const other = (i) => pick.sides[1 - i];
  const blocks = [];
  const side = (i) => {
    const b = choices(mode === 'local' ? `Player ${i + 1}'s nation` : 'Your nation', Object.entries(FACTIONS), () => pick.sides[i], (k) => {
      if (k === other(i)) pick.sides[1 - i] = Object.keys(FACTIONS).find((f) => f !== k);
      pick.sides[i] = k; blocks.forEach((x) => x.lastChild.paint()); sky(k);
    }, (k, f) => [crest(k), h('b', {}, f.name), h('span', {}, f.perk)]);
    blocks.push(b); return b;
  };
  const mapPick = choices('Map', Object.entries(MAPS).filter(([, m]) => !m.story), () => pick.map, (k) => { pick.map = k; }, (k, m) => [thumb(k), h('b', {}, m.name), h('span', {}, m.about)]);
  const sizePick = choices('Fighters each', [[3], [4], [5]], () => pick.size, (k) => { pick.size = k; }, (k) => h('b', {}, String(k)));
  sizePick.lastChild.classList.add('slim');
  const kids = [h('.sf-row', {}, btn('sf-small', 'Back', title)), h('h1', {}, { solo: 'Quick battle', local: 'Two players', online: 'Online' }[mode])];
  if (mode === 'online') return online(kids, side, mapPick, sizePick);
  kids.push(side(0)); if (mode === 'local') kids.push(side(1));
  kids.push(mapPick, sizePick);
  if (mode === 'solo') { const l = choices('Difficulty', Object.entries(LEVELS), () => pick.level, (k) => { pick.level = k; }, (k, v) => h('b', {}, v.name)); l.lastChild.classList.add('slim'); kids.push(l); }
  kids.push(h('.sf-row', {}, btn('sf-go', 'Start battle', () => skirmish(mode))));
  show('sheet', ...kids);
}

let starter = 0;
function skirmish(mode) {
  const teams = pick.sides.map((faction) => ({ faction, size: pick.size }));
  begin({ mode, map: pick.map, factions: [...pick.sides], sim: new Sim({ map: pick.map, first: starter, teams }), ai: mode === 'solo' ? new Computer(1, pick.level) : null, controls: mode === 'solo' ? [0] : [0, 1], music: Math.random() < .5 ? 'battle' : 'battle2',
    over(w) {
      starter = 1 - starter;
      const name = w === 'draw' ? 'Nobody is left standing' : `${FACTIONS[pick.sides[w]].name} wins`;
      sound.play(mode === 'solo' && w !== 0 ? 'lose' : 'win');
      result(name, mode === 'solo' ? (w === 0 ? 'Well fought.' : 'So close. Try another angle.') : '', btn('sf-go', 'Rematch', () => skirmish(mode)), btn('sf-small', 'Change setup', () => setup(mode)), btn('sf-small', 'Main menu', title));
    } });
}

// ---------- online ----------
async function online(kids, side, mapPick, sizePick) {
  const body = h('.sf-block', {}, h('p', {}, 'Looking for the game server…'));
  show('sheet', ...kids, body);
  if (!(await onlineReady())) { body.replaceChildren(h('p', {}, "Online play isn't switched on yet. You can still play a friend on this device."), btn('sf-go', 'Two players, one device', () => setup('local'))); return; }
  const code = h('input.sf-code', { maxLength: 5, placeholder: 'CODE', 'aria-label': 'Room code', autocomplete: 'off', oninput() { this.value = this.value.toUpperCase().replace(/[^A-Z2-9]/g, ''); } });
  const join = () => { if (code.value.length === 5) room({ code: code.value, make: false }); else code.focus(); };
  code.onkeydown = (e) => { if (e.key === 'Enter') join(); };
  body.replaceWith(side(0), h('.sf-block', {}, h('h2', {}, 'Join a friend'), h('.sf-row', {}, code, btn('sf-go', 'Join', join))),
    h('.sf-or', {}, 'or start a room'), mapPick, sizePick, h('.sf-row', {}, btn('sf-go', 'Create room', () => room({ code: newCode(), make: true }))));
}
function room({ code, make }) {
  let started = false;
  const fail = (m) => { quit(); sky('world', true); show('sheet', h('div', {}, h('h1', {}, m), h('p', {}, 'Room closed.')), h('.sf-row', {}, btn('sf-go', 'Back to online', () => setup('online')))); };
  show('sheet', h('p', {}, 'Connecting…'));
  const net = connect({ code, make, faction: pick.sides[0], map: pick.map, size: pick.size }, (m) => {
    if (m.t === 'wait') show('sheet', h('div', {}, h('p', {}, 'Send this code to your friend'), h('h1.sf-bigcode', {}, code), h('p', {}, 'They open this page, choose “Online”, and type it in. The battle starts when they join.')), h('.sf-row', {}, btn('sf-small', 'Cancel', () => { net.close(); setup('online'); })));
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
/** Plays scenes one after the other: everyone moves in the 3D world while the words type out below. */
function talk(list, done) {
  let n = 0, i = 0, typing = null, over = false;
  view.hidden = overlay.hidden = field.hidden = true;
  const finish = () => { if (over) return; over = true; clearInterval(typing); document.removeEventListener('keydown', key, true); talkBox.hidden = true; scene?.stop(); scene = null; done(); };
  const key = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(); } else if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && !e.target.closest?.('.sf-skip')) { e.preventDefault(); e.stopPropagation(); next(); } };
  const open = () => { scene?.stop(); scene = new Scene(stage, list[n]); i = 0; say1(); };
  const next = () => {
    if (over || fade.classList.contains('on')) return;
    if (typing) { clearInterval(typing); typing = null; text.textContent = full; return; }
    sound.play('page');
    if (++i < list[n].lines.length) say1(); else if (++n < list.length) through(() => !over && open()); else finish();
  };
  let full = '', text;
  const say1 = () => {
    const line = list[n].lines[i], [who, words, d = {}] = line, c = CAST[who]; full = words; scene.beat(line);
    if (d.fx) sound.play(d.fx === 'mend' ? 'win' : 'boom');
    text = h(c ? 'p.sf-line' : 'p.sf-line.told', { 'aria-hidden': 'true' });
    talkBox.replaceChildren(h('.sf-words', { onclick: next }, c ? h('p.sf-who', { style: `--c:${FACTIONS[c.side].dark}` }, h('b', {}, who), h('small', {}, c.about)) : null, h('p.sf-read', {}, words), text),
      h('.sf-row', {}, btn('sf-go', 'Next', next), btn('sf-small.sf-skip', 'Skip scene', finish)));
    talkBox.hidden = false; talkBox.querySelector('.sf-go').focus({ preventScroll: true });
    clearInterval(typing); let k = 0;
    if (CALM) { typing = null; text.textContent = full; } else typing = setInterval(() => { k += 2; text.textContent = full.slice(0, k); if (k >= full.length) { clearInterval(typing); typing = null; } }, 32);
  };
  document.addEventListener('keydown', key, true); open();
}
/** first: carry straight on into the prologue. */
function intro(first) { sound.music('story'); through(() => { quit(); talk(INTRO, () => { save.seen = true; store(); first ? mission(0) : through(chapters); }); }); }

/** The weapon rack. Ash tries on whatever you look at. */
function chooseClass(done) {
  const go = () => {
    scene?.stop(); view.hidden = overlay.hidden = field.hidden = true; scene = new Scene(stage, CHOICE.scene); scene.beat(['Ash', '']);
    const ash = scene.people.get('Ash'), tall = stage.w / stage.h < 1, low = stage.h < 480; ash.pose = 'aim'; ash.el = .12;
    stage.shot(low ? [2.1, 1.7, 5.2] : tall ? [1.2, 2.2, 8.6] : [.6, 2, 6.6], low ? [1.7, .85, 0] : tall ? [.2, -.6, 0] : [.2, -.12, 0], { cut: true });
    let cls = save.cls ?? 'ranger'; const take = btn('sf-go', '', () => {
      save.cls = cls; store(); const s = CHOICE.scene;
      through(() => talk([{ ...s, cast: { ...s.cast, Ash: [0, .5, 'aim', { weapon: CLASSES[cls].weapon }] }, lines: [['Dex', CHOICE.ready[cls]]] }], done));
    });
    const cards = h('.sf-classes', { role: 'group', 'aria-label': 'Class' }), paint = () => {
      ash.weapon = CLASSES[cls].weapon; take.textContent = `Be a ${CLASSES[cls].name}`;
      cards.replaceChildren(...Object.entries(CLASSES).map(([k, c]) => btn(`sf-choice${k === cls ? '.on' : ''}`, [h('b', {}, c.name), h('em', {}, WEAPONS[c.weapon].name), ...c.perks.map((p) => h('span', {}, p))], () => { cls = k; paint(); cards.querySelector('.on').focus({ preventScroll: true }); }, { 'aria-pressed': String(k === cls) })));
    };
    paint(); talkBox.replaceChildren(h('.sf-rack', {}, h('h2', {}, 'What feels right?'), h('p', {}, "This is Ash's class for the story. You can change it later on the chapters page."), cards, h('.sf-row', {}, take))); talkBox.hidden = false; take.focus({ preventScroll: true });
  };
  through(go);
}

function chapters() {
  if (match || scene) return through(() => { quit(); chapters(); });
  sound.music('story'); sky('tide');
  show('sheet broad', h('.sf-row', {}, btn('sf-small', 'Back', title)), h('h1', {}, TITLE),
    h('.sf-chapters', {}, MISSIONS.map((m, i) => {
      const open = i <= save.done;
      return btn(`sf-choice.sf-chapter${i === save.done ? '.on' : ''}`, [open ? thumb(m.map) : h('.sf-locked', {}, 'Locked'), h('b', {}, open ? (m.prologue ? `Prologue: ${m.title}` : `${i}. ${m.title}`) : `Chapter ${i}`), h('span', {}, i < save.done ? 'Finished. Play again?' : open ? m.brief : 'Finish the chapter before it')], () => mission(i), { disabled: !open });
    })),
    h('.sf-row', {}, save.done >= MISSIONS.length ? btn('sf-go', 'The ending', () => through(epilogue)) : null, btn('sf-small', 'Watch the opening', () => intro(false)), save.cls ? btn('sf-small', `Class: ${CLASSES[save.cls].name}. Change`, () => chooseClass(() => through(chapters))) : null, save.done ? btn('sf-small', 'Start the story over', (e) => {
      if (e.target.dataset.sure) { save = blank(); store(); intro(true); } else { e.target.dataset.sure = 1; e.target.textContent = 'Erase progress? Click again'; }
    }) : null));
}

function mission(i, skip = false) {
  const m = MISSIONS[i], foe = m.side ?? 'tide', tints = {};
  for (const f of m.us) if (CAST[f.name] && CAST[f.name].side !== 'vanguard') tints[f.name] = CAST[f.name].side;
  const fight = () => {
  quit();
  const sim = new Sim({ map: m.map, goal: m.goal, hero: m.hero, flood: m.flood, crates: m.crates ?? true, teams: [{ faction: 'vanguard', fighters: m.us.map((f) => (f.name === 'Ash' && save.cls ? { ...f, cls: save.cls } : f)) }, { faction: foe, fighters: m.them }] });
  begin({ mode: 'story', map: m.map, factions: ['vanguard', foe], tints, gear: save.cls ? { Ash: CLASSES[save.cls].weapon } : {}, tips: [...(matchMedia('(hover: none)').matches ? m.touchTips : m.tips) ?? []], sim, ai: new Computer(1, m.level), controls: [0], music: m.music, brief: m.brief, goal: m.goal, marker: m.goal?.x ?? null,
    over(w) {
      const menu = btn('sf-small', 'Chapters', chapters), retry = btn('sf-go', 'Try again', () => mission(i, true));
      if (w !== 0) {
        if (sim.broken && m.broken) return through(() => { quit(); talk(scenes(m.broken), () => result('The war goes on', '', retry, menu)); });
        sound.play('lose');
        return result(sim.hero && !sim.units.some((u) => u.name === sim.hero) ? `${sim.hero} is down` : 'Your squad is down', m.brief, retry, menu);
      }
      if (!m.finale) sound.play('win');
      const fell = sim.fallen.filter((f) => f.side === 1).map((f) => f.name);
      const spared = m.them.map((f) => f.name).filter((n) => !fell.includes(n));
      save.fell[m.id] = fell; save.done = Math.max(save.done, i + 1); store();
      sound.music(m.finale ? 'home' : 'story');
      through(() => { quit(); talk(scenes(m.after), () => {
        if (m.finale) return epilogue();
        overlay.hidden = false; overlay.replaceChildren(h('.sf-result', {}, h('h2', {}, m.prologue ? 'Prologue finished' : 'Chapter finished'), people('Fell', fell), people('Went home', spared), h('.sf-row', {}, btn('sf-go', m.prologue ? 'Chapter 1' : 'Next chapter', () => mission(i + 1)), menu)));
      }); });
    } });
  if (!m.tips) say(m.brief, 5);
  };
  through(() => { quit(); if (skip) return fight(); sound.music('story'); talk(scenes(m.before), () => (m.choose || !save.cls ? chooseClass(() => through(fight)) : through(fight))); });
}
const people = (label, names) => (names.length ? h('.sf-people', {}, h('h3', {}, label), h('ul', {}, names.map((n) => h('li', {}, h('b', {}, n), ` ${LIVES[n]}`)))) : null);

function epilogue() {
  quit(); sound.music('home'); sky('world', true);
  const fell = MISSIONS.flatMap((m) => save.fell[m.id] ?? []), home = MISSIONS.flatMap((m) => m.them.map((t) => t.name)).filter((n) => !fell.includes(n));
  show('sheet broad', h('div', {}, h('h1', {}, 'The islands rise'), h('p', {}, ending(fell, home))), h('.sf-wall', {}, people('Carved in the rail', fell), people('Helped mend it', home)),
    h('p.sf-fine', {}, 'You can replay any chapter. Nobody says you have to fight everyone in it.'), h('.sf-row', {}, btn('sf-go', 'Chapters', chapters), btn('sf-small', 'Main menu', title)));
}

// ---------- the battle screen ----------
const keys = new Set();
const aim = { el: .15, face: 1, charge: null, from: null, sent: 0, dirty: false, jump: false }; // jump: pressed since the last message, even if already let go
let sayUntil = 0;
function say(text, secs = 2) { banner.textContent = text; banner.classList.add('on'); sayUntil = performance.now() / 1000 + secs; }

function begin(o) {
  match = { paused: false, done: false, acc: 0, snap: null, ...o };
  view.hidden = talkBox.hidden = overlay.hidden = true; field.hidden = false; banner.classList.remove('on');
  battle.start(match); battle.onStep = () => sound.play(fieldOf(match.map).step);
  buildHud(); sound.wake(); sound.music(match.music); aim.charge = null; keys.clear();
  if (match.sim) receive(match.sim.snapshot(), TICK);
}
function result(head, text, ...buttons) { overlay.hidden = false; overlay.replaceChildren(h('.sf-result', {}, h('h2', {}, head), h('p', {}, text), h('.sf-row', {}, buttons))); overlay.querySelector('button')?.focus({ preventScroll: true }); }

const myTurn = () => !!(match && !match.paused && !match.done && match.snap?.act && match.controls.includes(match.snap.side));
function order(c) { if (!match) return; if (match.net) match.net.send({ t: 'cmd', c }); else match.sim.command(match.snap.side, c); }

function receive(s, gap) {
  const m = match, old = m.snap; m.snap = s; battle.push(s, gap, performance.now() / 1000);
  for (const e of s.e) {
    if (e[0] === 'shot') sound.play({ grenade: 'throw', kick: 'throw' }[e[1]] ?? e[1]);
    else if (e[0] === 'ray') sound.play(e[5] ? 'spark' : 'hurt');
    else if (e[0] === 'pick') sound.play('pickup');
    else if (e[0] === 'flood') say('The cloud is rising', 2.5);
    else if (['boom', 'kick', 'hurt', 'splash', 'bounce', 'jump', 'crate', 'lower'].includes(e[0])) sound.play(e[0]);
    else if (e[0] === 'wade') sound.play('splash');
    else if (e[0] === 'turn') {
      const who = s.u.find((u) => u[0] === s.act)?.[7];
      if (m.controls.includes(e[1]) && who) { sound.play('turn'); if (!m.paused) m.tips?.length ? say(m.tips.shift(), 7) : say(m.mode === 'local' ? `${FACTIONS[m.factions[e[1]]].name}: ${who}'s turn` : `Your turn: ${who}`); }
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
  const team = (i) => h(`.sf-team${i ? '.right' : ''}`, { style: `--c:${FACTIONS[match.factions[i]].color}` }, h('span', {}, match.mode === 'story' ? ['Your squad', { ember: 'Cindral raiders', tide: 'Veyra', sunforge: "Quill's guards" }[match.factions[1]]][i] : FACTIONS[match.factions[i]].name), h('.sf-meter', {}, ui.hp[i]));
  top.replaceChildren(team(0), h('.sf-mid', {}, ui.clock, ui.goal), team(1));
  const hold = (cls, text, label, name) => h(`button.sf-pad.${cls}`, { type: 'button', 'aria-label': label, oncontextmenu: (e) => e.preventDefault(),
    onpointerdown(e) { e.preventDefault(); this.setPointerCapture(e.pointerId); sound.wake(); press(name); }, onpointerup: () => release(name), onpointercancel: () => release(name) }, text);
  const peace = match.goal?.type === 'peace';
  hud.replaceChildren(
    h('.sf-weapons', {}, Object.entries(WEAPONS).map(([k, w], i) => { const n = h('small'); const b = btn('sf-weapon', [h('kbd', {}, String(i + 1)), h('b', {}, w.name), n], () => choose(k), { title: w.about }); ui.weapons[k] = { b, n }; return b; })),
    h('.sf-pads', {}, hold('walk', '◀', 'Walk left', 'left'), hold('walk', '▶', 'Walk right', 'right'), hold('jump', 'Jump', 'Jump', 'jump'), hold('fire', 'Fire', 'Fire', 'fire')),
    h('.sf-row', {}, h('.sf-steps', {}, 'Steps left', h('.sf-meter', {}, ui.walk)), ui.end = btn('sf-small', [peace ? 'Stand still' : 'End turn', h('kbd', {}, 'E')], () => { if (myTurn()) order({ c: 'skip' }); }), muteBtn(), btn('sf-small', 'Quit', () => (match?.mode === 'story' ? chapters() : title()))),
    h('p.sf-help', {}, h('kbd', {}, 'A'), h('kbd', {}, 'D'), ' walk  ', h('kbd', {}, 'Space'), ' jump, hold to go higher  ', 'Mouse to aim, click to fire. Hold the click for bombs and rockets.  No mouse: ', h('kbd', {}, 'R'), h('kbd', {}, 'F'), ' aim, ', h('kbd', {}, 'Enter'), ' fire'));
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
  if (k === 'jump') { aim.jump = true; keys.add(k); }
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
const KEYS = { KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyW: 'jump', ArrowUp: 'jump', Space: 'jump', KeyR: 'up', KeyF: 'down', Enter: 'fire', NumpadEnter: 'fire' };
addEventListener('keydown', (e) => {
  if (!match || !overlay.hidden || field.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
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
  const [x, y] = battle.toWorld(e.clientX, e.clientY), dx = x - u[2], dy = (u[3] - CHEST) - y;
  aim.face = dx < 0 ? -1 : 1; aim.el = Math.max(-1.45, Math.min(1.5, Math.atan2(dy, Math.max(1, Math.abs(dx))))); aim.dirty = true;
}
canvas.onpointermove = (e) => { if (e.pointerType === 'mouse' || e.buttons) point(e); };
canvas.onpointerdown = (e) => { if (e.button) return; sound.wake(); canvas.setPointerCapture(e.pointerId); point(e); if (e.pointerType === 'mouse') press('fire'); };
canvas.onpointerup = (e) => { if (e.pointerType === 'mouse' && !e.button) release('fire'); };
canvas.onpointercancel = () => { aim.charge = null; };

const pads = { top: 0, bottom: 0 }; // how much of the screen the battle HUD covers
const measure = () => { if (!field.hidden) { pads.top = top.offsetHeight + 12; pads.bottom = hud.offsetHeight + 8; } };
new ResizeObserver(measure).observe(hud); new ResizeObserver(measure).observe(top);

let was = performance.now();
function frame(ms) {
  requestAnimationFrame(frame);
  const dt = Math.min(.1, (ms - was) / 1000), now = performance.now() / 1000; was = ms;
  if (!match?.snap) return stage.draw(now, dt);
  if (now > sayUntil) banner.classList.remove('on');
  const mine = myTurn();
  if (mine) {
    const tilt = keys.has('up') - keys.has('down');
    if (tilt) { aim.el = Math.max(-1.45, Math.min(1.5, aim.el + tilt * dt * 1.1)); aim.dirty = true; }
    if (aim.charge != null) { const t = (performance.now() - aim.from) / 1300 % 2; aim.charge = t > 1 ? 2 - t : t; } // fills, then drains, so timing matters
    const walk = keys.has('right') - keys.has('left'), wait = match.net ? 90 : 0;
    if (aim.jump || (aim.dirty && ms - aim.sent > wait)) { const tap = aim.jump && !keys.has('jump'); order({ c: 'move', mx: walk, jump: aim.jump || keys.has('jump'), el: aim.el, face: aim.face }); aim.sent = ms; aim.dirty = tap; aim.jump = false; }
  }
  if (match.sim && !match.paused && !match.done) {
    match.acc += dt;
    while (match.acc >= TICK && !match.done) { match.acc -= TICK; match.ai?.step(match.sim); match.sim.step(); receive(match.sim.snapshot(), TICK); }
  }
  if (!match) return;
  battle.draw(now, dt, mine ? { el: aim.el, face: aim.face, charge: aim.charge } : null, pads);
  stage.draw(now, dt);
}
stage.sky(); stage.visit('world', { cut: true }); if (!CALM) stage.pos.set(-6, 34, 78); // drift in on arrival
title();
requestAnimationFrame(frame);
document.fonts?.load('700 16px "Alegreya Sans"');
