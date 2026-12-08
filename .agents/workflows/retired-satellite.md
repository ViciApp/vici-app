# The retired satellite (vici.market)

vici.market was the legacy app, served by the Juno satellite
`7scay-7yaaa-aaaal-asxqa-cai`. vici.app replaced it as a new product: no
account or data moved across. The satellite was stopped on 2026-11-29 and
deleted on 2026-12-07: its canister id no longer exists and can never be
reused. All that is left of it is its final snapshot, kept in the owner's
OneDrive. Nothing in this repository builds, deploys or calls it.

## vici.market

Answered by `vici-app-web` on Fly (`nginx.vici-market.conf`, in every
`WEB_MODE` of the image): every path, on `vici.market` and `www.vici.market`,
gets a 301 to `https://vici.app/` with the HSTS header, so browsers holding the
old one-year HSTS still land on vici.app. Fly holds the certificates for both
hosts (`fly certs list -a vici-app-web`). In Namecheap, `@` and `www` are CNAMEs
to `vici-app-web.fly.dev.`, the `_acme-challenge` CNAMEs point at Fly, the
`_canister-id` TXT records are gone, and the mail records are unchanged.
Namecheap's own URL redirect records do not fit: they answer HTTP only, so
HTTPS visitors got a connection error when they were tried.

The satellite's listing of vici.market as a custom domain went with the
canister; it had routed no traffic since the DNS moved to Fly.

## The deletion (2026-12-07)

- **Frozen by the IC first.** This is the canister freeze for lack of cycles,
  not the 2026-11-28 write freeze of the Datastore rules. At an idle burn of
  about 84.8 B cycles a day (3.28 GB, snapshots included), its freezing
  threshold of about two years asked for more than its 61.02 TC balance, so the
  IC froze it and it refused every call, management calls included. Lowering the threshold to 7 days made it reachable again:
  `dfx canister update-settings 7scay-7yaaa-aaaal-asxqa-cai --freezing-threshold 604800 --network ic --identity av`.
- **Final snapshot downloaded** (see [below](#the-final-snapshot)):
  `dfx canister snapshot download 7scay-7yaaa-aaaal-asxqa-cai 000000000000014a00000000016095e00101 --dir <dir> --network ic --identity av`.
  The two older snapshots (`000000000000014800000000016095e00101`, from before
  the write freeze, and `000000000000014900000000016095e00101`, from before the
  sign-in lock) were not kept: they were destroyed with the canister.
- **Cycles withdrawn:** 60,921,577,242,255 cycles (about 60.9 TC) went to the
  `av` identity's cycles-ledger account before the deletion.
- **Deleted:**
  `dfx canister delete -y 7scay-7yaaa-aaaal-asxqa-cai --network ic --identity av`.
  `dfx canister status` on the id now answers IC0301 (not found).
- **Monitoring:** removed from CycleOps.

The cockpit's legacy analytics feed (`app_get_analytics_events`) had already
ended at the stop.

## The final snapshot

`000000000000014a00000000016095e00101`, taken 2026-11-29 00:30:32 UTC after the
write freeze of the Datastore rules and the sign-in lock, is the only copy of
the legacy data. It predates the IC freeze for lack of cycles and the 7-day
threshold set on 2026-12-07, so a restore carries neither. It lives in the
owner's OneDrive (synced to the Mac under `~/Library/CloudStorage/OneDrive-Personal/`),
in `Desktop/Projects/Developing/Vici/vici.market/snapshot-000000000000014a00000000016095e00101/`,
which holds `metadata.json`, `wasm_module.bin` (3,361,340 bytes),
`wasm_memory.bin` (27,000,832 bytes), `stable_memory.bin` (771,817,472 bytes)
and a `SHA256SUMS` file. `wasm_module.bin` hashes (sha256) to
`ddd9e8f35352d53e12d080eec4bf6fa2f8b5d7d7f030994fb1a255958d3d85d0`, the module
the satellite ran. Check the copy with `shasum -a 256 -c SHA256SUMS` in that
folder. A `LEGGIMI.md` next to it says, in Italian, what it is and how to
restore it.

What a restore brings back, since it all lives in the canister's memory:

- **Datastore and storage:** every collection writable by controllers only
  (set with `set_rule` by `av`).
- **Sign-in lock:** the authentication config (version 13) has Google off and
  an `allowedCallers` list holding only the two satellite ids, which no user
  identity can have. Every Datastore and Storage call from anyone but a
  controller or admin access key is refused, reads included
  (`juno.auth.error.caller.not_allowed`). Hosting and the custom endpoints
  (`defineQuery` / `defineUpdate`) are not gated by it.
- **Hosting:** the shut-down screen ("this site has closed, meet the new VICI
  on vici.app"), built from `73bc2464` with a one-string copy change.
- **Access keys:** `av` is an Administrator access key, so it can read the
  data with the datastore list API, signing `@junobuild/admin` calls directly
  (it is a secp256k1 key, which `JUNO_TOKEN` does not accept).

## Restoring (only if the legacy data is ever needed)

Create a new, empty canister on the IC controlled by `av`, with cycles for
about 0.8 GB of memory, then, with `<new-canister>` its id and `<dir>` the
snapshot folder above:

```bash
dfx canister stop <new-canister> --network ic --identity av
dfx canister snapshot upload <new-canister> --dir <dir> --network ic --identity av
dfx canister snapshot load <new-canister> <uploaded-snapshot-id> --network ic --identity av
dfx canister start <new-canister> --network ic --identity av
```

`snapshot upload` prints the id of the uploaded snapshot; `snapshot load`
needs the canister stopped.

- The restored canister has a different id: nothing knows it, and this
  repository holds no Juno tooling any more.
- It re-enables nothing on vici.market, which stays on Fly.
- Read what is needed, then delete the canister again
  (`dfx canister delete -y <new-canister> --network ic --identity av`, which
  withdraws its cycles to `av` first).
