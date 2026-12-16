import { chromium } from 'playwright'
const b = await chromium.launch(); let bad = 0
const sizes = [[1288,620],[1440,900],[1280,720],[1024,768],[1366,640],[1920,1080],[390,844],[360,640],[430,932],[768,1024],[844,390],[1100,560]]
for (const l of ['en','ar']) for (const [w,h] of sizes) {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  await p.goto(`http://localhost:4173/${l}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(700)
  const r = await p.evaluate(() => { const c = document.querySelector('.hero__copy').getBoundingClientRect(); const t = document.querySelector('.hero__rect').getBoundingClientRect(); return { copyBottom: Math.round(c.bottom), rectTop: Math.round(t.top), rectH: Math.round(t.height), copyRight: Math.round(c.right), rectLeft: Math.round(t.left) } })
  const short = h <= 540 && w > h
  const ok = short || r.copyBottom <= r.rectTop
  if (!ok) bad++
  console.log(l, w+'x'+h, JSON.stringify(r), ok ? 'OK' : 'OVERLAP')
  if (l==='en' && w===1288) await p.screenshot({ path: 'shots/overlap-fix.png' })
  await p.close()
}
console.log('overlaps:', bad); await b.close()
