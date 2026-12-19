import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import SiteHeader from '../components/SiteHeader.jsx'
import Footer from '../components/Footer.jsx'
import './SacramentAppointment.css'

const sacramentNames = {
  baptism: 'Sacrament of Baptism',
  marriage: 'Sacrament of Marriage',
  'anointing-of-the-sick': 'Anointing of the Sick',
}

const SacramentAppointment = () => {
  const { sacrament } = useParams()
  const sacramentName = sacramentNames[sacrament]
  const [notice, setNotice] = useState('')
  const localToday = new Date()
  localToday.setMinutes(localToday.getMinutes() - localToday.getTimezoneOffset())
  const minDate = localToday.toISOString().slice(0, 10)

  const handleSubmit = (event) => {
    event.preventDefault()
    setNotice('Online booking is not connected yet. Please contact the Parish Office to confirm your appointment.')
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
          <p className="sacrament-booking-intro">Request an appointment for {sacramentName}. The Parish Office will confirm the date and time with you.</p>
          <form className="sacrament-booking-form" onSubmit={handleSubmit}>
            <input type="hidden" name="sacrament" value={sacramentName} />
            <label>Full name<input name="name" autoComplete="name" required /></label>
            <div className="sacrament-booking-row">
              <label>Phone number<input name="phone" type="tel" autoComplete="tel" required /></label>
              <label>Email address<input name="email" type="email" autoComplete="email" required /></label>
            </div>
            <label>Preferred date<input name="date" type="date" min={minDate} required /></label>
            <label>Notes for the parish office<textarea name="message" rows="4" placeholder="Share any details that will help us arrange your appointment." /></label>
            <button type="submit">Request Appointment</button>
            {notice && <p className="sacrament-booking-notice" role="status">{notice}</p>}
          </form>
        </section>
      </main>
      <Footer />
    </div>
  )
}

export default SacramentAppointment
