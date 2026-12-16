import { brand, siteUrl, isIndexable, type Lang, LANGS } from '../config/brand'
import { getDict } from '../i18n'
import { pathFor, type PageId, PAGES } from './routes'
import { BASE } from './base'

export interface HeadData {
  title: string
  description: string
  canonical: string
  robots: string
  alternates: { hreflang: string; href: string }[]
  og: Record<string, string>
  jsonld: object[]
}

const abs = (path: string) => (siteUrl ? siteUrl + BASE + path : '')
export const ogImagePath = (lang: Lang, page: PageId) => `/og/${lang}-${page}.png`
const hreflang = (l: Lang) => (l === 'ar' ? 'ar-SA' : 'en')

export function headFor(lang: Lang, page: PageId): HeadData {
  const t = getDict(lang)
  const m = t.meta[page]
  const path = pathFor(lang, page)
  const other: Lang = lang === 'ar' ? 'en' : 'ar'
  const canonical = abs(path)
  const alternates = siteUrl && page !== 'notFound'
    ? [
        { hreflang: hreflang('ar'), href: abs(pathFor('ar', page)) },
        { hreflang: hreflang('en'), href: abs(pathFor('en', page)) },
        { hreflang: 'x-default', href: abs(pathFor('ar', page)) },
      ]
    : []
  const robots = isIndexable && page !== 'notFound' ? 'index,follow,max-image-preview:large' : 'noindex,nofollow'
  const img = abs(ogImagePath(lang, page))
  const og: Record<string, string> = {
    'og:type': 'website', 'og:site_name': t.brandName, 'og:title': m.title, 'og:description': m.description,
    'og:locale': t.ogLocale, 'og:locale:alternate': getDict(other).ogLocale,
    ...(canonical ? { 'og:url': canonical } : {}),
    ...(img ? { 'og:image': img, 'og:image:width': '1200', 'og:image:height': '630', 'og:image:alt': m.title } : {}),
    'twitter:card': 'summary_large_image', 'twitter:title': m.title, 'twitter:description': m.description,
    ...(img ? { 'twitter:image': img } : {}),
  }
  return { title: m.title, description: m.description, canonical, robots, alternates, og, jsonld: page === 'notFound' ? [] : jsonLd(lang, page) }
}

function jsonLd(lang: Lang, page: PageId): object[] {
  const t = getDict(lang)
  const name = lang === 'ar' ? brand.nameAr : brand.nameEn
  const alt = lang === 'ar' ? brand.nameEn : brand.nameAr
  const orgId = siteUrl ? `${siteUrl}${BASE}/#organization` : '#organization'
  const sameAs = Object.values(brand.social).filter(Boolean)
  const founder = { '@type': 'Person', name: lang === 'ar' ? brand.founder.nameAr : brand.founder.nameEn, jobTitle: t.founder.role }
  const org: Record<string, unknown> = {
    '@context': 'https://schema.org', '@type': 'Organization', '@id': orgId, name, alternateName: alt,
    description: t.jsonld.orgDescription, areaServed: { '@type': 'Country', name: lang === 'ar' ? 'المملكة العربية السعودية' : 'Saudi Arabia' },
    founder, knowsLanguage: ['ar', 'en'],
    ...(siteUrl ? { url: siteUrl + BASE, logo: `${siteUrl}${BASE}/favicon-512.png` } : {}),
    ...(brand.email ? { email: brand.email } : {}),
    ...(brand.phone ? { telephone: brand.phone } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  }
  const out: object[] = [org]
  out.push({
    '@context': 'https://schema.org', '@type': 'WebSite', name, inLanguage: hreflang(lang), publisher: { '@id': orgId },
    ...(siteUrl ? { url: abs(pathFor(lang)) } : {}),
  })
  if (brand.address.street) {
    out.push({
      '@context': 'https://schema.org', '@type': 'LocalBusiness', '@id': siteUrl ? `${siteUrl}${BASE}/#localbusiness` : '#localbusiness', name,
      address: { '@type': 'PostalAddress', streetAddress: brand.address.street, addressLocality: lang === 'ar' ? brand.city.ar : brand.city.en, addressCountry: 'SA', ...(brand.address.postalCode ? { postalCode: brand.address.postalCode } : {}) },
      ...(brand.phone ? { telephone: brand.phone } : {}),
    })
  }
  if (page === 'home' || page === 'services') {
    t.services.items.forEach((s) =>
      out.push({
        '@context': 'https://schema.org', '@type': 'Service', name: s.title, description: s.short, serviceType: s.title,
        provider: { '@id': orgId }, areaServed: { '@type': 'Country', name: lang === 'ar' ? 'السعودية' : 'Saudi Arabia' },
      }),
    )
  }
  if (page !== 'home') {
    const crumbs = [
      { '@type': 'ListItem', position: 1, name: t.crumbs.home, item: abs(pathFor(lang)) || pathFor(lang) },
      { '@type': 'ListItem', position: 2, name: t.meta[page].title.split('|')[0].trim(), item: abs(pathFor(lang, page)) || pathFor(lang, page) },
    ]
    out.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs })
  }
  return out
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Head tags as an HTML string (used by the pre-renderer). */
export function headHtml(h: HeadData): string {
  const lines = [
    `<title>${esc(h.title)}</title>`,
    `<meta data-seo name="description" content="${esc(h.description)}">`,
    `<meta data-seo name="robots" content="${h.robots}">`,
    h.canonical && `<link data-seo rel="canonical" href="${h.canonical}">`,
    ...h.alternates.map((a) => `<link data-seo rel="alternate" hreflang="${a.hreflang}" href="${a.href}">`),
    ...Object.entries(h.og).map(([k, v]) => `<meta data-seo ${k.startsWith('twitter') ? 'name' : 'property'}="${k}" content="${esc(v)}">`),
    ...h.jsonld.map((j) => `<script data-seo type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`),
  ]
  return lines.filter(Boolean).join('\n    ')
}

/** Apply head data to the live document (client-side navigation). */
export function applyHead(h: HeadData) {
  document.title = h.title
  document.head.querySelectorAll('[data-seo]').forEach((n) => n.remove())
  const add = (tag: string, attrs: Record<string, string>, text?: string) => {
    const el = document.createElement(tag)
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v))
    el.setAttribute('data-seo', '')
    if (text) el.textContent = text
    document.head.appendChild(el)
  }
  add('meta', { name: 'description', content: h.description })
  add('meta', { name: 'robots', content: h.robots })
  if (h.canonical) add('link', { rel: 'canonical', href: h.canonical })
  h.alternates.forEach((a) => add('link', { rel: 'alternate', hreflang: a.hreflang, href: a.href }))
  Object.entries(h.og).forEach(([k, v]) => add('meta', { [k.startsWith('twitter') ? 'name' : 'property']: k, content: v }))
  h.jsonld.forEach((j) => add('script', { type: 'application/ld+json' }, JSON.stringify(j)))
}

export { LANGS, PAGES }
