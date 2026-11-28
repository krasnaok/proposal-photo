# proposal.photo

A site built with [Astro](https://astro.build), hosted on Cloudflare Workers (static assets).
Full spec: [TZ-site.md](TZ-site.md). Progress: [TODO.md](TODO.md).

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
