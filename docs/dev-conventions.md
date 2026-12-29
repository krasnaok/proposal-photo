# Dev conventions (site build from the design handoff)

Source of truth: `handoff/proposal-photo-handoff/SPEC.md` (section 10 "Owner decisions" wins over mockups),
markup and sizes in `handoff/.../static/*.html`, looks in `handoff/.../design/screens/*-1440.jpg` and `*-390.jpg`,
behavior in `handoff/.../reference/`. Photo layout rules: `handoff/.../docs/article-photo-rules.md`.

## Stack
Astro 7, static output, URLs with a trailing slash (`/pricing/`). Hosted on Cloudflare Workers;
`worker/index.js` handles only `POST /api/inquiry`.

## Styles
- Tokens: `src/styles/tokens.css` — the only place for raw colors/sizes. Components use `var(--…)`.
- Global helpers (`src/styles/global.css`): `.container` (1200 + 24px gutters), `.btn .btn-primary|secondary|light|ghost-light .btn-sm .btn-block`,
  `.chip`, `.h1-home .h1-page .h1-post .h2 .h2-home .h2-post`, `.bg-mist`, `.bg-pine`, `.muted`, `.link-strong`, `.snap-row`, `.ph`.
- Page-specific CSS goes in the page's own `<style>` (scoped). Use `minmax(0,1fr)` in grids; no horizontal scroll at 390/768/1440/1920.
- Breakpoints: phone ≤767, tablet 768–1023, desktop ≥1024.
- All H1/H2: Newsreader 400 (`font-family: var(--serif)`).

## Content (SPEC 6) — no copy hard-coded in templates
- Collections (`src/content.config.ts`, fields in `src/content/schemas/*.ts`):
  `areas/*.md`, `spots/*.md`, `stories/*.md`, `posts/*.md`, `authors/*.json`, `photographers/*.json`, `reviews.json`.
- Single files: `settings.json`, `packages.json`, `extras.json`, `nav.json`, `form.json`, `vibes.json`, `ideas.json` (parsed in `src/lib/data.ts`).
- Page copy: `src/content/pages/<page>.json`, imported by the page.
- Draft placeholders: write `[[text]]` in data and render with `rich()` (`set:html`) → yellow `.ph`. Production builds fail while any `.ph` remains.
- Helpers: `src/lib/content.ts` (getters, URLs), `src/lib/data.ts`, `src/lib/schema.ts` (JSON-LD), `src/lib/images.ts`.
- Images: originals in `images-src/…` → `npm run images` → `public/images/…` WebP (+ a phone copy with the same path in `public/w800/…`), dimensions in `src/data/images.json`.
  Draft photos: `/images/draft/<name>.webp`. Image fields are `{ src, alt, position? }`.

## Shared components (`src/components/`)
BaseLayout (`src/layouts/`) renders Header, MobileMenu, Footer, PlanModal (form), MobileBar.
- Open the form: any element with `data-plan` (+ `data-plan="help"`, `data-plan-spot="Bow Bridge"`, `data-plan-package="Photo only · 1 hour"`).
  Spot pages pass `formSpot` to BaseLayout.
- `Photo` (`img`, `eager`, `sizes`), `Icon`, `Breadcrumbs` (`crumbs`), `Faq` (`items`, `title`) + `faqSchema()`, `CtaBand`,
  `Slider` (row with ‹ › arrows: home reviews, guides), `PricingSumBar` (/pricing/ phone total, fed by PricingBlock's `pk:change` event),
  `ReviewCard`, `Pagination` (`current`, `total`, `base`), `AreaTile`, `StoryCard`, `ArticleCard`, `SpotCard`, `Lightbox`, `PricingBlock`.
- BaseLayout props: `title`, `description`, `image`, `crumbs` (BreadcrumbList), `schema`, `noindex`, `headerCta`, `formSpot`, `mobileBar`, `mobileBarLabel`, `preload`.

## Owner decisions to keep in mind (SPEC 10)
- No WhatsApp anywhere (links, buttons, icons, sticky bar). Phone placeholder: "In case we need to reach you fast".
- Never "We only ever talk to you" or variants (e.g. "contact only you"); use "Shh. Your secret is safe with us."
- Prices only from data (test values: packages 100/200/300, setups 1111/2222/3333).

## Checks
- `npm run build` (draft) and `node scripts/check-links.mjs`.
- `HIDE_V2=1 npm run build` + `node scripts/check-links.mjs`: the live page set (v2 sections hidden, `src/lib/launch.mjs`) must have no broken links.
- Site v0: link only to v0 pages (`docs/launch-pages.md`). For a place or idea with no page, open the quiz: `href="#plan" data-plan="help" data-plan-idea="Brooklyn"`. Portfolio cards: `PortfolioCard.astro` (not a link).
- `SITE_ENV=production npm run build` must fail while `.ph` placeholders remain — expected during the draft.
