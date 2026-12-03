import type { Page } from '@playwright/test';
import {
	E2E_CATALOG_SERIES,
	E2E_LANDING_DECK_SERIES,
	E2E_TRANSLATION_LOCALE,
	type E2eSeries
} from '../backend/e2e/fixtures';
import { LOCALE_EXPLICIT_KEY, LOCALE_STORAGE_KEY } from '../src/lib/constants/locale.constants';
import { enMessages } from '../src/lib/constants/messages/en';
import { itMessages } from '../src/lib/constants/messages/it';
import { TestId } from '../src/lib/constants/test-ids.constants';
import { LandingPage } from './pages/landing.page';
import { expect, test } from './support/fixtures';
import { escapeRegExp } from './support/regexp';

/**
 * The landing's language. Everyone starts in English: the browser's language
 * is not read (`locale.store`). Only a language the person picked, stored
 * with its explicit flag, switches the catalog and the market titles. And no
 * view ever shows a raw catalog key in place of its line.
 */

const [FIRST_CARD] = E2E_LANDING_DECK_SERIES;

// A catalog market with a seeded translation, listed in Markets.
const TRANSLATED =
	E2E_CATALOG_SERIES.find((series) => series.translations?.[E2E_TRANSLATION_LOCALE]) ??
	E2E_CATALOG_SERIES[0];

const translatedTitle = (series: E2eSeries): string =>
	series.translations?.[E2E_TRANSLATION_LOCALE]?.title ?? series.title;

// Browser languages the app has a catalog for: the ones a visitor is most likely to bring.
const BROWSER_LOCALES = ['it-IT', 'pt-BR'];

const CATALOG_KEYS = Object.keys(enMessages);

/** The card in hand, in any language (`LandingPage.deckCard` finds the deck by its English name). */
const deckCard = (page: Page) => page.getByTestId(TestId.LandingDeckCard);

/** Stores `locale` the way the picker does: the locale and its explicit flag. */
const pickLocale = async ({ page, locale }: { page: Page; locale: string }): Promise<void> => {
	await page.addInitScript(
		({ localeKey, explicitKey, value }) => {
			localStorage.setItem(localeKey, JSON.stringify(value));
			localStorage.setItem(explicitKey, 'true');
		},
		{ localeKey: LOCALE_STORAGE_KEY, explicitKey: LOCALE_EXPLICIT_KEY, value: locale }
	);
};

/** Every catalog key the page shows as text or as a label, instead of its line. */
const rawKeysOnPage = async (page: Page): Promise<string[]> => {
	const shown = await page.evaluate(() => {
		const labels = [...document.querySelectorAll('[aria-label], [placeholder], [title], [alt]')]
			.flatMap((el) => ['aria-label', 'placeholder', 'title', 'alt'].map((a) => el.getAttribute(a)))
			.filter((value): value is string => typeof value === 'string');

		return [document.body.innerText, ...labels].join('\n');
	});

	return CATALOG_KEYS.filter((key) => shown.includes(key));
};

/** The button opening a market's row in Markets, in any language: its name starts with the title. */
const rowOpen = ({ page, title }: { page: Page; title: string }) =>
	page.getByRole('button', { name: new RegExp(`^${escapeRegExp(title)} `) }).first();

/**
 * Walks the landing's views (the deck, Markets with `rowTitle`'s detail open,
 * the capsule) and collects every raw key seen on the way.
 */
const sweepForRawKeys = async ({
	page,
	landing,
	claim,
	rowTitle
}: {
	page: Page;
	landing: LandingPage;
	claim: RegExp;
	rowTitle: string;
}): Promise<string[]> => {
	const seen = new Set<string>();

	const collect = async (): Promise<void> => {
		for (const key of await rawKeysOnPage(page)) {
			seen.add(key);
		}
	};

	await page.goto('/');

	await expect(deckCard(page)).toBeVisible();

	await collect();

	await page.goto('/?view=markets');

	await expect(rowOpen({ page, title: rowTitle })).toBeVisible();

	await collect();

	await rowOpen({ page, title: rowTitle }).click();

	await expect(landing.marketsDetail(rowTitle)).toBeVisible();

	await collect();

	await page.goto('/?view=markets');
	await page.getByRole('button', { name: claim }).first().click();

	await expect(page.getByRole('dialog').first()).toBeVisible();

	await collect();

	return [...seen];
};

/** The call to action's long (wide screen) or short (phone) label, in a catalog. */
const claimLabel = (messages: Record<string, string>): RegExp =>
	new RegExp(
		`^(${[messages['landing.nav.claim'], messages['landing.nav.claim_short']].map(escapeRegExp).join('|')})$`
	);

test.describe('landing language', () => {
	let landing: LandingPage;

	test.beforeEach(async ({ page }) => {
		landing = new LandingPage(page);
		await landing.skipCover();
		await landing.skipDeckIntro();
	});

	for (const browserLocale of BROWSER_LOCALES) {
		test.describe(`a browser in ${browserLocale}`, () => {
			test.use({ locale: browserLocale });

			test('still gets the English landing and the English titles', async ({ page }) => {
				await page.goto('/');

				await expect(page.locator('html')).toHaveAttribute('lang', 'en');
				await expect(landing.claimButton).toBeVisible();
				await expect(deckCard(page).getByRole('heading', { level: 2 })).toHaveText(
					FIRST_CARD.title
				);

				await landing.openMarkets();

				await expect(landing.marketsRow(TRANSLATED.title)).toBeVisible();
				await expect(landing.marketsRow(translatedTitle(TRANSLATED))).toHaveCount(0);
			});
		});
	}

	test('a language left by the retired browser detection is dropped', async ({ page }) => {
		// Stored without the explicit flag: what the old detection wrote.
		await page.addInitScript(({ key, value }) => localStorage.setItem(key, JSON.stringify(value)), {
			key: LOCALE_STORAGE_KEY,
			value: E2E_TRANSLATION_LOCALE
		});
		await page.goto('/');

		await expect(page.locator('html')).toHaveAttribute('lang', 'en');
		await expect(landing.claimButton).toBeVisible();
		await expect(deckCard(page).getByRole('heading', { level: 2 })).toHaveText(FIRST_CARD.title);
	});

	test('a picked language switches the catalog and the market titles', async ({ page }) => {
		await pickLocale({ page, locale: E2E_TRANSLATION_LOCALE });
		await page.goto('/');

		await expect(page.locator('html')).toHaveAttribute('lang', E2E_TRANSLATION_LOCALE);
		await expect(page.getByRole('button', { name: claimLabel(itMessages) }).first()).toBeVisible();
		await expect(
			page.getByRole('region', { name: itMessages['landing.deck.region_aria'] })
		).toBeVisible();
		await expect(deckCard(page).getByRole('heading', { level: 2 })).toHaveText(
			translatedTitle(FIRST_CARD)
		);

		await page.goto('/?view=markets');

		await expect(
			page.getByRole('searchbox', { name: itMessages['landing.markets.search.label'] })
		).toBeVisible();
		await expect(rowOpen({ page, title: translatedTitle(TRANSLATED) })).toBeVisible();
	});

	test('no view shows a raw catalog key, in English', async ({ page }) => {
		expect(
			await sweepForRawKeys({
				page,
				landing,
				claim: claimLabel(enMessages),
				rowTitle: TRANSLATED.title
			})
		).toEqual([]);
	});

	test('no view shows a raw catalog key, in a picked language', async ({ page }) => {
		await pickLocale({ page, locale: E2E_TRANSLATION_LOCALE });

		expect(
			await sweepForRawKeys({
				page,
				landing,
				claim: claimLabel(itMessages),
				rowTitle: translatedTitle(TRANSLATED)
			})
		).toEqual([]);
	});
});
