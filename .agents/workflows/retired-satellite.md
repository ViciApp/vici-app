# The retired satellite (vici.market)

vici.market was the legacy app, served by the Juno satellite
`7scay-7yaaa-aaaal-asxqa-cai`. vici.app replaced it as a new product: no
account or data moved across. The satellite still runs, for one reason: it
serves the page that sends vici.market visitors to vici.app. Nothing in this
repository builds or deploys it any more.

## State since 2026-11-28

- **Hosting:** every vici.market route serves the shut-down screen ("this site
  has closed, meet the new VICI on vici.app"), which sends the visitor to the
  vici.app landing with `location.replace` and keeps a link as a fallback.
  Its code is gone from `main`: it was built from `73bc2464`, and its copy was
  changed on 2026-11-29 (no sign-up invitation, since vici.app sign-in is
  team-only) by uploading a build of `73bc2464` plus that one-string change,
  signed as `av` with `@junobuild/cdn`.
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
- **Cycles:** idle consumption is about 0.04T a day; check with
  `dfx canister status 7scay-7yaaa-aaaal-asxqa-cai --network ic --identity av`.

## Operations

- **Stopping it for good:** move vici.market off the satellite first, so
  visitors still land on the new app. The redirect must answer HTTPS:
  vici.market sent a one-year HSTS header, so a browser that visited it never
  tries plain HTTP, and Namecheap's own URL redirect records answer HTTP only
  (tried on 2026-11-29: HTTPS visitors got a connection error). The web app
  answers it instead (`nginx.web.conf`, the `vici.market` server: 301 to
  `https://vici.app/`), in this order:
  1. Deploy the web app with that server block.
  2. `fly certs add vici.market -a vici-app-web` and the same for
     `www.vici.market`; set the `_acme-challenge` CNAMEs Fly prints, in place
     of the ones pointing at `icp2.io`, and wait for `fly certs show` to
     report the certificates issued.
  3. In Namecheap, point `@` (ALIAS) and `www` (CNAME) at
     `vici-app-web.fly.dev` in place of the `icp1.io` CNAMEs, and remove the
     `_canister-id` TXT records.
  4. Once `https://vici.market/` answers 301 to `https://vici.app/` and
     public resolvers have the new records (30 minutes), stop the satellite:
     `dfx canister stop 7scay-7yaaa-aaaal-asxqa-cai --network ic --identity av`.
     Keep the canister, its snapshots and its cycles: they are the record of the
     legacy data.
- **Restoring a snapshot** (only after data loss on the satellite), always
  the final frozen one:

  ```bash
  dfx canister stop 7scay-7yaaa-aaaal-asxqa-cai --network ic --identity av
  dfx canister snapshot load 7scay-7yaaa-aaaal-asxqa-cai 000000000000014a00000000016095e00101 --network ic --identity av
  dfx canister start 7scay-7yaaa-aaaal-asxqa-cai --network ic --identity av
  ```

  The snapshot was taken after the freeze and the lock, so both come back.
  Confirm it after `start`: every collection should write as `Controllers`,
  and an anonymous `list_docs` must fail with `caller.not_allowed`.

  ```bash
  dfx canister call 7scay-7yaaa-aaaal-asxqa-cai list_rules '(variant { Db }, record { matcher = null })' --query --network ic --identity av
  ```

- **Reading the legacy data:** only a controller or admin access key can
  read it now (the sign-in lock), with the datastore list API.
