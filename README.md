# Vorbix Studios — website

The site for [vorbixstudios.com](https://vorbixstudios.com), built with
Astro 7 and deployed to GitHub Pages on every push to `main`
(`.github/workflows/deploy.yml`, Node 26).

## Structure

- `src/layouts/Base.astro` — the shell every page shares: `<head>` tags, the
  nav pill (logo · Home · Projects · Arcade · Community Forums · Contact) and footer.
- `src/pages/` — one file per page: `index` (Home), `projects`, `arcade/`, `community`,
  `contact`, `404`. A new page is a new file here that wraps its content in
  `<Base>`; add it to the nav in `src/site.ts`.
- `src/components/Term.astro` — the terminal-style "> text_" headings, which
  type themselves in as they scroll into view.
- `src/styles/site.css` — all styling, one stylesheet for the whole site.
- `src/site.ts` — the contact email and the nav links.
- `public/` — static files served as-is (`CNAME`, favicons, `site.js`,
  `images/`). The logo files in `public/images/` (hero logo, emblem sizes,
  social card `vorbix-og.jpg`) are all cut from the master logo in
  `brand/vorbix-logo.webp`, which is kept out of `public/` so it isn't served.
- `public/site.js` — reveal-on-scroll. It's an external file so the page's
  Content-Security-Policy can keep a strict `script-src 'self'`.

## Arcade

`/arcade/` lists the games. Choosing one opens its info page (`/arcade/cloudreach/`), and Play opens the game (`/arcade/cloudreach/play/`).
What the pages say is in `src/site.ts` (`games`). An info page uses `src/components/GamePage.astro`. When something big changes in a game,
update its `growing.latest` list and its pictures in `public/images/arcade/`.

**Cloudreach** (`src/games/stickfront/`, from when it was called Stickfront) is an adventure across floating
islands, with real-time fights. How to build another island is in
[docs/island-building-guide.md](docs/island-building-guide.md). The story guide is kept private, not in this repository.

- `goals.js` — awards. `rooms.js` — insides, including homes you can buy.
- `quest.js` — islands, people, missions, shops and folklore. Start here to add to the adventure.
- `isles.js` — the shape of each island, on a grid. `land.js` is the block types and what's solid.
- `adventure.js` — walking, talking, shops, sailing, world events and the journal.
- `account.js` and `server/players.js` — logging in, saving to an account, and friends.
- `data.js` — weapons, spells, classes, nations and battle maps. `sim.js` is the rules, with no drawing:
  the browser and the online server both run it. `ai.js` is the computer opponent.
- `story.js` — *The Broken Chain*, the first version's story, now under Settings, Play offline.
- `intro.js` — the opening: the names of who made it, the journal and the map. `credits.js` — the Credits page. `sound.js` — music, effects and island sounds.
- `designer.js`, `atlas.js`, `icons.js` — making your character, the travel map, and the symbols and item pictures.
- `rooms.js` — the insides of buildings and Wick's letters, as data. `world/room.js` paints them.
- `world/` — the world: painted scenery at several depths with 3D characters in front (Three.js). `paper.js` paints the
  islands and towns, `paint.js` is its brushes (the style is called Windcut, see
  `docs/art-style.md`), `pieces.js` and `landmarks.js` are doors, trees and one-off buildings, `sketch.js` is the journal map, `chart.js` is the overview of all the islands, `figures.js` and
  `wardrobe.js` are the characters and what they can look like, `motion.js` (recorded human movement), `stage.js` (camera), and
  `kit.js`, `places.js`, `scene.js` for the older battlefields. `render.js` draws a battle with them.
- `main.js` — menus and battle controls. `settings.js` — settings and keys. `sound.js`, `net.js` — audio and online play.
- `public/arcade/stickfront/` — music, sound files, scenery pictures and map pictures. Licences are in its
  `CREDITS.md`; the music credit on the game page has to stay.

`npm test` checks the rules, that every map can be crossed, that story chapters can be won, that every person,
item and coin in the adventure can be reached on foot, and that no quest points at something missing.

### Online play

GitHub Pages can't run a game server, so there the online button says it isn't switched
on yet. `server/index.js` + `wrangler.jsonc` serve this same site *and* the online rooms
from Cloudflare Workers:

```sh
npm run cf:dev      # try it locally, online play included
npm run cf:deploy   # put it on Cloudflare (asks you to sign in)
```

That Worker also runs the accounts. Passwords are hashed and never stored as typed. To switch on "Forgot password",
add a Cloudflare Email Sending binding called `EMAIL` and a `MAIL_FROM` variable to `wrangler.jsonc`.

## Develop

Needs Node 22.23 or newer.

```sh
npm install
npm run dev
```

Deploys run `npm ci`, so commit `package-lock.json` whenever dependencies
change.

## Custom domain

`public/CNAME` points the site at `vorbixstudios.com`. The domain's DNS
(lives at Porkbun) needs GitHub Pages A records on the apex:

- `185.199.108.153`
- `185.199.109.154`
- `185.199.110.155`
- `185.199.111.156`

…plus a `www` CNAME to `DaVarnison.github.io`. GitHub provisions the HTTPS
certificate once the DNS points here.
