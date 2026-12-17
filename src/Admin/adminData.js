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

export async function loadAdminFamilyCount(token) {
  const result = await apiRequest('/api/v1/parishioners/families/count', { token })
  if (!Number.isSafeInteger(result?.total) || result.total < 0) {
    throw new Error('The server returned an invalid family count.')
  }
  return result.total
}
