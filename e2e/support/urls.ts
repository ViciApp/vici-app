/**
 * Origins of the two local servers the E2E suite boots (see
 * `playwright.config.ts`). `localhost` for both, not `127.0.0.1`: the
 * session cookie is host-only, and the SPA and the API must share a host for
 * the browser to send it on the API's credentialed requests.
 *
 * `E2E_APP_PORT` and `E2E_API_PORT` move them, so two worktrees can run the
 * suite side by side without one testing the other's servers.
 */
const DEFAULT_APP_PORT = '4173';

const DEFAULT_API_PORT = '8787';

export const E2E_APP_URL = `http://localhost:${process.env.E2E_APP_PORT ?? DEFAULT_APP_PORT}`;

export const E2E_API_URL = `http://localhost:${process.env.E2E_API_PORT ?? DEFAULT_API_PORT}`;
