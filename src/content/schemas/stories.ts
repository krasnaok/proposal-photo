// Story (SPEC 6). URL: /stories/<slug>/ (slug = file name, e.g. "daniel-and-maya").
// Text fields accept [[draft placeholder]]; body texts also accept [link text](/url).
import { z } from 'astro/zod';
import { reference } from 'astro:content';
import { image, seo, draft } from './common';

/** Body blocks of a story section. Photos follow docs/article-photo-rules.md (1–3 per block). */
const block = z.discriminatedUnion('type', [
  /** Interview answer: question (H3), who answers, answer. */
  z.object({ type: z.literal('qa'), q: z.string(), a: z.string(), who: z.string().optional() }),
  z.object({ type: z.literal('text'), text: z.string() }),
  z.object({ type: z.literal('photos'), items: z.array(image).min(1).max(3), caption: z.string().optional() }),
  /** The spot card ("Spot guide"), from `place` / `spot`. */
  z.object({ type: z.literal('place') }),
  z.object({ type: z.literal('quote'), text: z.string(), who: z.string().optional() }),
]);
export type StoryBlock = z.infer<typeof block>;

export const storySchema = z.object({
  couple: z.string(), // "Daniel & Maya"
  spot: reference('spots').optional(),
  /** Who photographed it (src/content/photographers/). Later: /photographers/<slug>/ lists their stories. */
  photographer: reference('photographers').optional(),
  /** Place label on cards ("Pier 45, Hudson River"). Wins over the spot name. */
  spot_label: z.string().optional(),
  date: z.coerce.date(), // month/year shown
  cover: image,
  /** Horizontal photo for the wide tiles on /stories/ (desktop). Without it the cover is cropped to fit.
   *  The cover stays in the story itself, in "More stories" and on phones. */
  card: image.optional(),
  /** H1 on the story page ("A sunset surprise proposal at Pier 45"). */
  title: z.string().optional(),
  /** Lead under the H1. */
  teaser: z.string().optional(),
  /** Line under the lead: "June, 40 minutes before sunset. [Photo only, 1 hour](/pricing/)." */
  meta: z.string().optional(),
  /** Draft-only note above the story (e.g. "[[Sample story…]]"). */
  note: z.string().optional(),
  /** First paragraph of the story (serif). */
  lede: z.string().optional(),
  /** Story sections: H2 + blocks. Listed in "In this story". */
  sections: z
    .array(z.object({ id: z.string(), title: z.string().default(''), toc: z.string().optional(), blocks: z.array(block).default([]) }))
    .default([]),
  /** Simple interview (used when `sections` is empty). */
  interview: z.array(z.object({ q: z.string(), a: z.string(), who: z.string().optional() })).default([]),
  /** Spot card. Without a spot entry: name/text/image/href here. */
  place: z
    .object({
      name: z.string().optional(),
      text: z.string().optional(),
      image: image.optional(),
      href: z.string().optional(),
      /** Hero link text ("Pier 45 guide"). */
      link: z.string().optional(),
    })
    .default({}),
  /** "All photos" gallery (10–20). Laid out by orientation, no single frames. */
  photos: z.array(image).default([]),
  /** Filters on /stories/<filter>/ (ids from src/content/pages/stories.json). */
  tags: z.array(z.string()).default([]),
  consent: z.boolean().default(false),
  featured: z.boolean().default(false),
  seo,
  draft,
});
