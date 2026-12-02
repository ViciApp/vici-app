// Deterministic fixture data for the end-to-end suite, shared by the
// backend side (fake engine + seed) and the Playwright specs under
// e2e/. Kept import-free so the Playwright runner can load it without
// the backend's dependency tree.
//
// Every address uses the reserved `.test` TLD, so nothing here can ever
// reach a real mailbox even if a transport were misconfigured.

export const E2E_EMAIL_DOMAIN = 'vici-e2e.test';

/** Seeded with the admin role; signs in through the real OTP flow to drive
 * the admin settings API (beta gate) from the specs. */
export const E2E_ADMIN_EMAIL = `admin@${E2E_EMAIL_DOMAIN}`;

/** The team allowlist the E2E API boots with (TEAM_SIGNIN_EMAILS): the whole
 * fixture domain, so every per-run address signs in as a team member. */
export const E2E_TEAM_SIGNIN_EMAILS = `@${E2E_EMAIL_DOMAIN}`;

/** A domain outside the team allowlist, for the refusal specs. */
export const E2E_OUTSIDER_EMAIL_DOMAIN = 'outsider.vici-e2e.test';

/** The fake engine's series creator and oracle: data only, never called. */
export const E2E_CREATOR_PRINCIPAL =
	'n6e37-rydam-bqgay-dambq-gayda-mbqga-ydamb-qgayd-ambqg-aydam-bqe';

export const E2E_ORACLE_ID = 'VICI_ORACLE_V1';

export const E2E_ENGINE_ID = 'eng_0';

/** The price path of a series over the last week, in whole Yes percent: from
 * `weekAgoPercent` a week ago it drifts to `dayAgoPercent`, holds there across
 * the 24-hour mark, then moves to the book's price. The 24h move a surface
 * shows is therefore `yesPercent - dayAgoPercent`. */
export interface E2eSeriesHistory {
	weekAgoPercent: number;
	dayAgoPercent: number;
}

export interface E2eSeriesTranslation {
	title: string;
	description: string;
}

export interface E2eSeries {
	seriesId: string;
	title: string;
	description: string;
	/** Expiry as an ISO date; far future for live markets so the fixture never
	 * ages out, past for the settled one. */
	expiry: string;
	/** Release as an ISO date, only on a series not yet open: the registry keeps
	 * it out of the tradeable set until then. */
	startsAt?: string;
	/** Present only on the settled series: the winning outcome. */
	settledOutcome?: 'YES' | 'NO';
	/** `market_metadata` tags as stored: micro ids first (the first is the
	 * primary), free tags after. */
	tags: string[];
	/** Whole Yes percent the fake engine's two-sided book is centred on, so the
	 * market prices at exactly this. No book, and no price, when absent. */
	yesPercent?: number;
	/** Hourly candles over the last week, when present. */
	history?: E2eSeriesHistory;
	/** Traded notional in whole USD (the series' payout unit); the fake engine
	 * serves it in clearing's USD base units. Zero when absent, as the engine
	 * answers. */
	volume?: number;
	/** `market_translations` rows, by registered locale. */
	translations?: Record<string, E2eSeriesTranslation>;
}

const DESCRIPTION = 'Fixture market served by the end-to-end fake engine.';

const DECK_DESCRIPTION = 'Landing deck fixture market served by the end-to-end fake engine.';

const FAR_EXPIRY = '2099-12-31T21:59:59.000Z';

/** The one non-English locale the seeded translations are written in. */
export const E2E_TRANSLATION_LOCALE = 'it';

export const E2E_LIVE_SERIES: E2eSeries[] = [
	{
		seriesId: 'e2e-series-comet',
		title: 'Will the E2E comet be visible from Rome?',
		description: DESCRIPTION,
		expiry: FAR_EXPIRY,
		tags: ['space'],
		yesPercent: 38,
		history: { weekAgoPercent: 30, dayAgoPercent: 35 },
		volume: 4_200,
		translations: {
			[E2E_TRANSLATION_LOCALE]: {
				title: 'La cometa E2E sarà visibile da Roma?',
				description: 'Mercato di prova servito dal finto motore end-to-end.'
			}
		}
	},
	{
		seriesId: 'e2e-series-harvest',
		title: 'Will the E2E harvest beat last season?',
		description: DESCRIPTION,
		expiry: '2099-06-30T21:59:59.000Z',
		tags: ['commodities'],
		yesPercent: 61,
		history: { weekAgoPercent: 70, dayAgoPercent: 68 },
		volume: 2_900
	},
	{
		seriesId: 'e2e-series-relay',
		title: 'Will the E2E relay team set a record?',
		description: DESCRIPTION,
		expiry: '2098-09-15T21:59:59.000Z',
		tags: ['olympics'],
		// Priced, but never traded in the week: no line and no 24h move.
		yesPercent: 52,
		volume: 800
	}
];

export const E2E_SETTLED_SERIES: E2eSeries = {
	seriesId: 'e2e-series-eclipse',
	title: 'Did the E2E eclipse happen on schedule?',
	description: 'Settled fixture market served by the end-to-end fake engine.',
	expiry: '2025-03-01T21:59:59.000Z',
	settledOutcome: 'YES',
	tags: ['science']
};

/**
 * The landing deck's curated markets (`LANDING_DECK_SERIES` in the app), in
 * deck order, priced so the three cards show 45, 55 and 66 percent Yes. Hex
 * ids, unlike the series above, so a `/m/{slug~id8}` share link resolves to
 * them. `e2e/landing-deck-fixtures.spec.ts` fails when the deck changes and
 * these do not.
 */
export const E2E_LANDING_DECK_SERIES: E2eSeries[] = [
	{
		seriesId: 'fbf8a877ad82426660f382415be1adb68c502f492fc20a2d9f1144a76e754ec8',
		title: 'Will the E2E deck open on its first card?',
		description: DECK_DESCRIPTION,
		expiry: FAR_EXPIRY,
		tags: ['video-games'],
		yesPercent: 45,
		history: { weekAgoPercent: 40, dayAgoPercent: 41 },
		volume: 18_000,
		translations: {
			[E2E_TRANSLATION_LOCALE]: {
				title: 'Il mazzo E2E si aprirà sulla prima carta?',
				description:
					'Mercato di prova del mazzo della landing, servito dal finto motore end-to-end.'
			}
		}
	},
	{
		seriesId: 'e3f25f5843d422a460bd7ba82501747032a22318bacce84feedfaa00c18de161',
		title: 'Will the E2E deck reach its second card?',
		description: DECK_DESCRIPTION,
		expiry: FAR_EXPIRY,
		tags: ['bitcoin'],
		yesPercent: 55,
		history: { weekAgoPercent: 62, dayAgoPercent: 60 },
		volume: 25_000
	},
	{
		seriesId: 'acf88eb24cddee183bd10473a7dbb15157b072e1a8d348d9c416d7bcf31c9504',
		title: 'Will the E2E deck reach its third card?',
		description: DECK_DESCRIPTION,
		expiry: FAR_EXPIRY,
		tags: ['la-liga'],
		yesPercent: 66,
		history: { weekAgoPercent: 58, dayAgoPercent: 59 },
		volume: 21_000
	}
];

/**
 * The rest of the open catalog, one or more per macro, so Markets has
 * categories, a lead, rows, movers up and down, a flat market and a
 * multi-category one. Hex ids, so their share links resolve too.
 */
export const E2E_CATALOG_SERIES: E2eSeries[] = [
	{
		seriesId: '46287b61ef638f9b296d164e8fd61e7ee7af82e4029948ed5ec3a5ffaf092881',
		title: 'Will the E2E senate pass the budget this week?',
		description: DESCRIPTION,
		expiry: FAR_EXPIRY,
		tags: ['senate'],
		yesPercent: 72,
		history: { weekAgoPercent: 64, dayAgoPercent: 63 },
		volume: 9_500
	},
	{
		seriesId: 'c875c619a3bec07b33be1595ccb650305fde63d5c6558e618830b1aae143a33b',
		title: 'Will the E2E summit end with a joint statement?',
		description: DESCRIPTION,
		expiry: FAR_EXPIRY,
		tags: ['geopolitics', 'europe'],
		yesPercent: 24,
		history: { weekAgoPercent: 33, dayAgoPercent: 31 },
		volume: 6_100
	},
	{
		seriesId: '5e0d7cdad7966283a2d3422532b7acf5f8eda1fbc68a4cdf620b60b3f42d0916',
		title: 'Will the E2E central bank cut rates in March?',
		description: DESCRIPTION,
		expiry: FAR_EXPIRY,
		tags: ['fed-rates'],
		// Back where it was a day ago: a line, but no move.
		yesPercent: 81,
		history: { weekAgoPercent: 79, dayAgoPercent: 81 },
		volume: 12_000
	},
	{
		seriesId: '72f9c6d52b9ff646405ed6debd33edd3ee2b3edb2f3bc58f0863be23545c0f66',
		title: 'Will the E2E rocket reach orbit on its first try?',
		description: DESCRIPTION,
		expiry: FAR_EXPIRY,
		tags: ['spacex'],
		yesPercent: 33,
		history: { weekAgoPercent: 20, dayAgoPercent: 27 },
		volume: 7_300
	},
	{
		seriesId: '85af9a8c25e450b79e4ef7e1e8f8e0fad23e187e71052a9905cf9a7da10436b1',
		title: 'Will the E2E film win best picture?',
		description: DESCRIPTION,
		expiry: FAR_EXPIRY,
		tags: ['oscars'],
		yesPercent: 47,
		history: { weekAgoPercent: 50, dayAgoPercent: 49 },
		volume: 3_400,
		translations: {
			[E2E_TRANSLATION_LOCALE]: {
				title: 'Il film E2E vincerà il premio per il miglior film?',
				description: 'Mercato di prova servito dal finto motore end-to-end.'
			}
		}
	},
	{
		seriesId: '9de18d2eaa1a61f36ca3a1fa189c12a80c8c51e3ac58a76fddcd9178faa30e62',
		title: 'Will the E2E portrait sell above its estimate?',
		description: DESCRIPTION,
		expiry: FAR_EXPIRY,
		tags: ['auctions'],
		yesPercent: 58,
		history: { weekAgoPercent: 55, dayAgoPercent: 57 },
		volume: 1_200
	},
	{
		seriesId: '47b47ea43a81f3f872415aa4860ee75bc058ccefcdc1cb9f8f334a2bc20568d8',
		title: 'Will the E2E finals go to a fifth map?',
		description: DESCRIPTION,
		expiry: FAR_EXPIRY,
		tags: ['esports'],
		yesPercent: 29,
		history: { weekAgoPercent: 26, dayAgoPercent: 30 },
		volume: 2_100
	},
	{
		// The landing's sponsored example (`LANDING_SPONSORED_SERIES`): the real
		// registry id, so the Sponsored label lands on a served market.
		seriesId: '6de1d0f87116782e3a099690d1a363c29c5bc1a42a2cc8c1a3b1295118079bca',
		title: 'Will the E2E sequel top the opening-weekend box office?',
		description: DESCRIPTION,
		expiry: FAR_EXPIRY,
		tags: ['box-office', 'movies'],
		yesPercent: 64,
		history: { weekAgoPercent: 57, dayAgoPercent: 60 },
		volume: 5_600
	}
];

/** Open and released, but no order rests on it: it prices as unknown (the
 * no-liquidity dash) and never traded. */
export const E2E_NO_BOOK_SERIES: E2eSeries = {
	seriesId: '1613bfb5c6819f645a8cf89f256cfd27a23db5eaf70eec8933bdcec4c4a95dff',
	title: 'Will the E2E quiet market ever trade?',
	description: DESCRIPTION,
	expiry: FAR_EXPIRY,
	tags: ['novelty']
};

/** Registered, but its release is still ahead: no tradeable read lists it. */
export const E2E_UNRELEASED_SERIES: E2eSeries = {
	seriesId: '0d722c6c61d672bb3d728e1c3cbdaf2916cb70f81a76a9c56c8fca0684939509',
	title: 'Will the E2E sealed market open on time?',
	description: DESCRIPTION,
	expiry: FAR_EXPIRY,
	startsAt: '2099-01-01T00:00:00.000Z',
	tags: ['gdp']
};

/** Every series open for calls right now, in registry order. */
export const E2E_OPEN_SERIES: E2eSeries[] = [
	...E2E_LIVE_SERIES,
	...E2E_LANDING_DECK_SERIES,
	...E2E_CATALOG_SERIES,
	E2E_NO_BOOK_SERIES
];

export const E2E_ALL_SERIES: E2eSeries[] = [
	...E2E_OPEN_SERIES,
	E2E_UNRELEASED_SERIES,
	E2E_SETTLED_SERIES
];
