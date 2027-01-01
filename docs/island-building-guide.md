# Building an island

How to build a Windloft island that plays the way Poptropica's did, with real fights in it. It covers the map, the people, the story, the quests and the fights. The world itself is in the story guide, which is kept private.

Everything here is about how those islands were put together. We use none of Poptropica's art, words or code.

## The short version

1. Somebody has a problem you can **see** when you arrive.
2. You fix it with **things you carry**, and each thing opens the next place.
3. Every island has **one new trick** the others don't.
4. The villain is beaten by **noticing something**, and then hitting them.
5. The place **changes in front of you**, and you get a medal.

## What we learned from Poptropica

### How an island runs

Super Power, Shark Tooth, 24 Carrot and Time Tangled are very different islands, but most of them share these parts:

| Part | What happens | Example |
| --- | --- | --- |
| Arrive | A main street with doors, people and one thing plainly wrong | A meteorite has hit the prison and the villains are out |
| Ask | Somebody has a problem and no idea what to do about it | The mayor of a town with no carrots |
| Fetch | One thing gets you the next | A bowl gets milk, milk gets the cat home, and the cat's owner has a crowbar |
| Get in | A place you couldn't enter before | The crowbar opens a drain. Under it is a factory |
| Pass as somebody | A costume, a password or a translated word | Rabbit ears make the drones ignore you |
| Face them | The villain, who has a trick of their own | See the next table |
| Come home | The place is different, somebody says so, and you get a medal | The newspaper prints it, and gives somebody else the credit |

Two things make this work. **Every item has one clear use**, so your bag is a list of what you can do next. And **you usually meet the lock before the key**, so finding the key feels like your own idea.

### Super Power Island

This is the one you liked, and it's the best model for our fights. You collect the criminals' files and a pair of handcuffs, then catch six villains. The first two and the last come in a set order, and the three in the middle are yours to choose. No two are beaten the same way:

| Villain | How you win | What it's really testing |
| --- | --- | --- |
| Copy Cat | Tag all her copies | Chasing, quickly |
| Speeding Spike | Keep jumping over him until he slips on a wet floor | Patience, and using the room |
| Sir Rebral | Push a rock to where he throws the ground up, so it lands on him | Using his power against him |
| Ratman | Turn a wheel to soak his flies, then dodge them | Reading the room, then being quick |
| Crusher | Use a crane, because you can't hurt him | Finding another way |
| Betty Jetty | You're finally given flight, and chase her | One new power, saved for the end |

After each one, the newspaper reports it. At the very end, somebody else takes the credit and you swap a hot dog for your medal. A joke at the finish does more than a bigger explosion.

### What the makers said

- Mitch Krpata said each new island was like starting from zero, and that they tried to do something different from last time.
- Krpata also liked people who are only there to bring the place to life, and characters who take themselves too seriously. *Monkey Island* was an influence.
- Jeff Kinney's idea was one character who carries everything with them, visiting places that each have their own rules.

## Map

- **Draw the locks first.** Before drawing any ground, write down every locked thing and what opens it. Ron Gilbert, who made *Monkey Island*, plans games this way: start at the end and work backwards.
- **Go wide in the middle.** One long line of errands is dull, and one stuck puzzle stops everything. Open with one job, split into two or three that can be done in any order, then bring them back together.
- **A street, then up, then down.** The street has the doors. Above it are roofs, masts and ledges. Below it is somewhere dark. Aim for 10 to 20 small places.
- **Show it before you can reach it.** The kite is stuck on the mast long before you know you need it.
- **Shortcuts home.** The far end should drop you back near the middle.

### Not looking like a flat platform game

- **Nothing floats.** Everything you stand on is *something*: a roof, a branch, a crate, a yard on a mast.
- **The line and the picture are two things.** Where your feet go is a thin, hidden line. What you see is a finished drawing that happens to have an edge there: a sill, a porch roof, an awning, a sign. Never draw the line itself.
- **Show what holds it up.** Legs to the ground, brackets to a wall, or a limb that starts at the trunk. If you can't say what stops it falling, it looks wrong. In the code, that's `perch()` in `isles.js`: you choose what it's made of, and it draws the edge and the support.
- **Match the place.** Porch roofs over a market street, broken arches in a ruin, lit walkways in a city. The same plank everywhere is what makes a level look clunky.
- **Pale on top, dark behind.** The edge you land on is the lightest thing near it, so it can be part of the scenery and still be easy to see.
- **Three layers at least.** A pale, slow background; the place you walk in; and a few big dark things close to you, passing in front.
- **Far means paler and simpler.** Save outlines, strong colour and detail for what you can touch. If everything is equally loud, it goes flat.
- **Rooms go back.** Put things against the back wall and on the floor in front, so people stand between them.
- **No two rooms alike.** Every room has a line in `decor.js`: its walls, ceiling, lamps, a way through the back wall, and something big and dark at the very front. Upstairs is reached by stairs along the back wall, never by ledges you have to climb over.
- **Things that carry you** are drawn by `world/currents.js`. Give a flow or a lift to the land and it gets its waves, its floating things, or its wind. A lift with a `duct` gets a pipe, a fan and a flag that says whether it's on.

## People

Each person needs four things. If you can't fill in the row, cut them.

| | Question | Merrily, who keeps the lighthouse |
| --- | --- | --- |
| **Job** | What are they doing when you walk in? | Keeping a light |
| **Want** | What would make their day? | A visitor, though she'd never say so |
| **Odd thing** | What will the player repeat to a friend? | She hasn't come downstairs since 209 |
| **Use** | What do they give, block or explain? | The cold lantern |

- About a third of the people can have no use at all. They make it a place.
- Two or three lines at a time. The first is funny or strange, and the last is useful.
- **Everybody gets new things to say after the big moment.** This is the cheapest way there is to make a world feel alive.
- Two people should disagree about something.
- You should be able to tell somebody by their outline: a hat, a height, a thing they carry.

## Story

Use five beats, each one a thing you *see*:

1. **Something is wrong.** You can see it from the dock.
2. **It's bigger than that.** Two or three clues, any order.
3. **It's somebody.** The player should get there just before the character does.
4. **It goes wrong, or it costs something.**
5. **It's put right in front of you.** You do the last part with your own hands.

Each island also moves the big story by **one step**, and leaves **one question** open.

## Puzzles

| Kind | What you do | Where we have one |
| --- | --- | --- |
| Item and lock | Bring the thing to the place | The cold lantern and the dark hold |
| Order | Read or overhear an order, then do it | The bells in the net loft |
| Pass as somebody | Wear or say the right thing | The Queen's mask and the Doorman |
| Use the room | A wheel, a crane, water, a rope | The three levers at Sandspire |
| Pieces | Find them all over the island | The first page, the Anchor Song |
| Getting there | The climb is the puzzle | The mast, the lighthouse |
| Quick | Do it before it shuts | Brass eyes, Kitty's race |

- **Say no in a useful way.** "It's locked" is a wall. "It's locked, and there's flour on the handle" is a clue.
- **Wrong tries are free.** Something funny happens and you go again.
- **The clue lives in the game**, on a wall or in somebody's mouth, and it stays in the journal.
- **Three hints, each plainer than the last.** A stuck player who asks twice should be told.

## Fights

This is our twist. Poptropica's early islands had puzzles where a fight would go. Super Power showed that a villain can be a puzzle *and* a chase. We have a proper fighting system, so ours can be all three.

- **A boss has one trick.** Hitting them works a little. Noticing the trick works a lot.
- **Teach it, test it, twist it.** Many Zelda dungeons hand you a tool, make you use it, and then build the boss around it. Whatever the island taught you is what beats the boss.
- **Always show it coming.** Every big hit has a wind-up you can see.
- **Never lock anybody out.** The trick makes it quicker. A stubborn player can still win by hitting, or a friend shouts the answer.
- **Few and good.** Two or three fights on an island, each for a reason somebody would say out loud.
- **Win something you can see:** a key, a confession, a changed mind.

### Tricks for the bosses

All in the game, in `TRICKS` in `brawl.js`. A hint comes up if you haven't noticed after about ten seconds.

| Boss | The trick |
| --- | --- |
| **Silas** (not on an island yet) | He calls the cold down on you. Stand close to him, and it catches him too |
| **Grubb** (Rootholm) | Coins fall out when you hit him, and he has to stop and pick them up |
| **The Doorman** (Sandspire) | Stone in front, cracked behind, and slow to turn round |
| **Torvald** (Emberfell) | Miss you with the axe and it sticks in the ground. That's your turn |
| **The Gardener** (the Lost Isle) | Block it, and it stops to look at the little wheel round your neck. It's got one too |
| **Thud** (Emberfell) | One, two, three, and then he sits down for a rest |

## Finishing

- The change happens on screen, and you set it off.
- A card, a **medal** you can wear, coins, and a list of what you missed, without giving it away.
- The newspaper prints it, slightly wrong.
- Everybody has something new to say.

## Checklist

Before calling an island done:

- [ ] You can see what's wrong within ten seconds of arriving
- [ ] One trick no other island has
- [ ] At least four things to carry, each with one plain use
- [ ] At least one stretch where jobs can be done in any order
- [ ] You meet each lock before its key
- [ ] 10 or more small places, with something above the street and something below it
- [ ] Everybody has a job, a want and an odd thing
- [ ] Every wrong answer says something helpful or funny
- [ ] The boss has a trick the island taught you
- [ ] The place looks different at the end, and everybody mentions it
- [ ] A medal, a newspaper, and one question left open
- [ ] One hidden thing in pieces
- [ ] Old saves still work, and everything can be reached

## How our islands measure up

| Island | Good | Still needs |
| --- | --- | --- |
| Highcrown | Three levels, the song | Its ending |
| Rootholm | Four pieces: a climb, a toad, a dark cave and a fight | Nothing urgent |
| Sandspire | Three chains in any order, the mask, the big loss | Nothing urgent |
| The Lost Isle | Biggest change of any island | More to carry and use |
| Emberfell | Three chains in any order, winning by talking, two bosses with tricks | Nothing urgent |

## Where this came from

**Read in full,** at the Poptropica Help Blog, a fan site: the guides to [Super Power](https://poptropi.ca/island-help/super-power/), [Shark Tooth](https://poptropi.ca/island-help/shark-tooth/), [24 Carrot](https://poptropi.ca/island-help/24-carrot/) and [Time Tangled](https://poptropi.ca/island-help/time-tangled/), and interviews with the people who made the game.

**Only read as a search summary,** because the sites couldn't be opened from here: Ron Gilbert on [puzzle dependency charts](https://grumpygamer.com/puzzle_dependency_charts), Mike Stout on [how boss fights are built](https://www.gamedeveloper.com/design/boss-battle-design-and-structure), [ways to write characters](https://www.gamedeveloper.com/design/devs-weigh-in-on-the-best-ways-to-write-and-design-characters), and [making 2D look deep](https://jesseeisenbart.itch.io/return-alpha/devlog/384936/return-devlog-02-creating-visual-depth-in-a-2d-pixel-world).

**Watched:** your own recordings of playing it.

The rules, numbers and checklists are ours, worked out from all of that.
