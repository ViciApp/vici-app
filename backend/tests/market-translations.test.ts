// Market translation overlays: locale validation, upsert-in-place, the
// per-series listing, and the bounded bulk read the markets surfaces drive.

import { beforeAll, describe, expect, test } from 'bun:test';
import { randomBytes } from 'node:crypto';
import type { AuthedUser } from '../src/auth/guard';
import { app } from '../src/index';
import { MARKET_SERIES_ID_MAX_LENGTH } from '../src/lib/constants';
import {
	MARKET_LABEL_MAX_LENGTH,
	MARKET_LIST_MAX_ITEMS,
	MARKET_TEXT_MAX_LENGTH,
	MarketValidationError
} from '../src/markets/curator';
import { LOCALE_ID_MAX_LENGTH, REGISTERED_LOCALE_IDS } from '../src/markets/locales';
import {
	getMarketTranslation,
	listMarketTranslations,
	listMarketTranslationsForLocales,
	MAX_BULK_SERIES_IDS,
	upsertMarketTranslation
} from '../src/markets/translations';
import { createTestUser, ensureMigrated } from './helpers/auth';
import { dbAvailable } from './helpers/setup';

const uniqueSeriesId = (): string => `srs_${randomBytes(6).toString('hex')}`;

const text = (length: number): string => 'a'.repeat(length);

describe.if(dbAvailable)('market translations', () => {
	let admin: AuthedUser;

	beforeAll(async () => {
		await ensureMigrated();
		admin = { id: await createTestUser('admin'), role: 'admin' };
	});

	test('upsert persists and overwrites in place', async () => {
		const seriesId = uniqueSeriesId();

		const first = await upsertMarketTranslation({
			user: admin,
			seriesId,
			locale: 'it',
			body: {
				title: 'Titolo',
				description: 'Descrizione',
				resolution: 'Risoluzione',
				outcomes: [{ id: 'yes', title: 'Si' }]
			}
		});

		expect(first.locale).toBe('it');
		expect(first.outcomes).toEqual([{ id: 'yes', title: 'Si' }]);

		const second = await upsertMarketTranslation({
			user: admin,
			seriesId,
			locale: 'it',
			body: { title: 'Titolo 2', description: 'D2', resolution: 'R2' }
		});

		expect(second.title).toBe('Titolo 2');
		expect(second.outcomes).toEqual([]);

		const read = await getMarketTranslation({ seriesId, locale: 'it' });

		expect(read?.title).toBe('Titolo 2');
	});

	test('rejects an unregistered locale on read and write', async () => {
		const seriesId = uniqueSeriesId();

		await expect(
			upsertMarketTranslation({
				user: admin,
				seriesId,
				locale: 'xx',
				body: { title: 't', description: 'd', resolution: 'r' }
			})
		).rejects.toThrow('Unsupported locale');

		await expect(getMarketTranslation({ seriesId, locale: 'xx' })).rejects.toThrow(
			'Unsupported locale'
		);
	});

	test('rejects non-string body fields and malformed outcomes', async () => {
		const seriesId = uniqueSeriesId();

		await expect(
			upsertMarketTranslation({
				user: admin,
				seriesId,
				locale: 'de',
				body: { title: 1, description: 'd', resolution: 'r' }
			})
		).rejects.toThrow('must be strings');

		await expect(
			upsertMarketTranslation({
				user: admin,
				seriesId,
				locale: 'de',
				body: { title: 't', description: 'd', resolution: 'r', outcomes: [{ id: 1 }] }
			})
		).rejects.toThrow('outcomes entries');
	});

	test('per-series listing returns every stored locale', async () => {
		const seriesId = uniqueSeriesId();

		for (const locale of ['it', 'de', 'pt-BR']) {
			await upsertMarketTranslation({
				user: admin,
				seriesId,
				locale,
				body: { title: `t-${locale}`, description: 'd', resolution: 'r' }
			});
		}

		const items = await listMarketTranslations({ seriesId });

		expect(items.map(({ locale }) => locale).sort()).toEqual(['de', 'it', 'pt-BR']);
	});

	test('bulk read filters to the requested cartesian product and drops bad locales', async () => {
		const a = uniqueSeriesId();
		const b = uniqueSeriesId();

		await upsertMarketTranslation({
			user: admin,
			seriesId: a,
			locale: 'it',
			body: { title: 'a-it', description: 'd', resolution: 'r' }
		});
		await upsertMarketTranslation({
			user: admin,
			seriesId: a,
			locale: 'fr',
			body: { title: 'a-fr', description: 'd', resolution: 'r' }
		});
		await upsertMarketTranslation({
			user: admin,
			seriesId: b,
			locale: 'it',
			body: { title: 'b-it', description: 'd', resolution: 'r' }
		});

		const items = await listMarketTranslationsForLocales({
			seriesIds: [a, b],
			locales: ['it', 'xx']
		});

		expect(items.map(({ title }) => title).sort()).toEqual(['a-it', 'b-it']);
	});

	test('bulk read caps the series fan-out at 200 ids', async () => {
		const translated = uniqueSeriesId();

		await upsertMarketTranslation({
			user: admin,
			seriesId: translated,
			locale: 'es',
			body: { title: 'capped', description: 'd', resolution: 'r' }
		});

		// The translated id sits past the cap, so the truncated read misses it.
		const padding = Array.from({ length: 200 }, () => uniqueSeriesId());
		const items = await listMarketTranslationsForLocales({
			seriesIds: [...padding, translated],
			locales: ['es']
		});

		expect(items).toEqual([]);
	});

	test('caps every curator string and the outcome list', async () => {
		const seriesId = uniqueSeriesId();
		const write = (body: Record<string, unknown>) =>
			upsertMarketTranslation({ user: admin, seriesId, locale: 'it', body });
		const base = { title: 't', description: 'd', resolution: 'r' };
		const outcome = { id: 'yes', title: 'Si' };

		await write({
			title: text(MARKET_LABEL_MAX_LENGTH),
			description: text(MARKET_TEXT_MAX_LENGTH),
			resolution: text(MARKET_TEXT_MAX_LENGTH),
			outcomes: Array.from({ length: MARKET_LIST_MAX_ITEMS }, () => outcome)
		});

		const refused: Record<string, unknown>[] = [
			{ ...base, title: text(MARKET_LABEL_MAX_LENGTH + 1) },
			{ ...base, description: text(MARKET_TEXT_MAX_LENGTH + 1) },
			{ ...base, resolution: text(MARKET_TEXT_MAX_LENGTH + 1) },
			{ ...base, outcomes: Array.from({ length: MARKET_LIST_MAX_ITEMS + 1 }, () => outcome) },
			{ ...base, outcomes: [{ id: text(MARKET_LABEL_MAX_LENGTH + 1), title: 'Si' }] },
			{ ...base, outcomes: [{ id: 'yes', title: text(MARKET_LABEL_MAX_LENGTH + 1) }] }
		];

		for (const body of refused) {
			await expect(write(body)).rejects.toThrow(MarketValidationError);
		}

		expect((await getMarketTranslation({ seriesId, locale: 'it' }))?.title).toBe(
			text(MARKET_LABEL_MAX_LENGTH)
		);
	});
});

describe.if(dbAvailable)('bulk translation route bounds', () => {
	beforeAll(async () => {
		await ensureMigrated();
	});

	const bulkRead = async (body: { seriesIds: string[]; locales: string[] }): Promise<Response> =>
		await app.handle(
			new Request('http://localhost/api/v1/markets/translations/query', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify(body)
			})
		);

	const ids = (count: number): string[] => Array.from({ length: count }, () => uniqueSeriesId());

	test('takes the chunk the app sends, with every registered locale', async () => {
		const response = await bulkRead({
			seriesIds: [...ids(MAX_BULK_SERIES_IDS - 1), text(MARKET_SERIES_ID_MAX_LENGTH)],
			locales: [...REGISTERED_LOCALE_IDS]
		});

		expect(response.status).toBe(200);
	});

	test('refuses more ids, a longer id, more locales or a longer locale', async () => {
		const refused = [
			{ seriesIds: ids(MAX_BULK_SERIES_IDS + 1), locales: ['it'] },
			{ seriesIds: [text(MARKET_SERIES_ID_MAX_LENGTH + 1)], locales: ['it'] },
			{ seriesIds: ids(1), locales: [...REGISTERED_LOCALE_IDS, 'it'] },
			{ seriesIds: ids(1), locales: [text(LOCALE_ID_MAX_LENGTH + 1)] }
		];

		for (const body of refused) {
			expect((await bulkRead(body)).status).toBe(400);
		}
	});
});
