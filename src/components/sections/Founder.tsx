import { brand } from '../../config/brand'
import { useLang } from '../../i18n/context'
import { SectionHead } from './Work'

function Portrait({ label, initial }: { label: string; initial: string }) {
  return (
    <figure className="portrait" role="img" aria-label={label}>
      <svg viewBox="0 0 320 400" preserveAspectRatio="xMidYMid slice" aria-hidden focusable="false">
        <rect width="320" height="400" fill="#0E1F1B" />
        <path d="M0 400V250L110 150 200 250 320 120V400Z" fill="#17302A" />
        <path d="M110 150 200 250 150 400H0V250Z" fill="#1E3B34" />
        <path d="M200 250 320 120V400H150Z" fill="#6B4A38" opacity=".85" />
        <path d="M160 40 232 150 160 250 88 150Z" fill="#F2622E" />
        <path d="M160 40 232 150 160 150Z" fill="#FF8A57" />
        <path d="M160 150 232 150 160 250Z" fill="#C4491B" />
        <path d="M160 90 196 150 160 205 124 150Z" fill="#FFC9A8" opacity=".9" />
      </svg>
      <span className="portrait__initial" aria-hidden>{initial}</span>
    </figure>
  )
}

export function FounderSection() {
  const { lang, t } = useLang()
  const name = lang === 'ar' ? brand.founder.nameAr : brand.founder.nameEn
  return (
    <section className="section founder" aria-labelledby="founder-h">
      <div className="wrap founder__grid">
        <Portrait label={t.founder.portraitLabel} initial={lang === 'ar' ? 'م' : name.charAt(0)} />
        <div className="founder__body">
          <SectionHead id="founder-h" kicker={t.founder.kicker} title={t.founder.h2} />
          {t.founder.note.map((p, i) => <p key={i} className={i === 0 ? 'founder__big' : 'lead'}>{p}</p>)}
          <p className="founder__sign"><strong>{t.founder.sign}</strong><span>{t.founder.role}</span></p>
        </div>
      </div>
    </section>
  )
}
export { Portrait }
