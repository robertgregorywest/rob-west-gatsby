// @ts-check
import { defineConfig, envField } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://robwest.info',
  // Pages build to `<path>/index.html` and are linked with a trailing slash,
  // the same URLs the Gatsby site served (and the sitemap and canonical links
  // advertise). Netlify redirects the slash-less form to them.
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Prefetch every link as it scrolls into view, as Gatsby did, so the
  // client router (<ClientRouter /> in src/layouts/Base.astro) has the next
  // page ready.
  prefetch: { prefetchAll: true, defaultStrategy: 'viewport' },
  integrations: [sitemap()],
  // Kontent settings, read by src/lib/kontent.ts. Locally they come from .env;
  // on Netlify and in CI, from the environment.
  env: {
    schema: {
      KONTENT_PROJECT_ID: envField.string({
        context: 'server',
        access: 'public',
      }),
      // Comma-separated; the site uses the first.
      KONTENT_LANGUAGE_CODENAMES: envField.string({
        context: 'server',
        access: 'public',
      }),
      // "true" (any case) switches to the preview API. A string, not
      // envField.boolean, because .env.template leaves it empty.
      KONTENT_PREVIEW_ENABLED: envField.string({
        context: 'server',
        access: 'public',
        optional: true,
      }),
      KONTENT_PREVIEW_KEY: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
      }),
    },
  },
});
