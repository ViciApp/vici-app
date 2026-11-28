import { MAX_HANDLE_LENGTH, MIN_HANDLE_LENGTH } from '#lib/constants/handle.constants.ts';
import type {
	LandingClaimCheck,
	LandingClaimNotice,
	LandingClaimRefusal,
	LandingClaimStep
} from '#lib/types/landing-claim.ts';
import { handleFormatIssue } from '#lib/utils/handle.utils.ts';
import type { MessageKey } from '#lib/utils/i18n.utils.ts';
import { isNullish, nonNullish } from '@dfinity/utils';

export type LandingClaimTone = 'quiet' | 'yes' | 'no';

/** The capsule's status line: a catalog key, or a line the page already wrote. */
export type LandingClaimLine =
	| { key: MessageKey; params?: Record<string, string | number>; tone: LandingClaimTone }
	| { text: string; tone: LandingClaimTone };

const KNOWN_REFUSALS: readonly LandingClaimRefusal[] = [
	'handle_taken',
	'handle_invalid',
	'rate_limited',
	'email_invalid',
	'email_not_accepted',
	'bot_check_failed'
];

/** The capsule's reading of a waitlist error code; an unknown code is a generic failure. */
export const landingClaimRefusalOf = (code: string): LandingClaimRefusal =>
	KNOWN_REFUSALS.find((refusal) => refusal === code) ?? 'failed';

/** Loose shape check before the reservation is sent: the waitlist validates the address for real. */
export const isLikelyEmail = (email: string): boolean => /^\S+@\S+\.\S+$/.test(email.trim());

/** The probe state a typed handle starts in before the network answers. */
export const localClaimCheck = (handle: string): LandingClaimCheck => {
	const issue = handleFormatIssue(handle);

	if (isNullish(issue)) {
		return { kind: 'checking' };
	}

	return issue === 'required' ? { kind: 'idle' } : { kind: 'format', issue };
};

const handleLine = ({
	handle,
	check,
	ack
}: {
	handle: string;
	check: LandingClaimCheck;
	ack: string | undefined;
}): LandingClaimLine => {
	switch (check.kind) {
		case 'checking':
			return { key: 'landing.claim.checking', params: { handle }, tone: 'quiet' };
		case 'free':
			return { key: 'landing.claim.free', params: { handle }, tone: 'yes' };
		case 'taken':
			return { key: 'landing.claim.taken', params: { handle }, tone: 'no' };
		case 'failed':
			return { key: 'landing.claim.check_failed', tone: 'no' };
		case 'format':
			if (check.issue === 'too_short') {
				return {
					key: 'landing.claim.too_short',
					params: { min: MIN_HANDLE_LENGTH },
					tone: 'quiet'
				};
			}

			if (check.issue === 'too_long') {
				return { key: 'landing.claim.too_long', params: { max: MAX_HANDLE_LENGTH }, tone: 'no' };
			}

			if (check.issue === 'invalid') {
				return { key: 'landing.claim.invalid', tone: 'no' };
			}

			if (check.issue === 'reserved') {
				return { key: 'landing.claim.taken', params: { handle }, tone: 'no' };
			}

			break;
	}

	return nonNullish(ack) && ack !== ''
		? { text: ack, tone: 'quiet' }
		: { key: 'landing.claim.intro', tone: 'quiet' };
};

const REFUSAL_KEYS: Record<Exclude<LandingClaimRefusal, 'failed'>, MessageKey> = {
	handle_taken: 'landing.claim.taken_meanwhile',
	handle_invalid: 'landing.claim.handle_refused',
	rate_limited: 'landing.claim.rate_limited',
	email_invalid: 'landing.claim.email_invalid',
	email_not_accepted: 'landing.claim.email_not_accepted',
	bot_check_failed: 'landing.claim.bot_check_failed'
};

const FAILED_KEYS: Record<LandingClaimStep, MessageKey> = {
	handle: 'landing.claim.check_failed',
	email: 'landing.claim.reserve_failed',
	done: 'landing.claim.done'
};

/**
 * The one line the capsule's tray shows. A notice (busy, or the last refusal)
 * wins over the step's own line until the visitor acts again; on the handle
 * step a line the page passed when it opened the capsule (`ack`) stands in
 * for the prompt until something is typed.
 */
export const landingClaimLine = ({
	step,
	handle,
	check,
	notice,
	ack
}: {
	step: LandingClaimStep;
	handle: string;
	check: LandingClaimCheck;
	notice: LandingClaimNotice;
	ack?: string;
}): LandingClaimLine => {
	if (step === 'done') {
		return { key: 'landing.claim.done', params: { handle }, tone: 'yes' };
	}

	if (notice.kind === 'busy') {
		return step === 'handle'
			? { key: 'landing.claim.checking', params: { handle }, tone: 'quiet' }
			: { key: 'landing.claim.reserving', params: { handle }, tone: 'quiet' };
	}

	if (notice.kind === 'refused') {
		const { refusal } = notice;

		return refusal === 'failed'
			? { key: FAILED_KEYS[step], tone: 'no' }
			: { key: REFUSAL_KEYS[refusal], params: { handle }, tone: 'no' };
	}

	if (step === 'email') {
		return { key: 'landing.claim.email_prompt', params: { handle }, tone: 'quiet' };
	}

	return handleLine({ handle, check, ack });
};
