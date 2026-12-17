import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest, apiUrl } from '../api.js'
import heroImage from '../assets/homehero.png'
import mobileHeroImage from '../assets/homeheromobile.png'
import SiteHeader from '../components/SiteHeader.jsx'
import Footer from '../components/Footer.jsx'
import './GalleryPage.css'

const Gallery = () => {
  const [activeCategory, setActiveCategory] = useState('All')
  const [galleryState, setGalleryState] = useState({ items: [], categories: [], loading: true, error: '' })
  useEffect(() => {
    let active = true
    apiRequest('/api/v1/gallery')
      .then((result) => {
        if (!Array.isArray(result.media)) throw new Error('The server returned an invalid gallery response.')
        if (!Array.isArray(result.categories) || result.categories.some((category) => typeof category !== 'string')) {
          throw new Error('The server returned an invalid gallery category list.')
        }
        if (active) setGalleryState({ items: result.media, categories: result.categories, loading: false, error: '' })
      })
      .catch((error) => {
        if (active) setGalleryState({ items: [], categories: [], loading: false, error: error.message })
      })
    return () => {
      active = false
    }
  }, [])
  const categories = ['All', ...galleryState.categories]
  const visibleUploads = galleryState.items.filter((item) => (
    activeCategory === 'All' || item.category === activeCategory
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
            {visibleUploads.map((item) => (
              <Link
                className="gallery-photo"
                key={item.id}
                to={`/gallery/${encodeURIComponent(item.id)}`}
                aria-label={`View ${item.title}: ${item.description}`}
              >
                <img src={apiUrl(item.imageUrl)} alt={item.title} loading="lazy" />
                <span className="gallery-photo-title">{item.title}</span>
              </Link>
            ))}
            {galleryState.loading && <p className="gallery-empty">Loading gallery…</p>}
            {!galleryState.loading && galleryState.error && (
              <p className="gallery-load-error" role="alert">Gallery images could not be loaded: {galleryState.error}</p>
            )}
            {!galleryState.loading && !galleryState.error && visibleUploads.length === 0 && (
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
