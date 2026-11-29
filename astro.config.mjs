// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import indexing from './integrations/indexing.mjs';

export default defineConfig({
  site: 'https://proposal.photo',
  // URLs end with a slash: /pricing/, /locations/central-park/ (structure spec, section 1)
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    // Utility pages are excluded from the sitemap. Pages with noindex
    // (unfinished spots, etc.) are removed from it by integrations/indexing.mjs.
    sitemap({ filter: (page) => !/\/(404|thank-you)\/?$/.test(page) }),
    indexing(),
  ],
});
