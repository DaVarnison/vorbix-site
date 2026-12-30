// Puts the story in the order you play it: chapters, the words of each step, and when each letter and paper turns up.
import { BIRTHDAY, JOBS, DIARY, PARTS, PRACTICE, SIDE, TREASURES, WORLD } from '../../src/games/stickfront/quest.js';
import { NEWS, PAPERS } from '../../src/games/stickfront/news.js';
import { LETTERS, ROOMS } from '../../src/games/stickfront/rooms.js';
import { TAGS } from '../../src/games/stickfront/lives.js';

const cap = (s) => s[0].toUpperCase() + s.slice(1), text = (v) => (typeof v === 'string' ? v : ''), isle = (k) => WORLD[k]?.name;
/** Capitals in the order you reach them, then the small islands. */
const MAIN = PARTS.filter((p) => p.isle).map((p) => p.isle), SMALL = ['crowsrest', 'halfpenny', 'pigeonrock', 'frostlight', 'glass'].filter((k) => WORLD[k]);
export const ORDER = [...MAIN, ...SMALL].map(isle);
const OPENS = { crowsrest: 'When 2 sets of bell kites are ringing', halfpenny: 'When 4 sets of bell kites are ringing', pigeonrock: 'At the rank of Bridge Hand', frostlight: "When Highcrown's story is finished", glass: "When Everrise's story is finished" };
const SCENE = { stone: 'The Anchor is set straight', lost: 'Sandspire goes down', ticks: 'The mountain ticks', rise: 'The island rises', royals: 'The ships arrive', break: 'The Anchor breaks', tree: 'The tree wakes up' };

/** A save with nearly everything in it, so that anything asking "has this happened yet?" gets a straight answer. */
const save = (step = {}) => ({ step: { practice: 9, highcrown: 0, rootholm: 0, sunspire: 0, lostisle: 0, emberfell: 0, ...step }, own: {}, got: {}, seen: {}, won: {}, jobs: {}, homes: {}, bag: {}, look: {}, clues: [], pulled: [], skeg: 'free', cls: 'mage', name: 'You', coins: 99, xp: 0, lvl: 5, tags: 0, birds: 0, hearts: 3, hats: [], fits: {} });
const lines = (v) => [v?.lines ?? v].flat().map((l) => (Array.isArray(l) ? l : ['', l])).filter((l) => typeof l[1] === 'string').map(([who, t]) => [who === 'me' ? 'You' : who, t]);
/** Plays a step with nobody at the keyboard, and writes down what's said, what happens and what you're given. */
function play(world, step, q, also = {}) {
  const script = [], gives = [], fights = [], choices = [], seen = new Set(), s = save({ [world]: step }); Object.assign(s, also); let left = 400;
  const run = (f) => { if (typeof f === 'function' && left-- > 0) f(a); }, note = (kind, t) => script.push([kind, t]);
  const known = {
    s, step, has: () => true, say: (l, then) => { script.push(...lines(l)); run(then); }, give: (k) => { if (TREASURES[k]) gives.push(TREASURES[k][0]); }, prize: (k, n, t) => { gives.push(`${n} coins`); if (text(t)) note('*', t); },
    event: (k, then) => { note('*', SCENE[k] ?? cap(k)); run(then); }, show: (k, c, then) => { if (SCENE[k]) note('*', SCENE[k]); run(then); }, fight: (k, then) => { const F = WORLD[world].fights?.[k]; const foes = (typeof F?.foes === 'function' ? F.foes(s) : F?.foes ?? []).map((f) => f[0]); fights.push(...foes); note('*', `A fight${foes.length ? ` with ${foes.join(', ')}` : ''}`); run(then); },
    ask: (who, t, opts) => { script.push(...lines([[who, t]])); if (seen.has(t.replace(/^No\. Have another go\. /, ''))) return; seen.add(t); for (const [label, then] of opts) { if (!/^No\./.test(t)) choices.push(label); note('?', label); run(then); } },
  };
  const a = new Proxy(known, { get: (o, k) => (k in o ? o[k] : () => undefined) });
  try {
    const talk = typeof q.talk === 'function' ? q.talk(a) : q.talk; if (talk) script.push(...lines(talk)); for (const l of Object.values(q.clues ?? {})) script.push(...lines([l])); if (q.last) script.push(...lines(q.last)); if (q.after) script.push(...lines(typeof q.after === 'function' ? q.after(a) : q.after)); for (const c of q.clicks ?? []) note('*', c); run(q.then);
  } catch (e) { console.log(`no picture for the words of ${world} ${step}: ${e.message}`); }
  return { script, gives: [...new Set(gives)], fights: [...new Set(fights)], choices };
}
const person = (id) => { for (const W of Object.values(WORLD)) for (const p of W.people ?? []) if (p.id === id) return p.name; return ''; }, room = (id) => Object.values(ROOMS).find((R) => (R.people ?? []).some(([p]) => p === id))?.name;
/** Where something is lying. */
const spot = (k) => { const e = Object.entries(ROOMS).find(([, R]) => R.page?.[0] === k || (R.finds ?? []).some((f) => f.id === k)); if (e) return { isle: isle(e[1].isle), room: e[1].name, up: (e[1].page?.[0] === k && e[1].page[2] > 0) || (e[1].finds ?? []).some((f) => f.id === k && f.up) }; for (const W of Object.values(WORLD)) if ((W.items ?? []).some((t) => t.id === k)) return { isle: W.name, room: 'Out in the open' }; return {}; };
const HOME = [0, 0, 0, 0, 0, 0, 0, 1, 2, 4, 4, 5, 5];

export function story() {
  const chapters = [], quests = [];
  const chapter = (o) => chapters.push({ no: '', ...o }) - 1, add = (ch, id, name, kind, about, facts, more = {}) => quests.push({ ch, id, name, kind, about, facts, ...more });
  const opening = chapter({ no: '0', name: 'The opening', isle: 'Highcrown', about: 'Everything before your birthday. You play it once.' });
  add(opening, 'open-fall', 'Fall on to a cloud', 'Main story', 'You fall, a cloud catches you, and you jump back up. Nobody explains it.', [['What you do', 'Jump, and jump again in the air']], { no: '0.1' }); add(opening, 'open-make', 'Make yourself', 'Main story', 'A page of your journal: body, hair, eyes, face, clothes, hat, name.', [['What you choose', 'Your look, your name, your class, and how hard the fights are']], { no: '0.2' });
  add(opening, 'open-night', 'The night you came', 'Main story', 'Midnight, snow, and every bell in the castle. It plays before anything else.', [['Where', 'The long house']], { no: '0.25', script: lines(BIRTHDAY.night) });
  const L = PRACTICE.lessons; add(opening, 'open-yard', 'Train with Captain Wren', 'Main story', PRACTICE.about, [['Where', PRACTICE.name], ['What you learn', 'What everything on the screen is, then walk, jump, pick up, talk, attack, block, a special, a short bout with Dex, and the double jump']], { no: '0.3', script: [...lines(PRACTICE.start_talk), ...Object.values(L).flatMap((l) => (Array.isArray(l) ? lines(l) : []))] });
  add(opening, 'open-birthday', 'A letter', 'Main story', 'It is your sixteenth birthday, and a pigeon has something for you.', [['Where', 'The long house'], ['What comes with it', 'Your adventurer\u2019s card']], { no: '0.4', gives: ['Adventurer\u2019s card'], script: [...lines(BIRTHDAY.dawn), ['*', 'The letter'], ...BIRTHDAY.letter.map((t) => ['General Thorne', t.replace('{me}', 'you')]), ...lines(BIRTHDAY.morning)] });
  const main = MAIN.map((k, i) => chapter({ no: `${i + 1}`, key: k, name: PARTS[i].name, isle: isle(k), about: PARTS[i].about })), ending = chapter({ no: `${MAIN.length + 1}`, name: 'The ending, for now', isle: isle(MAIN[0]), about: 'Back to the King, with the last seal.' }), tally = {};
  const steps = (ch, k, n) => {
    const q = WORLD[k].quest[n]; if (!text(q.goal)) return; const t = (tally[ch] = (tally[ch] ?? 0) + 1), p = play(k, n, q), at = text(q.at), who = at && person(at), told = Object.values(q.clues ?? {}).map((c) => c[0]).filter(Boolean);
    add(ch, `${k}-${n}`, q.goal, 'Main story', '', [['Island', isle(k)], ['Who', who || [...new Set(told)].join(', ')], ['Where', at && room(at)], ['What to find', (q.get ?? []).map((g) => { const w = spot(g); return `${TREASURES[g]?.[0] ?? cap(g)}${w.room && !/^Out in/.test(w.room) ? ` (${w.room[0].toLowerCase() === w.room[0] ? w.room : w.room.replace(/^(The|Behind|Under|Inside|Out)\b/, (t) => t.toLowerCase())})` : ''}`; }).join(', ')], ['Right order', q.levers?.join(', ')], ['If you ask', text(q.where)], ['Fight', p.fights.join(', ')], ['Your choice', p.choices.length < 5 ? p.choices.join(' / ') : 'A quiz'], ['You get', p.gives.join(', ')], ['Takes you to', isle(q.sail)], ['Note', k === MAIN[0] && n === 9 ? 'Skipped if the King already sent you on from the last island' : '']], { no: `${chapters[ch].no || ''}.${t}`, script: p.script });
  };
  WORLD[MAIN[0]].quest.forEach((q, n) => { if (HOME[n] === 0) steps(main[0], MAIN[0], n); });
  MAIN.slice(1).forEach((k, i) => { WORLD[MAIN[0]].quest.forEach((q, n) => { if (HOME[n] === i + 1) steps(main[i + 1], MAIN[0], n); }); WORLD[k].quest.forEach((q, n) => steps(main[i + 1], k, n)); });
  WORLD[MAIN[0]].quest.forEach((q, n) => { if (HOME[n] === 5) steps(ending, MAIN[0], n); });
  SMALL.forEach((k, i) => { const ch = chapter({ no: `S${i + 1}`, key: k, small: 1, name: isle(k), isle: isle(k), about: WORLD[k].about, opens: OPENS[k] }); WORLD[k].quest.forEach((q, n) => steps(ch, k, n)); });
  const all = chapter({ no: '+', name: 'All through the game', about: 'These start anywhere and run beside the story.' }), of = (k) => (k ? chapters.findIndex((c) => c.key === k) : all);
  for (const [k, S] of Object.entries(SIDE)) { const on = S.isle ?? (k === 'race' ? 'rootholm' : null); add(of(on), k, S.name, 'Side quests', S.about, [['Island', on ? isle(on) : 'All over'], ['Goal', S.goal], ['Finish with', S.give], ['Who', person(S.who)]]); }
  for (const [k, J] of Object.entries(JOBS)) add(of(J.isle), k, J.name, 'Jobs', J.about, [['Island', isle(J.isle)], ['Asked by', J.by], ['Kind of job', J.fetch ? `Find ${J.fetch.length} ${J.of}` : J.fight ? `A fight with ${J.fight.foes.map((f) => f[0]).join(', ')}` : `Carry it to ${person(J.to)}`], ['Pays', `${J.pay} coins, ${J.xp ?? 0} experience`], ['Only while', J.ok ? 'The island is still up' : '']], { script: lines(Array.isArray(J.talk) ? J.talk : []) });
  for (const [k, W] of Object.entries(WORLD)) for (const [f, F] of Object.entries(W.fights ?? {})) { const foes = (typeof F.foes === 'function' ? F.foes(save()) : F.foes ?? []).map((v) => v[0]); add(of(k), `fight-${k}-${f}`, F.brief || cap(f), 'Fights', '', [['Island', isle(k)], ['Against', foes.join(', ')], ['Pays', F.coins ? `${F.coins} coins, ${F.xp ?? 0} experience` : '']], { find: f, script: [...(Array.isArray(F.talk) ? lines(F.talk) : []), ...(Array.isArray(F.won) ? [['*', 'You win'], ...lines(F.won)] : [])] }); }
  const later = chapter({ no: '?', name: 'Not built yet', later: 1, about: 'Players hear about these. Nobody can play them.' }); PARTS.filter((p) => !p.isle).forEach((p, i) => add(later, `later-${i}`, p.name, 'Not built yet', p.about, [], { later: 1 }));

  // when things turn up: walk the story one step at a time, and see what has changed
  const walk = quests.filter((q) => /^\w+-\d+$/.test(q.id) && WORLD[q.id.split('-')[0]] && !chapters[q.ch].small), when = new Map(), s = save(), step = {}; for (const k of MAIN) step[k] = 0;
  const test = (f) => { try { return f(s); } catch { return false; } }, mark = (e) => { for (const [n, , ,] of NEWS.entries()) if (!when.has(NEWS[n]) && test(NEWS[n].when)) when.set(NEWS[n], e); for (const d of DIARY) if (!when.has(d) && test(d[0])) when.set(d, e); };
  s.step = { ...s.step, ...step }; mark(quests[2]); s.own.wheel = 1; mark(quests[2]); let last; for (const q of walk) { const [k, n] = q.id.split('-'), Q = WORLD[k].quest[n]; if (Q.sail) continue; if (Q.end) { const on = WORLD[MAIN[0]].quest.findIndex((v) => v.sail === k); if (k === 'lostisle') s.step[MAIN[0]] = 10; else if (on >= 0 && k !== 'sunspire') s.step[MAIN[0]] = Math.max(s.step[MAIN[0]], on + 1); s.step[k] = Math.max(s.step[k], +n); mark(last); continue; } last = q; s.step[k] = Math.max(s.step[k], +n + 1); if (k === 'lostisle' && +n === 4) s.got.kings = 1; if (k === 'rootholm' && +n === 5) s.got.put = 1; mark(q); }
  const SETS = [['page', "Wick's letters", 'letters', 'The toy box in the throne room'], ['scrap', 'The first page', 'lesson'], ['song', 'The Anchor Song', 'song'], ['leaf', 'The measuring book', 'book'], ['face', 'The painted face', 'face'], ['jour', 'The journal pages', null, 'Sena'], ['bonk', "Thud's drawings", 'bonk'], ['note', "Number Nine's notes", null, 'Mabel Coop']], letters = [], add2 = (o) => letters.push(o);
  for (const [pre, set, side, to] of SETS) for (let n = 1; TREASURES[pre + n]; n++) { const k = pre + n, T = TREASURES[k], w = spot(k), body = [LETTERS[k] ?? []].flat(9).filter((v) => typeof v === 'string'); add2({ id: k, name: `${set}, ${n}`, set, isle: w.isle, no: n, about: body.join('\n') || T[1], find: T[0], art: k, facts: [['Island', w.isle], ['Room', w.room && w.room + (w.up ? ', up high' : '')], ['In the set', `${n} of ${Object.keys(TREASURES).filter((v) => v.startsWith(pre) && /\d$/.test(v)).length}`], ['When', pre === 'jour' ? 'After the walls stop, on Everrise' : 'As soon as you can get there'], ['Side quest', SIDE[side]?.name], ['Take it to', to ?? person(SIDE[side]?.who)], ['In your bag', `${T[0]}. ${T[1]}`]] }); }
  add2({ id: 'reply', name: TREASURES.reply[0], set: "Wick's letters", isle: isle(MAIN[0]), no: 6, about: TREASURES.reply[1], find: TREASURES.reply[0], art: 'reply', facts: [['Island', isle(MAIN[0])], ['When', "When you've put all five letters by the toy box"]] });
  const back = (e) => { const q = when.get(e); return q ? { isle: q.facts.find(([k]) => k === 'Island')?.[1] ?? isle(MAIN[0]), when: `After ${q.no}, ${q.name}` } : null; };
  let n = 0; for (const e of NEWS) { const w = back(e), t = typeof e.text === 'function' ? e.text(s) : e.text; add2({ id: `news-${e.id}`, name: e.head, set: 'Newspapers', no: ++n, isle: w?.isle, about: [t, e.small ?? []].flat().filter(Boolean).join('\n'), find: e.head, facts: [['The paper', PAPERS[e.paper][0]], ['Comes out', w?.when ?? (e.id === 'home' ? 'When you buy a house' : 'On the side')]] }); }
  const ON = { carried: 'The first time you fall and somebody carries you home', song: 'When you finish the Anchor Song', book: 'When you finish the measuring book', bonk: "When you finish Thud's drawings", face: 'When you finish the painted face', lesson: 'When you finish the first page', whistle: 'When you finish Pigeon Rock', tags: 'When you catch your first heart' }; n = 0;
  for (const e of DIARY) { const w = back(e), on = Object.entries(ON).find(([k]) => String(e[0]).includes(k))?.[1]; add2({ id: `diary-${n}`, name: e[1], set: 'Dear Nobody (your diary)', no: ++n, isle: on ? undefined : w?.isle, about: e[2], find: e[1], facts: [['Written', on ?? w?.when ?? 'On the side']] }); }
  n = 0; for (const t of TAGS) add2({ id: `tag-${n}`, name: `Heart tag, ${++n}`, set: 'Tags on the hearts', no: n, about: t, find: t, facts: [['When', 'On a heart that falls out of the sky, one after another'], ['Side quest', SIDE.tags?.name]] });
  return { chapters, quests, letters };
}
