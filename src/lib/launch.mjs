// Launch in steps (docs/launch-pages.md). Site v0 (owner's spec 2026-12-03, design/v0/SITE-V0.md):
// home, portfolio, pricing, blog + posts, about, 404, privacy, terms, thanks.
// Later: the sections below. On the live site they are not built,
// not in the sitemap, and links to them are dropped from v1 pages.
// The draft site still shows everything.
//
// To open a section for v2: remove it from V2_SECTIONS.
// To see the live page set on a local build: HIDE_V2=1 npm run build

import { isProduction } from './env.mjs';

export const V2_SECTIONS = ['/locations/', '/setups/', '/stories/', '/blog/authors/'];

export function hideV2() {
  return isProduction() || process.env.HIDE_V2 === '1';
}

/** True when `href` points into a section that is hidden on this build. */
export function isHiddenHref(href) {
  if (!hideV2() || typeof href !== 'string') return false;
  const path = href.replace(/^https?:\/\/[^/]+/, '').split(/[?#]/)[0];
  return V2_SECTIONS.some((s) => path === s.slice(0, -1) || path.startsWith(s));
}
