// Helpers for the stories pages (files starting with "_" are not routes).
import { getStories, getSpots, getAreas, spotHref, type Story, type Spot } from '../../lib/content';
import { rich } from '../../lib/data';
import { isHiddenHref } from '../../lib/launch.mjs';
import { isPortrait } from '../../lib/images';
import type { Image } from '../../content/schemas/common';
import page from '../../content/pages/stories.json';

export { page };
export type Filter = (typeof page.filters)[number];

/** Text without [[ ]] markers (meta tags, alt, JSON-LD). */
export const plain = (s: string) => s.replace(/\[\[(.+?)\]\]/g, '$1');

/** rich() + inline links written as [text](/url). A link into a section hidden on the live site stays as text. Use with set:html. */
export const md = (s: string) =>
  rich(s).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t: string, href: string) => isHiddenHref(href) ? t : `<a href="${href}"${href === '#plan' ? ' data-plan' : ''}>${t}</a>`);

/** Stories plus their spot/area lookups. */
export async function loadStories() {
  const [stories, spots, areas] = await Promise.all([getStories(), getSpots(), getAreas()]);
  const spotById = new Map(spots.map((s) => [s.id, s]));
  const areaName = new Map(areas.map((a) => [a.id, a.data.name]));
  const spotOf = (st: Story): Spot | undefined => (st.data.spot ? spotById.get(st.data.spot.id) : undefined);
  /** "Bethesda Terrace, Central Park": spot_label wins, else spot name + area name. */
  const placeOf = (st: Story) => {
    if (st.data.spot_label) return st.data.spot_label;
    const sp = spotOf(st);
    if (!sp) return undefined;
    const area = areaName.get(sp.data.area.id);
    return area ? `${sp.data.name}, ${area}` : sp.data.name;
  };
  /** A story matches a filter by tag, its spot id or its spot's area. */
  const matches = (st: Story, f: Filter) => {
    const sp = spotOf(st);
    return st.data.tags.includes(f.id) || sp?.id === f.id || sp?.data.area.id === f.id;
  };
  const filters = page.filters.map((f) => ({ ...f, stories: stories.filter((s) => matches(s, f)) }));
  // Filter pages and story pages share /stories/<x>/: keep the slugs apart.
  const clash = filters.find((f) => stories.some((s) => s.id === f.id));
  if (clash) throw new Error(`stories: filter "${clash.id}" has the same slug as a story file. Rename one of them.`);
  return { stories, spotOf, placeOf, filters, spotHref };
}

/** "All photos" rows (docs/article-photo-rules.md): no single frames, one orientation per row,
 *  verticals 3 per row, horizontals 2 per row (one row of 3 when the count is odd).
 *  Rows keep shooting order (sorted by their first photo). */
export function galleryRows(photos: Image[]): Image[][] {
  const idx = photos.map((p, i) => ({ p, i }));
  const chunk = (list: typeof idx, per: 2 | 3) => {
    const n = list.length;
    if (n < 2) {
      if (n === 1) console.warn(`[gallery] single ${per === 3 ? 'vertical' : 'horizontal'} frame left out: ${list[0].p.src}`);
      return [];
    }
    let sizes: number[];
    if (per === 3) {
      const r = n % 3;
      const threes = r === 1 ? (n - 4) / 3 : Math.floor(n / 3);
      sizes = [...Array(threes).fill(3), ...(r === 1 ? [2, 2] : r === 2 ? [2] : [])];
    } else {
      sizes = n % 2 ? [...Array((n - 3) / 2).fill(2), 3] : Array(n / 2).fill(2);
    }
    const rows: (typeof idx)[] = [];
    let at = 0;
    for (const s of sizes) rows.push(list.slice(at, (at += s)));
    return rows;
  };
  const rows = [
    ...chunk(idx.filter((x) => isPortrait(x.p.src)), 3),
    ...chunk(idx.filter((x) => !isPortrait(x.p.src)), 2),
  ];
  return rows.sort((a, b) => a[0].i - b[0].i).map((r) => r.map((x) => x.p));
}
