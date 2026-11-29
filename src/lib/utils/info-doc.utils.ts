import type { AppLocale } from '#lib/constants/locale.constants.ts';
import type { InfoDoc } from '#lib/types/info-doc.ts';
import { t } from '#lib/utils/i18n.utils.ts';

/**
 * The title of an info doc: literal for legal docs, localized for help docs.
 * The doc page header and every link that opens a doc read it here, so a
 * link never names a page differently from the page itself.
 */
export const infoDocTitle = ({ doc, locale }: { doc: InfoDoc; locale: AppLocale }): string =>
	'title' in doc ? doc.title : t({ locale, key: doc.titleKey });
