import { useId, useState } from 'react'
import { useLang } from '../../i18n/context'
import { Plus } from '../icons'
import { SectionHead } from './Work'

export function FaqSection() {
  const { t } = useLang()
  const uid = useId()
  const [open, setOpen] = useState<number | null>(0)
  return (
    <section className="section faq" aria-labelledby="faq-h">
      <div className="wrap faq__grid">
        <SectionHead id="faq-h" kicker={t.faq.kicker} title={t.faq.h2} className="faq__head" />
        <div className="faq__list">
          {t.faq.items.map((it, i) => (
            <div key={it.q} className="acc" data-open={open === i}>
              <h3>
                <button type="button" className="acc__btn" aria-expanded={open === i} aria-controls={`${uid}-${i}`} id={`${uid}-b${i}`} onClick={() => setOpen(open === i ? null : i)}>
                  <span>{it.q}</span><Plus />
                </button>
              </h3>
              <div id={`${uid}-${i}`} role="region" aria-labelledby={`${uid}-b${i}`} className="acc__panel"><div><p>{it.a}</p></div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
