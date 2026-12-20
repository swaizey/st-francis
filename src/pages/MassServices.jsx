import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../api.js'
import massServicesHero from '../assets/massservices.png'
import worshipImage from '../assets/congregation.jpg'
import baptismImage from '../assets/baptism.png'
import marriageImage from '../assets/marriage.png'
import reconciliationImage from '../assets/reconciliation.png'
import anointingImage from '../assets/annointingofsick.png'
import massScheduleImage from '../assets/massschedue.png'
import { massScheduleIconImages } from '../massScheduleIcons.js'
import SiteHeader from '../components/SiteHeader.jsx'
import Footer from '../components/Footer.jsx'
import './MassServices.css'

const sacraments = [
  { name: 'Sacrament of Baptism', description: 'For infants, children and adults.', schedule: <>By appointment</>, appointment: 'baptism', image: baptismImage },
  { name: 'Sacrament of Marriage', description: 'A journey of love in Christ.', schedule: 'By appointment', appointment: 'marriage', image: marriageImage },
  { name: 'Sacrament of Reconciliation', description: 'Experience God’s mercy.', schedule: <>Saturdays, After Morning Mass<br />and by appointment</>, appointment: 'reconciliation', image: reconciliationImage },
  { name: 'Anointing of the Sick', description: 'Strength and comfort in Christ.', schedule: 'By appointment', appointment: 'anointing-of-the-sick', image: anointingImage },
  { name: 'Mass Intention', description: 'Request a Mass for a loved one or special intention.', schedule: 'By request', appointment: 'mass-intention', image: massScheduleImage },
]

const Icon = ({ name }) => {
  const paths = {
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18M8 14h2m4 0h2m-8 3h2m4 0h2" /></>,
    cross: <path d="M10 2h4v7h6v4h-6v9h-4v-9H4V9h6z" />,
    star: <path d="m12 2 2.4 6.7 7 .3-5.5 4.4 1.9 6.8-5.8-3.9-5.8 3.9 1.9-6.8L2.6 9l7-.3L12 2Z" />,
    prayer: <><path d="M12 21V10m0 4c-4-1-7-4-7-8 4 0 7 2 7 6m0 5c1-4 4-6 7-6 0 4-3 7-7 8" /></>,
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {paths[name]}
    </svg>
  )
}

const MassServices = () => {
  const [scheduleState, setScheduleState] = useState({ schedules: [], loading: true, error: '' })

  useEffect(() => {
    let active = true
    apiRequest('/api/v1/mass-schedule')
      .then((result) => {
        if (!Array.isArray(result.schedules)) throw new Error('The server returned an invalid Mass schedule.')
        if (active) setScheduleState({ schedules: result.schedules, loading: false, error: '' })
      })
      .catch((error) => {
        if (active) setScheduleState({ schedules: [], loading: false, error: error.message })
      })
    return () => {
      active = false
    }
  }, [])

  return (
  <div className="app-shell mass-services-page">
    <SiteHeader activePage="mass-services" />
    <main>
      <section
        className="mass-services-hero"
        style={{ '--mass-services-image': `url(${massServicesHero})` }}
      >
        <div className="mass-services-hero-copy">
          <h1>Mass &amp; Services</h1>
          <span className="hero-cross-divider" aria-hidden="true">✝</span>
          <p>Join us in worship, celebrate the Eucharist,<br />and grow in faith.</p>
        </div>
      </section>

      <section className="mass-schedule-section" aria-labelledby="mass-schedule-title">
        <div className="mass-section-heading">
          <p className="mass-section-kicker">MASS SCHEDULE</p>
          <h2 id="mass-schedule-title">Our Mass Times</h2>
        </div>
        <div className="mass-time-grid">
          {scheduleState.schedules.map((mass) => (
            <article className="mass-time-card" key={mass.title}>
              {massScheduleIconImages[mass.icon]
                ? <img className="mass-time-icon-image" src={massScheduleIconImages[mass.icon]} alt="" />
                : <Icon name={mass.icon} />}
              <h3>{mass.title}</h3>
              <p className="mass-time-schedule">{mass.schedule}</p>
            </article>
          ))}
          {scheduleState.loading && <p className="mass-schedule-feedback" role="status">Loading the Mass schedule…</p>}
          {!scheduleState.loading && scheduleState.error && <p className="mass-schedule-feedback is-error" role="alert">The Mass schedule could not be loaded: {scheduleState.error}</p>}
          {!scheduleState.loading && !scheduleState.error && scheduleState.schedules.length === 0 && <p className="mass-schedule-feedback">No Mass schedule entries are available.</p>}
        </div>
      </section>

      <section className="sacraments-section" aria-labelledby="sacraments-title">
        <img className="worship-image" src={worshipImage} alt="Parishioners gathered for Mass" />
        <div className="sacrament-content">
          <div className="sacrament-heading">
            <p className="mass-section-kicker">OUR SERVICES</p>
            <h2 id="sacraments-title">Sacrament Days &amp; Times</h2>
            <p className="sacrament-schedule-intro">See when our sacraments are celebrated or request a Mass intention. The Parish Office will confirm appointment dates and times.</p>
          </div>
          <div className="sacrament-list">
            {sacraments.map((sacrament) => (
              <article className="sacrament-card" key={sacrament.name}>
                <span className="sacrament-icon"><img src={sacrament.image} alt="" /></span>
                <div>
                  <h3>{sacrament.name}</h3>
                  <p>{sacrament.description}</p>
                  <p className="sacrament-schedule">{sacrament.schedule}</p>
                </div>
                {sacrament.appointment && (
                  <Link className="sacrament-appointment-link" to={`/sacrament-appointment/${sacrament.appointment}`}>
                    {sacrament.appointment === 'mass-intention' ? 'Request Mass Intention' : 'Book Appointment'} <span aria-hidden="true">→</span>
                  </Link>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="adoration-banner">
        <span className="adoration-icon"><Icon name="prayer" /></span>
        <div>
          <h2>Adoration &amp; Benediction</h2>
          <p>Spend time with the Lord in adoration, every Friday from 5:00 PM to 6:00 PM.</p>
        </div>
        <Link to="/office-hours">Join Us <span aria-hidden="true">→</span></Link>
      </section>
    </main>
    <Footer />
  </div>
  )
}

export default MassServices
