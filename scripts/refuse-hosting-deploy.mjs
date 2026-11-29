#!/usr/bin/env node

// The hosting predeploy of `juno.config.ts`. vici.market serves the moved
// screen, which this repo no longer builds: `npm run build` makes the vici.app
// frontend, and `juno hosting deploy --prune` would replace the moved screen
// with it. Exiting non-zero makes the juno CLI stop before it uploads anything.
console.error(
	'Refusing to deploy hosting from this tree: vici.market serves the moved screen, built from an earlier commit. See .agents/workflows/cutover.md, "Changing the moved screen".'
);
process.exit(1);
