import { isNullish, nonNullish } from '@dfinity/utils';
import type { Page } from '@playwright/test';
import { E2E_CATALOG_SERIES } from '../backend/e2e/fixtures';
import {
	LANDING_LIVE_EVENTS,
	LANDING_LIVE_SQUAD,
	LANDING_LIVE_STEP_MS,
	LANDING_LIVE_UPCOMING
} from '../src/lib/constants/landing-live.constants';
import { enMessages } from '../src/lib/constants/messages/en';
import type { LandingLiveEventConfig, LandingLiveSide } from '../src/lib/types/landing-live';
import { landingLiveUpcomingWords } from '../src/lib/utils/landing-live-words.utils';
import { landingLiveEarns, landingLiveSidePrice } from '../src/lib/utils/landing-live.utils';
import { uniqueEmail, uniqueHandle } from './pages/app.page';
import { LandingLiveRoom, LandingPage } from './pages/landing.page';
import { apiUrl, expect, test } from './support/fixtures';
import { enMessage } from './support/messages';
import { escapeRegExp } from './support/regexp';

/**
 * The landing's live rooms: scripted sample replays opened from the Live
 * chip or the "Live now" rail, each a room in the detail container (the side
 * panel on a desktop, the sheet on a phone). The replays run on a timer, so
 * the specs that follow one drive the page clock instead of waiting for it.
 * The footage is asserted as markup and served files, never as playback:
 * headless codecs differ.
 */

const ANY_NUMBER = '\u0000';

/** Matches `text` exactly, with each `ANY_NUMBER` in it standing for a whole number. */
const matching = (text: string): RegExp =>
	new RegExp(`^${escapeRegExp(text).replaceAll(ANY_NUMBER, '\\d+')}$`);

const eventById = (id: string): LandingLiveEventConfig => {
	const config = LANDING_LIVE_EVENTS.find((event) => event.id === id);

	if (isNullish(config)) {
		throw new Error(`No live event ${id}`);
	}

	return config;
};

/** The room with footage, Moments every other round and a clear end. */
const ESPORTS = eventById('esports');

const [FIRST_MOMENT, SECOND_MOMENT] = ESPORTS.moments;

const sideWord = (side: LandingLiveSide): string =>
	enMessages[side === 'yes' ? 'outcome.yes' : 'outcome.no'];

const score = (pair: readonly [number, number]): string => pair.join('–');

const FINAL_SCORE = ESPORTS.script.find((step) => step.kind === 'end')?.score ?? ESPORTS.score;

/** The score once the replay's clock has reached `at`. */
const scoreAt = (at: number): readonly [number, number] =>
	ESPORTS.script.reduce<readonly [number, number]>(
		(current, step) => (step.at <= at && 'score' in step && step.score ? step.score : current),
		ESPORTS.score
	);

/**
 * Opens Markets with the cover skipped and the page clock installed, so a
 * spec can stop time once the board is up.
 */
const openMarkets = async (page: Page): Promise<LandingPage> => {
	const landing = new LandingPage(page);

	await page.clock.install();
	await landing.openMarkets();

	return landing;
};

const PAUSE_AHEAD_MS = 5_000;

/** How long a rendered control gets to show its accessible name. */
const NAME_TIMEOUT_MS = 2_000;

/**
 * Drives a replay by its own clock: stops the page clock, then runs it to the
 * moment of the event a spec wants to see. The replay steps on an interval,
 * so each run ends one step past the target.
 */
class ReplayClock {
	readonly #page: Page;
	readonly #config: LandingLiveEventConfig;
	#played_ms = 0;

	constructor({ page, config }: { page: Page; config: LandingLiveEventConfig }) {
		this.#page = page;
		this.#config = config;
	}

	/** Stops the page clock a little ahead of the page's now: `pauseAt` cannot go
	 * back, and the clock keeps running until the call lands. No room is open
	 * yet, so the jump plays no replay. */
	async stop(): Promise<void> {
		const now = await this.#page.evaluate(() => Date.now());

		await this.#page.clock.pauseAt(now + PAUSE_AHEAD_MS);
	}

	/** Runs the replay until its clock reads at least `at` (minutes or rounds). */
	async runTo(at: number): Promise<void> {
		const { from, to, duration_ms } = this.#config;
		const steps = Math.ceil(((at - from) / (to - from)) * (duration_ms / LANDING_LIVE_STEP_MS));
		const target_ms = (steps + 1) * LANDING_LIVE_STEP_MS;

		await this.#page.clock.runFor(Math.max(0, target_ms - this.#played_ms));
		this.#played_ms = Math.max(this.#played_ms, target_ms);
	}
}

/** Opens a room from its tile and stops time there. */
const enterRoom = async ({
	page,
	landing,
	config
}: {
	page: Page;
	landing: LandingPage;
	config: LandingLiveEventConfig;
}): Promise<{ room: LandingLiveRoom; replay: ReplayClock }> => {
	const replay = new ReplayClock({ page, config });

	await replay.stop();
	await landing.liveEvent({ scope: landing.liveRail, config }).click();

	const room = landing.liveRoom(config);

	await expect(room.root).toBeVisible();

	return { room, replay };
};

test.describe('landing live rooms', () => {
	test('the Live chip and the rail list the live rooms and the next event', async ({ page }) => {
		const landing = await openMarkets(page);

		await expect(landing.marketsLiveChip).toHaveAccessibleName(
			enMessage({ key: 'landing.live.chip', params: { count: LANDING_LIVE_EVENTS.length } })
		);
		await expect(landing.marketsLiveChip).toHaveAttribute('aria-pressed', 'false');

		for (const config of LANDING_LIVE_EVENTS) {
			await expect(landing.liveEvent({ scope: landing.liveRail, config })).toBeVisible();
		}

		const next = landingLiveUpcomingWords({ event: LANDING_LIVE_UPCOMING[0], locale: 'en' });

		await expect(
			landing.liveRail.getByRole('button', { name: new RegExp(escapeRegExp(next.name)) })
		).toBeVisible();

		await landing.marketsLiveChip.click();

		await expect(landing.marketsLiveChip).toHaveAttribute('aria-pressed', 'true');
		await expect(landing.liveRail).toBeHidden();

		for (const config of LANDING_LIVE_EVENTS) {
			await expect(landing.liveEvent({ scope: landing.marketsLiveEvents, config })).toContainText(
				enMessage({ key: 'landing.live.enter' })
			);
		}

		for (const event of LANDING_LIVE_UPCOMING) {
			const { name } = landingLiveUpcomingWords({ event, locale: 'en' });

			await expect(
				landing.marketsLiveEvents.getByRole('button', { name: new RegExp(escapeRegExp(name)) })
			).toContainText(enMessage({ key: 'landing.live.remind' }));
		}

		// A row opens its room, as a tile does.
		const [first] = LANDING_LIVE_EVENTS;

		await landing.liveEvent({ scope: landing.marketsLiveEvents, config: first }).click();

		await expect(landing.liveRoom(first).root).toBeVisible();
	});

	test('"Remind me" on the next event opens the capsule with its line', async ({ page }) => {
		const landing = await openMarkets(page);
		const next = landingLiveUpcomingWords({ event: LANDING_LIVE_UPCOMING[0], locale: 'en' });

		await landing.liveRail
			.getByRole('button', { name: new RegExp(escapeRegExp(next.name)) })
			.click();

		await expect(landing.capsule).toBeVisible();
		await expect(landing.capsule).toContainText(next.remindAck);
	});

	test('a room shows its footage, control bar, question, sides, squad and feed', async ({
		page,
		isMobile
	}) => {
		const landing = await openMarkets(page);
		const { room } = await enterRoom({ page, landing, config: ESPORTS });
		const { footage } = ESPORTS;

		expect(footage).toBeDefined();

		// The footage: a poster and a source per codec, all served. Playback is
		// not asserted: headless codecs differ.
		await expect(room.video).toHaveAttribute('poster', footage?.poster ?? '');

		const sources = await room.video.evaluate((video) =>
			Array.from(video.querySelectorAll('source'), (source) => ({
				src: source.getAttribute('src'),
				type: source.getAttribute('type')
			}))
		);

		expect(sources).toEqual([
			{ src: footage?.webm, type: 'video/webm' },
			{ src: footage?.mp4, type: 'video/mp4' }
		]);

		for (const [path, type] of [
			[footage?.poster, 'image/jpeg'],
			[footage?.webm, 'video/webm'],
			[footage?.mp4, 'video/mp4']
		] as const) {
			const response = await page.request.head(path ?? '');

			expect(response.status(), path).toBe(200);
			expect(response.headers()['content-type'], path).toContain(type);
		}

		// The control bar: live marker, Invite, hide video, expand; the × on a
		// phone's sheet only (the desktop panel closes with Escape or the tile).
		await expect(room.bar).toContainText(enMessage({ key: 'landing.live.live' }));
		await expect(room.bar).toContainText(enMessage({ key: 'landing.live.invite' }));
		await expect(room.videoToggle).toHaveAccessibleName(
			enMessage({ key: 'landing.live.hide_video' })
		);
		await expect(room.expandToggle).toHaveAccessibleName(enMessage({ key: 'landing.live.expand' }));
		await expect(room.close).toHaveCount(isMobile ? 1 : 0);

		// The replay line, the anchor question and the price.
		await expect(room.root).toContainText(enMessage({ key: ESPORTS.kind }));
		await expect(room.root).toContainText(enMessage({ key: 'landing.live.sample_replay' }));
		await expect(room.root.getByText(score(ESPORTS.score), { exact: true })).toBeVisible();
		await expect(room.root).toContainText(
			enMessage({ key: ESPORTS.question.key, params: ESPORTS.question.params })
		);

		// Yes and No, each with what a right call earns at the live price.
		for (const side of ['yes', 'no'] as const) {
			await expect(LandingLiveRoom.side({ scope: room.callBar, side })).toHaveAccessibleName(
				matching(
					`${sideWord(side)} ${enMessage({ key: 'landing.markets.earns', params: { amount: ANY_NUMBER } })}`
				)
			);
		}

		// The squad: the viewer and the three sample friends.
		await expect(room.squad).toContainText(enMessage({ key: 'landing.live.squad.title' }));
		await expect(room.squad.getByRole('listitem')).toHaveCount(LANDING_LIVE_SQUAD.length + 1);

		for (const who of LANDING_LIVE_SQUAD) {
			await expect(room.squad).toContainText(`@${who}`);
		}

		await expect(
			room.root.getByRole('heading', { name: enMessage({ key: 'landing.live.feed.title' }) })
		).toBeVisible();
		await expect(room.root).toContainText(
			enMessage({ key: ESPORTS.startFeed.key, params: ESPORTS.startFeed.params })
		);
	});

	test('Moments open, lock and settle as the replay runs, with a receipt for a right call', async ({
		page
	}) => {
		const landing = await openMarkets(page);
		const { room, replay } = await enterRoom({ page, landing, config: ESPORTS });

		await expect(room.moment).toHaveCount(0);

		// The first Moment opens with its countdown and its own prices.
		await replay.runTo(FIRST_MOMENT.open);

		await expect(room.moment).toContainText(enMessage({ key: 'landing.live.moment' }));
		await expect(room.moment).toContainText(
			enMessage({ key: FIRST_MOMENT.question.key, params: FIRST_MOMENT.question.params })
		);
		await expect(room.moment).toContainText(/Closes in 0:\d\d/);

		for (const side of ['yes', 'no'] as const) {
			const amount = landingLiveEarns(landingLiveSidePrice({ side, yes: FIRST_MOMENT.yesPercent }));

			await expect(LandingLiveRoom.side({ scope: room.moment, side })).toHaveAccessibleName(
				`${sideWord(side)} ${enMessage({ key: 'landing.markets.earns', params: { amount } })}`
			);
		}

		await LandingLiveRoom.side({ scope: room.moment, side: FIRST_MOMENT.result }).click();

		await expect(room.moment).toContainText(
			enMessage({
				key: 'landing.live.you_called',
				params: {
					side: sideWord(FIRST_MOMENT.result),
					pct: landingLiveSidePrice({ side: FIRST_MOMENT.result, yes: FIRST_MOMENT.yesPercent })
				}
			})
		);

		// Locked: the squad's sealed picks show, with the friend on the other side.
		await replay.runTo(FIRST_MOMENT.close);

		await expect(room.moment).toContainText(enMessage({ key: 'landing.live.moment.locked' }));

		for (const who of LANDING_LIVE_SQUAD) {
			await expect(room.moment).toContainText(
				enMessage({
					key: 'landing.live.feed.pick',
					params: {
						who,
						side: sideWord(ESPORTS.squadPicks[who][FIRST_MOMENT.id])
					}
				})
			);
		}

		const rival = LANDING_LIVE_SQUAD.find(
			(who) => ESPORTS.squadPicks[who][FIRST_MOMENT.id] !== FIRST_MOMENT.result
		);

		if (nonNullish(rival)) {
			await expect(room.moment).toContainText(
				enMessage({ key: 'landing.live.moment.you_vs', params: { who: rival } })
			);
		}

		// Settled the viewer's way: a "Called it" card, and the score moved on.
		await replay.runTo(FIRST_MOMENT.settle);

		const percent = landingLiveSidePrice({
			side: FIRST_MOMENT.result,
			yes: FIRST_MOMENT.yesPercent
		});

		await expect(room.root).toContainText(enMessage({ key: 'landing.live.receipt.called_it' }));
		await expect(room.root).toContainText(
			enMessage({
				key: 'landing.live.receipt.moment_won',
				params: {
					side: sideWord(FIRST_MOMENT.result),
					pct: percent,
					amount: landingLiveEarns(percent)
				}
			})
		);
		await expect(
			room.root.getByText(score(scoreAt(FIRST_MOMENT.settle)), { exact: true })
		).toBeVisible();

		// The next Moment takes its place.
		await replay.runTo(SECOND_MOMENT.open);

		await expect(room.moment).toContainText(
			enMessage({ key: SECOND_MOMENT.question.key, params: SECOND_MOMENT.question.params })
		);

		// A pause freezes the calls on the anchor question.
		await replay.runTo(ESPORTS.pause[0]);

		await expect(room.callBar).toContainText(enMessage({ key: 'landing.live.paused' }));
	});

	test('the replay ends on the result card and can be watched again', async ({ page }) => {
		const landing = await openMarkets(page);
		const { room, replay } = await enterRoom({ page, landing, config: ESPORTS });

		await replay.runTo(ESPORTS.to);

		await expect(room.bar).toContainText(enMessage({ key: 'landing.live.ended' }));
		await expect(room.root).toContainText(
			enMessage({
				key: 'landing.live.recap.head',
				params: {
					end: enMessage({ key: ESPORTS.endLabel }),
					home: ESPORTS.home,
					away: ESPORTS.away,
					score: score(FINAL_SCORE)
				}
			})
		);
		// No call made: the card says so.
		await expect(room.root).toContainText(enMessage({ key: 'landing.live.recap.watched' }));
		await expect(room.callBar).toContainText(
			enMessage({ key: 'landing.live.settled_end', params: { side: sideWord(ESPORTS.result) } })
		);
		await expect(room.callBar).toContainText(
			enMessage({ key: ESPORTS.endText.key, params: ESPORTS.endText.params })
		);

		await room.callBar
			.getByRole('button', { name: enMessage({ key: 'landing.live.watch_again' }) })
			.click();

		await expect(room.bar).toContainText(enMessage({ key: 'landing.live.live' }));
		await expect(room.root.getByText(score(ESPORTS.score), { exact: true })).toBeVisible();
		await expect(room.root).not.toContainText(enMessage({ key: 'landing.live.recap.watched' }));
		await expect(LandingLiveRoom.side({ scope: room.callBar, side: 'yes' })).toBeVisible();
	});

	test('the result card starts a squad through the capsule', async ({ page }) => {
		const landing = await openMarkets(page);
		const { room, replay } = await enterRoom({ page, landing, config: ESPORTS });

		await replay.runTo(ESPORTS.to);
		await page.clock.resume();

		await room.root
			.getByRole('button', { name: enMessage({ key: 'landing.live.recap.squad' }) })
			.click();

		await expect(landing.capsule).toBeVisible();
		await expect(landing.capsule).toContainText(enMessage({ key: 'landing.live.recap.squad_ack' }));
	});

	test('hide video folds the footage to a strip, and the strip brings it back', async ({
		page
	}) => {
		const landing = await openMarkets(page);
		const { room } = await enterRoom({ page, landing, config: ESPORTS });

		await room.videoToggle.click();

		await expect(room.videoToggle).toHaveAttribute('aria-pressed', 'true');
		await expect(room.videoToggle).toHaveAccessibleName(
			enMessage({ key: 'landing.live.show_video' })
		);
		await expect(room.footage).toContainText(enMessage({ key: 'landing.live.video_hidden' }));
		await expect(room.video).toHaveCount(0);

		await room.footage
			.getByRole('button', { name: enMessage({ key: 'landing.live.show_video' }) })
			.click();

		await expect(room.video).toBeVisible();
		await expect(room.videoToggle).toHaveAttribute('aria-pressed', 'false');
	});

	test("the room's share buttons are named by their labels", async ({ page }) => {
		// Known product bug: the share buttons (Invite in the bar, "+ Invite a
		// friend" under the squad) carry their label inside a `role="status"`
		// span, which Chrome leaves out of the button's name, so a screen reader
		// announces a bare "button". Expected to fail until the fix lands; an
		// unexpected pass fails the run, and this marker comes off then.
		test.fail(true, 'live-room share buttons have no accessible name (role="status" label)');

		const landing = await openMarkets(page);
		const { room } = await enterRoom({ page, landing, config: ESPORTS });
		const invite = enMessage({ key: 'landing.live.invite' });
		const squadInvite = enMessage({ key: 'landing.live.squad.invite' });

		// The labels are on screen: only the names are missing.
		await expect(room.bar).toContainText(invite);
		await expect(room.squad).toContainText(squadInvite);

		// Already rendered, so a short wait is enough either way.
		await expect(room.bar.getByRole('button', { name: invite, exact: true })).toBeVisible({
			timeout: NAME_TIMEOUT_MS
		});
		await expect(room.squad.getByRole('button', { name: squadInvite, exact: true })).toBeVisible({
			timeout: NAME_TIMEOUT_MS
		});
	});

	test('expand fills the board on a desktop; Escape shrinks it, then closes', async ({
		page,
		isMobile
	}) => {
		test.skip(isMobile, 'a phone keeps the room in its sheet: expanding only fills the height');

		const landing = await openMarkets(page);
		const { room } = await enterRoom({ page, landing, config: ESPORTS });

		await room.expandToggle.click();

		await expect(room.expandToggle).toHaveAttribute('aria-pressed', 'true');
		await expect(room.expandToggle).toHaveAccessibleName(
			enMessage({ key: 'landing.live.back_to_markets' })
		);
		await expect(landing.liveRail).toBeHidden();

		await page.keyboard.press('Escape');

		await expect(room.expandToggle).toHaveAttribute('aria-pressed', 'false');
		await expect(landing.liveRail).toBeVisible();

		// A click on the footage expands it too, on a wide, tall window.
		await room.footage
			.getByRole('button', { name: enMessage({ key: 'landing.live.expand' }) })
			.click();

		await expect(room.expandToggle).toHaveAttribute('aria-pressed', 'true');

		await room.expandToggle.click();

		await expect(landing.liveRail).toBeVisible();

		await page.keyboard.press('Escape');

		await expect(room.root).toBeHidden();
	});

	test('expanded on a phone, the room stays in its sheet with its ×', async ({
		page,
		isMobile
	}) => {
		test.skip(!isMobile, 'on a desktop an expanded room fills the board (the test above)');

		const landing = await openMarkets(page);
		const { room } = await enterRoom({ page, landing, config: ESPORTS });

		await room.expandToggle.click();

		await expect(room.expandToggle).toHaveAttribute('aria-pressed', 'true');
		await expect(room.root).toHaveRole('dialog');
		await expect(room.close).toBeVisible();

		await room.close.click();

		await expect(room.root).toBeHidden();
	});

	test('closing a room returns to the market detail', async ({ page, isMobile }) => {
		const landing = await openMarkets(page);
		// Flat over the day: neither trending nor moving, so its row is the one button it names.
		const market =
			E2E_CATALOG_SERIES.find(({ yesPercent, history }) => yesPercent === history?.dayAgoPercent) ??
			E2E_CATALOG_SERIES[0];
		const detail = page.getByRole(isMobile ? 'dialog' : 'region', {
			name: market.title,
			exact: true
		});

		await page.getByRole('button', { name: new RegExp(`^${escapeRegExp(market.title)}`) }).click();

		await expect(detail).toBeVisible();

		if (isMobile) {
			// The sheet holds one thing at a time: close the market to reach the
			// rail. The closed sheet stays in the page, inert, below the screen.
			await detail
				.getByRole('button', { name: enMessage({ key: 'a11y.close' }), exact: true })
				.click();

			await expect(detail).toHaveAttribute('inert', '');
		}

		const tile = landing.liveEvent({ scope: landing.liveRail, config: ESPORTS });
		const room = landing.liveRoom(ESPORTS);

		await tile.click();

		await expect(room.root).toBeVisible();
		await expect(detail).toBeHidden();

		if (isMobile) {
			await room.close.click();

			await expect(room.root).toBeHidden();
			await expect(tile).toHaveAttribute('aria-pressed', 'false');

			return;
		}

		// Escape closes the room; the market's detail is back in the panel.
		await page.keyboard.press('Escape');

		await expect(room.root).toBeHidden();
		await expect(detail).toBeVisible();

		// The tile toggles the room too.
		await tile.click();

		await expect(room.root).toBeVisible();

		await tile.click();

		await expect(detail).toBeVisible();
	});

	test('a call in a room leads to the capsule, which reserves with source markets', async ({
		page
	}) => {
		const landing = await openMarkets(page);
		const { room, replay } = await enterRoom({ page, landing, config: ESPORTS });
		const receiptStep = ESPORTS.script.find((step) => step.kind === 'play' && step.receipt);

		expect(receiptStep).toBeDefined();

		// The main call, at the live price, said back in the call bar.
		await LandingLiveRoom.side({ scope: room.callBar, side: 'yes' }).click();

		await expect(
			room.callBar.getByText(
				matching(
					enMessage({
						key: 'landing.live.you_called',
						params: { side: sideWord('yes'), pct: ANY_NUMBER }
					})
				)
			)
		).toBeVisible();

		// The crowd moves the viewer's way: a "Called it" card with a claim.
		await replay.runTo(receiptStep?.at ?? ESPORTS.to);
		await page.clock.resume();

		await expect(room.root).toContainText(enMessage({ key: 'landing.live.receipt.called_it' }));

		await room.root.getByRole('button', { name: enMessage({ key: 'landing.deck.claim' }) }).click();

		await expect(landing.capsule).toBeVisible();
		await expect(landing.capsule).toContainText(enMessage({ key: 'landing.live.waitlist_ack' }));

		const handle = uniqueHandle();
		const email = uniqueEmail('live');

		await landing.capsule
			.getByRole('textbox', { name: enMessage({ key: 'landing.claim.handle_label' }) })
			.fill(handle);
		await landing.capsule
			.getByRole('button', { name: enMessage({ key: 'signin.email.cta' }) })
			.click();
		await landing.capsule
			.getByRole('textbox', { name: enMessage({ key: 'signin.email.aria' }) })
			.fill(email);

		const reserve = page.waitForRequest(
			(request) =>
				request.method() === 'POST' && request.url() === apiUrl('/api/v1/waitlist/reserve')
		);

		await landing.capsule
			.getByRole('button', { name: enMessage({ key: 'landing.claim.cta.claim' }) })
			.click();

		expect((await reserve).postDataJSON()).toMatchObject({ handle, email, source: 'markets' });
		await expect(landing.capsule).toContainText(`@${handle}`);
	});
});
