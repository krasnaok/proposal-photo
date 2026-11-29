// Area (SPEC 6): name, slug (= file name), intro, cover, order.
// A page /locations/<slug>/ is generated only when `hub: true` (it has real content);
// other areas still show as tiles (their links 404 until the hub exists, SPEC 3).
import { z } from 'astro/zod';
import { reference } from 'astro:content';
import { image, faq, seo, draft } from './common';

export const areaSchema = z.object({
  name: z.string(),
  /** Short line on tiles: "Bow Bridge, Bethesda Terrace, Gapstow Bridge and more". */
  teaser: z.string(),
  /** One-liner for the locations page ("Bridges, arches and the lake…"). */
  note: z.string().optional(),
  /** Hub lead under the H1 ("Bridges, arches, gardens and the Lake…"). */
  intro: z.string().default(''),
  /** Borough/region shown above the hub H1: "Manhattan · Area guide". */
  region: z.string().optional(),
  cover: image,
  /** Photo on the /locations/ area tile (falls back to `cover`). */
  tile: image.optional(),
  order: z.number().default(100),
  /** true = the area has its own hub page. */
  hub: z.boolean().default(false),
  /** Show on the home "By area" grid. */
  home: z.boolean().default(true),
  /** Hub mosaic: up to 3 spots, their covers with name labels (first one is the big photo). */
  mosaic: z.array(reference('spots')).default([]),
  /** Hub "Most chosen here" list. */
  most_chosen: z.array(reference('spots')).default([]),
  /** Hub "Good to know about <area>". */
  facts: z.array(z.object({ title: z.string(), text: z.string() })).default([]),
  /** Draft note under the hub mosaic ([[placeholder]]). */
  mosaic_note: z.string().optional(),
  faq,
  seo,
  draft,
});
