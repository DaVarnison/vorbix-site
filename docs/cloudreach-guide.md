# The Cloudreach guide

The story, the history, the places and the people, in one place. It's written for whoever makes the next part, so **it gives everything away**.

What the game says out loud lives in `src/games/stickfront/quest.js`. When one changes, change the other. Things marked *Not built* are plans: players can hear about them but can't go there yet.

- [The world in one minute](#the-world-in-one-minute)
- [Rules of the world](#rules-of-the-world)
- [History](#history)
- [The places](#the-places)
- [The people](#the-people)
- [Playing it](#playing-it)
- [The story so far](#the-story-so-far)
- [Folklore: what people say, and what's true](#folklore-what-people-say-and-whats-true)
- [Where it goes next](#where-it-goes-next)
- [Island design notes](#island-design-notes)
- [How we write it](#how-we-write-it)

## The world in one minute

Cloudreach is a sky full of islands. They float on **skystone**, a blue rock that pushes away from the ground nobody has ever seen. The four capitals sit on so much of it that they never move. Every other island is slowly sinking. A **skybridge** joins a small island to a capital, and while it stands the island shares the capital's steadiness and stops sinking. Everybody says the price is one recruit for the **Anchorguard**.

In Mirrormere's case the price is you: a foundling, left in a basket at the long house on Mirrormere sixteen years ago with a little brass wheel on a string. You can jump off the clouds, and nobody else can. You set out to save one small island, find out you're what it cost, and then find out why all of them are falling.

**What it's about:** no island stays up alone.

## Rules of the world

- **Skystone** is what islands float on. It's also the ammunition, the lamplight and the magic. Every shot fired is a bit less sky.
- **Life force** is what everybody has inside them. Mages call it mana, and spend it on spells. Everybody else spends it on their best moves. It's also what a guard is made of: a mage holds up a small barrier, and everybody else braces behind a weapon or a shield. **Nobody dies.** You're knocked cold and wake up cross.
- **Clouds behave like a sea.** Ships float on them, whales would if there were any, and falling in gets you pushed back up. Nobody goes below them. Not on purpose.
- **The secret under the clouds is water.** Every island came up from down there. Nobody in the game knows this, so nobody may say it, and we never show the bottom. The main villages can't touch the ground, at least not yet.
- **Islands drift** a little above the clouds. The lost ones slipped slowly below the cloud line, one inch at a time.
- **You are an adult at sixteen.** Highcrown won't knock on a child's door, which is why nobody came the year their ship saw you jump. **You never see that ship.** Nobody tells the player about it until the price is named.
- **Sea ships** are the only way between capitals. They leave from a capital, and any inn or home of your own can call one. **Sky ships** are small, and hop to side islands, but only ones you've already walked to over the bridge.
- **You have to hear about a place** before the map will tell you its name.
- **Skybridges** carry steadiness, not just people. Each one is tied to an **anchor stone** at both ends. Crack the stone or lose the bridge, and the island starts sinking again. That's what happened to Dex's home, Thistledown.
- **A capital can only carry so many bridges** before it starts to tip. Highcrown's limit is forty, and there are three hundred islands. That's why somebody has to choose.
- **The Anchorguard** looks after the bridges and the anchor stones. They don't hold anything up themselves.
- **The Wayfarers** are the Anchorguard's smallest company: knights if you like long words, adventurers if you're honest. They go where bridges can't, and pick their own work from the job boards. You are the only one. The place was empty for sixteen years.
- **The four great anchors** hold everything up: Highcrown, Liberty Quay, Sunspire and Emberfell. Each capital has a **seal** and gives it to you when its anchor is safe. The four seals were cut from one.
- **Baths are shared.** Nobody has one at home. Highcrown's water is warmed by the anchor, and it's getting warmer.
- **Mages** ask skystone to do things instead of shooting it.
- **Cold coins** are Evermade money. They never warm up, there's a toothed wheel on each, and they turn to face home.
- **Sunspire is gone** after its story. Everybody got off. Nine days later its broken pieces are pulled into the Lost Isle, and its people move there, with their shops. Anything you missed on Sunspire can still be had from them.
- **The Lost Isle isn't a secret. It was stuck.** It had the first and biggest anchor there ever was. The anchor went out before anybody wrote things down, and the island dropped too low for ships to reach or boats to leave. When you touch the stone it wakes, the island rises, and the stone pulls in what's left of Sunspire and becomes the strongest anchor in the sky. Afterwards everybody knows about it.
- **The Lost Isle was the middle of the world once.** It *is* the scratched-out place in the middle of every map, and the gleam at the bottom of the black spiral was its dead anchor. The rune there says *if you fall, fall west*, because it's west of Sunspire. When it wakes, the spiral stops, and Sunspire comes off the map for good because it's part of the Lost Isle now. When it has been rebuilt, the travel map, the opening and the front page all show the new city, and the sailing road runs through it.
- **The papers get it wrong.** Every island has a local paper, and a few seconds after something big happens a copy comes spinning in. Old copies are kept in the journal, under Notebook. They only know what somebody could have seen, so they never mention the second jump, who caught you, or what the King said behind his door. They're sure your name is Norman until the very end. *(Stories are in `news.js`. Add one whenever something big happens.)*
- **Anchors can't be broken or mended.** Everybody says so. They only go out. Sunspire's did break, *as if something had asked it to*, and nobody knows what.
- **Ticking** means Evermade is near, or something it made is.

- **The biggest anchor crystal** is a question people don't answer. Ask, and they look at the black spiral turning in the clouds in the middle of the sky. It's the Lost Isle's, and once it wakes they'll say so. **The second biggest** is under Highcrown Castle, and you can go down and see it.

- **Who sends the hearts: your true family.** They've been watching from somewhere above. Each heart has a brass wheel on its ribbon, the same as the one from your basket, and a tag in small neat writing. It's also why nobody ever sees who carries you home. **The player must not find this out for a long time.** Until then the game may only hint: the wheel, the handwriting, the tags. Who they are, and why they left you, is still to be written.

## History

It is **Year 212**.

| When | What happened | Who knows |
| --- | --- | --- |
| **The Blank** | Everything before Year 1. The castles and pyramids were already standing. No kingdom has a page from it. | Nobody. Bonk says he does |
| **Year 1** | All four kingdoms start keeping records on the same morning. Nobody wrote down why. | Everybody, and it bothers them |
| **The Chain** | Five capitals share one anchor, the First Anchor, joined by the Chain. The islands hold steady. | Old songs |
| **Year 152** | The Maker of Evermade says the islands are falling because everyone is pulling on the same rope. She's building something to hold it for them, and reading about the Blank. The other four are frightened. They vote, and cut her rope. Evermade goes down in one night. | The rulers who were there. Amunet admits it |
| **After** | Each capital takes home a quarter of the First Anchor, cuts a seal to match, and blames the others. Evermade is scratched off every map and a page goes missing from every school book. The small islands start to sink. | Each kingdom knows a different version |
| **Year 196** | Every bell in Highcrown Castle rings by itself. The same night, somebody leaves a basket at the long house on Mirrormere. | Osric knows about the bells. Nobody has joined the two up out loud |
| **Year 211** | Pip's training day. A Highcrown ship sees you jump off a cloud, writes it down, and goes home. Nobody on Mirrormere looks up. | Thorne. You, once the price is named |
| **Year 212, your birthday** | Every island without a bridge drops at once, then stops. | Everybody |
| **Now** | Somebody is buying and stealing skystone with cold coins. Something under the clouds is ticking, and counting down. | You, a bit |

### How each kingdom explains the Blank

| Kingdom | What they teach |
| --- | --- |
| Aurel | "The castle was here when we got here." It's rude to ask who "we" is. |
| Veyra | We were all one country, or all asleep. It depends who you ask. |
| Solhaven | Somebody built the pyramid and forgot to sign it. Builders don't forget to sign things. |
| Cindral | It's in the ninth verse. The ninth verse is mostly a number, and it goes down by one every year. It's twelve now. |

**Leave the Blank open.** This game is the first of a series and sits near the start of the written history on purpose. No character should ever give the answer as fact.

## The places

### Open now

| Island | Kingdom | Modelled on | What's there |
| --- | --- | --- | --- |
| **Mirrormere** | Aurel | A tiny farm village | The lake, the mill you can climb, the pigeon loft, the old mine and the deep part under it, the big oak and its tree house, the anchor stone, a goat |
| **Highcrown** | Aurel, a kingdom | Old English town and castle | **The hub.** Market street, smiths, tailor, potions, inn, bandstand square, hall of records, the baths, the guard hall with the job board, your free room, the training hall and its yard, the castle with the King in it, and the anchor under that. The story comes back here between voyages |
| **Liberty Quay** | Veyra, a free nation | The thirteen colonies | Painted houses, the red meeting house, docks, Kitty's lamp race, Grubb's toll. The *Second Thoughts* is moored here and you can climb it, from the hold to the crow's nest. A lighthouse at the far end |
| **Sunspire** | Solhaven, a queendom | Ancient Egypt | River, bazaar, a pyramid you go inside, the big steps, the palace. **Falls at the end of its story** |
| **The Lost Isle** | None. People from every island that fell, then Solhaven's too | Grey and shut up at first. Later, a city of round houses on one leg, glass tubes and cars with no wheels, with a pyramid in it | You wake up here after Sunspire. A great oak and an old gatehouse to climb, a cave, a garden with a brass Gardener, and the oldest anchor stone. No ship can reach it until the stone wakes |
| **Emberfell** | Cindral, the clans | Viking age | Turf halls, longships, a mountain with a river of lava, rune stones, the ring, Bonk |

You travel between capitals on **the Second Thoughts**, Captain Nathaniel's ship. Its keel is four hundred rings old, so somebody was building ships in the Blank.

**Hidden islands.** They appear once enough sets of brass eyes are open, and a stone bridge comes up at the end of the nearest capital. You have to be told the name, and walk there the first time. Each has a puzzle and a vault with something worth having.

| Island | Bridge from | Needs | In the vault |
| --- | --- | --- | --- |
| **The Crow's Rest** | Liberty Quay | 2 sets of eyes | Storm gauntlet: 15% more damage |
| **Halfpenny Rock** | Emberfell | 4 sets of eyes | Cloud boots: skills come back 20% faster |

**Pigeon Rock** has no bridge and no eyes. Tully puts it on your map when you reach the rank of Bridge Hand, and the sky ship takes you. It's where the job boards' pigeons live. Pigeon Number Nine keeps bringing notes from an island nobody has charted: WE ARE STILL HERE. ARE YOU? and IF YOU FALL, FALL WEST. *(They come from the Lost Isle.)* The prize is a whistle that brings you the job board anywhere.

**Brass eyes** are Evermade's. Each big island has a set. Hit them all in one go, or in the right order, and they open for good.

### Insides

Seventy-six places have an inside. You see each one like a doll's house with the front taken off: a thick frame, papered or painted walls, and a door marked *way out*. Who lives there should be plain from the room before anybody speaks. Shopkeepers are inside their shops.

| Island | Rooms |
| --- | --- |
| Mirrormere | The long house (with a loft), Maud's kitchen, Hob's shop, the mill, the dry well and the cave under the lake, the pigeon loft, the boat hut, Moss's hut, the miners' room and the deep part under it, the tree house, the old gate (once the bridge is up) |
| Highcrown | The smithy, Alder's armoury, Potions, the tailor, the Sleeping Anchor inn (with a loft), the castle, the Anchor Hall under it, the hall of records, the guard hall, your room (bed, wardrobe, kitchen, washroom), the training hall with straw men to hit, the baths, under the street and the warm room, the Lost Post, behind the clock, room two at the inn, the castle kitchens, the old nursery, the bell loft. After the Lost Isle: the Norman Museum |
| Liberty Quay | The school, the meeting house and the room under its platform, where the anchor is, Rope and sail and the lodger's room above it, the bakery and Ben's attic, the net loft and what's under the docks, the ship's hold and the captain's cabin, the lighthouse, the blue house (for sale, 120 coins) |
| Sunspire | The bazaar and the back of it, Bronze and gold, the house of the queen and her own room, Tia's house, Sena's drawing office, the pump under the river, behind the small stone door, the anchor under that, the house by the river (for sale, 160) |
| Emberfell | Bera's kitchen, Runa's trade hall, the smokehouse, Eyvind's house, Skeg's house, Torvald's house, the deep place inside the mountain, the great hall (with a loft) and what's under it, the turf house (for sale, 200) |
| The Lost Isle | Somebody's house (where you wake up), the small room behind it, inside the great oak, the long table, the counting room, the watch room. After the rebuild: the house on one leg, and a diner called The Two Soups |

A twinkle marks something to look at. Each room has at least one joke and one hint. To add a room, add an entry in `rooms.js`.

### Heard about, not built

| Place | What people know |
| --- | --- |
| **Thistledown** | Mirrormere's neighbour. It fell. The planks still point at it. It shows what losing looks like. |
| **Frostlight Isle** | A lighthouse that blinks three short, one long. Help, or a warning. |
| **The Glass Desert** | It was sand, until something flew over it. |
| **Cogwater** | A harbour built from bits of Evermade that float up at night. First step on the road to it. |
| **The Listening Stair** | A tower that goes down. Its scholars have written down every tick for sixty years. Second step, and the people closest to the truth. |
| **Evermade** | The fifth capital, island of makers. Not on any map: nobody will say where it was. |

## The people

The main ones each start out believing something that isn't true. That's what changes.

| Who | Believes | Learns |
| --- | --- | --- |
| **You** | If I save my island, I've done my part | It can't be done one island at a time |
| **Dex** | It all falls in the end, so don't care too much. Dex's island fell while Dex was away earning its stone | Caring is what holds things up. At the end, Dex asks to come |
| **General Thorne** | You can't save everyone, so choose quickly | A list you can add to is better than one you cross off |
| **Skeg** | Take it, or go without. Skeg's island wrote three letters and nobody came | There's a third way: asking |
| **Pip** | I'm too small to help | Comes with you, and is the one who keeps everybody else on their feet |
| **Tobin** | I only build things | Comes with you, stands in front, and finds out that counts as building something |

**The long house.** *Nettie* keeps it and burns the porridge. *Tobin* came at nine and builds things. *Pip* turned up two winters after you. *Odd* is five, doesn't say much, and picked the name. Moss and Odd look after Mirrormere's anchor once you've left.

**The promise.** When you were small, you, Tobin and Pip shook hands on the doorstep: *if one of us goes off the edge, we all go.* So when the kingdom's price turns out to be you, it gets three of you. Tobin takes the front door off its hinges and carries it as a shield. It's the door all three of you were left at.

**What people call you** gets grander as the story goes on. *Three from the long house*, then *the Doorstep Three* once Liberty Quay is safe, then *the Blessed Trio* once the Lost Isle is rebuilt. People say the skystone blessed you. You were leaning on it. Nobody in the game knows if they're right, and the game doesn't say. It's `TRIO` in `quest.js`.

**The rulers.** *King Osric* of Aurel was eight when Evermade vanished, and was told it was a dream. He also saw a woman walk home across the sky, stepping on clouds the way you do. *Speaker Rook* of Veyra was taught to blame Aurel and never asked who taught the teacher. *Queen Amunet* of Solhaven voted to cut the rope, and has waited forty years for somebody to read the wall she had built to confess it. *Jarl Hilda* of Cindral leads raiders who only started raiding because nobody opened the door. *The Maker* of Evermade has never been seen. Some say she never died. Some say she couldn't.

**The big ones.** They swing something heavy and throw storm bombs.

| Who | Where | Why they matter |
| --- | --- | --- |
| **Torvald** | Emberfell | Champion of the ring. Red beard, horned helmet, enormous axe, kind heart |
| **Grubb** | Liberty Quay, at the far end | A goblin who collects tolls nobody asked for. Wears a watch from Cogwater that runs backwards |
| **Ulf** | Emberfell | Best boaster in Emberfell, nine years running, until you agreed with him |
| **Bonk** | Emberfell, under the mountain | Says he was in a cave on the day before Year 1, so he didn't forget. He saw a tall lady with metal hands tell the sky she was sorry. A brass bird lives on his head |

**On the Lost Isle.** Eleven people live here, and all of them are frightened of you: things that fall bring the rest down with them. *Ansel* is the keeper of the dead anchor and the only one who'll talk. *The Gardener* is brass, waters cabbages, and guards the stone until it notices your wheel. *Perpetua* came from Low Faring, which fell in Year 171. *Joss* keeps the watch log and saw somebody carrying you. *Little Wen* was born there. Nobody has ever seen who leaves the people from fallen islands in the end house with their boots off. After the rebuild, *Queen Amunet*, *Sena*, *Tia*, *Kheti*, *Quill* and *Nebet* live here too.

**Everyone else** has one job and one odd thing about them. The list is in `quest.js`.

## Playing it

Controls can be changed in Settings. These are the ones it starts with.

| Do | Key |
| --- | --- |
| Walk, jump (press again in the air to step off a cloud) | A, D, Space |
| Sprint | Hold Shift. On a phone, tap an arrow twice and hold |
| Climb a rope | Jump at it and keep holding Jump. S slides down. A fresh left or right hops off |
| Washing lines | Land on one and it throws you up. Hold Jump to go higher |
| Talk, use, pick up | E |
| Attack, aimed with the mouse | Left mouse button, or F |
| Block | Hold the right mouse button, or R |
| Specials | 1, 2, 3, 4 |
| Journal, map, bag | J, M, B |

- **Walking with the mouse.** Settings, *Moving around*. Hold the left button and you walk to the pointer. Far away is a sprint, above you is a jump, and a second jump if it's still above you. A quick click attacks, or talks to whoever you click on. The keys still work.
- **Walking to the next island** fades the screen slowly and names where you're going. Turn round before it's done and you stay. `crossing()` in `adventure.js` has the timing.
- **Specials.** Four places. The first opens when Dex teaches you in the first quest, the others at level 3, at five awards and at level 6.
- **Fighting up close.** Whatever you carry, the attack button becomes a run of three blows when somebody is within reach, and the third throws them in the air. Attack while blocking is an uppercut. Keep hitting people in the air and they stay there. Hits in a row are counted on screen; getting hit ends the run.
- **The three of you.** Pip and Tobin walk behind you everywhere, except on the worst day at Sunspire and until the King's ship finds you on the Lost Isle. In a fight you're the strong one. **Pip** stays back, heals you first when you're low, gets anybody who's down up again, and throws turnips. **Tobin** goes in front with the door, guards when somebody swings, and shouts so that they go for him instead of you. Both grow with your level, but on purpose they do less damage than you, and they never land the last blow on a boss.
- **Your own side is safe.** Nothing you or your friends do can hurt or push each other, and it all passes straight through. The same goes for Quick battles and The Broken Chain.
- **How the enemies fight.** They take turns. Only one or two go for you at once, and the rest hang back, shuffle and try to get round you. Nobody shoots or charges from off the screen. Every attack has a warning first: red if it's for you, orange if it's for a friend. Two newer kinds: **shields**, which stop anything from the front, so go round, wait for the swing, or land the third blow; and **dashers**, who run at you and then need a breather.
- **Easy, Normal and Hard.** You choose after your class, and can change it in Settings, when you pause a fight, or when you lose one. It changes how long the warnings are, how long they rest, how hard they hit, how many go at once, how often they get behind you, and how much Pip heals. It never gives them more health. The numbers are `HARD` in `brawl.js`, and `node test/balance.mjs all` plays every fight on all three and prints who wins.
- **Waves, bosses and loot.** Some fights come in waves. Bosses (Grubb, the Doorman, the Gardener, Bonk, Torvald) have a name card, a long health bar, and a temper at half health, when their friends may turn up. They charge: block it at the last moment, or let them hit a wall, and they're dizzy. Anybody you knock out drops coins, and sometimes food.
- **Every boss has a trick.** Hitting them always works, but noticing something works better. Grubb has to pick up his coins, the Doorman is cracked behind, Torvald's axe gets stuck when he misses, Bonk sits down after three goes, Silas can be caught in his own cold, and the Gardener stops to look at the wheel round your neck if you block it. Miss it for ten seconds or so and you get a hint. They're in `TRICKS` in `brawl.js`.
- **Skills.** Every class has 4 attacks, two branches of 3 specials, and 3 passives that are always on. Anybody can learn 5 more. You can take your points back whenever you like. Add one in `SKILLS` or `PASSIVES` in `brawl.js`.
- **Only you.** The gift has its own page and can't be bought. It starts with the double jump and wakes a bit more when the stone at Mirrormere is mended, when the King explains, and with each seal. The last place on it stays empty in this part. The game never says where it comes from. *(It runs in your true family.)*
- **Your level** is in the journal, under You, next to your rank. The main screen only shows the bar filling up.
- **Ranks.** Jobs put lines on your badge: one each, two with a fight. New Coat, Errand Hand (3), Pathfinder (7), Bridge Hand (12), Far Wayfarer (20), Keeper of the Board (32). Each hands over coins, gear or skill points. They're in `RANKS`.
- **Standing.** Each kingdom remembers the jobs you did there and whether you put its anchor right. Every step up takes 5% off its shops. Ranks and standing are in the journal, under You.
- **The notebook** has two halves. *Secrets* is what you've heard about the world. *Dear Nobody* is your diary, written as things happen: it starts by insisting there was a branch, and slowly stops. It only knows what you know. Entries are in `DIARY`.
- **Blocking** stops whatever comes from in front and uses life force while you hold it. A mage's barrier lasts longer but pays more for each hit. A weapon guard burns faster but shrugs hits off. Raise it at the last moment and it's free, and the attacker is left open. Run out and your guard breaks.
- **Hearts.** You carry up to three. Knocked down in a real fight, you lose one and get back up. Running away costs one too. Practice bouts cost nothing. Lose the last and you wake up in the last capital you were in with one heart, 10 to 50 coins poorer. With no coins, you lose 6 to 15% of your health or life force for 2 to 10 minutes instead.
- **Finding hearts.** When you're short of one, they fall out of the sky every half minute or so while you walk around. The numbers are in `lives.js`.
- **Job boards.** One in the guard hall and one in each other capital, all showing the same work. You take one job at a time and are paid the moment it's done: find things, carry something to somebody, or win a fight. Jobs come round again. You can follow the job or the story in the line at the top. To add one, add an entry to `JOBS` in `quest.js`.
- **Your buttons** are at the bottom of the screen all the time, including specials you haven't opened yet. Potions join them in a fight.
- **The journal** opens at Quests: only the ones you've run into, with finished ones under their own tab. It also has a page about you, the skill tree, your notebook, awards, friends and settings.
- **The quest line at the top** points the way, but only if your character knows it. Otherwise you have to ask somebody.
- **Gear** gets better with sky iron, cloth, skystone dust and your level, or with a kit from a shop. The bag shows what each step needs.
- **Your look** can only be changed fully at a wardrobe: a tailor, a smithy, your free room at Highcrown, or a house you've bought.
- To add an award, add a line in `goals.js`. To add a side quest, add an entry to `SIDE` in `quest.js`.

## The story so far

You start by falling out of the sky onto a tiny island, where you design your character and then choose a class. Then it's a year ago, you're fifteen, and Pip has made a training list: walk, jump, pick up, talk, hit, block, and jump off nothing to get a kite. Pip and Tobin agree to keep that last one secret. Pip tells the goat.

Then it's your birthday.

1. **The Polite Letter** (Mirrormere). The west field falls off. Maud writes to Highcrown, and a warship comes. General Thorne will let the island anchor to them, *for a price*. You say "we'll pay anything", and nobody will tell you what the price is. You go through the mine, beat a thief, and find the anchor stone cracked, with one piece in the mine, one stolen by a magpie and one inside the goat, which Moss doesn't want to talk about. Raiders come for the stone. Dex takes the ones on the ship, and Pip and Tobin come over the hill with soup and a door: the first fight as three. *You choose whether Skeg goes free or to jail, and Emberfell remembers.* Then the stone is mended, it glows, and the bridge builds itself to Highcrown. Only then does Thorne name the price: **you**. The island was crossed off the list, and they came back because a ship once saw you jump twice. You can ask what you get, or what happens if you say no, before you join the Wayfarers. You try to make Pip and Tobin stay. They remind you of the promise, and the general, who asked for one, gets three.
2. **A Word With the King** (Highcrown). Everything up to here has been a tutorial, and this finishes it: Dex and the guard hall, the job board, your own room, Captain Wren and the training hall. Then the King shuts the door and tells you why they were looking. Every small island dropped on one morning because something is happening to the four great anchors. He gives you **his seal**, and asks you to make sure each anchor is safe.
3. **Three Short of a Lamp** (Liberty Quay). Somebody is stealing the light out of the lamps. The lamps are cut from the anchor, so it's going dim with them. Three clues point to Silas, the committee's own clerk, paid in cold coins to "turn something back on".
4. **The House of the Long Sleep** (Sunspire). The anchor has slipped, and it's locked in a tomb. Three tablets, three levers to set it straight, a wall with a ruler chipped off it, and tea with a queen who tells you what they did. The cup starts to shake. You set the stone straight, and it breaks anyway: *this is the time you lose*. You bang on doors, fetch Tia down off the tallest pillar, and get every last person on to the ships. Pip and Tobin are already aboard, counting heads. The dock drops before you can get on. You jump, and jump again, and it isn't enough. Somebody catches you by the back of the coat. You never see who.
5. **If You Fall, Fall West** (the Lost Isle). You've been asleep for nine days in a made bed. You knock on doors and nobody will open. Ansel, an old man on a wall, tells you where you are and why nobody can leave. You get past the brass Gardener and lean on the dead anchor stone, and it wakes: the island rises, and the pieces of Sunspire fly in and join on to it. Everybody comes out and names you **the Savior of the Lost Isle** (an award). King Osric, Queen Amunet and Dex arrive by ship, with Pip and Tobin, who are with you again from here. Dex had a funeral for you. Sunspire's people move in, six weeks go by, and there's a new city, built from some very old drawings *(the Maker's)*. The King sends you on to Emberfell from there.
6. **Hit Torvald, It Is Polite** (Emberfell). A feast, a fight, and a mountain that ticks. The anchor is holding, but there's a big brass thing beside it, counting. The key with no door.

The King sends you to Liberty Quay, Sunspire and Emberfell one at a time, by sea ship, and you bring each seal back to him before the next harbour opens. The exception is Emberfell: he sends you there from the Lost Isle.

**On the side: letters from Wick.** Sixty years ago, Evermade's school gave every child a pen friend. Wick, aged eight, got "O.", who lived in a castle. Five letters are hidden indoors, one on each island. They get shorter and sadder until the day the rope was cut: *Write back soon. I will be wherever we end up.* They tell the player what the missing page in every school book says. Take all five to the toy box in the throne room and King Osric, who is O., writes back at last. There is no address for the reply yet, so the next game can deliver it.

**The ending, for now.** The four seals fit together and leave a hole in the shape of a fifth. The coins light up and point at the Lost Isle, or at something underneath it. Under the clouds, a bell rings.

*The Broken Chain*, under **Play offline**, is the first version of the game. It tells its own story with some of the same people, and isn't part of this history.

## Folklore: what people say, and what's true

People disagree about Evermade on purpose. Every story goes in the player's notebook, and hearing twelve of them opens the last chapter title.

| What they say | True? |
| --- | --- |
| The lamps lit themselves and the doors knew your name | Yes |
| Metal guards who never slept | Yes. One of them is the giant in Eyvind's song |
| A door that led to yesterday | Not quite. It led to the Blank, or so the Maker thought |
| It fell | No. It was cut loose |
| The Maker is dead | Open |
| A brass bird is following you | Yes. It's counting people, and it's polite about it |
| The moon is a cheese | Maud stands by it |

**Hidden in the game:** four cold coins, a key with no door, a brass feather (from meeting the bird three times), the lever wall, the boards at the edge of each map, Kitty's race, and what Bonk remembers.

## Where it goes next

**First, rework the five big islands**, one at a time, using the [design notes](#island-design-notes). The Lost Isle was built that way from the start. In this order:

1. **Mirrormere: done.** Ten new places inside. The mill, the orchard, the boat hut and Moss's lookout can all be climbed. The mine has a room off it and a deep part below. After the bridge there are lamps, a stall, visitors from Highcrown and new things to hear from everybody, and again once you come home from the Lost Isle.
   - **The measuring book:** the wind took five pages out of Moss's book. Find all five and Moss works out that the island should have sunk twelve years ago. Somebody has been underneath, pushing it back up. *(That's your true family. Nobody says so.)*
2. **Highcrown: done.** Nine new places inside, on three levels.
   - **Up:** a rope in the lane by the smithy goes up on to the roofs. Washing lines between the houses throw you back up if you miss. On the roofs are the Lost Post and, at the end, a room behind the clock. Scaffolding on the castle goes up to the bell loft.
   - **Down:** the hole by the hall of records goes to the dark place under the street, where forty ropes hold forty bridges, and behind that to the warm room at the bottom of the anchor.
   - **Behind doors:** the castle kitchens, the old nursery with five chairs, and room two at the inn.
   - **One thing in pieces:** the Anchor Song. Five lines, cut up and hidden: under the street, in the Lost Post, behind the clock, in the nursery and in the bell loft. Fenn plays it. The ending is torn off, and you know it, though nobody taught you. Something underneath sings back.
   - **After the Lost Isle:** flags, a statue of you called Norman, the Norman Museum, visitors from Sunspire, the Lost Isle shining where the spiral was, and new things to hear from nearly everybody.
3. **Liberty Quay: done.** Nine new places inside, and a quest where each thing you carry opens the next place.
   - **The chain:** Ben's kite is stuck at the top of the mast. Fetch it and he gives you the lamp rota. Merrily, up the lighthouse, lends you a lantern with a cold light. With that you can search the ship's dark hold, where there's a frozen glove. The glove fits Silas. Beat him and you get his room key, and his account book says which bells open the floor of the net loft: loaf, book, hammer, fish. Under it are the stolen lights.
   - **The ending:** you put the lights back into four lamps yourself, and the whole street comes on. After that there's bunting, Silas lights the lamps by hand every night, and everybody has something new to say.
   - **One thing in pieces:** the first page of the school book, cut into five. It was written by a child in Year 1. Prudence reads it to the class.
4. **Sunspire: done.** Seven new places inside, and three tablets you can win in any order.
   - **The moon:** in the corridor, behind the two robbers.
   - **The star:** the bazaar cat sleeps on it. She's under the river, asleep on a warm machine. Bring her home and she'll swap.
   - **The sun:** behind a small stone door with a stone man in front of it, who only lets in the Queen. He goes by the gold. The wind took Nebet's last gold leaf to the top of the tallest pillar; fetch it and Nebet makes you a mask. On the way out, the mask slips.
   - **One thing in pieces:** the fifth ruler's face, chipped off the wall and hidden in five places by somebody who couldn't throw it away. She's laughing. If you miss any, Sena has them on the Lost Isle.
   - **More to miss when it goes:** Tia's chart of what she's climbed, a party laid for five, and the anchor, perfect, with a line in it as thin as a hair. The Doorman throws away the list and helps everybody on to the ships.
5. **Emberfell: done.** Six new places inside, and three things for the feast you can get in any order.
   - **The fish:** at the very top of the smokehouse. Climb.
   - **The mushrooms:** deep in the mountain, but Bonk has his foot against the warm door because it's cold. Only one sock in Emberfell would fit him, and it's on Torvald's washing line.
   - **The horn:** Ulf's, for being the best boaster on the island. Win it off him in a flyting (a boasting match). You don't win by hitting back. You win by agreeing, and making it worse. Eyvind has a book about it.
   - **One thing in pieces:** Bonk's five drawings of the day of the big light. He has had them in the wrong order for two hundred years, and thinks everybody forgot him because he was rude. Put them the right way round.
   - **The hall remembers Skeg.** If you let Skeg go free, there's a name cut into the table and a third mug set out for you. If you didn't, there's only chalk.
   - **After the ring:** the trapdoor under the hall opens, and you can see their anchor, and the big brass thing next to it, and the number in its window.

*Not built.* Then, the rest of this story:

1. **Highcrown.** The finale. You get home, and the city that never sinks is about to. Everything that has been said about it "never moving" comes due: the note the anchor misses, the bath water, the forty bridges. Everybody you've helped comes to hold it up. No island stays up alone.

Hints already in the game: the clock that is always four minutes slow because the tower leans with the street, the marble that rolls away from the castle, the rocking horse that rolls down the nursery floor, the marks in the warm room that stop at forty, the ropes spun for thirty, Tamit from Sunspire ("I used to say it in exactly that voice"), and the Anchor Song ("What if the ring breaks? Then we all sing"), which could be how the city is held up at the end. Also: the King looks at the floor when he says "as long as Highcrown stands", Bertram's warm bath, the line on the bathhouse wall, Jarl Hilda's "if that thing stops counting", and Emberfell's seal saying "for today".

After that, the wider series:

1. **The Bell Under the Clouds.** Finding a way down.
2. **Three Short, One Long.** Frostlight Isle. The lighthouse keeper has been answering somebody.
3. **The Glass Desert.** What flew over it.
4. **What the Tide Brings Up.** Cogwater. Somebody is sending the pieces back.
5. **The Listening Stair.** The people who have written down every tick, and worked out what happens at zero.
6. **Evermade.** Its own expansion. The key finds its door. It should answer *what happened to Evermade*, and leave *what happened before Year 1* as a bigger question.

**Things we've promised players, so they need paying off:** who left the basket, who sends the hearts and signs nothing, who caught you when Sunspire fell, whose small room that is on the Lost Isle, what is looking for it, who else could step on clouds, who scratched out the middle of every map, what's under the Lost Isle, who built the brass eyes, the countdown (twelve), who buys the skystone, what gets turned back on, the key, the bird, the light that goes round in the hole, Grubb's backwards watch, and Bonk's tall lady.

## Island design notes

The full version, with a checklist, is in [Building an island](island-building-guide.md).

From looking at how Poptropica's islands are laid out. These are lessons about structure only. We use none of its art, words or code.

- **Lots of small places.** Its bigger islands have 14 to 26 places each, most of them small. New islands should have more rooms and back ways before they get wider.
- **Go up as well as along.** The outdoor place we opened was about a third as tall as it was wide, with things to find at different heights.
- **Rooms you can climb.** Even a diner has counters to stand on and something bouncy.
- **People change when you do something.** The same cook has a different face once the villain is beaten. Everybody on an island should look or talk differently after its big moment. On the Lost Isle the doors open, the sky clears, and later there's a whole city.
- **One thing in pieces.** Pages of a handbook, spread over several places, that only help once you have them all.

From watching a full run of one of its islands:

- **A hole in the main street goes somewhere.** Under the busiest place there is a dark one, and you climb out of it somewhere new.
- **Ropes and washing lines.** Climbing is quick and forgiving, and missing a jump is fun, because something bounces you.
- **In the dark you see only what's near you.**
- **Bring something back and the place changes in front of you.** The flag goes up, and then the ship comes in.
- **Finishing an island is an event:** a card, a medal, and a bag of coins. Every island has one now, and old saves get theirs. You can wear it. They're in `MEDALS` in `quest.js`, and `medal()` in `adventure.js` shows the card.

## How we write it

- Short lines. Say the odd thing plainly and move on.
- Everyone wants something, even if it's only a chair.
- A clue has to be fair. A player who listens should get there before the character does.
- Nobody is simply bad. Everyone who does harm has a reason they'd say out loud.
- Side jobs should be about the same thing as the main story: asking for help, and giving it.
- When someone tells you the truth about Evermade, someone nearby should be telling you something sillier with the same straight face.
