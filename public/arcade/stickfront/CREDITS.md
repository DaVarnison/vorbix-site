# Cloudreach credits

Players see these in the game under "Made with", which is `src/games/stickfront/credits.js`. Change both together.

The story and ideas are human, from Vorbix Studios. AI helped write the code, draw the art and put the story into words.

The trailer (`public/arcade/trailer/`) uses Remember and Reign of Anarchy, edited for length. Its credit is on the game's page in the Arcade.

## Music
| File | Track | By | Licence |
|---|---|---|---|
| `music/battle.mp3` | [Battle Theme A](https://opengameart.org/content/battle-theme-a) | cynicmusic | CC0 1.0 |
| `music/battle2.mp3` | Reign of Anarchy | [Tanner Helland](https://github.com/tannerhelland/free-music) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `music/story.mp3` | Hidden Tears | Tanner Helland | CC BY 4.0 |
| `music/bridge.mp3` | Remember | Tanner Helland | CC BY 4.0 |
| `music/home.mp3` | Home | Tanner Helland | CC BY 4.0 |

All tracks were re-encoded at a lower bitrate. **The CC BY tracks need the visible
credit on the game page: keep it there for as long as they're used.**

## Sound effects
All CC0 1.0, via the `game-sound-effects` package. Most are by
[Kenney](https://kenney.nl) (Impact Sounds, Sci-fi Sounds, RPG Audio, Interface
Sounds, Music Jingles). `rifle`, `shotgun`, `throw` and `splash` are by
[OpenGameArt](https://opengameart.org) contributors.

## Movement

Running, walking, jumping, kicking, throwing and the story poses are real people, from the
[CMU Graphics Lab Motion Capture Database](http://mocap.cs.cmu.edu), free for commercial use
(BVH conversion by Bruce Hahne). The requested acknowledgement: *The data used in this project was
obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.*
Recordings used: 09_01, 14_31, 16_05, 16_15, 19_08, 23_03, 79_69, 79_71, 82_08, 113_24, 135_04, 140_06.
They are cut down and packed into `src/games/stickfront/world/motion.js`.

## 3D engine and fonts

- [Three.js](https://threejs.org), MIT licence.
- [Grenze Gotisch](https://github.com/Omnibus-Type/Grenze-Gotisch) by Omnibus-Type and
  [Alegreya Sans](https://github.com/huertatipografica/Alegreya-Sans) by Juan Pablo del Peral
  (Huerta Tipográfica), and [Patrick Hand](https://fonts.google.com/specimen/Patrick+Hand)
  by Patrick Wagesreiter, SIL Open Font License 1.1.

The world, islands, characters, buildings and airships are original and painted or built in code.

## Ideas

Poptropica, Castle Crashers, Territory War, floating islands in films and cartoons, and Watabou's town generators gave us ideas about
structure and feel. None of their art, words or code is used, and none of them has anything to do with this game.

## Scenery

`kit.webp` holds the doors, windows, fences, bushes and market things painted into the towns. They come from two free
packs by [CraftPix](https://craftpix.net): *Free Medieval Field Work 2D Tileset for Platformer* and *Free Bush Assets Pixel
Art Pack*, used under the [CraftPix licence](https://craftpix.net/file-licenses/). The packs themselves must not be shared,
so only this packed sheet is kept here. The characters (Windfolk) are our own design, drawn in code. CraftPix's boss
pack gave us the first idea for big heads; none of its pictures are in the game.
