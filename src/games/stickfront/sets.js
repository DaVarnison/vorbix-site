// Gear made for one class, and for one way of being it. None of it is sold: it's what chests, jobs, fights and hidden places give you, and only ever for the class you picked.
// Two lists go into wares.js (FITS and ARMS), one into BITS, and SPEC and REMARKS have a line for each outfit.
const HOW = { seer: 'Seers find it', reaver: 'Reavers find it', lampbearer: 'Lampbearers find it' };
/** Everything for one limb of the tree: an outfit with its own hat, the hat by itself, a chest piece and a weapon. */
const S = (cls, line, where, fit, hat, chest, arm) => ({ cls, line, how: `${HOW[cls]}. ${where}`, fit, hat, chest, arm });
export const SETS = [
  S('seer', 'elementalist', 'In chests, and after fights',
    ['weathers', 'Four weathers', 'It rains in the left pocket', { wear: 'robe', top: '#3a6f8f', trim: '#ff8a3c', legs: '#4a3f52', boots: '#3a2a2a', belt: '#8a5a34', pat: 'bars', patCol: '#7fc4de', cape: '#2c5470', hat: 'storm', hatCol: '#3a6f8f' }, { force: 5, strength: 2, speed: 5 }, ['Is it going to do that indoors?', 'One of your sleeves is snowing.']],
    ['stormhat', 'Bad weather hat', 'It thunders when you are cross', { strength: 3 }, { hat: 'storm', hatCol: '#3a6f8f' }],
    ['forecast', 'Patchwork forecast', 'Sunny at the front, with showers later', { force: 4, nimble: 6 }, { wear: 'tunic', top: '#5f9fb8', trim: '#ff8a3c', belt: '#6b432a', pat: 'patch', patCol: '#e8b23a' }, 'Light'],
    ['vane', 'staff', 'Weathervane', 'The barn has no idea which way the wind blows now.', 15, .46, 9, ['chill', .35, 1.4], 'staff', { gem: '#ffb45a', wood: '#5a4a3a', head: 'vane' }]),
  S('seer', 'dark', 'In chests, and in places with the lights off',
    ['sexton', 'Night gardener', 'You plant them. They come up', { wear: 'coat', top: '#2f2a3a', trim: '#9dff8a', legs: '#231c2c', boots: '#4a3a2a', belt: '#5a4632', pat: 'mud', patCol: '#4f4238', cape: '#231c2c', hat: 'ramskull', hatCol: '#2f2a3a' }, { force: 4, hp: 5, rest: 2 }, ['Did that hat just look at me?', 'You smell of digging.']],
    ['ramskull', 'Somebody’s ram', 'He was called Gerald, and he was very good at it', { hp: 7 }, { hat: 'ramskull', hatCol: '#2f2a3a' }],
    ['ribs', 'Second ribcage', 'You cannot have too many', { def: 8, force: 3 }, { wear: 'vest', top: '#2f2a3a', trim: '#e6dcc0', belt: '#4a3a2a', pat: 'lines', patCol: '#e6dcc0' }, 'Padded'],
    ['headstone', 'staff', 'Small headstone', 'It says BACK SOON.', 19, .58, 8, ['drain', .8, 2], 'staff', { gem: '#9dff8a', wood: '#3a3046', head: 'stone' }]),
  S('seer', 'astromancer', 'In chests, and up high',
    ['uplate', 'Up late', 'You have seen every star. Some of them waved', { wear: 'robe', top: '#2b2f66', trim: '#ffd84a', legs: '#23263a', boots: '#23263a', belt: '#c9a4ff', pat: 'stars', patCol: '#ffe89a', collar: '#4a4f96', hat: 'orbit', hatCol: '#c9a4ff' }, { force: 6, luck: 6, nimble: 5 }, ['Something is going round your head. No, leave it, it is pretty.', 'Have you been to bed?']],
    ['orbit', 'Own orbit', 'Duck in doorways. They do not', { force: 4 }, { hat: 'orbit', hatCol: '#c9a4ff' }],
    ['nightbit', 'Bit of night', 'Cut off the end, where nobody would miss it', { nimble: 8, force: 3 }, { wear: 'coat', top: '#23264f', trim: '#c9a4ff', belt: '#4a4f96', pat: 'stars', patCol: '#fff6df' }, 'Light'],
    ['fallenstar', 'staff', 'Fallen star', 'It would like to go back up. It pulls a bit.', 13, .4, 11, ['shock', .3, .5], 'staff', { gem: '#ffe27a', wood: '#4a4f86', head: 'star' }]),
  S('reaver', 'weapons', 'In chests, and after fights',
    ['everybelt', 'Every belt', 'One for each weapon. Two are for show', { wear: 'plate', top: '#7a3038', trim: '#e8b23a', legs: '#3b3142', boots: '#3a2420', belt: '#e8b23a', pat: 'sash', patCol: '#4a1f28', pads: '#c3cedc', hat: 'crest', hatCol: '#c3cedc' }, { stamina: 5, strength: 3, def: 6 }, ['How do you sit down?', 'Which one of those holds your trousers up?']],
    ['crest', 'Parade crest', 'It has never lost a parade', { strength: 3 }, { hat: 'crest', hatCol: '#c3cedc' }],
    ['practice', 'Practice plate', 'All of the dents are on the front', { def: 12, stamina: 3 }, { wear: 'plate', top: '#8a93a5', trim: '#b8434f', sleeve: '#c3cedc', belt: '#5a3b2a', pads: '#8a93a5' }, 'Plated'],
    ['goodone', 'blade', 'The good one', 'The smith cried when it left.', 21, .42, 4, ['crit', .12, 2], 'sword', { size: 1.1, blade: '#f0f4fa', guard: '#b8434f', shape: 'wide' }]),
  S('reaver', 'beast', 'In chests, and on jobs',
    ['packleader', 'Leader of the pack', 'It is mostly hair by now. Yours, and theirs', { wear: 'tunic', top: '#7a5a3a', trim: '#e9ddc2', legs: '#4a3a2c', boots: '#3a2a20', belt: '#3a2a20', fur: '#b8926a', pat: 'shag', patCol: '#8f6c48', hat: 'ears', hatCol: '#7a5a3a' }, { hp: 8, stamina: 4, speed: 5 }, ['Good dog! ...Sorry. I do that.', 'Sit. Ha! You nearly did.']],
    ['ears', 'Ears', 'They go up when somebody opens a cupboard', { stamina: 4 }, { hat: 'ears', hatCol: '#7a5a3a' }],
    ['bitten', 'Bitten jacket', 'Lovingly', { hp: 6, grip: 24 }, { wear: 'vest', top: '#e0c896', trim: '#5a3b2a', belt: '#3a2a20', fur: '#b8926a', pat: 'patch', patCol: '#a9743f' }, 'Padded'],
    ['goodstick', 'blade', 'The good stick', 'Every dog you meet wants to talk to you about it.', 20, .46, 6, ['push', 1, 210], 'spear', { head: 'stick' }]),
  S('reaver', 'wraith', 'In chests, and behind things',
    ['nobodyin', 'Nobody in particular', 'You have to try quite hard to look at it', { wear: 'coat', top: '#4a4658', trim: '#8fa0b8', legs: '#2b2835', boots: '#231f2c', belt: '#2b2835', cape: '#35313f', scarf: '#35313f', hat: 'shade', hatCol: '#3d3a49' }, { nimble: 10, luck: 8, speed: 5 }, ['Oh! How long have you been there?', 'I was sure I was on my own.']],
    ['noface', 'No face', 'People remember a hood, and then nothing', { nimble: 8 }, { hat: 'shade', hatCol: '#3d3a49' }],
    ['quiet', 'Quiet jacket', 'They took the buttons off, so they could not click', { luck: 7, speed: 7 }, { wear: 'tunic', top: '#3d3a49', trim: '#6b6880', sleeve: '#2b2835', belt: '#231f2c', pat: 'net', patCol: '#55516a' }, 'Light'],
    ['opener', 'blade', 'Letter opener', 'It was sharpened by somebody who got a very bad letter.', 11, .23, 3, ['poison', .3, 5], 'sword', { size: .8, blade: '#cfe6c4', guard: '#4a4658', shape: 'curve' }, 'quick']),
  S('lampbearer', 'wardkeeper', 'In chests, and after fights',
    ['litinside', 'Lit from inside', 'There is a door in the chest, for trimming the wick', { wear: 'plate', top: '#c98f3a', trim: '#fff0b8', legs: '#4a3f52', boots: '#5a3b2a', belt: '#6b432a', pads: '#e8b23a', badge: 1, cape: '#8a3f30', hat: 'wick', hatCol: '#e8b23a' }, { def: 10, force: 4, grip: 20 }, ['Would you mind standing by my step? I have dropped a key.', 'The moths like you.']],
    ['wickhelm', 'Wick helmet', 'Do not lean back', { def: 8 }, { hat: 'wick', hatCol: '#e8b23a' }],
    ['lanternplate', 'Lantern plate', 'It is warm, and you can read by yourself', { def: 10, force: 3 }, { wear: 'plate', top: '#e0b04a', trim: '#7a4a2c', sleeve: '#fff0b8', belt: '#6b432a', badge: 1 }, 'Plated'],
    ['watchlight', 'hammer', 'Night watch lantern', 'Twelve o’clock, and all is not well.', 25, .56, 4, ['burn', .5, 3], 'hammer', { metal: '#3f4658', band: '#ffd84a', head: 'lantern' }]),
  S('lampbearer', 'mender', 'In chests, and on jobs',
    ['cleanhands', 'Clean hands', 'For the first ten minutes, anyway', { wear: 'apron', top: '#fbf6ea', trim: '#6fb5a8', legs: '#7a8a96', boots: '#6b4a34', belt: '#6fb5a8', collar: '#fff', sleeve: '#cfe6df', hat: 'kerchief', hatCol: '#fffaf0' }, { heal: 16, hp: 5, rest: 2 }, ['It hurts when I do this. ...Stop doing it? That is the same as the last one said.', 'Could you look at my goat?']],
    ['kerchief', 'Mending veil', 'It has been folded by somebody who means it', { heal: 16 }, { hat: 'kerchief', hatCol: '#fffaf0' }],
    ['bandages', 'Bandage jacket', 'If you get hurt, just stand there', { heal: 14, hp: 4 }, { wear: 'tunic', top: '#f6efdf', trim: '#6fb5a8', belt: '#6fb5a8', pat: 'stripe', patCol: '#d8cdb4' }, 'Padded'],
    ['teapot', 'bell', 'Hot teapot', 'There is very little it cannot help with.', 14, .42, 8, ['mend', .3, 2], 'holy', { head: 'teapot' }]),
  S('lampbearer', 'sunslinger', 'In chests, and up high',
    ['highnoon', 'High noon', 'The shadow is included', { wear: 'coat', top: '#c9683a', trim: '#ffe27a', legs: '#5a4632', boots: '#4a2f20', belt: '#4a2f20', scarf: '#ffd84a', badge: 1, pat: 'sash', patCol: '#8a3f28', hat: 'noonbrim', hatCol: '#d9a05a' }, { force: 5, luck: 6, speed: 5 }, ['Is it twelve already?', 'This street is big enough for both of us. I measured it.']],
    ['noonbrim', 'Noon brim', 'There is always a bit of shade, and it is always yours', { luck: 7 }, { hat: 'noonbrim', hatCol: '#d9a05a' }],
    ['sunburnt', 'Sunburnt vest', 'It was white when they made it', { luck: 6, force: 3 }, { wear: 'vest', top: '#ffe8b0', trim: '#c9683a', sleeve: '#fff6df', belt: '#4a2f20', pat: 'dots', patCol: '#f0a04a' }, 'Light'],
    ['readingglass', 'bell', 'Reading glass', 'Ants have complained.', 20, .58, 10, ['burn', .7, 3], 'holy', { head: 'glass' }]),
];
/** Every piece of it: [what it's called in the save, the set it's from]. */
export const MADE = Object.fromEntries(SETS.flatMap((q) => [q.fit, q.hat, q.chest, q.arm].map(([k]) => [k, q])));
/** How often something you've opened, won or been paid for has a piece of gear in it. */
export const GEAR_ODDS = { chest: .34, deep: 1, job: .25, fight: .12, hard: .2, boss: .7, bird: .05 };
/** What keeps each class going. It's what they find in chests, and after a fight. */
export const RATION = { seer: ['stone'], reaver: ['stamina'], lampbearer: ['stone', 'health'] };
export const RATION_ODDS = { chest: .5, deep: .6, job: 0, fight: .15, hard: .25, boss: .5, bird: 0 };
/** A piece you haven't got, for the class you are. The way you lean counts three times: limb is that limb's key. */
export function gearFor(s, where, limb, dice = Math.random) {
  if (!s.cls || dice() >= (GEAR_ODDS[where] ?? 0)) return null; const pool = []; for (const q of SETS) if (q.cls === s.cls) for (const [[k], l] of [[q.fit, s.fits], [q.hat, s.hats], [q.chest, s.hats], [q.arm, s.arms]]) if (!l?.includes(k)) for (let i = 0; i < (q.line === limb ? 3 : 1); i++) pool.push(k); return pool.length ? pool[Math.floor(dice() * pool.length) % pool.length] : null;
}
export const rationFor = (s, where, dice = Math.random) => { const l = RATION[s.cls]; return l && dice() < (RATION_ODDS[where] ?? 0) ? l[Math.floor(dice() * l.length) % l.length] : null; };
/** The hidden weapons were left for somebody. If it isn't one you can use, there's another one there instead, which is. */
const INSTEAD = { lostbell: { seer: 'vane', reaver: 'opener' }, icicle: { seer: 'fallenstar', lampbearer: 'readingglass' }, anchor: { seer: 'headstone', reaver: 'goodone' }, jar: { reaver: 'goodstick', lampbearer: 'teapot' } };
export const leftFor = (k, cls) => INSTEAD[k]?.[cls] ?? k;
