/**
 * Prints the id of the retired Juno satellite for a mode, so shell scripts
 * and runbooks read it from the one place it is written. The satellite no
 * longer backs the app (see `.agents/workflows/retired-satellite.md`); the
 * local engine init still registers its principal as an engine admin.
 *
 * Usage: npx tsx scripts/lib/satellite-id.ts <production|development>
 */
const SATELLITE_IDS = {
	development: 'auamu-4x777-77775-aaaaa-cai',
	production: '7scay-7yaaa-aaaal-asxqa-cai'
} as const;

type Mode = keyof typeof SATELLITE_IDS;

const isMode = (value: string | undefined): value is Mode =>
	Object.keys(SATELLITE_IDS).some((mode) => mode === value);

const [mode] = process.argv.slice(2);

if (!isMode(mode)) {
	console.error(
		`Usage: npx tsx scripts/lib/satellite-id.ts <${Object.keys(SATELLITE_IDS).join('|')}>`
	);
	process.exit(1);
}

console.log(SATELLITE_IDS[mode]);
