import { chromium } from 'playwright'
const base = 'http://localhost:4173'
const pages = ['', '/services', '/work', '/packages', '/about', '/contact', '/privacy', '/terms', '/nope']
const b = await chromium.launch(); let fails = 0, errs = new Set()
for (const w of [360, 390, 768, 1024, 1440]) {
  const ctx = await b.newContext({ viewport: { width: w, height: w < 700 ? 800 : 900 } }); const p = await ctx.newPage()
  p.on('pageerror', (e) => errs.add(String(e))); p.on('console', (m) => m.type() === 'error' && errs.add(m.text()))
  for (const l of ['ar', 'en']) for (const pg of pages) {
    await p.goto(`${base}/${l}${pg}`, { waitUntil: 'networkidle' })
    const d = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    if (d > 0) { fails++; console.log('OVERFLOW', w, l, pg, d) }
  }
  await ctx.close()
}
console.log('overflow failures:', fails, 'errors:', [...errs])
await b.close()
