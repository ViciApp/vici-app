import { EMPTY_VALUE } from '#lib/constants/app.constants.ts';

/**
 * Headline accuracy figure shown on a user's OWN stat surfaces (profile,
 * portfolio, settings).
 *
 * `profile.accuracy` is a 0..100 win-rate the API derives from settled
 * history on every read (`backend/src/profiles/settled-stats.ts`), `0` with
 * nothing settled. For a user who has not had a single prediction settle
 * yet, that `0` would read as "wrong every time", and any other number would
 * be made up. So with no settled (won/lost) predictions it returns the empty
 * value, the same "–%" the Dash shows next to "Your accuracy shows once a
 * call settles."
 *
 * `initialized` guards the trade-history load: while it is still fetching the
 * count reads `0` from the empty default, so until the store is ready we fall
 * back to the persisted figure.
 *
 * Returns the figure WITHOUT a trailing '%' (each call site appends its own
 * unit), so the empty state reads "–%".
 */
export const displayAccuracyPct = ({
	accuracy,
	settledCount,
	initialized
}: {
	accuracy: number;
	settledCount: number;
	initialized: boolean;
}): string => (initialized && settledCount === 0 ? EMPTY_VALUE : accuracy.toFixed(1));
