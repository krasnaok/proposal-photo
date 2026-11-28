// После сборки пишет в dist/ файлы robots.txt и _headers
// в зависимости от окружения (боевое или черновое). См. src/lib/env.mjs.
import { writeFile } from 'node:fs/promises';
import { isProduction } from '../src/lib/env.mjs';

// Заголовки. Каждый шаблон адреса — только ОДИН раз в файле
// (повторное правило для того же адреса перекрывает предыдущее).
function headersFile(prod) {
  return `# Сгенерировано integrations/indexing.mjs — не править вручную.

# Адреса *.workers.dev (служебные и превью) никогда не индексируются,
# даже у боевой сборки: индексироваться должен только основной домен.
https://:version.:subdomain.workers.dev/*
  X-Robots-Tag: noindex, nofollow

# Все страницы: безопасность${prod ? '' : ' + ЧЕРНОВИК закрыт от поисковиков и ИИ-краулеров'}
/*
${prod ? '' : '  X-Robots-Tag: noindex, nofollow\n'}  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN

# Админка никогда не индексируется
/admin/*
  X-Robots-Tag: noindex, nofollow
  Cache-Control: no-cache

# Долгий кэш для файлов с хэшем в имени (CSS/JS от Astro)
/_astro/*
  Cache-Control: public, max-age=31536000, immutable
`;
}

const DRAFT_ROBOTS = `# Черновая версия сайта — индексация запрещена.
User-agent: *
Disallow: /
`;

function productionRobots(site) {
  // ИИ-краулеры (поиск и обучение) разрешены — решение владельца от 2026-11-28.
  // Чтобы закрыть отдельного бота (например, только обучение), добавить блок:
  //   User-agent: GPTBot
  //   Disallow: /
  return `User-agent: *
Allow: /
Disallow: /admin

Sitemap: ${new URL('/sitemap-index.xml', site).href}
`;
}

export default function indexing() {
  let site;
  return {
    name: 'indexing',
    hooks: {
      'astro:config:done': ({ config }) => {
        site = config.site;
      },
      'astro:build:done': async ({ dir, logger }) => {
        const prod = isProduction();
        await writeFile(new URL('_headers', dir), headersFile(prod));
        await writeFile(new URL('robots.txt', dir), prod ? productionRobots(site) : DRAFT_ROBOTS);
        logger.info(prod ? 'Боевая сборка: индексация РАЗРЕШЕНА' : 'Черновая сборка: индексация ЗАПРЕЩЕНА (noindex)');
      },
    },
  };
}
