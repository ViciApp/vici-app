import { nonNullish } from '@dfinity/utils';
import type { Response } from '@playwright/test';
import { E2E_CATALOG_SERIES, E2E_OPEN_SERIES, type E2eSeries } from '../backend/e2e/fixtures';
import { intervalToWire } from '../src/lib/api-client/engine-wire';
import { LANDING_CALLS_STORAGE_KEY } from '../src/lib/constants/landing-page.constants';
import { enMessages } from '../src/lib/constants/messages/en';
import { formatCompactTokenAmount } from '../src/lib/utils/format.utils';
import { t } from '../src/lib/utils/i18n.utils';
import { landingSampleFriendsOf } from '../src/lib/utils/landing-sample-friends.utils';
import {
	priceHistoryQueryWindow,
	type PriceHistoryPeriod
} from '../src/lib/utils/market-price-history.utils';
import { LandingPage } from './pages/landing.page';
import { expect, test } from './support/fixtures';

/**
 * A market's detail on the landing: the panel beside the list on a wide
 * screen, the bottom sheet on a phone; its friends line, its chart ranges and
 * its activity (volume and predictions) and its call bar, which opens the
 * capsule (calls open with the waitlist) and keeps no call.
 */

const volumeOf = ({ volume }: E2eSeries): number => volume ?? 0;

// The table's panel opens on the most traded market, the lead.
const [LEAD] = [...E2E_OPEN_SERIES].sort((a, b) => volumeOf(b) - volumeOf(a));

// A priced, traded catalog market with a week of history: something to chart.
const PICKED =
	E2E_CATALOG_SERIES.find(
		(series) =>
			series !== LEAD &&
			nonNullish(series.yesPercent) &&
			nonNullish(series.history) &&
			nonNullish(series.volume)
	) ?? E2E_CATALOG_SERIES[0];

// Past this, a drag on the sheet's handle closes it (`LandingMarketsPanel`).
const DRAG_CLOSE_PX = 80;

// Each chart range button, and the history period it reads.
const CHART_RANGES: { key: 'day' | 'week' | 'month' | 'all'; period: PriceHistoryPeriod }[] = [
	{ key: 'month', period: '30d' },
	{ key: 'day', period: '1d' },
	{ key: 'week', period: '7d' },
	{ key: 'all', period: 'all' }
];

/** The price-history read of `period` for the picked market, as the app builds its window. */
const isHistoryRead =
	(period: PriceHistoryPeriod) =>
	(response: Response): boolean => {
		const url = new URL(response.url());
		const { interval, startTimeNs } = priceHistoryQueryWindow(period);

		return (
			url.pathname.endsWith(`/series/${encodeURIComponent(PICKED.seriesId)}/price-history`) &&
			url.searchParams.get('interval') === intervalToWire(interval) &&
			url.searchParams.has('start_ns') === nonNullish(startTimeNs)
		);
	};

const candleCount = async (response: Response): Promise<number> =>
	((await response.json()) as { candles: unknown[] }).candles.length;

const chartLabel = (rangeKey: (typeof CHART_RANGES)[number]['key']): string =>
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

	test('a phone on its side keeps the sheet under the top bar, off the sides, the market first', async ({
		page,
		isMobile
	}) => {
		test.skip(!isMobile, 'Only a phone shows the detail as a sheet.');

		const landing = new LandingPage(page);
		const sheet = await openPicked(landing);

		// As on an iPhone: the page knows a browser bar may cover its bottom.
		// Stamped once the page is up: an init script runs before the parser
		// makes the real <html>, so the mark would never reach it.
		await page.evaluate(() => document.documentElement.setAttribute('data-ios-bottom-bar', ''));
		const portrait = page.viewportSize() ?? { width: 390, height: 844 };
		const yes = landing.marketsDetailCall({ detail: sheet, side: 'yes' });

		/** The room under Yes once the sheet is scrolled to its end. */
		const roomUnderCall = async (): Promise<number> => {
			await sheet.evaluate((element) => element.scrollTo({ top: element.scrollHeight }));

			const [sheetBox, yesBox] = await Promise.all([sheet.boundingBox(), yes.boundingBox()]);

			return (
				(sheetBox?.y ?? 0) + (sheetBox?.height ?? 0) - ((yesBox?.y ?? 0) + (yesBox?.height ?? 0))
			);
		};

		await page.setViewportSize({ width: portrait.height, height: portrait.width });

		await expect(async () => {
			const [sheetBox, claimBox] = await Promise.all([
				sheet.boundingBox(),
				landing.claimButton.boundingBox()
			]);
			const left = sheetBox?.x ?? 0;
			const right = portrait.height - left - (sheetBox?.width ?? 0);

			// Under the top bar, off both sides, centred.
			expect(sheetBox?.y ?? 0).toBeGreaterThanOrEqual((claimBox?.y ?? 0) + (claimBox?.height ?? 0));
			expect(left).toBeGreaterThanOrEqual(16);
			expect(Math.abs(left - right)).toBeLessThanOrEqual(1);
		}).toPass();

		// The question shows before the call bar, which waits at the sheet's end
		// with no room kept for a bottom bar a phone on its side does not have.
		await expect(sheet.getByRole('heading', { name: PICKED.title })).toBeInViewport();
		expect(await roomUnderCall()).toBeLessThan(40);

		// Upright again: the call bar keeps its room above the bottom bar.
		await page.setViewportSize(portrait);

		await expect(sheet).toBeInViewport({ ratio: 1 });
		await expect.poll(roomUnderCall).toBeGreaterThan(60);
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

	test("the chart switches range and redraws on that range's candles", async ({ page }) => {
		const landing = new LandingPage(page);
		const [initial] = CHART_RANGES;
		// The detail opens on its default range, read as it opens.
		const firstRead = page.waitForResponse(isHistoryRead(initial.period));
		const detail = await openPicked(landing);
		const ranges = detail.getByRole('group', { name: enMessages['market.chart.ranges'] });
		const points: Partial<Record<(typeof CHART_RANGES)[number]['key'], number>> = {};

		for (const { key, period } of CHART_RANGES) {
			const button = ranges.getByRole('button', {
				name: enMessages[`market.chart.range.${key}`]
			});
			const read = key === initial.key ? firstRead : page.waitForResponse(isHistoryRead(period));

			if (key !== initial.key) {
				await button.click();
			}

			const candles = await candleCount(await read);
			const slider = detail.getByRole('slider', { name: chartLabel(key) });

			await expect(button).toHaveAttribute('aria-pressed', 'true');
			await expect(ranges.getByRole('button', { pressed: true })).toHaveCount(1);
			await expect(slider).toBeVisible();

			// One point per candle, plus the live price when the last candle is not "now".
			const lastIndex = Number(await slider.getAttribute('aria-valuemax'));

			expect(candles).toBeGreaterThan(0);
			expect([candles - 1, candles]).toContain(lastIndex);

			points[key] = lastIndex;

			// The day's axis starts at "24 hours ago", the others at a date.
			await expect(detail.getByText(enMessages['market.chart.day_ago'])).toHaveCount(
				key === 'day' ? 1 : 0
			);
		}

		// The week reads hourly candles, the month daily ones: a redraw, not a relabel.
		expect(points.week ?? 0).toBeGreaterThan(points.month ?? 0);
		// The day is the last 24 of the week's hourly candles.
		expect(points.day ?? 0).toBeGreaterThan(0);
		expect(points.day ?? 0).toBeLessThan(points.week ?? 0);
	});

	test('the activity line shows the volume and the number of predictions', async ({ page }) => {
		const landing = new LandingPage(page);
		const detail = await openPicked(landing);

		await expect(detail.getByRole('term')).toHaveText([
			enMessages['landing.markets.detail.volume'],
			enMessages['landing.markets.detail.predictions']
		]);
		await expect(detail.getByRole('definition')).toHaveText([
			t({
				locale: 'en',
				key: 'landing.markets.size.value',
				params: {
					amount: formatCompactTokenAmount({
						value: BigInt(volumeOf(PICKED)),
						decimals: 0,
						locale: 'en'
					})
				}
			}),
			/^[1-9][\d,]*$/
		]);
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
