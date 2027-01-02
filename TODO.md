# Project TODO

Legend: `[x]` done, `[~]` in progress / waiting on the owner, `[ ]` not started.
How the project works, where things are, and why decisions were made: [docs/knowledge-base.md](docs/knowledge-base.md).

## ▶ Now / Next
_Updated 2027-01-01._

**Now**
- **2027-01-01, design and links review:** all 23 points answered, 20 fixed on the draft ([list and status](docs/design-review-2027-01-01.md)). Left: locations (with opening each page, below), home tile photos (owner), Setups (to discuss).
- **2026-12-30, done on draft** (owner): 5 stories open for the launch, the blog block shows real stories. Waiting: photos for Manny & Marla; month and package for Cameron & Brooke and Chris & Sharon.
- **2026-12-29, done on draft** (owner): stories list with equal tiles, home hero with two photos at any width, blog list with horizontal photos, crop frame for main photos in the admin. Cover rule: stories vertical 4:5, blog and locations horizontal 3:2. Checked on all pages at 390, 820 and 1280 px. Next: the mosaic on area pages cuts horizontal covers (Manhattan shows 25% of the Rockefeller Center photo, without the couple): show the owner a variant first; horizontal covers for "7 Most Dangerous Proposal Mistakes" and the second cherry blossom article.
- **2026-12-26, night pass before launch, done on draft:** SEO recheck, buyer walkthrough, design review (phone, tablet, landscape, desktop), motion and forms, security, backups, old site saved to `private/old-site/`. The owner is answering on the launch page; first answers of 2026-12-26 applied (free text spot in the form, video cover, "your partner", Jessica, insurance, 37 reviews). Waiting: partner venues, and the rest of the page. Not tested: Safari on a real iPhone, link previews in real chats, admin upload under the owner's sign-in.
- **Launch checklist: [docs/launch-checklist.md](docs/launch-checklist.md)** (2026-12-25), the one list of what is left before the site goes live. The owner answers on a private page: https://claude.ai/artifact/MuoBFyXomH8qcHyQo934cE (rewritten 2026-12-31 with only what is left, answer ids `l3-…`; since 2027-01-01 it also holds the whole to-do, so keep it after the launch).
- 2026-12-24: pre-launch check of the whole site, 75 points answered by the owner. **Done on draft:** form (keeps answers until sent, phone Back, Enter, date check, 15 s timeout, contacts before the optional questions, contact method and time, no second question about the spot), pricing extras follow the package, Text us / Call on phones, "No deposit" by the main button and prices, one wording for prices, reply time, permits, tickets, payment, lateness and gallery storage, form higher on spot pages, proposal counts on 11 spot pages, Troy & Tamika form. Launch planned for January.
  - **Waiting on the owner (launch blockers):** nothing: Eugene's portrait is in (2026-12-28), the live build passes. No team photo on About (owner 2026-12-27). A lawyer's look at the Terms: owner decides.
  - **2026-12-25, second answer page (33 points) answered; done on draft:** photo viewer with "Plan one like this" in the portfolio, "Send my request" + Privacy line, email typo hint, GA lead event (`generate_lead`, no personal data), rain copy ("we shoot in the rain", free date change only for an unsafe storm), rules for moving, cancelling and adding video, services in Privacy, Eugene's words on About, "How will we find the photographer?", seasonal articles on the home page by month, Ryan & Maddy photo texts, two accessibility fixes.
  - **Owner said no / leave as is:** reviews on spot pages, minute-by-minute plan, shorter Locations page, package names, 300+ counter, hero photo weight, the "credited to the photographer" line.
  - **2026-12-25, third round applied on draft:** six area pages (Manhattan, New Jersey, Queens, The Bronx, Staten Island, Long Island), Ryan & Maddy with the owner's new text (the first published story, `draft: false`), cancellation and deposit rules (50%), no more "2–3 places" (we recommend a spot on request), one hero photo on phones, "Who will photograph us?" on pricing, no "See the spot" on five spots without a page, Privacy without ads.
  - **2026-12-25, fourth round applied on draft:** photo and permit rules on 37 spot pages (official rule + how we work), Citi Field through the stadium's private shoot program, deck pages for cloudy days, Justin & Anastasia with the owner's new text (December, 1 hour; waits for photos, then `draft: false`), Privacy names Telegram and our own CRM for contracts.
  - **Still open with the owner (spot pages):** meeting points at San Remo and the Lake, who pays for beach badges in Asbury Park and Long Branch, the Rockefeller rink, Montauk lighthouse visits, a rowboat at Hernshead.
  - **2026-12-27, both forms simplified on draft** (owner): smaller fields, no contact method or best time, red stars, calendar on click. Home, Privacy, thank-you page and hiring guide texts match. The four questions of step 4 stay for now (owner). The lawyer should see the new "Texts and calls" sentence in Privacy.
  - **2026-12-27, footer in one row done on draft** (owner), "© Kaple Inc." at the bottom. Terms and Privacy now say "Kaple Inc." too.
  - **2026-12-27, new Terms of Service and matching pricing texts done on draft** (owner's document): Terms, Privacy contact, pricing FAQ, home rain answer, unedited JPEGs instead of RAW, bouquet as $75 flowers + $75 delivery, champagne extra is non-alcoholic with plastic glasses (price on request, footnote to Terms), Terms link in the form. The "have a lawyer review it" line is removed; **a New York lawyer has not reviewed the text yet**. "Kaple Inc." on every page, hiring guide post fixed (unedited JPEGs). Proposal counts removed from all spot pages on 2026-12-28 (owner).
  - **Later:** photos above the reviews are samples, not those couples: the owner will replace them. Own photos for the Queens, Bronx, Staten Island and Long Island pages. DUMBO page: 3 alts are random letters (`xscv`, `svvs`, `svsv`), the manager writes real ones ([guide](docs/how-to-name-photos.md)). DUMBO main photo is too small (1149 px, needs 1200+): upload a larger original, then remove its exception in `scripts/optimize-images.mjs`. Confirm the year of Ryan & Maddy's proposal (only "November" is shown).
  - Both temporary answer pages deleted 2026-12-25 (owner OK). Answers: `private/owner-answers/`; rules research: `private/research/2026-12-25-photo-rules.json` (29 places read on official pages, 8 only from search excerpts).
  - **Launch day test:** the owner sends one request from their phone; check the D1 record, Telegram and the GA event, delete the test; the owner marks `generate_lead` as a key event in GA4.
  - **Every October:** check the Christmas article (year in the title, tree and rink dates).
  - **To discuss with the owner:** counting inquiries in GA4, area links that lead to 404 (Manhattan, New Jersey, Queens, Long Island, Staten Island, The Bronx), venue photo rules, "See the spot" on 5 cards without a page, rain plans for 36 spots (show what we find), rain wording, reviews and day plans on spot pages, length of the locations hub, opening order, empty Stories on live, photos on review cards, photo credits, package names (owner: not tied to time on purpose), reviews above prices on home (show first), portfolio viewer (show first), last button label, email typo hint, client auto-reply with an editable text, seasonal posts on home, main photo speed, screen reader details.
  - **Email to the client after a request:** waits for the CRM (owner 2026-12-24). The letter to us about each request is separate: on after the domain moves, see Postponed.
- **Location pages, SEO check 2026-12-28 (44 spot pages on the draft):** AI-assisted text is fine for Google, near-identical pages without first-hand detail are not. They stay hidden at launch. Order after launch: hubs Central Park and Brooklyn (most of our location searches, little text of their own) with 7 spots: Bow Bridge, Bethesda Terrace, Gapstow Bridge, Conservatory Garden, Shakespeare Garden, DUMBO, Top of the Rock; then 3–5 at a time, each with own photos and Eugene's own details.
  - [~] Voice questions for Eugene about these 7 spots sent in the SEO chat 2026-12-28; add his answers to the pages, facts only
  - [~] DUMBO: voice answer on the draft page 2026-12-28, owner reviews the look; open: exact place by the Manhattan Bridge (owner not sure it is John Street, don't name it). Rain photo `4-4.webp` is the couple from the storm story (owner confirmed), shown next to it.
  - [~] Bow Bridge: voice answer on the draft page 2026-12-28, owner reviews the look.
  - [~] Bethesda Terrace: voice answer on the draft page 2026-12-28, owner reviews the look; ice cream story added. When the fountain reopens (expected 2027), update its FAQ answer.
  - [~] Gapstow Bridge: voice answer on the draft page 2026-12-30, owner reviews the look; photos `ook27111`, `11-2`, `1-1` are the quiet spot behind the bridge (owner). Same structure as Bow Bridge, 3 Spots (owner 2026-12-30); open: what the evening looks like there. Content model for all other places since 2026-12-30; DUMBO still needs a Daytime text from the owner. Next: Conservatory Garden
  - [ ] Rewrite or merge near-twins: Pier 25 / Pier 97, Asbury Park / Long Branch; also close: Hoboken / Weehawken / Long Island City
- Location and couple pages (owner 2026-12-11), hidden on live until ready. Locations: 5 spot guides + Central Park and Brooklyn hubs written on the draft; left: own photos (at least 6 per spot, none yet for Gapstow), owner's fact check (meeting point at the Lake, Brooklyn Bridge Park permit for a hired photographer). Couples: template ready; 8 couples shortlisted in `private/content-db/stories-shortlist.md` (Mac mini only), [questionnaire](docs/story-questionnaire.md) to send; a page needs answers + 10 photos. Manager's photo pickup page (private, all shoots by location): https://claude.ai/artifact/CgiSfuqwXkjX9outJaPjhp; rebuilt with `private/content-db/make-photo-page.py` (Mac mini only). Photos: the owner's team adds them in the admin (Location photos, 2026-12-14); Gapstow photos picked. 2026-12-16: The Lake renamed San Remo (/locations/central-park/san-remo/, San Remo photos); new separate The Lake page (rowboats, shore) and DUMBO laid out like Bow Bridge, both with sample gallery photos and Spots placeholders for the admin. 2026-12-16: Bethesda Terrace final (own photos and 4 named spots, draft notes off). 2026-12-14: Locations in the menu on the draft (hidden on live until launch); 2026-12-14: Stories in the header and footer menu, the 10 sample stories deleted (owner). Real stories on draft: `/stories/troy-and-tamika-times-square/` (2026-12-14) `/stories/chris-and-sharon-columbus-circle/` (needs date, package, photos; no location page for Columbus Circle, owner 2026-12-14), `/stories/cameron-and-brooke-central-park/` (linked to San Remo; needs date, season, package, photos), `/stories/justin-and-anastasia-central-park/` (linked to San Remo; needs date, season, package, exact spot, photos), and `/stories/ryan-and-maddy-asbury-park/` (needs date, season, package, photos; Ryan & Maddy is not in the content DB yet; Asbury Park location page needed for its link), `draft: true` until 10–20 photos arrive (no gallery link in the DB yet; consent confirmed by the owner 2026-12-14); then turn `draft` off and open via PR to main. Stories section: open in code on draft (2026-12-14), goes live with the first real story (owner sends the article next); URL `/stories/{names}-{spot}/`; stories feed weight to location pages (see Decision log 2026-12-14). Pickup is locations only (one-knee photos + the place itself); couple stories are not being collected (owner 2026-12-11). 2026-12-16: 5 new location pages on draft like Bow Bridge / Gapstow (sample photos, Spots placeholders, [[Owner]] checks for permits and rain backups): Asbury Park, Hoboken, Rockefeller Center, Shakespeare Garden, Domino Park; Ryan & Maddy story linked to Asbury Park. 2026-12-16: +34 location pages on draft, same layout (sample photos, Spots placeholders, [[Owner]] checks for permits, tickets and rain backups); places for later in [docs/locations-future.md](docs/locations-future.md)
- 2026-12-19: GA4 tag and per-page share images (Open Graph) done on draft; everything stays on draft (owner). PR to main waits: the live build stops on draft placeholders on /about/, /pricing/, /privacy/, /terms/, /thanks/ (owner's data needed)
- 2026-12-05: QA round fixed on draft (pricing extras per card, no jumping line, tablet layout, Google reviews link on phones, hero reviews link, modal shift) — owner to recheck on the draft URL
- Site v0 (owner's spec 2026-12-03, `design/v0/SITE-V0.md` + mockups `design/v0/pages-v0/`): built on the draft 2026-12-03 — menu Portfolio/Pricing/Blog/About, new `/portfolio/` (sample cards), home copy from V0Home, quiz instead of location links, blog without categories/author page. Old articles (18) + redirects and old portfolio photos moved 2026-12-03; pricing shows photo-only packages (setup tab hidden). Left: owner reviews the old article texts, month/names/place for portfolio photos — [docs/launch-pages.md](docs/launch-pages.md)
- 2026-12-27: Content DB, filter by several moods at once: done and live (owner).
- 2026-12-27: Content DB, one shoot moved from Governors Island to Liberty State Park (wrong place, owner). The Governors Island page is removed for now (owner: not a convenient place).
- Content DB (internal tool, `tools/content-db/`): live 2026-12-01 at https://proposal-photo-content.krasnaok.workers.dev — 93 shoots, 12 spots, 7 districts imported; accounts `eugene` and `manager` (passwords in `private/content-db/ACCOUNTS.md`, Mac mini only). Next: Eugene sorts places and moods (filter "To sort"). 2026-12-02: +155 shoots from Pic-Time links (249 total); moods "Indoor" and "On the boat" added; 9 are `check` (5 galleries offline, 4 likely duplicates). 2026-12-06: +1 shoot with an interview from 2026-12-05 (photos not uploaded yet, status `check`). 2026-12-08: new field Setting (spot / restaurant / at home / boat / venue); 11 shoots marked. 2026-12-16: place names cleaned (typos and duplicates merged, Pebble Beach counted as DUMBO), 67 spots in the DB, 165 shoots linked to a spot
- Photographer on-site guide: written 2026-11-30, owner's answers added (`private/photographer-guide.md`, Mac mini only); example photos being added as the owner sends them (profile angle done 2026-12-01)
- Design update 2 (owner's SPEC update 2, 2026-12-02) built on the draft: new prices and calculator (home + /pricing/), /about/, home reviews/guides rows, years counter, photographer model, `/blog/authors/`. Owner to review on the draft URL
- Owner reviews the design build page by page on the draft URL (all pages from the design handoff `handoff/proposal-photo-handoff/SPEC.md` are built, checked against the mockups at 390/1440, pushed 2026-11-29; conventions: [docs/dev-conventions.md](docs/dev-conventions.md))

**Next**
- Portfolio: add month, couple and place to the photos (from the content DB, status `pub`)
- Daily rebuild of the live site (Cloudflare deploy hook + cron) so the "behind the camera" years counter changes on January 31 and seasonal articles on the home page switch by month, and auto-update of the Google rating and review count (5.0 / 37, entered by hand in `settings.json` now; needs a Google Places API key)
- Replace draft placeholders (yellow `[[ ]]` / `.ph`): prices, photos, stories, VSL, author bio/portrait, legal entity, socials, reply time, deposit terms — the production build fails while any remain
- Phase 3 (content) — real data from the owner (see TODO-DATA below)

**Postponed: one list, so nothing gets lost** (owner 2026-12-31; anything put off in chat goes here the same day)

_The owner reads all of this on one private page (owner 2027-01-01): the launch points still open, then this list and the ideas in Russian, https://claude.ai/artifact/MuoBFyXomH8qcHyQo934cE (`items.js`, `todo.js`; answer ids `l3-…` and `t-…`). When a line here is added or done, update the page too._

_Before launch: the 21 points of the owner's launch page (checked 2027-01-01; 1, 3, 4, 20 and 21 are settled and removed from the page). Tick both here and in the launch checklist:_
- [x] 1. Full copy of the old site from cPanel: not needed (owner, 2027-01-01), pages and photos are already saved
- [x] 2. Old hosting ends **January 14, 2027** (owner, 2027-01-01), no renewal: "we'll make it". The domain's DNS lives there too, so the DNS move to Cloudflare must be finished before that day
- [x] 3. Mail on @proposal.photo: hello@ added, a test letter from Gmail arrived in the owner's inbox (2027-01-01). Sending from it: after the domain moves (details below)
- [x] 4. Where requests go: Telegram + email until the CRM (owner 2026-12-31). Email is turned on after the domain moves
- [ ] 5. Owner: prices of extras are right
- [ ] 6. Owner: read the five rewritten articles
- [ ] 7. Owner: cancellation and deposit rules in the contract match the site
- [ ] 8. Owner: show the Terms to a New York lawyer before launch, or launch as is
- [ ] 9. Owner: does the client pay in full if a session without a permit is stopped
- [ ] 10. Thank-you page: next to "save our contact" add "Save it under a name that won't raise questions" (needs the owner's OK)
- [x] 11. Packages: the label "How long we stay" is now "Packages" (owner, 2027-01-01)
- [ ] 12. Service area in the FAQ: add Upstate New York, the home page has a tile for it (needs the owner's OK)
- [ ] 13. Domain to Cloudflare, together (launch checklist, part 4)
- [ ] 14. Owner's "yes" to the launch
- [ ] 15. Launch day: one test request from the owner's phone, then delete it
- [ ] 16. Owner: look at the site in Safari on a real iPhone (can be done now on the draft)
- [ ] 17. After launch: sitemap to Google and Bing, `generate_lead` as the key event in GA4
- [ ] 18. Copy of the data outside the Mac mini: the owner asked about Dropbox and safety (2027-01-01). Suggested: a nightly encrypted copy to Cloudflare R2 like the CRM (`docs/kb/backups.md` there), key in the owner's Apple Passwords; waits for a yes (`l4-disk`)
- [ ] 19. Owner decides: make the GitHub repo private. Free; site, admin and photo processing keep working (~370 of 2,000 free Actions minutes a month). The `main` ruleset stops working for a private repo without GitHub Pro (`l4-git`)
- [x] 20. Jessica's portrait is on /about/ (2027-01-01), the card opens on the live site with the launch
- [x] 21. Google Business Profile: address, phone and site are the same as on the new site (owner, 2027-01-01)
- [x] 22. Design and links review: everything the owner approved is fixed on the draft, 2027-01-01 ([list](docs/design-review-2027-01-01.md))

_From the owner:_
- [ ] Read the rewritten articles: proposal mistakes, romantic places, unique ideas, is New York good for a proposal, how to find a photographer
- [ ] Photo of the view from the SAGA terrace, without people (the owner is looking for it), then add it to the romantic places article
- [ ] The hidden place few people know and the most romantic proposal: two stories for the romantic places article
- [ ] Mistakes other photographers mention (wrong knee, ring in food, ring in the water, wrong ring size, a message on the phone screen, friends who tell): which ones the owner has seen too
- [ ] Month and package for Cameron & Brooke and Chris & Sharon, then a real `date` and no `hide_month`
- [ ] Manny & Marla: own photos and consent, then open the story
- [ ] DUMBO page: text about the daytime
- [ ] A story that could only happen in New York, for the "Is New York good" article
- [ ] Mail (owner 2027-01-01): one address everywhere, hello@proposal.photo, on the site and for replies, in the same inbox as hello@krasnaok.com. Done 2027-01-01 in Google admin: proposal.photo was already there (secondary domain, verified), hello@proposal.photo added to the owner's mailbox as a free alias, the unused yes@proposal.photo removed. A test letter arrived the same day. Until the domain moves, replies go from hello@krasnaok.com
- [ ] Studio Ninja scripts: the owner sends them, we check that the sender name, the subject and the first line have no "proposal", "engagement" or "ring" (that is what a phone notification shows)
- [ ] Does the manager get requests in Telegram too: a shared group or a second chat
- [ ] Home tiles "Where to propose": the photos are drafts (Long Island shows One World Trade Center, Upstate a museum), the owner replaces them
- [ ] Setups, to discuss with the owner: real prices, what is in each setup, photos. Closed until then

_To do after that, or after launch:_
- [ ] Open locations one page at a time (now the whole section is hidden at once): first Bow Bridge, Gapstow Bridge, Bethesda Terrace, DUMBO
  Fix together with opening each page (owner 2027-01-01: must not be forgotten, details in `r-loc` of the [review](docs/design-review-2027-01-01.md)):
  - [ ] Own photos instead of placeholders: 35 of 49 spots use 10 repeated ones
  - [ ] "Every spot has its own guide": 5 have none (Belvedere Castle, Cherry Hill, Wagner Cove, Washington Street, Pebble Beach), write them or change the line
  - [ ] Texts that steer ("go early", "quietest one"): the client decides
  - [ ] "Clear filters" only when a filter is on
  - [ ] A heading above the Central Park questions
  - [ ] Yellow notes: 39 pages have them
- [ ] New location page: Hamilton Park in Weehawken
- [ ] When the new couple's story is published (the one who guessed the evening before), link to it from the proposal mistakes article
- [ ] Mail after the domain moves, in this order: remove the old hosting's mail records, set SPF, DKIM and DMARC for Google; turn on email for requests (`INQUIRY_TO`, `INQUIRY_FROM`); test letters both ways; the owner switches the sender address in Gmail and Studio Ninja; then change the address on the site (now proposalphoto@gmail.com)
- [ ] Offered, no answer yet: San Remo instead of two identical "Central Park" captions in the blog block.

Launch steps live in [docs/launch-checklist.md](docs/launch-checklist.md), ideas in the Backlog below.

**SEO / AI visibility growth points** (2026-12-04, full list and data in [docs/seo-growth-plan.md](docs/seo-growth-plan.md)), easiest with biggest result first:
1. [ ] Bing (ChatGPT and Copilot search use Bing; ChatGPT is already our #2 search source). Owner thinks the site may already be in Bing Webmaster Tools — check first:
   - [ ] Bing Webmaster Tools: site present and verified (else "Import from Google Search Console"); sitemap submitted; look at Bing queries and index errors
   - [ ] Bing Places: import the Google Business Profile (address, hours, photos, reviews)
   - [ ] Later: a small IndexNow ping after each publish, so new pages reach Bing in hours (Cloudflare Crawler Hints does not cover our setup: SEO check 2026-12-26)
   - [ ] After launch: submit the new sitemap in Bing, check the old-URL redirects there
2. [ ] Google reviews campaign: past clients from the content DB (37 reviews now, competitors 114–500+)
3. [ ] Google Business Profile: categories, services with prices, photos, weekly posts
4. [x] New-site titles (2026-12-24, on draft): home "Surprise Proposal Photographer NYC | proposal.photo", /pricing/ "Proposal Photography Packages & Prices in NYC"; all 18 posts link to /pricing/
5. [ ] AI visibility pack: llms.txt + one consistent facts block (site, GBP, Instagram, directories)

**Articles to rewrite (queue)**
- [~] "Unique Proposal Ideas in New York" (`unique-proposal-ideas-in-new-york`): rewritten 2026-12-31 from the owner's real stories, on the draft; owner confirmed 2027-01-01: cover with the egg couple is OK, puppy and July 4 rooftop photos match the stories, lab, book and lanterns were our shoots (lab: video only, no photos); waits for the owner's reading

**Blog check 2026-12-30 (18 articles)**
- [x] "Read more / Read next" lines at the end of articles removed, links with clear words put into the text: other articles, ready location pages, stories (owner)
- [x] "Staged vs. Surprise Proposal" moved from the cherry blossom address to `/blog/staged-vs-surprise-proposal/` (2026-12-30), old addresses redirect in one hop. The cherry blossom article is at `/blog/…-perfect-proposal/`, without the old `-2`
- [~] `new-york-city-of-dreams-the-most-beautiful-places-to-propose`: rewritten 2026-12-31 from the owner's voice answers, on the draft, waits for the owner's reading. Open: the hidden place few people know and the most romantic story (owner thinks about them); a photo of the view from SAGA (owner sends it, the couple's photos can't be published, none without people in the Lightroom catalog); a location page for Hamilton Park in Weehawken
- [~] `7-most-dangerous-mistakes-to-avoid`: rewritten 2026-12-31 from the owner's voice answers, on the draft, waits for the owner's reading; no more "skip the public proposal". Open: which ideas from other photographers the owner has seen too; link to the new couple's story when it is published
- [~] `is-new-york-city-good-for-a-marriage-proposal`: rewritten 2026-12-30 from the owner's voice answers, on the draft, waits for the owner's reading; open: a story that could only happen in New York
- [ ] Merge three similar ones 6–8 weeks after launch: `why-hire-a-professional-photographer-for-a-marriage-proposal`, `what-is-proposal-photography`, `what-you-should-be-aware-of-when-planning-engagement-proposal-photos-in-nyc`

**Blog topics by priority** (from Search Console, 16 months; queries and numbers in [docs/blog-ideas.md](docs/blog-ideas.md))
1. [ ] Proposal planner in NYC: what they do and do you need one (~1,950 impressions, pos. ~50)
2. [ ] Surprise proposal in Brooklyn: DUMBO, Brooklyn Bridge Park and more (~700, main query pos. 13)
3. [ ] Proposing in Central Park: the best spots and ideas (~550) — fall/winter post rewritten 2026-12-03; an all-season spots guide still to do
4. [ ] How to hire a photographer for your proposal (~1,250; refresh the old "How to find a proposal photographer" post)
5. [ ] Winter proposal in NYC: where to propose and what to plan (~290; seasonal, publish before mid-December)
6. [ ] Proposal videographer: photo, video or both? (~300, pos. 17)
7. [ ] Planning a NYC proposal from out of town (~150)
8. [ ] How much does a proposal photographer cost in NYC? (small volume, buyers; pin to home)
9. [ ] How to propose at Edge, Hudson Yards (~66)
10. [ ] Proposal ideas in NYC (~90; refresh the old "Unique proposal ideas" post)

**Analytics:** GA4 + Search Console connected 2026-12-04, weekly snapshot every Monday ([how-to](docs/how-to-analytics.md)). The new site still needs the GA4 tag before launch (phase 6).

**Waiting on the owner:** TODO-DATA list, domain/DNS access.

---

## Phases
One numbering for the whole project. The structure spec ([docs/site-structure-spec.md](docs/site-structure-spec.md), section 0) has its own phases 1–4; they map to ours like this: spec 1 → our 1, spec 2 → our 3, spec 3 → Backlog, spec 4 → our 7.

### 1. Foundation and skeleton ✅ (almost)
- [x] Owner's questions answered (2026-11-28), TODO-DATA list made
- [x] Tools: Node.js, Git, GitHub CLI, Claude Code; accounts GitHub (`krasnaok`) and Cloudflare
- [x] Astro 7 project, GitHub repo `krasnaok/proposal-photo` (public, `main` protected), branches `main` / `draft`
- [x] Cloudflare Workers: production from `main`, draft from `draft`; `noindex` on the draft and previews (verified)
- [x] Owner guides: [how to publish](docs/how-to-publish.md), [how to upload photos](docs/how-to-upload-photos.md)
- [x] Image pipeline: `npm run images` + GitHub Action (WebP, 2000 px + 800 px copy, no EXIF/GPS)
- [x] Skeleton per the structure spec: temporary theme, shared components, unique pages, collections `locations` / `stories` / `blog`, all templates with demo entries
- [x] SEO base: titles/descriptions with length checks, canonical, OG, breadcrumbs, sitemap + image sitemap, schema, spot quality gate, `robots.txt`, AI crawlers allowed
- [x] Form #book → Worker `/api/inquiry` → D1 copy + email (tested locally)
- [x] D1 database `proposal-photo-inquiries` connected (2026-11-29)
- [x] Telegram copy of every inquiry — code done 2026-11-29, tested with mocks
- [ ] Form go-live in Cloudflare:
  1. [ ] Variables `INQUIRY_TO` (business inbox) and `INQUIRY_FROM` (e.g. forms@proposal.photo)
  2. [x] Telegram: bot + `TELEGRAM_BOT_TOKEN` (secret) + `TELEGRAM_CHAT_ID` (owner's personal chat for now) set for Production and Previews — 2026-11-29
  3. [ ] *After the domain moves:* Email Service → onboard proposal.photo; owner verifies the `INQUIRY_TO` address. Until then email is not sent (D1 + Telegram only)
  4. [~] Test inquiry: production → D1 + Telegram OK (2026-11-29); draft → fixed by recreating the draft preview (2026-11-29); email after step 3
- [ ] Owner approval of the skeleton on the draft URL

### 2. Design
- [~] Get the design (desktop + mobile), fonts, logo — *in progress on the owner's side*
- [ ] Move colors, fonts and spacing into shared settings (`src/styles/global.css`)
- [ ] Restyle the shared elements and all templates to the design
- [ ] Check mobile and desktop, show the owner, revise

### 3. Content
- [ ] Replace every `TODO-DATA` with real data (`src/content/settings.json`)
- [ ] Areas, spots, stories, articles — added as files via Claude
- [x] Old articles and portfolio photos moved 2026-12-03 (site v0). Earlier note: old URLs mapped 2026-12-02 in [docs/old-url-map.md](docs/old-url-map.md) (18 articles to move to /blog/, review pages dropped). Next: full Ahrefs CSV + Search Console check, then move article texts
- [ ] Show the owner photo file sizes on real photos, adjust quality if needed
- [ ] Delete demo entries (`draft: true` with "demo" in the text) and `public/images/demo/`

### 4. SEO check
- [ ] Rich Results Test on every template with real content
- [~] Structured data fixes from the audit [docs/seo-schema-audit.md](docs/seo-schema-audit.md) (2026-12-03). **High and medium — done 2026-12-03**: one Person id for Eugene (#1), full business node (#2), Service + offers on /pricing/ (#3), photo credit Eugene Krasnaok (#4), production gate checks JSON-LD for placeholders (#5). **Low**: #6–#10
- [ ] `llms.txt` at the site root — after all v0 pages are done, before v0 goes to production (owner, 2026-12-03); ~30 min. Short Markdown summary for AI assistants (ChatGPT, Claude, Perplexity): what we do, NYC area, prices, how to book, links to key pages and top articles. Google Search ignores it (Google docs, 2026-06), so it does not replace structured data. Generate at build from `settings.json` and content so it stays current
- [ ] Internal linking and FAQ blocks on real pages
- [ ] Redirects from the old URLs

- [ ] Real logo: the current ring icon is AI-generated; the schema logo `public/images/brand/logo-512.png` is a temporary PNG of it. Replace both when the owner has a logo (square PNG, at least 112×112)
- [ ] Before launch, check the business markup: `priceRange` (built from the visible packages, now $450–$950), `image` (= home hero photo, will change), YouTube handle `@proposalphoto` (the owner said `proposal.photo`, that one is 404), Instagram profile (could not be checked without login)

- [ ] Before v0 goes to production: check all structured data on every page type (Schema Markup Validator + Rich Results Test), incl. the business node, Person ids, FAQ, Service/offers, image credits (owner, 2026-12-03)

### 5. Quality check
- [ ] Lighthouse / PageSpeed on mobile (targets: TZ-site.md section 7)
- [ ] No broken links or images (`node scripts/check-links.mjs`), 404 page, redirects
- [ ] File count vs. the hosting limit
- [ ] Accessibility, real devices
- [ ] Production has no `noindex`, draft has it
- [ ] Issue list for the owner, fixes

### 6. Launch
- [ ] Explicit "yes" from the owner
- [ ] **Must before launch (2026-12-04):** the same GA4 tag as the old site + the inquiry key event (`generate_lead` on /thanks/), otherwise stats and inquiries drop to zero on launch day; in GA4 unmark `first_visit` and `scroll` as key events (they are not inquiries)
- [x] **Must before launch:** 301 for the two Cyrillic pages (added 2026-12-05, verified on draft: 301 → `/portfolio/`) (`/классная-фотосессия-2/`, `-3/`, URL-encoded in `_redirects`) → `/portfolio/`
- [ ] **Must before launch:** home page check against Search Console — the queries it gets impressions for stay in its title, H1 and text
- [ ] **Launch timing:** avoid the peak season (Sep–Dec in GA4); safer in January or right after the holidays. A 2–6 week dip after a move is normal
- [ ] Domain to Cloudflare (owner changes DNS, step by step); HTTPS, one version of `www`
- [ ] Publish `main`, check the site and a real inquiry
- [ ] Google Search Console, submit `sitemap.xml`
- [ ] Keep the old site until redirects and the new site are confirmed

### 7. After launch
- [ ] Guides: publish, add an article, request a change
- [ ] After 1–2 weeks: indexing, Search Console errors, speed
- [ ] First content plan (articles, locations, FAQ)
- [x] Admin panel for stories and blog posts (Sveltia CMS at /admin/, 2026-12-14). 2026-12-14: username/password sign-in (tools/cms-auth). Owner ran the setup wizard (2026-12-14); the admin secret file is deleted and the owner does not keep the secret (lost-secret recovery: Claude sets a new ADMIN_SECRET with wrangler, wizard → Start Over, owner uploads a new private key of the GitHub App); optional: GitHub ruleset blocking force pushes/deletion of main and draft (Additions security checklist); later locations and other pages if needed

---

## Backlog (ideas for later)
Not in the current work. Picked up after the main phases, or when the owner says so.
New ideas go here with a date and one line on why.

| Idea | Added | Notes |
|---|---|---|
| Partner's consent to publish photos | 2026-12-27 | Before the gallery goes out, the partner gets a link to a short form (name, "I agree", date), saved with the shoot. When it works, add the sentence about the partner's written consent to Terms → Your photos. Form text is in the owner's Terms document |
| Map of locations | 2026-11-28 | **Test page on the draft since 2026-12-28: `/map-test/`** (44 spots, not in the live build, no links to it). Not part of the launch (owner); next: decide where it goes. Before it goes live: name the map service in Privacy, check the San Remo pin (stands on the east shore of the Lake) and the owner's meeting points |
| Setting pages on the site: `/proposals/restaurant/`, `/boat/`, `/at-home/` (guide + real shoots from the content DB), Setting filter in portfolio/stories, "Not only parks" block on the locations hub, quiz answers (private / rain / dinner) leading there | 2026-12-08 | Owner agreed to try; content DB `setting` field ready (5 restaurant, 3 at home, 2 boat, 1 venue). Story ideas: sneaker-store proposal, restaurant proposal with video |
| Analytics and goals | 2026-11-28 | Postponed by the owner (section 13); the `generate_lead` event on /thank-you/ is ready |
| CRM integration (Studio Ninja or other) | 2026-11-28 | Spec phase 3; form field keys are already stable for mapping |
| Location filters refinement | 2026-11-28 | Spec phase 3 |
| Image sitemap tuning | 2026-11-28 | Spec phase 3 |
| Admin panel | 2026-11-28 | Done 2026-12-14 (owner asked to build it before launch): Sveltia CMS at /admin/ for stories and blog posts. See Decision log. |
| Content DB: link shoots to spots/districts (`place` → `spot`) | 2026-12-01 | Places are free text for now |
| Content DB: consented shoots → Locations and Stories pages | 2026-12-01 | Step by step, after places and moods are sorted |
| Content DB: fetch the Pic-Time date automatically on paste | 2026-12-01 | Needs a server call to Pic-Time's internal endpoint (see tools/content-db/README.md) |
| Content DB: old `-x…` slugs (no dash, e.g. `-xconnorsproposal`) → `valx` on paste | 2026-12-01 | Ambiguous with names starting with X; set by hand for now |
| Simple inquiry viewer (list of D1 inquiries) | 2026-11-29 | For now: Cloudflare → D1 → Explore Data |
| Telegram inquiries to group chats instead of the owner's DM | 2026-11-29 | Code already supports several chats: add the bot to each group, put the group ids (with the minus) into `TELEGRAM_CHAT_ID`, comma-separated |
| Photographer portfolio pages `/photographers/{name}/` | 2026-12-02 | Owner's idea. Each story shows "Photographed by {name}" with a link to the photographer's page. The page: about the photographer, number of shoots, and all their stories below. Used to send a client a link to one photographer's work. Needs a `photographer` field on stories (+ photographer profiles; check reuse of `authors`) |
| Square corners on cards and blocks | 2026-12-03 | Photos in articles, stories, location pages and galleries are square since 2026-12-28 (`--r-photo`). Still rounded (owner: keep on covers): page covers, cards, bands, price cards (`--r-card`, `--r-tile`, `--r-band` in `src/styles/tokens.css`) |
| Blog article: "When is Central Park least crowded? Best times for a proposal" | 2026-12-08 | Embed the crowd chart (Central Park Conservancy data, by season / day / 2-hour block, weather toggle). Source: https://claude.ai/artifact/M8UjiCfDWD21yQuLwoRXsy |
| Shoots DB: field "crowd at spot" (empty / few people / busy) | 2026-12-08 | Builds our own per-spot crowd data from real shoots |
| Per-spot crowd charts (Bow Bridge, Bethesda Terrace, Gapstow Bridge…) | 2026-12-08 | Phase 2, with location pages. Data: Google Popular Times + our shoots ("crowd at spot" field) |
| WhatsApp as a way to reply in the forms ("How should we reach you?") | 2026-12-26 | Owner: to discuss, not started. Why: texts to a US number often cost extra from abroad, and many tourists use WhatsApp. To decide: is WhatsApp on the work number; show it to everyone or only when the phone code is not +1; only as an answer in the form, or also as a button next to "Text us"; message previews can give the secret away. Conflicts with the design rule "No WhatsApp anywhere" ([dev-conventions.md](docs/dev-conventions.md)): change it if the owner says yes **2026-12-26, owner:** managers answer clients, so WhatsApp only makes sense with one shared inbox for phones, WhatsApp, email and Instagram. Checked: Missive takes Quo texts, WhatsApp, Instagram and Gmail (about $30 per person a month, 30-day trial; calls stay in Quo); alternative: add WhatsApp and Instagram to our own CRM later. No WhatsApp button on the site until the inbox is chosen |
---

## TODO-DATA (what's missing from the owner)
1. Design (desktop + mobile), fonts, logo
2. Final list of pages and their names/URLs
3. Services and prices (or "on request")
4. Copy: about, FAQ, reviews (real ones only)
5. Contacts: email, phone, WhatsApp, social media, shooting areas
6. ~~Where inquiries go~~ — email + Telegram (2026-11-29); business inbox address still needed
7. Domain registrar and DNS access
8. Content from the old site and a list of old URLs for redirects
9. Whether Google Business, Search Console and Analytics are set up
10. ~~Telegram bot token and chat~~ — set 2026-11-29
