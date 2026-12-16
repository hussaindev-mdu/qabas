import { LANGS, type Lang } from '../config/brand'

export const PAGES = ['home', 'services', 'work', 'packages', 'about', 'contact', 'privacy', 'terms'] as const
export type PageId = (typeof PAGES)[number] | 'notFound'

export const slug = (p: PageId) => (p === 'home' || p === 'notFound' ? '' : p)
export const pathFor = (lang: Lang, page: PageId = 'home') => `/${lang}${slug(page) ? '/' + slug(page) : ''}`
export const allRoutes = () => LANGS.flatMap((l) => PAGES.map((p) => ({ lang: l, page: p, path: pathFor(l, p) })))

export function pageFromSlug(s: string | undefined): PageId | null {
  if (!s) return 'home'
  return (PAGES as readonly string[]).includes(s) && s !== 'home' ? (s as PageId) : null
}
/** Swap language but keep the current page. */
export function switchPath(pathname: string, to: Lang) {
  const m = pathname.match(/^\/(ar|en)(\/.*)?$/)
  return m ? `/${to}${m[2] ?? ''}` : `/${to}`
}
