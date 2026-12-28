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
    href: '/arcade/stickfront/', name: 'Stickfront', image: '/images/arcade/stickfront.webp',
    tags: ['3D', 'turn-based', '1–2 players', 'story mode'],
    about: 'Stick figure nations at war on islands above the clouds. Fight a friend or the computer, or play The Broken Chain, an animated story in 8 chapters.',
  },
];
