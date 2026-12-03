# The retired satellite (vici.market)

vici.market was the legacy app, served by the Juno satellite
`7scay-7yaaa-aaaal-asxqa-cai`. vici.app replaced it as a new product: no
account or data moved across. Since 2026-11-29 the satellite is stopped and
vici.market is answered by the vici.app web app on Fly. The canister is kept,
with its snapshots and cycles, as the record of the legacy data. Nothing in
this repository builds or deploys it any more.

## State since 2026-11-29

- **vici.market:** answered by `vici-app-web` on Fly (`nginx.vici-market.conf`,
  in every `WEB_MODE` of the image): every path, on `vici.market` and `www.vici.market`,
  gets a 301 to `https://vici.app/` with the HSTS header, so browsers holding
  the old one-year HSTS still land on vici.app. Fly holds the certificates for
  both hosts (`fly certs list -a vici-app-web`). In Namecheap, `@` and `www`
  are CNAMEs to `vici-app-web.fly.dev.`, the `_acme-challenge` CNAMEs point at
  Fly, the `_canister-id` TXT records are gone, and the mail records are
  unchanged. Namecheap's own URL redirect records do not fit: they answer HTTP
  only, so HTTPS visitors got a connection error when they were tried.
- **Canister:** stopped on 2026-11-29 with
  `dfx canister stop 7scay-7yaaa-aaaal-asxqa-cai --network ic --identity av`.
  Stopped, it serves nothing and answers no call; it still pays for its
  storage and snapshots out of its cycles. That also ends the cockpit's legacy
  analytics feed (`app_get_analytics_events`), which had no new events since
  the shutdown anyway.
- **Custom domain:** vici.market is still listed as a custom domain of the
  satellite, on purpose. Removing it needs the canister running (the Console
  and `del_custom_domain` both call it), which would reopen its endpoints for
  that time. Checked on 2026-11-29: vici.market and www resolve to Fly and are
  answered there, so the listing routes no traffic to the canister. The
  boundary-node registration is expected to lapse when its certificate can no
  longer be renewed (the DNS no longer points at the IC); this is an
  inference, not verified. If it ever has to go, start the canister, remove the
  domain in the Console (Hosting), then stop it again.
- **Hosting:** while the canister runs, every route serves the shut-down
  screen ("this site has closed, meet the new VICI on vici.app"), which sends
  the visitor to the vici.app landing with `location.replace` and keeps a link
  as a fallback. Its code is gone from `main`: it was built from `73bc2464`,
  and its copy was changed on 2026-11-29 (no sign-up invitation, since vici.app
  sign-in is team-only) by uploading a build of `73bc2464` plus that
  one-string change, signed as `av` with `@junobuild/cdn`.
- **Datastore and storage:** every collection is writable by controllers only.
  The rules were set directly with `set_rule` by the `av` identity, a
  satellite controller.
- **Sign-in lock (since 2026-11-29):** the authentication config (version 13)
  has Google off and an `allowedCallers` list holding only the two satellite
  ids, which no user identity can have. The satellite refuses every Datastore
  and Storage call from anyone but a controller or admin access key, reads
  included (`juno.auth.error.caller.not_allowed`), so nobody can sign in.
  Hosting is served outside that check. The custom endpoints
  (`defineQuery` / `defineUpdate`) are not gated by it.
- **Snapshots:** `000000000000014a00000000016095e00101` (2026-11-29 00:30 UTC)
  is the final state, taken after the freeze and the sign-in lock, and the only
  one to restore. `000000000000014900000000016095e00101` (2026-11-28 23:21 UTC)
  is frozen but predates the lock: restoring it would reopen sign-in.
  `000000000000014800000000016095e00101` predates the freeze: restoring it
  would reopen user writes.
- **Controls:** `av` is an Administrator access key and IC controller, so
  every operation below works with dfx, without the Juno Console. The
  satellite holds the maximum of 10 access keys, so `juno login` cannot add
  one; `av` (a secp256k1 key, which `JUNO_TOKEN` does not accept) signs
  `@junobuild/admin` or `@junobuild/cdn` calls directly instead.
- **Cycles:** 61.6T at the stop; idle consumption is about 0.04T a day;
  check with
  `dfx canister status 7scay-7yaaa-aaaal-asxqa-cai --network ic --identity av`.

## Operations

- **Restoring a snapshot** (only after data loss on the satellite), always
  the final frozen one:

  ```bash
  dfx canister stop 7scay-7yaaa-aaaal-asxqa-cai --network ic --identity av
  dfx canister snapshot load 7scay-7yaaa-aaaal-asxqa-cai 000000000000014a00000000016095e00101 --network ic --identity av
  dfx canister start 7scay-7yaaa-aaaal-asxqa-cai --network ic --identity av
  ```

  The snapshot was taken after the freeze and the lock, so both come back.
  Confirm it after `start`: every collection should write as `Controllers`,
  and an anonymous `list_docs` must fail with `caller.not_allowed`. Then
  stop it again.

  ```bash
  dfx canister call 7scay-7yaaa-aaaal-asxqa-cai list_rules '(variant { Db }, record { matcher = null })' --query --network ic --identity av
  ```

- **Reading the legacy data:** start the canister
  (`dfx canister start 7scay-7yaaa-aaaal-asxqa-cai --network ic --identity av`),
  read with the datastore list API as a controller or admin access key (the
  sign-in lock refuses everyone else), then stop it again. vici.market no
  longer resolves to it, so starting it exposes nothing on that domain.
