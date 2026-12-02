// Review (SPEC 6): name, spot, text, highlighted phrases, photo, source.
import { z } from 'astro/zod';
import { image } from './common';

export const reviewSchema = z.object({
  id: z.string(),
  name: z.string(),
  /** Place label shown under the name: "Wagner Cove, Central Park". */
  place: z.string().default(''),
  spot: z.string().optional(), // spot slug, if the review is about one
  text: z.string(),
  /** Exact phrases from `text` to highlight. */
  highlights: z.array(z.string()).default([]),
  photo: image.optional(),
  source: z.string().default('Google review'),
  rating: z.number().min(1).max(5).default(5),
  /** Shorter version of `text` for pull quotes (home stories band, team block). */
  short: z.string().optional(),
  /** Short pull quote for dark bands ("The entire process was extremely easy…"). */
  quote: z.boolean().default(false),
  order: z.number().default(100),
});
