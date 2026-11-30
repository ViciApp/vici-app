import { clearSession, getSessionUser } from '#lib/api-client/session.ts';
import { nonNullish } from '@dfinity/utils';

/**
 * "Is someone signed in" probe for loaders that only gate work on it. The
 * session is an HttpOnly cookie mirrored into `sessionStore`, so there is
 * never a local identity to read.
 */
export const isSignedIn = (): Promise<boolean> => Promise.resolve(nonNullish(getSessionUser()));

/**
 * Owner key of the signed-in user: the session account id (the key `owner`
 * fields and activity keys carry). `undefined` when signed out.
 */
export const getSignedInOwner = (): Promise<string | undefined> =>
	Promise.resolve(getSessionUser()?.id);

/**
 * Sign-out for surfaces outside the auth shell (the settings page's sign-out
 * and the account return gate). Revokes the cookie session server-side, which
 * the app shell observes through `sessionStore` and folds into a cleared
 * `userStore`.
 */
export const signOut = async (): Promise<void> => {
	// clearSession clears the local session store in a finally, so the
	// user is signed out locally even when the server revoke call fails;
	// throwing here would strand callers on authBusy for a session that is
	// already gone. Log and continue instead.
	try {
		await clearSession();
	} catch (e: unknown) {
		console.warn('sign-out revoke failed (local session already cleared)', e);
	}
};
