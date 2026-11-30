import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import fs from 'node:fs';

/** After build: list every [placeholder] still visible on the page. */
const placeholderReport = {
  name: 'placeholder-report',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const html = fs.readFileSync(new URL('index.html', dir), 'utf8');
      const found = [...html.matchAll(/<mark class="ph">([\s\S]*?)<\/mark>/g)].map((m) => m[1].replace(/<[^>]+>/g, ''));
      if (found.length) console.warn(`\n⚠  ${found.length} placeholder(s) still on the page:\n   - ` + [...new Set(found)].join('\n   - ') + '\n');
    },
  },
};

// Set your real domain here (or SITE_URL in Netlify) before launch.
const SITE = process.env.SITE_URL || 'https://theweekenderauburn.com';

export default defineConfig({
  site: SITE,
  integrations: [sitemap(), placeholderReport],
  build: { inlineStylesheets: 'always' },
  image: { layout: 'constrained' },
});
