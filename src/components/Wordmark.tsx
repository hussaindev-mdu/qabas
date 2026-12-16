import { Link } from 'react-router-dom'
import { brand } from '../config/brand'
import { useLang } from '../i18n/context'
import { pathFor } from '../lib/routes'
import { FlameMark } from './icons'

/** Text wordmark + faceted flame. Reads the name from brand.ts, so renaming the brand updates it everywhere. */
export function Wordmark({ asLink = true }: { asLink?: boolean }) {
  const { lang } = useLang()
  const inner = (
    <>
      <FlameMark size={26} />
      <span className="wordmark__text">{lang === 'ar' ? brand.nameAr : brand.nameEn}</span>
    </>
  )
  return asLink ? (
    <Link to={pathFor(lang)} className="wordmark" aria-label={lang === 'ar' ? brand.nameAr : brand.nameEn}>{inner}</Link>
  ) : (
    <span className="wordmark">{inner}</span>
  )
}
