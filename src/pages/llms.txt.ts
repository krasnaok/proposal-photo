// /llms.txt: a short summary of the studio for AI assistants (owner OK 2026-12-25).
// Facts come from settings.json and packages.json, so prices stay current.
import type { APIRoute } from 'astro';
import { settings, addressLine, visibleTabs, packagesIn, money } from '../lib/data';
import { getPosts, postUrl } from '../lib/content';
import { abs } from '../lib/schema';
import { CAMERA_SINCE, PROPOSALS_SINCE } from '../lib/years.mjs';

export const GET: APIRoute = async () => {
  const pkgs = visibleTabs.flatMap((t) => packagesIn(t.id));
  const guides = (await getPosts()).slice(0, 10);
  const text = `# ${settings.brand}

> Proposal photographers and planners in New York City. We help choose the spot and time, plan the surprise, and photograph the proposal without being noticed. Studio: ${settings.legal_name}.

## Facts
- Where: New York City, New Jersey, Long Island and Connecticut. Travel outside the city costs extra. Studio: ${addressLine}
- Proposals in New York since ${PROPOSALS_SINCE}, 300+ photographed. Founder Eugene, photographer since ${CAMERA_SINCE}
${pkgs.map((p) => `- ${p.name}, ${money(p.price)}: ${p.includes.join('; ')}`).join('\n')}
- Edited photos in 5 days, or in 24 hours for $100 (included in Best Value)
- ${settings.deposit_terms}
- We shoot in the rain. If a storm makes it unsafe, the date moves for free
- Google rating ${settings.google_rating}, ${settings.google_reviews_count} reviews
- Contact: ${settings.phone} (calls and texts), ${settings.email}

## Pages
- [Packages and prices](${abs('/pricing/')})
- [Portfolio](${abs('/portfolio/')})
- [Real proposal stories](${abs('/stories/')})
- [About the team](${abs('/about/')})

## Guides
${guides.map((p) => `- [${p.data.title}](${abs(postUrl(p))})`).join('\n')}
`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
