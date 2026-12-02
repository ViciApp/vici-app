import { expect, type Locator, type Page } from '@playwright/test';
import { LANDING_COVER_PLAYED_SESSION_KEY } from '../../src/lib/constants/landing-page.constants';
import { enMessages } from '../../src/lib/constants/messages/en';
import { TestId } from '../../src/lib/constants/test-ids.constants';
import { t, type MessageKey } from '../../src/lib/utils/i18n.utils';
import { escapeRegExp } from '../support/regexp';

/** A line of the English catalog, its parameters filled as the app fills them. */
const english = ({
	key,
	params
}: {
	key: MessageKey;
	params?: Record<string, string | number>;
}): string => t({ locale: 'en', key, params });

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
	// The claim capsule's waitlist steps: a handle, then an email.
	readonly handleField: Locator;
	readonly emailField: Locator;
	/** The handle step's button. */
	readonly capsuleContinue: Locator;
	/** The email step's button, which reserves the handle. */
	readonly capsuleClaim: Locator;
	readonly capsuleClose: Locator;
	// What opens the capsule besides the top bar and the footer.
	/** The top deck card's "Show the rule" (the cards under it are hidden). */
	readonly deckShowRule: Locator;
	/** "Challenge a friend" on the flipped top card. */
	readonly deckChallenge: Locator;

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
		this.deckShowRule = page.getByRole('button', { name: enMessages['landing.deck.show_rule'] });
		this.deckChallenge = page.getByRole('button', {
			name: enMessages['challenge.action.label'],
			exact: true
		});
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

	/** A Markets row's Yes, by the market's title. */
	marketsCallYes(title: string): Locator {
		return this.page.getByRole('button', {
			name: english({ key: 'landing.markets.call_yes', params: { title } }),
			exact: true
		});
	}

	/** The capsule's status line, reading the catalog line `key`. */
	claimLine(line: { key: MessageKey; params?: Record<string, string | number> }): Locator {
		return this.capsule.getByText(english(line), { exact: true });
	}

	/** The top bar's button once it names the handle this browser holds. */
	heldHandle(handle: string): Locator {
		return this.topBar.getByRole('button', {
			name: english({ key: 'landing.nav.handle', params: { handle } }),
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
