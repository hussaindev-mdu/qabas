// Builds optimised hero frames + manifest. Originals are never modified.
// Source folders are read-only. Output: public/hero/{desktop,mobile}/frame_0001.jpg + manifest.json
// If public/hero/<set> already has frames AND no source folder is found, we leave them untouched.
import sharp from 'sharp'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

const root = process.cwd()
// true = ship the ORIGINAL frames byte-for-byte (no resize, no recompression, no corner-mark patch); only renamed/renumbered so the sequence runs dark -> light.
const KEEP_ORIGINAL = true
const SETS = {
  desktop: {
    src: 'Torch_facets_unfold_and_glow_cd7f877a_1080p-frames',
    w: KEEP_ORIGINAL ? 1920 : 1600, h: KEEP_ORIGINAL ? 1080 : 900, q: 76,
    // torch bounding box as fractions of the frame (measured on the open frame, widest state)
    torch: { x0: 0.355, x1: 0.645, y0: 0.2, y1: 0.93 },
    // AI-tool sparkle mark painted bottom-right in the source frames; patched in optimised copies only
    mark: { x0: 0.875, x1: 0.945, y0: 0.795, y1: 0.9 },
    budget: 6 * 1024 * 1024,
  },
  mobile: {
    src: 'Torch_unfolding_and_glowing_0d73673d_1080p-frames',
    w: KEEP_ORIGINAL ? 1080 : 648, h: KEEP_ORIGINAL ? 1920 : 1152, q: 72,
    torch: { x0: 0.18, x1: 0.82, y0: 0.24, y1: 0.9 },
    mark: { x0: 0.79, x1: 0.89, y0: 0.875, y1: 0.945 },
    budget: 3 * 1024 * 1024,
  },
}
const hex = (r, g, b) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')
const lum = ([r, g, b]) => {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}
async function meanRegion(buf, w, h, x, y, rw, rh) {
  const piece = await sharp(buf).extract({ left: x, top: y, width: rw, height: rh }).png().toBuffer()
  const st = await sharp(piece).stats()
  return st.channels.slice(0, 3).map((c) => c.mean)
}

const manifestPath = path.join(root, 'public/hero/manifest.json')
const previous = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : null
const manifest = { sets: {}, notes: [] }
for (const [name, cfg] of Object.entries(SETS)) {
  const srcDir = path.join(root, cfg.src)
  const outDir = path.join(root, 'public/hero', name)
  if (!fs.existsSync(srcDir)) {
    // keep whatever is already in public/hero
    const existing = fs.existsSync(outDir) ? fs.readdirSync(outDir).filter((f) => /^frame_\d+\.jpg$/.test(f)) : []
    if (!existing.length) throw new Error(`No frames for ${name}`)
    console.log(`[hero] ${name}: source folder missing, keeping existing public/hero/${name}`)
    continue
  }
  const files = fs.readdirSync(srcDir).filter((f) => /^frame[-_]\d+\.jpe?g$/i.test(f)).sort()
  // Fingerprint = settings + source file names/sizes. Unchanged → leave the existing frames alone (no rewrite, no git noise).
  const key = crypto.createHash('sha1').update(JSON.stringify(cfg) + KEEP_ORIGINAL + files.map((f) => f + fs.statSync(path.join(srcDir, f)).size).join('|') + fs.readFileSync(new URL(import.meta.url)).toString().length).digest('hex')
  const prev = previous?.sets?.[name]
  if (prev?.key === key && fs.existsSync(outDir) && fs.readdirSync(outDir).filter((f) => /^frame_\d+\.jpg$/.test(f)).length === prev.count) {
    manifest.sets[name] = prev; manifest.notes.push(...(previous.notes || []).filter((n) => n.startsWith(name)))
    console.log(`[hero] ${name}: up to date, not regenerated`)
    continue
  }
  const nums = files.map((f) => +f.match(/(\d+)/)[1])
  const gaps = nums.filter((n, i) => n !== nums[0] + i).length
  if (gaps) manifest.notes.push(`${name}: numbering gaps detected; frames are renumbered contiguously`)
  // direction check: the brief says dark -> light. Compare first and last frame edge luminance.
  const edge = async (f) => {
    const b = await sharp(path.join(srcDir, f)).resize(64, 36, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true })
    const px = (x, y) => [0, 1, 2].map((c) => b.data[(y * 64 + x) * 3 + c])
    return lum(px(3, 3))
  }
  const l0 = await edge(files[0]); const l1 = await edge(files[files.length - 1])
  const reversed = l0 > l1
  if (reversed) manifest.notes.push(`${name}: source runs light -> dark; optimised copies are written in reverse (dark -> light)`)
  const ordered = reversed ? [...files].reverse() : files
  fs.rmSync(outDir, { recursive: true, force: true }); fs.mkdirSync(outDir, { recursive: true })
  let bytes = 0; const top = [], bottom = [], left = [], right = []; const L = []
  for (let i = 0; i < ordered.length; i++) {
    const inFile = path.join(srcDir, ordered[i])
    let buf
    if (KEEP_ORIGINAL) {
      buf = fs.readFileSync(inFile)
    } else {
      let img = sharp(inFile).resize(cfg.w, cfg.h, { fit: 'fill' })
      buf = await img.jpeg({ quality: 95 }).toBuffer()
      // patch mark: horizontal row-wise interpolation across the mark box (floor/wall are smooth there)
      const m = cfg.mark
      const raw = await sharp(buf).raw().toBuffer({ resolveWithObject: true })
      const W = raw.info.width, C = raw.info.channels, d = raw.data
      const bx = Math.round(m.x0 * W), bx2 = Math.round(m.x1 * W), by = Math.round(m.y0 * cfg.h), by2 = Math.round(m.y1 * cfg.h)
      const at = (x, y, c) => { let s2 = 0; for (let k = -2; k <= 2; k++) s2 += d[(Math.min(by2 + 4, Math.max(0, y + k)) * W + x) * C + c]; return s2 / 5 }
      for (let y = by; y < by2; y++) for (let x = bx; x < bx2; x++) {
        const t = (x - bx) / (bx2 - bx)
        for (let c = 0; c < 3; c++) {
          const v = at(bx - 3, y, c) * (1 - t) + at(bx2 + 3, y, c) * t
          d[(y * W + x) * C + c] = v + (((x * 73856093) ^ (y * 19349663)) % 255 / 255 - 0.5) * 2.5
        }
      }
      buf = await sharp(d, { raw: { width: W, height: cfg.h, channels: C } }).jpeg({ quality: cfg.q, mozjpeg: true, chromaSubsampling: '4:2:0' }).toBuffer()

    }
    const out = path.join(outDir, `frame_${String(i + 1).padStart(4, '0')}.jpg`)
    fs.writeFileSync(out, buf); bytes += buf.length
    const sw = Math.round(cfg.w * 0.02), sh = Math.round(cfg.h * 0.02)
    const t = await meanRegion(buf, cfg.w, cfg.h, 0, 0, cfg.w, sh)
    const b = await meanRegion(buf, cfg.w, cfg.h, 0, cfg.h - sh, cfg.w, sh)
    const l = await meanRegion(buf, cfg.w, cfg.h, 0, 0, sw, cfg.h)
    const r = await meanRegion(buf, cfg.w, cfg.h, cfg.w - sw, 0, sw, cfg.h)
    top.push(hex(...t)); bottom.push(hex(...b)); left.push(hex(...l)); right.push(hex(...r)); L.push(+lum(t).toFixed(4))
  }
  const srcBytes = files.reduce((s, f) => s + fs.statSync(path.join(srcDir, f)).size, 0)
  const sample = await sharp(path.join(srcDir, files[0])).metadata()
  manifest.sets[name] = {
    count: ordered.length, width: cfg.w, height: cfg.h, pattern: `/hero/${name}/frame_{n}.jpg`, pad: 4,
    bytes, originalBytes: srcBytes, originalSize: [sample.width, sample.height], reversedFromSource: reversed, gaps,
    torch: cfg.torch, edge: { top, bottom, left, right }, lum: L,
    key, firstColor: top[0], lastColor: bottom[ordered.length - 1],
  }
  console.log(`[hero] ${name}: ${ordered.length} frames, ${(bytes / 1048576).toFixed(2)} MB (source ${(srcBytes / 1048576).toFixed(1)} MB), reversed=${reversed}, budget ${(cfg.budget / 1048576)}MB ${bytes < cfg.budget ? 'OK' : 'OVER'}`)
}
fs.mkdirSync(path.join(root, 'public/hero'), { recursive: true })
if (Object.keys(manifest.sets).length) {
  fs.writeFileSync(manifestPath, JSON.stringify(manifest))
}
