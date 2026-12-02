// Background worker process (the Fly `worker` process in fly.toml): a single
// poll loop over a registry of named jobs.
//
// Job registry pattern: each domain contributes a `WorkerJob` below; a job
// is a named async function that must be IDEMPOTENT (safe to re-run at any
// cadence; dedupe lives in the domain, e.g. the vxp_awards unique key or the
// deposits tx_ref key) and must isolate its own failures (a throw is caught
// and logged per job, it never stalls the others).
//
// `everyNthTick` throttles a job to every Nth pass of the env-driven poll
// interval (WORKER_POLL_INTERVAL_MS), for sweeps that are cheap to skip. A
// throttled job still runs on the first pass after boot, so a deploy or a
// restart never postpones it by a whole period.
//
// One pass runs at a time across every worker process. The deposit watcher
// reads an on-chain balance before it credits, and a withdrawal another
// process confirms in between would leave that balance counting funds already
// gone, so a second machine (a scale-up, a deploy overlap) skips its pass.

import { nonNullish } from '@dfinity/utils';
import { sweepExpiredDeletions } from './account/lifecycle';
import { reconcilePendingRoleMirrors } from './admin/roles';
import { sweepExpiredAuthRows } from './auth/expired-sweep';
import { tickWithdrawalConfirmations } from './chains/confirmations';
import { tickDepositWatchers } from './chains/watchers';
import { tickWithdrawalRecovery } from './chains/withdrawal-execution';
import { applyAssetAllowlist } from './custody/assets';
import { pool } from './db/client';
import { env } from './env';
import { treasuryIcPrincipalText } from './lib/keys';
import { logger } from './lib/logger';
import { HOUR_IN_MS } from './lib/time';
import { recordDailyStandings } from './profiles/standings';
import { pruneChallengeLinks } from './social/challenge-upkeep';
import { pruneResolvedResults } from './social/resolved-results';
import { tournamentDrawTick, tournamentResolveTick } from './tournaments/tournaments';
import { isVxpTreasuryDisabled, reconcileUnpaidAwards } from './vxp/awards';
import { backfillStreakUnderpayments, streakBackfillLogLine } from './vxp/streak';
import { pruneWaitlistDeliveries } from './waitlist/delivery';
import { freezeClosedMonth } from './worlds/affiliation-stats';

export interface WorkerJob {
	name: string;
	/** Run the job once. Must be idempotent; thrown errors are isolated. */
	run: () => Promise<void>;
	/** Run only every Nth tick (default 1 = every tick). */
	everyNthTick?: number;
}

const HOURLY_TICKS = Math.max(1, Math.round(HOUR_IN_MS / env.workerPollIntervalMs));

export const jobs: WorkerJob[] = [
	{
		// Adapter-enabled gating happens inside the tick: disabled chains are
		// skipped, so an unconfigured deploy stays a clean no-op.
		name: 'deposit-watchers',
		run: () => tickDepositWatchers()
	},
	{
		// Moves submitted withdrawals to confirmed or failed; the state guard in
		// transitionWithdrawal makes a re-run on a moved row a no-op.
		name: 'withdrawal-confirmations',
		run: () => tickWithdrawalConfirmations()
	},
	{
		// Executes withdrawals a crash left requested and resends processing ones
		// with their fixed dedup fields on replay-safe chains; the claim and the
		// state guard keep it race-free against the request route, and the
		// ledger's deduplication makes a resend of a landed transfer a no-op.
		name: 'withdrawal-recovery',
		run: () => tickWithdrawalRecovery()
	},
	{
		// Completes role mirrors a failed engine call left pending; the mirror
		// converges on the stored role and the mark clears only once it
		// matched, so a re-run finds nothing pending.
		name: 'role-mirror-reconciliation',
		run: async () => {
			const report = await reconcilePendingRoleMirrors();

			if (report.scanned > 0) {
				logger.info(
					`role mirror reconciliation: ${report.mirrored} mirrored, ${report.failed} failed of ${report.scanned} pending`
				);
			}
		}
	},
	{
		name: 'prune-resolved-results',
		run: async () => {
			const { pruned } = await pruneResolvedResults();

			if (pruned > 0) {
				logger.info(`pruned ${pruned} resolved-result rows past retention`);
			}
		},
		everyNthTick: HOURLY_TICKS
	},
	{
		// Deletes challenge links (answers cascade) past retention after their
		// market closed or they were revoked; a deleted row is gone, so a re-run
		// finds nothing more, and the close stamp is written once per link.
		name: 'prune-challenge-links',
		run: async () => {
			const { pruned } = await pruneChallengeLinks();

			if (pruned > 0) {
				logger.info(`pruned ${pruned} challenge links past retention`);
			}
		},
		everyNthTick: HOURLY_TICKS
	},
	{
		// Deletes sent waitlist email deliveries past retention; a deleted row
		// is gone, so a re-run finds nothing more.
		name: 'waitlist-prune',
		run: async () => {
			const deliveries = await pruneWaitlistDeliveries();

			if (deliveries > 0) {
				logger.info(`pruned ${deliveries} sent waitlist deliveries`);
			}
		},
		everyNthTick: HOURLY_TICKS
	},
	{
		// Pays recorded-unpaid live awards (never imported ones): the catch-up
		// after a record-only stretch and the retry for grants that died between
		// insert and transfer. A no-op while VXP_TREASURY_DISABLED=1.
		name: 'vxp-award-reconciliation',
		run: async () => {
			const report = await reconcileUnpaidAwards();

			if (report.scanned + report.quarantined + report.paid + report.failed > 0) {
				logger.info(
					`vxp reconciliation: ${report.paid} paid, ${report.failed} failed, ${report.deferred} deferred (treasury short), ${report.quarantined} quarantined, ${report.reissued} reissued of ${report.scanned} pending`
				);
			}
		}
	},
	{
		// Idempotent underpayment remediation for live streak awards; the
		// backfill marker keys make re-runs skip anything already topped up.
		// Mints only when the treasury is live; in record-only mode the dry-run
		// report still surfaces the shortfall for the logs.
		name: 'vxp-streak-backfill',
		run: async () => {
			const line = streakBackfillLogLine(
				await backfillStreakUnderpayments({ dryRun: isVxpTreasuryDisabled() })
			);

			if (nonNullish(line)) {
				logger.info(line);
			}
		},
		everyNthTick: HOURLY_TICKS
	},
	{
		// Hard-deletes soft-deleted accounts whose recovery window elapsed;
		// purged accounts carry no profile row, so re-runs are no-ops.
		name: 'deletion-sweep',
		run: async () => {
			const { swept } = await sweepExpiredDeletions();

			if (swept > 0) {
				logger.info(`deletion sweep purged ${swept} expired accounts`);
			}
		},
		everyNthTick: HOURLY_TICKS
	},
	{
		// Deletes a bounded batch of long-expired sessions and one-time codes;
		// a deleted row is gone, so a re-run only finds rows that expired since.
		name: 'expired-auth-sweep',
		run: async () => {
			const { sessions, otpCodes } = await sweepExpiredAuthRows();

			if (sessions + otpCodes > 0) {
				logger.info(
					`expired auth sweep removed ${sessions} sessions and ${otpCodes} one-time codes`
				);
			}
		},
		everyNthTick: HOURLY_TICKS
	},
	{
		// Draws the current month's bracket once enough leagues exist; the
		// tournament primary-key collision keeps every later pass a no-op.
		name: 'tournament-draw',
		run: () => tournamentDrawTick(),
		everyNthTick: HOURLY_TICKS
	},
	{
		// Resolves every closed, still-open round of the latest in-flight
		// tournament; write-once winners make re-runs no-ops.
		name: 'tournament-resolve',
		run: () => tournamentResolveTick(),
		everyNthTick: HOURLY_TICKS
	},
	{
		// Freezes the just-closed Worlds month for both kinds; shares the
		// all-or-nothing month gate with the lazy claim-time freeze, so
		// whichever path runs first owns the month.
		name: 'affiliation-monthly-freeze',
		run: async () => {
			const { monthAnchor, frozen } = await freezeClosedMonth();

			if (frozen > 0) {
				logger.info(`worlds month ${monthAnchor} frozen (${frozen} snapshot rows)`);
			}
		},
		everyNthTick: HOURLY_TICKS
	},
	{
		// Records the top-decile day and the closed month's sharpest-eye tiers;
		// the day stamp and the best-tier guard make every later pass a no-op.
		name: 'profile-standings',
		run: async () => {
			const { topDecileDays, sharpestEyeTiers } = await recordDailyStandings();

			if (topDecileDays > 0 || sharpestEyeTiers > 0) {
				logger.info(
					`profile standings: ${topDecileDays} top-decile days, ${sharpestEyeTiers} sharpest-eye tiers`
				);
			}
		},
		everyNthTick: HOURLY_TICKS
	}
];

/** The jobs pass number `tickIndex` runs, counting the first pass after boot as 0. */
export const dueJobs = (tickIndex: number): WorkerJob[] =>
	jobs.filter((job) => tickIndex % (job.everyNthTick ?? 1) === 0);

let stopping = false;
let allowlistApplied = false;
let tickCount = 0;
let wake: (() => void) | undefined;

const runJobs = async (): Promise<void> => {
	if (!allowlistApplied) {
		await applyAssetAllowlist();
		allowlistApplied = true;
	}

	const due = dueJobs(tickCount);

	tickCount += 1;

	for (const job of due) {
		try {
			await job.run();
		} catch (err) {
			logger.error(`worker job ${job.name} failed:`, err);
		}
	}
};

/** Session level, so it spans the pass's own transactions, on a connection of
 * its own: it goes at the end of the pass, or with the connection if that dies. */
export const WORKER_RUN_LOCK = 'worker:run';

/** One worker pass over the job registry, or none while another worker
 * process holds the run lock. Returns whether the pass ran. */
export const tick = async (): Promise<boolean> => {
	const lock = await pool.connect();
	let broken: Error | undefined;

	try {
		const { rows } = await lock.query<{ held: boolean }>(
			`select pg_try_advisory_lock(hashtextextended($1, 0)) as held`,
			[WORKER_RUN_LOCK]
		);

		if (rows[0]?.held !== true) {
			logger.warn('worker pass skipped: another worker holds the run lock');

			return false;
		}

		try {
			await runJobs();
		} finally {
			await lock.query(`select pg_advisory_unlock(hashtextextended($1, 0))`, [WORKER_RUN_LOCK]);
		}

		return true;
	} catch (err) {
		// Discarded rather than pooled: a connection that failed mid-pass might
		// still hold the lock.
		broken = err instanceof Error ? err : new Error(String(err));

		throw err;
	} finally {
		lock.release(broken);
	}
};

/** A sleep the shutdown signal can cut short, so a stop/deploy never waits
 * out the remainder of the poll interval. */
const sleep = (ms: number): Promise<void> =>
	new Promise((resolve) => {
		const timer = setTimeout(() => {
			wake = undefined;
			resolve();
		}, ms);

		wake = () => {
			clearTimeout(timer);
			wake = undefined;
			resolve();
		};
	});

/** The treasury principal is public and is what the VXP minter registers as
 * a reserve, so the boot log carries it (never the key) for the operator. A
 * malformed TREASURY_PEM must not keep the other jobs from starting. */
const logTreasury = (): void => {
	try {
		logger.info(
			`vxp treasury ${treasuryIcPrincipalText()} (${isVxpTreasuryDisabled() ? 'record-only' : 'paying'})`
		);
	} catch (err) {
		logger.error('vxp treasury identity unavailable:', err);
	}
};

const run = async (): Promise<void> => {
	logger.info(`worker started (poll interval ${env.workerPollIntervalMs}ms, ${jobs.length} jobs)`);
	logTreasury();

	while (!stopping) {
		try {
			await tick();
		} catch (err) {
			logger.error('worker tick failed:', err);
		}

		await sleep(env.workerPollIntervalMs);
	}

	logger.info('worker stopped');
};

// Fly sends SIGINT/SIGTERM on stop/deploy: finish the in-flight tick,
// interrupt any pending sleep, exit cleanly.
const stop = (): void => {
	stopping = true;
	wake?.();
};

process.on('SIGTERM', stop);
process.on('SIGINT', stop);

if (import.meta.main) {
	void run();
}
