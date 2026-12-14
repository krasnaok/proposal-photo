// Content helpers: published entries, URLs, relations. Pages and cards use these
// so a new file automatically appears everywhere (SPEC 11.4).
import { getCollection, type CollectionEntry } from 'astro:content';
import { isProduction } from './env.mjs';

export type Area = CollectionEntry<'areas'>;
export type Spot = CollectionEntry<'spots'>;
export type Story = CollectionEntry<'stories'>;
export type Post = CollectionEntry<'posts'>;
export type Author = CollectionEntry<'authors'>;
export type Review = CollectionEntry<'reviews'>;

/** draft: true entries exist only on the draft site. */
const visible = (e: { data: { draft?: boolean } }) => !e.data.draft || !isProduction();
const byOrder = (a: { data: { order: number } }, b: { data: { order: number } }) => a.data.order - b.data.order;

export const getAreas = async () => (await getCollection('areas')).filter(visible).sort(byOrder);
export const getSpots = async () => (await getCollection('spots')).filter(visible).sort(byOrder);
export const getStories = async () => (await getCollection('stories')).filter(visible).sort((a, b) => +b.data.date - +a.data.date);
export const getPosts = async () => (await getCollection('posts')).filter(visible).sort((a, b) => +b.data.published_at - +a.data.published_at);
export const getAuthors = async () => getCollection('authors');
export const getPhotographers = async () => (await getCollection('photographers')).filter(visible).sort(byOrder);
export const getReviews = async () => (await getCollection('reviews')).sort(byOrder);

// URLs (always with a trailing slash, SPEC 3)
export const areaUrl = (slug: string) => `/locations/${slug}/`;
export const spotUrl = (s: Spot) => `/locations/${s.data.area.id}/${s.id}/`;
/** Areas that have their own page (`hub: true`), read from the files so links can be built synchronously. */
const areaFiles = import.meta.glob<{ frontmatter: { hub?: boolean } }>('../content/areas/*.md', { eager: true });
const HUBS = new Set(
  Object.entries(areaFiles).filter(([, m]) => m.frontmatter.hub).map(([f]) => f.split('/').pop()!.replace(/\.md$/, '')),
);
export const hasHub = (slug: string) => HUBS.has(slug);
/** Area link: its page, or the all-locations list filtered to it (never a 404). */
export const areaHref = (slug: string) => (HUBS.has(slug) ? areaUrl(slug) : `/locations/?area=${slug}#spots`);
/** Spot link: its own page, else its area page; null when neither exists (the card is shown without a link). */
export const spotHref = (s: Spot): string | null =>
  s.data.page ? spotUrl(s) : HUBS.has(s.data.area.id) ? areaUrl(s.data.area.id) : null;
export const storyUrl = (s: Story) => `/stories/${s.id}/`;
export const postUrl = (p: Post) => `/blog/${p.id}/`;
export const authorUrl = (slug: string) => `/blog/authors/${slug}/`;

export const monthYear = (d: Date) => d.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
export const fullDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
