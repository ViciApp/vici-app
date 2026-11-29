import { ZERO } from '#lib/constants/app.constants.ts';
import { CHALLENGE_ID_REGEX } from '#lib/constants/challenge.constants.ts';
import { INBOX_RECENT_EVENT_WINDOW_MS } from '#lib/constants/inbox.constants.ts';
import type { AppLocale } from '#lib/constants/locale.constants.ts';
import { challengePagePath } from '#lib/constants/routes.constants.ts';
import { MILLISECOND_IN_NANOSECONDS } from '#lib/constants/time.constants.ts';
import type { ChallengeAnswerItem, ChallengeView } from '#lib/types/challenge.ts';
import type { InboxNotification } from '#lib/types/inbox.ts';
import type { CallSide, Market } from '#lib/types/market.ts';
import type { Position } from '#lib/types/position.ts';
import { formatRelativeAgoFromNs } from '#lib/utils/format.utils.ts';
import { t, type MessageKey } from '#lib/utils/i18n.utils.ts';
import { isNullish, nonNullish } from '@dfinity/utils';

/**
 * A challenge link id in its stored form, or `undefined` when the input cannot be one: the same
 * normalisation the API applies (trimmed, uppercased), so a malformed id never costs a request and
 * a pasted lowercase id still resolves.
 */
export const parseChallengeId = (raw: string): string | undefined => {
	const normalized = raw.trim().toUpperCase();

	return CHALLENGE_ID_REGEX.test(normalized) ? normalized : undefined;
};

/** The one share URL of a challenge link: the server-issued id on the challenge page, nothing else. */
export const challengeUrl = ({ origin, id }: { origin: string; id: string }): string =>
	`${origin}${challengePagePath(id)}`;

const SIDE_KEYS: Record<CallSide, MessageKey> = {
	YES: 'outcome.yes',
	NO: 'outcome.no'
};

const sideLabel = ({ side, locale }: { side: CallSide; locale: AppLocale }): string =>
	t({ locale, key: SIDE_KEYS[side] });

/** A side-framed entry price in basis points as the whole percentage the copy shows. */
const bpsToPct = (bps: number): number => Math.round(bps / 100);

/** What the receiving page says about a link, for the `challenge_opened` analytics. */
export type ChallengeLineLabel = 'called' | 'side_changed' | 'no_position' | 'market_closed';

/** The line a link reads with: the challenger's current state, exactly as the server sent it. */
export interface ChallengeLine {
	key: MessageKey;
	/** Only when the challenger consented to show it on this link. */
	handle?: string;
	side?: CallSide;
	/** The held position's side-framed entry price, as a whole percentage. */
	pct?: number;
}

/** Which state of the table a view is in. A closed market wins over everything else. */
export const challengeLineLabel = (
	view: Pick<ChallengeView, 'position' | 'sideChanged' | 'marketOpen'>
): ChallengeLineLabel => {
	if (!view.marketOpen) {
		return 'market_closed';
	}

	if (isNullish(view.position)) {
		return 'no_position';
	}

	return view.sideChanged ? 'side_changed' : 'called';
};

const LINE_KEYS: Record<
	ChallengeLineLabel,
	{ named: MessageKey; anonymous: MessageKey; namedFlat?: MessageKey; anonymousFlat?: MessageKey }
> = {
	called: { named: 'challenge.line.named', anonymous: 'challenge.line.anonymous' },
	side_changed: {
		named: 'challenge.line.named_changed',
		anonymous: 'challenge.line.anonymous_changed'
	},
	no_position: {
		named: 'challenge.line.named_no_position',
		anonymous: 'challenge.line.anonymous_no_position'
	},
	market_closed: {
		named: 'challenge.line.named_closed',
		anonymous: 'challenge.line.anonymous_closed',
		namedFlat: 'challenge.line.named_closed_no_position',
		anonymousFlat: 'challenge.line.anonymous_closed_no_position'
	}
};

/**
 * The line for a view: the handle when the server sent one ("A friend" otherwise), the current
 * side and its price when the challenger holds a position. The page adds no rule of its own.
 */
export const challengeLineKey = (view: ChallengeView): ChallengeLine => {
	const keys = LINE_KEYS[challengeLineLabel(view)];
	const handle = view.challenger?.handle;
	const named = nonNullish(handle);
	const { position } = view;

	if (isNullish(position)) {
		return {
			key: named ? (keys.namedFlat ?? keys.named) : (keys.anonymousFlat ?? keys.anonymous),
			handle
		};
	}

	return {
		key: named ? keys.named : keys.anonymous,
		handle,
		side: position.side,
		pct: bpsToPct(position.entryPriceBps)
	};
};

/** {@link challengeLineKey} rendered in `locale`. */
export const challengeLineText = ({
	view,
	locale
}: {
	view: ChallengeView;
	locale: AppLocale;
}): string => {
	const { key, handle, side, pct } = challengeLineKey(view);

	return t({
		locale,
		key,
		params: {
			...(nonNullish(handle) && { handle }),
			...(nonNullish(side) && { side: sideLabel({ side, locale }) }),
			...(nonNullish(pct) && { pct })
		}
	});
};

/** The text a challenge link travels with: named only with the challenger's consent. */
export const challengeShareText = ({
	view,
	locale
}: {
	view: ChallengeView;
	locale: AppLocale;
}): string => {
	const handle = view.challenger?.handle;

	return nonNullish(handle)
		? t({ locale, key: 'challenge.share.text_named', params: { handle } })
		: t({ locale, key: 'challenge.share.text_anonymous' });
};

/**
 * Whether the viewer can challenge a friend on a market: a binary market open for predictions on
 * which they hold a live position. The server checks the same against the engine on creation;
 * this only decides whether the action is offered.
 */
export const canChallengeMarket = ({
	market,
	positions,
	nowMs
}: {
	market: Market;
	positions: Position[];
	nowMs: number;
}): boolean =>
	market.payoffType === 'Binary' &&
	market.status === 'Open' &&
	Number(market.expiryDate) > nowMs &&
	positions.some(
		({ marketId, outcomeId, netQty }) =>
			marketId === market.id && (outcomeId === 'YES' || outcomeId === 'NO') && netQty !== ZERO
	);

/** The inbox id of one answer. A person answers a link once, so the link and the answer's time
 * name it, and a later handle change does not turn it into a new card. */
const answerCardId = ({ challengeId, answeredAtMs }: ChallengeAnswerItem): string =>
	`challenge-answer-${challengeId}-${answeredAtMs}`;

/**
 * One inbox card per answer to the viewer's links, newest first, within the window the inbox keeps
 * social events: the answerer's call, then the viewer's own current one on that link (or none).
 * Deep-links to the challenged market.
 */
export const challengeAnswerCards = ({
	answers,
	locale,
	nowMs
}: {
	answers: ChallengeAnswerItem[];
	locale: AppLocale;
	nowMs: number;
}): InboxNotification[] =>
	answers
		.filter(({ answeredAtMs }) => nowMs - answeredAtMs <= INBOX_RECENT_EVENT_WINDOW_MS)
		.sort((a, b) => b.answeredAtMs - a.answeredAtMs)
		.map((item) => {
			const theirs = {
				handle: item.answerer.handle,
				side: sideLabel({ side: item.side, locale }),
				pct: bpsToPct(item.entryPriceBps)
			};
			const mine = item.myPosition;

			return {
				id: answerCardId(item),
				kind: 'challenge' as const,
				title: t({ locale, key: 'inbox.challenge_answer.title' }),
				body: nonNullish(mine)
					? t({
							locale,
							key: 'inbox.challenge_answer.body',
							params: {
								...theirs,
								mySide: sideLabel({ side: mine.side, locale }),
								myPct: bpsToPct(mine.entryPriceBps)
							}
						})
					: t({ locale, key: 'inbox.challenge_answer.body_no_position', params: theirs }),
				when: formatRelativeAgoFromNs({
					timestampNs: BigInt(item.answeredAtMs) * MILLISECOND_IN_NANOSECONDS,
					locale,
					nowMs
				}),
				unread: true,
				mid: item.seriesId
			};
		});
