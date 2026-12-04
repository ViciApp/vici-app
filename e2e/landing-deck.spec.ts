import type { Locator } from '@playwright/test';
import { E2E_CATALOG_SERIES, E2E_LANDING_DECK_SERIES } from '../backend/e2e/fixtures';
import { LANDING_DECK_RETRY_MS } from '../src/lib/constants/landing.constants';
import { enMessages } from '../src/lib/constants/messages/en';
import { marketShareParam } from '../src/lib/utils/market-slug.utils';
import { english, LandingPage } from './pages/landing.page';
import { expect, test } from './support/fixtures';

/**
 * The landing deck, signed out: the three curated cards dealt from the fake
 * engine's books, called and passed by button, key and swipe, turned over,
 * kept across a reload, and handed over to Markets once the third is dealt
 * with. Calls place no order: they are kept in the browser for the claim.
 */

const [FIRST, SECOND, THIRD] = E2E_LANDING_DECK_SERIES;
const [CATALOG] = E2E_CATALOG_SERIES;

const LANDING_READ_PATH = /^\/api\/v1\/landing\/?$/;

const isLandingRead = (url: URL): boolean => LANDING_READ_PATH.test(url.pathname);

const shareParam = ({ title, seriesId }: { title: string; seriesId: string }): string =>
	marketShareParam({ title, seriesId });

/**
 * What a 50 VXP call earns on each side, rounded as the card shows it. The
 * fixture book asks one point above the card's price and bids one below, and
 * a call fills at the ask: Yes at `P + 1`, No at `100 - (P - 1)`.
 */
const EARNS: Record<string, { yes: string; no: string }> = {
	[FIRST.seriesId]: { yes: '59', no: '39' },
	[SECOND.seriesId]: { yes: '39', no: '59' },
	[THIRD.seriesId]: { yes: '25', no: '93' }
};

/**
 * A phone on its side, the strip Safari leaves under its bars and above the
 * home indicator (an iPhone 17 is 874 x 402 points before them).
 */
const PHONE_LANDSCAPE = { width: 874, height: 271 };

/**
 * The top and bottom edge of everything a face shows, overflow included: the
 * face's own box spans the whole card, so only what is inside it counts, and
 * a transparent piece (the share button's "Link copied" label) does not.
 */
const extentOf = (face: Locator): Promise<{ top: number; bottom: number }> =>
	face.evaluate((root) => {
		const boxes = [...root.querySelectorAll('*')]
			.filter((element) =>
				element.checkVisibility({ opacityProperty: true, visibilityProperty: true })
			)
			.map((element) => element.getBoundingClientRect())
			.filter(({ width, height }) => width > 1 && height > 1);

		return {
			top: Math.min(...boxes.map(({ top }) => top)),
			bottom: Math.max(...boxes.map(({ bottom }) => bottom))
		};
	});

const boxOf = async (locator: Locator): Promise<{ top: number; bottom: number }> => {
	const box = await locator.boundingBox();

	expect(box).not.toBeNull();

	return { top: box?.y ?? 0, bottom: (box?.y ?? 0) + (box?.height ?? 0) };
};

const yesPercentOf = ({ yesPercent }: { yesPercent?: number }): number => {
	expect(yesPercent).toBeDefined();

	return yesPercent ?? 0;
};

const progress = (current: number): string =>
	english({
		key: 'landing.deck.progress',
		params: { current, total: E2E_LANDING_DECK_SERIES.length }
	});

const calledAt = ({ side, pct }: { side: 'Yes' | 'No'; pct: number }): string =>
	english({ key: 'landing.markets.called.at', params: { side, pct } });

const expectCardInHand = async ({
	landing,
	series,
	position
}: {
	landing: LandingPage;
	series: (typeof E2E_LANDING_DECK_SERIES)[number];
	position: number;
}): Promise<void> => {
	const yes = yesPercentOf(series);

	await expect(landing.deckCard).toHaveAttribute('data-landing-deck-card', series.seriesId);
	await expect(landing.deckCard.getByRole('heading', { level: 2 })).toHaveText(series.title);
	await expect(landing.deck.getByText(progress(position), { exact: true })).toBeVisible();
	await expect(landing.deckCard.getByText(`${yes}%`, { exact: true }).first()).toBeVisible();
	await expect(landing.deckCard.getByText(`${100 - yes}%`, { exact: true }).first()).toBeVisible();

	for (const amount of [EARNS[series.seriesId].yes, EARNS[series.seriesId].no]) {
		await expect(
			landing.deckCard.getByText(english({ key: 'landing.deck.earns', params: { amount } }))
		).toHaveCount(1);
	}
};

test.describe('landing deck', () => {
	let landing: LandingPage;

	test.beforeEach(async ({ page }) => {
		landing = new LandingPage(page);
		await landing.skipCover();
	});

	test('deals the three curated cards in order, priced from their books', async ({ page }) => {
		await page.goto('/');

		for (const [index, series] of E2E_LANDING_DECK_SERIES.entries()) {
			await expectCardInHand({ landing, series, position: index + 1 });

			if (index < E2E_LANDING_DECK_SERIES.length - 1) {
				await landing.deckPass.click();
			}
		}
	});

	test('three calls float the last card into Markets, every called market marked', async ({
		page
	}) => {
		await page.goto('/');

		await landing.deckYes.click();
		await expectCardInHand({ landing, series: SECOND, position: 2 });
		await landing.deckNo.click();
		await expectCardInHand({ landing, series: THIRD, position: 3 });
		await landing.deckYes.click();

		await expect(landing.marketsSearch).toBeVisible();
		await expect(landing.marketsLead(THIRD.title)).toBeVisible();
		await expect(
			page.getByText(
				english({
					key: 'landing.markets.called.with',
					params: { side: 'Yes', amount: 50 }
				}),
				{ exact: true }
			)
		).toBeVisible();
		await expect(
			page.getByText(calledAt({ side: 'Yes', pct: yesPercentOf(FIRST) }), { exact: true })
		).toBeVisible();
		await expect(
			page.getByText(calledAt({ side: 'No', pct: 100 - yesPercentOf(SECOND) }), { exact: true })
		).toBeVisible();
	});

	test('a pass on the last card rises into Markets with no card and no call for it', async ({
		page
	}) => {
		await page.goto('/');

		await landing.deckYes.click();
		await landing.deckPass.click();
		await expectCardInHand({ landing, series: THIRD, position: 3 });
		await landing.deckPass.click();

		await expect(landing.marketsSearch).toBeVisible();
		await expect(landing.marketsLead(THIRD.title)).toHaveCount(0);
		await expect(
			page.getByText(calledAt({ side: 'Yes', pct: yesPercentOf(FIRST) }), { exact: true })
		).toBeVisible();
		await expect(page.getByText(/^You called /)).toHaveCount(1);
	});

	test('a call is kept across a reload and named by the claim capsule', async ({ page }) => {
		await page.goto('/');

		await landing.deckYes.click();
		await landing.deckNo.click();
		await expectCardInHand({ landing, series: THIRD, position: 3 });

		await page.reload();

		// The deck deals again from the top; the calls are the browser's.
		await expectCardInHand({ landing, series: FIRST, position: 1 });

		await page.goto(`/?m=${shareParam(SECOND)}&claim=1`);

		await expect(landing.capsule).toBeVisible();
		await expect(landing.capsule).toContainText(
			english({
				key: 'landing.page.ack_no',
				params: { pct: 100 - yesPercentOf(SECOND) }
			})
		);
	});

	test('the card turns over to its rule and back', async ({ page, isMobile }) => {
		await page.goto('/');
		await expectCardInHand({ landing, series: FIRST, position: 1 });

		await (isMobile ? landing.deckCard.tap() : landing.deckCard.click());

		await expect(landing.deckFlipBack).toBeVisible();
		await expect(landing.deckShowRule).toHaveCount(0);
		await expect(
			landing.deckCard.getByText(enMessages['landing.deck.back.crowd_says'], { exact: true })
		).toBeVisible();

		await landing.pressFlipBack({ touch: isMobile });

		await expect(landing.deckShowRule).toHaveCount(1);
		await expect(landing.deckFlipBack).toHaveCount(0);
		await expect(landing.deck.getByText(progress(1), { exact: true })).toBeVisible();
	});

	test('a phone on its side keeps both faces between the top bar and the call bar', async ({
		page,
		isMobile
	}) => {
		await page.setViewportSize(PHONE_LANDSCAPE);
		await page.goto('/');
		await expectCardInHand({ landing, series: FIRST, position: 1 });

		const { bottom: topBar } = await boxOf(landing.claimButton);
		const { top: callBar } = await boxOf(landing.deckNo);

		// Polled: each face rises into place as it turns up.
		await expect
			.poll(async () => (await extentOf(landing.deckFront)).top)
			.toBeGreaterThanOrEqual(topBar);
		await expect
			.poll(async () => (await extentOf(landing.deckFront)).bottom)
			.toBeLessThanOrEqual(callBar);

		await (isMobile ? landing.deckCard.tap() : landing.deckCard.click());

		await expect(
			landing.deckCard.getByText(enMessages['landing.deck.back.crowd_says'], { exact: true })
		).toBeVisible();

		await expect
			.poll(async () => (await extentOf(landing.deckBack)).top)
			.toBeGreaterThanOrEqual(topBar);
		await expect
			.poll(async () => (await extentOf(landing.deckBack)).bottom)
			.toBeLessThanOrEqual(callBar);
	});

	test('"Challenge a friend" on a card opens the claim capsule for the challenge', async ({
		page,
		isMobile
	}) => {
		await page.goto('/');
		await expectCardInHand({ landing, series: FIRST, position: 1 });

		await (isMobile ? landing.deckCard.tap() : landing.deckCard.click());
		await landing.deckChallenge.click();

		await expect(landing.capsule).toBeVisible();
		await expect(landing.capsule).toContainText(enMessages['landing.page.challenge_ack']);
	});

	test('a swipe past the threshold calls, a short drag snaps back', async ({ page, isMobile }) => {
		await landing.skipDeckIntro();
		await page.clock.install();
		await page.goto('/');
		await expectCardInHand({ landing, series: FIRST, position: 1 });

		const width = page.viewportSize()?.width ?? 0;

		await landing.dragCard({ dx: 30, touch: isMobile, still: true });

		await expectCardInHand({ landing, series: FIRST, position: 1 });

		await landing.dragCard({ dx: width / 2, touch: isMobile });

		await expectCardInHand({ landing, series: SECOND, position: 2 });

		await landing.dragCard({ dx: -width / 2, touch: isMobile });

		await expectCardInHand({ landing, series: THIRD, position: 3 });

		await landing.viewSwitch('Markets').click();

		await expect(
			page.getByText(calledAt({ side: 'Yes', pct: yesPercentOf(FIRST) }), { exact: true })
		).toBeVisible();
		await expect(
			page.getByText(calledAt({ side: 'No', pct: 100 - yesPercentOf(SECOND) }), { exact: true })
		).toBeVisible();
	});

	test('a swiped card keeps flying from where it is let go, off the screen', async ({
		page,
		isMobile
	}) => {
		await landing.skipDeckIntro();
		await page.goto('/');
		await expectCardInHand({ landing, series: FIRST, position: 1 });

		const width = page.viewportSize()?.width ?? 0;

		await landing.dragCard({ dx: width / 2, touch: isMobile });

		// Watched frame by frame in the page: the thrown card is dropped soon
		// after the release, so it has to clear the screen before then, not
		// stand where the finger lifted and vanish.
		const cleared = await page.evaluate(
			(seriesId) =>
				new Promise<boolean>((resolve) => {
					const watch = (): void => {
						const card = document.querySelector(`[data-landing-deck-card="${seriesId}"]`);

						if (!(card instanceof HTMLElement)) {
							resolve(false);

							return;
						}

						if (card.getBoundingClientRect().left >= window.innerWidth) {
							resolve(true);

							return;
						}

						requestAnimationFrame(watch);
					};

					watch();
				}),
			FIRST.seriesId
		);

		expect(cleared).toBe(true);

		await expectCardInHand({ landing, series: SECOND, position: 2 });
	});

	test('keys call, pass and turn the card over', async ({ page, isMobile }) => {
		test.skip(isMobile, 'The deck shortcuts are keyboard keys: a phone has none.');

		await page.goto('/');
		await expectCardInHand({ landing, series: FIRST, position: 1 });

		await landing.deckShowRule.focus();
		await page.keyboard.press('Enter');

		await expect(landing.deckFlipBack).toBeVisible();

		await page.keyboard.press('ArrowUp');

		await expect(landing.deckShowRule).toHaveCount(1);

		await page.keyboard.press('ArrowUp');

		await expect(landing.deckFlipBack).toBeVisible();

		await page.keyboard.press('ArrowLeft');
		await expectCardInHand({ landing, series: SECOND, position: 2 });
		await page.keyboard.press('p');
		await expectCardInHand({ landing, series: THIRD, position: 3 });
		await page.keyboard.press('ArrowRight');

		await expect(landing.marketsLead(THIRD.title)).toBeVisible();
		await expect(
			page.getByText(calledAt({ side: 'No', pct: 100 - yesPercentOf(FIRST) }), { exact: true })
		).toBeVisible();
		await expect(
			page.getByText(
				english({
					key: 'landing.markets.called.with',
					params: { side: 'Yes', amount: 50 }
				}),
				{ exact: true }
			)
		).toBeVisible();
	});

	test('a share link to a deck market leads the deck with it', async ({ page }) => {
		await page.goto(`/m/${shareParam(SECOND)}`);

		await expectCardInHand({ landing, series: SECOND, position: 1 });

		await landing.deckPass.click();

		await expectCardInHand({ landing, series: FIRST, position: 2 });
	});

	test('a share link to a market off the deck opens Markets led by it', async ({ page }) => {
		await page.goto(`/m/${shareParam(CATALOG)}`);

		await expect(landing.marketsSearch).toBeVisible();
		await expect(landing.marketsLead(CATALOG.title)).toBeVisible();
	});

	test.describe('when the first read fails', () => {
		test.use({ expectedApiFailures: [LANDING_READ_PATH] });

		test('the deck keeps its film and deals once a retry answers', async ({ page }) => {
			await page.clock.install();
			await page.route(
				isLandingRead,
				(route) =>
					route.fulfill({
						status: 503,
						contentType: 'application/json',
						body: JSON.stringify({ error: 'unavailable' })
					}),
				{ times: 1 }
			);

			const failed = page.waitForResponse(
				(response) => isLandingRead(new URL(response.url())) && response.status() === 503
			);

			await page.goto('/');
			await failed;

			await expect(landing.deckFilm).toBeVisible();
			await expect(landing.deckCard).toHaveCount(0);
			await expect(landing.deckYes).toHaveCount(0);
			await expect(landing.marketsSearch).toBeHidden();

			await page.clock.fastForward(LANDING_DECK_RETRY_MS);

			await expectCardInHand({ landing, series: FIRST, position: 1 });
		});
	});
});
