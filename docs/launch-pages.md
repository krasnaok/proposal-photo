# Launch pages: site v0

Owner's spec 2026-12-03: [design/v0/SITE-V0.md](../design/v0/SITE-V0.md) (replaces the v1 list of 2026-12-02).
v0 is the minimal working site we grow from. Every other page stays hidden on live.
"Draft" below means an entry marked `draft: true`: it shows on the draft site only, never on live.

Draft site: https://draft-proposal-photo.krasnaok.workers.dev

## v0 — visible on launch
| Page | URL | Status now |
|---|---|---|
| Home | `/` | built to the V0Home mockup, placeholders to replace |
| Portfolio | `/portfolio/`, `/portfolio/page/N/` | built 2026-12-03 with 11 sample cards (`src/content/portfolio.json`); real list comes from the shoots database (status `pub`) |
| Pricing | `/pricing/` | built, placeholders to replace |
| About | `/about/` (+ `/contact/` → `/about/#contact`) | built, placeholders to replace (photos, bio, photographers) |
| Blog index | `/blog/`, `/blog/page/N/` | built, no category chips |
| Blog posts | `/blog/{slug}/` | 23 demo posts (22 `draft: true`); the 19 old-site articles are not moved yet |
| Privacy / Terms | `/privacy/`, `/terms/` | built |
| Thanks | `/thanks/` | built |
| 404 | any unknown URL | built |

## Hidden on live, for later
| Page | URL |
|---|---|
| Locations, areas, spots | `/locations/…` |
| Setups | `/setups/` |
| Stories | `/stories/…` (then `/portfolio/` gets a 301 to `/stories/`) |
| Blog author | `/blog/authors/…` (author names link to `/about/` in v0) |

## How it works
- v0 pages never link to the hidden sections: area tiles, idea cards and "from afar / for someone else" cards on home open the quiz (area or idea prefilled in "Your idea"); story links go to `/portfolio/`.
- Safety net: sections in `V2_SECTIONS` (`src/lib/launch.mjs`) are removed from the live build and the sitemap, and any leftover link to them becomes plain text.
- See the live page set locally: `HIDE_V2=1 npm run build`, then `node scripts/check-links.mjs` (must say "All internal links OK").
- To open a section later: remove it from `V2_SECTIONS` and put the links back per the approved mockups.

## Not done yet (needed for v0 launch)
- [ ] Move the 19 old `/services/` articles to `/blog/{same-slug}/` and add their 301s (SITE-V0 §6, map in [old-url-map.md](old-url-map.md)).
- [ ] Owner: where `/services/professional-photographer-in-new-york-new-jersey-connecticut/` goes (home or `/about/`).
- [ ] Real portfolio list from the shoots database (status `pub`).
- [ ] Decide which demo posts stay (most are `draft: true`).
