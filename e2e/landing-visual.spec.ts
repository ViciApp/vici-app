import type { Locator, Page } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { E2E_CATALOG_SERIES } from '../backend/e2e/fixtures';
import { LANDING_LIVE_EVENTS } from '../src/lib/constants/landing-live.constants';
import { enMessages } from '../src/lib/constants/messages/en';
import type { MessageKey } from '../src/lib/utils/i18n.utils';
import { LandingPage } from './pages/landing.page';
import { expect, test } from './support/fixtures';
import { escapeRegExp } from './support/regexp';

/**
 * The landing's key frames, compared with baselines taken on the CI runner.
 * A frame that moved never fails a run: E2E takes the new image and the bot
 * commits it onto the pull request, where the change shows in the diff
 * (docs/ai/frontend/testing.md, "Visual frames"). Behaviour belongs in the
 * landing specs; this only shows what a change looks like.
 */

// A fixed page clock: no frame shows a time that moves (a countdown, "starts
// in"), while the app's own timers still run.
const FIXED_TIME = new Date('2026-12-01T12:00:00Z');

const [LIVE_ROOM] = LANDING_LIVE_EVENTS;

// The room's replay steps on the page clock: stopped a little ahead of the
// page's now (`pauseAt` cannot go back) before the room opens, then run this
// far into the replay, past the friends' first calls and the first Moment, so
// the frame shows the same point of the match every run.
const PAUSE_AHEAD_MS = 5_000;
const REPLAY_FRAME_MS = 40_000;

const [DETAIL] = E2E_CATALOG_SERIES;

// The footer's sheets, by the button that opens each one.
const SHEETS: { name: string; button: MessageKey }[] = [
	{ name: 'how', button: 'landing.how.title' },
	{ name: 'investors', button: 'landing.footer.investors' },
	{ name: 'contact', button: 'landing.footer.contact' },
	{ name: 'terms', button: 'footer.terms' },
	{ name: 'privacy', button: 'footer.privacy' }
];

/** Charts are drawn on the server's clock: a frame never compares them. */
const masks = (page: Page): Locator[] => [
	page.getByRole('slider', {
		name: new RegExp(`^${escapeRegExp(enMessages['market.chart.label'].split('{')[0])}`)
	})
];

// Hides footage in every frame (see the stylesheet).
const HIDE_FOOTAGE = fileURLToPath(new URL('./support/hide-footage.css', import.meta.url));

const expectFrame = async ({ page, name }: { page: Page; name: string }): Promise<void> => {
	await expect(page).toHaveScreenshot(`${name}.png`, {
		animations: 'disabled',
		caret: 'hide',
		mask: masks(page),
		stylePath: HIDE_FOOTAGE,
		maxDiffPixelRatio: 0.01
	});
};

test.describe('landing frames', () => {
	let landing: LandingPage;

	test.beforeEach(async ({ page }) => {
		landing = new LandingPage(page);
		await page.clock.install({ time: FIXED_TIME });
		await landing.skipCover();
		await landing.skipDeckIntro();
	});

	test('deck: the first card, front and back', async ({ page }) => {
		await page.goto('/');

		await expect(landing.deckCard).toBeVisible();

		await expectFrame({ page, name: 'deck-front' });

		await landing.deckShowRule.focus();
		await page.keyboard.press('Enter');

		await expect(landing.deckFlipBack).toBeVisible();

		await expectFrame({ page, name: 'deck-back' });
	});

	test('Markets, then a market detail', async ({ page }) => {
		await landing.openMarkets();

		await expect(landing.marketsRow(DETAIL.title)).toBeVisible();

		await expectFrame({ page, name: 'markets' });

		await landing.marketsRowOpen(DETAIL.title).click();

		await expect(landing.marketsDetail(DETAIL.title)).toBeInViewport({ ratio: 1 });

		await expectFrame({ page, name: 'markets-detail' });
	});

	test('a live room', async ({ page }) => {
		await landing.openMarkets();

		const now = await page.evaluate(() => Date.now());

		await page.clock.pauseAt(now + PAUSE_AHEAD_MS);
		await landing.liveEvent({ scope: landing.liveRail, config: LIVE_ROOM }).click();

		await expect(landing.liveRoom(LIVE_ROOM).root).toBeVisible();

		await page.clock.runFor(REPLAY_FRAME_MS);

		await expectFrame({ page, name: 'live-room' });
	});

	test('the capsule', async ({ page }) => {
		await landing.openMarkets();
		await landing.claimButton.click();

		await expect(landing.capsule).toBeVisible();

		await expectFrame({ page, name: 'capsule' });
	});

	for (const { name, button } of SHEETS) {
		test(`the ${name} sheet`, async ({ page }) => {
			await landing.openMarkets();
			await landing.footerButton(enMessages[button]).click();

			await expect(page.getByRole('dialog')).toBeVisible();

			await expectFrame({ page, name: `sheet-${name}` });
		});
	}
});
