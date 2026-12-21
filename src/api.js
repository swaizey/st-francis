const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

export function apiUrl(path) {
  return `${API_BASE_URL}${path}`
}

export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(apiUrl(path), {
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })

  if (response.status === 204) return null

  let result
  try {
    result = await response.json()
  } catch {
    throw new Error('The server returned an invalid response.')
  }
  if (!response.ok) {
    const error = new Error(result.error || 'The request could not be completed.')
    error.status = response.status
    throw error
  }
  return result
}

export async function apiUpload(path, file, category, token, metadata = {}, turnstileToken) {
  const query = new URLSearchParams({ filename: file.name, category })
  Object.entries(metadata).forEach(([key, value]) => {
    if (value) query.set(key, value)
  })
  const headers = { 'Content-Type': file.type || 'application/octet-stream' }
  if (token) headers.Authorization = `Bearer ${token}`
  if (turnstileToken) headers['cf-turnstile-response'] = turnstileToken
  const response = await fetch(apiUrl(`${path}?${query}`), {
    method: 'POST',
    headers,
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

export async function apiBlob(path, token) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {}
  const response = await fetch(apiUrl(path), { headers })
  if (!response.ok) {
    let message = 'The file could not be loaded.'
    try {
      const result = await response.json()
      message = result.error || message
    } catch {
      throw new Error(message)
    }
    throw new Error(message)
  }
  return response.blob()
}
