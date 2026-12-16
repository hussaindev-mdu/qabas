import { useEffect, useRef, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../i18n/context'
import { pathFor } from '../lib/routes'
import { whatsappHref } from '../lib/contact'
import { heroSets, shouldStayStatic, startSequence, frameUrl } from '../hero/runtime'
import { SitePreview } from './Previews'
import { Arrow, WhatsAppIcon } from './icons'

const vars = (() => {
  const o: Record<string, string | number> = {}
  ;(['desktop', 'mobile'] as const).forEach((k) => {
    const s = heroSets[k], p = k === 'desktop' ? 'd' : 'm'
    o[`--${p}-A`] = (s.width / s.height).toFixed(5)
    o[`--${p}-tw`] = (s.torch.x1 - s.torch.x0).toFixed(4)
    o[`--${p}-th`] = (s.torch.y1 - s.torch.y0).toFixed(4)
    o[`--${p}-cx`] = ((s.torch.x0 + s.torch.x1) / 2).toFixed(4)
    o[`--${p}-ty1`] = s.torch.y1.toFixed(4)
  })
  o['--bg-d'] = heroSets.desktop.edge.top[0]
  o['--bg-m'] = heroSets.mobile.edge.top[0]
  return o as CSSProperties
})()

function Poster({ last }: { last?: boolean }) {
  const d = heroSets.desktop.count - 1, m = heroSets.mobile.count - 1
  const i = last ? [d, m] : [0, 0]
  return (
    <picture className={`hero__poster ${last ? 'is-last' : 'is-first'}`}>
      <source media="(orientation: portrait)" srcSet={frameUrl('mobile', i[1])} {...(last ? {} : { width: heroSets.mobile.width, height: heroSets.mobile.height })} />
      <img
        src={frameUrl('desktop', i[0])}
        alt=""
        {...(last ? {} : { width: heroSets.desktop.width, height: heroSets.desktop.height })}
        decoding="async"
        {...(last ? { loading: 'lazy' as const } : { fetchPriority: 'high' as const })}
      />
    </picture>
  )
}

export function Hero() {
  const { lang, t } = useLang()
  const pin = useRef<HTMLElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const rect = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const contact = { pathname: pathFor(lang), hash: '#contact' }
  const wa = whatsappHref(`${pathFor(lang)}#contact`)
  const waExternal = wa.startsWith('http')
  const items = t.work.items

  useEffect(() => {
    const el = pin.current!
    const html = document.documentElement
    if (shouldStayStatic()) {
      el.dataset.mode = 'static'
      html.dataset.heroTone = 'ink'
      return
    }
    el.dataset.mode = 'seq'
    let stop: (() => void) | undefined
    let cancelled = false
    startSequence({
      root: root.current!, pin: el, rect: rect.current!, canvas: canvas.current!,
      onFirstDraw: () => el.classList.add('is-ready'),
    }).then((s) => { if (cancelled) s(); else stop = s })
    return () => {
      cancelled = true
      stop?.()
    }
  }, [])

  // The torch zone always starts below the copy block, whatever the language, font or viewport,
  // so text can never cover the torch.
  useEffect(() => {
    const el = pin.current!, c = copy.current!, r = root.current!
    const measure = () => {
      const gap = Math.max(12, Math.round(window.innerHeight * 0.02))
      el.style.setProperty('--copy-bottom', Math.ceil(c.getBoundingClientRect().bottom - r.getBoundingClientRect().top + gap) + 'px')
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(c); ro.observe(r)
    document.fonts?.ready.then(measure)
    return () => ro.disconnect()
  }, [])

  // static mode still needs the header state
  useEffect(() => {
    const el = pin.current!
    const html = document.documentElement
    const hdr = () => { html.dataset.hero = el.getBoundingClientRect().bottom > 72 ? 'in' : 'out' }
    hdr()
    window.addEventListener('scroll', hdr, { passive: true })
    return () => window.removeEventListener('scroll', hdr)
  }, [])

  return (
    <>
      <div className="hero-host">
      <section ref={pin} className="hero-pin" data-mode="seq" aria-labelledby="hero-title" style={vars}>
        <div ref={root} className="hero" data-tone="paper">
          <div ref={rect} className="hero__rect">
            <Poster />
            <Poster last />
          </div>
          <canvas ref={canvas} className="hero__canvas" aria-hidden="true" role="presentation" />
          <div className="hero__scrim" aria-hidden="true" />
          <div className="hero__fade" aria-hidden="true" />
          <div ref={copy} className="hero__copy">
            <h1 id="hero-title" className="hero__h1">{t.hero.h1}</h1>
            <p className="hero__sub">{t.hero.sub}</p>
            <div className="hero__cta">
              <Link to={contact} className="btn btn--ember">{t.common.startProject}<Arrow /></Link>
              {waExternal ? (
                <a href={wa} className="btn btn--ghost" target="_blank" rel="noopener"><WhatsAppIcon />{t.common.whatsapp}</a>
              ) : (
                <Link to={contact} className="btn btn--ghost"><WhatsAppIcon />{t.common.whatsapp}</Link>
              )}
            </div>
          </div>
          <div className="hero__previews" aria-hidden="true">
            {(['restaurant', 'clinic', 'realestate'] as const).map((k, i) => (
              <div key={k} className={`hero__preview hero__preview--${i + 1}`}><SitePreview kind={k} name={items[i].name} /></div>
            ))}
          </div>
        </div>
      </section>
      </div>
      <section className="preview-strip" aria-label={t.common.previewsLabel}>
        <div className="preview-strip__track">
          {(['restaurant', 'clinic', 'realestate'] as const).map((k, i) => (
            <figure key={k} className="preview-strip__item">
              <SitePreview kind={k} name={items[i].name} />
              <figcaption><span className="tag">{t.common.concept}</span> {items[i].name}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </>
  )
}
