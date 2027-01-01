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
      { q: 'What do you want to be when you grow up?', a: ['Tall.', 'And THEN an adventurer. Tobin says you have to do them in that order.'] },
      { q: 'Are you all right, really?', a: ['I\'m fine. I did check your bed this morning, but only to make sure that it was still there.', ['me', 'I always come back up.'], 'I KNOW that. I was checking the BED.'] },
      { q: 'What did you get up to today?', a: ['I followed the goat for two whole hours. It went all the way around the green, and then it finished up exactly where it started.', 'I think it knew.'] },
    ],
    yours: { w: 'When you\'re out there, all by yourself. Is it scary?', say: [
      ['Yes. I go anyway.', 'warm', 'Oh. ...I thought you had to stop being scared before you were allowed to be brave. This is much better. I can do it NOW.'],
      ['Not as scary as Nettie\'s porridge.', 'joke', 'NOTHING is as scary as the porridge! It had grown a SKIN, and the skin MOVED!'],
      ['You don\'t need to worry about it.', 'hush', 'That\'s exactly what Nettie says when it IS scary.']] },
    then: { warm: 'I went down to the cellar without a lamp. I was scared the entire time, and I went ANYWAY. There was only a bucket down there.', joke: 'The porridge has been buried. Tobin said a few words over it.', hush: 'I asked Dex whether it\'s scary out there, and Dex just said yes. So you could simply have TOLD me.' },
    again: ['You\'re back! I thought of more things to say while you were gone, so I saved them up.'], busy: 'I have to go. I left the goat in charge of something important.',
  },
  nettie: {
    ask: [
      { q: 'Do you ever wish you hadn\'t opened the door?', a: ['Never. Not for a single night of it. Not even the night with the bees.', 'You open a door, and somebody is standing there, and without any warning that turns out to be your life. It was a lovely surprise.'] },
      { q: 'How many of us have there been?', a: ['Thirty-one. I could recite you every name in order, along with whatever each of them refused to eat.', 'You were beetroot.'] },
      { q: 'Who taught you to cook?', a: ['Nobody did, dear. I thought that was abundantly clear.'] },
    ],
    yours: { w: 'Are you eating? Tell me the truth, because I\'ll know.', say: [
      ['Properly. I promise.', 'warm', 'Good. That\'s all I ever wanted to hear. I\'ll sleep soundly on that.'],
      ['I had half a biscuit on Tuesday.', 'joke', 'HALF a... sit down. No. SIT. I\'m fetching a pan.'],
      ['Mostly.', 'hush', 'Mostly? I have raised thirty-one children, and I know precisely what\'s hiding in the other half of "mostly".']] },
    then: { warm: 'You look well. You promised me you would, and you do.', joke: 'There are biscuits in your bag, whole ones. I slipped them in while you were talking. Don\'t argue with me.', hush: 'I\'m not asking whether you\'ve been eating. I am simply looking at you, and drawing my own conclusions.' },
    again: ['Back already? Good. Wipe your feet.'], busy: 'Something is burning. I suppose I had better go and find out what.',
  },
  tobin: {
    ask: [
      { q: 'Why shelves?', a: ['When I first came here I owned one bag, and there was nowhere to put it down. So I built somewhere.', 'After that, people kept turning up with bags of their own.'] },
      { q: 'Could you repair an island?', a: ['I\'ve given it some thought. I\'d want an extremely long ladder, and somebody I trust to hold the other end.', ['me', 'I would hold it.'], 'I know. So far, that\'s the only part of the plan I\'ve worked out.'] },
      { q: 'Is that chair safe?', a: ['It\'s an excellent chair, provided that nobody ever sits on it.'] },
    ],
    yours: { w: 'When something is broken, do you mend it, or do you make a new one?', say: [
      ['I mend it. Every time.', 'warm', 'Good. A new one never really knows where it\'s supposed to live.'],
      ['Put a shelf on it.', 'joke', 'You were listening! All those years I thought I was talking to myself, and you were LISTENING!'],
      ['It depends on what it is.', 'hush', 'That\'s the right answer. Mind you, it\'s also what people tend to say just before they throw something away.']] },
    then: { warm: 'I repaired the lid of the piano. We don\'t actually have a piano, but when we do, we\'ll be ready for it.', joke: 'I tried putting a shelf on the goat. The goat had other ideas.', hush: 'It was the kettle I was asking you about. I mended it.' },
    again: ['Hold this. No, by the other end. Now then, what were you going to ask me?'], busy: 'I can hear something starting to lean. Excuse me.',
  },
  prue: {
    ask: [
      { q: 'Why aren\'t there any books from before?', a: ['There are three answers to that question. The first is damp, and the second is mice.', 'The third is that I once raised the matter at a dinner party, and have never been invited to dinner since.'] },
      { q: 'Was I a good pupil?', a: ['You asked me "why" nine hundred times. I know, because I kept count, with buttons in a tin.', 'It\'s the finest tin I own.'] },
      { q: 'Is Tobias all right?', a: ['Tobias will either be crowned or arrested. I\'ve advised his mother to buy him a coat that would be suitable for both.'] },
    ],
    again: ['Hands down, everybody. Not you, dear. You may ask.'], busy: 'It has gone quiet in there, and quiet is never a good sign. Excuse me.',
  },
  lena: {
    ask: [
      { q: 'What is it like up there?', a: ['Deafening, and then suddenly silent. There\'s a stretch above Halfpenny where the wind simply stops, and you can hear your own watch ticking.', 'I don\'t own a watch.'] },
      { q: 'Do you read the postcards?', a: ['Everybody reads the postcards. That\'s why nobody ever writes anything interesting on them.'] },
      { q: 'Have you ever seen one fall?', a: ['An island? Twice. It doesn\'t happen quickly, and that\'s the part nobody warns you about. There\'s enough time to wave.', '...So wave.'] },
    ],
    again: ['The wind hasn\'t given the word yet, so go on.'], busy: 'There. Did you feel that? That one\'s mine. See you.',
  },
  thorne: {
    ask: [
      { q: 'How do you choose?', a: ['Badly, and before breakfast. If you wait until you\'re certain, there will be one fewer island to be certain about.', 'I write down the name of every one that I didn\'t choose. Somebody ought to.'] },
      { q: 'What should I do when I\'m losing?', a: ['Step back, out of reach. Let them swing at nothing, and then hit them while they\'re still wondering what went wrong.', 'It works on dukes, too.'] },
      { q: 'What do you do for fun?', a: ['...', 'I had it written down somewhere.'] },
    ],
    yours: { w: 'Two islands are falling, and you have one rope. Which of them do you throw it to?', say: [
      ['The nearest one. And then I run.', 'warm', 'Hm. Most people choose one and then spend ten minutes justifying it to me. You\'re the first who ever thought of running.'],
      ['The one with the soup.', 'joke', 'Dex put you up to that. ...As methods go, it isn\'t the worst I\'ve heard. Somebody will have to feed the survivors.'],
      ['I do not know.', 'hush', 'Good. Hold on to that uncertainty. If a day ever comes when you\'re sure, come and give me back your token.']] },
    then: { warm: 'I\'ve changed the drill, so now everybody runs. They blame you for it.', joke: 'I put your question to the entire guard. Nineteen of them said soup.', hush: 'You still don\'t know? Neither do I. Carry on.' },
    again: ['You had something else to ask me. You were wearing that same expression when you left.'], busy: 'That\'s enough for now. I have a list, and it shows no sign of getting any shorter.',
  },
  nan: {
    ask: [
      { q: 'Which of the stories is true?', a: ['All of them, dear, though not all on the same night.', 'If you want to find the true part of any story, listen for the detail that nobody would have bothered to invent. A cup of tea. A door that stuck.'] },
      { q: 'Who told them to you?', a: ['My grandmother, who had them from hers. And hers would never say where they came from. She used to look up at the sky, and then she would look down at her feet.', 'At her FEET, dear. It always struck me as a peculiar place to look.'] },
      { q: 'Where is your sister now?', a: ['Over there. We aren\'t speaking. She has been telling people that the bird sang whatever you were most AFRAID of.'] },
    ],
    again: ['Sit, sit. I hadn\'t even reached the good part.'], busy: 'And now I\'ve lost my thread entirely. Come back once I\'ve found it.',
  },
  inn: {
    ask: [
      { q: 'Who stays here?', a: ['Sea captains, mostly. They always ask for a room that rocks, so I put a brick under one leg of the bed.'] },
      { q: 'What does the bell sound like?', a: ['Patient.', '...I don\'t like the fact that I said that.'] },
      { q: 'What\'s in the soup?', a: ['Yesterday.'] },
    ],
    again: ['Same again?'], busy: 'That\'s table four, and they\'d like something other than soup. This could take a while.',
  },
  tully: {
    ask: [
      { q: 'What made you want this job?', a: ['I lost a cat once. I pinned up a note about it, and somebody I had never met in my life walked forty miles to help me look.', 'They never found it. But they WALKED, you see. I\'ve been sitting beside this board ever since.'] },
      { q: 'What\'s the strangest request you\'ve ever had up there?', a: ['"Please find out who I am." Naturally, they hadn\'t left a name.', 'It hung there for a year. Then one morning I came in and found THANK YOU written across it, in exactly the same handwriting.'] },
      { q: 'Did you ever find the cat?', a: ['She found me, eleven days later. She had actually gained WEIGHT.'] },
    ],
    yours: { w: 'Why did you sign up? I ask everybody that, and I write down what they say.', say: [
      ['Because somebody has to go and look.', 'warm', 'Because somebody has to go and look. ...I\'m going to hang that on the wall. In a frame.'],
      ['I heard there was a token.', 'joke', 'There IS a token! It\'s an excellent token! I only wish more people would be honest about the token.'],
      ['My name was already on the form.', 'hush', 'So it was. I noticed that, too. The ink was older than my desk. I chose not to write that part down.']] },
    then: { warm: 'Do you see it, up there in the frame? Three people have signed up this week because of what you said.', joke: 'I\'ve polished a token for you. It isn\'t yours. I simply thought you might enjoy looking at a clean one.', hush: 'I took another look at your form. That\'s very good ink. They stopped making it ten years ago.' },
    again: ['Ask away. I only have forty things left to file.'], busy: 'Right. That heap isn\'t going to sort itself. I did wait once, to make sure.',
  },
  corrie: {
    ask: [
      { q: 'Where do Reavers come from?', note: 'warrior', a: ['They used to be called First Over. Whenever a bridge was new, somebody had to walk across it before anybody else would dare. They handed you a sword, mainly so that you\'d have something to hold on to.', 'Half of them never drew it in their lives. They walked to the far side, turned around, and waved.', 'And if you\'ve ever wondered what all the shouting is for, it\'s so the people behind you know that you\'re still there.'] },
      { q: 'What was the best island you ever saw?', a: ['A little place called Butterwick. There was nothing there except a single pond, and a man who was enormously proud of it.', 'You\'ll visit grander places than that. It\'s the pond you\'ll remember.'] },
      { q: 'What do you do with yourself now?', a: ['I sit here, while people like Nim tell me about things I\'ve done. It\'s wonderfully restful.'] },
      { q: 'Do you miss it?', a: ['Every time that door opens. I used to look up to see who was coming in. These days I look up to see what\'s outside.'] },
    ],
    yours: { w: 'Here\'s one I put to all the newcomers. When you have to leave somewhere in a hurry, what do you take with you?', say: [
      ['Whoever is standing nearest.', 'warm', 'Ha. You\'ll do. It took me nine years and two very bad nights to arrive at that answer.'],
      ['Sandwiches.', 'joke', 'Laugh if you like, but I\'ve been saved by a sandwich far more often than I\'ve been saved by a sword.'],
      ['I would rather never find out.', 'hush', 'No. Nobody would. Pack a bag anyway.']] },
    then: { warm: 'I told Nim your answer. "Whoever is nearest." Nim wrote it on an arm, so as not to forget it.', joke: 'Cheese or ham? ...I\'ve been considering it ever since you left, and I think it matters.', hush: 'Did you pack that bag? ...Good.' },
    again: ['Pull up a chair. My bad knee can hear you from over there, but the rest of me can\'t.'], busy: 'Off you go. My tea has reached exactly the right temperature, and that only happens once a day.',
  },
  nim: {
    ask: [
      { q: 'How did hunters begin?', note: 'hunter', a: ['Oh, I KNOW this one! Every bridge in the sky began with a single arrow. Somebody shot a string across the gap, and the string pulled a rope, and the rope became a bridge.', 'They were called String Archers. Each of them had only the one arrow, so they waited for the wind to be right. Sometimes they waited all day.', 'I would have let go immediately. I know that about myself.'] },
      { q: 'What was your first job?', a: ['I found a sack! It was on the way home that I lost the sack.', 'But I FOUND it.'] },
      { q: 'Who\'s the best adventurer?', a: ['Corrie. Please don\'t tell Corrie. After Corrie it\'s Sill, and then Jory, and then there\'s a gap. I\'m somewhere in the gap.'] },
      { q: 'Can I see the scratch?', a: ['There. No, tilt it. No, the light has to... it\'s a great deal more impressive in the morning.'] },
    ],
    yours: { w: 'Do you ever get it wrong? In a fight, I mean. I\'m asking on behalf of a friend.', say: [
      ['All the time. Then you get up again.', 'warm', 'Oh, thank goodness. I mean, my friend will be relieved to hear it.'],
      ['Once. I was three.', 'joke', 'THREE? What could you possibly have been... oh. Oh, you\'re joking. I\'m going to repeat that to people as though it were true.'],
      ['Tell your friend to try rolling.', 'hush', 'That\'s MY advice! ...It\'s good advice, though.']] },
    then: { warm: 'I got it wrong again! Twice! And I got up BOTH times!', joke: 'Everybody has heard about what happened when you were three. There\'s a dragon in it now.', hush: 'My friend tried rolling. My friend rolled straight into a pond, but the principle was sound.' },
    again: ['Yes? I\'m not busy. I am NEVER busy. I mean to say, I\'m extremely busy.'], busy: 'I have to go and look at the board in a casual manner.',
  },
  sill: { ask: [
    { q: 'Why don\'t you just travel together?', a: ['Because then it would be official. Somebody would write it down, and one of us would have to be in charge.', 'This way, it\'s only weather.'] },
    { q: 'How long has it been going on?', a: ['Eleven years. We\'ve had supper together on four occasions, every one of them entirely by accident. I happened to be wearing my good coat, also by accident.'] },
  ], again: ['Is Jory looking over here? ...No particular reason.'], busy: 'I have to be somewhere else, completely alone, at roughly the same time as somebody.' },
  jory: { ask: [
    { q: 'What do the notes say?', a: ['Small things. "Rain by four." "Don\'t trust the bridge at Butterwick." "Saw a heron and thought of you." I mean, "Saw a heron."'] },
    { q: 'What would you do without Sill?', a: ['I don\'t understand the question. We don\'t work together.', '...I would be very lost, thank you.'] },
  ], again: ['Did Sill say anything? About socks, perhaps?'], busy: 'I have to go. I left a note underneath something, and I\'d like to see whether it\'s gone.' },
  lark: { ask: [
    { q: 'Do you ever paint people?', a: ['They refuse to keep still. Islands are only slightly better.', 'I did paint you once, from behind, while you were looking out over the edge. I called it "Tuesday".'] },
    { q: 'What do you do with the finished ones?', a: ['I send them to whoever used to live there. It\'s an odd sort of correspondence. They write back to inform me that I got the shed wrong.', 'I always apologize, and I always mean to go back and check.'] },
  ], again: ['Stand there. No, there. You\'re in my light, but in an interesting way.'], busy: 'The sun is moving, which leaves me about nine minutes of this particular yellow.' },
  bertram: { ask: [
    { q: 'What have you overheard in here?', a: ['Everything. Nobody bothers to whisper in a bath, because they all imagine that steam is a wall.', 'The Duke of Lower Aurel can\'t swim, for instance, and it preys on his mind.'] },
    { q: 'Do you have a job?', a: ['I used to be a judge. Then I sat down in here one afternoon to think it over.'] },
  ], again: ['Pass the soap. Now then, where were we?'], busy: 'I\'m going under for a while. Don\'t take it personally.' },
  hawser: { ask: [
    { q: 'Do you know any paladins?', note: 'paladin', a: ['I certainly ought to, since they began down here. Rope Wardens, they were called. Every bridge had one posted at the end of it, with a great hammer for driving in the pegs, and a promise never to leave until the last person was across.', 'One of them stood at the end of Low Faring\'s bridge for two full days, long after everybody knew that nobody else was coming. But they had PROMISED.', 'So if you ever carry one of those hammers, never swing it at anything you wouldn\'t be willing to stand beside afterward.'] },
    { q: 'What do you sing?', a: ['Anything slow. They prefer the sad ones. I attempted a jig once, and Spare Acre tipped a cow out of its field.'] },
    { q: 'What happens if one of them breaks?', a: ['I hold it.', ['me', 'And if two break?'], 'I have two arms.', ['me', 'And if...'], 'I would like to talk about something else now.'] },
    ], again: ['Mind your feet, and keep your voice down. They\'re listening.'], busy: 'Number twelve has gone flat. Can you hear it? I\'ll have to go and sing to her.' },
  ivo: { ask: [
    { q: 'What\'s the oldest letter in here?', a: ['That one. It has no stamp and no name on it. All it says is "To whoever is still up there."', 'I filed it under W.'] },
    { q: 'Does anybody ever come to collect them?', a: ['Now and then. They stand about for a while, and then they ask me whether it\'s raining outside, and it never is.', 'I keep a box of tissues beside the scales.'] },
    { q: 'Do you ever write one yourself?', a: ['One every year. I add it to the pile with all the others. It seemed only polite.'] },
  ], again: ['Second class or first? ...Sorry. Force of habit. Go on.'], busy: 'A new sack has just come in, and I like to have them sorted before dark.' },
  pendle: { ask: [
    { q: 'What if the clock is the one that\'s right?', a: ['And everything ELSE in the world is four minutes fast?', '...', 'I had been planning to sleep tonight.'] },
    { q: 'Do you like it up here?', a: ['It\'s the only place in the entire city where nobody asks me for the time.'] },
  ], again: ['Be quick, before she strikes.'], busy: 'Cover your ears. ...No? Then you have roughly a minute to live with that decision.' },
  dolly: { ask: [
    { q: 'What does the King like to eat?', a: ['Toast. For thirty years I have cooked for that man. I\'ve made him swans out of spun sugar. He takes one piece of toast, and he says, "Lovely, Dolly."', 'And in fairness, it IS lovely toast.'] },
    { q: 'What happens to the other four bowls?', a: ['They go down to the gate, for anybody who\'s cold. He knows about it, too. He began asking for extra pepper, because that\'s how the guards like it.'] },
  ], again: ['Wash your hands. THEN ask me.'], busy: 'That pan has started to sing, and it isn\'t supposed to do that until six.' },
  dex: { ask: [
    { q: 'How is the soup?', a: ['Life-changing. I say so every day, and every day I\'m right.'] },
    { q: 'What was Thistledown like?', a: ['Small. You could throw a loaf of bread from one end to the other, and we frequently did. There was a cup for it.', 'My sister won it twice. ...I still have the cup.'] },
    { q: 'Are you ever serious?', a: ['Once. It got all over my coat.'] },
  ], again: ['There you are. You\'ve caught me in the middle of being fascinating.'], busy: 'Wren is looking for me. I can always tell, because I find myself looking for somewhere else to be.' },

  tilly: { ask: [
    { q: 'What kind of mushrooms are they?', a: ['The good ones.', ['me', 'How do you know?'], 'I had a brother who tried the other kind. He\'s perfectly well, except that on Thursdays he believes he\'s a chair.'] },
    { q: 'Do you ever cook anything else?', a: ['I baked a cake once, and the tree took it. I don\'t mean that somebody near the tree took it. I mean the tree.'] },
  ], again: ['Have a spoon. It\'s bad manners to talk to a cook without one.'], busy: 'It has started climbing out. Pass me the lid. The BIG lid.' },
  juno: {
    ask: [
      { q: 'Where did Lampbearers come from?', note: 'priest', a: ['From bell ringers. If somebody was hurt on one of the little islands, you rang the bell, and whoever heard it came running. Then there was a year with a great deal more ringing than coming.', 'So the ringers began going themselves. They carried the bell along with them, so that people would know somebody was on the way.', 'Half of healing a person is exactly that: the sound of somebody coming.'] },
      { q: 'What\'s the worst thing you\'ve ever had to mend?', a: ['A man who had been caught in his own trap. Twice. He\'d gone back to see how it worked.'] },
      { q: 'Who mends you?', a: ['...', 'Nobody has ever asked me that before. Hettie brings me socks. I believe that may be what the socks are about.'] },
    ],
    again: ['What have you done to yourself this time? ...Oh, you only came to talk. How lovely.'], busy: 'I can hear somebody trying very hard not to limp. Excuse me.',
  },
  nat: { ask: [
    { q: 'Why is she called Second Thoughts?', a: ['Because I had another ship before her, and that one was called No Fear.', 'You\'ll notice that I don\'t have her any more.'] },
    { q: 'What did you see, out in the middle?', a: ['Cloud, turning the wrong way around. And every fish we had in the barrel rolled over to look at it.', 'I haven\'t eaten fish since. It felt impolite.'] },
  ], again: ['Permission to come aboard is granted, even though you\'re standing on a jetty.'], busy: 'The tide is turning. Yes, I\'m aware that there isn\'t a tide. It\'s turning all the same.' },
  merrily: { ask: [
    { q: 'Where do mages come from?', note: 'mage', a: ['From lamplighters. My grandmother\'s grandmother was one of them. At dusk they went up to wake the skystone in the lamps, and the only way to wake it is to ask. You never, ever speak rudely to a lamp.', 'One night, one of them asked a little more loudly than she had intended, and it took the roof clean off the bakery.', 'She said that she was sorry, and it put the roof BACK. Those were the first two spells in the world, and I\'ve never heard of a better pair.'] },
    { q: 'Don\'t you get lonely up here?', a: ['I have the birds, and the soup, and that light over there that talks. It\'s more company than most people find on a crowded street.', '...You could stay for a while, though. If you wanted to.'] },
  ], again: ['You climbed it TWICE. Sit down before you fall down.'], busy: 'Hush a minute. It\'s nearly time for the light, and I never like to miss it.' },
  dilly: { ask: [
    { q: 'Who was the first to jump in?', a: ['I was. Strictly speaking, I fell. But by the third bend I had decided it was on purpose.'] },
    { q: 'Does it ever stop?', a: ['It did, once, for about as long as you could hold your breath. Then it ran the other way, only for a minute, as though it were listening to something.'] },
  ], again: ['You\'ll have to shout! It\'s loud in here! ...Not that loud.'], busy: 'It\'s about to surge. Hold on to your hat, or hand it over and I\'ll hold on to it for you.' },

  gmsun: { ask: [
    { q: 'Why the small umbrella?', a: ['That one is for the ledger. I burn in the sun. The ledger must NOT.'] },
    { q: 'What\'s the most that anybody has ever been offered?', a: ['Nine hundred coins, for delivering an apology to the Queen\'s cousin. Nobody accepted.'] },
  ], again: ['Is this about money? No? How refreshing.'], busy: 'The ink is drying. I can hear it.' },
  sena: {
    ask: [
      { q: 'Why does it matter who built it?', a: ['Because somebody did. They measured it, and they hauled the stone, and somebody was responsible for lunch. And in all these halls there isn\'t one of their names.', 'So now I put my own on everything I work on. Under the paint, in very small letters.'] },
      { q: 'Can a wall tell a lie?', a: ['Oh, constantly. But it can never stop, and that\'s how you catch it. A person will change the story when it suits them. A wall is stuck with the one it told first.'] },
    ],
    yours: { w: 'Suppose you discovered something that everybody was happier not knowing. Would you say it?', say: [
      ['Yes. Kindly, and to everybody.', 'warm', 'Kindly, and to everybody. ...I\'ve met people who managed one of those. I don\'t believe I have ever met anybody who managed both.'],
      ['Only after lunch.', 'joke', 'You may laugh, but I\'ve studied a great many ancient disasters, and it\'s surprising how few of them took place after lunch.'],
      ['I would want to be very sure first.', 'hush', 'So do I. I have spent eleven years making sure. I\'m told there is a point at which that stops being caution.']] },
    then: { warm: 'I wrote down what you said. Under the paint, in very small letters.', joke: 'I did have lunch first. I thought you ought to know.', hush: 'I am slightly surer than I was.' },
    again: ['Don\'t lean on that. Lean on that instead. Now, what were you going to ask?'], busy: 'The light on that corner is perfect, and it lasts about as long as it takes to eat an apple.',
  },
  child: { ask: [
    { q: 'How do you get down again?', a: ['You do exactly the same thing, only sadder.'] },
    { q: 'Does anybody know that you\'re up there?', a: ['Kheti does. He shouts up to tell me what\'s for supper. If it\'s onions, I stay where I am.'] },
  ], again: ['Do you want to see me hang upside down by my knees?'], busy: 'I haven\'t climbed anything for AGES. Bye!' },

  gmember: { ask: [
    { q: 'What happened eleven years ago?', a: ['I sat down.', ['me', 'And?'], 'It was a REALLY good chair.'] },
    { q: 'What do the runes on the board say?', a: ['WIPE YOUR FEET. But everybody assumes it\'s a prophecy, and that has done wonders for the place.'] },
  ], again: ['LOUDER. I\'m old, and besides, I enjoy it.'], busy: 'That\'s enough shouting for now. My chair will be missing me.' },
  skald: { ask: [
    { q: 'Do you make up the words yourself?', a: ['Never. I leave some of them out, which is a different matter altogether, and one you should ask me about when I\'m drunk.'] },
    { q: 'Would you write one about me?', a: ['I\'ve already begun. So far it rhymes "doorstep" with "more step", and I can\'t pretend I\'m happy with it.', 'You\'re going to have to do something that rhymes.'] },
    { q: 'Why is the ninth verse just a number?', a: ['Because whoever wrote it wanted it sung every single year, by people who would have no idea what they were singing.', 'And we have sung it, and we have no idea. It worked perfectly. That\'s the part I don\'t like.'] },
  ], again: ['Shh. I very nearly had a rhyme. ...No. It\'s gone. Go on.'], busy: 'I have it! "Forced step!" No. Leave me. LEAVE me.' },
  cook: { ask: [
    { q: 'How do you cook for ninety people?', a: ['You cook for a hundred and twenty. Thirty of them will have told you that they aren\'t hungry.'] },
    { q: 'Who\'s the fussiest?', a: ['Torvald. He can\'t bear it when his peas touch anything else. And that man once wrestled a BEAR.'] },
  ], again: ['Stir that. You\'re capable of talking and stirring at the same time.'], busy: 'Ninety people are about to come through that door. Get out, or put on an apron.' },
  hilda: {
    ask: [
      { q: 'How do you stop being raiders?', a: ['One morning at a time. Last week we knocked at a village. There we stood, with a basket, while they all hid under their beds.', 'We left the basket on the step. Next week we\'ll try knocking a little more quietly.'] },
      { q: 'Do you enjoy being Jarl?', a: ['I enjoy it when they argue, because it means that nobody is hungry. Hungry people are always terribly polite.'] },
    ],
    yours: { w: 'Say that somebody had robbed you once, and now they\'re standing at your door with a pie. What would you do?', say: [
      ['I\'d invite them in. It\'s a pie.', 'warm', 'Hah! You would be amazed how few people get as far as noticing the pie.'],
      ['I\'d ask whose pie it was.', 'joke', 'HAH! It was OURS! ...The dish was not ours.'],
      ['I\'d open the door a little way.', 'hush', 'A little way is still open. We\'ve built on less than that.']] },
    then: { warm: 'We knocked at another one. They ate the pie, and they kept the dish. I have decided to let them.', joke: 'We went back to collect the dish, and there was a pie in it. A different pie, which they had baked for us. I have no idea what we\'re supposed to do now.', hush: 'They opened the door a crack. I could see a single eye, so I waved at it.' },
    again: ['Sit. Nobody asks me questions standing up.'], busy: 'I can hear two clans agreeing with each other. I had better go and find out what\'s wrong.',
  },

  joss: { ask: [
    { q: 'What do you do on watch these days?', a: ['I write down whatever I see. Yesterday I wrote "Birds." I had to ask Ansel how to spell it.'] },
    { q: 'Do you ever sleep?', a: ['In the daytime. I\'d grown used to the other way. Then the sun came up at last, and it turned out to be MUCH too bright for sleeping in.'] },
  ], again: ['Halt, who goes... oh. You. I know you.'], busy: 'I have to write this down before it stops being true.' },
  wen: { ask: [
    { q: 'What do you like best, now that you\'re up here?', a: ['Far away. We never used to have any.'] },
    { q: 'What do you want to see first?', a: ['Snow. Perpetua says that it\'s cold, and that it falls out of the sky, and that nobody even MINDS.'] },
  ], again: ['I thought of eleven more questions, and then I forgot that you were the one who was asking.'], busy: 'I\'m going to go and look at far away again.' },
};

/**
 * What people notice, the most particular first. k is what is remembered, so each line is only said once. Any of the lines can come from anybody, so none of them can sound like one person.
 */
export const NOTICE = [
  { k: 'worn', when: (s) => s.hearts < s.most, say: ['You look as if you fell off something. Sit down for a minute.', 'Is that blood? ...Jam. Good. Let\'s agree that it\'s jam.'] },
  { k: 'fifty', when: (s) => s.combo >= 50, say: ['Fifty in a row? Somebody was actually COUNTING?'] },
  { k: 'champ', when: (s) => !!s.won.champ, say: ['So you\'re the one who beat Torvald. ...I expected bigger arms.'] },
  { k: 'free', when: (s) => s.skeg === 'free', say: ['I heard about that raider, and how you let them go. My mother would have liked you.', 'You let one of them walk away. People are arguing about it, though I think they\'re being fairly civil.'] },
  { k: 'jail', when: (s) => s.skeg === 'jail', say: ['I heard you caught a raider, and I slept very well that night. Then I started wondering whether they had.'] },
  { k: 'eleven', when: (s) => (s.step.lostisle ?? 0) >= 9, say: ['You were in the paper. They misspelled your name again.', 'I had an uncle who always swore there was somebody down there. We used to pat him on the head. I owe that man a letter.'] },
  { k: 'rank4', when: (s) => s.rank >= 4, say: ['Is that a B? An actual B? Then I had better stand up straight.'] },
  { k: 'rank2', when: (s) => s.rank >= 2, say: ['D already? It took my brother four years to earn a D, and that was in spelling.'] },
  { k: 'fits', when: (s) => s.look.hat === 'plume', say: ['I nearly bowed to that hat, and I\'m a little annoyed about it.'] },
  { k: 'wiz', when: (s) => s.look.hat === 'wizard', say: ['Is that a genuine Seer\'s hat? ...Does it know?'] },
  { k: 'straw', when: (s) => s.look.hat === 'straw', say: ['A straw hat! Turnips, or barley? I can always tell. ...I can\'t always tell.'] },
  { k: 'helm', when: (s) => s.look.hat === 'helm', say: ['You\'re allowed to take the helmet off in here. ...Or not. You know your own head best.'] },
  { k: 'seer', when: cls('seer'), say: ['A Seer! You wouldn\'t mind taking a quick look at my lamp, would you? It\'s been in a mood all week.', 'Please don\'t wave that staff anywhere near the thatch.', 'When you ask it for something, what does it say? ...No, don\'t tell me. I\'d only worry.'] },
  { k: 'reaver', when: cls('reaver'), say: ['That\'s an alarming thing to bring to a friendly conversation.', 'My cousin always dreamed of being a Reaver. He does the shouting beautifully. He\'s a fishmonger.', 'I didn\'t hear you coming. I NEVER hear you people coming.'] },
  { k: 'lampbearer', when: cls('lampbearer'), say: ['Oh, a bell! For a moment I thought I was late for something.', 'I feel better already. Do you charge for that?', 'People do stand up straighter when one of you walks past. Just look at them all.'] },
  { k: 'rich', when: (s) => s.coins >= 400, say: ['You jingle. In your position, I\'d walk on the grass.'] },
  { k: 'birds', when: (s) => s.flock >= 8, say: ['You smell of brass. It\'s those birds, isn\'t it?'] },
];

/** The history of each class, for your notebook. Somebody has to tell you it. */
export const OLD = {
  mage: 'The first Seers were lamplighters. Skystone wakes when it is asked, and one of them once asked too loudly. (Merrily)',
  warrior: 'Reavers were once known as First Over. They walked every new bridge before anybody else would dare, then turned around and waved. (Corrie)',
  priest: 'The first Lampbearers were bell ringers on the little islands. When nobody answered the bell, they went themselves, and took it with them. (Juno)',
  hunter: 'The other half of the Reavers carried bows. Every bridge began with an arrow and a string, and the String Archers had only one arrow each, so they waited for the wind. (Nim)',
  paladin: 'Some Lampbearers were Rope Wardens. They stood at the end of a bridge and promised not to leave it until everybody was safely across. (Hawser)',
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
