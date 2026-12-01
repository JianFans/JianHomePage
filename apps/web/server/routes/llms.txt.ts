import { renderLlms } from '../../utils/crawler-files'
import type { SupportedLocale } from '../../utils/localized'

export default defineEventHandler((event) => {
  const snapshot = useRuntimeConfig(event).public.contentSnapshot
  const locale = snapshot.site.defaultLocale as SupportedLocale
  setHeader(event, 'content-type', 'text/markdown; charset=utf-8')

  return renderLlms(
    snapshot.site.canonicalUrl,
    snapshot.site.brand[locale],
    snapshot.site.artistName[locale],
  )
})
