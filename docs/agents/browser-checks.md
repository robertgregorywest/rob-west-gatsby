# Browser checks

How to check a change to what the site renders or how it behaves. Drive the browser with `playwright-cli`; its skill (`.agents/skills/playwright-cli/`) is the command reference.

## Steps

1. **Serve the production build.** It's what ships: scripts are bundled and pages prerendered there, unlike in `develop`.

   ```sh
   npm run build
   npx astro preview --port 9000   # http://localhost:9000
   ```

   Astro detects that an agent is running it and starts the server in the background, then returns. `npx astro preview status` shows whether it's up.

   Use `npm run develop` (http://localhost:4321) only for hot reloading while iterating.

2. **Load the pages** your change touches, plus these, and read `playwright-cli console` on each:

   | Page                                     | URL                              |
   | ---------------------------------------- | -------------------------------- |
   | Home                                     | `/`                              |
   | Article list, paginated                  | `/articles/`, `/articles/page/1` |
   | An article, ideally one with code blocks | `/articles/<slug>/`              |
   | A tag page                               | `/tag/<codename>/`               |
   | Static pages                             | `/about/`, `/philosophy/`        |

   Done when every page reports `Errors: 0, Warnings: 0`. Only a missing page (`/nonexistent/`) may log its 404.

3. **Exercise behaviour**, not just loading:
   - **Theme toggle:** click "Activate dark mode". `document.body.className` becomes `dark-theme` and `localStorage` `theme` becomes `dark`, and both survive `playwright-cli reload`.
   - **Code blocks:** articles with code have highlight.js spans (`pre code [class*=hljs-]`).
   - **Kontent rich text:** paragraphs, headings and lists render, and `[...document.images].filter(i => i.complete && i.naturalWidth === 0)` is empty.
   - **Client-side navigation:** the client router (`<ClientRouter />`) swaps in each new page without a full load, so a script that only runs once breaks on the second page. Load `/`, switch to dark mode, set a marker (`playwright-cli eval "window.__nav = 1"`), then click through to the journal, an article and back. `document.body.className` stays `dark-theme` on every page, and `window.__nav` is still `1`; if it's gone, the click was a full page load. Page-load code belongs in an `astro:page-load` listener, or `astro:after-swap` for anything that must apply before the new page paints (like the theme class).
   - **Image fade-in:** reach an article or `/about/` by clicking a link, not by loading it. Its rich-text images (`img.kontent-image`) end up with `kontent-image--loaded` and opacity 1. They load lazily, so scroll to the bottom first.
   - **Layout:** for CSS or layout changes, take screenshots at desktop and mobile widths (`playwright-cli resize 1280 800`, `playwright-cli open --mobile`) and look at them.

4. **Repeat on the deploy preview** once the PR's preview is ready, at `https://deploy-preview-<PR>--rob-west.netlify.app`. It's what Netlify serves, with its headers, redirects and build cache.

5. **Clean up:** `playwright-cli close`, and `npx astro preview stop`.

## Report

Say which pages you checked and what you saw (console clean, behaviour confirmed), and what you didn't check, such as `astro dev` when you tested only the production build. For visual changes, attach a screenshot to the PR (the playwright-cli skill's PR attachments reference).

## When playwright-cli can't launch a browser

`Executable doesn't exist` means its browser build isn't downloaded. `playwright-cli` is a global install, so install the browser with its own bundled Playwright to match versions:

```sh
node "$(npm root -g)/@playwright/cli/node_modules/playwright-core/cli.js" install chromium chromium-headless-shell
```
