// Post (SPEC 6). URL: /blog/<slug>/.
// The article body is a list of blocks in the frontmatter (`blocks`), the same shape the
// future admin will store (docs/article-photo-rules.md): text / photos / faq / cta.
// The Markdown body under the frontmatter is not used.
import { z } from 'astro/zod';
import { reference } from 'astro:content';
import { image, faq, seo, draft } from './common';

/** Text section. `h2` is the section heading (a question, as people search it),
 *  `toc` its short name in "In this guide", `id` the anchor. `md` is light Markdown:
 *  paragraphs, ### subheadings, - / 1. lists, [links](/url/), **bold**, *italic*, [[placeholder]]. */
const textBlock = z.object({
  type: z.literal('text'),
  h2: z.string().optional(),
  toc: z.string().optional(),
  id: z.string().optional(),
  md: z.string().default(''),
});

/** 1–2 photos in one row (layout chosen by code, see PhotoRow.astro). Width/height come
 *  from src/data/images.json, so authors only add src + alt. */
const photosBlock = z.object({
  type: z.literal('photos'),
  items: z.array(image).min(1).max(2), // never 3 in a row (owner 2026-12-03)
  caption: z.string().optional(),
});

/** The post's `faq` list, shown here with an H2 (FAQPage markup is added automatically). */
const faqBlock = z.object({ type: z.literal('faq'), title: z.string().optional(), toc: z.string().optional() });

/** "Want us to plan it with you?" box. Every article has it, placed above the middle; this block only changes it. Copy comes from src/content/pages/blog.json unless overridden. */
const ctaBlock = z.object({
  type: z.literal('cta'),
  title: z.string().optional(),
  text: z.string().optional(),
  image: image.optional(),
});

export const postBlock = z.discriminatedUnion('type', [textBlock, photosBlock, faqBlock, ctaBlock]);
export type PostBlock = z.infer<typeof postBlock>;

export const postSchema = z.object({
  title: z.string(),
  /** Short name for the breadcrumbs (defaults to the title). */
  crumb: z.string().optional(),
  /** Category id from src/content/pages/blog.json → categories. Optional and not shown in v0:
   *  categories turn on at ~30 posts (SPEC update 2 §7). The URL never depends on it. */
  category: z.string().optional(),
  /** Place and season tags (0–5 each). Stored now, not used on the site yet (SPEC update 2 §7). */
  places: z.array(z.string()).max(5).default([]),
  seasons: z.array(z.string()).max(5).default([]),
  author: reference('authors'),
  cover: image,
  /** Lead under the H1 and the card excerpt. */
  excerpt: z.string().optional(),
  /** "Short answer" box at the top of the article. */
  short_answer: z.string().optional(),
  blocks: z.array(postBlock).default([]),
  /** Read time override in minutes; otherwise counted from the text. */
  read_minutes: z.number().optional(),
  /** Small draft note under the article (e.g. "[[Sample article text]]"). */
  note: z.string().optional(),
  /** Pin to the home page "Guides" row (pinned ones first, then the newest). */
  home: z.boolean().default(false),
  /** Order among pinned posts on the home page (lower first). Up to 3 pinned posts are shown. */
  home_order: z.number().default(0),
  /** Seasonal post: months (1–12) when it may be on the home page. Pinned then, not shown there in other
   *  months. Empty = all year. Read at build time (New York date). */
  home_months: z.array(z.number().int().min(1).max(12)).default([]),
  published_at: z.coerce.date(),
  updated_at: z.coerce.date().optional(),
  /** Show "Updated …" instead of "Published …" (SPEC 8). */
  significant_update: z.boolean().default(false),
  /** "Keep reading": 3 post ids chosen by topic. Empty = the 3 newest posts. */
  related: z.array(reference('posts')).max(3).default([]),
  /** Spot slugs this post is about (used e.g. on /thanks/ to pick an article). */
  spots: z.array(reference('spots')).default([]),
  faq,
  seo,
  draft,
});
