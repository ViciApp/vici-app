import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { E2E_CATALOG_SERIES } from '../backend/e2e/fixtures';
import { LANDING_LIVE_EVENTS } from '../src/lib/constants/landing-live.constants';
import { enMessages } from '../src/lib/constants/messages/en';
import type { MessageKey } from '../src/lib/utils/i18n.utils';
import { LandingPage } from './pages/landing.page';
import { expect, test } from './support/fixtures';

/**
 * An accessibility smoke over the landing's views: axe on the deck (front
 * and back), Markets, a market's detail, a live room, the capsule and the
 * footer's sheets. Only serious and critical findings fail it; the spec
 * names each rule and the elements that break it. Soft assertions, so one
 * view's findings never hide the next view's.
 */

const BLOCKING_IMPACTS = new Set(['serious', 'critical']);

const [DETAIL] = E2E_CATALOG_SERIES;

const [LIVE_ROOM] = LANDING_LIVE_EVENTS;

// The footer's sheets, by the button that opens each one.
const SHEETS: { name: string; button: MessageKey }[] = [
	{ name: 'How it works', button: 'landing.how.title' },
	{ name: 'Investors', button: 'landing.footer.investors' },
	{ name: 'Contact', button: 'landing.footer.contact' },
	{ name: 'Terms', button: 'footer.terms' },
	{ name: 'Privacy', button: 'footer.privacy' }
];

/**
 * Waits for every finite animation on the page to end: axe reads computed
 * colours, and a sheet still fading in reads as low contrast.
 */
const settle = async (page: Page): Promise<void> => {
	await page.evaluate(async () => {
		await Promise.all(
			document
				.getAnimations()
				.filter((animation) => animation.effect?.getComputedTiming().iterations !== Infinity)
				.map((animation) => animation.finished.catch(() => undefined))
		);
	});
};

/** The serious and critical findings on the page once it settles, one line per rule. */
const blockingFindings = async (page: Page): Promise<string[]> => {
	await settle(page);

	const { violations } = await new AxeBuilder({ page })
		.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
		.analyze();

	return violations
		.filter(({ impact }) => BLOCKING_IMPACTS.has(impact ?? ''))
		.map(
			({ id, impact, help, nodes }) =>
				`${impact} ${id}: ${help} (${nodes.map(({ target }) => target.join(' ')).join(', ')})`
		);
};

test.describe('landing accessibility', () => {
	let landing: LandingPage;

	test.beforeEach(async ({ page }) => {
		landing = new LandingPage(page);
		await landing.skipCover();
		await landing.skipDeckIntro();
	});

	test('the deck, front and back', async ({ page }) => {
		await page.goto('/');

		await expect(landing.deckCard).toBeVisible();
		// A returning visitor's hint fades out on a timer, which no animation
		// wait sees coming: axe would read the fading line as low contrast.
		// So the views are read once it has come and gone.
		await expect(landing.deckHint).toHaveAttribute('aria-hidden', 'false');
		await expect(landing.deckHint).toHaveAttribute('aria-hidden', 'true');

		expect.soft(await blockingFindings(page)).toEqual([]);

		await landing.deckShowRule.focus();
		await page.keyboard.press('Enter');

		await expect(landing.deckFlipBack).toBeVisible();

		expect.soft(await blockingFindings(page)).toEqual([]);
	});

	test('Markets and a market detail', async ({ page }) => {
		await landing.openMarkets();

		await expect(landing.marketsRow(DETAIL.title)).toBeVisible();

		expect.soft(await blockingFindings(page)).toEqual([]);

		await landing.marketsRowOpen(DETAIL.title).click();

		await expect(landing.marketsDetail(DETAIL.title)).toBeInViewport({ ratio: 1 });

		expect.soft(await blockingFindings(page)).toEqual([]);
	});

	test('a live room', async ({ page }) => {
		await landing.openMarkets();
		await landing.liveEvent({ scope: landing.liveRail, config: LIVE_ROOM }).click();

		await expect(landing.liveRoom(LIVE_ROOM).root).toBeVisible();

		expect.soft(await blockingFindings(page)).toEqual([]);
	});

	test('the capsule', async ({ page }) => {
		await landing.openMarkets();
		await landing.claimButton.click();

		await expect(landing.capsule).toBeVisible();

		expect.soft(await blockingFindings(page)).toEqual([]);
	});

	for (const { name, button } of SHEETS) {
		test(`the ${name} sheet`, async ({ page }) => {
			await landing.openMarkets();
			await landing.footerButton(enMessages[button]).click();

			await expect(landing.sheet(name)).toBeVisible();

			expect.soft(await blockingFindings(page)).toEqual([]);
		});
	}
});
