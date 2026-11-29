import { marketCoverUrl } from '#lib/utils/market-cover.utils.ts';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

describe('market-cover.utils', () => {
	describe('marketCoverUrl', () => {
		it('keeps a cover from the app cover folder', () => {
			assert.equal(marketCoverUrl('/markets/covers/gta-vi.webp'), '/markets/covers/gta-vi.webp');
			assert.equal(marketCoverUrl('/markets/covers/barca.jpg'), '/markets/covers/barca.jpg');
		});

		it('drops a series with no banner', () => {
			assert.equal(marketCoverUrl(undefined), undefined);
			assert.equal(marketCoverUrl(''), undefined);
		});

		it('drops a picture from another host', () => {
			assert.equal(marketCoverUrl('https://example.com/markets/covers/x.webp'), undefined);
			assert.equal(marketCoverUrl('//example.com/markets/covers/x.webp'), undefined);
		});

		it('drops a path that leaves the cover folder or is not a picture', () => {
			assert.equal(marketCoverUrl('/markets/covers/../secret.webp'), undefined);
			assert.equal(marketCoverUrl('/markets/covers/sub/x.webp'), undefined);
			assert.equal(marketCoverUrl('/markets/covers/x.svg'), undefined);
			assert.equal(marketCoverUrl('/markets/covers/X.webp'), undefined);
			assert.equal(marketCoverUrl('/markets/covers/x.webp?y=1'), undefined);
		});
	});
});
