// Post (SPEC 6). URL: /blog/<slug>/. Markdown body = text blocks.
import { z } from 'astro/zod';
import { reference } from 'astro:content';
import { image, faq, seo, draft } from './common';

export const postSchema = z.object({
  title: z.string(),
  category: z.string(), // planning, location-guides, ...
  author: reference('authors'),
  cover: image,
  excerpt: z.string().optional(),
  published_at: z.coerce.date(),
  updated_at: z.coerce.date().optional(),
  /** Show "Updated …" instead of "Published …" (SPEC 8). */
  significant_update: z.boolean().default(false),
  /** Spot slugs this post is about (used e.g. on /thanks/ to pick an article). */
  spots: z.array(reference('spots')).default([]),
  faq,
  seo,
  draft,
});
