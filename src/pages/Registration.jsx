import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ParishLogo from '../components/ParishLogo.jsx'
import GoogleSignInButton from '../components/GoogleSignInButton.jsx'
import { authRequest, saveSession } from '../auth.js'
import './Registration.css'

const RegistrationIcon = ({ name }) => {
  const paths = {
    person: <><circle cx="12" cy="8" r="4" /><path d="M4 21v-2a8 8 0 0 1 16 0v2Z" /></>,
    email: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
    phone: <path d="M7.1 3.5 9.5 7a2 2 0 0 1-.2 2.5l-1.1 1.1a14 14 0 0 0 5.2 5.2l1.1-1.1a2 2 0 0 1 2.5-.2l3.5 2.4a2 2 0 0 1 .7 2.5l-.7 1.4a2 2 0 0 1-2.1 1.1A19 19 0 0 1 2.1 5.6a2 2 0 0 1 1.1-2.1l1.4-.7a2 2 0 0 1 2.5.7Z" />,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3" /></>,
  }

  return (
    <svg
      aria-hidden="true"
      width="25"
      height="25"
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

const Registration = () => {
  const navigate = useNavigate()
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  const finishSignIn = (session) => {
    saveSession(session)
    navigate(session.user.role === 'admin' || session.user.role === 'super_admin' ? '/admin' : '/', { replace: true })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    if (formData.get('password') !== formData.get('confirmPassword')) {
      setNotice('The passwords do not match. Please check and try again.')
      return
    }

    setNotice('')
    setBusy(true)
    try {
      finishSignIn(await authRequest('register', {
        fullName: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        password: formData.get('password'),
      }))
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
    <main className="registration-page">
      <section className="registration-hero" aria-label="St Francis of Asisi Parish" />

      <div className="registration-content">
        <header className="registration-parish">
          <ParishLogo className="registration-brand-logo" />
          <h1>St Francis of Asisi Parish</h1>
          <p><span />Ideal Parish<span /></p>
        </header>

        <section className="registration-welcome">
          <h2>Create Your Account</h2>
          <p>Join our parish community</p>
        </section>

        <p className="registration-signin">
          Only registering for parish records?
          <Link to="/parishioner-registration">Use the parishioner form</Link>
        </p>

        <form className="registration-form" onSubmit={handleSubmit}>
          <div className="registration-field">
            <RegistrationIcon name="person" />
            <label className="visually-hidden" htmlFor="registration-name">Full name</label>
            <input id="registration-name" name="name" type="text" autoComplete="name" placeholder="Full Name" required />
          </div>
          <div className="registration-field">
            <RegistrationIcon name="email" />
            <label className="visually-hidden" htmlFor="registration-email">Email address</label>
            <input id="registration-email" name="email" type="email" autoComplete="email" placeholder="Email Address" required />
          </div>
          <div className="registration-field">
            <RegistrationIcon name="phone" />
            <label className="visually-hidden" htmlFor="registration-phone">Phone number</label>
            <input id="registration-phone" name="phone" type="tel" autoComplete="tel" placeholder="Phone Number" required />
          </div>
          <div className="registration-field">
            <RegistrationIcon name="lock" />
            <label className="visually-hidden" htmlFor="registration-password">Password</label>
            <input id="registration-password" name="password" type="password" autoComplete="new-password" placeholder="Password (8+ characters)" minLength="8" required />
          </div>
          <div className="registration-field">
            <RegistrationIcon name="lock" />
            <label className="visually-hidden" htmlFor="registration-confirm-password">Confirm password</label>
            <input id="registration-confirm-password" name="confirmPassword" type="password" autoComplete="new-password" placeholder="Confirm Password" required />
          </div>

          <button className="registration-submit" type="submit" disabled={busy}>Register</button>
          {notice && <p className="registration-notice" role="status">{notice}</p>}
        </form>

        <div className="registration-divider"><span />or<span /></div>

        <GoogleSignInButton
          className="registration-google-button"
          onCredential={handleGoogleCredential}
          onError={setNotice}
        >
          <span className="registration-google-mark" aria-hidden="true">G</span>
          <span>Sign up with Google</span>
        </GoogleSignInButton>

        <p className="registration-signin">
          Already have an account?
          <Link to="/login">Sign In</Link>
        </p>
      </div>

      <div className="registration-leaves registration-leaves-left" aria-hidden="true"><i /><i /><i /></div>
      <div className="registration-leaves registration-leaves-right" aria-hidden="true"><i /><i /><i /></div>
      <div className="registration-home-indicator" aria-hidden="true" />
    </main>
  )
}

export default Registration
