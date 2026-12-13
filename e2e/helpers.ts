import {
  test as base,
  expect,
  type APIRequestContext,
  type Page,
} from '@playwright/test';

let articleWithCode: Promise<string> | undefined;

/**
 * Path of an article page whose server-rendered HTML contains highlighted
 * code. Found through the site's own sitemap, so it works against the local
 * build and a deployed site alike. The sitemap lists production URLs, so only
 * their paths are used.
 */
export const findArticleWithCode = (
  request: APIRequestContext
): Promise<string> => {
  articleWithCode ??= (async () => {
    const sitemap = await (await request.get('/sitemap-0.xml')).text();
    const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
      .flatMap(([, loc]) => (loc ? [new URL(loc).pathname] : []))
      .filter((p) => /^\/articles\/(?!page\/)[^/]+\/$/.test(p));
    for (const p of paths) {
      const html = await (await request.get(p)).text();
      if (html.includes('<span class="hljs-')) return p;
    }
    throw new Error('No article in the sitemap contains a code block');
  })();
  return articleWithCode;
};

/**
 * Scripts that aren't part of the site, answered with an empty script so
 * every test is hermetic. (Blocking them outright would log a console error.)
 * - Google Analytics.
 * - Netlify's deploy preview toolbar, which only deploy previews inject. It
 *   loads Netlify's own app, analytics and videos, which can keep the network
 *   busy long enough for `networkidle` to time out.
 */
const thirdPartyScripts = [
  /google(tagmanager|-analytics)\.com/,
  /\/\.netlify\/scripts\/cdp(\?|$)/,
];

/**
 * `test` with third-party scripts stubbed in every test, and a
 * `consoleProblems` fixture that collects console errors, console warnings
 * and uncaught page errors.
 */
export const test = base.extend<{
  stubThirdParty: undefined;
  consoleProblems: string[];
}>({
  stubThirdParty: [
    async ({ page }, provide) => {
      for (const pattern of thirdPartyScripts) {
        await page.route(pattern, (route) =>
          route.fulfill({
            status: 200,
            contentType: 'application/javascript',
            body: '',
          })
        );
      }
      await provide(undefined);
    },
    { auto: true },
  ],
  consoleProblems: async ({ page }, provide) => {
    const problems: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error' || message.type() === 'warning') {
        problems.push(`[${message.type()}] ${message.text()}`);
      }
    });
    page.on('pageerror', (error) =>
      problems.push(`[pageerror] ${error.message}`)
    );
    await provide(problems);
  },
});

export { expect };

/** Waits for the page to settle, then asserts nothing was logged to the console. */
export const expectCleanConsole = async (page: Page, problems: string[]) => {
  await page.waitForLoadState('networkidle');
  expect(problems).toEqual([]);
};

export const brokenImages = (page: Page) =>
  page.evaluate(() =>
    [...document.images]
      .filter((img) => img.complete && img.naturalWidth === 0)
      .map((img) => img.src)
  );
