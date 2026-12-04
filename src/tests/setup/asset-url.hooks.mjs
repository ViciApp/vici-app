// Node module hooks for `npm test`: outside Vite, an `import url from
// '<file>?url'` resolves to the file's path from the repository root, the
// address Vite's dev server gives it. The build gives it a hashed address.
import { relative, sep } from 'node:path';
import { cwd } from 'node:process';
import { fileURLToPath } from 'node:url';

const URL_QUERY = '?url';

// Node calls the hooks with positional arguments.
/* eslint-disable local-rules/prefer-object-params */

/** @type {import('node:module').ResolveHook} */
export const resolve = async (specifier, context, nextResolve) => {
	if (!specifier.endsWith(URL_QUERY)) {
		return nextResolve(specifier, context);
	}

	const { url } = await nextResolve(specifier.slice(0, -URL_QUERY.length), context);

	return { url: `${url}${URL_QUERY}`, shortCircuit: true };
};

/** @type {import('node:module').LoadHook} */
export const load = (url, context, nextLoad) => {
	if (!url.endsWith(URL_QUERY)) {
		return nextLoad(url, context);
	}

	const path = relative(cwd(), fileURLToPath(url.slice(0, -URL_QUERY.length)));

	return {
		format: 'module',
		source: `export default ${JSON.stringify(`/${path.split(sep).join('/')}`)};`,
		shortCircuit: true
	};
};
