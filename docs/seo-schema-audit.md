# Structured data audit — 2026-12-03

Scope: JSON-LD on all 50 pages of the draft build (`npm run build`, `dist/`), checked against Google Search Central docs (read 2026-12-03). Code: `src/lib/schema.ts`, `src/layouts/BaseLayout.astro`, page files in `src/pages/`.

## Google rules that matter here (as of 2026-12)
- Markup must describe what is visible on the page; no fake or misleading data. Violations → manual action (loss of rich results).
- **FAQPage**: rich results removed from Google Search on 2026-05-07, docs removed 2026-06. Markup is harmless and still read by other engines and AI tools, but it gives no snippet in Google.
- **Reviews / AggregateRating**: a business's own reviews (including an embedded Google widget) on its own LocalBusiness/Organization pages are "self-serving" and not eligible for stars. Do not add rating markup to the business.
- **AI features (AI Overviews / AI Mode)**: no special markup needed; the page must be indexed and snippet-eligible. Google Search ignores `llms.txt`, but says keeping one for other services is fine.
- **Site name**: `WebSite` with `name`, `url`, optional `alternateName`, on the home page.
- **Image metadata** (license/credit): `contentUrl` + one of `creator`, `creditText`, `copyrightNotice`, `license`. Shows "Licensable" / credit in Google Images. Relevant for a photo business.
- **Organization**: recommended `logo` (≥112×112, crawlable), `description`, `sameAs`, `address`, `telephone`, `email`.
- **LocalBusiness**: required `name`, `address`; recommended `geo`, `openingHoursSpecification`, `telephone`, `url`, `priceRange`, `image`.
- **Article**: recommended `headline`, `image` (16:9, 4:3, 1:1), `datePublished`, `dateModified`, `author` (Person, name only + url).
- **BreadcrumbList**: at least 2 items; `item` optional on the last one.

## What is on the site now
| Page type | Types |
|---|---|
| All pages | WebSite, Organization+LocalBusiness (full on home and about, short node elsewhere), BreadcrumbList (except home, thanks) |
| Home | + FAQPage |
| Blog post | + Article (author Eugene) |
| Story | + Article (no author) |
| Spot page | + TouristAttraction+Park (geo, map), FAQPage |
| Pricing, Setups | + FAQPage |
| About | + AboutPage, 4× Person |
| Author page | + ProfilePage, Person |

The base is good: one `@graph`, stable `@id`s, the business is linked from all nodes, no self-serving ratings, valid JSON on every page.

## Findings (most important first)
Fixed 2026-12-03: #1, #2 (#6 job title too; Eugene's portrait still missing), #3, #4 (credit only, no license/acquireLicensePage: we don't sell photo licenses; /images/draft/ samples get no credit), #5.


| # | Issue | Where | Severity | Fix |
|---|---|---|---|---|
| 1 | Eugene has 3 different Person `@id`s: `/about/#person` (article author), `/about/#eugene#person` (about, double `#`), `/blog/authors/eugene/#person` (author page). Google and AI tools see three people, not one author with a profile. | `schema.ts` `personSchema`, `blog/[slug].astro`, `about.astro` | High | One id for Eugene: `/blog/authors/eugene/#person`; article `author` and about page point to it |
| 2 | Business node lacks `logo`, `image`, `description`, `priceRange`, `geo`, `openingHoursSpecification`, `hasMap`; `sameAs` is empty (socials not filled). Google Business Profile link is not in `sameAs`. | `businessSchema` | High | Add the fields from `settings.json`; add Google Maps profile + socials to `sameAs` when known (TODO-DATA) |
| 3 | No markup for services and prices on `/pricing/` (packages are visible on the page). AI tools answer "how much does a proposal photographer cost in NYC" from this kind of data. | `pricing.astro` | Medium | `Service` (`serviceType: Proposal photography`, `provider` → business, `areaServed`) with `offers` / `OfferCatalog` per package, only with real prices |
| 4 | No image credit/license markup on photos, the main asset of the site. | stories, portfolio, blog | Medium | `ImageObject` for hero/key photos: `contentUrl`, `creator` (business or photographer), `creditText`, `copyrightNotice`, `license` (terms page), `acquireLicensePage` (contact) |
| 5 | Placeholders in the markup: 3× Person "Photographer name" on /about/, FAQ answers "Answer after checking NYC Parks rules…" on Bow Bridge. The production gate checks `.ph` in HTML, not the JSON-LD text. | `about.astro`, `spots/bow-bridge.md`, `indexing.mjs` | Medium | Extend the gate to fail on `[[`, "Photographer name", "Answer:" in JSON-LD |
| 6 | Author `jobTitle: "photographer since 2009"` — not a job title; Eugene has no `image` (portrait) and no `sameAs`. | author page data | Low | `jobTitle: "Proposal photographer, founder"`, add portrait and socials |
| 7 | Blog posts use `Article`; `BlogPosting` is more specific. Image only in one ratio. | `articleSchema` | Low | `@type: BlogPosting` for /blog/; optional 16:9 / 4:3 / 1:1 crops |
| 8 | Stories have no `author` (photographer) and use `/images/draft/` photos. | `stories/[slug].astro` | Low | Add photographer as author when the `photographer` field exists (Backlog: photographer pages) |
| 9 | `WebSite` has no `alternateName` (e.g. "Proposal Photo"); it is output on every page, Google needs it only on home. | `websiteSchema` | Low | Add `alternateName`; fine to keep on all pages |
| 10 | Dates are midnight UTC (`2024-01-31T00:00:00.000Z`) — that is the evening of the 30th in New York. `dateModified` always equals `datePublished`. | `articleSchema` | Low | Output date-only or with `-05:00`; real `updated` field when an article is refreshed |
| 11 | FAQPage gives no Google rich result since 2026-05. | home, pricing, setups, spots | Info | Keep (visible Q&A, helps AI answers); don't expect snippets |
| 12 | Listing pages (blog, stories, locations, portfolio) have only breadcrumbs. | listings | Info | Optional `CollectionPage` + `ItemList`; no rich result in Google |

## Not checked yet
- Rich Results Test / Schema Markup Validator on the live URL (the draft is `noindex`, so test after launch or paste the HTML). Phase 4 in TODO.
- Real content: most stories and some photos are still draft samples.
