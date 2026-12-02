import { enMessages } from '../src/lib/constants/messages/en';
import { AppPage, uniqueEmail } from './pages/app.page';
import { apiUrl, expect, test } from './support/fixtures';

/**
 * The suite's own seams, proven once each so a spec can rely on them: the
 * Turnstile outcome a test picks, a provoked API failure declared to stack
 * health, and the API read-cache reset.
 */

const OTP_REQUEST_PATH = /^\/api\/v1\/auth\/otp\/request$/;

const LANDING_READ_PATH = /^\/api\/v1\/landing\/?$/;

const isLandingRead = (url: URL): boolean => LANDING_READ_PATH.test(url.pathname);

test.describe('Turnstile seam', () => {
	test('a refused token shows the bot check message and mails no code', async ({
		page,
		request,
		turnstile
	}) => {
		const app = new AppPage(page);
		const email = uniqueEmail('bot');

		turnstile.set('fail');

		await app.openSignIn();
		await app.requestCode(email);

		await expect(page.getByText(enMessages['signin.otp.bot_check_failed'])).toBeVisible();
		expect((await request.get(apiUrl(`/__e2e/otp/${encodeURIComponent(email)}`))).status()).toBe(
			404
		);
	});

	test.describe('with Cloudflare unreachable', () => {
		test.use({ expectedApiFailures: [OTP_REQUEST_PATH] });

		test('the sign-in screen says the check could not run', async ({ page, turnstile }) => {
			const app = new AppPage(page);

			turnstile.set('unavailable');

			await app.openSignIn();
			await app.requestCode(uniqueEmail('bot'));

			await expect(page.getByText(enMessages['signin.otp.bot_check_unavailable'])).toBeVisible();
		});
	});
});

test.describe('expected API failures', () => {
	test.use({ expectedApiFailures: [LANDING_READ_PATH] });

	test('a landing read answered 503 once is retried and the test stays green', async ({ page }) => {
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

		const recovered = page.waitForResponse(
			(response) => isLandingRead(new URL(response.url())) && response.status() === 200
		);

		await page.goto('/');

		await recovered;
	});
});

test('the cache reset leaves the landing read answering', async ({ backend, request }) => {
	await backend.resetCaches();

	expect((await request.get(apiUrl('/api/v1/landing'))).status()).toBe(200);
});
