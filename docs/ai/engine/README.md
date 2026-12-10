# On-chain engine AI Guide (pointer)

> **The Rust risk engine does not live in this repo.** The on-chain Clearing and Registry canisters that Vici depends on live in the [`icdc-core`](https://github.com/AntonioVentilii/icdc-core) repo (typically checked out at [`../icdc-core/`](https://github.com/AntonioVentilii/icdc-core)). When in doubt, open that repo and obey **its** [`AGENTS.md`](https://github.com/AntonioVentilii/icdc-core/blob/main/AGENTS.md).

This page is where an agent lands when it is about to "edit the engine". The HTTP API in `backend/` is a different thing: see [`../backend/README.md`](../backend/README.md).

## Default rule for agents

Unless the user prompt explicitly asks for engine work:

- **Do not modify** any Rust file. There are none in this repo today (`declarations/**` is generated TypeScript), and the rule covers any future Rust.
- **Do not** add a Cargo workspace, `Cargo.toml`, or `dfx.json` Rust canister wiring here.
- **Do not** edit the upstream `../icdc-core/**` from this repo. Open the icdc-core repo as its own workspace and PR there.

You may **read** any of these files to understand context for a frontend or API change:

- `../icdc-core/src/registry/**`: the Vici registry interface.
- `../icdc-core/src/clearing/**`: the clearing canister interface.
- `../icdc-core/src/shared/**`: shared types.
- `../icdc-core/src/registry/registry.did` and the equivalent `.did` for clearing: the public Candid surface that this repo's declarations are generated from.

## Engine integration

Vici registers as an **Engine** on the icdc-core registry. The
architecture, role mapping, and engine-id pinning are documented at
[`docs/engine-integration.md`](../../engine-integration.md). Read that
before you write any code that:

- Calls `add_series` / `fork_series` / `manage_oracle_principals`.
- Mirrors app roles from the API into the Vici engine on `eng_0`.
- Resets or reseeds the registry locally, on staging, or on production (see
  [`engine-integration.md`](../../engine-integration.md), section "icdc-core deployments: staging
  and production").

Day-2 ops runbooks (grant / revoke / audit / kill-switch / rotate
admins):

- [`.agents/workflows/icdc-engine-reset.md`](../../../.agents/workflows/icdc-engine-reset.md)
- [`.agents/workflows/icdc-engine-operations.md`](../../../.agents/workflows/icdc-engine-operations.md)

## Regenerating

The bindings follow the icdc-core release pinned by `ICDC_CORE_VERSION`
in `scripts/build/download.icdc.common.sh`, never icdc-core `main`. To
pick up an upstream change, bump that pin to the new tag. You rarely
bump it by hand: `update-icdc-core.yml` opens a version-only PR every
Monday (or on manual dispatch) when a newer release exists.

The `Bindings` workflow (`bindings.yml`) regenerates the bindings from
the pin on every PR and commits any drift back onto same-repo PR
branches, so a bump PR gets its bindings without anyone running the
script. It also runs on `main`, where drift opens a
`bot-update-bindings` PR instead, and can be dispatched by hand on any
branch (commit) or on `main` (PR). On fork PRs and the merge queue it
fails instead. Locally:

```bash
npm run did
```

This script (`scripts/did.sh`) downloads the `.did` files at the pinned
tag, runs `@icp-sdk/bindgen`, writes the generated TypeScript + Candid
to `declarations/<canister>/` at the repo root, the one copy the app
and the API both read: the app through `#declarations` (types only, the
browser calls no canister), the API by relative import, and its image is
built from the repo root so it holds the folder. Commit it together with
the wiring change.

Code that branches on a Candid variant names every case, so a bump that
adds one stops the typecheck until someone decides it: a mapper ends in
`assertNever` (`mapTradeError` in `src/lib/canisters/clearing.errors.ts`),
or a table is a `Record` keyed by `VariantName<...>`, which
`declarations/index.ts` exports (`ORDER_REJECTIONS` in
`backend/src/engine/order-rejections.ts`, `clearingEventKind` in
`src/lib/utils/resolved-position.utils.ts`).

If you regenerated against a new icdc-core tag / commit, mention it in
the PR `# Motivation` so a reviewer can sequence the deploy. See
[`pr-and-ci.md#cross-repo-changes-icdc-core`](../pr-and-ci.md#9-cross-repo-changes-icdc-core).

## If the prompt **does** ask you to work on icdc-core

Switch context: open `../icdc-core/` as the working directory and obey
**its** `AGENTS.md` / `CLAUDE.md` / governance system. The icdc-core repo
has its own multi-layer governance (`.policies/`, `.boundaries/`,
`.capabilities/`, `.workflows/`): respect it.

When you come back to this repo to wire the frontend / API to the
new upstream method, do that work in a **separate PR here** referencing
the icdc-core PR / commit.

## Future structure (if Rust ever lands here)

If at some future point this repo grows its own Rust crate (e.g. a
Vici-specific oracle, or a custom canister that doesn't fit
icdc-core), this page will grow `structure.md`, `patterns.md`,
`testing.md` and `workflows/` siblings under `docs/ai/engine/`:

- `structure.md`: crate layout, module conventions.
- `patterns.md`: Rust patterns (handler split, error types, …).
- `testing.md`: `cargo test`, integration tests, pocket-ic.
- `workflows/`: common workflows (new endpoint, new migration, …).

Until that happens, this page is intentionally a pointer.
