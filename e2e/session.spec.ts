import { AppPage, uniqueEmail, uniqueHandle } from './pages/app.page';
import { apiUrl, expect, test, type MeBody } from './support/fixtures';

const SIGNED_IN_ENGINE_READ = /^\/api\/v1\/engine\//;

/**
 * A team member's session from start to end. Sign-up is the email one-time
 * code on `/team`: the API mints the account on the verified address, and the
 * app sends that handle-less account to the `/signup` handle step, which writes
 * the claimed handle onto the new profile. Sign-out revokes the session on the
 * server, not just in the tab.
 */
test.describe('session', () => {
	test('a new user signs up with a code and lands in the app with the claimed handle', async ({
		page,
		backend
	}) => {
		const app = new AppPage(page);
		const email = uniqueEmail('signup');
		const handle = uniqueHandle();

		await app.signUp({ email, handle, backend });

		await expect(page).toHaveURL(/\/flow$/);

		// The session is the cookie the verify response set, and it resolves to
		// an account holding exactly this email identity.
		const me = await page.request.get(apiUrl('/api/v1/me'));

		expect(me.status()).toBe(200);
		expect(((await me.json()) as MeBody).user.identities).toEqual([{ provider: 'email', email }]);

		await page.goto('/profile');

		await expect(app.profileHandle).toHaveText(`@${handle}`);
	});

	test('the handle is cleaned to the rule as it is typed and claimed cleaned', async ({
		page,
		backend
	}) => {
		const app = new AppPage(page);
		const handle = uniqueHandle();
		const typed = `${handle.slice(0, 3).toUpperCase()}.${handle.slice(3)}`;

		await app.signUp({ email: uniqueEmail('signupclean'), handle: typed, backend });

		await page.goto('/profile');

		await expect(app.profileHandle).toHaveText(`@${handle}`);
	});
});

test.describe('session: sign-out', () => {
	// A signed-in read that a poller sends while the revoke is in flight
	// reaches the API after it and is refused by the session guard: 401
	// `unauthenticated`, which every engine route answers before it asks the
	// engine. The app takes that refusal as the session being gone, which it
	// is. Only that status is excused: an engine read failing any other way
	// still fails this test.
	test.use({ expectedApiFailures: [{ path: SIGNED_IN_ENGINE_READ, status: 401 }] });

	test('signing out revokes the session and gates the app again', async ({ page, backend }) => {
		const app = new AppPage(page);

		await app.signUp({ email: uniqueEmail('signout'), handle: uniqueHandle(), backend });

		await app.signOut();

		await expect(page).toHaveURL((url) => url.pathname === '/');

		expect((await page.request.get(apiUrl('/api/v1/me'))).status()).toBe(401);

		await page.goto('/dash');

		await expect(page).toHaveURL((url) => url.pathname === '/');
	});
});
