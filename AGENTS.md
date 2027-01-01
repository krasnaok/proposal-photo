# Instructions for AI agents

## Read first
1. [TODO.md](TODO.md) — "Now / Next", phases, Backlog, TODO-DATA.
2. [docs/knowledge-base.md](docs/knowledge-base.md) — how the site works, where things live, decision log.
3. Specs when needed: [docs/site-structure-spec.md](docs/site-structure-spec.md) (build), [TZ-site.md](TZ-site.md) (process rules).

## Keep the records current (part of every task)
- Finished or started something → update TODO.md (checkboxes + "Now / Next" with the date).
- Changed how something works or where it lives → update the knowledge base section.
- Made a decision (owner's or technical) → one dated line in the knowledge base Decision log.
- Anything put off in chat (by the owner or by you) → a line in TODO.md "Postponed" the same day; tick it when done.
- New idea or feature for later → a row in the TODO.md Backlog, don't start it unasked.
- New manual step for the owner → a short guide in `docs/how-to-*.md`.

## Rules
- Owner is not a developer: chat in Russian, short answers, numbered steps for manual actions.
- Everything in the repo (site, code, comments, docs, commits) in American English.
- Work on `draft`; `main` only via Pull request with the owner's OK.
- Covers: one section, one format. Stories = vertical 4:5; blog and locations = horizontal 3:2, in every place the cover is shown. Don't add a tile with another shape without the owner's OK.
- No secrets in the repo; never invent business facts (leave TODO-DATA).
