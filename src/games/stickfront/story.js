// Story mode. Edit freely: each mission is a map, two teams, a goal, and what people say.
// Lines are [speaker, text]; an empty speaker is the narrator.
//
// What it's about: everyone you fight has a name and a life (LIVES below). The game
// remembers who you beat and who you left standing, and the ending reads them back.

export const TITLE = 'The Line';
export const INTRO = [
  ['', 'Two towns face each other across the river Sill. Highbank. Lowbank.'],
  ['', 'There used to be a bridge. Eleven years ago it burned, and each town said the other one lit the match.'],
  ['', 'Nobody has crossed since, except to fight.'],
];

/** Who is who. side is the colour they wear. */
export const CAST = {
  Ash:    { side: 'vanguard', about: 'Signed up this morning' },
  Dex:    { side: 'vanguard', about: 'Seven years on the line' },
  Moss:   { side: 'vanguard', about: 'Quiet. Counts everything' },
  Bea:    { side: 'vanguard', about: 'Used to teach' },
  Pip:    { side: 'vanguard', about: "Ash's little sister" },
  Thorne: { side: 'vanguard', about: 'Captain of Highbank' },
  Juno:   { side: 'ember',    about: 'Lowbank medic' },
  Rook:   { side: 'ember',    about: 'Captain of Lowbank' },
  Quill:  { side: 'sunforge', about: 'Sells things' },
};

/** Everyone who can stand in your way, and who they are when they're not. */
export const LIVES = {
  Bram: 'baked the bread for Lowbank school', Odell: 'was teaching his dog to shake hands',
  Sable: 'had never seen the sea, and planned to', Finch: 'whistled the same tune all day', Tully: 'was saving up for a boat',
  Corin: 'wrote to his sister every Sunday', Wade: 'could fix any clock', Hettie: 'grew the biggest pumpkins on the river',
  Rusk: 'sang in the choir, badly', Ivo: 'had a daughter starting school', Marl: 'was afraid of the dark, and told no one',
  Orrin: 'painted signs for every shop in town', Lena: 'ran the ferry before the war', Toby: 'lied about his age to join', Gus: 'made everyone soup',
  Vance: 'lost his farm to both sides', Kit: 'never picked a side at all', Sorrel: 'was only hungry',
  Holt: 'took the job for the pay', Perrin: 'sent the money home', Dov: 'did not know what was in the crates', Nell: 'was going to quit on Friday',
  Tamsin: 'was ten when the bridge burned', Elric: 'kept a list of everyone he missed', Wynn: 'learned to swim in this river', Rook: 'built that bridge, once',
};

const names = (list) => list.map((n) => (Array.isArray(n) ? { name: n[0], x: n[1], hp: n[2] } : { name: n }));

export const MISSIONS = [
  {
    id: 'first-day', title: 'First Day', map: 'hollow', level: 'easy', music: 'battle',
    goal: null, brief: 'Beat both Lowbank scouts.',
    us: names([['Ash', 340], ['Dex', 220]]), them: names([['Bram', 1130, 65], ['Odell', 1290, 65]]),
    before: [
      ['Dex', "You're the new one? Ash, right? Stand behind something. That's lesson one."],
      ['Ash', "What's lesson two?"],
      ['Dex', "Nobody's lived long enough to write it. Kidding. Mostly."],
      ['Dex', 'You walk, you aim, you shoot once. Then they get a go. Funny sort of war, very polite.'],
      ['Ash', 'My mum kept the toll on that bridge. I want whoever burned it.'],
      ['Dex', "Yeah. Everybody here's got a sentence like that."],
    ],
    after: [
      ['Dex', 'Not bad. How do you feel?'],
      ['Ash', 'Like I should feel better.'],
      ['', "One of them had flour on his sleeves. You don't mention it."],
    ],
  },
  {
    id: 'the-well', title: 'The Well', map: 'canyon', level: 'easy', music: 'battle2',
    goal: { type: 'survive', rounds: 6 }, brief: 'Hold out for 6 rounds. You don\'t have to beat them.',
    us: names([['Ash', 220], ['Dex', 90], ['Moss', 350]]), them: names([['Sable', 1380, 85], ['Finch', 1250, 85], ['Tully', 1510, 85]]),
    before: [
      ['Thorne', 'This well is ours. Hold it until sundown.'],
      ['Moss', "There's water in it for both towns. I measured."],
      ['Thorne', "I didn't ask what was in it."],
      ['Dex', 'You heard the captain. We only need to last. Nobody needs to be a hero.'],
    ],
    after: [
      ['Moss', 'Forty-one shots today. I counted.'],
      ['Ash', 'Did anyone get a drink?'],
      ['Moss', 'No.'],
    ],
  },
  {
    id: 'the-letter', title: 'The Letter', map: 'frost', level: 'easy', music: 'battle',
    goal: null, brief: 'Take the pass. Mind the ice: a hit sends you sliding.',
    us: names([['Ash', 300], ['Dex', 110], ['Moss', 430]]), them: names([['Corin', 1300, 90], ['Wade', 1490, 90], ['Hettie', 1170, 90]]),
    before: [
      ['Dex', 'Cold enough for you?'],
      ['Ash', "Why do we want this place? There's nothing here."],
      ['Dex', "They want it. So we want it. That's most of strategy."],
    ],
    after: [
      ['', 'There is a letter lying in the snow, half written.'],
      ['', '"Dear Annie. It\'s Sunday so here I am. Tell Mum I\'m warm enough, even though I\'m not."'],
      ['', '"They say Highbank burned the bridge because they hate us. I saw one through the scope today. He was blowing on his hands, same as me."'],
      ['Ash', "...We're the ones who burned it? That's what they think?"],
      ['Dex', "Course it is. Put it down, Ash. Don't read those. I stopped reading those."],
    ],
  },
  {
    id: 'pip', title: 'Pip', map: 'hollow', level: 'easy', music: 'battle2',
    goal: { type: 'reach', x: 1300, who: 'Pip' }, hero: 'Pip', brief: 'Get Pip to the marker on the far side. If Pip falls, it\'s over.',
    us: names([['Pip', 330, 170], ['Ash', 250]]), them: names([['Rusk', 1120, 60], ['Ivo', 1400, 60], ['Marl', 1510, 60]]),
    before: [
      ['Pip', 'Ash! I joined up!'],
      ['Ash', "You're supposed to be at home. You're supposed to be at SCHOOL."],
      ['Pip', 'Thorne says I run fast, so I carry messages. This one goes to the far post.'],
      ['Ash', 'Through THEM?'],
      ['Pip', "They're tired and they aim like it. You don't have to beat them. Just get me across."],
    ],
    after: [
      ['Pip', 'I did it! Did you see?'],
      ['Ash', 'I saw. What did the message say?'],
      ['Pip', 'I looked. It said "Send more."'],
      ['Ash', 'More what?'],
      ['Pip', 'Just "more".'],
    ],
  },
  {
    id: 'red-canyon', title: 'Red Canyon', map: 'canyon', level: 'normal', music: 'battle',
    goal: null, brief: 'Win the canyon.',
    us: names([['Ash', 220], ['Dex', 90], ['Moss', 350], ['Bea', 530]]), them: names([['Orrin', 1380, 90], ['Lena', 1510, 90], ['Toby', 1250, 90], ['Gus', 1070, 90]]),
    before: [
      ['Thorne', 'This is the big one. Win here and it ends.'],
      ['Bea', 'He said that last year. I remember because I wrote it on the board.'],
      ['Dex', "Ash. If it goes wrong today, take Pip and go home. Don't be loyal to a river."],
      ['Ash', "It won't go wrong."],
    ],
    after: [
      ['', 'You won. It took all day.'],
      ['', 'On the way back a cliff gave out. Dex pushed three people clear of it.'],
      ['', 'He never worked out who the fourth one should have been.'],
      ['Thorne', "A great victory. We've gained two hundred steps."],
      ['Ash', 'How many steps is Dex?'],
      ['', 'Nobody answers. That night you walk away from the line, toward the river.'],
    ],
  },
  {
    id: 'high-water', title: 'High Water', map: 'frost', level: 'normal', music: 'battle2', flood: 7, side: 'tide',
    goal: { type: 'survive', rounds: 6 }, hero: 'Ash', brief: 'The river is rising. Stay out of it, and last 6 rounds.',
    us: names([['Ash', 300, 130], ['Juno', 230, 120]]), them: names([['Vance', 1300, 80], ['Kit', 1170, 80], ['Sorrel', 1490, 80]]),
    before: [
      ['Juno', "Don't shoot. I'm a medic. Also you're bleeding on my boots."],
      ['Ash', "You're Lowbank."],
      ['Juno', "And you're in my light. Hold still."],
      ['Juno', 'Scavengers behind us, the river coming up in front. Argue later?'],
      ['Ash', '...Later.'],
    ],
    after: [
      ['Juno', "My dad was the watchman, the night the bridge went. He saw it."],
      ['Ash', 'Saw who?'],
      ['Juno', 'Nobody. It was lightning. A dry summer, an old bridge, and one storm.'],
      ['Ash', "That's not... then why..."],
      ['Juno', "He told both mayors. They'd already given their speeches."],
    ],
  },
  {
    id: 'both-sides', title: 'The Man Who Sells to Both', map: 'neon', level: 'easy', music: 'battle', side: 'sunforge',
    goal: { type: 'reach', x: 1340, who: 'Ash' }, hero: 'Ash', brief: 'Get Ash to the ledger on the far roof. Fighting is up to you.',
    us: names([['Ash', 270, 180], ['Juno', 100, 120]]), them: names([['Holt', 1000, 80], ['Perrin', 1170, 80], ['Dov', 1360, 80], ['Nell', 1500, 80]]),
    before: [
      ['Moss', 'I counted the crates, Ash. Ours and theirs. Same stamp. Same handwriting.'],
      ['Juno', 'So somebody in this city sells to both of us.'],
      ['Quill', 'Somebody has to! Supply, demand. I never fired a shot.'],
      ['Ash', "I want your ledger."],
      ['Quill', "It's on the far roof. You'll have to get past my staff. Do buy something on the way."],
    ],
    after: [
      ['', 'Eleven years of orders. Highbank on the left page, Lowbank on the right. They match to the penny.'],
      ['', 'Pinned in the back is the watchman\'s report. "Cause of fire: lightning." Signed by both mayors, and sent to Quill for safe keeping.'],
      ['Juno', "They're lining up at the bridge tomorrow. Everyone, both sides."],
      ['Moss', "They won't read it. People don't read, when they're aiming."],
      ['Ash', 'Then somebody has to walk out there and hold it up.'],
    ],
  },
  {
    id: 'the-bridge', title: 'The Bridge', map: 'bridge', level: 'easy', music: 'bridge', flood: 999, crates: false,
    goal: { type: 'peace', x: 800, who: 'Ash' }, hero: 'Ash', brief: 'Walk Ash to the middle of the bridge.', finale: true,
    us: names([['Ash', 120, 200]]), them: names([['Tamsin', 1290], ['Elric', 1370], ['Wynn', 1450], ['Rook', 1530]]),
    before: [
      ['', 'Morning. Both towns stand at the edges of what used to be a bridge.'],
      ['Thorne', 'Ash! Get back in line!'],
      ['Rook', 'One of theirs is walking out. Ready...'],
      ['Juno', "They're scared, Ash. They'll fire close. They'll want you to fire back."],
      ['', 'You still have your rifle. Nobody will stop you using it.'],
    ],
    broken: [
      ['', 'You fired.'],
      ['', 'Then they did. Then everyone did.'],
      ['', 'Years later there is still no bridge. People on both banks tell a story about the day it nearly ended, and who shot first.'],
      ['', 'You can try again. They never could.'],
    ],
    after: [
      ['', 'You stand in the middle, holding up a piece of paper with one word on it that matters.'],
      ['Rook', '"Lightning."'],
      ['Rook', 'I built this bridge. I always said I built it too well to burn on its own. I suppose I needed that to be true.'],
      ['Thorne', '...What do we do now?'],
      ['Pip', "Well, it's only a gap. How many planks is it, Moss?"],
      ['Moss', 'Three hundred and twelve.'],
      ['', 'Rook goes to fetch a hammer. After a while, so does everybody else.'],
    ],
  },
];

/** The closing words, which depend on how you played. */
export function ending(fell, home) {
  if (!fell.length) return 'You reached the end without taking anyone out of the world. Every one of them is on the bridge today, arguing about nails.';
  if (fell.length <= 8) return `${fell.length} ${fell.length === 1 ? 'person' : 'people'} did not live to see it built. ${home.length} did, because at some point you chose to walk past them.`;
  return 'The bridge took a year. They carved these names into the rail, from one bank to the other, so that nobody could cross without reading them.';
}
