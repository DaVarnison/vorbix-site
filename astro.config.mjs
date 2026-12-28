import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://vorbixstudios.com',
  output: 'static',
  trailingSlash: 'ignore',
  // Cloudreach used to be called Stickfront.
  redirects: { '/arcade/stickfront': '/arcade/cloudreach/' },
  // The dev toolbar injects an inline script, which the page's strict CSP blocks.
  devToolbar: { enabled: false },
  build: { format: 'directory' },
  integrations: [sitemap({ filter: (page) => !page.includes('/404') && !page.includes('/stickfront') })],
});
