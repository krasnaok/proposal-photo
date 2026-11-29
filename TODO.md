# Project TODO (per the spec, section 14)

Legend: `[x]` done, `[~]` in progress / waiting on the owner, `[ ]` not started.

## Phase 0. Preparation
- [x] Ask the owner the questions from section 2 — answers received 2026-11-28 (see below)
- [~] Get the design and materials — *the design and page names are in progress; meanwhile we're doing the technical part*
- [x] Make a list of missing data (`TODO-DATA`) — see below
- [x] Check that Node.js, Git, and Claude Code are installed on the computer
  - Node.js updated to v26.13.1 (LTS); Astro 7 requires ≥ 22.23.4
  - Git 2.53.0 is installed; commit author in the project: `krasnaok` + GitHub no-reply email (personal email is not exposed)
  - GitHub CLI is installed, signed in to the `krasnaok` GitHub account
  - Claude Code: runs through the Claude app (desktop)
- [x] Accounts: GitHub (`krasnaok`) and Cloudflare — created
- [~] Find out who the domain registrar is and how to get DNS access — *the domain currently points to another site; access will come later (needed by phase 7)*

## Phase 1. Project skeleton ✅
- [x] Create an Astro 7 project, set up the folder structure (sitemap; URLs switched to a trailing `/` by the structure spec)
- [x] Create a GitHub repository (private `krasnaok/proposal-photo`), branches `main` and `draft`
  - The repository was made **public** (owner's decision); `main` is protected: changes only via Pull request, no deletion or history rewriting
- [x] Connect Cloudflare: production from `main`, draft from `draft`
  - Production: https://proposal-photo.krasnaok.workers.dev (until the domain is moved)
  - Draft: https://draft-proposal-photo.krasnaok.workers.dev
  - Chose **Workers (static assets)**: Cloudflare recommends it over Pages for new projects; free for static sites
- [x] Enable `noindex` for the draft and previews, check the headers — verified on Cloudflare 2026-11-28 (draft: header + meta + robots.txt; `*.workers.dev` is always noindex)
- [x] Write a "How to publish" guide for the owner — `docs/how-to-publish.md`
- [x] Show the empty skeleton on the draft URL and get approval — approved 2026-11-28

## Structure spec — Phase 1 skeleton (docs/site-structure-spec.md, received 2026-11-28)
The structure spec replaces the old page list. Its phases: 1 skeleton → 2 content via Claude → 3 CRM/filters/image sitemap → 4 admin after launch.
- [x] Theme (temporary, until the design): Cormorant Garamond + Instrument Sans, self-hosted; header/footer; mobile first
- [x] Shared components: spot/story/article cards, form block, breadcrumbs, FAQ accordion + schema, gallery (6 + "show more", lightbox), quick facts, honest-truth callout, setup badge, price card, reviews, tag filters, author box
- [x] Unique pages: Home, Pricing (tabs, canonical /pricing/), Setups, About, Thank you (noindex, `generate_lead` event), Privacy, Terms
- [x] Collections `locations` (area = `{area}/index.md`, spot = `{area}/{spot}.md`), `stories`, `blog` with Zod schemas; `src/content/settings.json` (prices, counters, reviews, FAQs, contacts, team)
- [x] Templates: Locations hub (client-side filters), Area (comparison table), Spot, Stories hub (tag filter), Story, Blog hub, Category, Article — with demo entries (`draft: true`, gray placeholder photos in `public/images/demo/`, draft site only)
- [x] SEO: titles ≤60 (content titles ≤43 + suffix), descriptions ≤160, breadcrumbs, sitemap + image sitemap, noindex pages removed from the production sitemap, schema (ProfessionalService on Home/About, FAQPage, BreadcrumbList, Article + author, Place + geo, ImageObject), spot quality gate (noindex until short answer, ≥6 photos, ≥300 words, no demo text)
- [x] URLs with a trailing slash (`/pricing/`), srcset (800 px copies), hero preload, lazy images
- [x] Form #book: 2 steps, stable field keys, UTM + page URL, spam trap → Worker `/api/inquiry` → D1 copy + email via Cloudflare Email Service → `/thank-you/` (tested locally: D1 saving, simulated email)
- [ ] Form go-live in Cloudflare:
  1. ~~D1 database~~ — done 2026-11-29: `proposal-photo-inquiries` (Eastern North America); the Worker creates the table on first inquiry. View: Cloudflare → Storage & databases → D1 → proposal-photo-inquiries → Explore Data
  2. Variables `INQUIRY_TO` (business inbox) and `INQUIRY_FROM` (e.g. forms@proposal.photo)
  3. *After the domain moves to Cloudflare:* Email Service → Email Sending → onboard proposal.photo; verify the INQUIRY_TO address (owner clicks the link in the confirmation email). Until then inquiries are only saved to D1
  4. Send a test inquiry
- [x] Owner approval of Phase 1 on the draft URL — approved 2026-11-29
- Delete before launch: demo entries (`draft: true` with "demo" in the text) and `public/images/demo/`

## Phase 2. Design system and templates
- [ ] Move colors, fonts, and spacing into shared settings
- [ ] Build the shared elements: header, footer, navigation, buttons, cards
- [ ] Build the templates: home, service, location, article, portfolio, contact, 404
- [ ] Check the mobile and desktop versions, show the owner, make revisions

## Phase 3. Content and images
- [x] Write the image-to-WebP conversion script (section 6) — `npm run images`: images-src/ → public/images/, 1600 px, quality 78, Latin file names, no EXIF/GPS; dimensions in src/data/images.json; `Photo` component (width/height, lazy, priority for LCP)
  - *Show the owner the file sizes on their real photos and adjust the quality if needed*
- [ ] Add the first pages and 3-5 test articles
- [ ] Move content over from the old site (if any)
- [ ] Replace every `TODO-DATA` with real data from the owner

## Phase 4. SEO and AI visibility
- [~] Meta tags, canonical, Open Graph on all templates — *the basics are in BaseLayout (title/description with length checks, clean canonical, OG, Twitter Card); hook up to the templates in phase 2*
- [~] Schema.org markup (section 7), check in Rich Results Test — *functions are ready (src/lib/schema.ts): business, Person, WebSite, Service, BlogPosting, FAQPage, BreadcrumbList; business data in src/config/site.ts = TODO-DATA; check after content is added*
- [x] `sitemap.xml`, `robots.txt`, AI crawler settings
- [~] Breadcrumbs, internal linking, FAQ blocks — *breadcrumbs are ready (component + markup); internal linking and FAQ come with the templates*
- [~] Redirects file from the old Tilda URLs — *the public/_redirects template is ready; waiting for the list of old URLs*
- [x] Bilingual setup and `hreflang` — not needed, the site is English-only

## Phase 5. Features
- [x] Admin panel — **removed 2026-11-28** per the new structure spec (`proposal_photo_site_spec.md`): no admin before launch, content is added as files via Claude. Admin is Phase 4 of that spec (after launch). Photo auto-optimization (GitHub Actions) stays.
  - Owner can delete later: GitHub OAuth App "proposal.photo admin" and the Cloudflare secrets `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET`
- [ ] Inquiry form (section 10), check delivery
- [ ] Map (section 11) — *postponed by the owner*
- [ ] Analytics and goals (section 13) — *postponed by the owner*

## Phase 6. Quality check
- [ ] Lighthouse and PageSpeed on mobile: targets from section 7
- [ ] Check all links and images (none broken), 404 pages, and redirects
- [ ] Count the files in the build and the headroom left under the hosting limit
- [ ] Check accessibility and test on real devices
- [ ] Check that production has no `noindex` and the draft does
- [ ] Make a list of all issues for the owner and fix them

## Phase 7. Launch
- [ ] Get an explicit "yes" from the owner to go live
- [ ] Connect the main domain to Cloudflare (step by step; the owner changes the DNS)
- [ ] Enable HTTPS, check `www` and non-`www`, redirect to one version
- [ ] Publish `main`, check that the site works
- [ ] Verify the site in Google Search Console, submit `sitemap.xml`
- [ ] Don't turn off the old Tilda site until we're sure the redirects and the new site work

## Phase 8. After launch
- [ ] Give the owner the guides: how to publish, how to add an article, how to request a change
- [ ] After 1-2 weeks, check indexing, Search Console errors, and speed
- [ ] Draft a plan for the first content tasks (articles, locations, FAQ)

---

## Owner's answers (phase 0, 2026-11-28)
- Site: **proposal.photo** (proposal photography). No shared design with other sites is needed.
- Site language: **English only** (no `/en/`, no `hreflang`).
- Design: in progress. The page list is roughly as in section 5 of the spec; the names will be different.
- Order of work: all the technical part first, then building the pages from the design.
- Domain: currently points to another site; we'll move it once we have access.
- Map and analytics: later.
- Cloudflare: account created, `proposal-photo` project connected.
- Main goal: the site as a **lead generator**.
- AI crawlers: both search and training crawlers are allowed (confirmed by the owner).

## TODO-DATA (what's missing)
1. Design (desktop + mobile), fonts, logo
2. Final list of pages and their names/URLs
3. Services and prices (or "on request")
4. Copy: about, FAQ, reviews (real ones only)
5. Contacts: email, phone, Telegram/WhatsApp, social media, address or shooting areas
6. Where inquiries should go: email / Telegram / CRM
7. Domain registrar and DNS access
8. Content from the old site to move over and a list of old URLs for redirects
9. Whether Google Business, Search Console, and Analytics are set up

## Blockers
- ~~2026-11-28: GitHub account flagged~~ — restored 2026-11-29, `gh` signed in again, commits pushed.
- *(history)* **2026-11-28: GitHub account `krasnaok` flagged** — profile and repo return 404 to others, Cloudflare can't see the repo (production build of PR #3 failed), `gh` CLI token invalidated. Owner enabled 2FA and contacted GitHub Support. After restore: `gh auth login`, push the local `draft` commits, re-run the Cloudflare builds.
