import { useState } from 'react'
import { Link } from 'react-router-dom'
import ParishLogo from '../components/ParishLogo.jsx'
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
  const [showPassword, setShowPassword] = useState(false)
  const [notice, setNotice] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    setNotice('Sign-in is not connected yet. Please contact the Parish Office for account access.')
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
          <h2>Welcome Back</h2>
          <p>Sign in to your account</p>
        </section>

        <button className="login-google-button" type="button" onClick={() => setNotice('Google sign-in is not configured yet.')}>
          <span className="login-google-mark" aria-hidden="true">G</span>
          <span>Continue with Google</span>
        </button>

        <div className="login-divider"><span />or<span /></div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="login-field">
            <LoginIcon name="email" />
            <label className="visually-hidden" htmlFor="login-email">Email address</label>
            <input id="login-email" name="email" type="email" autoComplete="email" placeholder="Email Address" required />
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

          <button className="login-submit" type="submit">Sign In</button>
          {notice && <p className="login-notice" role="status">{notice}</p>}
        </form>

        <p className="login-signup">
          Don’t have an account?
          <Link to="/register" className="login-text-button">
            Sign Up
          </Link>
        </p>
      </div>

      <div className="login-leaves login-leaves-left" aria-hidden="true"><i /><i /><i /></div>
      <div className="login-leaves login-leaves-right" aria-hidden="true"><i /><i /><i /></div>
      <div className="login-home-indicator" aria-hidden="true" />
    </main>
  )
}

export default Login
