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

/** Games on the Arcade page. Add one here, then give it a page in src/pages/arcade/. */
export const games = [
  {
    href: '/arcade/cloudreach/', name: 'Cloudreach',
    tags: ['adventure', 'story', 'real-time fights', 'free'],
    about: 'Explore floating islands, become an adventurer, sail the clouds, and find out what somebody scratched off every map.',
    trailer: { src: '/arcade/trailer/cloudreach.mp4', poster: '/images/arcade/cloudreach-title.webp', note: 'Filmed in an earlier version, so a few things look different now. Music: "Remember" and "Reign of Anarchy" by <a href="https://github.com/tannerhelland/free-music" rel="noopener">Tanner Helland</a> (<a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener">CC BY 4.0</a>, edited for length).' },
    story: [
      'Every island in the sky hangs from one old stone. One morning, on your sixteenth birthday, the small ones start to fall.',
      'You grew up in a house for children nobody came back for, and you can do one thing nobody else can: jump off a cloud. The guard who took you in has trained you for this day, and now you’re an adventurer: somebody who goes from isle to isle, on their own, helping whoever asks. Your first job is supposed to be a simple one.',
      'Walk around towns, talk to people, solve puzzles, find secrets, and fight your way out of trouble.',
    ],
    facts: [
      ['Make it yours', 'Design your character, then be a mage, warrior, priest, hunter or paladin, and unlock skills as you go.'],
      ['Real battles', 'Combos, blocks, specials, and bosses with a trick to work out. Choose Easy, Normal or Hard.'],
      ['Play anywhere', 'It runs in your browser, on a computer or a phone. Nothing to install.'],
    ],
    shots: [
      ['sail', 'Sailing over the clouds on the deck of a ship'],
      ['boss', 'Making the stone Doorman dizzy outside a pyramid'], ['maker', 'Designing a character: skin, hair, eyes and outfits'],
    ],
    made: "The story and the ideas are human. They come from a person at Vorbix Studios who missed the browser games they grew up with. We used AI to help build it: writing the code, drawing the art, and putting the story into words. The music, the sounds and some of the scenery were made by other people, and they're all thanked in the game under \"Made with\".",
  },
];
