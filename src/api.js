const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })

  let result
  try {
    result = await response.json()
  } catch {
    throw new Error('The server returned an invalid response.')
  }
  if (!response.ok) throw new Error(result.error || 'The request could not be completed.')
  return result
}

export async function apiUpload(path, file, category) {
  const query = new URLSearchParams({ filename: file.name, category })
  const response = await fetch(`${API_BASE_URL}${path}?${query}`, {
    method: 'POST',
    headers: { 'Content-Type': file.type || 'application/octet-stream' },
    body: file,
  })
  let result
  try {
    result = await response.json()
  } catch {
    throw new Error('The server returned an invalid upload response.')
  }
  if (!response.ok) throw new Error(result.error || 'The file could not be uploaded.')
  return result.media
}
