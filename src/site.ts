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
    href: '/arcade/windloft/', play: '/arcade/windloft/play/', name: 'Windloft',
    cover: '/images/arcade/windloft-title.webp',
    status: 'Open Alpha',
    tags: ['adventure', 'story', 'real-time fights', 'free'],
    about: 'Explore islands floating above the clouds, find hidden gear, and fight your way out of trouble. Playable now, and new things are added all the time.',
    meta: 'Windloft is a free adventure across islands in the sky, now in Open Alpha. Make a character, pick a class, explore, find secrets and fight. Plays in your browser.',
    trailer: { src: '/arcade/trailer/windloft.mp4', poster: '/images/arcade/windloft-title.webp', note: 'All filmed in the game. Music: "Remember", "Crossroads" and "Reign of Anarchy" by <a href="https://github.com/tannerhelland/free-music" rel="noopener">Tanner Helland</a> (<a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener">CC BY 4.0</a>, edited for length).' },
    story: [
      'Everybody in Windloft lives on islands that float above the clouds. Old blue stones keep them in the air, and nobody is quite sure how.',
      'You grew up in a house for children nobody came back for. On your sixteenth birthday, a pigeon brings you a letter: you’re an adventurer now, and the Guild has a job for you. It sounds like a simple one.',
      'Run along the rooftops, look under the streets, help the people you meet, and work out what somebody scribbled off every map.',
    ],
    alpha: {
      title: 'Open Alpha: you can play it now',
      about: 'Windloft is free and open to everyone, but it isn’t finished. The story is still being written, so it doesn’t have its ending yet. New islands, quests, gear and fixes go in all the time, and you may run into a bug or two. Your progress stays saved in your browser.',
      latest: ['A new title screen: the islands from high up, blowing in the breeze', 'New ways in: fall through the clouds the first time, fly back to your island after that', 'A new logo', 'A new name: this used to be Cloudreach', 'Every island drawn again in our own art style', 'New places to climb up to, and to find underground', 'A new skill tree for every class', 'Jobs to pick up from boards and Guild halls', 'A bag for all your gear, with upgrades', 'Smarter fights, and bosses that play tricks', 'A new opening and a new tutorial'],
    },
    facts: [
      ['Make it yours', 'Design your own character, then be a mage, warrior, priest, hunter or paladin. Each class has its own skill tree.'],
      ['Explore every way', 'Double jump over rooftops, climb ropes, bounce off kites, ride mine carts, and look for what’s hidden below.'],
      ['Gear to buy and find', 'There are over 40 outfits and 30 weapons. Some are in shops. Others you win, earn, or find somewhere odd.'],
      ['Real battles', 'Combos, blocks, dodges and specials, against bosses with a trick to work out. Choose Easy, Normal or Hard.'],
      ['A story with jokes in it', 'Quests, puzzles and secrets, told in scenes you can watch or skip.'],
      ['Play anywhere', 'It runs in your browser, on a computer or a phone. Nothing to install.'],
    ],
    shots: [
      ['/images/arcade/windloft-maker.webp', 'Making a character, with hundreds of ways to look'],
      ['/images/arcade/windloft-class.webp', 'Picking one of five classes'],
      ['/images/arcade/windloft-highcrown.webp', 'Highcrown, a castle town with a lot of roofs'],
      ['/images/arcade/windloft-rootholm.webp', 'Rootholm, a jungle with houses in the trees'],
      ['/images/arcade/windloft-sandspire.webp', 'Sandspire, an island of sand and pyramids'],
      ['/images/arcade/windloft-emberfell.webp', 'Emberfell, under a smoking mountain'],
      ['/images/arcade/windloft-jump.webp', 'A double jump, high over the street'],
      ['/images/arcade/windloft-below.webp', 'Looking around under Sandspire'],
      ['/images/arcade/windloft-shop.webp', 'Trying on clothes at the bazaar'],
      ['/images/arcade/windloft-found.webp', 'Finding a pair of boots worth having'],
      ['/images/arcade/windloft-bag.webp', 'The bag, with everything you’ve bought, won and found'],
      ['/images/arcade/windloft-skills.webp', 'The mage’s skill tree, in your journal'],
      ['/images/arcade/windloft-boss.webp', 'A mage giving the training yard some ice'],
      ['/images/arcade/windloft-letter.webp', 'A letter for you, by pigeon'],
    ],
    made: "The story and the ideas come from the people at Vorbix Studios, who missed the browser games they grew up with. Claude, an AI, built the code and the artwork with their direction, put the story into words, and filled a few gaps that people will replace over time. The music, the sounds and some of the movement were made by other people. Everyone is thanked in the game, under Credits.",
  },
];
