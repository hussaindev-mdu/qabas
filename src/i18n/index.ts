import { en, type Dict } from './en'
import { ar } from './ar'
import type { Lang } from '../config/brand'

export type { Dict }
export const dicts: Record<Lang, Dict> = { en, ar }
export const getDict = (lang: Lang): Dict => dicts[lang]
export const other = (lang: Lang): Lang => (lang === 'ar' ? 'en' : 'ar')
