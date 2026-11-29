// Setups (SPEC 6 "Setup"): name, price, decor list, allowed locations, photos.
// Name, price and "Most chosen" come from the linked setup package in packages.json
// (prices live only there), the rest from src/content/setups.json.
import { z } from 'astro/zod';
import { image } from '../content/schemas/common';
import { packagesData, type Package } from './data';
import setupsRaw from '../content/setups.json';

const setupSchema = z.object({
  id: z.string(),
  /** Package id in packages.json (tab "setup"). */
  package: z.string(),
  /** Decor in this setup. [[…]] = draft placeholder. */
  decor: z.array(z.string()).default([]),
  /** Spot slugs (src/content/spots) where this setup is allowed. */
  locations: z.array(z.string()).default([]),
  photos: z.array(image).min(1),
});

const parsed = z.object({ setups: z.array(setupSchema) }).parse(setupsRaw);

export type Setup = z.infer<typeof setupSchema> & { pkg: Package; name: string; price: number; popular: boolean };

export const setups: Setup[] = parsed.setups.map((s) => {
  const pkg = packagesData.packages.find((p) => p.id === s.package);
  if (!pkg) throw new Error(`setups.json: "${s.id}" links to unknown package "${s.package}"`);
  return { ...s, pkg, name: pkg.name, price: pkg.price, popular: pkg.popular };
});

/** Lowest setup price ("Setups from $1,111"). */
export const setupFromPrice = Math.min(...setups.map((s) => s.price));
