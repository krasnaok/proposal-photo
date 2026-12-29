// Image dimensions and responsive variants (made by scripts/optimize-images.mjs).
import images from '../data/images.json';

export const VARIANT_WIDTHS = [800];
const manifest = images as Record<string, { width: number; height: number }>;

export const dims = (src: string) => manifest[src];
export const isPortrait = (src: string) => {
  const d = manifest[src];
  return d ? d.height > d.width : false;
};

/** The 800 px copy: /images/blog/a.webp -> /w800/blog/a.webp (outside /images/, so the admin never shows it). */
export const variantUrl = (src: string, w: number) => src.replace(/^\/images\//, `/w${w}/`);

/** srcset: 800 px copy + the full image (max 2000 px). */
export function srcset(src: string): string | undefined {
  const d = manifest[src];
  if (!d) return undefined;
  const parts = VARIANT_WIDTHS.filter((w) => d.width > w).map((w) => `${variantUrl(src, w)} ${w}w`);
  return parts.length ? [...parts, `${src} ${d.width}w`].join(', ') : undefined;
}
