# SEO and AI visibility: growth points — 2026-12-04

Sorted by value for effort: the easiest things with the biggest result first.
Data: Search Console 2025-08 → 2026-12 (raw export `private/analytics/research/gsc-16m.json`, Mac mini), GA4 2026-01-01 → 2026-12-03, the new site build, a competitor scan (web search; no live Google SERP access, so local pack / PAA not verified).

## Where we stand
- **Google search brings little.** 168 clicks in 16 months, 40,087 impressions, average position 28. Almost everything goes to the home page; articles sit at positions 40–70.
- **The main query is far away.** "proposal photographer nyc" 2,109 impressions, position 59; "nyc proposal photographer" position 45. Close to the top: "surprise proposal photographer" (2,586 impr., pos. 17), "proposal photography" (2,761, pos. 11), "surprise engagement photographer" (1,147, pos. 19).
- **ChatGPT already brings almost as many visits as Google.** 2026: Google 153 sessions, ChatGPT 138 (growing, ~20/month since July), almost all to the home page. Instagram ~190, Facebook ~90.
- **Search impressions are growing:** ~1,000/month a year ago → ~4,000/month now.
- **Part of the traffic is bots** (Lanzhou, Singapore, Ashburn, Boardman — data centers); desktop impressions (30k) look inflated by rank trackers. Real New York visits ~170/year in GA.
- **GA4 does not count inquiries** (key events are first_visit / scroll / outbound clicks).
- **Competitors** (Vlad Leto / Proposal007, Mashalou, Jonathan Heisler, Paparazzi Proposals, Leyre): 114–500+ Google reviews (from their own sites, not verified on Google) vs our 35; most publish prices; Heisler and Paparazzi win spot queries with a page per spot; The Knot, Flytographer, Airbnb, Peerspace win "planner", "cost" and "places to propose".

## Growth points, by priority

| # | What | Why (data) | Effort | Impact | Who |
|---|---|---|---|---|---|
| 1 | **Bing Webmaster Tools**: add the site (import from Search Console), submit the sitemap | ChatGPT search uses Bing's index; ChatGPT is already our #2 search source. 10 minutes | 10 min | High | Owner + Claude (guide) |
| 2 | **Google reviews**: ask past clients for a review (249 shoots in the content DB), a short link + a template message; ask every new client after the gallery | 35 reviews vs 114–500+ at competitors; reviews decide the map pack for "proposal photographer nyc" (our organic pos. 59) and are cited by AI | Low, ongoing | High | Owner |
| 3 | **Google Business Profile**: categories (Photographer + Wedding/Event planner), services with prices, 20+ real photos, weekly posts, Q&A from our FAQ | Same queries, map pack; free | 1–2 h, then 10 min/week | High | Owner (Claude drafts texts) |
| 4 | **Titles on the new site** for queries already near the top: home ≤60 chars with "Surprise Proposal Photographer NYC" (now 86 chars, cut off); `/pricing/` → "Proposal Photography Packages & Prices in NYC" (now "Pricing · proposal.photo"; "proposal photography packages" 444 impr. pos. 19, "proposal packages nyc" 369 + 246) | Cheap, works from launch day | 30 min | Medium–high | Claude |
| 5 | **AI visibility pack**: `llms.txt`, a short "facts" block on home/about (who, where, prices, how it works, years, number of proposals), the same facts on GBP, Instagram bio and directories | ChatGPT answers from consistent facts across sources; already our #2 channel | 1–2 h | Medium–high | Claude (+ owner facts) |
| 6 | **Launch the new site right** (TODO phase 6 must-dos: GA4 + `generate_lead` as the only key event, redirects, home queries, timing in January) | 2× more text on home, schema, faster; without the GA4 tag we lose all stats | Planned | High | Claude + owner |
| 7 | **"Proposal planner NYC" page** (or a strong section + article #1 in blog-ideas) | ~1,700 impressions for planner queries at pos. ~53; no page for it; competitors win with "photographer + planner" | Half a day | Medium–high | Claude + owner review |
| 8 | **Directory profiles**: The Knot vendor profile, Yelp, Airbnb Services (tourists), consider Flytographer; outreach to The Knot / Peerspace / Joy "NYC proposal planners" lists | They hold page 1 for "planner", "cost" and "places to propose"; AI tools cite them | 2–4 h + outreach | Medium–high | Owner (Claude drafts) |
| 9 | **Spot pages** (Central Park spots, DUMBO / Brooklyn Bridge Park, Top of the Rock, Edge, Vessel, High Line…): timing, crowds, permits, rain plan, real photos | Heisler / Paparazzi win spot queries this way; our "surprise proposal photography brooklyn" 433 impr. pos. 13 | 2–3 h per page | High, long-term | Claude + owner photos |
| 10 | **Cost article** "How much does a proposal photographer cost in NYC" with our real prices + FAQ | Cost queries go to The Knot/Thumbtack and AI overviews; buyers' intent | Half a day | Medium | Claude |
| 11 | **Real proposal stories** (one per shoot, tagged by spot) from the content DB, consented ones only | Heisler's model: hundreds of story pages win long-tail and image search | Ongoing | High, slow | Owner consent + Claude |
| 12 | **Blog topics** from [blog-ideas.md](blog-ideas.md) (winter proposal before mid-December, Central Park, Brooklyn, out-of-town planning) | Each has 150–1,950 impressions already | Half a day each | Medium | Claude |
| 13 | **Analytics hygiene**: GA4 data filter / segment for bot cities; Instagram bio link with UTM | Clean numbers for decisions | 30 min | Low (enabler) | Owner + Claude |

Notes
- No Review/AggregateRating markup on our own business pages: Google treats it as self-serving (see [seo-schema-audit.md](seo-schema-audit.md)). Showing reviews on the page is fine.
- Mobile ranks worse than desktop (36.9 vs 25.4 average position); keep mobile speed and layout a launch check.
- `http://proposal.photo/` still shows in Search Console; the launch must redirect http → https and www → bare domain (TODO phase 6).
