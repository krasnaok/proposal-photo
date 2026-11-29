# proposal.photo

A site built with [Astro](https://astro.build), hosted on Cloudflare Workers (static assets).
Specs: [TZ-site.md](TZ-site.md) (process), [docs/site-structure-spec.md](docs/site-structure-spec.md) (pages, content model). Progress and backlog: [TODO.md](TODO.md). How everything works: [docs/knowledge-base.md](docs/knowledge-base.md).

## Content
Everything is files in `src/content/` (validated on build, see `src/content.config.ts`):
`locations/{area}/index.md`, `locations/{area}/{spot}.md`, `stories/*.md`, `blog/*.md`, `settings.json`.
Photos: `npm run images` (WebP, 1600 px + 800 px copy). Internal links: `node scripts/check-links.mjs` after a build.

## Inquiry form
`worker/index.js` handles `POST /api/inquiry`: saves to D1 (`migrations/`), emails via Cloudflare Email Service, copies to Telegram (optional, [guide](docs/how-to-telegram-inquiries.md)), redirects to `/thank-you/`.

## Branches
- `main` — the live site (proposal.photo). Indexed.
- `draft` — the draft; all changes go here. Hidden from search engines.
- Guide for the owner: [docs/how-to-publish.md](docs/how-to-publish.md).

## Commands
```bash
npm install          # install dependencies (Node.js — see .nvmrc)
npm run dev          # local development server
npm run build        # build (draft by default, with noindex)
npm run build:prod   # build as the production site
npm run preview      # build + local Cloudflare server
```

## How noindex works
The production vs. draft decision is made in [src/lib/env.mjs](src/lib/env.mjs):
only a Cloudflare build of the `main` branch is production (`WORKERS_CI_BRANCH=main`).
[integrations/indexing.mjs](integrations/indexing.mjs) writes `robots.txt` and `_headers` after the build.
`*.workers.dev` URLs are always hidden from search engines.

## Secrets
No passwords or keys in the repository. Local secrets go in `.env` / `.dev.vars` (both in `.gitignore`).
