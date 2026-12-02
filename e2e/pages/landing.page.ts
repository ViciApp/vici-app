import { expect, type Locator, type Page } from '@playwright/test';
import { LANDING_COVER_PLAYED_SESSION_KEY } from '../../src/lib/constants/landing-page.constants';
import { enMessages } from '../../src/lib/constants/messages/en';
import { TestId } from '../../src/lib/constants/test-ids.constants';
import type { LandingCallSide } from '../../src/lib/types/landing-call';
import type { LandingLiveEventConfig } from '../../src/lib/types/landing-live';
import type { MessageKey } from '../../src/lib/utils/i18n.utils';
import { enMessage } from '../support/messages';
import { escapeRegExp } from '../support/regexp';

/** Matches exactly one of `labels`, as an accessible name. */
const exactly = (labels: string[]): RegExp =>
	new RegExp(`^(${labels.map(escapeRegExp).join('|')})$`);

/** Matches a catalog message whatever its `{params}` hold. */
const messagePattern = (key: MessageKey): RegExp =>
	new RegExp(
		`^${enMessages[key]
			.split(/\{\w+\}/)
			.map(escapeRegExp)
			.join('.+')}$`
	);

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
	/** "Live now" on the board: a tile per live event, then the next one to start. */
	readonly liveRail: Locator;
	/** The card deck, while it is dealt (no deck when the page opens on Markets). */
	readonly deck: Locator;
	/** The card in hand: the top card only, never the one under it or one flying off. */
	readonly deckCard: Locator;
	/** The hand that shows a first-time visitor the gesture. */
	readonly deckHand: Locator;
	/** The line a challenge link opens the landing with. */
	readonly challengeLine: Locator;
	// The claim capsule's waitlist steps: a handle, then an email.
	readonly handleField: Locator;
	readonly emailField: Locator;
	/** The handle step's button. */
	readonly capsuleContinue: Locator;
	/** The email step's button, which reserves the handle. */
	readonly capsuleClaim: Locator;
	readonly capsuleClose: Locator;
	// What opens the capsule besides the top bar and the footer.
	/** "Show the rule" on the card in hand. */
	readonly deckShowRule: Locator;
	/** "Challenge a friend" on the card in hand, once flipped. */
	readonly deckChallenge: Locator;

	// Markets
	readonly marketsCategories: Locator;
	/** The front page / table switch, offered on wide screens only. */
	readonly marketsLayout: Locator;
	/** The lead market ("Trending"), with the movers under it. */
	readonly marketsTrending: Locator;
	readonly marketsMovers: Locator;
	/** Every market row, whichever section it is listed in. */
	readonly marketsRows: Locator;
	readonly marketsNoMatch: Locator;
	/** The live events list the Live chip switches to. */
	readonly marketsLiveEvents: Locator;
	/** "Create a market", opened by the search's + or by "/". */
	readonly marketsCreate: Locator;
	readonly marketsSheetHandle: Locator;
	readonly marketsSheetScrim: Locator;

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
		this.liveRail = page.getByRole('region', {
			name: enMessage({ key: 'landing.live.now' }),
			exact: true
		});
		this.deck = page.getByRole('region', { name: enMessages['landing.deck.region_aria'] });
		this.deckCard = this.deck.getByTestId(TestId.LandingDeckCard);
		this.deckHand = this.deck.getByTestId(TestId.LandingDeckHand);
		this.challengeLine = page.getByTestId(TestId.LandingChallengeLine);
		this.handleField = this.capsule.getByRole('textbox', {
			name: enMessages['landing.claim.handle_label']
		});
		this.emailField = this.capsule.getByRole('textbox', { name: enMessages['signin.email.aria'] });
		this.capsuleContinue = this.capsule.getByRole('button', {
			name: enMessages['signin.email.cta'],
			exact: true
		});
		this.capsuleClaim = this.capsule.getByRole('button', {
			name: enMessages['landing.claim.cta.claim'],
			exact: true
		});
		this.capsuleClose = this.capsule.getByRole('button', {
			name: enMessages['a11y.close'],
			exact: true
		});
		this.deckShowRule = this.deckCard.getByRole('button', {
			name: enMessages['landing.deck.show_rule']
		});
		this.deckChallenge = this.deckCard.getByRole('button', {
			name: enMessages['challenge.action.label'],
			exact: true
		});

		this.marketsCategories = page.getByRole('group', {
			name: enMessages['landing.markets.categories']
		});
		this.marketsLayout = page.getByRole('group', {
			name: enMessages['landing.markets.layout.label']
		});
		this.marketsTrending = page.getByRole('region', {
			name: enMessages['markets.section.trending']
		});
		this.marketsMovers = page.getByRole('group', {
			name: enMessages['landing.markets.moving_now']
		});
		// A row is the list item carrying a market's own Yes button.
		this.marketsRows = page.getByRole('listitem').filter({
			has: page.getByRole('button', { name: messagePattern('landing.markets.call_yes') })
		});
		this.marketsNoMatch = page.getByRole('status').filter({
			hasText: enMessages['landing.markets.no_match']
		});
		this.marketsLiveEvents = page.getByRole('region', {
			name: enMessages['landing.live.events_label']
		});
		this.marketsCreate = page.getByRole('dialog', { name: enMessages['landing.create.title'] });
		this.marketsSheetHandle = page.getByTestId(TestId.LandingMarketsSheetHandle);
		this.marketsSheetScrim = page.getByTestId(TestId.LandingMarketsSheetScrim);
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

	/** Opens the landing straight on Markets (`?view=markets`), past the cover. */
	async openMarkets(): Promise<void> {
		await this.skipCover();
		await this.page.goto('/?view=markets');

		await expect(this.marketsSearch).toBeVisible();
	}

	/** A category chip ("All", a category's name), by its label. */
	marketsCategory(name: string): Locator {
		return this.marketsCategories.getByRole('button', { name, exact: true });
	}

	/** "All" and the category chips, without the Live chip. */
	get marketsCategoryChips(): Locator {
		return this.marketsCategories
			.getByRole('button')
			.filter({ hasNotText: messagePattern('landing.live.chip') });
	}

	/** The Live chip, whatever the number of live events on it. */
	get marketsLiveChip(): Locator {
		return this.marketsCategories.getByRole('button', {
			name: messagePattern('landing.live.chip')
		});
	}

	/** A market's row in the list, by its title. */
	marketsRow(title: string): Locator {
		return this.marketsRows.filter({ hasText: title });
	}

	/** The button opening a row's market: its name starts with the title. */
	marketsRowOpen(title: string): Locator {
		return this.marketsRow(title).getByRole('button', {
			name: new RegExp(`^${escapeRegExp(title)} `)
		});
	}

	/** A row's own Yes or No button. */
	marketsRowCall({ title, side }: { title: string; side: LandingCallSide }): Locator {
		return this.page.getByRole('button', {
			name: enMessage({
				key: side === 'yes' ? 'landing.markets.call_yes' : 'landing.markets.call_no',
				params: { title }
			}),
			exact: true
		});
	}

	/** A mover tile, by the title it starts with. */
	marketsMover(title: string): Locator {
		return this.marketsMovers.getByRole('button', {
			name: new RegExp(`^${escapeRegExp(title)} `)
		});
	}

	/**
	 * A market's detail, named by its title: the panel beside the list on a
	 * wide screen, the bottom sheet (a modal dialog) on a phone.
	 */
	marketsDetail(title: string): Locator {
		return this.page
			.getByRole('dialog', { name: title, exact: true })
			.or(this.page.getByRole('region', { name: title, exact: true }));
	}

	/** A Yes or No in a detail's call bar: its name opens with the side, then what it earns. */
	marketsDetailCall({ detail, side }: { detail: Locator; side: LandingCallSide }): Locator {
		return detail.getByRole('button', {
			name: new RegExp(`^${enMessages[side === 'yes' ? 'outcome.yes' : 'outcome.no']} `)
		});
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

	/** A Markets row's Yes, by the market's title. */
	marketsCallYes(title: string): Locator {
		return this.page.getByRole('button', {
			name: enMessage({ key: 'landing.markets.call_yes', params: { title } }),
			exact: true
		});
	}

	/** The capsule's status line, reading the catalog line `key`. */
	claimLine(line: { key: MessageKey; params?: Record<string, string | number> }): Locator {
		return this.capsule.getByText(enMessage(line), { exact: true });
	}

	/** The top bar's button once it names the handle this browser holds. */
	heldHandle(handle: string): Locator {
		return this.topBar.getByRole('button', {
			name: enMessage({ key: 'landing.nav.handle', params: { handle } }),
			exact: true
		});
	}

	/** Types `handle` in the open capsule and moves on once the probe finds it free. */
	async chooseHandle(handle: string): Promise<void> {
		await this.handleField.fill(handle);

		await expect(this.claimLine({ key: 'landing.claim.free', params: { handle } })).toBeVisible();

		await this.capsuleContinue.click();

		await expect(this.emailField).toBeVisible();
	}

	/** Types `email` on the capsule's email step and presses Claim. */
	async submitEmail(email: string): Promise<void> {
		await this.emailField.fill(email);
		await this.capsuleClaim.click();
	}

	/** Reserves `handle` for `email` from the open capsule, through both steps. */
	async reserve({ handle, email }: { handle: string; email: string }): Promise<void> {
		await this.chooseHandle(handle);
		await this.submitEmail(email);
	}
}
