// Pre-renders every route (both languages) to static HTML, writes SEO files and Open Graph images.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const client = path.join(root, 'dist/client')
const mod = await import(pathToFileURL(path.join(root, 'dist/server/entry-server.js')).href)
const { BASE, render, allRoutes, headFor, headHtml, sitemapXml, robotsTxt, llmsTxt, brand, siteUrl, isIndexable, getDict } = mod
const template = fs.readFileSync(path.join(client, 'index.html'), 'utf8')

const write = (rel, data) => { const f = path.join(client, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data) }

function page(url, lang, pageId) {
  const t = getDict(lang)
  const body = render(url)
  let html = template
    .replace('<html lang="ar-SA" dir="rtl">', `<html lang="${t.htmlLang}" dir="${t.dir}"${pageId === 'home' ? ' data-hero="in" data-hero-tone="paper"' : ''}>`)
    .replace('<!--app-head-->', headHtml(headFor(lang, pageId)))
    .replace('<!--app-html-->', body)
  if (lang === 'en') html = html.replace('alexandria-arabic-600', 'alexandria-latin-600').replace('plex-arabic-400', 'plex-latin-400')
  return html
}

let n = 0
for (const r of allRoutes()) { write(`${r.path.slice(1)}/index.html`, page(r.path, r.lang, r.page)); n++ }
write('404.html', page('/ar/__not-found', 'ar', 'notFound').replace('<html ', '<html data-notfound '))

// Root: Arabic is the default language.
const rootHead = [
  '<title>' + brand.nameAr + ' | ' + brand.nameEn + '</title>',
  '<meta name="robots" content="' + (isIndexable ? 'noindex,follow' : 'noindex,nofollow') + '">',
  `<meta http-equiv="refresh" content="0;url=${BASE}/ar">`,
  siteUrl ? `<link rel="canonical" href="${siteUrl}${BASE}/ar">` : '',
  siteUrl ? `<link rel="alternate" hreflang="x-default" href="${siteUrl}${BASE}/ar"><link rel="alternate" hreflang="ar-SA" href="${siteUrl}${BASE}/ar"><link rel="alternate" hreflang="en" href="${siteUrl}${BASE}/en">` : '',
].join('\n    ')
write('index.html', `<!doctype html><html lang="ar-SA" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${rootHead}<script>location.replace('${BASE}/ar'+location.hash)</script></head><body><a href="${BASE}/ar">${brand.nameAr}</a> · <a href="${BASE}/en">${brand.nameEn}</a></body></html>`)

write('robots.txt', robotsTxt())
write('llms.txt', llmsTxt())
if (isIndexable) write('sitemap.xml', sitemapXml())
else fs.rmSync(path.join(client, 'sitemap.xml'), { force: true })

// Open Graph images (1200x630) rendered with the self-hosted fonts.
if (!process.env.SKIP_OG) {
  const { chromium } = await import('playwright')
  const browser = await chromium.launch()
  const pg = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  const fontsDir = pathToFileURL(path.join(client, 'fonts')).href
  const css = `@font-face{font-family:A;src:url(${fontsDir}/alexandria-arabic-600.woff2);unicode-range:U+0600-06FF,U+FB50-FDFF,U+FE70-FEFF}@font-face{font-family:A;src:url(${fontsDir}/alexandria-latin-600.woff2);unicode-range:U+0000-00FF,U+2000-206F}
  @font-face{font-family:P;src:url(${fontsDir}/plex-arabic-400.woff2);unicode-range:U+0600-06FF,U+FB50-FDFF,U+FE70-FEFF}@font-face{font-family:P;src:url(${fontsDir}/plex-latin-400.woff2);unicode-range:U+0000-00FF,U+2000-206F}`
  for (const r of allRoutes()) {
    const t = getDict(r.lang)
    const name = r.lang === 'ar' ? brand.nameAr : brand.nameEn
    const title = t.meta[r.page].title.split('|')[0].trim()
    const big = r.page === 'home' ? t.hero.h1 : title
    const html = `<!doctype html><html dir="${t.dir}" lang="${t.htmlLang}"><style>${css}*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;background:#0E1F1B;color:#F3F5F2;font-family:P,A;position:relative;overflow:hidden}
    .glow{position:absolute;width:900px;height:900px;border-radius:50%;inset-inline-end:-320px;top:-380px;background:radial-gradient(closest-side,rgba(242,98,46,.35),transparent)}
    .in{position:absolute;inset:64px;display:flex;flex-direction:column;justify-content:space-between}
    .brand{display:flex;align-items:center;gap:16px;font:600 40px A}
    h1{font:600 ${big.length > 40 ? 58 : 76}px/1.25 A;max-width:900px}
    p{font-size:28px;color:#A9BAB3;max-width:820px}
    </style><div class="glow"></div><div class="in"><div class="brand"><svg width="34" height="48" viewBox="0 0 20 28"><path d="M10 0 2.5 13 5 22l5 6Z" fill="#C4491B"/><path d="M10 0l7.5 13L15 22l-5 6Z" fill="#F2622E"/><path d="M10 11 6.7 19.6 10 24l3.3-4.4Z" fill="#FFC9A8"/></svg>${name}</div><div><h1>${big}</h1></div><p>${t.footer.tagline}</p></div></html>`
    await pg.setContent(html, { waitUntil: 'load' })
    await pg.evaluate(() => document.fonts.ready)
    write(`og/${r.lang}-${r.page}.png`, await pg.screenshot({ type: 'png' }))
  }
  // 404 pages reuse the home image
  for (const l of ['ar', 'en']) fs.copyFileSync(path.join(client, `og/${l}-home.png`), path.join(client, `og/${l}-notFound.png`))
  await browser.close()
}
console.log(`[prerender] ${n} routes + 404 + root, robots/llms${isIndexable ? '/sitemap' : ' (no domain: noindex, no sitemap)'}`)
