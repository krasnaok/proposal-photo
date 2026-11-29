// Content collections (structure spec, section 2). One Markdown file per entry:
//   src/content/locations/{area}/index.md   → area   /locations/{area}/
//   src/content/locations/{area}/{spot}.md  → spot   /locations/{area}/{spot}/
//   src/content/stories/{slug}.md           → story  /stories/{slug}/
//   src/content/blog/{slug}.md              → post   /blog/{slug}/
// The Markdown body below the frontmatter is the page's main unique text.
// If a required field is missing, the build stops with a clear error.
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Meta title: the " | proposal.photo" suffix is added automatically; ≤60 in total. */
const title = z.string().min(5, 'Title is too short').max(43, 'Title is longer than 43 characters (60 with the " | proposal.photo" suffix)');
const description = z.string().min(50, 'Description is shorter than 50 characters').max(160, 'Description is longer than 160 characters');
const image = z.string().regex(/^\/images\//, 'Image must be in /images/');
const alt = z.string().min(3, 'Fill in the image description (alt)');
const photo = z.object({ image, alt });
const faq = z.array(z.object({ question: z.string().min(3), answer: z.string().min(3) })).default([]);
/** true — the entry exists only in the draft site, never on the live site. */
const draft = z.boolean().default(false);
const season = z.enum(['spring', 'summer', 'fall', 'winter']);

const area = z.object({
  kind: z.literal('area'),
  name: z.string().min(2), // "Central Park"
  title,
  description,
  hero_image: image,
  hero_alt: alt,
  intro: z.string().min(50),
  faq,
  /** Lower number = shown first (footer shows the top 5 areas). */
  order: z.number().default(100),
  draft,
});

const spot = z.object({
  kind: z.literal('spot'),
  name: z.string().min(2), // "Bow Bridge"
  title,
  description,
  hero_image: image,
  hero_alt: alt,
  gallery: z.array(photo).default([]), // 8–12 own photos
  /** 2–3 sentences, plain text — shown at the top, aimed at featured snippets. */
  short_answer: z.string().min(50),
  // Quick facts
  best_time: z.string().min(3),
  crowd_level: z.enum(['low', 'medium', 'high']),
  light_by_season: z.string().min(3),
  permit_note: z.string().min(3),
  rain_backup: reference('locations').optional(),
  setup_allowed: z.boolean(),
  address: z.string().min(3),
  google_maps_url: z.string().url().optional(),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  honest_truth: z.string().optional(),
  /** 2–3 ideas: how to get your partner here. */
  cover_stories: z.array(z.string().min(10)).default([]),
  faq, // 4–5
  nearby_spots: z.array(reference('locations')).default([]), // 2–4, manual
  /** For venues (Edge, Top of the Rock, the Rink...): rules as a bullet list. */
  venue_rules: z.array(z.string()).default([]),
  // Tags
  spot_type: z.enum(['bridge', 'water', 'garden', 'rooftop', 'street', 'venue']),
  privacy: z.enum(['private', 'semi', 'busy']),
  season: z.array(season).default([]),
  covered_option: z.boolean().default(false),
  last_updated: z.coerce.date(),
  draft,
});

const locations = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/locations' }),
  schema: z.discriminatedUnion('kind', [area, spot]),
});

export const STORY_TAGS = ['out-of-town', 'last-minute', 'rain', 'rooftop', 'setup', 'family', 'booked-by-relative', 'winter'] as const;

const stories = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/stories' }),
  schema: z.object({
    names: z.string().min(3), // "Alex & Maria"
    title,
    description,
    /** 1 line for cards. */
    teaser: z.string().min(10).max(140),
    hero_image: image,
    hero_alt: alt,
    /** "The moment": an image sequence, in order. */
    moment: z.array(photo).default([]),
    gallery: z.array(photo).default([]),
    video_url: z.string().url().optional(),
    locations: z.array(reference('locations')).min(1),
    date: z.coerce.date(),
    season,
    time: z.string().optional(), // "Sunset, 6:40 pm"
    package: z.enum(['secret-30', 'secret-60', 'secret-90', 'setup']),
    tags: z.array(z.enum(STORY_TAGS)).default([]),
    // Sections (paragraphs separated by a blank line)
    about_couple: z.string().min(20),
    the_worry: z.string().min(20),
    the_plan: z.string().min(20),
    the_moment: z.string().min(20),
    after: z.string().min(20),
    client_quote: z.string().optional(),
    draft,
  }),
});

export const BLOG_CATEGORIES = { planning: 'Planning', 'location-guides': 'Location guides' } as const;

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    /** H1 on the page. */
    heading: z.string().min(5),
    title,
    description,
    category: z.enum(Object.keys(BLOG_CATEGORIES) as [keyof typeof BLOG_CATEGORIES]),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    /** Answer first: 1–3 sentences right under the H1. */
    intro: z.string().min(50),
    key_takeaways: z.array(z.string().min(5)).min(3).max(5),
    hero_image: image.optional(),
    hero_alt: alt.optional(),
    mentioned_locations: z.array(reference('locations')).default([]),
    faq,
    draft,
  }),
});

export const collections = { locations, stories, blog };
