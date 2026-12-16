import { useEffect, useRef } from 'react'
import { useLang } from '../../i18n/context'
import { SectionHead } from './Work'

export function ProcessSection() {
  const { t } = useLang()
  const root = useRef<HTMLElement>(null)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = root.current!
    const steps = Array.from(el.querySelectorAll<HTMLElement>('.process__step'))
    let kill: (() => void) | undefined
    let off = false
    ;(async () => {
      const { gsap } = await import('gsap')
      const { ScrollTrigger } = await import('gsap/ScrollTrigger')
      if (off) return
      gsap.registerPlugin(ScrollTrigger)
      const s = { p: 0 }
      el.style.setProperty('--p', '0')
      steps.forEach((x) => x.classList.remove('is-lit'))
      const vertical = () => window.matchMedia('(max-width: 900px)').matches
      const tween = gsap.to(s, {
        p: 1, ease: 'none',
        onUpdate: () => {
          el.style.setProperty('--p', s.p.toFixed(4))
          steps.forEach((x, i) => x.classList.toggle('is-lit', s.p >= i / (steps.length - 1) - 0.001))
        },
        scrollTrigger: { trigger: el.querySelector('.process__track'), start: () => (vertical() ? 'top 75%' : 'top 70%'), end: () => (vertical() ? 'bottom 60%' : 'top 30%'), scrub: 0.6, invalidateOnRefresh: true },
      })
      kill = () => { tween.scrollTrigger?.kill(); tween.kill() }
    })()
    return () => { off = true; kill?.() }
  }, [])
  return (
    <section ref={root} className="section process on-dark" aria-labelledby="proc-h">
      <div className="wrap">
        <SectionHead id="proc-h" kicker={t.process.kicker} title={t.process.h2} />
        <ol className="process__track">
          <li aria-hidden className="process__rail"><span className="process__line" /></li>
          {t.process.steps.map((s, i) => (
            <li key={s.h} className="process__step is-lit">
              <span className="process__dot" aria-hidden />
              <span className="process__n" dir="ltr">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="h3">{s.h}</h3>
              <p>{s.p}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
