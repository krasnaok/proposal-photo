# Launch checklist

_Made 2026-12-25, updated 2026-12-26 with the owner's answers. Launch: as soon as everything is ready (owner), and before the old hosting ends (about January 19, 2027, to be checked at Namecheap) or with the hosting renewed for a month._ Tick items here; [TODO.md](../TODO.md) points to this file.
What goes live first: home, portfolio, pricing, about, blog, stories, privacy, terms, thanks, 404. Locations stay hidden ([launch-pages.md](launch-pages.md)).

## 1. Owner: the live build stops without these
- [ ] About: team photo (or Eugene with a camera at a real spot)
- [ ] About: Eugene's portrait (upload in the admin: Photographers → Eugene)
- [ ] About: Vlad's portrait (admin: Photographers → Vlad)
- [x] About: photographers' names: Eugene and Vlad (2026-12-25)
- [x] About: where Eugene shoots mostly: Central Park, DUMBO (2026-12-25)
- [x] Thanks page: no video for now (owner: the partner may be next to them)
- [ ] Privacy and Terms: the owner is agreeing the text, will come back to it

Fallback: Claude can hide the team photo or the portraits for launch and bring them back later. Needs the owner's OK.

## 2. Owner: check before launch
- [ ] Prices of extras: video $55 / $110 / $180, bouquet $150, champagne $80, musician $400, photos in 24 hours $100 (entered as test values on 2026-12-02)
- [x] Photos from the design are all the studio's own (2026-12-25)
- [ ] Rewritten article "How to Find and Hire a Proposal Photographer in NYC": the owner reads it
- [ ] Texts of the other 17 old articles (moved as they were)
- [ ] Terms: cancellation, moving the date, deposit
- [ ] The same cancellation and deposit rules are in the contract clients sign
- [ ] Which mailbox gets requests, and whether any @proposal.photo mailbox is in use (the domain has mail records)

## 3. Claude: before launch
- [x] `llms.txt` (2026-12-25)
- [x] Structured data and link previews on all 28 live pages (SEO chat, 2026-12-25). After the domain moves: Rich Results Test and real messages in iMessage, WhatsApp, Telegram
- [x] Mobile speed (Lighthouse on the draft, 2026-12-25): home 98–99, pricing, portfolio and a post 100. Nothing to fix
- [x] Home page against Search Console queries (SEO chat): title and H1 stay; pricing H1, home texts, service area and the "Proposal Scenario" title changed with the owner's OK
- [~] Daily rebuild: code ready, turn it on after launch ([steps](how-to-daily-rebuild.md))
- [x] Full test pass on the live page set, 2026-12-25: 35 pages at 4 widths, form, menu, viewer, links. Repeat the form on launch day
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

Rollback: point the domain back to the old hosting. Keep the old hosting for a month after launch if possible: it may end around January 19, 2027 (owner, to be checked). Mail on @proposal.photo may live on the same hosting.

## 6. After launch, not blocking
- [ ] Manager's tasks: review photos, DUMBO photo and alts ([list](manager-tasks.md))
- [ ] Photos for Justin & Anastasia and the other three stories
- [ ] Location pages one by one, Bethesda Terrace first
- [ ] Email to the client after a request ([draft](inquiry-email.md)), together with the CRM
- [ ] Search Console errors and requests after 1–2 weeks
