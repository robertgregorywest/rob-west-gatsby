import { afterEach, describe, expect, it } from 'vitest';
import {
  countByTag,
  formatArticleDate,
  toTagSummaries,
  type Article,
} from './articles';

const article = (...codenames: string[]): Article => {
  return {
    title: 'A title',
    summary: 'A summary',
    slug: 'a-title',
    published: '2020-06-12T00:00:00Z',
    tags: codenames.map((codename) => {
      return { codename, name: codename.toUpperCase() };
    }),
  };
};

describe('countByTag', () => {
  it('counts articles per topic in codename order', () => {
    expect(
      countByTag([article('dotnet', 'ai'), article('ai'), article()])
    ).toEqual([
      { codename: 'ai', count: 2 },
      { codename: 'dotnet', count: 1 },
    ]);
  });

  it('gives no counts for no articles', () => {
    expect(countByTag([])).toEqual([]);
  });
});

describe('toTagSummaries', () => {
  const summary = (codename: string, name: string, text: string) => {
    return { codename, name, summary: text };
  };

  it('joins counts with summaries in count order', () => {
    expect(
      toTagSummaries(
        [
          { codename: 'ai', count: 3 },
          { codename: 'dotnet', count: 5 },
        ],
        [
          summary('dotnet', '.NET', 'About .NET'),
          summary('ai', 'AI', 'About AI'),
        ]
      )
    ).toEqual([
      { codename: 'ai', name: 'AI', summary: 'About AI', count: 3 },
      { codename: 'dotnet', name: '.NET', summary: 'About .NET', count: 5 },
    ]);
  });

  it('skips tags with no summary entry', () => {
    expect(
      toTagSummaries(
        [{ codename: 'orphan', count: 1 }],
        [summary('ai', 'AI', 'About AI')]
      )
    ).toEqual([]);
  });
});

describe('formatArticleDate', () => {
  const originalTz = process.env.TZ;
  afterEach(() => {
    if (originalTz === undefined) delete process.env.TZ;
    else process.env.TZ = originalTz;
  });

  it('formats as day, short month, year in en-GB', () => {
    expect(formatArticleDate('2020-06-12T00:00:00Z')).toBe('12 Jun 2020');
  });

  // Kontent publish dates are UTC midnight. Formatting in the viewer's local
  // timezone shows the previous day west of UTC and makes the client render
  // differ from the HTML built in UTC.
  it.each(['UTC', 'America/Los_Angeles', 'Pacific/Auckland'])(
    'shows the same calendar day in %s',
    (tz) => {
      process.env.TZ = tz;
      expect(formatArticleDate('2019-08-05T00:00:00Z')).toBe('5 Aug 2019');
    }
  );
});
