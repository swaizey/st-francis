import { useState } from 'react'
import { Link } from 'react-router-dom'
import usePublicSocieties from '../hooks/usePublicSocieties.js'
import heroImage from '../assets/homehero.png'
import mobileHeroImage from '../assets/homeheromobile.png'
import SiteHeader from '../components/SiteHeader.jsx'
import Footer from '../components/Footer.jsx'
import './Societies.css'

const SocietyMark = () => (
  <svg className="society-symbol" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="8" cy="8" r="3" />
    <circle cx="16" cy="8" r="3" />
    <path d="M2 20v-1a6 6 0 0 1 12 0v1m-2-1a6 6 0 0 1 12 0v1" />
  </svg>
)

const Societies = () => {
  const { societies, loading, error } = usePublicSocieties()
  const [activeCategory, setActiveCategory] = useState('All Societies')
  const [joinOpen, setJoinOpen] = useState(false)
  const [joinMessage, setJoinMessage] = useState('')
  const categories = ['All Societies', ...new Set(societies.map((society) => society.category).filter(Boolean))]
  const visibleSocieties = societies.filter((society) => (
    activeCategory === 'All Societies' || society.category === activeCategory
  ))

  const handleJoinSubmit = (event) => {
    event.preventDefault()
    setJoinMessage('Online sign-up is not connected yet. Please contact the Parish Office to join a society.')
  }

  return (
    <div className="app-shell societies-shell">
      <SiteHeader />
      <main className="societies-page">
        <section className="societies-hero" style={{ '--societies-hero-image': `url(${heroImage})`, '--societies-mobile-hero-image': `url(${mobileHeroImage})` }}>
          <div className="societies-hero-copy">
            <h1>Societies</h1>
            <p>Together in Faith and Service</p>
          </div>
        </section>

        <div className="society-categories" role="group" aria-label="Filter societies">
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

        <section className="society-grid" aria-label="Parish societies">
          {loading && <p className="societies-empty" role="status">Loading societies…</p>}
          {!loading && error && <p className="societies-empty" role="alert">Societies could not be loaded: {error}</p>}
          {visibleSocieties.map((society) => (
            <Link className="society-card" key={society.id} to={`/societies/${society.id}`}>
              <div className="society-card-photo">
                <img src={heroImage} alt="" loading="lazy" />
              </div>
              <span className="society-card-badge">
                {society.logo || society.name.split(/\s+/).filter(Boolean).map((part) => part[0]).join('').slice(0, 3).toUpperCase()}
              </span>
              <div className="society-card-copy">
                <h2>{society.name}</h2>
                <p>{society.tagline || society.category}</p>
                <span className="society-card-arrow" aria-hidden="true">›</span>
              </div>
            </Link>
          ))}
          {!loading && !error && visibleSocieties.length === 0 && (
            <p className="societies-empty">No active societies are available in this category.</p>
          )}
        </section>

        <section className={`join-society ${joinOpen ? 'is-open' : ''}`}>
          <span className="join-society-symbol"><SocietyMark /></span>
          <div className="join-society-copy">
            <h2>Join a Society</h2>
            <p>Be part of a vibrant parish community</p>
          </div>
          <button
            className="join-society-toggle"
            type="button"
            aria-expanded={joinOpen}
            onClick={() => {
              setJoinOpen((open) => !open)
              setJoinMessage('')
            }}
          >
            <span className="visually-hidden">{joinOpen ? 'Close society sign-up' : 'Open society sign-up'}</span>
            <span aria-hidden="true">{joinOpen ? '×' : '›'}</span>
          </button>
          {joinOpen && (
            <form className="join-society-form" onSubmit={handleJoinSubmit}>
              <label>
                Your name
                <input name="name" type="text" autoComplete="name" required />
              </label>
              <label>
                Society
                <select name="society" defaultValue="" required>
                  <option value="" disabled>Select a society</option>
                  {societies.map((society) => <option key={society.id}>{society.name}</option>)}
                </select>
              </label>
              <label>
                Phone number
                <input name="phone" type="tel" autoComplete="tel" required />
              </label>
              <button type="submit">Send Interest</button>
              {joinMessage && <p role="status">{joinMessage}</p>}
            </form>
          )}
        </section>
      </main>
      <Footer />
    </div>
  )
}

export default Societies
