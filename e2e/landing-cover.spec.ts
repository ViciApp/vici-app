import { E2E_LANDING_DECK_SERIES } from '../backend/e2e/fixtures';
import { enMessages } from '../src/lib/constants/messages/en';
import { TestId } from '../src/lib/constants/test-ids.constants';
import { marketShareParam } from '../src/lib/utils/market-slug.utils';
import { expect, test } from './support/fixtures';

/**
 * The landing's title cover plays once per browser tab, for a visitor who did
 * not come through a link. A tap skips it; `?intro` plays it again.
 */

const [, SHARED] = E2E_LANDING_DECK_SERIES;
const SHARED_PARAM = marketShareParam({ title: SHARED.title, seriesId: SHARED.seriesId });

test.describe('landing title cover', () => {
	test('plays on a first visit, a tap skips it, and it does not play again in the tab', async ({
		page
	}) => {
		await page.goto('/');

		const cover = page.getByTestId(TestId.LandingCover);

		await expect(cover).toBeVisible();
		await expect(cover).toContainText(enMessages['landing.cover.ask'].replaceAll('\n', ' '));

		await cover.click();

		await expect(cover).toHaveCount(0);
		await expect(page.locator('html')).not.toHaveAttribute('data-landing-cover', /.*/);

		await page.reload();

		await expect(
			page.getByRole('button', { name: enMessages['landing.nav.claim'] }).first()
		).toBeVisible();
		await expect(cover).toHaveCount(0);

		await page.goto('/?intro');

		await expect(cover).toBeVisible();
	});

	test('keeps the top bar inert behind it, and a key skips it without moving focus', async ({
		page
	}) => {
		await page.goto('/');

		const cover = page.getByTestId(TestId.LandingCover);
		const bar = page.locator('.lp-top');

		await expect(cover).toBeVisible();
		await expect(bar).toHaveAttribute('inert', '');

		await page.keyboard.press('Tab');

		await expect(cover).toHaveCount(0);
		expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('BODY');
		await expect(bar).not.toHaveAttribute('inert', /.*/);
	});

	test('lifts by itself', async ({ page }) => {
		await page.goto('/');

		const cover = page.getByTestId(TestId.LandingCover);

		await expect(cover).toBeVisible();
		await expect(cover).toHaveCount(0, { timeout: 10_000 });
	});

	for (const path of [`/?m=${SHARED_PARAM}`, '/?view=markets', '/?claim=1']) {
		test(`does not play for a link (${path})`, async ({ page }) => {
			await page.goto(path);

			await expect(
				page.getByRole('button', { name: enMessages['landing.nav.claim'] }).first()
			).toBeVisible();
			await expect(page.getByTestId(TestId.LandingCover)).toHaveCount(0);
		});
	}
});
