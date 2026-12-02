// Photographer (SPEC update 2 §7). Cards on /about/ ("Our photographers").
// Later: /photographers/<slug>/ with the stories (shoots) they photographed — stories link
// here with `photographer`. The file name is the slug.
import { z } from 'astro/zod';
import { image, draft } from './common';

export const photographerSchema = z.object({
  name: z.string(),
  portrait: image.optional(),
  /** One line on the card: "Proposal photographer · shoots mostly in …". */
  role: z.string().default('Proposal photographer'),
  bio: z.string().default(''),
  /** Where they shoot most, free text: ["Central Park", "Brooklyn"]. */
  areas: z.array(z.string()).default([]),
  /** Matching author entry (src/content/authors/), if they also write for the blog. */
  author: z.string().optional(),
  order: z.number().default(100),
  draft,
});
