import { FOUNDERS_EMAIL } from '../src/lib/constants/contact.constants';
import { LANDING_DATA_ROOM_URL } from '../src/lib/constants/landing-page.constants';
import { enMessages } from '../src/lib/constants/messages/en';
import { expect, test } from './support/fixtures';

/**
 * The landing footer at the end of Markets and the two sheets it opens:
 * "How it works" and Investors. Markets is reached through `/markets`, the
 * signed-out address that always opens it. The footer sits inside the page's
 * main region, so it is no landmark and is found as the element.
 */

test.describe('landing footer, signed out', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/markets');

		await expect(page).toHaveURL(/\/\?view=markets$/);
	});

	test('carries the tagline, the waitlist and the legal paragraph', async ({ page }) => {
		const footer = page.locator('footer');

		await expect(footer.getByText(enMessages['landing.footer.tagline'])).toBeVisible();
		await expect(
			footer.getByRole('button', { name: enMessages['landing.footer.cta'] })
		).toBeVisible();
		await expect(footer.getByText(enMessages['landing.footer.rights'])).toBeVisible();
	});

	test('"How it works" opens its sheet and closes', async ({ page }) => {
		await page
			.locator('footer')
			.getByRole('button', { name: enMessages['landing.how.title'] })
			.click();

		const sheet = page.getByRole('dialog', { name: enMessages['landing.how.title'] });

		await expect(sheet).toBeVisible();
		await expect(sheet.getByText(enMessages['landing.how.call_title'])).toBeVisible();
		await expect(sheet.getByText(enMessages['landing.how.earn_title'])).toBeVisible();

		await sheet.getByRole('button', { name: enMessages['a11y.close'], exact: true }).click();

		await expect(sheet).toBeHidden();
	});

	test('Investors links the data room and the founders', async ({ page }) => {
		await page
			.locator('footer')
			.getByRole('button', { name: enMessages['landing.footer.investors'] })
			.click();

		const sheet = page.getByRole('dialog', { name: enMessages['landing.footer.investors'] });

		await expect(
			sheet.getByRole('link', { name: enMessages['landing.investors.open'] })
		).toHaveAttribute('href', LANDING_DATA_ROOM_URL);
		await expect(sheet.getByText(FOUNDERS_EMAIL)).toBeVisible();
		await expect(
			sheet.getByRole('link', { name: enMessages['landing.investors.write'] })
		).toHaveAttribute(
			'href',
			`mailto:${FOUNDERS_EMAIL}?subject=${encodeURIComponent(enMessages['landing.investors.subject'])}`
		);

		await page.keyboard.press('Escape');

		await expect(sheet).toBeHidden();
	});
});
