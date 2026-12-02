import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { E2E_LANDING_DECK_SERIES, E2E_OPEN_SERIES } from '../backend/e2e/fixtures';
import { LANDING_DECK_SERIES } from '../src/lib/constants/landing.constants';
import { expect, test } from './support/fixtures';

/**
 * The fake engine must serve every market the landing names: a series it
 * lacks is an engine 404 or an empty card, which fails every spec that opens
 * the landing. When the deck rotates, or a landing constant names a new
 * series, update the fixture too.
 */

const CONSTANTS_DIR = fileURLToPath(new URL('../src/lib/constants/', import.meta.url));

const SERIES_ID = /\b[0-9a-f]{64}\b/g;

/** Every registry series id written in a landing constants module. */
const landingSeriesIds = (): string[] =>
	readdirSync(CONSTANTS_DIR)
		.filter((file) => /^landing.*\.constants\.ts$/.test(file))
		.flatMap((file) => readFileSync(`${CONSTANTS_DIR}${file}`, 'utf8').match(SERIES_ID) ?? []);

test('the fake engine serves the curated deck, in deck order and priced', () => {
	expect(E2E_LANDING_DECK_SERIES.map(({ seriesId }) => seriesId)).toEqual(
		LANDING_DECK_SERIES.map(({ seriesId }) => seriesId)
	);

	for (const { seriesId, yesPercent } of E2E_LANDING_DECK_SERIES) {
		expect(yesPercent, seriesId).toBeDefined();
	}
});

test('the fake engine serves, open, every series a landing constant names', () => {
	const ids = landingSeriesIds();
	const open = new Set(E2E_OPEN_SERIES.map(({ seriesId }) => seriesId));

	expect(ids.length).toBeGreaterThan(0);

	for (const id of ids) {
		expect(open.has(id), id).toBe(true);
	}
});
