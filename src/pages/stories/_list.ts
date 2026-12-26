// Builds StoryListPage props for /stories/, /stories/page/N/ and /stories/<filter>/.
import { loadStories, page } from './_lib';
import { fill } from '../../lib/data';
import type { Story } from '../../lib/content';

export async function listProps(opts: { pageNo?: number; filterId?: string }) {
  const { stories, placeOf, filters } = await loadStories();
  const ix = page.index;
  const filter = filters.find((f) => f.id === opts.filterId);
  const chips = [
    { label: ix.all_label, href: '/stories/', active: !filter },
    ...filters.filter((f) => f.stories.length).map((f) => ({ label: f.label, href: `/stories/${f.id}/`, active: f.id === filter?.id })),
  ].slice(0, stories.length > 1 ? undefined : 0);
  const help = page.help;
  const draftNote = ix.draft_note;
  const filtersLabel = ix.filters_label;
  if (filter) {
    return {
      seo: filter.seo,
      // "Central Park proposal stories" would compete with /locations/central-park/.
      noindex: true,
      crumbs: [{ name: 'Home', href: '/' }, { name: ix.crumb, href: '/stories/' }, { name: filter.label }],
      title: filter.title,
      lead: filter.lead,
      stories: filter.stories as Story[],
      placeOf, chips, help, draftNote, filtersLabel,
    };
  }
  const per = ix.per_page;
  const total = Math.max(1, Math.ceil(stories.length / per));
  const current = opts.pageNo ?? 1;
  return {
    seo: current === 1 ? ix.seo : { title: fill(ix.page_title, { page: String(current) }), description: ix.seo.description },
    crumbs: [{ name: 'Home', href: '/' }, { name: ix.crumb }],
    title: ix.title,
    lead: ix.lead,
    stories: stories.slice((current - 1) * per, current * per),
    pager: { current, total, base: '/stories/' },
    placeOf, chips, help, draftNote, filtersLabel,
  };
}

export async function pageCount() {
  const { stories } = await loadStories();
  return Math.max(1, Math.ceil(stories.length / page.index.per_page));
}
