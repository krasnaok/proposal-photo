// Schema.org markup (JSON-LD). Only real data from src/config/site.ts
// and from the page content. Empty fields are dropped.
import { SITE } from '../config/site';

type Json = Record<string, unknown>;

export const abs = (path: string) => new URL(path, SITE.url).href;

/** Removes null, undefined, empty strings and empty arrays. */
function clean<T extends Json>(obj: T): T {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0)),
  ) as T;
}

export const ORG_ID = abs('/#business');
export const PERSON_ID = abs('/#owner');
export const WEBSITE_ID = abs('/#website');

/** The business. ProfessionalService is a LocalBusiness subtype for services.
 *  Full node on Home/About (spec 7); elsewhere a short node other markup can point to. */
export function businessSchema(full = true): Json {
  if (!full) return { '@type': 'ProfessionalService', '@id': ORG_ID, name: SITE.name, url: SITE.url };
  return clean({
    '@type': 'ProfessionalService',
    '@id': ORG_ID,
    name: SITE.name,
    url: SITE.url,
    description: SITE.description,
    email: SITE.email,
    telephone: SITE.phone,
    logo: SITE.logo ? abs(SITE.logo) : null,
    image: SITE.defaultOgImage ? abs(SITE.defaultOgImage) : null,
    address: SITE.address ? { '@type': 'PostalAddress', ...SITE.address } : null,
    areaServed: SITE.areaServed.map((name) => ({ '@type': 'City', name })),
    sameAs: SITE.sameAs,
    founder: SITE.owner ? { '@id': PERSON_ID } : null,
  });
}

export function personSchema(): Json | null {
  if (!SITE.owner) return null;
  return clean({
    '@type': 'Person',
    '@id': PERSON_ID,
    name: SITE.owner.name,
    jobTitle: SITE.owner.jobTitle,
    image: SITE.owner.image ? abs(SITE.owner.image) : null,
    url: abs('/about/'),
    sameAs: SITE.owner.sameAs,
    worksFor: { '@id': ORG_ID },
  });
}

export function websiteSchema(): Json {
  return clean({
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: SITE.url,
    name: SITE.name,
    inLanguage: 'en',
    publisher: { '@id': ORG_ID },
  });
}

export interface Crumb {
  name: string;
  /** Page path, e.g. "/services". Can be omitted for the last crumb (the current page). */
  href?: string;
}

export function breadcrumbSchema(crumbs: Crumb[], currentPath: string): Json {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: abs(c.href ?? currentPath),
    })),
  };
}

export function articleSchema(a: {
  title: string;
  description: string;
  path: string;
  image?: string;
  datePublished: Date;
  dateModified?: Date;
}): Json {
  return clean({
    '@type': 'Article',
    headline: a.title,
    description: a.description,
    url: abs(a.path),
    mainEntityOfPage: abs(a.path),
    image: a.image ? abs(a.image) : null,
    datePublished: a.datePublished.toISOString(),
    dateModified: (a.dateModified ?? a.datePublished).toISOString(),
    // Person node is inlined here (it is not in the page graph outside Home/About)
    author: SITE.owner ? clean({ '@type': 'Person', '@id': PERSON_ID, name: SITE.owner.name, url: abs('/about/') }) : null,
    publisher: { '@id': ORG_ID },
    inLanguage: 'en',
  });
}

/** Spot page: Place with geo (spec 7). */
export function placeSchema(p: { name: string; path: string; address: string; lat: number; lng: number; image?: string; mapsUrl?: string }): Json {
  return clean({
    '@type': 'Place',
    name: p.name,
    url: abs(p.path),
    address: p.address,
    geo: { '@type': 'GeoCoordinates', latitude: p.lat, longitude: p.lng },
    image: p.image ? abs(p.image) : null,
    hasMap: p.mapsUrl ?? null,
  });
}

/** Gallery photos: ImageObject with contentLocation (spec 7). */
export function imageObjects(photos: { image: string; alt: string }[], placeName?: string): Json[] {
  return photos.map((p) =>
    clean({
      '@type': 'ImageObject',
      contentUrl: abs(p.image),
      description: p.alt,
      contentLocation: placeName ? { '@type': 'Place', name: placeName } : null,
      creator: SITE.owner ? { '@type': 'Person', name: SITE.owner.name } : null,
      copyrightHolder: { '@id': ORG_ID },
    }),
  );
}

/** Only if a Q&A block is actually visible on the page. */
export function faqSchema(items: { question: string; answer: string }[]): Json | null {
  if (!items.length) return null;
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((q) => ({
      '@type': 'Question',
      name: q.question,
      acceptedAnswer: { '@type': 'Answer', text: q.answer },
    })),
  };
}

/** Combines everything into a single <script type="application/ld+json"> via @graph. */
export function graph(nodes: (Json | null | undefined)[]): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes.filter(Boolean) }).replace(/</g, '\\u003c');
}
