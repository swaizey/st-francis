import { useEffect, useRef } from 'react'
import { requestGoogleScript } from '../auth.js'

const GoogleSignInButton = ({ className, children, onCredential, onError }) => {
  const containerRef = useRef(null)
  const credentialHandler = useRef(onCredential)
  const errorHandler = useRef(onError)
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

  useEffect(() => {
    credentialHandler.current = onCredential
    errorHandler.current = onError
  }, [onCredential, onError])

  useEffect(() => {
    if (!clientId || !containerRef.current) return undefined

    let active = true
    requestGoogleScript().then(() => {
      if (!active || !containerRef.current || !window.google?.accounts?.id) return
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          if (response.credential) credentialHandler.current(response.credential)
          else errorHandler.current('Google did not return a sign-in credential.')
        },
      })
      const width = Math.min(520, Math.floor(containerRef.current.getBoundingClientRect().width) || 520)
      window.google.accounts.id.renderButton(containerRef.current, {
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'pill',
        width,
      })
    }).catch((error) => {
      if (active) errorHandler.current(error.message)
    })

    return () => {
      active = false
    }
  }, [clientId])

  if (!clientId) {
    return (
      <button
        className={className}
        type="button"
        onClick={() => onError('Google sign-in is not configured. Set VITE_GOOGLE_CLIENT_ID to enable it.')}
      >
        {children}
      </button>
    )
  }

  return <div className={`${className} google-signin-host`} ref={containerRef} />
}

export default GoogleSignInButton
