import { isNullish } from '@dfinity/utils';
import { FOUNDERS_EMAIL, INFO_EMAIL } from '../src/lib/constants/contact.constants';
import { LANDING_DATA_ROOM_URL } from '../src/lib/constants/landing-page.constants';
import { enMessages } from '../src/lib/constants/messages/en';
import { LandingPage } from './pages/landing.page';
import { expect, test } from './support/fixtures';

/**
 * The landing footer at the end of Markets and the sheets it opens: "How it
 * works", Contact, Investors, Terms and Privacy. Markets is reached through `/markets`, the
 * signed-out address that always opens it. The footer sits inside the page's
 * main region, so it is no landmark and is found as the element. A sheet sits
 * on the bottom edge of a phone and floats above it on a wide screen; its ×,
 * Escape or a tap on the dimmed page closes it and gives focus back.
 */

/** Where a wide screen's sheet floats above the bottom edge, as the sheet's style sets it. */
const FLOAT_GAP_PX = 24;
const SHEET_MAX_WIDTH_PX = 600;

test.describe('landing footer, signed out', () => {
	let landing: LandingPage;

	test.beforeEach(async ({ page }) => {
		landing = new LandingPage(page);

		await page.goto('/markets');

		await expect(page).toHaveURL(/\/\?view=markets$/);
	});

	test('carries the tagline, the waitlist and the legal paragraph', async () => {
		await expect(landing.footer.getByText(enMessages['landing.footer.tagline'])).toBeVisible();
		await expect(landing.footerButton(enMessages['landing.footer.cta'])).toBeVisible();
		await expect(landing.footer.getByText(enMessages['landing.footer.rights'])).toBeVisible();
	});

	test('"How it works" opens from the footer only, and its × gives focus back', async ({
		page
	}) => {
		const how = page.getByRole('button', { name: enMessages['landing.how.title'] });

		await expect(how).toHaveCount(1);

		await how.click();

		const sheet = landing.sheet(enMessages['landing.how.title']);

		await expect(sheet).toBeVisible();
		await expect(sheet.getByText(enMessages['landing.how.call_title'])).toBeVisible();
		await expect(sheet.getByText(enMessages['landing.how.earn_title'])).toBeVisible();

		await sheet.getByRole('button', { name: enMessages['a11y.close'], exact: true }).click();

		await expect(sheet).toBeHidden();
		await expect(how).toBeFocused();
	});

	test('Investors links the data room and the founders', async ({ page }) => {
		await landing.footerButton(enMessages['landing.footer.investors']).click();

		const sheet = landing.sheet(enMessages['landing.footer.investors']);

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

	test('Contact gives the info address on the app domain', async () => {
		await landing.footerButton(enMessages['landing.footer.contact']).click();

		const sheet = landing.sheet(enMessages['landing.footer.contact']);

		expect(INFO_EMAIL).toBe('info@vici.app');

		await expect(sheet.getByText(INFO_EMAIL)).toBeVisible();
		await expect(
			sheet.getByRole('link', { name: enMessages['landing.info.write'] })
		).toHaveAttribute('href', `mailto:${INFO_EMAIL}`);
	});

	test('Terms sums up the terms and opens the full text', async () => {
		await landing.footerButton(enMessages['footer.terms']).click();

		const sheet = landing.sheet(enMessages['landing.terms.title']);

		await expect(sheet.getByText(enMessages['landing.terms.point_1'])).toBeVisible();
		await expect(
			sheet.getByRole('link', { name: enMessages['landing.terms.doc'] })
		).toHaveAttribute('href', /\/info\/terms$/);
		await expect(sheet.getByText(enMessages['landing.info.fine'])).toBeVisible();
	});

	test('Privacy opens from "How it works" in its place', async () => {
		await landing.footerButton(enMessages['landing.how.title']).click();

		const how = landing.sheet(enMessages['landing.how.title']);

		await how.getByRole('button', { name: enMessages['footer.privacy'] }).click();

		const sheet = landing.sheet(enMessages['landing.privacy.title']);

		await expect(sheet.getByText(enMessages['landing.privacy.point_1'])).toBeVisible();
		await expect(
			sheet.getByRole('link', { name: enMessages['landing.privacy.doc'] })
		).toHaveAttribute('href', /\/info\/privacy$/);
		await expect(how).toBeHidden();
	});

	// Product bug: the sheet focuses itself while it is still inert (`shown`
	// lands in the DOM after `rise()` calls `focus()`), so focus stays on the
	// footer button behind the modal. Enable once the sheet takes focus.
	test.fixme('an open sheet holds the focus', async () => {
		await landing.footerButton(enMessages['landing.footer.contact']).click();

		const sheet = landing.sheet(enMessages['landing.footer.contact']);

		await expect(sheet).toBeVisible();
		await expect(sheet).toBeFocused();
	});

	// Product bug: the sheet's Escape does not stop at the sheet. Markets'
	// own window handler reads the same key and closes Markets, so the page
	// falls back to the deck and the footer is gone. Enable once a sheet's
	// Escape closes only the sheet.
	test.fixme('Escape closes only the sheet and gives focus back to its footer button', async ({
		page
	}) => {
		const contact = landing.footerButton(enMessages['landing.footer.contact']);

		await contact.click();

		const sheet = landing.sheet(enMessages['landing.footer.contact']);

		await expect(sheet).toBeVisible();

		await page.keyboard.press('Escape');

		await expect(sheet).toBeHidden();
		await expect(landing.marketsSearch).toBeVisible();
		await expect(contact).toBeFocused();
	});

	test('a tap on the dimmed page closes a sheet and gives focus back', async ({
		page,
		isMobile
	}) => {
		const terms = landing.footerButton(enMessages['footer.terms']);

		await terms.click();

		const sheet = landing.sheet(enMessages['landing.terms.title']);

		await expect(sheet).toBeVisible();

		// Above the sheet: its tallest leaves the top of the page dimmed.
		const viewport = page.viewportSize();
		const x = (viewport?.width ?? 0) / 2;
		const y = 8;

		await (isMobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));

		await expect(sheet).toBeHidden();
		await expect(terms).toBeFocused();
	});

	test('a sheet sits on the bottom edge of a phone and floats above it on a wide screen', async ({
		page,
		isMobile
	}) => {
		await landing.footerButton(enMessages['landing.how.title']).click();

		const sheet = landing.sheet(enMessages['landing.how.title']);
		const viewport = page.viewportSize();
		const width = viewport?.width ?? 0;
		const height = viewport?.height ?? 0;

		await expect(sheet).toBeVisible();

		// Polled: the sheet rises on a spring.
		await expect
			.poll(async () => {
				const box = await sheet.boundingBox();

				return isNullish(box)
					? undefined
					: {
							bottom: Math.round(box.y + box.height),
							left: Math.round(box.x),
							width: Math.round(box.width)
						};
			})
			.toEqual(
				isMobile
					? { bottom: height, left: 0, width }
					: {
							bottom: height - FLOAT_GAP_PX,
							left: (width - SHEET_MAX_WIDTH_PX) / 2,
							width: SHEET_MAX_WIDTH_PX
						}
			);
	});
});
