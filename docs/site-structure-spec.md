# proposal.photo — Site Structure Spec (for development)

## 0. Build phases (start with Phase 1 only)
**Phase 1 — skeleton (build now):**
- Theme, header/footer, shared components, form block (#book) with email notification
- Unique pages: Home, Pricing, Setups, About, Thank you, Privacy/Terms
- Content collections `location`, `story`, `post` with schemas, tags and URL routing
- Empty templates: Locations hub, Area, Spot, Stories hub, Story, Blog hub, Article (render correctly with 1–2 demo entries)
- Basic SEO: titles/meta fields, breadcrumbs, XML sitemap, schema on templates, noindex rule for unfinished spots
**Phase 2 — content (added gradually as files via Claude):** areas, spots, stories, articles, venue pages.
**Phase 3 — later:** CRM integration, filters refinement, image sitemap tuning.
**Phase 4 — after launch: admin panel.** Add a visual editor on top of the same content files (git-based CMS such as Decap/Tina/Keystatic) so non-technical team members can add locations, stories and posts without Claude. Do not build any admin before launch; keep content files and schemas compatible with this.


Lead-generation site for NYC secret proposal photography + proposal setups.
Stack: not WordPress, no CMS, no admin panel at this stage. Static site generated from content files in the repo (e.g. Astro or Next.js static export). Content is added by editing files (via Claude). Language: English.

Content storage:
- One file per entry: Markdown/MDX with frontmatter (fields listed in section 2).
  /content/locations/{area}/index.md            → area
  /content/locations/{area}/{spot}.md           → spot
  /content/stories/{slug}.md
  /content/blog/{slug}.md
  /content/settings.json                        → prices, counter, reviews, global FAQ, contacts
  /public/images/{type}/{slug}/...              → photos
- Frontmatter is validated by a schema (e.g. Zod / content collections): build fails on missing required fields.
- Adding content = add a file + images → rebuild → page, hub listings, related links, sitemap update automatically.
Goal: every page drives to ONE action — the inquiry form ("Plan my proposal").

---

## 1. Sitemap

```
/                                   Home (unique)
/pricing/                           Pricing (unique) — tabs: ?tab=secret | ?tab=setup
/setups/                            Setups (unique)
/about/                             About (unique)
/thank-you/                         After form submit (unique, noindex)
/privacy/  /terms/                  Plain text template

/locations/                         Locations hub (template)
/locations/{area}/                  Area page (template)          e.g. /locations/central-park/
/locations/{area}/{spot}/           Spot page (template)          e.g. /locations/central-park/bow-bridge/

/stories/                           Stories hub (template)
/stories/{slug}/                    Story page (template)         e.g. /stories/alex-and-maria/

/blog/                              Blog hub (template)
/blog/category/{cat}/               Category archive (same template as hub)
/blog/{slug}/                       Article (template)
```

Header menu: Locations · Stories · Setups · Pricing · Blog · [Plan my proposal] (button → #book)
Footer: hubs, top 5 areas, Pricing, Setups, About, contacts, socials, privacy/terms. NO individual spot links.

No separate /book/, /faq/, /how-it-works/ pages. "How it works", FAQ and the form are blocks.

---

## 2. Content model

### Content type `location` (hierarchical, listing at /locations/)
- Parent = area. Area = `location` post with no parent, template "Area".
- Spot = `location` post with parent area, template "Spot".
- Routing: URL = /locations/{area}/{spot}/.

Spot fields:
- `hero_image`, `gallery` (8–12 images)
- `short_answer` (2–3 sentences, plain text — shown at top, used for featured snippets)
- Quick facts: `best_time`, `crowd_level` (low/medium/high), `light_by_season`, `permit_note`, `rain_backup` (relationship → location), `setup_allowed` (bool), `address`, `google_maps_url`
- `honest_truth` (text, optional)
- `cover_stories` (repeater: 2–3 "how to get your partner here" ideas)
- `faq` (repeater q/a, 4–5) → FAQPage schema
- `nearby_spots` (relationship → location, 2–4, manual)
- `venue_rules` (wysiwyg, optional — for Edge, Top of the Rock, Rink etc.)

Spot tags (taxonomies): `spot_type` (bridge, water, garden, rooftop, street, venue), `privacy` (private, semi, busy), `season` (spring, summer, fall, winter), flag `covered_option`.

Area fields: `hero_image`, `intro`, `faq` (3–4). Area page auto-lists child spots.

### Content type `story` (listing at /stories/)
Fields:
- `hero_image`, `gallery`, `video_url` (optional)
- `locations` (relationship → location spot, 1+)
- `season`, `package` (select)
- Sections: `about_couple`, `the_worry`, `the_plan`, `the_moment`, `after` (wysiwyg each)
- `client_quote`
Tag group `story_tag`: out-of-town, last-minute, rain, rooftop, setup, family, booked-by-relative, winter.

### Content type `post` (blog)
Categories: `planning`, `location-guides`.
Field `mentioned_locations` (relationship → location) → renders spot cards in article and reverse link on spot page.
Field `faq` (repeater) → FAQPage schema.

### Global settings (/content/settings.json)
- Prices (single source, used on Home, Pricing, Setups, emails):
  `price_secret_30`, `price_secret_60`, `price_secret_90`,
  `price_setup_simple`, `price_setup_signature`, `price_setup_rooftop`,
  add-ons: `price_video_hr`, `price_musician`, `price_flowers`, `price_extra_hr`
- `proposals_count` (counter shown on Home)
- Reviews (repeater: name, location, text) — used on Home/About
- Global FAQ (repeater, 6–8) — Home
- Contact: phone, email, WhatsApp, Instagram

---

## 3. Templates (block order)

### Home
1. Hero: headline (offer), subline, counter "{proposals_count}+ proposals in NYC", CTA → #book, photo
2. 2–3 short reviews (name + location)
3. How it works: 3 steps (Connect → We plan → You just show up)
4. How we stay hidden: 4–5 points (arrive early, long lens, look like tourists, signal, we contact only you)
5. Top locations: 6 spot cards + link /locations/
6. Stories: 3–4 cards + link /stories/
7. Pricing block (2 cards: Secret Proposal from $X / Proposal with Setup from $Y) → /pricing/?tab=…
8. "Visiting NYC?" strip → blog article planning-from-out-of-town
9. Team: Eugene + second photographer
10. FAQ (global, 6–8, each answer 1–2 lines + "Read more" link)
11. Form #book
12. SEO text "Why hire a proposal photographer" (collapsed)

### Spot
Breadcrumbs → Hero (H1 "Proposing at {Spot}", 1 line, best image, CTA) → Short answer → Quick facts (badge Setup available / Photo only) → Honest truth callout → Cover stories → Gallery → Stories here (auto: stories where locations contains this) → FAQ → Nearby + similar (nearby_spots + same spot_type) → Articles mentioning this spot (auto, reverse of mentioned_locations) → Form (location prefilled).

### Area
Breadcrumbs → Hero → Intro → Comparison table of child spots (spot / privacy / best time / view / setup) → Spot cards grid → 2–3 stories from this area → Area FAQ → Form.

### Locations hub
Hero "Not sure where? Start here." → Filters (area, spot_type, privacy, setup_allowed, covered_option) → Spots grouped by area (cards: image, name, area, 2 badges) → "Describe your idea, we'll suggest a spot" → Form.

### Story
Breadcrumbs → Hero (main moment image, names) → Sidebar summary (location link, season, time, package, tags) → About the couple → The worry → The plan → The moment (image sequence + video) → After + quote → "This location →" + 3 related stories (same story_tag) → Form ("Planning something similar?").

### Stories hub
Hero → Tag filters → Cards (image, names, location, 1-line teaser) → Form.

### Article
Breadcrumbs → H1 + intro (answer first) → "Key takeaways" (3–5 bullets) → Body (H2 sections; in location-guide posts each spot is H2 + photo + 3 facts + link) → Mentioned spot cards (auto) → FAQ → Author box (Eugene, photo, 1 line) → 3 related posts → Form.

### Setups
Hero ("We build it, you just propose") → 3 setup cards (photo, includes, from price, CTA) → "Where setups are possible" (spots with setup_allowed = true) → How it works (choose → setup 1h before → shoot → cleanup) → Stories tagged setup → FAQ → Form (decor = yes prefilled).

### Pricing
H1 "Proposal Photography Pricing in NYC" → Tabs Secret Proposal / Proposal with Setup → 3 cards per tab (middle one highlighted "Most chosen") → Add-ons → Notes (Rain: free reschedule; We contact only you) → Payment/deposit/reschedule FAQ → Form (package prefilled from card).

### About
Photo of Eugene working + 1 line → Numbers (years, proposals, locations) → Short story → Team → 3 reviews → Form.

### Thank you (noindex)
"Got it — we'll reply within X hours" → Next steps (reply → call → contract → day plan) → "Before your shoot" checklist + link to blog article → 3 stories + 3 spots → fire conversion event.

---

## 4. Shared components
Spot card, story card, article card, CTA/form block, breadcrumbs, FAQ accordion (with schema), gallery/lightbox, quick-facts list, honest-truth callout, badge (Setup available / Photo only), price card, review card, tag filter.

---

## 5. Form (#book) — reusable block on every page
Step 1: name*, email*, phone*, preferred contact (email/SMS/WhatsApp), proposal date (or "not sure"), location (prefilled from page if spot/area).
Step 2: from NYC or visiting? · need help choosing a spot? · booking for someone else? · how important is privacy? · package (30 min / 1h / 1.5h / setup / not sure, prefilled from pricing card) · extras (video, decor, musician) · idea (textarea) · how did you find us.
Note above submit: "We only contact you. The surprise stays safe."
Hidden fields: source page URL, UTM.
Submit → /thank-you/.
Delivery for now (NO CRM integration yet):
- No CMS: submit via a serverless function or form service (e.g. Formspree/Resend/Netlify Forms); keep a copy of every submission (service dashboard or log) so nothing is lost.
- Send an email notification with all fields to the business inbox (Cloudflare variable INQUIRY_TO).
- Use clear, stable field keys (first_name, last_name, email, phone, contact_pref, proposal_date, location, visiting, need_location_help, booking_for_other, privacy, package, extras, idea, source, page_url, utm_*) so the form can be mapped to Studio Ninja or another CRM later.
- Do not connect Studio Ninja or any webhook at this stage.

---

## 6. Internal linking rules (automatic where possible)
- Every spot gets ≥3 inbound links: area page, hub, ≥1 nearby spot or article.
- Spot → area (breadcrumb), nearby, similar type, stories here, articles mentioning it.
- Story → its spot(s), 3 stories with same tag.
- Article → mentioned spots, related posts.
- Max click depth 3: Home → Area → Spot.

## 7. SEO requirements
- One H1 per page; title ≤60 chars; meta description ≤160 chars (editable per page).
- Schema: ProfessionalService (Home/About, with NAP matching the Google Business Profile "Proposal.Photo"), FAQPage (pages with FAQ), BreadcrumbList (all), Article + author (posts), Place with geo (spot pages), ImageObject with contentLocation (galleries). No self-serving AggregateRating markup.
- Spot field additions: `lat`, `lng`, `last_updated` (shown on page as "Updated {month year}").
- Author box (Eugene, photo, 1 line, link to /about/) on spots, areas, stories and posts.
- Auto-generated XML sitemap + image sitemap. Clean slugs. Alt text + descriptive file names from fields. Responsive images (srcset), WebP, lazy-load everything except hero.
- Core Web Vitals: hero image preloaded, galleries load 6 images then "show more", no sliders.
- Filters (locations hub, stories hub) work client-side or via parameters that are canonicalized to the hub and noindexed. No indexable filter URL combinations.
- /pricing/?tab=… canonical → /pricing/.
- story_tag archives: noindex unless the tag has ≥5 stories and an intro text.
- Spot pages are noindex (frontmatter `draft: true` or auto-check) until they have: short answer, quick facts, ≥6 own photos, ≥300 words of unique text. No placeholder spot pages in the index.
- Homepage SEO text visible (short, 150–250 words), not hidden in a collapsed block.
- Descriptive internal anchor text ("Bow Bridge proposal guide"), never "click here".
- Story slug pattern: /stories/{names}-{spot}/ e.g. /stories/alex-and-maria-bow-bridge/ (owner 2026-12-14: names first so stories don't compete with the spot page).
- Keep the domain and the Google Business Profile link pointing to the homepage.

### Keyword → page map (one primary intent per URL, no overlap)
| Page | Primary keyword |
|---|---|
| Home | nyc proposal photographer / surprise proposal photographer nyc |
| /locations/ | best places to propose in nyc |
| /locations/central-park/ | central park proposal (best spots + photographer) |
| /locations/{area}/{spot}/ | {spot} proposal |
| /setups/ | proposal setup nyc / proposal packages nyc |
| /pricing/ | proposal photographer nyc cost |
| /locations/rooftops-and-venues/{venue}/ | edge proposal, top of the rock proposal, rockefeller rink proposal, empire state building proposal |
| Blog (planning) | how-to / question queries only |
Area pages own "where to propose in {area}". Do NOT create blog posts that target the same query (e.g. no separate "best proposal spots in central park" post).

## 8. Design constraints
- Photography is the design: large real photos, image sequences for "the moment".
- No generic AI look: no Inter/Roboto/Arial, no purple/blue gradients, no glow, no glassmorphism, no big rounded cards with icon grids, no stock photos.
- Distinctive display serif/editorial font for headings + readable body font.
- No interactive map, no hero video, no logo strip.
- Mobile first.

## 9. Launch content (placeholders OK for build)
- 4–5 areas, 12–15 spots
- 8–12 stories
- 5 venue pages under /locations/rooftops-and-venues/: edge, top-of-the-rock, rockefeller-center-rink, empire-state-building, summit-one-vanderbilt
- 6–8 articles (question intent only): planning-a-nyc-proposal-from-out-of-town, how-we-stay-hidden-during-a-surprise-proposal, rainy-day-proposal-nyc, do-you-need-a-permit-to-propose-in-central-park, how-to-prepare-for-your-proposal-shoot, how-much-does-a-proposal-photographer-cost-nyc, christmas-proposal-nyc, best-time-to-propose-in-nyc-to-avoid-crowds
