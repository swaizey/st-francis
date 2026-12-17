import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../api.js'
import useUpcomingEvents from '../hooks/useUpcomingEvents.js'
import heroImage from '../assets/homehero.png'
import mobileHeroImage from '../assets/homeheromobile.png'
import eventImage from '../assets/gallery1.png'
import SiteHeader from '../components/SiteHeader.jsx'
import Footer from '../components/Footer.jsx'
import './NewsEvents.css'

const getNewsDateParts = (value) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return { month: '', day: '--' }
  return {
    month: new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' }).format(date).toUpperCase(),
    day: new Intl.DateTimeFormat('en', { day: '2-digit', timeZone: 'UTC' }).format(date),
  }
}

const formatNewsDate = (value) => {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Date not set'
    : new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(date)
}

const NewsEvents = () => {
  const { events: upcomingEvents, loading: loadingEvents, error: eventsError } = useUpcomingEvents()
  const [news, setNews] = useState([])
  const [loadingNews, setLoadingNews] = useState(true)
  const [newsError, setNewsError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('/api/v1/announcements?limit=100')
      .then((result) => {
        if (!Array.isArray(result.announcements)) throw new Error('The server returned an invalid announcement list.')
        if (active) setNews(result.announcements)
      })
      .catch((error) => {
        if (active) setNewsError(error.message)
      })
      .finally(() => {
        if (active) setLoadingNews(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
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
            {loadingNews && <p className="news-event-empty" role="status">Loading parish news…</p>}
            {!loadingNews && newsError && <p className="news-event-empty" role="alert">Parish news could not be loaded: {newsError}</p>}
            {!loadingNews && !newsError && news.map((announcement) => {
              const { month, day } = getNewsDateParts(announcement.date)
              const dateLabel = formatNewsDate(announcement.date)

              return (
                <article className="news-card" key={announcement.id}>
                  <Link className="news-card-image" to={`/announcements/${announcement.id}`}>
                    <img src={eventImage} alt="" />
                    <time dateTime={announcement.date}>
                      <span>{month}</span>
                      <strong>{day}</strong>
                    </time>
                  </Link>
                  <div className="news-card-copy">
                    <Link to={`/announcements/${announcement.id}`}><h3>{announcement.title}</h3></Link>
                    <p>{announcement.description}</p>
                    <div className="news-card-meta">
                      <time dateTime={announcement.date}>◷ {dateLabel}</time>
                      <span>{announcement.type || 'Parish Notice'}</span>
                    </div>
                  </div>
                  <Link className="news-card-arrow" to={`/announcements/${announcement.id}`} aria-label={`Read ${announcement.title}`}>›</Link>
                </article>
              )
            })}
            {!loadingNews && !newsError && news.length === 0 && <p className="news-event-empty">No published parish news at this time.</p>}
          </div>
        </section>

        <section className="upcoming-news-events" id="upcoming-events" aria-labelledby="upcoming-events-title">
          <header className="news-section-heading">
            <h2 id="upcoming-events-title">Upcoming Events</h2>
            <Link to="/news-events#upcoming-events">View Calendar <span aria-hidden="true">→</span></Link>
          </header>
          <div className="news-event-list">
            {loadingEvents && <p className="news-event-empty" role="status">Loading upcoming events…</p>}
            {!loadingEvents && eventsError && <p className="news-event-empty" role="alert">Upcoming events could not be loaded: {eventsError}</p>}
            {upcomingEvents.map((event) => (
              <Link to={`/events/${encodeURIComponent(event.id)}`} className="news-event-card" key={event.id}>
                <time dateTime={event.date}><span>{getNewsDateParts(event.date).month}</span><strong>{getNewsDateParts(event.date).day}</strong></time>
                <span className="news-event-copy"><strong>{event.title}</strong><small>{[event.time, event.location].filter(Boolean).join(' · ') || 'Time to be announced'}</small></span>
                <span className="news-event-calendar" aria-hidden="true">▦</span>
              </Link>
            ))}
            {!loadingEvents && !eventsError && upcomingEvents.length === 0 && <p className="news-event-empty">No upcoming events have been scheduled.</p>}
          </div>
        </section>
      </section>

      <section
        className="news-events-quote"
        style={{ '--news-quote-image': `url(${eventImage})` }}
      >
        <p>“The Lord has done great things for us;<br />we are filled with joy.”</p>
        <Link to="/news-events#upcoming-events">View More Events <span aria-hidden="true">→</span></Link>
      </section>
    </main>
    <Footer />
  </div>
  )
}

export default NewsEvents
