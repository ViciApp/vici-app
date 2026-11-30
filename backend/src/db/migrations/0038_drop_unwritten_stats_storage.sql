-- The profile's performance figures are derived from settled history on
-- every read, and its level from the stored points, so these columns have no
-- reader or writer left. Also dead: user_stats (the Dash stats are derived on
-- read), league_stats and the battles' kickoff baselines (battles are scored
-- from the clearing canister's settled history and never read either), and
-- profiles_rank_idx (no rank orders by points any more).
-- Ships only in a release after the one that stopped reading them, so the
-- machines of the previous release never select a dropped column.
-- leagues_joined, leagues_founded and bouts_won stay: they hold the league
-- trophies' high-water marks.

alter table profiles
  drop column if exists total_trades,
  drop column if exists win_rate,
  drop column if exists pnl,
  drop column if exists streak,
  drop column if exists accuracy,
  drop column if exists contrarian_wins,
  drop column if exists best_upset_consensus,
  drop column if exists on_fire_streak,
  drop column if exists comebacks,
  drop column if exists winning_categories,
  drop column if exists level;

drop index if exists profiles_rank_idx;

drop table if exists user_stats;

drop table if exists league_stats;

alter table battles
  drop column if exists baseline_a,
  drop column if exists baseline_b;
