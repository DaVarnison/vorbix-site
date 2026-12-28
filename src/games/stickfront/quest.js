// The adventure: islands, people, missions and shops. All data, so this is the file to edit to add more.
//
// THE STORY IN SHORT
//   Every island floats on skystone. The four capitals sit on so much of it that they never move. Everywhere else is slowly
//   sinking. A skybridge joins a small island to a capital and shares the capital's steadiness with it, for as long as the bridge stands
//   and the anchor stones at both ends are whole. Each bridge is a weight on the capital, so there are never enough. The Anchorguard looks
//   after bridges and anchor stones, and every island that gets a bridge sends one recruit.
//   The theme: no island stays up alone. Everyone here starts out believing something that isn't true.
//     You     want to save one small island.   Learn that it can't be done one island at a time.
//     Dex     "It all falls in the end, so don't care too much." His island's bridge was called back while he was away earning it, and it fell.
//     Thorne  "You can't save everyone, so choose quickly." Has a list of every island she crossed off.
//     Skeg    "Take it, or go without." What you do with him at the anchor stone comes back in Emberfell.
//     Pip     "I'm too small to help." Ends up keeping Mirrormere's anchor.
//   THE BLANK: it is Year 212. All four kingdoms' records start on the same day, Year 1, and nobody has a page from before
//   it, though the castles and pyramids are clearly older. Each kingdom explains it differently. Evermade got closest to
//   finding out why. This is the first game of a series, so leave the Blank open: nobody here knows the answer.
//   THE SECRET, told in pieces: there were five capitals. Evermade, the island of makers, was scratched off every map.
//   Its cold coins turn up everywhere, somebody is buying skystone with them, and a bell rings under the clouds.
//   The road to it goes through Cogwater and the Listening Stair. None of the three is built yet: they're the next parts.
//
// The full guide to the world, its history and its people is docs/cloudreach-guide.md. Keep the two in step.
//
// ADDING AN ISLAND: build it in isles.js, then add it here. `quest` is a list of steps, done in order:
//   { goal, at: person, talk: [lines], then(a) }   talk to somebody
//   { goal, get: [item ids] }                      find things
//   { goal, fight: key, near: column, talk }       starts when you get there
//   Lines are [who, words]; 'me' is the player and {me} is their name. See `a` (the helper object) in adventure.js.

import { emberfell, highcrown, libertyQuay, mirrormere, skyship, sunspire } from './isles.js';

const V = { nation: 'vanguard' }, T = { nation: 'tide' }, G = { nation: 'sunforge' }, C = { nation: 'ember' };

/** What the whole world is called. It's on the front page. */
export const WORLD_NAME = 'Cloudreach';

/** Things that end up in your bag and stay there. */
export const TREASURES = {
  letter: ['Letter to Highcrown', 'Maud wrote it three times. The first two were ruder.'], apple: ['Apple', 'Somebody around here would do anything for this.'],
  shard1: ['Skystone shard', 'From the old mine.'], shard2: ['Skystone shard', 'From the top of the oak.'], shard3: ['Skystone shard', 'From the goat. It has been washed.'],
  coin1: ['Cold coin', 'It never warms up, however long you hold it. There is a little toothed wheel on it.'], coin2: ['Second cold coin', 'It hums when it is near the first one.'], coin3: ['Third cold coin', 'All three turn to face the same way: out past the edge of the map.'], coin4: ['Fourth cold coin', 'When they touch, a small light goes on inside them. Nobody lit it.'],
  key: ['A key with no door', 'Too light for iron. The teeth move.'],
  seal1: ["Highcrown's quarter", "A quarter of the First Anchor, held by Aurel."], seal2: ["Liberty Quay's quarter", 'A quarter of the First Anchor, held by Veyra.'], seal3: ["Sunspire's quarter", 'A quarter of the First Anchor, held by Solhaven.'], seal4: ["Emberfell's quarter", 'A quarter of the First Anchor, held by Cindral.'],
  tab1: ['Moon tablet', 'Found in the long corridor.'], tab2: ['Star tablet', 'Found in the treasury.'], tab3: ['Sun tablet', 'Found in the star room.'],
  page1: ['Letter from Wick', 'The first one. About lamps.'], page2: ['Letter from Wick', 'The second one. About a horse.'], page3: ['Letter from Wick', 'The third one. About a tired rope.'], page4: ['Letter from Wick', 'The fourth one. About four ships.'], page5: ['Letter from Wick', 'The last one. Sent by balloon.'], reply: ["The King's reply", 'Sixty years late. No address, yet.'],
  feather: ['Brass feather', 'From the bird that has been following you. It is ticking.'],
  mush: ['Ember mushrooms', 'Hot to the touch.'], horn: ['Feasting horn', 'Holds more than it should.'], fish: ['Smoked cloudfish', 'You can smell it from here.'],
};

/** What shops sell. price can be a list, one for each time you buy it. */
export const GOODS = {
  forge:  { name: 'Sharper weapons', about: '+10% damage, for good', price: [40, 80, 130], kind: 'gear' },
  armour: { name: 'Better armour', about: '+15 health, for good', price: [40, 80, 130], kind: 'gear' },
  health: { name: 'Health potion', about: 'Drink it in a fight for 50 health', price: 12, kind: 'bag' },
  swift:  { name: 'Swift tonic', about: 'More steps in a fight, and 4 mana for mages', price: 12, kind: 'bag' },
  cap:    { name: 'Felt cap', about: 'A sensible hat', price: 15, kind: 'hat' }, hood: { name: 'Traveller\'s hood', about: 'Keeps the cloud out', price: 20, kind: 'hat' }, straw: { name: 'Straw hat', about: 'For the farm in you', price: 10, kind: 'hat' },
  helm:   { name: 'Guard helmet', about: 'Pointy', price: 30, kind: 'hat' }, wizard: { name: 'Mage\'s hat', about: 'Does nothing. Looks incredible', price: 45, kind: 'hat' }, plume: { name: 'Plumed helmet', about: 'You could lead a parade', price: 60, kind: 'hat' }, crown: { name: 'A crown', about: 'Whose was it? Best not to ask', price: 150, kind: 'hat' },
  cape:   { name: 'Cape', about: 'It swishes', price: 50, kind: 'cape' },
};
export const SHOPS = {
  hob: { name: "Hob's shop", goods: ['health', 'swift', 'straw'] }, smith: { name: 'Blacksmith', goods: ['forge'] }, armour: { name: 'Armourer', goods: ['armour', 'helm'] }, potion: { name: 'Potions', goods: ['health', 'swift'] }, tailor: { name: 'Tailor', goods: ['cap', 'hood', 'plume', 'cape'] },
  dock: { name: 'Dockside stall', goods: ['health', 'swift', 'cap'] }, bazaar: { name: 'The bazaar', goods: ['health', 'swift', 'crown', 'wizard'] }, sunsmith: { name: 'Bronze and gold', goods: ['forge', 'armour'] }, ember: { name: 'Trading post', goods: ['health', 'swift', 'forge', 'hood'] },
};

/** What you tell the general you can do. */
const JOINING = { ranger: 'I can hit a fence post from the far side of the lake.', runner: 'I am very quick. Mostly at leaving.', storm: 'I throw things. They tend to go off.', breaker: 'I moved the shop once. Hob was still in it.', mage: 'I can ask the skystone for things. Sometimes it says yes.' };

const shop = (id, who, c, key, greet, o = {}) => ({ id, name: who, c, shop: key, lines: greet, ...o });

export const WORLD = {
  mirrormere: {
    name: 'Mirrormere', about: 'A farm, a shop, a lake, and forty-one people.', build: mirrormere, start: 12, music: 'home', state: (s) => ({ fell: s.step.mirrormere > 0, raised: s.step.mirrormere >= 10 }),
    right: { to: 'highcrown', at: 4, when: (s) => s.step.mirrormere >= 10, need: 'The castle has not sent a bridge yet' }, left: { need: 'Thistledown. The bridge is gone, and so is the island' },
    people: [
      { id: 'pip', name: 'Pip', c: 70, ...V, tall: .84, hat: 'none', about: 'Your little sister', lines: (a) => (a.step < 3 ? ['I marked the post again. It moved again.'] : a.step < 9 ? ["You look different in that. Good different. Like you'd be hard to push over."] : ['I check the anchor every morning. Moss says I have the job now. A real job!', 'Bring me something from every place you go. Not a rock. Moss brings rocks.']) },
      { id: 'maud', name: 'Maud', c: 27, ...V, hat: 'cap', about: 'Has run Mirrormere since before it needed running', lines: (a) => (a.step > 9 ? ['A bridge! With a castle on the end of it! I shall have to buy a better hat.'] : ['When I was small you could not see the clouds from the lake. Now I get them in my kitchen.', "My gran used to say there's an island out there where the lamps light themselves and the doors know your name. Evermade, she called it. She also said the moon was a cheese."]) },
      shop('hob', 'Hob', 62, 'hob', ['Potions, tonics, hats. Everything a farm needs.', 'A fellow paid me with a coin once. Ice cold, it was. Stayed cold in the oven. I threw it in the lake, and I swear the lake hummed.'], { ...G, hat: 'straw', about: 'Shopkeeper' }),
      { id: 'lena', name: 'Lena', c: 114, ...T, hat: 'cap', about: 'Flies the post', lines: ['Post goes out when the wind says so.', "Lost a parcel over Cogwater last year. It came back mended. It wasn't broken when I sent it.", "I've flown every route on the map. There's a hole in the middle of it. The compass goes round and round there, and the birds go the long way."] },
      { id: 'goat', name: 'The goat', c: 125, goat: true, about: 'Nobody owns it', lines: (a) => (a.has('shard3') ? ['The goat looks at you like you owe it an apple.'] : a.has('apple') ? { lines: [['', 'You hold out the apple. The goat considers it, takes it, and coughs up something blue.'], ['me', '...Thank you. I think.']], then: () => { a.take('apple'); a.give('shard3'); } } : a.step >= 5 ? ['The goat is chewing something that glows. It will not give it up for nothing.'] : ['The goat stares straight through you.']) },
      { id: 'dex', name: 'Dex', c: 131, ...V, hat: 'helm', about: 'Seven years in the Anchorguard', from: 3, to: 10, lines: (a) => (a.step < 8 ? ["Don't get attached to the place, that's my advice. Easier later.", 'What? No. Nothing. I used to have a view of the west, that is all.'] : ["You see that broken bridge at the far end? Thistledown. Good bakery. It was as steady as a table while that bridge stood. They called the bridge back to use somewhere else. I was away earning it at the time.", "So. That's why I say things like that."]) },
      { id: 'thorne', name: 'General Thorne', c: (s) => (s.step.mirrormere >= 8 ? 272 : 120), ...V, hat: 'plume', cape: true, about: 'Leads the Anchorguard', from: 3, to: 10, lines: ['Three hundred islands. Highcrown can carry forty bridges before it starts to tip. You do the sum, and then you try to sleep.'] },
      { id: 'moss', name: 'Moss', c: 232, ...V, hat: 'hood', about: 'Surveyor. Counts everything', lines: (a) => (a.step > 9 ? ['Mirrormere: up one hand since Tuesday. I had to check it twice. I have never written "up" before.'] : ['Two hundred and six feet last spring. A hundred and ninety today.']) },
      { id: 'skeg', name: 'Skeg', c: 258, ...C, hat: 'hood', about: 'Raider, from Emberfell', from: 8, to: 9, pose: 'kneel', lines: ['Get it over with.'] },
    ],
    things: [
      { id: 'sign1', kind: 'sign', c: 22, lines: ['MIRRORMERE. Population 41. (Somebody has added: and one goat.)'] }, { id: 'post', kind: 'sign', c: 76, lines: ["Pip's marking post. There are eleven notches. The water is a long way below the lowest one."] },
      { id: 'sign2', kind: 'sign', c: 138, lines: ['OLD MINE. Closed. Danger. Dark. Also bats.', 'Under that, scratched with a knife: WHO IS BUYING ALL THE STONE?'] },
      { id: 'bell', kind: 'bell', c: 197, lines: ['The ferry bell. You ring it. Clear as morning.', 'A moment later another bell answers. Not from any island. From underneath the clouds.'] },
      { id: 'c1', kind: 'chest', c: 159, coins: 25 }, { id: 'c2', kind: 'chest', c: 211, r: 17, coins: 30 }, { id: 'c3', kind: 'chest', c: 284, coins: 15 },
    ],
    items: [{ id: 'apple', kind: 'apple', c: 120, up: 62, from: 5 }, { id: 'shard1', kind: 'shard', c: 157, r: 27, from: 5 }, { id: 'shard2', kind: 'shard', c: 199, r: 11, from: 5 }],
    coins: [[39, 0], [46, 0], [53, 0], [82, 0], [84, 0], [86, 0], [102, 1], [137, 1], [145, 0, 25], [148, 0, 25], [155, 0, 27], [161, 0, 28], [165, 0, 26], [171, 0, 25], [183, 1], [186, 1], [189, 1], [204, 0, 25], [212, 0, 23], [205, 0, 20], [211, 0, 17], [204, 0, 14], [221, 0], [267, 1], [271, 1]],
    fights: {
      thief: { c: [139, 178], near: 153, r: 26, from: 5, foes: [['Kit', 164, 45, {}, 28]], level: 'easy', music: 'battle2', xp: 40, coins: 15, brief: 'Get past the stone thief', talk: [['Kit', "This is MY mine. Finders keepers."], ['me', 'It belongs to the island!'], ['Kit', 'The fellow who pays me does not care who it belongs to.']], won: [['Kit', "All right! All right. Take the shard. I'm only the one who digs."], ['', 'The thief runs. Behind them, just for a moment, something small and brass blinks in the dark. Then it flies away.']], gift: null },
      raid: { c: [193, 274], foes: [['Skeg', 253, 60], ['Mott', 263, 45], ['Vex', 270, 40, { cls: 'mage' }]], allies: ['Dex'], level: 'easy', music: 'battle', xp: 90, coins: 30, brief: 'Keep the raiders away from the anchor stone' },
    },
    quest: [
      { goal: 'Talk to your sister by the lake', at: 'pip', talk: [['Pip', "There you are! The lake's gone down again. A whole hand since spring!"], ['me', 'Lakes do that.'], ['Pip', 'Not just on ONE SIDE.']],
        then: (a) => a.event('collapse', () => a.say([['', 'A corner of the wheat field lets go of the island. It does not make much noise. It just leaves.'], ['Pip', "...That was the good bit. That was where the scarecrow was."], ['me', "We need to tell Maud."]], a.next)) },
      { goal: 'Tell Maud what happened. Her house is by the shop', at: 'maud', talk: [['Maud', 'I saw. I have been seeing for years, and calling it something else.'], ['Maud', "Highcrown is the nearest capital. A capital doesn't sink. Join an island to one with a skybridge, and it doesn't sink either. They only build them to islands they think are worth it."], ['me', 'Are we?'], ['Maud', "I've written that we are. Three times. Take this to Lena. She's by the orchard, and she flies today."]], then: (a) => { a.give('letter'); a.next(); } },
      { goal: 'Take the letter to Lena, on the far side of the lake', at: 'lena', talk: [['Lena', "Highcrown? That's a long way to send a sorry story."], ['me', "It isn't sorry. It's polite. I checked."], ['Lena', "Then I'll fly fast, before it wears off."]], then: (a) => { a.take('letter'); a.later([['', 'Nine days. The lake drops another two fingers. Pip stops marking the post, and then starts again.'], ['', 'On the tenth morning there is a warship over the orchard.']], a.next); } },
      { goal: 'Speak to the general from Highcrown', at: 'thorne', talk: [['General Thorne', 'Who wrote the polite letter?'], ['me', 'All of us.'], ['General Thorne', "Then all of you should hear it. Highcrown does not sink. Tie an island to it with a skybridge, and that island stops sinking too. If yours has an anchor stone fit to tie to, you get a bridge. And one of you joins the Anchorguard."], ['me', 'The what?'], ['General Thorne', 'We look after the bridges, and the anchor stones they are tied to. If either goes, so does the island. It is not glamorous.'], ['Dex', "The coat's nice, though."], ['General Thorne', 'One from every island. That is the price. Who is it?'], ['', 'Forty people look at their boots. You are the only one who forgot to.'], ['General Thorne', "Good. Name?"], ['me', '{me}.'], ['General Thorne', "Stand up straight, {me}."]], then: (a) => a.say([['General Thorne', 'And what can you do?'], ['me', JOINING[a.s.cls] ?? JOINING.ranger], ['General Thorne', 'Hm. I have had worse answers from colonels.'], ['General Thorne', '{me} of Mirrormere. Welcome to the Anchorguard. Try to stay on the island.'], ['Pip', "That's my {me}!"]], a.next) },
      { goal: 'Ask Dex what to do next', at: 'dex', talk: [['Dex', "So you're the one who didn't look at their boots. Rule one: always look at your boots."], ['Dex', 'Fighting goes in turns out here. You walk, you do one thing, and then it is their go. Skystone needs a moment to breathe between shots.'], ['Dex', "And nobody dies of it, before you ask. It knocks you cold and you wake up cross."], ['Dex', 'Have this potion. Then find Moss, at the anchor stone. Through the mine and over the bridge.'], ['me', 'Is the bridge safe?'], ['Dex', "It's a bridge."]], then: (a) => { a.stock('health', 1); a.next(); } },
      { goal: 'Go through the mine and over the bridge to Moss', at: 'moss', early: true, talk: [['Moss', 'Forty-one people, one goat, one anchor stone. A skybridge has to be tied to something, and this is the something. It is cracked. Three pieces missing.'], ['Moss', "One is in the mine. One is up that oak, because of a magpie. And one is, ah. Inside the goat."], ['me', 'Inside the goat.'], ['Moss', 'I would try an apple.']] },
      { goal: 'Find the 3 missing shards: the mine, the big oak, and the goat', get: ['shard1', 'shard2', 'shard3'] },
      { goal: 'Take the shards back to Moss', at: 'moss', talk: [['Moss', 'All three. Stand back. Further. Further than that.'], ['', 'The stone takes the shards the way water takes rain. For the first time in eleven years, Mirrormere goes UP.'], ['Moss', 'One inch! It will not last, not by itself. But you could tie a bridge to THAT.'], ['Dex', 'Lovely. Everybody for fifty miles just saw that light, though.'], ['', 'A red sail comes out of the cloud.']],
        then: (a) => { for (const k of ['shard1', 'shard2', 'shard3']) a.take(k); a.event('quake', () => a.say([['Skeg', 'Nobody needs to be brave! We only want the stone.'], ['Dex', "See, that's exactly the bit we need."]], () => a.fight('raid', a.next))); } },
      { goal: 'Decide what happens to Skeg', at: 'skeg', talk: [['Skeg', "Go on, then. My lot are sinking the same as yours. Nobody came when WE wrote a letter."], ['me', 'You wrote a letter?'], ['Skeg', 'Three.']],
        then: (a) => { const done = () => { a.give('coin1'); a.next(); }; a.ask('Skeg', 'He is looking at the anchor stone, not at you.', [
          ['Let him go home', () => { a.s.skeg = 'free'; a.say([['Skeg', "...You're a strange sort of soldier."], ['Skeg', "Here. A buyer pays for stone with these. They don't warm up. I don't want it on me."], ['', 'He gives you the cold coin and walks off without looking back. Then he looks back.']], done); }],
          ['Hand him to the general', () => { a.s.skeg = 'jail'; a.say([['Skeg', 'Figures.'], ['', 'He drops something as they lead him off. A coin. It is so cold that it sticks to your fingers.'], ['Dex', "By the book. Nobody can fault it. ...Doesn't feel great, though, does it?"]], done); }]]); } },
      { goal: 'Talk to General Thorne at the old gate', at: 'thorne', talk: [['General Thorne', 'I had already crossed this island off. In ink.'], ['me', 'And now?'], ['General Thorne', "Now I need a new list. Your anchor is whole, so there is something to tie to. Stand back from the edge."]],
        then: (a) => a.event('bridge', () => a.say([['', 'Stone by stone, a bridge that has not stood for eleven years remembers how.'], ['', 'It touches. Something very big and very calm comes across it, and the ground stops moving. You had never noticed that it was moving.'], ['General Thorne', 'That is Highcrown you can feel. While the bridge stands, you are part of it, and Highcrown does not sink.'], ['Pip', "I'm coming too!"], ['me', "Somebody has to look after the anchor, Pip. It has to be somebody who measures things."], ['Pip', '...I do measure things.'], ['General Thorne', 'The King decides which bridges stay. If you want to keep yours, go and tell him why.']], a.next)) },
      { goal: 'Cross the new bridge to Highcrown', exit: 'right' },
    ],
  },

  highcrown: {
    name: 'Highcrown', about: 'Capital of Aurel. Market streets, a practice yard and a castle.', build: highcrown, start: 4, music: 'story',
    left: { to: 'mirrormere', at: 304 }, right: { map: true, when: (s) => s.step.highcrown >= 4, need: 'The King has to open the roads' },
    people: [
      { id: 'guard', name: 'Gate guard', c: 86, ...V, hat: 'helm', about: 'Has been told to look stern', lines: ['Welcome to Highcrown. No running, no flying, no goats.', "They say Evermade had guards made of metal that never slept. I'd settle for a chair."] },
      shop('smith', 'Gwen', 106, 'smith', ['If it is blunt, I sharpen it. If it is broken, I sharpen both halves.', "I got a hinge in once, for repair. No rust, no weight, and it SHUT ITSELF. I made an offer. He paid me to forget it. Cold coins, too."], { ...V, hat: 'none', about: 'Blacksmith' }),
      shop('armour', 'Alder', 122, 'armour', ['Arms up. Breathe in. No, further in.', 'My best customer comes back every week. That means it works.'], { ...V, hat: 'helm', about: 'Armourer' }),
      shop('potion', 'Sister Mallow', 138, 'potion', ['Red for health, green for speed. Do not mix them up. Ask the cat. No, do not ask the cat.'], { ...T, hat: 'hood', about: 'Makes the potions' }),
      shop('tailor', 'Fitch', 154, 'tailor', ['Oh, we can do something about THAT.', 'I once saw a coat from Evermade. It changed colour when it was sad.'], { ...G, hat: 'cap', about: 'Tailor' }),
      { id: 'nan', name: 'Nan Tuppence', c: 186, ...V, hat: 'cap', about: 'Tells stories by the well', lines: ['Evermade! The island of makers. They built a bird that sang whatever you were thinking, and a door that led to yesterday.', 'My sister tells it differently. She says they built a heart for the sky, and the sky did not want one.', "One night all its lights went out together. In the morning it wasn't there. And nobody, not one king, ever said a word about it. Isn't THAT odd?"] },
      { id: 'mapper', name: 'Orrin', c: 198, ...T, hat: 'hood', about: 'Mapmaker', lines: (a) => [['Orrin', 'Maps! Every island in the sky. Four capitals, three hundred villages.'], ['me', "What's this bit in the middle? Somebody has scratched it out."], ['Orrin', a.has('coin2') ? "Keep your voice down. Every old map has that. Every one. I have started scratching it out myself, and I couldn't tell you why." : 'Damp.'], ['me', "It's been done with a knife."], ['Orrin', 'Sharp damp.']] },
      { id: 'inn', name: 'Big Tam', c: 214, ...V, hat: 'none', about: 'Keeps the Sleeping Anchor', lines: ['Beds are clean, soup is hot. A quiet place, apart from the bell.', 'What bell? The one from below, about midnight. You stop noticing. That is a lie. You never stop noticing.'] },
      { id: 'captain', name: 'Captain Wren', c: 246, ...V, hat: 'plume', about: 'Trains the Anchorguard', lines: (a) => (a.step < 2 ? ['You want the King, not me. Castle, up the steps.'] : { lines: ['Fancy a practice bout? There is a purse in it.'], ask: [['Fight', () => a.fight('yard')], ['Not now', a.done]] }) },
      { id: 'osric', name: 'King Osric', c: 297, ...V, hat: 'crown', cape: true, about: 'King of Aurel', lines: (a) => (a.step < 3 ? ['I have thirty letters on my desk. They are all very polite.'] : ['I was eight when Evermade vanished. My father told me I had dreamed it. I have been a king for forty years, and I still have not asked him why he was crying.']) },
      { id: 'dex', name: 'Dex', c: 292, ...V, hat: 'helm', about: 'Seven years in the Anchorguard', lines: (a) => (a.quarters < 4 ? ['I said I would walk you to the castle. This is the castle. I suppose I could walk you a bit further.'] : ["You know what gets me? I spent seven years sure it all falls in the end. And you went and asked four kingdoms to help, like that was a thing people do.", "Thistledown's down there somewhere. If a bell can ring under the clouds, so can a bakery."]) },
    ],
    things: [{ id: 'board', kind: 'board', c: 330, lines: (a) => (a.step >= 4 ? { map: true } : ['ROADS TO THE CAPITALS. Closed by order of the King.']) }, { id: 'well', kind: 'sign', c: 180, lines: ['A wishing well. Something at the bottom is glowing, slowly, on and off. Like breathing.'] }, { id: 'c1', kind: 'chest', c: 262, coins: 20 }, { id: 'c2', kind: 'chest', c: 172, coins: 15 }],
    items: [], coins: [[8, 1], [11, 1], [14, 1], [94, 0], [126, 0], [161, 0], [176, 1], [207, 0], [234, 0], [254, 1], [259, 1], [274, 0], [278, 0], [283, 0], [314, 0], [320, 0]],
    fights: { yard: { c: [215, 273], foes: [['Wren', 260, 60], ['Tully', 267, 45]], allies: ['Dex'], side: 'sunforge', level: 'easy', music: 'battle', xp: 50, coins: 25, brief: 'Practice bout: knock them both down', spar: true } },
    quest: [
      { goal: 'Find the King, at the castle', at: 'osric', talk: [['King Osric', 'Mirrormere. The polite letter. I kept it.'], ['me', 'Then you know we need our bridge. Not for a season. For good.'], ['King Osric', "So do three hundred others. Every bridge leans on Highcrown a little, and it can only carry so many. I can't keep one because somebody asks nicely. My council would have my hat."], ['King Osric', 'Win a bout against Captain Wren. Then I can say you are Anchorguard, and nobody argues with the Anchorguard.']] },
      { goal: 'Go to Captain Wren in the practice yard', at: 'captain', talk: [['Captain Wren', "The King sent you? He does that. Two on two, in the sand. I'll go easy."], ['Dex', 'She will not go easy.']], then: (a) => a.fight('yard', a.next) },
      { goal: 'Go back to the King', at: 'osric', talk: [['King Osric', 'You won? You WON. Wren never lets anybody win.'], ['King Osric', 'Mirrormere keeps its bridge. My word on it.'], ['me', "And the other three hundred?"], ['', 'The King does not say anything for a while.'], ['King Osric', "Long ago the capitals shared one anchor, big enough for the whole sky. When the Chain broke we each took a quarter home and blamed the rest. Four quarters. Nobody has asked for them back."], ['me', "I'm asking."], ['King Osric', '...So you are. Here is mine. Liberty Quay, Sunspire and Emberfell have the others. Good luck. They all hate me.']], then: (a) => { a.give('seal1'); a.next(); } },
      { goal: 'Read the road board, past the castle', at: 'board', talk: [['', 'The gates to the capital roads swing open. Three islands you have only ever seen from a long way off.'], ['Dex', "I've never been further than this. I could tell you I wasn't curious."]], then: (a) => { a.next(); a.map(); } },
      { goal: 'Bring back the other three quarters', wait: (a) => a.quarters >= 4 },
      { goal: 'Show the King all four quarters', at: 'osric', talk: [['King Osric', 'All four. In one place. I did not think I would live to...'], ['', 'The quarters slide together. They fit. And in the middle, where they meet, there is a hole.'], ['me', "There's a piece missing. It's not a crack. It's a SHAPE."], ['King Osric', 'Five. There were five of us.'], ['', 'The four cold coins in your bag start to hum. Then they light up. They are all pointing at the empty place in the middle of the map.'], ['', 'And under the clouds, slowly, a bell begins to ring.'], ['Dex', "Please say we're not going down there."], ['me', 'Do you want to look at your boots?'], ['Dex', '...No. No, I want to come.']], then: (a) => { a.next(); a.finale(); } },
      { goal: 'You have seen the whole story so far. Evermade is waiting', end: true },
    ],
  },

  quay: {
    name: 'Liberty Quay', about: 'Capital of Veyra. Painted houses, windmills and tall ships.', build: libertyQuay, start: 4, music: 'bridge', left: { map: true }, right: { need: 'A light is blinking out on Frostlight Isle: three short, one long. No ship will go there' }, quarter: 'seal2', level: 2,
    people: [
      { id: 'crier', name: 'Town crier', c: 46, ...T, hat: 'cap', about: 'Loud', lines: ['HEAR YE! Lamps out all over the Quay! Meeting at the meeting house! WE VOTE ON IT AT NOON!', 'HEAR YE! We vote on everything at noon!'] },
      { id: 'prue', name: 'Prudence', c: 76, ...T, hat: 'cap', about: 'Teaches school', lines: ['It is Year 212. And what happened in Year 1? Everybody started writing things down, on the same morning, in all four kingdoms.', 'And the year before that? ...No, sit down, Tobias. There is no book for that. We call it the Blank.', 'Four capitals. Class, who scratched out the rest of this page?'] },
      { id: 'rook', name: 'Speaker Rook', c: 165, ...T, hat: 'plume', cape: true, about: 'Voted in. Could be voted out', lines: ['We have no king here. We have eleven committees. I sometimes miss the idea of a king.'] },
      { id: 'juno', name: 'Juno', c: 134, ...T, hat: 'hood', about: 'Healer', lines: ['I patched up somebody last night with a frozen hand. In summer. He said he had been "counting his money".'] },
      { id: 'ben', name: 'Ben', c: 210, ...T, hat: 'none', about: 'Lamplighter. Flies kites in storms', lines: ['They say in Evermade the lamps had lightning in them. LIGHTNING. In a jar! I have tried it with a kite. I do not recommend it.'] },
      shop('dock', 'Hettie', 244, 'dock', ['Potions, caps, rope. Mostly rope.', 'Good stuff comes in from Cogwater. They fish for it. Not for fish. For Evermade.'], { ...T, hat: 'cap', about: 'Dockside trader' }),
      { id: 'silas', name: 'Silas', c: 250, ...T, hat: 'hood', about: 'Clerk to the lamp committee', to: 4, lines: ['Busy. Very busy. Lamps do not count themselves.'] },
      { id: 'grubb', name: 'Grubb', c: 296, ...T, giant: 'goblin', tall: 1.2, about: 'Collects tolls. Nobody asked Grubb to', lines: (a) => (a.s.won.toll ? ['You go free. Friend price.', 'This watch? Fished it out by Cogwater. It runs backwards. When it gets to nothing, Grubb thinks something OPENS.'] : { lines: ['TOLL! This is Grubb\'s end of the island.', ['me', 'There is nothing at this end of the island.'], 'And it costs a hundred coins to look at it.'], ask: [['Fight', () => a.fight('toll')], ['Not now', a.done]] }) },
      { id: 'nat', name: 'Captain Nathaniel', c: 272, ...T, hat: 'plume', about: 'Of the good ship Second Thoughts', lines: ['I sailed over the middle of the map once. My compass stopped. My watch stopped. And something down there was still ticking.'] },
      { id: 'racer', name: 'Kitty', c: 60, ...T, tall: .84, hat: 'none', about: 'Fastest on the Quay', lines: (a) => ({ lines: ["Bet you can't ring every lamp from here to the docks before I count to forty."], ask: [['Race', () => a.race()], ['Not now', a.done]] }) },
    ],
    things: [{ id: 'sign1', kind: 'sign', c: 112, lines: ['WINDMILL HILL. Mind the sails.'] }, { id: 'lamp', kind: 'sign', c: 188, lines: ['An empty street lamp. The skystone has been cut out, very neatly. There is frost on the glass.'] }, { id: 'c1', kind: 'chest', c: 304, coins: 30 }, { id: 'c2', kind: 'chest', c: 118, coins: 15 }],
    items: [], coins: [[54, 0], [70, 0], [86, 0], [102, 1], [126, 0], [146, 1], [175, 0], [194, 0], [227, 0], [256, 0], [259, 0], [265, 1], [270, 0], [273, 0], [285, 0], [297, 1]], race: [79, 99, 122, 143, 165, 188, 207, 230, 248],
    fights: { toll: { c: [274, 308], foes: [['Grubb', 297, 110, { cls: 'brute' }]], allies: ['Dex'], side: 'ember', level: 'easy', music: 'battle', xp: 90, coins: 60, brief: 'Knock some sense into the toll goblin', won: [['Grubb', 'Ow. All right. No toll. You could have just said no.'], ['me', 'I did say no.'], ['Grubb', 'Louder, then.']] }, docks: { c: [221, 295], foes: [['Silas', 274, 60, { cls: 'mage' }], ['Gus', 287, 55]], allies: ['Dex'], side: 'sunforge', level: 'easy', music: 'battle2', xp: 90, coins: 40, brief: 'Stop Silas and his smuggler' } },
    quest: [
      { goal: 'Find Speaker Rook at the red meeting house', at: 'rook', talk: [['Speaker Rook', "Aurel's Anchorguard, asking for our quarter? It took six years to agree where to keep it."], ['Speaker Rook', "Somebody is stealing the skystone out of our street lamps. Find out who, in front of everyone, and I'll get you your vote."], ['me', 'Who saw something?'], ['Speaker Rook', 'Everybody. That is the trouble. Try Juno, Ben and Captain Nathaniel.']], then: (a) => { a.s.clues = []; a.next(); } },
      { goal: 'Ask Juno, Ben and Captain Nathaniel what they saw', clues: { juno: ['Juno', 'I bandaged a hand last night. Frozen, in summer. The LEFT hand. He was holding his pen in the other one and making a mess.'], ben: ['Ben', "Whoever does it knows which lamps get checked on which night. I only tell the committee that."], nat: ['Captain Nathaniel', 'I saw a hood going down to the docks at midnight. Short. No plume. Paid my boatman with a coin that froze to the table.'] } },
      { goal: 'Tell Speaker Rook who did it', at: 'rook', talk: [['Speaker Rook', 'Well? Everyone is listening. Somebody has brought a sandwich.']], then: function guess(a) {
        a.ask('Speaker Rook', 'Who has been taking the stone?', [
          ['Prudence', () => a.say([['Prudence', 'I was marking spelling. All night. Would you like to see the spelling?'], ['Speaker Rook', 'Think again. What did they SEE?']], () => guess(a))],
          ['Ben', () => a.say([['Ben', "I LIGHT the lamps! Why would I... that's like a baker stealing his own bread!"], ['Speaker Rook', 'Think again. What did they SEE?']], () => guess(a))],
          ['Silas, the clerk', () => a.say([['me', 'Silas. He knows the lamp rota, he wears a hood, and he has a bandage on his writing hand.'], ['Silas', 'You have no idea who is buying it. If you did, you would sell too.'], ['', 'He runs for the docks.']], a.next)]]);
      } },
      { goal: 'Catch Silas at the docks', at: 'silas', talk: [['Silas', 'It is only lamps! They want all of it, every stone in the sky, and when they have it they are going to turn something back ON.'], ['me', 'Turn what back on?'], ['Silas', "I didn't ASK! Gus! Now, please!"]], then: (a) => a.fight('docks', () => { a.give('coin2'); a.say([['', 'There is a second cold coin in his pocket. It hums when it is near the first.'], ['Dex', "Is it me, or is that thing pleased to see its friend?"]], a.next); }) },
      { goal: "Collect Rook's quarter from the meeting house", at: 'rook', talk: [['Speaker Rook', 'All in favour? ...All of you? That has never happened. Somebody write that down.'], ['Speaker Rook', 'I blamed Aurel for the Chain my whole life. It was the first thing I was taught. I never once asked who taught the teacher.']], then: (a) => { a.give('seal2'); a.next(); } },
      { goal: "You've finished Liberty Quay. Try Kitty's lamp race, or travel on", end: true },
    ],
  },

  sunspire: {
    name: 'Sunspire', about: 'Capital of Solhaven. A river, a bazaar and a pyramid you can go inside.', build: sunspire, start: 4, music: 'story', left: { map: true }, right: { need: 'The Glass Desert. They say it was sand, until something flew over it' }, quarter: 'seal3', level: 3,
    people: [
      { id: 'boat', name: 'Kheti', c: 84, ...G, hat: 'straw', about: 'Ferryman', lines: ['The river runs off the edge and comes back as rain. My grandfather said somebody BUILT that. A pump, he said, as big as a town.'] },
      shop('bazaar', 'Quill', 60, 'bazaar', ['For you, a special price. Higher than usual.', "Skystone? I used to sell it by the cart. Then one buyer took all of it. I never saw a face. Just a very polite brass bird, with a purse."], { ...G, hat: 'cap', about: 'Merchant' }),
      shop('sunsmith', 'Nebet', 72, 'sunsmith', ['Bronze for soldiers. Gold for soldiers who want to be looked at.'], { ...G, hat: 'none', about: 'Metalworker' }),
      { id: 'sena', name: 'Sena', c: 122, ...G, hat: 'hood', about: 'Architect. Reads walls', lines: ['This pyramid is older than Year 1. I can prove it by the wear on the steps. I cannot find a single word about who built it. That is not how builders behave.', 'The wall in the star room shows five rulers holding hands. Somebody chipped off the fifth. They were careful to leave the hand.'] },
      { id: 'amun', name: 'Queen Amunet', c: 259, ...G, hat: 'crown', cape: true, about: 'Queen of Solhaven', lines: ['A tomb is a letter to people you will never meet. Mine will say: we should have asked.'] },
      { id: 'child', name: 'Tia', c: 212, ...G, tall: .8, hat: 'none', about: 'Climbs things', lines: ['I climbed all four pillars! From the top one you can see a light under the clouds. It moves. It goes round and round, like it is looking for something.'] },
    ],
    things: [{ id: 'sign1', kind: 'sign', c: 129, lines: ['THE HOUSE OF THE LONG SLEEP. Wipe your feet.'] }, { id: 'wall', kind: 'sign', c: 168, r: 25, from: 2, lines: ['Painted on the wall: "The star is awake before anyone. The moon follows her. The sun is always late."'] },
      { id: 'lsun', kind: 'lever', c: 154, r: 14, from: 2, to: 3, lever: 'sun', name: 'Sun lever' }, { id: 'lstar', kind: 'lever', c: 157, r: 14, from: 2, to: 3, lever: 'star', name: 'Star lever' }, { id: 'lmoon', kind: 'lever', c: 171, r: 15, from: 2, to: 3, lever: 'moon', name: 'Moon lever' },
      { id: 'c1', kind: 'chest', c: 173, r: 25, coins: 25 }, { id: 'c2', kind: 'chest', c: 224, coins: 35 }],
    items: [{ id: 'tab1', kind: 'tablet', c: 186, r: 26, from: 1 }, { id: 'tab2', kind: 'tablet', c: 147, r: 19, from: 1 }, { id: 'tab3', kind: 'tablet', c: 162, r: 12, from: 1 }],
    coins: [[27, 0], [40, 0], [51, 0], [78, 0], [136, 0, 26], [140, 0, 26], [144, 0, 26], [151, 1, 26], [165, 0, 26], [171, 0, 26], [190, 0, 26], [160, 0, 19], [155, 0, 19], [166, 0, 12], [216, 0], [220, 0], [236, 0], [244, 0], [273, 0]],
    fights: { tomb: { c: [129, 200], near: 164, r: 26, from: 1, foes: [['Nub', 178, 60, {}, 26], ['Sef', 183, 55, {}, 26]], allies: [], side: 'ember', level: 'easy', music: 'battle2', xp: 90, coins: 40, brief: 'Clear the tomb robbers out of the corridor', talk: [['Nub', 'Oh good, more people. Is this one with us, Sef?'], ['Sef', 'Nobody is with us, Nub. We are tomb robbers.']], won: [['Sef', 'Keep it! Keep it all! It is haunted anyway!'], ['', 'They leave a cold coin behind. That makes one more.']], gift: 'coin3' } },
    quest: [
      { goal: 'Talk to Sena, outside the pyramid', at: 'sena', talk: [['Sena', 'You want the quarter? It is in there. My queen locked it in her own tomb, so nobody could ask for it until she was too dead to say no.'], ['me', 'Is she...?'], ['Sena', 'Very much alive. She lives over there. She likes to plan.'], ['Sena', 'Three tablets open the star room. I would go myself, but there are robbers in the corridor, and I am an architect.']] },
      { goal: 'Find the 3 tablets inside the pyramid', get: ['tab1', 'tab2', 'tab3'] },
      { goal: 'Pull the three levers in the star room, in the right order', levers: ['star', 'moon', 'sun'], then: (a) => a.event('quake', () => a.say([['', 'Star. Moon. Sun. A stone slides back, and there is the quarter, with a note: "Well done. Come and have tea. A."'], ['', 'Behind it, on the wall, five rulers hold hands. One has been chipped away.']], () => { for (const k of ['tab1', 'tab2', 'tab3']) a.take(k); a.give('seal3'); a.next(); })) },
      { goal: 'Have tea with Queen Amunet, at the palace', at: 'amun', talk: [['Queen Amunet', 'You solved it! Forty years I have waited for somebody to read the wall. Sugar?'], ['me', 'Who was the fifth ruler?'], ['Queen Amunet', "A friend. She was called the Maker. She said the islands were falling because we were all pulling on the same rope, and that she could build something to hold it for us."], ['Queen Amunet', 'She was reading, too. About the Blank. What came before Year 1. She told me she had nearly got to the first page.'], ['Queen Amunet', "We were frightened of it. So we voted, and we cut her rope. All four of us. Then we went home and told our children a different story."], ['me', 'You cut the Chain.'], ['Queen Amunet', 'We cut the Chain. Drink your tea, dear. It is easier to be angry with something warm.']], then: (a) => a.next() },
      { goal: "You've finished Sunspire. Climb the pillars, or travel on", end: true },
    ],
  },

  emberfell: {
    name: 'Emberfell', about: 'Capital of Cindral. Turf halls and longships under a smoking mountain.', build: emberfell, start: 4, music: 'bridge', left: { map: true }, right: { need: 'Only cloud from here. Far below, something ticks' }, quarter: 'seal4', level: 4,
    people: [
      { id: 'skeg', name: 'Skeg', c: 50, ...C, hat: 'hood', about: 'You have met', lines: (a) => (a.step >= 4 ? ["I thought it was take it or go without. Turns out there's a third one. Asking. Who knew."] : ['Mind the mountain. It is in a mood.']) },
      { id: 'hilda', name: 'Jarl Hilda', c: 191, ...C, hat: 'crown', cape: true, about: 'Leads the clans', lines: ['We were raiders because nobody opened the door when we knocked. It is a poor reason. It was the only one we had.'] },
      shop('ember', 'Runa', 108, 'ember', ['Trade fair, leave friends. Trade unfair, leave quickly.'], { ...C, hat: 'cap', about: 'Trader' }),
      { id: 'skald', name: 'Eyvind', c: 126, ...C, hat: 'hood', about: 'Sings the old songs', lines: ['The song of Evermade has nine verses. A giant who was made, not born. Ships with no sails. A clock that counts down, not up.', 'There are old people on the Listening Stair who write down every tick. They asked me for the ninth verse. They cried when I sang it.', "Nobody sings the ninth. It's just a number, and every year it's one less."] },
      { id: 'cook', name: 'Bera', c: 81, ...C, hat: 'cap', about: 'Cooks for ninety', lines: ['No feast without mushrooms, a horn and a fish. No talking business without a feast. Those are the rules.'] },
      { id: 'bonk', name: 'Bonk', c: 146, ...C, giant: 'cave', tall: 1.25, about: 'Lives in the mountain. Always has', lines: (a) => (a.s.won.cave ? ['Bonk like you. You hit good.', 'Day before Year 1, big light. Everybody forget. Bonk in cave. Bonk NOT forget.', ['me', 'What do you remember?'], 'Tall lady. Metal hands. Very sad. She say sorry to sky. Then tick, tick, tick.', "Bird live on head now. Bird say tall lady still sorry."] : { lines: ['Bonk was here first. Before Jarl. Before song. Before Year 1.', 'You want know what Bonk know? Bonk only tell strong one.'], ask: [['Fight', () => a.fight('cave')], ['Not now', a.done]] }) },
      { id: 'champ', name: 'Torvald', c: 254, ...C, giant: 'viking', tall: 1.2, about: 'Champion of the ring', lines: (a) => (a.step < 3 ? ['Feast first. Then I hit you.'] : { lines: ['Again? I like you. Again!'], ask: [['Fight', () => a.fight('ring')], ['Not now', a.done]] }) },
    ],
    things: [{ id: 'stone1', kind: 'sign', c: 118, lines: ['A rune stone: FIVE LIT THE FIRE. FOUR TELL OF IT.'] }, { id: 'stone2', kind: 'sign', c: 154, lines: ['A rune stone, newer: IF THE MOUNTAIN TICKS, RUN.'] }, { id: 'c1', kind: 'chest', c: 284, coins: 40 }, { id: 'c2', kind: 'chest', c: 167, coins: 15 }, { id: 'door', kind: 'door', c: 144, lines: (a) => (a.has('key') ? ['The key turns by itself. The door says: "NOT YET, {me}." You never told it your name.'] : ['A door in the mountain. No handle. It is not stone, or iron. It is very slightly warm.']) }],
    items: [{ id: 'mush', kind: 'mushroom', c: 160, from: 1 }, { id: 'horn', kind: 'horn', c: 232, from: 1 }, { id: 'fish', kind: 'fish', c: 6, from: 1, up: 50 }],
    coins: [[27, 0], [61, 0], [69, 1], [98, 0], [136, 0], [171, 1], [184, 0], [207, 0], [212, 0], [222, 0], [238, 1], [263, 0], [275, 0]],
    fights: { cave: { c: [101, 167], foes: [['Bonk', 149, 140, { cls: 'brute' }]], allies: ['Dex'], side: 'ember', level: 'normal', music: 'battle2', xp: 110, coins: 60, brief: 'Show Bonk you are strong', won: [['Bonk', 'Ha! Strong one! Sit. Bonk tell you thing nobody know.']] }, ring: { c: [227, 287], foes: (s) => (s.skeg === 'free' ? [['Torvald', 269, 110, { cls: 'brute' }]] : [['Torvald', 269, 110, { cls: 'brute' }], ['Ulf', 278, 60]]), allies: (s) => (s.skeg === 'free' ? ['Dex', 'Skeg'] : ['Dex']), side: 'ember', level: 'normal', music: 'battle', xp: 120, coins: 50, brief: 'Beat the champion of Emberfell', spar: true } },
    quest: [
      { goal: 'Find Jarl Hilda in the great hall', at: 'hilda', talk: (a) => [['Jarl Hilda', 'Anchorguard. On my island. On purpose.'], ...(a.s.skeg === 'free' ? [['Skeg', 'This is the one I told you about. Beat us fair, and then let me go home.'], ['Jarl Hilda', 'THIS one? Hm. Then you may sit. Skeg will stand with you.']] : [['Skeg', 'Took me a month to get home from their jail, thanks to this one.'], ['Jarl Hilda', 'And yet you came here. Brave, or slow. You will have to show us which.']]), ['Jarl Hilda', 'You want our quarter. We talk after a feast. Bera needs mushrooms, a horn and a fish. Guests help.']] },
      { goal: 'Find ember mushrooms, a feasting horn and a smoked fish', get: ['mush', 'horn', 'fish'] },
      { goal: 'Take the food to Bera', at: 'cook', talk: [['Bera', 'Mushrooms, horn, fish! We eat! Sit, sit. Not there, that is the dog.'], ['', 'There is singing. There is a contest about who can carry a table. Dex wins it, and has no idea what to do with his face.'], ['Jarl Hilda', 'Good. Now go and hit Torvald. It is polite.']], then: (a) => { for (const k of ['mush', 'horn', 'fish']) a.take(k); a.next(); } },
      { goal: 'Face Torvald in the ring', at: 'champ', talk: [['Torvald', 'Little one! If you fall off my island, I will be sad for a whole day.']], then: (a) => a.fight('ring', () => a.event('quake', () => a.say([['', 'The mountain shakes. And then, quite clearly, it ticks.'], ['Torvald', 'It has never done that.'], ['Dex', "I've got a door here that knows my name. I don't like it."], ['', 'Where the cliff has cracked, there is a small, light key, and a coin so cold it smokes.']], () => { a.give('coin4'); a.give('key'); a.next(); }))) },
      { goal: 'Talk to Jarl Hilda', at: 'hilda', talk: [['Jarl Hilda', 'Mountains do not tick. Somebody has put something in mine.'], ['me', 'Evermade?'], ['Jarl Hilda', "You know the word. Then you should have this. Our quarter, and my ships, when you go looking. Do not go alone. We all tried alone."]], then: (a) => { a.give('seal4'); a.next(); } },
      { goal: "You've finished Emberfell. Fight Torvald again, or travel on", end: true },
    ],
  },
};
/** Sailing between capitals. Each voyage plays the next line of small talk. */
export const VOYAGE = { name: 'The Second Thoughts', build: skyship, start: 44, seconds: 26,
  captain: { id: 'nat', name: 'Captain Nathaniel', c: 48, nation: 'tide', hat: 'plume', about: 'Of the good ship Second Thoughts' },
  chat: [
    [['Captain Nathaniel', 'Feet dry? Good. Clouds are only a sea that has not made up its mind.'], ['me', "Why is she called the Second Thoughts?"], ['Captain Nathaniel', "I have them every time I leave port. Jump for anything that floats past. It's yours if you catch it."]],
    [['', 'Halfway over, the compass starts to turn. Slowly, and then not slowly.'], ['Captain Nathaniel', "There. Middle of the map. Don't look down. Everybody looks down."], ['', 'Far below the keel, something goes tick. Tick. Tick.'], ['Captain Nathaniel', "My grandfather's chart has an island here. My father's chart has a hole. Mine has a coffee stain, and I did that on purpose."]],
    [['me', "Has anyone ever sailed down there?"], ['Captain Nathaniel', 'A crew from Cogwater did. Came back very polite, with new watches. They would not say who gave them the watches.']],
    [['Captain Nathaniel', 'You know what is older than Year 1? This keel. I had the wood looked at. Four hundred rings.'], ['me', 'So somebody was sailing in the Blank.'], ['Captain Nathaniel', 'Somebody was BUILDING in the Blank. Nobody builds a ship unless there is somewhere to go.']],
  ] };

/** Islands you can see on the map but can't reach yet. */
export const RUMOURS = [['Thistledown', 'Fell eleven years ago. Dex does not talk about it.'], ['Frostlight Isle', 'A light blinks there: three short, one long.'], ['The Glass Desert', 'It was sand, once.'], ['Cogwater', 'A harbour built out of whatever floats up from below. None of it rusts.'], ['The Listening Stair', 'Scholars who dug down until they could hear something, and then stopped digging.'], ['Evermade', 'Scratched out on every map. They say its people got closer to the truth about the Blank Years than anyone.']];
/** What you can change about yourself: [saved value, what it's called]. Colours have no name. The first of each is what you start with. */
export const LOOKS = {
  skin: ['#f0b98d', '#ffe0c8', '#fbd3b0', '#d99a6c', '#c07f50', '#a8683f', '#7a4a2e', '#56321f', '#8fc46a', '#7fa6cf'], tall: [[1, 'Medium'], [.9, 'Short'], [1.1, 'Tall']], stout: [[1, 'Medium'], [.88, 'Slim'], [1.16, 'Sturdy']],
  cut: [['messy', 'Messy'], ['short', 'Short'], ['long', 'Long'], ['pony', 'Ponytail'], ['bun', 'Bun'], ['braids', 'Braids'], ['bob', 'Bob'], ['mohawk', 'Mohawk'], ['bald', 'None']], hair: ['#5a3420', '#23232e', '#8a5a34', '#b5532a', '#e6b85a', '#9a9aa8', '#eeeaf2', '#7a4fd0', '#ef8fbd', '#2fa89c'],
  lids: [['round', 'Round'], ['wide', 'Wide'], ['sleepy', 'Sleepy'], ['lash', 'Lashes']], iris: ['#5a3420', '#3f7fd6', '#3f9a5a', '#c98a2a', '#7a4fd0', '#8a94a8'], brow: [['up', 'Cheerful'], ['flat', 'Calm'], ['cross', 'Fierce'], ['sad', 'Worried']],
  beard: [['none', 'None'], ['stubble', 'Moustache'], ['point', 'Goatee'], ['full', 'Full beard'], ['long', 'Long beard']], extra: [['glasses', 'Glasses'], ['freckles', 'Freckles'], ['scar', 'Scar'], ['patch', 'Eye patch']],
  wear: [['tunic', 'Tunic'], ['coat', 'Coat'], ['dress', 'Dress'], ['apron', 'Apron'], ['robe', 'Robe'], ['kilt', 'Kilt'], ['fur', 'Furs']], top: ['#8b7bff', '#2fc4bc', '#eeb33f', '#f0604d', '#62b65a', '#ef8fbd', '#5b8fe6', '#e8e4da', '#6b4630', '#3f4658'], trim: ['#5546d6', '#12857f', '#a8740f', '#ab2f20', '#357a38', '#b04f82', '#2f559e', '#fff4e0', '#ffce4a', '#2b2e44'], legs: ['#6a6480', '#5d4330', '#33363f', '#4a5a8a', '#5d7a5a', '#e8d9b8'],
  hat: [['band', 'Headband'], ['bare', 'Nothing'], ['straw', 'Straw hat'], ['cap', 'Felt cap'], ['hood', 'Hood'], ['bandana', 'Bandana']], neck: [['scarf', 'Scarf'], ['none', 'Nothing'], ['beads', 'Beads']],
};
/** Experience needed to leave a level, and what each level lets you pick. */
export const need = (level) => 40 + level * 40;
export const BOOSTS = { heart: ['Tougher', '+15 health'], might: ['Stronger', '+8% damage'], feet: ['Quicker', '+12% steps in fights'], mind: ['Wiser', '+1 mana', 'mage'] };

/** What the adventure is called, part by part, in the journal. A part with no island isn't built yet. */
export const PARTS = [
  { name: 'The Polite Letter', isle: 'mirrormere', about: 'A small island is sinking, and somebody has to join up.' }, { name: 'A Word With the King', isle: 'highcrown', about: 'Highcrown has the bridges. Highcrown wants a reason.' },
  { name: 'Three Short of a Lamp', isle: 'quay', about: 'Somebody is stealing the light out of Liberty Quay.' }, { name: 'The House of the Long Sleep', isle: 'sunspire', about: 'A queen, a pyramid, and a wall with a hole in it.' }, { name: 'Hit Torvald, It Is Polite', isle: 'emberfell', about: 'The raiders want to know what sort of guest you are.' },
  { name: 'The Bell Under the Clouds', hint: 'coin4', about: 'Four cold coins, one missing piece, and a long way down.' }, { name: 'Three Short, One Long', hint: 'light', about: 'Somebody on Frostlight Isle is asking for help. Or giving a warning.' }, { name: 'The Glass Desert', hint: 'glass', about: 'It was sand, until something flew over it.' }, { name: 'What the Tide Brings Up', hint: 'cogwater', about: 'Cogwater is built from pieces of Evermade that float up in the night. Somebody has started sending them back.' }, { name: 'The Listening Stair', hint: 'stair', about: 'A tower that goes down instead of up. They have been writing down the ticking for sixty years.' }, { name: 'Evermade', hint: 'evermade', needs: 12, about: 'They came closer than anyone to finding out what is in the Blank. Then they were gone.' },
];

/**
 * The notebook: stories people tell about Evermade and the edges of the map. Talking to that person writes it down.
 * They're meant to disagree. The true history is in docs/cloudreach-guide.md.
 */
export const LORE = {
  wick: 'Wick was eight, lived in Evermade, and had a pen friend. The last letter says: I will be wherever we end up. (Five letters, and the King)',
  bonk: "Bonk, in the mountain at Emberfell, says the day before Year 1 there was a big light and everybody forgot. A tall lady with metal hands said sorry to the sky. Bonk was in a cave, so Bonk remembers.",
  grubb: "Grubb's watch came out of the clouds near Cogwater. It runs backwards. Grubb thinks something opens when it reaches nothing.",
  maud: 'The lamps lit themselves and the doors knew your name. (Maud. She also says the moon is a cheese.)', hob: 'Its coins never warm up. One made the whole lake hum. (Hob)', lena: 'Compasses go round and round above the middle of the map, and birds fly the long way. (Lena)',
  guard: 'It had guards made of metal who never slept. (Gate guard)', smith: 'Gwen was paid to forget a hinge that shut itself. She has not forgotten it.', tailor: 'They made a coat that changed colour when it was sad. (Fitch)', nan: 'They built a bird that sang your thoughts and a door that led to yesterday. Or a heart for the sky. All the lights went out in one night. (Nan Tuppence, and her sister)', mapper: 'Every old map has been scratched in the same place. (Orrin)', inn: 'A bell rings under the clouds at midnight. (Big Tam)',
  prue: 'A page is missing from the school books at Liberty Quay. (Prudence)', ben: 'Their lamps had lightning in them, in a jar. (Ben)', nat: 'Compass and watch both stopped, and something down there kept ticking. (Captain Nathaniel)',
  blank: 'It is Year 212. Every record in all four kingdoms starts on the same morning, Year 1. Before that is the Blank. (Prudence)', cogwater: 'Cogwater fishes up pieces of Evermade and builds houses out of them. (Hettie)', stair: 'On the Listening Stair they write down every tick from below. The ninth verse made them cry. (Eyvind)', page: 'The Maker was reading about the Blank. She had nearly got to the first page. (Queen Amunet)',
  boat: 'Somebody built the pump that turns the river into rain. (Kheti)', bazaar: 'All the skystone was bought by a very polite brass bird. (Quill)', sena: 'Five rulers holding hands. One has been chipped off the wall. (Sena)', amun: 'The fifth ruler was called the Maker. The other four cut her rope. (Queen Amunet. She was there.)', child: 'A light goes round and round under the clouds, like it is looking for something. (Tia)',
  skald: 'A giant who was made, not born. Ships with no sails. A clock that counts DOWN. (Eyvind)', osric: 'The King saw it when he was eight. His father told him he had dreamed it.', stone2: 'IF THE MOUNTAIN TICKS, RUN. (A rune stone. A newer one than the rest.)',
};
/** Talking to some people teaches you more than one thing. */
export const ALSO = { prue: ['blank'], dock: ['cogwater'], skald: ['stair'], amun: ['page'], lena: ['cogwater'] };
/** What reading a sign or meeting an edge of the map puts in the notebook. */
export const EDGES = { 'mirrormere:left': ['fallen', 'Thistledown is gone. The planks still point at it.'], 'quay:right': ['light', 'Frostlight Isle blinks: three short, one long. No ship will go.'], 'sunspire:right': ['glass', 'The Glass Desert was sand, until something flew over it.'], 'emberfell:right': ['below', 'Past Emberfell there is only cloud, and something ticking.'] };

/** Shown on the clouds while an island is being got ready. */
export const TIPS = ['Hold jump to go higher.', 'Everybody has something to say. Some of it is even true.', 'If you fall off, the clouds push you back up. They are used to it.', 'Shops will let you try a hat on before you pay for it.', 'Watch for a small brass bird. It is watching for you.', 'A health potion only helps if you remember you have one.', 'Potions, hats and stories are all in your bag.', 'Purple sparks mean the way is shut. For now.', 'Old coins should not be cold.', 'You can change your look again from your bag.', 'Most doors open. People leave their things lying about.', 'Try the upstairs. People hide things upstairs.'];

/** People who stroll about: [from column, to column, nation, hat, height]. */
export const FOLK = {
  mirrormere: [[9, 65, 'vanguard', 'straw', 1.02], [108, 137, 'vanguard', 'cap', .95]], highcrown: [[93, 158, 'vanguard', 'cap', 1], [129, 202, 'tide', 'hood', .96], [179, 255, 'vanguard', 'helm', 1.04], [270, 327, 'vanguard', 'helm', 1.05]],
  quay: [[39, 112, 'tide', 'cap', 1], [126, 210, 'tide', 'none', .95], [146, 207, 'sunforge', 'hood', 1.03], [220, 249, 'tide', 'cap', .84]], sunspire: [[19, 82, 'sunforge', 'none', 1], [40, 81, 'sunforge', 'hood', .98], [206, 210, 'sunforge', 'helm', 1.05], [228, 282, 'sunforge', 'plume', 1.04]],
  emberfell: [[24, 86, 'ember', 'helm', 1.08], [96, 157, 'ember', 'hood', 1], [166, 231, 'ember', 'helm', 1.05], [242, 289, 'ember', 'none', 1.1]],
};
/** What they say as you walk past. */
export const GOSSIP = {
  mirrormere: ['The clouds were closer this morning. Were they closer?', 'My gran had a lamp from Evermade. It never went out. She buried it.', 'If Evermade was real, where did it GO?', 'Nice weather for sinking.'],
  highcrown: ['Never say the E word near the castle.', 'My uncle says Evermade had a train that flew. He says it flies still.', 'They built a man out of brass, and he was kinder than the king. That is how I heard it.', 'It did not fall. It was TOLD to fall.', 'The castle was here when we got here. Nobody likes it when you ask who "we" is.', 'My gran says before Year 1 there was a Year 0, and we are not to talk about it.', 'Three hundred islands. I counted two hundred and ninety-eight last night.'],
  quay: ['Evermade had a machine that voted for you. No wonder they lost it.', 'My lamp went out and I swear I heard ticking.', 'I heard the Maker never died. I heard she never could.', 'They could grow a house from a seed. A HOUSE.', 'Before Year 1 we were all one country. Or all asleep. It depends who you ask.', 'Somebody is buying stone. All the stone.'],
  sunspire: ['The Maker drank tea with our queen. Two sugars, in a cup that stirred itself.', 'There was a gate there that opened somewhere else. Not another island. Somewhere ELSE.', 'The desert past the edge is glass. Nobody asks what was hot enough.', 'I saw a brass bird count the pillars. Then it counted me.'],
  emberfell: ['The giant is asleep. Do not wake the giant.', 'Evermade made weapons too. That verse gets sung quietly.', 'My axe hums near the mountain.', 'The number in the ninth verse is twelve now. Last year it was thirteen.', 'If it was so clever, why is it gone?'],
};
