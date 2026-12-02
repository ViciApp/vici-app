// Worlds surface: affiliation slots (with the 90-day lock), member counts,
// the recomputed standings windows, the champion history of the frozen
// monthly rankings, and the podium prize claim.

import { isNullish, nonNullish } from '@dfinity/utils';
import { Elysia, t } from 'elysia';
import { requireUser, unauthenticated } from '../auth/guard';
import { badRequest } from '../lib/http';
import { enforceLimit } from '../lib/rate-limit';
import { HOUR_IN_MS, MONTH_ANCHOR_RE } from '../lib/time';
import {
	AffiliationStatsError,
	getAffiliationStats,
	listAffiliationChampionships,
	listAffiliationStats
} from '../worlds/affiliation-stats';
import {
	AFFILIATION_KINDS,
	AffiliationError,
	isAffiliationKind,
	listMyAffiliations,
	listWorldsMemberCounts,
	removeAffiliation,
	setAffiliation
} from '../worlds/affiliations';
import { claimWorldsPodiumPrize } from '../worlds/podium';

const KIND_SCHEMA = t.Union(AFFILIATION_KINDS.map((kind) => t.Literal(kind)));

// The app claims on every Worlds visit, and a month not yet frozen reads the
// whole roster's settled history from clearing, so the claim is bounded per
// account (not per IP: a campus network shares one address).
const WORLDS_PODIUM_CLAIM_LIMIT_PER_HOUR = 30;
const WORLDS_PODIUM_CLAIM_LIMIT_NAME = 'worlds_podium_claim';

export const worldsRoutes = new Elysia({ prefix: '/api/v1/worlds' })
	.get('/affiliations/mine', async ({ request, set }) => {
		const user = await requireUser(request);

		if (isNullish(user)) {
			return unauthenticated(set);
		}

		return await listMyAffiliations(user.id);
	})
	.post(
		'/affiliations',
		async ({ request, set, body }) => {
			const user = await requireUser(request);

			if (isNullish(user)) {
				return unauthenticated(set);
			}

			try {
				return {
					affiliation: await setAffiliation({
						userId: user.id,
						kind: body.kind,
						affiliationIdentifier: body.affiliationIdentifier
					})
				};
			} catch (err) {
				if (err instanceof AffiliationError) {
					return badRequest(set, err.message);
				}

				throw err;
			}
		},
		{
			body: t.Object({
				kind: KIND_SCHEMA,
				affiliationIdentifier: t.String({ minLength: 1, maxLength: 128 })
			})
		}
	)
	.delete('/affiliations/:kind/:affiliationIdentifier', async ({ request, set, params }) => {
		const user = await requireUser(request);

		if (isNullish(user)) {
			return unauthenticated(set);
		}

		if (!isAffiliationKind(params.kind)) {
			return badRequest(set, 'unknown_affiliation_kind');
		}

		try {
			return await removeAffiliation({
				userId: user.id,
				kind: params.kind,
				affiliationIdentifier: params.affiliationIdentifier
			});
		} catch (err) {
			if (err instanceof AffiliationError) {
				return badRequest(set, err.message);
			}

			throw err;
		}
	})
	.get(
		'/member-counts',
		async ({ request, set, query: params }) => {
			const user = await requireUser(request);

			if (isNullish(user)) {
				return unauthenticated(set);
			}

			return { items: await listWorldsMemberCounts(params.kind) };
		},
		{ query: t.Object({ kind: KIND_SCHEMA }) }
	)
	.get(
		'/stats',
		async ({ request, set, query: params }) => {
			const user = await requireUser(request);

			if (isNullish(user)) {
				return unauthenticated(set);
			}

			return {
				stats: await getAffiliationStats({
					kind: params.kind,
					affiliationIdentifier: params.affiliationIdentifier
				})
			};
		},
		{ query: t.Object({ kind: KIND_SCHEMA, affiliationIdentifier: t.String() }) }
	)
	.get(
		'/leaderboard',
		async ({ request, set, query: params }) => {
			const user = await requireUser(request);

			if (isNullish(user)) {
				return unauthenticated(set);
			}

			const limit = nonNullish(params.limit) ? Number(params.limit) : undefined;

			return {
				items: await listAffiliationStats({
					kind: params.kind,
					limit: nonNullish(limit) && Number.isInteger(limit) && limit > 0 ? limit : undefined
				})
			};
		},
		{ query: t.Object({ kind: KIND_SCHEMA, limit: t.Optional(t.String()) }) }
	)
	.get(
		'/championships',
		async ({ request, set, query: params }) => {
			const user = await requireUser(request);

			if (isNullish(user)) {
				return unauthenticated(set);
			}

			return {
				items: await listAffiliationChampionships({
					kind: params.kind,
					affiliationIdentifier: params.affiliationIdentifier
				})
			};
		},
		{ query: t.Object({ kind: KIND_SCHEMA, affiliationIdentifier: t.String() }) }
	)
	.post(
		'/podium/claim',
		async ({ request, set, body }) => {
			const user = await requireUser(request);

			if (isNullish(user)) {
				return unauthenticated(set);
			}

			const limited = enforceLimit({
				set,
				name: WORLDS_PODIUM_CLAIM_LIMIT_NAME,
				ip: user.id,
				limit: WORLDS_PODIUM_CLAIM_LIMIT_PER_HOUR,
				windowMs: HOUR_IN_MS
			});

			if (limited) {
				return limited;
			}

			try {
				return await claimWorldsPodiumPrize({ userId: user.id, monthAnchor: body.monthAnchor });
			} catch (err) {
				if (err instanceof AffiliationStatsError) {
					return badRequest(set, err.message);
				}

				throw err;
			}
		},
		{ body: t.Object({ monthAnchor: t.String({ pattern: MONTH_ANCHOR_RE.source }) }) }
	);
