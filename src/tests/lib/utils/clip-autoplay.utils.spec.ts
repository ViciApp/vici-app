import { ClipAutoplay, ClipAutoplayPage } from '#lib/utils/clip-autoplay.utils.ts';
import { nonNullish } from '@dfinity/utils';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

const refusal = (): DOMException => new DOMException('autoplay refused', 'NotAllowedError');

const flush = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));

const setup = ({
	refuse,
	page = new ClipAutoplayPage()
}: {
	refuse: () => boolean;
	page?: ClipAutoplayPage;
}) => {
	const log: string[] = [];
	let gesture: (() => void) | undefined;

	const media = {
		play: (): Promise<void> => {
			log.push('play');

			return refuse() ? Promise.reject(refusal()) : Promise.resolve();
		},
		pause: (): void => {
			log.push('pause');
		}
	};

	const clip = new ClipAutoplay({
		page,
		media,
		listen: (onGesture) => {
			gesture = onGesture;

			return () => {
				gesture = undefined;
			};
		}
	});

	return {
		clip,
		log,
		listening: (): boolean => nonNullish(gesture),
		tap: (): void => gesture?.()
	};
};

describe('ClipAutoplay', () => {
	it('plays and pauses as asked, listening for nothing while the browser allows it', async () => {
		const { clip, log, listening } = setup({ refuse: () => false });

		clip.set(true);
		await flush();
		clip.set(false);

		assert.deepEqual(log, ['play', 'pause']);
		assert.equal(listening(), false);
	});

	it('starts a refused clip on the next gesture and stops listening once it plays', async () => {
		let locked = true;
		const { clip, log, listening, tap } = setup({ refuse: () => locked });

		clip.set(true);
		await flush();

		assert.equal(listening(), true);

		locked = false;
		tap();
		await flush();

		assert.deepEqual(log, ['play', 'play']);
		assert.equal(listening(), false);
	});

	it('keeps listening while the browser still refuses the start', async () => {
		const { clip, listening, tap } = setup({ refuse: () => true });

		clip.set(true);
		await flush();
		tap();
		await flush();

		assert.equal(listening(), true);
	});

	it('starts and pauses at once on a gesture while the clip should rest, so its next start goes through', async () => {
		let locked = true;
		const { clip, log, listening, tap } = setup({ refuse: () => locked });

		clip.set(true);
		await flush();
		clip.set(false);

		locked = false;
		tap();
		await flush();

		assert.deepEqual(log, ['play', 'pause', 'play', 'pause']);
		assert.equal(listening(), false);

		clip.set(true);
		await flush();

		assert.deepEqual(log, ['play', 'pause', 'play', 'pause', 'play']);
		assert.equal(listening(), false);
	});

	it('keeps waiting when the start on a gesture while resting is still refused', async () => {
		const { clip, listening, tap } = setup({ refuse: () => true });

		clip.set(true);
		await flush();
		clip.set(false);
		tap();
		await flush();

		assert.equal(listening(), true);
	});

	it('does not wait for a gesture when the start fails for another reason', async () => {
		let listened = false;
		const clip = new ClipAutoplay({
			page: new ClipAutoplayPage(),
			media: {
				play: () => Promise.reject(new DOMException('no source', 'NotSupportedError')),
				pause: () => {}
			},
			listen: () => {
				listened = true;

				return () => {};
			}
		});

		clip.set(true);
		await flush();

		assert.equal(listened, false);
	});

	it('stops listening when destroyed, also for a refusal that lands after', async () => {
		const { clip, listening } = setup({ refuse: () => true });

		clip.set(true);
		clip.destroy();
		await flush();

		assert.equal(listening(), false);
	});

	it('once a clip is refused, a clip that should not play yet is allowed on the same gesture', async () => {
		let locked = true;
		const page = new ClipAutoplayPage();
		const top = setup({ refuse: () => locked, page });
		const under = setup({ refuse: () => locked, page });

		under.clip.set(false);
		top.clip.set(true);
		await flush();

		assert.equal(under.listening(), true);

		locked = false;
		top.tap();
		under.tap();
		await flush();

		assert.deepEqual(under.log, ['pause', 'play', 'pause']);
		assert.equal(under.listening(), false);
	});

	it('a clip mounted after a refusal waits for the next gesture at once', async () => {
		const page = new ClipAutoplayPage();
		const first = setup({ refuse: () => true, page });

		first.clip.set(true);
		await flush();

		const next = setup({ refuse: () => true, page });

		assert.equal(next.listening(), true);
	});

	it('leaves alone a clip that already played when another is refused', async () => {
		let locked = false;
		const page = new ClipAutoplayPage();
		const played = setup({ refuse: () => locked, page });
		const other = setup({ refuse: () => locked, page });

		played.clip.set(true);
		await flush();

		locked = true;
		other.clip.set(true);
		await flush();

		assert.equal(played.listening(), false);
		assert.equal(other.listening(), true);
	});
});
