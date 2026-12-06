const GEO_CACHE_KEY = 'nn_geo_cn_v1'
const GEO_CACHE_TTL_MS = 6 * 60 * 60 * 1000
const DOMESTIC_DOWN_KEY = 'nn_cdn_domestic_down'

let inflightGeoPromise = null

/**
 * 将海外 CDN 地址映射为国内镜像节点 (s4.zstatic.net)
 */
export function toDomesticCdnUrl(url) {
  if (!url || typeof url !== 'string') return url
  if (url.startsWith('https://cdn.jsdelivr.net/npm/')) {
    return url.replace('https://cdn.jsdelivr.net/npm/', 'https://s4.zstatic.net/npm/')
  }
  if (url.startsWith('https://npm.elemecdn.com/')) {
    return url.replace('https://npm.elemecdn.com/', 'https://s4.zstatic.net/npm/')
  }
  if (url.startsWith('https://unpkg.com/')) {
    return url.replace('https://unpkg.com/', 'https://s4.zstatic.net/npm/')
  }
  if (url.startsWith('https://cdnjs.cloudflare.com/ajax/libs/')) {
    return url.replace(
      'https://cdnjs.cloudflare.com/ajax/libs/',
      'https://s4.zstatic.net/ajax/libs/'
    )
  }
  return url
}

/**
 * 将国内镜像地址还原为原海外节点地址
 */
export function toOverseasCdnUrl(url) {
  if (!url || typeof url !== 'string') return url
  if (url.startsWith('https://s4.zstatic.net/npm/')) {
    return url.replace('https://s4.zstatic.net/npm/', 'https://cdn.jsdelivr.net/npm/')
  }
  if (url.startsWith('https://s4.zstatic.net/ajax/libs/')) {
    return url.replace(
      'https://s4.zstatic.net/ajax/libs/',
      'https://cdnjs.cloudflare.com/ajax/libs/'
    )
  }
  return url
}

export function isDomesticCdnDown() {
  if (typeof window === 'undefined') return false
  try {
    return sessionStorage.getItem(DOMESTIC_DOWN_KEY) === '1'
  } catch {
    return false
  }
}

export function markDomesticCdnDown() {
  if (typeof window === 'undefined') return
  try {
    sessionStorage.setItem(DOMESTIC_DOWN_KEY, '1')
  } catch {}
}

function readCachedGeo() {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(GEO_CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (
      typeof parsed?.isCN === 'boolean' &&
      typeof parsed?.ts === 'number' &&
      Date.now() - parsed.ts < GEO_CACHE_TTL_MS
    ) {
      return parsed.isCN
    }
  } catch {}
  return null
}

function writeCachedGeo(isCN) {
  if (typeof window === 'undefined' || typeof isCN !== 'boolean') return
  try {
    localStorage.setItem(GEO_CACHE_KEY, JSON.stringify({ isCN, ts: Date.now() }))
  } catch {}
}

async function fetchJsonWithTimeout(url, timeoutMs) {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null
  try {
    const res = await fetch(url, {
      signal: controller?.signal,
      cache: 'no-store'
    })
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  } finally {
    if (timer) clearTimeout(timer)
  }
}

/**
 * 根据访客 IP 判断是否位于中国大陆（结果本地缓存 6 小时）
 */
export function detectIsMainlandChina() {
  if (typeof window === 'undefined') return Promise.resolve(false)

  const cached = readCachedGeo()
  if (cached !== null) return Promise.resolve(cached)

  if (inflightGeoPromise) return inflightGeoPromise

  inflightGeoPromise = (async () => {
    // 1. 优先读取同源边缘节点 /api/geo 返回的国家码
    const edgeGeo = await fetchJsonWithTimeout('/api/geo', 800)
    if (typeof edgeGeo?.isCN === 'boolean') {
      writeCachedGeo(edgeGeo.isCN)
      return edgeGeo.isCN
    }

    // 2. 降级使用轻量 IP 归属地接口
    const ipGeo = await fetchJsonWithTimeout('https://api.country.is', 1200)
    if (typeof ipGeo?.country === 'string' && ipGeo.country.length === 2) {
      const isCN = ipGeo.country.toUpperCase() === 'CN'
      writeCachedGeo(isCN)
      return isCN
    }

    // 3. 兜底仅参考时区，不写入持久缓存以便下次重试 IP 判断
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
      return tz === 'Asia/Shanghai' || tz === 'Asia/Chongqing' || tz === 'Asia/Urumqi'
    } catch {
      return false
    }
  })().finally(() => {
    inflightGeoPromise = null
  })

  return inflightGeoPromise
}

/**
 * 同步解析 CDN 地址（供 Prism autoloader 等同步配置使用）
 */
export function resolveCdnUrlSync(url) {
  const overseasUrl = toOverseasCdnUrl(url)
  const domesticUrl = toDomesticCdnUrl(overseasUrl)
  if (isDomesticCdnDown() || domesticUrl === overseasUrl) {
    return overseasUrl
  }
  const cached = readCachedGeo()
  if (cached === true) return domesticUrl
  return overseasUrl
}

/**
 * 异步解析主/备 CDN 地址：
 * - 国外 IP：直接返回原海外节点
 * - 国内 IP：优先返回国内节点 (s4.zstatic.net)，备用原海外节点
 * - 国内节点已标记不可用：直接返回原海外节点
 */
export async function resolveCdnPair(url) {
  if (!url || typeof url !== 'string' || !/^https?:\/\//.test(url)) {
    return { primaryUrl: url, fallbackUrl: null }
  }

  const overseasUrl = toOverseasCdnUrl(url)
  const domesticUrl = toDomesticCdnUrl(overseasUrl)

  if (domesticUrl === overseasUrl || isDomesticCdnDown()) {
    return { primaryUrl: overseasUrl, fallbackUrl: null }
  }

  const isCN = await detectIsMainlandChina()
  if (isCN) {
    return { primaryUrl: domesticUrl, fallbackUrl: overseasUrl }
  }

  return { primaryUrl: overseasUrl, fallbackUrl: null }
}
