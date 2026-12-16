import { Link } from 'react-router-dom'
import { brand } from '../config/brand'
import { useLang } from '../i18n/context'
import { pathFor, type PageId } from '../lib/routes'
import { telHref, whatsappUrl } from '../lib/contact'
import { Wordmark } from './Wordmark'
import { Crown } from './icons'

const SOCIAL: Record<string, { en: string; ar: string }> = {
  instagram: { en: 'Instagram', ar: 'إنستغرام' }, x: { en: 'X', ar: 'إكس' }, linkedin: { en: 'LinkedIn', ar: 'لينكدإن' },
  tiktok: { en: 'TikTok', ar: 'تيك توك' }, snapchat: { en: 'Snapchat', ar: 'سناب شات' },
}

export function Footer() {
  const { lang, t } = useLang()
  const f = t.footer
  const wa = whatsappUrl()
  const social = Object.entries(brand.social).filter(([, v]) => v)
  const pages: PageId[] = ['services', 'work', 'packages', 'about', 'contact']
  return (
    <footer className="footer on-dark">
      <Crown className="footer__crest" facets />
      <div className="wrap footer__grid">
        <div className="footer__brand">
          <Wordmark />
          <p className="footer__tag">{f.tagline}</p>
          <p className="footer__small">{f.basedIn}</p>
        </div>
        <nav aria-label={t.common.footerNav} className="footer__col">
          <h2 className="footer__h">{f.explore}</h2>
          <ul>{pages.map((p) => <li key={p}><Link to={pathFor(lang, p)}>{t.nav[p as keyof typeof t.nav]}</Link></li>)}</ul>
        </nav>
        {(brand.phone || brand.email || wa || social.length > 0) && (
          <div className="footer__col">
            <h2 className="footer__h">{f.contact}</h2>
            <ul>
              {brand.phone && <li><a href={telHref(brand.phone)}><bdi dir="ltr">{brand.phone}</bdi></a></li>}
              {wa && <li><a href={wa} target="_blank" rel="noopener">{t.common.whatsapp}</a></li>}
              {brand.email && <li><a href={`mailto:${brand.email}`}><bdi dir="ltr">{brand.email}</bdi></a></li>}
              {social.map(([k, v]) => <li key={k}><a href={v} target="_blank" rel="noopener me">{SOCIAL[k]?.[lang] ?? k}</a></li>)}
            </ul>
          </div>
        )}
        <div className="footer__col">
          <h2 className="footer__h">{f.legal}</h2>
          <ul>
            <li><Link to={pathFor(lang, 'privacy')}>{f.privacy}</Link></li>
            <li><Link to={pathFor(lang, 'terms')}>{f.terms}</Link></li>
            {brand.commercialRegistration && <li className="footer__reg">{f.cr}: <bdi dir="ltr">{brand.commercialRegistration}</bdi></li>}
            {brand.vat && <li className="footer__reg">{f.vat}: <bdi dir="ltr">{brand.vat}</bdi></li>}
          </ul>
        </div>
      </div>
      <div className="wrap footer__base"><p>{f.rights}</p></div>
    </footer>
  )
}
