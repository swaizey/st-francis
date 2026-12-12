import { useState } from 'react'
import { Link } from 'react-router-dom'
import Nav from '../components/Nav.jsx'
import ParishLogo from '../components/ParishLogo.jsx'
import { announcements } from '../parishContent.js'
import './Announcement.css'

const categories = ['All', 'Parish Notices', 'Events', 'Society News']

const AnnouncementIcon = ({ name, size = 22 }) => {
  const paths = {
    back: <path d="m15 18-6-6 6-6" />,
    megaphone: <><path d="m3 11 18-5v12L3 13v-2Z" /><path d="m7 14 2 6h4l-2-5M21 10v4" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18M8 14h2m4 0h2m-8 3h2m4 0h2" /></>,
    people: <><circle cx="9" cy="8" r="3" /><circle cx="17" cy="9" r="2.5" /><path d="M3 20v-1a6 6 0 0 1 12 0v1ZM16 14a5 5 0 0 1 5 5v1h-4" /></>,
    tag: <><path d="M20 13 13 20 3 10V4h6Z" /><circle cx="7" cy="8" r="1" /></>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    article: <><path d="M5 3h11l4 4v14H5z" /><path d="M15 3v5h5M8 12h8m-8 4h8" /></>,
    image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m4 18 5-5 4 4 3-3 4 4" /></>,
    send: <><path d="M22 2 11 13" /><path d="m22 2-7 20-4-9-9-4Z" /></>,
    arrow: <><path d="M5 12h14m-6-6 6 6-6 6" /></>,
  }

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  )
}

const Announcement = () => {
  const [activeCategory, setActiveCategory] = useState('All')
  const [fileName, setFileName] = useState('')
  const [formMessage, setFormMessage] = useState('')
  const visibleAnnouncements = announcements.filter((announcement) => (
    activeCategory === 'All' || announcement.category === activeCategory
  ))

  const handleSubmit = (event) => {
    event.preventDefault()
    setFormMessage('Online submissions are not connected yet. Please contact the Parish Office to share an announcement.')
  }

  return (
    <>
      <main className="announcements-page">
        <section className="announcements-hero">
          <header className="announcements-header">
            <Link className="announcement-back" to="/" aria-label="Back to home">
              <AnnouncementIcon name="back" size={29} />
            </Link>
            <div className="announcement-brand">
              <p>St Francis of Asisi Parish</p>
              <span><i />Ideal Parish<i /></span>
            </div>
            <ParishLogo className="announcement-app-logo" />
          </header>
          <div className="announcements-hero-copy">
            <h1><AnnouncementIcon name="megaphone" size={36} />Announcements</h1>
            <p>Stay informed, stay connected</p>
          </div>
        </section>

        <div className="announcement-categories" role="tablist" aria-label="Announcement categories">
          {categories.map((category) => (
            <button
              key={category}
              className={activeCategory === category ? 'selected' : ''}
              type="button"
              role="tab"
              aria-selected={activeCategory === category}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <section className="announcement-list" aria-label="Parish announcements">
          {visibleAnnouncements.map((announcement) => (
            <Link className="announcement-item" key={announcement.id} to={`/announcements/${announcement.id}`}>
              <img className="announcement-item-image" src={announcement.image} alt="" />
              <div className="announcement-item-content">
                <div className="announcement-item-meta">
                  <span className="announcement-category">
                    <AnnouncementIcon name={announcement.category === 'Society News' ? 'people' : announcement.category === 'Events' ? 'calendar' : 'megaphone'} size={17} />
                    {announcement.category === 'Parish Notices' ? 'Parish Notice' : announcement.category === 'Society News' ? 'Society News' : 'Event'}
                  </span>
                  <time dateTime={announcement.dateTime}>
                    <AnnouncementIcon name="calendar" size={17} />{announcement.date}
                  </time>
                </div>
                <h2>{announcement.title}</h2>
                <p>{announcement.description}</p>
              </div>
              <span className="announcement-item-arrow" aria-hidden="true">
                <AnnouncementIcon name="arrow" size={22} />
              </span>
            </Link>
          ))}
          {visibleAnnouncements.length === 0 && (
            <p className="announcement-empty">There are no announcements in this category yet.</p>
          )}
        </section>

        <section className="submit-announcement" aria-labelledby="submit-announcement-title">
          <header className="submit-announcement-heading">
            <AnnouncementIcon name="megaphone" size={54} />
            <div>
              <h2 id="submit-announcement-title">Submit Announcement</h2>
              <p>Share important news with the parish community</p>
            </div>
          </header>
          <form className="announcement-form" onSubmit={handleSubmit}>
            <label className="announcement-form-row">
              <span className="announcement-form-icon"><AnnouncementIcon name="tag" size={25} /></span>
              <span className="announcement-form-control">
                <span>Title <b>*</b></span>
                <input name="title" type="text" placeholder="A short title for your announcement" required />
              </span>
            </label>
            <label className="announcement-form-row">
              <span className="announcement-form-icon"><AnnouncementIcon name="grid" size={25} /></span>
              <span className="announcement-form-control">
                <span>Category <b>*</b></span>
                <select name="category" defaultValue="" required>
                  <option value="" disabled>Select category</option>
                  <option value="Parish Notices">Parish Notices</option>
                  <option value="Events">Events</option>
                  <option value="Society News">Society News</option>
                </select>
              </span>
            </label>
            <label className="announcement-form-row announcement-message-row">
              <span className="announcement-form-icon"><AnnouncementIcon name="article" size={25} /></span>
              <span className="announcement-form-control">
                <span>Message <b>*</b></span>
                <textarea name="message" rows="3" placeholder="Write your announcement here..." required />
              </span>
            </label>
            <label className="announcement-form-row announcement-upload-row">
              <span className="announcement-form-icon"><AnnouncementIcon name="image" size={25} /></span>
              <span className="announcement-form-control">
                <span>Upload Image (Optional)</span>
                <span className="announcement-upload">
                  <AnnouncementIcon name="image" size={29} />
                  <span>{fileName || <>Tap to upload image<br />(JPG, PNG)</>}</span>
                </span>
                <input
                  className="visually-hidden"
                  name="image"
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={(event) => setFileName(event.target.files?.[0]?.name || '')}
                />
              </span>
            </label>
            <button className="announcement-submit-button" type="submit">
              <AnnouncementIcon name="send" size={22} />Submit Announcement
            </button>
            {formMessage && <p className="announcement-form-message" role="status">{formMessage}</p>}
          </form>
        </section>
      </main>
      <Nav />
    </>
  )
}

export default Announcement
