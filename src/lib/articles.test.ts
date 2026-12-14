import { afterEach, describe, expect, it } from 'vitest';
import {
  adjacentArticles,
  countByTag,
  formatArticleDate,
  readingMinutes,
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

  it('formats as day, short month, year', () => {
    expect(formatArticleDate('2020-06-12T00:00:00Z')).toBe('12 Jun 2020');
  });

  it('abbreviates every month to three letters', () => {
    expect(formatArticleDate('2020-09-30T00:00:00Z')).toBe('30 Sep 2020');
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

describe('readingMinutes', () => {
  it('counts words outside tags at 230 a minute', () => {
    const html = `<p>${'word '.repeat(690)}</p><h2>Heading</h2>`;
    expect(readingMinutes(html)).toBe(3);
  });

  it('is at least one minute', () => {
    expect(readingMinutes('<p>Short.</p>')).toBe(1);
    expect(readingMinutes('')).toBe(1);
  });
});

describe('adjacentArticles', () => {
  const list = [{ slug: 'newest' }, { slug: 'middle' }, { slug: 'oldest' }];

  it('gives the articles either side in a newest-first list', () => {
    expect(adjacentArticles(list, 'middle')).toEqual({
      newer: { slug: 'newest' },
      older: { slug: 'oldest' },
    });
  });

  it('leaves out a side with no article', () => {
    expect(adjacentArticles(list, 'newest')).toEqual({
      newer: undefined,
      older: { slug: 'middle' },
    });
    expect(adjacentArticles(list, 'oldest')).toEqual({
      newer: { slug: 'middle' },
      older: undefined,
    });
  });

  it('is empty for an unknown slug', () => {
    expect(adjacentArticles(list, 'missing')).toEqual({});
  });
});
