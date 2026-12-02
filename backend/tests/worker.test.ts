// The worker's schedule: which jobs a given pass runs. A throttled job runs on
// the first pass after boot and then every Nth pass, so a deploy or a restart
// never postpones it by a whole period. One pass runs at a time across worker
// processes.

import { nonNullish } from '@dfinity/utils';
import {
	afterEach,
	beforeAll,
	beforeEach,
	describe,
	expect,
	spyOn,
	test,
	type Mock
} from 'bun:test';
import { pool } from '../src/db/client';
import { logger } from '../src/lib/logger';
import { dueJobs, jobs, tick, WORKER_RUN_LOCK } from '../src/worker';
import { ensureMigrated } from './helpers/auth';
import { dbAvailable } from './helpers/setup';

const names = (list: { name: string }[]): string[] => list.map(({ name }) => name);

const throttled = jobs.filter(({ everyNthTick }) => (everyNthTick ?? 1) > 1);

describe('dueJobs', () => {
	test('the registry throttles at least one job', () => {
		expect(throttled.length).toBeGreaterThan(0);
	});

	test('the first pass after boot runs every job, throttled ones included', () => {
		expect(names(dueJobs(0))).toEqual(names(jobs));
	});

	test('the second pass runs only the jobs that are not throttled', () => {
		expect(names(dueJobs(1))).toEqual(
			names(jobs.filter(({ everyNthTick }) => (everyNthTick ?? 1) === 1))
		);
	});

	test('a throttled job runs again once its period has passed', () => {
		for (const job of throttled) {
			const period = job.everyNthTick ?? 1;

			expect(names(dueJobs(period))).toContain(job.name);
			expect(names(dueJobs(period - 1))).not.toContain(job.name);
		}
	});
});

describe.if(dbAvailable)('the run lock', () => {
	const realRuns = jobs.map((job) => [job, job.run] as const);
	let warnings: Mock<typeof logger.warn>;
	let runs: number;

	beforeAll(async () => {
		await ensureMigrated();
	});

	beforeEach(() => {
		warnings = spyOn(logger, 'warn').mockImplementation(() => undefined);
		runs = 0;

		// The real jobs would act on rows other suites left: one stand-in that
		// stays busy for a moment is enough to see whether a pass ran.
		for (const job of jobs) {
			job.run = () => Promise.resolve();
		}

		const [first] = jobs;

		if (nonNullish(first)) {
			first.run = async () => {
				runs += 1;
				await new Promise((resolve) => setTimeout(resolve, 50));
			};
		}
	});

	afterEach(() => {
		warnings.mockRestore();

		for (const [job, run] of realRuns) {
			job.run = run;
		}
	});

	test('a pass is skipped while another process holds the lock, and runs once it is free', async () => {
		const holder = await pool.connect();

		try {
			await holder.query(`select pg_advisory_lock(hashtextextended($1, 0))`, [WORKER_RUN_LOCK]);

			expect(await tick()).toBe(false);
			expect(runs).toBe(0);
			expect(warnings).toHaveBeenCalledTimes(1);

			await holder.query(`select pg_advisory_unlock(hashtextextended($1, 0))`, [WORKER_RUN_LOCK]);

			expect(await tick()).toBe(true);
			expect(runs).toBe(1);
		} finally {
			holder.release();
		}
	});

	test('two passes started together run the jobs once, and the lock goes with the pass', async () => {
		const ran = await Promise.all([tick(), tick()]);

		expect(ran.filter(Boolean)).toHaveLength(1);
		expect(runs).toBe(1);

		expect(await tick()).toBe(true);
		expect(runs).toBe(2);
	});
});
