// The landing's own shell: prerendering `/` (still client-rendered, `ssr` is
// off in the root layout) writes `build/index.html` with this route's modules
// preloaded, so they download with the layout's instead of after it. Every
// other address gets the SPA fallback shell (`200.html`).
export const prerender = true;
