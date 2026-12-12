import { useState } from 'react'
import { Link } from 'react-router-dom'
import ParishLogo from '../components/ParishLogo.jsx'
import Nav from '../components/Nav.jsx'
import './ParishOfficeHours.css'

const appointmentTimes = ['8:30 AM', '9:30 AM', '10:30 AM', '11:30 AM', '4:00 PM', '5:00 PM']

const Icon = ({ name, size = 24 }) => {
  const paths = {
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18M8 14h2m4 0h2m-8 3h2m4 0h2" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    phone: <path d="M5 3h4l2 5-3 2a16 16 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2Z" />,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
    date: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18M12 13l1.5 2.5L12 17l-1.5-1.5Z" /></>,
    message: <><path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.5 8.5 0 0 1-3.5-.8L4 20l1.3-3.7A7.2 7.2 0 0 1 4 12c0-4.1 3.6-7.5 8-7.5s8 3.1 8 7Z" /><path d="M8 11h8m-8 3h5" /></>,
    location: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    send: <><path d="M22 2 11 13" /><path d="m22 2-7 20-4-9-9-4Z" /></>,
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

const ParishOfficeHours = () => {
  const [preferredTime, setPreferredTime] = useState('')
  const [formMessage, setFormMessage] = useState('')
  const localToday = new Date()
  localToday.setMinutes(localToday.getMinutes() - localToday.getTimezoneOffset())
  const minDate = localToday.toISOString().slice(0, 10)

  const handleSubmit = (event) => {
    event.preventDefault()
    setFormMessage('Online booking is not connected yet. Please call the Parish Office to arrange an appointment.')
  }

  return (
    <>
      <main className="office-page">
        <header className="page-app-logo-header"><ParishLogo /></header>
        <section className="office-hero">
          <header className="office-header">
            <Link className="office-header-link" to="/">Back</Link>
            <div className="office-brand">
              <p>St Francis of Asisi Parish</p>
              <span><i />Ideal Parish<i /></span>
            </div>
            <Link className="office-header-link" to="/">Home</Link>
          </header>
          <div className="office-hero-copy">
            <h1>Office of<br />the Priest</h1>
            <p>“Confession, Guidance,<br />and Spiritual Support”</p>
          </div>
        </section>

        <section className="office-hours-card" aria-labelledby="office-hours-title">
          <span className="office-hours-icon"><Icon name="clock" size={38} /></span>
          <div className="office-hours-summary">
            <h2 id="office-hours-title">Parish Office Hours</h2>
            <p>Visit the Parish Office within our working hours for enquiries and assistance.</p>
          </div>
          <div className="office-hours-times">
            <div className="office-hours-row">
              <span><Icon name="sun" size={23} /></span>
              <p><strong>Monday – Friday</strong><br />9:00 AM – 5:00 PM</p>
            </div>
            <div className="office-hours-row">
              <span><Icon name="calendar" size={23} /></span>
              <p><strong>Saturday</strong><br />9:00 AM – 1:00 PM</p>
            </div>
          </div>
        </section>

        <section className="appointment-card" aria-labelledby="appointment-title">
          <header className="appointment-heading">
            <span className="appointment-heading-icon"><Icon name="calendar" size={40} /></span>
            <div>
              <h2 id="appointment-title">See the Priest</h2>
              <p>Book an appointment to see the Parish Priest for spiritual counsel, confession or other matters.</p>
            </div>
          </header>

          <form className="appointment-form" onSubmit={handleSubmit}>
            <label className="appointment-field">
              <span className="field-icon"><Icon name="user" /></span>
              <span className="visually-hidden">Full name</span>
              <input name="name" type="text" autoComplete="name" placeholder="Full Name" required />
            </label>
            <label className="appointment-field">
              <span className="field-icon"><Icon name="phone" /></span>
              <span className="visually-hidden">Phone number</span>
              <input name="phone" type="tel" autoComplete="tel" placeholder="Phone Number" required />
            </label>
            <label className="appointment-field">
              <span className="field-icon"><Icon name="mail" /></span>
              <span className="visually-hidden">Email address</span>
              <input name="email" type="email" autoComplete="email" placeholder="Email Address" required />
            </label>
            <label className="appointment-field">
              <span className="field-icon"><Icon name="date" /></span>
              <span className="visually-hidden">Preferred date</span>
              <input name="date" type="date" min={minDate} aria-label="Preferred Date" required />
            </label>
            <label className="appointment-field">
              <span className="field-icon"><Icon name="clock" /></span>
              <span className="visually-hidden">Preferred time</span>
              <select
                name="time"
                value={preferredTime}
                onChange={(event) => setPreferredTime(event.target.value)}
                required
              >
                <option value="" disabled>Preferred Time</option>
                {appointmentTimes.map((time) => <option key={time} value={time}>{time}</option>)}
              </select>
            </label>
            <label className="appointment-field appointment-message-field">
              <span className="field-icon"><Icon name="message" /></span>
              <span className="visually-hidden">Message or reason for visit</span>
              <textarea name="message" placeholder="Your Message / Reason for Visit" rows="2" required />
            </label>
            <button className="appointment-submit" type="submit">
              <Icon name="date" size={22} />Request Appointment
            </button>
            {formMessage && <p className="appointment-notice" role="status">{formMessage}</p>}
          </form>
        </section>

        <section className="available-times-card" aria-labelledby="available-times-title">
          <h2 id="available-times-title"><Icon name="calendar" size={26} />Available Appointment Times</h2>
          <div className="available-time-list">
            {appointmentTimes.map((time) => (
              <button
                key={time}
                className={preferredTime === time ? 'selected' : ''}
                type="button"
                aria-pressed={preferredTime === time}
                onClick={() => setPreferredTime(time)}
              >
                {time}
              </button>
            ))}
          </div>
          <p className="schedule-note"><Icon name="clock" size={15} />Appointments are subject to the Priest’s schedule and may be rescheduled if necessary.</p>
        </section>

        <section className="office-contact-card" aria-label="Parish contact information">
          <a className="office-contact" href="tel:+2348012345678">
            <Icon name="phone" size={26} />
            <span><strong>Need Help?</strong><br />Contact the Parish Office: +234 801 234 5678</span>
          </a>
          <div className="office-contact office-location">
            <Icon name="location" size={26} />
            <span><strong>Parish Hall,</strong><br />St Francis of Asisi Parish</span>
          </div>
        </section>
      </main>
      <Nav />
    </>
  )
}

export default ParishOfficeHours
