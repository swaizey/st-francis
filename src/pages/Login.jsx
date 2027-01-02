import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ParishLogo from '../components/ParishLogo.jsx'
import useTurnstile from '../hooks/useTurnstile.js'
import { authRequest, clearSession, getSession, logout, saveSession } from '../auth.js'
import './Login.css'
import './AccountWideLayouts.css'

const LoginIcon = ({ name, size = 25 }) => {
  const paths = {
    email: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
    phone: <path d="M7.1 3.5 9.5 7a2 2 0 0 1-.2 2.5l-1.1 1.1a14 14 0 0 0 5.2 5.2l1.1-1.1a2 2 0 0 1 2.5-.2l3.5 2.4a2 2 0 0 1 .7 2.5l-.7 1.4a2 2 0 0 1-2.1 1.1A19 19 0 0 1 2.1 5.6a2 2 0 0 1 1.1-2.1l1.4-.7a2 2 0 0 1 2.5.7Z" />,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3" /></>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></>,
    eyeOff: <><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 5.2A10 10 0 0 1 12 5c6.5 0 10 7 10 7a16 16 0 0 1-3.2 4.1M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7c1 0 2-.2 2.9-.5" /></>,
  }

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  )
}

const Login = () => {
  const navigate = useNavigate()
  const [session, setSession] = useState(getSession())
  const [rememberMe, setRememberMe] = useState(() => Boolean(getSession()?.rememberMe))
  const [showPassword, setShowPassword] = useState(false)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const isAdminSession = session?.user?.role === 'admin' || session?.user?.role === 'super_admin'
  const changingPassword = Boolean(isAdminSession && session.user.mustChangePassword)
  const {
    containerRef: turnstileContainerRef,
    error: turnstileError,
    takeToken: takeTurnstileToken,
    reset: resetTurnstile,
  } = useTurnstile('login', !changingPassword)

  useEffect(() => {
    if (session?.user && !isAdminSession) {
      clearSession()
      return
    }
    if (session?.user && !changingPassword) {
      navigate('/', { replace: true })
    }
  }, [changingPassword, isAdminSession, navigate, session])

  const finishSignIn = (result, remember = rememberMe) => {
    saveSession(result, remember)
    setSession({ ...result, rememberMe: remember })
    if (result.user.mustChangePassword) {
      setNotice('Please choose a new password before continuing.')
      return
    }
    navigate('/', { replace: true })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setNotice('')
    setBusy(true)
    const formData = new FormData(event.currentTarget)
    try {
      if (changingPassword) {
        const newPassword = formData.get('newPassword')
        if (newPassword !== formData.get('confirmPassword')) {
          setNotice('The passwords do not match. Please check and try again.')
          return
        }
        const result = await authRequest(
          'change-password',
          {
            currentPassword: formData.get('currentPassword'),
            newPassword,
            rememberMe: session.rememberMe,
          },
        )
        finishSignIn(result, session.rememberMe)
        return
      }

      const turnstileToken = takeTurnstileToken()
      if (!turnstileToken) throw new Error('Complete the security check before signing in.')
      const result = await authRequest('login', {
        email: formData.get('email'),
        phone: formData.get('phone'),
        password: formData.get('password'),
        rememberMe: formData.get('remember') === 'on',
        'cf-turnstile-response': turnstileToken,
      })
      finishSignIn(result, formData.get('remember') === 'on')
    } catch (error) {
      setNotice(error.message)
    } finally {
      if (!changingPassword) resetTurnstile()
      setBusy(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-hero" aria-label="St Francis of Asisi Parish" />

      <div className="login-content">
        <header className="login-parish">
          <ParishLogo className="login-brand-logo" />
          <h1>St Francis of Asisi Parish</h1>
          <p><span />Ideal Parish<span /></p>
        </header>

        <section className="login-welcome">
          <h2>{changingPassword ? 'Change Your Password' : 'Administrator Sign In'}</h2>
          <p>{changingPassword ? 'Set a new password to secure your account' : 'Sign in with your admin account details'}</p>
        </section>

        <form className="login-form" onSubmit={handleSubmit}>
          {changingPassword ? (
            <>
              <div className="login-field">
                <LoginIcon name="lock" />
                <label className="visually-hidden" htmlFor="login-current-password">Temporary password</label>
                <input id="login-current-password" name="currentPassword" type="password" autoComplete="current-password" placeholder="Temporary Password" required />
              </div>
              <div className="login-field">
                <LoginIcon name="lock" />
                <label className="visually-hidden" htmlFor="login-new-password">New password</label>
                <input id="login-new-password" name="newPassword" type="password" autoComplete="new-password" placeholder="New Password (12+ characters)" minLength="12" required />
              </div>
              <div className="login-field">
                <LoginIcon name="lock" />
                <label className="visually-hidden" htmlFor="login-confirm-password">Confirm new password</label>
                <input id="login-confirm-password" name="confirmPassword" type="password" autoComplete="new-password" placeholder="Confirm New Password" minLength="12" required />
              </div>
              <button className="login-submit" type="submit" disabled={busy}>Update Password</button>
              <button
                type="button"
                className="login-text-button"
                onClick={async () => {
                  try {
                    await logout()
                  } catch (error) {
                    setNotice(error.message)
                  }
                  setSession(null)
                }}
              >
                Sign out instead
              </button>
            </>
          ) : (
            <>
              <div className="login-field">
                <LoginIcon name="email" />
                <label className="visually-hidden" htmlFor="login-email">Email address</label>
                <input id="login-email" name="email" type="email" autoComplete="username" placeholder="Email Address" required />
              </div>
              <div className="login-field">
                <LoginIcon name="phone" />
                <label className="visually-hidden" htmlFor="login-phone">Phone number</label>
                <input id="login-phone" name="phone" type="tel" autoComplete="tel" placeholder="Phone Number" required />
              </div>
              <div className="login-field">
                <LoginIcon name="lock" />
                <label className="visually-hidden" htmlFor="login-password">Password</label>
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Password"
                  required
                />
                <button
                  className="login-password-toggle"
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((isVisible) => !isVisible)}
                >
                  <LoginIcon name={showPassword ? 'eyeOff' : 'eye'} size={23} />
                </button>
              </div>
              <div className="login-options">
                <label className="remember-me">
                  <input
                    type="checkbox"
                    name="remember"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                  />
                  <span>Remember Me</span>
                </label>
                <button type="button" className="login-text-button" onClick={() => setNotice('Contact a super administrator to reset your password.')}>
                  Need a password reset?
                </button>
              </div>
              <div ref={turnstileContainerRef} />
              {turnstileError && <p className="login-notice" role="alert">{turnstileError}</p>}
              <button className="login-submit" type="submit" disabled={busy}>Sign In</button>
            </>
          )}
          {notice && <p className="login-notice" role="status">{notice}</p>}
        </form>

      </div>

      <div className="login-leaves login-leaves-left" aria-hidden="true"><i /><i /><i /></div>
      <div className="login-leaves login-leaves-right" aria-hidden="true"><i /><i /><i /></div>
      <div className="login-home-indicator" aria-hidden="true" />
    </main>
  )
}

export default Login
