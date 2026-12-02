# Custody: deposits and withdrawals

The rules of the deposit watcher and the withdrawal path in `backend/src/chains/` and `backend/src/custody/`. Read this page before touching either: none of it is discoverable from one adapter, and each rule guards a lost, doubled or unintended movement of funds.

> Higher up the chain: [`AGENTS.md`](../../../AGENTS.md) → [API README](./README.md).

## Deposit watcher and withdrawal contract

- **`watchScope` decides who may be batched.** `address` adapters are paged
  across ticks. A `chain` adapter walks a position it never revisits, so an
  address missing from one pass loses its deposits for good: it gets every
  address, and bounds its own pass (`MAX_BLOCKS_PER_TICK`).
- **`watchDeposits` only reads.** A pass past its deadline is abandoned while
  it runs. Persisted state moves in the returned `commit`, which the watcher
  calls after every event is credited.
- **Timeouts wrap the watch pass, never the adapter's shared `rpc`.** `transfer`
  uses that `rpc` too: a broadcast cut short there has an unknown outcome, and
  on a chain that cannot deduplicate that withdrawal then needs a human.
- **`balance` deposits are keyed by credit number, never by balance.** An
  account can return to an amount it held before, and a balance key then drops
  the deposit on the unique conflict. Replays are stopped by the delta, not the
  key. Read the credit count and the in-flight withdrawal sum in the same
  statement as the internal balance: a count fresher than the balance gives a
  stale delta a key nobody else holds, and it double-credits; an in-flight sum
  read after the balance misses a refund committed in between, and books the
  refunded hold as a deposit.
- **One worker pass runs at a time.** `tick` in `backend/src/worker.ts` takes
  a session advisory lock (`worker:run`) for the whole pass, and a second
  worker process skips its pass while another holds it. The `balance` delta
  compares an on-chain read with books read later: a withdrawal confirmed by
  another process in between leaves the read counting funds already gone, and
  the gap is credited. Within one process the jobs run one after another, so
  the confirmation never lands inside the watcher's pass.
- **A `tx` deposit's key names one transfer, not one transaction.** Deposits
  dedupe on `(account_id, asset_id, tx_ref)`, and one evm transaction can carry
  several ERC-20 Transfer logs to one address, so a token log is keyed
  `<txHash>:<logIndex>`. The first such log of a transaction to an address
  keeps the bare hash: rows booked before the log index was in the key carry
  it, and a rescan must collide with them, not credit them again.
- **A deposit is value arriving from elsewhere, never a withdrawal's change.**
  A btc withdrawal pays its change back to the user's own deposit address,
  and the books already took the whole withdrawal off at the hold. Only
  custody holds that address's key, so a transaction with an input spending
  from it is one custody sent: `watchBtcDeposits` skips it. An adapter whose
  sends pay change back to the sender must skip its own sends the same way.
- **`transferStatus` answers `failed` only on a definite on-chain failure.**
  The `withdrawal-confirmations` job refunds a `failed` withdrawal, so a
  transfer the chain does not know yet, or a status read that errors or times
  out, stays `pending`: refunding one that later lands pays the user twice.
  Every `submitted` row counts as in flight in the `balance` delta, so a chain
  must eventually answer `confirmed` (ic does at once: a block index is final).
  The job's batch selects rows of enabled chains only: a disabled chain's rows
  are never read, so in the batch they would stay least recently checked and,
  once they fill it, starve every enabled chain. They wait untouched until
  their chain is enabled again.
- **An account that holds custody funds is never deleted or purged.**
  `deleteMyAccount` (`backend/src/account/lifecycle.ts`) answers
  `{ ok: false, reason: 'holds_custody_funds' }` while the account has a
  book balance, a balance of a withdrawable asset on an ic ledger at its
  custodial principal (read live, as the wallet does, whether or not the
  wallet was ever opened), collateral or a positive cash balance in
  clearing's Settlement domain (VXP lives in ViciXp and Playground holds
  testnet assets, so neither counts), or a withdrawal in one of
  `IN_FLIGHT_WITHDRAWAL_STATES`; it checks before any league resolution
  applies, and the app asks the user to withdraw first. Funds can still
  land during the recovery window, so the deletion sweep leaves such an
  account soft-deleted and logs a warning instead of purging it, and a
  recovery past the window restores it so its owner can withdraw. A read
  that fails never passes as empty: a failed ledger read refuses, and a
  failed clearing read counts as funds held.
- **The deposit watcher never books VXP, and withdrawals never accept it:
  two separate guards.** The watcher skips VXP (`isVxp` in `backend/src/custody/assets.ts`)
  because its balance is read live from the ledger. `requestWithdrawal`
  rejects it with `AssetNotWithdrawableError` before reading any balance, and
  `POST /api/v1/wallet/withdrawals` answers 400 with
  `{ error: 'asset_not_withdrawable' }`. Do not lean on an empty internal VXP
  balance to keep it on the platform: a new credit path would quietly open the
  exit. `GET /api/v1/wallet/assets` reports the same rule as `withdrawable`.
- **A chain's deposits and withdrawals have separate switches.** `enabled`
  (the chain's URL env var) opens deposits; withdrawals also need the
  adapter's `withdrawalsEnabled`, which is `true` on ic and comes from
  `EVM_WITHDRAWALS_ENABLED`, `SOL_WITHDRAWALS_ENABLED` or
  `BTC_WITHDRAWALS_ENABLED` (`1`, off by default) on the others.
  `POST /api/v1/wallet/withdrawals` checks both before reading the amount or
  the balance and answers 503 `{ error: 'chain_unavailable' }`, the code a
  disabled chain answers, so a refused request leaves no row and no hold;
  `/wallet/assets` then reports the asset with `withdrawable: false` and no
  fee. Turn a chain's switch on only once its withdrawal path holds the
  network fee at the request (evm, sol and btc report zero today), serialises
  sends per account and chain (an evm nonce or a btc UTXO read by two sends
  at once), funds the native coin a token transfer spends as gas, and reports
  a `submitted` transfer that never resolves (a dropped evm or btc
  transaction, an expired sol blockhash), which `transferStatus` keeps
  `pending` forever.

## Withdrawal execution contract (`backend/src/chains/withdrawal-execution.ts`)

The request route and the `withdrawal-recovery` worker job share one execution
path. Each rule guards a withdrawal paid twice or stuck forever:

- **Refund only on a definite rejection.** `transfer` throws
  `TransferRejectedError` only when the chain proves the funds did not move.
  Any other error, or a timeout, leaves the row `processing`: refunding a
  transfer that landed pays the user twice.
- **Dedup fields are fixed at the claim, before any send.** `claimWithdrawal`
  (requested -> processing) stamps `transfer_memo` and `transfer_created_at_ns`
  once; every attempt resends exactly those. Never regenerate them for a row
  that may have been sent.
- **Only a `replaySafe` adapter is resent.** On an ICRC ledger a resend inside
  the dedup window answers `Duplicate` with the original block, which counts as
  success. A replay's rejection proves nothing landed only when the ledger
  checks it after the duplicate lookup (`InsufficientFunds`); a replay answered
  `TooOld` throws `TransferUnverifiableError` and waits for a human, as does
  every stale `processing` row on a chain that cannot deduplicate, sent without
  the fields, or past `DEDUP_SAFE_WINDOW_MS`.
- **Resend only after every earlier send resolved.** `PROCESSING_GRACE_MS`
  outlasts the IC ingress expiry and the route's transfer timeout, so a resend
  answered `InsufficientFunds` cannot refund a first send still about to land.
- **A retried request is the withdrawal it already filed.** The client sends
  a fresh `idempotencyKey` for each withdrawal the user asks for and resends
  it on every retry. `requestWithdrawal` looks the key up under the account
  lock, before the balance (the first hold already spent it), and returns
  that row as it stands, with no second hold: the route answers 201 with it
  and runs the first attempt again, and since only one claim of the row
  wins, the transfer still goes out at most once. The same key for another asset, amount, destination
  or `selfCustody` answers 409 `idempotency_key_reused`; the fee is not
  compared, since the route reads it fresh. The key is unique per user
  (partial index on `withdrawals (user_id, idempotency_key)`) and the insert
  is `on conflict do nothing`, so a concurrent request the lock does not
  serialise (another chain's account) still files one row and one hold. A
  request without a key keeps filing a new withdrawal each time, for older
  clients.
- **A withdrawal is filed only for the account the client shows.** Tabs
  share the session cookie, so a sign-in in another tab moves it to another
  account under a screen built for the first one. The client sends that
  account as `expectedUserId`, and the route answers 409 `session_changed`
  before any read when the cookie belongs to someone else. The field is
  optional, for older clients.
- **The destination is checked before the hold.** The route refuses an
  address `adapter.isValidAddress` rejects with `invalid_destination`. An
  address the chain cannot parse fails inside the transfer as an unknown
  outcome, so the hold would sit until a human settles it.
- **The network fee is held with the amount and fixed at the request.** An
  ICRC ledger charges its fee from the sender on top of the amount, and the
  ic watcher credits any surplus of on-chain over internal as a deposit, so
  the books must drop by exactly what the chain does. The route reads
  `adapter.withdrawalFee` (uncached; `/wallet/assets` quotes a cached copy),
  `requestWithdrawal` stores it as `withdrawals.fee`, checks the balance
  against amount + fee and holds both in one event: the amount to `external`,
  the fee to the chain's `network_fee` account. The refund reverses the same
  legs under the same event key, and the watcher counts amount + fee of every
  in-flight row. Every send carries the stored fee explicitly: a ledger whose
  fee moved answers `BadFee`, a refund on a first send and proof of nothing
  on a replay (the ledger checks the fee before the duplicate lookup). A row
  with `fee = 0` predates the hold and is sent without a fee, so its resend
  stays identical to the first send. evm, sol and btc report a zero fee:
  their fees are priced at send time in ways one stored number cannot hold.
- **The ICRC helpers live in `chains/ic/icrc.ts`** (memo encoding, error
  variants, the dedup window), shared with the VXP award payouts. Do not add a
  second copy.
- **Every ICRC send carries a memo unique to what it pays** (`withdrawal:<id>`,
  `vxp:<type>:<key>`). The ledger deduplicates identical transfers and
  `created_at_time` has millisecond resolution, so two payouts of one amount to
  one account in one millisecond would otherwise collapse into one block. A
  VXP award counts a `Duplicate` (or a history match) as paid only when it
  replays its own earlier send and no other award holds that block; otherwise
  nothing moved for it and it goes back to pending.
