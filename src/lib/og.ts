// Share images (Open Graph): one 1200×630 JPG per page, made at build time by src/pages/og/[...card].ts.
// Brand template (owner 2026-12-19): logo on top, brass eyebrow, serif title, brass rule, short line,
// all centered, so WhatsApp's square crop of the middle still shows the text.
// Variants keep the same frame but differ: home (photo + pine glow), pricing (solid pine + brass frame),
// blog (light + two side photos), photo (any page with its own cover: spots, areas, stories, posts).
import { getAreas, getSpots, getStories, getPosts, spotUrl, storyUrl, postUrl, areaUrl } from './content';
import { isHiddenHref } from './launch.mjs';
import { createHash } from 'node:crypto';
import home from '../content/pages/home.json';
import blog from '../content/pages/blog.json';

export type OgCard = {
  variant: 'home' | 'pricing' | 'blog' | 'photo';
  eyebrow: string;
  title: string;
  sub?: string;
  photo?: string;
  photos?: [string, string];
  alt: string;
};

/** Page path → file under /og/: "/" → "home", "/locations/central-park/" → "locations/central-park". */
export const ogKey = (path: string) => path.replace(/^\/|\/$/g, '') || 'home';
export const ogPath = (path: string) => `/og/${ogKey(path)}.jpg`;

/** Bump when the card design changes: messengers cache a preview image by its URL, so a new
 *  ?v= makes them fetch it again. The card's own content is in the hash too (new cover → new URL). */
export const OG_VERSION = 3;
export const ogVersion = (card?: OgCard) => createHash('sha1').update(`${OG_VERSION}:${JSON.stringify(card ?? null)}`).digest('hex').slice(0, 8);

let cache: Promise<Map<string, OgCard>> | undefined;

export function ogCards() {
  return (cache ??= build());
}

async function build() {
  const m = new Map<string, OgCard>();
  const add = (path: string, card: OgCard) => { if (!isHiddenHref(path)) m.set(path, card); };

  add('/', {
    variant: 'home', eyebrow: 'New York', title: 'Secret proposal photographer',
    sub: home.hero.lead, photo: home.hero.image_main.src, alt: 'proposal.photo: secret proposal photographer in New York',
  });
  add('/pricing/', {
    variant: 'pricing', eyebrow: 'Pricing', title: 'Proposal photography prices',
    sub: 'Every package includes planning help and a secret photographer. No hidden fees.', alt: 'Proposal photography prices at proposal.photo',
  });
  add('/blog/', {
    variant: 'blog', eyebrow: 'Guides', title: blog.hero.title, sub: 'Where, when and how to keep it a surprise.',
    photos: ['/images/draft/spring-blossoms-embrace.webp', '/images/draft/couple-night-city-lights.webp'], alt: blog.hero.title,
  });

  const areas = await getAreas();
  const areaName = new Map(areas.map((a) => [a.id, a.data.name]));
  for (const a of areas.filter((a) => a.data.hub)) {
    add(areaUrl(a.id), { variant: 'photo', eyebrow: 'Proposal spots', title: a.data.name, sub: `Where to propose in ${a.data.name}`, photo: a.data.cover.src, alt: `Where to propose in ${a.data.name}` });
  }
  for (const s of (await getSpots()).filter((s) => s.data.page)) {
    add(spotUrl(s), {
      variant: 'photo', eyebrow: areaName.get(s.data.area.id) ?? 'New York', title: s.data.name,
      sub: 'Proposal guide: best time, crowds, rain plan', photo: s.data.cover?.src, alt: `${s.data.name} proposal guide`,
    });
  }
  for (const s of await getStories()) {
    add(storyUrl(s), { variant: 'photo', eyebrow: 'Real proposal story', title: s.data.couple, sub: s.data.title, photo: s.data.cover.src, alt: `${s.data.couple}: ${s.data.title ?? 'proposal story'}` });
  }
  for (const p of await getPosts()) {
    add(postUrl(p), { variant: 'photo', eyebrow: 'Guide', title: p.data.title, photo: p.data.cover.src, alt: p.data.title });
  }
  return m;
}
