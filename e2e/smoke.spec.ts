import { type Page } from '@playwright/test';
import {
  brokenImages,
  expect,
  expectCleanConsole,
  findArticleWithCode,
  test,
} from './helpers';

test.describe('pages load cleanly', () => {
  // `fixme` names the Astro migration sub-issue that ports the page and
  // re-enables its test.
  const staticPages: Array<{ path: string; heading: RegExp; fixme?: string }> =
    [
      { path: '/', heading: /./, fixme: '#119' },
      { path: '/articles/', heading: /./, fixme: '#121' },
      { path: '/articles/page/1', heading: /./, fixme: '#121' },
      { path: '/about/', heading: /./, fixme: '#119' },
      { path: '/philosophy/', heading: /./, fixme: '#119' },
    ];

  for (const { path, heading, fixme } of staticPages) {
    test(path, async ({ page, consoleProblems }) => {
      test.fixme(!!fixme, `Not ported to Astro yet (${fixme})`);
      await page.goto(path);
      await expect(page.getByRole('heading').first()).toHaveText(heading);
      await expect(page.locator('main, [role=main], body')).toBeVisible();
      expect(await brokenImages(page)).toEqual([]);
      await expectCleanConsole(page, consoleProblems);
    });
  }

  // #120 ports the article page and re-enables this.
  test.fixme('an article renders with highlighted code', async ({
    page,
    request,
    consoleProblems,
  }) => {
    await page.goto(await findArticleWithCode(request));
    await expect(page.locator('h1').first()).not.toBeEmpty();
    await expect(page.locator('pre code [class*=hljs-]').first()).toBeVisible();
    expect(await brokenImages(page)).toEqual([]);
    await expectCleanConsole(page, consoleProblems);
  });

  // #121 ports the tag pages and re-enables this.
  test.fixme('a tag page renders, reached from an article', async ({
    page,
    request,
    consoleProblems,
  }) => {
    await page.goto(await findArticleWithCode(request));
    await page.locator('a[href^="/tag/"]').first().click();
    await expect(page).toHaveURL(/\/tag\//);
    await expect(page.locator('h1, h2').first()).toBeVisible();
    await expectCleanConsole(page, consoleProblems);
  });

  // #119 ports the 404 page and re-enables this.
  test.fixme('a missing page shows the 404 page', async ({ page }) => {
    const response = await page.goto('/nonexistent/');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading').first()).toBeVisible();
  });
});

test.describe('navigation', () => {
  // #121 ports the article list and re-enables this.
  test.fixme('article list links to articles and paginates', async ({
    page,
  }) => {
    await page.goto('/articles/');
    const first = page.locator('.featured-article__title-link').first();
    await expect(first).toBeVisible();
    await first.click();
    await expect(page).toHaveURL(/\/articles\/[^/]+\/$/);

    await page.goto('/articles/');
    await page.locator('a[rel=next]').click();
    await expect(page).toHaveURL(/\/articles\/page\/1\/?$/);
  });
});

test.describe('theme toggle', () => {
  test('switches to dark and persists across reload', async ({
    page,
    consoleProblems,
  }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.getByRole('button', { name: 'Activate dark mode' }).click();

    await expect(page.locator('body')).toHaveClass(/dark-theme/);
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe(
      'dark'
    );

    await page.reload();
    await expect(page.locator('body')).toHaveClass(/dark-theme/);
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe(
      'dark'
    );
    await expect(
      page.getByRole('button', { name: 'Activate light mode' })
    ).toBeVisible();
    await expectCleanConsole(page, consoleProblems);
  });

  test('dark mode survives a client-side navigation', async ({
    page,
    consoleProblems,
  }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.getByRole('button', { name: 'Activate dark mode' }).click();
    await expect(page.locator('body')).toHaveClass(/dark-theme/);

    await page.locator('.header__nav-item-link', { hasText: 'About' }).click();
    await expect(page).toHaveURL(/\/about\/$/);
    await expect(page.locator('body')).toHaveClass(/dark-theme/);
    await expect(
      page.getByRole('button', { name: 'Activate light mode' })
    ).toBeVisible();
    await expectCleanConsole(page, consoleProblems);
  });
});

test.describe('client-side navigation', () => {
  /** Clicks the header's About link and waits for the URL to change. */
  const goToAbout = async (page: Page) => {
    await page.locator('.header__nav-item-link', { hasText: 'About' }).click();
    await expect(page).toHaveURL(/\/about\/$/);
  };

  test('header links navigate without a full page load', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    // A full page load would start a fresh window and lose this.
    await page.evaluate(() => {
      (window as Window & { navMarker?: boolean }).navMarker = true;
    });

    await goToAbout(page);
    expect(
      await page.evaluate(
        () => (window as Window & { navMarker?: boolean }).navMarker
      )
    ).toBe(true);
  });

  test('a page view is sent after a client-side navigation', async ({
    page,
  }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const pageViews = () =>
      page.evaluate(
        () =>
          (window.dataLayer ?? []).filter(
            (args) => args[0] === 'event' && args[1] === 'page_view'
          ).length
      );
    expect(await pageViews()).toBe(1);

    await goToAbout(page);
    await expect.poll(pageViews).toBe(2);
  });
});
