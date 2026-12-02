import type { Browser, Page } from '@playwright/test';
import { E2E_LANDING_DECK_SERIES, E2E_LIVE_SERIES, type E2eSeries } from '../backend/e2e/fixtures';
import { LANDING_DECK_ATTRACT_START_MS } from '../src/lib/constants/landing.constants';
import { enMessages } from '../src/lib/constants/messages/en';
import { PENDING_ONBOARDING_STORAGE_KEY } from '../src/lib/constants/profile.constants';
import { TestId } from '../src/lib/constants/test-ids.constants';
import { marketShareParam } from '../src/lib/utils/market-slug.utils';
import { AppPage, uniqueEmail, uniqueHandle } from './pages/app.page';
import { LandingPage } from './pages/landing.page';
import {
	apiUrl,
	expect,
	test,
	type E2eBackend,
	type E2eTurnstile,
	type MeBody
} from './support/fixtures';
import { escapeRegExp } from './support/regexp';

/**
 * Every link that brings a signed-out visitor in lands on the landing: a
 * market share link (`/m/`) leads the deck with its market, a challenge link
 * (`/c/`) leads it with the challenged market under the line the server
 * reads, an invite or league link opens the claim capsule with the invite
 * kept for it, and every app address sends the visitor to the landing.
 */

const [FIRST_CARD, SHARED] = E2E_LANDING_DECK_SERIES;
const SHARED_PARAM = marketShareParam({ title: SHARED.title, seriesId: SHARED.seriesId });
// Well formed, but naming no market.
const DEAD_PARAM = 'will-it-rain~3fa9c21b';
const REFERRAL_CODE = 'ABCD2345';
const LEAGUE_CODE = 'ABC123';
// The challenged market: a live series, priced, that is no curated card.
const [CHALLENGED] = E2E_LIVE_SERIES;

const stash = async (page: Page): Promise<unknown> =>
	JSON.parse(
		(await page.evaluate((key) => localStorage.getItem(key), PENDING_ONBOARDING_STORAGE_KEY)) ??
			'{}'
	);

const yesPercentOf = ({ yesPercent }: E2eSeries): number => {
	expect(yesPercent).toBeDefined();

	return yesPercent ?? 0;
};

/** The deck's card in hand is `series`, priced from its book. */
const expectCardInHand = async ({
	landing,
	series
}: {
	landing: LandingPage;
	series: E2eSeries;
}): Promise<void> => {
	const yes = yesPercentOf(series);

	await expect(landing.deckCard).toHaveAttribute('data-landing-deck-card', series.seriesId);
	await expect(landing.deckCard.getByRole('heading', { level: 2 })).toHaveText(series.title);
	await expect(landing.deckCard.getByText(`${yes}%`, { exact: true }).first()).toBeVisible();
	await expect(landing.deckCard.getByText(`${100 - yes}%`, { exact: true }).first()).toBeVisible();
};

test.describe('market links, signed out', () => {
	let landing: LandingPage;

	test.beforeEach(({ page }) => {
		landing = new LandingPage(page);
	});

	for (const path of ['/markets', '/app']) {
		test(`${path} opens the landing's Markets view`, async ({ page }) => {
			await page.goto(path);

			await expect(page).toHaveURL(/\/\?view=markets$/);
			await expect(landing.marketsSearch).toBeVisible();
		});
	}

	test('a share link leads the deck with its market and keeps the referral', async ({ page }) => {
		await page.goto(`/m/${SHARED_PARAM}?ref=${REFERRAL_CODE}`);

		await expect(page).toHaveURL(
			new RegExp(`/\\?m=${escapeRegExp(SHARED_PARAM)}&ref=${REFERRAL_CODE}$`)
		);

		await expectCardInHand({ landing, series: SHARED });

		expect(await stash(page)).toMatchObject({ referralCode: REFERRAL_CODE });
	});

	test('a share link naming no market opens Markets', async ({ page }) => {
		await page.goto(`/m/${DEAD_PARAM}`);

		await expect(page).toHaveURL(new RegExp(`/\\?m=${escapeRegExp(DEAD_PARAM)}$`));
		await expect(landing.marketsSearch).toBeVisible();
	});
});

interface Challenger {
	page: Page;
	handle: string;
	/** Issues (or returns) the link for the challenged market, held Yes at its price. */
	link: (params?: { showIdentity?: boolean }) => Promise<string>;
}

/** A signed-up account in its own browser, holding Yes on the challenged market at its price. */
const newChallenger = async ({
	browser,
	backend,
	turnstile
}: {
	browser: Browser;
	backend: E2eBackend;
	turnstile: E2eTurnstile;
}): Promise<Challenger> => {
	const context = await browser.newContext();

	await turnstile.install(context);

	const page = await context.newPage();
	const handle = uniqueHandle();

	await new AppPage(page).signUp({ email: uniqueEmail('maya'), handle, backend });

	const me = (await (await page.request.get(apiUrl('/api/v1/me'))).json()) as MeBody;

	await backend.fill({
		userId: me.user.id,
		seriesId: CHALLENGED.seriesId,
		qty: 10,
		priceCents: yesPercentOf(CHALLENGED)
	});

	return {
		page,
		handle,
		link: async ({ showIdentity = true } = {}) => {
			const res = await page.request.post(apiUrl('/api/v1/challenges/'), {
				data: { seriesId: CHALLENGED.seriesId, showIdentity }
			});

			expect(res.status(), await res.text()).toBe(200);

			const { challenge } = (await res.json()) as { challenge: { id: string } };

			if (!showIdentity) {
				const consent = await page.request.patch(apiUrl(`/api/v1/challenges/${challenge.id}`), {
					data: { showIdentity: false }
				});

				expect(consent.ok()).toBe(true);
			}

			return challenge.id;
		}
	};
};

test.describe('challenge links, signed out', () => {
	let landing: LandingPage;

	test.beforeEach(({ page }) => {
		landing = new LandingPage(page);
	});

	test('the challenged card leads, under the line the server reads whatever the URL adds', async ({
		page,
		browser,
		backend,
		turnstile
	}) => {
		const maya = await newChallenger({ browser, backend, turnstile });
		const id = await maya.link();

		await page.clock.install();
		await page.goto(`/c/${id}?handle=impostor&side=NO&price=99&m=other`);

		await expect(landing.challengeLine).toContainText(
			`@${maya.handle} called Yes at ${yesPercentOf(CHALLENGED)}%. Think they’re wrong?`
		);

		await expectCardInHand({ landing, series: CHALLENGED });

		await expect(page.getByText('impostor')).toHaveCount(0);

		// No introduction: the visitor came for this card.
		await page.clock.fastForward(2 * LANDING_DECK_ATTRACT_START_MS);

		await expect(landing.deckHand).toHaveCount(0);

		await expectCardInHand({ landing, series: CHALLENGED });
	});

	test('without consent the line says "A friend"', async ({
		page,
		browser,
		backend,
		turnstile
	}) => {
		const maya = await newChallenger({ browser, backend, turnstile });
		const id = await maya.link({ showIdentity: false });

		await page.goto(`/c/${id}`);

		await expect(landing.challengeLine).toContainText(
			`A friend called Yes at ${yesPercentOf(CHALLENGED)}%. Think they’re wrong?`
		);

		await expectCardInHand({ landing, series: CHALLENGED });

		await expect(page.getByText(`@${maya.handle}`)).toHaveCount(0);
	});

	test('a revoked or unknown link opens the standard deck', async ({
		page,
		browser,
		backend,
		turnstile
	}) => {
		const maya = await newChallenger({ browser, backend, turnstile });
		const id = await maya.link();

		expect((await maya.page.request.delete(apiUrl(`/api/v1/challenges/${id}`))).ok()).toBe(true);

		for (const path of [`/c/${id}`, '/c/ZZZZZZZZZZZZZZZZ', '/c/not-a-link']) {
			await page.goto(path);

			await landing.waitForLanding();
			await expectCardInHand({ landing, series: FIRST_CARD });

			await expect(landing.challengeLine).toHaveCount(0);
		}
	});
});

test.describe('invite links, signed out', () => {
	for (const route of ['/i', '/join']) {
		test(`${route}/{code} opens the capsule and keeps the invite`, async ({ page }) => {
			await page.goto(`${route}/${REFERRAL_CODE}`);

			await expect(page).toHaveURL(/\/\?claim=1$/);
			await expect(new LandingPage(page).capsule).toBeVisible();
			expect(await stash(page)).toMatchObject({ referralCode: REFERRAL_CODE });
		});
	}

	test('a league link opens the capsule and keeps the league and the referral', async ({
		page
	}) => {
		await page.goto(`/league/${LEAGUE_CODE}?ref=${REFERRAL_CODE}`);

		await expect(page).toHaveURL(/\/\?claim=1$/);
		await expect(new LandingPage(page).capsule).toBeVisible();
		expect(await stash(page)).toMatchObject({
			leagueInvite: LEAGUE_CODE,
			referralCode: REFERRAL_CODE
		});
	});

	test("a market page's call to action opens the capsule on that market", async ({ page }) => {
		await page.goto(`/markets/${FIRST_CARD.seriesId}`);

		await page
			.getByRole('main')
			.getByRole('button', { name: enMessages['landing.nav.claim'] })
			.click();

		const param = marketShareParam({ title: FIRST_CARD.title, seriesId: FIRST_CARD.seriesId });

		await expect(page).toHaveURL(new RegExp(`/\\?m=${escapeRegExp(param)}&claim=1$`));
		await expect(new LandingPage(page).capsule).toBeVisible();
	});
});

test.describe('app addresses, signed out', () => {
	// Sign-in is team-only and there is no Flow without an account: the
	// public sign-in addresses and every app surface land on the landing.
	for (const path of ['/signin', '/signup', '/flow', '/dash', '/admin']) {
		test(`${path} lands on the landing`, async ({ page }) => {
			const landing = new LandingPage(page);

			await landing.skipCover();
			await page.goto(path);

			await expect(page).toHaveURL((url) => url.pathname === '/');

			await landing.waitForLanding();

			await expect(page.getByTestId(TestId.FlowMode)).toHaveCount(0);
		});
	}
});
