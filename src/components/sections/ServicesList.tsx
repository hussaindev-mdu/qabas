import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../../i18n/context'
import { pathFor } from '../../lib/routes'
import { SitePreview, MiniSite, type MiniKind } from '../Previews'
import { Arrow, Check } from '../icons'
import { SectionHead } from './Work'

const VISUAL: Record<string, { site?: 'restaurant' | 'clinic' | 'realestate'; mini?: MiniKind }> = {
  business: { mini: 'business' }, store: { mini: 'store' }, landing: { mini: 'landing' },
  restaurant: { site: 'restaurant' }, clinic: { site: 'clinic' }, realestate: { site: 'realestate' },
  seo: { mini: 'seo' }, maintenance: { mini: 'maintenance' },
}
const names = { restaurant: 0, clinic: 1, realestate: 2 } as const

function Panel({ idx }: { idx: number }) {
  const { t } = useLang()
  const s = t.services.items[idx]
  const v = VISUAL[s.id]
  return (
    <div className="svc__panel">
      <div className="svc__visual">
        {v.site ? <SitePreview kind={v.site} name={t.work.items[names[v.site]].name} /> : <MiniSite kind={v.mini!} />}
      </div>
      <p className="svc__short">{s.short}</p>
      <ul className="svc__inc">{s.includes.map((x) => <li key={x}><Check />{x}</li>)}</ul>
    </div>
  )
}

export function ServicesList() {
  const { lang, t } = useLang()
  const [sel, setSel] = useState(0)
  return (
    <section className="section services" aria-labelledby="svc-h">
      <div className="wrap">
        <SectionHead id="svc-h" kicker={t.services.kicker} title={t.services.h2} intro={t.services.intro} />
        <div className="svc">
          <ul className="svc__list">
            {t.services.items.map((s, i) => (
              <li key={s.id} data-on={sel === i}>
                <button type="button" className="svc__btn" aria-expanded={sel === i} aria-controls={`svc-p-${i}`}
                  onClick={() => setSel(i)} onMouseEnter={() => setSel(i)} onFocus={() => setSel(i)}>
                  <span className="svc__idx" dir="ltr">{String(i + 1).padStart(2, '0')}</span>
                  <span className="svc__name">{s.title}</span>
                  <Arrow />
                </button>
                <div id={`svc-p-${i}`} className="svc__inline" hidden={sel !== i}><Panel idx={i} /></div>
              </li>
            ))}
          </ul>
          <div className="svc__side" aria-live="polite"><Panel idx={sel} /></div>
        </div>
        <p className="work__more"><Link to={pathFor(lang, 'services')} className="link-arrow">{t.common.seeServices}<Arrow /></Link></p>
      </div>
    </section>
  )
}
