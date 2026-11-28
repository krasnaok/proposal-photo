// The single place that decides whether this is the production site.
//
// ONLY a build of the `main` branch in Cloudflare Workers Builds counts as production
// (Cloudflare sets the WORKERS_CI_BRANCH variable automatically).
// Everything else (the draft branch, temporary branches, local builds) is a draft:
// it gets noindex in <meta>, an X-Robots-Tag header and a disallowing robots.txt.
// By default the site is BLOCKED from indexing, so a misconfiguration can't leak
// the draft into Google.
//
// To test a production build locally: SITE_ENV=production npm run build

export const PRODUCTION_BRANCH = 'main';

export function isProduction() {
  const branch = process.env.WORKERS_CI_BRANCH;
  if (branch) return branch === PRODUCTION_BRANCH;
  return process.env.SITE_ENV === 'production';
}
