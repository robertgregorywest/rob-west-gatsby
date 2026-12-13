import { defineConfig, devices } from '@playwright/test';

const port = 9000;

// BASE_URL points the suite at a deployed site, such as a Netlify deploy
// preview. Without it, the suite serves the local production build
// (`npm run build`). Either way it tests a production build, which is what
// ships: bundled client scripts only run as they will in production there,
// not in `astro dev`.
// An empty BASE_URL (as CI passes on pushes to main) counts as unset.
const rawBaseURL = process.env.BASE_URL;
const baseURL = rawBaseURL ? rawBaseURL.replace(/\/$/, '') : undefined;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: baseURL ?? `http://localhost:${port}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: baseURL
    ? undefined
    : {
        command: `npx astro preview --port ${port}`,
        // Astro detaches the preview server when it detects an AI agent, and
        // Playwright then sees its process exit early. Keep it in the
        // foreground so Playwright owns it and stops it afterwards.
        env: { ASTRO_PREVIEW_BACKGROUND: '0' },
        url: `http://localhost:${port}`,
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      },
});
