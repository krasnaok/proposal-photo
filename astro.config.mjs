// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import indexing from './integrations/indexing.mjs';

export default defineConfig({
  site: 'https://proposal.photo',
  // Адреса без слэша на конце (/about, а не /about/) — как на Tilda,
  // чтобы старые ссылки совпадали и редиректов было меньше.
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [
    // В sitemap не попадают служебные страницы
    sitemap({ filter: (page) => !/\/(404|admin|thank-you)(\/|$)/.test(page) }),
    indexing(),
  ],
});
