import { createContext, useContext } from 'react'
import type { Lang } from '../config/brand'
import { getDict, type Dict } from './index'

interface Ctx { lang: Lang; t: Dict }
export const LangContext = createContext<Ctx>({ lang: 'ar', t: getDict('ar') })
export const useLang = () => useContext(LangContext)
export const LangProvider = ({ lang, children }: { lang: Lang; children: React.ReactNode }) => (
  <LangContext.Provider value={{ lang, t: getDict(lang) }}>{children}</LangContext.Provider>
)
