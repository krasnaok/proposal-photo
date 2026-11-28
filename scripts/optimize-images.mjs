#!/usr/bin/env node
// Конвертация фото в WebP перед публикацией (ТЗ, раздел 6).
//
// Как пользоваться:
//   1. Положите обычные JPG/PNG/HEIC/TIFF в папку images-src/ (можно с подпапками,
//      например images-src/blog/central-park-proposal/).
//   2. Запустите:  npm run images
//   3. Готовые WebP появятся в public/images/ с той же структурой папок,
//      а размеры всех картинок запишутся в src/data/images.json.
//
// Правила:
//   - один WebP на фото, длинная сторона не больше MAX_SIDE, качество QUALITY;
//   - имя файла латиницей, маленькими буквами, через дефис
//     ("Предложение Central Park 01.JPG" -> "predlozhenie-central-park-01.webp");
//   - метаданные (EXIF, GPS-координаты, модель камеры) удаляются;
//   - уже сконвертированные фото пропускаются (если исходник не новее).
//
// Исходники в images-src/ в репозиторий НЕ попадают (.gitignore) — храните оригиналы у себя.

import { readdir, stat, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const MAX_SIDE = 2000; // px, длинная сторона
const QUALITY = 78; // качество WebP (0–100)
const SRC_DIR = 'images-src';
const OUT_DIR = 'public/images';
const MANIFEST = 'src/data/images.json';
const INPUT_EXT = new Set(['.jpg', '.jpeg', '.png', '.tif', '.tiff', '.heic', '.heif', '.webp', '.avif']);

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

async function* walk(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const e of entries) {
    if (e.name.startsWith('.')) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(full);
    else if (INPUT_EXT.has(path.extname(e.name).toLowerCase())) yield full;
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

async function main() {
  let manifest = {};
  try {
    manifest = JSON.parse(await readFile(MANIFEST, 'utf8'));
  } catch {}

  const seen = new Map(); // выходной путь -> исходник (ловим одинаковые имена)
  let converted = 0, skipped = 0, totalIn = 0, totalOut = 0;
  const errors = [];

  for await (const src of walk(SRC_DIR)) {
    const rel = path.relative(SRC_DIR, src);
    const dirParts = path.dirname(rel).split(path.sep).filter((p) => p !== '.').map(slugify);
    const base = slugify(path.basename(rel, path.extname(rel)));
    if (!base) {
      errors.push(`${rel}: не получилось сделать имя латиницей — переименуйте файл`);
      continue;
    }
    const outRel = [...dirParts, `${base}.webp`].join('/');
    if (seen.has(outRel)) {
      errors.push(`${rel}: даёт то же имя, что и ${seen.get(outRel)} -> ${outRel}. Переименуйте один из файлов`);
      continue;
    }
    seen.set(outRel, rel);

    const out = path.join(OUT_DIR, outRel);
    const key = `/images/${outRel}`;
    if (manifest[key] && (await mtime(out)) >= (await mtime(src))) {
      skipped++;
      continue;
    }

    try {
      await mkdir(path.dirname(out), { recursive: true });
      const info = await sharp(src)
        .rotate() // учесть ориентацию из EXIF, потом EXIF выбрасывается
        .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: QUALITY, effort: 5 })
        .toFile(out);
      manifest[key] = { width: info.width, height: info.height };
      const inSize = (await stat(src)).size;
      totalIn += inSize;
      totalOut += info.size;
      converted++;
      console.log(`✓ ${rel} -> ${key}  ${info.width}×${info.height}, ${kb(inSize)} -> ${kb(info.size)}`);
    } catch (err) {
      errors.push(`${rel}: ${err.message}`);
    }
  }

  // Убираем из списка картинки, файлов которых больше нет
  for (const key of Object.keys(manifest)) {
    if (!(await mtime(path.join('public', key)))) delete manifest[key];
  }
  const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
  await mkdir(path.dirname(MANIFEST), { recursive: true });
  await writeFile(MANIFEST, JSON.stringify(sorted, null, 2) + '\n');

  console.log(`\nГотово: сконвертировано ${converted}, пропущено (уже готовы) ${skipped}, всего картинок на сайте ${Object.keys(sorted).length}.`);
  if (converted) console.log(`Вес: было ${kb(totalIn)}, стало ${kb(totalOut)} (в среднем ${kb(totalOut / converted)} на фото).`);
  if (errors.length) {
    console.log(`\n⚠ Ошибки (${errors.length}):`);
    errors.forEach((e) => console.log(`  - ${e}`));
    process.exitCode = 1;
  }
}

main();
