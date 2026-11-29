---
description: hard cutover from the legacy satellite app (vici.market) to the app at vici.app
---

The one-time switch from the legacy Juno app at vici.market to the app at vici.app. The legacy satellite stops taking user sign-ins and writes, and every vici.market route sends its visitor to the vici.app landing. vici.app is a new product: no legacy account or data moves over, and while vici.app is closed to the public only the team signs in there ([PRODUCT.md](../../docs/ai/PRODUCT.md)), so a legacy user arrives as any other visitor.

## Where it stands (2026-11-29)

- **Done:** the moved screen is live. `deploy.yml` ran on 2026-11-28 from `main` at `73bc2464` with the repository variable `VITE_LEGACY_SHUTDOWN=true`, so vici.market serves it on every route.
- **Done:** step 2. The write freeze was already on every collection; the sign-in lock was applied on 2026-11-29 (authentication config version 13: Google off, allowed callers the two satellite ids). An anonymous `list_docs` now fails with `juno.auth.error.caller.not_allowed`, and an admin read still answers. `juno login` could not add a key (the satellite holds the maximum of 10 access keys), so it was applied as the `av` admin key with `@junobuild/admin` (`setAuthConfig`), the library the CLI uses.
- **Done:** step 3, again on 2026-11-29 after the lock (stopped 00:30:29 to 00:33:35 UTC). Snapshots on the satellite: `000000000000014800000000016095e00101` (2026-11-28 23:11 UTC), `000000000000014900000000016095e00101` (2026-11-28 23:21 UTC) and the final one, `000000000000014a00000000016095e00101` (2026-11-29 00:30 UTC).
- **Gone from `main`:** the legacy frontend, the moved screen, the satellite functions, `deploy.yml` and `publish.yml`. `juno.config.ts` stays, with the write freeze and the sign-in lock, so step 2 runs from `main`.

> [!CAUTION]
> Every step acts on the production satellite, and nothing here runs from CI. `juno hosting deploy` from `main` is refused: `npm run build` here makes the vici.app frontend, which would replace the moved screen, so the hosting predeploy in `juno.config.ts` runs `scripts/refuse-hosting-deploy.mjs`, which exits before anything is uploaded. To change the moved screen, follow [Changing the moved screen](#changing-the-moved-screen).

## What applies the shutdown

Nothing in the repo changes production by being merged. Nobody signs in on vici.market after the shutdown, existing accounts included.

- **Write freeze:** [`juno.config.ts`](../../juno.config.ts) makes every Datastore and Storage collection writable by controllers only when `juno config apply` runs with `VITE_LEGACY_SHUTDOWN=true` (step 2). The rules change through `set_rule`, with no functions upgrade, and the change is reversible.
- **Sign-in lock:** the same apply sets the satellite's authentication config to an allowlist (`allowedCallers`) holding only the satellite ids, and leaves the Google provider out (`legacySignInLock` in `juno.config.ts`). The satellite then refuses every Datastore and Storage call from a user, signed in or anonymous, reads included: sign-in reads or creates the caller's `#user` doc, so it fails for every account, and a session an old tab already holds can no longer read or write a collection. The custom satellite endpoints are not gated by it (see the known gap in step 2). Without Google the satellite stops minting OpenID delegations. Controllers and admin access keys are exempt, so the Console keeps working, and hosting is served outside the allowlist, so the moved screen loads. It goes through `set_auth_config`, with no functions upgrade, and is reversible.
- **Moved screen:** the legacy build made with `VITE_LEGACY_SHUTDOWN=true`. It renders the shutdown screen on every route ("Meet the new VICI on vici.app") and sends the visitor to `https://vici.app/` with `location.replace`, whatever path they opened. Its code exists only at `73bc2464` (`src/lib/components/claim/LegacyShutdown.svelte`, `isLegacyShutDown` and `newAppLandingUrl` in `src/lib/services/new-app-redirect.services.ts`).

There is no hosting redirect: the satellite serves an existing asset before any redirect, sends the configured `Location` verbatim (no path), and certifies a redirect only at its literal source path, so a `**` redirect cannot cover the app's routes. The page-level redirect is also what reaches installed apps, whose service worker serves the cached shell whenever the network answers a navigation with anything but a 2xx.

### Changing the moved screen

`main` cannot build it, so a change starts from the commit that shipped it and is deployed by hand. From a clean checkout, with the juno CLI 0.15.6 (the last version the repo pinned) and the Administrator access key:

```bash
git switch -c moved-screen-fix 73bc2464
# edit, then:
npm ci
export JUNO_TOKEN=<Administrator access key>
VITE_LEGACY_SHUTDOWN=true juno hosting deploy --prune
```

The predeploy at that commit builds the moved screen. **Check:** a fresh private window on `https://vici.market/` and on a deep link (`https://vici.market/signin`, a market page) lands on `https://vici.app/`. Never merge that branch.

## Before you start

- Tools: `dfx` (the `av` identity, a satellite controller), the juno CLI 0.15.6. The satellite holds the maximum of 10 access keys, so `juno login` cannot add one: remove a stale access key in the Juno Console first, or use `JUNO_TOKEN`.
- Secrets at hand: the Juno Administrator access key (`JUNO_TOKEN`).

From the repo root:

```bash
export SATELLITE_ID="$(npx tsx scripts/lib/satellite-id.ts production)"
```

## 1. Safety snapshot before the freeze

The satellite also serves vici.market, so the site is down for the minute this takes. This snapshot is the state before any rule changes; step 3 takes the final one. The IC caps the number of snapshots a canister holds and `dfx canister snapshot create` refuses past the cap; `--replace <snapshot-id>` overwrites an existing one and keeps its id.

```bash
dfx canister stop "$SATELLITE_ID" --network ic --identity av
dfx canister snapshot create "$SATELLITE_ID" --network ic --identity av
dfx canister start "$SATELLITE_ID" --network ic --identity av
dfx canister snapshot list "$SATELLITE_ID" --network ic --identity av
```

**Check:** the new snapshot id is listed (write it down as the pre-freeze snapshot) and `dfx canister status "$SATELLITE_ID" --network ic --identity av` says `Running`. **If the snapshot is refused** for the cap: repeat with `--replace <snapshot-id>` on an older snapshot nobody needs. If no slot can be spared, skip this step: the snapshot of step 3 is the one that must exist. **If `start` fails:** retry it before anything else; the site is down until it runs.

## 2. Freeze legacy writes and lock sign-in

From `main`:

```bash
export JUNO_TOKEN=<Administrator access key>
VITE_LEGACY_SHUTDOWN=true juno config apply --mode production
```

Accept the overwrite prompt if the CLI shows one (the repo is the source of truth). **Check:** the CLI reports every collection and the authentication config applied, none rejected; in the Juno Console, Datastore and Storage, every collection shows write "Controllers" and its read permission unchanged; in Authentication, Google is off and the allowed callers are exactly the two satellite ids. An anonymous read is now refused:

```bash
dfx canister call --network ic --identity anonymous --query "$SATELLITE_ID" list_docs \
  '("market_metadata", record { matcher = null; order = null; paginate = opt record { start_after = null; limit = opt 1 }; owner = null })'
```

It must fail with the caller-not-allowed error instead of listing a doc. **If a collection is rejected:** read the error. A rule created with immutable permissions cannot be changed from the CLI; fix it in the Console and apply again. **To undo** (only to reopen the legacy satellite): `juno config apply --mode production` without the variable restores the earlier rules and Google sign-in.

Known gap: the freeze and the lock cover the Datastore and Storage calls a user makes. Custom satellite endpoints (`defineQuery` / `defineUpdate`) are outside both: the public ones still answer a direct call, anonymous or signed in, including reads such as the leaderboard and those that write with the satellite's admin key (league invites, referral codes, analytics). Closing them needs a satellite functions upgrade, and the functions code is no longer on `main`. Separately, a legacy identity with a delegation it already holds (OpenID delegations live up to 7 days, Internet Identity ones are minted by II) can still call the clearing canister directly until it expires.

## 3. Move the old tabs and take the final snapshot

A tab already running the old app never reads the moved screen on its own. Stopping the satellite moves it with the mechanism that old bundle ships: its next satellite call fails with "canister is stopped", its maintenance overlay comes up, it probes `HEAD /` every 5 seconds, and once the satellite answers again it calls `window.location.reload()`. Its service worker handles navigations network first, so the reload fetches the moved screen from the network, caches it in place of the old shell and serves it. Only a response that is not a 2xx falls back to the cached shell.

Before stopping, open a vici.market tab that still runs the old app (keep it in the foreground) to watch, if you have one.

```bash
dfx canister stop "$SATELLITE_ID" --network ic --identity av
dfx canister snapshot create "$SATELLITE_ID" --network ic --identity av
dfx canister snapshot list "$SATELLITE_ID" --network ic --identity av
# keep it stopped for at least 3 minutes from the stop, then:
dfx canister start "$SATELLITE_ID" --network ic --identity av
```

Why 3 minutes: the old app's polled satellite reads (leaderboard, market metadata and tags, following, received reactions) run every 30 seconds, and a browser throttles the timers of a background tab to about once a minute; 3 minutes covers a few rounds of both. Writes are frozen since step 2, so this snapshot is the final state of the legacy data. If `create` is refused for the cap, run it with `--replace <pre-freeze snapshot id>`: this one supersedes it.

**Check:** the snapshot is listed (write it down as the final snapshot); within about 35 seconds of the stop the watched tab shows the maintenance overlay, and within 5 seconds of `start` it reloads onto the moved screen and then vici.app. **If the overlay does not come up:** the tab made no satellite call yet; wait, the window is the point. **If `start` fails:** retry it at once; the site is down until it runs.

Tabs this cannot reach: one that makes no satellite call during the window, such as a signed-out page with no satellite polling, or a background tab the browser froze or throttled past the window. After `start` the satellite answers again, so it does not move by itself: its reads and writes are refused by the sign-in lock and the freeze, and it lands on the moved screen at its next full load (a reload, a new visit, the app reopened).

## 4. Spot checks

- The vici.app landing loads for a signed-out visitor.
- A vici.market link (a market, `/signin`, an invite `/i/<code>`) lands on `https://vici.app/`.
- Signing in on vici.market is impossible: the moved screen has no sign-in, and the satellite refuses a direct one.

## After the cutover

- **The satellite serves only the moved screen** until vici.market's DNS moves to a plain redirect to `https://vici.app/`. Run any later `juno config apply --mode production` with `VITE_LEGACY_SHUTDOWN=true`: without it the apply reopens writes and sign-in.
- **Snapshots:** the final one is from step 3; keep it with the pre-freeze one from step 1, if taken.
- **Stopping the satellite:** after the DNS move, when vici.market traffic no longer reaches the canister, `dfx canister stop "$SATELLITE_ID" --network ic --identity av`, then remove the custom domain in the Juno Console. Keep the canister, its snapshots and its cycles: it is the record of the legacy data.
- **Restoring from a snapshot** (only for data loss on the satellite): `dfx canister stop`, then `dfx canister snapshot load "$SATELLITE_ID" <snapshot-id>`, then `dfx canister start`, each with `--network ic --identity av`.
