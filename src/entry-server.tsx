import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import App from './App'
import { LANGS, brand, siteUrl, isIndexable, type Lang } from './config/brand'
import { getDict } from './i18n'
import { allRoutes, pathFor, PAGES, type PageId } from './lib/routes'
import { headFor, headHtml } from './lib/seo'
import { BASE } from './lib/base'

export function render(url: string) {
  return renderToString(<StaticRouter location={BASE + url} basename={BASE || undefined}><App /></StaticRouter>)
}
export { BASE, allRoutes, headFor, headHtml, brand, siteUrl, isIndexable, LANGS, PAGES, pathFor, getDict }
export type { Lang, PageId }

export function sitemapXml(): string {
  const now = new Date().toISOString().slice(0, 10)
  const urls = allRoutes().map((r) => {
    const alts = LANGS.map((l) => `<xhtml:link rel="alternate" hreflang="${l === 'ar' ? 'ar-SA' : 'en'}" href="${siteUrl}${BASE}${pathFor(l, r.page as PageId)}"/>`).join('')
    return `<url><loc>${siteUrl}${BASE}${r.path}</loc><lastmod>${now}</lastmod>${alts}<xhtml:link rel="alternate" hreflang="x-default" href="${siteUrl}${BASE}${pathFor('ar', r.page as PageId)}"/></url>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`
}
export function robotsTxt(): string {
  return isIndexable
    ? `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}${BASE}/sitemap.xml\n`
    : `# Preview build: no domain configured in src/config/brand.ts\nUser-agent: *\nDisallow: /\n`
}
export function llmsTxt(): string {
  const ar = getDict('ar'), en = getDict('en')
  const line = (l: Lang, p: PageId) => `- [${getDict(l).meta[p].title.split('|')[0].trim()}](${siteUrl}${BASE}${pathFor(l, p)}): ${getDict(l).meta[p].description}`
  return [
    `# ${brand.nameEn} (${brand.nameAr})`, '', `> ${en.llms.summary}`, '', ar.llms.summary, '',
    '## English', ...PAGES.map((p) => line('en', p)), '', '## العربية', ...PAGES.map((p) => line('ar', p)), '',
  ].join('\n')
}
