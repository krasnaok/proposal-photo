// Коллекции материалов (ТЗ, раздел 9). Те же поля — в админке: public/admin/config.yml.
// Если обязательное поле пустое, сборка остановится с понятной ошибкой,
// и неполный материал не попадёт на сайт.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const title = z.string().min(5, 'Заголовок слишком короткий').max(70, 'Заголовок длиннее 70 символов');
const description = z.string().min(50, 'Описание короче 50 символов').max(160, 'Описание длиннее 160 символов');
const image = z.string().regex(/^\/images\//, 'Картинка должна лежать в /images/');
const alt = z.string().min(3, 'Заполните описание картинки (alt)');
const faqItem = z.object({ question: z.string().min(3), answer: z.string().min(3) });
const draft = z.boolean().default(false); // true — материал не публикуется

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title,
    description,
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    author: z.string().min(2),
    category: z.string().min(2),
    tags: z.array(z.string()).default([]),
    cover: image,
    cover_alt: alt,
    faq: z.array(faqItem).default([]),
    draft,
  }),
});

const portfolio = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/portfolio' }),
  schema: z.object({
    title,
    description,
    date: z.coerce.date(),
    location: z.string().optional(), // slug локации
    cover: image,
    cover_alt: alt,
    gallery: z.array(z.object({ image, alt })).default([]),
    draft,
  }),
});

const services = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/services' }),
  schema: z.object({
    title,
    description,
    /** Короткий прямой ответ в начале страницы (2–4 предложения) — для Google и ИИ-поиска. */
    summary: z.string().min(50),
    price: z.string().optional(),
    order: z.number().default(100),
    cover: image,
    cover_alt: alt,
    faq: z.array(faqItem).default([]),
    draft,
  }),
});

const locations = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/locations' }),
  schema: z.object({
    title,
    description,
    summary: z.string().min(50),
    lat: z.number().min(-90).max(90).optional(),
    lng: z.number().min(-180).max(180).optional(),
    address: z.string().optional(),
    cover: image,
    cover_alt: alt,
    faq: z.array(faqItem).default([]),
    draft,
  }),
});

const reviews = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/reviews' }),
  schema: z.object({
    name: z.string().min(2),
    text: z.string().min(10),
    date: z.coerce.date(),
    source: z.string().optional(), // Google, The Knot, WeddingWire...
    source_url: z.string().url().optional().or(z.literal('')),
    rating: z.number().min(1).max(5).optional(),
    draft,
  }),
});

const faq = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/faq' }),
  schema: z.object({
    question: z.string().min(5),
    answer: z.string().min(10),
    order: z.number().default(100),
    draft,
  }),
});

export const collections = { blog, portfolio, services, locations, reviews, faq };
