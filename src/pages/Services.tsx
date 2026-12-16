import { Link } from 'react-router-dom'
import { Seo } from '../components/Seo'
import { PageHead } from '../components/PageHead'
import { useLang } from '../i18n/context'
import { pathFor } from '../lib/routes'
import { Arrow, Check } from '../components/icons'
import { SitePreview, MiniSite, type MiniKind } from '../components/Previews'

const VIS: Record<string, { site?: 'restaurant' | 'clinic' | 'realestate'; mini?: MiniKind }> = {
  business: { mini: 'business' }, store: { mini: 'store' }, landing: { mini: 'landing' },
  restaurant: { site: 'restaurant' }, clinic: { site: 'clinic' }, realestate: { site: 'realestate' },
  seo: { mini: 'seo' }, maintenance: { mini: 'maintenance' },
}
const idx = { restaurant: 0, clinic: 1, realestate: 2 } as const

export default function Services() {
  const { lang, t } = useLang()
  return (
    <>
      <Seo page="services" />
      <PageHead kicker={t.services.kicker} title={t.services.pageH1} intro={t.services.pageIntro} />
      <section className="section section--tight" aria-label={t.services.h2}>
        <div className="wrap">
          <ol className="svcpage">
            {t.services.items.map((s, i) => {
              const v = VIS[s.id]
              return (
                <li key={s.id} id={s.id} className="svcpage__row">
                  <div className="svcpage__head">
                    <span className="svcpage__n" dir="ltr">{String(i + 1).padStart(2, '0')}</span>
                    <h2 className="h3 svcpage__title">{s.title}</h2>
                  </div>
                  <div className="svcpage__body">
                    <p className="lead">{s.short}</p>
                    <p className="svcpage__for"><strong>{t.services.goodFor}</strong> {s.goodFor}</p>
                    <h3 className="kicker">{t.services.includes}</h3>
                    <ul className="svc__inc">{s.includes.map((x) => <li key={x}><Check />{x}</li>)}</ul>
                  </div>
                  <div className="svcpage__visual">{v.site ? <SitePreview kind={v.site} name={t.work.items[idx[v.site]].name} /> : <MiniSite kind={v.mini!} />}</div>
                </li>
              )
            })}
          </ol>
          <p className="work__more"><Link to={pathFor(lang, 'contact')} className="btn btn--ember">{t.services.cta}<Arrow /></Link></p>
        </div>
      </section>
    </>
  )
}
