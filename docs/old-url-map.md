# Old site → new site URL map

> **Done 2026-12-03 (site v0):** all old articles moved to `/blog/{same-slug}/` with 301s in `public/_redirects` (SITE-V0 §6 overrides the short slugs below). Only `central-park-marriage-proposal-in-fall-and-winter-2` drops the `-2`. The two cherry-blossom URLs are different articles (cherry blossoms / staged vs. surprise), so both kept their own slug. `/portfolio/` stays `/portfolio/`; `/review*` → `/portfolio/`. `/services/professional-photographer-in-new-york-new-jersey-connecticut/` → `/` (owner 2026-12-03: 0 clicks, 8 impressions in 16 months in Search Console). 2026-12-05: the two Cyrillic pages (URL-encoded) and `/services/is-new-york-city-good-for-a-wedding-proposal/` (old 301) added; check the Cyrillic ones with curl after launch. The table below is the earlier draft plan, kept for history.

Source: Ahrefs "Top pages" for proposal.photo, 2026-12-02 (38 pages; 37 read from screenshots).
Goal: move to the new structure without losing rankings. Every old URL gets a 301 to the closest new page.
These lines go into `public/_redirects` once the target pages exist (a redirect to a missing page = 404).

Key facts
- Only the home page has external backlinks (727; owner 2026-12-04: most are likely spam, so the home page's rankings come from its content and age, not these links). Keep `/` as is. Every other page has 0 external backlinks, so moving them is low risk.
- Most articles live under `/services/` — wrong section. They move to `/blog/{short-slug}/`.
- Before dropping a page, check Google Search Console (clicks for the last 12 months). A page with traffic gets a real article on the new site, not just a redirect to a hub.

## A. Keep the same URL

| Old URL | New page | Notes |
|---|---|---|
| `/` | Home | 727 external backlinks. Must stay at `/`. |
| `/blog/` | Blog hub | Same URL. |

## B. Core pages → new pages (do first)

| Old URL | Internal links | New URL |
|---|---|---|
| `/packages-2/` | 23 | `/pricing/` |
| `/packages/` (already 301) | 0 | `/pricing/` |
| `/portfolio/` | 22 | `/stories/` |
| `/contact/` | 22 | `/about/` (page not built yet; until then `/`) |
| `/services/` | 0 | `/blog/` |
| `/blog/page/2/`, `/blog/page/3/`, `/blog/page/4/` | 1 each | `/blog/` |

## C. Articles under /services/ → /blog/ (move the text, then 301)

| Old URL (`/services/…/`) | Internal links | Published | New URL | Notes |
|---|---|---|---|---|
| `unique-proposal-ideas-in-new-york` | 10 | 2026-05-04 | `/blog/unique-proposal-ideas-nyc/` | |
| `central-park-marriage-proposal-in-fall-and-winter-2` | 10 | 2025-11-03 | `/blog/central-park-proposal-fall-winter/` | `-2` slug, check for a duplicate |
| `how-to-find-a-proposal-photographer-criteria-for-the-right-choice` | 8 | 2024-05-21 | `/blog/how-to-find-a-proposal-photographer/` | |
| `marriage-proposal-on-the-beach` | 8 | 2024-07-02 | `/blog/beach-proposal/` | |
| `what-is-a-marriage-proposal` | 7 | 2026-01-29 | `/blog/what-is-a-marriage-proposal/` | |
| `planning-a-proposal-in-a-public-place-read` | 7 | 2024-07-18 | `/blog/proposing-in-a-public-place/` | |
| `best-places-to-propose-in-nyc-during-christmas-2026` | 7 | 2026-11-05 | `/blog/christmas-proposal-spots-nyc/` | Wrong title (copy of "Public place"); merge with `christmas-lights-proposals` |
| `is-new-york-city-good-for-a-marriage-proposal` | 6 | 2025-11-02 | `/blog/is-nyc-good-for-a-proposal/` | |
| `is-new-york-city-good-for-a-wedding-proposal` (already 301) | 0 | — | `/blog/is-nyc-good-for-a-proposal/` | |
| `7-most-dangerous-mistakes-to-avoid` | 6 | 2024-07-18 | `/blog/proposal-mistakes-to-avoid/` | Wrong title (copy of "Public place") |
| `how-to-plan-the-perfect-secret-proposal-photoshoot` | 5 | 2024-05-29 | `/blog/how-to-plan-a-secret-proposal-nyc/` | Same topic as the new post; merge into it |
| `planning-engagement-proposal-photoshoot-in-nyc` | 5 | 2024-01-08 | `/blog/proposal-scenario-ideas/` | Title "Proposal Scenario" |
| `new-york-city-of-dreams-the-most-beautiful-places-to-propose` | 4 | 2024-01-09 | `/blog/most-romantic-places-to-propose-nyc/` | |
| `cherry-blossom-season-in-new-york-city-romantic-scenery-setting-for-a-perfect-proposal-2` | 4 | 2024-03-27 | `/blog/cherry-blossom-proposal-nyc/` | |
| `cherry-blossom-season-in-new-york-city-romantic-scenery-setting-for-a-perfect-proposal` | 4 | 2024-02-09 | `/blog/staged-vs-surprise-proposal/` | Title is "Staged vs. Surprise" — check the text |
| `professional-photographer-in-new-york-new-jersey-connecticut` | 3 | 2024-01-13 | `/locations/` | Service intent, not an article |
| `what-is-proposal-photography` | 2 | 2024-01-08 | `/blog/what-is-proposal-photography/` | |
| `important-words-what-to-say-when-making-a-marriage-proposal` | 1 | 2024-02-06 | `/blog/what-to-say-when-proposing/` | |

## D. Sacrifice (thin pages, 0 links) → 301 to a hub

| Old URL | New URL |
|---|---|
| `/review/`, `/review2/`, `/review-2/` … `/review-7/` (8 pages) | `/stories/` |
| `/классная-фотосессия-2/`, `/классная-фотосессия-3/` (Cyrillic slugs) | `/stories/` |

## Missing
- 1 of the 38 pages was not visible in the screenshots. Export the full list from Ahrefs (CSV) and add it here.
