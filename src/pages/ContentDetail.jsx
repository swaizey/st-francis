import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiRequest, apiUrl } from '../api.js'
import SiteHeader from '../components/SiteHeader.jsx'
import Footer from '../components/Footer.jsx'
import { getContentById } from '../parishContent.js'
import './ContentDetail.css'

const pageTypes = {
  society: { collection: 'Societies', path: '/societies' },
  gallery: { collection: 'Gallery', path: '/gallery' },
  announcement: { collection: 'Announcements', path: '/announcements' },
}

const ContentDetail = ({ type }) => {
  const { id } = useParams()
  const pageType = pageTypes[type]
  const [announcementState, setAnnouncementState] = useState({ id: null, item: null, error: '' })
  const [galleryState, setGalleryState] = useState({ id: null, item: null, error: '' })
  const activePage = type === 'gallery' ? 'gallery' : type === 'announcement' ? 'news' : ''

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
    : type === 'gallery'
      ? galleryState.id === id ? galleryState.item : null
      : getContentById(type, id)
  const loading = (type === 'announcement' && announcementState.id !== id)
    || (type === 'gallery' && galleryState.id !== id)
  const error = type === 'announcement' && announcementState.id === id
    ? announcementState.error
    : type === 'gallery' && galleryState.id === id ? galleryState.error : ''

  if (!item) {
    return (
      <div className="app-shell content-detail-shell">
        <SiteHeader activePage={activePage} />
        <main className="content-detail-page">
          <section className="content-detail-message">
            <p className="content-detail-eyebrow">{pageType.collection}</p>
            <h1>{loading ? `Loading ${type === 'gallery' ? 'gallery image' : 'announcement'}…` : error ? `${pageType.collection} item unavailable` : 'We couldn’t find that item'}</h1>
            <p>{loading ? `Please wait while we load the ${type === 'gallery' ? 'image' : 'announcement'}.` : error || 'It may have been removed or the address may be incorrect.'}</p>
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
                <p>{item.meeting}</p>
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
