import { describe, expect, test } from 'bun:test';
import { loadEnv } from '../src/env';

describe('loadEnv', () => {
	test('dev mode fills every var with a local default', () => {
		const env = loadEnv({});

		expect(env.isProd).toBe(false);
		expect(env.port).toBe(8787);
		expect(env.databaseUrl).toBe('postgres://vici:vici@localhost:5432/vici');
		expect(env.publicAppUrl).toBe('http://localhost:5173');
		expect(env.apiBaseUrl).toBe('http://localhost:8787');
		expect(env.sessionSecret).not.toBe('');
		expect(env.workerPollIntervalMs).toBe(60_000);
	});

	test('production fails fast without DATABASE_URL', () => {
		expect(() => loadEnv({ NODE_ENV: 'production', SESSION_SECRET: 's3cret' })).toThrow(
			'DATABASE_URL'
		);
	});

	test('production fails fast without SESSION_SECRET', () => {
		expect(() =>
			loadEnv({
				NODE_ENV: 'production',
				DATABASE_URL: 'postgres://x/y',
				PUBLIC_APP_URL: 'https://vici.app'
			})
		).toThrow('SESSION_SECRET');
	});

	test('production fails fast without PUBLIC_APP_URL', () => {
		expect(() =>
			loadEnv({
				NODE_ENV: 'production',
				DATABASE_URL: 'postgres://x/y',
				SESSION_SECRET: 's3cret',
				ROOT_SECRET: 'r00t',
				RESEND_API_KEY: 're_test'
			})
		).toThrow('Missing required env var: PUBLIC_APP_URL');
	});

	test('production refuses a PUBLIC_APP_URL that is not an https URL', () => {
		for (const value of ['http://localhost:5173', 'vici.app']) {
			expect(() =>
				loadEnv({
					NODE_ENV: 'production',
					DATABASE_URL: 'postgres://x/y',
					SESSION_SECRET: 's3cret',
					ROOT_SECRET: 'r00t',
					RESEND_API_KEY: 're_test',
					PUBLIC_APP_URL: value
				})
			).toThrow('Invalid env var PUBLIC_APP_URL');
		}
	});

	test('dev keeps an http PUBLIC_APP_URL', () => {
		expect(loadEnv({ PUBLIC_APP_URL: 'http://localhost:4173' }).publicAppUrl).toBe(
			'http://localhost:4173'
		);
	});

	test('extra app origins are kept as bare origins', () => {
		expect(
			loadEnv({ EXTRA_APP_ORIGINS: ' https://staging.vici.app/ , http://localhost:4173 ' })
				.extraAppOrigins
		).toEqual(['https://staging.vici.app', 'http://localhost:4173']);
		expect(loadEnv({}).extraAppOrigins).toEqual([]);
	});

	test('dev refuses an extra app origin that is not http or https', () => {
		for (const value of ['file:///tmp/app', 'data:text/html,app', 'staging.vici.app']) {
			expect(() => loadEnv({ EXTRA_APP_ORIGINS: value })).toThrow(
				'Invalid env var EXTRA_APP_ORIGINS'
			);
		}
	});

	test('production refuses an extra app origin that is not https', () => {
		expect(() =>
			loadEnv({
				NODE_ENV: 'production',
				DATABASE_URL: 'postgres://x/y',
				SESSION_SECRET: 's3cret',
				ROOT_SECRET: 'r00t',
				RESEND_API_KEY: 're_test',
				PUBLIC_APP_URL: 'https://vici.app',
				EXTRA_APP_ORIGINS: 'http://staging.vici.app'
			})
		).toThrow('Invalid env var EXTRA_APP_ORIGINS');
	});

	test('production fails fast without RESEND_API_KEY', () => {
		expect(() =>
			loadEnv({
				NODE_ENV: 'production',
				DATABASE_URL: 'postgres://x/y',
				SESSION_SECRET: 's3cret',
				ROOT_SECRET: 'r00t',
				PUBLIC_APP_URL: 'https://vici.app'
			})
		).toThrow('RESEND_API_KEY');
	});

	test('production fails fast without ROOT_SECRET', () => {
		expect(() =>
			loadEnv({
				NODE_ENV: 'production',
				DATABASE_URL: 'postgres://x/y',
				SESSION_SECRET: 's3cret',
				RESEND_API_KEY: 're_test',
				PUBLIC_APP_URL: 'https://vici.app'
			})
		).toThrow('ROOT_SECRET');
	});

	test('production boots with the required set and passes values through', () => {
		const env = loadEnv({
			NODE_ENV: 'production',
			DATABASE_URL: 'postgres://prod-host/vici',
			SESSION_SECRET: 's3cret',
			ROOT_SECRET: 'r00t',
			RESEND_API_KEY: 're_test',
			PUBLIC_APP_URL: 'https://vici.app',
			PORT: '9000'
		});

		expect(env.isProd).toBe(true);
		expect(env.port).toBe(9000);
		expect(env.databaseUrl).toBe('postgres://prod-host/vici');
		expect(env.publicAppUrl).toBe('https://vici.app');
		expect(env.apiBaseUrl).toBe('http://localhost:9000');
	});

	test('TEAM_SIGNIN_EMAILS: unset is off outside production and closed in production', () => {
		expect(loadEnv({}).teamSignin).toEqual({ enforced: false, emails: [], domains: [] });

		const prod = loadEnv({
			NODE_ENV: 'production',
			DATABASE_URL: 'postgres://prod-host/vici',
			SESSION_SECRET: 's3cret',
			ROOT_SECRET: 'r00t',
			RESEND_API_KEY: 're_test',
			PUBLIC_APP_URL: 'https://vici.app'
		});

		expect(prod.teamSignin).toEqual({ enforced: true, emails: [], domains: [] });
	});

	test('TEAM_SIGNIN_EMAILS: addresses and @domain entries, normalized', () => {
		const env = loadEnv({ TEAM_SIGNIN_EMAILS: ' Anto@Vici.app , ,@Team.Example ' });

		expect(env.teamSignin).toEqual({
			enforced: true,
			emails: ['anto@vici.app'],
			domains: ['team.example']
		});
	});

	test('TEAM_SIGNIN_EMAILS: a malformed entry fails the boot', () => {
		for (const raw of ['anto', 'a@b@c', 'anto@', '@']) {
			expect(() => loadEnv({ TEAM_SIGNIN_EMAILS: raw })).toThrow('TEAM_SIGNIN_EMAILS');
		}
	});

	test('an empty string counts as unset, not as a value', () => {
		expect(() =>
			loadEnv({ NODE_ENV: 'production', DATABASE_URL: '', SESSION_SECRET: 's3cret' })
		).toThrow('DATABASE_URL');
	});

	test('non-numeric PORT is rejected', () => {
		expect(() => loadEnv({ PORT: 'not-a-port' })).toThrow('PORT');
	});

	test('non-positive WORKER_POLL_INTERVAL_MS is rejected', () => {
		expect(() => loadEnv({ WORKER_POLL_INTERVAL_MS: '0' })).toThrow('WORKER_POLL_INTERVAL_MS');
	});
});
