import { Link } from 'react-router-dom'
import heroImage from '../assets/gallery2.png'
import societiesImage from '../assets/homehero.png'
import societyImage from '../assets/gallery3.png'
import eventsImage from '../assets/gallery2.png'
import formationImage from '../assets/gallery1.png'
import prayerImage from '../assets/Festive Choir Singing in Church.png'
import familyImage from '../assets/gallery2.png'
import SiteHeader from '../components/SiteHeader.jsx'
import Footer from '../components/Footer.jsx'
import './ParishLife.css'

const highlights = [
  {
    title: 'Parish Societies',
    description: 'Join a society and grow in fellowship.',
    action: 'Learn More',
    to: '/societies',
    image: societyImage,
    icon: 'people',
  },
  {
    title: 'Events',
    description: 'Be part of our parish events and activities.',
    action: 'View Events',
    to: '/news-events',
    image: eventsImage,
    icon: 'calendar',
  },
  {
    title: 'Faith Formation',
    description: 'Deepen your faith through catechesis.',
    action: 'Learn More',
    to: '/mass-services',
    image: formationImage,
    icon: 'book',
  },
  {
    title: 'Prayer Groups',
    description: 'Pray together, grow together.',
    action: 'Join a Group',
    to: '/societies/prayer-group',
    image: prayerImage,
    icon: 'prayer',
  },
  {
    title: 'Family Life',
    description: 'Build a strong Catholic family.',
    action: 'Learn More',
    to: '/societies',
    image: familyImage,
    icon: 'people',
  },
]

const upcomingEvents = [
  { month: 'DEC', day: '25', title: 'Christmas Celebration', time: 'Mass at 9:00 AM' },
  { month: 'DEC', day: '31', title: 'Watch Night Service', time: '10:00 PM – 12:00 AM' },
  { month: 'JAN', day: '01', title: 'Solemnity of Mary, Mother of God', time: 'Mass at 9:00 AM' },
]

const Icon = ({ name }) => {
  const paths = {
    people: <><circle cx="9" cy="8" r="3" /><circle cx="17" cy="9" r="2.5" /><path d="M3 20v-1a6 6 0 0 1 12 0v1Zm13-6a5 5 0 0 1 5 5v1h-4" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18m-12 4h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z" /><path d="M4 16a2.5 2.5 0 0 1 2.5-2.5H20M8 7h7M8 10h7" /></>,
    prayer: <><path d="M8 3v7m4-8v8m4-7v6m4-3v7a8 8 0 0 1-8 8h-1a8 8 0 0 1-7-4l-2-4a2 2 0 0 1 3-2l3 2V3a2 2 0 0 1 4 0" /></>,
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {paths[name]}
    </svg>
  )
}

const ParishLife = () => (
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
          <h2 id="parish-life-heading">Our Parish Life</h2>
          <span />
        </div>
        <div className="parish-highlight-grid">
          {highlights.map((highlight) => (
            <Link className="parish-highlight-card" to={highlight.to} key={highlight.title}>
              <img src={highlight.image} alt="" />
              <span className="parish-highlight-icon"><Icon name={highlight.icon} /></span>
              <div className="parish-highlight-copy">
                <h3>{highlight.title}</h3>
                <p>{highlight.description}</p>
                <b>{highlight.action} →</b>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="parish-life-details">
        <article className="societies-feature">
          <img src={societiesImage} alt="Saint Francis welcoming the parish community" />
          <div>
            <h2>Our Societies</h2>
            <p>Discover our parish societies and become part of a community that serves, prays and shares in Christ.</p>
            <Link to="/societies">View All Societies <span aria-hidden="true">→</span></Link>
          </div>
        </article>

        <section className="parish-upcoming" aria-labelledby="parish-events-heading">
          <header>
            <h2 id="parish-events-heading"><Icon name="calendar" />Upcoming Events</h2>
            <Link to="/news-events">View All Events →</Link>
          </header>
          <div className="parish-event-list">
            {upcomingEvents.map((event) => (
              <Link to="/news-events" className="parish-event-row" key={event.title}>
                <time><span>{event.month}</span><strong>{event.day}</strong></time>
                <span className="parish-event-copy"><strong>{event.title}</strong><small>{event.time}</small></span>
                <span className="parish-event-arrow" aria-hidden="true">›</span>
              </Link>
            ))}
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

export default ParishLife
