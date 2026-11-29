// Schema.org markup (JSON-LD), SPEC 8. Data comes from src/content/settings.json and page content.
import { settings } from './data';

type Json = Record<string, unknown>;
export const SITE_URL = 'https://proposal.photo';
export const abs = (path: string) => new URL(path, SITE_URL).href;

/** Drops null, undefined, empty strings and empty arrays. */
export function clean<T extends Json>(obj: T): T {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0)),
  ) as T;
}

export const ORG_ID = abs('/#business');
export const WEBSITE_ID = abs('/#website');
const sameAs = () => settings.socials.map((s) => s.url).filter(Boolean);

export function websiteSchema(): Json {
  return { '@type': 'WebSite', '@id': WEBSITE_ID, url: SITE_URL, name: settings.brand, inLanguage: 'en', publisher: { '@id': ORG_ID } };
}

/** Home: Organization + LocalBusiness (SPEC 8). Elsewhere a short node other markup points to. */
export function businessSchema(full = true): Json {
  if (!full) return { '@type': ['Organization', 'LocalBusiness'], '@id': ORG_ID, name: settings.brand, url: SITE_URL };
  return clean({
    '@type': ['Organization', 'LocalBusiness'],
    '@id': ORG_ID,
    name: settings.brand,
    legalName: settings.legal_name,
    url: SITE_URL,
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
    areaServed: { '@type': 'City', name: 'New York' },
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

export function personSchema(p: { name: string; jobTitle?: string; image?: string; url: string; sameAs?: string[]; description?: string }): Json {
  return clean({
    '@type': 'Person',
    '@id': abs(`${p.url}#person`),
    name: p.name,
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
  author?: { name: string; url: string };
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
    author: a.author ? { '@type': 'Person', '@id': abs(`${a.author.url}#person`), name: a.author.name, url: abs(a.author.url) } : null,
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
