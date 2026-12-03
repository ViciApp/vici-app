// What the E2E server keeps of a sent email, for the specs. Import-free: the
// Playwright specs import this module too.

const LINK_PATTERN = /https?:\/\/\S+/g;

/** A sent message as a spec reads it: never the body copy, only its subject
 * and the links a recipient would follow (the waitlist's remove link). */
export interface E2eOutboxMessage {
	subject: string;
	links: string[];
}

export const e2eOutboxMessage = ({
	subject,
	text
}: {
	subject: string;
	text: string;
}): E2eOutboxMessage => ({ subject, links: text.match(LINK_PATTERN) ?? [] });
