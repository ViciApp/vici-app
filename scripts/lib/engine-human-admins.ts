/**
 * Prints `ENGINE_HUMAN_ADMINS`, space-separated, so shell scripts read the
 * human admin principals from the one place they are written.
 *
 * Usage: npx tsx scripts/lib/engine-human-admins.ts
 */
import { ENGINE_HUMAN_ADMINS } from '#lib/constants/engine-admins.constants.ts';

console.log(ENGINE_HUMAN_ADMINS.join(' '));
