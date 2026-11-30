-- Until this release the app wrote these profile fields itself. The server
-- now derives them and keeps points, the unlocked achievements and the
-- sharpest-eye tier as marks that only ever rise, so a value a client wrote
-- must not seed them. Reset once: the next read of each profile recomputes
-- the points (the VXP really paid plus the winnings) and the achievements the
-- server can prove (engine history, activity days, rosters, minted awards),
-- and the daily standings job records the top-decile run and the closed
-- month's sharpest-eye tier from its next pass. The runner applies a
-- migration once, so a later server-written mark is never reset again.

update profiles set
  points = 0,
  unlocked_achievements = '[]'::jsonb,
  top_decile_streak = 0,
  last_top_decile_day = null,
  sharpest_eye_best_tier = null
where points <> 0
   or unlocked_achievements <> '[]'::jsonb
   or top_decile_streak <> 0
   or last_top_decile_day is not null
   or sharpest_eye_best_tier is not null;
