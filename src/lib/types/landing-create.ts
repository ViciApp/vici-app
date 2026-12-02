/** A new market's draft, written out for the ready card: every value already as the visitor reads it. */
export interface LandingCreateDraft {
	question: string;
	circle: boolean;
	/** The closing day, formatted ("Sat 6 Dec"). */
	day: string;
	source: string;
	/** The category's label. */
	category: string;
	/** The friends picked: asked to back it, or allowed to call it in a circle. */
	invited: string[];
}
