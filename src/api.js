const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')
let csrfToken = null

export function apiUrl(path) {
  return `${API_BASE_URL}${path}`
}

export function setCsrfToken(value) {
  csrfToken = typeof value === 'string' ? value : null
}

async function addCsrfHeader(path, method, headers) {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method.toUpperCase())) return
  if (path === '/api/v1/auth/login' || path === '/api/v1/auth/logout') return

  if (!csrfToken) {
    const response = await fetch(apiUrl('/api/v1/auth/csrf'), { credentials: 'include' })
    let result
    try {
      result = await response.json()
    } catch {
      throw new Error('The server returned an invalid security-token response.')
    }
    if (!response.ok) {
      throw new Error(result.error || 'A security token could not be obtained.')
    }
    csrfToken = typeof result.csrfToken === 'string' ? result.csrfToken : null
  }

  if (csrfToken) headers['X-CSRF-Token'] = csrfToken
}

export async function apiRequest(path, { method = 'GET', body } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  await addCsrfHeader(path, method, headers)

  const response = await fetch(apiUrl(path), {
    method,
    headers,
    credentials: 'include',
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })

  if (response.status === 204) return null
  if (response.status === 401) setCsrfToken(null)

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
  if (turnstileToken) headers['cf-turnstile-response'] = turnstileToken
  await addCsrfHeader(path, 'POST', headers)
  const response = await fetch(apiUrl(`${path}?${query}`), {
    method: 'POST',
    headers,
    credentials: 'include',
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

export async function apiBlob(path) {
  const response = await fetch(apiUrl(path), { credentials: 'include' })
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
