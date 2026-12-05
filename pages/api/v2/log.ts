import type { NextApiRequest, NextApiResponse } from 'next'
import { getEdgeOneStore, hashBlobKey } from '@/lib/edgeone/blob'

const STORE_NAME = 'notionnext-analytics'
const SITE_KEY = 'site/counters.json'

type SiteCounters = {
  site_pv: number
  site_uv: number
  updatedAt?: number
}

type PageCounter = {
  path: string
  page_pv: number
  updatedAt?: number
}

// Local fallback when running in local dev without EdgeOne Blob credentials
const memFallback: {
  site_pv: number
  site_uv: number
  pages: Record<string, number>
} = (globalThis as Record<string, unknown>).__eoBusuanziMem as typeof memFallback || {
  site_pv: 0,
  site_uv: 0,
  pages: {}
}
;(globalThis as Record<string, unknown>).__eoBusuanziMem = memFallback

function canonicalPath(rawUrl: unknown): string {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return '/'
  try {
    const parsed = new URL(rawUrl, 'http://localhost')
    let p = parsed.pathname || '/'
    if (p.length > 1 && p.endsWith('/')) {
      p = p.slice(0, -1)
    }
    return p
  } catch {
    return '/'
  }
}

/**
 * Built-in EdgeOne Makers PV/UV counter endpoint compatible with NotionNext's Busuanzi/Vercount client (`POST /api/v2/log`).
 * Persists site_pv, site_uv, and per-route page_pv in EdgeOne Blob (`consistency: 'strong'`).
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  res.setHeader('Cache-Control', 'no-store')

  if (req.method === 'OPTIONS') {
    return res.status(204).end()
  }

  if (req.method !== 'POST' && req.method !== 'GET') {
    return res.status(405).json({ status: 'error', message: 'Method not allowed' })
  }

  const body =
    typeof req.body === 'string'
      ? (() => {
          try {
            return JSON.parse(req.body)
          } catch {
            return {}
          }
        })()
      : req.body || {}

  const pathKey = canonicalPath(body.url || req.query.url || req.headers.referer)
  const isNewUv = Boolean(body.isNewUv)
  const readOnly = req.method === 'GET'

  const store = getEdgeOneStore(STORE_NAME)
  if (!store) {
    if (!readOnly) {
      memFallback.site_pv += 1
      if (isNewUv) memFallback.site_uv += 1
      memFallback.pages[pathKey] = (memFallback.pages[pathKey] || 0) + 1
    }
    return res.status(200).json({
      status: 'success',
      source: 'memory-fallback',
      data: {
        site_pv: memFallback.site_pv,
        site_uv: memFallback.site_uv,
        page_pv: memFallback.pages[pathKey] || 0
      }
    })
  }

  try {
    const pageBlobKey = hashBlobKey('pages', pathKey)
    const [siteDoc, pageDoc] = await Promise.all([
      store.get(SITE_KEY, { type: 'json' }) as Promise<SiteCounters | null>,
      store.get(pageBlobKey, { type: 'json' }) as Promise<PageCounter | null>
    ])

    const prevSitePv = Number(siteDoc?.site_pv) || 0
    const prevSiteUv = Number(siteDoc?.site_uv) || 0
    const prevPagePv = Number(pageDoc?.page_pv) || 0

    if (readOnly) {
      return res.status(200).json({
        status: 'success',
        source: 'edgeone-blob',
        data: {
          site_pv: prevSitePv,
          site_uv: prevSiteUv,
          page_pv: prevPagePv
        }
      })
    }

    const nextSite: SiteCounters = {
      site_pv: prevSitePv + 1,
      site_uv: prevSiteUv + (isNewUv ? 1 : 0),
      updatedAt: Date.now()
    }
    const nextPage: PageCounter = {
      path: pathKey,
      page_pv: prevPagePv + 1,
      updatedAt: Date.now()
    }

    await Promise.all([
      store.setJSON(SITE_KEY, nextSite),
      store.setJSON(pageBlobKey, nextPage)
    ])

    return res.status(200).json({
      status: 'success',
      source: 'edgeone-blob',
      data: {
        site_pv: nextSite.site_pv,
        site_uv: nextSite.site_uv,
        page_pv: nextPage.page_pv
      }
    })
  } catch (error) {
    console.error('[EdgeOneAnalytics] Blob counter error:', error)
    return res.status(200).json({
      status: 'degraded',
      data: { site_pv: 1, site_uv: 1, page_pv: 1 }
    })
  }
}
