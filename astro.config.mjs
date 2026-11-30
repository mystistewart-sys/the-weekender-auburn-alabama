import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Set your real domain here (or SITE_URL in Netlify) before launch.
const SITE = process.env.SITE_URL || 'https://theweekenderauburn.com';

export default defineConfig({
  site: SITE,
  integrations: [sitemap()],
  build: { inlineStylesheets: 'always' },
  image: { layout: 'constrained' },
});
