import { Navigate, Outlet, Route, Routes, useParams } from 'react-router-dom'
import { LANGS, DEFAULT_LANG, type Lang } from './config/brand'
import { LangProvider } from './i18n/context'
import { Layout } from './components/Layout'
import Home from './pages/Home'
import Services from './pages/Services'
import Work from './pages/Work'
import Packages from './pages/Packages'
import About from './pages/About'
import Contact from './pages/Contact'
import Legal from './pages/Legal'
import NotFound from './pages/NotFound'

function LangShell({ forced }: { forced?: Lang }) {
  const { lang } = useParams()
  const l: Lang | null = forced ?? ((LANGS as string[]).includes(lang ?? '') ? (lang as Lang) : null)
  if (!l) return <LangProvider lang={DEFAULT_LANG}><Layout><NotFound /></Layout></LangProvider>
  return <LangProvider lang={l}><Layout><Outlet /></Layout></LangProvider>
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to={`/${DEFAULT_LANG}`} replace />} />
      <Route path="/:lang" element={<LangShell />}>
        <Route index element={<Home />} />
        <Route path="services" element={<Services />} />
        <Route path="work" element={<Work />} />
        <Route path="packages" element={<Packages />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="privacy" element={<Legal kind="privacy" />} />
        <Route path="terms" element={<Legal kind="terms" />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="*" element={<LangShell forced={DEFAULT_LANG} />}>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
