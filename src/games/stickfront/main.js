// Menus, controls and game flow. The rules are in sim.js and the drawing is in render.js.
import { createWipe } from './wipe.js';
import { Computer, LEVELS } from './ai.js';
import { friendsPage, hasServer, loginSheet, me, sync, wakeUp } from './account.js';
import { hang } from './frames.js';
import { charted, cleared, createAdventure, mend } from './adventure.js';
import { ARMS, CLASSES, FACTIONS, MAPS, SPELLS, WEAPONS } from './data.js';
import { playIntro } from './intro.js';
import { connect, newCode, onlineReady } from './net.js';
import { TIPS, WORLD, WORLD_NAME, fallen, rebuilt, tagline } from './quest.js';
import { BattleView } from './render.js';
import { action, hold, keyFor, prefs, settingsWindow, startSettings } from './settings.js';
import { CHEST, Sim, TICK } from './sim.js';
import * as sound from './sound.js';
import { CAST, CHOICE, INTRO, LIVES, MISSIONS, TITLE, ending, scenes } from './story.js';
import { backBtn, btn, h, ink } from './ui.js';
import { GOALS } from './goals.js';
import { glyph } from './icons.js';
import { credits } from './credits.js';
import { looseLogo } from './float.js';
import { windy } from './mark.js';
import { CHART, overview, place as whereIs } from './world/chart.js';
import { fieldOf } from './world/places.js';
import { Scene } from './world/scene.js';
import { CALM, Stage } from './world/stage.js';
import { Hours, LIGHT, WHOLE, darken, lightAt } from './hours.js';

const root = document.getElementById('stickfront');
hang(root);
sound.setBase(root.dataset.assets); sound.touchy(root);

// ---------- saved progress ----------
const KEY = 'stickfront-story';
const blank = () => ({ v: 2, done: 0, fell: {}, seen: false, cls: null }); // done counts the prologue
let save = blank();
try { const old = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (old) save = { ...save, ...old, v: 2, done: old.v || !old.done ? old.done ?? 0 : old.done + 1 }; } catch {} // v1 had no prologue
if (!Object.hasOwn(CLASSES, save.cls ?? '')) save.cls = null;
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };

// ---------- screens ----------
const gl = h('canvas.sf-gl', { 'aria-hidden': 'true' });
const canvas = h('canvas.sf-canvas', { 'aria-label': 'Battlefield' }), view = h('.sf-screen'), tip = h('p'), fade = h('.sf-fade', { 'aria-hidden': 'true' }, windy('b.sf-logo', {}, h('span', { 'data-c': WORLD_NAME }, WORLD_NAME)), tip);
const top = h('.sf-top'), banner = h('.sf-banner', { 'aria-live': 'polite' }), overlay = h('.sf-overlay', { hidden: true }), hud = h('.sf-hud');
const field = h('.sf-stage', { hidden: true }, canvas, top, banner, hud), talkBox = h('.sf-talk', { hidden: true, 'aria-live': 'polite' }), walkBox = h('.sf-walk', { hidden: true });
const turn = h('.sf-turn', { role: 'dialog', 'aria-label': 'Turn your phone' }, h('i'), h('h2', {}, 'Turn your phone sideways'), h('p', {}, `${WORLD_NAME} is wide. You see a lot more of it that way.`), btn('sf-small', 'Carry on like this', () => turn.classList.add('no')));
root.replaceChildren(gl, field, walkBox, talkBox, view, overlay, fade, turn);
/** On a phone: fill the screen and stay sideways, where the browser lets us. */
const wide = () => { if (!matchMedia('(pointer: coarse)').matches || document.fullscreenElement) return; root.requestFullscreen?.({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); };
let stage;
try { stage = new Stage(gl); } catch (e) { root.replaceChildren(h('.sf-screen', {}, h('h1', {}, `${WORLD_NAME} needs 3D graphics`), h('p', {}, 'Your browser has WebGL turned off. Try turning on hardware acceleration, or use another browser.'))); throw e; }
const battle = new BattleView(canvas, stage);
startSettings(root, () => { stage.steady = !prefs.shake; });
let match = null, scene = null;

function show(kind, ...kids) { walkBox.hidden = true; field.hidden = talkBox.hidden = overlay.hidden = true; view.hidden = false; view.className = `sf-screen ${kind}`; view.replaceChildren(...kids.filter(Boolean)); view.scrollTop = 0; }
function quit() { adventure.quit(); match?.net?.close(); match = null; overlay.hidden = true; battle.cur = null; scene?.stop(); scene = null; }
/** Go to the open sky behind the menus. The islands sit lower the further the war has gone. */
function sky(where, cut = stage.place !== stage.home) { stage.sky(); stage.home.sinkTo = save.done >= MISSIONS.length ? -2 : save.done * .45; stage.visit(where, { cut }); }
/** Hide a change of place behind a bank of cloud. */
let fading = 0;
const wipe = createWipe(fade);
function through(fn, tips = false, how = 'plain', at = null) { // tips: show the name and a hint while a big place is being painted. how: see wipe.js. at: says where you are on the screen, before and after
  const id = ++fading; if (CALM) how = 'plain'; if (fade.dataset.how !== how) { fade.classList.add('still'); wipe(how, at?.()); fade.offsetWidth; fade.classList.remove('still'); } else wipe(how, at?.()); tip.textContent = TIPS[Math.floor(Math.random() * TIPS.length)]; fade.classList.toggle('tips', tips); fade.classList.add('on');
  setTimeout(() => { if (id !== fading) return; fn(); setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(() => { if (id !== fading) return; if (at) wipe(how, at()); fade.classList.remove('on'); })), tips && !CALM ? 900 : 0); }, CALM ? 0 : 420);
}

const adventure = createAdventure({ stage, through, talkBox, view, overlay, walkBox, field, title, sync, result, restart: () => restart(),
  friends: (redraw) => friendsPage(redraw, () => through(() => { quit(); account(); }), () => setup('online')) });

/** The camera for the front page: over the world, with Highcrown in the middle under the title. */
const above = () => Object.assign(stage.world(overview), { known: cleared(adventure.save), names: charted(adventure.save), fallen: fallen(adventure.save), city: rebuilt(adventure.save), fall: 0 });
const front = (o) => { const tall = stage.w / stage.h < 1; above(); stage.shot(tall ? [-34, 116, 126] : [-1, 96, 121], tall ? [-34, 0, -8] : [-1, 0, -13], { ease: .9, drift: .09, ...o }); };
let tag = ''; // the line under the title. It changes each time you come back to the front page
let opened = false; // the opening plays once each time you load the page
function title() {
  const go = () => {
    quit(); try { tag = tagline(adventure.save, tag || localStorage.getItem('windloft-tag')); localStorage.setItem('windloft-tag', tag); } catch { tag ||= tagline(adventure.save); } sound.music('story'); view.hidden = overlay.hidden = field.hidden = talkBox.hidden = true;
    if (!opened && !CALM) { opened = true; above(); return playIntro(root, stage, { names: charted(adventure.save), city: rebuilt(adventure.save), fallen: fallen(adventure.save), land: () => { front({ ease: 1.1 }); start(); }, done: () => view.querySelector('.sf-any')?.focus({ preventScroll: true }) }); }
    front({ cut: true }); if (opened) return home(); opened = true; start();
  };
  match || scene || adventure.on || (stage.place && stage.place !== stage.chart) ? through(go) : go();
}
/** The very first thing you see once the world is there: its name, and nothing to decide yet. */
function start() {
  const on = () => { if (!view.classList.contains('start')) return; removeEventListener('keydown', key); wide(); sound.wake(); sound.play('open'); sound.music('story'); home(); view.querySelector('.sf-join').focus({ preventScroll: true }); };
  const key = (e) => { if (e.target.closest?.('a, .sf-mark') || /^(Tab|Shift|Meta|Alt|Control)/.test(e.key) || root.querySelector('.sf-intro')) return; e.preventDefault(); on(); };
  stage.chart.plain = true; show('home start', exit(), h('h1.sf-lead', {}, looseLogo()), h('button.sf-any', { type: 'button' }, 'Press anywhere to continue'));
  view.onclick = (e) => { if (view.classList.contains('start') && !e.target.closest('a')) on(); }; addEventListener('keydown', key);
}
const away = root.dataset.home ?? '/arcade/', exit = () => h('a.sf-mark.cross', { href: away, title: 'Leave to the Arcade', 'aria-label': 'Leave to the Arcade' }, ink('cross')); // the X in the corner
function home() {
  const a = adventure.save, back = adventure.had && a.made;
  if (stage.chart) stage.chart.plain = false; show('home', exit(), h('h1.sf-lead', {}, looseLogo(true)), h('p.sf-tag', {}, tag.toUpperCase()),
    h('.sf-enter', {}, btn('sf-join', back ? 'Return' : 'Join', join), hasServer() ? btn('sf-who2', me.on ? `Logged in as ${me.name}` : 'Log in', () => (me.on ? through(join) : account())) : null),
    h('.sf-under', {}, btn('sf-plain', 'Settings', () => settingsWindow(root, { offline, home: away, restart: adventure.had && adventure.save.made ? restart : null }, () => view.querySelector('.sf-plain')?.focus({ preventScroll: true }))), btn('sf-plain', 'Credits', () => { show('credits', ...credits({ back: home, assets: root.dataset.assets, calm: CALM })); view.querySelector('.sf-credroll').focus({ preventScroll: true }); })));
}
/** Into the world. Somebody new drops straight through the clouds and carries on falling on the other side. Anybody else is flown down to the island they left, and lands where they were. */
let diving = false;
function enter() {
  if (diving) return; if (CALM || stage.place !== stage.chart) return through(() => adventure.enter(), true);
  const s = adventure.save, back = adventure.had && s.made, [x, z] = back ? whereIs(CHART[s.isle] ? s.isle : 'highcrown', rebuilt(s)) : [-8, 34], secs = back ? 2.5 : 2.2; diving = true; view.inert = true; view.classList.add('off'); sound.play('jump');
  stage.fly(back ? [x, 17, z + 34] : [x, -8, z + 14], back ? [x, 3, z] : [x, -60, z - 6], secs, (k) => { stage.chart.fall = Math.max(0, (k - .42) / .58); });
  setTimeout(() => { diving = false; through(() => { view.inert = false; stage.chart.fall = 0; adventure.enter(); }, !!back); }, secs * 1000 - 260);
}
/** Wipes the adventure and goes back to the front page, as if you'd never played. */
const restart = () => through(() => { quit(); adventure.erase(); sync(adventure.save); sound.music('story'); front({ cut: true }); home(); sound.play('win'); const n = adventure.save.again; view.querySelector('.sf-tag').after(h('p.sf-wiped', { role: 'status' }, glyph('cup'), h('span', {}, h('b', {}, `Award: ${GOALS.again[0]}`), n > 1 ? `You have now forgotten everything ${n} times.` : 'You erased everything. Except this.'))); });
function join() { if (hasServer() && !me.on && !adventure.had) account('signup'); else enter(); }
function account(kind = 'login') { loginSheet(kind, { show, back: title, guest: enter, done(save) { const mine = adventure.save; if (save && (!adventure.had || !mine.made || (save.at ?? 0) >= mine.at)) adventure.save = mend(save); else if (adventure.had) sync(mine); enter(); } }); }
wakeUp(onlineReady).then((save) => { if (save && (!adventure.had || (save.at ?? 0) > adventure.save.at) && !adventure.on) adventure.save = mend(save); if (!view.hidden && view.classList.contains('home') && !view.classList.contains('start')) home(); });

/** The first version of the game: battles on one screen, no account and no server. */
function offline() {
  const item = (name, about, fn) => btn('sf-choice', [h('b', {}, name), h('span', {}, about)], fn);
  show('sheet', h('.sf-row', {}, backBtn(title)), h('h1', {}, 'Play offline'), h('.sf-choices.one', {}, item('Quick battle', 'Lead a nation against the computer', () => setup('solo')), item('Two players', 'Take turns on this device', () => setup('local')),
    item(TITLE, save.done ? `The first story, told in battles. ${Math.min(save.done, MISSIONS.length) - 1} of ${MISSIONS.length - 1} chapters finished` : `The first story, told in ${MISSIONS.length - 1} battles`, () => (save.seen ? chapters() : intro(true)))));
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
  if (match || scene || adventure.on) return through(() => { quit(); setup(mode); });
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
  const kids = [h('.sf-row', {}, backBtn(offline)), h('h1', {}, { solo: 'Quick battle', local: 'Two players', online: 'Online' }[mode])];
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
    if (CALM || prefs.words === 'now') { typing = null; text.textContent = full; } else typing = setInterval(() => { k += 2; text.textContent = full.slice(0, k); if (k >= full.length) { clearInterval(typing); typing = null; } }, 32);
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
      through(() => talk([{ ...s, cast: { ...s.cast, Ash: [0, .5, 'aim', { weapon: cls === 'mage' ? 'staff' : CLASSES[cls].weapon }] }, lines: [['Dex', CHOICE.ready[cls]]] }], done));
    });
    const cards = h('.sf-classes', { role: 'group', 'aria-label': 'Class' }), paint = () => {
      ash.weapon = cls === 'mage' ? 'staff' : CLASSES[cls].weapon; take.textContent = `Be a ${CLASSES[cls].name}`;
      cards.replaceChildren(...Object.entries(CLASSES).map(([k, c]) => btn(`sf-choice${k === cls ? '.on' : ''}`, [h('b', {}, c.name), h('em', {}, ARMS[c.weapon].name), ...c.perks.map((p) => h('span', {}, p))], () => { cls = k; paint(); cards.querySelector('.on').focus({ preventScroll: true }); }, { 'aria-pressed': String(k === cls) })));
    };
    paint(); talkBox.replaceChildren(h('.sf-rack', {}, h('h2', {}, 'What feels right?'), h('p', {}, "This is Ash's class for the story. You can change it later on the chapters page."), cards, h('.sf-row', {}, take))); talkBox.hidden = false; take.focus({ preventScroll: true });
  };
  through(go);
}

function chapters() {
  if (match || scene) return through(() => { quit(); chapters(); });
  sound.music('story'); sky('tide');
  show('sheet broad', h('.sf-row', {}, backBtn(offline)), h('h1', {}, TITLE),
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
  battle.start(match); battle.onStep = () => sound.play(match.place ? 'step-grass' : fieldOf(match.map).step);
  buildHud(); sound.wake(); sound.music(match.music); aim.charge = null; keys.clear(); measure();
  if (match.sim) receive(match.sim.snapshot(), TICK);
}
function result(head, text, ...buttons) { overlay.hidden = false; overlay.replaceChildren(h('.sf-result', {}, h('h2', {}, head), h('p', {}, text), h('.sf-row', {}, buttons))); overlay.querySelector('button')?.focus({ preventScroll: true }); }

const myTurn = () => !!(match && !match.paused && !match.done && match.snap?.act && match.controls.includes(match.snap.side));
function order(c) { if (!match) return; if (match.net) match.net.send({ t: 'cmd', c }); else match.sim.command(match.snap.side, c); }

function receive(s, gap) {
  const m = match, old = m.snap; m.snap = s; battle.push(s, gap, performance.now() / 1000);
  for (const e of s.e) {
    if (e[0] === 'shot') sound.play({ grenade: 'throw', kick: 'throw', fireball: 'rocket', frost: 'spark', strike: 'throw', gust: 'throw' }[e[1]] ?? e[1]);
    else if (OTHER[e[0]]) sound.play(OTHER[e[0]]);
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

const OTHER = { bolt: 'boom', wall: 'crate', blink: 'spark', chill: 'spark', heal: 'pickup', gust: 'kick' };
let ui;
function buildHud() {
  ui = { hp: [h('i'), h('i')], clock: h('b.sf-clock'), goal: h('span.sf-goal', {}, match.brief ?? ''), walk: h('i'), weapons: {} };
  const team = (i) => h(`.sf-team${i ? '.right' : ''}`, { style: `--c:${FACTIONS[match.factions[i]].color}` }, h('span', {}, match.names ? match.names[i] : match.mode === 'story' ? ['Your squad', { ember: 'Cindral raiders', tide: 'Veyra', sunforge: "Quill's guards" }[match.factions[1]]][i] : FACTIONS[match.factions[i]].name), h('.sf-meter', {}, ui.hp[i]));
  top.replaceChildren(team(0), h('.sf-mid', {}, ui.clock, ui.goal), team(1));
  const hold = (cls, text, label, name) => h(`button.sf-pad.${cls}`, { type: 'button', 'aria-label': label, oncontextmenu: (e) => e.preventDefault(),
    onpointerdown(e) { e.preventDefault(); this.setPointerCapture(e.pointerId); sound.wake(); press(name); }, onpointerup: () => release(name), onpointercancel: () => release(name) }, text);
  const peace = match.goal?.type === 'peace';
  hud.replaceChildren(
    ui.rack = h('.sf-weapons'),
    h('.sf-pads', {}, hold('walk', ink('left'), 'Walk left', 'left'), hold('walk', ink('right'), 'Walk right', 'right'), hold('jump', 'Jump', 'Jump', 'jump'), hold('fire', 'Fire', 'Fire', 'fire')),
    h('.sf-row', {}, h('.sf-steps', {}, 'Steps left', h('.sf-meter', {}, ui.walk)), ui.bag = h('.sf-row'), ui.end = btn('sf-small', [peace ? 'Stand still' : 'End turn', h('kbd', {}, keyFor('end'))], () => { if (myTurn()) order({ c: 'skip' }); }), btn('sf-small', 'Quit', () => (match?.mode === 'story' ? chapters() : title()))),
    h('p.sf-help', {}, h('kbd', {}, keyFor('left')), h('kbd', {}, keyFor('right')), ' walk  ', h('kbd', {}, keyFor('jump')), ' jump, hold to go higher  ', prefs.charge === 'tap' ? 'Mouse to aim, click to fire. Click twice for bombs and spells.  No mouse: ' : 'Mouse to aim, click to fire. Hold the click for bombs, rockets and some spells.  No mouse: ', h('kbd', {}, keyFor('up')), h('kbd', {}, keyFor('down')), ' aim, ', h('kbd', {}, keyFor('fire')), ' fire'));
  ui.kit = null;
}
/** Whatever the person whose turn it is can use: weapons, or a mage's spells. */
const kit = () => (CLASSES[match?.snap?.cls]?.kit && match.controls.includes(match.snap.side) ? SPELLS : WEAPONS);
function paintRack() {
  const k = kit(); if (ui.kit === k) return; ui.kit = k; ui.weapons = {}; ui.rack.classList.toggle('six', k === SPELLS);
  ui.rack.replaceChildren(...Object.entries(k).map(([w, d], i) => { const n = h('small'), b = btn('sf-weapon', [h('kbd', {}, String(i + 1)), h('b', {}, d.name), n], () => choose(w), { title: d.about }); ui.weapons[w] = { b, n }; return b; }));
}
function paintHud() {
  const s = match.snap, mine = myTurn(); paintRack();
  match.full ??= [0, 1].map((i) => s.u.filter((u) => u[1] === i).length * 100);
  for (const i of [0, 1]) ui.hp[i].style.width = `${s.u.reduce((n, u) => n + (u[1] === i ? u[4] : 0), 0) / match.full[i] * 100}%`;
  ui.clock.textContent = s.act ? s.left : '·'; ui.clock.classList.toggle('low', !!s.act && s.left <= 5);
  if (match.goal?.type === 'survive') ui.goal.textContent = `Round ${Math.min(match.goal.rounds, Math.floor(s.n / 2) + 1)} of ${match.goal.rounds}`;
  ui.walk.style.width = `${mine ? s.mv : 0}%`; ui.end.disabled = !mine; hud.classList.toggle('idle', !mine);
  const ammo = s.ammo[mine ? s.side : match.controls[0]];
  for (const [k, { b, n }] of Object.entries(ui.weapons)) { const cost = SPELLS[k]?.cost; n.textContent = cost ? `${cost} mana` : ammo[k] < 0 ? '∞' : `× ${ammo[k]}`; b.disabled = !mine || (cost ? s.mana < cost : ammo[k] === 0); b.classList.toggle('on', mine && s.wp === k); }
  const bag = mine ? Object.entries(s.bag).filter(([, n]) => n > 0) : [], text = JSON.stringify([bag, mine && kit() === SPELLS ? s.mana : -1]);
  if (ui.bagText !== text) { ui.bagText = text; ui.bag.replaceChildren(...(mine && kit() === SPELLS ? [h('b.sf-mana', {}, `Mana ${s.mana}`)] : []), ...bag.map(([k, n]) => btn('sf-small', `${{ health: 'Health potion', swift: 'Swift tonic' }[k]} × ${n}`, () => { if (myTurn()) order({ c: 'use', k }); }))); }
}
function choose(w) { if (myTurn()) { aim.charge = null; order({ c: 'weapon', w }); if (match.sim) { match.snap.wp = match.sim.weapon; paintHud(); } } }

// ---------- controls ----------
function press(k) {
  if (!myTurn()) return;
  if (k === 'jump') { aim.jump = true; keys.add(k); }
  else if (k === 'fire') { if (aim.charge == null) { aim.charge = 0; aim.from = performance.now(); aim.tap = prefs.charge === 'tap' && !!ARMS[match.snap.wp]?.charge; } else if (aim.tap) { aim.tap = false; release('fire'); } }
  else { hold(keys, k, true); if (k === 'left') aim.face = -1; if (k === 'right') aim.face = 1; }
  aim.dirty = true;
}
function release(k) {
  if (k !== 'fire') hold(keys, k, false); aim.dirty = true;
  if (k !== 'fire' || aim.charge == null || aim.tap) return;
  const p = aim.charge; aim.charge = null;
  if (myTurn()) order({ c: 'fire', el: aim.el, face: aim.face, p });
}
addEventListener('keydown', (e) => {
  if (!match || !overlay.hidden || field.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = action(e.code, true), n = Object.keys(kit())[Number(e.code.replace('Digit', '')) - 1];
  if (!k && !n) return;
  e.preventDefault(); if (e.repeat) return; sound.wake();
  if (k === 'end') { if (myTurn()) order({ c: 'skip' }); } else if (k) press(k); else choose(n);
});
addEventListener('keyup', (e) => { const k = action(e.code, true); if (match && k && k !== 'end') { if (overlay.hidden) e.preventDefault(); release(k); } });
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

/** Behind the title, the days go by on their own, and no two of them take the same time. */
const hours = new Hours(CALM); gl.after(hours.el); let days = { t: null, v: 12 };
function skies(now, dt) {
  const C = stage.chart, on = C && stage.place === C && !adventure.on; hours.el.hidden = !on; if (!on) { days.t = null; return; }
  if (root.querySelector('.sf-intro')) days.t = LIGHT * .4; else if (days.t == null) days.t = Math.random() * WHOLE; const half = Math.floor(days.t / LIGHT); if (!CALM) days.t += dt * days.v; if (Math.floor(days.t / LIGHT) !== half) days.v = LIGHT / (26 + Math.random() * 50);
  const L = lightAt(days.t), lights = []; darken(C.dome, 'day', L.night);
  if (L.night > .02) for (const n of Object.keys(CHART)) { const [x, z] = whereIs(n, C.city), v = stage.pos.clone().set(x, 3, z), p = (n !== 'sunspire' || !C.fallen) && C.known.includes(n) && stage.spot(v); if (p) lights.push([p[0], p[1], stage.h * .06, 1]); }
  hours.draw({ ...L, lights, w: stage.w, h: stage.h, t: now, soft: .86 });
}
let was = performance.now();
function frame(ms) {
  requestAnimationFrame(frame);
  const dt = Math.min(.1, (ms - was) / 1000), now = performance.now() / 1000; was = ms;
  if (!match?.snap) { adventure.frame(now, dt); skies(now, dt); return stage.draw(adventure.clock, adventure.still ? 0 : dt); }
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
title();
requestAnimationFrame(frame);
document.fonts?.load('700 16px "Alegreya Sans"');
if (import.meta.env?.DEV || root.dataset.test != null) globalThis.windloft = { adventure, stage, days, get match() { return match; } };
