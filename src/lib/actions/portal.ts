/**
 * Moves the element to the end of `<body>` while it is mounted, so a sheet
 * drawn inside a stacking context (Markets isolates its own) can still sit
 * above the page's top bar.
 */
export const portal = (node: HTMLElement): { destroy: () => void } => {
	document.body.appendChild(node);

	return { destroy: () => node.remove() };
};
