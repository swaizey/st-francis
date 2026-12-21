import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiRequest } from '../api.js'
import useTurnstile from '../hooks/useTurnstile.js'
import SiteHeader from '../components/SiteHeader.jsx'
import Footer from '../components/Footer.jsx'
import './SacramentAppointment.css'

const sacramentNames = {
  baptism: 'Sacrament of Baptism',
  marriage: 'Sacrament of Marriage',
  reconciliation: 'Sacrament of Reconciliation',
  'anointing-of-the-sick': 'Anointing of the Sick',
  'mass-intention': 'Mass Intention',
}

const SacramentAppointment = () => {
  const { sacrament } = useParams()
  const sacramentName = sacramentNames[sacrament]
  const [notice, setNotice] = useState('')
  const [noticeType, setNoticeType] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const {
    containerRef: turnstileContainerRef,
    error: turnstileError,
    takeToken: takeTurnstileToken,
    reset: resetTurnstile,
  } = useTurnstile('appointment')
  const localToday = new Date()
  localToday.setMinutes(localToday.getMinutes() - localToday.getTimezoneOffset())
  const minDate = localToday.toISOString().slice(0, 10)

  const handleSubmit = async (event) => {
    event.preventDefault()
    const formElement = event.currentTarget
    setSubmitting(true)
    setNotice('')
    setNoticeType('')
    const form = new FormData(formElement)
    try {
      const turnstileToken = takeTurnstileToken()
      if (!turnstileToken) throw new Error('Complete the security check before sending your request.')
      await apiRequest('/api/v1/appointment-requests', {
        method: 'POST',
        body: {
          service: sacramentName,
          name: form.get('name'),
          phone: form.get('phone'),
          email: form.get('email'),
          date: form.get('date'),
          message: form.get('message'),
          'cf-turnstile-response': turnstileToken,
        },
      })
      formElement.reset()
      setNotice('Your request has been sent to the Parish Office for review. The office will confirm the date and time with you.')
      setNoticeType('success')
    } catch (error) {
      setNotice(error.message)
      setNoticeType('error')
    } finally {
      resetTurnstile()
      setSubmitting(false)
    }
  }

  if (!sacramentName) {
    return <main className="sacrament-booking-page"><p>This appointment type could not be found.</p><Link to="/mass-services">Return to Mass &amp; Services</Link></main>
  }

  return (
    <div className="app-shell">
      <SiteHeader activePage="mass-services" />
      <main className="sacrament-booking-page">
        <Link className="sacrament-booking-back" to="/mass-services">← Mass &amp; Services</Link>
        <section className="sacrament-booking-card" aria-labelledby="sacrament-booking-title">
          <p className="mass-section-kicker">PARISH APPOINTMENT</p>
          <h1 id="sacrament-booking-title">Book an Appointment</h1>
          <p className="sacrament-booking-intro">
            Request {sacrament === 'mass-intention' ? 'a Mass intention' : `an appointment for ${sacramentName}`}. The Parish Office will review your request and confirm the date and time with you.
          </p>
          <form className="sacrament-booking-form" onSubmit={handleSubmit}>
            <div className="sacrament-booking-tag" aria-label={`Selected service: ${sacramentName}`}>
              <span>Selected service</span>
              <strong>{sacramentName}</strong>
            </div>
            <label>Full name<input name="name" autoComplete="name" required /></label>
            <div className="sacrament-booking-row">
              <label>Registered parishioner phone number<input name="phone" type="tel" autoComplete="tel" required /></label>
              <label>Email address (optional)<input name="email" type="email" autoComplete="email" /></label>
            </div>
            <label>Preferred date<input name="date" type="date" min={minDate} required /></label>
            <label>Notes for the parish office<textarea name="message" rows="4" placeholder="Share any details that will help us arrange your appointment." /></label>
            <div ref={turnstileContainerRef} />
            {turnstileError && <p role="alert">{turnstileError}</p>}
            <button type="submit" disabled={submitting}>
              {submitting ? 'Sending request…' : sacrament === 'mass-intention' ? 'Request Mass Intention' : 'Request Appointment'}
            </button>
            {notice && <p className={`sacrament-booking-notice ${noticeType === 'error' ? 'is-error' : ''}`} role={noticeType === 'error' ? 'alert' : 'status'}>{notice}</p>}
          </form>
        </section>
      </main>
      <Footer />
    </div>
  )
}

export default SacramentAppointment
