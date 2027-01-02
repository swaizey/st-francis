import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../api.js'
import useUpcomingEvents from '../hooks/useUpcomingEvents.js'
import heroImage from '../assets/homehero.png'
import mobileHeroImage from '../assets/homeheromobile.png'
import SiteHeader from '../components/SiteHeader.jsx'
import Footer from '../components/Footer.jsx'
import './NewsEvents.css'
import './AnnouncementsHomeStyle.css'

const Icon = ({ name, size = 20 }) => {
  const paths = {
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    megaphone: <><path d="m3 11 18-5v12L3 13v-2Z" /><path d="m7 14 2 6h4l-2-5M21 10v4" /></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

const AnnouncementsHomeStyle = () => {
  const { events: upcomingEvents, loading: loadingEvents, error: eventsError } = useUpcomingEvents()
  const [announcements, setAnnouncements] = useState([])
  const [loadingAnnouncements, setLoadingAnnouncements] = useState(true)
  const [announcementError, setAnnouncementError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('/api/v1/announcements?limit=100')
      .then((result) => {
        if (!Array.isArray(result.announcements)) throw new Error('The server returned an invalid announcement list.')
        if (active) setAnnouncements(result.announcements)
      })
      .catch((error) => {
        if (active) setAnnouncementError(error.message)
      })
      .finally(() => {
        if (active) setLoadingAnnouncements(false)
      })
    return () => {
      active = false
    }
  }, [])

  const visibleAnnouncements = announcements.slice(0, 4)

  const dateParts = (value) => {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return { month: '—', day: '--', year: '' }
    return {
      month: new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' }).format(date),
      day: new Intl.DateTimeFormat('en', { day: '2-digit', timeZone: 'UTC' }).format(date),
      year: new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: 'UTC' }).format(date),
    }
  }

  return (
    <div className="app-shell news-events-page announcements-home-style">
      <SiteHeader activePage="news" />
      <main>
        <section className="news-events-hero" style={{ '--news-events-hero-image': `url(${heroImage})`, '--news-events-mobile-hero-image': `url(${mobileHeroImage})` }}>
          <div className="news-events-hero-copy">
            <h1>Announcements &amp; Events</h1>
            <span className="news-events-divider" aria-hidden="true">✝</span>
            <p>Stay informed. Be part of our Parish Family.</p>
          </div>
        </section>

        <section className="announcement-board">
          <section className="announcement-board-section" aria-labelledby="latest-news-title">
            <header className="announcement-board-heading">
              <span className="announcement-board-icon"><Icon name="megaphone" size={30} /></span>
              <h2 id="latest-news-title">Announcements</h2>
              <i aria-hidden="true" />
            </header>
            <div className="announcement-board-list">
              {loadingAnnouncements && <p className="announcement-home-empty" role="status">Loading announcements…</p>}
              {!loadingAnnouncements && announcementError && <p className="announcement-home-empty" role="alert">Announcements could not be loaded: {announcementError}</p>}
              {!loadingAnnouncements && !announcementError && visibleAnnouncements.map((item) => {
                const parts = dateParts(item.date)
                return (
                  <article className="announcement-board-card" key={item.id}>
                    <time dateTime={item.date}><Icon name="calendar" size={19} /><strong>{parts.month}</strong><b>{parts.day}</b><small>{parts.year}</small></time>
                    <div>
                      <h3><Link to={`/announcements/${item.id}`}>{item.title}</Link></h3>
                      <p>{item.description}</p>
                    </div>
                    <Link className="announcement-board-read" to={`/announcements/${item.id}`}>Read More <span aria-hidden="true">›</span></Link>
                  </article>
                )
              })}
              {!loadingAnnouncements && !announcementError && visibleAnnouncements.length === 0 && (
                <p className="announcement-home-empty">No published announcements at this time.</p>
              )}
            </div>
          </section>

          <section className="announcement-board-section announcement-upcoming" id="upcoming-events" aria-labelledby="upcoming-events-title">
            <header className="announcement-board-heading">
              <span className="announcement-board-icon gold"><Icon name="calendar" size={28} /></span>
              <h2 id="upcoming-events-title">Upcoming Events</h2>
              <i aria-hidden="true" />
            </header>
            <div className="announcement-board-list">
              {loadingEvents && <p className="announcement-home-empty" role="status">Loading upcoming events…</p>}
              {!loadingEvents && eventsError && <p className="announcement-home-empty" role="alert">Upcoming events could not be loaded: {eventsError}</p>}
              {upcomingEvents.map((event) => {
                const parts = dateParts(`${event.date}T00:00:00Z`)
                return (
                  <article className="announcement-event-card" key={event.id}>
                    <time dateTime={event.date}><span>{parts.month}</span><strong>{parts.day}</strong><small>{parts.year}</small></time>
                    <div>
                      <h3><Link to={`/events/${encodeURIComponent(event.id)}`}>{event.title}</Link></h3>
                      <p><span>◷</span> {event.time || 'Time to be announced'} <i /> <span>●</span> {event.location || 'Parish location'}</p>
                    </div>
                    <Link className="announcement-event-read" to={`/events/${encodeURIComponent(event.id)}`}>Learn More <span aria-hidden="true">›</span></Link>
                  </article>
                )
              })}
              {!loadingEvents && !eventsError && upcomingEvents.length === 0 && <p className="announcement-home-empty">No upcoming events have been scheduled.</p>}
            </div>
          </section>
        </section>
      </main>
      <Footer />
    </div>
  )
}

export default AnnouncementsHomeStyle
