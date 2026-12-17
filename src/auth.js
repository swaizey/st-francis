import { apiRequest } from './api.js'

const SESSION_KEY = 'st-francis-auth-session'

export function authRequest(path, body, token) {
  return apiRequest(`/api/v1/auth/${path}`, { method: 'POST', body, token })
}

export function authGet(path, token) {
  return apiRequest(`/api/v1/auth/${path}`, { token })
}

export function saveSession(session, rememberMe = false) {
  const storage = rememberMe ? localStorage : sessionStorage
  const otherStorage = rememberMe ? sessionStorage : localStorage
  storage.setItem(SESSION_KEY, JSON.stringify({ ...session, rememberMe }))
  otherStorage.removeItem(SESSION_KEY)
}

export function getSession() {
  try {
    const session = JSON.parse(
      localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY) || 'null',
    )
    return session?.token && session?.user ? session : null
  } catch {
    return null
  }
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY)
  sessionStorage.removeItem(SESSION_KEY)
}
