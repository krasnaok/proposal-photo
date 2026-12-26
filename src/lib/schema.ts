// Schema.org markup (JSON-LD), SPEC 8. Data comes from src/content/settings.json and page content.
import { settings, visibleTabs, packagesIn, type Package } from './data';

type Json = Record<string, unknown>;
export const SITE_URL = 'https://proposal.photo';
/** Where we work (owner 2026-12-25): the same places as in the home FAQ. */
const AREA_SERVED = [
  { '@type': 'City', name: 'New York' },
  { '@type': 'State', name: 'New Jersey' },
  { '@type': 'AdministrativeArea', name: 'Long Island, New York' },
  { '@type': 'State', name: 'Connecticut' },
];
export const abs = (path: string) => new URL(path, SITE_URL).href;

/** Drops null, undefined, empty strings and empty arrays. */
export function clean<T extends Json>(obj: T): T {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0)),
  ) as T;
}

export const ORG_ID = abs('/#business');
export const WEBSITE_ID = abs('/#website');
/** One id per person across the site (about, author page, article author): /about/#<slug>. */
export const personId = (slug: string) => abs(`/about/#${slug}`);
/** Image credit (Google image metadata): creator, creditText, copyrightNotice. Sample photos in
 *  /images/draft/ are not ours and get no credit. One node per unique photo. */
export function imageObjects(imgs: ({ src: string; alt?: string } | null | undefined)[]): Json[] {
  const seen = new Set<string>();
  const { name, person } = settings.photo_credit;
  return imgs
    .filter((i): i is { src: string; alt?: string } => !!i && !i.src.startsWith('/images/draft/') && !seen.has(i.src) && !!seen.add(i.src))
    .map((i) => clean({
      '@type': 'ImageObject',
      contentUrl: abs(i.src),
      caption: i.alt,
      creator: { '@type': 'Person', '@id': personId(person), name },
      creditText: `${name} · ${settings.brand}`,
      copyrightNotice: `© ${name}`,
    }));
}

/** Pricing: the service + one Offer per package shown on the site (hidden tabs skipped). */
export function serviceSchema(path: string): Json | null {
  const pkgs: Package[] = visibleTabs.flatMap((t) => packagesIn(t.id));
  if (!pkgs.length) return null;
  return {
    '@type': 'Service',
    '@id': abs(`${path}#service`),
    name: 'Proposal photography',
    serviceType: 'Proposal photography',
    description: settings.tagline,
    url: abs(path),
    provider: { '@id': ORG_ID },
    areaServed: AREA_SERVED,
    offers: pkgs.map((p) => clean({
      '@type': 'Offer',
      name: [p.name, p.duration].filter(Boolean).join(' · '),
      description: p.includes.map((s) => s.replace(/<[^>]+>|\[\[|\]\]/g, '')).join('; '),
      price: p.price,
      priceCurrency: 'USD',
      url: abs(path),
    })),
  };
}

/** Socials + Google Business Profile. */
const sameAs = () => [...settings.socials.map((s) => s.url), settings.google_reviews_url].filter(Boolean);

/** "$450–$950" from the packages shown on the site (hidden tabs skipped), so it follows price changes. */
export function priceRange(): string | null {
  const prices = visibleTabs.flatMap((t) => packagesIn(t.id).map((p) => p.price)).filter((n) => n > 0);
  if (!prices.length) return null;
  const [lo, hi] = [Math.min(...prices), Math.max(...prices)];
  const usd = (n: number) => `$${n.toLocaleString('en-US')}`;
  return lo === hi ? usd(lo) : `${usd(lo)}–${usd(hi)}`;
}

const ALL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
function openingHours(): Json | null {
  if (settings.opening_hours !== '24/7') return null;
  return { '@type': 'OpeningHoursSpecification', dayOfWeek: ALL_DAYS, opens: '00:00', closes: '23:59' };
}

export function websiteSchema(): Json {
  return { '@type': 'WebSite', '@id': WEBSITE_ID, url: SITE_URL, name: settings.brand, inLanguage: 'en', publisher: { '@id': ORG_ID } };
}

const BUSINESS_TYPES = ['Organization', 'ProfessionalService'];

/** Home and about: full Organization + ProfessionalService (a LocalBusiness subtype, SPEC 8).
 * Elsewhere a short node other markup points to. `image`: the page's main photo (home hero). */
export function businessSchema(full = true, image?: string): Json {
  if (!full) return { '@type': BUSINESS_TYPES, '@id': ORG_ID, name: settings.brand, url: SITE_URL };
  return clean({
    '@type': BUSINESS_TYPES,
    '@id': ORG_ID,
    name: settings.brand,
    legalName: settings.legal_name,
    description: settings.tagline,
    url: SITE_URL,
    logo: { '@type': 'ImageObject', url: abs(settings.logo), width: 512, height: 512 },
    // Sample photos (/images/draft/) are never given to Google as ours, same rule as imageObjects()
    image: image && !image.startsWith('/images/draft/') ? abs(image) : null,
    email: settings.email,
    telephone: settings.phone_e164,
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings.address.street,
      addressLocality: settings.address.city,
      addressRegion: settings.address.region,
      postalCode: settings.address.postal,
      addressCountry: settings.address.country,
    },
    geo: { '@type': 'GeoCoordinates', latitude: settings.geo.lat, longitude: settings.geo.lng },
    hasMap: settings.google_reviews_url,
    openingHoursSpecification: openingHours(),
    priceRange: priceRange(),
    areaServed: AREA_SERVED,
    sameAs: sameAs(),
  });
}

export interface Crumb {
  name: string;
  /** Page path. May be omitted for the last crumb (the current page). */
  href?: string;
}
export function breadcrumbSchema(crumbs: Crumb[], currentPath: string): Json {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.href ?? currentPath) })),
  };
}

export function personSchema(p: { id: string; name: string; jobTitle?: string; image?: string; url: string; sameAs?: string[]; description?: string }): Json {
  return clean({
    '@type': 'Person',
    '@id': personId(p.id),
    name: p.name,
    alternateName: p.id === settings.photo_credit.person && settings.photo_credit.name !== p.name ? settings.photo_credit.name : null,
    jobTitle: p.jobTitle,
    image: p.image ? abs(p.image) : null,
    url: abs(p.url),
    description: p.description,
    sameAs: p.sameAs ?? [],
    worksFor: { '@id': ORG_ID },
  });
}

export function articleSchema(a: {
  headline: string;
  description: string;
  path: string;
  image?: string;
  datePublished: Date;
  dateModified?: Date;
  /** Without a person (stories have no byline) the studio is the author. */
  author?: { id: string; name: string; url: string };
}): Json {
  return clean({
    '@type': 'Article',
    headline: a.headline,
    description: a.description,
    url: abs(a.path),
    mainEntityOfPage: abs(a.path),
    image: a.image ? abs(a.image) : null,
    datePublished: a.datePublished.toISOString(),
    dateModified: (a.dateModified ?? a.datePublished).toISOString(),
    author: a.author ? { '@type': 'Person', '@id': personId(a.author.id), name: a.author.name, url: abs(a.author.url) } : { '@type': 'Organization', '@id': ORG_ID, name: settings.brand, url: abs('/') },
    publisher: { '@id': ORG_ID },
    inLanguage: 'en',
  });
}

/** Only when the Q&A block is visible on the page. */
export function faqSchema(items: { q: string; a: string }[]): Json | null {
  if (!items.length) return null;
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a.replace(/<[^>]+>/g, '') } })),
  };
}

/** One <script type="application/ld+json"> with @graph. */
export function graph(nodes: (Json | null | undefined)[]): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes.filter(Boolean) }).replace(/</g, '\\u003c');
}
