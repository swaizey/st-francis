import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ParishLogo from '../components/ParishLogo.jsx'
import GoogleSignInButton from '../components/GoogleSignInButton.jsx'
import { authRequest, clearSession, getSession, saveSession } from '../auth.js'
import './Login.css'

const LoginIcon = ({ name, size = 25 }) => {
  const paths = {
    email: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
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
  const [showPassword, setShowPassword] = useState(false)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const changingPassword = Boolean(session?.user?.mustChangePassword)

  useEffect(() => {
    if (session?.token && !changingPassword) {
      navigate(session.user.role === 'admin' || session.user.role === 'super_admin' ? '/admin' : '/', { replace: true })
    }
  }, [changingPassword, navigate, session])

  const finishSignIn = (result) => {
    saveSession(result)
    setSession(result)
    if (result.user.mustChangePassword) {
      setNotice('Please choose a new password before continuing.')
      return
    }
    navigate(result.user.role === 'admin' || result.user.role === 'super_admin' ? '/admin' : '/', { replace: true })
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
          { currentPassword: formData.get('currentPassword'), newPassword },
          session.token,
        )
        finishSignIn(result)
        return
      }

      const result = await authRequest('login', {
        identifier: formData.get('identifier'),
        password: formData.get('password'),
      })
      finishSignIn(result)
    } catch (error) {
      setNotice(error.message)
    } finally {
      setBusy(false)
    }
  }

  const handleGoogleCredential = async (credential) => {
    setNotice('')
    setBusy(true)
    try {
      finishSignIn(await authRequest('google', { credential }))
    } catch (error) {
      setNotice(error.message)
    } finally {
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
          <h2>{changingPassword ? 'Change Your Password' : 'Welcome Back'}</h2>
          <p>{changingPassword ? 'Set a new password to secure your account' : 'Sign in to your account'}</p>
        </section>

        {!changingPassword && (
          <GoogleSignInButton
            className="login-google-button"
            onCredential={handleGoogleCredential}
            onError={setNotice}
          >
            <span className="login-google-mark" aria-hidden="true">G</span>
            <span>Continue with Google</span>
          </GoogleSignInButton>
        )}

        {!changingPassword && <div className="login-divider"><span />or<span /></div>}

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
                <input id="login-new-password" name="newPassword" type="password" autoComplete="new-password" placeholder="New Password (8+ characters)" minLength="8" required />
              </div>
              <div className="login-field">
                <LoginIcon name="lock" />
                <label className="visually-hidden" htmlFor="login-confirm-password">Confirm new password</label>
                <input id="login-confirm-password" name="confirmPassword" type="password" autoComplete="new-password" placeholder="Confirm New Password" minLength="8" required />
              </div>
              <button className="login-submit" type="submit" disabled={busy}>Update Password</button>
              <button
                type="button"
                className="login-text-button"
                onClick={() => {
                  clearSession()
                  setSession(null)
                  setNotice('')
                }}
              >
                Sign out instead
              </button>
            </>
          ) : (
            <>
              <div className="login-field">
                <LoginIcon name="email" />
                <label className="visually-hidden" htmlFor="login-identifier">Email address or phone number</label>
                <input id="login-identifier" name="identifier" type="text" autoComplete="username" placeholder="Email Address or Phone Number" required />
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
                  <input type="checkbox" name="remember" />
                  <span>Remember Me</span>
                </label>
                <button type="button" className="login-text-button" onClick={() => setNotice('Password recovery is not configured yet. Please contact the Parish Office.')}>
                  Forgot Password?
                </button>
              </div>
              <button className="login-submit" type="submit" disabled={busy}>Sign In</button>
            </>
          )}
          {notice && <p className="login-notice" role="status">{notice}</p>}
        </form>

        {!changingPassword && (
          <p className="login-signup">
            Don’t have an account?
            <Link to="/register" className="login-text-button">
              Sign Up
            </Link>
          </p>
        )}
      </div>

      <div className="login-leaves login-leaves-left" aria-hidden="true"><i /><i /><i /></div>
      <div className="login-leaves login-leaves-right" aria-hidden="true"><i /><i /><i /></div>
      <div className="login-home-indicator" aria-hidden="true" />
    </main>
  )
}

export default Login
