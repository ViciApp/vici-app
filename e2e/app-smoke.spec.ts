import {
	E2E_LIVE_SERIES,
	E2E_NO_BOOK_SERIES,
	E2E_OPEN_SERIES,
	E2E_SETTLED_SERIES
} from '../backend/e2e/fixtures';
import { enMessages } from '../src/lib/constants/messages/en';
import { AppPage, uniqueEmail, uniqueHandle } from './pages/app.page';
import { apiUrl, expect, test } from './support/fixtures';

interface AccountBody {
	account: {
		assets: unknown[];
		total_equity_usd: string;
		available_margin_usd: string;
		state: { balances: unknown[] };
	};
}

/**
 * The signed-in app, which only the team reaches for now, in one pass: a new
 * account opens every main page and each one renders its heading and its
 * reads. The suite-wide stack health check fails the test on any engine
 * error, API 5xx or uncaught page error along the way, which is most of what
 * this smoke is for: a failing read once blanked the whole Dash.
 */
test.describe('signed-in app', () => {
	test('a new account opens every main page', async ({ page, backend }) => {
		const app = new AppPage(page);
		const handle = uniqueHandle();

		await app.signUp({ email: uniqueEmail('smoke'), handle, backend });

		await test.step('markets: the list shows every live market', async () => {
			await page.goto('/app');

			await expect(app.heading(enMessages['markets.section.available'])).toBeVisible();
			await expect(app.marketFeed).toBeVisible();

			for (const { title } of E2E_LIVE_SERIES) {
				await expect(app.marketCard.filter({ hasText: title }).first()).toBeVisible();
			}
		});

		await test.step('market detail: a market with no book prices as unknown', async () => {
			const quiet = E2E_NO_BOOK_SERIES;

			await app.marketCard.filter({ hasText: quiet.title }).first().click();

			await expect(page).toHaveURL(new RegExp(`/markets/${quiet.seriesId}$`));
			await expect(app.heading(quiet.title)).toBeVisible();
			await expect(app.appMain.getByText(quiet.description).first()).toBeVisible();

			await app.waitForLoaded();

			// Both sides show the no-liquidity dash, and with no live price and no
			// trade the chart says so.
			await expect(
				app.appMain.getByLabel(enMessages['market.probability.no_liquidity'])
			).toHaveCount(2);
			await expect(app.marketChart.getByText(enMessages['market.chart.no_trades'])).toBeVisible();
		});

		await test.step('settled market: the outcome and its chart', async () => {
			await page.goto(`/markets/${E2E_SETTLED_SERIES.seriesId}`);

			await expect(app.heading(E2E_SETTLED_SERIES.title)).toBeVisible();
			await expect(
				app.appMain.getByText(
					`${enMessages['market.detail.settled.resolved_prefix']} ${E2E_SETTLED_SERIES.settledOutcome}`
				)
			).toBeVisible();

			await app.waitForLoaded();

			// The outcome is the price, so the chart draws its line (and the window
			// buttons) even though the market never traded.
			const ranges = app.marketChart.getByRole('group', {
				name: enMessages['market.chart.ranges']
			});

			await expect(ranges.getByRole('button')).toHaveCount(4);

			for (const key of [
				'market.chart.range.day',
				'market.chart.range.week',
				'market.chart.range.month',
				'market.chart.range.all'
			] as const) {
				await expect(ranges.getByRole('button', { name: enMessages[key] })).toBeVisible();
			}
		});

		await test.step('dash: the empty engine account and the starter picks', async () => {
			// The custodial principal of a new account never deposited, so the
			// engine holds no account for it: the API answers an empty one.
			// Waited for once the old page is gone: armed before the navigation,
			// it can catch the previous page's read, whose body the navigation
			// then throws away. The Dash reads only after it boots, so none is
			// missed.
			await page.goto('/dash', { waitUntil: 'commit' });

			const accountResponse = await page.waitForResponse(
				(response) => response.url() === apiUrl('/api/v1/engine/account?domain=ViciXp')
			);

			expect(accountResponse.status()).toBe(200);
			expect(((await accountResponse.json()) as AccountBody).account).toMatchObject({
				assets: [],
				total_equity_usd: '0',
				available_margin_usd: '0',
				state: { balances: [] }
			});

			// The Dash heading is for assistive tech only, so attached, not visible.
			await expect(app.heading(enMessages['dash.title'])).toBeAttached();

			await app.waitForLoaded();

			// The starter picks are the three most-traded open markets of the
			// engine catalog, read through the API.
			const starters = [...E2E_OPEN_SERIES]
				.sort((a, b) => (b.volume ?? 0) - (a.volume ?? 0))
				.slice(0, 3);

			for (const { title } of starters) {
				await expect(app.appMain.getByText(title)).toBeVisible();
			}
		});

		await test.step('transactions: the history says it is unavailable', async () => {
			await page.goto('/dash/transactions');

			await expect(app.heading(enMessages['transactions.title'])).toBeVisible();

			// The API has no VXP ledger feed, so the history cannot rebuild running
			// balances: the page says so rather than list rows with wrong ones.
			await expect(app.appMain.getByText(enMessages['transactions.unavailable'])).toBeVisible();
			await expect(app.appMain.getByText(enMessages['transactions.empty'])).toHaveCount(0);
		});

		await test.step('profile: the claimed handle', async () => {
			await page.goto('/profile');

			await expect(app.profileHandle).toHaveText(`@${handle}`);
			await expect(app.heading(enMessages['profile.dashboard.achievements'])).toBeVisible();

			await app.waitForLoaded();
		});

		await test.step('notifications', async () => {
			await page.goto('/notifications');

			await expect(app.heading(enMessages['notifications.title'])).toBeVisible();

			await app.waitForLoaded();
		});

		await test.step('settings', async () => {
			await page.goto('/settings');

			await expect(app.heading(enMessages['settings.title'])).toBeVisible();
			await expect(app.signOutButton).toBeVisible();

			await app.waitForLoaded();
		});
	});
});
