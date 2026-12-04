/**
 * Test IDs for end-to-end tests.
 *
 * Components that need to be addressable from Playwright should get a
 * `data-tid={TestId.X}` attribute. Playwright is configured with
 * `testIdAttribute: 'data-tid'` (see `playwright.config.ts`), so tests can
 * use `page.getByTestId(TestId.X)`.
 *
 * Keep this enum minimal: only add an entry when an E2E test references it.
 * See `docs/ai/frontend/testing.md` for the broader testing policy.
 */
export enum TestId {
	AppMain = 'app-main',
	SignInDev = 'sign-in-dev',
	// The signed-in account control in the app chrome; the desktop nav
	// profile handle and the mobile pillnav profile tab both carry it, so
	// `[data-tid="user-menu"]:visible` resolves to whichever one the current
	// viewport renders.
	UserMenu = 'user-menu',
	// Settings sign-out: the reveal button, then the destructive confirm.
	SignOutButton = 'sign-out-button',
	Logout = 'logout',
	MarketFeed = 'market-feed',
	MarketCard = 'market-card',
	MarketCardSkeleton = 'market-card-skeleton',
	PrincipalDisplay = 'principal-display',
	// The Flow deck's shell (`FlowMode`), mounted only for a session.
	FlowMode = 'flow-mode',
	// The line a challenge link opens the landing with.
	LandingChallengeLine = 'landing-challenge-line',
	// The landing's title cover, up only while it plays.
	LandingCover = 'landing-cover',
	// The landing deck's card in hand: only the top card carries it, never the
	// one under it or one still flying off.
	LandingDeckCard = 'landing-deck-card',
	// The two faces of a deck card: the front's text block and the back.
	LandingDeckCardBack = 'landing-deck-card-back',
	LandingDeckCardFront = 'landing-deck-card-front',
	// The hand that introduces the deck's gesture on a first visit.
	LandingDeckHand = 'landing-deck-hand',
	// The deck's "your turn" hint line. Hidden from assistive tech while it is
	// off, so no role reaches it.
	LandingDeckHint = 'landing-deck-hint',
	// The Markets detail's bottom sheet on phones: its drag handle and the
	// scrim over the board. Both are hidden from assistive tech, so no role
	// reaches them.
	LandingMarketsSheetHandle = 'landing-markets-sheet-handle',
	LandingMarketsSheetScrim = 'landing-markets-sheet-scrim',
	// A landing live room: its control bar (live marker, Invite, hide video,
	// expand, ×), its footage, the open Moment, the squad and the call bar on
	// the anchor question. Each holds Yes / No or buttons named like another
	// part's, so a role alone does not tell them apart.
	LandingLiveRoomBar = 'landing-live-room-bar',
	LandingLiveFootage = 'landing-live-footage',
	LandingLiveMoment = 'landing-live-moment',
	LandingLiveSquad = 'landing-live-squad',
	LandingLiveCallBar = 'landing-live-call-bar',
	// Onboarding (`/signup`): the outer wrapper, the handle input, the skip
	// escape, and the primary CTA (claim / finish).
	Onboarding = 'onboarding',
	OnboardingHandleInput = 'onboarding-handle-input',
	OnboardingHandleSkip = 'onboarding-handle-skip',
	OnboardingPrimary = 'onboarding-primary',
	// Legacy-build moved screen: the surface (on `/signup`, or the overlay after
	// a sign-in with no profile), its new-app link, and its sign-in escape.
	// Admin resolutions page (`/admin/resolutions`): the pending-list and
	// history sections, the list's search input, each pending market card
	// (also tagged with `data-market-id` so a specific market is
	// addressable), its YES / NO resolve buttons, and the confirm dialog
	// with its cancel / confirm controls.
	AdminResolutionList = 'admin-resolution-list',
	AdminResolutionHistory = 'admin-resolution-history',
	AdminResolutionSearch = 'admin-resolution-search',
	AdminResolutionCard = 'admin-resolution-card',
	AdminResolutionResolveYes = 'admin-resolution-resolve-yes',
	AdminResolutionResolveNo = 'admin-resolution-resolve-no',
	AdminResolutionConfirmDialog = 'admin-resolution-confirm-dialog',
	AdminResolutionConfirmCancel = 'admin-resolution-confirm-cancel',
	AdminResolutionConfirmCta = 'admin-resolution-confirm-cta'
}
