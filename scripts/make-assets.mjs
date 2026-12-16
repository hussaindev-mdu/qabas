// Self-hosted fonts + favicon set. Idempotent; runs before every build.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const root = process.cwd()
const nm = (p) => path.join(root, 'node_modules', p)
const fonts = path.join(root, 'public/fonts')
fs.mkdirSync(fonts, { recursive: true })
const copy = [
  ['@fontsource/alexandria/files/alexandria-arabic-600-normal.woff2', 'alexandria-arabic-600.woff2'],
  ['@fontsource/alexandria/files/alexandria-latin-600-normal.woff2', 'alexandria-latin-600.woff2'],
  ['@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-400-normal.woff2', 'plex-arabic-400.woff2'],
  ['@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-latin-400-normal.woff2', 'plex-latin-400.woff2'],
  ['@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-600-normal.woff2', 'plex-arabic-600.woff2'],
  ['@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-latin-600-normal.woff2', 'plex-latin-600.woff2'],
]
for (const [from, to] of copy) fs.copyFileSync(nm(from), path.join(fonts, to))

// Favicon: faceted flame on the night ground (matches the wordmark mark).
const flame = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${pad ? 0 : 14}" fill="#0E1F1B"/><g transform="translate(15.2 8) scale(1.6)"><path d="M10 0 2.5 13 5 22l5 6Z" fill="#C4491B"/><path d="M10 0l7.5 13L15 22l-5 6Z" fill="#F2622E"/><path d="M10 11 6.7 19.6 10 24l3.3-4.4Z" fill="#FFC9A8"/></g></svg>`
fs.writeFileSync(path.join(root, 'public/favicon.svg'), flame(false))
for (const [name, size, pad] of [['favicon-32.png', 32, false], ['favicon-512.png', 512, false], ['apple-touch-icon.png', 180, true]]) {
  await sharp(Buffer.from(flame(pad))).resize(size, size).png().toFile(path.join(root, 'public', name))
}

// Cache headers for static hosts (Netlify / Cloudflare Pages). `vercel.json` carries the same rules.
fs.writeFileSync(path.join(root, 'public/_headers'), `/hero/*\n  Cache-Control: public, max-age=31536000, immutable\n/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/og/*\n  Cache-Control: public, max-age=86400\n`)
console.log('[assets] fonts + favicons ready')
