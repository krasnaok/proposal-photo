// TEMPORARY (owner 2026-12-28): four draft-only pages to compare a vertical and a horizontal cover.
// Same story and same spot, only the cover differs. Delete this file and its two imports after the decision.
import { isProduction } from './env.mjs';

export const storyPreviews = isProduction() ? [] : [
  { slug: 'test-vertical', id: 'justin-and-anastasia-central-park', cover: { src: '/images/stories/1-2.webp', alt: 'Justin and Anastasia by the lake with the San Remo towers behind them' } },
  { slug: 'test-horizontal', id: 'justin-and-anastasia-central-park', cover: { src: '/images/stories/osennee-predlozhenie-u-ozera.webp', alt: 'Justin proposing to Anastasia by the lake with the San Remo towers behind them' } },
];
/** `frame`: force a frame for a vertical photo; none = the frame follows the photo. */
export const spotPreviews: { slug: string; id: string; frame?: 'wide' | 'square'; cover: { src: string; alt: string; position?: string } }[] = isProduction() ? [] : [
  { slug: 'test-vertical', id: 'gapstow-bridge', cover: { src: '/images/locations/ook29539.webp', alt: 'Proposal by the Pond with Gapstow Bridge behind' } },
  { slug: 'test-horizontal', id: 'gapstow-bridge', cover: { src: '/images/locations/ook-4821.webp', alt: 'Summer proposal by the water at the Pond East Shore with Gapstow Bridge behind' } },
  { slug: 'test-vertical-in-4x3', id: 'gapstow-bridge', frame: 'wide', cover: { src: '/images/locations/ook29539.webp', alt: 'Proposal by the Pond with Gapstow Bridge behind', position: '50% 66%' } },
  { slug: 'test-vertical-in-square', id: 'gapstow-bridge', frame: 'square', cover: { src: '/images/locations/ook29539.webp', alt: 'Proposal by the Pond with Gapstow Bridge behind', position: '50% 80%' } },
];
