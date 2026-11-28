// Разметка Schema.org (JSON-LD). Только реальные данные из src/config/site.ts
// и из материалов страницы. Пустые поля выбрасываются.
import { SITE } from '../config/site';

type Json = Record<string, unknown>;

export const abs = (path: string) => new URL(path, SITE.url).href;

/** Убирает null, undefined, пустые строки и пустые массивы. */
function clean<T extends Json>(obj: T): T {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0)),
  ) as T;
}

export const ORG_ID = abs('/#business');
export const PERSON_ID = abs('/#owner');
export const WEBSITE_ID = abs('/#website');

/** Бизнес. ProfessionalService — подтип LocalBusiness для услуг. */
export function businessSchema(): Json {
  return clean({
    '@type': 'ProfessionalService',
    '@id': ORG_ID,
    name: SITE.name ?? SITE.titleSuffix,
    url: SITE.url,
    description: SITE.description,
    email: SITE.email,
    telephone: SITE.phone,
    logo: SITE.logo ? abs(SITE.logo) : null,
    image: SITE.defaultOgImage ? abs(SITE.defaultOgImage) : null,
    address: SITE.address ? { '@type': 'PostalAddress', ...SITE.address } : null,
    areaServed: SITE.areaServed.map((name) => ({ '@type': 'Place', name })),
    priceRange: SITE.priceRange,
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
    sameAs: SITE.owner.sameAs,
    worksFor: { '@id': ORG_ID },
  });
}

export function websiteSchema(): Json {
  return clean({
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: SITE.url,
    name: SITE.name ?? SITE.titleSuffix,
    inLanguage: 'en',
    publisher: { '@id': ORG_ID },
  });
}

export interface Crumb {
  name: string;
  /** Путь страницы, например "/services". У последней крошки (текущая страница) можно не указывать. */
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

export function serviceSchema(s: { name: string; description: string; path: string; image?: string; areaServed?: string[] }): Json {
  return clean({
    '@type': 'Service',
    name: s.name,
    description: s.description,
    url: abs(s.path),
    image: s.image ? abs(s.image) : null,
    provider: { '@id': ORG_ID },
    areaServed: (s.areaServed ?? SITE.areaServed).map((name) => ({ '@type': 'Place', name })),
  });
}

export function articleSchema(a: {
  title: string;
  description: string;
  path: string;
  image?: string;
  datePublished: Date;
  dateModified?: Date;
  authorName?: string;
}): Json {
  return clean({
    '@type': 'BlogPosting',
    headline: a.title,
    description: a.description,
    url: abs(a.path),
    mainEntityOfPage: abs(a.path),
    image: a.image ? abs(a.image) : null,
    datePublished: a.datePublished.toISOString(),
    dateModified: (a.dateModified ?? a.datePublished).toISOString(),
    author: SITE.owner && (!a.authorName || a.authorName === SITE.owner.name)
      ? { '@id': PERSON_ID }
      : a.authorName ? { '@type': 'Person', name: a.authorName } : null,
    publisher: { '@id': ORG_ID },
    inLanguage: 'en',
  });
}

/** Только если на странице реально виден блок вопросов и ответов. */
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

/** Собирает всё в один <script type="application/ld+json"> через @graph. */
export function graph(nodes: (Json | null | undefined)[]): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes.filter(Boolean) }).replace(/</g, '\\u003c');
}
