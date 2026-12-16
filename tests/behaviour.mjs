import { chromium, devices } from 'playwright'
const base = 'http://localhost:4173'
const b = await chromium.launch(); const res = []
const t = (n, ok, extra = '') => { res.push(ok); console.log(ok ? 'PASS' : 'FAIL', n, extra) }

// language switch keeps page
{ const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
  await p.goto(`${base}/ar/packages`, { waitUntil: 'networkidle' })
  await p.click('.nav__lang'); await p.waitForURL('**/en/packages')
  t('lang switch keeps page', p.url().endsWith('/en/packages'))
  t('html lang/dir after switch', await p.evaluate(() => document.documentElement.lang === 'en' && document.documentElement.dir === 'ltr'))
  t('title updated on client nav', (await p.title()).includes('packages') || (await p.title()).toLowerCase().includes('package'), await p.title())
  await p.close() }

// mobile menu
{ const ctx = await b.newContext({ ...devices['iPhone 13'] }); const p = await ctx.newPage()
  await p.goto(`${base}/en`, { waitUntil: 'networkidle' })
  await p.click('.header__toggle'); 
  t('menu opens', await p.isVisible('#menu'))
  t('menu aria-expanded', (await p.getAttribute('.header__toggle', 'aria-expanded')) === 'true')
  await p.keyboard.press('Escape'); t('menu closes on Esc', !(await p.isVisible('#menu')))
  await p.click('.header__toggle'); await p.click('.menu__link >> nth=1'); await p.waitForURL('**/en/work'); await p.waitForTimeout(300); t('menu link navigates + closes', !(await p.isVisible('#menu')))
  await ctx.close() }

// form + whatsapp
{ const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
  for (const lang of ['en', 'ar']) {
    await p.goto(`${base}/${lang}/contact`, { waitUntil: 'networkidle' })
    await p.click('#contact-form button[type=submit]')
    const errs = await p.$$eval('.field__err', (e) => e.map((x) => x.textContent))
    t(`${lang} empty form shows 3 errors`, errs.length === 3, JSON.stringify(errs))
    await p.fill('#contact-form input[name=name]', 'Ali'); await p.fill('input[name=phone]', '0612345678')
    await p.selectOption('select[name=service]', { index: 1 }); await p.click('#contact-form button[type=submit]')
    t(`${lang} rejects bad mobile`, (await p.$$eval('.field__err', (e) => e.length)) === 1)
    for (const num of ['0512345678', '+966512345678', '٠٥١٢٣٤٥٦٧٨']) {
      await p.fill('input[name=phone]', num)
      const [popup] = await Promise.all([p.waitForEvent('popup', { timeout: 3000 }).catch(() => null), p.click('#contact-form button[type=submit]')])
      const u = popup ? popup.url() : ''
      t(`${lang} accepts ${num} → wa.me`, /(wa\.me\/966512345678\?text=|whatsapp\.com\/send\/?\?phone=966512345678&text=)/.test(u) && /%2B966512345678|\+966512345678/.test(u), u.slice(0, 80))
      await popup?.close()
    }
  }
  await p.goto(`${base}/en`, { waitUntil: 'networkidle' })
  t('hero WhatsApp CTA is wa.me link', (await p.getAttribute('.hero__cta a[target=_blank]', 'href'))?.startsWith('https://wa.me/966512345678'))
  await p.close() }

// reduced motion
{ const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); const p = await ctx.newPage()
  const frames = []; p.on('request', (r) => /frame_\d+/.test(r.url()) && frames.push(r.url()))
  await p.goto(`${base}/en`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500)
  t('reduced motion: static mode', (await p.getAttribute('.hero-pin', 'data-mode')) === 'static')
  const pin = await p.evaluate(() => !document.querySelector('.pin-spacer'))
  t('reduced motion: no pinning', pin)
  t('reduced motion: ≤2 frames downloaded', frames.length <= 2, String(frames.length))
  await p.screenshot({ path: 'shots/reduced.png' })
  await ctx.close() }

// save-data / slow connection
{ const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage()
  await p.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: false, effectiveType: '3g', downlink: 1.0 } }))
  const frames = []; p.on('request', (r) => /frame_\d+/.test(r.url()) && frames.push(r.url()))
  await p.goto(`${base}/en`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200)
  t('slow connection: static, no sequence', (await p.getAttribute('.hero-pin', 'data-mode')) === 'static' && frames.length <= 2, String(frames.length)); await ctx.close() }

// only one set downloaded + loading order
for (const [name, vp, set] of [['desktop', { width: 1440, height: 900 }, 'desktop'], ['mobile', { width: 390, height: 844 }, 'mobile']]) {
  const ctx = await b.newContext({ viewport: vp }); const p = await ctx.newPage(); const reqs = []
  p.on('request', (r) => /hero\/(desktop|mobile)\/frame_/.test(r.url()) && reqs.push(r.url().match(/(desktop|mobile)\/frame_(\d+)/).slice(1)))
  await p.goto(`${base}/en`, { waitUntil: 'networkidle' }); await p.waitForTimeout(2500)
  const sets = new Set(reqs.map((r) => r[0]))
  t(`${name}: only ${set} set downloaded`, sets.size === 1 && sets.has(set), [...sets].join(','))
  const order = reqs.map((r) => +r[1])
  t(`${name}: frame 1 first, then every 8th (9,17,…)`, order[0] === 1 && order.slice(1, 6).every((n) => (n - 1) % 8 === 0), order.slice(0, 8).join(','))
  t(`${name}: all 96 frames eventually`, new Set(order).size === 96, String(new Set(order).size))
  await ctx.close() }

// rotation + fast scroll + canvas never blank
{ const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); const p = await ctx.newPage(); const reqs = []
  p.on('request', (r) => /hero\/(desktop|mobile)\/frame_/.test(r.url()) && reqs.push(r.url().includes('/mobile/') ? 'm' : 'd'))
  await p.goto(`${base}/en`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1000)
  await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(1500)
  t('rotation switches set', (await p.evaluate(() => document.querySelector('.hero').dataset.set)) === 'desktop' && reqs.includes('d'))
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(1200)
  t('rotation back to mobile set', (await p.evaluate(() => document.querySelector('.hero').dataset.set)) === 'mobile')
  await ctx.close() }
{ const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage()
  await p.route('**/hero/desktop/frame_*', async (r) => { if (!r.request().url().includes('0001')) await new Promise((x) => setTimeout(x, 400)); r.continue() })
  await p.goto(`${base}/en`, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(800)
  let blank = 0
  for (let i = 0; i < 12; i++) { await p.mouse.wheel(0, i % 2 ? -900 : 1600); await p.waitForTimeout(120)
    const px = await p.evaluate(() => { const c = document.querySelector('.hero__canvas'); const g = c.getContext('2d'); const d = g.getImageData(c.width / 2, c.height * 0.8, 1, 1).data; return [d[0], d[1], d[2], d[3], getComputedStyle(c).opacity] })
    if (px[3] === 0) blank++ }
  t('fast scroll up/down on slow frames: canvas never blank', blank === 0, 'blank=' + blank)
  const sc = await p.evaluate(() => scrollY); await ctx.close() }
await b.close()
console.log(res.filter(Boolean).length + '/' + res.length + ' passed')
