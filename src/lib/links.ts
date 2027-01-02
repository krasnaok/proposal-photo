// Links, the same on every page (owner 2027-01-01): our own pages open in the same tab, other sites open
// in a new tab and have an arrow after the words. The line goes under the words, not under the arrow.
import { rich } from './data';
import { isHiddenHref } from './launch.mjs';
import { DRAFT_URL } from './env.mjs';
import { SITE_URL } from './schema';

/** Our own address typed in full (live or draft site) → a path, so a pasted draft link can't reach the live site. */
const OWN = [DRAFT_URL, SITE_URL, SITE_URL.replace('://', '://www.')];
const ownPath = (href: string) => {
  const origin = OWN.find((o) => href === o || href.startsWith(`${o}/`));
  return origin ? href.slice(origin.length) || '/' : href;
};

/** Drawn, not typed: phones turn the "↗" character into a blue emoji. */
const ARROW = '<svg class="ext-arrow" viewBox="0 0 10 10" role="img" aria-label="(opens in a new tab)"><path d="M1.2 8.8 8.6 1.4M3 1.2h5.8V7"/></svg>';

/** Words of a link to another site + the arrow, kept on one line with the last word. Takes HTML, use with set:html. */
export function withArrow(html: string): string {
  const last = html.match(/^(.*?)([^\s<>*]+)$/s);
  return last ? `${last[1]}<span class="nowrap">${last[2]}${ARROW}</span>` : html + ARROW;
}

/** One link. `label` is HTML (already escaped). A link into a section hidden on this build stays as text. */
export function linkHtml(rawHref: string, label: string): string {
  const href = ownPath(rawHref);
  if (/^https?:\/\//.test(href)) return `<a href="${href}" target="_blank" rel="noopener">${withArrow(label)}</a>`;
  if (isHiddenHref(href)) return label;
  const extra = href === '#plan' ? ' data-plan' : href.startsWith('tel:') ? ' class="nowrap"' : '';
  return `<a href="${href}"${extra}>${label}</a>`;
}

/** [label](/url/) → links, in text that is already escaped. */
export const links = (html: string) => html.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label: string, href: string) => linkHtml(href, label));

/** rich() + links written as [label](/url/). Use with set:html. */
export const richLinks = (s: string) => links(rich(s));
