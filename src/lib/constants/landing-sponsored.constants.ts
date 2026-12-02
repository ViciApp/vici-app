/**
 * Sponsored markets on the landing, by series id, with their sponsor. A
 * sponsored market is labelled "Sponsored" in its Markets row and on the
 * lead block; the sponsor pays to feature it and sets neither the price nor
 * the result.
 *
 * Today one example only, with an invented sponsor, to show the format: the
 * Dune: Part Three opening-weekend market. A real sponsor, and where and how
 * the disclosure is worded, need legal review first. To remove the example,
 * empty this map.
 */
export const LANDING_SPONSORED_SERIES: Readonly<Record<string, string>> = {
	'6de1d0f87116782e3a099690d1a363c29c5bc1a42a2cc8c1a3b1295118079bca': 'Sample sponsor'
};
