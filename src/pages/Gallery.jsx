import { useState } from 'react'
import { Link } from 'react-router-dom'
import Nav from '../components/Nav.jsx'
import ParishLogo from '../components/ParishLogo.jsx'
import { galleryEvents } from '../parishContent.js'
import './Gallery.css'

const categories = ['All Events', 'Masses', 'Feasts', 'Parish Activities', 'Societies']

const GalleryIcon = ({ name, size = 22 }) => {
  const paths = {
    back: <path d="m15 18-6-6 6-6" />,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    down: <path d="m6 9 6 6 6-6" />,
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

const Gallery = () => {
  const [activeCategory, setActiveCategory] = useState('All Events')
  const [visibleCount, setVisibleCount] = useState(6)
  const filteredEvents = galleryEvents.filter((event) => (
    activeCategory === 'All Events' || event.category === activeCategory
  ))
  const visibleEvents = filteredEvents.slice(0, visibleCount)

  const selectCategory = (category) => {
    setActiveCategory(category)
    setVisibleCount(6)
  }

  return (
    <>
      <main className="gallery-page">
        <section className="gallery-hero">
          <header className="gallery-header">
            <Link className="gallery-back" to="/" aria-label="Back to home">
              <GalleryIcon name="back" size={29} />
            </Link>
            <div className="gallery-brand">
              <p>St Francis of Asisi Parish</p>
              <span><i />Ideal Parish<i /></span>
            </div>
            <ParishLogo className="gallery-app-logo" />
          </header>
          <div className="gallery-hero-copy">
            <h1>Gallery</h1>
            <p>Memories of our Parish Life</p>
          </div>
        </section>

        <div className="gallery-categories" role="group" aria-label="Gallery event categories">
          {categories.map((category) => (
            <button
              key={category}
              className={activeCategory === category ? 'selected' : ''}
              type="button"
              aria-pressed={activeCategory === category}
              onClick={() => selectCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <section className="gallery-grid" aria-label="Parish event gallery">
          {visibleEvents.map((event) => (
            <Link className="gallery-card" key={event.id} to={`/gallery/${event.id}`}>
              <div className="gallery-card-photo">
                <img src={event.image} alt="" loading="lazy" />
                <time className="gallery-date" dateTime={event.dateTime}>
                  <GalleryIcon name="calendar" size={22} />
                  <span>{event.month}<strong>{event.day}</strong></span>
                </time>
              </div>
              <div className="gallery-card-copy">
                <h2>{event.title}</h2>
                <p>{event.description}</p>
              </div>
            </Link>
          ))}
          {visibleEvents.length === 0 && (
            <p className="gallery-empty">No gallery events are available in this category yet.</p>
          )}
        </section>

        {visibleCount < filteredEvents.length && (
          <button className="gallery-load-more" type="button" onClick={() => setVisibleCount((count) => count + 6)}>
            Load More <GalleryIcon name="down" size={24} />
          </button>
        )}
      </main>
      <Nav />
    </>
  )
}

export default Gallery
