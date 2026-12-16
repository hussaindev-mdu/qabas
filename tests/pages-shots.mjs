import { chromium } from 'playwright'
const base = process.env.BASE || 'http://localhost:4173'
const pages = (process.env.PAGES || 'home,services,work,packages,about,contact,privacy,terms,nope').split(',')
const langs = (process.env.LANGS || 'ar,en').split(',')
const sizes = (process.env.SIZES || '390,1440').split(',').map(Number)
const browser = await chromium.launch()
for (const w of sizes) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, isMobile: w < 600, hasTouch: w < 600 })
  const page = await ctx.newPage()
  const errs = []
  page.on('pageerror', (e) => errs.push(String(e)))
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()) })
  for (const l of langs) for (const p of pages) {
    const url = `${base}/${l}${p === 'home' ? '' : '/' + p}`
    await page.goto(url, { waitUntil: 'networkidle' })
    await page.waitForTimeout(500)
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    // scroll through so lazy/GSAP states settle
    const h = await page.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y < h; y += 700) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(60) }
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300)
    await page.screenshot({ path: `shots/${l}-${p}-${w}.png`, fullPage: true })
    console.log(w, l, p, 'overflow', over)
  }
  if (errs.length) console.log('ERRORS', w, [...new Set(errs)].slice(0, 6))
  await ctx.close()
}
await browser.close()
