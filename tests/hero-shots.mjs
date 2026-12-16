import { chromium } from 'playwright'
const base = process.env.BASE || 'http://localhost:4173'
const lang = process.argv[2] || 'ar'
const sizes = { d: { width: 1440, height: 900 }, m: { width: 390, height: 844 } }
const browser = await chromium.launch()
for (const [k, vp] of Object.entries(sizes)) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, hasTouch: k === 'm', isMobile: k === 'm' })
  const page = await ctx.newPage()
  await page.goto(`${base}/${lang}`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1500)
  const total = await page.evaluate(() => { const p = document.querySelector('.hero-pin'); const sp = p.parentElement.classList.contains('pin-spacer') ? p.parentElement : p; return sp.offsetHeight - innerHeight })
  for (const pct of [0, 25, 50, 75, 100]) {
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(total * pct / 100))
    await page.waitForTimeout(900)
    await page.screenshot({ path: `shots/hero-${lang}-${k}-${pct}.png` })
  }
  console.log(k, 'scroll range', total)
  await ctx.close()
}
await browser.close()
