// Helpers shared by the /locations/ pages (files starting with "_" are not routes).
import { rich, fill } from '../../lib/data';
import { getAreas, getSpots, type Area, type Spot } from '../../lib/content';
import page from '../../content/pages/locations.json';

export { page };

/** rich() + [label](/link/) → <a>. Use with set:html. */
export const richLinks = (s: string) =>
  rich(s).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => `<a href="${href}">${label}</a>`);

/** "1 spot" / "7 spots" */
export const spotCount = (n: number) => (n === 1 ? page.count_one : fill(page.count_many, { n: String(n) }));

/** All areas / spots (published, sorted by `order`). */
export const allAreas = getAreas;
export const allSpots = getSpots;

/** Spots shown in the lists (listed: true), with their area entries. */
export async function listedSpots() {
  const areas = await allAreas();
  const byId = new Map(areas.map((a) => [a.id, a] as const));
  const spots = (await allSpots()).filter((s) => s.data.listed && byId.has(s.data.area.id));
  return { areas, byId, spots };
}

/** Resolve references to spot entries, skipping missing/hidden ones. */
export const pickSpots = (all: Spot[], refs: { id: string }[]) =>
  refs.map((r) => all.find((s) => s.id === r.id)).filter((s): s is Spot => !!s);

export type { Area, Spot };
