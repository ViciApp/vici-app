// The leaderboard standings a profile records, one pass a day: how many UTC
// days in a row it has held the global leaderboard's top tenth, and its best
// place ever on a closed month's sharpest-eye podium. Both come from settled
// history (the ranking and the podium), never from a client. They unlock the
// top-decile and sharpest-eye achievements on the profile, which mint no VXP
// (`docs/ai/economy.md`).

import { nonNullish } from '@dfinity/utils';
import { query } from '../db/client';
import { DAY_IN_MS, dayKeyFromMs, previousMonthAnchor } from '../lib/time';
import { ownRankPlaces } from './leaderboard';
import { getMonthlyLeaderboard } from './stats';

/** A podium place as the tier the sharpest-eye achievement shows. */
export const SHARPEST_EYE_TIERS = ['gold', 'silver', 'bronze'] as const;

export type SharpestEyeTier = (typeof SHARPEST_EYE_TIERS)[number];

/** Whether a ranked place is in the top tenth of its board. A board too
 * small to have a tenth admits no one. */
export const isTopDecile = ({ rank, count }: { rank: number; count: number }): boolean => {
	const cutoff = Math.floor(count / 10);

	return cutoff >= 1 && rank <= cutoff;
};

/**
 * Today's top-decile day for every profile, once per UTC day: a profile in
 * the top tenth extends its run (or starts one when yesterday was not
 * counted), every other profile goes back to zero. The day stamp is the
 * claim, so a second pass on the same day changes nothing.
 */
const recordTopDecileDay = async (nowMs: number): Promise<number> => {
	const today = dayKeyFromMs(nowMs);
	const yesterday = dayKeyFromMs(nowMs - DAY_IN_MS);
	const inTopDecile = (await ownRankPlaces()).filter(isTopDecile).map(({ userId }) => userId);

	const rows = await query<{ user_id: string }>(
		`update profiles set
		   top_decile_streak = case
		     when user_id = any($3::uuid[])
		       then case when last_top_decile_day = $2 then top_decile_streak + 1 else 1 end
		     else 0
		   end,
		   last_top_decile_day = $1
		 where last_top_decile_day is distinct from $1
		 returning user_id`,
		[today, yesterday, inTopDecile]
	);

	return rows.length;
};

/**
 * The previous month's sharpest-eye podium raises each placed profile's best
 * tier; a lower place never demotes one. The podium of a closed month does
 * not move, so every later pass is a no-op.
 */
const recordSharpestEyeTiers = async (nowMs: number): Promise<number> => {
	const { sharpestEye } = await getMonthlyLeaderboard({
		monthAnchor: previousMonthAnchor(nowMs),
		nowMs
	});
	let raised = 0;

	for (const { userId, placement } of sharpestEye) {
		const tier: SharpestEyeTier | undefined = SHARPEST_EYE_TIERS[placement - 1];

		if (nonNullish(tier)) {
			const rows = await query(
				`update profiles set sharpest_eye_best_tier = $2
				 where user_id = $1
				   and coalesce(array_position($3::text[], sharpest_eye_best_tier), 4)
				     > array_position($3::text[], $2)
				 returning user_id`,
				[userId, tier, [...SHARPEST_EYE_TIERS]]
			);

			raised += rows.length;
		}
	}

	return raised;
};

/** The daily standings pass the worker runs. Idempotent: see each step. */
export const recordDailyStandings = async ({
	nowMs = Date.now()
}: { nowMs?: number } = {}): Promise<{ topDecileDays: number; sharpestEyeTiers: number }> => ({
	topDecileDays: await recordTopDecileDay(nowMs),
	sharpestEyeTiers: await recordSharpestEyeTiers(nowMs)
});
