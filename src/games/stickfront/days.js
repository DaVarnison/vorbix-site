// What people do all day.
// Everybody here has a day, and all the days run off one clock, which keeps going while you're somewhere else. So two people can meet, and you can follow somebody to see where they go.
//   stops   [when, where, doing, more], in seconds since the day began. They set off then, on foot, and stay until the next one.
//   where   a column on the street, or 'home', or a room: 'inn 16' is 16 along in the inn. They really are in there, if you go in.
//   doing   a pose from world/figures.js. sit needs a bench under it, or a stool. A 1 or -1 in `face` turns them to look at something.
//   door    where they come out on to the street, if their own front door is on a roof or under it
//   more    say: thinking aloud, heard as you pass. talk: a conversation in TALKS, if whoever it's with has turned up. lines: what they say here, instead of the usual.
// Nobody who keeps a shop or pays you for work ever leaves it. Anybody you've been sent to find stays in the usual place until you've found them.

export const DAY = 600, PACE = 1.7;
/** The daytime in hours.js is longer than the days here, so they are played slower, and people walk a bit quicker through them to come out the same. */
export const HURRY = 1.5;

export const DAYS = {
  highcrown: {
    nettie: { stops: [[0, 'home'], [90, 173, 'idle', { say: ['One turnip each. And one for whoever turns up.'], talk: 'market', lines: ['It is my day for the market. Six turnips, and a word with everybody. The word takes longer.', 'You could carry this. No? You were quicker than that at nine.'] }], [230, 48, 'idle', { say: ['...eleven, twelve. Who has had my cabbage?'] }], [320, 'home'], [470, 34, 'idle', { say: ['Pip! PIP! Supper! And bring in whatever that is!'] }], [510, 'home']] },
    tobin: { stops: [[0, 'home'], [130, 26, 'kneel', { say: ['Who puts ONE nail in a fence?'], lines: ['This fence has one nail in it. ONE. I think it was me. I was nine.'] }], [260, 8, 'hold', { say: ['That is a good plank. That is a shelf, that is.'], lines: ['I am only looking at the plank. I am not going to do anything. ...I might do something.'] }], [330, 'home'], [400, 57, 'point', { talk: 'hinge', face: 1, lines: ['The school door sticks. It has stuck since I went here. I used to be glad about it.'] }], [500, 'home']] },
    goat: { v: 1.2, stops: [[0, 'home'], [60, 45, 'idle'], [180, 83, 'idle'], [290, 70, 'idle'], [420, 30, 'idle'], [530, 'home']] },
    pip: { v: 2.1, stops: [[0, 'home'], [66, 42, 'kneel', { face: 1, say: ['Do not look round, goat. I am not here.'], lines: ['Shh. I am following the goat. It does not know.', 'It might know.'] }], [186, 79, 'kneel', { face: 1, say: ['It is going to try the gate. It is GOING to.'], lines: ['It tries the gate every single day. I think it is very brave. Or it forgets.'] }], [300, 63, 'kneel', { say: ['What are you even THINKING about?'], lines: ['I asked Prudence if goats can be adventurers. She said to write it down, and then it would be homework.'] }], [426, 26, 'cheer', { face: 1, say: ['It came BACK! It went all the way round, and it came back!'] }], [480, 'home']] },
    guard: { stops: [[0, 'home'], [176, 'home', 'point', { face: -1, talk: 'goat' }], [290, 99, 'idle', { say: ['Four hundred steps. Then I turn round.'] }], [370, 'home']] },
    prue: { stops: [[0, 'school 4.6', 'point', { lines: ['Shh. They are copying it out. "The wind lent us the loft." Forty times.', 'It was only going to be ten. Then Tobias asked who it was going to want it back.'] }], [196, 178, 'sit', { talk: 'lunch', lines: ['This is my lunch. I have eleven minutes, and one of those was you.'] }], [330, 61, 'idle', { talk: 'hinge', face: -1 }], [450, 'home', 'idle', { say: ['Goodnight, Tobias. That is the WINDOW, Tobias.'] }]] },
    pendle: { door: 190, stops: [[0, 'home'], [150, 187, 'idle', { face: 1, say: ['No. Straight as a ruler. So what is it that is NOT?'], lines: ['I come down once a day, to look at her from the front. She is perfectly straight.', 'Do not look at the street, though. If you look at the clock and then you look at the street, you will want to sit down.'] }], [205, 180, 'sit', { face: -1, talk: 'lunch', lines: ['Prudence has an egg, and I have the other half of an egg. We have never talked about it. It just worked out like that.'] }], [330, 'home']] },
    lena: { stops: [[0, 'home'], [140, 'guardhall 9', 'hold', { lines: ['Post for the Guild. Nine for Tully, two for the General, and one that only says "Him". I am leaving that on the counter and walking away.'] }], [290, 214, 'idle', { say: ['Room two. Again. I just push it under the door.'], lines: ['There is a letter every week for room two, in the inn. No stamp. I have never carried one. They are just in the bag.'] }], [380, 'home']] },
    dolly: { stops: [[0, 'home'], [250, 288, 'hold', { face: 1, talk: 'bowls', lines: ['Four bowls. He laid the table for five again. So you see, there is always some left over.', 'He asked me to put more pepper in. He does not even LIKE pepper.'] }], [360, 'home']] },
    dex: { stops: [[0, 'home'], [100, 279, 'idle', { face: 1, say: ['Play the one about the baker! ...Any one about a baker!'], lines: ['I asked Fenn for a song about soup. There are none. In two hundred and twelve YEARS.'] }], [235, 291, 'idle', { face: -1, talk: 'bowls' }], [360, 277, 'sit', { say: ['Best bench in the city, this. You can not see any edges from it.'], lines: ['I come and sit here after. You can not see an edge from this bench. I checked them all.'] }], [500, 'home']] },
    sill: { stops: [[0, 'home', 'sit'], [60, 185, 'kneel', { say: ['...under the flat one. Right.'], lines: ['I dropped something. Under this stone. In an envelope.', 'You did not see me.'] }], [96, 'home', 'sit'], [330, 185, 'kneel', { say: ['Oh. OH. Well. That is very nice.'], lines: ['It says "Ditto". It is in the good ink, though.'] }], [370, 'home', 'sit'], [450, 'inn 16', 'sit', { lines: ['I am having my supper. By myself. That chair just happens to have somebody in it.'] }]] },
    jory: { stops: [[0, 'home', 'sit'], [200, 185, 'kneel', { say: ['"Heron, by the ducks." ...There were two. I will tell them there were two.'], lines: ['I am looking for a coin. I drop one here every day. It is a problem that I have.'] }], [240, 'home', 'sit'], [462, 'inn 18.8', 'sit', { lines: ['Every other table was full. ...It was when I came in.'] }]] },
    corrie: { stops: [[0, 'home'], [120, 193, 'sit', { talk: 'knee', lines: ['I like to sit where I can see them go out. I count them. Then I am still here, by accident, when they come back.'] }], [400, 'home']] },
    nim: { stops: [[0, 'home', 'sit'], [128, 196, 'idle', { face: -1, talk: 'knee' }], [250, 247, 'aim', { face: 1, say: ['And ROLL, and... ow. And roll.'], lines: ['I am practising. Do not tell Captain Wren that the target won.'] }], [420, 'home', 'sit']] },
    lark: { stops: [[0, 209, 'hold', { say: ['Keep still, duck. ...The other duck.'], lines: ['Ducks. For practice. If you can do a duck, then you can do an island. An island hardly ever puts its head under.'] }], [180, 325, 'hold', { face: 1, say: ['There was one more, out there, on Tuesday.'], lines: ['I do the far ones from here. There were eleven, last time I came out. I am sure there were eleven.', 'It is only that I can not make it come to eleven.'] }], [440, 'home']] },
    hawser: { v: 1.4, door: 164, stops: [[0, 'home'], [300, 'inn 20.4', 'sit', { lines: ['One pie, and up here, where it is quiet. I can still hear them, mind. Number twelve is flat.'] }], [440, 'home']] },
  },
  rootholm: {
    tilly: { stops: [[0, 'home'], [180, 78, 'kneel', { say: ['There you are, dear. Mind, it is hot.'], lines: ['It is only a bowl for the tree. My gran always did it.', 'I do not stop to see. She said that it would be rude.'] }], [240, 'home']] },
    juno: { stops: [[0, 'home'], [100, 34, 'idle', { face: -1, talk: 'socks', lines: ['I am buying socks. For the patients. All right, I am ARGUING about socks.'] }], [230, 50, 'idle', { face: 1, talk: 'throat' }], [330, 'home']] },
    crier: { stops: [[0, 'home'], [60, 92, 'cheer', { say: ['VOTE TODAY! ON WHEN TO HAVE THE VOTE!'] }], [160, 21, 'cheer', { say: ['SHIP IN! OR POSSIBLY A CLOUD!'] }], [236, 'home', 'idle', { face: -1, talk: 'throat' }], [440, 70, 'cheer', { say: ['IT IS SIX O\'CLOCK! NOBODY HAS OBJECTED!'] }], [520, 'home']] },
    nat: { stops: [[0, 'home'], [240, 27, 'idle', { face: 1, say: ['That is a fair price for a rope. I will be taking none.'], lines: ['I like to come and look at the ropes. I have ropes. It is just nice to see other ones.'] }], [380, 'home']] },
    racer: { v: 4.4, stops: [[0, 'home'], [40, 104, 'idle', { face: -1, say: ['Eleven! ...Eleven and a bit.'] }], [90, 'home', 'idle', { say: ['Slower! How was that SLOWER?'] }], [200, 22, 'idle', { say: ['Touched it! Doing it again!'] }], [240, 104], [300, 'home'], [450, 104], [490, 'home']] },
  },
  sunspire: {
    sena: { stops: [[0, 'home'], [120, 131, 'kneel', { face: 1, say: ['Two fingers deep. In solid stone. How many FEET is that?'], lines: ['Look at this step. Worn two fingers deep. I have done the sum three times, and I do not like it any of the three.'] }], [280, 113, 'hold', { face: 1, say: ['Whose face were you, then?'] }], [420, 'home']] },
    child: { v: 2.4, stops: [[0, 'home'], [70, 230, 'point', { face: 1, say: ['That one has a wobbly bit. That is the BEST one.'] }], [200, 218, 'cheer', { say: ['I can see my house from here! I am only standing on a rock!'] }], [330, 233, 'kneel', { say: ['Hello, beetle. Do you want to go up?'] }], [450, 'home']] },
    boat: { stops: [[0, 'home'], [210, 38, 'hold', { face: 1, say: ['It is onions again. It is ALWAYS onions.'], lines: ['I came home to say sorry. I have forgotten which thing it was for. I am going to say it anyway, and see which one she nods at.'] }], [380, 'home']] },
  },
  emberfell: {
    hilda: { stops: [[0, 'home'], [150, 84, 'idle', { face: -1, talk: 'ladle', lines: ['I eat what they eat, when they eat it. If the Jarl gets hers first, nobody tells her that it is cold.'] }], [330, 'home']] },
    cook: { stops: [[0, 'home'], [400, 31, 'hold', { say: ['That one. No, the one that looks surprised.'], lines: ['I pick the fish myself. You look them in the eye. If you feel sorry, it is a good one.'] }], [520, 'home']] },
    ulf: { stops: [[0, 'home'], [110, 250, 'cheer', { face: 1, talk: 'boast', lines: ['I have come to tell Torvald that I could beat him. I do it every day. He makes me a cup of tea.'] }], [300, 199, 'proud', { say: ['Nine years running. NINE. ...Eight and a half.'] }], [420, 'home']] },
    champ: { stops: [[0, 'home'], [300, 260, 'hold', { say: ['There. Now you can see your face in it, Little Ole. Eleven seconds. Very brave.'], lines: ['I polish the shields. One for everybody who lost. It is only fair. They did half of the work.'] }], [470, 'home']] },
  },
};

/** Bits of other people's conversations. You only hear them if you're walking past. Each is who, and what. at is the second the first line is said, if they're both there by then. */
export const TALKS = {
  market: { at: 150, with: ['nettie'], say: [['nettie', 'That is not a turnip. That is a pebble with a leaf on.'], ['nettie', 'Two coins? I raised you to do better than that. ...I did, you know. You were the one who ate soap.']] },
  goat: { at: 205, with: ['guard', 'goat'], say: [['guard', 'No.'], ['guard', 'No. We had this yesterday.'], ['guard', 'Do not look at me like that. I do not make the rules.'], ['guard', '...I will say hello to him for you. Go on.']] },
  lunch: { at: 262, with: ['prue', 'pendle'], say: [['prue', 'You have the yellow today.'], ['pendle', 'You had it yesterday.'], ['prue', 'Tobias asked me why the clock is slow.'], ['pendle', 'What did you say?'], ['prue', 'I said that it is thinking.'], ['pendle', '...That is better than what I have got.']] },
  hinge: { at: 425, with: ['tobin', 'prue'], say: [['prue', 'It is only a little bit stuck.'], ['tobin', 'A little bit stuck is how it starts.'], ['prue', 'Tobin. You are not going to put a shelf on it.'], ['tobin', '...Not a BIG one.']] },
  bowls: { at: 288, with: ['dolly', 'dex'], say: [['dolly', 'One each. And that one is for the gate.'], ['dex', 'I AM at the gate.'], ['dolly', 'You are at the gate every night, and you do not work at the gate.'], ['dex', 'He laid five again?'], ['dolly', 'He laid five again. Eat it while it is hot.']] },
  knee: { at: 150, with: ['corrie', 'nim'], say: [['nim', 'And then what did you do?'], ['corrie', 'I ran away.'], ['nim', 'But in the book it says...'], ['corrie', 'I wrote the book. I ran away, and then I wrote the book.'], ['nim', '...Can you teach me that?'], ['corrie', 'Which bit?']] },
  socks: { at: 128, with: ['juno', 'dock'], say: [['juno', 'Four pairs. For the sick.'], ['dock', 'Who is sick?'], ['juno', 'They are going to be, if they have not got any socks.'], ['dock', 'I put some by for you on Monday. Do not make a speech about it.']] },
  throat: { at: 260, with: ['juno', 'crier'], say: [['juno', 'Say "aah".'], ['crier', 'AAAAAAAAAH!'], ['juno', 'There is nothing wrong with you at all.'], ['crier', 'NOTHING WRONG WITH ME! JUNO SAYS SO!'], ['juno', 'I did this to myself.']] },
  ladle: { at: 232, with: ['hilda', 'cook'], say: [['cook', 'Get to the back.'], ['hilda', 'I am the Jarl.'], ['cook', 'Then you know where the back is.'], ['hilda', 'Hah! ...Is that the fish?'], ['cook', 'It is the fish if you get to the back.']] },
  boast: { at: 142, with: ['ulf', 'champ'], say: [['ulf', 'I could beat you with ONE hand.'], ['champ', 'Which one?'], ['ulf', '...I had not picked.'], ['champ', 'Milk?'], ['ulf', 'Two sugars. And I could beat you with NONE.']] },
};

/** What somebody is meant to be doing at this moment of the day, and for how long. */
export function stopAt(isle, id, t) {
  const D = DAYS[isle]?.[id]; if (!D) return null; const T = ((t % DAY) + DAY) % DAY, n = D.stops.findLastIndex((q) => q[0] <= T), [at, where, pose, more] = D.stops[n], prev = D.stops[(n + D.stops.length - 1) % D.stops.length], m = typeof where === 'string' ? where.match(/^(\w+) ([\d.]+)$/) : null;
  return { n, since: T - at, where, room: m?.[1] ?? null, x: m ? +m[2] : null, pose: pose ?? null, v: (D.v ?? PACE) * HURRY, prev: prev[1], ...more };
}
/** The line being said just now in a conversation, or null: [who, words]. */
export function overheard(key, t) { const K = TALKS[key], i = Math.floor((((t % DAY) + DAY) % DAY - K.at) / 4.2 * HURRY); return K.say[i] ?? null; }
