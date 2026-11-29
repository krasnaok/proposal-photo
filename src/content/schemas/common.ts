// Shared field types for all content models (SPEC section 6).
import { z } from 'astro/zod';

/** A photo: path from public/images/ (WebP made by `npm run images`), alt, optional focal point. */
export const image = z.object({
  src: z.string().regex(/^\/images\//, 'Image must be in /images/'),
  alt: z.string(),
  /** CSS object-position, e.g. "55% center" — keeps the subject in frame when cropped. */
  position: z.string().optional(),
});
export type Image = z.infer<typeof image>;

export const faq = z.array(z.object({ q: z.string().min(3), a: z.string().min(3) })).default([]);

/** SEO overrides. Empty → built from a template (SPEC 8). */
export const seo = z.object({ title: z.string().max(60).optional(), description: z.string().max(160).optional() }).default({});

/** Draft-only entries never reach the live site. */
export const draft = z.boolean().default(false);
