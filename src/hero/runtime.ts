import manifest from '../../public/hero/manifest.json'
import { toneFor } from './contrast'
import { BASE } from '../lib/base'
import { hexToRgb } from './contrast'

type SetName = 'desktop' | 'mobile'
export const heroSets = manifest.sets as Record<SetName, HeroSet>
export interface HeroSet {
  count: number; width: number; height: number; pad: number
  torch: { x0: number; x1: number; y0: number; y1: number }
  edge: { top: string[]; bottom: string[]; left: string[]; right: string[] }
  lum: number[]
}
const pad = (n: number, w: number) => String(n).padStart(w, '0')
export const frameUrl = (set: SetName, i: number) => `${BASE}/hero/${set}/frame_${pad(i + 1, heroSets[set].pad)}.jpg`

/** Connection/user settings that mean: show one still frame, download no sequence. */
export function shouldStayStatic(): boolean {
  if (typeof window === 'undefined') return true
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true
  const c = (navigator as any).connection
  if (c) {
    if (c.saveData) return true
    if (['slow-2g', '2g', '3g'].includes(c.effectiveType)) return true
    if (typeof c.downlink === 'number' && c.downlink > 0 && c.downlink < 1.2) return true
  }
  return false
}

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

interface Opts { root: HTMLElement; pin: HTMLElement; rect: HTMLElement; canvas: HTMLCanvasElement; onFirstDraw: () => void }

/** Sets up the scroll-driven sequence for the current screen shape. Returns a cleanup function. */
export async function startSequence(o: Opts): Promise<() => void> {
  const { gsap } = await import('gsap')
  const { ScrollTrigger } = await import('gsap/ScrollTrigger')
  gsap.registerPlugin(ScrollTrigger)

  let disposed = false
  let cleanupSet: (() => void) | null = null
  const mq = window.matchMedia('(orientation: portrait)')

  const run = () => {
    cleanupSet?.()
    const name: SetName = mq.matches ? 'mobile' : 'desktop'
    cleanupSet = initSet(name, o, gsap, ScrollTrigger)
  }
  run()
  const onShape = () => { if (!disposed) run() }
  mq.addEventListener('change', onShape)
  return () => { disposed = true; mq.removeEventListener('change', onShape); cleanupSet?.() }
}

function initSet(name: SetName, o: Opts, gsap: typeof import('gsap').gsap, ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger) {
  const set = heroSets[name]
  const N = set.count
  const { root, pin, rect, canvas } = o
  const ctx = canvas.getContext('2d', { alpha: false })!
  const imgs: (HTMLImageElement | null)[] = new Array(N).fill(null)
  const loaded: number[] = [] // sorted list of loaded indices
  let alive = true
  let current = 0
  let drawn = -1
  let firstDrawn = false
  let geom = { x: 0, y: 0, w: 0, h: 0, cw: 0, ch: 0, dpr: 1 }
  root.dataset.set = name

  // ---------- geometry (same contain-the-torch fit the CSS poster uses)
  const fit = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const hr = root.getBoundingClientRect()
    const rr = rect.getBoundingClientRect()
    const A = set.width / set.height
    const tw = set.torch.x1 - set.torch.x0, th = set.torch.y1 - set.torch.y0
    const cx = (set.torch.x0 + set.torch.x1) / 2
    const H = Math.min(rr.height / th, rr.width / (A * tw))
    const W = H * A
    geom = {
      x: (rr.left - hr.left) + rr.width / 2 - cx * W,
      y: (rr.bottom - hr.top) - set.torch.y1 * H,
      w: W, h: H, cw: Math.round(hr.width * dpr), ch: Math.round(hr.height * dpr), dpr,
    }
    if (canvas.width !== geom.cw || canvas.height !== geom.ch) { canvas.width = geom.cw; canvas.height = geom.ch }
    drawn = -1
  }

  const nearest = (i: number) => {
    if (imgs[i]) return i
    let best = -1, d = 1e9
    for (const k of loaded) { const dd = Math.abs(k - i); if (dd < d) { d = dd; best = k } }
    return best
  }

  const draw = (i: number) => {
    const k = nearest(i)
    if (k < 0) return
    if (drawn === i && imgs[i]) return
    const im = imgs[k]!
    const { x, y, w, h, cw, ch, dpr } = geom
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const vw = cw / dpr, vh = ch / dpr
    const top = set.edge.top[i], bottom = set.edge.bottom[i], left = set.edge.left[i], right = set.edge.right[i]
    // extended background, colours sampled from the frame edges
    ctx.fillStyle = top; ctx.fillRect(0, 0, vw, vh)
    ctx.fillStyle = bottom; ctx.fillRect(0, y + h - 1, vw, vh)
    ctx.fillStyle = left; ctx.fillRect(0, y, x + 1, h)
    ctx.fillStyle = right; ctx.fillRect(x + w - 1, y, vw, h)
    ctx.drawImage(im, x, y, w, h)
    // feather the image edges into the extended background
    const f = Math.min(w, h) * 0.1
    const edge = (col: string, x0: number, y0: number, x1: number, y1: number, rx: number, ry: number, rw: number, rh: number) => {
      const g = ctx.createLinearGradient(x0, y0, x1, y1)
      const c = hexToRgb(col)
      g.addColorStop(0, `rgba(${c.r},${c.g},${c.b},1)`); g.addColorStop(1, `rgba(${c.r},${c.g},${c.b},0)`)
      ctx.fillStyle = g; ctx.fillRect(rx, ry, rw, rh)
    }
    if (x > 0.5) edge(left, x, 0, x + f, 0, x, y, f, h)
    if (x + w < vw - 0.5) edge(right, x + w, 0, x + w - f, 0, x + w - f, y, f, h)
    if (y > 0.5) edge(top, 0, y, 0, y + f, x, y, w, f)
    drawn = i
    if (!firstDrawn) { firstDrawn = true; o.onFirstDraw() }
  }

  // ---------- loading: frame 1 -> every 8th -> the rest
  const queue: number[] = [0]
  for (let i = 8; i < N; i += 8) queue.push(i)
  queue.push(N - 1)
  for (let i = 0; i < N; i++) queue.push(i)
  const seen = new Set<number>()
  const order = queue.filter((i) => (seen.has(i) ? false : (seen.add(i), true)))
  let qi = 0, active = 0
  const MAX = 4
  let gate = 1 // only frame 1 before the page has finished loading, so the sequence never competes with first paint
  const pump = () => {
    while (alive && active < MAX && qi < Math.min(order.length, gate)) {
      const i = order[qi++]
      active++
      const im = new Image()
      im.decoding = 'async'
      im.src = frameUrl(name, i)
      im.decode().then(() => {
        if (!alive) return
        imgs[i] = im
        loaded.push(i); loaded.sort((a, b) => a - b)
        if (i === nearest(current)) { drawn = -1; draw(current) } else if (drawn === -1) draw(current)
        else if (Math.abs(i - current) < 3) { drawn = -1; draw(current) }
      }).catch(() => {}).finally(() => { active--; pump() })
    }
  }

  // ---------- progress -> frame, previews, text tone
  let lastTone = ''
  const applyProgress = (p: number) => {
    const i = Math.round(p * (N - 1))
    if (i !== current) current = i
    draw(current)
    root.style.setProperty('--prev', smooth(0.5, 0.88, p).toFixed(3))
    root.style.setProperty('--fade', smooth(0.9, 1, p).toFixed(3))
    root.style.setProperty('--hint', (1 - smooth(0, 0.08, p)).toFixed(3))
    const tone = toneFor(set.lum[i] ?? 0)
    const key = tone.fg + tone.scrimA
    if (key !== lastTone) {
      lastTone = key
      root.dataset.tone = tone.fg
      root.style.setProperty('--scrim', tone.scrimRgb)
      root.style.setProperty('--scrim-a', String(tone.scrimA))
      document.documentElement.dataset.heroTone = tone.fg
      document.documentElement.style.setProperty('--hero-scrim', tone.scrimRgb)
      document.documentElement.style.setProperty('--hero-scrim-a', String(tone.scrimA))
    }
  }

  fit()
  pump()
  const go = () => { if (gate === Infinity) return; gate = Infinity; pump() }
  const idle = () => ('requestIdleCallback' in window ? (window as any).requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 1500))
  if (document.readyState === 'complete') idle(); else window.addEventListener('load', idle, { once: true })
  window.addEventListener('scroll', go, { once: true, passive: true })
  window.addEventListener('touchstart', go, { once: true, passive: true })
  const state = { p: 0 }
  applyProgress(0)

  const portrait = name === 'mobile'
  const tween = gsap.to(state, {
    p: 1, ease: 'none',
    onUpdate: () => applyProgress(state.p),
    scrollTrigger: {
      trigger: pin, start: 'top top',
      end: portrait ? '+=80%' : '+=150%', // total hero scroll ≈ 180vh mobile / 250vh desktop
      pin: true, scrub: 0.5, anticipatePin: 1, invalidateOnRefresh: true,
    },
  })

  const ro = new ResizeObserver(() => { fit(); draw(current) })
  ro.observe(root); ro.observe(rect)
  const onLoad = () => { fit(); draw(current); ScrollTrigger.refresh() }
  window.addEventListener('orientationchange', onLoad)
  // restore a position that already has scroll (reload mid-page)
  requestAnimationFrame(() => applyProgress(state.p))

  return () => {
    alive = false
    window.removeEventListener('load', idle)
    window.removeEventListener('scroll', go)
    window.removeEventListener('touchstart', go)
    ro.disconnect()
    window.removeEventListener('orientationchange', onLoad)
    tween.scrollTrigger?.kill(true)
    tween.kill()
    imgs.fill(null)
  }
}
