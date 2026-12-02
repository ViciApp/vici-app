// School verification surface: the submit/verify round-trip, the public
// directory of schools that reached the threshold, and the admin registry
// CRUD (seeding and corrections).

import { isNullish } from '@dfinity/utils';
import { Elysia, t } from 'elysia';
import { forbidden, requireAdmin, requireUser, unauthenticated } from '../auth/guard';
import { EMAIL_MAX_LENGTH, UUID_RE } from '../lib/constants';
import { badRequest } from '../lib/http';
import { enforceLimit } from '../lib/rate-limit';
import { HOUR_IN_MS } from '../lib/time';
import {
	adminDeleteSchool,
	adminUpsertSchool,
	COUNTRY_CODE_LENGTH,
	listAllSchools,
	listPublicSchools,
	MAX_SCHOOL_NAME_LENGTH,
	SchoolVerificationError,
	SUBMISSION_NOT_FOUND,
	submitSchool,
	verifySchoolCode
} from '../school/verification';

const SCHOOL_VERIFY_LIMIT_PER_HOUR = 30;

// Each submit can mail a code, and the daily cap only counts sends that
// pass the domain gate: this bounds the calls themselves, per account.
const SCHOOL_SUBMIT_LIMIT_PER_HOUR = 10;

export const schoolRoutes = new Elysia({ prefix: '/api/v1/school' })
	.post(
		'/submit',
		async ({ request, set, body }) => {
			const user = await requireUser(request);

			if (isNullish(user)) {
				return unauthenticated(set);
			}

			const limited = enforceLimit({
				set,
				name: 'school_submit',
				ip: user.id,
				limit: SCHOOL_SUBMIT_LIMIT_PER_HOUR,
				windowMs: HOUR_IN_MS
			});

			if (limited) {
				return limited;
			}

			try {
				return await submitSchool({
					userId: user.id,
					name: body.name,
					country: body.country ?? null,
					email: body.email,
					locale: body.locale
				});
			} catch (err) {
				if (err instanceof SchoolVerificationError) {
					return badRequest(set, err.message);
				}

				throw err;
			}
		},
		{
			body: t.Object({
				name: t.String({ maxLength: MAX_SCHOOL_NAME_LENGTH }),
				country: t.Optional(
					t.Nullable(t.String({ minLength: COUNTRY_CODE_LENGTH, maxLength: COUNTRY_CODE_LENGTH }))
				),
				email: t.String({ maxLength: EMAIL_MAX_LENGTH }),
				locale: t.Optional(t.String())
			})
		}
	)
	.post(
		'/verify',
		async ({ request, set, body }) => {
			const user = await requireUser(request);

			if (isNullish(user)) {
				return unauthenticated(set);
			}

			// Keyed by account, not IP: students on one campus network share an
			// address, and the guessing being bounded is per account.
			const limited = enforceLimit({
				set,
				name: 'school_verify',
				ip: user.id,
				limit: SCHOOL_VERIFY_LIMIT_PER_HOUR,
				windowMs: HOUR_IN_MS
			});

			if (limited) {
				return limited;
			}

			// Submissions are keyed by uuid: any other id names no submission, and
			// would fail the uuid bind in the lookup as a 500.
			if (!UUID_RE.test(body.submissionId)) {
				return SUBMISSION_NOT_FOUND;
			}

			return await verifySchoolCode({
				userId: user.id,
				submissionId: body.submissionId,
				code: body.code
			});
		},
		{ body: t.Object({ submissionId: t.String(), code: t.String() }) }
	)
	.get('/schools', async () => ({ items: await listPublicSchools() }))
	.get('/admin/schools', async ({ request, set }) => {
		const user = await requireUser(request);

		if (isNullish(user)) {
			return unauthenticated(set);
		}

		const admin = requireAdmin(user);

		if (isNullish(admin)) {
			return forbidden(set);
		}

		return { items: await listAllSchools() };
	})
	.put(
		'/admin/schools/:schoolId',
		async ({ request, set, params, body }) => {
			const user = await requireUser(request);

			if (isNullish(user)) {
				return unauthenticated(set);
			}

			const admin = requireAdmin(user);

			if (isNullish(admin)) {
				return forbidden(set);
			}

			return {
				school: await adminUpsertSchool({
					schoolId: params.schoolId,
					name: body.name,
					country: body.country ?? null,
					domains: body.domains,
					status: body.status
				})
			};
		},
		{
			body: t.Object({
				name: t.String(),
				country: t.Optional(t.Nullable(t.String())),
				domains: t.Array(t.String()),
				status: t.Optional(t.Union([t.Literal('pending'), t.Literal('public')]))
			})
		}
	)
	.delete('/admin/schools/:schoolId', async ({ request, set, params }) => {
		const user = await requireUser(request);

		if (isNullish(user)) {
			return unauthenticated(set);
		}

		const admin = requireAdmin(user);

		if (isNullish(admin)) {
			return forbidden(set);
		}

		return await adminDeleteSchool(params.schoolId);
	});
