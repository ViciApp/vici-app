// Tiny in-memory TTL cache for the anonymous public engine reads: the same
// market list / price history is asked for by every visitor, and a short TTL
// keeps the canister query volume flat without a cache dependency.

import { isNullish, nonNullish } from '@dfinity/utils';
import { logger } from '../lib/logger';
import { MINUTE_IN_MS } from '../lib/time';

interface Entry {
	value: unknown;
	expiresAt: number;
}

const store = new Map<string, Entry>();

/** Reads a burst of callers are already waiting on: a cold page load asks for
 * the same key in parallel, and each caller loading for itself is what turns
 * one slow canister read into several in the same process. An entry leaves
 * when its load settles, so a rejection reaches only the callers already
 * waiting and the next read retries. */
const inFlight = new Map<string, Promise<unknown>>();

/** Values the engine can never change again, held apart from `store` so the
 * TTL and the entry bound cannot evict them. Only retain what engine state
 * bounds, never what request input can grow. */
const retained = new Map<string, unknown>();

/** Soft bound; the sweep on insert keeps an abandoned key set from growing
 * without limit. */
const MAX_ENTRIES = 500;

/** One freshness window for every public market-wide read, clearing and
 * registry alike. */
export const PUBLIC_READ_TTL_MS = 15_000;

/** Freshness window of the standings scored from settled history (the
 * Worlds month, the monthly podium): each load is one clearing read over a
 * whole roster, and a view that trails the chain by a few minutes is fine. */
export const SETTLED_STANDINGS_TTL_MS = 5 * MINUTE_IN_MS;

/** Starts `load` for `key` and stores its value when it settles, unless
 * `forgetPrefix` dropped the key meanwhile. Concurrent callers share it. */
const startLoad = <T>({
	key,
	ttlMs,
	load
}: {
	key: string;
	ttlMs: number;
	load: () => Promise<T>;
}): Promise<T> => {
	const pending = inFlight.get(key);

	if (nonNullish(pending)) {
		return pending as Promise<T>;
	}

	// A load `forgetPrefix` dropped while it was in flight read the state
	// before the write: its waiters get it, but it is not stored.
	const current = (): boolean => inFlight.get(key) === loading;
	const now = Date.now();

	const loading: Promise<T> = (async (): Promise<T> => {
		const value = await load();

		if (!current()) {
			return value;
		}

		if (store.size >= MAX_ENTRIES) {
			for (const [entryKey, entry] of store) {
				if (entry.expiresAt <= now) {
					store.delete(entryKey);
				}
			}

			// Still over the bound after sweeping: drop oldest-inserted entries.
			while (store.size >= MAX_ENTRIES) {
				const oldest = store.keys().next().value;

				if (isNullish(oldest)) {
					break;
				}

				store.delete(oldest);
			}
		}

		store.set(key, { value, expiresAt: now + ttlMs });

		return value;
	})().finally(() => {
		if (current()) {
			inFlight.delete(key);
		}
	});

	inFlight.set(key, loading);

	return loading;
};

export const cached = async <T>({
	key,
	ttlMs,
	load
}: {
	key: string;
	ttlMs: number;
	load: () => Promise<T>;
}): Promise<T> => {
	const hit = store.get(key);

	if (nonNullish(hit) && hit.expiresAt > Date.now()) {
		return hit.value as T;
	}

	return await startLoad({ key, ttlMs, load });
};

/** Like {@link cached}, but once a value is held it answers at once: an
 * expired value is served while one reload runs behind it, so no caller waits
 * on the engine after the first. For a read every visitor makes, where a few
 * seconds past the window costs less than everyone waiting on the rebuild. A
 * failed reload keeps the held value and is retried by the next caller. */
export const cachedWhileRefreshing = async <T>({
	key,
	ttlMs,
	load
}: {
	key: string;
	ttlMs: number;
	load: () => Promise<T>;
}): Promise<T> => {
	const hit = store.get(key);

	if (isNullish(hit)) {
		return await startLoad({ key, ttlMs, load });
	}

	if (hit.expiresAt <= Date.now()) {
		startLoad({ key, ttlMs, load }).catch((err: unknown) =>
			logger.warn(`refresh of ${key} failed, serving the held value:`, err)
		);
	}

	return hit.value as T;
};

/** Drops every entry whose key starts with `prefix`, so the next read loads
 * it again: for values this process has just changed on chain. A load
 * already in flight still answers the callers waiting on it, but the next
 * read starts its own and the old one is never stored. */
export const forgetPrefix = (prefix: string): void => {
	for (const map of [store, inFlight]) {
		for (const key of map.keys()) {
			if (key.startsWith(prefix)) {
				map.delete(key);
			}
		}
	}
};

export const getRetained = <T>(key: string): T | undefined => retained.get(key) as T | undefined;

export const retain = ({ key, value }: { key: string; value: unknown }): void => {
	retained.set(key, value);
};

export const clearCache = (): void => {
	store.clear();
	inFlight.clear();
	retained.clear();
};
