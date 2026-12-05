import BLOG from '@/blog.config'
import { getEdgeOneStore, hashBlobKey } from '@/lib/edgeone/blob'

const STORE_NAME = 'notionnext-cache'
const KEY_PREFIX = 'entries'

const defaultTtlSeconds = () => {
  const sec = Number(BLOG.NEXT_REVALIDATE_SECOND)
  return Number.isFinite(sec) && sec > 0 ? Math.max(sec, 60) : 300
}

const EdgeOneBlobCache = {
  async getCache(key) {
    const store = getEdgeOneStore(STORE_NAME)
    if (!store) return null

    const blobKey = hashBlobKey(KEY_PREFIX, key)
    const record = await store.get(blobKey, { type: 'json' })
    if (!record || typeof record !== 'object') return null

    if (record.expiresAt && Date.now() > record.expiresAt) {
      store.delete(blobKey).catch(() => {})
      return null
    }

    return record.data ?? null
  },

  async setCache(key, data, customCacheTime) {
    const store = getEdgeOneStore(STORE_NAME)
    if (!store) return

    const ttlSec =
      Number.isFinite(Number(customCacheTime)) && Number(customCacheTime) > 0
        ? Number(customCacheTime)
        : defaultTtlSeconds()

    const blobKey = hashBlobKey(KEY_PREFIX, key)
    await store.setJSON(blobKey, {
      expiresAt: Date.now() + ttlSec * 1000,
      updatedAt: Date.now(),
      data
    })
  },

  async delCache(key) {
    const store = getEdgeOneStore(STORE_NAME)
    if (!store) return
    await store.delete(hashBlobKey(KEY_PREFIX, key))
  },

  async cleanCache() {
    const store = getEdgeOneStore(STORE_NAME)
    if (!store) return
    const { blobs } = await store.list({ prefix: `${KEY_PREFIX}/`, limit: 200 })
    await Promise.allSettled(blobs.map(item => store.delete(item.key)))
  }
}

export default EdgeOneBlobCache
