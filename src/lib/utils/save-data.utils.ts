/**
 * The visitor asked to save data (Data Saver) or is on a 2G connection: a
 * page plays no film for them, the still stays. `false` where the browser
 * does not say (Safari, Firefox).
 */
export const prefersSavedData = (): boolean => {
	const { connection } = navigator as Navigator & {
		connection?: { saveData?: boolean; effectiveType?: string };
	};

	return connection?.saveData === true || /(^|-)2g$/.test(connection?.effectiveType ?? '');
};
