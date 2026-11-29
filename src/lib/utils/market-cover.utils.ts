import {
	MARKET_COVER_DIR,
	MARKET_COVER_FILE_PATTERN
} from '#lib/constants/market-cover.constants.ts';
import { isNullish } from '@dfinity/utils';

/**
 * The cover picture of a series from its registry `banner_url`, or
 * `undefined` when it has none or names anything but a file in the app's own
 * cover folder.
 */
export const marketCoverUrl = (bannerUrl: string | undefined): string | undefined => {
	if (isNullish(bannerUrl) || !bannerUrl.startsWith(MARKET_COVER_DIR)) {
		return;
	}

	const file = bannerUrl.slice(MARKET_COVER_DIR.length);

	return MARKET_COVER_FILE_PATTERN.test(file) ? bannerUrl : undefined;
};
