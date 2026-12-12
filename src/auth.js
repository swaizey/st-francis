import { apiRequest } from './api.js'

const SESSION_KEY = 'st-francis-auth-session'

export function authRequest(path, body, token) {
  return apiRequest(`/api/v1/auth/${path}`, { method: 'POST', body, token })
}

export function authGet(path, token) {
  return apiRequest(`/api/v1/auth/${path}`, { token })
}

export function saveSession(session) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function getSession() {
  try {
    const session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null')
    return session?.token && session?.user ? session : null
  } catch {
    return null
  }
}

export function clearSession() {
  sessionStorage.removeItem(SESSION_KEY)
}

export async function requestGoogleScript() {
  if (window.google?.accounts?.id) return

  await new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-google-identity]')
    if (existing) {
      existing.addEventListener('load', resolve, { once: true })
      existing.addEventListener('error', () => reject(new Error('Google sign-in could not be loaded.')), { once: true })
      if (window.google?.accounts?.id) resolve()
      return
    }

    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.dataset.googleIdentity = 'true'
    script.onload = resolve
    script.onerror = () => reject(new Error('Google sign-in could not be loaded.'))
    document.head.appendChild(script)
  })
}
