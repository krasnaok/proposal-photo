# proposal.photo — site version zero (v0)

Date: 2026-12-03. Mockups: the "proposal.photo" canvas, the 🚀 v0 row of boards (below the ✅ APPROVED row). An HTML export of every page is in `pages-v0/`.

v0 is the minimal working site we grow from. Anything not in the list below is not built in v0.

## 1. Pages

| Page | URL | Mockup (board) | Based on |
|---|---|---|---|
| Home | `/` | V0Home + V0HomeTail (bottom) | ND7 |
| Portfolio | `/portfolio/` | V0Portfolio | new: a grid of the best shoots |
| Pricing | `/pricing/` | V0Pricing | PagePricing |
| Blog | `/blog/` | V0Blog | BlogHome |
| Post | `/blog/{slug}/` | V0Post | BlogPostV1 |
| About (instead of Contact) | `/about/`, contacts at `/about/#contact` | V0About | PageAbout |
| 404 | any unknown URL | V0404 | Page404 |
| Privacy Policy | `/privacy/` | V0Privacy | required: the form collects phone and email |
| Terms of Service | `/terms/` | V0Terms | |
| Thanks | `/thanks/` | V0Thanks | after the form is sent |
| Mobile menu | — | V0Menu | |

Phone and tablet: take them from the approved boards of the same pages (Pricing 768 and 390, mobile menu). The other pages are responsive: checked at 1440, 768 and 390 with no horizontal scrolling.

## 2. Header and footer (the same on every page)

- **Header:** Portfolio · Pricing · Blog · About. On the right: the "Plan my proposal" button (opens the quiz), phone, email icon.
- **Mobile menu:** the same 4 items with captions (Portfolio — Real proposals we photographed; Pricing — Packages from $450; Blog — Planning guides; About — Team and contact).
- **Footer:** tagline "Secret proposals, from the plan to the photos." · Studio column (Portfolio, Pricing, Blog, About) · Legal column (Privacy Policy, Terms of Service) · Contact, Follow us, Address.
- WhatsApp is not used anywhere.

## 3. Links to pages that v0 does not have

Location pages (`/locations/…`), stories (`/stories/…`), setups (`/setups/`), blog categories and the author page are **not** in v0. The v0 mockups already account for this:

- Area tiles, idea cards (rooftops, sunset, winter, spring, rain) and the "from another city / for someone else" cards on the home page **open the quiz**. If the link makes the area or idea clear, pass it to the quiz as a preselection.
- The "All locations" link on the home page is removed.
- All links to stories go to `/portfolio/`, link text "See our portfolio".
- The author name in a post links to `/about/`.
- Post texts must not link to `/locations/…` while those pages do not exist.
- Pre-launch check: the site has no internal link that returns 404.

When the location and story pages appear, the links come back per the approved mockups (ND7, PageLocations2, PageHub, PageSpot3, StoriesL3, PageStoryV3).

## 4. Portfolio (new page)

- H1 "Proposal photography portfolio in New York", subtitle about real shoots.
- A mosaic of cards: photo, month, the couple's names, place. Data comes from the shoots database (see `HANDOFF.md`), only records with the "publish" status.
- In v0 the cards are **not links**: there are no story pages yet. No filters.
- Pagination, 9 cards per page.
- Later `/portfolio/` gets a 301 to `/stories/`, once stories exist.

## 5. Blog in v0

- All posts in one list, newest first, with pagination. No categories, topic chips or category pages (see SPEC-update-2, item 7).
- On the card and above the post title, only the reading time: words / 230, rounded up, "8 min read".
- Post breadcrumbs: Home / Blog / title. BreadcrumbList markup the same, without a category.
- "Keep reading" block at the bottom of a post: the 3 latest posts (except the current one), link "All guides" → `/blog/`.
- Posts are added as code (one file per post). WordPress is not used.
- Posts row on the home page: up to 3 pinned + newest (SPEC-update-2, item 5).

## 6. Redirects from the old site (301)

| Old URL | New |
|---|---|
| `/packages-2/` | `/pricing/` |
| `/contact/` | `/about/#contact` |
| `/portfolio/` | stays `/portfolio/` |
| `/blog/` | stays `/blog/` |
| `/services/{slug}/` (19 post URLs) | `/blog/{slug}/` |

Duplicates of old posts go to a single new post:

- `/services/cherry-blossom-season-in-new-york-city-romantic-scenery-setting-for-a-perfect-proposal-2/` → the same new post as the URL without `-2`;
- `/services/central-park-marriage-proposal-in-fall-and-winter-2/` → `/blog/central-park-marriage-proposal-in-fall-and-winter/`.

`/services/professional-photographer-in-new-york-new-jersey-connecticut/` is not a proposal post: decide with the owner (301 to home or to `/about/`).

After launch: submit the new sitemap in Google Search Console, watch for 404s for 2–4 weeks.

## 7. Taken from other documents unchanged

- Prices, packages, extras, rush editing: SPEC-update-2, items 3–4.
- Years counter (since 2009, +1 every January 31, computed on the server): SPEC-update-2.
- Home page texts: the V0Home mockup (the editor's texts are already inside).
- Quiz and form, the thanks page, FAQ markup: as in the approved mockups.
