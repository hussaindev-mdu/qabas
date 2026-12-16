import { brand } from '../../config/brand'
import { useLang } from '../../i18n/context'
import { pathFor } from '../../lib/routes'
import { telHref, whatsappHref } from '../../lib/contact'
import { CrownDivider, WhatsAppIcon } from '../icons'
import { ContactForm } from './ContactForm'

export function FinalCta() {
  const { lang, t } = useLang()
  const wa = whatsappHref(`${pathFor(lang)}#contact`)
  const ext = wa.startsWith('http')
  return (
    <section id="contact" className="section cta on-dark" aria-labelledby="cta-h">
      <div className="wrap">
        <CrownDivider />
        <div className="cta__grid">
          <div className="cta__text">
            <h2 className="h2 cta__h" id="cta-h">{t.cta.h2}</h2>
            <p className="lead">{t.cta.p}</p>
            <p className="cta__or">{t.cta.or}</p>
            <ul className="cta__links">
              <li><a href={wa} className="link-plain" {...(ext ? { target: '_blank', rel: 'noopener' } : {})}><WhatsAppIcon />{t.common.whatsapp}</a></li>
              {brand.phone && <li><a href={telHref(brand.phone)} className="link-plain"><bdi dir="ltr">{brand.phone}</bdi></a></li>}
              {brand.email && <li><a href={`mailto:${brand.email}`} className="link-plain"><bdi dir="ltr">{brand.email}</bdi></a></li>}
            </ul>
          </div>
          <ContactForm />
        </div>
      </div>
    </section>
  )
}
