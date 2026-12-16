import { chromium } from 'playwright'
const [,, url, w = '1440'] = process.argv
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: 900 } })
const bad = []
p.on('response', (r) => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()) })
await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(800)
const r = await p.evaluate(() => { const W = innerWidth; const o = []; document.querySelectorAll('body *').forEach((e) => { const b = e.getBoundingClientRect(); if (b.width && (b.right > W + 1 || b.left < -1)) o.push(e.tagName + '.' + (e.className?.baseVal ?? e.className) + ' ' + Math.round(b.left) + '→' + Math.round(b.right)) }); return o.slice(0, 15) })
console.log(r.join('\n')); console.log('bad responses', bad)
await b.close()
