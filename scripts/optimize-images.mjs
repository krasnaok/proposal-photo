#!/usr/bin/env node
// Подготовка фото для сайта (ТЗ, раздел 6). Запуск: npm run images
//
// Работает в двух местах:
//   А. Папка images-src/ на компьютере. Кладёте туда обычные JPG/PNG/HEIC
//      (можно с подпапками) — готовые WebP появляются в public/images/
//      с той же структурой. Оригиналы в репозиторий не попадают (.gitignore).
//   Б. Сама папка public/images/. Сюда попадают фото, загруженные через админку.
//      Любой не-WebP файл (или слишком большой WebP) сжимается на месте,
//      оригинал удаляется, а ссылки на него в материалах (src/content/,
//      src/data/) заменяются на новый адрес. Этот режим автоматически
//      запускает GitHub (.github/workflows/optimize-images.yml) после
//      каждого сохранения в админке.
//
// Правила для всех фото:
//   - один WebP, длинная сторона не больше MAX_SIDE, качество QUALITY;
//   - фото меньше MIN_SIDE по длинной стороне не принимаются (кроме папки images/site/);
//   - имя латиницей, маленькими буквами, через дефис
//     ("Предложение Central Park 01.JPG" -> "predlozhenie-central-park-01.webp");
//   - метаданные (EXIF, GPS, модель камеры) удаляются;
//   - ширина и высота всех картинок записываются в src/data/images.json.

import { readdir, stat, mkdir, readFile, writeFile, rm, rename } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const MAX_SIDE = 2000; // px, длинная сторона: больше — уменьшаем
const MIN_SIDE = 1200; // px, длинная сторона: меньше — не принимаем (размыто на экране)
// Папки, где маленькие картинки разрешены (логотип, иконки)
const SMALL_OK = [/^\/images\/site\//];
const QUALITY = 78; // качество WebP (0–100)
const SRC_DIR = 'images-src';
const PUBLIC_DIR = 'public';
const OUT_DIR = 'public/images';
const MANIFEST = 'src/data/images.json';
const REF_DIRS = ['src/content', 'src/data']; // где искать ссылки на картинки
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

/** Путь "a/B C/Фото 1.JPG" -> "a/b-c/foto-1.webp" (каждая часть латиницей). */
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
    .rotate() // учесть ориентацию из EXIF; сами метаданные не сохраняются
    .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: QUALITY, effort: 5 })
    .toFile(tmp);
  await rename(tmp, out);
  return info;
}

/** Ошибка, если фото слишком маленькое; иначе null. */
async function sizeProblem(input, url) {
  if (SMALL_OK.some((re) => re.test(url))) return null;
  const meta = await sharp(input).metadata();
  const side = Math.max(meta.width ?? 0, meta.height ?? 0);
  if (side >= MIN_SIDE) return null;
  return `слишком маленькое фото: ${meta.width}×${meta.height} px. Нужно минимум ${MIN_SIDE} px по длинной стороне — загрузите оригинал в большем размере`;
}

async function main() {
  let manifest = {};
  try {
    manifest = JSON.parse(await readFile(MANIFEST, 'utf8'));
  } catch {}

  const stats = { converted: 0, skipped: 0, inBytes: 0, outBytes: 0 };
  const errors = [];
  const renamed = new Map(); // старый адрес -> новый адрес (для замены ссылок)
  const claimed = new Map(); // новый адрес -> откуда (ловим совпадения имён)

  const claim = (url, from) => {
    if (claimed.has(url) && claimed.get(url) !== from) {
      errors.push(`${from}: даёт то же имя, что и ${claimed.get(url)} -> ${url}. Переименуйте один из файлов`);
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

  // --- А. images-src/ -> public/images/
  for await (const src of walk(SRC_DIR, INPUT_EXT)) {
    const rel = path.relative(SRC_DIR, src);
    const outRel = webpRelPath(rel);
    if (!outRel) {
      errors.push(`${src}: не получилось сделать имя латиницей — переименуйте файл`);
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

  // --- Б. public/images/: загруженные через админку
  for await (const file of walk(OUT_DIR, INPUT_EXT)) {
    const url = toUrl(file);
    const isWebp = path.extname(file).toLowerCase() === '.webp';
    const outRel = webpRelPath(path.relative(OUT_DIR, file));
    if (!outRel) {
      errors.push(`${file}: не получилось сделать имя латиницей — переименуйте файл`);
      continue;
    }
    const out = path.join(OUT_DIR, outRel);
    const newUrl = toUrl(out);

    // Уже готовый WebP с правильным именем
    if (isWebp && out === file && manifest[url]) {
      claim(url, file);
      stats.skipped++;
      continue;
    }

    // Новое фото: проверяем, что оно не слишком маленькое.
    // Маленькое не сжимаем и не добавляем в список — боевой сайт с ним не соберётся.
    try {
      const problem = await sizeProblem(file, newUrl);
      if (problem) {
        errors.push(`${file}: ${problem}`);
        continue;
      }
    } catch (err) {
      errors.push(`${file}: не удалось прочитать фото (${err.message})`);
      continue;
    }

    if (isWebp && out === file) {
      const meta = await sharp(file).metadata().catch(() => null);
      if (meta && Math.max(meta.width, meta.height) <= MAX_SIDE && !meta.exif) {
        claim(url, file);
        manifest[url] = { width: meta.width, height: meta.height };
        console.log(`✓ ${file}: уже готов, ${meta.width}×${meta.height}`);
        continue;
      }
    }

    if (!claim(newUrl, file)) continue;
    try {
      const buf = await readFile(file); // читаем в память: исходник и результат могут совпадать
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

  // --- Замена ссылок на переименованные файлы в материалах
  if (renamed.size) {
    for (const dir of REF_DIRS) {
      for await (const f of walk(dir, REF_EXT)) {
        if (path.resolve(f) === path.resolve(MANIFEST)) continue;
        const text = await readFile(f, 'utf8');
        let next = text;
        for (const [from, to] of renamed) {
          for (const variant of new Set([from, encodeURI(from), from.replace(/ /g, '%20')])) {
            next = next.split(variant).join(to);
            // ссылки без ведущего слэша (images/...) тоже встречаются
            next = next.split(variant.slice(1)).join(to.slice(1));
          }
        }
        if (next !== text) {
          await writeFile(f, next);
          console.log(`↻ ссылки обновлены: ${f}`);
        }
      }
    }
  }

  // Убираем из списка картинки, которых больше нет
  for (const key of Object.keys(manifest)) {
    if (!(await exists(path.join(PUBLIC_DIR, key)))) delete manifest[key];
  }
  const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
  await mkdir(path.dirname(MANIFEST), { recursive: true });
  await writeFile(MANIFEST, JSON.stringify(sorted, null, 2) + '\n');

  console.log(
    `\nГотово: обработано ${stats.converted}, без изменений ${stats.skipped}, всего картинок на сайте ${Object.keys(sorted).length}.`,
  );
  if (stats.converted) {
    console.log(`Вес: было ${kb(stats.inBytes)}, стало ${kb(stats.outBytes)} (в среднем ${kb(stats.outBytes / stats.converted)} на фото).`);
  }
  if (errors.length) {
    console.log(`\n⚠ Ошибки (${errors.length}):`);
    errors.forEach((e) => console.log(`  - ${e}`));
    process.exitCode = 1;
  }

  // Отчёт на странице запуска в GitHub (вкладка Actions)
  if (process.env.GITHUB_STEP_SUMMARY) {
    const lines = errors.length
      ? ['## ⚠ Некоторые фото не приняты', '', ...errors.map((e) => `- ${e}`), '',
         'Что сделать: в админке удалите эти фото из материала и загрузите оригиналы большего размера.']
      : [`## ✅ Фото готовы`, '', `Обработано: ${stats.converted}. Всего картинок на сайте: ${Object.keys(sorted).length}.`];
    await writeFile(process.env.GITHUB_STEP_SUMMARY, lines.join('\n') + '\n', { flag: 'a' });
  }
}

main();
