# proposal.photo — Knowledge Base

The one place to understand the project: what it is, how it works, where things live, and why.
Keep it current: when something changes, update the matching section here and add a line to the Decision log.
Progress and plans live in [TODO.md](../TODO.md), not here.

## 1. What the site is
- **proposal.photo** — NYC secret proposal photography + proposal setups. Goal: lead generation; every page drives to one action, the inquiry form ("Plan my proposal").
- English only (no `/en/`, no `hreflang`).
- Owner is not a developer; content is added as files via Claude, or by the owner in the admin (`/admin/`, Sveltia CMS: stories and blog posts; config `public/admin/config.yml`, guide `docs/how-to-admin.md`). Sign-in: username and password via the Worker `proposal-photo-cms-auth` (tools/cms-auth, Sveltia CMS Additions: users and roles in the admin's Administration page; `ADMIN_SECRET` only in the owner's password manager; its GitHub App is installed on this repo only). Admin saves commit to `draft` ("Admin: update …"); uploads become WebP in the browser, then the optimize-images workflow makes the 800 px copy and the size entry. When a schema field changes, update `public/admin/config.yml` too.
- Separate internal tool: the **content DB** of past shoots (places, moods, consent) for the manager — its own Worker and D1 database, not connected to the site yet. See [tools/content-db/README.md](../tools/content-db/README.md).
- Specs: [TZ-site.md](../TZ-site.md) (process, in Russian), [site-structure-spec.md](site-structure-spec.md) (pages, content model, SEO — the main spec for the build).

## 2. Stack and environments
| | |
|---|---|
| Framework | Astro 7, static output |
| Hosting | Cloudflare Workers with static assets (not Pages) |
| Repo | github.com/krasnaok/proposal-photo (public) |
| Live | `main` → https://proposal-photo.krasnaok.workers.dev (proposal.photo after the domain move) |
| Draft | `draft` → https://draft-proposal-photo.krasnaok.workers.dev (noindex) |
| Node | ≥ 22.23.4 (see `.nvmrc`) |

- All work goes to `draft`. `main` is protected: changes only via Pull request from `draft`.
- Production vs. draft is decided in `src/lib/env.mjs`: only a Cloudflare build of `main` is production. Everything else (and every `*.workers.dev` URL) is noindex.
- `integrations/indexing.mjs` writes `robots.txt` and `_headers` after the build. Caching: `/_astro/*` for a year (hashed names), `/images/*` for a week (rename a photo to show a replacement at once).

## 3. Where things live
| What | Where |
|---|---|
| Design source for site v0 (spec, SPEC update 2, content DB handoff, HTML export of every v0 mockup) | `design/v0/` — `SITE-V0.md` is the v0 build spec; `pages-v0/*.html` are the mockups |
| Packages and prices (single source, "From $…" is computed) / extras | `src/content/packages.json` / `src/content/extras.json` (an extra in a package's `included_extras` shows "included"; a tab with `"hidden": true` is left out of the calculator, and with one tab there is no tab switcher) |
| Portfolio cards (`/portfolio/`, blog and thanks rows; not links in v0) | `src/content/portfolio.json` (photos from the old site's gallery; month/couple/place optional, later from the shoots DB, status `pub`) → `portfolio` in `src/lib/data.ts`; photos in `public/images/portfolio/` |
| Photographers (cards on /about/, later `/photographers/<slug>/`) | `src/content/photographers/*.json`; stories link to them with `photographer` |
| "Behind the camera" years counter | `src/lib/years.mjs` (grows on January 31, New York time; computed at build) |
| Business data (prices, contacts, reviews, FAQ, team, counters) | `src/content/settings.json` → validated in `src/config/site.ts` |
| Locations (area / spot) | `src/content/locations/{area}/index.md`, `{area}/{spot}.md` |
| Stories | `src/content/stories/*.md` |
| Blog | `src/content/blog/*.md` |
| Content schemas (required fields, tags, categories) | `src/content.config.ts` |
| Content helpers (URLs, related items, spot quality gate) | `src/lib/content.ts` |
| Analytics data (old site now, new site after launch): weekly GA4 + Search Console snapshot, MCP `analytics-mcp` | `scripts/analytics-weekly.py` → `private/analytics/` (Mac mini only); schedule `~/Library/LaunchAgents/photo.proposal.analytics-weekly.plist` (Mondays 9:00); guide [how-to-analytics.md](how-to-analytics.md) |
| Schema.org markup | `src/lib/schema.ts`; business data (address, geo, hours, logo, socials) in `src/content/settings.json`; `priceRange` is computed from `packages.json` (visible tabs only); business `image` = the page's main photo; one Person id per person: `/about/#<slug>`; `/pricing/` has Service + one Offer per visible package; photos on stories, blog posts and portfolio get ImageObject credit from `settings.photo_credit` (not `/images/draft/`); the production build fails on placeholders inside JSON-LD (`LD_PLACEHOLDERS` in `integrations/indexing.mjs`) |
| Pages / templates | `src/pages/` |
| Shared components | `src/components/` |
| Layout (meta, OG, canonical) | `src/layouts/BaseLayout.astro` |
| Styles (temporary theme) | `src/styles/global.css` |
| Photos | `public/images/` (WebP), sizes in `src/data/images.json` |
| Redirects from old URLs | `public/_redirects` |
| Inquiry form backend | `worker/index.js` |
| Inquiry DB schema | `migrations/0001_inquiries.sql` |
| Hosting config | `wrangler.jsonc` |
| Scripts | `scripts/` (images, link check, demo images) |
| GitHub Action (photo optimization) | `.github/workflows/optimize-images.yml` |
| Content DB (internal tool: shoots, spots, districts) | `tools/content-db/` — own Worker `proposal-photo-content` + D1 `proposal-photo-content`; data files with client names in `private/content-db/` (Mac mini only) |
| Business know-how: photographer on-site guide (arrival → shot list → wrap-up → payment) | `private/photographer-guide.md` — **Mac mini only**: `private/` is in .gitignore and has its own local git history (no remote). Never commit it to this repo. |

## 4. How things work

### Content
- One file per entry with frontmatter; the build fails on a missing required field.
- `draft: true` → the entry appears only on the draft site, never on live.
- Empty value in `settings.json` (`""` / `null`) = "not provided yet" (TODO-DATA): the block that needs it is hidden. Never invent business facts.
- Spot quality gate: a spot is `noindex` until it has a short answer, ≥ 6 photos, ≥ 300 words and no demo text.

### Photos
- `npm run images`: `images-src/` → `public/images/` as WebP, 2000 px long side + 800 px copy (both made from the upload), quality 86, Latin names, no EXIF/GPS.
- The GitHub Action does the same automatically for photos pushed to `draft`.
- Covers, one format per section (owner, 2026-12-29): stories vertical 4:5; blog and locations horizontal 3:2. The shape is set in `CoverHero.astro` (`wide` = locations), `StoryCard.astro`, `ArticleCard.astro`, `SpotCard.astro` and in the crop `frames` of `public/admin/config.yml`; keep them the same. Manager's guide: [how-to-cover-photos.md](how-to-cover-photos.md). Exceptions: the top of an article on a computer follows the height of the text (about 4:3), and the mosaic on area pages (see TODO).
- Owner guide: [how-to-upload-photos.md](how-to-upload-photos.md). File names and alt texts (manager): [how-to-name-photos.md](how-to-name-photos.md).

### Inquiry form
Flow: form `#plan` (`src/components/PlanModal.astro`, 4 steps: spot → date → where to reply → optional questions) or the short form on spot pages (`SpotPlanForm.astro`, no contact method or time) → `POST /api/inquiry` (Worker) → three independent channels → `/thanks/`.
Phone: `PhoneField.astro` + `src/lib/phone-field.ts` (country list, check) + `src/lib/phone.ts` (codes and formats, also used by the Worker). `GET /api/country` gives the visitor's country from Cloudflare to preselect the code; nothing is stored. The Worker saves `phone` in international form, plus `phone_typed` and `phone_country` when it isn't a US-style number. A number that doesn't fit its country is questioned once; sent again, it is accepted.
Shared code: `src/lib/lead-form.ts` (date check, sending with a 15-second limit), `SendError.astro` (message with text, call and email links). Answers of the big form stay in `sessionStorage` (this tab only) until sent. `src/lib/layer-history.ts` makes the phone's Back button close the form, photo viewer or video instead of leaving the page.

| Channel | What | Needs |
|---|---|---|
| D1 database | Copy of every inquiry | binding `DB` (connected) |
| Email | Cloudflare Email Service, reply-to = client | binding `EMAIL` + vars `INQUIRY_TO`, `INQUIRY_FROM` + domain on Cloudflare |
| Telegram | Copy via bot to one or more chats | secret `TELEGRAM_BOT_TOKEN` + var `TELEGRAM_CHAT_ID` ([guide](how-to-telegram-inquiries.md)) |

- If a channel isn't configured or fails, the others still work. The visitor sees an error only if nothing was delivered.
- Spam trap: hidden `website` field → fake success, nothing stored.
- Field keys are stable (for a future CRM) — don't rename them.
- View inquiries: Cloudflare → Storage & databases → D1 → proposal-photo-inquiries → Explore Data.
- Worker logs: Cloudflare → Workers → proposal-photo → Observability.

### Site v0 (launch page set)
- v0 = home, portfolio, pricing, blog + posts, about, 404, privacy, terms, thanks (spec `design/v0/SITE-V0.md`). Menu: Portfolio · Pricing · Blog · About.
- v0 pages don't link to `/locations/`, `/setups/`, `/stories/`, `/blog/authors/`: area/idea tiles open the quiz (`data-plan="help" data-plan-idea="…"` prefills "Your idea"), story links go to `/portfolio/`, author names to `/about/`.
- Those sections still build on the draft; on live they are removed (`V2_SECTIONS` in `src/lib/launch.mjs`, `integrations/indexing.mjs`), dropped from the sitemap, and leftover links become plain text. Details: [launch-pages.md](launch-pages.md).
- Blog in v0: one list, no categories; card and post meta = read time only (words / 230, rounded up); "Keep reading" = 3 newest other posts. Home guides row: up to 3 pinned (`home: true`, `home_order`), then the newest.

### Links
- Links in texts are built in one place, `src/lib/links.ts`: outside sites open in a new tab with a drawn arrow (only the words are underlined), our own full address becomes a site path, links to hidden sections become plain text, `[Write to us](#plan)` opens the form, `tel:` calls.
- Hover looks are in `global.css`: links get a thick brass line, buttons change color. Tap areas are at least 44 px high; single links get them from padding, without changing the look.
- `scripts/check-links.mjs` also fails on a link to the draft address (`workers.dev`).
- Same names everywhere: "All stories", "All guides", "All {count} reviews on Google", "Couples who said yes", "Real proposal stories", "Need help picking a spot?".
- Questions and answers: one look on every page, `Faq.astro` (serif, drawn arrow).
- Booking box in articles ("Want us to plan it with you?"): stands by itself about a third of the way down, always between two pieces of text and never next to a photo (owner 2027-01-02, `withCta()` in `_blog.ts`), its place in the admin doesn't matter. Photos: `blog.json` → `cta.images`, the first one the article doesn't show already.
- Blog list: the first article is picked by season (`home_months`, `blogPosts()` in `_blog.ts`), then the newest.
- Page spacing: `--page-top` above the breadcrumbs, `--band-gap` above the green band (`tokens.css`).

### Publishing
- Push to `draft` → Cloudflare rebuilds the draft. Pull request `draft` → `main` → live. Owner guide: [how-to-publish.md](how-to-publish.md).

## 5. Accounts and secrets
- GitHub: `krasnaok`. Commits use the GitHub no-reply email.
- Cloudflare: owner's account, Worker `proposal-photo`.
- Secrets are never in the repo. In Cloudflare: Workers → proposal-photo → Settings → Variables and Secrets. Locally: `.dev.vars` (git-ignored).
- `keep_vars: true` in `wrangler.jsonc`: dashboard variables survive deploys.
- Leftovers the owner can delete: GitHub OAuth App "proposal.photo admin", Cloudflare secrets `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` (from the removed admin).

## 6. Gotchas
- Wrangler on the Mac mini is signed in to Cloudflare by OAuth (2026-12-01). `wrangler login` waits only 2 minutes for the browser callback, which is too short when the browser is on another computer; then sign in with a script that does the same OAuth exchange without the timeout and writes `~/Library/Preferences/.wrangler/config/default.toml`.
- Git push uses SSH (`git@github.com:krasnaok/proposal-photo.git`) with the Mac mini key `~/.ssh/id_ed25519` (added to GitHub 2026-11-30) — the `gh` HTTPS token kept going invalid. `gh` CLI commands (PRs) still need `gh auth login`.
- Previews Base variables (dashboard) are copied into a preview only when that preview is created. The `draft` preview was recreated 2026-11-29 to pick up the Telegram variables. For a new variable: add it in Previews Base, then recreate the preview (`npx wrangler preview delete --name draft` + `npx wrangler preview --name draft`, owner's OK) or set it on the preview directly.
- Wrangler `previews` don't inherit bindings: D1 / email are repeated in the `previews` block. Add any new binding in both places.
- URLs always end with `/` (`/pricing/`).
- Titles: content titles ≤ 43 chars (the suffix is added), full ≤ 60; descriptions ≤ 160.
- The Telegram bot token is part of the API URL — never log the URL.
- Email can't be sent until proposal.photo is onboarded in Cloudflare Email Service (needs the domain on Cloudflare).

## 7. Decision log
Newest first. One line: date — decision — why.
- 2027-01-02 — The booking box in articles moved from the end to above the middle (owner: few readers get to the end), with a photo of a proposal on one knee.
- 2027-01-01 — The old hosting ends January 14, 2027 and is not renewed (owner): the DNS move and the launch happen before that day.
- 2027-01-01 — Small fixes (owner): label "Packages" above the package names, "More photos" in stories, square checkboxes, no bold links in articles; on phones an article's breadcrumbs stop at "Blog".
- 2027-01-01 — Known problems of the hidden locations are fixed together with opening each page (owner); list in TODO.md.
- 2027-01-01 — Design review answers (owner): key phrases on the thank-you page are a sand marker, not underlined; the studio address on About is plain text, email and phone are links; "Text us" and "Call" under the prices are removed (the number stays in the header or menu and in the footer); hover must be obvious.
- 2027-01-01 — Questions and answers use the article look (serif) on every page (the owner left the choice to us): it is the look the owner sent as the example.
- 2027-01-01 — One name for each thing across the site, article titles in Title Case without "!" (owner, after an SEO check: no loss expected; page addresses and search titles unchanged).
- 2027-01-01 — Jessica's portrait is in (owner), her card is no longer a draft. Three photographers stand in one row on tablets.
- 2027-01-01 — One page for the owner (owner): the launch page now also lists everything postponed and the ideas, after the 18 launch points. TODO.md stays the source; the page is updated with it.
- 2027-01-01 — No full cPanel copy of the old site (owner): pages and photos are already saved in `private/old-site/`. It no longer holds up the domain move.
- 2027-01-01 — One email address, hello@proposal.photo, for the site and for replies (owner): a phone notification usually shows the sender name, subject and first line, not the address, so those three stay neutral. Switch only after the domain moves and SPF/DKIM are set; until then replies go from hello@krasnaok.com. The address is an alias of that mailbox in Google Workspace (admin.google.com → Users → Alternate email addresses), added 2027-01-01; yes@proposal.photo is removed.
- 2027-01-01 — Design and links review (owner): findings are collected with screenshots first, nothing is changed until the owner decides on each. List: [design-review-2027-01-01.md](design-review-2027-01-01.md)
- 2026-12-31 — Requests until our own CRM is ready (owner): the form sends each one to Telegram and by email, the manager adds the lead to Studio Ninja by hand, and the reply script goes out from Studio Ninja as now. No connector or prefill button for Studio Ninja. Later leads move to our CRM.
- 2026-12-31 — Romantic places article: grouped by feeling, no ranking. The High Line and Grand Central are out (owner: never photographed there, wouldn't pick them), Arlo Williamsburg stays (one proposal at its Water Tower Bar). SAGA (70 Pine St) is named in the text, but the couple's photos are private: only a photo of the view may be used. Edge sells a private proposal, 45 minutes before opening, price on request (edgenyc.com, checked 2026-12-31).
- 2026-12-31 — "7 Most Dangerous Proposal Mistakes" keeps its title and address; the text has only mistakes the owner has seen. The advice to skip public proposals is removed: it went against the other articles.
- 2026-12-31 — Helicopter proposals: we had a request but never did one (owner), so the site doesn't promise them; the line is removed from the NYC article.
- 2026-12-30 — After comparing the finished spot pages: copy the Gapstow Bridge content file (`src/content/spots/gapstow-bridge.md`) for new places. It has the Bow Bridge block order, and each place in `details` is its own item and matches a card in `points`. Bethesda Terrace and DUMBO brought in line; a page-specific question may open the `faq`, and big places may have extra items ("How it goes" in DUMBO).
- 2026-12-30 — Bow Bridge is the model for every spot page (owner): same blocks in the same order, so clients always know where to look. In the content file: `answer` (the places + "Pick the place and the hour you like. We’ll make it work."); `details` in this order: the places, Morning, Daytime, Evening, People around (skip what we have no facts for); 4 seasons; `memory`; photos; `points` named "Spot N: …", 3–4 of them, the same places as in `details`; `faq` in the Bow Bridge order: which place, people around, permit, flowers or a setup, rain, will my partner see the photographer. A page may have more spots when the place is big (DUMBO has 6).
- 2026-12-30 — "Staged vs. Surprise Proposal" lives at `/blog/staged-vs-surprise-proposal/`; the cherry blossom article keeps its old slug without the `-2` (owner). Careful: on the old site `/services/…-perfect-proposal/` was Staged and `…-2/` was cherry blossom, and each redirects to its own article.
- 2026-12-30 — Movies in articles: name the film and the place, show our own photo from there. No film stills (copyright).
- 2026-12-30 — Articles (owner): no "Read more / Read next" lines at the end. Links sit inside the text, on words that say where they lead (never "link" or "here"). The "Keep reading" cards under the article stay.
- 2026-12-30 — Story cards in the blog block only (owner): the place in big type (12% of the card width; the part before the first comma), the couple's names under it, no month, no season icons (`placeFirst` in `StoryCard.astro`). The stories section, "More stories" and location pages keep the old caption: month, names, place. An unknown month is hidden with `hide_month: true`, never guessed.
- 2026-12-30 — Stories are open (owner): Justin & Anastasia, Troy & Tamika, Cameron & Brooke, Chris & Sharon join Ryan & Maddy (`draft: false`). Manny & Marla stays a draft until it has its own photos (it holds other couples' photos for now). The "Real proposal stories" block on the blog shows the 4 newest published stories and links to `/stories/`, instead of 4 portfolio photos without links.
- 2026-12-29 — One section, one cover format (owner): stories = vertical 4:5, blog = horizontal 3:2, locations = horizontal 3:2. Photographers' portraits stay as they are. Article cards are 3:2 everywhere now (home shows 3 per view instead of 4). The tops of location pages are 3:2 now (were 4:5), the tops of articles are 3:2 on tablets and phones, blog thumbnails on phones and "Nearby" cards are 3:2 too.
- 2026-12-29 — Admin: the crop of main photos is a frame you drag over the photo (owner: a frame, not a focal point). Our own Sveltia field `public/admin/crop-field.js`; the shapes per collection are `frames` in `public/admin/config.yml`: keep them in step with the site's tiles. It saves the same `position` ("22% 25%") as before. Other photos keep the Top–Bottom list.
- 2026-12-29 — Blog list (owner, agreed on a mockup): 3:2 photos because the covers are horizontal, first article large, then 3 in a row; 12 articles + the green tile fill every row (`pages/blog.json` → `grid`). Same grid on author pages. Phones keep the thumbnail list (`ArticleGrid.astro`, `ArticleCard.astro` → `lead`).
- 2026-12-29 — Home hero on narrow windows (owner): both photos stay and keep their shape at any width, they never stretch to the height of the text. From 940 px: text left, photos right. 700–939 px: the title across the top, text and photos under it. Below 700 px: one 7:5 photo above the title (`src/pages/index.astro`).
- 2026-12-29 — Story covers are 4:5 everywhere (owner): the stories list, "More stories", location pages and the top of the story. The mosaic with tiles of different shapes is gone (it cut heads off vertical photos). The list has equal tiles, 3 in a row; a green "Your story could be next" tile fills what is left of the last row (`StoryListPage.astro`, text in `pages/stories.json` → `cta_tile`).
- 2026-12-29 — Story tiles: the text stays on the photo (owner; text under the photo was tried). The photo is lifted by 14% (`--lift` in `StoryCard.astro`) so couples stand above the text; below it the photo's own ground continues, mirrored and blurred, under a see-through shade.
- 2026-12-28 — Header: where the phone number does not fit (768–1279 px) a phone icon stands next to the envelope (owner). Phones have the call button in the bottom bar.
- 2026-12-28 — New top of story and spot pages (owner): every cover is cut to 4:5, horizontal ones too; the text sits on the white page without the gray card, names bigger, normal-size button (`CoverHero.astro`). Replaces the square, 4:3 and gray card versions below. The gallery link says "See the gallery", without the number.
- 2026-12-28 — Vertical covers on story and spot pages: 4:5 in a narrower column instead of the square (owner, trying it on Justin & Anastasia). With 4 facts or fewer the facts go in one column, so the text card has no empty middle. Horizontal stays 4:3.
- 2026-12-28 — Footer layout (owner): tagline on the left in three lines, Studio, Contact and Follow us together on the right, no divider lines. Replaces the full-width row of 2026-12-27.
- 2026-12-28 — No address in the footer (owner): we go to the client. It stays visible on About, hidden in the business markup (home, About) and on the Google profile (owner: keep all three, and keep them identical).
- 2026-12-28 — Notes under the packages cut to two short lines (owner): ready in 5 days, and decor on request. The 24-hour price stays in the extras, rain in the FAQ.
- 2026-12-28 — Packages (owner): 20 / 50 / 75 edited photos (was 15 / 30 / 60). The video of the moment is filmed on a phone: +$70 in Basic, included in Best Seller and Best Value. The consultation line is gone from Best Value (everyone gets one). Bouquet shown as "$150, flowers + delivery", musician $450, champagne last in the list. Package prices did not change.
- 2026-12-28 — Area tile captions (`teaser`) name only places that are on the area page (owner). Change the caption when the places change.
- 2026-12-28 — Rooftops and decor (flowers, candles, LED lights, a message) can be ordered (owner): no price on the site, articles say “send us a request” with a link that opens the form.
- 2026-12-28 — Permits (owner): the client decides whether to get one and carries the responsibility; if they ask, we apply for it. Terms, pricing FAQ and the cherry blossom post say the same. The client pays the permit fee on top of the package; packages don’t include it (owner confirmed).
- 2026-12-28 — Home area tiles open the area pages, not the form (owner). An area without a page (Upstate) still opens the form with the area filled in; so do all tiles on the live build while `/locations/` is hidden (`src/lib/launch.mjs`). Turn on `hub` for an area and its tile switches by itself.
- 2026-12-28 — A plain `[text](#plan)` link in an article opens the inquiry form (PlanModal listens to `a[href="#plan"]`).
- 2026-12-28 — Articles (owner): we share ideas, we don’t promise services in them; no candles or decor on the Brooklyn Bridge (decor with a view of it, or a walk in DUMBO). Botanical gardens in the cherry blossom post: they ask for a permit; going without one is the client’s own risk and responsibility, we can help apply.
- 2026-12-28 — Questions and answers in an article always use the FAQ block (`faq` list + `type: faq`), never plain headings (owner). The Christmas article was the only one built differently; now it matches and has FAQ markup for search.
- 2026-12-28 — Tone of location pages (owner): the client chooses any time and any place, and we make it work. No "best" or "ideal" time or spot, no warnings that add stress. Say what each time or spot gives, add only the few things worth knowing (permit, tickets) and how we handle them. The 44 spot pages still have `best_time`, `crowds_summary` and `honest` texts written the old way: rewrite them, starting with the first 7 spots, together with Eugene's voice answers.
- 2026-12-28 — Spot pages: new fields `details` ("Proposing at …": times of day, people around, how it goes) and `memory` ("A proposal we remember") with an optional `memory_photo` (only a photo of that same couple), filled from the owner's voice answers; they replace `honest` page by page. Hero labels on all spot pages are now "Time of day" and "People around". DUMBO is the first page done.
- 2026-12-28 — Green / yellow / red marks for the 44 location pages (owner): green = text and own photos both done, yellow = one of the two, red = neither. Shown in the list on `/map-test/` with what is left; counted from the spot files on every build (`src/lab/spot-status.ts`). Photo descriptions and open [[Owner: …]] questions count as text.
- 2026-12-28 — Phone copies of photos moved from `public/images/…/photo.w800.webp` to `public/w800/…/photo.webp` (owner: the admin should show only originals). In the admin a copy was picked instead of the original, and the live build stopped. The site still picks the size by itself (`srcset`). A link to an old-style copy is changed to the original by `scripts/optimize-images.mjs`.
- 2026-12-28 — Better photo quality (owner): long side 1600 → 2000 px, WebP quality 78 → 86, and the 800 px copy is made from the upload instead of the compressed photo. 141 photos rebuilt from the uploads kept in git history, 800 px copies remade for all. Bigger uploads give more detail: 2400 px or more.
- 2026-12-28 — The top of a story looks like the top of a spot page (owner): one component `src/components/CoverHero.astro` (photo + text card + facts + button). Story facts come from the `meta` line (split by " · " into When / Visiting from / Package), the place (links to its guide) and the photo count.
- 2026-12-28 — Map of all spots is a test page on the draft only, `/map-test/` (owner: not in the coming launch, we will think where to put it). Code in `src/lab/`, the route is added in `integrations/indexing.mjs` only when hidden sections are shown, so the live build has no map code. MapLibre + OpenFreeMap: free, commercial use allowed, no key, no cookies, but no uptime guarantee; if tiles fail, the text list stays. Pins come from `coords` in `src/content/spots/*.md` (spots with `page: true`).
- 2026-12-28 — Header is identical on every page (owner): the button always says "Plan my proposal" with a fixed width, so the menu does not shift. On spot pages it scrolls to the form on the page; Thank you keeps "Real stories".
- 2026-12-28 — The cover on story and spot pages follows the photo (owner): vertical = square (picked after comparing 3:4, 4:3 and square on temporary pages; 3:4 left a hole in the text block), horizontal = 4:3; same title size in both. Replaces the uncropped story hero and the fixed 4:3 spot hero of 2026-12-14. Lists and cards unchanged.
- 2026-12-28 — Photos inside articles, stories, location pages, portfolio and the viewer have square corners (owner), one setting: `--r-photo` in `tokens.css`. Covers (page heroes, cards) keep their rounding.
- 2026-12-28 — One vertical 3:4 card for stories and locations plus square photo corners was tried on draft (`ae835ec`) and fully reverted: the owner wants to discuss first, starting with the main photo on the story page.
- 2026-12-28 — Eugene's portrait is in (owner's photo, 1179 px): a 4:5 crop for his card and a close-up headshot for round photos (`portrait` in `authors/eugene.json`: About, article authors). Both are under 1200 px, allowed by name in `scripts/optimize-images.mjs`.
- 2026-12-28 — No proposal counts on spot pages (owner): the photos are the proof, small numbers look weak next to "300+" and had to be updated by hand. `shoot-counts.json` is deleted. This replaces the decisions of 2026-12-24 and 2026-12-27 about the counts. The DUMBO text keeps its own line.
- 2026-12-27 — Big form (owner): same changes as the short one. No contact method or best time; smaller fields, red stars and no "(optional)", calendar on click, the idea field has the same label. The four questions of step 4 stay for now. Home, Privacy, /thanks/ and the hiring guide no longer promise a choice: we always email and text, and call only after agreeing on it with the client (or the client calls us). The Worker still accepts `contact_method` / `contact_time` from pages opened before the change.
- 2026-12-27 — Short form on spot pages (owner): no "How should we reach you?" and no "Best time" (we email, text or call everyone ourselves), fields 42 px high like on the old site (44 px on phones), red star on required fields instead of "(optional)", a click anywhere in the date field opens the calendar.
- 2026-12-27 — No team photo on About (owner): the photo place is removed and the page opens with text.
- 2026-12-27 — Owner's answers: champagne is "price on request" (adds nothing to the total); "Kaple Inc." everywhere on the site instead of "Kaple Photo & Video"; Shakespeare Garden keeps "5" in `shoot-counts.json`, do not lower it from the content DB without asking.
- 2026-12-27 — Champagne extra is back (owner), as non-alcoholic with two plastic glasses: "*" by the name and a footnote with a link to Terms (`footnote` in `extras.json`), the same in Terms and the pricing FAQ. Replaces "champagne removed" in the entry below.
- 2026-12-27 — New Terms of Service from the owner's document; one legal name everywhere it matters legally, "Kaple Inc." (`legal_name` in `settings.json`: Terms, Privacy, business markup, llms.txt). No RAW files: "unedited JPEGs". We don't sell flowers or alcohol: the bouquet is shown as flowers + delivery (`price_note` in `extras.json`, the total still adds `price`), champagne removed. Free date change for weather only with an official storm warning or when it isn't safe.
- 2026-12-27 — No Governors Island page for now (owner: not a convenient place); page removed from the draft, the spot stays in the content DB.
- 2026-12-27 — Content DB: filter by several moods at once on the Shoots tab (owner), to pick example shoots for a client; a shoot must have every ticked mood.
- 2026-12-27 — No cookie banner, and analytics stays the same for visitors from Europe (owner). The only cookies are Google Analytics (live site only); New York has no law that asks for a banner; about 15% of last year's visitors came from the EU, UK and Switzerland. Look at it again before Google Ads or a Meta pixel; the lawyer can confirm together with Terms and Privacy.
- 2026-12-27 — Footer in one row (owner): tagline on its own line, then Studio (two short columns), Contact, Address, Follow us across the full width; Privacy and Terms moved to the bottom line. Phone and email appear once. The bottom line says "© year Kaple Inc." (`copyright_name` in `settings.json`, spelled as on the contracts); `legal_name` "Kaple Photo & Video" stays in the texts, Terms and markup.
- 2026-12-26 — Night pass before launch (owner asked for everything: SEO, buyer's eyes, phone and tablet, design, motion, security, backups). Texts that contradicted the owner's rules were corrected on the site; Terms were not touched, the owner is agreeing them.
- 2026-12-26 — /thanks/ repeats the safe time the client typed ("We'll call you at the time you chose: …") instead of "within a few minutes": the partner may be next to them.
- 2026-12-26 — "Keep reading" under a post: 3 posts chosen by topic (`related` in the post), not the newest (SEO chat).
- 2026-12-26 — Phone numbers from abroad (owner: tourists leave them without the country code): a country code in front of the number in both forms, preselected by where the visitor is. No phone library: a short list of codes and our own rules.
- 2026-12-26 — Form, step 1 (owner): after "Yes, I have a spot" the visitor types a place or address in one optional field; the list of spots is gone (their spot may not be in it). `form_chip` removed from the spot files. The Worker still understands the old "Somewhere else" value.
- 2026-12-26 — Home video (owner OK): the cover is a frame of the video itself, and it starts muted.
- 2026-12-26 — Jessica is on the team (owner): `photographers/jessica.json`, `draft: true` until her portrait is in, so she does not hold the launch.
- 2026-12-26 — Google reviews (owner): not importing them, the count is kept by hand (37). Findings for later: all reviews come only through the Business Profile API (access request, up to 14 days); Places API gives 5 at most and forbids storing them; review stars in search are not shown for a business's own site.
- 2026-12-26 — Sales tax is not mentioned on the site (owner: a service). The studio is insured (owner): one line in the pricing FAQ. Press: in progress; no awards.
- 2026-12-26 — Articles and About say "your partner", not "she" (owner OK). Photo alts still describe who is in the photo.
- 2026-12-26 — Form protection: 5 requests a minute from one address (`ratelimits` in `wrangler.jsonc`), on top of the hidden field and the 3-second rule. Pages send a Content-Security-Policy (base-uri, object-src, frame-ancestors), Permissions-Policy, and HSTS on live. The admin script has an integrity hash: update both when the version changes.
- 2026-12-26 — Backups: `scripts/backup.sh` ([guide](how-to-backup.md)). `private/` had no copy anywhere before; Time Machine is not set up on the Mac mini.
- 2026-12-26 — Photographers' cards and alts show the first name only; the surname goes only into the photo's file name (owner). Portraits are cropped to the chest, 4:5.
- 2026-12-25 — Service area (owner: NY, NJ and CT): said once on the home page (new FAQ), in the hero line and in the business markup. New Jersey: open its area page early (38 shoots in the catalog). Connecticut: no page until there are shoots and places there.
- 2026-12-25 — Articles (owner OK): first rewrite the old ones Google already shows, new topics after. Same address, new text, the owner reads each one before launch. First: "How to Find and Hire a Proposal Photographer in NYC".
- 2026-12-25 — `/llms.txt` (owner OK) is built from `settings.json` and `packages.json` (`src/pages/llms.txt.ts`).
- 2026-12-25 — All design photos in `/images/draft/` are the studio's own (owner). They stay in that folder: on spot pages they still stand in for photos of the real place, so they are not given to Google as photos of it.
- 2026-12-25 — Sneak peek (owner): 5 unedited photos right after the shoot in Best Seller and Best Value, not in Basic.
- 2026-12-25 — The home hero photo is the studio's own (owner), moved to `/images/home/`. It is 934×1400, enough for its size on the page.
- 2026-12-25 — /pricing/ H1 "Proposal photography packages and prices in NYC" (SEO chat, owner OK).
- 2026-12-25 — No video on /thanks/ (owner): the partner may be next to them when it starts to play. Set `video_url` in `thanks.json` to bring it back.
- 2026-12-25 — Photographers: Eugene and Vlad; portraits are uploaded in the admin (Photographers). A new file there adds a card on /about/.
- 2026-12-25 — Daily rebuild: cron in `wrangler.jsonc` + `scheduled()` in the Worker call a Cloudflare deploy hook (`DEPLOY_HOOK_URL`, live only). Guide [how-to-daily-rebuild.md](how-to-daily-rebuild.md).
- 2026-12-25 — Pre-launch SEO check (SEO chat): sample photos are not given to Google as ours, stories have the studio as author, 12 old posts got full search descriptions (`seo.description`), a site icon was added. Report: `private/analytics/research/2026-12-26-prelaunch-seo.md`. Speed is changed only after a talk with the owner.
- 2026-12-25 — Photo names and alts: the manager renames new files before upload (place, what happens, number) and writes the alt by a formula; photos already on the site keep their names. Guide `docs/how-to-name-photos.md` — owner asked for it.
- 2026-12-14 — Gapstow Bridge and Bethesda Terrace laid out like Bow Bridge (owner): sample gallery photos (vertical and horizontal) with a yellow note, 4 Spots placeholders. Bethesda keeps no rain block, it is the covered backup itself.
- 2026-12-25 — Photo rules on spot pages: we state the place's official rule with a link when it was read there, and how we work (one handheld camera, no setup). Where the official rule asks for a permit, the page says so. Conservatory Garden: the Conservancy's FAQ asks for a wedding permit for a proposal. The Met and the Public Library: the proposal is on the steps, not inside.
- 2026-12-25 — Telegram copies of requests stay on until the CRM is ready (owner); Telegram is named in Privacy.
- 2026-12-25 — Spot ideas (owner): we do not promise "2–3 places" to everyone. The client brings a place or picks one on the site; if they ask, we recommend one. Applied to all pages and the form.
- 2026-12-25 — Every area with spot pages has its own hub now (`hub: true`), so breadcrumbs no longer lead to a 404. Spots without a page (`page: false`) are cards without a link (`spotHref` returns null). On the live site, story links into hidden sections become plain text.
- 2026-12-25 — Phone hero shows one photo (250 px high) so the title is on the first screen (owner). Reviews stay below pricing until the lead data says otherwise.
- 2026-12-25 — Privacy: no ads are running (owner), so ads are not mentioned; add them back before starting any. 
- 2026-12-25 — Rain (owner): rain is not a reason to move a proposal; we shoot in it with umbrellas, a covered place is only a plan B. Free date change only when a storm makes it unsafe. Spot pages say this instead of naming a backup we have not checked. Decks: free date change if clouds hide the view.
- 2026-12-25 — Changes by the client (owner): cancel free 5 days ahead, later the fee is 50% of the package; one free move with 2 days' notice, with a 50% deposit when the date moves, not returned if they cancel after that. Phone video can be added on the day, a videographer with an edited film at least 2 days ahead.
- 2026-12-25 — Finding each other (owner): the place is agreed in advance, the client sends a Google Maps pin, the photographer comes early and can text or share location. We do not promise a photo of the spot.
- 2026-12-25 — GA lead event is `generate_lead` with only the form name (`plan` / `spot`), sent by `trackLead()` in `src/lib/lead-form.ts`; it replaces the unused `lead_submit`. GA runs on the live site only.
- 2026-12-25 — Seasonal posts: `home_months` in the post (also in the admin) sets when it may be on the home page. Decided at build time, so the live site needs the daily rebuild (TODO, Next).
- 2026-12-25 — The Privacy line under the forms and the "Did you mean …?" email hint are in `form.json`; the hint only asks, a second press sends the address as typed.
- 2026-12-24 — Home title "Surprise Proposal Photographer NYC | proposal.photo" (best query by impressions, agreed in the SEO chat as the owner asked). Every post links to /pricing/ once in the text, with varied link texts.
- 2026-12-24 — Owner's answers to the pre-launch list: 300+ proposals everywhere; permits are arranged by us and paid by the client; decor, tickets (also the photographer's) and fines caused by the client are extra; Zelle, Venmo, cash, credit cards; galleries kept at least 1 year; no fixed deletion date for client data; calls answered 24/7; no studio visits line; no separate legal name, "Kaple Photo & Video" stays; launch in January.
- 2026-12-24 — Lateness rule (owner): the photographer comes 10 minutes early and waits until the end time in the contract while the client is in touch; no contact for 15 minutes after the start = the session is missed.
- 2026-12-24 — Pricing extras move with the selected package (owner). Changes the 2026-12-05 rule "a switch affects only its own card": extras now sit on the selected card only.
- 2026-12-24 — Contacts come before the optional questions; the client chooses Text, Email or Call (Email by default, the safest for the secret) and /thanks/ repeats that choice.
- 2026-12-24 — "From $450 + travel" on New Jersey and Long Island spot pages (owner; `outside` in `locations/[area]/[spot].astro`).
- 2026-12-24 — Proposal counts on spot pages: `src/content/shoot-counts.json`, numbers from the content DB without names, shown from 5 up. Update them by hand when the DB grows.
- 2026-12-24 — "Change" in the form's package line keeps removing the package (owner said no to changing it).
- 2026-12-16 — Bethesda Terrace is final (owner): own photos, cover and 4 named spots entered in the admin; draft notes removed.
- 2026-12-16 — Spot "The Lake" renamed "San Remo" (owner): URL `/locations/central-park/san-remo/`, file `spots/san-remo.md`. No redirect: location pages are not live yet.
- 2026-12-16 — San Remo stays its own page (its photos are of the San Remo view); The Lake gets a new separate page about the water and rowboats; DUMBO laid out like Bow Bridge (owner). Both have sample gallery photos and Spots placeholders until the owner fills them in the admin.
- 2026-12-19 — Share images (Open Graph): every page gets its own 1200×630 JPG made at build time (`src/lib/og.ts` + `src/pages/og/[...card].jpg.ts`, satori + sharp, fonts from `@fontsource/*` .woff). Brand template approved by the owner: home, pricing and blog differ; spots, areas, stories and posts use their cover. Text sits in the middle so WhatsApp's square crop keeps it. JPG, not WebP (WhatsApp/Facebook). On draft builds `og:image` points at the draft host so previews can be tested; other pages fall back to the home card. `og:image` carries `?v=<hash>` (design version `OG_VERSION` in `src/lib/og.ts` + card content): messengers cache previews by image URL, so bump `OG_VERSION` after a design change.
- 2026-12-19 — Story subtitle (`title`) never repeats the couple's names, which are already in the H1: "A surprise proposal in Times Square" (owner).
- 2026-12-17 — Google Analytics 4 on the new site: the old site's tag `G-HXDWWB1MGK` (same GA4 property, so history continues) in `BaseLayout.astro`, live build only (`isProduction()`), so draft visits are not counted. The old site's two GTM containers are not moved (owner asked for GA only).
- 2026-12-16 — 34 more location pages from the places in our shoots (owner's list), same layout as Bow Bridge; `gantry-plaza` stub replaced by `long-island-city`; new pages have no form chip (Top of the Rock and Edge keep theirs). Content DB: every real place is a spot (id = site slug), shoots linked through `spot`, place names cleaned; Pebble Beach shoots count as DUMBO (owner). Places without a page: docs/locations-future.md.
- 2026-12-16 — 5 new location pages picked by the number of our shoots in the content DB (owner): Asbury Park and Hoboken (new-jersey), Rockefeller Center (manhattan), Shakespeare Garden (central-park), Domino Park (brooklyn). Same layout as Bow Bridge; permits and rain backups outside Central Park left as [[Owner]] checks.
- 2026-12-14 — Locations SEO pass (pre-launch, the old site had no location pages, so no redirects): URLs stay `/locations/{area}/{spot}/`. Titles: hub "Best places to propose in NYC", area "{area} proposal: best spots and times", spot "{spot} proposal in {area}" (from Search Console: "proposal locations in new york" pos. 8, "marriage proposal in central park", "bethesda terrace proposal"). Area H1 "Where to propose in {area}"; spot H1 stays the name (design). Spot schema `TouristAttraction` only (a bridge is not a Park). Links to areas without a page go to `/locations/?area=…#spots`, spots without any page show no link (no 404s). Blog posts link to the spot pages; `inline()` turns links into hidden sections into plain text, so they appear on live with the locations launch.
- 2026-12-14 — Build clears Astro's content cache first (`npm run build` removes `node_modules/.astro` and `.astro/data-store.json`): the Cloudflare build kept an old content store, so a new schema field (spot `points`) came through undefined and draft builds failed from 48a082a to 6e6c0e5. Also the optimize workflow skips `public/images/brand/` (the 512 px logo PNG was flagged as too small on every run).
- 2026-12-14 — Admin Location photos: each location has "View on Live Site" (opens its page on the draft), via a hidden `area` field and `preview_path`; tested on a throwaway branch (a save keeps every other field). Bow Bridge gets 4 yellow Spots placeholders like Gapstow — owner.
- 2026-12-14 — Locations in the header and footer menu (after Portfolio); still hidden on the live site by V2_SECTIONS, the menu drops the link there automatically. With six items the phone number hides below 1280 px — owner: put the locations section on the draft.
- 2026-12-14 — Location guides: the main photo sits in a 4:3 frame (at least 4:3; a little taller only if the text card beside it is taller, e.g. at 1024–1199 px; the text card was tightened to fit; owner tried an uncropped version, then asked for 4:3; Crop places the couple), while the Spots on site cards use each photo's own ratio — owner: a vertical upload was cut into a horizontal frame. Same variant drawn on the design canvas under the approved Bow Bridge page.
- 2026-12-14 — Location guides get "Spots on site" (`points` in the spot data: name, 1–2 lines, photo): cards in a band near the bottom, above the FAQ, in place of the stories band (stories show only on spots without points; owner 2026-12-14), last item in the page menu; editable in the admin (Location photos). One page per location keeps the topic; the spots inside it support it instead of competing — owner: a location like Gapstow has 3–4 different spots, show people more photos. Gapstow has 4 yellow placeholders.
- 2026-12-14 — Admin collection "Location photos" (`locations` in `public/admin/config.yml`): the owner's team adds photos to the location guides themselves (main photo, gallery, rain photo, draft notes; only spots with `page: true`). Texts stay with Claude. Tested on a throwaway branch: a save keeps every other field (Sveltia only reorders keys inside objects) and the build passes — owner: "we'll add the photos by hand".
- 2026-12-14 — No deposit: the signed contract holds the date, payment after the shoot; a deposit only when the shoot is less than 24 hours away. Reply time: within minutes on weekdays 8 a.m.–5 p.m. New York time, longer evenings/nights/weekends and on holidays (Jan 1, Memorial Day, Jul 4, Labor Day, Thanksgiving, Dec 25; Dec 24/31 and other federal holidays not counted — owner); the thanks page picks the text by the visitor's current New York time (`reply_hours` in `src/content/pages/thanks.json`, script in `src/pages/thanks.astro`) — owner.
- 2026-12-14 — Story links: the owner's "[LINK → packages]" becomes a link to a matching blog article (Claude picks it; /pricing/ only if no article fits); the spot guide link comes first wherever a location page exists. Pricing is linked from every page already, so story links help articles and locations more — owner OK, to be reviewed later.
- 2026-12-14 — Story covers: one photo everywhere (no separate list photo). Horizontal covers are recommended; a vertical one gets a "Crop for the stories list" choice (top/upper/center/lower/bottom → object-position) in the admin. The story hero shows the cover uncropped (wide layout for horizontal, narrow column for vertical) — owner: the list and the story must show the same photo, keep the mosaic list.
- 2026-12-14 — Stories the owner sends already have the couple's consent, and their text is published as sent (no rewriting): Claude only lays it out (sections, photo slots, links, URL by the naming rule) — owner.
- 2026-12-14 — Admin sign-in by username and password (owner: one account for the owner, one for the manager; no GitHub for users): Sveltia CMS Additions Worker `proposal-photo-cms-auth` (tools/cms-auth). GitHub stays under the hood (the site is built from it; free version history). Rollback is done by Claude on request (History panel shows versions; no one-click restore in Sveltia).
- 2026-12-14 — Content admin now, before launch (owner): Sveltia CMS at /admin/ for stories and blog posts (text, photo placement, SEO fields); commits to `draft`, sign-in with the owner's GitHub token (no OAuth app); live only via PR to main. Overrides the 2026-11-28 "no admin before launch" decision.
- 2026-12-14 — Stories must not compete with location pages (many proposals happen at the same spot); the location page owns "{spot} proposal" — owner. So: story URL and SEO title start with the names, not the spot; the story links to its spot guide with the anchor "{spot} proposal guide"; story filter pages (/stories/central-park/ etc.) are noindex, follow and out of the sitemap; noindex pages now use "noindex, follow" in production.
- 2026-12-14 — Stories section opens on the live site with the first real story (removed from V2_SECTIONS; all sample stories are `draft: true`). Story URL: `/stories/{first names}-{spot}/`, e.g. `/stories/nick-and-philip-gapstow-bridge/` (names first, no word "proposal", see the next line); no date (dates make pages look old and add nothing); one name if we only know one; add the year only if two stories would get the same URL — owner asked, Claude proposed per the spec.
- 2026-12-11 — Manager's photo pickup covers location photos only: the proposal on one knee with the place visible, plus photos of the place without people; no couple portraits, no couple stories for now — owner.
- 2026-12-04 — Analytics access: read-only service account `ga-reader` in Cloud project `proposal-photo-analytics`, used via impersonation (Google blocks the gcloud app for the Analytics scope); weekly snapshot on Mondays, files stay on the Mac mini — owner asked for weekly data and analysis.
- 2026-12-03 — Photo credit in markup: creator Eugene Krasnaok (copyright © Eugene Krasnaok, credit "Eugene Krasnaok · proposal.photo"); no license badge — owner. A story by another photographer will need its own credit when the `photographer` field exists.
- 2026-12-03 — Central Park fall/winter post rewritten by an editor to the article structure (short answer, question H2s, FAQ, SEO title and description); open checks: Cherry Hill closure and Bethesda Fountain restoration before publishing, family portraits after the proposal, the 20–30 minute arrival advice — owner.
- 2026-12-03 — Business markup: type Organization + ProfessionalService; geo and hours (24/7) taken from the Google Business Profile; socials @proposal.photo (YouTube @proposalphoto); temporary logo PNG until a real logo; Eugene's job title in markup = "Proposal photographer · founder" for now — owner.
- 2026-12-03 — Structured data audit done ([seo-schema-audit.md](seo-schema-audit.md)); `llms.txt` added to TODO with medium priority (Google ignores it, other AI assistants may use it); no rating markup on the business (Google treats own reviews as self-serving); FAQPage kept although Google dropped FAQ rich results in 2026-05 — owner asked for the audit.
- 2026-12-03 — Old article galleries moved: 44 photos (originals from the old site, new descriptive alt texts) in `public/images/blog/gallery/`, placed as `photos` rows through the text (text column 700 px; horizontals one per row at 700 px, verticals in pairs across 700 px, a single vertical centered at half width — owner) of the 10 posts that had a gallery; a photo already used as the post cover is skipped — owner.
- 2026-12-03 — Pages checked against the v0 mockups (`design/v0/pages-v0/`) and aligned: article hero as a full-width mist band (text left, cover right), portfolio hero width, home guides heading size, legal title size, 404 main button calls the studio, help bands use the mockup copy ("Need help picking a spot?"). Note: in the mockup files, text without its own font falls back to Times 16px; that is a mockup artifact, the site keeps its body font — owner asked to match the mockups.
- 2026-12-03 — v0 sells photo-only packages: the "Photo + setup" tab is hidden (`"hidden": true` in `packages.json`), setup mentions removed from the pricing and home copy. Setup data and `/setups/` stay for later — owner.

- 2026-12-03 — `/portfolio/` is one page: a denser grid (4 columns, every 7th photo big), 18 photos first and a "Show more" button, no numbered pages (overrides SITE-V0 §4 "9 per page") — owner: a gallery reads better as one long page.
- 2026-12-03 — All 23 demo blog posts deleted; the blog has only the 18 real articles from the old site — owner (demo texts were invented and confused the draft).
- 2026-12-03 — Old service page `/services/professional-photographer-in-new-york-new-jersey-connecticut/` → 301 to home — owner; Search Console: 0 clicks, 8 impressions in 16 months, outdated prices.
- 2026-12-03 — Old articles moved from the old site with their texts as published and their cover photos (`public/images/blog/`); pinned to home: Christmas 2026, Central Park fall/winter, how to find a proposal photographer (commercial guides, SPEC update 2 §5). Old portfolio gallery reused on `/portfolio/` without the 6 city-only shots and 4 review screenshots — owner asked to reuse the old site's photos.
- 2026-12-03 — Home reaction video = YouTube `L1GzpBzSkxU` (youtube-nocookie), loaded only when the dialog opens. Portfolio shows the old site's gallery photos (photo only) until the shoots DB export.
- 2026-12-03 — Site v0 replaces the v1 page list: home, portfolio (new), pricing, blog + posts, about, 404, privacy, terms, thanks. Spec and mockups in `design/v0/` (translated to English). Links to pages v0 doesn't have open the quiz or go to `/portfolio/`, not plain text — owner's v0 spec.
- 2026-12-02 — Owner's SPEC update 2 applied (overrides the first design spec): packages Basic $450 / Best Seller $650 / Best Value $950, new extra "Photos in 24 hours" +$100 (included in Best Value), calculator V3 on home and /pricing/, new /about/ page, 13 reviews and a guides row on home, years counter (since 2009, +1 on January 31), photographer model. Home title kept long on purpose (SPEC §6.2, keeps the old site's keywords). Extra prices are still test values.
- 2026-12-02 — Author pages moved to `/blog/authors/<slug>/` (plural, like `/locations/`, `/stories/`, later `/photographers/`) — owner; the old site had no author pages, so no redirects needed.
- 2026-12-02 — Launch in two steps: v1 shows only home, pricing, privacy, terms, thanks, 404 and the blog; locations, setups and stories stay hidden until v2 ([launch-pages.md](launch-pages.md)) — owner: get a first version live sooner.
- 2026-12-02 — Content DB: new moods "Indoor" (proposals made inside) and "On the boat" — owner's request.
- 2026-12-01 — Content DB moved from a Claude artifact into the project as a separate internal Worker + D1 (`tools/content-db/`), login/password for Eugene and the manager, not connected to the site — owner: internal work first, shoots go to the site step by step later. Deployed by hand from the Mac mini.

- 2026-12-01 — Business know-how (photographer guide + example photos) kept only on the Mac mini in `private/`, not on GitHub — owner: no public access to it.
- 2026-11-30 — Photographer on-site guide started in `docs/photographer-guide.md` (from the owner's notes); payment questions always go to the manager or Eugene — owner's process.

- 2026-11-29 — Telegram inquiries go to the owner's personal chat for now; group chats later (Backlog) — owner's decision.

- 2026-11-29 — Photos cached for 7 days — they were revalidated on every visit and appeared late while scrolling.
- 2026-11-29 — Telegram copy of every inquiry via a bot — owner wants instant notifications; works before the domain move, unlike email.
- 2026-11-29 — One phase numbering in TODO.md + Backlog table + this knowledge base — two phase lists were confusing.
- 2026-11-29 — D1 database for inquiry copies; the Worker creates the table on first use — nothing is lost if email fails.
- 2026-11-29 — Cloudflare Email Service instead of Resend — one fewer outside service, free for verified addresses.
- 2026-11-28 — Decap admin and OAuth Worker removed — new structure spec: no admin before launch, content via Claude.
- 2026-11-28 — Structure spec (`site-structure-spec.md`) replaces the old page list; URLs with trailing `/`.
- 2026-11-28 — Photos: 1600 px long side — owner's decision. (2000 px since 2026-12-28.)
- 2026-11-28 — Repo made public, `main` protected — owner's decision.
- 2026-11-28 — Cloudflare Workers (static assets) instead of Pages — Cloudflare's recommendation for new projects, free for static.
- 2026-11-28 — English only; AI crawlers (search and training) allowed; map and analytics postponed — owner's answers.
- 2026-11-28 — Order: technical part first, then pages from the design — owner's decision.
- 2026-12-02 — Old site migration: keep `/` and `/blog/`; old `/services/` articles move to `/blog/{short-slug}/`; `/review*` and Cyrillic pages are dropped with 301 to `/stories/`. Map: `docs/old-url-map.md`.
- 2026-12-05 — Content DB: minimum password length lowered from 10 to 4 characters — owner's request (the lockout after 8 wrong tries in 15 min stays).
- 2026-12-05 — QA fixes (owner OK): pricing extras switch only their own card; no "incl. …" line under the price (price flashes instead); price stays on top; tablets 700–1023 px get one full-width two-column card; hero reviews link says "5.0 · 35 reviews" and scrolls to on-site reviews; Google reviews URL in the official Maps URLs format (works on phones); two-stroke $ in Newsreader kept; `scrollbar-gutter: stable` so modals don't shift the page.
- 2026-12-05 — /portfolio/ grid: masonry columns (3 from 768 px, 2 on phones), no cropping. Justified rows were tried first, but portraits came out too small (owner). Script deals photos into the shortest column so the newest stay on top; CSS columns without JS.
- 2026-12-08 — Content DB: new field Setting (spot / restaurant / at home / boat / venue). Indoor/outdoor stays a mood; non-spot shoots go to their own site pages (restaurant, boat, at home), not to location pages — owner agreed to try.
- 2026-12-11 — First wave of location pages on the draft (owner: prepare locations and couples now): Bow Bridge, Gapstow Bridge, Bethesda Terrace, The Lake, DUMBO waterfront; hubs Central Park and Brooklyn. Picked by the number of consented shoots. `/locations/` and `/stories/` stay hidden on live (`V2_SECTIONS`). Spot gallery photos are not cropped. Bethesda Fountain is off for restoration (expected into 2027): recheck the Conservancy alerts before opening the page.

## 8. Incidents
- 2026-11-28 → 2026-11-29 — GitHub account `krasnaok` flagged (repo 404 for others, Cloudflare builds failed). Restored after support; `gh auth login`, pushed commits, re-ran builds.
