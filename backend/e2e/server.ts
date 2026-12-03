// End-to-end API server: the production app (src/index.ts) with its external
// dependencies swapped for local stand-ins, for the Playwright suite.
//
//   - the engine actors and the VXP ledger are the deterministic fakes in
//     fake-engine.ts (no canister call ever leaves the process);
//   - outgoing email lands in an in-memory outbox: `GET /__e2e/otp/:email`
//     hands the latest sign-in code back to the specs, and
//     `GET /__e2e/outbox/:email` every message sent to the address, as its
//     subject and the links it carries (the waitlist's remove link);
//   - `POST /__e2e/reset-rate-limits` clears the per-IP auth limiter, which
//     keys every local request on the same "unknown" IP and would otherwise
//     throttle a suite that signs in more than five times in ten minutes, and
//     the shared windows in Postgres, where the seeded admin's inbox would
//     run out after six sign-ins an hour and the fixture addresses would
//     spend their one-time-code budgets across local reruns of the suite;
//   - `POST /__e2e/fill` records an executed fill for an account in the fake
//     engine's trade history, the one way a spec gets a position to issue or
//     answer a challenge link from;
//   - Turnstile is "configured", and siteverify answers from the token itself
//     (turnstile.ts), so a spec picks pass, fail or unavailable per token;
//   - `POST /__e2e/reset-caches` drops the in-memory read cache (the landing
//     body included), so a spec that changed fixture state reads it at once.
//
// These routes exist only on this entrypoint: src/index.ts never registers
// them, and guard.ts refuses to start this server outside a disposable local
// stack. Run with `bun run e2e:server`.

import { isNullish, nonNullish } from '@dfinity/utils';
import { t } from 'elysia';
import { applyAssetAllowlist } from '../src/custody/assets';
import { setEngineActorProvider } from '../src/engine/actors';
import { clearCache } from '../src/engine/cache';
import { env } from '../src/env';
import { app } from '../src/index';
import { setEmailTransport } from '../src/lib/email';
import { userIcPrincipalText } from '../src/lib/keys';
import { logger } from '../src/lib/logger';
import { resetRateLimits, resetSharedRateLimits } from '../src/lib/rate-limit';
import { setTurnstileSeam } from '../src/lib/turnstile';
import { setVxpLedgerProvider } from '../src/vxp/payout';
import { fakeEngineActorProvider, fakeVxpLedgerProvider, recordE2eFill } from './fake-engine';
import { assertE2eEnvironment } from './guard';
import { e2eOutboxMessage, type E2eOutboxMessage } from './outbox';
import { E2E_TURNSTILE_CONFIG, e2eSiteverify } from './turnstile';

/** Mirrors the OTP email copy in src/lib/email.ts. */
const OTP_CODE_PATTERN = /sign-in code is (\d+)/;

const latestOtpByEmail = new Map<string, string>();

const outboxByEmail = new Map<string, E2eOutboxMessage[]>();

if (import.meta.main) {
	assertE2eEnvironment(process.env);

	setEngineActorProvider(fakeEngineActorProvider);
	setVxpLedgerProvider(fakeVxpLedgerProvider);
	setEmailTransport(({ to, subject, text }) => {
		const recipient = to.toLowerCase();
		const code = OTP_CODE_PATTERN.exec(text)?.[1];

		if (nonNullish(code)) {
			latestOtpByEmail.set(recipient, code);
		}

		outboxByEmail.set(recipient, [
			...(outboxByEmail.get(recipient) ?? []),
			e2eOutboxMessage({ subject, text })
		]);

		return Promise.resolve();
	});
	setTurnstileSeam({ config: E2E_TURNSTILE_CONFIG, call: e2eSiteverify });

	// Same boot step as src/index.ts, but awaited before listening: the suite
	// starts as soon as the server answers, so the asset flags must already
	// match the env by then.
	await applyAssetAllowlist();

	app
		.get('/__e2e/otp/:email', ({ params, set }) => {
			const code = latestOtpByEmail.get(decodeURIComponent(params.email).toLowerCase());

			if (isNullish(code)) {
				set.status = 404;

				return { error: 'not_found' };
			}

			return { code };
		})
		.get('/__e2e/outbox/:email', ({ params }) => ({
			messages: outboxByEmail.get(decodeURIComponent(params.email).toLowerCase()) ?? []
		}))
		.post(
			'/__e2e/fill',
			({ body }) => {
				recordE2eFill({
					owner: userIcPrincipalText(body.userId),
					seriesId: body.seriesId,
					qty: body.qty,
					priceCents: body.priceCents
				});
				clearCache();

				return { ok: true };
			},
			{
				body: t.Object({
					userId: t.String(),
					seriesId: t.String(),
					qty: t.Integer(),
					priceCents: t.Integer({ minimum: 1, maximum: 99 })
				})
			}
		)
		.post('/__e2e/reset-rate-limits', async () => {
			resetRateLimits();
			await resetSharedRateLimits();

			return { ok: true };
		})
		.post('/__e2e/reset-caches', () => {
			clearCache();

			return { ok: true };
		})
		.listen(env.port);

	logger.info(`vici e2e backend listening on :${env.port} (fake engine, in-memory outbox)`);
}
