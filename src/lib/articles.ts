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

/** How many articles each topic has, in codename order. */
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

// Spelled out rather than left to `toLocaleDateString`, whose en-GB short
// months mix three letters with four ("Sept").
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/**
 * Day, short month and year, such as "5 Sep 2019". Kontent dates are UTC
 * midnight, so it reads the UTC date rather than shift it into the viewer's
 * zone.
 */
export const formatArticleDate = (date: string) => {
  const d = new Date(date);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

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
 * The articles published either side of `slug` in a newest-first list: the
 * one after it (`newer`) and the one before it (`older`), where they exist.
 */
export const adjacentArticles = <T extends { slug: string }>(
  articles: readonly T[],
  slug: string
): { newer?: T; older?: T } => {
  const index = articles.findIndex((article) => article.slug === slug);
  if (index === -1) return {};
  return { newer: articles[index - 1], older: articles[index + 1] };
};
