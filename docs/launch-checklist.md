# Launch checklist

_Made 2026-12-25, updated 2026-12-27 with the owner's answers. Launch: as soon as everything is ready (owner), and before the old hosting ends (about January 19, 2027, to be checked at Namecheap) or with the hosting renewed for a month._ Tick items here; [TODO.md](../TODO.md) points to this file.
What goes live first: home, portfolio, pricing, about, blog, stories, privacy, terms, thanks, 404. Locations stay hidden ([launch-pages.md](launch-pages.md)).

## 1. Owner: the live build stops without these
- [x] About: no team photo (owner, 2026-12-27); the page opens with text
- [x] About: Eugene's portrait (2026-12-28). The live build passes, nothing blocks it now
- [x] About: Vlad's portrait (2026-12-26)
- [x] About: photographers' names: Eugene and Vlad (2026-12-25)
- [x] About: where Eugene shoots mostly: Central Park, DUMBO (2026-12-25)
- [x] Thanks page: no video for now (owner: the partner may be next to them)
- [x] Privacy and Terms: owner's text in place (2026-12-27)

## 2. Owner: check before launch
- [ ] Prices of extras, as on the site on 2026-12-31: phone video $70 (included in Best Seller and Best Value), bouquet $150 with delivery, musician $450, photos in 24 hours $100, non-alcoholic champagne: price on request
- [x] Photos from the design are all the studio's own (2026-12-25)
- [ ] Rewritten article "How to Find and Hire a Proposal Photographer in NYC": the owner reads it, and the four articles rewritten on 2026-12-30 and 31 (list in TODO.md, Postponed)
- [ ] Texts of the other 17 old articles (moved as they were)
- [x] Terms: cancellation, moving the date, deposit (owner's text, 2026-12-27)
- [ ] A New York lawyer reviews the Terms (the reminder line on the page is removed)
- [ ] The same cancellation and deposit rules are in the contract clients sign
- [x] Mailbox: hello@proposal.photo, an alias of the owner's Google mailbox, receives mail (tested 2027-01-01). When the domain moves, keep the Google MX record and drop the three `jellyfish` ones

## 3. Claude: before launch
- [x] `llms.txt` (2026-12-25)
- [x] Structured data and link previews on all 28 live pages (SEO chat, 2026-12-25). After the domain moves: Rich Results Test and real messages in iMessage, WhatsApp, Telegram
- [x] Mobile speed (Lighthouse on the draft, 2026-12-25): home 98–99, pricing, portfolio and a post 100. Nothing to fix
- [x] Home page against Search Console queries (SEO chat): title and H1 stay; pricing H1, home texts, service area and the "Proposal Scenario" title changed with the owner's OK
- [x] Design and links review of 2027-01-01: what the owner approved is fixed on the draft ([list](design-review-2027-01-01.md))
- [~] Daily rebuild: code ready, turn it on after launch ([steps](how-to-daily-rebuild.md))
- [x] Full test pass on the live page set, 2026-12-25: 35 pages at 4 widths, form, menu, viewer, links. Repeat the form on launch day
- [x] Old addresses redirect to the new ones (checked on the draft 2026-12-25)
- [x] GA4 tag on live pages and the `generate_lead` event
- [x] Telegram copy of requests in production (tested 2026-11-29)

## 4. Domain, together (Namecheap → Cloudflare)
- [x] Full copy of the old site from cPanel: not needed (owner, 2027-01-01), pages and photos are in `private/old-site/`
- [ ] Add proposal.photo to Cloudflare (free plan). Copy **every** DNS record from Namecheap, compare with the full list there. Seen from outside on 2026-12-26: A `68.65.122.210` (site, mail, webmail, smtp, ftp, autodiscover, autoconfig, cpanel); MX `1 smtp.google.com`, `5 mx1`, `10 mx2`, `20 mx3-hosting.jellyfish.systems`; SPF; DKIM `default._domainkey`; two `google-site-verification`
- [ ] Mail hosts stay "DNS only" (gray cloud), or mail breaks
- [ ] Owner changes the nameservers at Namecheap. The old site keeps working at this point
- [ ] Email Service in Cloudflare, `INQUIRY_TO` and `INQUIRY_FROM`, owner confirms the mailbox. Optional: Telegram works without it
- [ ] Settings: Always Use HTTPS on; Email Address Obfuscation **off**; AI crawlers allowed (owner's decision), then check that the live robots.txt has no added blocks

## 5. Launch day, in order
1. [ ] Owner's explicit "yes"
2. [ ] `bash scripts/backup.sh`; write down the old DNS values
3. [ ] Pull request `draft` → `main`, live build passes
4. [ ] Connect the domain to the Worker (Custom Domain, replaces the old A record). `www`: proxied A `192.0.2.0` + Redirect Rule `http*://www.*` → `https://${2}`, 301, keep the query string
5. [ ] http, https and www all end at `https://proposal.photo/`; live pages have no noindex; robots.txt is open; workers.dev stays closed
6. [ ] All old addresses from `public/_redirects` on the real domain: 301, then 200
7. [ ] Owner sends one request from a phone; check the database, Telegram and GA4, then delete the test. A letter to and from any @proposal.photo mailbox
8. [ ] Owner looks through the site on their iPhone (Safari was not tested), and on an Android if possible
9. [ ] Rich Results Test: home, pricing, one post, the story. Link previews in iMessage, WhatsApp, Telegram
10. [ ] GA4: mark `generate_lead` as a key event, unmark `first_visit` and `scroll`
11. [ ] Search Console: submit `https://proposal.photo/sitemap-index.xml`, remove the old one, Request indexing for home, pricing, portfolio, the hiring guide, the Central Park post. Bing Webmaster Tools: the same sitemap
12. [ ] Daily rebuild ([steps](how-to-daily-rebuild.md))

Rollback: Cloudflare → proposal-photo → Deployments → Rollback for a bad build; the old A record back for a bad move. Keep the old hosting for a month after launch if possible: it may end around January 19, 2027 (owner, to be checked). Mail on @proposal.photo may live on the same hosting.

First week: days 1, 3 and 7 look at Search Console → Pages and clicks. Some movement for a few weeks is normal; don't change titles or addresses then. Act at once only on 404s, noindex or a wrong canonical. Baseline: home 55 clicks and 9,639 impressions in the last 90 days, average position 29.

## 6. After launch, not blocking
- [ ] Manager's tasks: review photos, DUMBO photo and alts ([list](manager-tasks.md))
- [ ] Stories: month and package for Cameron & Brooke, package for Chris & Sharon (month too), own photos for Manny & Marla
- [ ] Location pages one by one, Bethesda Terrace first
- [ ] Email to the client after a request ([draft](inquiry-email.md)), together with the CRM
- [ ] Search Console errors and requests after 1–2 weeks
