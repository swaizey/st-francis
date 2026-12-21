import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../api.js'
import useTurnstile from '../hooks/useTurnstile.js'
import useUpcomingEvents from '../hooks/useUpcomingEvents.js'
import heroImage from '../assets/homehero.png'
import mobileHeroImage from '../assets/homeheromobile.png'
import eventImage from '../assets/gallery1.png'
import SiteHeader from '../components/SiteHeader.jsx'
import Footer from '../components/Footer.jsx'
import './NewsEvents.css'
import './AnnouncementsHomeStyle.css'

const categories = ['All', 'Parish Notices', 'Events', 'Society News']

const announcementCategory = (type) => {
  const normalizedType = type.trim().toLowerCase()
  if (normalizedType === 'event' || normalizedType === 'events') return 'Events'
  if (normalizedType === 'society news') return 'Society News'
  return 'Parish Notices'
}

const formatDate = (value) => {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Date not set'
    : new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(date)
}

const Icon = ({ name, size = 20 }) => {
  const paths = {
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m4 18 5-5 4 4 3-3 4 4" /></>,
    send: <><path d="M22 2 11 13" /><path d="m22 2-7 20-4-9-9-4Z" /></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

const AnnouncementsHomeStyle = () => {
  const { events: upcomingEvents, loading: loadingEvents, error: eventsError } = useUpcomingEvents()
  const [activeCategory, setActiveCategory] = useState('All')
  const [announcements, setAnnouncements] = useState([])
  const [loadingAnnouncements, setLoadingAnnouncements] = useState(true)
  const [announcementError, setAnnouncementError] = useState('')
  const [submittingAnnouncement, setSubmittingAnnouncement] = useState(false)
  const [submissionMessage, setSubmissionMessage] = useState('')
  const [submissionError, setSubmissionError] = useState('')
  const {
    containerRef: turnstileContainerRef,
    error: turnstileError,
    takeToken: takeTurnstileToken,
    reset: resetTurnstile,
  } = useTurnstile('announcement')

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

  const visibleAnnouncements = announcements.filter((item) => (
    activeCategory === 'All' || announcementCategory(item.type || 'General') === activeCategory
  ))

  const submitAnnouncement = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    setSubmittingAnnouncement(true)
    setSubmissionMessage('')
    setSubmissionError('')
    const formData = new FormData(event.currentTarget)
    const value = (name) => String(formData.get(name) || '').trim()
    try {
      const turnstileToken = takeTurnstileToken()
      if (!turnstileToken) throw new Error('Complete the security check before submitting your announcement.')
      await apiRequest('/api/v1/announcement-submissions', {
        method: 'POST',
        body: {
          title: value('title'),
          type: value('type'),
          date: value('date'),
          description: value('description'),
          phone: value('phone'),
          username: value('username'),
          password: String(formData.get('password') || ''),
          'cf-turnstile-response': turnstileToken,
        },
      })
      form.reset()
      setSubmissionMessage('Your announcement was sent to the parish administrators for approval.')
    } catch (error) {
      setSubmissionError(error.message)
    } finally {
      resetTurnstile()
      setSubmittingAnnouncement(false)
    }
  }

  return (
    <div className="app-shell news-events-page announcements-home-style">
      <SiteHeader activePage="news" />
      <main>
        <section className="news-events-hero" style={{ '--news-events-hero-image': `url(${heroImage})`, '--news-events-mobile-hero-image': `url(${mobileHeroImage})` }}>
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
            </header>
            <div className="announcement-home-filters" role="group" aria-label="Filter announcements">
              {categories.map((category) => <button key={category} type="button" className={activeCategory === category ? 'selected' : ''} onClick={() => setActiveCategory(category)}>{category}</button>)}
            </div>
            <div className="news-card-list">
              {loadingAnnouncements && <p className="announcement-home-empty" role="status">Loading announcements…</p>}
              {!loadingAnnouncements && announcementError && <p className="announcement-home-empty" role="alert">Announcements could not be loaded: {announcementError}</p>}
              {!loadingAnnouncements && !announcementError && visibleAnnouncements.map((item) => (
                <article className="announcement-home-card" key={item.id}>
                  <div className="announcement-home-card-badges">
                    <span className="announcement-home-type">{item.type || 'General'}</span>
                    <span className={`announcement-home-priority ${(item.priority || 'General').toLowerCase()}`}>
                      {item.priority || 'General'} priority
                    </span>
                  </div>
                  <Link className="announcement-home-card-title" to={`/announcements/${item.id}`}><h3>{item.title}</h3></Link>
                  <p className="announcement-home-card-description">{item.description}</p>
                  <div className="announcement-home-card-meta">
                    <time dateTime={item.date}>{formatDate(item.date)}</time>
                    <span>Audience: {item.audience || 'All Parishioners'}</span>
                    <span>By {item.author || 'Parish Office'}</span>
                  </div>
                </article>
              ))}
              {!loadingAnnouncements && !announcementError && visibleAnnouncements.length === 0 && (
                <p className="announcement-home-empty">No published announcements in this category yet.</p>
              )}
            </div>
          </section>

          <section className="upcoming-news-events" id="upcoming-events" aria-labelledby="upcoming-events-title">
            <header className="news-section-heading"><h2 id="upcoming-events-title">Upcoming Events</h2><Link to="/news-events#upcoming-events">View Calendar <span aria-hidden="true">→</span></Link></header>
            <div className="news-event-list">
              {loadingEvents && <p className="announcement-home-empty" role="status">Loading upcoming events…</p>}
              {!loadingEvents && eventsError && <p className="announcement-home-empty" role="alert">Upcoming events could not be loaded: {eventsError}</p>}
              {upcomingEvents.map((event) => (
                <Link to={`/events/${encodeURIComponent(event.id)}`} className="news-event-card" key={event.id}>
                  <time dateTime={event.date}><span>{new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' }).format(new Date(`${event.date}T00:00:00Z`)).toUpperCase()}</span><strong>{new Intl.DateTimeFormat('en', { day: '2-digit', timeZone: 'UTC' }).format(new Date(`${event.date}T00:00:00Z`))}</strong></time>
                  <span className="news-event-copy"><strong>{event.title}</strong><small>{[event.time, event.location].filter(Boolean).join(' · ') || 'Time to be announced'}</small></span>
                  <span className="news-event-calendar" aria-hidden="true"><Icon name="calendar" size={19} /></span>
                </Link>
              ))}
              {!loadingEvents && !eventsError && upcomingEvents.length === 0 && <p className="announcement-home-empty">No upcoming events have been scheduled.</p>}
            </div>
          </section>
        </section>

        <section className="announcement-home-submit" aria-labelledby="announcement-submission-title">
          <div className="announcement-home-submit-heading">
            <h2 id="announcement-submission-title">Submit an Announcement</h2>
            <p>Sign in with your parish posting credentials. An administrator will review your announcement before it is published.</p>
          </div>
          <form onSubmit={submitAnnouncement}>
            <label>
              <span>Announcement title</span>
              <input name="title" type="text" maxLength="160" autoComplete="off" required />
            </label>
            <label>
              <span>Category</span>
              <select name="type" defaultValue="Parish Notices" required>
                <option>Parish Notices</option>
                <option>Events</option>
                <option>Society News</option>
              </select>
            </label>
            <label>
              <span>Announcement date</span>
              <input name="date" type="date" required />
            </label>
            <label className="announcement-home-description">
              <span>Description</span>
              <textarea name="description" rows="4" maxLength="2000" required />
            </label>
            <label>
              <span>Registered parishioner phone number</span>
              <input name="phone" type="tel" maxLength="24" autoComplete="tel" required />
            </label>
            <label>
              <span>Posting username</span>
              <input name="username" type="text" minLength="3" maxLength="64" pattern="[A-Za-z0-9._-]{3,64}" autoComplete="username" required />
            </label>
            <label>
              <span>Posting password</span>
              <input name="password" type="password" minLength="8" maxLength="256" autoComplete="current-password" required />
            </label>
            <div ref={turnstileContainerRef} />
            {turnstileError && <p role="alert">{turnstileError}</p>}
            {submissionError && <p className="announcement-home-form-error" role="alert">{submissionError}</p>}
            {submissionMessage && <p className="announcement-home-form-message" role="status">{submissionMessage}</p>}
            <button type="submit" disabled={submittingAnnouncement}>
              <Icon name="send" size={17} />{submittingAnnouncement ? 'Sending…' : 'Send for approval'}
            </button>
          </form>
        </section>

        <section className="news-events-quote" style={{ '--news-quote-image': `url(${eventImage})` }}>
          <p>“The Lord has done great things for us;<br />we are filled with joy.”</p>
          <Link to="/news-events#upcoming-events">View More Events <span aria-hidden="true">→</span></Link>
        </section>

      </main>
      <Footer />
    </div>
  )
}

export default AnnouncementsHomeStyle
