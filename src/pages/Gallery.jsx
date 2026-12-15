import { useState } from 'react'
import { Link } from 'react-router-dom'
import { galleryEvents } from '../parishContent.js'
import heroImage from '../assets/homehero.png'
import mobileHeroImage from '../assets/homeheromobile.png'
import SiteHeader from '../components/SiteHeader.jsx'
import Footer from '../components/Footer.jsx'
import './GalleryPage.css'

const categories = ['All', 'Church Life', 'Liturgical Celebrations', 'Events', 'Community Outreach']

const eventCategories = {
  'christmas-mass': 'Liturgical Celebrations',
  'parish-feast-day': 'Liturgical Celebrations',
  'choir-rehearsal': 'Church Life',
  'cyon-retreat': 'Events',
  'charity-outreach': 'Community Outreach',
  'parish-family-day': 'Events',
  'corpus-christi-celebration': 'Liturgical Celebrations',
  'youth-fellowship': 'Church Life',
  'community-service-day': 'Community Outreach',
}

const Gallery = () => {
  const [activeCategory, setActiveCategory] = useState('All')
  const visibleEvents = galleryEvents.filter((event) => (
    activeCategory === 'All' || eventCategories[event.id] === activeCategory
  ))

  return (
    <div className="app-shell gallery-page">
      <SiteHeader activePage="gallery" />
      <main>
        <section
          className="gallery-hero"
          style={{ '--gallery-hero-image': `url(${heroImage})`, '--gallery-mobile-hero-image': `url(${mobileHeroImage})` }}
        >
          <div className="gallery-hero-copy">
            <h1>Gallery</h1>
            <span className="gallery-hero-divider" aria-hidden="true">✝</span>
            <p>Moments of faith, community<br />and grace.</p>
          </div>
        </section>

        <section className="gallery-content" aria-label="Parish photo gallery">
          <div className="gallery-categories" role="group" aria-label="Gallery categories">
            {categories.map((category) => (
              <button
                key={category}
                className={activeCategory === category ? 'selected' : ''}
                type="button"
                aria-pressed={activeCategory === category}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="gallery-grid">
            {visibleEvents.map((event) => (
              <Link
                className="gallery-photo"
                key={event.id}
                to={`/gallery/${event.id}`}
                aria-label={`View ${event.title}: ${event.description}`}
              >
                <img src={event.image} alt="" loading="lazy" />
                <span className="gallery-photo-title">{event.title}</span>
              </Link>
            ))}
            {visibleEvents.length === 0 && (
              <p className="gallery-empty">No photos are available in this category yet.</p>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}

export default Gallery
