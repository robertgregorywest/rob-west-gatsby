# Rob West's Personal Website

[Personal website](https://robwest.info) built using Kontent and Astro.

[![Netlify Status](https://api.netlify.com/api/v1/badges/e45b41a6-9bf1-4096-814f-c5904995bb8c/deploy-status)](https://app.netlify.com/sites/rob-west/deploys)

- **Framework:** [Astro](https://astro.build/) with TypeScript and plain CSS. No UI framework: components are `.astro` files with scoped `<style>` blocks, and client-side behaviour (theme toggle, image fade-in) is plain TypeScript in `<script>` tags. Astro's client router (`<ClientRouter />`) handles navigation between pages.
- **Content:** [Kontent.ai](https://kontent.ai/) headless CMS, fetched at build time with `@kontent-ai/delivery-sdk`
- **Hosting:** [Netlify](https://app.netlify.com/sites/rob-west), deployed from `main`
- **Package manager:** npm (the project moved off Yarn Classic in 2026; don't reintroduce a `yarn.lock`)

## Prerequisites

- **Node 24 (LTS).** The version is pinned in [`.node-version`](.node-version), which Netlify also reads. Astro needs Node 22.12 or later (even-numbered releases only).
- **npm 11**, which ships with Node 24.

The easiest way to get the right Node version is [fnm](https://github.com/Schniz/fnm):

```sh
brew install fnm
echo 'eval "$(fnm env --use-on-cd --version-file-strategy=recursive --shell zsh)"' >> ~/.zshrc
# open a new terminal, then in the project folder:
fnm install
```

With `--use-on-cd`, fnm switches to the project's Node version whenever you `cd` into the folder.

## Getting started

```sh
npm ci
npm run develop
```

The site runs at <http://localhost:4321>.

`npm ci` installs exactly what's in `package-lock.json`. Use `npm install <package>` only when adding or changing dependencies.

### Environment variables

Installing runs the `prepare` script, which copies `.env.template` to `.env` if `.env` doesn't already exist. `.env` is git-ignored.

| Variable | Purpose |
|---|---|
| `KONTENT_PROJECT_ID` | Kontent.ai project (environment) ID. |
| `KONTENT_LANGUAGE_CODENAMES` | Comma-separated language codenames. The site uses the first. |
| `KONTENT_PREVIEW_ENABLED` | `true` to fetch unpublished content from the Preview API. |
| `KONTENT_PREVIEW_KEY` | Preview API key. Required when preview is enabled; never commit it. |
| `KONTENT_API_KEY` | Management API key for the Kontent MCP server in `.mcp.json`. Not used by the build; never commit it. |
| `KONTENT_ENVIRONMENT_ID` | Environment ID for the Kontent MCP server. |

`.env.template` leaves the IDs and keys empty, so set `KONTENT_PROJECT_ID` in `.env` before building. Only set `KONTENT_PREVIEW_ENABLED` to preview drafts, and the MCP variables to use the Kontent MCP server.

## Scripts

| Command | What it does |
|---|---|
| `npm run develop` | Start the Astro dev server (`astro dev`) with hot reloading at <http://localhost:4321>. |
| `npm run build` | Production build into `dist/`. |
| `npx astro preview --port 9000` | Serve the production build in `dist/` locally at <http://localhost:9000>. When Astro detects an AI agent it runs in the background; stop it with `npx astro preview stop`. |
| `npm run clean` | Delete `dist/` and Astro's `.astro/`. Try this first when a build behaves strangely. |
| `npm run ci` | Everything CI checks, in order: unit tests, build, `verify:build`, `check`, then the smoke tests. The pre-push hook runs it. |
| `npm run ci:build` | `npm run ci` without the smoke tests. CI runs this, then the smoke tests against the deploy preview. |
| `npm run check` | Typecheck, lint and format check in one go. |
| `npm test` | Unit tests, then the end-to-end smoke tests. Build first (`npm run build`). |
| `npm run test:unit` | Vitest unit tests (`src/**/*.test.ts`). No build needed. |
| `npm run test:e2e` | Playwright smoke tests against the production build, on desktop and mobile viewports. Serves `dist/` itself (`astro preview`); run `npm run build` first. Set `BASE_URL` to test a deployed site instead, such as a deploy preview. |
| `npm run verify:build` | After a build, check `dist/` has every article, journal and tag page Kontent calls for. |
| `npm run typecheck` | Type-check `.astro` files with `astro check`, then the rest with `tsc --noEmit`. |
| `npm run lint` | ESLint (flat config in `eslint.config.js`) over all `.js`, `.ts` and `.astro` files. |
| `npm run format` | Prettier-format the config files, `src/`, `e2e/`, `scripts/` and `plugins/`. |
| `npm run format:check` | Check formatting without writing changes. |

Type checking and linting don't run inside `develop` or `build`; run `npm run check` (or its parts) separately. Husky installs two git hooks: pre-commit runs ESLint and Prettier on staged files (lint-staged), and pre-push runs `npm run ci`, so a push that would fail CI stops locally. CI on GitHub Actions runs `npm run ci:build` on every pull request. It then waits for Netlify's deploy preview and runs the smoke tests against it, so they test the site as Netlify serves it.

## Project structure

```
astro.config.mjs    Site URL, trailing slashes, prefetching, sitemap and the KONTENT_* env schema
src/pages/          Routes: home, about, philosophy, 404, articles/[slug], articles/[...page]
                    (the paginated journal) and tag/[tag]/[...page]
src/layouts/        Base.astro: <head>, SEO tags, theme script, Google Analytics, <ClientRouter />
src/components/     Astro components, with their styles and any client script
src/lib/            Kontent data layer (kontent.ts: the only route to Kontent), rich text to
                    HTML (richText.ts), code highlighting, Kontent image URLs, article and
                    pagination helpers
src/types/          Ambient declarations
src/styles/         Global CSS: reset, theme tokens (colours, spacing), element defaults, page layout
public/             Files served as they are: robots.txt, manifest.webmanifest, icons
scripts/copy-env.js Copies .env.template to .env on install
scripts/verify-build.js Checks dist/ has every article, journal and tag page after a build
scripts/wait-for-preview.js CI: waits for the PR's Netlify deploy preview and prints its URL
scripts/start-kontent-mcp.js Starts the Kontent MCP server (.mcp.json) with credentials from .env
scripts/block-hook-bypass.js Claude Code hook that blocks commits and pushes that skip the git hooks
docs/agents/        Browser-check and deploy guides that AGENTS.md links to
e2e/                Playwright smoke tests (unit tests live next to the code as *.test.ts)
netlify.toml        Netlify build command, publish directory and build plugins
plugins/smoke-tests/ Netlify build plugin that runs the smoke tests before each production deploy
```

URLs end in a slash (`trailingSlash: 'always'`), as they did on the Gatsby site. Journal pages are zero-based: `/articles/page/1/` is the second page.

## Deployment

Netlify builds and deploys automatically:

- **Pushes to `main`** deploy to production at <https://robwest.info>.
- **Pull requests** get a deploy preview at `https://deploy-preview-<PR number>--rob-west.netlify.app`. It's linked from the PR checks and is the best way to test dependency changes before merging.

Build settings live in [`netlify.toml`](netlify.toml), which overrides the Netlify UI, so changes to them go through a pull request and show up in its deploy preview. Other things to be aware of:

- **Build command:** `npm run build && npm run verify:build`, publishing `dist/`. Netlify detects npm from `package-lock.json` and installs dependencies first.
- **Smoke tests before production deploys:** a local build plugin (`plugins/smoke-tests/`) runs the Playwright smoke tests against the build output on every production build, and fails the build if they fail. Nothing is published, so the live site keeps serving the previous deploy. It adds about 25 seconds, with Chromium kept in Netlify's build cache. Deploy previews skip it, because GitHub CI runs the same suite against each preview's live URL.
- **Node version:** taken from `.node-version`. Without it, Netlify falls back to the version pinned when the site was first built.
- **Environment variables:** the `KONTENT_*` variables above must be set in the Netlify site settings, because `.env` isn't committed. `verify:build` reads them too.
- **Build cache:** if a deploy fails after a dependency or Node change, use **Deploys → Trigger deploy → Clear cache and deploy site**.
- **Merging:** `main` is protected, because Netlify deploys whatever lands on it. A pull request needs the `check` CI job and the Netlify deploy preview to pass, must be up to date with `main`, and the rules apply to admins too.

Publishing content in Kontent.ai triggers a production build through a Netlify build hook. It doesn't touch the repo or GitHub CI, so the smoke-test plugin is what checks those deploys: if published content breaks a page, the build fails and the content doesn't go live until it's fixed.

## Dependency notes

- **Security pins.** The `overrides` block in `package.json` forces transitive dependencies to patched versions. When the packages that pull them in move past a pin, remove it.
- **Checking pins.** After changing overrides, run `npm ls <package>` to confirm the resolved versions, then `npm audit`. `npm ls` can print spurious `invalid` warnings for versions that satisfy their range; that's a known npm quirk when overrides are in use.
- **Install scripts.** npm 11 blocks dependency install scripts by default, and no dependency currently needs one. On macOS, npm warns about `fsevents` (Vite's optional file watcher); it ships prebuilt, so leave it blocked. If a newly added package needs its install script, run `npm install-scripts approve <package>`, which records it under `allowScripts` in `package.json`.
- **ESLint 9.** ESLint is held at 9 because `eslint-plugin-jsx-a11y` (used through `eslint-plugin-astro`) doesn't yet declare support for ESLint 10.
