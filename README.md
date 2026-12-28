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

Games are listed in `src/site.ts` (`games`) and each has a page in `src/pages/arcade/`.

**Stickfront** (`src/games/stickfront/`) is a turn-based stick figure battle:

- `data.js` — weapons, sides, classes, maps (with their lakes and bridges) and rules. Start here to add or tweak things.
- `story.js` — the prologue, story chapters, dialogue, characters and ending.
  Each scene lists a place, who stands where, and what they say and do.
- `sim.js` — the rules, with no drawing. The browser and the online server both run it.
- `ai.js` — the computer opponent.
- `world/` — the 3D world, built in code with Three.js: `kit.js` (islands, castles, clouds,
  skies), `figures.js` (stick figures), `motion.js` (recorded human movement), `places.js` (the sky, battlefields and story sets),
  `scene.js` (plays story scenes), `stage.js` (camera). `render.js` draws a battle with them.
- `main.js` — menus and controls. `sound.js`, `net.js` — audio and online play.
- `public/arcade/stickfront/` — music, sound files and map pictures. Licences are in its
  `CREDITS.md`; the music credit on the game page has to stay.

`npm test` checks the rules, that every map can be crossed, and that story chapters can be won.

### Online play

GitHub Pages can't run a game server, so there the online button says it isn't switched
on yet. `server/index.js` + `wrangler.jsonc` serve this same site *and* the online rooms
from Cloudflare Workers:

```sh
npm run cf:dev      # try it locally, online play included
npm run cf:deploy   # put it on Cloudflare (asks you to sign in)
```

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
