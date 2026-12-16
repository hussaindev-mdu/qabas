import { Link } from 'react-router-dom'
import { brand } from '../../config/brand'
import { useLang } from '../../i18n/context'
import { pathFor } from '../../lib/routes'
import { formatPrice } from '../../lib/contact'
import { Arrow, Check, Dash } from '../icons'
import { SectionHead } from './Work'

type Id = 'essential' | 'business' | 'signature'
export const PKG_IDS: Id[] = ['essential', 'business', 'signature']

export function Price({ id }: { id: Id }) {
  const { t } = useLang()
  const p = brand.packages[id].price
  if (p == null) return <span className="price price--quote">{t.common.requestQuote}</span>
  return (
    <span className="price">
      <small>{t.common.from}</small>
      <span className="price__n"><bdi dir="ltr">{formatPrice(p)}</bdi> <span className="price__u">{t.common.sar}</span></span>
    </span>
  )
}

export function PackagesSection() {
  const { lang, t } = useLang()
  return (
    <section className="section packages" aria-labelledby="pkg-h">
      <div className="wrap">
        <SectionHead id="pkg-h" kicker={t.packages.kicker} title={t.packages.h2} intro={t.packages.intro} />
        <div className="pkg">
          {t.packages.items.map((p, i) => (
            <article key={p.id} className={`pkg__col ${i === 1 ? 'pkg__col--dark' : ''}`}>
              <h3 className="pkg__name">{p.name}</h3>
              <p className="pkg__for">{p.for}</p>
              <p className="pkg__price"><Price id={p.id as Id} /></p>
              <ul className="pkg__list">
                {p.features.map((f) => <li key={f}><Check />{f.replace('{n}', String(brand.packages[p.id as Id].pages))}</li>)}
              </ul>
              <Link to={pathFor(lang, 'contact')} className={`btn ${i === 1 ? 'btn--ember' : 'btn--line'}`}>{t.packages.cta}<Arrow /></Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

/** Full comparison table for the Packages page. */
export function CompareTable() {
  const { t } = useLang()
  const r = t.packages.rows
  const yes = (on: boolean) => (on ? <><Check /><span className="sr-only">{t.common.included}</span></> : <><Dash /><span className="sr-only">{t.common.notIncluded}</span></>)
  const rows: [string, (id: Id) => React.ReactNode][] = [
    [r.pages, (id) => t.packages.pagesUpTo(brand.packages[id].pages)],
    [r.languages, () => yes(true)],
    [r.design, (id) => yes(id !== 'essential')],
    [r.form, () => yes(true)],
    [r.seo, (id) => yes(id !== 'essential')],
    [r.store, (id) => yes(id === 'signature')],
    [r.motion, (id) => yes(id === 'signature')],
    [r.support, (id) => yes(id === 'signature')],
  ]
  return (
    <div className="table-wrap">
      <table className="compare">
        <caption className="sr-only">{t.packages.compare}</caption>
        <thead><tr><td />{t.packages.items.map((p) => <th key={p.id} scope="col">{p.name}</th>)}</tr></thead>
        <tbody>
          {rows.map(([label, cell]) => (
            <tr key={label}><th scope="row">{label}</th>{PKG_IDS.map((id) => <td key={id}>{cell(id)}</td>)}</tr>
          ))}
          <tr className="compare__price"><th scope="row">{t.packages.startsAt}</th>{PKG_IDS.map((id) => <td key={id}><Price id={id} /></td>)}</tr>
        </tbody>
      </table>
    </div>
  )
}
