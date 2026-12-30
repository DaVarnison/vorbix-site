// Site-wide settings, shared by every page.
export const email = 'admin@vorbixstudios.com';

/** A mailto: link with a subject line already filled in. */
export const mailto = (subject?: string) =>
  subject ? `mailto:${email}?subject=${encodeURIComponent(subject)}` : `mailto:${email}`;

export const links = [
  { href: '/', label: 'Home' },
  { href: '/projects/', label: 'Projects' },
  { href: '/arcade/', label: 'Arcade' },
  { href: '/community/', label: 'Community', more: ' Forums' },
  { href: '/contact/', label: 'Contact' },
];

/** Games in the Arcade. Add one here, then give it an info page (which uses components/GamePage.astro) and a play page in src/pages/arcade/. */
export const games = [
  {
    href: '/arcade/cloudreach/', play: '/arcade/cloudreach/play/', name: 'Cloudreach',
    cover: '/images/arcade/cloudreach-title.webp',
    tags: ['adventure', 'story', 'real-time fights', 'always growing', 'free'],
    about: 'Explore floating islands, become an adventurer, sail the clouds, and find out what somebody scribbled out on every map.',
    meta: 'A free adventure above the clouds that keeps growing. Explore floating islands, fight, find secrets, and work out what somebody scribbled out on every map. Plays in your browser.',
    trailer: { src: '/arcade/trailer/cloudreach.mp4', poster: '/images/arcade/cloudreach-title.webp', note: 'Filmed in an earlier version, so the people and the map look different now. The pictures below are up to date. Music: "Remember" and "Reign of Anarchy" by <a href="https://github.com/tannerhelland/free-music" rel="noopener">Tanner Helland</a> (<a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener">CC BY 4.0</a>, edited for length).' },
    story: [
      'The ground is falling! Every island in the sky floats on old blue stone. One morning, on your sixteenth birthday, the small ones start to drop.',
      'You grew up in a house for children nobody came back for, and you can do one thing nobody else can: jump off a cloud. The guard has trained you for this day, and now you’re an adventurer: somebody who goes from isle to isle, on their own, helping whoever asks. Your first job is supposed to be a simple one.',
      'Walk around towns, talk to people, solve puzzles, find secrets, and fight your way out of trouble.',
    ],
    growing: {
      title: 'An ever-evolving game',
      about: 'Cloudreach is never finished. New islands, new story and new gear keep being added, and older parts get better along the way. Your progress stays saved in your browser, so come back and see what has changed. New lately:',
      latest: ['New characters, with faces that move when they talk', '27 outfits to choose, buy, earn and find', '25 weapons, each with its own numbers and tricks', 'A hand-drawn map that folds out of your journal', 'A new opening and front page'],
    },
    facts: [
      ['Make it yours', 'Design your character and pick an outfit, then be a mage, warrior, priest, hunter or paladin, and unlock skills as you go.'],
      ['Real battles', 'Combos, blocks, specials, and bosses with a trick to work out. Weapons can burn, freeze, stun and more. Choose Easy, Normal or Hard.'],
      ['Play anywhere', 'It runs in your browser, on a computer or a phone. Nothing to install.'],
    ],
    shots: [
      ['/images/arcade/cloudreach-map.webp', 'The hand-drawn map folded out of the journal, with one island scribbled out'],
      ['/images/arcade/cloudreach-boss.webp', 'Fighting the stone Doorman outside a pyramid'],
      ['/images/arcade/cloudreach-maker.webp', 'Designing a character and choosing an outfit'],
      ['/images/arcade/cloudreach-shop.webp', 'Comparing weapons at the Highcrown smithy'],
      ['/images/arcade/cloudreach-sail.webp', 'Sailing over the clouds on the deck of a ship'],
      ['/images/arcade/cloudreach-highcrown.webp', 'The high street in Highcrown'],
      ['/images/arcade/cloudreach-rootholm.webp', 'Rootholm, a jungle island round a giant tree'],
      ['/images/arcade/cloudreach-sunspire.webp', 'Sunspire, an island of sand and pyramids'],
    ],
    made: "The story and the ideas are human. They come from a person at Vorbix Studios who missed the browser games they grew up with. We used AI to help build it: writing the code, drawing the art, and putting the story into words. The music, the sounds and some of the scenery were made by other people, and they're all thanked in the game under \"Made with\".",
  },
];
