// SINGLE SOURCE OF BUSINESS DATA: src/content/settings.json
// Prices, counters, reviews, global FAQ, contacts, team. Used in the header/footer,
// on Home/Pricing/Setups/About, in meta tags and Schema.org markup.
//
// Spec rule: no made-up facts. Empty values ("" or null) mean "not provided yet"
// (TODO-DATA): the block that needs them is hidden and left out of the markup.
// The file is validated on every build: a typo in a field name stops the build.
import { z } from 'astro/zod';
import raw from '../content/settings.json';

const text = z.string().default('');
const price = z.number().positive().nullable().default(null);
const qa = z.object({ question: z.string().min(3), answer: z.string().min(3), link: z.string().optional() });
const pkg = z.object({
  package: z.enum(['secret-30', 'secret-60', 'secret-90', 'setup', 'not-sure']),
  name: z.string(),
  price: z.string(),
  includes: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  image: text,
  image_alt: text,
});

const schema = z.object({
  name: z.string().min(2),
  titleSuffix: z.string().min(2),
  description: text,
  contact: z.object({ email: text, phone: text, whatsapp: text, instagram: text }),
  sameAs: z.array(z.string()).default([]),
  address: z.object({
    streetAddress: text,
    addressLocality: text,
    addressRegion: text,
    postalCode: text,
    addressCountry: text,
  }),
  areaServed: z.array(z.string()).default([]),
  logo: text,
  defaultOgImage: text,
  twitterHandle: text,
  reply_within_hours: z.number().positive().nullable().default(null),
  prices: z.object({
    price_secret_30: price,
    price_secret_60: price,
    price_secret_90: price,
    price_setup_simple: price,
    price_setup_signature: price,
    price_setup_rooftop: price,
    price_video_hr: price,
    price_musician: price,
    price_flowers: price,
    price_extra_hr: price,
  }),
  packages_secret: z.array(pkg),
  packages_setup: z.array(pkg),
  addons: z.array(z.object({ name: z.string(), price: z.string(), unit: text })),
  proposals_count: z.number().int().positive().nullable().default(null),
  years_in_business: z.number().int().positive().nullable().default(null),
  locations_count: z.number().int().positive().nullable().default(null),
  owner: z.object({ name: text, jobTitle: text, bio: text, image: text, image_alt: text, sameAs: z.array(z.string()).default([]) }),
  team: z.array(z.object({ name: z.string(), role: text, bio: text, image: text, image_alt: text })).default([]),
  about_story: text,
  reviews: z.array(z.object({ name: z.string().min(2), location: text, text: z.string().min(10) })).default([]),
  faq: z.array(qa).default([]),
  pricing_faq: z.array(qa).default([]),
  setups_faq: z.array(qa).default([]),
});

const s = schema.parse(raw);
const str = (v: string) => (v.trim() ? v.trim() : null);
const list = (v: string[]) => v.map((x) => x.trim()).filter(Boolean);

export type Prices = typeof s.prices;
export type PriceKey = keyof Prices;
export type Package = z.infer<typeof pkg>;
export type QA = z.infer<typeof qa>;

export const SITE = {
  url: 'https://proposal.photo',
  name: s.name,
  titleSuffix: s.titleSuffix,
  description: str(s.description), // TODO-DATA
  email: str(s.contact.email), // TODO-DATA
  phone: str(s.contact.phone), // TODO-DATA
  whatsapp: str(s.contact.whatsapp), // TODO-DATA
  instagram: str(s.contact.instagram), // TODO-DATA
  sameAs: list([...s.sameAs, s.contact.instagram]),
  logo: str(s.logo),
  defaultOgImage: str(s.defaultOgImage),
  twitterHandle: str(s.twitterHandle),
  // Used only if the street and city are filled in (NAP must match the Google Business Profile)
  address:
    str(s.address.streetAddress) && str(s.address.addressLocality)
      ? { ...s.address, addressCountry: s.address.addressCountry || 'US' }
      : null,
  areaServed: list(s.areaServed),
  replyWithinHours: s.reply_within_hours,
  prices: s.prices,
  packagesSecret: s.packages_secret,
  packagesSetup: s.packages_setup,
  addons: s.addons,
  proposalsCount: s.proposals_count,
  yearsInBusiness: s.years_in_business,
  locationsCount: s.locations_count,
  owner: str(s.owner.name)
    ? {
        name: s.owner.name.trim(),
        jobTitle: str(s.owner.jobTitle),
        bio: str(s.owner.bio),
        image: str(s.owner.image),
        imageAlt: s.owner.image_alt,
        sameAs: list(s.owner.sameAs),
      }
    : null,
  team: s.team,
  aboutStory: str(s.about_story),
  reviews: s.reviews,
  faq: s.faq,
  pricingFaq: s.pricing_faq,
  setupsFaq: s.setups_faq,
};

/** "$1,200" or null if the price isn't set yet. */
export function formatPrice(key: string): string | null {
  const v = (SITE.prices as Record<string, number | null>)[key];
  return typeof v === 'number' ? `$${v.toLocaleString('en-US')}` : null;
}

/** Lowest price among the given keys, formatted, or null. */
export function fromPrice(keys: string[]): string | null {
  const vals = keys.map((k) => (SITE.prices as Record<string, number | null>)[k]).filter((v): v is number => typeof v === 'number');
  return vals.length ? `$${Math.min(...vals).toLocaleString('en-US')}` : null;
}
