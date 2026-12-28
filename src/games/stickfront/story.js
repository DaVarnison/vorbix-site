// Story mode. Edit freely: each mission is a map, two teams, a goal, and scenes before and after.
//
// A scene is { at, sky, cast, lines }:
//   at    home, muster, court, dock, camp, well, snow, ledge, city, chain, or sky (the whole world)
//   sky   day, dawn, frost, ember, night, gloom
//   cast  { Name: [x, z, pose] }  x runs -7 (left) to 7 (right); z 2 is near you, -2 is further away
//   lines [speaker, text, { go: { Name: [x, z] }, pose: { Name: pose }, cam, fx }]
//         An empty speaker is the narrator. cam: a name, wide, high, sea or edge. fx: quake, bolt, break, mend.
//   poses idle talk kneel sit cheer point sad wave hold lie fall
//
// What it's about: skystone is what holds the islands up, and it is also what both sides fire
// at each other. The war is sinking them. And everyone you fight has a name and a life (LIVES
// below): the game remembers who you beat and who you walked past, and the ending says so.

export const TITLE = 'The Broken Chain';

/** Who is who. side is the nation they come from. */
export const CAST = {
  Ash:    { side: 'vanguard', about: 'From Mirrormere, one lake, one bridge', hat: 'none' },
  Dex:    { side: 'vanguard', about: 'Seven years in the war', hat: 'helm' },
  Moss:   { side: 'vanguard', about: 'Royal surveyor. Counts everything', hat: 'hood' },
  Bea:    { side: 'vanguard', about: 'Used to teach', hat: 'cap' },
  Pip:    { side: 'vanguard', about: "Ash's little sister", hat: 'none', small: true },
  Osric:  { side: 'vanguard', about: 'King of Aurel', hat: 'crown', cape: true },
  Thorne: { side: 'vanguard', about: "The king's general", hat: 'plume', cape: true },
  Juno:   { side: 'tide',     about: 'Veyran healer', hat: 'hood' },
  Rook:   { side: 'tide',     about: 'First Speaker of Veyra', hat: 'plume', cape: true },
  Quill:  { side: 'sunforge', about: 'Skystone merchant of Solhaven', hat: 'cap' },
};

/** Everyone who can stand in your way, and who they are when they're not. */
export const LIVES = {
  Skeg: 'came for the stone because his own island had none left', Mott: 'kept bees, before the smoke',
  Bram: 'baked the bread for a whole terrace', Odell: 'was teaching his dog to shake hands',
  Sable: 'had never seen the ground, and planned to', Finch: 'whistled the same tune all day', Tully: 'was saving up for an airship',
  Corin: 'wrote to his sister every Sunday', Wade: 'could fix any clock', Hettie: 'grew the biggest pumpkins in Veyra',
  Rusk: 'sang in the choir, badly', Ivo: 'had a daughter starting school', Marl: 'was afraid of heights, and told no one',
  Orrin: 'painted the sails of every mill in town', Lena: 'flew the ferry before the war', Toby: 'lied about his age to join', Gus: 'made everyone soup',
  Vance: 'lost his farm when his island went under', Kit: 'never picked a side at all', Sorrel: 'was only hungry',
  Holt: 'took the job for the pay', Perrin: 'sent the money home', Dov: 'did not know what was in the crates', Nell: 'was going to quit on Friday',
  Tamsin: 'was ten when the Chain fell', Elric: 'kept a list of everyone he missed', Wynn: 'learned to walk on that bridge', Rook: 'helped forge the Chain, once',
};

export const INTRO = [
  { at: 'sky', sink: 0, lines: [
    ['', 'Above the last mountain there is only cloud, and the people who live on top of it.'],
    ['', 'The Kingdom of Aurel: castles, meadows, and a very old crown.', { cam: 'vanguard' }],
    ['', 'And across the cloud sea, the free nation of Veyra: white terraces, windmills, and no crown at all.', { cam: 'tide' }],
  ] },
  { at: 'chain', sky: 'dawn', chain: 'whole', cast: { a: [-9, .3, 'idle', { nation: 'vanguard', hat: 'cap' }], b: [9, .5, 'idle', { nation: 'tide', hat: 'none' }] }, lines: [
    ['', 'For three hundred years the Chain joined them. You could carry a loaf across, and it would still be warm.', { go: { a: [-1, .3], b: [1.1, .4] } }],
    ['', 'Then, one night, eleven years ago...', { pose: { a: 'wave', b: 'wave' } }],
  ] },
  { at: 'chain', sky: 'gloom', chain: 'whole', cast: { a: [-10, .4, 'idle', { nation: 'vanguard' }], b: [10, .4, 'idle', { nation: 'tide' }] }, lines: [
    ['', '...it fell.', { fx: 'break', cam: 'high' }],
    ['', 'Aurel said Veyra cut it. Veyra said Aurel did. By morning both had an army.', { pose: { a: 'point', b: 'point' }, cam: 'high' }],
  ] },
  { at: 'sky', sink: 2.6, lines: [
    ['', 'They have been at war ever since. And lately, though nobody at court will say it, the islands have begun to sink.', { cam: 'low' }],
  ] },
];

const names = (list) => list.map((n) => (Array.isArray(n) ? { name: n[0], x: n[1], hp: n[2] } : { name: n }));
const veyran = { nation: 'tide' }, aurel = { nation: 'vanguard' };

/** Where Ash picks a class. `ready` is what Dex says to each choice. */
export const CHOICE = {
  scene: { at: 'muster', sky: 'gloom', cast: { Ash: [0, .5], Dex: [3.4, .1] }, lines: [['Dex', '']] },
  ready: {
    ranger: "Longbolt. The patient sort, then. Breathe out, and fire.", runner: "Quick feet. Good. Get close, get loud, get out.",
    storm: 'Storm bombs. Throw them AT somebody. Not near me.', breaker: "The big one? You can lift that? ...Huh. All right.", mage: 'It lit up when you touched it. It has never done that for me. ...Mind the eyebrows.',
  },
};

// `prologue` is the chapter before chapter 1. `choose` opens the weapon rack after its first scenes.
export const MISSIONS = [
  {
    id: 'mirrormere', title: 'Mirrormere', map: 'lake', level: 'easy', music: 'battle', side: 'ember', prologue: true, choose: true, crates: false,
    goal: null, brief: 'Drive off both raiders before they reach the anchor stone.',
    tips: ['Walk with A and D. Jump with Space, and hold it to go higher.', 'Aim with the mouse and click to fire. You get one shot each turn.', 'Pick another weapon with 1 to 5. Bombs and rockets: hold the click for power.'],
    touchTips: ['Walk with the arrows. Hold Jump to go higher.', 'Drag on the battlefield to aim, then press Fire. One shot each turn.', 'Try another weapon. For bombs and rockets, hold Fire for power.'],
    us: names([['Ash', 480], ['Dex', 110]]), them: names([['Skeg', 960, 50], ['Mott', 1110, 50]]),
    before: [{ at: 'home', sky: 'day', cast: { Pip: [2.2, -1.6, 'point'], Ash: [-7, .6] }, lines: [
      ['', 'Mirrormere. One lake, one bridge, forty-one people, and a goat nobody owns.', { go: { Ash: [-1, .3] }, cam: 'high' }],
      ['Pip', "Ash! The lake's gone down again. I marked it on the post. That's a whole hand since spring!"],
      ['Ash', 'Lakes do that.', { pose: { Pip: 'idle' } }],
      ['Pip', 'Not just on one side.'],
      ['', 'The whole island drops. Not far. Far enough to leave your stomach behind.', { fx: 'quake', cam: 'high', pose: { Pip: 'kneel' } }],
      ['Ash', 'Get away from the edge. Pip! To me!', { go: { Pip: [.6, .7] }, pose: { Pip: 'idle' } }],
    ] }, { at: 'muster', sky: 'gloom', cast: { Thorne: [9, .2], Dex: [10.6, .8], Ash: [-1.4, .5], Pip: [-2.9, .9], g1: [12, -.2, 'idle', { nation: 'vanguard', weapon: 'rifle' }] }, lines: [
      ['', 'By noon there is a warship over the lake.', { go: { Thorne: [2.2, .2], Dex: [4, .7], g1: [5.6, -.3] }, cam: 'high' }],
      ['Thorne', 'This island is coming down. A month, my surveyors say. The Crown has stone that could hold it up.'],
      ['Ash', 'Then give it to us.'],
      ['Thorne', 'The Crown holds up the islands that hold up the Crown. One fighter from every house. Yours has you.', { pose: { Thorne: 'point' } }],
      ['Pip', 'It has me too!', { pose: { Pip: 'cheer', Thorne: 'idle' } }],
      ['Ash', 'It does NOT. ...And if I say no?', { pose: { Pip: 'sad' } }],
      ['Thorne', 'Then enjoy the view while you have one.'],
      ['Dex', "Sorry, kid. It's how they got me, too."],
      ['', 'Then somebody rings the ferry bell, and does not stop.', { fx: 'quake', cam: 'sea' }],
      ['Dex', "Cindral raiders! They're after the anchor stone. If that goes, you haven't got a month. You've got tonight.", { pose: { Dex: 'point' } }],
      ['Dex', "There's the rack. Take whatever feels right. Be quick about it.", { pose: { Dex: 'idle' }, go: { Ash: [-.4, .2] } }],
    ] }],
    after: { at: 'muster', sky: 'dawn', cast: { Ash: [-1, .5], Dex: [1.5, .3, 'sit'], Pip: [-8, .9, 'idle', { run: true }], Thorne: [7.6, -.2] }, lines: [
      ['Dex', "They're gone, and the stone's still in. Not bad for somebody who said no."],
      ['Ash', 'So it holds. The island holds.'],
      ['Dex', "It holds while the Crown sends stone. And the Crown sends stone while you're in the line. That's the trick of it."],
      ['Pip', 'Take this. So I can spot you from here.', { go: { Pip: [-2.4, .8] }, pose: { Pip: 'point' } }],
      ['', 'It is a headband. She has sewn it badly, and in a hurry.', { cam: 'Ash', pose: { Pip: 'sad' } }],
      ['Ash', "Keep marking the post, Pip. I'll be back before it's down another hand."],
      ['', 'You never joined the war. It came and stood on your island until you did.', { go: { Ash: [8.4, .6], Dex: [9.6, .2] }, pose: { Dex: 'idle', Pip: 'wave' }, cam: 'high' }],
    ] },
  },
  {
    id: 'first-day', title: 'First Day', map: 'hollow', level: 'easy', music: 'battle',
    goal: null, brief: 'Beat both Veyran scouts.',
    us: names([['Ash', 340], ['Dex', 220]]), them: names([['Bram', 1130, 65], ['Odell', 1290, 65]]),
    before: { at: 'dock', sky: 'day', cast: { Dex: [1.4, .2], Ash: [-7, .8] }, lines: [
      ['Dex', "Slept? No? Nobody does. First proper day, so here's lesson one. Stand behind something.", { go: { Ash: [-1.2, .5] } }],
      ['Ash', "What's lesson two?"],
      ['Dex', "Nobody's lived long enough to write it. Kidding. Mostly."],
      ['Dex', 'You walk, you aim, you shoot once. Then they get a go. Funny sort of war, very polite.', { pose: { Dex: 'point' } }],
      ['Ash', 'My mum kept the toll gate on the Chain. She was on shift the night it fell. I want whoever cut it.', { pose: { Dex: 'idle', Ash: 'sad' } }],
      ['Dex', "Yeah. Everybody here's got a sentence like that."],
    ] },
    after: { at: 'dock', sky: 'dawn', cast: { Dex: [1.6, .2, 'sit'], Ash: [-1.2, .5, 'sad'] }, lines: [
      ['Dex', 'Not bad. How do you feel?'],
      ['Ash', 'Like I should feel better.'],
      ['', "One of them had flour on his sleeves. You don't mention it.", { cam: 'sea' }],
    ] },
  },
  {
    id: 'the-well', title: 'The Skystone Well', map: 'canyon', level: 'easy', music: 'battle2',
    goal: { type: 'survive', rounds: 6 }, brief: "Hold out for 6 rounds. You don't have to beat them.",
    us: names([['Ash', 220], ['Dex', 90], ['Moss', 350]]), them: names([['Sable', 1380, 85], ['Finch', 1250, 85], ['Tully', 1510, 85]]),
    before: { at: 'well', sky: 'ember', cast: { Thorne: [2.4, .1], Moss: [-.6, -.4, 'kneel'], Ash: [-2.6, .6], Dex: [-4, .2] }, lines: [
      ['Thorne', 'Skystone. Every bolt, bomb and airship we own runs on it. This well belongs to the King. Hold it until sundown.', { pose: { Thorne: 'point' } }],
      ['Moss', 'It was two hundred and six feet above the cloud last spring, sir. This island. Now it is a hundred and ninety.', { pose: { Thorne: 'idle', Moss: 'idle' } }],
      ['Thorne', "I didn't ask how high it was."],
      ['Dex', 'You heard the general. We only need to last. Nobody needs to be a hero.'],
    ] },
    after: { at: 'well', sky: 'dawn', cast: { Moss: [-1.2, .2, 'sit'], Ash: [1.4, .4], Dex: [3.4, -.2, 'sit'] }, lines: [
      ['Moss', 'Forty-one shots today, both sides. One chip of stone in each. I counted.'],
      ['Ash', 'Is that a lot?'],
      ['Moss', 'I measured again while they were shooting. A hundred and eighty-nine and a half.', { fx: 'quake' }],
    ] },
  },
  {
    id: 'the-letter', title: 'The Letter', map: 'frost', level: 'easy', music: 'battle',
    goal: null, brief: 'Take the peak. Mind the ice: a hit sends you sliding.',
    us: names([['Ash', 300], ['Dex', 110], ['Moss', 430]]), them: names([['Corin', 1300, 90], ['Wade', 1490, 90], ['Hettie', 1170, 90]]),
    before: { at: 'snow', sky: 'frost', cast: { Dex: [-6.5, .3], Ash: [-8, .9] }, lines: [
      ['Dex', 'Cold enough for you?', { go: { Dex: [1.2, .2], Ash: [-1, .7] } }],
      ['Ash', "Why do we want this place? There's nothing here."],
      ['Dex', "They want it. So we want it. That's most of strategy.", { pose: { Dex: 'point' } }],
    ] },
    after: { at: 'snow', sky: 'frost', cast: { Ash: [-3, .7], Dex: [3.6, .1] }, lines: [
      ['', 'There is a letter lying in the snow, half written.', { go: { Ash: [.2, .5] }, cam: 'wide' }],
      ['', '"Dear Annie. It\'s Sunday so here I am. Tell Mum I\'m warm enough, even though I\'m not."', { pose: { Ash: 'hold' }, cam: 'Ash' }],
      ['', '"They say Aurel cut the Chain because they hate us. I saw one of them through the scope today. He was blowing on his hands, same as me."', { cam: 'Ash' }],
      ['Ash', "...WE cut it? That's what they think?"],
      ['Dex', "Course it is. Put it down, Ash. I stopped reading those.", { go: { Dex: [2, .3] }, pose: { Ash: 'sad' } }],
    ] },
  },
  {
    id: 'pip', title: 'Pip', map: 'hollow', level: 'easy', music: 'battle2',
    goal: { type: 'reach', x: 1300, who: 'Pip' }, hero: 'Pip', brief: "Get Pip to the marker on the far side. If Pip falls, it's over.",
    us: names([['Pip', 330, 200], ['Ash', 250]]), them: names([['Rusk', 1120, 60], ['Ivo', 1400, 60], ['Marl', 1510, 60]]),
    before: { at: 'camp', sky: 'night', cast: { Ash: [1.6, .2, 'sit'], Pip: [-8, .8, 'idle', { run: true }] }, lines: [
      ['Pip', 'Ash! I joined up!', { go: { Pip: [-1.3, .5] }, cam: 'wide' }],
      ['Ash', "You're supposed to be at home. You're supposed to be at SCHOOL.", { pose: { Ash: 'idle' } }],
      ['Pip', 'General Thorne says I run fast, so I carry messages. This one goes to the far post.', { pose: { Pip: 'cheer' } }],
      ['Ash', 'Through THEM?'],
      ['Pip', "They're tired and they aim like it. You don't have to beat them. Just get me across.", { pose: { Pip: 'point' } }],
    ] },
    after: { at: 'camp', sky: 'night', cast: { Pip: [-1.2, .5, 'cheer'], Ash: [1.4, .3] }, lines: [
      ['Pip', 'I did it! Did you see?'],
      ['Ash', 'I saw. What did the message say?'],
      ['Pip', 'I looked. It said "Send more."', { pose: { Pip: 'idle' } }],
      ['Ash', 'More what?'],
      ['Pip', 'Just "more".', { pose: { Pip: 'sad' } }],
    ] },
  },
  {
    id: 'red-canyon', title: 'Cinder Steps', map: 'canyon', level: 'normal', music: 'battle',
    goal: null, brief: 'Take the Steps.',
    us: names([['Ash', 220], ['Dex', 90], ['Moss', 350], ['Bea', 530]]), them: names([['Orrin', 1380, 75], ['Lena', 1510, 75], ['Toby', 1250, 75], ['Gus', 1070, 75]]),
    before: { at: 'court', sky: 'day', cast: { Osric: [0, -1.4], Thorne: [2.4, -.8], Moss: [-1.6, .9, 'kneel'], Ash: [-3.4, 1.1], Dex: [3.8, 1], Bea: [-5, .6], g1: [-4.4, -2, 'idle', aurel], g2: [4.4, -2, 'idle', aurel] }, lines: [
      ['Osric', 'One more push at the Cinder Steps, and Veyra breaks. I can feel it.', { pose: { Osric: 'point' } }],
      ['Moss', 'Majesty, the castle has dropped nineteen feet since the war began. I have a chart...', { pose: { Moss: 'idle', Osric: 'idle' } }],
      ['Osric', 'Then we had better win quickly.'],
      ['Bea', 'He said that last year. I remember because I wrote it on the board.', { go: { Bea: [-4.6, 1.6] } }],
      ['Dex', "Ash. If it goes wrong today, take Pip and go home. Don't be loyal to a hat."],
    ] },
    after: [{ at: 'ledge', sky: 'ember', cast: { Dex: [13, .3], Ash: [10.4, .5], Bea: [8.6, .9], Moss: [7, .1] }, lines: [
      ['Dex', "That's it. We won. Is this what it feels like?", { pose: { Dex: 'cheer' } }],
      ['', 'It took all day. Then the ground moved.', { fx: 'quake', pose: { Dex: 'idle' }, cam: 'edge' }],
      ['Dex', 'Back! Get back from the edge! Go!', { go: { Ash: [6.6, .5], Bea: [5, .9], Moss: [3.6, .1] }, fx: 'quake', pose: { Dex: 'point' }, cam: 'edge' }],
      ['', 'The island let go of its edge, and the edge took Dex.', { pose: { Dex: 'fall' }, fx: 'quake', cam: 'edge' }],
    ] }, { at: 'court', sky: 'gloom', cast: { Thorne: [1.8, -.3], Ash: [-1.8, .6, 'sad'], Moss: [-3.6, .2, 'sad'] }, lines: [
      ['Thorne', "A great victory. We've gained two hundred steps."],
      ['Ash', 'How many steps is Dex?'],
      ['', 'Nobody answers. That night you walk away from the army, out toward the cloud.', { go: { Ash: [-9, 1.6] }, cam: 'high' }],
    ] }],
  },
  {
    id: 'high-water', title: 'Rising Cloud', map: 'frost', level: 'normal', music: 'battle2', flood: 7, side: 'ember',
    goal: { type: 'survive', rounds: 6 }, hero: 'Ash', brief: 'The island is sinking. Stay above the cloud, and last 6 rounds.',
    us: names([['Ash', 300, 170], ['Juno', 230, 150]]), them: names([['Vance', 1300, 50], ['Kit', 1170, 50], ['Sorrel', 1490, 50]]),
    before: { at: 'snow', sky: 'gloom', cast: { Ash: [-.7, .5, 'sit'], Juno: [6.5, .2] }, lines: [
      ['Juno', "Don't shoot. I'm a healer. Also you're bleeding on my island.", { go: { Juno: [1.5, .4] } }],
      ['Ash', "You're Veyran."],
      ['Juno', "And you're in my light. Hold still.", { pose: { Juno: 'kneel' } }],
      ['Juno', 'Cindral raiders behind us, the cloud coming up in front. Argue later?', { pose: { Juno: 'point', Ash: 'idle' }, fx: 'quake' }],
      ['Ash', '...Later.'],
    ] },
    after: { at: 'camp', sky: 'night', cast: { Juno: [1.5, .3, 'sit'], Ash: [-1.5, .4, 'sit'] }, lines: [
      ['Juno', 'My dad was the Chain keeper. He was there the night it fell. He saw who did it.'],
      ['Ash', 'Who?'],
      ['Juno', "Nobody. The islands had started to sink, and not evenly. Yours went down one side, ours the other. It just... pulled apart."],
      ['Ash', "Why would they sink?", { pose: { Ash: 'idle' } }],
      ['Juno', "What do you think holds up an island? Skystone. We both dug it out to build fleets, in case we needed them. Then we made sure we did.", { cam: 'Juno' }],
      ['Juno', "He told the King, and he told the First Speaker. They had both already given their speeches."],
    ] },
  },
  {
    id: 'both-sides', title: 'The One Who Sells to Both', map: 'neon', level: 'easy', music: 'battle', side: 'sunforge',
    goal: { type: 'reach', x: 1340, who: 'Ash' }, hero: 'Ash', brief: 'Get Ash to the ledger on the far roof. Fighting is up to you.',
    us: names([['Ash', 270, 210], ['Juno', 100, 120]]), them: names([['Holt', 1000, 80], ['Perrin', 1170, 80], ['Dov', 1360, 80], ['Nell', 1500, 80]]),
    before: { at: 'city', sky: 'night', cast: { Quill: [2, .1], Ash: [-1.2, .6], Juno: [-2.8, .2], Moss: [-4.4, .7] }, lines: [
      ['Moss', 'I counted the crates, Ash. Ours and theirs. Same stamp. Same handwriting.'],
      ['Juno', 'So somebody in this city sells skystone to both of us.'],
      ['Quill', 'Somebody has to! Supply, demand. I never fired a shot.', { pose: { Quill: 'wave' } }],
      ['Ash', 'I want your ledger.', { pose: { Quill: 'idle', Ash: 'point' } }],
      ['Quill', "It's on the far roof. You'll have to get past my staff. Do buy something on the way."],
    ] },
    after: { at: 'city', sky: 'night', cast: { Ash: [0, .5, 'hold'], Juno: [-1.9, .3], Moss: [2, .4] }, lines: [
      ['', 'Eleven years of orders. Aurel on the left page, Veyra on the right. They match to the ounce.', { cam: 'Ash' }],
      ['Moss', 'I can add. That much stone, out of the ground and shot into the sky... that is every foot we have dropped. Theirs too.'],
      ['Ash', "So every time we fire at them, we sink. And every time they fire at us, they do.", { pose: { Ash: 'idle' } }],
      ['Juno', "They're lining up at the Chain tomorrow. Everyone, both sides. One big day of it."],
      ['Moss', "They won't read a ledger. People don't read when they're aiming."],
      ['Ash', 'Then somebody has to walk out there and hold it up.', { pose: { Ash: 'hold' } }],
    ] },
  },
  {
    id: 'the-bridge', title: 'The Broken Chain', map: 'bridge', level: 'easy', music: 'bridge', flood: 999, crates: false,
    goal: { type: 'peace', x: 800, who: 'Ash' }, hero: 'Ash', brief: 'Walk Ash to the middle of the Chain.', finale: true,
    us: names([['Ash', 120, 200]]), them: names([['Tamsin', 1290], ['Elric', 1370], ['Wynn', 1450], ['Rook', 1530]]),
    before: { at: 'chain', sky: 'dawn', cast: { Ash: [-9.4, .8], Juno: [-10.8, .4], Thorne: [-12.6, -.4], Osric: [-14, .2], Rook: [9.4, .3], t1: [10.8, .8, 'idle', veyran], t2: [12, -.2, 'idle', veyran], t3: [13.2, .7, 'idle', veyran], a1: [-15.4, .9, 'idle', aurel] }, lines: [
      ['', 'Morning. A kingdom and a nation stand at the two ends of what used to be a bridge.', { cam: 'high' }],
      ['Thorne', 'Ash! Get back in line!', { pose: { Thorne: 'point' } }],
      ['Rook', 'One of theirs is walking out. Ready...', { pose: { Thorne: 'idle', Rook: 'point' } }],
      ['Juno', "They're scared, Ash. They'll fire close. They'll want you to fire back."],
      ['', 'You still have your weapon. Nobody will stop you using it.', { cam: 'Ash' }],
    ] },
    broken: { at: 'chain', sky: 'gloom', cast: { Ash: [-1.2, .5, 'sad'] }, lines: [
      ['', 'You fired.', { cam: 'Ash' }],
      ['', 'Then they did. Then everyone did.', { fx: 'bolt', cam: 'high' }],
      ['', 'The cloud closed over the last tower in Aurel nine years later, and over the last windmill in Veyra that same week.', { cam: 'sea' }],
      ['', 'You can try again. They never could.'],
    ] },
    after: [{ at: 'chain', sky: 'dawn', cast: { Ash: [0, .5, 'hold'], Rook: [8.8, .4], Thorne: [-9, .2], Osric: [-10.6, .5], Pip: [-12, 1.1], Moss: [-13, .4], Juno: [-8.4, 1.2], t1: [10.6, .8, 'idle', veyran], t2: [12, .1, 'idle', veyran] }, lines: [
      ['', "You stand in the middle with your hands up, holding a merchant's ledger. Nobody fires.", { cam: 'Ash' }],
      ['Rook', 'I helped forge this Chain. I always said it was too strong to fall by itself. I suppose I needed that to be true.', { pose: { Rook: 'sad' } }],
      ['Osric', 'Then nobody... In eleven years, nobody ever...', { pose: { Osric: 'sad' } }],
      ['', 'Rook takes the skystone out of his own weapon, kneels, and presses it into the ground.', { pose: { Rook: 'kneel' }, cam: 'Rook' }],
      ['', 'It is a very small chip. You feel the island notice.', { fx: 'quake', cam: 'high' }],
      ['Moss', 'Up. A sixteenth of an inch. UP!', { pose: { Moss: 'cheer', Rook: 'idle', Osric: 'idle' } }],
      ['Pip', "Well, the rest is only a gap. How many planks is it, Moss?", { pose: { Pip: 'point' } }],
      ['Moss', 'Three hundred and twelve.', { pose: { Moss: 'idle' } }],
      ['', 'The King goes to fetch a hammer. After a while, so does everybody else.', { fx: 'mend', cam: 'high', go: { Osric: [-6, .4], Thorne: [-5, .6], Rook: [5, .4], t1: [6.4, .6], Pip: [-1.6, .7], Juno: [1.6, .7] }, pose: { Ash: 'wave', Pip: 'cheer', Juno: 'wave' } }],
    ] }, { at: 'sky', sink: -2, lines: [
      ['', 'It takes a long time to put a sky back. Every rifle in Aurel, every fleet in Veyra, melted down and planted like seed.', { cam: 'low' }],
      ['', 'But the islands are rising.', { cam: 'world' }],
    ] }],
  },
];

/** The closing words, which depend on how you played. */
export function ending(fell, home) {
  if (!fell.length) return 'You reached the end without taking anyone out of the sky. Every one of them is on the Chain today, arguing about nails.';
  if (fell.length <= 10) return `${fell.length} ${fell.length === 1 ? 'person' : 'people'} did not live to see it mended. ${home.length} did, because at some point you chose to walk past them.`;
  return 'The new Chain took a year. They carved these names into the rail, from one island to the other, so that nobody could cross without reading them.';
}
/** Every scene of a chapter as a list. */
export const scenes = (s) => (Array.isArray(s) ? s : [s]);
