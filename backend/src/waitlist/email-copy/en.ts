// The waitlist's emails in English, the shape every other locale's copy is
// typed against (`WaitlistEmailCopy`), so a missing line is a type error.
// Figures (the hold) arrive as parameters from the constants the server
// enforces, never as literals in the copy.

import { isNullish } from '@dfinity/utils';

export const en = {
	receipt: {
		subject: (handle: string) => `@${handle} is yours, you're on the waitlist`,
		held: (handle: string) =>
			`@${handle} is held for you on the VICI waitlist. Nobody else can take it.`,
		next: 'We let people in from the waitlist in batches. When it is your turn we email you, and you create your account with this address to keep the handle.',
		hold: (months: number) =>
			`The hold lasts ${months} months; before it ends we ask you to confirm you still want it.`,
		notYou:
			"Didn't reserve it? Someone may have typed your address by mistake: the link below removes the reservation, and nothing else is kept."
	},
	attempt: {
		subject: 'Someone asked for a VICI handle with your address',
		body: (tried: string, held: string) =>
			`Someone asked to reserve @${tried} on the VICI waitlist with this address, which already holds @${held}. Nothing changed: @${held} is still yours. If it was you, change it from the browser you reserved with, or remove @${held} with its link and reserve again.`
	},
	removed: {
		subject: "You're off the VICI waitlist",
		body: (handle: string | undefined) =>
			isNullish(handle)
				? 'Your waitlist reservation is deleted, with everything we held for it.'
				: `@${handle} is released and your waitlist reservation is deleted, with everything we held for it.`
	},
	footer: {
		remove: 'Remove me from the waitlist'
	}
};

export type WaitlistEmailCopy = typeof en;
