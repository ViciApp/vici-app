import type { Locator, Page } from '@playwright/test';
import { E2E_LANDING_DECK_SERIES } from '../backend/e2e/fixtures';
import {
	LANDING_COVER_END_AT_MS,
	LANDING_COVER_REDUCED_FADE_AT_MS,
	LANDING_COVER_SETTLE_MS,
	LANDING_COVER_SKIP_FADE_MS,
	LANDING_COVER_THROUGH_AT_MS
} from '../src/lib/constants/landing-page.constants';
import { enMessages } from '../src/lib/constants/messages/en';
import { marketShareParam } from '../src/lib/utils/market-slug.utils';
import { LandingPage } from './pages/landing.page';
import { expect, test } from './support/fixtures';

/**
 * The landing's title cover plays once per browser tab, for a visitor who did
 * not come through a link. It holds on its call until the deck has its first
 * card up, then passes into that card (or fades, with reduced motion). A tap,
 * a click or a key skips it; `?intro` plays it again.
 *
 * Every test opens the page with its clock paused, so the cover's timeline
 * moves only when the test moves it (`page.clock`): a slow machine cannot
 * lift the cover before an assertion, nor hold it past one. The deck's read
 * is held with `page.route`.
 */

const [FIRST, SECOND] = E2E_LANDING_DECK_SERIES;
const SHARED_PARAM = marketShareParam({ title: SECOND.title, seriesId: SECOND.seriesId });
const DECK_SERIES_IDS = new Set(E2E_LANDING_DECK_SERIES.map(({ seriesId }) => seriesId));

const COVER_ASK = enMessages['landing.cover.ask'].replaceAll('\n', ' ');

/** The pass into the card, then the cover gone. */
const PASS_PHASES = ['cover', 'reveal', 'end'];
/** A skip or the reduced-motion fade: no pass. */
const FADE_PHASES = ['cover', 'end'];

/** A skip's fade and the settle after it. */
const SKIP_MS = LANDING_COVER_SKIP_FADE_MS + LANDING_COVER_SETTLE_MS;

/** The deck deals within a few ticks of its read; it is given them in steps this long. */
const DEAL_STEP_MS = 50;

const isLandingRead = (url: URL): boolean => /^\/api\/v1\/landing\/?$/.test(url.pathname);

const landingAnswered = (page: Page) =>
	page.waitForResponse((response) => isLandingRead(new URL(response.url())) && response.ok());

/** Ahead of the install time far enough that the running clock has not reached
 * it yet, on a loaded machine too; no page timer exists before the navigation. */
const PAUSE_AHEAD_MS = 10_000;

/** Opens `path` with the page's clock paused from its first frame. */
const openPaused = async ({ page, path }: { page: Page; path: string }): Promise<void> => {
	const now = Date.now();

	await page.clock.install({ time: now });
	await page.clock.pauseAt(now + PAUSE_AHEAD_MS);
	await page.goto(path);
};

/** Holds the landing's read until the returned release is called. */
const holdLandingRead = async (page: Page): Promise<() => void> => {
	let release = (): void => {};

	const released = new Promise<void>((resolve) => (release = resolve));

	await page.route(isLandingRead, async (route) => {
		await released;
		await route.continue();
	});

	return release;
};

/**
 * Advances the paused clock in short steps until `card` is dealt, short of
 * the cover's pass: the deck needs a few ticks after its read to deal.
 */
const stepUntilDealt = async ({ page, card }: { page: Page; card: Locator }): Promise<void> => {
	for (let ms = 0; ; ms += DEAL_STEP_MS) {
		const dealt = await card.waitFor({ state: 'attached', timeout: 250 }).then(
			() => true,
			() => false
		);

		if (dealt) {
			return;
		}

		expect(ms, 'the deck deals before the cover passes').toBeLessThan(
			LANDING_COVER_THROUGH_AT_MS - DEAL_STEP_MS
		);

		await page.clock.runFor(DEAL_STEP_MS);
	}
};

test.describe('landing title cover', () => {
	test('plays on a first visit, keeps the top bar inert, and a tap or a click skips it', async ({
		page,
		isMobile
	}) => {
		const landing = new LandingPage(page);

		await landing.recordCoverPhases();
		await openPaused({ page, path: '/' });

		await expect(landing.cover).toBeVisible();
		await expect(landing.cover).toContainText(COVER_ASK);
		await expect(landing.topBar).toHaveAttribute('inert', '');

		if (isMobile) {
			await landing.cover.tap();
		} else {
			await landing.cover.click();
		}

		await page.clock.runFor(SKIP_MS);

		await expect(landing.cover).toHaveCount(0);
		await expect(page.locator('html')).not.toHaveAttribute('data-landing-cover', /.*/);
		await expect(landing.topBar).not.toHaveAttribute('inert', /.*/);
		expect(await landing.coverPhases()).toEqual(FADE_PHASES);
	});

	test('a key skips it and goes no further: focus stays put and the deck takes no call', async ({
		page,
		isMobile
	}) => {
		test.skip(isMobile, 'a phone skips with a tap; the keys are the desktop way');

		const landing = new LandingPage(page);
		const answered = landingAnswered(page);

		await openPaused({ page, path: '/' });
		await answered;

		await expect(landing.cover).toBeVisible();

		await stepUntilDealt({ page, card: landing.deckCard(FIRST.seriesId) });

		// The deck's Yes shortcut, with the deck dealt under the cover.
		await page.keyboard.press('ArrowRight');
		await page.clock.runFor(SKIP_MS);

		await expect(landing.cover).toHaveCount(0);

		await page.clock.resume();

		await expect(landing.deckCard(FIRST.seriesId)).toBeVisible();
		await expect(landing.deckCard(FIRST.seriesId)).not.toHaveAttribute('inert', /.*/);
		await expect(landing.deckCard(SECOND.seriesId)).toHaveAttribute('inert', '');
		expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('BODY');

		// A key that would move focus, on the cover played again.
		await page.clock.pauseAt((await page.evaluate(() => Date.now())) + PAUSE_AHEAD_MS);
		await page.goto('/?intro');

		await expect(landing.cover).toBeVisible();

		await page.keyboard.press('Tab');
		await page.clock.runFor(SKIP_MS);

		await expect(landing.cover).toHaveCount(0);
		expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('BODY');
		await expect(landing.topBar).not.toHaveAttribute('inert', /.*/);
	});

	test('plays once per tab, and ?intro plays it again', async ({ page }) => {
		const landing = new LandingPage(page);

		await openPaused({ page, path: '/' });

		await expect(landing.cover).toBeVisible();

		await page.reload();

		await landing.waitForLanding();

		await expect(landing.cover).toHaveCount(0);

		await page.goto('/?intro');

		await expect(landing.cover).toBeVisible();
	});

	for (const path of [
		`/?m=${SHARED_PARAM}`,
		'/?view=markets',
		'/?claim=1',
		// A challenge link the server cannot read still opens the landing as a link.
		'/c/ZZZZZZZZZZZZZZZZ'
	]) {
		test(`does not play for a link (${path})`, async ({ page }) => {
			const landing = new LandingPage(page);

			// Paused, a cover that played would still be up when the bar is.
			await openPaused({ page, path });

			await landing.waitForLanding();

			await expect(landing.cover).toHaveCount(0);
		});
	}

	test('lifts by itself into the first card', async ({ page }) => {
		const landing = new LandingPage(page);

		const answered = landingAnswered(page);

		await landing.recordCoverPhases();
		await openPaused({ page, path: '/' });
		await answered;

		await expect(landing.cover).toBeVisible();

		await stepUntilDealt({ page, card: landing.deckCard(FIRST.seriesId) });

		await page.clock.runFor(LANDING_COVER_END_AT_MS);
		await page.clock.resume();

		await expect(landing.cover).toHaveCount(0);
		await expect(landing.deckCard(FIRST.seriesId)).toBeVisible();
		await expect(landing.deckCard(FIRST.seriesId)).not.toHaveAttribute('inert', /.*/);
		expect(await landing.coverPhases()).toEqual(PASS_PHASES);
	});

	test('holds on its call while the deck loads, and passes into the first card once it answers', async ({
		page
	}) => {
		const landing = new LandingPage(page);

		await landing.recordCoverPhases();

		const release = await holdLandingRead(page);

		await openPaused({ page, path: '/' });

		await expect(landing.cover).toBeVisible();

		// Well past the whole pass: with no card up, the cover is still on its call.
		await page.clock.runFor(LANDING_COVER_END_AT_MS + LANDING_COVER_SETTLE_MS);

		await expect(landing.cover).toBeVisible();
		await expect(landing.cover).toContainText(COVER_ASK);
		await expect(page.locator('html')).toHaveAttribute('data-landing-cover', 'cover');
		await expect(landing.topBar).toHaveAttribute('inert', '');
		await expect(landing.deckCard(FIRST.seriesId)).toHaveCount(0);

		release();
		await page.clock.resume();

		await expect(landing.cover).toHaveCount(0);
		await expect(landing.deckCard(FIRST.seriesId)).toBeVisible();
		await expect(landing.deckCard(FIRST.seriesId)).not.toHaveAttribute('inert', /.*/);
		await expect(landing.topBar).not.toHaveAttribute('inert', /.*/);
		expect(await landing.coverPhases()).toEqual(PASS_PHASES);
	});

	test('lifts into Markets when the deck answers with no card', async ({ page }) => {
		const landing = new LandingPage(page);

		// The deck's markets come back with no book: no card can be priced,
		// while every other market still is.
		await page.route(isLandingRead, async (route) => {
			const response = await route.fetch();
			const body = (await response.json()) as { books: Record<string, unknown> };
			const books = Object.fromEntries(
				Object.entries(body.books).filter(([seriesId]) => !DECK_SERIES_IDS.has(seriesId))
			);

			expect(Object.keys(books).length).toBe(Object.keys(body.books).length - DECK_SERIES_IDS.size);

			await route.fulfill({ response, json: { ...body, books } });
		});

		const answered = landingAnswered(page);

		await openPaused({ page, path: '/' });
		await answered;

		await expect(landing.cover).toBeVisible();

		await page.clock.runFor(LANDING_COVER_END_AT_MS);
		await page.clock.resume();

		await expect(landing.cover).toHaveCount(0);
		await expect(landing.marketsSearch).toBeVisible();
		await expect(landing.deckCard(FIRST.seriesId)).toHaveCount(0);
	});

	test.describe('with reduced motion', () => {
		test('fades instead of the pass, and still lifts into the first card', async ({ page }) => {
			const landing = new LandingPage(page);

			const answered = landingAnswered(page);

			await page.emulateMedia({ reducedMotion: 'reduce' });
			await landing.recordCoverPhases();
			await openPaused({ page, path: '/' });
			await answered;

			await expect(landing.cover).toBeVisible();

			await stepUntilDealt({ page, card: landing.deckCard(FIRST.seriesId) });

			await page.clock.runFor(LANDING_COVER_REDUCED_FADE_AT_MS);
			await page.clock.resume();

			await expect(landing.cover).toHaveCount(0);
			await expect(landing.deckCard(FIRST.seriesId)).toBeVisible();
			expect(await landing.coverPhases()).toEqual(FADE_PHASES);
		});
	});
});
