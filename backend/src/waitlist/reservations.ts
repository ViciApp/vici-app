// The handle waitlist: a signed-out visitor reserves a handle for a mailbox
// in one step, handle and email, without leaving the landing. No account,
// session, profile or VXP is created here, and nothing proves the mailbox
// yet: the claim email at admission does, and a reservation nobody claims is
// released then.
//
// Because nothing proves the mailbox, a reservation changes only from the
// browser that made it (its status token). A request for a mailbox that
// already holds a handle, from anywhere else, changes nothing and answers
// like any other, so the page never tells whether an address is on the list;
// the mailbox is told by email instead.
//
// vici.app starts as a new product: a mailbox is only a waitlist entry, with
// no lookup against accounts. A handle is free only when it passes the rule,
// is not a reserved name, no profile holds it and no other entry holds it:
// `checkNicknameAvailability`, the one check the handle probes and the
// profile write use too, so the capsule and the API never disagree and no
// account can take a reserved handle.
//
// Lock order: the mailbox's lock first, then the handle key's lock
// (`lockHandleKey`), the one every profile write of a handle takes too.

import { isNullish, nonNullish } from '@dfinity/utils';
import { captureServerEvents, type ServerEventInput } from '../analytics/events';
import { normalizeEmail } from '../auth/identity';
import { query, tx, type TxQuery } from '../db/client';
import { constantTimeEqual, peppered, randomToken } from '../lib/crypto';
import { sendEmail, type EmailMessage } from '../lib/email';
import { logger } from '../lib/logger';
import { refundSharedRateLimit, sharedRateLimit } from '../lib/rate-limit';
import { DAY_IN_MS, HOUR_IN_MS } from '../lib/time';
import type { AppLocale } from '../markets/locales';
import {
	checkNicknameAvailability,
	handleRuleRefusal,
	handleUniqueKey,
	lockHandleKey
} from '../profiles/nickname';
import {
	waitlistAttemptEmail,
	waitlistReceiptEmail,
	waitlistRemovedEmail,
	waitlistRemoveUrl
} from './emails';
import { emailMailboxKey } from './mailbox';

/** Receipts one mailbox may be sent per day. */
export const WAITLIST_SENDS_PER_DAY = 5;

/** Attempt notices one mailbox may be sent per day, so the notice cannot be
 * used to flood the holder of an address. */
export const WAITLIST_ATTEMPT_NOTICES_PER_DAY = 1;

/** A breaker on the email bill across every caller, far above the expected
 * arrival rate and under the provider's hourly allowance. */
export const WAITLIST_RESERVE_GLOBAL_LIMIT_PER_HOUR = 600;

/** How long a handle is held before the re-confirm asks again. */
export const WAITLIST_HOLD_MONTHS = 12;

/** The Turnstile action the landing renders its waitlist widget with
 * (mirrored, see backend/README.md "Mirrored constants"). */
export const WAITLIST_RESERVE_TURNSTILE_ACTION = 'waitlist_reserve';

/** The landing entry points that open the capsule (mirrored from
 * src/lib/constants/waitlist.constants.ts, and the `source` check of
 * migration 0033). */
export const WAITLIST_SOURCES = ['nav', 'markets', 'footer', 'call', 'link'] as const;

export type WaitlistSource = (typeof WAITLIST_SOURCES)[number];

/** RFC 5321's longest deliverable address. */
export const MAX_WAITLIST_EMAIL_LENGTH = 254;

export const MAX_PRIVACY_VERSION_LENGTH = 32;

/** Bounds a referral code or challenge id before it is normalized; a
 * malformed one is dropped, not refused. */
export const MAX_INVITE_FIELD_LENGTH = 64;

/** A status token is 32 random bytes in base64url (43 characters). */
export const MAX_WAITLIST_TOKEN_LENGTH = 128;

/** Every refusal the waitlist answers, as the wire codes of its routes. */
export type WaitlistErrorCode =
	'email_invalid' | 'email_not_accepted' | 'handle_invalid' | 'handle_taken';

export class WaitlistError extends Error {
	constructor(readonly code: WaitlistErrorCode) {
		super(code);
	}
}

/** An email the per-mailbox cap or the global breaker would not allow. */
export class WaitlistSendLimitedError extends Error {
	constructor(readonly retryAfterSec: number) {
		super('rate_limited');
	}
}

/**
 * Charges one waitlist email to the mailbox's daily cap and the global
 * breaker, once the request is known to send it: a refused handle or address
 * spends nobody's budget. Shared across machines, since the cap protects the
 * inbox, not the caller.
 */
const GLOBAL_EMAIL_WINDOW = {
	key: 'waitlist_reserve_global:all',
	limit: WAITLIST_RESERVE_GLOBAL_LIMIT_PER_HOUR,
	windowMs: HOUR_IN_MS
};

/**
 * Charges every window of `windows` or none: each is charged in turn, and when
 * one is exhausted the ones already charged are refunded, so a refusal spends
 * no budget. Answers the exhausted window's wait, or nothing when all allowed.
 */
const firstExhausted = async (
	windows: { key: string; limit: number; windowMs: number }[]
): Promise<number | undefined> => {
	const charged: string[] = [];

	for (const { key, limit, windowMs } of windows) {
		const result = await sharedRateLimit(key, limit, windowMs);

		if (!result.ok) {
			await Promise.all(charged.map((chargedKey) => refundSharedRateLimit(chargedKey)));

			return result.retryAfterSec;
		}

		charged.push(key);
	}
};

const chargeEmail = async (mailboxKey: string): Promise<void> => {
	const retryAfterSec = await firstExhausted([
		{ key: `waitlist_send:${mailboxKey}`, limit: WAITLIST_SENDS_PER_DAY, windowMs: DAY_IN_MS },
		GLOBAL_EMAIL_WINDOW
	]);

	if (nonNullish(retryAfterSec)) {
		throw new WaitlistSendLimitedError(retryAfterSec);
	}
};

/**
 * Whether an attempt notice may go out: one per mailbox per day, under the
 * global breaker. Past either it is skipped, never refused, since a refusal
 * here would tell the caller the address holds a handle.
 */
const mayNotifyAttempt = async (mailboxKey: string): Promise<boolean> =>
	isNullish(
		await firstExhausted([
			{
				key: `waitlist_attempt:${mailboxKey}`,
				limit: WAITLIST_ATTEMPT_NOTICES_PER_DAY,
				windowMs: DAY_IN_MS
			},
			GLOBAL_EMAIL_WINDOW
		])
	);

/** Why a reservation was refused, as `waitlist_join_refused` records it: the
 * wire refusals, a bot check or a limit, and a mailbox that already holds a
 * handle (the visitor is not told). */
export type WaitlistRefusalLabel =
	WaitlistErrorCode | 'bot_check_failed' | 'rate_limited' | 'mailbox_held';

/** Records one waitlist event with no user, email, handle or IP; a failed
 * capture is logged and never changes the answer. */
export const captureWaitlistEvent = async (
	event: Omit<ServerEventInput, 'userId'>
): Promise<void> => {
	try {
		await captureServerEvents({ events: [event] });
	} catch (err) {
		logger.error(`waitlist analytics capture failed (${event.name}):`, err);
	}
};

const statusTokenHash = (token: string): string => peppered(`waitlist-status\n${token}`);

/** The remove link's token: derived from the row id, so nothing extra is
 * stored and every email to one reservation carries the same link. */
export const waitlistRemoveToken = (id: string): string => peppered(`waitlist-remove\n${id}`);

/** The typed address trimmed and lowercased, or a refusal for one that cannot be an address. */
export const parseWaitlistEmail = (raw: string): string => {
	const email = normalizeEmail(raw);
	const at = email.lastIndexOf('@');

	if (
		email === '' ||
		at <= 0 ||
		at === email.length - 1 ||
		email.length > MAX_WAITLIST_EMAIL_LENGTH
	) {
		throw new WaitlistError('email_invalid');
	}

	return email;
};

/** The handle rule, before anything is stored or sent: a reserved name reads as invalid. */
export const assertWaitlistHandle = (handle: string): void => {
	if (nonNullish(handleRuleRefusal(handle))) {
		throw new WaitlistError('handle_invalid');
	}
};

/** Serialises every write to one mailbox's reservation for the rest of the transaction. */
const lockMailbox = async ({
	q,
	mailboxKey
}: {
	q: TxQuery;
	mailboxKey: string;
}): Promise<void> => {
	await q(`select pg_advisory_xact_lock(hashtextextended($1, 0))`, [
		`waitlist-mailbox:${mailboxKey}`
	]);
};

const assertHandleAvailable = async ({
	q,
	handle,
	mailboxKey
}: {
	q: TxQuery;
	handle: string;
	mailboxKey: string;
}): Promise<void> => {
	await lockHandleKey({ key: handleUniqueKey(handle), q });

	const result = await checkNicknameAvailability({
		nickname: handle,
		excludeReservationKey: mailboxKey,
		q
	});

	if (!result.available) {
		throw new WaitlistError(result.reason === 'taken' ? 'handle_taken' : 'handle_invalid');
	}
};

/** Delivery failures are logged and never change an answer, so a route
 * answers the same whether or not the provider took the email. */
const sendQuietly = async (message: EmailMessage): Promise<void> => {
	try {
		await sendEmail(message);
	} catch (err) {
		logger.error('[waitlist] email delivery failed:', err);
	}
};

export interface WaitlistReserveRequest {
	handle: string;
	email: string;
	/** The browser's token for this mailbox's reservation, when it made one. */
	statusToken?: string;
	privacyVersion: string;
	source: WaitlistSource;
	locale: AppLocale;
	referralCode?: string;
	challengeId?: string;
}

export interface WaitlistReservation {
	handle: string;
	statusToken: string;
	/** `new`, `handle_changed`, or `mailbox_held` when nothing changed. */
	outcome: 'new' | 'handle_changed' | 'mailbox_held';
	/** Arrived through an invite or a challenge link. */
	invited: boolean;
}

interface HeldRow {
	id: string;
	email: string;
	handle: string;
	locale: string;
	status_token_hash: string | null;
}

type ReserveStep =
	| { kind: 'stored'; id: string; outcome: 'new' | 'handle_changed'; statusToken: string }
	| { kind: 'held'; heldHandle: string; holderEmail: string; holderLocale: string };

const HELD_HANDLE_INDEX = 'waitlist_reservations_held_handle_uniq';

const isHeldHandleViolation = (err: unknown): boolean =>
	typeof err === 'object' &&
	nonNullish(err) &&
	'code' in err &&
	err.code === '23505' &&
	'constraint' in err &&
	err.constraint === HELD_HANDLE_INDEX;

const tokenOwnsRow = ({ row, statusToken }: { row: HeldRow; statusToken?: string }): boolean =>
	nonNullish(statusToken) &&
	nonNullish(row.status_token_hash) &&
	constantTimeEqual(row.status_token_hash, statusTokenHash(statusToken));

const reserveStep = async ({
	q,
	request,
	email,
	mailboxKey
}: {
	q: TxQuery;
	request: WaitlistReserveRequest;
	email: string;
	mailboxKey: string;
}): Promise<ReserveStep> => {
	const { handle, statusToken, privacyVersion, source, locale, referralCode, challengeId } =
		request;

	await lockMailbox({ q, mailboxKey });
	await assertHandleAvailable({ q, handle, mailboxKey });

	// Only an active hold counts: one an account ended starts over below.
	const [held] = await q<HeldRow>(
		`select id, email, handle, locale, status_token_hash from waitlist_reservations
		 where email_key = $1 and handle is not null and hold_ended_at is null for update`,
		[mailboxKey]
	);

	// Only the browser that reserved may change a held handle: nothing proves
	// the mailbox, so anyone else asking would be taking it from its holder.
	if (nonNullish(held) && !tokenOwnsRow({ row: held, statusToken })) {
		return {
			kind: 'held',
			heldHandle: held.handle,
			holderEmail: held.email,
			holderLocale: held.locale
		};
	}

	await chargeEmail(mailboxKey);

	const newToken = isNullish(held) ? randomToken() : statusToken;

	if (isNullish(newToken)) {
		throw new Error('a held reservation reached the write without its token');
	}

	// A new invite or challenge link replaces the stored one; a request
	// through neither keeps it.
	const [row] = await q<{ id: string }>(
		`insert into waitlist_reservations (
		   email, email_key, handle, status_token_hash, locale, consent_at, privacy_version,
		   source, invited_referral_code, invited_challenge_id, confirmed_at, expires_at
		 ) values (
		   $1, $2, $3, $4, $5, now(), $6, $7, $8, $9, now(), now() + make_interval(months => $10)
		 )
		 on conflict (email_key) do update set
		   email = excluded.email,
		   handle = excluded.handle,
		   status_token_hash = excluded.status_token_hash,
		   locale = excluded.locale,
		   consent_at = excluded.consent_at,
		   privacy_version = excluded.privacy_version,
		   source = excluded.source,
		   invited_referral_code = case
		     when excluded.invited_referral_code is null and excluded.invited_challenge_id is null
		     then waitlist_reservations.invited_referral_code
		     else excluded.invited_referral_code end,
		   invited_challenge_id = case
		     when excluded.invited_referral_code is null and excluded.invited_challenge_id is null
		     then waitlist_reservations.invited_challenge_id
		     else excluded.invited_challenge_id end,
		   confirmed_at = case
		     when waitlist_reservations.hold_ended_at is not null then excluded.confirmed_at
		     else coalesce(waitlist_reservations.confirmed_at, excluded.confirmed_at) end,
		   expires_at = case
		     when waitlist_reservations.hold_ended_at is not null then excluded.expires_at
		     else coalesce(waitlist_reservations.expires_at, excluded.expires_at) end,
		   hold_ended_at = null
		 returning id`,
		[
			email,
			mailboxKey,
			handle,
			statusTokenHash(newToken),
			locale,
			privacyVersion,
			source,
			isNullish(challengeId) ? (referralCode ?? null) : null,
			challengeId ?? null,
			WAITLIST_HOLD_MONTHS
		]
	);

	if (isNullish(row)) {
		throw new Error('waitlist reservation upsert returned no row');
	}

	return {
		kind: 'stored',
		id: row.id,
		outcome: isNullish(held) || held.handle === handle ? 'new' : 'handle_changed',
		statusToken: newToken
	};
};

/**
 * Reserves `handle` for the mailbox at once and emails the receipt, with the
 * link that removes it. A mailbox that already holds a handle keeps it unless
 * the request carries that reservation's status token; otherwise nothing is
 * stored, the mailbox is emailed about the attempt (at most once a day), and
 * the answer looks the same as a success, with a token that names nothing. Throws `handle_taken`,
 * `handle_invalid`, `email_invalid`, or `WaitlistSendLimitedError` past the
 * send cap or the breaker.
 */
export const reserveWaitlistHandle = async (
	request: WaitlistReserveRequest
): Promise<WaitlistReservation> => {
	const email = parseWaitlistEmail(request.email);
	const mailboxKey = emailMailboxKey(email);
	const invited = nonNullish(request.referralCode) || nonNullish(request.challengeId);

	let step: ReserveStep;

	try {
		step = await tx((q) => reserveStep({ q, request, email, mailboxKey }));
	} catch (err) {
		// The partial unique index is the last resort behind the handle lock.
		if (isHeldHandleViolation(err)) {
			throw new WaitlistError('handle_taken');
		}

		throw err;
	}

	if (step.kind === 'held') {
		if (step.heldHandle !== request.handle && (await mayNotifyAttempt(mailboxKey))) {
			await sendQuietly(
				// The holder's own address and language, never the caller's.
				waitlistAttemptEmail({
					to: step.holderEmail,
					locale: step.holderLocale,
					tried: request.handle,
					held: step.heldHandle
				})
			);
		}

		return { handle: request.handle, statusToken: randomToken(), outcome: 'mailbox_held', invited };
	}

	await sendQuietly(
		waitlistReceiptEmail({
			to: email,
			locale: request.locale,
			handle: request.handle,
			holdMonths: WAITLIST_HOLD_MONTHS,
			removeUrl: waitlistRemoveUrl({ id: step.id, token: waitlistRemoveToken(step.id) })
		})
	);

	return { handle: request.handle, statusToken: step.statusToken, outcome: step.outcome, invited };
};

/** The state a reservation is in; later parts add `admitted` and `joined`. */
export type WaitlistState = 'waiting';

/** The held handle a status token names, or nothing when it names none. */
export const readWaitlistStatus = async (
	statusToken: string
): Promise<{ handle: string; state: WaitlistState } | undefined> => {
	const [row] = await query<{ handle: string }>(
		`select handle from waitlist_reservations
		 where status_token_hash = $1 and handle is not null and hold_ended_at is null`,
		[statusTokenHash(statusToken)]
	);

	return isNullish(row) ? undefined : { handle: row.handle, state: 'waiting' };
};

/** Deletes one reservation under its mailbox's lock, so a removal never
 * interleaves with a reservation for that mailbox. */
const deleteReservation = async ({
	where,
	param
}: {
	where: 'id' | 'email_key';
	param: string;
}): Promise<{ email: string; locale: string; handle: string | null } | undefined> =>
	await tx(async (q) => {
		const [found] = await q<{ email_key: string }>(
			`select email_key from waitlist_reservations where ${where} = $1`,
			[param]
		);

		if (isNullish(found)) {
			return;
		}

		await lockMailbox({ q, mailboxKey: found.email_key });

		const [row] = await q<{ email: string; locale: string; handle: string | null }>(
			`delete from waitlist_reservations where ${where} = $1 and email_key = $2
			 returning email, locale, handle`,
			[param, found.email_key]
		);

		return row;
	});

/**
 * The remove link's button: deletes the reservation the link names, which
 * releases its handle at once, and emails the confirmation to the address
 * just deleted. A wrong token removes nothing; the caller answers the same
 * either way.
 */
export const removeWaitlistReservation = async ({
	id,
	token
}: {
	id: string;
	token: string;
}): Promise<void> => {
	if (!constantTimeEqual(token, waitlistRemoveToken(id))) {
		return;
	}

	const removed = await deleteReservation({ where: 'id', param: id });

	if (nonNullish(removed)) {
		await sendQuietly(
			waitlistRemovedEmail({ to: removed.email, locale: removed.locale, handle: removed.handle })
		);
	}
};

/** The admin's removal (on report, or a request by mail): whether a reservation was deleted. */
export const deleteWaitlistReservationByEmail = async (rawEmail: string): Promise<boolean> => {
	const removed = await deleteReservation({
		where: 'email_key',
		param: emailMailboxKey(parseWaitlistEmail(rawEmail))
	});

	return nonNullish(removed);
};
