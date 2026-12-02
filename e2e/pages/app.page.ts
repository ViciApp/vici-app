import { expect, type Locator, type Page } from '@playwright/test';
import { E2E_EMAIL_DOMAIN } from '../../backend/e2e/fixtures';
import { MAX_HANDLE_LENGTH } from '../../src/lib/constants/handle.constants';
import { enMessages } from '../../src/lib/constants/messages/en';
import { TestId } from '../../src/lib/constants/test-ids.constants';
import type { E2eBackend } from '../support/fixtures';

/**
 * Page object for the app: the email one-time-code sign-in
 * (`SignInProviderStack`) on the team's `/team`, the `/signup` handle step a
 * new account is sent to after it, and the signed-in shell. Copy is read from the English catalog so a wording
 * change updates one place.
 */
export class AppPage {
	readonly page: Page;
	readonly emailInput: Locator;
	readonly emailSubmit: Locator;
	readonly codeInput: Locator;
	readonly codeSubmit: Locator;
	readonly betaClosedMessage: Locator;
	readonly onboarding: Locator;
	readonly onboardingHandleInput: Locator;
	/** The handle step's Finish button, rendered only for a signed-in session. */
	readonly onboardingFinish: Locator;
	readonly appMain: Locator;
	readonly marketFeed: Locator;
	readonly marketCard: Locator;
	/** The market detail page's price chart section. */
	readonly marketChart: Locator;
	/** Desktop nav handle or mobile pillnav tab, whichever the viewport shows. */
	readonly userMenu: Locator;
	readonly profileHandle: Locator;
	readonly signOutButton: Locator;
	readonly logoutButton: Locator;

	constructor(page: Page) {
		this.page = page;
		this.emailInput = page.getByLabel(enMessages['signin.email.aria']);
		this.emailSubmit = page.getByRole('button', {
			name: enMessages['signin.email.cta'],
			exact: true
		});
		this.codeInput = page.getByLabel(enMessages['signin.otp.aria']);
		this.codeSubmit = page.getByRole('button', { name: enMessages['signin.otp.verify_cta'] });
		this.betaClosedMessage = page.getByText(enMessages['signin.beta_closed']);
		this.onboarding = page.getByTestId(TestId.Onboarding);
		this.onboardingHandleInput = page.getByTestId(TestId.OnboardingHandleInput);
		this.onboardingFinish = page.getByTestId(TestId.OnboardingPrimary);
		this.appMain = page.getByTestId(TestId.AppMain);
		this.marketFeed = page.getByTestId(TestId.MarketFeed);
		this.marketCard = page.getByTestId(TestId.MarketCard);
		this.marketChart = this.appMain.getByRole('region', {
			name: enMessages['market.detail.chart.eyebrow']
		});
		this.userMenu = page.locator(`[data-tid="${TestId.UserMenu}"]:visible`);
		this.profileHandle = this.appMain.locator('.profile-hero-handle');
		this.signOutButton = page.getByTestId(TestId.SignOutButton);
		this.logoutButton = page.getByTestId(TestId.Logout);
	}

	/** Submit an address on whichever sign-in surface is showing. */
	async requestCode(email: string): Promise<void> {
		await expect(this.emailInput).toBeEnabled();

		await this.emailInput.fill(email);
		await this.emailSubmit.click();
	}

	/** Type the code the API issued for `email` and verify it. */
	async enterCode({ email, backend }: { email: string; backend: E2eBackend }): Promise<void> {
		await expect(this.codeInput).toBeVisible();

		await this.codeInput.fill(await backend.otpFor(email));
		await this.codeSubmit.click();
	}

	/** The team's sign-in screen, the only one a visitor can reach. */
	async openSignIn(query = ''): Promise<void> {
		await this.page.goto(`/team${query}`);
	}

	/** Returning-user path: `/team`, code, signed-in shell. */
	async signIn({ email, backend }: { email: string; backend: E2eBackend }): Promise<void> {
		await this.openSignIn();
		await this.requestCode(email);
		await this.enterCode({ email, backend });
		await this.waitForSignedInShell();
	}

	/**
	 * New-user path: the email code on `/team`, then the `/signup` handle step
	 * the `(app)` layout sends a handle-less account to, where `handle` is
	 * claimed. Finish stays disabled until the handle is claimable, so it
	 * turning enabled is the availability probe's all-clear.
	 */
	async signUp({
		email,
		handle,
		backend
	}: {
		email: string;
		handle: string;
		backend: E2eBackend;
	}): Promise<void> {
		await this.openSignIn();
		await this.requestCode(email);
		await this.enterCode({ email, backend });
		await this.waitForNewAccountHandleStep();

		await this.onboardingHandleInput.fill(handle);

		await expect(this.onboardingFinish).toBeEnabled();

		await this.onboardingFinish.click();
		await this.waitForSignedInShell();
		await this.waitForOnboardingHandoff();
	}

	/**
	 * The claimed handle is written to the new profile asynchronously, by the
	 * `(app)` layout's drain of the pre-auth stash. A full page load before it
	 * settles re-hydrates a profile-less account mid-write, so wait for the
	 * stash to clear; every drain outcome clears it, so this cannot mask a
	 * failed write (the specs assert the handle itself).
	 */
	async waitForOnboardingHandoff(): Promise<void> {
		await expect
			// `PENDING_ONBOARDING_STORAGE_KEY` in src/lib/constants/profile.constants.ts.
			.poll(() => this.page.evaluate(() => localStorage.getItem('vici:pending-onboarding')))
			.toBeNull();
	}

	async waitForSignedInShell(): Promise<void> {
		await expect(this.userMenu).toBeVisible();
	}

	/**
	 * A brand-new account that signed in on `/team` has no handle yet, so the
	 * `(app)` layout sends it on to the `/signup` handle step. The shell it
	 * passes through on the way is only on screen until the profile loads, so
	 * the settled, signed-in state to wait for is the handle step in its
	 * authenticated form.
	 */
	async waitForNewAccountHandleStep(): Promise<void> {
		await expect(this.page).toHaveURL(/\/signup$/);
		await expect(this.onboardingFinish).toBeVisible();
	}

	/** A heading of the signed-in page by its exact text, whatever its level. */
	heading(name: string): Locator {
		return this.appMain.getByRole('heading', { name, exact: true });
	}

	/** No loading placeholder left on screen: every read the page waits on has
	 * answered (placeholders share the `skel` class prefix). */
	async waitForLoaded(): Promise<void> {
		await expect(this.page.locator('[class*="skel"]')).toHaveCount(0);
	}

	/** Settings is the one sign-out surface: reveal, then confirm. */
	async signOut(): Promise<void> {
		await this.page.goto('/settings');
		await this.signOutButton.click();
		await this.logoutButton.click();
	}
}

/** A fresh address per call: runs share one database, and a new user must be
 * new on every run, locally re-run included. */
export const uniqueEmail = (prefix: string): string =>
	`${prefix}.${Date.now().toString(36)}${Math.floor(Math.random() * 1_000)}@${E2E_EMAIL_DOMAIN}`;

const HANDLE_PREFIX = 'e2e';

/** A random handle of the longest allowed length (lowercase letters and
 * digits): parallel workers sign up in the same millisecond, so a clock-based
 * handle collides, while twelve random base-36 characters do not, across runs
 * either. */
export const uniqueHandle = (): string => {
	const length = MAX_HANDLE_LENGTH - HANDLE_PREFIX.length;
	let random = '';

	while (random.length < length) {
		random += Math.random().toString(36).slice(2);
	}

	return `${HANDLE_PREFIX}${random.slice(0, length)}`;
};
