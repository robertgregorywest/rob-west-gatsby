# Deploys

Netlify builds a deploy preview for every PR, at `https://deploy-preview-<PR>--rob-west.netlify.app`. It builds production from `main`, and from publishing in Kontent through a build hook that bypasses GitHub.

## Merging

Queue the merge with `gh pr merge <PR> --auto --squash`. GitHub merges once every required check passes. `main` requires the branch to be up to date: if `gh pr view <PR> --json mergeStateStatus` says `BEHIND`, run `gh pr update-branch <PR>` and wait for the checks again.

## After a merge

Confirm the production deploy went live: the newest deploy with `context` `production` in `listSiteDeploys` (below) is `ready`. If it's `error`, read its build log.

## When a deploy fails

Read the build log rather than guessing. The Netlify CLI is installed globally and this checkout is linked to the `rob-west` site (`.netlify/state.json`). If `netlify status` says you aren't logged in or linked, ask the user to run `netlify login` and `netlify link`, and leave the token to them.

```sh
SITE=$(node -p 'require("./.netlify/state.json").siteId')
netlify api listSiteDeploys --data "{\"site_id\":\"$SITE\",\"per_page\":5}"  # newest first; review_id is the PR number
netlify api getDeploy --data '{"deploy_id":"<id>"}'                        # state and error_message
netlify logs --source deploy --deploy-id <id> --since 1d                    # full build log, failed builds too
```

In a successful log, `verify:build` prints `articles N/N, journal pages N/N, tag pages N`: `dist/` has every page Kontent's content calls for.

Production builds run the smoke tests (`plugins/smoke-tests/`) before publishing. When they fail, nothing is published and the live site keeps the previous deploy. A failure with no matching code change usually means content published in Kontent broke a page. Fix the cause or ask the user, and keep the plugin in `netlify.toml` as it is.
