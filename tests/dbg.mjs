import { chromium } from 'playwright'
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 800 } })
await p.goto('http://localhost:4173/en/packages', { waitUntil: 'networkidle' })
console.log(await p.evaluate(() => { const o=[]; document.querySelectorAll('*').forEach(e=>{ if(e.scrollWidth>innerWidth+1 && !(e.closest('.table-wrap')&&e!==e.closest('.table-wrap'))) o.push(e.tagName+'.'+e.className+' sw='+e.scrollWidth+' cw='+e.clientWidth)}); return o.join('\n') }))
await b.close()
