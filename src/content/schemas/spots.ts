// Spot (SPEC 6). URL: /locations/<area>/<spot>/ (spot slug = file name).
import { z } from 'astro/zod';
import { reference } from 'astro:content';
import { image, faq, seo, draft } from './common';

export const spotSchema = z.object({
  name: z.string(),
  area: reference('areas'),
  /** Vibe tags (src/content/vibes.json ids): skyline, water, park, quiet, sunset, rain, deck, winter. */
  vibes: z.array(z.string()).default([]),
  note: z.string().optional(),
  coords: z.object({ lat: z.number(), lng: z.number() }).optional(),
  address: z.string().optional(),
  best_time: z.string().optional(),
  crowds: z.record(z.string(), z.string()).default({}), // by season
  rain_plan: reference('spots').optional(),
  permits_decor: z.string().optional(),
  getting_there: z.string().optional(),
  cover: image.optional(),
  photos: z.array(image).default([]),
  faq,
  seo,
  /** true = the spot has its own page; false = listed only (link goes to its area or 404). */
  page: z.boolean().default(false),
  /** Offer in the form's "Yes, I have a spot" chips. */
  form_chip: z.boolean().default(false),
  order: z.number().default(100),
  draft,
});
