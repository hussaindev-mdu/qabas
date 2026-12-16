// Tiny production-like static server for dist/client (gzip, long cache for frames, clean URLs, 404.html).
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'

const root = path.join(process.cwd(), 'dist/client')
const port = +(process.env.PORT || 4173)
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' }
const zipCache = new Map()
const delay = +(process.env.FRAME_DELAY || 0) // simulate slow frame downloads in tests

http.createServer((req, res) => {
  let url = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  const BASE = (process.env.VITE_BASE || '/').replace(/\/$/, '')
  if (BASE) { if (!url.startsWith(BASE + '/') && url !== BASE) url = '/__missing' ; else url = url.slice(BASE.length) || '/' }
  let file = path.join(root, url)
  if (!file.startsWith(root)) { res.writeHead(403).end(); return }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html')
  else if (!path.extname(file) && fs.existsSync(file + '/index.html')) file = path.join(file, 'index.html')
  let status = 200
  if (!fs.existsSync(file)) { file = path.join(root, '404.html'); status = 404 }
  const ext = path.extname(file)
  const long = /^\/(hero|fonts|assets)\//.test(url)
  const headers = { 'Content-Type': types[ext] || 'application/octet-stream', 'Cache-Control': long ? 'public, max-age=31536000, immutable' : 'public, max-age=0, must-revalidate' }
  const send = () => {
    let body = fs.readFileSync(file); const st = fs.statSync(file).mtimeMs
    if (/text|javascript|json|svg|xml/.test(headers['Content-Type']) && /gzip/.test(req.headers['accept-encoding'] || '')) {
      if (!zipCache.has(file + st)) zipCache.set(file + st, zlib.gzipSync(body, { level: 9 }))
      body = zipCache.get(file + st); headers['Content-Encoding'] = 'gzip'
    }
    headers['Content-Length'] = body.length
    res.writeHead(status, headers).end(body)
  }
  if (delay && url.startsWith('/hero/') && ext === '.jpg' && !url.includes('0001')) setTimeout(send, delay)
  else send()
}).listen(port, () => console.log(`http://localhost:${port}`))
