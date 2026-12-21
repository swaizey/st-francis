import { useCallback, useEffect, useRef, useState } from 'react'

const SITEKEY = '0x4AAAAAAG62Xa5mm4l5e1Ap'
const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
let turnstileScriptPromise

function loadTurnstile() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Turnstile is only available in a browser.'))
  }
  if (window.turnstile) return Promise.resolve(window.turnstile)
  if (!turnstileScriptPromise) {
    turnstileScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = SCRIPT_URL
      script.async = true
      script.defer = true
      script.addEventListener('load', () => {
        if (window.turnstile) resolve(window.turnstile)
        else reject(new Error('Turnstile could not be initialized.'))
      }, { once: true })
      script.addEventListener('error', () => reject(new Error('Turnstile could not be loaded.')), { once: true })
      document.head.appendChild(script)
    }).catch((error) => {
      turnstileScriptPromise = undefined
      throw error
    })
  }
  return turnstileScriptPromise
}

function rejectWaiters(waiters, error) {
  waiters.splice(0).forEach((waiter) => {
    window.clearTimeout(waiter.timeout)
    waiter.reject(error)
  })
}

export default function useTurnstile(action, enabled = true) {
  const containerRef = useRef(null)
  const widgetIdRef = useRef(null)
  const tokenRef = useRef('')
  const waitersRef = useRef([])
  const errorRef = useRef('')
  const [token, setToken] = useState('')
  const [error, setError] = useState('')

  const setWidgetError = useCallback((message) => {
    errorRef.current = message
    setError(message)
  }, [])

  useEffect(() => {
    if (!enabled) return undefined
    let active = true
    let widgetId

    loadTurnstile()
      .then((turnstile) => {
        if (!active || !containerRef.current) return
        widgetId = turnstile.render(containerRef.current, {
          sitekey: SITEKEY,
          action,
          callback: (verifiedToken) => {
            if (!active) return
            errorRef.current = ''
            setError('')
            const waiter = waitersRef.current.shift()
            if (waiter) {
              window.clearTimeout(waiter.timeout)
              waiter.resolve(verifiedToken)
            } else {
              tokenRef.current = verifiedToken
              setToken(verifiedToken)
            }
          },
          'expired-callback': () => {
            tokenRef.current = ''
            setToken('')
          },
          'error-callback': () => {
            const message = 'Security verification failed. Please try again.'
            setWidgetError(message)
            rejectWaiters(waitersRef.current, new Error(message))
          },
        })
        widgetIdRef.current = widgetId
      })
      .catch((loadError) => {
        if (active) setWidgetError(loadError.message)
      })

    return () => {
      active = false
      if (widgetId !== undefined) window.turnstile?.remove(widgetId)
      widgetIdRef.current = null
      rejectWaiters(waitersRef.current, new Error('Security verification was closed.'))
    }
  }, [action, enabled, setWidgetError])

  const takeToken = useCallback(() => {
    const currentToken = tokenRef.current
    tokenRef.current = ''
    setToken('')
    return currentToken
  }, [])

  const waitForToken = useCallback(() => {
    const currentToken = takeToken()
    if (currentToken) return Promise.resolve(currentToken)
    if (errorRef.current) return Promise.reject(new Error(errorRef.current))

    return new Promise((resolve, reject) => {
      const waiter = { resolve, reject, timeout: undefined }
      waiter.timeout = window.setTimeout(() => {
        waitersRef.current = waitersRef.current.filter((item) => item !== waiter)
        reject(new Error('Complete the security check to continue.'))
      }, 120_000)
      waitersRef.current.push(waiter)
    })
  }, [takeToken])

  const reset = useCallback(() => {
    tokenRef.current = ''
    setToken('')
    errorRef.current = ''
    setError('')
    rejectWaiters(waitersRef.current, new Error('Security verification was reset.'))
    if (widgetIdRef.current !== null) window.turnstile?.reset(widgetIdRef.current)
  }, [])

  return { containerRef, error, token, takeToken, waitForToken, reset }
}
