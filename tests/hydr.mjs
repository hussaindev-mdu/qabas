import { chromium } from 'playwright'
const b = await chromium.launch(); const p = await b.newPage()
for (const l of ['ar','en']) for (const pg of ['', '/services','/work','/packages','/about','/contact','/privacy','/terms','/nope']) {
  const e = []; const bad = []
  p.on('pageerror', (x) => e.push(String(x).slice(0, 60))); p.on('response', (r) => r.status() >= 400 && bad.push(r.status() + r.url()))
  await p.goto(`http://localhost:4173/${l}${pg}`, { waitUntil: 'networkidle' })
  if (e.length || bad.length) console.log(l, pg, e, bad)
  p.removeAllListeners()
}
await b.close()
