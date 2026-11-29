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
- **Datastore and storage:** every collection is writable by controllers only.
  The rules were set directly with `set_rule` by the `av` identity, a
  satellite controller; reads are unchanged.
- **Snapshots:** `000000000000014900000000016095e00101` is the final state,
  taken after the freeze; `000000000000014800000000016095e00101` is the one
  before it.
- **Controls:** `av` is an Administrator access key and IC controller, so
  every operation below works with dfx, without the Juno Console.
- **Cycles:** idle consumption is about 0.04T a day; check with
  `dfx canister status 7scay-7yaaa-aaaal-asxqa-cai --network ic --identity av`.

## Operations

- **Stopping it for good:** move vici.market's DNS to a plain redirect to
  `https://vici.app/` first, so visitors still land on the new app, then
  `dfx canister stop 7scay-7yaaa-aaaal-asxqa-cai --network ic --identity av`.
  Keep the canister, its snapshots and its cycles: they are the record of the
  legacy data.
- **Restoring a snapshot** (only after data loss on the satellite):
  `dfx canister stop`, then
  `dfx canister snapshot load 7scay-7yaaa-aaaal-asxqa-cai <snapshot-id>`, then
  `dfx canister start`, each with `--network ic --identity av`.
- **Reading the legacy data:** the collections are still publicly readable
  where they always were; a controller reads the rest with the datastore list
  API.
