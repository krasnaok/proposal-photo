# Launch pages: site v0

Owner's spec 2026-12-03: [design/v0/SITE-V0.md](../design/v0/SITE-V0.md) (replaces the v1 list of 2026-12-02).
v0 is the minimal working site we grow from. Every other page stays hidden on live.
"Draft" below means an entry marked `draft: true`: it shows on the draft site only, never on live.

Draft site: https://draft-proposal-photo.krasnaok.workers.dev

## v0 — visible on launch
| Page | URL | Status now |
|---|---|---|
| Home | `/` | built to the V0Home mockup, placeholders to replace |
| Portfolio | `/portfolio/` (one page: 18 photos, then "Show more") | built 2026-12-03; 62 photos from the old site's portfolio gallery (`src/content/portfolio.json`, photo only — add month, names, place when known) |
| Pricing | `/pricing/` | built, placeholders to replace; photo-only packages (the setup tab is hidden in v0) |
| About | `/about/` (+ `/contact/` → `/about/#contact`) | built, placeholders to replace (photos, bio, photographers) |
| Blog index | `/blog/`, `/blog/page/N/` | built, no category chips |
| Blog posts | `/blog/{slug}/` | 18 old-site articles moved 2026-12-03 (same slugs, own cover photos; the old galleries are placed through the text, 2026-12-03); the 23 demo posts were deleted 2026-12-03 |
| Privacy / Terms | `/privacy/`, `/terms/` | built |
| Thanks | `/thanks/` | built |
| 404 | any unknown URL | built |
| Stories | `/stories/…` (5 stories with `draft: false`; the rest stay on the draft site) | built |

## Hidden on live, for later
| Page | URL |
|---|---|
| Locations, areas, spots | `/locations/…` |
| Setups | `/setups/` |
| Blog author | `/blog/authors/…` (author names link to `/about/` in v0) |

## How it works
- v0 pages never link to the hidden sections: area tiles, idea cards and "from afar / for someone else" cards on home open the quiz (area or idea prefilled in "Your idea"); story links go to `/stories/` or `/portfolio/`.
- Safety net: sections in `V2_SECTIONS` (`src/lib/launch.mjs`) are removed from the live build and the sitemap, and any leftover link to them becomes plain text.
- See the live page set locally: `HIDE_V2=1 npm run build`, then `node scripts/check-links.mjs` (must say "All internal links OK").
- To open a section later: remove it from `V2_SECTIONS` and put the links back per the approved mockups.

## Not done yet (needed for v0 launch)
- [x] Move the old `/services/` articles to `/blog/{same-slug}/` and add their 301s (2026-12-03).
- [x] `/services/professional-photographer-in-new-york-new-jersey-connecticut/` → home (2026-12-03).
- [ ] Portfolio: add month, couple and place to the photos (from the shoots database, status `pub`).
- [x] Demo posts deleted (2026-12-03).
- [ ] Owner reviews the old article texts (moved as published on the old site).
