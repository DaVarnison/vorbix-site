# Windloft credits

Players see these in the game under "Credits", which is `src/games/stickfront/credits.js`. Change both together.

The story, the quests and the ideas are human, from Vorbix Studios, and so are the changes to the artwork. The parts of the game were built with
AI: the code, the art, a few of the sounds, and putting the story into words. AI also filled some gaps in the story and puzzles, which people will slowly replace.

Windloft is a game by Vorbix Studios and Varnison, made with the help of Claude. The credits page names all three. The opening shows Vorbix Studios and Claude.

`logos/` holds the Vorbix Studios and Varnison logos. They belong to their owners and are not free to reuse. Windloft's own logo, the two curls, is drawn in code.

The trailer (`public/arcade/trailer/`) uses Remember, Crossroads and Reign of Anarchy, edited for length. Its credit is on the game's page in the Arcade.

## Music
| File | Track | By | Licence |
|---|---|---|---|
| `music/battle.mp3` | [Battle Theme A](https://opengameart.org/content/battle-theme-a) | cynicmusic | CC0 1.0 |
| `music/battle2.mp3` | Reign of Anarchy | [Tanner Helland](https://github.com/tannerhelland/free-music) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `music/story.mp3` | Hidden Tears | Tanner Helland | CC BY 4.0 |
| `music/bridge.mp3` | Remember | Tanner Helland | CC BY 4.0 |
| `music/home.mp3` | Home | Tanner Helland | CC BY 4.0 |
| `music/credits.mp3` | Familiar Roads | Tanner Helland | CC BY 4.0 |
| `music/sail.mp3` | Wild Waters | Tanner Helland | CC BY 4.0 |
| `music/crown.mp3` | Crossroads | Tanner Helland | CC BY 4.0 |
| `music/roots.mp3` | The Forest Awakes | Tanner Helland | CC BY 4.0 |
| `music/desert.mp3` | King of the Desert | Tanner Helland | CC BY 4.0 |
| `music/north.mp3` | March of the Zargansk | Tanner Helland | CC BY 4.0 |
| `music/lost.mp3` | Lost Islands | Tanner Helland | CC BY 4.0 |
| `music/neon.mp3` | Syntheticity | Tanner Helland | CC BY 4.0 |
| `music/sneak.mp3` | Surreptitious | Tanner Helland | CC BY 4.0 |
| `music/penny.mp3` | Honky-Tonk Villain | Tanner Helland | CC BY 4.0 |
| `music/deep.mp3` | Ominosity | Tanner Helland | CC BY 4.0 |
| `music/battle4.mp3` | Assault on Mist Castle | Tanner Helland | CC BY 4.0 |
| `music/battle5.mp3` | Now or Never | Tanner Helland | CC BY 4.0 |
| `music/battle3.mp3` | Defiance | Tanner Helland | CC BY 4.0 |
| `music/boss.mp3` | Retribution | Tanner Helland | CC BY 4.0 |
| `music/boss2.mp3` | Dark Knight | Tanner Helland | CC BY 4.0 |

All tracks were re-encoded at a lower bitrate, and most were shortened, with a fade at the end. **The CC BY tracks need the visible
credit on the game page: keep it there for as long as they're used.**

## Sound effects
`chapter`, `wheel` and `puff` were generated for this game with [ElevenLabs](https://elevenlabs.io) (Text to Sound v3)
on a paid plan. Everything else is CC0 1.0, via the `game-sound-effects` package. Most are by
[Kenney](https://kenney.nl) (Impact Sounds, Sci-fi Sounds, RPG Audio, Interface
Sounds, Music Jingles). `rifle`, `shotgun`, `throw`, `splash`, `swing`, `cast`
and everything in `air/` except `bells` are by
[OpenGameArt](https://opengameart.org) contributors. `bell`, `ding` and `air/bells` are our own, made with code.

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

Poptropica, Castle Crashers, Territory War, floating islands in films and anime (Castle in the Sky, One Piece, Plunderer), and Watabou's town generators gave us ideas about
structure and feel. None of their art, words or code is used, and none of them has anything to do with this game.

## Scenery

Every building, tree, sign and character is our own, drawn in code in our own style, Windcut. What that means is in
`docs/art-style.md`. [CraftPix](https://craftpix.net)'s free boss pack gave us the first idea for big heads; none of its
pictures are in the game.
