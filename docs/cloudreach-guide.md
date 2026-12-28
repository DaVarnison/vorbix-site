# The Cloudreach guide

The story, the history, the places and the people, in one place. It's written for whoever makes the next part, so **it gives everything away**.

What the game says out loud lives in `src/games/stickfront/quest.js`. When one changes, change the other. Things marked *Not built* are plans: players can hear about them but can't go there yet.

- [The world in one minute](#the-world-in-one-minute)
- [Rules of the world](#rules-of-the-world)
- [History](#history)
- [The places](#the-places)
- [The people](#the-people)
- [The story so far](#the-story-so-far)
- [Folklore: what people say, and what's true](#folklore-what-people-say-and-whats-true)
- [Where it goes next](#where-it-goes-next)
- [How we write it](#how-we-write-it)

## The world in one minute

Cloudreach is a sky full of islands. They float on **skystone**, a blue rock that pushes away from the ground nobody has ever seen. The four capitals sit on so much of it that they never move. Every other island is slowly sinking. A **skybridge** joins a small island to a capital, and while it stands the island shares the capital's steadiness and stops sinking. The price is one recruit for the **Anchorguard**.

You are that recruit, from a farm island called Mirrormere. You set out to save one small island and find out why all of them are falling.

**What it's about:** no island stays up alone.

## Rules of the world

- **Skystone** is what islands float on. It's also the ammunition, the lamplight and the magic. Every shot fired is a bit less sky.
- **Fights go in turns** because skystone needs a moment to breathe between shots. **Nobody dies.** You're knocked cold and wake up cross.
- **Clouds behave like a sea.** Ships float on them, whales would if there were any, and falling in gets you pushed back up. Nobody goes below them. Not on purpose.
- **Ships** carry you between the capitals. A bridge joins a small island to its nearest capital.
- **Skybridges** carry steadiness, not just people. Each one is tied to an **anchor stone** at both ends. Crack the stone or lose the bridge, and the island starts sinking again. That's what happened to Dex's home, Thistledown.
- **A capital can only carry so many bridges** before it starts to tip. Highcrown's limit is forty, and there are three hundred islands. That's why somebody has to choose.
- **The Anchorguard** looks after the bridges and the anchor stones. They don't hold anything up themselves.
- **Mages** ask skystone to do things instead of shooting it.
- **Cold coins** are Evermade money. They never warm up, there's a toothed wheel on each, and they turn to face home.
- **Ticking** means Evermade is near, or something it made is.

## History

It is **Year 212**.

| When | What happened | Who knows |
| --- | --- | --- |
| **The Blank** | Everything before Year 1. The castles and pyramids were already standing. No kingdom has a page from it. | Nobody. Bonk says he does |
| **Year 1** | All four kingdoms start keeping records on the same morning. Nobody wrote down why. | Everybody, and it bothers them |
| **The Chain** | Five capitals share one anchor, the First Anchor, joined by the Chain. The islands hold steady. | Old songs |
| **Year 152** | The Maker of Evermade says the islands are falling because everyone is pulling on the same rope. She's building something to hold it for them, and reading about the Blank. The other four are frightened. They vote, and cut her rope. Evermade goes down in one night. | The rulers who were there. Amunet admits it |
| **After** | Each capital takes home a quarter of the First Anchor and blames the others. Evermade is scratched off every map and a page goes missing from every school book. The small islands start to sink. | Each kingdom knows a different version |
| **Year 201** | Mirrormere begins to fall. | Moss, who measured it |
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
| **Mirrormere** | Aurel | A tiny farm village | The lake, the orchard, the old mine, the big oak, the anchor stone, a goat |
| **Highcrown** | Aurel, a kingdom | Old English town and castle | Market street, blacksmith, armourer, tailor, potions, inn, practice yard, the King |
| **Liberty Quay** | Veyra, a free nation | The thirteen colonies | Painted houses, the red meeting house, docks, tall ships, Kitty's lamp race, Grubb's toll |
| **Sunspire** | Solhaven, a queendom | Ancient Egypt | River, bazaar, a pyramid you go inside, the big steps, the palace |
| **Emberfell** | Cindral, the clans | Viking age | Turf halls, longships, a mountain with a river of lava, rune stones, the ring, Bonk |

You travel between capitals on **the Second Thoughts**, Captain Nathaniel's ship. Its keel is four hundred rings old, so somebody was building ships in the Blank.

### Insides

Seventeen buildings have an inside. You see each one like a doll's house with the front taken off: a thick frame, papered or painted walls, and a door marked *way out*. Who lives there should be plain from the room before anybody speaks. Shopkeepers are inside their shops.

| Island | Rooms |
| --- | --- |
| Mirrormere | Home (with a loft), Maud's kitchen, Hob's shop |
| Highcrown | The smithy, Alder's armoury, Potions, the tailor, the Sleeping Anchor inn (with a loft), the throne room |
| Liberty Quay | The school, the meeting house, Rope and sail |
| Sunspire | The bazaar, Bronze and gold, the house of the queen |
| Emberfell | Bera's kitchen, Runa's trade hall, the great hall (with a loft) |

A twinkle marks something to look at. Each room has at least one joke and one hint. To add a room, add an entry in `rooms.js`.

### Heard about, not built

| Place | What people know |
| --- | --- |
| **Thistledown** | Mirrormere's neighbour. It fell. The planks still point at it. It shows what losing looks like. |
| **Frostlight Isle** | A lighthouse that blinks three short, one long. Help, or a warning. |
| **The Glass Desert** | It was sand, until something flew over it. |
| **Cogwater** | A harbour built from bits of Evermade that float up at night. First step on the road to it. |
| **The Listening Stair** | A tower that goes down. Its scholars have written down every tick for sixty years. Second step, and the people closest to the truth. |
| **Evermade** | The fifth capital, island of makers. The hole in the middle of the map. |

## The people

The main ones each start out believing something that isn't true. That's what changes.

| Who | Believes | Learns |
| --- | --- | --- |
| **You** | If I save my island, I've done my part | It can't be done one island at a time |
| **Dex** | It all falls in the end, so don't care too much. Dex's island fell while Dex was away earning its stone | Caring is what holds things up. At the end, Dex asks to come |
| **General Thorne** | You can't save everyone, so choose quickly | A list you can add to is better than one you cross off |
| **Skeg** | Take it, or go without. Skeg's island wrote three letters and nobody came | There's a third way: asking |
| **Pip** | I'm too small to help | Pip keeps Mirrormere's anchor |

**The rulers.** *King Osric* of Aurel was eight when Evermade vanished, and was told it was a dream. *Speaker Rook* of Veyra was taught to blame Aurel and never asked who taught the teacher. *Queen Amunet* of Solhaven voted to cut the rope, and has waited forty years for somebody to read the wall she had built to confess it. *Jarl Hilda* of Cindral leads raiders who only started raiding because nobody opened the door. *The Maker* of Evermade has never been seen. Some say she never died. Some say she couldn't.

**The big ones.** They swing something heavy and throw storm bombs.

| Who | Where | Why they matter |
| --- | --- | --- |
| **Torvald** | Emberfell | Champion of the ring. Red beard, horned helmet, enormous axe, kind heart |
| **Grubb** | Liberty Quay, at the far end | A goblin who collects tolls nobody asked for. Wears a watch from Cogwater that runs backwards |
| **Bonk** | Emberfell, under the mountain | Says he was in a cave on the day before Year 1, so he didn't forget. He saw a tall lady with metal hands tell the sky she was sorry. A brass bird lives on his head |

**Everyone else** has one job and one odd thing about them. The list is in `quest.js`.

## The story so far

You start by falling out of the sky onto a tiny island, where you design your character and then choose a class. Then you're in Mirrormere.

1. **The Polite Letter** (Mirrormere). The west field falls off. Maud writes to Highcrown. A general comes, asks what you can do, and you join the Anchorguard. You find three shards, mend the anchor stone so that a bridge can be tied to it, and beat Skeg, a raider after the same stone. The bridge lands, and Mirrormere stops sinking. *You choose whether Skeg goes free or to jail, and Emberfell remembers.*
2. **A Word With the King** (Highcrown). You win a bout and Mirrormere gets to keep its bridge. You ask about the other three hundred islands. Osric gives you the first quarter of the First Anchor.
3. **Three Short of a Lamp** (Liberty Quay). Somebody is stealing the light out of the lamps. Three clues point to Silas, the committee's own clerk, paid in cold coins to "turn something back on".
4. **The House of the Long Sleep** (Sunspire). Three tablets, three levers, a wall with a ruler chipped off it, and tea with a queen who tells you what they did.
5. **Hit Torvald, It Is Polite** (Emberfell). A feast, a fight, and a mountain that ticks. The key with no door.

Chapters 3 to 5 can be done in any order.

**On the side: letters from Wick.** Sixty years ago, Evermade's school gave every child a pen friend. Wick, aged eight, got "O.", who lived in a castle. Five letters are hidden indoors, one on each island. They get shorter and sadder until the day the rope was cut: *Write back soon. I will be wherever we end up.* They tell the player what the missing page in every school book says. Take all five to the toy box in the throne room and King Osric, who is O., writes back at last. There is no address for the reply yet, so the next game can deliver it.

**The ending.** The four quarters fit together and leave a hole in the shape of a fifth. The coins light up and point at the middle of the map. Under the clouds, a bell rings.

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

*Not built.* In order:

1. **The Bell Under the Clouds.** Finding a way down.
2. **Three Short, One Long.** Frostlight Isle. The lighthouse keeper has been answering somebody.
3. **The Glass Desert.** What flew over it.
4. **What the Tide Brings Up.** Cogwater. Somebody is sending the pieces back.
5. **The Listening Stair.** The people who have written down every tick, and worked out what happens at zero.
6. **Evermade.** Its own expansion. The key finds its door. It should answer *what happened to Evermade*, and leave *what happened before Year 1* as a bigger question.

**Things we've promised players, so they need paying off:** the countdown (twelve), who buys the skystone, what gets turned back on, the key, the bird, the light that goes round in the hole, Grubb's backwards watch, and Bonk's tall lady.

## How we write it

- Short lines. Say the odd thing plainly and move on.
- Everyone wants something, even if it's only a chair.
- A clue has to be fair. A player who listens should get there before the character does.
- Nobody is simply bad. Everyone who does harm has a reason they'd say out loud.
- Side jobs should be about the same thing as the main story: asking for help, and giving it.
- When someone tells you the truth about Evermade, someone nearby should be telling you something sillier with the same straight face.
