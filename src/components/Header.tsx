import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useLang } from '../i18n/context'
import { other } from '../i18n'
import { pathFor, switchPath, type PageId } from '../lib/routes'
import { Wordmark } from './Wordmark'
import { MenuIcon, CloseIcon, Arrow } from './icons'

const ITEMS: PageId[] = ['services', 'work', 'packages', 'about', 'contact']

export function Header() {
  const { lang, t } = useLang()
  const loc = useLocation()
  const [open, setOpen] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const to = other(lang)

  useEffect(() => { setOpen(false) }, [loc.pathname])

  useEffect(() => {
    const html = document.documentElement
    html.classList.toggle('menu-open', open)
    if (!open) return
    const first = menu.current?.querySelector<HTMLElement>('a,button')
    first?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); return }
      if (e.key !== 'Tab') return
      const f = [btn.current, ...Array.from(menu.current?.querySelectorAll<HTMLElement>('a,button') ?? [])].filter(Boolean) as HTMLElement[]
      const i = f.indexOf(document.activeElement as HTMLElement)
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus() }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus() }
    }
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('keydown', key); html.classList.remove('menu-open') }
  }, [open])

  const links = ITEMS.map((p) => (
    <NavLink key={p} to={pathFor(lang, p)} className="nav__link">{t.nav[p as keyof typeof t.nav]}</NavLink>
  ))
  const langLink = (
    <Link to={switchPath(loc.pathname, to) + loc.hash} lang={to === 'ar' ? 'ar' : 'en'} hrefLang={to === 'ar' ? 'ar-SA' : 'en'} className="nav__lang" title={t.switchTitle}>
      {t.switchLabel}
    </Link>
  )

  return (
    <header className="header" data-open={open}>
      <div className="header__bar wrap">
        <Wordmark />
        <nav className="nav" aria-label={t.common.mainNav}>{links}</nav>
        <div className="header__end">
          {langLink}
          <Link to={pathFor(lang, 'contact')} className="btn btn--ember btn--sm header__cta">{t.common.startProject}</Link>
          <button ref={btn} type="button" className="header__toggle" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}>
            <span className="sr-only">{open ? t.common.close : t.common.menu}</span>
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>
      <div id="menu" ref={menu} className="menu" hidden={!open}>
        <nav className="menu__nav" aria-label={t.common.mainNav}>
          {ITEMS.map((p, i) => (
            <NavLink key={p} to={pathFor(lang, p)} className="menu__link" style={{ ['--i' as string]: i }}>
              <span>{t.nav[p as keyof typeof t.nav]}</span><Arrow />
            </NavLink>
          ))}
        </nav>
        <div className="menu__foot">
          <Link to={pathFor(lang, 'contact')} className="btn btn--ember">{t.common.startProject}<Arrow /></Link>
          {langLink}
        </div>
      </div>
    </header>
  )
}
