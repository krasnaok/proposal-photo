# Launch checklist

_Made 2026-12-25. Launch planned for January 2027 (owner)._ Tick items here; [TODO.md](../TODO.md) points to this file.
What goes live first: home, portfolio, pricing, about, blog, stories, privacy, terms, thanks, 404. Locations stay hidden ([launch-pages.md](launch-pages.md)).

## 1. Owner: the live build stops without these
- [ ] About: team photo (or Eugene with a camera at a real spot)
- [ ] About: Eugene's portrait
- [ ] About: photographers' names and portraits
- [ ] About: where Eugene shoots mostly (one line)
- [ ] Thanks page: video from Eugene, 2–3 min
- [ ] Privacy and Terms: lawyer review, or the owner's decision to launch without it

Fallback: Claude can hide the video block, the portraits or the photographers block for launch and bring them back later. Needs the owner's OK.

## 2. Owner: check before launch
- [ ] Prices of extras: video $55 / $110 / $180, bouquet $150, champagne $80, musician $400, photos in 24 hours $100 (entered as test values on 2026-12-02)
- [ ] Texts of the 18 old articles (moved as they were)
- [ ] Terms: cancellation, moving the date, deposit
- [ ] The same cancellation and deposit rules are in the contract clients sign
- [ ] Which mailbox gets requests, and whether any @proposal.photo mailbox is in use (the domain has mail records)

## 3. Claude: before launch
- [ ] `llms.txt`
- [ ] Structured data on every page type (Schema Markup Validator + Rich Results Test)
- [ ] Mobile speed (PageSpeed)
- [ ] Home page title, H1 and text against Search Console queries
- [ ] Daily rebuild of the live site (seasonal articles, years counter)
- [ ] Full test pass on the live page set: form, links, phone and desktop
- [x] Old addresses redirect to the new ones (checked on the draft 2026-12-25)
- [x] GA4 tag on live pages and the `generate_lead` event
- [x] Telegram copy of requests in production (tested 2026-11-29)

## 4. Domain, together (Namecheap → Cloudflare)
- [ ] Add proposal.photo to Cloudflare; copy every DNS record, including mail (MX, SPF, DKIM) and both Google verification records
- [ ] Owner changes the nameservers at Namecheap. The old site keeps working at this point
- [ ] Email Service in Cloudflare, `INQUIRY_TO` and `INQUIRY_FROM`, owner confirms the mailbox. Optional: Telegram works without it

## 5. Launch day
- [ ] Owner's explicit "yes"
- [ ] Pull request `draft` → `main`, live build passes
- [ ] Connect the domain to the new site; https and `www` lead to one address
- [ ] Live site is open to Google, the draft stays closed
- [ ] Owner sends one request from a phone; check the database, Telegram and GA4, then delete the test
- [ ] Owner looks through the site on their iPhone, and on an Android if possible
- [ ] GA4: mark `generate_lead` as a key event, unmark `first_visit` and `scroll`
- [ ] Google Search Console and Bing: submit the sitemap

Rollback: point the domain back to the old hosting. Do not cancel the old hosting until the new site has worked for at least a month.

## 6. After launch, not blocking
- [ ] Real photos above the reviews (samples now)
- [ ] Photos for Justin & Anastasia and the other three stories
- [ ] Location pages one by one, Bethesda Terrace first
- [ ] Larger main photo for DUMBO
- [ ] Email to the client after a request ([draft](inquiry-email.md)), together with the CRM
- [ ] Search Console errors and requests after 1–2 weeks
