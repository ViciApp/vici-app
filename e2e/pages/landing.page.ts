import { expect, type CDPSession, type Locator, type Page } from '@playwright/test';
import {
	LANDING_COVER_PLAYED_SESSION_KEY,
	LANDING_DECK_SEEN_STORAGE_KEY
} from '../../src/lib/constants/landing-page.constants';
import { enMessages } from '../../src/lib/constants/messages/en';
import { TestId } from '../../src/lib/constants/test-ids.constants';
import { escapeRegExp } from '../support/regexp';

/** Fills a catalog template's `{name}` slots. */
export const fillCopy = ({
	template,
	params
}: {
	template: string;
	params: Record<string, string | number>;
}): string =>
	Object.entries(params).reduce(
		(text, [name, value]) => text.replaceAll(`{${name}}`, String(value)),
		template
	);

/** Matches exactly one of `labels`, as an accessible name. */
const exactly = (labels: string[]): RegExp =>
	new RegExp(`^(${labels.map(escapeRegExp).join('|')})$`);

/**
 * Page object for the signed-out landing: the title cover, the top bar's call
 * to action, the claim capsule, Markets and the footer with its sheets. Copy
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
	/** The card deck, while it is dealt (no deck when the page opens on Markets). */
	readonly deck: Locator;
	/** The card in hand: the top card only, never the one under it or one flying off. */
	readonly deckCard: Locator;
	/** The film the deck plays before its first card is priced. */
	readonly deckFilm: Locator;
	readonly deckYes: Locator;
	readonly deckNo: Locator;
	readonly deckPass: Locator;
	/** The front's flip control, on the card in hand, for the keyboard (a pointer
	 * presses the card itself); out of reach while its back shows. */
	readonly deckShowRule: Locator;
	/** The back's flip control, on the card in hand; out of reach while its front shows. */
	readonly deckFlipBack: Locator;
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
		this.deck = page.getByRole('region', { name: enMessages['landing.deck.region_aria'] });
		this.deckCard = this.deck.getByTestId(TestId.LandingDeckCard);
		this.deckFilm = this.deck.locator('[data-landing-deck-still]').first();
		this.deckYes = this.deck.getByRole('button', {
			name: enMessages['landing.deck.call_yes_aria']
		});
		this.deckNo = this.deck.getByRole('button', { name: enMessages['landing.deck.call_no_aria'] });
		this.deckPass = this.deck.getByRole('button', { name: enMessages['landing.deck.pass_aria'] });
		this.deckShowRule = this.deckCard.getByRole('button', {
			name: enMessages['landing.deck.show_rule']
		});
		this.deckFlipBack = this.deckCard.getByRole('button', {
			name: enMessages['landing.deck.back.flip_back']
		});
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

	/**
	 * Marks the deck as already met, so it deals without its introduction (a
	 * hand rocking the first card out to each stamp). For a spec that grabs
	 * the card: caught mid-swing, it is wherever the hand left it.
	 */
	async skipDeckIntro(): Promise<void> {
		await this.page.addInitScript((key) => {
			localStorage.setItem(key, 'true');
		}, LANDING_DECK_SEEN_STORAGE_KEY);
	}

	/**
	 * Presses the card in hand where its flip-back cue reads. The pointer
	 * press is the card's: its pointerdown / pointerup turn it over, as a tap
	 * anywhere on it does, and the cue's own click handler ignores a pointer
	 * click (it acts only on a keyboard activation) so the card turns once.
	 * `force`, because the card, not the cue, is the hit target there.
	 */
	async pressFlipBack({ touch }: { touch: boolean }): Promise<void> {
		await (touch
			? this.deckFlipBack.tap({ force: true })
			: this.deckFlipBack.click({ force: true }));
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

	/** The top bar's switch to the other view (`Cards` or `Markets`). */
	viewSwitch(name: 'Cards' | 'Markets'): Locator {
		return this.page
			.getByRole('group', { name: enMessages['landing.nav.switch'] })
			.getByRole('button', {
				name: enMessages[name === 'Cards' ? 'landing.nav.cards' : 'landing.nav.markets']
			});
	}

	/** Markets' lead, under "Trending", by its market's title. */
	marketsLead(title: string): Locator {
		return this.page
			.getByRole('region', { name: enMessages['markets.section.trending'], exact: true })
			.getByRole('heading', { level: 3, name: title, exact: true });
	}

	/**
	 * Drags the card in hand `dx` pixels sideways from its centre and lets go:
	 * a finger on a touch screen, the mouse otherwise. `still` holds the
	 * pointer where it stopped before letting go, so the release carries no
	 * speed; it fast-forwards the page clock, so the test must have installed
	 * it (`page.clock.install()`) before its first navigation.
	 */
	async dragCard({
		dx,
		touch,
		still = false
	}: {
		dx: number;
		touch: boolean;
		still?: boolean;
	}): Promise<void> {
		const box = await this.deckCard.boundingBox();

		expect(box).not.toBeNull();

		const x = (box?.x ?? 0) + (box?.width ?? 0) / 2;
		const y = (box?.y ?? 0) + (box?.height ?? 0) / 2;
		const steps = 12;
		const points = Array.from({ length: steps }, (_, step) => x + (dx * (step + 1)) / steps);

		const hold = async (move: () => Promise<void>): Promise<void> => {
			if (still) {
				// Past the swipe's speed window, then one more report a pixel on
				// (a browser drops a move that goes nowhere): the release reads
				// no speed.
				await this.page.clock.fastForward(1000);
				await move();
			}
		};

		if (!touch) {
			await this.page.mouse.move(x, y);
			await this.page.mouse.down();

			for (const to of points) {
				await this.page.mouse.move(to, y);
			}

			await hold(() => this.page.mouse.move(x + dx + 1, y));
			await this.page.mouse.up();

			return;
		}

		const cdp: CDPSession = await this.page.context().newCDPSession(this.page);
		const touchAt = (to: number) => [{ x: to, y, id: 1 }];

		await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: touchAt(x) });

		for (const to of points) {
			await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: touchAt(to) });
		}

		await hold(async () => {
			await cdp.send('Input.dispatchTouchEvent', {
				type: 'touchMove',
				touchPoints: touchAt(x + dx + 1)
			});
		});
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
		await cdp.detach();
	}
}
