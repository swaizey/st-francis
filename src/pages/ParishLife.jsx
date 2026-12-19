import { Link } from 'react-router-dom'
import usePublicSocieties from '../hooks/usePublicSocieties.js'
import useUpcomingEvents from '../hooks/useUpcomingEvents.js'
import heroImage from '../assets/thanksgiving.jpg'
import SiteHeader from '../components/SiteHeader.jsx'
import Footer from '../components/Footer.jsx'
import './ParishLife.css'

const getEventDateParts = (value) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return { month: '', day: '--' }
  return {
    month: new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' }).format(date).toUpperCase(),
    day: new Intl.DateTimeFormat('en', { day: '2-digit', timeZone: 'UTC' }).format(date),
  }
}

const societyInitials = (society) => society.logo
  || society.name.split(/\s+/).filter(Boolean).map((part) => part[0]).join('').slice(0, 3).toUpperCase()

const Icon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M16 3v4M8 3v4M3 10h18" />
  </svg>
)

const ParishLife = () => {
  const { societies, loading: loadingSocieties, error: societiesError } = usePublicSocieties()
  const { events, loading: loadingEvents, error: eventsError } = useUpcomingEvents()

  return (
    <div className="app-shell parish-life-page">
      <SiteHeader activePage="parish-life" />
      <main>
        <section
          className="parish-life-hero"
          style={{ '--parish-life-hero-image': `url(${heroImage})` }}
        >
          <div className="parish-life-hero-copy">
            <h1>Parish Life</h1>
            <span className="parish-life-divider" aria-hidden="true">✝</span>
            <p>A vibrant community,<br />journeying together in faith.</p>
          </div>
        </section>

        <section className="parish-highlights" aria-labelledby="parish-life-heading">
          <div className="parish-life-section-heading">
            <span />
            <h2 id="parish-life-heading">Our Societies</h2>
            <span />
          </div>
          <div className="parish-highlight-grid">
            {loadingSocieties && <p className="parish-life-message" role="status">Loading societies…</p>}
            {!loadingSocieties && societiesError && (
              <p className="parish-life-message" role="alert">Societies could not be loaded: {societiesError}</p>
            )}
            {!loadingSocieties && !societiesError && societies.map((society) => (
              <Link
                className="parish-highlight-card"
                to={`/societies/${encodeURIComponent(society.id)}`}
                key={society.id}
              >
                <span className="parish-highlight-art" aria-hidden="true">{societyInitials(society)}</span>
                <div className="parish-highlight-copy">
                  <h3>{society.name}</h3>
                  <p>{society.description || society.category}</p>
                  <b>Learn More →</b>
                </div>
              </Link>
            ))}
            {!loadingSocieties && !societiesError && societies.length === 0 && (
              <p className="parish-life-message">No active parish societies are available right now.</p>
            )}
          </div>
        </section>

        <section className="parish-life-details">
          <section className="parish-upcoming" aria-labelledby="parish-events-heading">
            <header>
              <h2 id="parish-events-heading"><Icon />Upcoming Events</h2>
              <Link to="/news-events#upcoming-events">View All Events →</Link>
            </header>
            <div className="parish-event-list">
              {loadingEvents && <p className="parish-life-message" role="status">Loading upcoming events…</p>}
              {!loadingEvents && eventsError && (
                <p className="parish-life-message" role="alert">Upcoming events could not be loaded: {eventsError}</p>
              )}
              {!loadingEvents && !eventsError && events.slice(0, 3).map((event) => {
                const { month, day } = getEventDateParts(event.date)
                return (
                  <Link
                    to={`/events/${encodeURIComponent(event.id)}`}
                    className="parish-event-row"
                    key={event.id}
                  >
                    <time dateTime={event.date}><span>{month}</span><strong>{day}</strong></time>
                    <span className="parish-event-copy">
                      <strong>{event.title}</strong>
                      <small>{[event.time, event.location].filter(Boolean).join(' · ') || 'Details to be announced'}</small>
                    </span>
                    <span className="parish-event-arrow" aria-hidden="true">›</span>
                  </Link>
                )
              })}
              {!loadingEvents && !eventsError && events.length === 0 && (
                <p className="parish-life-message">No upcoming events have been scheduled.</p>
              )}
            </div>
          </section>
        </section>

        <section className="parish-life-cta">
          <p>“Together in Christ, we build a welcoming,<br />faith-filled and serving parish.”</p>
          <Link to="/societies">Get Involved <span aria-hidden="true">→</span></Link>
        </section>
      </main>
      <Footer />
    </div>
  )
}

export default ParishLife
