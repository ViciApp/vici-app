import { nonNullish } from '@dfinity/utils';
import { E2E_CATALOG_SERIES, E2E_OPEN_SERIES, type E2eSeries } from '../backend/e2e/fixtures';
import { LANDING_CALLS_STORAGE_KEY } from '../src/lib/constants/landing-page.constants';
import { enMessages } from '../src/lib/constants/messages/en';
import { t } from '../src/lib/utils/i18n.utils';
import { landingSampleFriendsOf } from '../src/lib/utils/landing-sample-friends.utils';
import { LandingPage } from './pages/landing.page';
import { expect, test } from './support/fixtures';

/**
 * A market's detail on the landing: the panel beside the list on a wide
 * screen, the bottom sheet on a phone; its friends line, its chart ranges and
 * its call bar, which opens the capsule (calls open with the waitlist) and
 * keeps no call. The fixture has no trade tape, so no activity line.
 */

const volumeOf = ({ volume }: E2eSeries): number => volume ?? 0;

// The table's panel opens on the most traded market, the lead.
const [LEAD] = [...E2E_OPEN_SERIES].sort((a, b) => volumeOf(b) - volumeOf(a));

// A priced catalog market with a week of history: something to chart.
const PICKED =
	E2E_CATALOG_SERIES.find(
		(series) => series !== LEAD && nonNullish(series.yesPercent) && nonNullish(series.history)
	) ?? E2E_CATALOG_SERIES[0];

// Past this, a drag on the sheet's handle closes it (`LandingMarketsPanel`).
const DRAG_CLOSE_PX = 80;

const chartLabel = (rangeKey: 'week' | 'month' | 'all'): string =>
	t({
		locale: 'en',
		key: 'market.chart.label',
		params: { range: enMessages[`market.chart.range.${rangeKey}`] }
	});

/** Drags the sheet's handle down by `px`, as a finger would. */
const dragHandle = async ({ landing, px }: { landing: LandingPage; px: number }): Promise<void> => {
	const box = await landing.marketsSheetHandle.boundingBox();

	expect(box).not.toBeNull();

	const x = (box?.x ?? 0) + (box?.width ?? 0) / 2;
	const y = (box?.y ?? 0) + (box?.height ?? 0) / 2;
	const { mouse } = landing.page;

	await mouse.move(x, y);
	await mouse.down();
	await mouse.move(x, y + px / 2);
	await mouse.move(x, y + px);
	await mouse.up();
};

const openPicked = async (landing: LandingPage) => {
	await landing.openMarkets();
	await landing.marketsRowOpen(PICKED.title).click();

	const detail = landing.marketsDetail(PICKED.title);

	await expect(detail).toBeVisible();

	return detail;
};

test.describe('landing Markets detail', () => {
	test('a wide screen shows the detail in a panel beside the list', async ({ page, isMobile }) => {
		test.skip(isMobile, 'A phone shows the detail as a bottom sheet: covered below.');

		const landing = new LandingPage(page);

		await landing.openMarkets();

		// The table's panel is always there, on the lead until a market is picked.
		const lead = landing.marketsDetail(LEAD.title);

		await expect(lead).toBeVisible();
		await expect(lead.getByRole('button', { name: enMessages['a11y.close'] })).toHaveCount(0);

		const row = landing.marketsRowOpen(PICKED.title);

		await row.click();

		const picked = landing.marketsDetail(PICKED.title);

		await expect(picked).toBeVisible();
		await expect(lead).toBeHidden();
		await expect(row).toHaveAttribute('aria-current', 'true');

		const [panelBox, rowBox] = await Promise.all([picked.boundingBox(), row.boundingBox()]);

		expect(panelBox?.x ?? 0).toBeGreaterThanOrEqual((rowBox?.x ?? 0) + (rowBox?.width ?? 0));
	});

	test("the front page's panel opens beside the list and closes with its ×", async ({
		page,
		isMobile
	}) => {
		test.skip(isMobile, 'A phone shows the detail as a bottom sheet: covered below.');

		const landing = new LandingPage(page);

		await landing.openMarkets();
		await landing.marketsLayout
			.getByRole('button', { name: enMessages['landing.markets.layout.front'] })
			.click();

		const detail = landing.marketsDetail(PICKED.title);

		await expect(detail).toBeHidden();

		await landing.marketsRowOpen(PICKED.title).click();

		await expect(detail).toBeVisible();
		// Beside the list, not over it: no modal, no scrim.
		await expect(page.getByRole('dialog', { name: PICKED.title })).toHaveCount(0);
		await expect(landing.marketsSheetScrim).toBeHidden();

		await detail.getByRole('button', { name: enMessages['a11y.close'] }).click();

		await expect(detail).toBeHidden();
	});

	test('a phone shows the detail as a sheet, closed by its ×, the scrim or the handle', async ({
		page,
		isMobile
	}) => {
		test.skip(!isMobile, 'A wide screen shows the detail in a panel: covered above.');

		const landing = new LandingPage(page);
		const sheet = await openPicked(landing);

		await expect(page.getByRole('dialog', { name: PICKED.title })).toHaveAttribute(
			'aria-modal',
			'true'
		);

		// A closed sheet stays mounted and slides off the bottom with its market.
		const open = () => expect(sheet).toBeInViewport({ ratio: 1 });
		const closed = () => expect(sheet).not.toBeInViewport();

		await open();
		await sheet.getByRole('button', { name: enMessages['a11y.close'] }).click();
		await closed();

		await landing.marketsRowOpen(PICKED.title).click();
		await open();

		// A tap on the dimmed board above the sheet.
		const sheetBox = await sheet.boundingBox();

		await landing.marketsSheetScrim.click({
			position: { x: 20, y: Math.max(1, (sheetBox?.y ?? 0) - 12) }
		});
		await closed();

		await landing.marketsRowOpen(PICKED.title).click();
		await open();

		// A short drag snaps back; a long one closes.
		await dragHandle({ landing, px: DRAG_CLOSE_PX / 2 });
		await open();

		await dragHandle({ landing, px: DRAG_CLOSE_PX * 2 });
		await closed();
	});

	test('the friends line names the sample friends and the side they took', async ({ page }) => {
		const landing = new LandingPage(page);
		const detail = await openPicked(landing);
		const friends = landingSampleFriendsOf(PICKED.seriesId);
		const side = (PICKED.yesPercent ?? 0) >= 50 ? 'outcome.yes' : 'outcome.no';

		await expect(detail).toContainText(
			t({
				locale: 'en',
				key: 'landing.friends.line',
				params: { handle: friends.handles[0], count: friends.others }
			})
		);
		await expect(detail).toContainText(
			t({ locale: 'en', key: 'landing.friends.called', params: { side: enMessages[side] } })
		);
	});

	test('the chart switches range and redraws', async ({ page }) => {
		const landing = new LandingPage(page);
		const detail = await openPicked(landing);
		const ranges = detail.getByRole('group', { name: enMessages['market.chart.ranges'] });

		for (const range of ['week', 'all', 'month'] as const) {
			const button = ranges.getByRole('button', {
				name: enMessages[`market.chart.range.${range}`]
			});

			await button.click();

			await expect(button).toHaveAttribute('aria-pressed', 'true');
			await expect(detail.getByRole('slider', { name: chartLabel(range) })).toBeVisible();
			await expect(ranges.getByRole('button', { pressed: true })).toHaveCount(1);
		}
	});

	for (const side of ['yes', 'no'] as const) {
		test(`${side === 'yes' ? 'Yes' : 'No'} opens the capsule with the waitlist line and keeps no call`, async ({
			page
		}) => {
			const landing = new LandingPage(page);
			const detail = await openPicked(landing);

			await landing.marketsDetailCall({ detail, side }).click();

			await expect(landing.capsule).toBeVisible();
			await expect(landing.capsule).toContainText(enMessages['landing.markets.waitlist']);
			expect(
				await page.evaluate((key) => localStorage.getItem(key), LANDING_CALLS_STORAGE_KEY)
			).toBeNull();
		});
	}
});
