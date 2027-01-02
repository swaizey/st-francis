import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiRequest, apiUrl } from '../api.js'
import SiteHeader from '../components/SiteHeader.jsx'
import Footer from '../components/Footer.jsx'
import { getContentById } from '../parishContent.js'
import heroImage from '../assets/homehero.png'
import mobileHeroImage from '../assets/homeheromobile.png'
import detailImage from '../assets/gallery1.png'
import './ContentDetail.css'

const pageTypes = {
  society: { collection: 'Societies', path: '/societies' },
  gallery: { collection: 'Gallery', path: '/gallery' },
  announcement: { collection: 'Announcements', path: '/announcements' },
  event: { collection: 'Events', path: '/news-events' },
}

const ContentDetail = ({ type }) => {
  const { id } = useParams()
  const pageType = pageTypes[type]
  const [announcementState, setAnnouncementState] = useState({ id: null, item: null, error: '' })
  const [societyState, setSocietyState] = useState({ id: null, item: null, error: '' })
  const [eventState, setEventState] = useState({ id: null, item: null, error: '' })
  const [galleryState, setGalleryState] = useState({ id: null, item: null, error: '' })
  const [announcementList, setAnnouncementList] = useState([])
  const activePage = type === 'gallery' ? 'gallery' : ['announcement', 'event'].includes(type) ? 'news' : ''

  useEffect(() => {
    if (type !== 'announcement') return
    let active = true
    apiRequest('/api/v1/announcements?limit=100')
      .then((result) => {
        if (active && Array.isArray(result.announcements)) setAnnouncementList(result.announcements)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [type])

  useEffect(() => {
    let active = true
    if (type !== 'announcement') return () => {
      active = false
    }

    apiRequest(`/api/v1/announcements/${encodeURIComponent(id)}`)
      .then((result) => {
        if (!result.announcement) throw new Error('The server returned an invalid announcement.')
        if (active) setAnnouncementState({ id, item: result.announcement, error: '' })
      })
      .catch((loadError) => {
        if (active) setAnnouncementState({ id, item: null, error: loadError.message })
      })

    return () => {
      active = false
    }
  }, [type, id])

  useEffect(() => {
    let active = true
    if (type !== 'society') return () => {
      active = false
    }

    apiRequest(`/api/v1/societies/${encodeURIComponent(id)}`)
      .then((result) => {
        if (!result.society) throw new Error('The server returned an invalid society.')
        if (active) setSocietyState({ id, item: result.society, error: '' })
      })
      .catch((loadError) => {
        if (active) setSocietyState({ id, item: null, error: loadError.message })
      })

    return () => {
      active = false
    }
  }, [type, id])

  useEffect(() => {
    let active = true
    if (type !== 'event') return () => {
      active = false
    }

    apiRequest(`/api/v1/events/${encodeURIComponent(id)}`)
      .then((result) => {
        if (!result.event) throw new Error('The server returned an invalid event.')
        if (active) setEventState({ id, item: result.event, error: '' })
      })
      .catch((loadError) => {
        if (active) setEventState({ id, item: null, error: loadError.message })
      })

    return () => {
      active = false
    }
  }, [type, id])

  useEffect(() => {
    let active = true
    if (type !== 'gallery') return () => {
      active = false
    }

    apiRequest(`/api/v1/gallery/${encodeURIComponent(id)}`)
      .then((result) => {
        if (!result.media) throw new Error('The server returned an invalid gallery response.')
        if (active) setGalleryState({ id, item: result.media, error: '' })
      })
      .catch((loadError) => {
        if (active) setGalleryState({ id, item: null, error: loadError.message })
      })

    return () => {
      active = false
    }
  }, [type, id])

  const item = type === 'announcement'
    ? announcementState.id === id ? announcementState.item : null
    : type === 'society'
      ? societyState.id === id ? societyState.item : null
    : type === 'event'
      ? eventState.id === id ? eventState.item : null
    : type === 'gallery'
      ? galleryState.id === id ? galleryState.item : null
      : getContentById(type, id)
  const loading = (type === 'announcement' && announcementState.id !== id)
    || (type === 'society' && societyState.id !== id)
    || (type === 'event' && eventState.id !== id)
    || (type === 'gallery' && galleryState.id !== id)
  const error = type === 'announcement' && announcementState.id === id
    ? announcementState.error
    : type === 'society' && societyState.id === id
      ? societyState.error
      : type === 'event' && eventState.id === id
        ? eventState.error
      : type === 'gallery' && galleryState.id === id ? galleryState.error : ''
  const itemLabel = type === 'gallery'
    ? 'gallery image'
    : type === 'event'
      ? 'event'
      : type === 'society' ? 'society' : 'announcement'

  if (!item) {
    return (
      <div className="app-shell content-detail-shell">
        <SiteHeader activePage={activePage} />
        <main className="content-detail-page">
          <section className="content-detail-message">
            <p className="content-detail-eyebrow">{pageType.collection}</p>
            <h1>{loading ? `Loading ${itemLabel}…` : error ? `${pageType.collection} item unavailable` : 'We couldn’t find that item'}</h1>
            <p>{loading ? `Please wait while we load the ${itemLabel}.` : error || 'It may have been removed or the address may be incorrect.'}</p>
            <Link to={pageType.path}>Back to {pageType.collection}</Link>
          </section>
        </main>
        <Footer />
      </div>
    )
  }

  const title = item.name || item.title
  const dateValue = item.eventDate || item.date || item.dateTime
  const parsedDate = dateValue ? new Date(dateValue) : null
  const dateLabel = parsedDate && !Number.isNaN(parsedDate.getTime())
    ? new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' }).format(parsedDate)
    : null
  const image = item.imageUrl ? apiUrl(item.imageUrl) : item.image

  if (type === 'announcement') {
    const otherAnnouncements = announcementList.filter((entry) => entry.id !== id).slice(0, 2)
    const dateParts = parsedDate && !Number.isNaN(parsedDate.getTime())
      ? {
          month: new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' }).format(parsedDate),
          day: new Intl.DateTimeFormat('en', { day: '2-digit', timeZone: 'UTC' }).format(parsedDate),
          year: new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: 'UTC' }).format(parsedDate),
        }
      : { month: 'Jan', day: '--', year: '' }

    return (
      <div className="app-shell content-detail-shell announcement-detail-shell">
        <SiteHeader activePage="news" />
        <main>
          <section
            className="announcement-detail-hero"
            style={{ '--announcement-detail-hero': `url(${heroImage})`, '--announcement-detail-mobile-hero': `url(${mobileHeroImage})` }}
          >
            <div>
              <h1>Learn More</h1>
              <span aria-hidden="true" />
              <p>Get the full details about our announcement<br />or upcoming event.</p>
            </div>
          </section>

          <section className="announcement-detail-page">
            <article className="announcement-detail-card">
              <div className="announcement-detail-copy">
                <span className="announcement-detail-type">{item.type || item.category || 'Announcement'}</span>
                <h2>{title}</h2>
                <div className="announcement-detail-meta">
                  <time dateTime={dateValue}>
                    <span aria-hidden="true">▦</span>
                    {`${dateParts.month} ${dateParts.day}, ${dateParts.year}`}
                  </time>
                  <span><b aria-hidden="true">♟</b> {item.audience || 'All Parishioners'}</span>
                </div>
                <p>{item.description}</p>
                {item.tagline && <p>{item.tagline}</p>}
                {item.priority && item.priority !== 'General' && <p><strong>Priority:</strong> {item.priority}</p>}
              </div>
              <div className="announcement-detail-image">
                <img src={image || detailImage} alt={title} />
              </div>
            </article>

            <section className="announcement-info-band" aria-label="More information">
              <span className="announcement-info-icon" aria-hidden="true">i</span>
              <div>
                <h2>For More Information</h2>
                <p>Please contact the Parish Office or visit the church notice board.</p>
              </div>
              <Link to="/contact">☎ Contact Us</Link>
            </section>

            <section className="announcement-other-section" aria-labelledby="other-announcements-title">
              <h2 id="other-announcements-title">Other Announcements</h2>
              <div className="announcement-other-grid">
                {otherAnnouncements.map((entry) => {
                  const entryDate = entry.date ? new Date(entry.date) : null
                  const entryLabel = entryDate && !Number.isNaN(entryDate.getTime())
                    ? new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(entryDate)
                    : 'Date not set'
                  return (
                    <article className="announcement-other-card" key={entry.id}>
                      <div>
                        <img src={entry.imageUrl ? apiUrl(entry.imageUrl) : detailImage} alt="" />
                      </div>
                      <div>
                        <h3><span aria-hidden="true">▦</span> {entry.title}</h3>
                        <time dateTime={entry.date}>{entryLabel}</time>
                        <p>{entry.description}</p>
                        <Link to={`/announcements/${entry.id}`}>Read More <span aria-hidden="true">›</span></Link>
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>
          </section>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="app-shell content-detail-shell">
      <SiteHeader activePage={activePage} />
      <main className="content-detail-page">
        <article className="content-detail-card">
          {image && <div className="content-detail-image"><img src={image} alt={title} /></div>}
          <div className="content-detail-content">
            <div className="content-detail-meta">
              <span>{item.type || item.category}</span>
              {dateLabel && <time dateTime={dateValue}>{dateLabel}</time>}
            </div>
            <h1>{title}</h1>
            {item.tagline && <p className="content-detail-tagline">{item.tagline}</p>}
            <p className="content-detail-description">{item.description}</p>
            {type === 'society' && (
              <section className="content-detail-extra">
                <h2>Meetings and activities</h2>
                {item.meeting && <p>{item.meeting}</p>}
                <p>For more information, contact the Parish Office or speak with a society coordinator after Mass.</p>
              </section>
            )}
            {type === 'announcement' && (
              <section className="content-detail-extra">
                <h2>Announcement details</h2>
                <p><strong>Priority:</strong> {item.priority || 'General'}</p>
                <p><strong>Audience:</strong> {item.audience || 'All Parishioners'}</p>
                <p><strong>Posted by:</strong> {item.author || 'Parish Office'}</p>
              </section>
            )}
            {type === 'event' && (
              <section className="content-detail-extra">
                <h2>Event details</h2>
                {item.time && <p><strong>Time:</strong> {item.time}</p>}
                {item.location && <p><strong>Location:</strong> {item.location}</p>}
              </section>
            )}
            {type === 'gallery' && (
              <section className="content-detail-extra">
                <h2>Parish life</h2>
                <p>A moment shared by our parish community.</p>
              </section>
            )}
            <Link className="content-detail-return" to={pageType.path}>Browse all {pageType.collection.toLowerCase()}</Link>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  )
}

export default ContentDetail
