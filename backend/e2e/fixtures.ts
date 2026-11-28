// Deterministic fixture data for the web2 end-to-end suite, shared by the
// backend side (fake engine + seed) and the Playwright specs under
// e2e-web2/. Kept import-free so the Playwright runner can load it without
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

export interface E2eLegacyAccount {
	principal: string;
	email: string;
	nickname: string;
}

/** Imported through the ETL importer as a provisional account; signing in
 * with the matching email must adopt it. */
export const E2E_LEGACY_ADOPT: E2eLegacyAccount = {
	principal: 'fi5vb-dqbae-aqcai-baeaq-caiba-eaqca-ibaea-qcaib-aeaqc-aibae-aqe',
	email: `legacy.adopt@${E2E_EMAIL_DOMAIN}`,
	nickname: 'legacyadopter'
};

/** Imported the same way but only ever used against the `allowNewUsers`
 * gate, which must hold it back with `legacy_account_pending`. A separate
 * account from the adoption one: once an address holds a web2 identity the
 * gate admits it, so sharing one would make the specs order-dependent. */
export const E2E_LEGACY_PENDING: E2eLegacyAccount = {
	principal: 'uduew-qycai-baeaq-caiba-eaqca-ibaea-qcaib-aeaqc-aibae-aqcai-bae',
	email: `legacy.pending@${E2E_EMAIL_DOMAIN}`,
	nickname: 'legacypending'
};

/** The fake engine's series creator and oracle: data only, never called. */
export const E2E_CREATOR_PRINCIPAL =
	'n6e37-rydam-bqgay-dambq-gayda-mbqga-ydamb-qgayd-ambqg-aydam-bqe';

export const E2E_ORACLE_ID = 'VICI_ORACLE_V1';

export const E2E_ENGINE_ID = 'eng_0';

export interface E2eSeries {
	seriesId: string;
	title: string;
	description: string;
	/** Expiry as an ISO date; far future for live markets so the fixture never
	 * ages out, past for the settled one. */
	expiry: string;
	/** Present only on the settled series: the winning outcome. */
	settledOutcome?: 'YES' | 'NO';
}

export const E2E_LIVE_SERIES: E2eSeries[] = [
	{
		seriesId: 'e2e-series-comet',
		title: 'Will the E2E comet be visible from Rome?',
		description: 'Fixture market served by the end-to-end fake engine.',
		expiry: '2099-12-31T21:59:59.000Z'
	},
	{
		seriesId: 'e2e-series-harvest',
		title: 'Will the E2E harvest beat last season?',
		description: 'Fixture market served by the end-to-end fake engine.',
		expiry: '2099-06-30T21:59:59.000Z'
	},
	{
		seriesId: 'e2e-series-relay',
		title: 'Will the E2E relay team set a record?',
		description: 'Fixture market served by the end-to-end fake engine.',
		expiry: '2098-09-15T21:59:59.000Z'
	}
];

export const E2E_SETTLED_SERIES: E2eSeries = {
	seriesId: 'e2e-series-eclipse',
	title: 'Did the E2E eclipse happen on schedule?',
	description: 'Settled fixture market served by the end-to-end fake engine.',
	expiry: '2025-03-01T21:59:59.000Z',
	settledOutcome: 'YES'
};

/**
 * The landing deck's curated markets (`LANDING_DECK_SERIES` in the app), live
 * here so a spec that opens the landing reads real series instead of three
 * engine 404s. Hex ids, unlike the series above, so a `/m/{slug~id8}` share
 * link resolves to them. `e2e-web2/landing-deck-fixtures.spec.ts` fails when the
 * deck changes and these do not.
 */
export const E2E_LANDING_DECK_SERIES: E2eSeries[] = [
	{
		seriesId: 'fbf8a877ad82426660f382415be1adb68c502f492fc20a2d9f1144a76e754ec8',
		title: 'Will the E2E deck open on its first card?',
		description: 'Landing deck fixture market served by the end-to-end fake engine.',
		expiry: '2099-12-31T21:59:59.000Z'
	},
	{
		seriesId: 'e3f25f5843d422a460bd7ba82501747032a22318bacce84feedfaa00c18de161',
		title: 'Will the E2E deck reach its second card?',
		description: 'Landing deck fixture market served by the end-to-end fake engine.',
		expiry: '2099-12-31T21:59:59.000Z'
	},
	{
		seriesId: 'acf88eb24cddee183bd10473a7dbb15157b072e1a8d348d9c416d7bcf31c9504',
		title: 'Will the E2E deck reach its third card?',
		description: 'Landing deck fixture market served by the end-to-end fake engine.',
		expiry: '2099-12-31T21:59:59.000Z'
	}
];

export const E2E_ALL_SERIES: E2eSeries[] = [
	...E2E_LIVE_SERIES,
	...E2E_LANDING_DECK_SERIES,
	E2E_SETTLED_SERIES
];
