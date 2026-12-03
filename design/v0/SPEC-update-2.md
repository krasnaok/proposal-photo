# proposal.photo — spec update no. 2 (December 2, 2026)

Supplements the "Layout spec (draft v1)". Where items conflict, this document wins. The current mockups are on the Claude canvas: ND7 (home), PagePricing ×4 and PageAbout.

---

## 1. New page /about/

Mockup: `PageAbout`. Header of the first type, like Setups.

| Block | Content |
|---|---|
| Hero | Breadcrumbs Home / About. H1 "The team behind your secret proposal", lead, buttons "Plan my proposal" (opens the form) and "Contact us" (anchor `#contact`). Team photo on the right (placeholder for now) |
| Who we are | Text about the studio and facts: "Proposals in New York since 2020", "Behind the camera: N years, since 2009" (counter, see item 2), "Proposals photographed" (placeholder) |
| Founder | Eugene's card: portrait, role, links to `/blog/authors/eugene/` and Instagram |
| Our photographers | Grid of photographer cards (portrait, name, where they shoot). Data from the `photographer` model, see item 7 |
| How we work | 4 points: there before you arrive, help choosing the spot, help with posing, photos in 5 days |
| Contact (`id="contact"`) | Email, phone, studio address, social links, form button |

- `/contact/` returns a 301 to `/about/#contact`.
- Add an About link to the footer, Studio column. Do not add it to the main menu.
- Markup: AboutPage + Organization/LocalBusiness. Photographers are Person.

## 2. Years-of-experience counter

- The owner has worked as a photographer since 2009 and has done proposals in New York since 2020. The counter counts years since 2009 ("behind the camera"); 2020 is written as a fixed year. The number grows every year on **January 31** (not January 1).
- Formula: `years = year(today) − 2009`. If today is before January 31 of the current year, subtract 1. Use the `America/New_York` time zone.
- Check: 2027-01-30 gives 17 years, 2027-01-31 gives 18.
- **Compute on the server or at build time**, so the number is in the finished HTML and Google sees it. If the site is static (SSG), it needs a daily rebuild, at least once a day (cron or deploy hook), otherwise the number will not update on January 31.
- It may also be recalculated in the browser, but only as a backup. Without JS the number must still be in the HTML.
- Where it is used: home, the "Who'll be hiding with the camera" block ("proposals in New York since 2020, and behind the camera since 2009: N years…"), and /about/, the facts block ("Proposals in New York since 2020", "Behind the camera: N years, since 2009").

## 3. Pricing block (calculator V3) — home and /pricing/

- On the home page the pricing block is replaced with the same one as on /pricing/ (mockups ND7 and PagePricing).
  - Clicking a card selects it.
  - Extras are switched on inside the selected card; the card's price updates right away.
  - Unselected cards show the hint "Choose this package to add extras".
- On phones, /pricing/ has a sticky total at the bottom (package + number of extras + sum + "Plan this"). On the home page the sticky bar stays the shared one (form button); the total is visible in the card itself.
- **New extra:** `{ id: 'rush', name: 'Photos in 24 hours', short: '24h delivery', hint: 'Edited gallery the next day instead of 5 days', price: 100 }`.
  - One price for all packages.
  - Sent with the inquiry together with the other extras.

- **"Photo only" packages (renamed, new prices):**

  | Package | Price | Includes |
  |---|---|---|
  | Basic | $450 | Plan and spot ideas, hidden photographer, up to 30 minutes and 1 location, 15 edited photos |
  | Best Seller | $650 | The same, up to 60 minutes and 1–2 locations, 30 photos |
  | Best Value | $950 | Up to 90 minutes and several locations, 60 photos, **all RAW files**, **24-hour editing**, consultation before the shoot day |

  - Best Seller always has a brass frame (`#B8893B`); there is no "Most chosen" badge anymore.
  - Selected card: green frame or ring and a dark button.
  - Prices are stored in one place (`PRICES`); "From $450" in the hero and in the form is computed from there.
- **Extras under every package (desktop).**
  - The "Add extras" block with switches sits in all three cards, pinned to the bottom, above the button. The switch rows in the three cards line up at the same height.
  - The set of extras is shared by all cards: switched on in one, it counts in the price of all three. Clicking a switch also selects its card.
  - Each package has its own extra prices. Video: +$55 / $110 / $180, bouquet $150, champagne $80, musician $400. These prices are test values for now; the owner will confirm them.
  - If an option is included in the package, its switch is on, muted green, labeled "included", and cannot be switched off. For now that is only "Photos in 24 hours" in Best Value.
  - In the package model this is a flag (for example `rushIncl: true`), so other options can be included the same way later.
  - On phones and tablets it is still one card (package chosen with buttons), with its extras below.

## 4. Turnaround and texts

- Standard: edited photos in **5 days**. Rush, in **24 hours**, is **+$100**. Included free in Best Value.
- Where this is written: the line under the pricing block ("Edited photos in 5 days. Delivery in 24 hours is $100 extra, or included in Best Value."; final home texts will come from the editor), the home FAQ, "How we work" on /about/, the "Edited photos in an online gallery" item on /pricing/.

## 5. Home: new blocks and FAQ

- **Hero:** under the buttons, the line "From $450 · ★★★★★ 5.0 · 35 reviews on Google". The link goes to the reviews block `#reviews`, not to Google. Pull the rating and review count from the Google Business Profile automatically, once a day.
- **Reviews** — a horizontal strip with ‹ › arrows. Desktop shows 3 cards, tablet 2, phone 1 with the edge of the next. 13 reviews in all: 3 from Google and 10 from the old home page. In the block header, the link "See all 35 reviews on Google ↗" opens the Proposal.Photo profile in a new tab.
- **"Guides" block (number 8 on the mockup).** H2 "Proposal planning guides", link "All proposal guides" → `/blog/`.
  - A horizontal strip with ‹ › arrows: up to 10 posts in all. Desktop shows 4, tablet 2, phone 1 with the edge of the next.
  - **Which posts to show — a hybrid scheme (SEO decision):**
    1. Each post's data (the post file, added as code) has a "Pin to home" field (yes/no) and a "Home order" field (number). WordPress is not used; when our own admin panel appears, these fields go there.
    2. Pinned posts come first, in order. Up to **3** pinned. If the owner marks more, the first 3 by order go to the home page, and the build prints a warning.
    3. The remaining slots up to 10 are filled with the **newest** published posts (by publish date), without repeating pinned ones.
    4. Result on desktop in the first screen of the strip: 3 pinned + 1 new. With no pinned posts — 4 new.
  - Why: pinned posts are the commercial ones ("Best places to propose in NYC", the Central Park guide, "how much a photographer costs"); they need permanent link weight from the home page. New posts reach the home page so Google indexes them faster.
  - **Required:** a post that leaves the home page is never left without links. Every post is always linked from: the `/blog/` page (all posts, paginated), its category page and the "Related guides" block (2–3 posts) at the bottom of other posts.
  - Card links are plain `<a href>` in the HTML the server returns (not loaded by JS after page load), so Google sees them right away.
- **FAQ:** added the questions "Will you help us pose after the yes?" and "When do we get the photos?". Mark up the whole home FAQ as FAQPage.
- The "Who'll be hiding with the camera" block ends with the link "More about us" → `/about/`.

## 6. SEO when moving from the old proposal.photo

1. **Redirects.**
   - Before launch, export all URLs of the old site (sitemap and crawl).
   - Make an "old URL → new URL" table and set up a 301 for each, blog posts first.
   - The old site (sitemap of 2026-12-03) has **19 post URLs**, all under `/services/...` (portfolio post type); there is no separate posts section. There are duplicates among them: two cherry blossom posts (with `-2` and without), `central-park-marriage-proposal-in-fall-and-winter-2`. Duplicates get a 301 to a single new post.
   - Old site pages: `/`, `/portfolio/`, `/packages-2/` → `/pricing/`, `/contact/` → `/about/#contact`, `/blog/`.
   - No old post may return 404.
2. **Home title** keeps the old keywords: "Secret / Surprise Proposal Photographer & Videographer in New York | proposal.photo". Meta description of 150–160 characters with "NYC", "hidden photographer", "planning".
3. Do **not** carry over the old "ABOUT" text from the home page. Its useful facts are already in the new blocks.
4. After launch: submit the new sitemap in Google Search Console and watch 404s and rankings for 2–4 weeks.

## 7. Groundwork for later (not in the draft, but account for it in the data model now)

- **Photographers.**
  - `photographer` model: `name`, `slug`, `portrait`, `bio`, `areas`.
  - Every shoot or story has a `photographer` field.
  - Later, `/photographers/{slug}/` pages with that photographer's shoots.
  - On /about/ the photographer cards come from this model.
- **Shoots admin:** see `HANDOFF.md` (shoots database, import of `proposals-db.json`).
- **Post categories and tags — postponed.**
  - For now all posts go in one list on `/blog/`. Topic chips on the blog index and category pages `/blog/{category}/` are **not shown** for now; the card and the space above the post title show only the reading time ("8 min read").
  - Reading time is computed automatically: words in the text / 230, rounded up.
  - Add optional fields to the post model right away: `category` (one category) and `places` / `seasons` (0–5 tags). They can be filled in now, but the site does not use them.
  - We turn them on when there are ~30 posts and at least 5 in each category. Then the owner approves the list of categories. Draft list: Places to propose · Ideas and setups · Planning · Keeping it a surprise · Costs · Weather and seasons.
  - Separate tag pages (`/tag/...`) are never made: they have too few posts, and Google sees such pages as thin. Tags work only inside the site: posts about a place on that place's page, the "Keep reading" block.
  - The post URL does **not** depend on the category: `/blog/{slug}/`. So categories can be turned on or changed later without changing URLs or adding redirects.

## 8. Still in force

WhatsApp is not used anywhere. This is item 10 of the original spec: the mockups still show it in places; build without it.
