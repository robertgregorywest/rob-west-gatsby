export type Tag = {
  codename: string;
  name: string;
};

/** What a listing shows for an article (`ArticleSummary`). */
export type Article = {
  title: string;
  summary: string;
  slug: string;
  published: string;
  tags: Tag[];
};

export type TagSummary = Tag & {
  summary: string;
  count: number;
};

/**
 * How many articles each topic has, in codename order (the order Gatsby's
 * `group` gave the tag listing).
 */
export const countByTag = (
  articles: readonly Article[]
): Array<{ codename: string; count: number }> => {
  const counts = new Map<string, number>();
  for (const { tags } of articles) {
    for (const { codename } of tags) {
      counts.set(codename, (counts.get(codename) ?? 0) + 1);
    }
  }
  return [...counts]
    .map(([codename, count]) => {
      return { codename, count };
    })
    .sort((a, b) => (a.codename < b.codename ? -1 : 1));
};

/**
 * Joins per-tag article counts with each tag's summary entry. Tags without a
 * summary entry are left out, and the order of `counts` is kept.
 */
export const toTagSummaries = (
  counts: ReadonlyArray<{ codename: string; count: number }>,
  summaries: ReadonlyArray<Tag & { summary: string }>
): TagSummary[] =>
  counts.flatMap(({ codename, count }) => {
    const source = summaries.find((summary) => summary.codename === codename);
    return source === undefined ? [] : [{ ...source, count }];
  });

export const formatArticleDate = (date: string) =>
  new Date(date).toLocaleDateString('en-gb', {
    // Kontent dates are UTC midnight; don't shift them into the viewer's zone.
    timeZone: 'UTC',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

/** Average adult silent reading speed, in words a minute. */
const WORDS_PER_MINUTE = 230;

/**
 * Minutes to read an article body, from its HTML: at least 1. Code and
 * embedded items count as words too, which errs towards a longer estimate.
 */
export const readingMinutes = (html: string) => {
  const words = html
    .replace(/<[^>]*>/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
};

/**
 * The article published before `slug` in a newest-first list, if there is
 * one.
 */
export const olderArticle = <T extends { slug: string }>(
  articles: readonly T[],
  slug: string
): T | undefined => {
  const index = articles.findIndex((article) => article.slug === slug);
  return index === -1 ? undefined : articles[index + 1];
};
