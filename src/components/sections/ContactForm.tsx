import { useId, useState } from 'react'
import { useLang } from '../../i18n/context'
import { hasWhatsApp } from '../../config/brand'
import { parseSaudiMobile, whatsappUrl } from '../../lib/contact'
import { Arrow, WhatsAppIcon } from '../icons'
import { Bidi } from '../../lib/bidi'

type Errors = Partial<Record<'name' | 'phone' | 'service', string>>

export function ContactForm({ id = 'contact-form' }: { id?: string }) {
  const { t } = useLang()
  const f = t.form
  const uid = useId()
  const [v, setV] = useState({ name: '', business: '', phone: '', service: '', message: '' })
  const [err, setErr] = useState<Errors>({})
  const [status, setStatus] = useState<'idle' | 'opening' | 'unavailable'>('idle')
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setV((s) => ({ ...s, [k]: e.target.value }))
  const devNotice = import.meta.env.DEV && !hasWhatsApp

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const errors: Errors = {}
    if (!v.name.trim()) errors.name = f.errors.name
    const phone = parseSaudiMobile(v.phone)
    if (!phone) errors.phone = f.errors.phone
    if (!v.service) errors.service = f.errors.service
    setErr(errors)
    if (Object.keys(errors).length) {
      const first = (['name', 'phone', 'service'] as const).find((k) => errors[k])
      if (first) document.getElementById(`${uid}-${first}`)?.focus()
      return
    }
    if (!hasWhatsApp) { setStatus('unavailable'); return }
    const url = whatsappUrl(f.wa({ name: v.name.trim(), business: v.business.trim(), service: v.service, phone: phone!, message: v.message.trim() }))
    setStatus('opening')
    window.open(url, '_blank', 'noopener')
  }

  const field = (k: 'name' | 'phone' | 'service') => ({
    id: `${uid}-${k}`,
    'aria-invalid': err[k] ? true : undefined,
    'aria-describedby': err[k] ? `${uid}-${k}-err` : k === 'phone' ? `${uid}-phone-hint` : undefined,
  })
  const Err = ({ k }: { k: 'name' | 'phone' | 'service' }) => (err[k] ? <p id={`${uid}-${k}-err`} className="field__err" role="alert"><Bidi text={err[k]!} /></p> : null)

  return (
    <form id={id} className="form" onSubmit={submit} noValidate>
      {Object.keys(err).length > 0 && <p className="form__summary" role="alert">{f.summary}</p>}
      <div className="field">
        <label htmlFor={`${uid}-name`}>{f.name}</label>
        <input {...field('name')} name="name" autoComplete="name" value={v.name} onChange={set('name')} />
        <Err k="name" />
      </div>
      <div className="field">
        <label htmlFor={`${uid}-business`}>{f.business} <span className="field__opt">({f.optional})</span></label>
        <input id={`${uid}-business`} name="business" autoComplete="organization" value={v.business} onChange={set('business')} />
      </div>
      <div className="field">
        <label htmlFor={`${uid}-phone`}>{f.phone}</label>
        <input {...field('phone')} name="phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" className="ltr-in" placeholder="05XXXXXXXX" value={v.phone} onChange={set('phone')} />
        {!err.phone && <p id={`${uid}-phone-hint`} className="field__hint"><Bidi text={f.phoneHint} /></p>}
        <Err k="phone" />
      </div>
      <div className="field">
        <label htmlFor={`${uid}-service`}>{f.service}</label>
        <select {...field('service')} name="service" value={v.service} onChange={set('service')}>
          <option value="">{f.servicePlaceholder}</option>
          {t.services.items.map((s) => <option key={s.id} value={s.title}>{s.title}</option>)}
          <option value={f.otherService}>{f.otherService}</option>
        </select>
        <Err k="service" />
      </div>
      <div className="field">
        <label htmlFor={`${uid}-message`}>{f.message} <span className="field__opt">({f.optional})</span></label>
        <textarea id={`${uid}-message`} name="message" rows={4} placeholder={f.messagePlaceholder} value={v.message} onChange={set('message')} />
      </div>
      {devNotice && <p className="form__notice" data-kind="dev">{f.notConnected}</p>}
      {status === 'unavailable' && !devNotice && <p className="form__notice" role="status">{f.notConnectedPublic}</p>}
      {status === 'opening' && <p className="form__notice" role="status">{f.opening}</p>}
      <button type="submit" className="btn btn--ember btn--block"><WhatsAppIcon />{f.submit}<Arrow /></button>
    </form>
  )
}
