// The deploy's release step (Fly `release_command`): apply pending
// migrations, then re-derive the market tag index. The index is derived from
// stored tags through the taxonomy in code, so a release that moves a micro to
// another macro, or a migration that rewrites tags, leaves it stale until it
// is rebuilt. Rebuilding on every release keeps it in step with the code that
// shipped; it is one scan of market_metadata and is idempotent.
import { rebuildMarketTagIndex } from '../markets/tag-index';
import { runMigrations } from './migrate';

const release = async (): Promise<void> => {
	await runMigrations();

	const { series } = await rebuildMarketTagIndex();

	console.log(`tag index rebuilt over ${series} series`);
};

if (import.meta.main) {
	release()
		.then(() => process.exit(0))
		.catch((err) => {
			console.error(err);
			process.exit(1);
		});
}
