// League cover images on the local-disk fallback (no S3 env in tests): the
// stored asset is a 256px square JPEG, the row carries the serving URL, and
// every write path is owner-gated, the decoded raster is bounded, and the
// upload route carries a per-account budget.

import { beforeAll, beforeEach, describe, expect, test } from 'bun:test';
import { randomBytes } from 'node:crypto';
import sharp from 'sharp';
import { createSession } from '../src/auth/sessions';
import { app } from '../src/index';
import {
	deleteLeagueImage,
	LEAGUE_IMAGE_MAX_INPUT_PIXELS,
	LEAGUE_IMAGE_SIZE_PX,
	locateLeagueImage,
	uploadLeagueImage
} from '../src/leagues/images';
import { createLeague, getLeague } from '../src/leagues/leagues';
import { resetRateLimits } from '../src/lib/rate-limit';
import { createTestUser, ensureMigrated } from './helpers/auth';
import { dbAvailable } from './helpers/setup';

const uniqueLeagueId = (): string => `img-${randomBytes(6).toString('hex')}`;

const pngOf = ({ width, height }: { width: number; height: number }): Promise<Buffer> =>
	sharp({
		create: { width, height, channels: 3, background: { r: 40, g: 90, b: 200 } }
	})
		.png()
		.toBuffer();

// What the app uploads: a cover already downscaled to the stored square.
const samplePng = (): Promise<Buffer> =>
	pngOf({ width: LEAGUE_IMAGE_SIZE_PX, height: LEAGUE_IMAGE_SIZE_PX });

const postCover = async ({
	cookie,
	leagueId,
	bytes
}: {
	cookie: string;
	leagueId: string;
	bytes: Uint8Array<ArrayBuffer>;
}): Promise<Response> => {
	const form = new FormData();

	form.append('image', new File([bytes], 'cover.jpg', { type: 'image/jpeg' }));

	return await app.handle(
		new Request(`http://localhost/api/v1/leagues/${leagueId}/image`, {
			method: 'POST',
			headers: { cookie },
			body: form
		})
	);
};

describe.if(dbAvailable)('league images (local-disk fallback)', () => {
	beforeAll(async () => {
		await ensureMigrated();
	});

	beforeEach(() => {
		resetRateLimits();
	});

	test('upload stores a 256px square JPEG and stamps the serving URL', async () => {
		const ownerId = await createTestUser();
		const league = await createLeague({
			id: uniqueLeagueId(),
			name: 'Image League',
			ownerUserId: ownerId
		});

		const updated = await uploadLeagueImage({
			leagueId: league.id,
			callerId: ownerId,
			bytes: await samplePng()
		});

		expect(updated.imageUrl).toContain(`/api/v1/leagues/${league.id}/image`);

		const location = await locateLeagueImage(league.id);

		expect(location.kind).toBe('file');

		if (location.kind === 'file') {
			const metadata = await sharp(location.path).metadata();

			expect(metadata.format).toBe('jpeg');
			expect(metadata.width).toBe(LEAGUE_IMAGE_SIZE_PX);
			expect(metadata.height).toBe(LEAGUE_IMAGE_SIZE_PX);
		}
	});

	test('rejects non-owners and undecodable payloads', async () => {
		const ownerId = await createTestUser();
		const stranger = await createTestUser();
		const league = await createLeague({
			id: uniqueLeagueId(),
			name: 'Gated League',
			ownerUserId: ownerId
		});

		expect(
			uploadLeagueImage({ leagueId: league.id, callerId: stranger, bytes: await samplePng() })
		).rejects.toThrow('require the owner');

		expect(
			uploadLeagueImage({
				leagueId: league.id,
				callerId: ownerId,
				bytes: new TextEncoder().encode('<svg onload=alert(1)></svg>')
			})
		).rejects.toThrow('decodable raster image');
	});

	test('refuses a raster larger than the cover before decoding it, and stores nothing', async () => {
		const ownerId = await createTestUser();
		const league = await createLeague({
			id: uniqueLeagueId(),
			name: 'Bounded League',
			ownerUserId: ownerId
		});
		// A flat colour compresses to a few KB, far under the byte cap, while
		// declaring many times the pixels of a cover.
		const oversized = await pngOf({ width: 2048, height: 2048 });

		expect(oversized.byteLength).toBeLessThan(1024 * 1024);
		expect(2048 * 2048).toBeGreaterThan(LEAGUE_IMAGE_MAX_INPUT_PIXELS);

		await expect(
			uploadLeagueImage({ leagueId: league.id, callerId: ownerId, bytes: oversized })
		).rejects.toThrow(`at most ${LEAGUE_IMAGE_SIZE_PX}x${LEAGUE_IMAGE_SIZE_PX} pixels`);

		expect((await locateLeagueImage(league.id)).kind).toBe('missing');
		expect((await getLeague(league.id))?.imageUrl).toBeUndefined();
	});

	test('the upload route answers 429 once an account spends its hourly budget', async () => {
		const ownerId = await createTestUser();
		const league = await createLeague({
			id: uniqueLeagueId(),
			name: 'Budget League',
			ownerUserId: ownerId
		});
		const cookie = `vici_session=${await createSession(ownerId)}`;
		// Undecodable bytes are refused cheaply after the budget check, so each
		// call spends one unit without any image work.
		const junk = new TextEncoder().encode('not an image');
		const statuses: number[] = [];

		for (let i = 0; i < 21; i += 1) {
			statuses.push((await postCover({ cookie, leagueId: league.id, bytes: junk })).status);
		}

		expect(statuses.slice(0, 20).every((status) => status === 400)).toBe(true);
		expect(statuses[20]).toBe(429);

		// The budget is per account: another owner is untouched.
		const otherId = await createTestUser();
		const other = await createLeague({
			id: uniqueLeagueId(),
			name: 'Other Budget League',
			ownerUserId: otherId
		});
		const otherCookie = `vici_session=${await createSession(otherId)}`;
		const res = await postCover({
			cookie: otherCookie,
			leagueId: other.id,
			bytes: new Uint8Array(await samplePng())
		});

		expect(res.status).toBe(200);
	});

	test('delete clears the row and the stored file', async () => {
		const ownerId = await createTestUser();
		const league = await createLeague({
			id: uniqueLeagueId(),
			name: 'Clearable League',
			ownerUserId: ownerId
		});

		await uploadLeagueImage({ leagueId: league.id, callerId: ownerId, bytes: await samplePng() });

		const stranger = await createTestUser();

		expect(deleteLeagueImage({ leagueId: league.id, callerId: stranger })).rejects.toThrow(
			'require the owner'
		);

		const cleared = await deleteLeagueImage({ leagueId: league.id, callerId: ownerId });

		expect(cleared.imageUrl).toBeUndefined();
		expect((await getLeague(league.id))?.imageUrl).toBeUndefined();
		expect((await locateLeagueImage(league.id)).kind).toBe('missing');
	});

	test('an unsafe league id never reaches the disk backend', async () => {
		expect((await locateLeagueImage('../../etc/passwd')).kind).toBe('missing');
	});
});
