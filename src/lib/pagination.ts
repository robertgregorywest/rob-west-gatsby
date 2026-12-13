/**
 * Numbering scheme for paginated listings (journal, tags): which pages exist
 * and where they live. Page numbers are zero-based; page 0 lives at
 * `basePath`.
 */

/** Articles per listing page. scripts/verify-build.js keeps its own copy. */
export const ARTICLES_PER_PAGE = 8;

export type PageContext = {
  currentPage: number;
  /** This page's path, e.g. `/articles/page/1/`. */
  path: string;
  /** The neighbouring pages' paths, if there are any. */
  prevPath: string | undefined;
  nextPath: string | undefined;
};

/** `/articles/` for page 0, `/articles/page/<n>/` after. */
export const pagePath = (basePath: string, page: number) =>
  page === 0 ? `${basePath}/` : `${basePath}/page/${page}/`;

/**
 * The pages of a listing, for `getStaticPaths` on a `[...page]` route: each
 * page's rest param (`undefined` for page 0, `page/<n>` after), its context
 * and its slice of `items`. Astro's own `paginate()` numbers pages from 1;
 * the site's URLs number them from 0.
 *
 * @param basePath e.g. `/articles` or `/tag/dotnet`
 */
export const listingPages = <T>(
  basePath: string,
  items: readonly T[],
  perPage = ARTICLES_PER_PAGE
) => {
  const numPages = Math.ceil(items.length / perPage);
  return Array.from({ length: numPages }, (_, i) => {
    const context: PageContext = {
      currentPage: i,
      path: pagePath(basePath, i),
      prevPath: i > 0 ? pagePath(basePath, i - 1) : undefined,
      nextPath: i < numPages - 1 ? pagePath(basePath, i + 1) : undefined,
    };
    return {
      page: i === 0 ? undefined : `page/${i}`,
      context,
      items: items.slice(i * perPage, (i + 1) * perPage),
    };
  });
};

/** "Journal" on page 0, "Journal - Page 2" on the page after. */
export const pageTitle = (title: string, currentPage: number) =>
  currentPage > 0 ? `${title} - Page ${currentPage + 1}` : title;
