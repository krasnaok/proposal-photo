# proposal.photo

Сайт на [Astro](https://astro.build), хостинг — Cloudflare Workers (статические файлы).
Полное ТЗ: [TZ-site.md](TZ-site.md). Ход работ: [TODO.md](TODO.md).

## Ветки
- `main` — рабочий сайт (proposal.photo). Индексируется.
- `draft` — черновик, сюда идут все правки. Закрыт от индексации.
- Инструкция для владельца: [docs/how-to-publish.md](docs/how-to-publish.md).

## Команды
```bash
npm install          # установить зависимости (Node.js — см. .nvmrc)
npm run dev          # локальный сервер для разработки
npm run build        # сборка (по умолчанию — как черновик, с noindex)
npm run build:prod   # сборка как боевой сайт
npm run preview      # сборка + локальный сервер Cloudflare
```

## Как устроен noindex
Решение «боевой / черновик» принимается в [src/lib/env.mjs](src/lib/env.mjs):
боевая только сборка ветки `main` в Cloudflare (`WORKERS_CI_BRANCH=main`).
[integrations/indexing.mjs](integrations/indexing.mjs) после сборки пишет `robots.txt` и `_headers`.
Адреса `*.workers.dev` закрыты от индексации всегда.

## Секреты
Никаких паролей и ключей в репозитории. Локальные секреты — в `.env` / `.dev.vars` (в `.gitignore`).
