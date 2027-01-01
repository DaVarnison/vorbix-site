# Windcut

Windcut is Windloft's own art style. Everything looks as if somebody cut it out of coloured paper, inked it by hand, and left it out in the wind.

It started with our characters (the Windfolk) and what we learned from how flat, layered adventure games such as Poptropica stack their scenery. None of the art is theirs. Every line is drawn by the code in `src/games/stickfront/world/`.

## The rules

1. **Nothing is ruler straight.** Long edges bow a little and corners are rounded off. Houses are narrower at the foot than at the top, and each leans its own way.
2. **Two inks.** A thin line inside a thing, a thick one all the way round it. Both are dark plum (`#2b1a33`), never black, and both are heavier on the bottom right.
3. **Light is warm and comes from the top left. Shade is violet**, whatever colour it falls on. That is what ties a jungle to a desert.
4. **Say less.** Draw a few good tiles, stones or leaves and leave the rest plain. The eye fills it in.
5. **The curl.** Our mark is a curl of wind. It ends hinges, sits on top of roofs, and turns up in trees, clouds, steam and soil.
6. **Gold is a promise.** Gold trim marks the top of a roof, a sign, a door handle, a coin. Don't use it for filler.
7. **Pictures before words.** A shop shows what it sells on its sign, in its window and in its outline.
8. **Whole buildings.** Every roof has a house under it, and every platform is part of something.
9. **Far things go pale.** The thick outline and strong colour belong to what's close.

## Colours

| Place | Walls | Roofs | Feels like |
| --- | --- | --- | --- |
| Highcrown | cream, blush, butter, pale slate | violet, slate, plum, teal | crooked and proud |
| Rootholm | bark and woven leaf | living leaf | grown, not built |
| Sandspire | sand and gold | painted bands of blue, red, green | flat roofs you live on |
| Emberfell | dark timber | turf and straw | low, warm, smoky |

## Drawn twice

One island gets two styles, because it is two different places at two different times. The buildings stay in the same spots, so you can recognise them, but everything on the island changes hands: ground, trees, houses, props, tunnels and the insides of rooms. It must never be just a change of colour.

| Hand | Line | Colour | Texture |
| --- | --- | --- | --- |
| `worn` | charcoal, gone over twice, wobbly | thin washes that miss the edges, all faded towards grey | hatching on the dark side, scribbled leaves, broken tops |
| `bright` | ruler-sharp navy with a thin lit line inside it | two flat tones, dark metal, strips of light | seams and panels, six-sided leaves, light running through the rock |

An island picks its hand with `isle.hand`. People, animals and your own things stay in ordinary Windcut in both.

The two hands can meet on one island. After the rebuild, everything on the street is `bright` and the rock below is not: the paint stops a few rows down, and one picture can ask for its own hand (`{ hand: 'worn' }`).

## Lettering

Signs and titles are Grenze Gotisch, cream on plum, in ordinary capitals and small letters. Everything you read at length is Alegreya Sans. The journal map is handwriting.

## The journal

The journal is an open book, painted in Windcut by `book.js`: a cloth cover with brass corners and our mark at the top (no words), two sheets of paper with a stitched middle, and a ribbon for every page. The left page says where you are, with a drawing taped in. The right page is what you came to read.

- Boxes on the paper are drawn by hand: uneven corners (`--hand` in the stylesheet), plum lines, nothing ruled.
- Going to another tab turns a page, forwards or backwards. What you were reading is on the front of it and bare paper is on the back. Using something on the same page never turns it, and never scrolls you back to the top.
- What's new on the page arrives a little at a time, as if it's being written down. All of it stands still for anybody who has asked for less movement.
- On an upright phone there is one page, and the ribbons go along the top.
- The ribbons go You, Skills, Quests, Notebook, Rewards, Map.
- You is a page somebody filled in about themselves: bars coloured in with crayon (`scribble`), counting done in strokes (`tally`), answers in handwriting, and anything official taped or stuck on.
- The opening of the game uses the same painted book (`shut`). The cover turns, the book slides along so both pages are in the middle, and the map folds out square across them.

## People

People follow the same rules as buildings, and `windfolk()` in `world/folk.js` does it for all of them:

- One heavy line round the whole person, fatter at the bottom right, and thin lines inside. It's the same person drawn once in nothing but ink, a little bigger and a little lower, and then again in colour.
- Every part gets a warm sliver at the top left and a violet one at the bottom right, cut with a hard edge and never blended. When somebody turns round, the light stays where it is.
- The curl is in their hair and sewn on their hem.

## From high up

The front page is a view from a drone: every island seen from above, laid out by `world/aloft.js` and flown over by `overview()` in `world/chart.js`.

- The ground lies down and the buildings stand up. They are the same pictures as on the street, so an island is always recognisable by its own castle, tree, river or volcano.
- The wind always blows from the left. Clouds drag their tails behind them, islands give a little and come back, letters lean and straighten. Nothing up here moves against the wind, and nothing runs away from the mouse.
- Clouds are paper too: three flat steps from violet to white, a thin edge, and a curl or two, never the same number on neighbours.
- Clouds round an island (`world/weather.js`) are fat and round, lit from the top left, darker and flatter underneath, a little see-through, with a thin mist outside and a curl or two.
- Weather drifts in and out: a storm with rain and now and then a bolt, a shower with a rainbow, a bit of snow. It fades in and out and never lights up the whole screen; with less movement switched on there are no bolts.
- An island's name has no box. The letters stand over the island, cream above and gold below, each leaning its own way, with a black edge and a thick black side.
- Joining is one long fall. Somebody new drops between the islands, through the cloud, and out of the bottom of it on to their first one. Anybody else is flown to the island they left, and drops in where they were standing.
- With reduced motion, all of it holds still and joining is a plain fade.

## Making yourself

A page out of the journal, with ribbons. Every choice is a picture of you with it on, drawn the moment you look at the page; only plain colours are dabs of paint. Holding the mouse over something puts it on you. It all happens on a cloud, which sinks when you land on it and bobs when you hop.

## The skill tree

A tree, growing out of the bottom of the page and leaning the way the wind goes. Bare wood is what you haven't learned; learned boughs go brown, get a lit edge and grow leaves. Squares are things you do, circles are always on, gold is the knack in the roots and the crown at the top. What you haven't reached yet is behind cloud, and a page that's shut has a padlock on its tab. A dashed ring means you can have it now. All of it fits on one page at every size, so nothing on it has a label: the left page says what the picked one is. No two icons in a tree are the same.

## Spells

A special is a drawing that does something, never a dot and a noise. What you called up has to be seen arriving: hands push up out of a crack and close, ice grows, a star falls and leaves a hole. Each has three moments: it comes, it lands, and it leaves something behind for a second. Same ink, same warm edge and violet side as everything else, with the class's own color in the middle. Every one is in `world/spells.js`.

## Holding things

- What's in the hand never crosses the face. `clear` in `world/folk.js` tips it forward, or back if the hand is behind the ear. A new kind of weapon needs its size in `REACH`, and an odd-shaped end needs one in `BIG`.
- Behind a shield the weapon is drawn back. Staffs and bells are held out in front. On a rope it hangs on the back (`STOWED`).
- A bow goes behind the chin, so the string never cuts across the face.
- Whoever keeps a stall, desk or counter stands behind it. The top comes up to their waist, so you see chest and hands. Nobody sits on nothing: a seat is part of the room.
- Passers-by walk in front of the house fronts (z above `NEAR`), or their words come from nobody.

## On the screen

Every box, bar and button is one drawing from `frames.js`, cut in nine so it fits any size. Your goal hangs on a wooden sign with the brass arrow under it. Health and life energy are dark troughs with a brass end, a red cross and a blue curl. Menu is a leather satchel, and lets down three swinging tags on a cord (`menuTag` in `satchel.js`), each with a picture of what it opens. Messages are cream card, story text is parchment, and gold is only ever the thing to press. The same three things are in all of them: warm sliver top left, violet bottom right, ink that's fatter at the bottom right.

Quest marks (`bang`, `post`, `ask` and `spot` in `world/arena.js`) have a pale edge outside the ink, so they stand out in front of anything.

## The bar

Attack and block are round, specials are square and always the same size, and the quick pocket is parchment. Each has its key on a paper cap, and the two mouse buttons have a picture of a mouse. Resting: a dark sweep and the seconds left. No life energy: grey with a blue drop. Empty: a dashed outline. Not open: a padlock. It never moves or resizes.

## The bag

A leather satchel lying open, painted by `satchel.js`. You stand on the left with what you're wearing in slots round you, and an empty slot has a faint drawing of what goes there. A hat, chest or back piece is drawn by itself, as if you'd just stepped out of it, and only a whole outfit is drawn on you. The pockets are all the same size, so everything has to be readable at 60 pixels: one shape, one idea, and no two things alike. Clothes are shown without the head. What you've picked out is explained on a paper tag on a string.

Every kind of paper in the game has its own paper (`papers.js`): torn journal pages, wrapping paper, squared paper, music, letters folded in three.

## Labels on a string

Anything the game hands you, or asks you to pick from, is a paper label hanging on a red string: a picture, a short red line, a name in the title letters and one line in handwriting. It drops in, swings and settles. Things that go in the bag end up in the satchel, and you see them go in. The journal comes out of the satchel and goes back to it. Nothing just appears.

## The journal map

The map isn't in Windcut, because *you* drew it. It's a scratchy pen that goes over most lines twice, hatching on the dark side, and crayon that misses the edges. See `world/sketch.js`.

## Where it lives

| File | What it draws |
| --- | --- |
| `world/paint.js` | The tools (`part`, `cone`, `slope`, `curl`, `leaves`, `contour`) and ordinary buildings |
| `world/pieces.js` | Doors, windows, plants, barrels, and the pictures on signs |
| `world/landmarks.js`, `jungle.js`, `sands.js`, `north.js`, `ever.js` | Buildings there's only one of, island by island |
| `world/paper.js` | The ground |
| `world/sketch.js` | The islands on the journal map |
| `world/road.js` | The cloud road the islands lie along, loose skystone, and island names |
| `world/weather.js` | Fat clouds, storms, showers and snow |
| `world/aloft.js` | The islands from above, the clouds round them, and lines of wind |

## Nothing floats, nothing fights

- A rope, a washing line or a string of flags always hangs from something you can see: poles on the street, a mast with a wheel, or a hook on the wall. The painter draws the poles, so give it the height (`h`) and stand it on the ground.
- Two pictures that overlap never share a plane. `apart()` in `world/paper.js` moves the later one forward by a finger, so they can't flicker through each other.

## The arrow

The goal sits at the top of the main screen, and the arrow hangs under it on a brass swivel. It swings left, right, up or down, the short way round. The right level comes first: up out of the tunnels or down off the roofs, with a line saying which side the ladder is, and only then left or right. It turns into a target when you're there and a question mark when you have to ask somebody. News appears under the arrow.

## How a body does a special

Every special has a `move`, and the shape has to say what is coming: arms to the sky for something that falls, a fist to the ground for something that comes up, both hands for a push, one knee for something you put down. Wind-up first, then a snap, then hold it long enough to be read. Enemies use the same ones, so you can tell their class by how they stand. They're `MOVES` in `world/folk.js`.

## Looking at everything

`node scripts/catalogue/build.mjs <folder> <notes>` makes *Secrets of Windloft*, a sketchbook of everything in the game: every outfit, weapon, person, enemy, skill and place, the story in the order you play it, and every puzzle. `<notes>` is a folder of private writing that isn't in this repository. The page gives the story away, so what it builds is never committed.

Everything on it is drawn. Pictures go down in pencil first and then get coloured in, edges are wobbly pen lines gone over twice, and colour is crayon, all one way.

## The logo

The name in white Grenze Gotisch with an ink line round it, and our mark: two curls of wind, one white and one sky blue, dancing. The mark is drawn by `mark()` in `src/games/stickfront/mark.js`, with the same brush as everything else. It goes under the name. On the menu it goes over it. On its own it sits in the bottom right corner of videos. Never stretch it, and never wrap it round the name.

## Planning a town

Start from a generated town plan (we use watabou's city generator for ideas), then read it from left to right: what's outside the gate, where the lanes are tight, where it opens out, what stands over the square, and where the green is. Highcrown runs fields, gate, lanes, market square with the chapel over it, dock on the edge, green, then the castle inside its own wall.

## Job boards

One drawing does both jobs: the board on the wall and the board you read are `jobBoard()` in `world/board.js`, so they can't drift apart. Each island has its own wood, frame, roof and crest there. Jobs are carved tags hung on nails by string, with paper on them. Each job needs its own small drawing in `SKETCH`. Work above your rank is greyed and tied with the island's ribbon.

## Hands and what's in them

- A fist turns with the handle, not with the arm. Fingers go across the handle, one above the other, with the thumb over the top. Some of the handle shows on both sides of the fist.
- Axes, hammers, spears, staffs and anything with a barrel want both hands in a fight. The second hand slides along the handle to wherever it can reach.
- Nothing held goes across its owner's face, except for a moment in the middle of a throw.
- Swings go round the body, near to far or far to near. A blade pointing at you is shorter and a little bigger. Behind the body it is drawn behind the body.
- The cut in the air is a hoop round the person: cream in front, violet behind, thin where it started and thick at the blade. It goes under the weapon, never over it. Only the strike gets one.
- A point goes straight at whoever it's for.

## Going from place to place

- The shape says which way you went. A door is a gold ring closing on the door itself. Walking off the edge is cloud blowing across from that side. A voyage is two banks of cloud meeting. Sleep is a pair of eyelids.
- Clouds are the same clouds as everywhere else: cream, a violet shade, a heavy plum line, and a curl or two. No two lumps next to each other are the same size.
- Quick to shut, quick to open. The name and a tip only show when there's a wait to fill.
- It never fades to plain black, and it never cuts.

## Chapters and the opening

- Each chapter has a badge, a ribbon with its number, and its name in big inked letters. A new chapter needs a badge in `world/emblems.js` and an entry in `chapter.js`: its sky, its words and a few of the island's own paintings.
- The opening happens in the title's own sky. Names are carried in by something and carried off again (`world/signs.js`), and then the camera looks down at the world.
