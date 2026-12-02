// Author (SPEC 6). URL: /blog/authors/<slug>/.
import { z } from 'astro/zod';
import { image } from './common';

export const authorSchema = z.object({
  name: z.string(),
  job_title: z.string(),
  portrait: image.optional(),
  /** One line under the H1 on the author page. */
  headline: z.string().default(''),
  /** 2 lines for the author box under each article. */
  short_bio: z.string(),
  /** Bio on the author page; paragraphs separated by a blank line. */
  long_bio: z.string().default(''),
  facts: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
  /** Profiles shown as links (rel="me") and used as Person.sameAs. Empty url = not set yet. */
  profiles: z.array(z.object({ label: z.string(), url: z.string() })).default([]),
  /** Extra sameAs URLs that are not shown as links. */
  same_as: z.array(z.string()).default([]),
});
