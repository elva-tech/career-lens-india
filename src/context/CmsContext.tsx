import { createContext, useCallback, useEffect, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import type { CmsDocument } from '../types/cms'
import { getDefaultCmsDocument } from '../data/cmsDefaults'
import { fetchPublicCms } from '../lib/cmsApi'

export interface CmsContextValue {
  content: CmsDocument
  loaded: boolean
  isDraftPreview: boolean
  refresh: () => Promise<void>
}

export const CmsContext = createContext<CmsContextValue>({
  content: getDefaultCmsDocument(),
  loaded: false,
  isDraftPreview: false,
  refresh: async () => {},
})

export function CmsProvider({ children }: { children: ReactNode }) {
  const location = useLocation()
  const [content, setContent] = useState<CmsDocument>(() => getDefaultCmsDocument())
  const [loaded, setLoaded] = useState(false)
  const [isDraftPreview, setIsDraftPreview] = useState(false)

  const wantsDraftPreview = new URLSearchParams(location.search).get('preview') === 'draft'

  const refresh = useCallback(async () => {
    try {
      const res = await fetchPublicCms(wantsDraftPreview)
      if (res?.content) {
        setContent(res.content)
        setIsDraftPreview(Boolean(res.preview))
      }
    } catch {
      if (wantsDraftPreview) {
        try {
          const fallbackRes = await fetchPublicCms(false)
          if (fallbackRes?.content) {
            setContent(fallbackRes.content)
            setIsDraftPreview(false)
          }
        } catch {
          // Keep default static content when API is unavailable (e.g. pure static hosting)
        }
      }
    } finally {
      setLoaded(true)
    }
  }, [wantsDraftPreview])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return (
    <CmsContext.Provider value={{ content, loaded, isDraftPreview, refresh }}>
      {children}
    </CmsContext.Provider>
  )
}
