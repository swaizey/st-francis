import { Link } from 'react-router-dom'
import useUpcomingEvents from '../hooks/useUpcomingEvents.js'
import heroImage from '../assets/homehero.png'
import mobileHeroImage from '../assets/homeheromobile.png'
import galleryImage from '../assets/sundaymass.jpg'
import massScheduleIcon from '../assets/massschedue.png'
import sacramentIcon from '../assets/sacrament.png'
import parishLifeIcon from '../assets/parishlife.png'
import SiteHeader from '../components/SiteHeader.jsx'
import Footer from '../components/Footer.jsx'
import './Home.css'

const getEventDateParts = (value) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return { month: '', day: '--' }
  return {
    month: new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' }).format(date).toUpperCase(),
    day: new Intl.DateTimeFormat('en', { day: '2-digit', timeZone: 'UTC' }).format(date),
  }
}

const Home = () => {
  const { events, loading, error } = useUpcomingEvents()

  return (
    <div className="app-shell">
      <SiteHeader activePage="home" />

      <main>
        <section
          className="welcome-hero"
          style={{
            '--hero-image': `url(${heroImage})`,
            '--mobile-hero-image': `url(${mobileHeroImage})`,
          }}
        >
          <div className="hero-copy">
            <p>WELCOME TO</p>
            <h1>St. Francis<br />Catholic Church</h1>
            <blockquote>“Make me a channel of your peace.”</blockquote>
            <cite>— St. Francis of Assisi, Ideal parish</cite>
            <Link className="gold-button" to="/societies">Join Our Parish <b>→</b></Link>
          </div>
        </section>

        <section className="quick-links" aria-label="Parish quick links">
          <Link to="/mass-services"><img className="quick-icon" src={massScheduleIcon} alt="" /><h2>Mass Schedule</h2><p>Join us for the celebration of the Holy Mass.</p><b>View Schedule →</b></Link>
          <Link to="/mass-services"><img className="quick-icon" src={sacramentIcon} alt="" /><h2>Sacraments</h2><p>Receive God’s grace through the sacraments.</p><b>Learn More →</b></Link>
          <Link to="/parish-life"><img className="quick-icon" src={parishLifeIcon} alt="" /><h2>Parish Life</h2><p>Grow in faith together with our community.</p><b>Get Involved →</b></Link>
          <Link to="/parishioner-registration"><span className="quick-icon">♥</span><h2>Make a Donation</h2><p>Support our mission and works of charity.</p><b>Donate Now →</b></Link>
        </section>

        <section className="about-section">
          <img src={galleryImage} alt="St. Francis parish community" />
          <div className="about-copy">
            <p className="section-kicker">ABOUT OUR PARISH</p>
            <h2>St. Francis Catholic Church</h2>
            <p>A welcoming family of faith, inspired by the life of St. Francis of Assisi, committed to prayer, service and the Gospel. Our parish is a place where everyone is loved, supported and called to grow in Christ.</p>
            <Link className="green-button" to="/about">Our Mission →</Link>
          </div>
        </section>

        <section className="events-section" aria-labelledby="events-title">
          <h2 id="events-title">UPCOMING EVENTS</h2>
          <div className="event-list">
            {loading && <p className="event-list-message" role="status">Loading upcoming events…</p>}
            {!loading && error && <p className="event-list-message" role="alert">Upcoming events could not be loaded: {error}</p>}
            {!loading && !error && events.slice(0, 4).map((event) => {
              const { month, day } = getEventDateParts(event.date)
              return (
                <article key={event.id}>
                  <Link className="home-event-link" to={`/events/${encodeURIComponent(event.id)}`}>
                    <time dateTime={event.date}><span>{month}</span><strong>{day}</strong></time>
                    <span className="home-event-copy">
                      <h3>{event.title}</h3>
                      <p>{[event.time, event.location].filter(Boolean).join(' · ') || 'Details to be announced'}</p>
                    </span>
                  </Link>
                </article>
              )
            })}
            {!loading && !error && events.length === 0 && <p className="event-list-message">No upcoming events have been scheduled.</p>}
          </div>
          <Link className="events-button" to="/news-events#upcoming-events">View All Events →</Link>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default Home
