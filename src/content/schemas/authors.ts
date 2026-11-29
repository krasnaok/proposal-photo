// Author (SPEC 6). URL: /blog/author/<slug>/.
import { z } from 'astro/zod';
import { image } from './common';

export const authorSchema = z.object({
  name: z.string(),
  job_title: z.string(),
  portrait: image.optional(),
  short_bio: z.string(),
  long_bio: z.string().default(''),
  facts: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
  same_as: z.array(z.string()).default([]),
});
