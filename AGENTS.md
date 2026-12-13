# Agent instructions

The Astro site behind [robwest.info](https://robwest.info). Its articles live in Kontent.ai, not in this repo. [README.md](README.md) covers setup, scripts and structure.

- **Secrets:** `.env` holds the Kontent credentials, including the preview API key. Keep its contents out of output, commits and logs.
- **UI changes:** a change to what the site renders or how it behaves (components, layouts, pages, styles, client scripts, `astro.config.mjs`, or upgrades to Astro or its integrations) is done only once it passes the [browser checks](docs/agents/browser-checks.md). Client-script and navigation errors only show up in a browser.
- **Pull requests:** a PR is done when its CI `check` job and its Netlify deploy preview both pass (`gh pr checks <PR>`).
- **Deploys:** read [docs/agents/deploys.md](docs/agents/deploys.md) when asked to merge, after a merge, and when a deploy preview or production deploy fails.
- **Skills:** add project skills under `.claude/skills/<name>/`, then symlink each into `.agents/skills/` so other agents find it: `ln -s ../../.claude/skills/<name> .agents/skills/<name>`.
