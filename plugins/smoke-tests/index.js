/**
 * Netlify build plugin: runs the Playwright smoke tests (e2e/) against the
 * build output before a production deploy, and fails the build if they fail.
 * A failed build publishes nothing, so the live site keeps serving the
 * previous deploy.
 *
 * It gates every production build, including those triggered by publishing
 * content in Kontent, which never go through GitHub. Other contexts are
 * skipped: GitHub CI already runs the same suite against each deploy preview's
 * live URL.
 *
 * Chromium is cached between builds with Netlify's build cache. Netlify's
 * build image already has the system libraries it needs.
 */
const os = require('os');
const path = require('path');

const browsersPath = path.join(os.homedir(), '.cache', 'ms-playwright');

module.exports = {
  async onPostBuild({ utils }) {
    const context = process.env.CONTEXT;
    if (context !== 'production') {
      console.log(
        `Smoke tests skipped in the ${context ?? 'unknown'} context; they gate production deploys only.`
      );
      return;
    }

    await utils.cache.restore(browsersPath);
    try {
      await utils.run.command('npx playwright install chromium');
    } catch (error) {
      utils.build.failBuild('Could not install Chromium for the smoke tests', {
        error,
      });
    }
    await utils.cache.save(browsersPath);

    try {
      // An empty BASE_URL makes Playwright serve the local build (public/).
      await utils.run.command('npm run test:e2e', { env: { BASE_URL: '' } });
    } catch (error) {
      utils.build.failBuild(
        'Smoke tests failed, so this build was not published. The live site still serves the previous deploy.',
        { error }
      );
    }
  },
};
