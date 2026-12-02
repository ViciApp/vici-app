import { E2E_LANDING_DECK_SERIES } from '../backend/e2e/fixtures';
import { marketShareParam } from '../src/lib/utils/market-slug.utils';
import { AppPage, uniqueEmail, uniqueHandle } from './pages/app.page';
import { expect, test } from './support/fixtures';

/**
 * A signed-in session stays in the app: a markets address or a market link
 * that sends a signed-out visitor to the landing (`landing-links.spec.ts`)
 * opens the app's board or the market page.
 */

// A curated market: the fake engine serves it under a hex id, so a share
// param resolves to it.
const [, SHARED] = E2E_LANDING_DECK_SERIES;
const SHARED_PARAM = marketShareParam({ title: SHARED.title, seriesId: SHARED.seriesId });

test.describe('market links, signed in', () => {
	test.beforeEach(async ({ page, backend }) => {
		await new AppPage(page).signUp({
			email: uniqueEmail('routing'),
			handle: uniqueHandle(),
			backend
		});
	});

	test('/markets opens the app board', async ({ page }) => {
		await page.goto('/markets');

		await expect(page).toHaveURL(/\/app$/);
	});

	test('a share link opens the market page', async ({ page }) => {
		await page.goto(`/m/${SHARED_PARAM}`);

		await expect(page).toHaveURL(new RegExp(`/markets/${SHARED.seriesId}$`));
	});

	test('a /?m= link keeps its market', async ({ page }) => {
		await page.goto(`/?m=${SHARED_PARAM}`);

		await expect(page).toHaveURL(new RegExp(`/markets/${SHARED.seriesId}$`));
	});
});
