import { useLang } from '../../i18n/context'
import { SectionHead } from './Work'

export function WhySection() {
  const { t } = useLang()
  return (
    <section className="section why on-dark" aria-labelledby="why-h">
      <div className="wrap">
        <SectionHead id="why-h" kicker={t.why.kicker} title={t.why.h2} />
        <ol className="why__list">
          {t.why.items.map((it) => (
            <li key={it.n} className="why__row">
              <span className="why__n" dir="ltr">{it.n}</span>
              <h3 className="h3">{it.h}</h3>
              <p>{it.p}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
