export enum AppPath {
	/**
	 * Canonical signed-in entry, the markets listing. Cold-load on `/`
	 * redirects here once the auth handshake resolves a session; in-app nav
	 * links to "Home" (Markets tab) target this path directly to avoid a
	 * `/ → /app` double-bounce flicker.
	 */
	Home = '/app',
	Markets = '/markets',
	Profile = '/profile',
	Album = '/profile/album',
	Wallet = '/wallet',
	Admin = '/admin',
	AdminAccess = '/admin/access',
	AdminMarkets = '/admin/markets',
	AdminResolutions = '/admin/resolutions',
	AdminVxp = '/admin/vxp',
	AdminHaptics = '/admin/haptics',
	Dash = '/dash',
	DashTransactions = '/dash/transactions',
	Portfolio = '/portfolio',
	Arena = '/arena',
	Flow = '/flow',
	Calibration = '/calibration',
	Settings = '/settings',
	AccountSettings = '/settings/account',
	Notifications = '/notifications'
}

/**
 * The receiving page of a challenge link, `/c/<id>`: public, and the id is all it reads from the
 * URL. Kept beside {@link PublicPath} because it carries a parameter.
 */
export const CHALLENGE_PATH = '/c';

/** The receiving page of one challenge link. */
export const challengePagePath = (id: string): string => `${CHALLENGE_PATH}/${id}`;

/**
 * Public surfaces: accessible without an authenticated session.
 * The (app) layout gate redirects unauthenticated users to
 * `signedOutHomePath()` (the landing where sign-in is team-only, `/signin`
 * on the legacy build) unless they're already on a path in this set.
 *
 * `SignIn` is the legacy build's landing surface for unauthenticated users;
 * `SignUp` hosts the pre-sign-in onboarding flow (). `/auth/...`
 * is the OAuth callback path used by `signInWithGoogle` and friends.
 */
export enum PublicPath {
	SignIn = '/signin',
	SignUp = '/signup',
	/**
	 * The team's sign-in while sign-in is team-only: linked from no page,
	 * `noindex`, absent from the sitemap. The public `/signin` and `/signup`
	 * send a signed-out visitor to the landing instead.
	 */
	Team = '/team',
	/**
	 * The root: the signed-out landing page. A signed-in session is sent on
	 * to Flow from there. `/about` and `/welcome`, earlier addresses of the
	 * marketing page, redirect to it.
	 */
	Landing = '/',
	Info = '/info',
	/** The emailed "remove me" link of the waitlist: deletes a reservation without signing in. */
	WaitlistRemove = '/waitlist/remove'
}
