import { describe, expect, it } from 'vitest';
import { listingPages, pagePath, pageTitle } from './pagination';

describe('pagePath', () => {
  it('puts page 0 at the base path, with a trailing slash', () => {
    expect(pagePath('/articles', 0)).toBe('/articles/');
  });

  it('puts later pages under /page/N', () => {
    expect(pagePath('/tag/ai', 2)).toBe('/tag/ai/page/2/');
  });
});

describe('pageTitle', () => {
  it('leaves the first page untitled by number', () => {
    expect(pageTitle('Journal', 0)).toBe('Journal');
  });

  it('numbers later pages from 1 for readers', () => {
    expect(pageTitle('Journal', 1)).toBe('Journal - Page 2');
  });
});

describe('listingPages', () => {
  const items = Array.from({ length: 17 }, (_, i) => i);

  it('creates no pages for no items', () => {
    expect(listingPages('/articles', [])).toEqual([]);
  });

  it('gives each page its rest param and slice of items', () => {
    const pages = listingPages('/articles', items, 8);
    expect(pages.map(({ page }) => page)).toEqual([
      undefined,
      'page/1',
      'page/2',
    ]);
    expect(pages.map(({ items }) => items)).toEqual([
      [0, 1, 2, 3, 4, 5, 6, 7],
      [8, 9, 10, 11, 12, 13, 14, 15],
      [16],
    ]);
  });

  it('gives each page its path and neighbours', () => {
    expect(
      listingPages('/tag/ai', items, 8).map(({ context }) => context)
    ).toEqual([
      {
        currentPage: 0,
        path: '/tag/ai/',
        prevPath: undefined,
        nextPath: '/tag/ai/page/1/',
      },
      {
        currentPage: 1,
        path: '/tag/ai/page/1/',
        prevPath: '/tag/ai/',
        nextPath: '/tag/ai/page/2/',
      },
      {
        currentPage: 2,
        path: '/tag/ai/page/2/',
        prevPath: '/tag/ai/page/1/',
        nextPath: undefined,
      },
    ]);
  });

  it('has a single page with no neighbours when everything fits', () => {
    const [only, ...rest] = listingPages('/articles', items.slice(0, 8), 8);
    expect(rest).toEqual([]);
    expect(only?.context).toMatchObject({
      prevPath: undefined,
      nextPath: undefined,
    });
  });

  it('defaults to 8 items a page', () => {
    expect(listingPages('/tag/ai', items)).toHaveLength(3);
  });
});
