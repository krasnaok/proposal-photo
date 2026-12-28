// Single-file data (src/content/*.json): settings, packages, extras, nav, form texts,
// vibes, ideas. Validated on every build. Page copy lives in src/content/pages/<page>.json.
import { z } from 'astro/zod';
import settingsRaw from '../content/settings.json';
import packagesRaw from '../content/packages.json';
import extrasRaw from '../content/extras.json';
import navRaw from '../content/nav.json';
import { isHiddenHref } from './launch.mjs';
import formRaw from '../content/form.json';
import vibesRaw from '../content/vibes.json';
import ideasRaw from '../content/ideas.json';
import portfolioRaw from '../content/portfolio.json';
import { image } from '../content/schemas/common';

const settingsSchema = z.object({
  brand: z.string(),
  legal_name: z.string(),
  /** Company name next to © in the footer. */
  copyright_name: z.string(),
  tagline: z.string(),
  phone: z.string(),
  phone_e164: z.string(),
  email: z.string().email(),
  address: z.object({ street: z.string(), city: z.string(), region: z.string(), postal: z.string(), country: z.string() }),
  /** Office pin, from the Google Business Profile. */
  geo: z.object({ lat: z.number(), lng: z.number() }),
  /** As on the Google Business Profile. "24/7" or empty. */
  opening_hours: z.string(),
  /** Square PNG for Schema.org (min 112x112). Temporary until the real logo (TODO). */
  logo: z.string(),
  /** Photo author for image markup (creator, credit, copyright). `person` = photographer/author slug. */
  photo_credit: z.object({ name: z.string(), person: z.string() }),
  maps_url: z.string(),
  socials: z.array(z.object({ name: z.string(), url: z.string(), icon: z.string() })),
  google_reviews_url: z.string(),
  /** Google Business Profile rating and review count. Entered by hand for now (auto-update: TODO). */
  google_rating: z.string(),
  google_reviews_count: z.number(),
  reply_time: z.string(),
  deposit_terms: z.string(),
  secret_line: z.string(),
  from_price_note: z.string(),
  /** Under the main button and by the prices. The under-24-hours exception is in the pricing FAQ and Terms. */
  pay_line: z.string(),
  setups_line: z.string(),
});
export const settings = settingsSchema.parse(settingsRaw);
export const addressLine = `${settings.address.street}, ${settings.address.city}, ${settings.address.region} ${settings.address.postal}`;

const pkgSchema = z.object({
  id: z.string(),
  tab: z.string(),
  name: z.string(),
  duration: z.string().optional(),
  price: z.number(),
  video: z.number(),
  /** Brass frame (Best Seller). */
  popular: z.boolean(),
  /** Extras that come with this package: switch shown on, muted, "included", can't be turned off. */
  included_extras: z.array(z.string()).default([]),
  includes: z.array(z.string()),
});
export type Package = z.infer<typeof pkgSchema>;
export const packagesData = z
  .object({
    tabs: z.array(z.object({ id: z.string(), label: z.string(), sub: z.string(), group: z.string(), price_prefix: z.string(), note: z.string().default(''), hidden: z.boolean().default(false) })),
    packages: z.array(pkgSchema),
  })
  .parse(packagesRaw);
/** Tabs shown in the pricing calculator (`hidden: true` in packages.json keeps a tab off the site). */
export const visibleTabs = packagesData.tabs.filter((t) => !t.hidden);
export const packagesIn = (tab: string) => packagesData.packages.filter((p) => p.tab === tab);

export const extras = z
  .array(z.object({ id: z.string(), short: z.string(), name: z.string(), note: z.string(), price: z.number().nullable(), per_package: z.boolean().optional(), /** Shown instead of "+$price" (the price is still added to the total). */ price_note: z.string().optional(), /** Adds "*" to the name and a line with a link under the cards. */ footnote: z.object({ text: z.string(), link: z.string(), href: z.string() }).optional() }))
  .parse(extrasRaw);
export type Extra = (typeof extras)[number];

export const money = (n: number) => `$${n.toLocaleString('en-US')}`;
/** Lowest photo-only price ("From $450"): the single source for every "from" price on the site. */
export const fromPrice = Math.min(...packagesIn(packagesData.tabs[0].id).map((p) => p.price));
/** Extra price for a package: video depends on the package, the rest are flat. */
export const extraPrice = (e: Extra, p: Package) => (p.included_extras.includes(e.id) ? 0 : e.per_package ? p.video : (e.price ?? 0));
/** "+$150" or "from +$55" across a set of packages. */
export function extraLabel(e: Extra, pkgs: Package[]) {
  const ps = pkgs.map((p) => extraPrice(e, p));
  return `${new Set(ps).size > 1 ? 'from +' : '+'}${money(Math.min(...ps))}`;
}

const link = z.object({ label: z.string(), href: z.string() });
export const nav = z
  .object({
    main: z.array(link.extend({ sub: z.string() })),
    popular_areas: z.array(link),
    footer: z.array(z.object({ title: z.string(), links: z.array(link) })),
  })
  .parse(navRaw);
// v1 launch: drop links into sections hidden on this build (src/lib/launch.mjs).
nav.main = nav.main.filter((l) => !isHiddenHref(l.href));
nav.popular_areas = nav.popular_areas.filter((l) => !isHiddenHref(l.href));
nav.footer = nav.footer
  .map((c) => ({ ...c, links: c.links.filter((l) => !isHiddenHref(l.href)) }))
  .filter((c) => c.links.length > 0);

export const formText = formRaw;
export const vibes = z.array(z.object({ id: z.string(), label: z.string() })).parse(vibesRaw);
export const ideas = z.array(z.object({ id: z.string(), name: z.string(), note: z.string(), icon: z.string(), href: z.string() })).parse(ideasRaw);

/** Portfolio shoots (site v0, /portfolio/), shown in file order (newest first). Later exported
 *  from the shoots database (status 'pub' only); cards are not links until story pages exist.
 *  date / couple / place are optional: a card without them is just the photo. */
export const portfolio = z
  .object({
    shoots: z.array(
      z.object({
        id: z.string(),
        date: z.string().regex(/^\d{4}-\d{2}$/).optional(),
        couple: z.string().optional(),
        place: z.string().optional(),
        photo: image,
      }),
    ),
  })
  .parse(portfolioRaw).shoots;
export type Shoot = (typeof portfolio)[number];
/** /portfolio/ shows this many photos first; "Show more" reveals the next batch. */
export const PORTFOLIO_BATCH = 18;

/** Replaces {name} placeholders in data strings. */
export const fill = (s: string, vars: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? `{${k}}`);

/** Escapes text and turns [[draft placeholder]] into <span class="ph">…</span> (SPEC 7).
 *  Use with set:html. Production builds fail while any .ph is left. */
export function rich(s: string): string {
  const esc = s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
  return esc.replace(/\[\[(.+?)\]\]/g, '<span class="ph">$1</span>');
}
