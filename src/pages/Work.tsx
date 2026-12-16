import { Link } from 'react-router-dom'
import { Seo } from '../components/Seo'
import { PageHead } from '../components/PageHead'
import { useLang } from '../i18n/context'
import { pathFor } from '../lib/routes'
import { SitePreview, type PreviewKind } from '../components/Previews'
import { Arrow } from '../components/icons'

const KINDS: PreviewKind[] = ['restaurant', 'clinic', 'realestate']

export default function Work() {
  const { lang, t } = useLang()
  const w = t.workPage
  return (
    <>
      <Seo page="work" />
      <PageHead kicker={t.work.kicker} title={w.h1} intro={w.intro} />
      {w.projects.map((p, i) => (
        <section key={p.id} id={p.id} className={`section case case--${i + 1} ${i === 1 ? '' : ''}`} aria-labelledby={`case-${p.id}`}>
          <div className="wrap case__grid">
            <div className="case__visual"><SitePreview kind={KINDS[i]} name={p.name} /></div>
            <div className="case__text">
              <span className="tag">{t.common.concept}</span>
              <h2 className="h2" id={`case-${p.id}`}>{p.name}</h2>
              <p className="work__sector">{p.sector}</p>
              <h3 className="kicker">{w.brief}</h3>
              <p className="lead">{p.brief}</p>
              <h3 className="kicker">{w.decisions}</h3>
              <ul className="plain">{p.decisions.map((d) => <li key={d}>{d}</li>)}</ul>
              <h3 className="kicker">{w.onPage}</h3>
              <ul className="inline-list">{p.onPage.map((d) => <li key={d}>{d}</li>)}</ul>
            </div>
          </div>
        </section>
      ))}
      <section className="section on-dark honest" aria-labelledby="honest-h">
        <div className="wrap honest__grid">
          <h2 className="h2" id="honest-h">{w.whatTitle}</h2>
          <div><p className="lead">{w.whatBody}</p>
            <p><Link to={pathFor(lang, 'contact')} className="btn btn--ember">{w.ctaH}<Arrow /></Link></p></div>
        </div>
      </section>
    </>
  )
}
