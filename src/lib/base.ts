/** Sub-path the site is served from ('' at a domain root, '/repo' on GitHub Pages project sites). Set with VITE_BASE at build time. */
export const BASE: string = (import.meta.env.BASE_URL as string).replace(/\/$/, '')
