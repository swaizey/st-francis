import { useState } from 'react'
import { Link } from 'react-router-dom'
import { announcements } from '../parishContent.js'
import heroImage from '../assets/homehero.png'
import mobileHeroImage from '../assets/homeheromobile.png'
import eventImage from '../assets/gallery1.png'
import SiteHeader from '../components/SiteHeader.jsx'
import Footer from '../components/Footer.jsx'
import './NewsEvents.css'
import './AnnouncementsHomeStyle.css'

const categories = ['All', 'Parish Notices', 'Events', 'Society News']
const upcomingEvents = [
  { month: 'DEC', day: '25', title: 'Christmas Celebration', time: '9:00 AM – 12:00 PM' },
  { month: 'DEC', day: '31', title: 'Watch Night Service', time: '10:00 PM – 12:00 AM' },
  { month: 'JAN', day: '01', title: 'Solemnity of Mary, Mother of God', time: 'Mass at 9:00 AM' },
  { month: 'JAN', day: '06', title: 'Epiphany of the Lord', time: 'Mass at 9:00 AM' },
]

const dateParts = (dateTime) => {
  const [, month, day] = dateTime.split('-')
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
  return { month: months[Number(month) - 1], day }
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
  const [activeCategory, setActiveCategory] = useState('All')
  const [fileName, setFileName] = useState('')
  const [formMessage, setFormMessage] = useState('')
  const visibleAnnouncements = announcements.filter((item) => activeCategory === 'All' || item.category === activeCategory)
  const handleSubmit = (event) => {
    event.preventDefault()
    setFormMessage('Online submissions are not connected yet. Please contact the Parish Office to share an announcement.')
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
              <Link to="#announcement-form">Share News <span aria-hidden="true">→</span></Link>
            </header>
            <div className="announcement-home-filters" role="group" aria-label="Filter announcements">
              {categories.map((category) => <button key={category} type="button" className={activeCategory === category ? 'selected' : ''} onClick={() => setActiveCategory(category)}>{category}</button>)}
            </div>
            <div className="news-card-list">
              {visibleAnnouncements.map((item) => {
                const { month, day } = dateParts(item.dateTime)
                return (
                  <article className="news-card" key={item.id}>
                    <Link className="news-card-image" to={`/announcements/${item.id}`}>
                      <img src={item.image} alt="" />
                      <time dateTime={item.dateTime}><span>{month}</span><strong>{day}</strong></time>
                    </Link>
                    <div className="news-card-copy">
                      <Link to={`/announcements/${item.id}`}><h3>{item.title}</h3></Link>
                      <p>{item.description}</p>
                      <div className="news-card-meta"><time dateTime={item.dateTime}>{item.date}</time><span>0 Comments</span></div>
                    </div>
                    <Link className="news-card-arrow" to={`/announcements/${item.id}`} aria-label={`Read ${item.title}`}>›</Link>
                  </article>
                )
              })}
              {visibleAnnouncements.length === 0 && <p className="announcement-home-empty">No announcements in this category yet.</p>}
            </div>
          </section>

          <section className="upcoming-news-events" id="upcoming-events" aria-labelledby="upcoming-events-title">
            <header className="news-section-heading"><h2 id="upcoming-events-title">Upcoming Events</h2><Link to="/news-events">View Calendar <span aria-hidden="true">→</span></Link></header>
            <div className="news-event-list">
              {upcomingEvents.map((event) => (
                <Link to="/news-events" className="news-event-card" key={event.title}>
                  <time><span>{event.month}</span><strong>{event.day}</strong></time>
                  <span className="news-event-copy"><strong>{event.title}</strong><small>{event.time}</small></span>
                  <span className="news-event-calendar" aria-hidden="true"><Icon name="calendar" size={19} /></span>
                </Link>
              ))}
            </div>
          </section>
        </section>

        <section className="news-events-quote" style={{ '--news-quote-image': `url(${eventImage})` }}>
          <p>“The Lord has done great things for us;<br />we are filled with joy.”</p>
          <Link to="/news-events">View More Events <span aria-hidden="true">→</span></Link>
        </section>

        <section className="announcement-home-submit" id="announcement-form" aria-labelledby="announcement-home-submit-title">
          <div className="announcement-home-submit-heading"><h2 id="announcement-home-submit-title">Share a Parish Announcement</h2><p>Send a notice or event for the Parish Office to review.</p></div>
          <form onSubmit={handleSubmit}>
            <label>Announcement title<input name="title" required placeholder="Title" /></label>
            <label>Category<select name="category" defaultValue="" required><option value="" disabled>Select a category</option>{categories.slice(1).map((category) => <option key={category}>{category}</option>)}</select></label>
            <label className="announcement-home-description">Details<textarea name="description" rows="4" required placeholder="Write your announcement here..." /></label>
            <label className="announcement-home-upload"><Icon name="image" /><span>{fileName || 'Optional image (JPG or PNG)'}</span><input name="image" type="file" accept="image/png,image/jpeg" onChange={(event) => setFileName(event.target.files?.[0]?.name || '')} /></label>
            <button type="submit"><Icon name="send" />Submit Announcement</button>
            {formMessage && <p role="status">{formMessage}</p>}
          </form>
        </section>
      </main>
      <Footer />
    </div>
  )
}

export default AnnouncementsHomeStyle
