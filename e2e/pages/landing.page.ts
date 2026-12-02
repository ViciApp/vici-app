import { expect, type Locator, type Page } from '@playwright/test';
import { LANDING_LIVE_EVENTS } from '../../src/lib/constants/landing-live.constants';
import { LANDING_COVER_PLAYED_SESSION_KEY } from '../../src/lib/constants/landing-page.constants';
import { enMessages } from '../../src/lib/constants/messages/en';
import { TestId } from '../../src/lib/constants/test-ids.constants';
import type { LandingLiveEventConfig } from '../../src/lib/types/landing-live';
import { enMessage } from '../support/messages';
import { escapeRegExp } from '../support/regexp';

/** Matches exactly one of `labels`, as an accessible name. */
const exactly = (labels: string[]): RegExp =>
	new RegExp(`^(${labels.map(escapeRegExp).join('|')})$`);

/**
 * A live room, wherever it sits: the side panel on a desktop, the sheet on a
 * phone. Both carry the room's title as their accessible name.
 */
export class LandingLiveRoom {
	readonly root: Locator;
	/** The control bar under the footage: live marker, Invite, hide video, expand, ×. */
	readonly bar: Locator;
	/** Hide video, or Show video once hidden. */
	readonly videoToggle: Locator;
	/** Expand the room, or Back to Markets once expanded. */
	readonly expandToggle: Locator;
	readonly close: Locator;
	/** The footage block: the clip, or the slim "Video hidden" strip. */
	readonly footage: Locator;
	readonly video: Locator;
	readonly moment: Locator;
	readonly squad: Locator;
	/** Yes / No on the anchor question, the call said back, or the result at the end. */
	readonly callBar: Locator;

	constructor({ page, config }: { page: Page; config: LandingLiveEventConfig }) {
		const event = enMessage({
			key: 'landing.live.versus',
			params: { home: config.home, away: config.away }
		});

		this.root = page.getByLabel(enMessage({ key: 'landing.live.room_label', params: { event } }), {
			exact: true
		});
		this.bar = this.root.getByTestId(TestId.LandingLiveRoomBar);
		this.videoToggle = this.bar.getByRole('button', {
			name: exactly([
				enMessage({ key: 'landing.live.hide_video' }),
				enMessage({ key: 'landing.live.show_video' })
			])
		});
		this.expandToggle = this.bar.getByRole('button', {
			name: exactly([
				enMessage({ key: 'landing.live.expand' }),
				enMessage({ key: 'landing.live.back_to_markets' })
			])
		});
		this.close = this.bar.getByRole('button', {
			name: enMessage({ key: 'a11y.close' }),
			exact: true
		});
		this.footage = this.root.getByTestId(TestId.LandingLiveFootage);
		this.video = this.footage.getByLabel(enMessage({ key: 'landing.live.footage_aria' }), {
			exact: true
		});
		this.moment = this.root.getByTestId(TestId.LandingLiveMoment);
		this.squad = this.root.getByTestId(TestId.LandingLiveSquad);
		this.callBar = this.root.getByTestId(TestId.LandingLiveCallBar);
	}

	/** Yes or No in `scope` (the call bar or the Moment), named with what it earns. */
	static side({ scope, side }: { scope: Locator; side: 'yes' | 'no' }): Locator {
		const word = enMessage({ key: side === 'yes' ? 'outcome.yes' : 'outcome.no' });

		return scope.getByRole('button', { name: new RegExp(`^${escapeRegExp(word)} `) });
	}
}

/**
 * Page object for the signed-out landing: the title cover, the top bar's call
 * to action, the claim capsule, Markets with its live rooms and the footer
 * with its sheets. Copy
 * is read from the English catalog, so a wording change updates one place.
 * The same locators serve the phone and the desktop projects.
 */
export class LandingPage {
	readonly page: Page;
	readonly cover: Locator;
	/** The top bar, kept inert while the cover plays. */
	readonly topBar: Locator;
	/** The landing's own call to action: once it is on screen, the landing has rendered.
	 * Its label is the long one on a wide screen and the short one on a phone. */
	readonly claimButton: Locator;
	readonly capsule: Locator;
	readonly marketsSearch: Locator;
	readonly footer: Locator;
	/** "Live · 2" in the category bar: Markets shows the live events only. */
	readonly liveChip: Locator;
	/** "Live now" on the board: a tile per live event, then the next one to start. */
	readonly liveRail: Locator;
	/** Markets with the Live chip on: a row per live event, then those up next. */
	readonly liveList: Locator;
	/** The card deck, while it is dealt (no deck when the page opens on Markets). */
	readonly deck: Locator;
	/** The card in hand: the top card only, never the one under it or one flying off. */
	readonly deckCard: Locator;
	/** The hand that shows a first-time visitor the gesture. */
	readonly deckHand: Locator;
	/** The line a challenge link opens the landing with. */
	readonly challengeLine: Locator;

	constructor(page: Page) {
		this.page = page;
		this.cover = page.getByTestId(TestId.LandingCover);
		this.topBar = page.locator('.lp-top');
		this.claimButton = page
			.getByRole('button', {
				name: exactly([enMessages['landing.nav.claim'], enMessages['landing.nav.claim_short']])
			})
			.first();
		this.capsule = page.getByRole('dialog', { name: enMessages['landing.claim.dialog'] });
		this.marketsSearch = page.getByRole('searchbox', {
			name: enMessages['landing.markets.search.label']
		});
		this.footer = page.locator('footer');
		this.liveChip = page.getByRole('button', {
			name: enMessage({ key: 'landing.live.chip', params: { count: LANDING_LIVE_EVENTS.length } }),
			exact: true
		});
		this.liveRail = page.getByRole('region', {
			name: enMessage({ key: 'landing.live.now' }),
			exact: true
		});
		this.liveList = page.getByRole('region', {
			name: enMessage({ key: 'landing.live.events_label' }),
			exact: true
		});
		this.deck = page.getByRole('region', { name: enMessages['landing.deck.region_aria'] });
		this.deckCard = this.deck.getByTestId(TestId.LandingDeckCard);
		this.deckHand = this.deck.getByTestId(TestId.LandingDeckHand);
		this.challengeLine = page.getByTestId(TestId.LandingChallengeLine);
	}

	/**
	 * Marks the cover as already played in this tab, so `/` opens straight on
	 * the landing. Every spec that is not about the cover calls it before its
	 * first navigation: under the cover a click only skips it.
	 */
	async skipCover(): Promise<void> {
		await this.page.addInitScript((key) => {
			sessionStorage.setItem(key, '1');
		}, LANDING_COVER_PLAYED_SESSION_KEY);
	}

	async waitForLanding(): Promise<void> {
		await expect(this.claimButton).toBeVisible();
	}

	/** A footer button, by its accessible name. */
	footerButton(name: string): Locator {
		return this.footer.getByRole('button', { name });
	}

	/** A landing sheet (How it works, Investors, Contact, Terms, Privacy), by its title. */
	sheet(name: string): Locator {
		return this.page.getByRole('dialog', { name });
	}

	/** A live event's tile in the rail, or its row in the live list: named by its score line. */
	liveEvent({ scope, config }: { scope: Locator; config: LandingLiveEventConfig }): Locator {
		return scope.getByRole('button', {
			name: new RegExp(`${escapeRegExp(config.home)} \\d+–\\d+ ${escapeRegExp(config.away)}`)
		});
	}

	liveRoom(config: LandingLiveEventConfig): LandingLiveRoom {
		return new LandingLiveRoom({ page: this.page, config });
	}
}
