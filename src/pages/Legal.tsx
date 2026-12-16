import { brand } from '../config/brand'
import { Seo } from '../components/Seo'
import { PageHead } from '../components/PageHead'
import { useLang } from '../i18n/context'

/** Flip to true once a lawyer has reviewed the drafts; the "pending review" note then disappears. */
export const LEGAL_REVIEWED = false

export default function Legal({ kind }: { kind: 'privacy' | 'terms' }) {
  const { t } = useLang()
  const d = t.legal[kind]
  return (
    <>
      <Seo page={kind} />
      <PageHead title={d.h1} intro={d.intro} />
      <section className="section section--tight">
        <div className="wrap legal">
          <p className="fine">{t.legal.updated}: <time dateTime={brand.legalUpdated}>{brand.legalUpdated}</time></p>
          {!LEGAL_REVIEWED && <p className="legal__draft" role="note">{t.legal.draftNote}</p>}
          {d.sections.map((s, i) => (
            <section key={s.h} aria-labelledby={`l-${i}`} className="legal__sec">
              <h2 className="h3" id={`l-${i}`}>{s.h}</h2>
              {s.p.map((p) => <p key={p}>{p}</p>)}
            </section>
          ))}
        </div>
      </section>
    </>
  )
}
