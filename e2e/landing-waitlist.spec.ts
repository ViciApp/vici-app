import { isNullish } from '@dfinity/utils';
import type { Page, Request } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { E2E_CATALOG_SERIES } from '../backend/e2e/fixtures';
import { DISPOSABLE_DOMAINS_FILE_NAME, parseDomainList } from '../backend/src/waitlist/domain-list';
import { en as emailCopy } from '../backend/src/waitlist/email-copy/en';
import { WAITLIST_RESERVE_LIMIT_PER_TEN_MINUTES } from '../backend/src/waitlist/limits';
import {
	MAX_HANDLE_LENGTH,
	MIN_HANDLE_LENGTH,
	RESERVED_HANDLES
} from '../src/lib/constants/handle.constants';
import { enMessages } from '../src/lib/constants/messages/en';
import { PublicPath } from '../src/lib/constants/routes.constants';
import type { WaitlistSource } from '../src/lib/constants/waitlist.constants';
import { uniqueEmail, uniqueHandle } from './pages/app.page';
import { LandingPage } from './pages/landing.page';
import { expect, test, type E2eBackend } from './support/fixtures';

/**
 * The handle waitlist from the signed-out landing: every entry point opens the
 * claim capsule and reserves a handle for an email, the top bar then names it
 * and the receipt is mailed; the capsule's refusals (a held or reserved
 * handle, a disposable address, the per-address limit, the bot check); an
 * invite's referral rides along; the receipt's remove link releases the
 * handle. Emails are asserted by subject and followed by their links, never
 * read for their copy.
 */

const RESERVE_PATH = /^\/api\/v1\/waitlist\/reserve$/;

const STATUS_PATH = /^\/api\/v1\/waitlist\/status$/;

const isReserve = (request: Request): boolean =>
	request.method() === 'POST' && RESERVE_PATH.test(new URL(request.url()).pathname);

const REFERRAL_CODE = 'ABCD2345';

// A catalog market, not a deck card: Markets lists it as a row of its own.
const [ROW_MARKET] = E2E_CATALOG_SERIES;

const [RESERVED_HANDLE] = RESERVED_HANDLES;

// One domain the API refuses, read from the reviewed list it reads.
const [DISPOSABLE_DOMAIN] = parseDomainList(
	readFileSync(
		fileURLToPath(
			new URL(`../backend/src/waitlist/${DISPOSABLE_DOMAINS_FILE_NAME}`, import.meta.url)
		),
		'utf8'
	)
);

const subjectsSentTo = async ({
	backend,
	email
}: {
	backend: E2eBackend;
	email: string;
}): Promise<string[]> => (await backend.outbox(email)).map(({ subject }) => subject);

/** Opens `/` with the cover already played and the capsule open from the top bar. */
const openFromNav = async (page: Page): Promise<LandingPage> => {
	const landing = new LandingPage(page);

	await landing.skipCover();
	await page.goto('/');
	await landing.claimButton.click();

	await expect(landing.capsule).toBeVisible();

	return landing;
};

interface Opener {
	source: WaitlistSource;
	/** The line the capsule opens on, before anything is typed. */
	ack: string;
	open: (landing: LandingPage) => Promise<void>;
}

const OPENERS: Opener[] = [
	{
		source: 'nav',
		ack: enMessages['landing.claim.intro'],
		open: async (landing) => {
			await landing.page.goto('/');
			await landing.claimButton.click();
		}
	},
	{
		source: 'markets',
		ack: enMessages['landing.markets.waitlist'],
		open: async (landing) => {
			await landing.page.goto('/?view=markets');
			await landing.marketsCallYes(ROW_MARKET.title).click();
		}
	},
	{
		source: 'footer',
		ack: enMessages['landing.claim.intro'],
		open: async (landing) => {
			await landing.page.goto('/?view=markets');
			await landing.footerButton(enMessages['landing.footer.cta']).click();
		}
	},
	{
		source: 'call',
		ack: enMessages['landing.page.challenge_ack'],
		open: async (landing) => {
			await landing.page.goto('/');
			// A keyboard press flips the card: a pointer tap on the button is the card's own gesture.
			await landing.deckShowRule.press('Enter');
			await landing.deckChallenge.click();
		}
	}
];

test.describe('reserving a handle from each entry point', () => {
	for (const { source, ack, open } of OPENERS) {
		test(`${source}: the capsule holds the handle, the bar names it and the receipt is mailed`, async ({
			page,
			backend
		}) => {
			const landing = new LandingPage(page);
			const handle = uniqueHandle();
			const email = uniqueEmail(`waitlist-${source}`);

			await landing.skipCover();
			await open(landing);

			await expect(landing.capsule).toBeVisible();
			await expect(landing.capsule.getByText(ack, { exact: true })).toBeVisible();

			const reserved = page.waitForRequest(isReserve);

			await landing.reserve({ handle, email });

			expect((await reserved).postDataJSON()).toMatchObject({ handle, email, source });
			await expect(
				landing.claimLine({ key: 'landing.claim.done', params: { handle } })
			).toBeVisible();

			await landing.capsuleClose.click();

			await expect(landing.capsule).toBeHidden();
			await expect(landing.heldHandle(handle)).toBeVisible();
			await expect
				.poll(() => subjectsSentTo({ backend, email }))
				.toContain(emailCopy.receipt.subject(handle));
		});
	}

	test('the bar still names the held handle after a reload', async ({ page }) => {
		const landing = await openFromNav(page);
		const handle = uniqueHandle();

		await landing.reserve({ handle, email: uniqueEmail('waitlist-reload') });

		await expect(
			landing.claimLine({ key: 'landing.claim.done', params: { handle } })
		).toBeVisible();

		// The bar shows the browser's cached handle at once; the server's answer is what confirms it.
		const restored = page.waitForResponse((response) =>
			STATUS_PATH.test(new URL(response.url()).pathname)
		);

		await page.reload();

		const status = await restored;

		expect(status.status()).toBe(200);
		expect(await status.json()).toMatchObject({ handle });
		await expect(landing.heldHandle(handle)).toBeVisible();
	});
});

test.describe('the handle step', () => {
	test('a handle another visitor holds is taken', async ({ page, backend }) => {
		const handle = uniqueHandle();
		const held = await backend.reserveWaitlistHandle({
			handle,
			email: uniqueEmail('waitlist-holder')
		});

		expect(held.status(), await held.text()).toBe(200);

		const landing = await openFromNav(page);

		await landing.handleField.fill(handle);

		await expect(
			landing.claimLine({ key: 'landing.claim.taken', params: { handle } })
		).toBeVisible();

		await landing.capsuleContinue.click();

		await expect(landing.handleField).toBeVisible();
		await expect(landing.emailField).toHaveCount(0);
	});

	test('a reserved name is taken', async ({ page }) => {
		const landing = await openFromNav(page);

		await landing.handleField.fill(RESERVED_HANDLE);

		await expect(
			landing.claimLine({ key: 'landing.claim.taken', params: { handle: RESERVED_HANDLE } })
		).toBeVisible();

		await landing.capsuleContinue.click();

		await expect(landing.emailField).toHaveCount(0);
	});

	test('a handle taken while the email is typed sends the visitor back to it', async ({
		page,
		backend
	}) => {
		const landing = await openFromNav(page);
		const handle = uniqueHandle();

		await landing.chooseHandle(handle);

		const held = await backend.reserveWaitlistHandle({
			handle,
			email: uniqueEmail('waitlist-faster')
		});

		expect(held.status(), await held.text()).toBe(200);

		await landing.submitEmail(uniqueEmail('waitlist-slower'));

		await expect(
			landing.claimLine({ key: 'landing.claim.taken_meanwhile', params: { handle } })
		).toBeVisible();
		await expect(landing.handleField).toHaveValue(handle);
	});

	test('the field cleans the handle as it is typed', async ({ page }) => {
		const landing = await openFromNav(page);

		await landing.handleField.pressSequentially('Héllo.World_42!');

		await expect(landing.handleField).toHaveValue('helloworld42');

		const long = 'abcdefghijklmnopqrstuvwxyz';

		await landing.handleField.fill(long);

		await expect(landing.handleField).toHaveValue(long.slice(0, MAX_HANDLE_LENGTH));
	});

	test('a handle too short does not move on', async ({ page }) => {
		const landing = await openFromNav(page);

		await landing.handleField.fill('ab');

		await expect(
			landing.claimLine({ key: 'landing.claim.too_short', params: { min: MIN_HANDLE_LENGTH } })
		).toBeVisible();

		await landing.capsuleContinue.click();

		await expect(landing.handleField).toBeVisible();
		await expect(landing.emailField).toHaveCount(0);
	});
});

test.describe('the email step', () => {
	test('an address that is not one is refused before anything is sent', async ({ page }) => {
		const landing = await openFromNav(page);
		let sent = false;

		page.on('request', (request) => {
			sent ||= isReserve(request);
		});

		await landing.chooseHandle(uniqueHandle());
		await landing.submitEmail('not-an-email');

		await expect(landing.claimLine({ key: 'landing.claim.email_invalid' })).toBeVisible();
		expect(sent).toBe(false);
	});

	test('a disposable address is refused and mailed nothing', async ({ page, backend }) => {
		const landing = await openFromNav(page);
		const email = `${uniqueHandle()}@${DISPOSABLE_DOMAIN}`;

		await landing.chooseHandle(uniqueHandle());

		const answered = page.waitForResponse((response) => isReserve(response.request()));

		await landing.submitEmail(email);

		expect((await answered).status()).toBe(400);
		await expect(landing.claimLine({ key: 'landing.claim.email_not_accepted' })).toBeVisible();
		expect(await backend.outbox(email)).toEqual([]);
	});

	test('past the per-address limit the capsule says to wait', async ({ page, backend }) => {
		// Every reservation from this test's client address counts, the API's and the page's.
		for (let i = 0; i < WAITLIST_RESERVE_LIMIT_PER_TEN_MINUTES; i += 1) {
			const res = await backend.reserveWaitlistHandle({
				handle: `${uniqueHandle()}${i}`,
				email: uniqueEmail('waitlist-limit')
			});

			expect(res.status(), await res.text()).toBe(200);
		}

		const landing = await openFromNav(page);
		const answered = page.waitForResponse((response) => isReserve(response.request()));

		await landing.reserve({ handle: uniqueHandle(), email: uniqueEmail('waitlist-limit') });

		expect((await answered).status()).toBe(429);
		await expect(landing.claimLine({ key: 'landing.claim.rate_limited' })).toBeVisible();
	});
});

test.describe('the bot check', () => {
	test('a refused check says so, and a passing one then reserves', async ({
		page,
		backend,
		turnstile
	}) => {
		const landing = await openFromNav(page);
		const handle = uniqueHandle();
		const email = uniqueEmail('waitlist-bot');

		// The handle probe solved its own check already: only the reservation's token fails.
		await landing.chooseHandle(handle);
		turnstile.set('fail');

		const refused = page.waitForResponse((response) => isReserve(response.request()));

		await landing.submitEmail(email);

		expect((await refused).status()).toBe(403);
		await expect(landing.claimLine({ key: 'landing.claim.bot_check_failed' })).toBeVisible();

		turnstile.set('pass');
		await landing.capsuleClaim.click();

		await expect(
			landing.claimLine({ key: 'landing.claim.done', params: { handle } })
		).toBeVisible();
		await expect
			.poll(() => subjectsSentTo({ backend, email }))
			.toEqual([emailCopy.receipt.subject(handle)]);
	});

	test.describe('with Cloudflare unreachable', () => {
		test.use({ expectedApiFailures: [RESERVE_PATH] });

		test('the capsule says the check could not run', async ({ page, turnstile }) => {
			const landing = await openFromNav(page);

			await landing.chooseHandle(uniqueHandle());
			turnstile.set('unavailable');

			const answered = page.waitForResponse((response) => isReserve(response.request()));

			await landing.submitEmail(uniqueEmail('waitlist-bot'));

			expect((await answered).status()).toBe(503);
			await expect(landing.claimLine({ key: 'landing.claim.bot_check_failed' })).toBeVisible();
		});
	});
});

test('an invite link carries its referral into the reservation', async ({ page }) => {
	const landing = new LandingPage(page);
	const handle = uniqueHandle();

	await page.goto(`/i/${REFERRAL_CODE}`);

	await expect(landing.capsule).toBeVisible();

	const reserved = page.waitForRequest(isReserve);

	await landing.reserve({ handle, email: uniqueEmail('waitlist-invited') });

	expect((await reserved).postDataJSON()).toMatchObject({
		handle,
		source: 'link',
		referralCode: REFERRAL_CODE
	});
	await expect(landing.claimLine({ key: 'landing.claim.done', params: { handle } })).toBeVisible();
});

test("the receipt's remove link deletes the reservation and releases the handle", async ({
	page,
	backend
}) => {
	const landing = await openFromNav(page);
	const handle = uniqueHandle();
	const email = uniqueEmail('waitlist-remove');

	await landing.reserve({ handle, email });

	await expect(landing.claimLine({ key: 'landing.claim.done', params: { handle } })).toBeVisible();

	let removeLink: URL | undefined;

	await expect
		.poll(async () => {
			const receipt = (await backend.outbox(email)).find(
				({ subject }) => subject === emailCopy.receipt.subject(handle)
			);
			const [link] = receipt?.links ?? [];

			removeLink = isNullish(link) ? undefined : new URL(link);

			return removeLink?.pathname;
		})
		.toBe(PublicPath.WaitlistRemove);

	await page.goto(`${PublicPath.WaitlistRemove}${removeLink?.search ?? ''}`);

	await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');

	await page.getByRole('button', { name: enMessages['waitlist.remove.cta'] }).click();

	await expect(page.getByText(enMessages['waitlist.remove.done'])).toBeVisible();
	await expect.poll(() => subjectsSentTo({ backend, email })).toContain(emailCopy.removed.subject);

	await page.goto('/');

	await landing.waitForLanding();

	await expect(landing.heldHandle(handle)).toHaveCount(0);

	await landing.claimButton.click();
	await landing.handleField.fill(handle);

	await expect(landing.claimLine({ key: 'landing.claim.free', params: { handle } })).toBeVisible();
});
