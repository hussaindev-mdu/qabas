import { Link } from 'react-router-dom'
import { Seo } from '../components/Seo'
import { useLang } from '../i18n/context'
import { pathFor } from '../lib/routes'
import { Arrow, Crown } from '../components/icons'

export default function NotFound() {
  const { lang, t } = useLang()
  return (
    <>
      <Seo page="notFound" />
      <section className="nf on-dark">
        <div className="wrap">
          <Crown className="nf__crown" width={180} height={36} />
          <p className="kicker" dir="ltr">404</p>
          <h1 className="display">{t.notFound.h1}</h1>
          <p className="lead">{t.notFound.p}</p>
          <p><Link to={pathFor(lang)} className="btn btn--ember">{t.notFound.cta}<Arrow /></Link></p>
        </div>
      </section>
    </>
  )
}
