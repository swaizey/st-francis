import { useState } from 'react'
import { Link } from 'react-router-dom'
import heroImage from '../assets/homehero.png'
import mobileHeroImage from '../assets/homeheromobile.png'
import SiteHeader from '../components/SiteHeader.jsx'
import Footer from '../components/Footer.jsx'
import { societies } from '../parishContent.js'
import './Societies.css'

const categories = ['All Societies', 'Men', 'Women', 'Youth', 'Others']

const SocietySymbol = ({ name }) => {
  const drawings = {
    cross: <><path d="M12 3v18M6 9h12" /><circle cx="12" cy="12" r="10" /></>,
    women: <><circle cx="12" cy="8" r="3" /><path d="M6 20v-1a6 6 0 0 1 12 0v1" /><circle cx="5" cy="11" r="2" /><circle cx="19" cy="11" r="2" /></>,
    people: <><circle cx="8" cy="8" r="3" /><circle cx="16" cy="8" r="3" /><path d="M2 20v-1a6 6 0 0 1 12 0v1m-2-1a6 6 0 0 1 10 0v1" /></>,
    children: <><circle cx="8" cy="7" r="2.5" /><circle cx="16" cy="7" r="2.5" /><path d="M3 19v-1a5 5 0 0 1 10 0v1m-2-1a5 5 0 0 1 10 0v1M12 11v4m-2-2h4" /></>,
    prayer: <><path d="M8 3v7m4-8v8m4-7v6m4-3v7a8 8 0 0 1-8 8h-1a8 8 0 0 1-7-4l-2-4a2 2 0 0 1 3-2l3 2V3a2 2 0 0 1 4 0" /></>,
  }

  return (
    <svg
      className="society-symbol"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {drawings[name]}
    </svg>
  )
}

const Societies = () => {
  const [activeCategory, setActiveCategory] = useState('All Societies')
  const [joinOpen, setJoinOpen] = useState(false)
  const [joinMessage, setJoinMessage] = useState('')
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
          {visibleSocieties.map((society) => (
            <Link className="society-card" key={society.id} to={`/societies/${society.id}`}>
              <div className="society-card-photo">
                <img src={society.image} alt="" loading="lazy" />
              </div>
              <span className="society-card-badge">
                <SocietySymbol name={society.symbol} />
              </span>
              <div className="society-card-copy">
                <h2>{society.name}</h2>
                <p>{society.tagline}</p>
                <span className="society-card-arrow" aria-hidden="true">›</span>
              </div>
            </Link>
          ))}
        </section>

        <section className={`join-society ${joinOpen ? 'is-open' : ''}`}>
          <span className="join-society-symbol"><SocietySymbol name="people" /></span>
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
                  {societies.map((society) => <option key={society.name}>{society.name}</option>)}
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
