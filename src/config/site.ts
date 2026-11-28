// SINGLE SOURCE OF BUSINESS DATA.
// Used in the header/footer, meta tags and Schema.org markup on every page.
// Edited in the admin ("Site settings" section), stored in src/data/site.json.
//
import raw from '../data/site.json';

// Spec rule: no made-up facts. Until the data is available, the value is null
// and marked TODO-DATA. Fields set to null are left out of the markup.

export interface SiteConfig {
  url: string;
  /** Business name, as in the Google Business Profile. */
  name: string | null;
  /** Appended to page titles: "Title | {titleSuffix}". */
  titleSuffix: string;
  /** Short business description (1–2 sentences) for the markup. */
  description: string | null;
  email: string | null;
  /** In international format: +1 212 555 0100 */
  phone: string | null;
  /** Profile links: Instagram, Facebook, The Knot, WeddingWire, Google Business... */
  sameAs: string[];
  /** Logo: file path in public/, square or rectangle ≥ 112 px. */
  logo: string | null;
  /** Default social preview image (1200×630), path from public/images/. */
  defaultOgImage: string | null;
  /** Studio address. If there is no studio, null, and only areaServed is used. */
  address: {
    streetAddress: string;
    addressLocality: string;
    addressRegion: string;
    postalCode: string;
    addressCountry: string;
  } | null;
  /** Neighborhoods and cities where shoots take place. */
  areaServed: string[];
  priceRange: string | null;
  /** Owner/photographer — for the Person markup and article author. */
  owner: {
    name: string;
    jobTitle: string | null;
    image: string | null;
    sameAs: string[];
  } | null;
  /** X/Twitter handle for the Twitter Card, e.g. "@proposalphoto". */
  twitterHandle: string | null;
}

// Values are edited in the admin: "Site settings" -> src/data/site.json.
// Empty fields become null and are left out of the markup.
const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null);
const list = (v: unknown) => (Array.isArray(v) ? v.map(str).filter((x): x is string => !!x) : []);

const addr = raw.address;
const ownerName = str(raw.owner?.name);

export const SITE: SiteConfig = {
  url: 'https://proposal.photo',
  name: str(raw.name), // TODO-DATA
  titleSuffix: str(raw.titleSuffix) ?? 'proposal.photo',
  description: str(raw.description), // TODO-DATA
  email: str(raw.email), // TODO-DATA
  phone: str(raw.phone), // TODO-DATA
  sameAs: list(raw.sameAs), // TODO-DATA
  logo: str(raw.logo), // TODO-DATA
  defaultOgImage: str(raw.defaultOgImage), // TODO-DATA
  // The address is used only if the street and city are filled in
  address:
    addr && str(addr.streetAddress) && str(addr.addressLocality)
      ? {
          streetAddress: addr.streetAddress.trim(),
          addressLocality: addr.addressLocality.trim(),
          addressRegion: addr.addressRegion?.trim() ?? '',
          postalCode: addr.postalCode?.trim() ?? '',
          addressCountry: addr.addressCountry?.trim() || 'US',
        }
      : null,
  areaServed: list(raw.areaServed), // TODO-DATA
  priceRange: str(raw.priceRange), // TODO-DATA
  owner: ownerName
    ? { name: ownerName, jobTitle: str(raw.owner.jobTitle), image: str(raw.owner.image), sameAs: list(raw.owner.sameAs) }
    : null, // TODO-DATA
  twitterHandle: str(raw.twitterHandle),
};
