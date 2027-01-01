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
      latest: ['A house of your own to do up, with a chest, displays for your gear, and bigger houses for sale', 'Ten rare pieces of furniture to find', 'A satchel that grows as your life energy does', 'Armour for your head, chest and back, and shields that stop part of every hit', 'Everything rated out of 100, and you pick what grows at each level', 'Tougher bosses, with a fight bill before each one', 'Stamina potions, and seven more drinks that do something odd', 'A whole new map, with fat clouds, passing storms and islands along a road of cloud', 'A new scene in the opening', 'Stamina for swinging, blocking and dodging, and life energy for spells', 'Rarer brass birds that turn up when you least expect them', 'A flip, every so often, when you double jump', 'Skill cards: click any skill to watch yourself do it', 'Drag skills from your tree onto the action bar', 'A dare for every class: a powerful special that costs you something', 'Townspeople with days of their own, who talk back', 'Scenes that are acted out, not just told', 'New job boards, with jobs that open as your rank goes up', 'Sprinting, and new level-up pages', 'Item cards that drop into your bag, and full outfits to wear'],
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
      ['/images/arcade/windloft-skillcard.webp', 'Every skill has a card that shows you doing it'],
      ['/images/arcade/windloft-jobs.webp', 'The job board in the Guild hall'],
      ['/images/arcade/windloft-boss.webp', 'A mage giving the training yard some ice'],
      ['/images/arcade/windloft-letter.webp', 'A letter for you, by pigeon'],
    ],
    made: "The story and the ideas come from the people at Vorbix Studios, who missed the browser games they grew up with. Claude, an AI, built the code and the artwork with their direction, put the story into words, and filled a few gaps that people will replace over time. The music, the sounds and some of the movement were made by other people. Everyone is thanked in the game, under Credits.",
  },
];
