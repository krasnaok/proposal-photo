// /og/<page>.jpg: the share image for one page (see src/lib/og.ts). Satori draws the card as SVG,
// sharp turns it into a JPG (WhatsApp and Facebook do not reliably show WebP).
import type { APIRoute, GetStaticPaths } from 'astro';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { ogCards, ogKey, type OgCard } from '../../lib/og';

const W = 1200, H = 630;
const PINE = '#0f3b2e', INK = '#14201b', MUT = '#4a5a53', MIST = '#eef2ef', BRASS = '#b8893b', BRASS_SOFT = '#d9b776', LIGHT = '#e3eee8';
const root = process.cwd();

export const getStaticPaths = (async () =>
  [...(await ogCards())].map(([path, card]) => ({ params: { card: ogKey(path) }, props: { card } }))) satisfies GetStaticPaths;

let fonts: Promise<{ name: string; data: Buffer; weight: 400 | 500 | 600; style: 'normal' }[]> | undefined;
const font = (pkg: string, file: string) => readFile(join(root, 'node_modules/@fontsource', pkg, 'files', file));
const loadFonts = () =>
  (fonts ??= Promise.all([
    font('newsreader', 'newsreader-latin-500-normal.woff').then((data) => ({ name: 'Newsreader', data, weight: 500 as const, style: 'normal' as const })),
    font('schibsted-grotesk', 'schibsted-grotesk-latin-400-normal.woff').then((data) => ({ name: 'Grotesk', data, weight: 400 as const, style: 'normal' as const })),
    font('schibsted-grotesk', 'schibsted-grotesk-latin-600-normal.woff').then((data) => ({ name: 'Grotesk', data, weight: 600 as const, style: 'normal' as const })),
  ]));

/** A site photo as a JPG data URI, cropped to w×h (satori does not read WebP). */
/** The photo file on disk; the optimizer may have renamed "a_b.webp" to "a-b.webp". Undefined if missing. */
function file(src?: string) {
  if (!src) return undefined;
  const dir = src.slice(0, src.lastIndexOf('/') + 1);
  const name = src.slice(dir.length).replace(/\.w\d+\.webp$/i, '.webp');
  for (const n of [name, name.toLowerCase().replace(/[^a-z0-9.-]+/g, '-')]) {
    const f = join(root, 'public', dir, n);
    if (existsSync(f)) return f;
  }
  console.warn(`[og] photo not found, card without it: ${src}`);
  return undefined;
}

async function photo(f: string, w: number, h: number) {
  const buf = await sharp(f).resize(w, h, { fit: 'cover' }).jpeg({ quality: 82 }).toBuffer();
  return `data:image/jpeg;base64,${buf.toString('base64')}`;
}

const ring = (stroke: string) =>
  `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="34" height="34" viewBox="0 0 32 32" fill="none" stroke="${stroke}" stroke-width="2.4"><circle cx="16" cy="19" r="9"/><path d="M16 4l4 5h-8z" fill="${BRASS}" stroke="none"/></svg>`).toString('base64')}`;

type El = { type: string; props: Record<string, unknown> };
const el = (type: string, style: Record<string, unknown>, children?: unknown, extra: Record<string, unknown> = {}): El => ({ type, props: { style, children, ...extra } });
const abs = (style: Record<string, unknown> = {}) => ({ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', ...style });
const img = (src: string, style: Record<string, unknown>) => el('img', style, undefined, { src });

function titleSize(t: string, big: boolean) {
  if (t.length <= 14) return big ? 88 : 72;
  if (t.length <= 32) return 66;
  if (t.length <= 52) return 56;
  return 46;
}

async function render(c: OgCard) {
  const dark = c.variant !== 'blog';
  const layers: El[] = [];
  const main = file(c.photo);
  const side = c.photos?.map(file);
  if (c.variant === 'home' && main) {
    layers.push(img(await photo(main, W, H), { position: 'absolute', top: 0, left: 0, width: W, height: H }));
    layers.push(el('div', abs({ backgroundImage: 'radial-gradient(ellipse 60% 90% at 50% 50%, rgba(15,59,46,0.8), rgba(15,59,46,0.5) 70%, rgba(15,59,46,0.3))' })));
  } else if (c.variant === 'pricing') {
    layers.push(el('div', abs({ backgroundColor: PINE })));
    layers.push(el('div', { position: 'absolute', top: 26, left: 26, right: 26, bottom: 26, border: '1.5px solid rgba(217,183,118,0.55)', display: 'flex' }));
  } else if (c.variant === 'blog') {
    layers.push(el('div', abs({ backgroundColor: MIST })));
    if (side?.[0] && side[1]) {
      layers.push(img(await photo(side[0], 250, H), { position: 'absolute', top: 0, left: 0, width: 250, height: H }));
      layers.push(img(await photo(side[1], 250, H), { position: 'absolute', top: 0, right: 0, width: 250, height: H }));
    }
  } else {
    if (main) layers.push(img(await photo(main, W, H), { position: 'absolute', top: 0, left: 0, width: W, height: H }));
    else layers.push(el('div', abs({ backgroundColor: PINE })));
    layers.push(el('div', abs({ backgroundImage: 'linear-gradient(180deg, rgba(20,32,27,0.4), rgba(20,32,27,0.6) 45%, rgba(15,59,46,0.88))' })));
  }

  const text = dark ? '#ffffff' : PINE;
  layers.push(
    el('div', { position: 'absolute', top: 44, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, fontFamily: 'Newsreader', fontSize: 30, color: dark ? '#ffffff' : INK }, [
      img(ring(dark ? '#ffffff' : PINE), { width: 34, height: 34 }),
      'proposal.photo',
    ]),
  );
  layers.push(
    el('div', abs({ flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '40px 290px 0' }), [
      el('div', { fontFamily: 'Grotesk', fontWeight: 600, fontSize: 19, letterSpacing: 3.4, textTransform: 'uppercase', color: dark ? BRASS_SOFT : BRASS, marginBottom: 22 }, c.eyebrow),
      el('div', { fontFamily: 'Newsreader', fontWeight: 500, fontSize: titleSize(c.title, c.variant === 'photo'), lineHeight: 1.04, color: text, justifyContent: 'center', textAlign: 'center' }, c.title),
      el('div', { width: 64, height: 3, backgroundColor: BRASS, marginTop: 26, marginBottom: c.sub ? 22 : 0 }),
      ...(c.sub ? [el('div', { fontFamily: 'Grotesk', fontSize: 23, lineHeight: 1.35, color: dark ? LIGHT : MUT, justifyContent: 'center', textAlign: 'center' }, c.sub)] : []),
    ]),
  );

  const svg = await satori(el('div', { width: W, height: H, display: 'flex', position: 'relative', backgroundColor: PINE }, layers) as never, { width: W, height: H, fonts: await loadFonts() });
  return sharp(Buffer.from(svg)).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
}

export const GET: APIRoute = async ({ props }) =>
  new Response(new Uint8Array(await render((props as { card: OgCard }).card)), { headers: { 'Content-Type': 'image/jpeg' } });
