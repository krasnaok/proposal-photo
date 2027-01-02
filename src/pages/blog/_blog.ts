// Blog helpers: categories, read time, dates, light Markdown → HTML for post blocks.
// (Underscore file: not a route.)
import { links } from '../../lib/links';
import { nyDate } from '../../lib/years.mjs';
import page from '../../content/pages/blog.json';
import { getPosts, type Post } from '../../lib/content';
import { fill } from '../../lib/data';

export const blogCopy = page;
export const categories = page.categories;
export const category = (id: string) => categories.find((c) => c.id === id);
export const categoryName = (id: string = '') => category(id)?.name ?? id.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

/** Category pages don't exist yet: links go to /blog/ (SPEC 3). */
export const categoryHref = (_id: string) => '/blog/';

const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
export function readMinutes(post: Post): number {
  const d = post.data;
  if (d.read_minutes) return d.read_minutes;
  let n = words(post.body ?? '') + words(d.short_answer ?? '');
  for (const b of d.blocks) if (b.type === 'text') n += words(`${b.h2 ?? ''} ${b.md}`);
  for (const f of d.faq) n += words(`${f.q} ${f.a}`);
  return Math.max(1, Math.ceil(n / 230));
}

/** Where the booking box goes: before the section heading closest to 36% of the text, so most readers reach it
 *  (owner 2027-01-02). Returns the index of the block it stands before. */
const CTA_AT = 0.36;
export function ctaIndex(blocks: Post['data']['blocks']): number {
  const size = blocks.map((b) => (b.type === 'text' ? words(`${b.h2 ?? ''} ${b.md}`) : 0));
  const total = size.reduce((a, b) => a + b, 0) || 1;
  let read = 0;
  const spots: { i: number; h2: boolean; off: number }[] = [];
  blocks.forEach((b, i) => {
    if (i > 0 && read > 0 && b.type === 'text') spots.push({ i, h2: !!b.h2, off: Math.abs(read / total - CTA_AT) });
    read += size[i];
  });
  const list = spots.some((s) => s.h2) ? spots.filter((s) => s.h2) : spots;
  return list.sort((a, b) => a.off - b.off)[0]?.i ?? blocks.length;
}

/** "8 min read" — only the read time in v0 (no categories, SPEC update 2 §7). */
export const cardMeta = (post: Post) => fill(page.grid.meta, { minutes: String(readMinutes(post)) });

export const isoDate = (d: Date) => d.toISOString().slice(0, 10);

/** /blog/ opens with the article of the season, picked as on the home page (`home_months`, then `home_order`);
 *  the rest are the newest first. No article for this month: the newest one that is not seasonal (owner 2027-01-01). */
export async function blogPosts(): Promise<Post[]> {
  const posts = await getPosts();
  const month = nyDate().m;
  const season = posts.filter((p) => p.data.home_months.includes(month)).sort((a, b) => a.data.home_order - b.data.home_order);
  const first = season[0] ?? posts.find((p) => !p.data.home_months.length);
  return first ? [first, ...posts.filter((p) => p !== first)] : posts;
}

/** Posts split into pages (page 1 = first `per_page`). */
export const PER_PAGE = page.grid.per_page;
export const pageCount = (n: number) => Math.max(1, Math.ceil(n / PER_PAGE));
export const pageSlice = <T>(list: T[], p: number) => list.slice((p - 1) * PER_PAGE, p * PER_PAGE);

export const postsByAuthor = async (authorId: string) => (await getPosts()).filter((p) => p.data.author.id === authorId);

// ---------- Light Markdown (post text blocks, FAQ answers, bios) ----------

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** Inline: [[placeholder]], [link](url), **bold**, *italic*. Text is escaped first. */
export function inline(s: string): string {
  return links(esc(s).replace(/\[\[(.+?)\]\]/g, '<span class="ph">$1</span>'))
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\s][^*]*?)\*/g, '$1<em>$2</em>');
}

/** Blocks separated by blank lines: paragraphs, ### h3, "- " and "1. " lists. */
export function markdown(md: string): string {
  return md
    .trim()
    .split(/\n\s*\n/)
    .filter((b) => b.trim())
    .map((b) => {
      const t = b.trim();
      if (t.startsWith('### ')) return `<h3>${inline(t.slice(4))}</h3>`;
      const lines = t.split('\n').map((l) => l.trim());
      if (lines.every((l) => /^[-*] /.test(l))) return `<ul>${lines.map((l) => `<li>${inline(l.slice(2))}</li>`).join('')}</ul>`;
      if (lines.every((l) => /^\d+\. /.test(l))) return `<ol>${lines.map((l) => `<li>${inline(l.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`;
      return `<p>${inline(lines.join(' '))}</p>`;
    })
    .join('\n');
}
