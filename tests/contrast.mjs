import { chromium } from 'playwright'
import sharp from 'sharp'
const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
const L = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
const b = await chromium.launch(); let worst = { 'h1': 99, sub: 99, nav: 99 }; let fail = 0
for (const lang of ['en', 'ar']) for (const [w, h] of [[1440, 900], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  await p.goto(`http://localhost:4173/${lang}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500)
  const range = await p.evaluate(() => { const s = document.querySelector('.hero-pin').parentElement; return s.offsetHeight - innerHeight })
  for (let i = 0; i <= 40; i++) {
    await p.evaluate((y) => scrollTo(0, y), Math.round(range * i / 40)); await p.waitForTimeout(450)
    const info = await p.evaluate(() => {
      const q = (s) => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, c: getComputedStyle(e).color } }
      return { h1: q('.hero__h1'), sub: q('.hero__sub'), logo: q('.header .wordmark__text'), link: q(innerWidth > 1079 ? '.nav__link' : '.header__toggle') }
    })
    await p.addStyleTag({ content: '.hero__copy,.header .wordmark,.header .nav,.header__end{visibility:hidden!important}' }).then(() => {}).catch(() => {})
    const buf = await p.screenshot(); 
    await p.evaluate(() => { document.querySelectorAll('style').forEach((s) => s.textContent.includes('visibility:hidden!important') && s.remove()) })
    for (const k of ['h1', 'sub', 'logo', 'link']) {
      const r = info[k]; const m = /rgb\((\d+), (\d+), (\d+)/.exec(r.c); const tl = L(+m[1], +m[2], +m[3])
      const left = Math.max(0, Math.round(r.x)), top = Math.max(0, Math.round(r.y)), width = Math.min(w - left, Math.round(r.w)), height = Math.min(h - top, Math.round(r.h))
      if (width < 2 || height < 2) continue
      const { data, info: inf } = await sharp(buf).extract({ left, top, width, height }).raw().toBuffer({ resolveWithObject: true })
      let min = 1, max = 0
      for (let j = 0; j < data.length; j += inf.channels * 7) { const l = L(data[j], data[j + 1], data[j + 2]); min = Math.min(min, l); max = Math.max(max, l) }
      const c = Math.min(ratio(tl, min), ratio(tl, max)); const need = k === 'h1' ? 3 : 4.5
      const key = k === 'h1' ? 'h1' : k === 'sub' ? 'sub' : 'nav'
      worst[key] = Math.min(worst[key], c)
      if (c < need) { fail++; console.log('LOW', lang, w, 'step', i, k, c.toFixed(2), info[k].c) }
    }
  }
  await p.close()
}
console.log('worst contrast', worst, 'failures', fail); await b.close()
