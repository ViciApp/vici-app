import type { AppLocale } from '#lib/constants/locale.constants.ts';
import type { CallSide } from '#lib/types/market.ts';
import { t, type MessageKey } from '#lib/utils/i18n.utils.ts';

const CALL_SIDE_KEYS: Record<CallSide, MessageKey> = {
	YES: 'outcome.yes',
	NO: 'outcome.no'
};

/** The word a call's side reads as in copy ("Yes" / "No"), never the raw `YES` / `NO`. */
export const callSideLabel = ({ side, locale }: { side: CallSide; locale: AppLocale }): string =>
	t({ locale, key: CALL_SIDE_KEYS[side] });
