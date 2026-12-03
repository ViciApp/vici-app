/** A UTC `YYYY-MM` month anchor, the shape every `monthAnchorFromMs` output has. */
export const MONTH_ANCHOR_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

/**
 * The UTC `YYYY-MM` anchor of the month containing `ms`: the key of every
 * monthly doc (affiliation stats, user monthly stats, tournaments). UTC so
 * the API (whose `monthAnchorFromMs` is UTC too) and every browser agree on
 * the month around a rollover, whatever their time zone.
 */
export const monthAnchorFromMs = (ms: number): string => {
	const d = new Date(ms);
	const year = d.getUTCFullYear();
	const month = (d.getUTCMonth() + 1).toString().padStart(2, '0');

	return `${year}-${month}`;
};

/**
 * The anchor of the UTC month before the one containing `nowMs`: the last
 * completed month, whose podium is claimable.
 */
export const previousMonthAnchor = (nowMs: number = Date.now()): string => {
	const d = new Date(nowMs);
	d.setUTCDate(1);
	d.setUTCHours(0, 0, 0, 0);
	d.setUTCMonth(d.getUTCMonth() - 1);

	return monthAnchorFromMs(d.getTime());
};

/** The first UTC instant of a `YYYY-MM` anchor's month, in ms: the moment the month opens. */
export const monthAnchorStartMs = (monthAnchor: string): number => {
	const [year, month] = monthAnchor.split('-');

	return Date.UTC(Number(year), Number(month) - 1, 1);
};

/**
 * The first UTC instant after a `YYYY-MM` anchor's month, in ms: the moment
 * the month closes.
 */
export const monthEndMs = (monthAnchor: string): number => {
	const [year, month] = monthAnchor.split('-');

	return Date.UTC(Number(year), Number(month), 1);
};
