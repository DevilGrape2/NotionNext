import crypto from 'crypto'
import { getStore } from '@edgeone/pages-blob'

const storeCache = new Map()
let blobAvailability = null

/**
 * Obtain an EdgeOne Makers Blob store with strong consistency.
 * Returns null gracefully when running outside EdgeOne runtime (e.g. local build/dev without STS credentials).
 * @param {string} name Store namespace (letters, digits, underscores, hyphens, <=64 bytes)
 */
export function getEdgeOneStore(name = 'notionnext') {
  if (blobAvailability === false) return null
  if (storeCache.has(name)) return storeCache.get(name)

  try {
    const store = getStore({ name, consistency: 'strong' })
    storeCache.set(name, store)
    blobAvailability = true
    return store
  } catch (error) {
    if (
      error?.code === 'MISSING_ENVIRONMENT' ||
      error?.code === 'MISSING_PROJECT_ID'
    ) {
      blobAvailability = false
      return null
    }
    console.warn(`[EdgeOneBlob] Failed to init store "${name}":`, error?.message)
    return null
  }
}

export function isEdgeOneBlobAvailable() {
  if (blobAvailability !== null) return blobAvailability
  return getEdgeOneStore('notionnext-cache') !== null
}

export function hashBlobKey(prefix, rawKey) {
  const digest = crypto
    .createHash('sha256')
    .update(String(rawKey))
    .digest('hex')
  return `${prefix}/${digest}.json`
}
