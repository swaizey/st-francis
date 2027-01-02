import { apiRequest, setCsrfToken } from './api.js'

const SESSION_KEY = 'st-francis-auth-session'

export async function authRequest(path, body) {
  const result = await apiRequest(`/api/v1/auth/${path}`, { method: 'POST', body })
  if (typeof result?.csrfToken === 'string') setCsrfToken(result.csrfToken)
  return result
}

export function authGet(path) {
  return apiRequest(`/api/v1/auth/${path}`)
}

export function saveSession(session, rememberMe = false) {
  const storage = rememberMe ? localStorage : sessionStorage
  const otherStorage = rememberMe ? sessionStorage : localStorage
  setCsrfToken(session.csrfToken)
  storage.setItem(SESSION_KEY, JSON.stringify({ user: session.user, rememberMe }))
  otherStorage.removeItem(SESSION_KEY)
}

export function getSession() {
  try {
    const session = JSON.parse(
      localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY) || 'null',
    )
    if (!session?.user) return null
    if (session.token) {
      clearSession()
      return null
    }
    return { user: session.user, rememberMe: Boolean(session.rememberMe) }
  } catch {
    return null
  }
}

export function clearSession() {
  setCsrfToken(null)
  localStorage.removeItem(SESSION_KEY)
  sessionStorage.removeItem(SESSION_KEY)
}

export async function logout() {
  try {
    await apiRequest('/api/v1/auth/logout', { method: 'POST' })
  } finally {
    clearSession()
  }
}
