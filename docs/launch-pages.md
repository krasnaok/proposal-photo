# Launch pages: v1 vs. v2

Owner's decision (2026-12-02): launch a first version (v1) with a short list of pages.
Every other page stays hidden on live until v2.
"Draft" below means an entry marked `draft: true`: it shows on the draft site only, never on live.

Draft site: https://draft-proposal-photo.krasnaok.workers.dev

## v1 — visible on launch
| Page | URL | Status now |
|---|---|---|
| Home | `/` | built, placeholders to replace |
| Pricing | `/pricing/` | built, placeholders to replace |
| About | `/about/` (+ `/contact/` → `/about/#contact`) | built 2026-12-02, placeholders to replace (photos, bio, photographers) |
| Privacy | `/privacy/` | built |
| Terms | `/terms/` | built |
| Thanks (after the form) | `/thanks/` | built |
| 404 | any unknown URL | built |
| Blog index | `/blog/`, `/blog/page/N/` | built |
| Blog author | `/blog/authors/eugene/` (+ `/page/N/`) | built |
| Blog posts | `/blog/{slug}/` | 23 posts; only 1 is not draft: `how-to-plan-a-secret-proposal-nyc`. The other 22 are `draft: true` and need review before they go live |

## v2 — hidden on launch, to open later
| Page | URL | Status now |
|---|---|---|
| Locations index | `/locations/` | built; owner: "can stay hidden for now" |
| Areas | `/locations/{area}/` | 10 areas (only `central-park` has a page on the draft now) |
| Spots | `/locations/{area}/{spot}/` | 22 spots (only `bow-bridge` has a page on the draft now) |
| Setups | `/setups/` | built |
| Stories index | `/stories/`, `/stories/page/N/` | built |
| Story filters | `/stories/brooklyn/`, `/central-park/`, `/rooftops/`, `/with-a-setup/` | built |
| Stories | `/stories/{slug}/` | 10 stories; 1 not draft (`daniel-and-maya`), 9 `draft: true` |

## How the hiding works (done 2026-12-02)
- The list of hidden sections is `V2_SECTIONS` in `src/lib/launch.mjs`. Hidden on live (`main`) only; the draft shows everything.
- On live: the sections are deleted from the build output and the sitemap; menu, footer and mobile-menu links to them are dropped;
  "See all" links to them are removed; other links to them (area tiles, story cards, links in articles) become plain text, so the layout stays.
- See the live page set locally: `HIDE_V2=1 npm run build`, then `node scripts/check-links.mjs` (must say "All internal links OK").
- To open a section in v2: remove it from `V2_SECTIONS`.

## Not done yet (needed for v1)
- [x] Hide v2 pages on live (2026-12-02).
- [ ] Decide which blog posts go live in v1 (review the 22 draft posts).
