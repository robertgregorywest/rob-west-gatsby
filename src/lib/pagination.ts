/**
 * Numbering scheme for paginated listings (journal, tags): which pages exist,
 * where they live, and how each one is titled and canonicalised. Page numbers
 * are zero-based; page 0 lives at `basePath`.
 */

/** Articles per listing page. scripts/verify-build.js keeps its own copy. */
export const ARTICLES_PER_PAGE = 8;

export type PageContext = {
  basePath: string;
  currentPage: number;
  limit: number;
  skip: number;
  prevPagePath: string;
  nextPagePath: string;
  hasPrevPage: boolean;
  hasNextPage: boolean;
};

const pagePath = (basePath: string, page: number) =>
  page === 0 ? basePath : `${basePath}/page/${page}`;

/**
 * One entry per page needed to list `totalCount` items.
 *
 * @param basePath e.g. `/articles` or `/tag/dotnet`
 */
export const paginate = (
  basePath: string,
  totalCount: number,
  perPage: number
): Array<{ path: string; context: PageContext }> => {
  const numPages = Math.ceil(totalCount / perPage);
  return Array.from({ length: numPages }, (_, i) => {
    return {
      path: pagePath(basePath, i),
      context: {
        basePath,
        currentPage: i,
        limit: perPage,
        skip: i * perPage,
        prevPagePath: pagePath(basePath, Math.max(i - 1, 0)),
        nextPagePath: pagePath(basePath, i + 1),
        hasPrevPage: i !== 0,
        hasNextPage: i !== numPages - 1,
      },
    };
  });
};

/**
 * The pages of a listing, for `getStaticPaths` on a `[...page]` route: each
 * page's rest param (`undefined` for page 0, `page/<n>` after), its context
 * and its slice of `items`. Astro's own `paginate()` numbers pages from 1;
 * the site's URLs number them from 0.
 */
export const listingPages = <T>(
  basePath: string,
  items: readonly T[],
  perPage = ARTICLES_PER_PAGE
) =>
  paginate(basePath, items.length, perPage).map(({ path, context }) => {
    return {
      page:
        context.currentPage === 0 ? undefined : path.slice(basePath.length + 1),
      context,
      items: items.slice(context.skip, context.skip + context.limit),
    };
  });

/** "Journal" on page 0, "Journal - Page 2" on the page after. */
export const pageTitle = (title: string, currentPage: number) =>
  currentPage > 0 ? `${title} - Page ${currentPage + 1}` : title;

export const canonicalUrl = (
  siteUrl: string | null | undefined,
  basePath: string,
  currentPage: number
) => `${(siteUrl ?? '').replace(/\/$/, '')}${pagePath(basePath, currentPage)}/`;
