#!/usr/bin/env node
// Prepares photos for the site (spec, section 6). Run: npm run images
//
// Works in two places:
//   A. The images-src/ folder on your computer. Drop regular JPG/PNG/HEIC files there
//      (subfolders are fine) — ready-made WebP files appear in public/images/
//      with the same structure. Originals are not committed to the repo (.gitignore).
//   B. The public/images/ folder itself. Photos added directly here are handled too.
//      Any non-WebP file (or an oversized WebP) is compressed in place,
//      the original is deleted, and references to it in the content (src/content/,
//      src/data/) are replaced with the new URL. GitHub runs this mode
//      automatically (.github/workflows/optimize-images.yml) after
//      every push to draft.
//
// Rules for all photos:
//   - a single WebP, long side no larger than MAX_SIDE, quality QUALITY;
//   - photos smaller than MIN_SIDE on the long side are rejected (except in images/site/);
//   - Latin-only, lowercase, hyphenated file names
//     ("Предложение Central Park 01.JPG" -> "predlozhenie-central-park-01.webp");
//   - metadata (EXIF, GPS, camera model) is stripped;
//   - width and height of every image are written to src/data/images.json;
//   - an 800 px copy (public/w800/ with the same path) is made for phones (srcset), from the uploaded file,
//     not from the compressed one, so it is compressed once.

import { readdir, stat, mkdir, readFile, writeFile, rm, rename } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const MAX_SIDE = 2000; // px, long side: anything larger is downscaled
const MIN_SIDE = 1200; // px, long side: anything smaller is rejected (looks blurry on screen)
// Where small images are allowed (logo, icons), plus temporary exceptions
const SMALL_OK = [
  /^\/images\/site\//,
  // Eugene's portrait and headshot, cropped from a 1179 px photo: shown at 370 px and 220 px at most
  /^\/images\/photographers\/eugene-proposal-photographer-(new-york|headshot)\.webp$/,
  // 1149 px, in use on the DUMBO page: remove this line when a larger original is uploaded (TODO.md)
  /^\/images\/locations\/dumbo-brooklyn-bridge-proposal\.webp$/,
];
// Folders left exactly as they are (the logo PNG for schema.org and icons)
const KEEP_AS_IS = [/^\/images\/brand\//];
const QUALITY = 86; // WebP quality (0–100); 78 lost hair and fabric detail (owner 2026-12-28)
const WEBP = { quality: QUALITY, effort: 5, smartSubsample: true };
// Smaller copies for phones (srcset): public/images/blog/photo.webp -> public/w800/blog/photo.webp.
// They live outside public/images/ so that the admin shows only the originals (owner 2026-12-28).
const VARIANT_WIDTHS = [800];
// Old place of the copies, next to the photo: photo.w800.webp
const OLD_VARIANT_RE = /\.w\d+\.webp$/i;
const SRC_DIR = 'images-src';
const PUBLIC_DIR = 'public';
const OUT_DIR = 'public/images';
const MANIFEST = 'src/data/images.json';
const REF_DIRS = ['src/content', 'src/data']; // where to look for image references
const REF_EXT = new Set(['.md', '.mdx', '.mdoc', '.json', '.yaml', '.yml']);
const INPUT_EXT = new Set(['.jpg', '.jpeg', '.png', '.tif', '.tiff', '.heic', '.heif', '.webp', '.avif', '.gif']);

const TRANSLIT = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y',
  к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f',
  х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
};

export function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[а-яё]/g, (ch) => TRANSLIT[ch] ?? '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function* walk(dir, exts) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const e of entries) {
    if (e.name.startsWith('.')) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(full, exts);
    else if (exts.has(path.extname(e.name).toLowerCase())) yield full;
  }
}

async function exists(file) {
  try {
    await stat(file);
    return true;
  } catch {
    return false;
  }
}

async function mtime(file) {
  try {
    return (await stat(file)).mtimeMs;
  } catch {
    return 0;
  }
}

const kb = (bytes) => `${Math.round(bytes / 1024)} KB`;
const toUrl = (file) => '/' + path.relative(PUBLIC_DIR, file).split(path.sep).join('/');

/** Path "a/B C/Фото 1.JPG" -> "a/b-c/foto-1.webp" (each part in Latin characters). */
function webpRelPath(rel) {
  const parts = rel.split(path.sep);
  const file = parts.pop();
  const base = slugify(path.basename(file, path.extname(file)));
  if (!base) return null;
  return [...parts.map(slugify).filter(Boolean), `${base}.webp`].join('/');
}

async function encode(src, out) {
  const tmp = `${out}.tmp-${process.pid}`;
  await mkdir(path.dirname(out), { recursive: true });
  const info = await sharp(src)
    .rotate() // apply the EXIF orientation; the metadata itself is not kept
    .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
    .webp(WEBP)
    .toFile(tmp);
  await makeVariants(src, out, info.width);
  await rename(tmp, out);
  return info;
}

const variantDir = (w) => path.join(PUBLIC_DIR, `w${w}`);
const variantPath = (file, w) => path.join(variantDir(w), path.relative(OUT_DIR, file));

/** Smaller copies for srcset, straight from `src` (the upload), never from the compressed photo. */
async function makeVariants(src, out, fullWidth) {
  for (const w of VARIANT_WIDTHS) {
    if (fullWidth <= w) {
      await rm(variantPath(out, w), { force: true });
      continue;
    }
    await mkdir(path.dirname(variantPath(out, w)), { recursive: true });
    await sharp(src).rotate().resize({ width: w }).webp(WEBP).toFile(variantPath(out, w));
  }
}

/** An error if the photo is too small; otherwise null. */
async function sizeProblem(input, url) {
  if (SMALL_OK.some((re) => re.test(url))) return null;
  const meta = await sharp(input).metadata();
  const side = Math.max(meta.width ?? 0, meta.height ?? 0);
  if (side >= MIN_SIDE) return null;
  return `photo is too small: ${meta.width}×${meta.height} px. At least ${MIN_SIDE} px on the long side is required — upload a larger original`;
}

async function main() {
  let manifest = {};
  try {
    manifest = JSON.parse(await readFile(MANIFEST, 'utf8'));
  } catch {}

  const stats = { converted: 0, skipped: 0, inBytes: 0, outBytes: 0 };
  const errors = [];
  const renamed = new Map(); // old URL -> new URL (for replacing references)
  const claimed = new Map(); // new URL -> source (to catch name collisions)

  const claim = (url, from) => {
    if (claimed.has(url) && claimed.get(url) !== from) {
      errors.push(`${from}: produces the same name as ${claimed.get(url)} -> ${url}. Rename one of the files`);
      return false;
    }
    claimed.set(url, from);
    return true;
  };

  const record = async (src, info, url) => {
    const inSize = (await stat(src).catch(() => ({ size: 0 }))).size;
    manifest[url] = { width: info.width, height: info.height };
    stats.converted++;
    stats.inBytes += inSize;
    stats.outBytes += info.size;
    console.log(`✓ ${src} -> ${url}  ${info.width}×${info.height}, ${kb(inSize)} -> ${kb(info.size)}`);
  };

  // --- A. images-src/ -> public/images/
  for await (const src of walk(SRC_DIR, INPUT_EXT)) {
    const rel = path.relative(SRC_DIR, src);
    const outRel = webpRelPath(rel);
    if (!outRel) {
      errors.push(`${src}: couldn't convert the name to Latin characters — rename the file`);
      continue;
    }
    const out = path.join(OUT_DIR, outRel);
    const url = toUrl(out);
    if (!claim(url, src)) continue;
    if (manifest[url] && (await mtime(out)) >= (await mtime(src))) {
      stats.skipped++;
      continue;
    }
    try {
      const problem = await sizeProblem(src, url);
      if (problem) {
        errors.push(`${src}: ${problem}`);
        continue;
      }
      await record(src, await encode(src, out), url);
    } catch (err) {
      errors.push(`${src}: ${err.message}`);
    }
  }

  // --- B. public/images/: added directly
  for await (const file of walk(OUT_DIR, INPUT_EXT)) {
    // A copy in the old place: the original is here, so the copy goes away and links go to the original
    if (OLD_VARIANT_RE.test(file) && (await exists(file.replace(OLD_VARIANT_RE, '.webp')))) {
      renamed.set(toUrl(file), toUrl(file).replace(OLD_VARIANT_RE, '.webp'));
      await rm(file);
      continue;
    }
    const url = toUrl(file);
    if (claimed.has(url)) continue; // just produced from images-src/ in step A
    if (KEEP_AS_IS.some((re) => re.test(url))) continue;
    const isWebp = path.extname(file).toLowerCase() === '.webp';
    const outRel = webpRelPath(path.relative(OUT_DIR, file));
    if (!outRel) {
      errors.push(`${file}: couldn't convert the name to Latin characters — rename the file`);
      continue;
    }
    let out = path.join(OUT_DIR, outRel);
    // Another photo already has this name (the same file name uploaded twice): photo-2.webp, photo-3.webp…
    for (let n = 2; out !== file && (claimed.has(toUrl(out)) || (await exists(out))); n++) {
      out = path.join(OUT_DIR, outRel.replace(/\.webp$/, `-${n}.webp`));
    }
    const newUrl = toUrl(out);

    // Already a finished WebP with the correct name
    if (isWebp && out === file && manifest[url]) {
      claim(url, file);
      stats.skipped++;
      continue;
    }

    // New photo: check that it isn't too small.
    // A small one is neither compressed nor added to the list — the production site won't build with it.
    try {
      const problem = await sizeProblem(file, newUrl);
      if (problem) {
        errors.push(`${file}: ${problem}`);
        continue;
      }
    } catch (err) {
      errors.push(`${file}: couldn't read the photo (${err.message})`);
      continue;
    }

    if (isWebp && out === file) {
      const meta = await sharp(file).metadata().catch(() => null);
      if (meta && Math.max(meta.width, meta.height) <= MAX_SIDE && !meta.exif) {
        claim(url, file);
        await makeVariants(file, file, meta.width);
        manifest[url] = { width: meta.width, height: meta.height };
        console.log(`✓ ${file}: already done, ${meta.width}×${meta.height}`);
        continue;
      }
    }

    if (!claim(newUrl, file)) continue;
    try {
      const buf = await readFile(file); // read into memory: the source and the output may be the same file
      const info = await encode(buf, out);
      if (out !== file) {
        await rm(file);
        renamed.set(url, newUrl);
      }
      const inSize = buf.length;
      manifest[newUrl] = { width: info.width, height: info.height };
      stats.converted++;
      stats.inBytes += inSize;
      stats.outBytes += info.size;
      console.log(`✓ ${file} -> ${newUrl}  ${info.width}×${info.height}, ${kb(inSize)} -> ${kb(info.size)}`);
    } catch (err) {
      errors.push(`${file}: ${err.message}`);
    }
  }

  // --- Replace references to renamed files in the content
  if (renamed.size) {
    for (const dir of REF_DIRS) {
      for await (const f of walk(dir, REF_EXT)) {
        if (path.resolve(f) === path.resolve(MANIFEST)) continue;
        const text = await readFile(f, 'utf8');
        let next = text;
        for (const [from, to] of renamed) {
          for (const variant of new Set([from, encodeURI(from), from.replace(/ /g, '%20')])) {
            next = next.split(variant).join(to);
            // references without a leading slash (images/...) occur too
            next = next.split(variant.slice(1)).join(to.slice(1));
          }
        }
        if (next !== text) {
          await writeFile(f, next);
          console.log(`↻ references updated: ${f}`);
        }
      }
    }
  }

  // Remove images that no longer exist from the list
  for (const key of Object.keys(manifest)) {
    if (!(await exists(path.join(PUBLIC_DIR, key)))) delete manifest[key];
  }
  // Smaller copies for srcset: create missing ones, delete orphans.
  // Dates are not compared: a git checkout on GitHub sets them at random, which re-compressed good copies
  for (const [url, dims] of Object.entries(manifest)) {
    const main = path.join(PUBLIC_DIR, url);
    for (const w of VARIANT_WIDTHS) {
      const variant = variantPath(main, w);
      if (dims.width <= w) {
        if (await exists(variant)) await rm(variant);
        continue;
      }
      if (await exists(variant)) continue;
      await mkdir(path.dirname(variant), { recursive: true });
      await sharp(main).resize({ width: w }).webp(WEBP).toFile(variant);
    }
  }
  for (const w of VARIANT_WIDTHS) {
    for await (const file of walk(variantDir(w), new Set(['.webp']))) {
      if (!manifest[toUrl(path.join(OUT_DIR, path.relative(variantDir(w), file)))]) await rm(file);
    }
  }

  const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
  await mkdir(path.dirname(MANIFEST), { recursive: true });
  await writeFile(MANIFEST, JSON.stringify(sorted, null, 2) + '\n');

  console.log(
    `\nDone: processed ${stats.converted}, unchanged ${stats.skipped}, total images on the site ${Object.keys(sorted).length}.`,
  );
  if (stats.converted) {
    console.log(`Size: before ${kb(stats.inBytes)}, after ${kb(stats.outBytes)} (average ${kb(stats.outBytes / stats.converted)} per photo).`);
  }
  if (errors.length) {
    console.log(`\n⚠ Errors (${errors.length}):`);
    errors.forEach((e) => console.log(`  - ${e}`));
    process.exitCode = 1;
  }

  // Summary on the GitHub run page (Actions tab)
  if (process.env.GITHUB_STEP_SUMMARY) {
    const lines = errors.length
      ? ['## ⚠ Some photos were rejected', '', ...errors.map((e) => `- ${e}`), '',
         'What to do: replace these photos with larger originals.']
      : [`## ✅ Photos ready`, '', `Processed: ${stats.converted}. Total images on the site: ${Object.keys(sorted).length}.`];
    await writeFile(process.env.GITHUB_STEP_SUMMARY, lines.join('\n') + '\n', { flag: 'a' });
  }
}

main();
