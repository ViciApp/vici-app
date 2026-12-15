# PR & CI

Everything an agent needs to open a green PR.

## 1. PR title

The repo follows [Conventional Commits](https://www.conventionalcommits.org/),
with a **required scope**. Templates:

- `feat(collateral): use nanoid for operation IDs`
- `fix(collateral): use nanoid for operation IDs (replaces insecure Math.random fallback)`
- `feat(market): count docs instead of list`
- `fix(market): resolution & settlement UX`
- `chore(deps): update and pin bindgen`
- `chore(npm-deps-dev): bump prettier-plugin-svelte from 4.1.1 to 4.2.0`
- `docs(readme): replace Motoko mention with Rust`

Pattern: `type(scope): description`: the scope is **required** (the `pr-checks` title check rejects a scopeless title).

### Verbs

| verb       | when                                                         |
| ---------- | ------------------------------------------------------------ |
| `feat`     | new user-visible feature                                     |
| `fix`      | bug fix                                                      |
| `refactor` | internal change with no behaviour change                     |
| `style`    | visual / CSS only, no logic change                           |
| `perf`     | performance improvement                                      |
| `docs`     | docs only (incl. `docs/ai/**`, `README.md`, …)               |
| `test`     | tests only                                                   |
| `chore`    | misc maintenance (dependency bumps, release housekeeping, …) |
| `build`    | build system / packaging                                     |
| `ci`       | CI workflows / actions                                       |
| `deps`     | accepted by the title check, unused: bumps are `chore`       |
| `revert`   | reverts an earlier commit                                    |

### Scope

Single word or comma-separated list of affected areas. Use the existing
vocabulary so it shows up grouped in changelogs. Common scopes from history:

- `frontend`, `collateral`, `market`, `wallet`, `backend`, `engine`,
  `npm-deps`, `npm-deps-dev`, `lint-kit`, `ci`, `ai` (for
  `docs/ai/**` updates).

If you introduce a new scope, keep it short and lowercase, no spaces.

### Breaking changes

If your change breaks a public API route's wire contract (a field renamed or
removed that a deployed client still reads), mark the title with `!`:

```
feat(backend)!: rename a profile field on the wire
```

…and add a `BREAKING CHANGE:` block in the body explaining the migration.

## 2. PR body: template

Honor [`.github/pull_request_template.md`](../../.github/pull_request_template.md):
three sections, `# Motivation` / `# Changes` / `# Tests`, with per-section
guidance embedded as comments in the template itself.

Rules:

- **All three sections are required.** Don't leave them empty. Even a tiny PR fills each section with at least one line.
- **Use the exact section headings** (`# Motivation`, `# Changes`, `# Tests`) so downstream tooling (release notes, search, changelog grep) can find them.
- **Concise but complete.** A reviewer should understand what changed and why without opening the diff. Motivation: 1–3 sentences. Changes: one bullet per logical change, outcome first. Cut anything that doesn't change what the reviewer does next.
- **Write what the diff can't say.** Don't narrate the diff line by line; it's attached. Spend the words on the why, the trade-offs considered, and what was deliberately left out of scope.
- **No filler.** Drop openers like "This PR…" / "In this change…": start with the substance.
- **Tests are concrete.** Name the commands run and their outcome, the tests added, the manual steps taken. "Tests pass" alone says nothing.
- **Do not hard-wrap lines.** Write one line per paragraph or list item and let the GitHub renderer wrap. Hard-wrapping at ~80 columns (a default many models fall back to) breaks rendering inside lists, blockquotes, and tables, and makes later edits in the GitHub UI ugly. This applies to the PR body only; source files still follow `.prettierrc`.
- **One purpose.** The title names it in one line; a title that needs an "and" is two PRs (see [§ 3](#3-scope-and-parallel-prs)).
- **Mention `docs/ai/` updates** under `# Changes` whenever the [meta-update rule](./governance.md#meta-update-rule) fired.
- **Screenshots are welcome** for visual changes: link them; don't paste giant base64 in the body.
- **For interface-breaking changes** (an API route's wire contract), include a `BREAKING CHANGE:` block in `# Changes` listing what callers / data has to do to migrate.
- **For changes that depend on `../icdc-core/`** (e.g. you regenerated Candid bindings against a new icdc-core version), call out the upstream PR / commit in `# Motivation` so reviewers can sequence the deploy.

## 3. Scope and parallel PRs

One purpose per PR, whatever its size ([rule 2](./code-standard.md#2-scoped)), and PRs side by side from `main`, stacked only when one needs the other's code ([rule 3](./code-standard.md#3-parallel-not-stacked)). How that splits the usual Vici changes:

| Change                                      | Split                                                                                                             |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| "Add feature X and rename old component"    | `refactor: rename` and `feat: X`, both from `main` in parallel; the rename lands first only if X needs it.        |
| "Fix bug Y and update unrelated typography" | Two PRs from `main`, in parallel.                                                                                 |
| "Refactor 5 components into shared `Foo`"   | One PR: the purpose is "consolidate into `Foo`", whatever the number of callers.                                  |
| "New API route + add it to the FE"          | Two PRs: the API route, then the FE that calls it. The FE needs the route deployed, so this is a justified stack. |

## 4. Local quality gates

From the repo root, before opening the PR:

```bash
# Always
npm run format          # prettier --write + eslint --fix
npm run lint            # prettier --check + eslint + locale catalogs + dash check
npm run check           # svelte-check, then tsc over the tools tsconfig
npm test                # pure-logic specs under src/tests/

# Or in one shot (matches what humans usually run)
npm run quality         # = format && lint

# Bindings (only if you bumped ICDC_CORE_VERSION; the `Bindings` workflow also
# commits the result onto same-repo PRs)
npm run did             # ./scripts/did.sh + format + lint

# API: whenever you touch backend/** or a mirrored app constant
# (backend/tests/shared-drift/ reads app files). Needs Postgres up.
(cd backend && docker compose up -d && bun run typecheck && bun test)
```

The CI workflow [`.github/workflows/checks.yml`](../../.github/workflows/checks.yml)
runs `format`, `lint`, `check` and `test`. The `format` job auto-commits prettier
fixes back to your branch on PRs from non-forks (and opens a `bot-format` PR if
`main` itself drifts); you should still run `npm run format` locally to keep
diffs reviewable.

### Size and shape limits (ratchet)

`npm run lint` enforces `complexity` 15, `max-depth` 4, `max-params` 4,
`max-nested-callbacks` 4 and `max-lines` 500 (blank lines and comments not
counted; locale catalogs exempt) on every linted file, frontend and API
alike. The code that already broke them is listed in
[`eslint-suppressions.json`](../../eslint-suppressions.json), which ESLint
reads on its own:

- **New code meets the limits.** A violation in a file with no entry, or one
  more than a file's count, fails lint. Split the function or the file; do
  not raise a limit or add an entry.
- **The count is per file and rule, not per function.** Fixing one suppressed
  violation and adding another of the same rule in the same file keeps the
  count and passes lint. Do not do that: a new or edited function meets the
  limits even inside a suppressed file, and a reviewer rejects a swap.
- **Never hand-edit the suppressions file.** It is generated.
- **Fixed one? Prune it.** When a change brings a suppressed file under a
  limit, ESLint fails on the now-unused entry: run
  `npx eslint . --prune-suppressions` and commit the smaller file. No file's
  count can grow, so the list only shrinks.

## 5. CI jobs you must keep green

| Workflow                  | Job(s)             | What it runs                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `checks.yml`              | `format`           | `npm run format`. Auto-commits prettier fixes on non-fork PRs, opens a `bot-format` PR on `main` drift (via `apply-changes`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `checks.yml`              | `lint`             | `npm run lint` (prettier `--check` + eslint + `check:i18n` + `check:dashes`: no em dash, no spaced en dash, rule 14).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `checks.yml`              | `check`            | `npm run check` (`svelte-check`, then `tsc` over `tsconfig.tools.json`, which covers `scripts/`, `e2e/` and `playwright.config.ts`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `checks.yml`              | `test`             | `npm test` (`tsx --test` over `src/tests/**/*.spec.ts`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `bindings.yml`            | `bindings`         | `./scripts/did.sh` against the pinned `ICDC_CORE_VERSION`, then checks `declarations/**`. Its own workflow, so it runs, reports and can be dispatched on its own. Lands drift via `apply-changes`: commits onto non-fork PRs (so the version-only PRs from `update-icdc-core.yml` get their bindings) and onto a branch it is dispatched on; on `main` (push or dispatch) opens a `bot-update-bindings` PR; fails on fork PRs and the merge queue. Aggregated by `bindings-pass` (required).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `checks.yml`              | `checks-pass`      | Aggregator of the jobs above, required in the `main` ruleset.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `pr-checks.yml`           | `pr-checks / pass` | Calls the org-wide pull request rules in `ViciApp/.github` (`.github/workflows/pull-request.yml`), the one copy every ViciApp repository runs: a Conventional Commit title with a scope, no empty change (against the base on the PR, and against the entry ahead in the merge queue, so a PR an earlier entry made redundant bounces), and in the queue a release PR passes only when nothing is queued ahead of it and release-please has finished on the current `main`. Required by the org `baseline` ruleset, not by this repo's.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `backend-checks.yml`      | `backend`          | In the image `backend/Dockerfile` builds on (`oven/bun` Alpine at the `backend/.bun-version` pin, from `backend-bun-image.yml`), so the install picks the musl native packages production runs: `bun install --frozen-lockfile`, `bun run typecheck`, `bun test` against a real Postgres, then a `--production` reinstall plus a resolve smoke build of `src/index.ts` and `src/worker.ts`. Runs on every PR with no path filter (the shared-drift suite reads app files). Aggregated by `backend-checks-pass` (required).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `backend-bun-image.yml`   | `read`             | Called by `backend-checks.yml` and `dependabot-bun-lock.yml`, never on its own: reads `backend/.bun-version`, fails unless it is a plain `X.Y.Z` (on a PR the file is PR-controlled and becomes an image tag), and outputs the `oven/bun:<version>-alpine` image. Change the variant here and in `backend/Dockerfile` together.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `apply-changes.yml`       | `apply`            | Called by `checks.yml` (`format-apply`), `bindings.yml` (`bindings-apply`) and `update-disposable-domains.yml` (`update-disposable-domains-apply`), never on its own: the only job holding the bot key for those three. It validates the files the calling workflow's regenerating job collected and lands them with the bot app token; see the `apply-changes.yml` paragraph below.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `e2e.yml`                 | `e2e`              | The production bundle end to end against the real API on a `postgres:16` service, through the API's test-only E2E entrypoint (fake engine and VXP ledger, in-memory email; no secrets, no mainnet). Runs on every PR, push to `main` and merge-queue entry with no path filter. Aggregated by `e2e-pass` (not required). See [`frontend/testing.md`](./frontend/testing.md#e2e-against-the-api).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `web-image.yml`           | `web-image`        | Builds `Dockerfile.web` once per `WEB_MODE` (`app`, `staging`, `coming-soon`; a matrix), with the Dockerfile path and `VITE_*` build args read from `fly.web.toml` (the same source the deploy workflows deploy from) and the Node version from `.node-version`, never pushes it, then runs the container. In both modes it asserts the `vici.market` hosts answer a 301 to `https://vici.app/` with HSTS and the Search Console verification file in `static/` is served. In `coming-soon` mode: every path serves the one page except `/info/terms` and `/info/privacy`, every response carries the security headers, `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-cache`, and the image holds no app bundle. In `app` and `staging` modes it asserts `/` and an SPA deep link return 200, every path (one per nginx `location`, plus a 404) carries the security headers from `nginx.web.conf` and the shell and hashed bundles keep their `Cache-Control`, a challenge link (`/c/<id>`) carries the head fragment of a stub API container in place of the generic preview tags, falls back to them for an id the stub does not know, and is marked `noindex`, `/` stays byte-identical to the built shell, and the built JS contains the configured API origin (which must be an `https` origin); in `app` mode `/` carries no `X-Robots-Tag` and `robots.txt` allows crawlers, in `staging` mode every path is `noindex, nofollow` and `robots.txt` disallows all. Runs on every PR and `main` push with no path filter, since `COPY . .` lets almost any file reach the image; the buildx GitHub Actions cache keeps it fast. Aggregated by the required `web-image-pass` job.                                                                                                                                                                                                     |
| `dependabot-bun-lock.yml` | `regenerate`       | Repair job for Dependabot PRs only. Dependabot supports bun for version updates but **not** for security updates, so a backend security alert opens a PR that bumps `backend/package.json` and leaves `backend/bun.lock` stale, red-lining `backend-checks.yml` and breaking the Fly image build. This job regenerates the lockfile with `bun install --lockfile-only`, in the image from `backend-bun-image.yml`, and pushes it onto the PR branch.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `update-icdc-core.yml`    | `update-icdc-core` | Weekly (Monday 04:00 UTC) and on dispatch: bumps `ICDC_CORE_VERSION` in `scripts/build/download.icdc.common.sh` to the latest icdc-core release (failing unless its tag is a plain `vX.Y.Z`) and opens a `bot-update-icdc-core` PR with the bot app token. It bumps the version only: `bindings.yml` then regenerates and commits the bindings onto that PR. See [§ 9](#9-cross-repo-changes-icdc-core).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `release-please.yml`      | release-please     | On every `main` push, maintains a standing "release PR" (version bump + `CHANGELOG.md`) from Conventional Commits. Merging that PR cuts the `vX.Y.Z` tag, and the same run then dispatches `deploy.yml` from `main` to ship it to staging (`GITHUB_TOKEN` with `actions: write`, since a dispatch is the one event that token may start). **Bump policy is `always-bump-patch`** (config `versioning`): every release is a patch by default, `feat:` does **not** bump the minor. Minor/major bumps are commanded with a `Release-As: X.Y.Z` commit footer on `main`. Commit types still drive `CHANGELOG.md` sections, just not the bump.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `deploy.yml`              | `deploy-*`         | One workflow for both environments. **Staging** ships every release on its own (release-please dispatches it from `main` with the tag it cut): `flyctl deploy --remote-only` of the API (`backend/fly.toml`, whose `release_command`, `src/db/release.ts`, runs the DB migrations and then rebuilds the market tag index from the stored tags, so a taxonomy change reaches the index with the release; the Bun version comes from `backend/.bun-version`) and of the web image to `vici-app-web-staging` (`WEB_MODE=staging`), as two parallel jobs. **Production** (vici.app) ships only when Antonio dispatches it: `gh workflow run deploy.yml -f environment=production -f mode=coming-soon` (or `-f mode=app`), which ships the latest release unless `-f tag=vX.Y.Z` names another; it deploys `vici-app-web` in that mode and never the API. A dispatch with `-f environment=staging` re-runs staging the same way. A first `resolve` job fails the run unless it runs from `main` and the tag is an existing `vX.Y.Z` tag whose commit `main` holds (`compare/<tag>...main` is `ahead` or `identical`), so unreviewed code never runs production migrations; each deploy checks out the tag, and the web one fails if the tag's `Dockerfile.web` has no stage for the mode (an older tag would ignore `WEB_MODE` and ship the full app). The Node version comes from `.node-version`. Each job deploys with a token scoped to its one Fly app and records a GitHub deployment in the `staging` or `production` environment. The tokens are secrets of those two environments, never of the repo, and each environment admits only `main` in its deployment policy: a workflow run on any other branch or tag cannot read them. One concurrency group per environment, never cancelled mid-flight; tags cut while a deploy runs collapse into the newest, which holds every earlier release. |

Nothing deploys on a `main` push. A `v*` release ships to staging on its
own (release-please dispatches `deploy.yml`: staging.vici.app and the shared
API); vici.app ships only when Antonio dispatches `deploy.yml` with
`environment=production` and a tag.

The `v*` tag is produced by **release-please** (`release-please.yml`), not by
hand: it bumps the version and regenerates `CHANGELOG.md` in a standing release
PR, and merging that PR cuts the tag. For the cut tag to trigger the tag runs of
`checks.yml`, release-please must run with a token other than the default
`GITHUB_TOKEN` (a tag created with `GITHUB_TOKEN` does not trigger further
workflows). It mints a short-lived installation token from the
**vici-release-bot** GitHub App via the `RELEASE_BOT_PRIVATE_KEY` secret.
The same reasoning applies to every workflow that pushes a commit or opens a PR
that CI must then run on, so `apply-changes.yml` (for `checks.yml` `format`,
`bindings.yml`, `update-disposable-domains.yml` and `e2e.yml`'s retaken frames), `update-icdc-core.yml` and `dependabot-bun-lock.yml`
all mint the same token. The app id is
the `PR_AUTOMATION_BOT_APP_ID` repository variable; only the private key is a
secret. If you add another such workflow, mint the token too, or its bot commits
will land with no checks attached. A commit pushed with `GITHUB_TOKEN` is worse
than unchecked: its runs are authored by `github-actions[bot]`, which the repo's
first-time-contributor policy holds for manual approval.

A job that regenerates files and must land them (`format`, `bindings.yml`, `update-disposable-domains.yml`, `e2e.yml`'s landing frames) is split in two, so the bot key never sits in a job that runs repository code: `npm ci` runs dependency lifecycle scripts, and a local action is read from the workspace only when its step starts, so anything that ran earlier in the job can rewrite it. The regenerating job gets no secret and ends with [`.github/actions/collect-changes`](../../.github/actions/collect-changes/action.yml), which uploads the changed and deleted files under `paths` as the `apply-changes` artifact, prints the diff, and outputs `changed`. A second job calls the reusable [`apply-changes.yml`](../../.github/workflows/apply-changes.yml) (`format-apply`, `bindings-apply`, `update-disposable-domains-apply`, `e2e-snapshots-apply`) with that `changed`, the key as `app-private-key`, and the same `paths`, written again in the caller because it must never come from the job that ran repository code. That workflow never checks out the repository and runs none of its code. It picks where the changes land from the event alone: a commit onto a same-repo PR branch or a manually dispatched branch, a bot PR on `main` (push, schedule or dispatch), and a failure on fork PRs, the merge queue and tags (`fail-when-blocked: false` only reports, through the first job's `changed`). It refuses an artifact holding anything but regular files under `paths`, or a `.github/workflows/` file (the app has no workflows permission). Only then does it mint the token, with `permission-contents: write` (plus `permission-pull-requests: write` for the bot PR), and land through the Git Data API: blobs, a tree on the head commit's tree that keeps each file's mode, a commit whose parent is the commit the first job ran on, and a non-forced ref update. So the first job checks out `github.event.pull_request.head.sha || github.sha`, not the merge commit. A branch that moved since the run started is left alone with a warning (the run for its new head lands its own drift), and it won't commit again when the branch head is already its own commit (output that still drifts then isn't converging, so it is reported instead of looping). The second job runs whenever the first one did, as a no-op when nothing changed, so the `-pass` aggregator `needs` it; the one exception is `e2e-snapshots-apply`, left out of `e2e-pass` on purpose, because a landing frame that moved is shown, never a reason to block a merge. `dependabot-bun-lock.yml` does not use it: under
`pull_request_target` it never checks out the PR, so it has no tree to commit from and commits with GraphQL `createCommitOnBranch` instead.

A job that checks out a pull request by branch name (`github.event.pull_request.head.ref`) adds no cache of its own: it restores with `actions/cache/restore` the caches a sibling job saves from the default checkout. The one cache such a job still saves is setup-node's npm cache, which [`prepare`](../../.github/actions/prepare/action.yml) (`cache: 'npm'`) writes in its post step, keyed on `package-lock.json`. A job that needs the PR's code but not its branch checks it out by `github.event.pull_request.head.sha` (`format` and `bindings`, whose drift lands on top of that commit; both still save no cache of their own, `format` restores the ones `lint` saves; `e2e`, whose retaken frames land the same way, saves its Bun and Playwright caches into the PR's own scope, which no other branch reads). The reason is GitHub's cache scopes: a run on `push` to `main`, `schedule` or `workflow_dispatch` writes to `main`'s scope, which every branch and PR reads. CodeQL's cache-poisoning queries (`actions/cache-poisoning/*`) take a job's events from the workflow's `on:` and ignore `if:`, so an `event_name` guard on the checkout does not count: in a workflow that also runs on `schedule` or `workflow_dispatch`, a checkout by PR branch name followed by a cache write, or in a job without secrets by any step that runs repo code, is flagged.

If your change is doc-only, the `format` and `lint` jobs still run because
they cover the whole repo. The `check` job covers `*.svelte` / `*.ts` only,
so doc-only changes typically pass it trivially.

`package.json#packageManager` pins the npm that Dependabot installs (through corepack) to rewrite `package-lock.json`. Keep it on the latest npm 11, not on the npm bundled with `.node-version`: npm 11.6.1 drops the `@emnapi/*` entries of `@tailwindcss/oxide-wasm32-wasi` when it updates the lock, and `npm ci` then rejects the lockfile as out of sync. Stay below 12 while `@dfinity/eslint-config-oisy-wallet` declares `npm <12`: with `engine-strict=true` in `.npmrc`, any npm 12 install fails with `EBADENGINE`.

A security alert on a transitive dependency is fixed in the lockfile first: `npm update <pkg>` (or of its parent) within the ranges already declared. Only when a parent's latest release still pins a vulnerable range does `package.json#overrides` take over, scoped to that parent (`"<parent>": { "<pkg>": "<patched range>" }`), never a top-level entry that would also rewrite every other consumer. Each scoped entry goes once the parent ships a patched range of its own. An alert with no patched version stays open: say who pulls the package in and whether it ever reaches the shipped bundle, never dismiss it.

### Merge queue (`merge_group`)

Every PR-triggered workflow also answers `merge_group`, so the suites re-run against the queued combination and not only against each PR alone. `dependabot-bun-lock.yml` is the exception: it is `pull_request_target`, and a lockfile repair that pushes to the PR head means nothing against a queue ref.

Constraints that shape those workflows:

- **`github.event.pull_request.*` is null.** Guard anything reading the PR number, head ref, labels, title or author on `github.event_name == 'pull_request'`, and give it a defined behaviour when the guard is false. `github.event.merge_group.head_sha` / `base_ref` are the queue equivalents (see the `checks.yml` cache keys).
- **The queue ref `refs/heads/gh-readonly-queue/main/pr-<n>-<sha>` is read-only.** Auto-commit paths (`apply-changes`: `format`, `bindings.yml`) never commit there; in the queue the same drift is a hard failure that bounces the PR out. A fix belongs on the PR, not on the queue branch.
- **`branches` filters work, `paths` filters don't.** Run unconditionally (`backend-checks.yml`), or gate in-job against `github.event.merge_group.base_ref`.
- **Only an always-reporting aggregator can be a required context.** Every PR workflow ends with a `<workflow>-pass` job (`if: always()`, `needs` every other job, `./.github/actions/needs_success`), and only those are required in the `main` ruleset: `checks-pass`, `bindings-pass`, `backend-checks-pass`, `web-image-pass`, plus `pr-checks / pass` from the org `baseline` ruleset. The E2E aggregator (`e2e-pass`) is deliberately not required. One exception: `dependabot-bun-lock.yml` (a Dependabot-only `pull_request_target` repair job, not a check) has no aggregator. A new PR workflow gets its own `-pass` job, no `paths` filter (a required check that never reports blocks the PR forever), and an entry in the ruleset.

The queue is **on** for `main` (this repo's `merge-queue` ruleset, since GitHub has no merge queue rule at org level: squash, up to 5 entries per group, merge on all green), and `strict_required_status_checks_policy` is **off**: the queue supersedes "branches up to date". `e2e-pass` is not required, so the queue does not gate on E2E. Queuing a PR is merging it, so the same rule holds: only the owner queues, and nothing turns on auto-merge.

**The release PR goes in the queue on its own.** release-please rebuilds it after every push to `main`, but the queue can merge it right behind another entry before release-please has run, and the commits merged just before it would then never reach a changelog. The `release-fresh` job of `pr-checks` fails a queued release PR that has another entry ahead of it, or whose `main` release-please has not finished on yet; it leaves the queue, and you queue it again once release-please has rebuilt it.

**A merge from a security advisory needs a forced release.** GitHub lands a temporary private fork's pull request as `Merge commit from fork`, which is not a Conventional Commit: release-please skips it, opens no release PR, and the fix never ships. Follow it with a pull request whose squash message ends in a `Release-As: X.Y.Z` footer (the next patch), so the release PR covers it.

## 6. After CI fails

- **`format` pushed a formatting commit** → pull, you're fine. Don't fight
  it. Run `npm run format` locally next time to avoid it.
- **`lint` failed** → run `npm run lint` locally. Don't silence with
  `// eslint-disable` unless you can justify it in code review. Common
  catches:
  - `0n` literal → use the shared `ZERO` constant.
  - `return undefined;` → bare `return;` (or comment-explain in `catch`).
  - `x === null` / `x !== undefined` (any direct `==`/`===`/`!=`/`!==`
    against `null`/`undefined`) → `isNullish(x)` / `nonNullish(x)` from
    `@dfinity/utils`.
  - Relative imports under `src/**` → use the path aliases (see
    [`frontend/structure.md`](./frontend/structure.md#imports-aliases-only)).
- **`check` failed** → fix `svelte-check` errors. No `// @ts-ignore`,
  no `as any`, no `as unknown as …`.
- **`checks-pass` red but children green** → the aggregator has a stale
  cache; push an empty no-op commit or rerun.

## 7. Updating an existing PR

- **Add commits.** Never `git push --force` to a PR branch. Don't
  `git commit --amend` after pushing. Don't rebase a PR onto `main` to
  "tidy history".
- **What counts as "the user explicitly asks":** the user names the
  operation directly; any unambiguous phrasing works. Examples that
  count: "force-push", "force push", "push --force", "push -f",
  "amend", "amend the commit", "git commit --amend", "rebase",
  "git rebase", "rewrite history", "rewrite the history". Selecting
  a multi-choice option whose label itself contains one of those
  phrases also counts. Anything else **DOES NOT** count, including:
  - "do what you think is best",
  - "do what's most correct" / "do it the idiomatic way",
  - "do it your way" / "use your judgement",
  - approval of a stacked-PR plan,
  - approval of a refactor that would "look cleaner" in the originating PR.

  If in doubt, **add a new commit** even if the result looks messier.
  Squash-merge tidies history at merge time; force-push destroys it.

- When the agent is offering choices, the **default** must always be the
  no-force-push option. Do not put a force-push option first, and do not
  pick a force-push option in response to delegated decisions.
- Typical legitimate reasons a user might ask for a force-push include
  removing an accidentally-committed secret (rotate the secret afterwards
  too) or recovering from a catastrophic mistake. These are illustrative,
  not an exhaustive whitelist.
- If you need to drop a commit, push a new revert commit instead.

## 8. CODEOWNERS auto-routing

[`.github/CODEOWNERS`](../../.github/CODEOWNERS) routes reviews. Agents do
not assign reviewers: the file does it.

## 9. Cross-repo changes (icdc-core)

If your change requires changes in [`icdc-core`](https://github.com/AntonioVentilii/icdc-core)
(typically checked out at `../icdc-core/`):

1. Land the icdc-core PR first (or simultaneously, with the icdc-core PR
   merging into a tagged version).
2. In this repo, bump `ICDC_CORE_VERSION` in
   `scripts/build/download.icdc.common.sh` to the new tag (or build on
   the weekly `update-icdc-core.yml` PR) and regenerate the Candid
   bindings:

   ```bash
   npm run did
   ```

   Commit the regenerated `declarations/**` together with the wiring
   changes.
   If you skip it, the `Bindings` workflow commits them for you.

3. Reference the icdc-core PR / commit in `# Motivation` so a reviewer
   can sequence the deploy.
4. Use a draft PR until the upstream change is tagged.

See [`docs/engine-integration.md`](../../docs/engine-integration.md) for
the architecture and
[`.agents/workflows/icdc-engine-reset.md`](../../.agents/workflows/icdc-engine-reset.md)
for resetting an environment after a breaking change.

## 10. Code comments

Comments carry what the code **cannot** say. Any reader, human or
agent, can read the code itself; a comment earns its line only with
the **why**, never the **what**.

Write a comment only for:

- **Intent / why**: the reason this approach won over the obvious
  alternative.
- **Invariants & constraints**: what must hold but isn't visible in
  the code (ordering requirements, idempotency-key shape, instruction
  caps, units).
- **Deliberate weirdness**: code that looks wrong but is right. Point
  at the governing `docs/ai/**` page instead of re-explaining it.
- **Warnings**: landmines for the next editor.

Never write:

- **Narration**: `// fetch the profile` above `getProfile()`.
  Restating names, types, or control flow the next line already
  declares.
- **Diff commentary**: `// changed to use X`, `// new helper`,
  `// fixed per review`, `// removed the old check`. That's
  PR-conversation addressed to the reviewer; it is noise the moment
  the PR merges. Put it in the PR body instead.
- **Source references**: where behaviour was ported or copied from
  (see [rule 6](../../AGENTS.md#4-vici-specific-rules)).

If the code needs narration to be understandable, fix the code (a
better name, a smaller function, an extracted constant) instead of
captioning it. Match the comment density of the file you're editing;
a diff whose comments mostly describe the diff itself is a
review-blocking smell.
