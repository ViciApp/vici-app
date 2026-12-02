import { t, type MessageKey } from '../../src/lib/utils/i18n.utils';

/** A line of the English catalog, with its parameters filled in as the app fills them. */
export const enMessage = ({
	key,
	params
}: {
	key: MessageKey;
	params?: Record<string, string | number>;
}): string => t({ locale: 'en', key, params });
