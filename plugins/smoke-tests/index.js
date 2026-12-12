/**
 * SPIKE: can the Playwright smoke tests run inside a Netlify build?
 *
 * Runs after the build and before the deploy (onPostBuild), so failing here
 * stops the deploy. Installs Chromium (cached between builds), serves the
 * build output locally and runs the smoke suite against it, logging how long
 * each part takes.
 */
const os = require('os');
const path = require('path');

const browsersPath = path.join(os.homedir(), '.cache', 'ms-playwright');

const timed = async (label, fn) => {
  const start = Date.now();
  try {
    return await fn();
  } finally {
    console.log(`[smoke-tests] ${label}: ${(Date.now() - start) / 1000}s`);
  }
};

module.exports = {
  async onPostBuild({ utils }) {
    const restored = await timed('restore browser cache', () =>
      utils.cache.restore(browsersPath)
    );
    console.log(`[smoke-tests] browser cache restored: ${restored}`);

    await timed('install chromium', () =>
      utils.run.command('npx playwright install chromium')
    );

    await timed('save browser cache', () => utils.cache.save(browsersPath));

    try {
      await timed('smoke tests', () =>
        utils.run.command('npx playwright test', {
          env: { BASE_URL: '' },
        })
      );
    } catch (error) {
      utils.build.failBuild('Smoke tests failed', { error });
    }
  },
};
