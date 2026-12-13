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
