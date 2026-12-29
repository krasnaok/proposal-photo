// Spot (SPEC 6). URL: /locations/<area>/<spot>/ (spot slug = file name).
// Short fields are enough for a card on /locations/; a full guide page is generated when `page: true`.
// Text fields accept [[draft placeholder]] and [label](/link/) (rendered with rich()).
import { z } from 'astro/zod';
import { reference } from 'astro:content';
import { image, faq, seo, draft } from './common';

export const spotSchema = z.object({
  name: z.string(),
  area: reference('areas'),
  /** Vibe tags = the Vibe filter ids in src/content/pages/locations.json:
   *  iconic, quiet, water, rooftop, rain, winter, spring, fall. */
  vibes: z.array(z.string()).default([]),
  /** One line on cards: "Cast-iron bridge over the Lake with the skyline behind." */
  note: z.string().optional(),
  /** Hero line on the spot page: "Cast iron over the Lake, the skyline behind." */
  tagline: z.string().optional(),
  /** Hero pills: "Iconic New York", "Spring & fall". */
  badges: z.array(z.string()).default([]),
  coords: z.object({ lat: z.number(), lng: z.number() }).optional(),
  address: z.string().optional(),
  best_time: z.string().optional(),
  /** Crowds by season (SPEC 6), e.g. { spring: "…", summer: "…" }. */
  crowds: z.record(z.string(), z.string()).default({}),
  /** One-line crowd summary in the hero facts. */
  crowds_summary: z.string().optional(),
  /** Hero "Season": "All year. Best in spring and fall". */
  season: z.string().optional(),
  /** Short answer paragraph under the hero (answers the main question first). */
  answer: z.string().optional(),
  /** "<Spot> by season" block. */
  seasons_intro: z.string().optional(),
  seasons: z.array(z.object({ name: z.string(), months: z.string(), text: z.string() })).default([]),
  /** "The honest truth" callout. */
  honest: z.string().optional(),
  /** "Proposing at <spot>": titled notes from the photographer (times of day, people around, how it goes). */
  details: z.array(z.object({ title: z.string(), text: z.string() })).default([]),
  /** "A proposal we remember": a short true story from this place, told by the owner. */
  memory: z.string().optional(),
  /** Photo of that same couple, shown next to the story. */
  memory_photo: image.optional(),
  /** "Keeping it a surprise". */
  surprise: z
    .object({ intro: z.string(), ideas: z.array(z.object({ title: z.string(), text: z.string() })).default([]) })
    .optional(),
  /** "What it costs here": {from} = lowest price, {duration} = its duration (prices only from data). */
  cost: z.string().optional(),
  /** Rain backup spot + the callout text and photo. */
  rain_plan: reference('spots').optional(),
  rain_short: z.string().optional(),
  rain_text: z.string().optional(),
  rain_image: image.optional(),
  permits_decor: z
    .object({ permit: z.string(), decor_badge: z.string().optional(), decor: z.string() })
    .optional(),
  getting_there: z.string().optional(),
  /** Google Maps search query (defaults to the address or the name). */
  maps_query: z.string().optional(),
  cover: image.optional(),
  /** Gallery (vertical shots work best): the first 3 show on the page, all open in the viewer. */
  photos: z.array(image).default([]),
  /** Spots on site: the different places to propose around this location (photo + name + 1–2 lines). */
  points: z.array(z.object({ title: z.string(), text: z.string().default(''), photo: image })).default([]),
  /** Draft notes under the hero / gallery ([[placeholder]]). */
  cover_note: z.string().optional(),
  photos_note: z.string().optional(),
  /** "Nearby and similar". */
  nearby: z.array(reference('spots')).default([]),
  faq,
  seo,
  /** true = the spot has its own page; false = listed only (link goes to its area or 404). */
  page: z.boolean().default(false),
  /** Show in the "All spots" list on /locations/ and the area hub. */
  listed: z.boolean().default(true),
  order: z.number().default(100),
  draft,
});
