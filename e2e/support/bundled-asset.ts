import { escapeRegExp } from './regexp';

/**
 * The address the build serves a bundled asset at, from the path a spec reads
 * in an app constant (outside Vite, a `?url` import is the source file's path):
 * the same name and extension with a hash of the bytes between them. The app
 * resolves it against the page, so it may carry the origin.
 */
export const bundledAssetUrl = (sourcePath: string): RegExp => {
	const file = sourcePath.split('/').pop() ?? '';
	const dot = file.lastIndexOf('.');

	return new RegExp(
		`^(?:https?://[^/]+)?/_app/immutable/assets/${escapeRegExp(file.slice(0, dot))}\\.[\\w-]+${escapeRegExp(file.slice(dot))}$`
	);
};
