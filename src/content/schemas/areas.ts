// Area (SPEC 6): name, slug (= file name), intro, cover, order.
// A page /locations/<slug>/ is generated only when `hub: true` (it has real content);
// other areas still show as tiles (their links 404 until the hub exists, SPEC 3).
import { z } from 'astro/zod';
import { image, faq, seo, draft } from './common';

export const areaSchema = z.object({
  name: z.string(),
  /** Short line on tiles: "Bow Bridge, Bethesda Terrace, Gapstow Bridge and more". */
  teaser: z.string(),
  /** One-liner for the locations page ("Bridges, arches and the lake…"). */
  note: z.string().optional(),
  intro: z.string().default(''),
  cover: image,
  order: z.number().default(100),
  /** true = the area has its own hub page. */
  hub: z.boolean().default(false),
  /** Show on the home "By area" grid. */
  home: z.boolean().default(true),
  faq,
  seo,
  draft,
});
