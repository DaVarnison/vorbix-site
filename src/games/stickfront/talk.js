// Talking to people.
//   ask     what you can ask: { q: what you say, a: what they say, when(s) }. Two on the screen at a time, the first in the list first. You get two in one talk, and the rest keep until next time.
//   yours   what they ask YOU, once: { w, say: [[what you say, how, what they say]] }. How is warm, joke or hush, and they remember it.
//   then    the first thing they say when you come back, by how you answered
//   again   what they say when you come back with something still to ask
//   busy    why they have to go. Everybody has something else on.
// Answers are lines, like everywhere else: a string is them, ['me', words] is you, ['', words] is nobody.
// NOTICE is what people say when they see something about you. Each line is said once. It's rare on purpose: mostly people have their own things to think about.

const cls = (k) => (s) => s.cls === k;
export const CHATS = {
  pip: {
    ask: [
      { q: 'What do you want to be?', a: ['Tall.', 'And then an adventurer. Tobin says you have to do them in that order.'] },
      { q: 'Are you all right, really?', a: ['I am fine. I checked your bed this morning. It was only to see if it was still there.', ['me', 'I always come back up.'], 'I KNOW that. I was checking the BED.'] },
      { q: 'What did you do today?', a: ['I followed the goat for two hours. It went all the way round the green and came back to where it started.', 'I think it knew.'] },
    ],
    yours: { w: 'When you are out there. All by yourself. Is it scary?', say: [
      ['Yes. I go anyway.', 'warm', 'Oh. ...I thought you had to stop being scared first. That is much better. I can do that NOW.'],
      ['Not as scary as Nettie\'s porridge.', 'joke', 'NOTHING is as scary as the porridge! It had a SKIN on it, and the skin MOVED!'],
      ['Do not worry about it.', 'hush', 'That is what Nettie says when it IS scary.']] },
    then: { warm: 'I went down to the cellar with no lamp. I was scared, and I went ANYWAY. There was only a bucket.', joke: 'The porridge has been buried. Tobin said a few words.', hush: 'I asked Dex if it is scary. Dex said yes. So you could just have SAID.' },
    again: ['You are back! I had more things to say, and I saved them.'], busy: 'I have to go. I left the goat in charge of something.',
  },
  nettie: {
    ask: [
      { q: 'Do you ever wish you had not opened the door?', a: ['Never. Not one night. Not the night with the bees.', 'You open it, and somebody is there, and that is your life. It was a lovely surprise.'] },
      { q: 'How many of us have there been?', a: ['Thirty-one. I could do you the names in order, and what each of them would not eat.', 'You were beetroot.'] },
      { q: 'Who taught you to cook?', a: ['Nobody did, dear. I thought that was clear.'] },
    ],
    yours: { w: 'Are you eating? Tell me the truth. I will know.', say: [
      ['Properly. I promise.', 'warm', 'Good. That is all I wanted. I can sleep on that.'],
      ['I had half a biscuit on Tuesday.', 'joke', 'HALF a... sit down. No. SIT. I am getting a pan.'],
      ['Mostly.', 'hush', 'Mostly. I have raised thirty-one children, and I know what is in the other half of mostly.']] },
    then: { warm: 'You look well. You said you would, and you do.', joke: 'Whole biscuits. In your bag. I put them there while you were talking. Do not argue.', hush: 'I am not asking about the eating. I am only looking at you, and drawing my own conclusions.' },
    again: ['Back already? Good. Wipe your feet.'], busy: 'Something is burning. I had better go and see which thing.',
  },
  tobin: {
    ask: [
      { q: 'Why shelves?', a: ['When I came here I had one bag, and nowhere to put it. So I made somewhere.', 'After that people kept having bags.'] },
      { q: 'Could you fix an island?', a: ['I have thought about it. I would want a very long ladder and somebody to hold the other end.', ['me', 'I would hold it.'], 'I know. That is the only part of the plan I have got.'] },
      { q: 'Is that chair safe?', a: ['It is a very good chair, as long as nobody uses it.'] },
    ],
    yours: { w: 'If something is broken, do you mend it, or do you make a new one?', say: [
      ['Mend it. Every time.', 'warm', 'Good. The new one never knows where it is supposed to live.'],
      ['Put a shelf on it.', 'joke', 'You were listening! All those years! You were LISTENING!'],
      ['Depends what it is.', 'hush', 'That is the right answer. It is also what people say just before they throw something out.']] },
    then: { warm: 'I mended the lid of the piano. We do not have a piano. But when we do.', joke: 'I put a shelf on the goat. It did not take.', hush: 'It was the kettle I was asking about. I mended it.' },
    again: ['Hold this. No, the other end. Now, what were you going to ask?'], busy: 'I can hear something leaning. Excuse me.',
  },
  prue: {
    ask: [
      { q: 'Why are there no books from before?', a: ['There are three answers to that. One is damp. One is mice.', 'The third is that I asked it at a dinner once, and was not asked to dinner again.'] },
      { q: 'Was I a good pupil?', a: ['You asked why nine hundred times. I counted. I had a tin with buttons in it.', 'It is the best tin I have.'] },
      { q: 'Is Tobias all right?', a: ['Tobias is going to be King, or go to jail. I have told his mother to buy a coat that works for both.'] },
    ],
    again: ['Hands down. Not you, dear, you may ask.'], busy: 'It has gone quiet in there. That is never good. Excuse me.',
  },
  lena: {
    ask: [
      { q: 'What is it like up there?', a: ['Loud, then quiet. There is a bit over Halfpenny where the wind just stops. You can hear your own watch.', 'I do not have a watch.'] },
      { q: 'Do you read the postcards?', a: ['Everybody reads the postcards. It is why nobody ever writes anything on them.'] },
      { q: 'Have you ever seen one fall?', a: ['An island? Twice. It does not go fast. That is what nobody tells you. You have time to wave.', '...So wave.'] },
    ],
    again: ['Wind has not said so yet. Go on.'], busy: 'There. Feel that? That is my wind. See you.',
  },
  thorne: {
    ask: [
      { q: 'How do you choose?', a: ['Badly, and before breakfast. If you wait until you are sure, there is one island fewer to be sure about.', 'I write every name down. The ones I did not pick. Somebody should.'] },
      { q: 'What should I do if I am losing?', a: ['Step back. Out of reach. Let them miss, and hit them while they are thinking about it.', 'It works on dukes, too.'] },
      { q: 'What do you do for fun?', a: ['...', 'I had it written down somewhere.'] },
    ],
    yours: { w: 'Two islands, and one rope. Which do you throw it to?', say: [
      ['The nearest. Then I run.', 'warm', 'Hm. Most people pick one and explain it to me. You are the first who thought of running.'],
      ['The one with the soup.', 'joke', 'Dex told you to say that. ...It is not a bad way to choose, as it goes. Somebody has to feed the other one.'],
      ['I do not know.', 'hush', 'Good. Keep hold of that. The day you know, come and give me back the badge.']] },
    then: { warm: 'I have changed the drill. Everybody runs now. They blame you.', joke: 'I asked the whole guard your question. Nineteen of them said soup.', hush: 'Still do not know? Nor do I. Carry on.' },
    again: ['You had something else to ask. You had that face on when you left.'], busy: 'That is enough. I have a list, and it is not getting shorter.',
  },
  nan: {
    ask: [
      { q: 'Which of the stories is true?', a: ['All of them, dear, on different nights.', 'If you want to know which bit is true, listen for the part nobody would bother to make up. A cup of tea. A door that stuck.'] },
      { q: 'Who told them to you?', a: ['My gran. Who had them from hers. And hers would never say. She used to look at the sky, and then look at her feet.', 'At her FEET, dear. Funny place to look.'] },
      { q: 'Where is your sister now?', a: ['Over there. We are not speaking. She said the bird sang what you were AFRAID of.'] },
    ],
    again: ['Sit, sit. I had not got to the good bit.'], busy: 'Now I have lost my thread. Come back when I have found it.',
  },
  inn: {
    ask: [
      { q: 'Who stays here?', a: ['Captains, mostly. They ask for a room that rocks. I put a brick under one leg of the bed.'] },
      { q: 'What does the bell sound like?', a: ['Patient.', '...I do not like that I said that.'] },
      { q: 'What is in the soup?', a: ['Yesterday.'] },
    ],
    again: ['Same again?'], busy: 'That is table four. They want something that is not soup. This could take a while.',
  },
  tully: {
    ask: [
      { q: 'What made you want this job?', a: ['I had a lost cat, once. I pinned up a note, and somebody I had never met walked forty miles.', 'They did not find it. But they WALKED. I have been sitting next to this board ever since.'] },
      { q: 'What is the strangest job you have had up there?', a: ['"Please find out who I am." No name on it, naturally.', 'It was up for a year. Then one morning somebody had written THANK YOU across it, and it was in the same writing.'] },
      { q: 'Did you find the cat?', a: ['It found me. Eleven days. It had got FATTER.'] },
    ],
    yours: { w: 'Why did you sign up? I ask everybody. I write it down.', say: [
      ['Somebody has to go and look.', 'warm', 'Somebody has to go and look. ...I am going to put that on the wall. In a frame.'],
      ['I heard there was a badge.', 'joke', 'There IS a badge! It is a very good badge! I wish more people were honest about the badge.'],
      ['My name was already on the card.', 'hush', 'So it was. I noticed that, too. The ink was older than my desk. I did not write it down.']] },
    then: { warm: 'You see it? In the frame? Three people have signed up this week because of that.', joke: 'I polished a badge for you. Not yours. I just thought that you would like to see one.', hush: 'I had another look at your card. That is good ink. They stopped making it ten years ago.' },
    again: ['Ask away. I only have forty things to file.'], busy: 'Right. That heap will not sort itself. I did wait, once, to see.',
  },
  corrie: {
    ask: [
      { q: 'Where do warriors come from?', note: 'warrior', a: ['First Over, they used to be called. When a bridge was new, somebody had to walk it before anybody else would. They gave you a sword, so that you had something to hold.', 'Half of them never drew it. They just walked across, turned round, and waved.', 'If you ever wonder what the shouting is for, it is so that the people behind you know you are still there.'] },
      { q: 'What was the best island?', a: ['Little place called Butterwick. Nothing there. One pond, and a man who was proud of it.', 'You will go to grand places. You will remember the pond.'] },
      { q: 'What do you do now?', a: ['I sit here, and people like Nim tell me things I have done. It is very restful.'] },
      { q: 'Do you miss it?', a: ['Every time the door opens. I used to look to see who was coming in. Now I look to see what is out.'] },
    ],
    yours: { w: 'Here is one I ask the new ones. What do you take with you when you have to leave in a hurry?', say: [
      ['Whoever is standing nearest.', 'warm', 'Ha. You will do. It took me nine years and two bad nights to get to that answer.'],
      ['Sandwiches.', 'joke', 'Laugh if you like. I have been saved by a sandwich more times than by a sword.'],
      ['I would rather not find out.', 'hush', 'No. Nobody would. Pack a bag anyway.']] },
    then: { warm: 'I told Nim what you said. Whoever is nearest. Nim wrote it on an arm.', joke: 'Cheese or ham? ...I have been thinking about it. It matters.', hush: 'Did you pack the bag? ...Good.' },
    again: ['Pull up a chair. My knee can hear you from there, but the rest of me can not.'], busy: 'Off you go. My tea is at exactly the right heat, and that only happens once a day.',
  },
  nim: {
    ask: [
      { q: 'How do hunters start?', note: 'hunter', a: ['Oh, I KNOW this one! Every bridge in the sky started with an arrow. Somebody shot a string across, and then a rope on the string, and then a bridge on the rope.', 'String Archers. They only had the one arrow each, so they waited. All day sometimes. Until the wind was right.', 'I would have let go straight away. I know that about myself.'] },
      { q: 'What was your first job?', a: ['I found a sack! It was on the way back that I lost the sack.', 'But I FOUND it.'] },
      { q: 'Who is the best adventurer?', a: ['Corrie. Do not tell Corrie. Then Sill, then Jory. Then a gap. Then I am in the gap.'] },
      { q: 'Can I see the scratch?', a: ['There. No, turn it. No, the light has to... it is easier in the morning.'] },
    ],
    yours: { w: 'Do you ever get it wrong? In a fight. I am asking for a friend.', say: [
      ['All the time. You get up again.', 'warm', 'Oh, thank goodness. I mean, my friend will be pleased.'],
      ['Once. I was three.', 'joke', 'THREE? What were you... oh. Oh, you are being funny. I am going to tell people that as if it is true.'],
      ['Tell your friend to roll.', 'hush', 'That is MY tip! ...It is a good tip, though.']] },
    then: { warm: 'I got it wrong again! Twice! I got up BOTH times!', joke: 'Everybody knows about the thing when you were three. It has a dragon in it now.', hush: 'My friend rolled. My friend rolled into a pond. But still.' },
    again: ['Yes? I am not busy. I am NEVER busy. I mean, I am very busy.'], busy: 'I have to go and look at the board in a casual way.',
  },
  sill: { ask: [
    { q: 'Why not just travel together?', a: ['Because then it would be a thing. And somebody would write it down, and one of us would have to be in charge.', 'This way it is only weather.'] },
    { q: 'How long has it been?', a: ['Eleven years. We have had supper together four times. All four were by accident. I was wearing my good coat, by accident.'] },
  ], again: ['Is Jory looking? ...No reason.'], busy: 'I have to be somewhere else, entirely by myself, at about the same time as somebody.' },
  jory: { ask: [
    { q: 'What do the notes say?', a: ['Small things. "Rain by four." "Do not trust the bridge at Butterwick." "Saw a heron and thought of you." I mean, "Saw a heron."'] },
    { q: 'What would you do without Sill?', a: ['I do not understand the question. We do not work together.', '...I would be very lost, thank you.'] },
  ], again: ['Did Sill say anything? About socks?'], busy: 'I must go. I have left a note under something, and I want to see if it has gone.' },
  lark: { ask: [
    { q: 'Do you ever paint people?', a: ['They will not keep still. Islands are only a bit better.', 'I did you, once. From behind. You were looking over the edge. I called it "Tuesday".'] },
    { q: 'What do you do with the finished ones?', a: ['I send them to whoever lived there. It is a funny sort of post. People write back and tell me I got the shed wrong.', 'I always say sorry. I always mean to go and check.'] },
  ], again: ['Stand there. No, there. You are in my light, but in a good way.'], busy: 'The sun is moving. I have about nine minutes of this yellow.' },
  bertram: { ask: [
    { q: 'What have you heard in here?', a: ['Everything. Nobody whispers in a bath. They think that the steam is a wall.', 'The Duke of Lower Aurel cannot swim, and is worried about it.'] },
    { q: 'Do you have a job?', a: ['I was a judge. Then I sat down in here and thought about it.'] },
  ], again: ['Pass the soap. Now, where were we?'], busy: 'I am going under for a bit. It is nothing you said.' },
  hawser: { ask: [
    { q: 'Do you know any paladins?', note: 'paladin', a: ['I should do. They started down here. Rope Wardens. Every bridge had one at the end of it, with a big hammer to knock the pegs in, and a promise that they would not leave until everybody was across.', 'One of them stood at the end of Low Faring\'s bridge for two days. Nobody else was coming. They had PROMISED.', 'If you ever carry one of those hammers, do not swing it at anything that you are not willing to stand next to afterwards.'] },
    { q: 'What do you sing?', a: ['Anything slow. They like the sad ones. I tried a jig once, and Spare Acre tipped a cow out of a field.'] },
    { q: 'What happens if one breaks?', a: ['I hold it.', ['me', 'And if two break?'], 'I have two arms.', ['me', 'And if...'], 'I would like to talk about something else now.'] },
    ], again: ['Mind your feet. Now, talk quietly. They are listening.'], busy: 'Number twelve has gone flat. Hear it? I have to go and sing at her.' },
  ivo: { ask: [
    { q: 'What is the oldest letter here?', a: ['That one. No stamp, and no name. It just says "To whoever is still up there."', 'I filed it under W.'] },
    { q: 'Do people ever come for them?', a: ['Now and then. They stand about for a bit, and then they ask if it is raining, and it never is.', 'I keep some tissues by the scales.'] },
    { q: 'Do you write any yourself?', a: ['One a year. I put it in the pile with the others. It seemed only polite.'] },
  ], again: ['Second class or first? ...Sorry. Habit. Go on.'], busy: 'There is a sack just come in. I like to have them sorted before it gets dark.' },
  pendle: { ask: [
    { q: 'What if the clock is right?', a: ['And everything ELSE is four minutes fast?', '...', 'I was going to sleep tonight.'] },
    { q: 'Do you like it up here?', a: ['It is the only place in the city where nobody asks me what time it is.'] },
  ], again: ['Quick, before she strikes.'], busy: 'Hands over your ears. ...No? You have about a minute.' },
  dolly: { ask: [
    { q: 'What does the King like to eat?', a: ['Toast. Thirty years I have cooked for that man. Swans made of sugar. He has a piece of toast, and he says, "Lovely, Dolly."', 'And it IS lovely toast.'] },
    { q: 'What happens to the other four bowls?', a: ['They go down to the gate, for whoever is cold. He knows. He started asking for more pepper, because the guards like it.'] },
  ], again: ['Wash your hands. THEN ask me.'], busy: 'That pan has started singing. It is not meant to do that until six.' },
  dex: { ask: [
    { q: 'How is the soup?', a: ['Life-changing. I say that every day, and every day I am right.'] },
    { q: 'What was Thistledown like?', a: ['Small. You could throw a loaf from one end to the other. We did. There was a cup for it.', 'My sister won it twice. ...I have still got the cup.'] },
    { q: 'Are you ever serious?', a: ['Once. It got all over my coat.'] },
  ], again: ['There you are. I was in the middle of being fascinating.'], busy: 'Wren is looking for me. I can tell, because I am looking for somewhere to be.' },

  tilly: { ask: [
    { q: 'Which mushrooms are they?', a: ['The good ones.', ['me', 'How do you know?'], 'I had a brother who tried the other ones. He is fine. He thinks he is a chair on Thursdays.'] },
    { q: 'Do you ever cook anything else?', a: ['I made a cake once. The tree took it. I do not mean that somebody took it.'] },
  ], again: ['Have a spoon. You can not talk to a cook without a spoon.'], busy: 'It has started to climb out. Pass me the lid. The BIG lid.' },
  juno: {
    ask: [
      { q: 'Where did priests come from?', note: 'priest', a: ['Bell ringers. On the little islands, if somebody was hurt, you rang, and whoever heard it came. Then one year there was more ringing than coming.', 'So the ringers started going themselves. They took the bell along, so that people would know somebody was on the way.', 'Half of mending a person is that. The noise of somebody coming.'] },
      { q: 'What is the worst thing you have mended?', a: ['A man who had been hit by his own trap. Twice. He had gone back to see how it worked.'] },
      { q: 'Who mends you?', a: ['...', 'Nobody has asked me that. Hettie brings socks. I think that is what that is.'] },
    ],
    again: ['What have you done to it? ...Oh, you only want to talk. Lovely.'], busy: 'I can hear somebody trying not to limp. Excuse me.',
  },
  nat: { ask: [
    { q: 'Why is she called Second Thoughts?', a: ['I had a ship before her. She was called No Fear.', 'You will notice that I do not have her any more.'] },
    { q: 'What did you see, in the middle?', a: ['Cloud, going the wrong way round. And every fish we had in the barrel turned to look at it.', 'I have not eaten fish since. It felt rude.'] },
  ], again: ['Permission to come aboard. Even though you are standing on a jetty.'], busy: 'Tide is turning. Yes, I know that there is no tide. It still turns.' },
  merrily: { ask: [
    { q: 'Where do mages come from?', note: 'mage', a: ['Lamplighters. My gran\'s gran was one. They went up at dusk to wake the skystone in the lamps, and you do it by asking. You are never rude to a lamp.', 'One night one of them asked a bit louder than she meant to, and it took the roof off the bakery.', 'She said sorry. It put the roof BACK. So that was the first two spells, and I have never heard of a better pair.'] },
    { q: 'Are you lonely up here?', a: ['I have the birds, and the soup, and the light over there that talks. It is more company than most people have in a street.', '...You can stay for a bit, though. If you like.'] },
  ], again: ['You climbed it TWICE. Sit down before you fall down.'], busy: 'Hush a minute. It is nearly time for the light. I never like to miss it.' },
  dilly: { ask: [
    { q: 'Who first jumped in?', a: ['Me. I fell. But by the third bend I had decided that it was on purpose.'] },
    { q: 'Does it ever stop?', a: ['It did once. For about as long as you would hold your breath. Then it went the other way, just for a minute. As if it was listening.'] },
  ], again: ['Shout! It is loud in here! ...Not that loud.'], busy: 'It is about to surge. Hold on to your hat, or give it to me and I will hold it.' },

  gmsun: { ask: [
    { q: 'Why the small umbrella?', a: ['It is for the ledger. I burn. The ledger must NOT.'] },
    { q: 'What is the most anybody has been paid?', a: ['Nine hundred coins, to say sorry to the Queen\'s cousin. Nobody took it.'] },
  ], again: ['Is this about money? No? How restful.'], busy: 'The ink is drying. I can hear it.' },
  sena: {
    ask: [
      { q: 'Why does it matter who built it?', a: ['Because somebody did. They measured, and they carried, and somebody was in charge of lunch. And there is not one name.', 'I put my own on everything now. Under the paint. In very small letters.'] },
      { q: 'Can a wall tell a lie?', a: ['Oh, all the time. But it can not stop. That is how you catch it. A person changes the story. The wall is stuck with it.'] },
    ],
    yours: { w: 'If you found out something that everybody was happier not knowing, would you say it?', say: [
      ['Yes. Kindly, and to everybody.', 'warm', 'Kindly, and to everybody. ...I have met people who did one of those. I do not think that I have ever met both.'],
      ['Only after lunch.', 'joke', 'You laugh, but I have looked at a great many old disasters. It is surprising how few of them happened after lunch.'],
      ['I would want to be very sure.', 'hush', 'So do I. I have been getting sure for eleven years. At some point that stops being careful.']] },
    then: { warm: 'I wrote down what you said. Under the paint. In very small letters.', joke: 'I had lunch first. I thought that you should know.', hush: 'I am a bit surer than I was.' },
    again: ['Do not lean on that. Lean on that. What were you going to ask?'], busy: 'The light is just right on that corner. It lasts about as long as an apple.',
  },
  child: { ask: [
    { q: 'How do you get down?', a: ['You just do the same thing, but sadder.'] },
    { q: 'Does anybody know that you are up there?', a: ['Kheti does. He shouts up what is for supper. If it is onions I stay up.'] },
  ], again: ['Do you want to see me hang by my knees?'], busy: 'I have not climbed anything for AGES. Bye!' },

  gmember: { ask: [
    { q: 'What happened eleven years ago?', a: ['I sat down.', ['me', 'And?'], 'It was a REALLY good chair.'] },
    { q: 'What do the runes on the board say?', a: ['WIPE YOUR FEET. But everybody thinks it is a prophecy, and it has done wonders for the place.'] },
  ], again: ['LOUDER. I am old, and I like it.'], busy: 'That is enough shouting. My chair misses me.' },
  skald: { ask: [
    { q: 'Do you make up the words?', a: ['Never. I leave some out. That is a different thing, and you should ask me about it when I am drunk.'] },
    { q: 'Would you write one about me?', a: ['I have started. It rhymes "doorstep" with "more step". I am not happy with it.', 'You will have to do something that rhymes.'] },
    { q: 'Why is the ninth verse a number?', a: ['Because whoever wrote it wanted it to be sung every year, by people who would not know what it was.', 'And we have. And we do not. It worked. That is the part I do not like.'] },
  ], again: ['Shh. I nearly had a rhyme. ...No. It has gone. Go on.'], busy: 'I have it! "Forced step!" No. Leave me. LEAVE me.' },
  cook: { ask: [
    { q: 'How do you cook for ninety?', a: ['You cook for a hundred and twenty. Thirty of them will say that they are not hungry.'] },
    { q: 'Who is the fussiest?', a: ['Torvald. He does not like it when his peas touch things. That man has wrestled a BEAR.'] },
  ], again: ['Stir that. You can talk and stir.'], busy: 'Ninety people are about to walk through that door. Get out, or get an apron.' },
  hilda: {
    ask: [
      { q: 'How do you stop being raiders?', a: ['One morning at a time. We knocked at a village last week. We stood there with a basket. They hid under their beds.', 'We left the basket. Next week we will knock a bit more quietly.'] },
      { q: 'Do you like being Jarl?', a: ['I like it when they argue. It means that nobody is hungry. Hungry people are very polite.'] },
    ],
    yours: { w: 'Say that somebody had robbed you. And now they stand at your door with a pie. What do you do?', say: [
      ['I ask them in. It is a pie.', 'warm', 'Hah! You would be amazed how few people get as far as the pie.'],
      ['I ask whose pie it was.', 'joke', 'HAH! It was OURS! ...The dish was not ours.'],
      ['I open the door a little way.', 'hush', 'A little way is still open. We have built on less.']] },
    then: { warm: 'We knocked at another one. They ate the pie. They kept the dish. I am going to let them.', joke: 'We took the dish back. There was a pie in it. A different pie. I do not know what we do now.', hush: 'They opened it a little way. I could see one eye. I waved at it.' },
    again: ['Sit. Nobody asks me things standing up.'], busy: 'I can hear two clans agreeing with each other. I had better go and see what is wrong.',
  },

  joss: { ask: [
    { q: 'What do you do on watch now?', a: ['I write down what I see. Yesterday I wrote "Birds." I had to ask Ansel how to spell it.'] },
    { q: 'Do you ever sleep?', a: ['In the day. I had got used to the other thing. Then the sun came up, and it turned out to be MUCH too bright for sleeping in.'] },
  ], again: ['Halt, who... oh. You. I know you.'], busy: 'I have to write this down before it stops being true.' },
  wen: { ask: [
    { q: 'What do you like best up here?', a: ['Far away. We never had any.'] },
    { q: 'What do you want to see first?', a: ['Snow. Perpetua says that it is cold, and it falls down, and nobody MINDS.'] },
  ], again: ['I thought of eleven more questions, and then I forgot that you were the one asking.'], busy: 'I am going to go and look at far away again.' },
};

/**
 * What people notice, the most particular first. k is what is remembered, so each line is only said once. Any of the lines can come from anybody, so none of them can sound like one person.
 */
export const NOTICE = [
  { k: 'worn', when: (s) => s.hearts < s.most, say: ['You look like you fell off something. Sit down for a minute.', 'Is that blood? ...Jam. Good. Let us say jam.'] },
  { k: 'fifty', when: (s) => s.combo >= 50, say: ['Fifty in a row? Somebody was COUNTING?'] },
  { k: 'champ', when: (s) => !!s.won.champ, say: ['You are the one who beat Torvald. ...I thought you would have bigger arms.'] },
  { k: 'free', when: (s) => s.skeg === 'free', say: ['I heard about that raider. You let them go. My mother would have liked you.', 'You let one of them walk. People are arguing about it. I think they are arguing nicely.'] },
  { k: 'jail', when: (s) => s.skeg === 'jail', say: ['I heard you caught a raider. I slept very well. Then I wondered if they did.'] },
  { k: 'eleven', when: (s) => (s.step.lostisle ?? 0) >= 9, say: ['You were in the paper. They spelled your name wrong again.', 'I had an uncle who always said there was somebody down there. We used to pat him on the head. I owe him a letter.'] },
  { k: 'rank4', when: (s) => s.rank >= 4, say: ['That is a Far Traveller\'s badge. I will stand up straight, then.'] },
  { k: 'rank2', when: (s) => s.rank >= 2, say: ['Pathfinder! Could you find mine? I had it this morning.'] },
  { k: 'fits', when: (s) => s.look.hat === 'plume', say: ['With a hat like that, I nearly bowed. I am a little bit annoyed about it.'] },
  { k: 'wiz', when: (s) => s.look.hat === 'wizard', say: ['Is that a real mage\'s hat? ...Does it know?'] },
  { k: 'straw', when: (s) => s.look.hat === 'straw', say: ['Straw hat! Turnips or barley? I can always tell. ...I can not always tell.'] },
  { k: 'helm', when: (s) => s.look.hat === 'helm', say: ['You can take the helmet off in here. ...Or not. You know your own head.'] },
  { k: 'mage', when: cls('mage'), say: ['A mage. You would not mind just looking at my lamp, would you? It has been in a mood.', 'Please do not wave that staff near the thatch.'] },
  { k: 'warrior', when: cls('warrior'), say: ['That is a big sword to bring to a chat.', 'My cousin wanted to be a warrior. He does the shouting beautifully. He is a fishmonger.'] },
  { k: 'priest', when: cls('priest'), say: ['Oh, a bell! For a moment I thought that I was late for something.', 'I feel better already. Do you charge for that?'] },
  { k: 'hunter', when: cls('hunter'), say: ['I did not hear you come up. I NEVER hear you people come up.', 'You look at everything as if you are working out how far away it is.'] },
  { k: 'paladin', when: cls('paladin'), say: ['You could knock a wall down with that. ...Please do not take that as a suggestion.', 'People do stand up straighter when one of you walks past. Look at them all.'] },
  { k: 'rich', when: (s) => s.coins >= 400, say: ['You jingle. I would walk on the grass, if I were you.'] },
  { k: 'birds', when: (s) => s.flock >= 8, say: ['You smell of brass. It is those birds, is it not?'] },
];

/** The history of each class, for your notebook. Somebody has to tell you it. */
export const OLD = {
  mage: 'The first mages were lamplighters. You wake skystone by asking it, and one of them once asked too loudly. (Merrily)',
  warrior: 'Warriors used to be called First Over. They walked every new bridge before anybody else would, then turned round and waved. (Corrie)',
  priest: 'Priests were bell ringers on the little islands. When nobody came, they went themselves, and took the bell. (Juno)',
  hunter: 'Every bridge began with an arrow and a string. The String Archers had one arrow each, so they waited for the wind. (Nim)',
  paladin: 'Paladins were Rope Wardens. They stood at the end of a bridge and promised not to leave until everybody was across. (Hawser)',
};

const asks = (c, s, had) => c.ask.map((q, i) => [q, i]).filter(([q, i]) => !had.includes(i) && (!q.when || q.when(s)));
/** What there is to say to somebody just now. had is what you've asked already, how is how you answered them. */
export function chatWith(id, s) {
  const c = Object.hasOwn(CHATS, id) ? CHATS[id] : null; if (!c) return null; const r = s.chats[id], had = Array.isArray(r?.had) ? r.had : [], how = r?.how ?? null;
  return { c, left: asks(c, s, had), yours: c.yours && !how && had.length ? c.yours : null, then: how && !r.told ? c.then?.[how] : null, met: had.length > 0 };
}
/** Something about you worth remarking on, or null. It's marked as said. */
export function notice(s) {
  for (const n of NOTICE) { const i = Number.isInteger(s.nods[n.k]) ? s.nods[n.k] : 0; if (i < n.say.length && n.when(s)) { s.nods[n.k] = i + 1; return n.say[i]; } } return null;
}
/** Family, rulers and small children know you already, or have other things on their minds. */
export const SHY = new Set(['pip', 'tobin', 'nettie', 'odd', 'child', 'child2', 'thorne', 'osric', 'rook', 'amun', 'amun2', 'hilda', 'tansy', 'skeg']);
