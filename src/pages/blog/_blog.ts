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

/** Puts the booking box into the article, about a third of the way down, so most readers reach it (owner 2027-01-02).
 *  It always stands between two pieces of text, never next to a photo: two boxes in a row look heavy.
 *  Best place: before a section heading. If photos stand there, between two paragraphs (the text block is split). */
type Block = Post['data']['blocks'][number];
const CTA_AT = 0.36;
const intro = (s: string) => /:\W*$/.test(s);
export function withCta<T>(blocks: Block[], cta: T): (Block | T)[] {
  const size = (b?: Block) => (b?.type === 'text' ? words(`${b.h2 ?? ''} ${b.md}`) : 0);
  const total = blocks.reduce((n, b) => n + size(b), 0) || 1;
  const heads: { i: number; at: number }[] = [];
  const gaps: { i: number; k: number; at: number; min: number }[] = [];
  let read = 0;
  blocks.forEach((b, i) => {
    if (b.type === 'text') {
      const parts = b.md.trim().split(/\n{2,}/);
      const before = blocks[i - 1];
      if (b.h2 && before?.type === 'text' && !intro(before.md)) heads.push({ i, at: read / total });
      let n = read + words(b.h2 ?? '');
      parts.forEach((part, k) => {
        // not after a heading or an intro line ("…:"), not before or inside a list
        const above = parts.slice(0, k).join(' '), below = parts.slice(k).join(' ');
        if (k > 0 && !/^#/.test(parts[k - 1]) && !intro(parts[k - 1]) && !/^([-*]|\d+\.) /.test(part)) gaps.push({ i, k, at: n / total, min: Math.min(words(above), words(below)) });
        n += words(part);
      });
    }
    read += size(b);
  });
  const near = <P extends { at: number }>(list: P[]) => [...list].sort((a, b) => Math.abs(a.at - CTA_AT) - Math.abs(b.at - CTA_AT))[0];
  const head = near(heads.filter((h) => h.at >= 0.2 && h.at <= 0.5));
  if (head) return [...blocks.slice(0, head.i), cta, ...blocks.slice(head.i)];
  // 20 words on each side if possible: a lonely line beside the box looks lost
  const ok = gaps.filter((g) => g.at >= 0.15 && g.at <= 0.6);
  const gap = near(ok.filter((g) => g.min >= 20)) ?? near(ok.filter((g) => g.min >= 6)) ?? near(gaps) ?? null;
  const b = gap && blocks[gap.i];
  if (!gap || b?.type !== 'text') return [...blocks, cta];
  const parts = b.md.trim().split(/\n{2,}/);
  return [...blocks.slice(0, gap.i), { ...b, md: parts.slice(0, gap.k).join('\n\n') }, cta, { type: 'text', md: parts.slice(gap.k).join('\n\n') }, ...blocks.slice(gap.i + 1)];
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
