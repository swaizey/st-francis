import { useEffect, useMemo, useState } from 'react'
import { getSession } from '../auth.js'
import { loadAdminRecords } from './adminData.js'
import ContentForm from './ContentForm.jsx'
import AnnouncementRequests from './AnnouncementRequests.jsx'
import './Announcement.css'

const iconPaths = {
  megaphone: <><path d="m3 11 18-6v14L3 13v-2Z" /><path d="M7 14v5a2 2 0 0 0 2 2h2l-1-5m10-9v12" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  audience: <><circle cx="8" cy="8" r="3" /><circle cx="16" cy="8" r="3" /><path d="M2 20v-1a6 6 0 0 1 12 0v1m-2-1a6 6 0 0 1 10 0v1" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a15 15 0 0 1 0 18m0-18a15 15 0 0 0 0 18" /></>,
  add: <path d="M12 5v14m-7-7h14" />,
  more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  arrow: <><path d="M5 12h14m-6-6 6 6-6 6" /></>,
  back: <><path d="M19 12H5m6 6-6-6 6-6" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  edit: <><path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" /></>,
  trash: <><path d="M3 6h18m-2 0-.9 14H5.9L5 6m4 0V4h6v2m-5 4v6m4-6v6" /></>,
}

function AnnouncementIcon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {iconPaths[name]}
    </svg>
  )
}

function AnnouncementManagement({ onNotice }) {
  const session = getSession()
  const [announcementRecords, setAnnouncementRecords] = useState([])
  const [activityRecords, setActivityRecords] = useState([])
  const [audienceRecords, setAudienceRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [eventStart, setEventStart] = useState(0)
  const [formType, setFormType] = useState('')
  const pageSize = 3
  useEffect(() => {
    let active = true
    Promise.all([
      loadAdminRecords('announcements', session.token),
      loadAdminRecords('activities', session.token),
      loadAdminRecords('audiences', session.token),
    ])
      .then(([announcementItems, activityItems, audienceItems]) => {
        if (active) {
          setAnnouncementRecords(announcementItems)
          setActivityRecords(activityItems)
          setAudienceRecords(audienceItems)
        }
      })
      .catch((error) => {
        if (active) onNotice(error.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [onNotice, session.token])

  const announcements = useMemo(() => announcementRecords.map(({ id, data, createdAt }) => ({
    id,
    title: data.title || 'Untitled announcement',
    type: data.type || data.category || 'General',
    date: data.date || (createdAt ? new Date(createdAt).toLocaleDateString() : 'Date not set'),
    audience: data.audience || 'Audience not set',
    status: data.status || 'Draft',
    priority: data.priority || 'General',
    description: data.description || '',
    author: data.author || '',
  })), [announcementRecords])
  const savedAudiences = useMemo(() => audienceRecords
    .map(({ data }) => typeof data.name === 'string' ? data.name.trim() : '')
    .filter(Boolean), [audienceRecords])
  const audiences = useMemo(() => [...new Map([
    ...savedAudiences,
    ...announcementRecords
      .map(({ data }) => typeof data.audience === 'string' ? data.audience.trim() : '')
      .filter((audience) => audience && audience !== 'Other'),
  ].map((audience) => [audience.toLowerCase(), audience])).values()], [announcementRecords, savedAudiences])
  const events = useMemo(() => activityRecords
    .map(({ id, data }) => {
      const eventDate = new Date(data.date || data.eventDate || '')
      const validDate = !Number.isNaN(eventDate.getTime())
      return {
        id,
        title: data.title || data.name || 'Untitled activity',
        date: validDate ? eventDate.toLocaleDateString() : '',
        eventDate,
        month: validDate ? eventDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase() : '',
        day: validDate ? eventDate.toLocaleDateString('en-US', { day: '2-digit' }) : '',
        time: data.time || 'Time not provided',
        location: data.location || data.venue || 'Location not provided',
      }
    })
    .filter((event) => event.eventDate >= new Date(new Date().toDateString()))
    .sort((a, b) => a.eventDate - b.eventDate), [activityRecords])
  const pageCount = Math.max(1, Math.ceil(announcements.length / pageSize))
  const visibleAnnouncements = announcements.slice((page - 1) * pageSize, page * pageSize)
  const visibleEvents = events.slice(eventStart, eventStart + 4)
  const featured = announcements[0]

  const announceNotice = (message) => onNotice(`${message} is not connected yet.`)
  const handleRecordCreated = (record) => {
    if (record.resource === 'announcements') {
      setAnnouncementRecords((current) => [record, ...current])
      setPage(1)
      onNotice('Announcement added successfully.')
      return
    }
    setActivityRecords((current) => [record, ...current])
    setEventStart(0)
    onNotice('Event added successfully.')
  }
  const handleAudienceCreated = (record) => {
    setAudienceRecords((current) => [record, ...current])
  }

  return (
    <section className="announcement-management">
      <div className="announcement-management-title">
        <AnnouncementIcon name="megaphone" size={40} />
        <div>
          <h1>Announcement and Events</h1>
          <p>Keep your parish informed and engaged</p>
        </div>
      </div>

      <AnnouncementRequests onNotice={onNotice} />

      <section className="announcement-panel panel" aria-label="Announcements">
        <header className="announcement-panel-header">
          <div><AnnouncementIcon name="megaphone" size={21} /><h2>Announcements</h2></div>
          <button type="button" onClick={() => setFormType('announcement')}>
            <AnnouncementIcon name="add" size={17} />Add Announcement
          </button>
        </header>
        {featured ? (
          <article className="featured-announcement">
            <div className="featured-announcement-placeholder"><AnnouncementIcon name="megaphone" size={34} /></div>
            <div className="featured-announcement-copy">
              <span className={`announcement-priority ${featured.priority.toLowerCase()}`}>{featured.priority}</span>
              <h3>{featured.title}</h3>
              <p>{featured.description}</p>
              <div className="featured-announcement-meta">
                <span><AnnouncementIcon name="calendar" size={15} />{featured.date}</span>
                {featured.author && <span><AnnouncementIcon name="user" size={15} />{featured.author}</span>}
                <span><AnnouncementIcon name="globe" size={15} />{featured.audience}</span>
              </div>
            </div>
            <span className={`announcement-status ${featured.status.toLowerCase()}`}><i />{featured.status}</span>
            <button className="announcement-more-button" type="button" aria-label="More announcement actions" onClick={() => announceNotice('Announcement actions')}>
              <AnnouncementIcon name="more" size={20} />
            </button>
          </article>
        ) : (
          <p className="announcement-empty">{loading ? 'Loading announcements…' : 'No announcements have been added.'}</p>
        )}
        <div className="announcement-card-grid">
          {visibleAnnouncements.map((announcement, index) => (
            <article className="announcement-card" key={announcement.id}>
              <header className="announcement-card-header">
                <span className={`announcement-type ${announcement.type.toLowerCase()}`}>{announcement.type}</span>
                <span className={`announcement-status ${announcement.status.toLowerCase()}`}><i />{announcement.status}</span>
              </header>
              <span className="announcement-card-number">Announcement {(page - 1) * pageSize + index + 1}</span>
              <h3>{announcement.title}</h3>
              <p className="announcement-card-description">{announcement.description || 'No description provided.'}</p>
              <dl className="announcement-card-meta">
                <div><dt>Date</dt><dd>{announcement.date}</dd></div>
                <div><dt>Audience</dt><dd>{announcement.audience}</dd></div>
                <div><dt>Priority</dt><dd>{announcement.priority}</dd></div>
                {announcement.author && <div><dt>Author</dt><dd>{announcement.author}</dd></div>}
              </dl>
              <div className="announcement-card-actions">
                <button type="button" aria-label={`View ${announcement.title}`} onClick={() => announceNotice(`Viewing ${announcement.title}`)}><AnnouncementIcon name="eye" size={16} /></button>
                <button type="button" aria-label={`Edit ${announcement.title}`} onClick={() => announceNotice(`Editing ${announcement.title}`)}><AnnouncementIcon name="edit" size={16} /></button>
                <button type="button" aria-label={`Delete ${announcement.title}`} onClick={() => announceNotice(`Deleting ${announcement.title}`)}><AnnouncementIcon name="trash" size={16} /></button>
              </div>
            </article>
          ))}
          {loading && announcements.length === 0 && <p className="announcement-empty">Loading announcements…</p>}
          {!loading && announcements.length === 0 && <p className="announcement-empty">No announcements have been added.</p>}
        </div>
        <footer className="announcement-pagination-footer">
          <span>Showing {announcements.length ? `${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, announcements.length)}` : '0'} of {announcements.length} announcements</span>
          <nav className="announcement-pagination" aria-label="Announcement pages">
            <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => setPage((current) => current - 1)}>«</button>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
              <button
                type="button"
                key={pageNumber}
                className={page === pageNumber ? 'current' : ''}
                aria-current={page === pageNumber ? 'page' : undefined}
                onClick={() => setPage(pageNumber)}
              >
                {pageNumber}
              </button>
            ))}
            <button type="button" aria-label="Next page" disabled={page === pageCount} onClick={() => setPage((current) => current + 1)}>»</button>
          </nav>
        </footer>
      </section>

      <section className="events-panel panel" aria-label="Parish events">
        <header className="announcement-panel-header">
          <div><AnnouncementIcon name="calendar" size={21} /><h2>Events</h2></div>
          <button type="button" onClick={() => setFormType('event')}>
            <AnnouncementIcon name="add" size={17} />Add Event
          </button>
        </header>
        <div className="announcement-events-content">
          <button
            className="announcement-carousel-arrow previous"
            type="button"
            aria-label="Previous events"
            disabled={eventStart === 0}
            onClick={() => setEventStart((current) => Math.max(0, current - 1))}
          >
            <AnnouncementIcon name="back" size={19} />
          </button>
          <div className="announcement-event-list">
            {visibleEvents.map((event) => (
              <article className="announcement-event-card" key={event.id}>
                <div className="announcement-event-image">
                  <span className="announcement-event-placeholder"><AnnouncementIcon name="calendar" size={30} /></span>
                  <time><span>{event.month}</span><strong>{event.day}</strong></time>
                </div>
                <div className="announcement-event-copy">
                  <h3>{event.title}</h3>
                  <p><AnnouncementIcon name="calendar" size={14} />{event.time}</p>
                  <p><span className="announcement-map-marker" aria-hidden="true">●</span>{event.location}</p>
                  <button type="button" onClick={() => announceNotice(`Event details for ${event.title}`)}>
                    View Details <AnnouncementIcon name="arrow" size={15} />
                  </button>
                </div>
              </article>
            ))}
            {!loading && events.length === 0 && <p className="announcement-empty">No upcoming activities have been added.</p>}
          </div>
          <button
            className="announcement-carousel-arrow next"
            type="button"
            aria-label="Next events"
            disabled={eventStart + 4 >= events.length}
            onClick={() => setEventStart((current) => Math.min(events.length - 4, current + 1))}
          >
            <AnnouncementIcon name="arrow" size={19} />
          </button>
        </div>
        <footer className="events-pagination-footer">Showing {events.length ? `${eventStart + 1}–${Math.min(eventStart + 4, events.length)}` : '0'} of {events.length} events</footer>
      </section>
      {formType && (
        <ContentForm
          type={formType}
          audiences={audiences}
          savedAudiences={savedAudiences}
          onClose={() => setFormType('')}
          onCreated={handleRecordCreated}
          onAudienceCreated={handleAudienceCreated}
        />
      )}
    </section>
  )
}

export default AnnouncementManagement