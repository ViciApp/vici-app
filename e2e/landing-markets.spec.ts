import { isNullish, nonNullish } from '@dfinity/utils';
import {
	E2E_CATALOG_SERIES,
	E2E_NO_BOOK_SERIES,
	E2E_OPEN_SERIES,
	type E2eSeries
} from '../backend/e2e/fixtures';
import {
	LANDING_MARKETS_LAYOUT_STORAGE_KEY,
	LANDING_MOVERS_CANDIDATES
} from '../src/lib/constants/landing-markets.constants';
import { LANDING_CALLS_STORAGE_KEY } from '../src/lib/constants/landing-page.constants';
import { LANDING_SAMPLE_FRIENDS } from '../src/lib/constants/landing-sample-friends.constants';
import { classificationMacros, MACRO_IDS } from '../src/lib/constants/market-taxonomy.constants';
import { enMessages } from '../src/lib/constants/messages/en';
import { t } from '../src/lib/utils/i18n.utils';
import {
	landingCrowdSide,
	landingFriendCall,
	landingFriendSearch
} from '../src/lib/utils/landing-sample-friends.utils';
import { formatPriceMove } from '../src/lib/utils/market-price-move.utils';
import { marketShareParam } from '../src/lib/utils/market-slug.utils';
import { categoryLabel } from '../src/lib/utils/market-tags.utils';
import { LandingPage } from './pages/landing.page';
import { expect, test } from './support/fixtures';
import { escapeRegExp } from './support/regexp';

/**
 * The landing's Markets view on the fake engine's priced catalog: the lead,
 * the movers and the rows, the category bar, the search and the layout, and
 * the links that open it. Every expected value is derived from the fixture.
 */

const volumeOf = ({ volume }: E2eSeries): number => volume ?? 0;

const byVolume = [...E2E_OPEN_SERIES].sort((a, b) => volumeOf(b) - volumeOf(a));

// "Trending" is the most traded open market.
const [LEAD] = byVolume;

// The 24h move, as the fixture's price path draws it.
const moveOf = ({ yesPercent, history }: E2eSeries): number | undefined =>
	isNullish(yesPercent) || isNullish(history) ? undefined : yesPercent - history.dayAgoPercent;

// Movers are read among the most traded markets; the lead is not one of them.
const moverCandidates = byVolume.slice(0, LANDING_MOVERS_CANDIDATES).filter((s) => s !== LEAD);

const [TOP_MOVER] = [...moverCandidates].sort(
	(a, b) => Math.abs(moveOf(b) ?? 0) - Math.abs(moveOf(a) ?? 0)
);

// A market whose price ends the day where it started: never a mover.
const FLAT = moverCandidates.find((series) => moveOf(series) === 0);

const macrosOf = ({ tags }: E2eSeries) => classificationMacros(tags);

const CATEGORIES = MACRO_IDS.filter((macro) =>
	E2E_OPEN_SERIES.some((series) => macrosOf(series).includes(macro))
);

const labelOf = (category: (typeof MACRO_IDS)[number]): string =>
	categoryLabel({ category, locale: 'en' });

// The category with the fewest open markets: its filter visibly narrows the list.
const [NARROW] = [...CATEGORIES].sort(
	(a, b) =>
		E2E_OPEN_SERIES.filter((series) => macrosOf(series).includes(a)).length -
		E2E_OPEN_SERIES.filter((series) => macrosOf(series).includes(b)).length
);
const NARROW_SERIES = E2E_OPEN_SERIES.filter((series) => macrosOf(series).includes(NARROW));

const [SEARCHED] = E2E_CATALOG_SERIES;

// No fixture title or category name contains it.
const NO_MATCH_QUERY = 'zzz no such market';

// A market the deck has no card for: its link opens Markets on its detail.
const LINKED = E2E_CATALOG_SERIES.find((series) => series !== LEAD) ?? SEARCHED;
const LINKED_PARAM = marketShareParam({ title: LINKED.title, seriesId: LINKED.seriesId });

// The open markets a sample friend called, as an "@handle" search lists them.
const calledBy = (handle: string): E2eSeries[] =>
	E2E_OPEN_SERIES.filter(({ seriesId, yesPercent }) =>
		nonNullish(landingFriendCall({ seriesId, handle, yesPercent }))
	);

// The friend with the most calls that still narrows the list.
const [FRIEND] = LANDING_SAMPLE_FRIENDS.filter(
	(handle) => calledBy(handle).length < E2E_OPEN_SERIES.length
).sort((a, b) => calledBy(b).length - calledBy(a).length);
const FRIEND_CALLS = calledBy(FRIEND);

// One letter too many: close enough to read as the friend.
const FRIEND_TYPO = `${FRIEND}z`;

// Far from every sample friend's handle.
const NOBODY = 'zzzzzz';

/** The start of a row's "@handle called Yes · …" line. */
const friendCalled = ({ handle, yesPercent }: { handle: string; yesPercent: number }): string => {
	const mark = '\u0000';
	const [start] = t({
		locale: 'en',
		key: 'landing.friends.friend_called_then',
		params: {
			handle,
			side: enMessages[`outcome.${landingCrowdSide(yesPercent)}`],
			after: mark
		}
	}).split(mark);

	return start;
};

const storedCalls = (landing: LandingPage): Promise<string | null> =>
	landing.page.evaluate((key) => localStorage.getItem(key), LANDING_CALLS_STORAGE_KEY);

test.describe('landing Markets', () => {
	test('the lead is the most traded market, with its price and its calls', async ({
		page,
		isMobile
	}) => {
		const landing = new LandingPage(page);

		await landing.openMarkets();

		const { marketsTrending } = landing;

		await expect(marketsTrending.getByRole('heading', { level: 3 })).toHaveText(LEAD.title);
		await expect(marketsTrending.getByRole('article')).toContainText(`${LEAD.yesPercent}%`);

		// A wide screen opens on the table, whose side panel already shows the
		// lead with its calls: the banner leaves them to it.
		const detail = landing.marketsDetail(LEAD.title);

		for (const side of ['yes', 'no'] as const) {
			const inBanner = marketsTrending.getByRole('button', {
				name: enMessages[`outcome.${side}`],
				exact: true
			});

			if (isMobile) {
				await expect(inBanner).toBeEnabled();
			} else {
				await expect(inBanner).toBeHidden();
				await expect(landing.marketsDetailCall({ detail, side })).toBeEnabled();
			}
		}

		// The lead is not listed again among the rows.
		await expect(landing.marketsRow(LEAD.title)).toHaveCount(0);
	});

	test('every other open market has a row with its price', async ({ page }) => {
		const landing = new LandingPage(page);

		await landing.openMarkets();

		const listed = E2E_OPEN_SERIES.filter((series) => series !== LEAD);

		await expect(landing.marketsRows).toHaveCount(listed.length);

		for (const series of listed.filter(({ yesPercent }) => nonNullish(yesPercent))) {
			await expect(landing.marketsRowOpen(series.title)).toHaveAccessibleName(
				new RegExp(` ${series.yesPercent}%$`)
			);
		}

		// No book: the dash, and nothing to call.
		await expect(landing.marketsRowOpen(E2E_NO_BOOK_SERIES.title)).toHaveAccessibleName(
			new RegExp(` ${escapeRegExp(enMessages['market.probability.no_liquidity'])}$`)
		);

		for (const side of ['yes', 'no'] as const) {
			await expect(
				landing.marketsRowCall({ title: E2E_NO_BOOK_SERIES.title, side })
			).toBeDisabled();
		}
	});

	test('movers show the biggest 24h moves, never a flat market', async ({ page }) => {
		const landing = new LandingPage(page);

		await landing.openMarkets();

		const move = moveOf(TOP_MOVER) ?? 0;

		await expect(landing.marketsMover(TOP_MOVER.title)).toHaveAccessibleName(
			new RegExp(
				` ${TOP_MOVER.yesPercent}%.*${escapeRegExp(formatPriceMove({ move, locale: 'en' }))}$`
			)
		);

		expect(FLAT).toBeDefined();
		await expect(landing.marketsMover(FLAT?.title ?? '')).toHaveCount(0);
	});

	test("a row's call opens the capsule with the waitlist line and keeps no call", async ({
		page
	}) => {
		const landing = new LandingPage(page);

		await landing.openMarkets();
		await landing.marketsRowCall({ title: SEARCHED.title, side: 'no' }).click();

		await expect(landing.capsule).toBeVisible();
		await expect(landing.capsule).toContainText(enMessages['landing.markets.waitlist']);
		expect(await storedCalls(landing)).toBeNull();
	});

	test('the category bar offers the categories that have open markets, and filters', async ({
		page
	}) => {
		const landing = new LandingPage(page);

		await landing.openMarkets();

		await expect(landing.marketsCategoryChips).toHaveText([
			enMessages['market.category.all'],
			...CATEGORIES.map(labelOf)
		]);

		const chip = landing.marketsCategory(labelOf(NARROW));

		await chip.click();

		await expect(chip).toHaveAttribute('aria-pressed', 'true');
		await expect(landing.marketsCategory(enMessages['market.category.all'])).toHaveAttribute(
			'aria-pressed',
			'false'
		);
		// A filtered list has no lead: every match is a row.
		await expect(landing.marketsTrending).toBeHidden();
		await expect(landing.marketsRows).toHaveCount(NARROW_SERIES.length);

		for (const { title } of NARROW_SERIES) {
			await expect(landing.marketsRow(title)).toBeVisible();
		}

		await landing.marketsCategory(enMessages['market.category.all']).click();

		await expect(landing.marketsTrending).toBeVisible();
		await expect(landing.marketsRows).toHaveCount(E2E_OPEN_SERIES.length - 1);
	});

	test('the Live chip shows the live events only, and back', async ({ page }) => {
		const landing = new LandingPage(page);

		await landing.openMarkets();

		const live = landing.marketsLiveChip;

		await live.click();

		await expect(live).toHaveAttribute('aria-pressed', 'true');
		await expect(landing.marketsCategory(enMessages['market.category.all'])).toHaveAttribute(
			'aria-pressed',
			'false'
		);
		await expect(landing.marketsLiveEvents).toBeVisible();
		await expect(landing.marketsTrending).toBeHidden();
		await expect(landing.marketsRows).toHaveCount(0);

		await live.click();

		await expect(landing.marketsLiveEvents).toBeHidden();

		await expect(live).toHaveAttribute('aria-pressed', 'false');
		await expect(landing.marketsTrending).toBeVisible();
		await expect(landing.marketsRows).toHaveCount(E2E_OPEN_SERIES.length - 1);
	});

	test('the category bar fits a wide screen and scrolls sideways on a phone', async ({
		page,
		isMobile
	}) => {
		const landing = new LandingPage(page);

		await landing.openMarkets();

		const last = landing.marketsCategory(labelOf(CATEGORIES[CATEGORIES.length - 1]));

		if (!isMobile) {
			await expect(last).toBeInViewport();

			return;
		}

		await expect(last).not.toBeInViewport();

		// The tap scrolls the bar to the chip first, as a swipe would.
		await last.click();

		await expect(last).toBeInViewport();
		await expect(last).toHaveAttribute('aria-pressed', 'true');
	});

	test('search finds a market by its title', async ({ page }) => {
		const landing = new LandingPage(page);

		await landing.openMarkets();
		await landing.marketsSearch.fill(SEARCHED.title);

		await expect(landing.marketsRows).toHaveCount(1);
		await expect(landing.marketsRow(SEARCHED.title)).toBeVisible();
		await expect(landing.marketsTrending).toBeHidden();
	});

	test('@ offers the sample friends, and @handle lists the calls of that friend', async ({
		page
	}) => {
		expect(landingFriendSearch(FRIEND_TYPO)).toMatchObject({ kind: 'guess', handle: FRIEND });
		expect(landingFriendSearch(NOBODY)).toMatchObject({ kind: 'none' });
		expect(FRIEND_CALLS.length).toBeGreaterThan(0);

		const landing = new LandingPage(page);

		await landing.openMarkets();
		await landing.marketsSearch.fill('@');

		await expect(page.getByText(enMessages['landing.markets.search.friends_note'])).toBeVisible();

		for (const handle of LANDING_SAMPLE_FRIENDS) {
			await expect(page.getByRole('button', { name: `@${handle}`, exact: true })).toBeVisible();
		}

		await page.getByRole('button', { name: `@${FRIEND}`, exact: true }).click();

		await expect(landing.marketsSearch).toHaveValue(`@${FRIEND}`);
		await expect(landing.marketsTrending).toBeHidden();
		await expect(landing.marketsRows).toHaveCount(FRIEND_CALLS.length);

		for (const series of FRIEND_CALLS) {
			await expect(landing.marketsRow(series.title)).toContainText(
				friendCalled({ handle: FRIEND, yesPercent: series.yesPercent ?? 0 })
			);
		}

		// A mistyped handle reads as the closest friend, and says so.
		await landing.marketsSearch.fill(`@${FRIEND_TYPO}`);

		await expect(
			page.getByText(
				t({
					locale: 'en',
					key: 'landing.markets.search.friends_guess',
					params: { typed: FRIEND_TYPO, handle: FRIEND }
				})
			)
		).toBeVisible();
		await expect(landing.marketsRows).toHaveCount(FRIEND_CALLS.length);

		// Nobody close: no market, and a line that says so.
		await landing.marketsSearch.fill(`@${NOBODY}`);

		await expect(page.getByText(enMessages['landing.markets.search.friends_none'])).toBeVisible();
		await expect(landing.marketsRows).toHaveCount(0);
	});

	test('a search with no match says so, and Escape clears it', async ({ page }) => {
		const landing = new LandingPage(page);

		await landing.openMarkets();
		await landing.marketsSearch.fill(NO_MATCH_QUERY);

		await expect(landing.marketsNoMatch).toBeVisible();
		await expect(landing.marketsRows).toHaveCount(0);

		await landing.marketsSearch.press('Escape');

		await expect(landing.marketsSearch).toHaveValue('');
		await expect(landing.marketsNoMatch).toBeHidden();
		await expect(landing.marketsTrending).toBeVisible();
	});

	test('/ opens Create a market, typing nothing in the search', async ({ page }) => {
		const landing = new LandingPage(page);

		await landing.openMarkets();

		await expect(landing.marketsCreate).toHaveCount(0);

		await page.keyboard.press('/');

		await expect(landing.marketsCreate).toBeVisible();
		await expect(landing.marketsSearch).toHaveValue('');
	});

	test('the layout switch is kept across a reload', async ({ page, isMobile }) => {
		test.skip(isMobile, 'A phone has the front page only: there is no switch to keep.');

		const landing = new LandingPage(page);

		await landing.openMarkets();

		const front = landing.marketsLayout.getByRole('button', {
			name: enMessages['landing.markets.layout.front']
		});
		const table = landing.marketsLayout.getByRole('button', {
			name: enMessages['landing.markets.layout.table']
		});

		// A wide screen opens on the table, whose panel always shows a detail.
		await expect(table).toHaveAttribute('aria-pressed', 'true');
		await expect(landing.marketsDetail(LEAD.title)).toBeVisible();

		await front.click();

		await expect(front).toHaveAttribute('aria-pressed', 'true');
		await expect(landing.marketsDetail(LEAD.title)).toBeHidden();

		await page.reload();

		await expect(front).toHaveAttribute('aria-pressed', 'true');
		await expect(table).toHaveAttribute('aria-pressed', 'false');
		expect(
			await page.evaluate((key) => localStorage.getItem(key), LANDING_MARKETS_LAYOUT_STORAGE_KEY)
		).toContain('front');
	});

	test('a phone shows the front page, with no layout switch', async ({ page, isMobile }) => {
		test.skip(!isMobile, 'Wide screens offer the switch: the test above covers it.');

		const landing = new LandingPage(page);

		await landing.openMarkets();

		await expect(landing.marketsLayout).toHaveCount(0);
		// The front page opens no detail until a market is picked.
		await expect(landing.marketsDetail(LEAD.title)).toBeHidden();
	});
});

test.describe('landing Markets links', () => {
	test('?view=markets opens Markets in place of the deck', async ({ page }) => {
		const landing = new LandingPage(page);

		await landing.openMarkets();

		await expect(landing.marketsTrending).toBeVisible();
		await expect(
			page
				.getByRole('group', { name: enMessages['landing.nav.switch'] })
				.getByRole('button', { name: enMessages['landing.nav.cards'] })
		).toBeVisible();
	});

	test("back and forward return to a linked market's detail", async ({ page }) => {
		const landing = new LandingPage(page);
		const linked = landing.marketsDetail(LINKED.title);

		await landing.skipCover();
		await page.goto(`/?m=${LINKED_PARAM}`);

		await expect(linked).toBeVisible();

		await page.goto('/?view=markets');

		await expect(landing.marketsTrending).toBeVisible();
		await expect(linked).toBeHidden();

		await page.goBack();

		await expect(linked).toBeVisible();

		await page.goForward();

		await expect(landing.marketsTrending).toBeVisible();
		await expect(linked).toBeHidden();
	});
});
