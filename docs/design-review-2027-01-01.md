# Design and links review, 2027-01-01

The owner asked for a check of the whole site (links, underlines, layout, house rules) **without changing anything**. Checked on the production build (35 pages that open at launch) at 8 widths from 320 to 1920 px, plus the hidden sections on the draft build. Each finding was seen in a browser, not only in the code.

The owner answers on a private page with screenshots: https://claude.ai/artifact/Wcw3CZ8KkK4Qa9Zydn9oeq (answers in its `answers` collection, ids below). Fix only what the owner approves there, then delete the page.

## Status, 2027-01-01
The owner answered all 23 the same day. The tables below describe the site **before** the fixes.

- **Fixed on the draft:** `r-draft`, `r-thanks`, `r-fake`, `r-close`, `r-arrows`, `r-tap`, `r-hover`, `r-contacts`, `r-plain`, `r-ext`, `r-names`, `r-date`, `r-h1`, `r-faq`, `r-titles`, `r-xmas`, `r-gaps`, `r-bold`, `r-linksmall`, `r-small`.
- **Done differently from the suggestion:** `r-fake` is a sand marker behind dark text (owner). `r-tap`: "Text us" and "Call" under the prices are removed (owner doubted they are needed). `r-contacts`: the address is plain text, not a link (owner). `r-names`: the stories block is "Real proposal stories", the same as the Stories page (SEO check). `r-small`: the label is "Packages", plural (owner); on About the areas stand on their own line, so nothing starts with "·".
- **Leave as is:** `r-tiles`, draft photos, the owner replaces them.
- **To discuss:** `r-setups`, the section stays closed.
- **Later, agreed:** `r-loc` is fixed together with opening each location page (owner: make sure it is not forgotten). It is a list in TODO.md, "After launch".

**Fine as it is:** no broken links, 13 outside addresses answer 200, every link inside text is underlined, no sideways scroll, one H1 per page, visible focus, form errors are clear, menu, form and photo viewer work from the keyboard.

## Fix before launch
| Id | Where | What is wrong | Suggested fix |
|---|---|---|---|
| `r-draft` | `src/content/stories/troy-and-tamika-times-square.md:106` | A link in the text goes to the draft address, also in the live build | `/blog/planning-a-proposal-in-a-public-place-read/`; make `check-links` fail on `workers.dev` |
| `r-thanks` | `/thanks/`: `thanks.astro`, `pages/thanks.json` | "Real stories" (header) and "All stories" lead to the portfolio; the block shows portfolio photos without names | Link to `/stories/`, show four real stories like the blog block |
| `r-fake` | `thanks.astro:208` (`.hl`) | Three phrases look like links (green, line below) but are not | Keep the color, remove the line |
| `r-close` | `PlanModal.astro` | On phones 320–414 px wide the × wraps to a second row, next to "Step 1 of 4"; right at 430 px and up | × always in the top right corner |
| `r-arrows` | `PricingFaq.astro:28` over `Faq.astro:27` | Left padding removed, `text-indent: -1.1em` kept: arrows stick out, cut off by the screen edge on phones. Same on `/setups/` | Keep the left padding |
| `r-tap` | `/pricing/` under the prices; "All stories", "All guides", "Watch a proposal unfold", breadcrumbs | Tap height 20–32 px, our rule is 44 | Larger tap area, same look |
| `r-tiles` | `areas/long-island.md`, `areas/upstate.md` covers | Long Island shows One World Trade Center, Upstate shows a museum; both photos are on the home page twice | Own photos from the content DB (Long Island, Montauk, Fire Island, Upstate), show the owner first. Also check `sizes` of the museum tile: slightly soft on phones |

## Links
| Id | Where | What is wrong | Suggested fix |
|---|---|---|---|
| `r-hover` | `global.css:24`, `:77` | Hover is hard to see: #14201b → #0f3b2e; white buttons do not change | Thicker brass line on hover; white button slightly darker |
| `r-contacts` | `/about/#contact` | Email, phone and address have no underline; social links next to them, 404 and Privacy do | Underline |
| `r-plain` | `planning-a-proposal-in-a-public-place-read.md:48`; `unique-proposal-ideas-in-new-york.md:106`; `is-new-york-city-good-for-a-marriage-proposal.md:75`; `about.json:51`; `home.json:182` | Phone as plain text and in another format; "Write to us" and "Call us" are not links | `+1 (347) 357-8018` as a `tel:` link, "Write to us" opens the form, "Call us" calls |
| `r-ext` | `/pricing/` reviews link, cherry blossom article, footer, map | Outside sites open in the same tab without an arrow; the home reviews link opens a new tab with ↗ | All outside sites in a new tab, ↗ in text |
| `r-names` | `home.json`, `pricing.json`, `blog.json`, `stories.json`, `thanks.json` | One thing, two names | "All stories", "All guides", "All {count} reviews on Google ↗", "Couples who said yes", "Real stories", "Need help picking a spot?" |
| `r-bold` | Four articles | Four links are bold, about 95 are not: "portfolio", "request form", "Contact Proposal.photo", "Proposal.Photo" | Regular weight |
| `r-linksmall` | `privacy.json`, blog page 2, article breadcrumbs, `404.astro` | "see Cookies below" and "see Your choices" are not links; breadcrumb is just "2"; on phones the second breadcrumb row starts with "/"; no Stories link on 404 | Links; "Page 2"; "Home / Blog" on phones; add Stories |

## Look
| Id | Where | What is wrong | Suggested fix |
|---|---|---|---|
| `r-date` | `blog/_blog.ts:30` (`en-GB`) | "31 Dec 2026" in articles, "December 28, 2026" in Terms and Privacy | `fullDate` everywhere |
| `r-h1` | `StoryListPage.astro:80` | The Stories H1 is green and larger than the others | Same as the other pages |
| `r-faq` | `Faq.astro`, `PostFaq.astro`, `PricingFaq.astro` | Questions are bold sans on the home page, serif on Pricing and in articles | Serif everywhere (the owner's own example is the article style) |
| `r-titles` | 6 of 18 article titles | Sentence case, two end with "!" | Title case, no "!"; addresses stay |
| `r-xmas` | `/blog/` | The newest article is always first and largest: now Christmas 2026 | Pick the first one by season, like the home page (`home_months`) |
| `r-gaps` | `/blog/`, `/portfolio/`, breadcrumbs on phones | 32 px above the green band (96 on About and Pricing); Portfolio ends with a card, others with a full-width band; breadcrumbs at four heights (129, 101, 93, 89 px) | One gap, one ending, one height |
| `r-small` | `about.astro:28`; `packages.json:7`; `stories.json:67`; `PlanModal.astro` | A line starts with "·"; "How long we stay" above package names (was point 11 of the launch page); "All photos" is not all of them; "Not sure yet" is a round checkbox | No "·" at the start; "Package"; "More photos"; square checkbox |

## Hidden sections (do not hold up the launch)
| Id | Where | What is wrong | Suggested fix |
|---|---|---|---|
| `r-loc` | `/locations/` | 35 of 49 spots use 10 placeholder photos; "Every spot has its own guide", but 5 have none (Belvedere Castle, Cherry Hill, Wagner Cove, Washington Street, Pebble Beach); "Go early" and "quietest one" against "the client decides"; "Clear filters" shows with no filters; the Central Park questions have no heading; 39 pages with yellow notes | Together with opening each page: Bow Bridge, Gapstow Bridge, Bethesda Terrace, DUMBO first |
| `r-setups` | `/setups/` | Placeholder prices $1,111 / $2,222 / $3,333 and yellow notes | Keep closed until the real prices, contents and photos are in |
