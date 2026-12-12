/**
 * Waits for Netlify's deploy preview of one commit and prints its URL, so the
 * smoke tests can run against the site Netlify actually serves. Netlify reports
 * each preview to GitHub as a commit status; this polls that status until it
 * succeeds or fails.
 *
 * Environment:
 *   GITHUB_TOKEN       token that can read commit statuses
 *   GITHUB_REPOSITORY  owner/repo
 *   SHA                the commit Netlify built (a pull request's head commit)
 *   GITHUB_OUTPUT      optional: in GitHub Actions, the URL is written here as
 *                      `url`, for later steps
 */
const fs = require('fs');

const context = 'netlify/rob-west/deploy-preview';
// Only accept a URL on this site's own Netlify domain.
const allowedUrl = /^https:\/\/[a-z0-9-]+--rob-west\.netlify\.app\/?$/;
const timeoutMs = 15 * 60 * 1000;
const intervalMs = 10 * 1000;

const { GITHUB_TOKEN, GITHUB_REPOSITORY, SHA, GITHUB_OUTPUT } = process.env;

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

if (!GITHUB_TOKEN || !GITHUB_REPOSITORY || !SHA) {
  fail('GITHUB_TOKEN, GITHUB_REPOSITORY and SHA must all be set.');
}

const latestStatus = async () => {
  const response = await fetch(
    `https://api.github.com/repos/${GITHUB_REPOSITORY}/commits/${SHA}/statuses?per_page=100`,
    {
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${GITHUB_TOKEN}`,
      },
    }
  );
  if (!response.ok) {
    fail(`GitHub API returned ${response.status} for the commit's statuses.`);
  }
  // Newest first, so the first match is the current state.
  return (await response.json()).find((status) => status.context === context);
};

const main = async () => {
  const deadline = Date.now() + timeoutMs;
  let lastState;
  while (Date.now() < deadline) {
    const status = await latestStatus();
    const state = status?.state ?? 'not reported yet';
    if (state !== lastState) {
      console.error(`${context}: ${state}`);
      lastState = state;
    }
    if (state === 'success') {
      const url = status.target_url ?? '';
      if (!allowedUrl.test(url)) {
        fail(`Unexpected deploy preview URL: ${url}`);
      }
      if (GITHUB_OUTPUT) fs.appendFileSync(GITHUB_OUTPUT, `url=${url}\n`);
      console.log(url);
      return;
    }
    if (state === 'failure' || state === 'error') {
      fail(
        `The deploy preview failed: ${status.description ?? 'no description'}`
      );
    }
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }
  fail(`No successful deploy preview after ${timeoutMs / 60000} minutes.`);
};

main().catch((error) => fail(error.stack ?? String(error)));
