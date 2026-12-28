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
    href: '/arcade/cloudreach/', name: 'Cloudreach', image: '/images/arcade/cloudreach.webp',
    tags: ['3D', 'adventure', 'turn-based battles', '1–2 players'],
    about: 'Explore floating islands, join the Anchorguard, sail the clouds, and find out what somebody scratched off every map.',
  },
];
