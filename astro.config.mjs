// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import indexing from './integrations/indexing.mjs';

export default defineConfig({
  site: 'https://proposal.photo',
  // URLs without a trailing slash (/about, not /about/), same as on Tilda,
  // so old links still match and fewer redirects are needed.
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [
    // Utility pages are excluded from the sitemap
    sitemap({ filter: (page) => !/\/(404|admin|thank-you)(\/|$)/.test(page) }),
    indexing(),
  ],
});
