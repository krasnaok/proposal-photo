// Единственное место, где решается: это боевой сайт или нет.
//
// Боевым считается ТОЛЬКО сборка ветки `main` в Cloudflare Workers Builds
// (переменная WORKERS_CI_BRANCH выставляется Cloudflare автоматически).
// Всё остальное (ветка draft, временные ветки, локальная сборка) — черновик:
// получает noindex в <meta>, заголовок X-Robots-Tag и robots.txt с запретом.
// По умолчанию сайт ЗАКРЫТ от индексации — так ошибка настройки не выпустит
// черновик в Google.
//
// Для локальной проверки боевой сборки: SITE_ENV=production npm run build

export const PRODUCTION_BRANCH = 'main';

export function isProduction() {
  const branch = process.env.WORKERS_CI_BRANCH;
  if (branch) return branch === PRODUCTION_BRANCH;
  return process.env.SITE_ENV === 'production';
}
