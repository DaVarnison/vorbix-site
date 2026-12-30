import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://vorbixstudios.com',
  output: 'static',
  trailingSlash: 'ignore',
  // Windloft used to be called Stickfront, and then Cloudreach. Old links still work.
  redirects: { '/arcade/stickfront': '/arcade/windloft/', '/arcade/cloudreach': '/arcade/windloft/', '/arcade/cloudreach/play': '/arcade/windloft/play/' },
  // The dev toolbar injects an inline script, which the page's strict CSP blocks.
  devToolbar: { enabled: false },
  build: { format: 'directory' },
  integrations: [sitemap({ filter: (page) => !page.includes('/404') && !page.includes('/stickfront') && !page.includes('/cloudreach') })],
});
