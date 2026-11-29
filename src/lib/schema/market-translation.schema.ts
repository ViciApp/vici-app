import { PrincipalTextSchema } from '@dfinity/zod-schemas';
import * as z from 'zod';

/**
 * Locale id on the wire, a plain `z.string()`: the API owns the check and
 * rejects, at write time, any id outside its registered locale list
 * (`backend/src/markets/locales.ts`, kept equal to `REGISTERED_LOCALE_IDS` in
 * [src/lib/constants/locale.constants.ts](src/lib/constants/locale.constants.ts)
 * by the shared-drift test).
 */
const AppLocaleSchema = z.string();

/**
 * Per-outcome translation entry. `id` is the on-chain outcome id and `title`
 * is the translated outcome title.
 */
const OutcomeTranslationSchema = z.strictObject({
	id: z.string(),
	title: z.string()
});

export const MarketTranslationInputSchema = z.strictObject({
	title: z.string(),
	description: z.string(),
	resolution: z.string(),
	outcomes: z.array(OutcomeTranslationSchema).default([])
});

export const MarketTranslationSchema = z.strictObject({
	seriesId: z.string(),
	locale: AppLocaleSchema,
	title: z.string(),
	description: z.string(),
	resolution: z.string(),
	outcomes: z.array(OutcomeTranslationSchema).default([]),
	updatedAt: z.number(),
	updatedBy: PrincipalTextSchema
});
