// Leaderboard surface: the visible top slice, the single-pass rank/count
// pair and the monthly award aggregation. All reads back public surfaces;
// the rank read also looks at the session, because a predictor who opted
// out of the leaderboard still sees their own rank.

import { Elysia } from 'elysia';
import { requireUser } from '../auth/guard';
import { UUID_RE } from '../lib/constants';
import { badRequest } from '../lib/http';
import { getUserRankAndCount, listLeaderboard } from '../profiles/leaderboard';
import { getMonthlyLeaderboard } from '../profiles/stats';

export const leaderboardRoutes = new Elysia({ prefix: '/api/v1/leaderboard' })
	.get('/', async () => ({ items: await listLeaderboard() }))
	.get(
		'/monthly/:monthAnchor',
		async ({ params }) => await getMonthlyLeaderboard({ monthAnchor: params.monthAnchor })
	)
	.get('/rank/:userId', async ({ params, request, set }) => {
		// Accounts are keyed by uuid: any other id would fail the uuid bind in
		// the rank query as a 500.
		if (!UUID_RE.test(params.userId)) {
			return badRequest(set, 'invalid_user_id');
		}

		const viewer = await requireUser(request);
		const { rank, count } = await getUserRankAndCount({
			userId: params.userId,
			viewerId: viewer?.id
		});

		return { rank: rank ?? null, count };
	});
