import { useEffect } from 'react'
import { useLang } from '../i18n/context'
import { applyHead, headFor } from '../lib/seo'
import type { PageId } from '../lib/routes'

/** Keeps <head> correct on client-side navigation. The first render's head is already in the pre-rendered HTML. */
export function Seo({ page }: { page: PageId }) {
  const { lang } = useLang()
  useEffect(() => { applyHead(headFor(lang, page)) }, [lang, page])
  return null
}
