# VXP economy: governing rules

This is the **policy layer** for the VXP economy: the rules every mint
must respect, why the deliberate constraints exist, and how the code
stays in sync with them. It is the compulsory reference for any change
that mints, gates, caps, or recovers VXP.

Read alongside:

- [`PRODUCT.md` §VXP economy](./PRODUCT.md#vxp-economy): what the
  product does (shipped behaviour).
- [`backend/README.md`](../../backend/README.md): how the API grants and
  pays an award.
- The three constants files, which are the **single source of truth
  for every value**:
  [`vxp-economy.constants.ts`](../../src/lib/constants/vxp-economy.constants.ts),
  [`referral.constants.ts`](../../src/lib/constants/referral.constants.ts),
  [`vxp-onboarding.constants.ts`](../../src/lib/constants/vxp-onboarding.constants.ts).

> This page states **rules and rationale only**. It never restates a
> numeric value: amounts, caps, and gates live in the constants files
> above. A number written here would be a second source that drifts
> silently (see
> [writing for agents](./governance.md#writing-for-agents-meta-rules-for-docsai)).

## Reconciliation protocol: the rules drive the code

The repository's default [truth hierarchy](./governance.md#truth-hierarchy)
puts code above docs: for _what the product currently does_, the code
wins. **Economy policy is the one scoped exception.** For the
_rules_ of the economy (which surfaces mint, what gates and caps bound
each, and the anti-farming posture), **this page is authoritative**:

- An agent that finds the code diverging from a rule stated here
  **reconciles the code to the rule** (it does not silently "fix" the
  doc to match a drifted implementation), and says so in its PR.
- While reconciling, or any time it is asked to touch an earn surface,
  the agent **proposes anti-farming improvements**. Minting VXP for
  near-zero cost is the standing threat; every change to a mint is an
  occasion to ask "how is this farmed, and what bounds it?"
- _Values_ remain owned by the constants files, and _shipped
  behaviour_ remains described by [`PRODUCT.md`](./PRODUCT.md). This
  exception covers economy **rules**, not numbers and not behaviour
  descriptions.
- If a rule here genuinely no longer fits the product, that is a
  **policy change**: update this page deliberately (with the
  rationale), then reconcile the code, never the reverse.

This is what "the economy is part of the product" means in practice:
the rules are governed, and the implementation follows them.

## Principles

1. **Earn-only: there are no VXP sinks.** Nothing charges VXP. The
   only VXP that leaves a user is the **amount** committed to a
   prediction, and that amount is on-chain **clearing collateral** held
   by the risk engine, not a fee or a forfeit: it returns on settlement (won, lost, or
   broken-even) as realized cashflow. League founding is free and
   _awards_ VXP. There is no burn.
2. **The closed loop lives in the clearing engine, not in VXP
   mint/burn.** Because committed amounts are collateral, the zero-sum
   player-vs-market dynamic is enforced by the engine's settlement, not
   by sinks on the VXP supply. VXP supply is therefore controlled by
   **bounding every mint** (next section), not by draining it.
3. **Client previews the expected payout; the server is authoritative
   for the actual credit.** The FE computes the expected return for UI
   (the payout formula in
   [`vxp-economy.utils.ts`](../../src/lib/utils/vxp-economy.utils.ts));
   the API computes and transfers the real amount. Where a reward
   amount could be inferred client-side it is **cosmetic**: the API
   recomputes it from its own authoritative state before paying.
4. **Two numbers share the name "VXP."** The ledger **token** balance
   (holdings = available + backed collateral) and the lifetime
   **points** score (drives level, only grows) are different
   numbers; see [`PRODUCT.md`](./PRODUCT.md#vxp-two-different-numbers-share-the-name).
   This page governs the **token** economy.
5. **Every award is a real ICRC transfer**, recorded in `vxp_awards`
   with lifecycle `pending → paid | failed`, never a cosmetic
   counter (`backend/src/vxp/awards.ts`).

## Earn surfaces

The surfaces that mint VXP, the rule for each, and the constant that
backs it. Amounts are **not** repeated here; follow the link.

| Surface                    | Rule                                                                                                                                                                                                                | Backed by                                                                                                                                                                                                        |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Prediction win**         | Pays at the market probability: `amount / p_win − amount`, with a floor on `p_win` so a long shot cannot pay an unbounded multiple.                                                                                 | `VXP_P_WIN_FLOOR`, `VXP_MIN_CALL_SIZE`, `VXP_MAX_CALL_SIZE`, `VXP_CALL_SIZE_STEP` ([`vxp-economy.constants.ts`](../../src/lib/constants/vxp-economy.constants.ts))                                               |
| **Onboarding grant**       | A single registration grant; no engagement-gated drip (the call-gated milestones are retained at zero).                                                                                                             | `NEW_USER_VXP_TOTAL_BASE_UNITS` ([`vxp-onboarding.constants.ts`](../../src/lib/constants/vxp-onboarding.constants.ts))                                                                                           |
| **Referral: referee**      | Flat, one-time, paid to a new user who redeems within the post-signup window and then makes a first prediction.                                                                                                     | `REFERRAL_VXP_BONUS_BASE_UNITS`, `REFERRAL_SIGNUP_WINDOW_MS` ([`referral.constants.ts`](../../src/lib/constants/referral.constants.ts))                                                                          |
| **Referral: referrer**     | **Diminishing** by the redemption's place in the referrer's lifetime redemption order, not by first-prediction order, then **hard-capped to zero**. Authoritative count is the server's own scan, never the client. | `REFERRAL_REWARD_TIERS`, `REFERRAL_MAX_PAID` ([`referral.constants.ts`](../../src/lib/constants/referral.constants.ts))                                                                                          |
| **Daily-streak milestone** | Tiered, granted once when the daily streak hits a milestone, counted over server-recorded activity days (UTC days with an executed fill; a Flow swipe alone records none), never the client's `dailyStreak`.        | `VXP_STREAK_BONUSES`, `STREAK_MAX_CONTINUING_DAY_DELTA` ([`vxp-economy.constants.ts`](../../src/lib/constants/vxp-economy.constants.ts), [`streak.utils.ts`](../../src/lib/utils/streak.utils.ts))               |
| **Flow volume milestone**  | One-time per lifetime call-count threshold reached, counted as the caller's executed predictions in the engine on each trade activity, never the client's `totalTrades`.                                            | `VXP_FLOW_MILESTONES` ([`vxp-economy.constants.ts`](../../src/lib/constants/vxp-economy.constants.ts))                                                                                                           |
| **Flow overtime**          | Repeatable, once per day on an overtime finish (daily counter hits the hard cap), minted inline by the Flow swipe write; a rolling wall-clock cap, counted before each mint, limits it (the day key is client-set). | `VXP_FLOW_OVERTIME_BONUS`, `VXP_FLOW_OVERTIME_ROLLING_CAP`, `VXP_FLOW_OVERTIME_ROLLING_WINDOW_MS` ([`vxp-economy.constants.ts`](../../src/lib/constants/vxp-economy.constants.ts))                               |
| **Calibration recovery**   | Pays for a correct call on a finalized market **only while the caller's balance is below the recovery floor**; bounded by a daily and an hourly cap. The skill-based way back from depletion.                       | `VXP_CALIBRATION_REWARD_BASE_UNITS`, `CALIBRATION_RECOVERY_FLOOR_BASE_UNITS`, `CALIBRATION_DAILY_CAP`, `CALIBRATION_HOURLY_CAP` ([`vxp-economy.constants.ts`](../../src/lib/constants/vxp-economy.constants.ts)) |
| **Comeback restore**       | One-time top-up _to_ a target for a user returning after an absence (between two server-recorded activity days) with a depleted balance. The re-engagement nudge, triggered by absence, not skill.                  | `COMEBACK_RESTORE_TARGET_BASE_UNITS`, `COMEBACK_BALANCE_FLOOR_BASE_UNITS`, `COMEBACK_AWAY_DAYS` ([`vxp-economy.constants.ts`](../../src/lib/constants/vxp-economy.constants.ts))                                 |
| **Achievement unlock**     | Catalog XP, once per achievement, only for an unlock the server evaluates from its own data, never the client's `unlockedAchievements`; three achievements mint nothing (see the caps section).                     | `ACHIEVEMENTS` ([`achievements.constants.ts`](../../src/lib/constants/achievements.constants.ts)), thresholds in [`backend/src/vxp/constants.ts`](../../backend/src/vxp/constants.ts)                            |
| **League founder**         | Awarded once per league founded, bounded by a lifetime per-account cap.                                                                                                                                             | `VXP_LEAGUE_FOUNDER_REWARD_BASE_UNITS`, `VXP_LEAGUE_FOUNDER_MAX_AWARDS` ([`vxp-economy.constants.ts`](../../src/lib/constants/vxp-economy.constants.ts))                                                         |
| **Worlds podium**          | Tiered award for a top-three monthly finish, ranked from the members' settled history over the closed month, never a client-written counter.                                                                        | `VXP_WORLDS_PODIUM` ([`vxp-economy.constants.ts`](../../src/lib/constants/vxp-economy.constants.ts))                                                                                                             |
| **Tournament prize**       | Tiered, one per member per tournament, to a podium league member (winner, finalist, semifinal loser) who joined before the draw and settled a call in its window; every match is scored from settled history.       | `TOURNAMENT_PRIZE_TIERS` ([`tournament.ts`](../../src/lib/types/tournament.ts))                                                                                                                                  |

The authoritative list of award **types** is the `VxpAwardType` union
([`vxp-award.ts`](../../src/lib/types/vxp-award.ts)). The API books the
same set plus `onboarding` from `VXP_AWARD_TYPES`
([`backend/src/vxp/awards.ts`](../../backend/src/vxp/awards.ts)); its
tests pin that array to the union and to the `vxp_awards` check
constraint.

## Caps and gates: the anti-farming spine

With no sinks, **the caps are the economy's stability mechanism.**
Every mint must be bounded so it cannot become an unbounded faucet.
The bound that protects each surface today:

- **Prediction win**: bounded by the `p_win` floor (caps the long-shot
  multiple) and the call-size range (a multiple of `VXP_CALL_SIZE_STEP`
  from `VXP_MIN_CALL_SIZE` to `VXP_MAX_CALL_SIZE`). Where each bound is
  enforced, and where it is not:
  - **Call size.** The client guard (`assertViciXpHumanPremium` in
    [`vxp-economy.utils.ts`](../../src/lib/utils/vxp-economy.utils.ts))
    refuses a size outside the set. The API's order routes refuse, on a ViciXp series, a declared size outside the set and
    an order whose notional disagrees with it (`invalid_call_size`,
    [`backend/src/vxp/call-size.ts`](../../backend/src/vxp/call-size.ts));
    an order that declares no size is held to the maximum. Since
    icdc-core v0.2.0 the engine bounds it too, on the series listed with
    trading rules (see below).
  - **`p_win` floor.** In the payout preview (`vxpNetWin`). Settlement pays
    the raw `amount · (1/price − 1)` cashflow with no floor, so on a series
    without trading rules the floor is a preview only.
  - **Engine trading rules** ([icdc-core#179](https://github.com/AntonioVentilii/icdc-core/issues/179),
    icdc-core v0.2.0): engine `eng_0` refuses an opening order whose share
    cost is under `0.05` (`share_cost_below_floor`) or whose size is outside
    10 to 200 in steps of 10 (`order_size_out_of_bounds`). The rules are
    copied into a series when it is listed, so only the series listed from
    2026-12-08 carry them (`Series.trading_rules`); the earlier ones keep
    the client and API bounds alone. The app reads them ahead of a call
    ([`trading-rules.utils.ts`](../../src/lib/utils/trading-rules.utils.ts)),
    so it never offers a side or a size the engine refuses.
- **Referrer reward**: diminishing curve **and** a hard lifetime cap
  to zero; the count comes from the API's own records, so the client
  cannot inflate it. It counts every earlier redemption of the
  referrer's code, whatever its payout state, so the order in which the
  referees make their first prediction cannot keep a reward on a higher
  tier or past the cap. A paid conversion keeps its slot through the
  referrer's own referral award, which outlives the referee's redemption
  row (`countPriorReferrerRedemptions` in
  [`backend/src/vxp/referral.ts`](../../backend/src/vxp/referral.ts)).
- **Referee reward**: one-time per person (a deleted account's identity
  cannot redeem again, see below), only inside the post-signup
  redemption window.
- **Referral channels share one row.** An invite link, a league invite's
  `?ref=`, a market share `?ref=` and a challenge link
  all write the same single `referrals` row per referee (its primary
  key), so a person is credited to one inviter ever and no channel is an
  earn surface of its own: a challenge link pays nothing beyond the two
  referral rows above, under the same curve and cap
  (`writeReferralRedemption` in
  [`backend/src/account/referrals.ts`](../../backend/src/account/referrals.ts)).
- **Streak / flow-volume milestones**: one-time per milestone, per
  lifetime, counted from server-side truth only: the streak from the
  server-recorded activity days (the UTC days of executed fills, never a
  bare Flow swipe), the call count from the engine's executed fills.
- **Executed prediction**: an `Executed` fill with a non-zero quantity in
  the caller's engine trade history, counted once per event id. A
  self-matched trade (the caller on both sides, so both rows of one event
  id sit in the caller's own history) is not one: it takes no risk, so it
  adds nothing to the call count, records no activity day and opens no
  referral, `first-call` or comeback gate. The call count, the fill days
  and the contrarian entry price all read the same filter
  (`predictionFills` in
  [`backend/src/vxp/predictions.ts`](../../backend/src/vxp/predictions.ts)).
- **Achievements**: one-time per achievement id, minted only for an
  unlock the server evaluates itself: `first-call`, `oracle`, `on-fire`
  and `contrarian` from the engine's fills and settlements, `marathon`
  from the server-derived streak, `league-founder` from the league
  rosters, where every row is a member who joined themselves (a league
  owner changes an existing member's role but never adds anyone).
  `top-decile` (days held in the leaderboard's top decile) and
  `sharpest-eye` (a top-three finish on a closed month's accuracy podium)
  are unlocked on the profile but **not paid**: the API's daily standings
  job records both from settled history
  ([`backend/src/profiles/standings.ts`](../../backend/src/profiles/standings.ts)),
  and paying them is a separate economy decision. `bold-caller` is
  neither unlocked nor paid: it needs the consensus at the moment of each
  call, which nothing records.
- **Contrarian wins** are judged on the entry price, never on the
  `Settled` event's price: that is the settlement price (1 for YES, 0
  for NO), so it would make every NO win a long shot. The entry price
  is the average cost of the side held into settlement, rebuilt from
  the caller's `Executed` fills on that market: a buy takes YES at the
  fill price, a sell takes NO at one minus it; a fill that adds to the
  position folds in at its volume, one that reduces it leaves the
  average unchanged, one that flips the side restarts it. Self-matched
  trades are left out, as for every executed prediction, since their
  price is free to choose. A win counts when the held side is the side the
  market paid and its entry price is at or below
  `CONTRARIAN_PRICE_THRESHOLD`. Only binary price settlements are
  judged: a categorical fill carries no outcome id, so the outcome held
  cannot be priced. Code: `heldBinaryPosition` in
  [`backend/src/vxp/predictions.ts`](../../backend/src/vxp/predictions.ts).
- **Flow overtime**: once per day key, plus a rolling wall-clock cap
  counted off server-stamped creation times, so forged day keys cannot
  farm it.
- **Calibration**: balance-gated (pays only below the recovery floor),
  plus a daily **and** an hourly burst cap. The balance is the user's
  holdings: the ledger wallet plus their ViciXp clearing equity
  (`getVxpHoldings` in
  [`backend/src/vxp/payout.ts`](../../backend/src/vxp/payout.ts)), since
  the playground auto-deposit sweeps the wallet into clearing within
  seconds. The first side called on a
  finalised market is the one judged: a miss is recorded, and a later
  call on the other side is refused, so a market cannot be called both
  ways until it pays.
- **Comeback**: balance-gated on the same holdings as calibration, and
  absence-gated, the absence measured
  between server-recorded activity days (executed-fill days), so it
  cannot be declared and a bare Flow swipe cannot end it.
- **League founder**: lifetime per-account cap, which counts the founder
  awards the identity was paid under deleted accounts too.
- **Worlds podium**: ranked from **settled history**: each
  affiliation's tally is its opted-in members' settled calls and wins
  over the closed month (`[month start, month close)`), read from the
  clearing canister through the helper league battles are scored with
  (`settledTotalsByPrincipal` in
  [`backend/src/engine/clearing.ts`](../../backend/src/engine/clearing.ts)), counting only members whose slot was joined before the
  month closed. The ranking is frozen on the month's first claim and the
  podium pays from that frozen ranking only; a month where no affiliation
  clears the rank floor has no podium, and is frozen that way too, so
  history that turns up later is never ranked. The live month view reads the
  members' settled history so far; it decides no payout. Paid once
  per month, kind and place (a university and a country finish in the
  same month are two awards; a month already paid under the older key
  without the kind keeps its one award per place), for a member at month-end whatever their join date, but only
  if the slot was joined before the month closed. A first join has no switch lock, so without
  this anyone could join last month's winner after close and collect its
  prize; a switch or a leave resets the join time, so a move after close
  never carries tenure. The join time is server-stamped (`joined_at_ms`), never a
  caller-written field.
- **Tournament prize**: every match is scored from **settled
  history**: each league's members' settled calls and wins over the
  round window, read from the clearing canister through the helper
  league battles are scored with, counting only memberships joined
  before the draw (the roster the bracket was seeded from), so a
  recruit who joins mid-tournament cannot lift a match. A league below
  the per-match floor forfeits. The draw seeds the bracket by how many
  members each league has who settled at least one call in the calendar
  month before the draw, through the same helper, never by raw member
  count, so accounts that never play do not lift a league's seed. A
  user in several leagues counts in each, for the seeding and for every
  match. Nothing a member writes decides a match. The draw runs for
  the current UTC month only, and only while its round 1 window is still
  open: the round windows are anchored at the month start, so a bracket
  drawn later (or for a closed month) would conclude its closed rounds at
  once on double forfeits and pay prizes for matches nobody played. After
  round 1 closes, that month has no tournament. The rule lives in
  [`backend/src/tournaments/tournaments.ts`](../../backend/src/tournaments/tournaments.ts)
  and refuses with `invalid_input`. The prize is once per member per tournament,
  whatever the place: a member of several podium leagues gets the
  highest tier, and a claim for a second place is refused. Only a
  membership that predates the draw counts: the draw seeds the bracket
  from that roster, so joining a placed league afterwards (including
  after the tournament concluded) earns nothing, and a member who left
  before claiming has no membership left to count. The member must also
  have settled at least one call inside the tournament window (all four
  rounds), so a podium league's idle members collect nothing. Prizes
  paid before this rule are left as they are. The join is judged by the
  server-stamped membership time, never a client-written field.

Every count-bounded cap (flow overtime, calibration, league founder) is
**strict**, never a soft limit: the count and the award insert run in one
transaction behind a per-user, per-award-type lock (`grantCappedAward` in
[`backend/src/vxp/awards.ts`](../../backend/src/vxp/awards.ts)), so
concurrent claims cannot slip past it. The lock is released before the
ledger transfer.

No profile field the client writes (`dailyStreak`, `lastActiveDay`)
drives a mint: those fields are the client's display copy. The performance
figures (`totalTrades`, accuracy, P&L, the trophy counters), the points and
level, the unlocked achievements and the standings are not client fields
at all: the API derives them from its own data
([`backend/src/profiles/settled-stats.ts`](../../backend/src/profiles/settled-stats.ts))
and ignores them on a profile write. The profile write carries only the
registration grant. The Flow overtime mint reads the daily goal count,
which is not a client field at all: `dailyGoalDone` / `dailyGoalDate` are
written only by `POST /profiles/flow-swipe` (`recordFlowSwipe` in
[`backend/src/profiles/flow.ts`](../../backend/src/profiles/flow.ts)),
and a profile write keeps them as stored.

Every server-fired award is also keyed for **idempotency** in
`vxp_awards` (`recipient/awardType/awardKey`), so a hook retry can
never double-pay.

**One-time means once per person, across account deletion.** Every
award but the repeatable `flow_overtime` (`REPEATABLE_VXP_AWARD_TYPES`)
is one-time per key: the onboarding milestones, the referee bonus, the
referrer reward per referee, streak and flow-volume milestones,
achievements, comeback, calibration per market, league founder per
league, the Worlds podium per month, kind and place and the tournament prize
per tournament. The hard delete removes the award records, and the same
identity can sign up again, so the purge keeps an **anonymous marker** of
each one-time award the account was paid (or may have been, while its
transfer was in flight): a one-way digest of the identity plus the award
type and key, nothing else. A grant whose marker exists is refused, and a
lifetime cap or tier (league founder, referrer) counts the markers, so
deleting the account resets none of them.

The identity is each sign-in identity the account held,
a provider subject and a verified address (a new account reached by
either is the same person), digested with HMAC-SHA256 under a key
derived from `ROOT_SECRET` (`identityDigest` in
[`backend/src/lib/keys.ts`](../../backend/src/lib/keys.ts)). Markers
live in the `vxp_award_markers` table, written by `hardDeleteAccount`
and read by `grantAward` / `grantCappedAward`, the referrer tier
count and the referral redemption
([`backend/src/vxp/award-markers.ts`](../../backend/src/vxp/award-markers.ts)).
The referee bonus is keyed by the account's own id, so its marker key
is `self`.

## Known open farm vectors

Recorded deliberately so the next agent inherits them. These are
**recommendations**, not shipped guards; none is implemented yet.

1. **New-account mint (sybil).** The onboarding grant plus the referee
   bonus is the largest mint a brand-new account can collect, and it
   needs no prior activity. The current defense is the cost of a fresh
   sign-in identity per account: a verified email address (one-time
   code) or a Google / Apple account. Deleting an account and signing up again with the
   same identity does not count: its one-time award markers refuse a
   second grant. Harden further only if abuse appears. Tracking:
   **#543**.
2. **Count-gated mints on cheap calls.** The overtime bonus is gated on
   raw daily call count, and committed amounts are returnable collateral
   (not a cost), so it can be farmed with throwaway calls; the rolling
   cap bounds how often it mints, not what the calls are worth. The same
   holds for every mint that counts fills rather than weighing them: Flow
   volume milestones, streak days, the fill-counted achievements
   (`first-call`, `oracle`, `on-fire`, `contrarian`), and the battle,
   tournament and Worlds podium tallies of settled calls and wins. The
   call-size minimum sets the collateral each counted call locks, so the
   lower it sits the cheaper every one of these is to reach.
   Recommendation: a **minimum qualifying call size** below which a fill
   counts toward none of them (its own spec, a follow-up
   of the call-size range), and gate overtime on **distinct markets**
   before it mints.
3. **Low-cost founder mint.** Founding a league is a single free write,
   so the lifetime founder cap still permits a sizeable mint for
   near-zero effort. Recommendation: require a **membership / activity
   quality gate** before the founder award fires.

When you implement any of these, move it out of this list and into the
caps section above, and update the constants, not this page, with the
new numbers.

## Design constraints and rejected alternatives

The non-obvious "why" behind the rules above.

- **Why earn-only, not a closed sink-based economy.** A self-contained
  model where lost amounts are forfeited and entries cost VXP only makes
  sense when the currency is purely cosmetic. Here committed amounts are
  real on-chain clearing collateral settled by the risk engine, so a
  "forfeit" would double-count the loss the engine already realizes.
  The closed loop is enforced in clearing; VXP supply is bounded by the
  caps instead. A sink-based design was therefore rejected.
- **Why the referrer reward diminishes and hard-caps, but the referee
  reward is flat.** The referee bonus lands in throwaway alt accounts
  at worst; the referrer bonus accumulates in a real, persistent,
  leaderboard-affecting account: that is the sybil-valuable mint, so
  it is the one that decays and is capped. A flat referrer reward with
  a periodic cap was rejected because the lifetime curve self-limits
  without a blunt wall, letting genuine super-connectors keep referring
  real friends at the floor.
- **Why both comeback restore and calibration recovery exist.** They
  serve different users: comeback is a one-time **re-engagement** nudge
  triggered by _absence_, calibration is an ongoing **skill-based**
  climb triggered by _depletion while present_. They are kept distinct
  rather than unified so a returning user is not forced into a grind to
  get unstuck, and an active depleted user still has a skill path.
- **Why the onboarding grant is a single up-front amount.** It is sized
  to carry a new user through their first predict → resolve → payout
  loop before any wall, so they experience the win loop before the
  scarcity loop. An engagement-gated drip was rejected as friction;
  gameplay payouts, the first-call achievement, and the referral bonus
  reward continued play instead.
- **Why a `p_win` floor.** Without it a near-certain-loser side would
  pay an enormous multiple of the amount, draining the economy through
  one surface. The floor caps the long-shot payout to a bounded multiple.
- **Why a call-size range with a step, not a ladder or any amount.** A
  range lets a player size a call to their conviction, down to small
  calls that keep a low balance playing. The step keeps a slider on a
  swipe card precise to drag, each stop a distinct size; any whole amount
  was rejected as imprecise there. The maximum, with the `p_win` floor,
  bounds what one call can win, and sizes above it were dropped for
  everyone rather than kept for a few: the same bound on every surface is
  what the API can check.
