import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useLang } from '../i18n/context'
import { Header } from './Header'
import { Footer } from './Footer'

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) { requestAnimationFrame(() => el.scrollIntoView({ block: 'start' })); return }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export function Layout({ children }: { children?: React.ReactNode }) {
  const { lang, t } = useLang()
  useEffect(() => {
    document.documentElement.lang = t.htmlLang
    document.documentElement.dir = t.dir
  }, [lang, t])
  return (
    <>
      <a href="#main" className="skip">{t.common.skip}</a>
      <ScrollManager />
      <Header />
      <main id="main" tabIndex={-1}>{children ?? <Outlet />}</main>
      <Footer />
    </>
  )
}
