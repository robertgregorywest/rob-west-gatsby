// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://robwest.info',
  // Pages build to `<path>/index.html` and are linked with a trailing slash,
  // the same URLs the Gatsby site served (and the sitemap and canonical links
  // advertise). Netlify redirects the slash-less form to them.
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [sitemap()],
});
