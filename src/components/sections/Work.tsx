import { Link } from 'react-router-dom'
import { useLang } from '../../i18n/context'
import { pathFor } from '../../lib/routes'
import { SitePreview, type PreviewKind } from '../Previews'
import { Arrow } from '../icons'

const KINDS: PreviewKind[] = ['restaurant', 'clinic', 'realestate']

export function SectionHead({ kicker, title, intro, id, className = '' }: { kicker: string; title: string; intro?: string; id?: string; className?: string }) {
  return (
    <div className={`shead ${className}`}>
      <p className="kicker">{kicker}</p>
      <h2 className="h2" id={id}>{title}</h2>
      {intro && <p className="lead">{intro}</p>}
    </div>
  )
}

export function WorkSection() {
  const { lang, t } = useLang()
  return (
    <section className="section work" aria-labelledby="work-h">
      <div className="wrap">
        <SectionHead id="work-h" kicker={t.work.kicker} title={t.work.h2} intro={t.work.intro} />
        <ol className="work__list">
          {t.work.items.map((it, i) => (
            <li key={it.id} className={`work__item work__item--${i + 1}`}>
              <div className="work__visual"><SitePreview kind={KINDS[i]} name={it.name} /></div>
              <div className="work__text">
                <span className="tag">{t.common.concept}</span>
                <h3 className="h3">{it.name}</h3>
                <p className="work__sector">{it.sector}</p>
                <p>{it.line}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="work__more"><Link to={pathFor(lang, 'work')} className="link-arrow">{t.work.cta}<Arrow /></Link></p>
      </div>
    </section>
  )
}
