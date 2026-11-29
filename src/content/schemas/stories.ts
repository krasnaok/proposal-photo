// Story (SPEC 6). URL: /stories/<slug>/.
import { z } from 'astro/zod';
import { reference } from 'astro:content';
import { image, seo, draft } from './common';

export const storySchema = z.object({
  couple: z.string(), // "Daniel & Maya"
  spot: reference('spots').optional(),
  /** Spot label when the spot has no entry yet ("Pier 45"). */
  spot_label: z.string().optional(),
  date: z.coerce.date(), // month/year shown
  cover: image,
  teaser: z.string().optional(),
  interview: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
  photos: z.array(image).default([]),
  /** Filters on /stories/<filter>/ */
  tags: z.array(z.string()).default([]),
  consent: z.boolean().default(false),
  featured: z.boolean().default(false),
  seo,
  draft,
});
