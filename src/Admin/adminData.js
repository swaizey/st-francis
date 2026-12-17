import { apiRequest } from '../api.js'

async function loadPages(path, collectionKey, token) {
  const items = []
  let page
  let offset = 0

  do {
    page = await apiRequest(`${path}?limit=100&offset=${offset}`, { token })
    const pageItems = page[collectionKey]
    if (!Array.isArray(pageItems)) throw new Error('The server returned an invalid list response.')
    items.push(...pageItems)
    if (pageItems.length === 0 && items.length < page.total) {
      throw new Error('The server returned an incomplete list response.')
    }
    offset = items.length
  } while (offset < page.total)

  return items
}

export function loadAdminRecords(resource, token) {
  return loadPages(`/api/v1/records/${encodeURIComponent(resource)}`, 'records', token)
}

export function loadAdminMedia(token) {
  return loadPages('/api/v1/media', 'media', token)
}

export async function loadAdminFamilies(token, options = {}) {
  const { limit, offset } = options
  if (limit === undefined && offset === undefined) {
    return loadPages('/api/v1/parishioners/families', 'families', token)
  }

  const query = new URLSearchParams()
  if (limit !== undefined) query.set('limit', String(limit))
  if (offset !== undefined) query.set('offset', String(offset))
  const result = await apiRequest(`/api/v1/parishioners/families?${query}`, { token })
  if (
    !Array.isArray(result?.families)
    || !Number.isSafeInteger(result?.total)
    || result.total < 0
    || result.families.some((family) => (
      typeof family?.id !== 'string'
      || typeof family.familyName !== 'string'
      || !Array.isArray(family.members)
    ))
  ) {
    throw new Error('The server returned an invalid family list.')
  }
  return result
}
