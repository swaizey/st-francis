import { useState } from 'react'
import altarImage from '../assets/gallery1.png'
import rosaryImage from '../assets/gallery2.png'
import choirImage from '../assets/Festive Choir Singing in Church.png'
import bishopImage from '../assets/gallery1.png'
import './Announcement.css'

const announcements = [
  { id: 1, title: 'Parish Meeting This Sunday', type: 'General', date: 'Dec 14, 2026', audience: 'All Parishioners', status: 'Published', priority: 'Important', description: 'All parishioners are kindly reminded of our general parish meeting this Sunday after the 9:00 AM Mass.', author: 'Rev. Fr. Michael Okafor', image: altarImage },
  { id: 2, title: 'Christmas Carol Service', type: 'Event', date: 'Dec 25, 2026', audience: 'All Parishioners', status: 'Published', priority: 'Event', description: 'Join us for an evening of Christmas carols, prayer, and fellowship with the parish community.', author: 'Parish Office', image: choirImage },
  { id: 3, title: 'Office Closure Notice', type: 'Notice', date: 'Dec 20, 2026', audience: 'All Members', status: 'Draft', priority: 'Notice', description: 'The parish office will close for the Christmas holiday and reopen in the new year.', author: 'Parish Office', image: altarImage },
  { id: 4, title: 'Healing Mass Reminder', type: 'General', date: 'Dec 28, 2026', audience: 'All Parishioners', status: 'Published', priority: 'Important', description: 'All are welcome to join the parish for a special Healing Mass this month.', author: 'Rev. Fr. Michael Okafor', image: rosaryImage },
  { id: 5, title: 'New Year Thanksgiving', type: 'Event', date: 'Jan 01, 2027', audience: 'All Parishioners', status: 'Published', priority: 'Event', description: 'Welcome the new year in prayer and thanksgiving at the parish.', author: 'Parish Office', image: bishopImage },
  { id: 6, title: 'Bible Study Session', type: 'Event', date: 'Jan 10, 2027', audience: 'All Members', status: 'Draft', priority: 'Event', description: 'Come together for scripture, reflection, and discussion at the parish hall.', author: 'Catechism Society', image: altarImage },
]

const events = [
  { id: 1, title: 'Christmas Carol Service', date: 'Dec 25, 2026', month: 'DEC', day: '25', time: '9:00 AM – 12:00 PM', location: 'Main Church', image: choirImage },
  { id: 2, title: 'Healing Mass', date: 'Dec 28, 2026', month: 'DEC', day: '28', time: '7:00 AM – 9:00 AM', location: 'Main Church', image: rosaryImage },
  { id: 3, title: 'New Year Thanksgiving', date: 'Jan 01, 2027', month: 'JAN', day: '01', time: '9:00 AM – 11:00 AM', location: 'Main Church', image: bishopImage },
  { id: 4, title: 'Bible Study Session', date: 'Jan 10, 2027', month: 'JAN', day: '10', time: '6:00 PM – 8:00 PM', location: 'Parish Hall', image: altarImage },
  { id: 5, title: 'Parish Retreat', date: 'Jan 17, 2027', month: 'JAN', day: '17', time: '8:00 AM – 4:00 PM', location: 'Parish Hall', image: altarImage },
  { id: 6, title: 'Youth Day', date: 'Jan 24, 2027', month: 'JAN', day: '24', time: '9:00 AM – 12:00 PM', location: 'Church Grounds', image: choirImage },
]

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
  const [page, setPage] = useState(1)
  const [eventStart, setEventStart] = useState(0)
  const pageSize = 3
  const pageCount = Math.ceil(announcements.length / pageSize)
  const visibleAnnouncements = announcements.slice((page - 1) * pageSize, page * pageSize)
  const visibleEvents = events.slice(eventStart, eventStart + 4)
  const featured = announcements[0]

  const announceNotice = (message) => onNotice(`${message} is not connected yet.`)

  return (
    <section className="announcement-management">
      <div className="announcement-management-title">
        <AnnouncementIcon name="megaphone" size={40} />
        <div>
          <h1>Announcement and Events</h1>
          <p>Keep your parish informed and engaged</p>
        </div>
      </div>

      <section className="announcement-panel panel" aria-label="Announcements">
        <header className="announcement-panel-header">
          <div><AnnouncementIcon name="megaphone" size={21} /><h2>Announcements</h2></div>
          <button type="button" onClick={() => announceNotice('Adding an announcement')}>
            <AnnouncementIcon name="add" size={17} />Add Announcement
          </button>
        </header>
        <article className="featured-announcement">
          <img src={featured.image} alt="" />
          <div className="featured-announcement-copy">
            <span className={`announcement-priority ${featured.priority.toLowerCase()}`}>{featured.priority}</span>
            <h3>{featured.title}</h3>
            <p>{featured.description}</p>
            <div className="featured-announcement-meta">
              <span><AnnouncementIcon name="calendar" size={15} />{featured.date}</span>
              <span><AnnouncementIcon name="user" size={15} />{featured.author}</span>
              <span><AnnouncementIcon name="globe" size={15} />{featured.audience}</span>
            </div>
          </div>
          <span className={`announcement-status ${featured.status.toLowerCase()}`}><i />{featured.status}</span>
          <button className="announcement-more-button" type="button" aria-label="More announcement actions" onClick={() => announceNotice('Announcement actions')}>
            <AnnouncementIcon name="more" size={20} />
          </button>
        </article>
        <div className="announcement-table-scroll">
          <table className="announcement-table">
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Title</th>
                <th scope="col">Type</th>
                <th scope="col">Date</th>
                <th scope="col">Audience</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleAnnouncements.map((announcement, index) => (
                <tr key={announcement.id}>
                  <td>{(page - 1) * pageSize + index + 1}</td>
                  <td className="announcement-table-title">{announcement.title}</td>
                  <td><span className={`announcement-type ${announcement.type.toLowerCase()}`}>{announcement.type}</span></td>
                  <td>{announcement.date}</td>
                  <td>{announcement.audience}</td>
                  <td><span className={`announcement-status ${announcement.status.toLowerCase()}`}><i />{announcement.status}</span></td>
                  <td>
                    <div className="announcement-row-actions">
                      <button type="button" aria-label={`View ${announcement.title}`} onClick={() => announceNotice(`Viewing ${announcement.title}`)}><AnnouncementIcon name="eye" size={16} /></button>
                      <button type="button" aria-label={`Edit ${announcement.title}`} onClick={() => announceNotice(`Editing ${announcement.title}`)}><AnnouncementIcon name="edit" size={16} /></button>
                      <button type="button" aria-label={`Delete ${announcement.title}`} onClick={() => announceNotice(`Deleting ${announcement.title}`)}><AnnouncementIcon name="trash" size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <footer className="announcement-pagination-footer">
          <span>Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, announcements.length)} of {announcements.length} announcements</span>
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
          <button type="button" onClick={() => announceNotice('Adding an event')}>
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
                  <img src={event.image} alt="" />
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
        <footer className="events-pagination-footer">Showing 1–4 of {events.length} events</footer>
      </section>
    </section>
  )
}

export default AnnouncementManagement