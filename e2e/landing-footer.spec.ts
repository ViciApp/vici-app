import { FOUNDERS_EMAIL, INFO_EMAIL } from '../src/lib/constants/contact.constants';
import { LANDING_DATA_ROOM_URL } from '../src/lib/constants/landing-page.constants';
import { enMessages } from '../src/lib/constants/messages/en';
import { expect, test } from './support/fixtures';

/**
 * The landing footer at the end of Markets and the sheets it opens: "How it
 * works", Contact, Investors, Terms and Privacy. Markets is reached through `/markets`, the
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

	test('"How it works" opens from the footer only, and closes', async ({ page }) => {
		const how = page.getByRole('button', { name: enMessages['landing.how.title'] });

		await expect(how).toHaveCount(1);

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
			sheet.getByRole('link', { name: enMessages['landing.info.write'] })
		).toHaveAttribute(
			'href',
			`mailto:${FOUNDERS_EMAIL}?subject=${encodeURIComponent(enMessages['landing.investors.subject'])}`
		);

		await page.keyboard.press('Escape');

		await expect(sheet).toBeHidden();
	});

	test('Contact gives the info address on the app domain', async ({ page }) => {
		await page
			.locator('footer')
			.getByRole('button', { name: enMessages['landing.footer.contact'] })
			.click();

		const sheet = page.getByRole('dialog', { name: enMessages['landing.footer.contact'] });

		expect(INFO_EMAIL).toBe('info@vici.app');

		await expect(sheet.getByText(INFO_EMAIL)).toBeVisible();
		await expect(
			sheet.getByRole('link', { name: enMessages['landing.info.write'] })
		).toHaveAttribute('href', `mailto:${INFO_EMAIL}`);
	});

	test('Terms sums up the terms and opens the full text', async ({ page }) => {
		await page.locator('footer').getByRole('button', { name: enMessages['footer.terms'] }).click();

		const sheet = page.getByRole('dialog', { name: enMessages['landing.terms.title'] });

		await expect(sheet.getByText(enMessages['landing.terms.point_1'])).toBeVisible();
		await expect(
			sheet.getByRole('link', { name: enMessages['landing.terms.doc'] })
		).toHaveAttribute('href', /\/info\/terms$/);
		await expect(sheet.getByText(enMessages['landing.info.fine'])).toBeVisible();
	});

	test('Privacy opens from "How it works" in its place', async ({ page }) => {
		await page
			.locator('footer')
			.getByRole('button', { name: enMessages['landing.how.title'] })
			.click();

		const how = page.getByRole('dialog', { name: enMessages['landing.how.title'] });

		await how.getByRole('button', { name: enMessages['footer.privacy'] }).click();

		const sheet = page.getByRole('dialog', { name: enMessages['landing.privacy.title'] });

		await expect(sheet.getByText(enMessages['landing.privacy.point_1'])).toBeVisible();
		await expect(
			sheet.getByRole('link', { name: enMessages['landing.privacy.doc'] })
		).toHaveAttribute('href', /\/info\/privacy$/);
		await expect(how).toBeHidden();
	});
});
