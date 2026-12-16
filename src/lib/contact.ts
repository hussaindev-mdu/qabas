import { brand, hasWhatsApp } from '../config/brand'

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩'
export const normaliseDigits = (s: string) => s.replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))

/** Accepts 05XXXXXXXX and +9665XXXXXXXX (spaces / dashes tolerated). Returns canonical +9665XXXXXXXX or null. */
export function parseSaudiMobile(input: string): string | null {
  const v = normaliseDigits(input).replace(/[\s\-().]/g, '')
  if (/^05\d{8}$/.test(v)) return '+966' + v.slice(1)
  if (/^\+9665\d{8}$/.test(v)) return v
  return null
}

export const whatsappDigits = () => brand.whatsapp.replace(/\D/g, '')
export function whatsappUrl(text?: string) {
  const d = whatsappDigits()
  if (!d) return ''
  return `https://wa.me/${d}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}
/** Where WhatsApp buttons point: wa.me when connected, otherwise the contact section. */
export const whatsappHref = (contactHref: string, text?: string) => (hasWhatsApp ? whatsappUrl(text) : contactHref)

export const formatPrice = (n: number) => new Intl.NumberFormat('en-US').format(n)
export const telHref = (p: string) => 'tel:' + p.replace(/[^\d+]/g, '')
