import { Link } from 'react-router-dom'
import { announcements } from '../parishContent.js'
import heroImage from '../assets/homehero.png'
import mobileHeroImage from '../assets/homeheromobile.png'
import eventImage from '../assets/gallery1.png'
import SiteHeader from '../components/SiteHeader.jsx'
import Footer from '../components/Footer.jsx'
import './NewsEvents.css'

const upcomingEvents = [
  { month: 'DEC', day: '25', title: 'Christmas Celebration', time: '9:00 AM – 12:00 PM' },
  { month: 'DEC', day: '31', title: 'Watch Night Service', time: '10:00 PM – 12:00 AM' },
  { month: 'JAN', day: '01', title: 'Solemnity of Mary, Mother of God', time: 'Mass at 9:00 AM' },
  { month: 'JAN', day: '06', title: 'Epiphany of the Lord', time: 'Mass at 9:00 AM' },
]

const getNewsDateParts = (dateTime) => {
  const [, month, day] = dateTime.split('-')
  const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

  return { month: monthNames[Number(month) - 1], day }
}

const NewsEvents = () => (
  <div className="app-shell news-events-page">
    <SiteHeader activePage="news" />
    <main>
      <section
        className="news-events-hero"
        style={{ '--news-events-hero-image': `url(${heroImage})`, '--news-events-mobile-hero-image': `url(${mobileHeroImage})` }}
      >
        <div className="news-events-hero-copy">
          <h1>News &amp; Events</h1>
          <span className="news-events-divider" aria-hidden="true">✝</span>
          <p>Stay informed about our parish<br />life and upcoming events.</p>
        </div>
      </section>

      <section className="news-events-content">
        <section className="latest-news" aria-labelledby="latest-news-title">
          <header className="news-section-heading">
            <h2 id="latest-news-title">Latest News</h2>
            <Link to="/announcements">View All News <span aria-hidden="true">→</span></Link>
          </header>
          <div className="news-card-list">
            {announcements.map((announcement) => {
              const { month, day } = getNewsDateParts(announcement.dateTime)

              return (
                <article className="news-card" key={announcement.id}>
                  <Link className="news-card-image" to={`/announcements/${announcement.id}`}>
                    <img src={announcement.image} alt="" />
                    <time dateTime={announcement.dateTime}>
                      <span>{month}</span>
                      <strong>{day}</strong>
                    </time>
                  </Link>
                  <div className="news-card-copy">
                    <Link to={`/announcements/${announcement.id}`}><h3>{announcement.title}</h3></Link>
                    <p>{announcement.description}</p>
                    <div className="news-card-meta">
                      <time dateTime={announcement.dateTime}>◷ {announcement.date}</time>
                      <span>◯ 0 Comments</span>
                    </div>
                  </div>
                  <Link className="news-card-arrow" to={`/announcements/${announcement.id}`} aria-label={`Read ${announcement.title}`}>›</Link>
                </article>
              )
            })}
          </div>
        </section>

        <section className="upcoming-news-events" id="upcoming-events" aria-labelledby="upcoming-events-title">
          <header className="news-section-heading">
            <h2 id="upcoming-events-title">Upcoming Events</h2>
            <Link to="/announcements">View Calendar <span aria-hidden="true">→</span></Link>
          </header>
          <div className="news-event-list">
            {upcomingEvents.map((event) => (
              <Link to="/announcements" className="news-event-card" key={event.title}>
                <time><span>{event.month}</span><strong>{event.day}</strong></time>
                <span className="news-event-copy">
                  <strong>{event.title}</strong>
                  <small>{event.time}</small>
                </span>
                <span className="news-event-calendar" aria-hidden="true">▦</span>
              </Link>
            ))}
          </div>
        </section>
      </section>

      <section
        className="news-events-quote"
        style={{ '--news-quote-image': `url(${eventImage})` }}
      >
        <p>“The Lord has done great things for us;<br />we are filled with joy.”</p>
        <Link to="/announcements">View More Events <span aria-hidden="true">→</span></Link>
      </section>
    </main>
    <Footer />
  </div>
)

export default NewsEvents
