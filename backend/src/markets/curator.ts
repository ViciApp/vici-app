// Shared write gate for per-series curator surfaces (market metadata, market
// translations): an admin may write any series, and the series creator may
// write their own. The creator is the principal that registered the series on
// the registry; a web user matches it through the custodial identity derived
// from their user id, or through a linked legacy principal from the earlier
// stack.

import { isNullish } from '@dfinity/utils';
import type { AuthedUser } from '../auth/guard';
import { query } from '../db/client';
import { getSeries } from '../engine/registry';
import { userIcPrincipalText } from '../lib/keys';

/** Thrown by curator-gated services; routes map it to a 403. */
export class CuratorForbiddenError extends Error {}

/** Thrown on invalid curator input; routes map it to a 400. */
export class MarketValidationError extends Error {}

/** Longest short curator string (a translated title, an outcome id or title,
 * the why-now line, an event label, a tag, the subtitle). */
export const MARKET_LABEL_MAX_LENGTH = 512;

/** Longest long-form curator string (a translated description or resolution
 * clause): the registry caps the originals at 1,024 characters, and a
 * translation can run longer. */
export const MARKET_TEXT_MAX_LENGTH = 4096;

/** Most entries of a curator list (translated outcomes, tags). */
export const MARKET_LIST_MAX_ITEMS = 256;

export const assertBoundedText = ({
	value,
	field,
	max
}: {
	value: string;
	field: string;
	max: number;
}): void => {
	if (value.length > max) {
		throw new MarketValidationError(`${field} must be at most ${max} characters.`);
	}
};

export const assertBoundedList = ({
	value,
	field
}: {
	value: readonly unknown[];
	field: string;
}): void => {
	if (value.length > MARKET_LIST_MAX_ITEMS) {
		throw new MarketValidationError(`${field} must hold at most ${MARKET_LIST_MAX_ITEMS} entries.`);
	}
};

/**
 * The principal that registered a series on the registry (`add_series`).
 * Returns undefined when the series is unknown.
 */
export const getSeriesCreator = async (seriesId: string): Promise<string | undefined> =>
	(await getSeries(seriesId))?.creator.toText();

export const isCreatorOrAdmin = async ({
	user,
	seriesId
}: {
	user: AuthedUser;
	seriesId: string;
}): Promise<boolean> => {
	if (user.role === 'admin') {
		return true;
	}

	const creator = await getSeriesCreator(seriesId);

	if (isNullish(creator)) {
		return false;
	}

	if (creator === userIcPrincipalText(user.id)) {
		return true;
	}

	const rows = await query<{ ok: number }>(
		`select 1 as ok from legacy_principals where user_id = $1 and principal = $2 limit 1`,
		[user.id, creator]
	);

	return rows.length > 0;
};

export const assertCreatorOrAdmin = async ({
	user,
	seriesId,
	surface
}: {
	user: AuthedUser;
	seriesId: string;
	surface: string;
}): Promise<void> => {
	if (!(await isCreatorOrAdmin({ user, seriesId }))) {
		throw new CuratorForbiddenError(`Only the market creator or an admin can edit ${surface}.`);
	}
};
