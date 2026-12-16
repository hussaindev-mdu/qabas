import { brand } from '../config/brand'
import { Seo } from '../components/Seo'
import { PageHead } from '../components/PageHead'
import { useLang } from '../i18n/context'
import { pathFor } from '../lib/routes'
import { telHref, whatsappHref } from '../lib/contact'
import { ContactForm } from '../components/sections/ContactForm'
import { WhatsAppIcon } from '../components/icons'

export default function Contact() {
  const { lang, t } = useLang()
  const c = t.contactPage
  const wa = whatsappHref(`${pathFor(lang, 'contact')}#contact`)
  return (
    <>
      <Seo page="contact" />
      <PageHead title={c.h1} intro={c.intro} />
      <section id="contact" className="section section--tight" aria-label={t.nav.contact}>
        <div className="wrap contact__grid">
          <aside className="contact__side">
            <h2 className="kicker">{c.channels}</h2>
            <ul className="cta__links cta__links--light">
              <li><a href={wa} className="link-plain" {...(wa.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}><WhatsAppIcon />{t.common.whatsapp}</a></li>
              {brand.phone && <li><a href={telHref(brand.phone)} className="link-plain"><bdi dir="ltr">{brand.phone}</bdi></a></li>}
              {brand.email && <li><a href={`mailto:${brand.email}`} className="link-plain"><bdi dir="ltr">{brand.email}</bdi></a></li>}
            </ul>
            <p className="fine">{c.location}</p>
            <h2 className="kicker contact__next">{c.nextH}</h2>
            <ol className="contact__steps">{c.next.map((s) => <li key={s.h}><strong>{s.h}</strong><span>{s.p}</span></li>)}</ol>
          </aside>
          <div className="contact__form"><ContactForm id="contact-form" /></div>
        </div>
      </section>
    </>
  )
}
