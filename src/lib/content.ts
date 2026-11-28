// Content helpers: published entries, URLs, relationships between locations,
// stories and posts (internal linking, spec section 6), and the spot quality gate
// (spec section 7: unfinished spots are noindex).
import { getCollection, type CollectionEntry } from 'astro:content';
import { isProduction } from './env.mjs';

export type Location = CollectionEntry<'locations'>;
export type Story = CollectionEntry<'stories'>;
export type Post = CollectionEntry<'blog'>;
export type Area = Location & { data: Extract<Location['data'], { kind: 'area' }> };
export type Spot = Location & { data: Extract<Location['data'], { kind: 'spot' }> };

/** draft: true entries are built only on the draft site, never on the live one. */
const visible = (e: { data: { draft: boolean } }) => !e.data.draft || !isProduction();

// --- Locations ----------------------------------------------------------------

/** "central-park/index" | "central-park" -> "central-park"; "central-park/bow-bridge" stays. */
const cleanId = (id: string) => id.replace(/\/index$/, '');

export function areaSlug(loc: Location): string {
  return cleanId(loc.id).split('/')[0];
}
export function spotSlug(spot: Spot): string {
  return cleanId(spot.id).split('/')[1];
}
export function locationUrl(loc: Location): string {
  return `/locations/${cleanId(loc.id)}/`;
}

let cache: Location[] | null = null;
export async function getLocations(): Promise<Location[]> {
  if (cache) return cache;
  const all = await getCollection('locations');
  for (const l of all) {
    const depth = cleanId(l.id).split('/').length;
    if (l.data.kind === 'area' && depth !== 1)
      throw new Error(`${l.filePath}: an area must be src/content/locations/{area}/index.md`);
    if (l.data.kind === 'spot' && depth !== 2)
      throw new Error(`${l.filePath}: a spot must be src/content/locations/{area}/{spot}.md`);
  }
  for (const s of all.filter((l) => l.data.kind === 'spot')) {
    if (!all.some((a) => a.data.kind === 'area' && areaSlug(a) === areaSlug(s)))
      throw new Error(`${s.filePath}: its area has no index.md`);
  }
  cache = all.filter(visible);
  return cache;
}

export async function getAreas(): Promise<Area[]> {
  return (await getLocations())
    .filter((l): l is Area => l.data.kind === 'area')
    .sort((a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name));
}

export async function getSpots(): Promise<Spot[]> {
  return (await getLocations())
    .filter((l): l is Spot => l.data.kind === 'spot')
    .sort((a, b) => a.data.name.localeCompare(b.data.name));
}

export async function getArea(spot: Spot): Promise<Area> {
  return (await getAreas()).find((a) => areaSlug(a) === areaSlug(spot))!;
}

export async function spotsInArea(area: Area): Promise<Spot[]> {
  return (await getSpots()).filter((s) => areaSlug(s) === areaSlug(area));
}

/** Resolves references ({ id }) to published spots, skipping missing/draft ones. */
export async function resolveSpots(refs: { id: string }[] = []): Promise<Spot[]> {
  const spots = await getSpots();
  return refs.map((r) => spots.find((s) => s.id === r.id)).filter((s): s is Spot => !!s);
}

/** Nearby (manual) first, then the same spot_type, without duplicates. */
export async function relatedSpots(spot: Spot, limit = 4): Promise<Spot[]> {
  const nearby = await resolveSpots(spot.data.nearby_spots);
  const similar = (await getSpots()).filter((s) => s.id !== spot.id && s.data.spot_type === spot.data.spot_type);
  const out: Spot[] = [];
  for (const s of [...nearby, ...similar]) if (!out.some((o) => o.id === s.id) && s.id !== spot.id) out.push(s);
  return out.slice(0, limit);
}

export const wordCount = (text = '') => (text.match(/[A-Za-z0-9’']+/g) ?? []).length;

/**
 * Spec 7: a spot is indexable only with a short answer, quick facts,
 * ≥6 own photos and ≥300 words of unique text. Returns the missing items.
 */
export function spotGaps(spot: Spot): string[] {
  const d = spot.data;
  const gaps: string[] = [];
  if (d.short_answer.trim().length < 50) gaps.push('short answer');
  if (d.gallery.length < 6) gaps.push(`photos ${d.gallery.length}/6`);
  const words = wordCount([spot.body, d.short_answer, d.honest_truth, ...d.cover_stories].join(' '));
  if (words < 300) gaps.push(`words ${words}/300`);
  if (/\bdemo\b/i.test(d.short_answer)) gaps.push('demo text');
  return gaps;
}

// --- Stories -------------------------------------------------------------------

export async function getStories(): Promise<Story[]> {
  return (await getCollection('stories')).filter(visible).sort((a, b) => +b.data.date - +a.data.date);
}
export const storyUrl = (s: Story) => `/stories/${s.id}/`;

export async function storiesAt(spotIds: string[]): Promise<Story[]> {
  return (await getStories()).filter((s) => s.data.locations.some((l) => spotIds.includes(l.id)));
}

export async function relatedStories(story: Story, limit = 3): Promise<Story[]> {
  const others = (await getStories()).filter((s) => s.id !== story.id);
  const score = (s: Story) => s.data.tags.filter((t) => story.data.tags.includes(t)).length;
  return others
    .map((s) => ({ s, n: score(s) }))
    .sort((a, b) => b.n - a.n || +b.s.data.date - +a.s.data.date)
    .slice(0, limit)
    .map((x) => x.s);
}

// --- Blog ----------------------------------------------------------------------

export async function getPosts(): Promise<Post[]> {
  return (await getCollection('blog')).filter(visible).sort((a, b) => +b.data.date - +a.data.date);
}
export const postUrl = (p: Post) => `/blog/${p.id}/`;

/** URL of a published post, or null — for hand-placed links to articles that may not exist yet. */
export async function postLink(slug: string): Promise<string | null> {
  return (await getPosts()).some((p) => p.id === slug) ? `/blog/${slug}/` : null;
}

export async function postsMentioning(spotId: string): Promise<Post[]> {
  return (await getPosts()).filter((p) => p.data.mentioned_locations.some((l) => l.id === spotId));
}

export async function relatedPosts(post: Post, limit = 3): Promise<Post[]> {
  const others = (await getPosts()).filter((p) => p.id !== post.id);
  const mine = post.data.mentioned_locations.map((l) => l.id);
  const score = (p: Post) =>
    (p.data.category === post.data.category ? 1 : 0) + p.data.mentioned_locations.filter((l) => mine.includes(l.id)).length;
  return others.sort((a, b) => score(b) - score(a) || +b.data.date - +a.data.date).slice(0, limit);
}

// --- Text ----------------------------------------------------------------------

/** Plain text with blank lines -> paragraphs. */
export const paragraphs = (text = '') =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

export const monthYear = (d: Date) => d.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
export const fullDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export const LABELS = {
  crowd: { low: 'Low', medium: 'Medium', high: 'High' },
  privacy: { private: 'Private', semi: 'Semi-private', busy: 'Busy' },
  spotType: { bridge: 'Bridge', water: 'Waterfront', garden: 'Garden', rooftop: 'Rooftop', street: 'Street', venue: 'Venue' },
  package: {
    'secret-30': 'Secret proposal, 30 min',
    'secret-60': 'Secret proposal, 1 hour',
    'secret-90': 'Secret proposal, 1.5 hours',
    setup: 'Proposal with setup',
    'not-sure': 'Not sure yet',
  },
  season: { spring: 'Spring', summer: 'Summer', fall: 'Fall', winter: 'Winter' },
  storyTag: {
    'out-of-town': 'Out of town',
    'last-minute': 'Last minute',
    rain: 'Rain',
    rooftop: 'Rooftop',
    setup: 'Setup',
    family: 'Family',
    'booked-by-relative': 'Booked by a relative',
    winter: 'Winter',
  },
} as const;
