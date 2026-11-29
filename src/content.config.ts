// Content collections (SPEC section 6). Each model's fields live in src/content/schemas/.
// Adding a file creates its page and cards everywhere — no template edits needed.
// NOTE: the dev server caches parsed content keyed on THIS file. After changing a schema in
// ./content/schemas/, bump SCHEMA_VERSION so `npm run dev` re-reads everything.
export const SCHEMA_VERSION = 2;
import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { areaSchema } from './content/schemas/areas';
import { spotSchema } from './content/schemas/spots';
import { storySchema } from './content/schemas/stories';
import { postSchema } from './content/schemas/posts';
import { authorSchema } from './content/schemas/authors';
import { reviewSchema } from './content/schemas/reviews';

export const collections = {
  areas: defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/areas' }), schema: areaSchema }),
  spots: defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/spots' }), schema: spotSchema }),
  stories: defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/stories' }), schema: storySchema }),
  posts: defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/posts' }), schema: postSchema }),
  authors: defineCollection({ loader: glob({ pattern: '*.json', base: './src/content/authors' }), schema: authorSchema }),
  reviews: defineCollection({ loader: file('src/content/reviews.json'), schema: reviewSchema }),
};
