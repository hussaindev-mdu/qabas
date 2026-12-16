/**
 * SINGLE SOURCE OF TRUTH for everything brand-specific.
 * Change a value here and the wordmark, copy, SEO tags, JSON-LD, sitemap and footer all follow.
 * Empty string / null = "not supplied yet": the value is hidden on the live page (never invented).
 */
export const brand = {
  nameEn: 'Qabas Studio',
  nameAr: 'قبس',
  /** Short English name used inside sentences. */
  shortEn: 'Qabas',
  founder: { nameEn: 'Meshal', nameAr: 'مشعل' },
  taglines: {
    en: 'A light that gets your business seen',
    ar: 'ضوءٌ يُظهر أعمالك',
  },
  city: { en: 'Riyadh', ar: 'الرياض' },
  /** Local format e.g. "05XXXXXXXX" or international "+9665XXXXXXXX". Shown only if filled. */
  phone: '',
  /** Digits only, international, no plus: "9665XXXXXXXX". Empty → WhatsApp buttons go to #contact. */
  whatsapp: '',
  email: '',
  /** Bare domain, no protocol, e.g. "qabas.studio". Empty → site is noindex and has no canonical/hreflang. */
  domain: (import.meta.env?.VITE_SITE_DOMAIN as string | undefined) ?? '',
  social: { instagram: '', x: '', linkedin: '', tiktok: '', snapchat: '' } as Record<string, string>,
  commercialRegistration: '',
  vat: '',
  /** Only fill when a real address exists: it switches on LocalBusiness schema. */
  address: { street: '', district: '', postalCode: '' },
  /** SAR, whole numbers. null = show "Request a quote". `pages` is the draft scope (Meshal to confirm). */
  packages: {
    essential: { price: null as number | null, pages: 1 },
    business: { price: null as number | null, pages: 6 },
    signature: { price: null as number | null, pages: 10 },
  },
  /** Legal pages "last updated" (draft, needs legal review). */
  legalUpdated: '2026-12-16',
}

export type Lang = 'ar' | 'en'
export const LANGS: Lang[] = ['ar', 'en']
export const DEFAULT_LANG: Lang = 'ar'

export const siteUrl = brand.domain ? `https://${brand.domain}` : ''
export const isIndexable = Boolean(brand.domain)
export const hasWhatsApp = Boolean(brand.whatsapp.replace(/\D/g, ''))
