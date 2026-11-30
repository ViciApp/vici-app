import { REPLICA_HOST } from '#lib/constants/app.constants.ts';
import { isDev } from '#lib/env/app.env.ts';
import { AgentManager } from '@dfinity/utils';
import type { HttpAgent, Identity } from '@icp-sdk/core/agent';

const agents = AgentManager.create({ fetchRootKey: isDev(), host: REPLICA_HOST });

// The manager caches an agent only once it is created, so reads that start
// together (a page's order books) would each create one, and each agent
// fetches the subnet's keys to check query signatures. Sharing the agent while
// it is being created makes that one fetch per identity.
const creating: Record<string, Promise<HttpAgent>> = {};

export const getAgent = ({ identity }: { identity: Identity }): Promise<HttpAgent> => {
	const key = identity.getPrincipal().toText();

	creating[key] ??= agents.getAgent({ identity }).catch((err: unknown) => {
		delete creating[key];

		throw err;
	});

	return creating[key];
};
