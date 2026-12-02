// VXP economy surface: the calibration claim, the manual referral settle
// (self-heal / operator retry), the admin reconciliation + streak-backfill
// operations the worker also runs, and the admin treasury status the minter
// reserve setup is driven from.

import { isNullish } from '@dfinity/utils';
import { Elysia, t } from 'elysia';
import { forbidden, requireAdmin, requireUser, unauthenticated } from '../auth/guard';
import { MARKET_SERIES_ID_MAX_LENGTH } from '../lib/constants';
import { treasuryIcPrincipalText } from '../lib/keys';
import { logger } from '../lib/logger';
import { enforceLimit } from '../lib/rate-limit';
import { MINUTE_IN_MS } from '../lib/time';
import { getTreasuryBacklog, isVxpTreasuryDisabled, reconcileUnpaidAwards } from '../vxp/awards';
import { claimCalibrationReward } from '../vxp/calibration';
import { getTreasuryVxpBalance } from '../vxp/payout';
import { settleReferralPayout } from '../vxp/referral';
import { backfillStreakUnderpayments } from '../vxp/streak';

// Each calibration claim reads the VXP ledger, the clearing account, the
// series and its settlement before any cap applies, so claims are limited per
// account. A person calling the deck by hand spends seconds on each card.
const CALIBRATION_CLAIM_LIMIT_PER_MINUTE = 60;

// Each settle reads the referee's whole engine trade history. The app never
// calls it; it serves the occasional retry.
const REFERRAL_SETTLE_LIMIT_PER_MINUTE = 30;

export const vxpRoutes = new Elysia({ prefix: '/api/v1/vxp' })
	.post(
		'/calibration/claim',
		async ({ request, set, body }) => {
			const user = await requireUser(request);

			if (isNullish(user)) {
				return unauthenticated(set);
			}

			const limited = enforceLimit({
				set,
				name: 'calibration_claim',
				ip: user.id,
				limit: CALIBRATION_CLAIM_LIMIT_PER_MINUTE,
				windowMs: MINUTE_IN_MS
			});

			if (limited) {
				return limited;
			}

			return await claimCalibrationReward({
				userId: user.id,
				seriesId: body.seriesId,
				chosenSide: body.chosenSide
			});
		},
		{
			body: t.Object({
				seriesId: t.String({ minLength: 1, maxLength: MARKET_SERIES_ID_MAX_LENGTH }),
				chosenSide: t.Union([t.Literal('YES'), t.Literal('NO')])
			})
		}
	)
	// Manual retry path for a referral settlement whose triggering activity
	// did not complete. Recipients and amounts come entirely from the stored
	// row plus server constants, and every step is idempotent, so a caller can
	// at most complete a legitimate, one-time payout. Still scoped: the
	// result reveals whether a user has a referral and has traded, so a
	// non-admin may only target their own referee row; admins keep the
	// operator-backfill reach.
	.post(
		'/referral/settle',
		async ({ request, set, body }) => {
			const user = await requireUser(request);

			if (isNullish(user)) {
				return unauthenticated(set);
			}

			const refereeUserId = body.refereeUserId ?? user.id;

			if (refereeUserId !== user.id && isNullish(requireAdmin(user))) {
				return forbidden(set);
			}

			const limited = enforceLimit({
				set,
				name: 'referral_settle',
				ip: user.id,
				limit: REFERRAL_SETTLE_LIMIT_PER_MINUTE,
				windowMs: MINUTE_IN_MS
			});

			if (limited) {
				return limited;
			}

			return await settleReferralPayout({ refereeUserId });
		},
		{ body: t.Object({ refereeUserId: t.Optional(t.String({ format: 'uuid' })) }) }
	)
	// The treasury principal is public (it is the reserve account the minter
	// registers); the balance read is best-effort so a ledger hiccup still
	// returns the principal and the backlog.
	.get('/admin/treasury', async ({ request, set }) => {
		const user = await requireUser(request);

		if (isNullish(user)) {
			return unauthenticated(set);
		}

		const admin = requireAdmin(user);

		if (isNullish(admin)) {
			return forbidden(set);
		}

		let balanceBaseUnits: string | null = null;

		try {
			balanceBaseUnits = (await getTreasuryVxpBalance()).toString();
		} catch (err) {
			logger.error('vxp treasury balance read failed:', err);
		}

		return {
			principal: treasuryIcPrincipalText(),
			recordOnly: isVxpTreasuryDisabled(),
			balanceBaseUnits,
			backlog: await getTreasuryBacklog()
		};
	})
	.post('/admin/reconcile', async ({ request, set }) => {
		const user = await requireUser(request);

		if (isNullish(user)) {
			return unauthenticated(set);
		}

		const admin = requireAdmin(user);

		if (isNullish(admin)) {
			return forbidden(set);
		}

		return await reconcileUnpaidAwards({ graceMs: 0 });
	})
	.post(
		'/admin/streak-backfill',
		async ({ request, set, body }) => {
			const user = await requireUser(request);

			if (isNullish(user)) {
				return unauthenticated(set);
			}

			const admin = requireAdmin(user);

			if (isNullish(admin)) {
				return forbidden(set);
			}

			return await backfillStreakUnderpayments({ dryRun: body?.dryRun ?? true });
		},
		{ body: t.Optional(t.Object({ dryRun: t.Optional(t.Boolean()) })) }
	);
