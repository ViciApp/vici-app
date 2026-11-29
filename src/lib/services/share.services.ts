import { localeStore } from '#lib/stores/locale.store.ts';
import { notificationsStore } from '#lib/stores/notification.store.ts';
import { writeToClipboard } from '#lib/utils/clipboard.utils.ts';
import { t } from '#lib/utils/i18n.utils.ts';
import { isNullish } from '@dfinity/utils';
import { get } from 'svelte/store';

/**
 * The one "sharing failed" toast for every share surface. A user-cancelled
 * share sheet (`AbortError`) is not a failure: callers skip this for it.
 * Locale is sampled at call time from `localeStore`.
 */
export const notifyShareFailed = (): void => {
	const locale = get(localeStore);

	notificationsStore.add({
		title: t({ locale, key: 'market.detail.share.failed_title' }),
		message: t({ locale, key: 'market.detail.share.failed' }),
		type: 'error'
	});
};

/**
 * Whether a share failed only because the person dismissed the sheet. A
 * dismissed sheet rejects with a `DOMException` that is not an `Error`
 * instance everywhere, so `name` / `message` are read off any object.
 */
export const isShareAbort = (err: unknown): boolean => {
	if (isNullish(err) || typeof err !== 'object') {
		return false;
	}

	const { name, message } = err as { name?: unknown; message?: unknown };

	return (
		name === 'AbortError' ||
		(typeof message === 'string' && message.toLowerCase().includes('abort'))
	);
};

export type ShareOutcome = 'shared' | 'copied' | 'dismissed' | 'failed';

/**
 * Share a line and a link: the device's share sheet on a touch screen,
 * else the line and the link copied together. A failure shows the one
 * "sharing failed" toast; a dismissed sheet does not.
 */
export const shareLineOrCopy = async ({
	text,
	url
}: {
	text: string;
	url: string;
}): Promise<ShareOutcome> => {
	if (typeof navigator.share === 'function' && matchMedia('(pointer: coarse)').matches) {
		try {
			await navigator.share({ title: 'VICI', text, url });

			return 'shared';
		} catch (err: unknown) {
			if (isShareAbort(err)) {
				return 'dismissed';
			}

			notifyShareFailed();

			return 'failed';
		}
	}

	if (await writeToClipboard(`${text} ${url}`)) {
		return 'copied';
	}

	notifyShareFailed();

	return 'failed';
};
