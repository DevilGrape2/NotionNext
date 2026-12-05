import type { NextApiRequest, NextApiResponse } from 'next'

const NOTION_ORIGIN = 'https://www.notion.so'
const IMMUTABLE_TTL_SECONDS = 60 * 60 * 24 * 365
const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

function weakEtag(value: string) {
  return value.replace(/^W\//i, '')
}

function isAllowedPath(pathname: string) {
  return pathname.startsWith('/image/') || pathname.startsWith('/images/')
}

export const config = {
  api: {
    responseLimit: false
  }
}

/**
 * Built-in EdgeOne Notion image proxy & CDN accelerator.
 * Replaces external Cloudflare Worker (`cloudflare/notion-image-proxy/worker.mjs`),
 * preserving encoded S3 URLs while setting 1-year immutable EdgeOne CDN cache headers.
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD')
    return res.status(405).end('Method Not Allowed')
  }

  // Extract raw encoded suffix directly from req.url so %2F inside /image/<encoded> stays intact
  const rawUrl = req.url || ''
  const rawSuffix = rawUrl.replace(/^\/api\/notion-image/, '')
  const qIndex = rawSuffix.indexOf('?')
  const pathname = qIndex >= 0 ? rawSuffix.slice(0, qIndex) : rawSuffix

  if (!isAllowedPath(pathname)) {
    return res.status(404).end('Not Found')
  }

  try {
    const upstreamUrl = `${NOTION_ORIGIN}${rawSuffix}`
    const upstreamRes = await fetch(upstreamUrl, {
      method: req.method,
      redirect: 'follow',
      headers: {
        'User-Agent': USER_AGENT,
        Accept:
          (req.headers.accept as string) ||
          'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8'
      }
    })

    const contentType = upstreamRes.headers.get('content-type')
    const lastModified = upstreamRes.headers.get('last-modified')
    const contentLength = upstreamRes.headers.get('content-length')
    let etag = upstreamRes.headers.get('etag')

    if (!etag && lastModified) {
      const parsedTime = Date.parse(lastModified)
      if (!Number.isNaN(parsedTime)) {
        etag = `W/"${parsedTime.toString(16)}-${contentLength || 'unknown'}"`
      }
    }

    if (upstreamRes.ok) {
      res.setHeader(
        'Cache-Control',
        `public, max-age=${IMMUTABLE_TTL_SECONDS}, s-maxage=${IMMUTABLE_TTL_SECONDS}, immutable`
      )
    } else {
      res.setHeader('Cache-Control', 'no-store')
    }

    if (contentType) res.setHeader('Content-Type', contentType)
    if (lastModified) res.setHeader('Last-Modified', lastModified)
    if (etag) res.setHeader('ETag', etag)
    res.setHeader('X-Notion-Image-Proxy', 'edgeone')

    const ifNoneMatch = req.headers['if-none-match']
    if (etag && typeof ifNoneMatch === 'string') {
      const matched = ifNoneMatch
        .split(',')
        .map(v => v.trim())
        .some(v => v === '*' || weakEtag(v) === weakEtag(etag!))
      if (matched) {
        return res.status(304).end()
      }
    }

    if (req.method === 'HEAD') {
      return res.status(upstreamRes.status).end()
    }

    const arrayBuffer = await upstreamRes.arrayBuffer()
    return res.status(upstreamRes.status).send(Buffer.from(arrayBuffer))
  } catch (error) {
    console.error('[EdgeOneNotionImageProxy] Failed:', error)
    return res.status(502).end('Bad Gateway')
  }
}
